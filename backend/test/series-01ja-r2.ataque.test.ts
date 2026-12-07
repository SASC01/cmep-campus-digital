import { randomUUID } from "node:crypto"
import { performance } from "node:perf_hooks"

import { fechaLocal } from "@campus/shared"
import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import {
  cancelarSiguientes,
  editarSiguientes,
  programarSerie,
  type AvisoDeSesion,
} from "../src/adapters/db/index.js"
import { cancelarVarios, encolarVarios } from "../src/adapters/queue/index.js"
import { COLA_CLASE_POR_COMENZAR } from "../src/core/eventos/envivo.js"
import { borrarUsuariosDePrueba, firmarTokenDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  construirAppDeEnVivo,
  crearEscenarioDeEnVivo,
  ejecutorConGancho,
  MINUTO_MS,
  pedirEnVivo,
  urlSesion,
  urlSesiones,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"

// Ataques del Tester, ENVIVO-01ja ronda 2 (ATQ-1JA-19 a 27): la corrección de T-54 (las terminadas sin
// abrir dentro de la cola se conservan). Los ayudantes son los de series-01ja-r1.ataque.test.ts. Cada caso fija el reloj: por HTTP, con conRelojEn
// (solo Date; los tokens se firman dentro de la misma ventana); directo al adaptador, con su `ahora`
// explícito. Las fechas son de 2027 y 2028, en clases propias de cada caso. Nadie llama al proveedor.
//
// Dos envolturas de módulo, sin cambiar lo que hacen: la cola (cuenta las llamadas a encolarVarios,
// cancelarVarios, encolar y cancelar, con cuántos trabajos) y enTransaccion (anota cada llamada a un
// modelo dentro de la transacción, para contar sentencias por operación sin depender del tamaño).

type Funcion = (...argumentos: unknown[]) => unknown

const registro = vi.hoisted(() => ({
  activo: false,
  llamadas: [] as string[],
  encolarVarios: [] as number[],
  cancelarVarios: [] as number[],
  idsCancelados: [] as string[][],
  encolar: 0,
  cancelar: 0,
}))

vi.mock("../src/adapters/queue/index.js", async (importOriginal) => {
  const original = await importOriginal<typeof import("../src/adapters/queue/index.js")>()
  return {
    ...original,
    encolarVarios: (...args: Parameters<typeof original.encolarVarios>) => {
      if (registro.activo) registro.encolarVarios.push(args[1].length)
      return original.encolarVarios(...args)
    },
    cancelarVarios: (...args: Parameters<typeof original.cancelarVarios>) => {
      if (registro.activo) registro.cancelarVarios.push(args[1].length)
      if (registro.activo) registro.idsCancelados.push([...args[1]])
      return original.cancelarVarios(...args)
    },
    encolar: (...args: Parameters<typeof original.encolar>) => {
      if (registro.activo) registro.encolar += 1
      return original.encolar(...args)
    },
    cancelar: (...args: Parameters<typeof original.cancelar>) => {
      if (registro.activo) registro.cancelar += 1
      return original.cancelar(...args)
    },
  }
})

vi.mock("../src/adapters/db/cliente.js", async (importOriginal) => {
  const original = await importOriginal<typeof import("../src/adapters/db/cliente.js")>()
  const anotar = (llamada: string): void => {
    if (registro.activo) registro.llamadas.push(llamada)
  }
  const contar = <T extends object>(tx: T): T =>
    new Proxy(tx, {
      get(destino, propiedad) {
        const valor: unknown = Reflect.get(destino, propiedad)
        if (
          typeof propiedad === "string" &&
          !propiedad.startsWith("$") &&
          typeof valor === "object" &&
          valor !== null
        ) {
          return new Proxy(valor, {
            get(delegado, metodo) {
              const funcion: unknown = Reflect.get(delegado, metodo)
              if (typeof funcion !== "function" || typeof metodo !== "string") return funcion
              return (...argumentos: unknown[]): unknown => {
                anotar(`${propiedad}.${metodo}`)
                return (funcion as Funcion).apply(delegado, argumentos)
              }
            },
          })
        }
        if (typeof valor === "function") {
          if (typeof propiedad === "string" && propiedad.startsWith("$query")) {
            return (...argumentos: unknown[]): unknown => {
              anotar("$sql")
              return (valor as Funcion).apply(destino, argumentos)
            }
          }
          return (valor as Funcion).bind(destino)
        }
        return valor
      },
    })
  return {
    ...original,
    enTransaccion: <T>(
      ejecutor: Parameters<typeof original.enTransaccion>[0],
      fn: (tx: Parameters<Parameters<typeof original.enTransaccion>[1]>[0]) => Promise<T>,
      opciones?: Parameters<typeof original.enTransaccion>[2],
    ): Promise<T> => original.enTransaccion(ejecutor, (tx) => fn(contar(tx)), opciones),
  }
})

let app: FastifyInstance | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)

beforeAll(async () => {
  app = (await construirAppDeEnVivo()).app
})

afterAll(async () => {
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

beforeEach(() => {
  registro.activo = false
  registro.llamadas = []
  registro.encolarVarios = []
  registro.cancelarVarios = []
  registro.idsCancelados = []
  registro.encolar = 0
  registro.cancelar = 0
})

const MX = "America/Mexico_City"

// 2027-02-01 es lunes. La serie base: lunes, miércoles y viernes a las 10:00 de Ciudad de México
// (16:00 UTC, sin horario de verano) del 1 al 12 de febrero: 6 sesiones.
const T0 = new Date("2027-02-01T12:00:00.000Z")
const FECHAS_BASE = [
  "2027-02-01",
  "2027-02-03",
  "2027-02-05",
  "2027-02-08",
  "2027-02-10",
  "2027-02-12",
]

const conRelojEn = async <T>(t: Date, trabajo: () => Promise<T>): Promise<T> => {
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(t)
  try {
    return await trabajo()
  } finally {
    vi.useRealTimers()
  }
}

const escenario = (): Promise<EscenarioDeEnVivo> => crearEscenarioDeEnVivo(idsUsuarios, idsClases)

const urlSeries = (claseId: string): string => `/api/clases/${claseId}/series-en-vivo`
const urlSiguientes = (claseId: string, sesionId: string): string =>
  `${urlSesion(claseId, sesionId)}/siguientes`

const cuerpoBase = (cambios: Record<string, unknown> = {}) => ({
  titulo: "Serie de ataque",
  duracionMinutos: 60,
  dias: [1, 3, 5],
  hora: "10:00",
  desde: "2027-02-01",
  hasta: "2027-02-12",
  zona: MX,
  ...cambios,
})

const datosDeSerie = (e: EscenarioDeEnVivo, cambios: Record<string, unknown> = {}) => {
  const cuerpo = cuerpoBase()
  return {
    serieId: randomUUID(),
    claseId: e.claseId,
    creadoPor: e.maestro.id,
    nuevoId: () => randomUUID(),
    ahora: T0,
    titulo: cuerpo.titulo,
    duracionMinutos: cuerpo.duracionMinutos,
    dias: cuerpo.dias,
    hora: cuerpo.hora,
    desde: cuerpo.desde,
    hasta: cuerpo.hasta,
    zona: cuerpo.zona,
    ...cambios,
  }
}

type EjecutorSqlDeCola = Parameters<typeof encolarVarios>[2]["sql"]

const trabajosDe = (avisos: readonly AvisoDeSesion[]) =>
  avisos.map((aviso) => ({
    id: aviso.trabajoId,
    datos: { sesionEnVivoId: aviso.sesionEnVivoId },
    inicio: aviso.inicio,
  }))

// Lo mismo que hacen los callbacks del handler (rutas 22 a 24), para las llamadas directas.
const alGuardarComoElHandler = async (sql: EjecutorSqlDeCola, avisos: AvisoDeSesion[]) => {
  await encolarVarios(COLA_CLASE_POR_COMENZAR, trabajosDe(avisos), { sql })
}

interface PlanVisto {
  cancelar: string[]
  programar: string[]
}

const alReprogramarComoElHandler =
  (planes: PlanVisto[]) =>
  async (sql: EjecutorSqlDeCola, plan: { cancelar: string[]; programar: AvisoDeSesion[] }) => {
    planes.push({
      cancelar: [...plan.cancelar],
      programar: plan.programar.map((aviso) => aviso.trabajoId),
    })
    await cancelarVarios(COLA_CLASE_POR_COMENZAR, plan.cancelar, { sql })
    if (plan.programar.length === 0) return
    await encolarVarios(COLA_CLASE_POR_COMENZAR, trabajosDe(plan.programar), { sql })
  }

const alCancelarComoElHandler =
  (vistos: string[][]) => async (sql: EjecutorSqlDeCola, ids: string[]) => {
    vistos.push([...ids])
    await cancelarVarios(COLA_CLASE_POR_COMENZAR, ids, { sql })
  }

const cambioDesde = (
  e: EscenarioDeEnVivo,
  anclaId: string,
  ahora: Date,
  cambios: Record<string, unknown> = {},
) => ({
  claseId: e.claseId,
  sesionEnVivoId: anclaId,
  creadoPor: e.maestro.id,
  nuevoId: () => randomUUID(),
  ahora,
  titulo: "Serie de ataque",
  duracionMinutos: 60,
  dias: [1, 3, 5],
  hora: "11:00",
  hasta: "2027-02-12",
  version: 0,
  ...cambios,
})

const sesionesDeLaClase = (claseId: string) =>
  obtenerDb().sesionEnVivo.findMany({
    where: { claseId },
    orderBy: [{ inicio: "asc" }, { id: "asc" }],
    select: {
      id: true,
      serieId: true,
      inicio: true,
      terminaEn: true,
      trabajoId: true,
      abiertaEn: true,
      version: true,
      titulo: true,
    },
  })

const seriesDeLaClase = (claseId: string) =>
  obtenerDb().serieEnVivo.findMany({
    where: { claseId },
    orderBy: { id: "asc" },
    select: { id: true, dias: true, hasta: true, version: true, zona: true },
  })

const unaSerie = async (claseId: string) => {
  const series = await seriesDeLaClase(claseId)
  expect(series, "Precondición: la clase tiene una sola serie").toHaveLength(1)
  const [serie] = series
  if (!serie) throw new Error("Precondición: la serie existe")
  return serie
}

const enLaPosicion = <T>(lista: readonly T[], indice: number): T => {
  const valor = lista[indice]
  if (valor === undefined) throw new Error(`Precondición: hay un elemento en la posición ${indice}`)
  return valor
}

const estadosDe = async (ids: readonly (string | null)[]): Promise<string[]> => {
  const lista = ids.filter((id): id is string => id !== null)
  const filas = await obtenerDb().$queryRaw<{ id: string; state: string }[]>`
    SELECT id::text AS id, state::text AS state
    FROM pgboss.job
    WHERE name = ${COLA_CLASE_POR_COMENZAR} AND id::text = ANY(${lista}::text[])`
  const mapa = new Map(filas.map((fila) => [fila.id, fila.state]))
  return ids.map((id) => (id === null ? "sin trabajo" : (mapa.get(id) ?? "no existe")))
}

// Los trabajos vivos (created) de estas sesiones que ya no son el trabajo de ninguna sesión: un
// trabajo huérfano dispararía un aviso de una clase que no existe o que cambió.
const trabajosVivosHuerfanos = async (sesionIds: readonly string[]): Promise<string[]> => {
  const filas = await obtenerDb().$queryRaw<{ id: string }[]>`
    SELECT j.id::text AS id
    FROM pgboss.job j
    WHERE j.name = ${COLA_CLASE_POR_COMENZAR}
      AND j.state = 'created'
      AND j.data->>'sesionEnVivoId' = ANY(${[...sesionIds]}::text[])
      AND NOT EXISTS (
        SELECT 1 FROM sesiones_en_vivo s WHERE s.trabajo_id::text = j.id::text
      )`
  return filas.map((fila) => fila.id)
}

const fotoDeLaClase = async (claseId: string) => {
  const sesiones = await sesionesDeLaClase(claseId)
  return {
    sesiones,
    series: await seriesDeLaClase(claseId),
    trabajos: await estadosDe(sesiones.map((sesion) => sesion.trabajoId)),
  }
}

const esperar = (ms: number): Promise<void> => new Promise((resolver) => setTimeout(resolver, ms))

const seguir = <T>(promesa: Promise<T>): { promesa: Promise<T>; terminada: () => boolean } => {
  let terminada = false
  promesa.then(
    () => (terminada = true),
    () => (terminada = true),
  )
  return { promesa, terminada: () => terminada }
}

// Con el reloj de Date fijo, el plazo se mide con performance.now (no lo toca conRelojEn).
const esperarFormadas = async (
  pid: number,
  cuantas: number,
  terminada: () => boolean,
): Promise<void> => {
  const limite = performance.now() + 10_000
  while (performance.now() < limite) {
    if (terminada()) return
    if ((await formadasDetrasDe(pid)) >= cuantas) {
      await esperar(100)
      return
    }
    await esperar(25)
  }
  throw new Error(`Precondición: ${cuantas} operación(es) no se formaron detrás de la fila en 10 s`)
}

// Retiene la fila de la clase (FOR UPDATE, con timeout explícito), lanza las operaciones en orden,
// cada una formada detrás de la fila antes de lanzar la siguiente, y la suelta.
const conClaseRetenida = async <T>(
  claseId: string,
  operaciones: readonly (() => Promise<T>)[],
): Promise<T[]> => {
  const lanzadas: { promesa: Promise<T>; terminada: () => boolean }[] = []
  await obtenerDb().$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT id FROM clases WHERE id = ${claseId}::uuid FOR UPDATE`
      const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
      if (!propio) throw new Error("Precondición: el pid de la transacción retenedora")
      for (const [indice, operacion] of operaciones.entries()) {
        const lanzada = seguir(operacion())
        lanzadas.push(lanzada)
        await esperarFormadas(propio.pid, indice + 1, lanzada.terminada)
      }
      expect(
        lanzadas.some((lanzada) => lanzada.terminada()),
        "Todas esperaron la fila de la clase",
      ).toBe(false)
    },
    { timeout: 30_000, maxWait: 5_000 },
  )
  return Promise.all(lanzadas.map((lanzada) => lanzada.promesa))
}

const abrirYa = async (sesionId: string): Promise<void> => {
  await obtenerDb()
    .$executeRaw`UPDATE sesiones_en_vivo SET abierta_en = now() WHERE id = ${sesionId}::uuid`
}

const programarPorHttp = (e: EscenarioDeEnVivo, cuerpo: object = cuerpoBase()) =>
  pedir({ method: "POST", url: urlSeries(e.claseId), token: e.tokenMaestro, payload: cuerpo })

const editarColaPorHttp = (e: EscenarioDeEnVivo, anclaId: string, cuerpo: object) =>
  pedir({
    method: "PUT",
    url: urlSiguientes(e.claseId, anclaId),
    token: e.tokenMaestro,
    payload: cuerpo,
  })

const cuerpoDeCola = (cambios: Record<string, unknown> = {}) => ({
  titulo: "Serie de ataque",
  duracionMinutos: 60,
  dias: [1, 3, 5],
  hora: "11:00",
  hasta: "2027-02-12",
  version: 0,
  ...cambios,
})

// Programa la serie base directo al adaptador (con su ahora fijo) y la lee.
const serieBase = async (e: EscenarioDeEnVivo, cambios: Record<string, unknown> = {}) => {
  const datos = datosDeSerie(e, cambios)
  await programarSerie(datos, alGuardarComoElHandler)
  const sesiones = await sesionesDeLaClase(e.claseId)
  return { serieId: datos.serieId, sesiones }
}

// La serie base por HTTP, dentro del reloj fijo de quien llama.
const serieBasePorHttp = async (e: EscenarioDeEnVivo) => {
  const respuesta = await programarPorHttp(e)
  expect(respuesta.statusCode, respuesta.body).toBe(201)
  const sesiones = await sesionesDeLaClase(e.claseId)
  expect(sesiones.map((sesion) => fechaLocal(sesion.inicio, MX))).toEqual(FECHAS_BASE)
  return sesiones
}

const fechasLocales = (sesiones: readonly { inicio: Date }[], zona: string = MX): string[] =>
  sesiones.map((sesion) => fechaLocal(sesion.inicio, zona))

// Pone inicio, duración y termina_en juntos (el CHECK sesiones_en_vivo_termina_en los ata).
const ponerEnLaBase = async (sesionId: string, inicio: string, minutos: number): Promise<void> => {
  await obtenerDb().$executeRaw`
    UPDATE sesiones_en_vivo
    SET inicio = ${new Date(inicio)}, duracion_minutos = ${minutos},
        termina_en = ${new Date(new Date(inicio).getTime() + minutos * MINUTO_MS)}
    WHERE id = ${sesionId}::uuid`
}

const hastaEnLaBase = async (claseId: string): Promise<string[]> => {
  const filas = await obtenerDb().$queryRaw<{ hasta: string }[]>`
    SELECT hasta::text AS hasta FROM series_en_vivo WHERE clase_id = ${claseId}::uuid`
  return filas.map((fila) => fila.hasta)
}

const ponerEstadoDelTrabajo = async (trabajoId: string | null, estado: "completed" | "failed") => {
  if (trabajoId === null) throw new Error("Precondición: la sesión tiene trabajo")
  const cuantasFilas = await obtenerDb().$executeRaw`
    UPDATE pgboss.job SET state = ${estado}::pgboss.job_state, completed_on = now()
    WHERE name = ${COLA_CLASE_POR_COMENZAR} AND id = ${trabajoId}::uuid`
  expect(cuantasFilas, "Precondición: el trabajo existe").toBe(1)
}

const ordenados = (ids: readonly (string | null)[]): string[] =>
  ids.filter((id): id is string => id !== null).sort()

// El escenario A, directo en la base sobre la serie base (lunes, miércoles y viernes a las 10:00 de
// Ciudad de México = 16:00 UTC, del 1 al 12 de febrero de 2027): el ancla, la del miércoles 3, dura
// 180 minutos (16:00 a 19:00 UTC); la tercera pasa al mismo miércoles de 16:30 a 16:45 UTC. A las
// 17:00 UTC el ancla sigue en «Próximas» y la tercera terminó sin abrirse, dentro de la cola.
const A_LAS_17 = new Date("2027-02-03T17:00:00.000Z")
const FIN_DE_LA_TERCERA = new Date("2027-02-03T16:45:00.000Z")

const escenarioA = async () => {
  const e = await escenario()
  const { sesiones } = await serieBase(e)
  const ancla = enLaPosicion(sesiones, 1)
  await ponerEnLaBase(ancla.id, "2027-02-03T16:00:00.000Z", 180)
  const terminada = enLaPosicion(sesiones, 2)
  await ponerEnLaBase(terminada.id, "2027-02-03T16:30:00.000Z", 15)
  return { e, sesiones, ancla, terminada }
}

// N-57: el escenario de la medianoche, por HTTP. Serie de los 7 días a las 23:00 de Ciudad de México,
// del 1 al 4 de febrero (05:00 UTC del día siguiente). Con «Solo esta», el ancla (la del 1) dura 300
// minutos, hasta las 04:00 del 2, y la segunda pasa al 2 de 00:30 a 00:45. A la 01:00 del 2 (07:00
// UTC) el ancla sigue en «Próximas», y la segunda terminó sin abrirse en otro día local que el ancla.
const LA_1_DEL_2 = new Date("2027-02-02T07:00:00.000Z")

const escenarioMedianoche = async () => {
  const e = await escenario()
  const programada = await programarPorHttp(
    e,
    cuerpoBase({
      dias: [1, 2, 3, 4, 5, 6, 7],
      hora: "23:00",
      desde: "2027-02-01",
      hasta: "2027-02-04",
    }),
  )
  expect(programada.statusCode, programada.body).toBe(201)
  const sesiones = await sesionesDeLaClase(e.claseId)
  expect(fechasLocales(sesiones)).toEqual(["2027-02-01", "2027-02-02", "2027-02-03", "2027-02-04"])
  const ancla = enLaPosicion(sesiones, 0)
  const segunda = enLaPosicion(sesiones, 1)
  const alargada = await pedir({
    method: "PUT",
    url: urlSesion(e.claseId, ancla.id),
    token: e.tokenMaestro,
    payload: {
      titulo: "Serie de ataque",
      inicio: ancla.inicio.toISOString(),
      duracionMinutos: 300,
      version: 0,
    },
  })
  expect(alargada.statusCode, alargada.body).toBe(200)
  const movida = await pedir({
    method: "PUT",
    url: urlSesion(e.claseId, segunda.id),
    token: e.tokenMaestro,
    payload: {
      titulo: "Serie de ataque",
      inicio: "2027-02-02T06:30:00.000Z",
      duracionMinutos: 15,
      version: 0,
    },
  })
  expect(movida.statusCode, movida.body).toBe(200)
  const despues = await sesionesDeLaClase(e.claseId)
  const terminada = despues.find((sesion) => sesion.id === segunda.id)
  const anclaDespues = despues.find((sesion) => sesion.id === ancla.id)
  if (!terminada || !anclaDespues) throw new Error("Precondición: el ancla y la segunda existen")
  expect(fechaLocal(anclaDespues.inicio, MX)).toBe("2027-02-01")
  expect(fechaLocal(terminada.inicio, MX)).toBe("2027-02-02")
  expect(terminada.terminaEn.getTime()).toBeLessThan(LA_1_DEL_2.getTime())
  expect(anclaDespues.terminaEn.getTime()).toBeGreaterThan(LA_1_DEL_2.getTime())
  return { e, sesiones: despues, ancla: anclaDespues, terminada }
}

describe("ATQ-1JA-19: N-57, la terminada que cae en otro día local que el ancla (puntos 2, 3 y 5)", () => {
  it("ATQ-1JA-19 (a): ruta 24 por HTTP: la terminada (otro día local) se conserva y se cuenta, { 3, 1 }; es la única que queda, la serie no se borra y hasta es su fecha local; un cancelarVarios sin su trabajo", async () => {
    const { e, sesiones, ancla, terminada } = await conRelojEn(T0, escenarioMedianoche)
    await conRelojEn(LA_1_DEL_2, async () => {
      const token = await firmarTokenDePrueba({ usuarioId: e.maestro.id })
      registro.activo = true
      const respuesta = await pedir({
        method: "DELETE",
        url: urlSiguientes(e.claseId, ancla.id),
        token,
      })
      registro.activo = false
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      expect(respuesta.json()).toEqual({ sesionesCanceladas: 3, sesionesConservadas: 1 })
      expect((await sesionesDeLaClase(e.claseId)).map((sesion) => sesion.id)).toEqual([
        terminada.id,
      ])
      expect(registro.idsCancelados.map(ordenados)).toEqual([
        ordenados(sesiones.filter((s) => s.id !== terminada.id).map((s) => s.trabajoId)),
      ])
      expect(registro.idsCancelados.flat()).not.toContain(terminada.trabajoId)
      expect(await estadosDe([terminada.trabajoId])).toEqual(["created"])
      const series = await seriesDeLaClase(e.claseId)
      expect(series).toHaveLength(1)
      expect(series[0]?.version).toBe(1)
      expect(await hastaEnLaBase(e.claseId)).toEqual(["2027-02-02"])
      const anteriores = await pedir({
        method: "GET",
        url: `${urlSesiones(e.claseId)}?momento=pasadas&limite=10`,
        token,
      })
      expect(anteriores.statusCode, anteriores.body).toBe(200)
      const [vista] = (
        anteriores.json() as { sesiones: { id: string; serie?: { hasta: string } }[] }
      ).sesiones
      expect(vista?.id).toBe(terminada.id)
      expect(vista?.serie?.hasta).toBe("2027-02-02")
    })
  }, 60_000)

  it("ATQ-1JA-19 (b): ruta 23 por HTTP, a las 23:00: la terminada ocupa su fecha (el 2, otro día que el ancla) y no se repite; el 1 ya pasó; se crean el 3 y el 4: { 2, 1 }; el cancelarVarios no lleva su trabajo", async () => {
    const { e, sesiones, ancla, terminada } = await conRelojEn(T0, escenarioMedianoche)
    await conRelojEn(LA_1_DEL_2, async () => {
      const token = await firmarTokenDePrueba({ usuarioId: e.maestro.id })
      registro.activo = true
      const respuesta = await pedir({
        method: "PUT",
        url: urlSiguientes(e.claseId, ancla.id),
        token,
        payload: cuerpoDeCola({ dias: [1, 2, 3, 4, 5, 6, 7], hora: "23:00", hasta: "2027-02-04" }),
      })
      registro.activo = false
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      expect(respuesta.json()).toEqual({ sesionesProgramadas: 2, sesionesConservadas: 1 })
      const despues = await sesionesDeLaClase(e.claseId)
      expect(fechasLocales(despues)).toEqual(["2027-02-02", "2027-02-03", "2027-02-04"])
      expect(despues[0]?.id).toBe(terminada.id)
      expect(registro.idsCancelados.map(ordenados)).toEqual([
        ordenados(sesiones.filter((s) => s.id !== terminada.id).map((s) => s.trabajoId)),
      ])
      expect(await estadosDe([terminada.trabajoId])).toEqual(["created"])
      expect(await hastaEnLaBase(e.claseId)).toEqual(["2027-02-04"])
    })
  }, 60_000)

  it("ATQ-1JA-19 (c): ruta 23 con hasta = la fecha del ancla (el 1): el 1 ya pasó y la terminada queda después: 400 VALIDACION en hasta y nada cambia", async () => {
    const { e } = await conRelojEn(T0, escenarioMedianoche)
    await conRelojEn(LA_1_DEL_2, async () => {
      const token = await firmarTokenDePrueba({ usuarioId: e.maestro.id })
      const antes = await fotoDeLaClase(e.claseId)
      const ancla = enLaPosicion(antes.sesiones, 0)
      const respuesta = await pedir({
        method: "PUT",
        url: urlSiguientes(e.claseId, ancla.id),
        token,
        payload: cuerpoDeCola({ dias: [1, 2, 3, 4, 5, 6, 7], hora: "23:00", hasta: "2027-02-01" }),
      })
      expect(respuesta.statusCode, respuesta.body).toBe(400)
      expect(respuesta.json().error.mensaje).toBe(
        "hasta: No hay ninguna clase en esos días entre las dos fechas",
      )
      expect(await fotoDeLaClase(e.claseId)).toEqual(antes)
    })
  }, 60_000)
})

describe("ATQ-1JA-20: una terminada y una abierta en la misma cola (punto 4)", () => {
  it("ATQ-1JA-20 (a): ruta 24: salen el ancla y las dos futuras sin abrir; la terminada y la abierta se conservan con sus trabajos: { 3, 2 }; hasta pasa a la abierta (2027-02-10)", async () => {
    const { e, sesiones, ancla, terminada } = await escenarioA()
    const abierta = enLaPosicion(sesiones, 4)
    await abrirYa(abierta.id)
    const vistos: string[][] = []
    expect(
      await cancelarSiguientes(
        { claseId: e.claseId, sesionEnVivoId: ancla.id, ahora: A_LAS_17 },
        alCancelarComoElHandler(vistos),
      ),
    ).toEqual({ sesionesCanceladas: 3, sesionesConservadas: 2 })
    expect(vistos.map(ordenados)).toEqual([
      ordenados([
        ancla.trabajoId,
        enLaPosicion(sesiones, 3).trabajoId,
        enLaPosicion(sesiones, 5).trabajoId,
      ]),
    ])
    expect((await sesionesDeLaClase(e.claseId)).map((s) => s.id)).toEqual([
      enLaPosicion(sesiones, 0).id,
      terminada.id,
      abierta.id,
    ])
    expect(await estadosDe([terminada.trabajoId, abierta.trabajoId])).toEqual([
      "created",
      "created",
    ])
    expect(await hastaEnLaBase(e.claseId)).toEqual(["2027-02-10"])
  }, 60_000)

  it("ATQ-1JA-20 (b): ruta 23 a las 12:00: la terminada (el 3) y la abierta (el 10) ocupan sus fechas; se crean el 5, el 8 y el 12: { 3, 2 }; cancelar lleva solo el ancla y las dos futuras", async () => {
    const { e, sesiones, ancla, terminada } = await escenarioA()
    const abierta = enLaPosicion(sesiones, 4)
    await abrirYa(abierta.id)
    const planes: PlanVisto[] = []
    expect(
      await editarSiguientes(
        cambioDesde(e, ancla.id, A_LAS_17, { hora: "12:00" }),
        alReprogramarComoElHandler(planes),
      ),
    ).toEqual({ sesionesProgramadas: 3, sesionesConservadas: 2 })
    expect(planes.map((plan) => ordenados(plan.cancelar))).toEqual([
      ordenados([
        ancla.trabajoId,
        enLaPosicion(sesiones, 3).trabajoId,
        enLaPosicion(sesiones, 5).trabajoId,
      ]),
    ])
    const despues = await sesionesDeLaClase(e.claseId)
    expect(fechasLocales(despues)).toEqual([
      "2027-02-01",
      "2027-02-03",
      "2027-02-05",
      "2027-02-08",
      "2027-02-10",
      "2027-02-12",
    ])
    expect(despues.map((s) => s.id)).toEqual(expect.arrayContaining([terminada.id, abierta.id]))
    expect(await estadosDe([terminada.trabajoId, abierta.trabajoId])).toEqual([
      "created",
      "created",
    ])
  }, 60_000)
})

describe("ATQ-1JA-21: el borde termina_en = ahora en la ruta 23 (punto 6)", () => {
  it("ATQ-1JA-21 (a): ahora = termina_en de la tercera: es candidata y sale con su trabajo; su fecha vuelve a las 11:00: { 5, 0 }", async () => {
    const { e, terminada } = await escenarioA()
    const planes: PlanVisto[] = []
    expect(
      await editarSiguientes(
        cambioDesde(e, enLaPosicion(await sesionesDeLaClase(e.claseId), 1).id, FIN_DE_LA_TERCERA),
        alReprogramarComoElHandler(planes),
      ),
    ).toEqual({ sesionesProgramadas: 5, sesionesConservadas: 0 })
    expect((await sesionesDeLaClase(e.claseId)).map((s) => s.id)).not.toContain(terminada.id)
    expect(planes[0]?.cancelar).toContain(terminada.trabajoId)
    expect(await estadosDe([terminada.trabajoId])).toEqual(["cancelled"])
  }, 60_000)

  it("ATQ-1JA-21 (b): un milisegundo después: la tercera se conserva, se cuenta y ocupa el 3: { 4, 1 }", async () => {
    const { e, ancla, terminada } = await escenarioA()
    const planes: PlanVisto[] = []
    expect(
      await editarSiguientes(
        cambioDesde(e, ancla.id, new Date(FIN_DE_LA_TERCERA.getTime() + 1)),
        alReprogramarComoElHandler(planes),
      ),
    ).toEqual({ sesionesProgramadas: 4, sesionesConservadas: 1 })
    const despues = await sesionesDeLaClase(e.claseId)
    expect(despues.map((s) => s.id)).toContain(terminada.id)
    expect(fechasLocales(despues).filter((f) => f === "2027-02-03")).toHaveLength(1)
    expect(planes[0]?.cancelar).not.toContain(terminada.trabajoId)
    expect(await estadosDe([terminada.trabajoId])).toEqual(["created"])
  }, 60_000)
})

describe("ATQ-1JA-22: en la ruta 23, un hasta nuevo anterior a una conservada (punto 8)", () => {
  it("ATQ-1JA-22: con la del 10 abierta, la cola desde el 3 hasta el 5: { 2, 1 }; la serie guarda hasta = 2027-02-05 aunque la abierta del 10 sigue; cancelar desde la nueva del 3 lo lleva a 2027-02-10; otra cola desde la primera respeta la abierta", async () => {
    const e = await escenario()
    const { sesiones } = await serieBase(e)
    const abierta = enLaPosicion(sesiones, 4)
    await abrirYa(abierta.id)
    expect(
      await editarSiguientes(
        cambioDesde(e, enLaPosicion(sesiones, 1).id, T0, { hora: "10:00", hasta: "2027-02-05" }),
        alReprogramarComoElHandler([]),
      ),
    ).toEqual({ sesionesProgramadas: 2, sesionesConservadas: 1 })
    let actuales = await sesionesDeLaClase(e.claseId)
    expect(fechasLocales(actuales)).toEqual([
      "2027-02-01",
      "2027-02-03",
      "2027-02-05",
      "2027-02-10",
    ])
    expect(await hastaEnLaBase(e.claseId)).toEqual(["2027-02-05"])
    expect((await unaSerie(e.claseId)).version).toBe(1)

    expect(
      await cancelarSiguientes(
        { claseId: e.claseId, sesionEnVivoId: enLaPosicion(actuales, 1).id, ahora: T0 },
        alCancelarComoElHandler([]),
      ),
    ).toEqual({ sesionesCanceladas: 2, sesionesConservadas: 1 })
    expect(await hastaEnLaBase(e.claseId)).toEqual(["2027-02-10"])
    expect((await unaSerie(e.claseId)).version).toBe(2)

    actuales = await sesionesDeLaClase(e.claseId)
    expect(
      await editarSiguientes(
        cambioDesde(e, enLaPosicion(actuales, 0).id, T0, { hora: "10:00", version: 2 }),
        alReprogramarComoElHandler([]),
      ),
    ).toEqual({ sesionesProgramadas: 5, sesionesConservadas: 1 })
    expect(fechasLocales(await sesionesDeLaClase(e.claseId))).toEqual(FECHAS_BASE)
    expect(await estadosDe([abierta.trabajoId])).toEqual(["created"])
  }, 60_000)
})

describe("ATQ-1JA-23: la terminada con su trabajo ya completado o fallido (punto 9)", () => {
  it("ATQ-1JA-23 (a): ruta 24 con el trabajo de la terminada completed y el del ancla failed: { 4, 1 }; cancelarVarios lleva el del ancla (no falla) y no el de la terminada; los dos conservan su estado", async () => {
    const { e, sesiones, ancla, terminada } = await escenarioA()
    await ponerEstadoDelTrabajo(terminada.trabajoId, "completed")
    await ponerEstadoDelTrabajo(ancla.trabajoId, "failed")
    const vistos: string[][] = []
    expect(
      await cancelarSiguientes(
        { claseId: e.claseId, sesionEnVivoId: ancla.id, ahora: A_LAS_17 },
        alCancelarComoElHandler(vistos),
      ),
    ).toEqual({ sesionesCanceladas: 4, sesionesConservadas: 1 })
    expect(vistos[0]).toContain(ancla.trabajoId)
    expect(vistos[0]).not.toContain(terminada.trabajoId)
    expect(await estadosDe([terminada.trabajoId, ancla.trabajoId])).toEqual(["completed", "failed"])
    expect(await estadosDe(sesiones.slice(3).map((s) => s.trabajoId))).toEqual([
      "cancelled",
      "cancelled",
      "cancelled",
    ])
  }, 60_000)

  it("ATQ-1JA-23 (b): ruta 23 con el de la terminada failed y el del ancla completed: { 4, 1 }; los dos conservan su estado y los nuevos nacen created", async () => {
    const { e, ancla, terminada } = await escenarioA()
    await ponerEstadoDelTrabajo(terminada.trabajoId, "failed")
    await ponerEstadoDelTrabajo(ancla.trabajoId, "completed")
    const planes: PlanVisto[] = []
    expect(
      await editarSiguientes(
        cambioDesde(e, ancla.id, A_LAS_17, { hora: "12:00" }),
        alReprogramarComoElHandler(planes),
      ),
    ).toEqual({ sesionesProgramadas: 4, sesionesConservadas: 1 })
    expect(await estadosDe([terminada.trabajoId, ancla.trabajoId])).toEqual(["failed", "completed"])
    expect(await estadosDe(planes[0]?.programar ?? [])).toEqual([
      "created",
      "created",
      "created",
      "created",
    ])
  }, 60_000)
})

describe("ATQ-1JA-24: el filtro sin repetir en el deleteMany y la ruta 3", () => {
  it("ATQ-1JA-24 (a): la cola y «Solo esta» sobre una candidata, formadas detrás de la clase: la ruta 3 primero (la deja más tarde) y la cola después: 200 y 200; la candidata movida sale con sus dos trabajos cancelados; ningún trabajo vivo sin sesión", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      const sesiones = await serieBasePorHttp(e)
      const cuarta = enLaPosicion(sesiones, 3)
      const [sola, cola] = await conClaseRetenida(e.claseId, [
        () =>
          pedir({
            method: "PUT",
            url: urlSesion(e.claseId, cuarta.id),
            token: e.tokenMaestro,
            payload: {
              titulo: "Solo esta",
              inicio: new Date(cuarta.inicio.getTime() + 30 * MINUTO_MS).toISOString(),
              duracionMinutos: 15,
              version: 0,
            },
          }),
        () => editarColaPorHttp(e, enLaPosicion(sesiones, 2).id, cuerpoDeCola()),
      ])
      expect(sola?.statusCode, sola?.body).toBe(200)
      expect(cola?.statusCode, cola?.body).toBe(200)
      expect(cola?.json()).toEqual({ sesionesProgramadas: 4, sesionesConservadas: 0 })
      const despues = await sesionesDeLaClase(e.claseId)
      expect(despues.map((s) => s.id)).not.toContain(cuarta.id)
      expect(await trabajosVivosHuerfanos([...sesiones, ...despues].map((s) => s.id))).toEqual([])
    })
  }, 60_000)

  it("ATQ-1JA-24 (b): documenta la dependencia del deleteMany: si un escritor fuera de la clase (solo posible por SQL; ninguna ruta lo hace) volviera terminada a una candidata entre el findMany y el deleteMany, se borraría igual", async () => {
    const e = await escenario()
    const { sesiones } = await serieBase(e)
    const cuarta = enLaPosicion(sesiones, 3)
    const { ejecutor, disparado } = ejecutorConGancho("sesionEnVivo.findMany", () =>
      ponerEnLaBase(cuarta.id, "2027-02-01T10:00:00.000Z", 15),
    )
    expect(
      await editarSiguientes(
        cambioDesde(e, enLaPosicion(sesiones, 2).id, T0),
        alReprogramarComoElHandler([]),
        ejecutor,
      ),
    ).toEqual({ sesionesProgramadas: 4, sesionesConservadas: 0 })
    expect(disparado()).toBe(true)
    expect((await sesionesDeLaClase(e.claseId)).map((s) => s.id)).not.toContain(cuarta.id)
  }, 60_000)
})

describe("ATQ-1JA-26: «Solo esta» (rutas 3 y 4) sobre la terminada sin abrir de una serie (documenta O-13)", () => {
  it("ATQ-1JA-26: a las 17:00, la ruta 3 mueve la terminada al futuro (200) y la ruta 4 cancela otra terminada (204); la serie no cambia de versión", async () => {
    const { e, sesiones, terminada } = await escenarioA()
    const primera = enLaPosicion(sesiones, 0)
    await conRelojEn(A_LAS_17, async () => {
      const token = await firmarTokenDePrueba({ usuarioId: e.maestro.id })
      const movida = await pedir({
        method: "PUT",
        url: urlSesion(e.claseId, terminada.id),
        token,
        payload: {
          titulo: "Solo esta",
          inicio: "2027-02-04T16:00:00.000Z",
          duracionMinutos: 60,
          version: 0,
        },
      })
      expect(movida.statusCode, movida.body).toBe(200)
      const cancelada = await pedir({
        method: "DELETE",
        url: urlSesion(e.claseId, primera.id),
        token,
      })
      expect(cancelada.statusCode, cancelada.body).toBe(204)
    })
    const despues = await sesionesDeLaClase(e.claseId)
    expect(despues.map((s) => s.id)).not.toContain(primera.id)
    expect(fechasLocales(despues.filter((s) => s.id === terminada.id))).toEqual(["2027-02-04"])
    expect((await unaSerie(e.claseId)).version).toBe(0)
  }, 60_000)
})
