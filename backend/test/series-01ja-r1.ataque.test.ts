import { randomUUID } from "node:crypto"
import { performance } from "node:perf_hooks"

import { fechaLocal, horaLocal, sesionEnVivoRespuestaSchema } from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { borrarClaseDefinitivamente } from "../src/adapters/db/borrado-de-clase.js"
import { obtenerDb } from "../src/adapters/db/cliente.js"
import {
  cancelarSiguientes,
  editarSiguientes,
  programarSerie,
  type AvisoDeSesion,
} from "../src/adapters/db/index.js"
import { cancelarVarios, encolarVarios } from "../src/adapters/queue/index.js"
import { esAppError } from "../src/core/errores.js"
import { COLA_CLASE_POR_COMENZAR } from "../src/core/eventos/envivo.js"
import { borrarUsuariosDePrueba, firmarTokenDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  callbacksDelBorradoQueGuardan,
  codigoDe,
  construirAppDeEnVivo,
  crearEscenarioDeEnVivo,
  ejecutorConGancho,
  MINUTO_MS,
  pedirEnVivo,
  urlSesion,
  urlSesiones,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"

// Ataques del Tester, ENVIVO-01ja ronda 1 (ATQ-1JA-…): las series de clases en vivo en el servidor
// (rutas 22 a 24 y «Solo esta» sobre una serie). Cada caso fija el reloj: por HTTP, con conRelojEn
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
  registro.encolar = 0
  registro.cancelar = 0
})

const MX = "America/Mexico_City"
const NY = "America/New_York"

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

const codigoDelError = async (promesa: Promise<unknown>): Promise<string> => {
  try {
    await promesa
  } catch (error) {
    if (esAppError(error)) return error.codigo
    throw error
  }
  throw new Error("Se esperaba un AppError y la operación no lanzó")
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

// Retiene una sesión (FOR UPDATE, con timeout explícito); cuando la operación espera esa fila, le pone
// abierta_en (como la entrada de un moderador, que no toma la clase) y confirma.
const abrirEnMedio = async <T>(sesionId: string, operacion: () => Promise<T>): Promise<T> => {
  let lanzada: { promesa: Promise<T>; terminada: () => boolean } | undefined
  await obtenerDb().$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT id FROM sesiones_en_vivo WHERE id = ${sesionId}::uuid FOR UPDATE`
      const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
      if (!propio) throw new Error("Precondición: el pid de la transacción retenedora")
      const enCurso = seguir(operacion())
      lanzada = enCurso
      await esperarFormadas(propio.pid, 1, enCurso.terminada)
      expect(enCurso.terminada(), "La operación esperó la fila retenida").toBe(false)
      await tx.$executeRaw`UPDATE sesiones_en_vivo SET abierta_en = now() WHERE id = ${sesionId}::uuid`
    },
    { timeout: 30_000, maxWait: 5_000 },
  )
  if (lanzada === undefined) throw new Error("Precondición: la operación se lanzó")
  return lanzada.promesa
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

const cancelarColaPorHttp = (e: EscenarioDeEnVivo, anclaId: string) =>
  pedir({ method: "DELETE", url: urlSiguientes(e.claseId, anclaId), token: e.tokenMaestro })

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

const horasLocales = (sesiones: readonly { inicio: Date }[], zona: string = MX): string[] =>
  sesiones.map((sesion) => horaLocal(sesion.inicio, zona))

const cuantas = (lista: readonly string[], llamada: string): number =>
  lista.filter((hecha) => hecha === llamada).length

const sinAbierta = <T extends { abiertaEn: Date | null }>(sesiones: readonly T[]) =>
  sesiones.map((sesion) => ({ ...sesion, abiertaEn: null }))

describe("ATQ-1JA-01 a 04: el ancla que se abre en medio de la cola (puntos 1 y 2 del manager)", () => {
  it("ATQ-1JA-01: ruta 23, el ancla se abre justo después de leerla: se conserva con su trabajo vivo, su fecha no se repite, cuenta como conservada y su trabajo no entra en cancelar", async () => {
    const e = await escenario()
    const { serieId, sesiones } = await serieBase(e)
    const ancla = enLaPosicion(sesiones, 2)
    const { ejecutor, disparado } = ejecutorConGancho("sesionEnVivo.findFirst", () =>
      abrirYa(ancla.id),
    )
    const planes: PlanVisto[] = []
    const resultado = await editarSiguientes(
      cambioDesde(e, ancla.id, T0),
      alReprogramarComoElHandler(planes),
      ejecutor,
    )
    expect(disparado(), "El gancho abrió el ancla después de leerla").toBe(true)
    expect(resultado).toEqual({ sesionesProgramadas: 3, sesionesConservadas: 1 })

    const despues = await sesionesDeLaClase(e.claseId)
    const anclaDespues = despues.find((sesion) => sesion.id === ancla.id)
    expect(anclaDespues?.abiertaEn).not.toBeNull()
    expect(anclaDespues?.trabajoId).toBe(ancla.trabajoId)
    expect(await estadosDe([ancla.trabajoId])).toEqual(["created"])
    expect(fechasLocales(despues)).toEqual(FECHAS_BASE)
    expect(horasLocales(despues)).toEqual(["10:00", "10:00", "10:00", "11:00", "11:00", "11:00"])

    const cola = sesiones.slice(3)
    expect(await estadosDe(cola.map((sesion) => sesion.trabajoId))).toEqual([
      "cancelled",
      "cancelled",
      "cancelled",
    ])
    expect(planes).toHaveLength(1)
    const [plan] = planes
    expect(plan?.cancelar.slice().sort()).toEqual(cola.map((sesion) => sesion.trabajoId).sort())
    expect(plan?.cancelar).not.toContain(ancla.trabajoId)
    const serie = await unaSerie(e.claseId)
    expect(serie.id).toBe(serieId)
    expect(serie.version).toBe(1)
    expect(await trabajosVivosHuerfanos([...sesiones, ...despues].map((s) => s.id))).toEqual([])
  }, 60_000)

  it("ATQ-1JA-02: por HTTP, el ancla se abre mientras el deleteMany de la ruta 23 la espera: 200 { 3, 1 }; el ancla se queda con su trabajo vivo, sin otra sesión en su fecha; un cancelarVarios de 3 y un encolarVarios de 3", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      const sesiones = await serieBasePorHttp(e)
      const ancla = enLaPosicion(sesiones, 2)
      registro.activo = true
      const respuesta = await abrirEnMedio(ancla.id, () =>
        editarColaPorHttp(e, ancla.id, cuerpoDeCola()),
      )
      registro.activo = false
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      expect(respuesta.json()).toEqual({ sesionesProgramadas: 3, sesionesConservadas: 1 })
      expect(registro.cancelarVarios).toEqual([3])
      expect(registro.encolarVarios).toEqual([3])

      const despues = await sesionesDeLaClase(e.claseId)
      expect(fechasLocales(despues)).toEqual(FECHAS_BASE)
      const anclaDespues = despues.find((sesion) => sesion.id === ancla.id)
      expect(anclaDespues?.abiertaEn).not.toBeNull()
      expect(await estadosDe([ancla.trabajoId])).toEqual(["created"])
      expect((await unaSerie(e.claseId)).version).toBe(1)
      expect(await trabajosVivosHuerfanos([...sesiones, ...despues].map((s) => s.id))).toEqual([])
    })
  }, 60_000)

  it("ATQ-1JA-03: una serie de una sola sesión, con el ancla abierta en medio, al cambiar la cola: 400 VALIDACION «hasta: No hay ninguna clase…» y nada cambia (al cancelar, el mismo caso da 409 SESION_YA_INICIADA: VIVO-1JA-22 (c))", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      const programada = await programarPorHttp(e, cuerpoBase({ dias: [1], hasta: "2027-02-01" }))
      expect(programada.statusCode, programada.body).toBe(201)
      const antes = await fotoDeLaClase(e.claseId)
      const ancla = enLaPosicion(antes.sesiones, 0)
      const respuesta = await abrirEnMedio(ancla.id, () =>
        editarColaPorHttp(e, ancla.id, cuerpoDeCola({ dias: [1], hasta: "2027-02-01" })),
      )
      expect(respuesta.statusCode, respuesta.body).toBe(400)
      expect(codigoDe(respuesta)).toBe("VALIDACION")
      expect(respuesta.json().error.mensaje).toBe(
        "hasta: No hay ninguna clase en esos días entre las dos fechas",
      )
      const despues = await fotoDeLaClase(e.claseId)
      expect(sinAbierta(despues.sesiones)).toEqual(sinAbierta(antes.sesiones))
      expect(despues.series).toEqual(antes.series)
      expect(despues.trabajos).toEqual(["created"])
    })
  }, 60_000)

  it("ATQ-1JA-04 (a): punto 2, todas las candidatas ya abiertas y el ancla abierta en medio: la ruta 23 da { 3 nuevas, 4 conservadas }, cancelar es [] y cancelarVarios([]) no falla; ningún trabajo de las abiertas se cancela", async () => {
    const e = await escenario()
    const { sesiones } = await serieBase(e)
    const ancla = enLaPosicion(sesiones, 2)
    const abiertas = sesiones.slice(3)
    for (const sesion of abiertas) await abrirYa(sesion.id)
    const { ejecutor, disparado } = ejecutorConGancho("sesionEnVivo.findFirst", () =>
      abrirYa(ancla.id),
    )
    const planes: PlanVisto[] = []
    const resultado = await editarSiguientes(
      cambioDesde(e, ancla.id, T0, { hasta: "2027-02-19" }),
      alReprogramarComoElHandler(planes),
      ejecutor,
    )
    expect(disparado()).toBe(true)
    expect(resultado).toEqual({ sesionesProgramadas: 3, sesionesConservadas: 4 })
    expect(planes.map((plan) => [plan.cancelar.length, plan.programar.length])).toEqual([[0, 3]])
    expect(await estadosDe(sesiones.map((sesion) => sesion.trabajoId))).toEqual(
      sesiones.map(() => "created"),
    )
    const despues = await sesionesDeLaClase(e.claseId)
    expect(fechasLocales(despues)).toEqual([
      ...FECHAS_BASE,
      "2027-02-15",
      "2027-02-17",
      "2027-02-19",
    ])
    expect((await unaSerie(e.claseId)).version).toBe(1)
  }, 60_000)

  it("ATQ-1JA-04 (b): punto 2, al cancelar: todas ya abiertas y el ancla abierta en medio ⇒ 409 SESION_YA_INICIADA (motivoSinFilasAfectadas con el ancla releída); alCancelar no se llama y nada cambia", async () => {
    const e = await escenario()
    const { sesiones } = await serieBase(e)
    const ancla = enLaPosicion(sesiones, 2)
    for (const sesion of sesiones.slice(3)) await abrirYa(sesion.id)
    const antes = await fotoDeLaClase(e.claseId)
    const { ejecutor, disparado } = ejecutorConGancho("sesionEnVivo.findFirst", () =>
      abrirYa(ancla.id),
    )
    const vistos: string[][] = []
    expect(
      await codigoDelError(
        cancelarSiguientes(
          { claseId: e.claseId, sesionEnVivoId: ancla.id, ahora: T0 },
          alCancelarComoElHandler(vistos),
          ejecutor,
        ),
      ),
    ).toBe("SESION_YA_INICIADA")
    expect(disparado()).toBe(true)
    expect(vistos).toEqual([])
    const despues = await fotoDeLaClase(e.claseId)
    expect(sinAbierta(despues.sesiones)).toEqual(sinAbierta(antes.sesiones))
    expect(despues.series).toEqual(antes.series)
    expect(despues.trabajos).toEqual(antes.trabajos)
  }, 60_000)

  it("ATQ-1JA-04 (c): al cancelar con el ancla abierta en medio y la cola sin abrir: salen las 3 siguientes, el ancla se conserva y se cuenta; hasta pasa a la fecha del ancla", async () => {
    const e = await escenario()
    const { sesiones } = await serieBase(e)
    const ancla = enLaPosicion(sesiones, 2)
    const { ejecutor } = ejecutorConGancho("sesionEnVivo.findFirst", () => abrirYa(ancla.id))
    const vistos: string[][] = []
    expect(
      await cancelarSiguientes(
        { claseId: e.claseId, sesionEnVivoId: ancla.id, ahora: T0 },
        alCancelarComoElHandler(vistos),
        ejecutor,
      ),
    ).toEqual({ sesionesCanceladas: 3, sesionesConservadas: 1 })
    expect(vistos.map((lista) => lista.length)).toEqual([3])
    expect(vistos[0]).not.toContain(ancla.trabajoId)
    expect(await estadosDe([ancla.trabajoId])).toEqual(["created"])
    const serie = await unaSerie(e.claseId)
    expect(serie.hasta.toISOString().slice(0, 10)).toBe("2027-02-05")
    expect(serie.version).toBe(1)
  }, 60_000)
})

describe("ATQ-1JA-05: el ancla que ya empezó y nadie abrió (punto 3 del manager)", () => {
  // El ancla es la del miércoles 2027-02-03, de 16:00 a 17:00 UTC (10:00 a 11:00 en Ciudad de México).
  const T1 = new Date("2027-02-03T16:30:00.000Z")
  const FIN_DEL_ANCLA = new Date("2027-02-03T17:00:00.000Z")

  it("ATQ-1JA-05 (a): a las 10:30, la hora nueva 10:00 ya pasó: su fecha no vuelve; el ancla y la cola salen con sus trabajos cancelados; { 4, 0 }", async () => {
    const e = await escenario()
    const { sesiones } = await serieBase(e)
    const ancla = enLaPosicion(sesiones, 1)
    const planes: PlanVisto[] = []
    expect(
      await editarSiguientes(
        cambioDesde(e, ancla.id, T1, { hora: "10:00" }),
        alReprogramarComoElHandler(planes),
      ),
    ).toEqual({ sesionesProgramadas: 4, sesionesConservadas: 0 })
    const despues = await sesionesDeLaClase(e.claseId)
    expect(fechasLocales(despues)).toEqual(FECHAS_BASE.filter((fecha) => fecha !== "2027-02-03"))
    expect(despues.map((sesion) => sesion.id)).not.toContain(ancla.id)
    expect(planes.map((plan) => plan.cancelar.length)).toEqual([5])
    expect(await estadosDe(sesiones.slice(1).map((sesion) => sesion.trabajoId))).toEqual(
      sesiones.slice(1).map(() => "cancelled"),
    )
    expect(await estadosDe([enLaPosicion(sesiones, 0).trabajoId])).toEqual(["created"])
  }, 60_000)

  it("ATQ-1JA-05 (b): a las 10:30, la hora nueva 11:00 es futura: su fecha vuelve a las 11:00; { 5, 0 }", async () => {
    const e = await escenario()
    const { sesiones } = await serieBase(e)
    const ancla = enLaPosicion(sesiones, 1)
    expect(
      await editarSiguientes(cambioDesde(e, ancla.id, T1), alReprogramarComoElHandler([])),
    ).toEqual({ sesionesProgramadas: 5, sesionesConservadas: 0 })
    const despues = await sesionesDeLaClase(e.claseId)
    expect(fechasLocales(despues)).toEqual(FECHAS_BASE)
    expect(enLaPosicion(despues, 1).inicio.toISOString()).toBe("2027-02-03T17:00:00.000Z")
  }, 60_000)

  it("ATQ-1JA-05 (c): en el borde, ahora = termina_en del ancla y la hora nueva = ahora: el ancla sigue en «Próximas» y su fecha vuelve con inicio = ahora", async () => {
    const e = await escenario()
    const { sesiones } = await serieBase(e)
    const ancla = enLaPosicion(sesiones, 1)
    expect(
      await editarSiguientes(
        cambioDesde(e, ancla.id, FIN_DEL_ANCLA),
        alReprogramarComoElHandler([]),
      ),
    ).toEqual({ sesionesProgramadas: 5, sesionesConservadas: 0 })
    const despues = await sesionesDeLaClase(e.claseId)
    expect(enLaPosicion(despues, 1).inicio.getTime()).toBe(FIN_DEL_ANCLA.getTime())
  }, 60_000)

  it("ATQ-1JA-05 (d): un milisegundo después del fin del ancla: 409 SESION_TERMINADA al cambiar y al cancelar, y nada cambia", async () => {
    const e = await escenario()
    const { sesiones } = await serieBase(e)
    const ancla = enLaPosicion(sesiones, 1)
    const despuesDelFin = new Date(FIN_DEL_ANCLA.getTime() + 1)
    const antes = await fotoDeLaClase(e.claseId)
    expect(
      await codigoDelError(
        editarSiguientes(cambioDesde(e, ancla.id, despuesDelFin), alReprogramarComoElHandler([])),
      ),
    ).toBe("SESION_TERMINADA")
    expect(
      await codigoDelError(
        cancelarSiguientes(
          { claseId: e.claseId, sesionEnVivoId: ancla.id, ahora: despuesDelFin },
          alCancelarComoElHandler([]),
        ),
      ),
    ).toBe("SESION_TERMINADA")
    expect(await fotoDeLaClase(e.claseId)).toEqual(antes)
  }, 60_000)

  it("ATQ-1JA-05 (e): al cancelar a las 10:30, el ancla sale con la cola: { 5, 0 }; hasta pasa a la primera (2027-02-01) y la versión sube", async () => {
    const e = await escenario()
    const { sesiones } = await serieBase(e)
    const ancla = enLaPosicion(sesiones, 1)
    expect(
      await cancelarSiguientes(
        { claseId: e.claseId, sesionEnVivoId: ancla.id, ahora: T1 },
        alCancelarComoElHandler([]),
      ),
    ).toEqual({ sesionesCanceladas: 5, sesionesConservadas: 0 })
    const despues = await sesionesDeLaClase(e.claseId)
    expect(despues.map((sesion) => sesion.id)).toEqual([enLaPosicion(sesiones, 0).id])
    const serie = await unaSerie(e.claseId)
    expect(serie.hasta.toISOString().slice(0, 10)).toBe("2027-02-01")
    expect(serie.version).toBe(1)
    expect(await estadosDe(sesiones.slice(1).map((sesion) => sesion.trabajoId))).toEqual(
      sesiones.slice(1).map(() => "cancelled"),
    )
  }, 60_000)
})

const iniciosDeTrabajos = async (ids: readonly (string | null)[]): Promise<string[]> => {
  const lista = ids.filter((id): id is string => id !== null)
  const filas = await obtenerDb().$queryRaw<{ id: string; start_after: Date }[]>`
    SELECT id::text AS id, start_after FROM pgboss.job
    WHERE name = ${COLA_CLASE_POR_COMENZAR} AND id::text = ANY(${lista}::text[])`
  const mapa = new Map(filas.map((fila) => [fila.id, fila.start_after.toISOString()]))
  return lista.map((id) => mapa.get(id) ?? "no existe")
}

const menos15 = (sesiones: readonly { inicio: Date }[]): string[] =>
  sesiones.map((sesion) => new Date(sesion.inicio.getTime() - 15 * MINUTO_MS).toISOString())

describe("ATQ-1JA-06: la hora que no existe o se repite, por HTTP (punto 5 del manager)", () => {
  const T = new Date("2027-01-10T12:00:00.000Z")

  it("ATQ-1JA-06 (a): domingos a las 02:30 en Nueva York del 7 al 21 de marzo de 2027: la del 14 (no existe) queda a las 03:30 EDT, la hora de después del salto; cada trabajo a inicio − 15 min", async () => {
    await conRelojEn(T, async () => {
      const e = await escenario()
      const respuesta = await programarPorHttp(
        e,
        cuerpoBase({
          dias: [7],
          hora: "02:30",
          desde: "2027-03-07",
          hasta: "2027-03-21",
          zona: NY,
        }),
      )
      expect(respuesta.statusCode, respuesta.body).toBe(201)
      expect(respuesta.json()).toEqual({ sesionesProgramadas: 3 })
      const sesiones = await sesionesDeLaClase(e.claseId)
      expect(sesiones.map((sesion) => sesion.inicio.toISOString())).toEqual([
        "2027-03-07T07:30:00.000Z",
        "2027-03-14T07:30:00.000Z",
        "2027-03-21T06:30:00.000Z",
      ])
      expect(horasLocales(sesiones, NY)).toEqual(["02:30", "03:30", "02:30"])
      expect(fechasLocales(sesiones, NY)).toEqual(["2027-03-07", "2027-03-14", "2027-03-21"])
      expect(await iniciosDeTrabajos(sesiones.map((sesion) => sesion.trabajoId))).toEqual(
        menos15(sesiones),
      )

      // Y la cola desde la primera, a las 02:15: la del 14 a las 03:15 EDT.
      const cola = await editarColaPorHttp(
        e,
        enLaPosicion(sesiones, 0).id,
        cuerpoDeCola({ dias: [7], hora: "02:15", hasta: "2027-03-21" }),
      )
      expect(cola.statusCode, cola.body).toBe(200)
      expect(cola.json()).toEqual({ sesionesProgramadas: 3, sesionesConservadas: 0 })
      const nuevas = await sesionesDeLaClase(e.claseId)
      expect(nuevas.map((sesion) => sesion.inicio.toISOString())).toEqual([
        "2027-03-07T07:15:00.000Z",
        "2027-03-14T07:15:00.000Z",
        "2027-03-21T06:15:00.000Z",
      ])
    })
  }, 60_000)

  it("ATQ-1JA-06 (b): domingos a la 01:30 en Nueva York del 31 de octubre al 14 de noviembre de 2027: la del 7 (se repite) queda en la más temprana, 01:30 EDT (05:30 UTC)", async () => {
    await conRelojEn(T, async () => {
      const e = await escenario()
      const respuesta = await programarPorHttp(
        e,
        cuerpoBase({
          dias: [7],
          hora: "01:30",
          desde: "2027-10-31",
          hasta: "2027-11-14",
          zona: NY,
        }),
      )
      expect(respuesta.statusCode, respuesta.body).toBe(201)
      const sesiones = await sesionesDeLaClase(e.claseId)
      expect(sesiones.map((sesion) => sesion.inicio.toISOString())).toEqual([
        "2027-10-31T05:30:00.000Z",
        "2027-11-07T05:30:00.000Z",
        "2027-11-14T06:30:00.000Z",
      ])
      expect(horasLocales(sesiones, NY)).toEqual(["01:30", "01:30", "01:30"])
    })
  }, 60_000)
})

describe("ATQ-1JA-07: la serie más larga por HTTP (punto 6 del manager)", () => {
  const T = new Date("2027-06-30T12:00:00.000Z")
  const TODOS = [1, 2, 3, 4, 5, 6, 7]

  it("ATQ-1JA-07: los 7 días del 2027-07-01 al 2028-01-01 (185): 201 exacto, un createMany y un encolarVarios de 185; la cola desde la primera, un deleteMany, un createMany, un cancelarVarios y un encolarVarios de 185; cancelar desde la primera borra la serie con un cancelarVarios de 185; las sentencias de cada operación son las mismas que con 2 sesiones", async () => {
    await conRelojEn(T, async () => {
      const chica = await escenario()
      const grande = await escenario()

      const operar = async (e: EscenarioDeEnVivo, dias: number[], hasta: string) => {
        registro.llamadas = []
        registro.encolarVarios = []
        registro.cancelarVarios = []
        registro.activo = true
        const programada = await programarPorHttp(
          e,
          cuerpoBase({ dias, hora: "18:00", desde: "2027-07-01", hasta }),
        )
        const alProgramar = {
          llamadas: [...registro.llamadas],
          encolar: [...registro.encolarVarios],
          cancelar: [...registro.cancelarVarios],
        }
        registro.activo = false
        expect(programada.statusCode, programada.body).toBe(201)
        const sesiones = await sesionesDeLaClase(e.claseId)

        registro.llamadas = []
        registro.encolarVarios = []
        registro.cancelarVarios = []
        registro.activo = true
        const cambiada = await editarColaPorHttp(
          e,
          enLaPosicion(sesiones, 0).id,
          cuerpoDeCola({ dias, hora: "19:00", hasta }),
        )
        const alCambiar = {
          llamadas: [...registro.llamadas],
          encolar: [...registro.encolarVarios],
          cancelar: [...registro.cancelarVarios],
        }
        registro.activo = false
        expect(cambiada.statusCode, cambiada.body).toBe(200)
        const nuevas = await sesionesDeLaClase(e.claseId)

        registro.llamadas = []
        registro.encolarVarios = []
        registro.cancelarVarios = []
        registro.activo = true
        const cancelada = await cancelarColaPorHttp(e, enLaPosicion(nuevas, 0).id)
        const alCancelar = {
          llamadas: [...registro.llamadas],
          encolar: [...registro.encolarVarios],
          cancelar: [...registro.cancelarVarios],
        }
        registro.activo = false
        expect(cancelada.statusCode, cancelada.body).toBe(200)
        return {
          respuestas: [programada.json(), cambiada.json(), cancelada.json()],
          sesiones,
          nuevas,
          alProgramar,
          alCambiar,
          alCancelar,
        }
      }

      const deLaChica = await operar(chica, [4, 5], "2027-07-02")
      const deLaGrande = await operar(grande, TODOS, "2028-01-01")

      expect(deLaGrande.respuestas).toEqual([
        { sesionesProgramadas: 185 },
        { sesionesProgramadas: 185, sesionesConservadas: 0 },
        { sesionesCanceladas: 185, sesionesConservadas: 0 },
      ])
      expect(deLaChica.respuestas).toEqual([
        { sesionesProgramadas: 2 },
        { sesionesProgramadas: 2, sesionesConservadas: 0 },
        { sesionesCanceladas: 2, sesionesConservadas: 0 },
      ])

      expect(deLaGrande.alProgramar.encolar).toEqual([185])
      expect(deLaGrande.alProgramar.cancelar).toEqual([])
      expect(cuantas(deLaGrande.alProgramar.llamadas, "sesionEnVivo.createMany")).toBe(1)
      expect(deLaGrande.alCambiar.cancelar).toEqual([185])
      expect(deLaGrande.alCambiar.encolar).toEqual([185])
      expect(cuantas(deLaGrande.alCambiar.llamadas, "sesionEnVivo.createMany")).toBe(1)
      expect(cuantas(deLaGrande.alCambiar.llamadas, "sesionEnVivo.deleteMany")).toBe(1)
      expect(deLaGrande.alCancelar.cancelar).toEqual([185])
      expect(deLaGrande.alCancelar.encolar).toEqual([])
      expect(cuantas(deLaGrande.alCancelar.llamadas, "sesionEnVivo.deleteMany")).toBe(1)
      expect(registro.encolar + registro.cancelar, "ni encolar ni cancelar sueltos").toBe(0)

      // Sin N+1: la misma secuencia de sentencias con 2 sesiones que con 185.
      expect(deLaGrande.alProgramar.llamadas).toEqual(deLaChica.alProgramar.llamadas)
      expect(deLaGrande.alCambiar.llamadas).toEqual(deLaChica.alCambiar.llamadas)
      expect(deLaGrande.alCancelar.llamadas).toEqual(deLaChica.alCancelar.llamadas)
      expect(deLaGrande.alProgramar.llamadas.length).toBeGreaterThan(0)

      const fechas = fechasLocales(deLaGrande.sesiones)
      expect(fechas).toHaveLength(185)
      expect(new Set(fechas).size).toBe(185)
      expect(fechas[0]).toBe("2027-07-01")
      expect(fechas.at(-1)).toBe("2028-01-01")
      expect(new Set(horasLocales(deLaGrande.sesiones))).toEqual(new Set(["18:00"]))
      expect(new Set(horasLocales(deLaGrande.nuevas))).toEqual(new Set(["19:00"]))
      expect(
        new Set(await estadosDe(deLaGrande.sesiones.map((sesion) => sesion.trabajoId))),
      ).toEqual(new Set(["cancelled"]))
      expect(new Set(await estadosDe(deLaGrande.nuevas.map((sesion) => sesion.trabajoId)))).toEqual(
        new Set(["cancelled"]),
      )
      expect(await seriesDeLaClase(grande.claseId)).toEqual([])
      expect(await sesionesDeLaClase(grande.claseId)).toEqual([])
    })
  }, 180_000)
})

const pedirSoloEsta = (
  e: EscenarioDeEnVivo,
  sesion: { id: string; inicio: Date },
  minutos: number,
) =>
  pedir({
    method: "PUT",
    url: urlSesion(e.claseId, sesion.id),
    token: e.tokenMaestro,
    payload: {
      titulo: "Solo esta",
      inicio: new Date(sesion.inicio.getTime() + minutos * MINUTO_MS).toISOString(),
      duracionMinutos: 60,
      version: 0,
    },
  })

const cancelarSoloEsta = (e: EscenarioDeEnVivo, sesionId: string) =>
  pedir({ method: "DELETE", url: urlSesion(e.claseId, sesionId), token: e.tokenMaestro })

const trabajosDeLaSesion = async (sesionId: string): Promise<string[]> => {
  const filas = await obtenerDb().$queryRaw<{ state: string }[]>`
    SELECT state::text AS state FROM pgboss.job
    WHERE name = ${COLA_CLASE_POR_COMENZAR} AND data->>'sesionEnVivoId' = ${sesionId}
    ORDER BY created_on`
  return filas.map((fila) => fila.state)
}

describe("ATQ-1JA-08: «Solo esta» a la vez que la cola de la misma serie (punto 7 del manager)", () => {
  it("ATQ-1JA-08 (a): la cola desde la tercera primero y después «Solo esta» sobre la quinta: 200 { 4, 0 } y 404 SESION_NO_ENCONTRADA; ningún trabajo vivo sin sesión", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      const sesiones = await serieBasePorHttp(e)
      const quinta = enLaPosicion(sesiones, 4)
      const [cola, sola] = await conClaseRetenida(e.claseId, [
        () => editarColaPorHttp(e, enLaPosicion(sesiones, 2).id, cuerpoDeCola()),
        () => pedirSoloEsta(e, quinta, 60),
      ])
      expect(cola?.statusCode, cola?.body).toBe(200)
      expect(cola?.json()).toEqual({ sesionesProgramadas: 4, sesionesConservadas: 0 })
      expect(sola?.statusCode, sola?.body).toBe(404)
      if (sola === undefined) throw new Error("Precondición: la respuesta de «Solo esta»")
      expect(codigoDe(sola)).toBe("SESION_NO_ENCONTRADA")
      const despues = await sesionesDeLaClase(e.claseId)
      expect(fechasLocales(despues)).toEqual(FECHAS_BASE)
      expect(horasLocales(despues)).toEqual(["10:00", "10:00", "11:00", "11:00", "11:00", "11:00"])
      expect(await trabajosDeLaSesion(quinta.id)).toEqual(["cancelled"])
      expect(await trabajosVivosHuerfanos([...sesiones, ...despues].map((s) => s.id))).toEqual([])
    })
  }, 60_000)

  it("ATQ-1JA-08 (b): «Solo esta» cancela el ancla primero y la cola desde ella llega después: 204 y 404 SESION_NO_ENCONTRADA; la serie sigue en su versión con las otras 5", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      const sesiones = await serieBasePorHttp(e)
      const ancla = enLaPosicion(sesiones, 2)
      const [sola, cola] = await conClaseRetenida(e.claseId, [
        () => cancelarSoloEsta(e, ancla.id),
        () => editarColaPorHttp(e, ancla.id, cuerpoDeCola()),
      ])
      expect(sola?.statusCode, sola?.body).toBe(204)
      expect(cola?.statusCode, cola?.body).toBe(404)
      if (cola === undefined) throw new Error("Precondición: la respuesta de la cola")
      expect(codigoDe(cola)).toBe("SESION_NO_ENCONTRADA")
      const despues = await sesionesDeLaClase(e.claseId)
      expect(fechasLocales(despues)).toEqual(FECHAS_BASE.filter((f) => f !== "2027-02-05"))
      expect((await unaSerie(e.claseId)).version).toBe(0)
      expect(await estadosDe([ancla.trabajoId])).toEqual(["cancelled"])
      expect(await trabajosVivosHuerfanos(sesiones.map((s) => s.id))).toEqual([])
    })
  }, 60_000)

  it("ATQ-1JA-08 (c): «Solo esta» mueve la quinta primero (trabajo nuevo) y la cola desde la tercera llega con la versión 0 de la serie: 200 y 200 { 4, 0 }; los dos trabajos de la quinta quedan cancelados", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      const sesiones = await serieBasePorHttp(e)
      const quinta = enLaPosicion(sesiones, 4)
      const [sola, cola] = await conClaseRetenida(e.claseId, [
        () => pedirSoloEsta(e, quinta, 60),
        () => editarColaPorHttp(e, enLaPosicion(sesiones, 2).id, cuerpoDeCola()),
      ])
      expect(sola?.statusCode, sola?.body).toBe(200)
      expect(cola?.statusCode, cola?.body).toBe(200)
      expect(cola?.json()).toEqual({ sesionesProgramadas: 4, sesionesConservadas: 0 })
      const trabajosDeLaQuinta = await trabajosDeLaSesion(quinta.id)
      expect(trabajosDeLaQuinta).toHaveLength(2)
      expect(new Set(trabajosDeLaQuinta)).toEqual(new Set(["cancelled"]))
      const despues = await sesionesDeLaClase(e.claseId)
      expect(fechasLocales(despues)).toEqual(FECHAS_BASE)
      expect((await unaSerie(e.claseId)).version).toBe(1)
      expect(await trabajosVivosHuerfanos([...sesiones, ...despues].map((s) => s.id))).toEqual([])
    })
  }, 60_000)

  it("ATQ-1JA-08 (d): la cola desde la tercera primero y después «Solo esta» cancela la primera (fuera de la cola): 200 y 204; la primera sale con su trabajo cancelado", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      const sesiones = await serieBasePorHttp(e)
      const primera = enLaPosicion(sesiones, 0)
      const [cola, sola] = await conClaseRetenida(e.claseId, [
        () => editarColaPorHttp(e, enLaPosicion(sesiones, 2).id, cuerpoDeCola()),
        () => cancelarSoloEsta(e, primera.id),
      ])
      expect(cola?.statusCode, cola?.body).toBe(200)
      expect(sola?.statusCode, sola?.body).toBe(204)
      const despues = await sesionesDeLaClase(e.claseId)
      expect(fechasLocales(despues)).toEqual(FECHAS_BASE.slice(1))
      expect(await estadosDe([primera.trabajoId])).toEqual(["cancelled"])
      expect(await trabajosVivosHuerfanos([...sesiones, ...despues].map((s) => s.id))).toEqual([])
    })
  }, 60_000)
})

describe("ATQ-1JA-09: VIVO-1JA-22 (d1) por HTTP (punto 8 del manager)", () => {
  it("ATQ-1JA-09: la clase pasa la cadena activa; se archiva y el borrado definitivo toma la fila antes que la transacción de la ruta 22: 403 SIN_ACCESO_A_LA_CLASE; ni serie, ni sesión, ni createMany, ni encolarVarios", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      const cbs = callbacksDelBorradoQueGuardan()
      let borrado: { promesa: Promise<void>; terminada: () => boolean } | undefined
      let peticion:
        { promesa: Promise<LightMyRequestResponse>; terminada: () => boolean } | undefined
      await obtenerDb().$transaction(
        async (tx) => {
          // Archivar sin confirmar: la cadena de la ruta 22 todavía lee la clase activa.
          await tx.$executeRaw`UPDATE clases SET activa = false, archivada_en = now() WHERE id = ${e.claseId}::uuid`
          const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
          if (!propio) throw new Error("Precondición: el pid de la transacción retenedora")
          const enCursoBorrado = seguir(
            borrarClaseDefinitivamente({ claseId: e.claseId, confirmado: true, ...cbs.callbacks }),
          )
          borrado = enCursoBorrado
          await esperarFormadas(propio.pid, 1, enCursoBorrado.terminada)
          registro.activo = true
          const enCursoPeticion = seguir(programarPorHttp(e))
          peticion = enCursoPeticion
          await esperarFormadas(propio.pid, 2, enCursoPeticion.terminada)
          expect(
            enCursoBorrado.terminada() || enCursoPeticion.terminada(),
            "El borrado y la ruta 22 esperaron la fila de la clase",
          ).toBe(false)
        },
        { timeout: 30_000, maxWait: 5_000 },
      )
      if (borrado === undefined || peticion === undefined) {
        throw new Error("Precondición: el borrado y la petición se lanzaron")
      }
      await borrado.promesa
      const respuesta = await peticion.promesa
      registro.activo = false
      expect(respuesta.statusCode, respuesta.body).toBe(403)
      expect(codigoDe(respuesta)).toBe("SIN_ACCESO_A_LA_CLASE")
      expect(registro.encolarVarios).toEqual([])
      expect(cuantas(registro.llamadas, "sesionEnVivo.createMany")).toBe(0)
      expect(cuantas(registro.llamadas, "serieEnVivo.create")).toBe(0)
      expect(await obtenerDb().clase.count({ where: { id: e.claseId } })).toBe(0)
      expect(await obtenerDb().serieEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
      expect(await obtenerDb().sesionEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
    })
  }, 60_000)
})

describe("ATQ-1JA-10: un fallo a la mitad no deja nada a medias (regla 8)", () => {
  it("ATQ-1JA-10 (a): ruta 23, alReprogramar cancela y encola de verdad y después lanza: las sesiones, la serie y los trabajos quedan como antes, y los trabajos nuevos no existen", async () => {
    const e = await escenario()
    await serieBase(e)
    const antes = await fotoDeLaClase(e.claseId)
    const ancla = enLaPosicion(antes.sesiones, 2)
    const falla = new Error("alReprogramar falla a propósito")
    const nuevos: string[] = []
    await expect(
      editarSiguientes(cambioDesde(e, ancla.id, T0), async (sql, plan) => {
        nuevos.push(...plan.programar.map((aviso) => aviso.trabajoId))
        await cancelarVarios(COLA_CLASE_POR_COMENZAR, plan.cancelar, { sql })
        await encolarVarios(COLA_CLASE_POR_COMENZAR, trabajosDe(plan.programar), { sql })
        throw falla
      }),
    ).rejects.toBe(falla)
    expect(nuevos).toHaveLength(4)
    expect(await fotoDeLaClase(e.claseId)).toEqual(antes)
    expect(await estadosDe(nuevos)).toEqual(nuevos.map(() => "no existe"))
  }, 60_000)

  it("ATQ-1JA-10 (b): ruta 24, alCancelar cancela de verdad y después lanza: nada cambia (ni sesiones, ni serie, ni trabajos)", async () => {
    const e = await escenario()
    await serieBase(e)
    const antes = await fotoDeLaClase(e.claseId)
    const falla = new Error("alCancelar falla a propósito")
    await expect(
      cancelarSiguientes(
        { claseId: e.claseId, sesionEnVivoId: enLaPosicion(antes.sesiones, 0).id, ahora: T0 },
        async (sql, ids) => {
          await cancelarVarios(COLA_CLASE_POR_COMENZAR, ids, { sql })
          throw falla
        },
      ),
    ).rejects.toBe(falla)
    expect(await fotoDeLaClase(e.claseId)).toEqual(antes)
  }, 60_000)

  it("ATQ-1JA-10 (c): ruta 23, la versión de la serie cambia después del createMany (escrita fuera de la clase): 409 SERIE_MODIFICADA por el updateMany condicionado; alReprogramar no se llama y las sesiones y trabajos quedan como antes", async () => {
    const e = await escenario()
    const { serieId } = await serieBase(e)
    const antes = await fotoDeLaClase(e.claseId)
    const { ejecutor, disparado } = ejecutorConGancho("sesionEnVivo.createMany", async () => {
      await obtenerDb().serieEnVivo.update({
        where: { id: serieId },
        data: { version: { increment: 1 } },
      })
    })
    let llamadas = 0
    expect(
      await codigoDelError(
        editarSiguientes(
          cambioDesde(e, enLaPosicion(antes.sesiones, 2).id, T0),
          () => {
            llamadas += 1
            return Promise.resolve()
          },
          ejecutor,
        ),
      ),
    ).toBe("SERIE_MODIFICADA")
    expect(disparado()).toBe(true)
    expect(llamadas).toBe(0)
    const despues = await fotoDeLaClase(e.claseId)
    expect(despues.sesiones).toEqual(antes.sesiones)
    expect(despues.trabajos).toEqual(antes.trabajos)
  }, 60_000)
})

// Programa por HTTP y devuelve las sesiones de la serie nueva (la clase puede tener otras).
const programarYLeer = async (e: EscenarioDeEnVivo, cuerpo: object) => {
  const previas = new Set((await seriesDeLaClase(e.claseId)).map((serie) => serie.id))
  const respuesta = await programarPorHttp(e, cuerpo)
  const nueva = (await seriesDeLaClase(e.claseId)).find((serie) => !previas.has(serie.id))
  const sesiones =
    nueva === undefined
      ? []
      : await obtenerDb().sesionEnVivo.findMany({
          where: { serieId: nueva.id },
          orderBy: { inicio: "asc" },
          select: { id: true, inicio: true, trabajoId: true },
        })
  return { respuesta, serie: nueva, sesiones }
}

describe("ATQ-1JA-11 a 13: zonas raras y mal formadas por HTTP (N-44 y la lista de §E10.12)", () => {
  const T = new Date("2027-01-10T12:00:00.000Z")
  const TRES_DIAS = {
    dias: [1, 2, 3, 4, 5, 6, 7],
    hora: "12:00",
    desde: "2027-03-15",
    hasta: "2027-03-17",
  }

  it("ATQ-1JA-11: las zonas que Node no reconoce dan 400 «zona: La zona horaria no es válida», nunca 500, y nada se escribe; las que reconoce se guardan tal cual y sus sesiones caen a las 12:00 locales", async () => {
    await conRelojEn(T, async () => {
      const e = await escenario()
      const invalidas = [
        " ",
        " America/Mexico_City",
        "America/Mexico_City ",
        "../",
        "../../etc/passwd",
        "America/Mexico_City\u0000",
        "Etc/Unknown",
        "Factory",
        "Z",
        "a".repeat(64),
        "America/" + "x".repeat(60),
      ]
      for (const zona of invalidas) {
        const { respuesta } = await programarYLeer(e, cuerpoBase({ ...TRES_DIAS, zona }))
        expect(respuesta.statusCode, `${JSON.stringify(zona)}: ${respuesta.body}`).toBe(400)
        expect(codigoDe(respuesta)).toBe("VALIDACION")
        expect(respuesta.json().error.mensaje).toBe("zona: La zona horaria no es válida")
      }
      for (const zona of [123, null, ["America/Mexico_City"], { zona: MX }]) {
        const { respuesta } = await programarYLeer(e, cuerpoBase({ ...TRES_DIAS, zona }))
        expect(respuesta.statusCode, `${JSON.stringify(zona)}: ${respuesta.body}`).toBe(400)
        expect(respuesta.json().error.mensaje).toBe("zona: La zona horaria no es válida")
      }
      expect(await seriesDeLaClase(e.claseId)).toEqual([])

      const validas = [
        "UTC",
        "utc",
        "GMT",
        "america/mexico_city",
        "US/Eastern",
        "EST5EDT",
        "+05:30",
        "-03:00",
        "+14:00",
        "-00:00",
        "Etc/GMT+5",
        "Etc/GMT-14",
        "Pacific/Kiritimati",
        "Asia/Kathmandu",
        "Australia/Lord_Howe",
        "America/Santiago",
        "Asia/Beirut",
        "Europe/Kiev",
      ]
      for (const zona of validas) {
        const { respuesta, serie, sesiones } = await programarYLeer(
          e,
          cuerpoBase({ ...TRES_DIAS, zona }),
        )
        expect(respuesta.statusCode, `${zona}: ${respuesta.body}`).toBe(201)
        expect(serie?.zona).toBe(zona)
        expect(fechasLocales(sesiones, zona), zona).toEqual([
          "2027-03-15",
          "2027-03-16",
          "2027-03-17",
        ])
        expect(horasLocales(sesiones, zona), zona).toEqual(["12:00", "12:00", "12:00"])
      }
    })
  }, 120_000)

  it("ATQ-1JA-12: las que cambian a medianoche o por 30 minutos: Santiago 00:00 el 2027-09-05 (no existe) ⇒ 01:00; Santiago 23:30 el 2027-04-03 (se repite) ⇒ la más temprana; Lord Howe 02:15 el 2027-10-03 ⇒ 02:45; Beirut 00:30 el 2027-03-28 ⇒ 01:30; una por fecha y en orden", async () => {
    await conRelojEn(T, async () => {
      const e = await escenario()
      const casos: [string, string, string, string, string[]][] = [
        ["America/Santiago", "00:00", "2027-09-04", "2027-09-06", ["00:00", "01:00", "00:00"]],
        ["America/Santiago", "23:30", "2027-04-02", "2027-04-04", ["23:30", "23:30", "23:30"]],
        ["Australia/Lord_Howe", "02:15", "2027-10-02", "2027-10-04", ["02:15", "02:45", "02:15"]],
        ["Asia/Beirut", "00:30", "2027-03-27", "2027-03-29", ["00:30", "01:30", "00:30"]],
      ]
      for (const [zona, hora, desde, hasta, horas] of casos) {
        const { respuesta, sesiones } = await programarYLeer(
          e,
          cuerpoBase({ dias: [1, 2, 3, 4, 5, 6, 7], hora, desde, hasta, zona }),
        )
        expect(respuesta.statusCode, `${zona} ${hora}: ${respuesta.body}`).toBe(201)
        expect(fechasLocales(sesiones, zona), `${zona} ${hora}`).toEqual([
          desde,
          sumarDiasIso(desde, 1),
          hasta,
        ])
        expect(horasLocales(sesiones, zona), `${zona} ${hora}`).toEqual(horas)
      }
      const santiagoRepetida = await obtenerDb().sesionEnVivo.findFirst({
        where: {
          claseId: e.claseId,
          inicio: {
            gte: new Date("2027-04-04T00:00:00.000Z"),
            lt: new Date("2027-04-04T12:00:00.000Z"),
          },
        },
        select: { inicio: true },
      })
      expect(santiagoRepetida?.inicio.toISOString()).toBe("2027-04-04T02:30:00.000Z")
    })
  }, 120_000)

  it("ATQ-1JA-13: hasta al cancelar es la fecha local en la zona de la serie, no la de UTC: Kiritimati a las 02:00 (UTC del día anterior) y Tijuana a las 23:30 (UTC del día siguiente); la vista del maestro la da igual", async () => {
    await conRelojEn(T, async () => {
      for (const [zona, hora] of [
        ["Pacific/Kiritimati", "02:00"],
        ["America/Tijuana", "23:30"],
      ] as const) {
        const e = await escenario()
        const { respuesta, sesiones } = await programarYLeer(
          e,
          cuerpoBase({ ...TRES_DIAS, hora, zona }),
        )
        expect(respuesta.statusCode, respuesta.body).toBe(201)
        expect(fechasLocales(sesiones, zona)).toEqual(["2027-03-15", "2027-03-16", "2027-03-17"])
        const primera = enLaPosicion(sesiones, 0)
        expect(primera.inicio.toISOString().slice(0, 10), "la fecha UTC difiere").not.toBe(
          "2027-03-15",
        )
        const cancelada = await cancelarColaPorHttp(e, enLaPosicion(sesiones, 1).id)
        expect(cancelada.statusCode, cancelada.body).toBe(200)
        expect(cancelada.json()).toEqual({ sesionesCanceladas: 2, sesionesConservadas: 0 })
        const [fila] = await obtenerDb().$queryRaw<{ hasta: string }[]>`
          SELECT hasta::text AS hasta FROM series_en_vivo WHERE clase_id = ${e.claseId}::uuid`
        expect(fila?.hasta, zona).toBe("2027-03-15")
        const lista = await pedir({
          method: "GET",
          url: `${urlSesiones(e.claseId)}?momento=proximas&limite=10`,
          token: e.tokenMaestro,
        })
        expect(lista.statusCode, lista.body).toBe(200)
        const [vista] = (lista.json() as { sesiones: { serie?: { hasta: string } }[] }).sesiones
        expect(vista?.serie?.hasta, zona).toBe("2027-03-15")
      }
    })
  }, 120_000)
})

const sumarDiasIso = (fecha: string, dias: number): string => {
  const [ano, mes, dia] = fecha.split("-").map(Number) as [number, number, number]
  return new Date(Date.UTC(ano, mes - 1, dia + dias)).toISOString().slice(0, 10)
}

describe("ATQ-1JA-14 y 15: el cuerpo y los identificadores", () => {
  it("ATQ-1JA-14 (a): llaves de más en la ruta 22 (claseId de otra clase, creadoPor, serieId, id, version, sesionesProgramadas) se ignoran: la serie nace en la clase de la ruta, con su id, versión 0 y el maestro como autor", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      const intruso = randomUUID()
      const respuesta = await programarPorHttp(
        e,
        cuerpoBase({
          claseId: e.claseAjenaId,
          creadoPor: intruso,
          serieId: intruso,
          id: intruso,
          version: 9,
          sesionesProgramadas: 99,
          mascara: 127,
        }),
      )
      expect(respuesta.statusCode, respuesta.body).toBe(201)
      expect(respuesta.json()).toEqual({ sesionesProgramadas: 6 })
      const serie = await unaSerie(e.claseId)
      expect(serie.id).not.toBe(intruso)
      expect(serie.version).toBe(0)
      expect(serie.dias).toBe(21)
      expect(await seriesDeLaClase(e.claseAjenaId)).toEqual([])
      const autores = await obtenerDb().sesionEnVivo.findMany({
        where: { claseId: e.claseId },
        select: { creadoPor: true },
      })
      expect(new Set(autores.map((fila) => fila.creadoPor))).toEqual(new Set([e.maestro.id]))
    })
  }, 60_000)

  it("ATQ-1JA-14 (b): cuerpos fuera de contrato en las rutas 22 y 23 dan 400 con su campo, nunca 500, y nada se escribe; 00:00 y 23:59 se aceptan", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      const malos22: Record<string, unknown>[] = [
        { dias: [1.5] },
        { dias: ["1"] },
        { dias: [1, 1] },
        { dias: [0] },
        { dias: "1" },
        { dias: [1, 2, 3, 4, 5, 6, 7, 1] },
        { hora: "7:00" },
        { hora: "07:00:00" },
        { hora: " 07:00" },
        { hora: 700 },
        { desde: "2027-2-1" },
        { desde: "2027-02-01T00:00:00Z" },
        { hasta: null },
        { duracionMinutos: 0 },
        { duracionMinutos: -5 },
        { duracionMinutos: 1.5 },
        { duracionMinutos: "60" },
        { titulo: "   " },
        { titulo: "" },
      ]
      for (const cambios of malos22) {
        const respuesta = await programarPorHttp(e, cuerpoBase(cambios))
        expect(respuesta.statusCode, `${JSON.stringify(cambios)}: ${respuesta.body}`).toBe(400)
        expect(codigoDe(respuesta)).toBe("VALIDACION")
        const campo = Object.keys(cambios)[0] ?? ""
        expect(respuesta.json().error.mensaje, JSON.stringify(cambios)).toMatch(
          new RegExp(`^${campo}(\\.\\d+)?: `),
        )
      }
      for (const cuerpo of [null, [], "serie", 7]) {
        const respuesta = await obtenerApp().inject({
          method: "POST",
          url: urlSeries(e.claseId),
          payload: JSON.stringify(cuerpo),
          headers: {
            authorization: `Bearer ${e.tokenMaestro}`,
            "content-type": "application/json",
          },
        })
        expect(respuesta.statusCode, `${JSON.stringify(cuerpo)}: ${respuesta.body}`).toBe(400)
      }
      expect(await seriesDeLaClase(e.claseId)).toEqual([])

      const sesiones = await serieBasePorHttp(e)
      const antes = await fotoDeLaClase(e.claseId)
      const ancla = enLaPosicion(sesiones, 2)
      const malos23: Record<string, unknown>[] = [
        { version: -1 },
        { version: 1.5 },
        { version: "0" },
        { version: null },
        { hasta: "2027-02-30" },
        { dias: [] },
        { hora: "24:00" },
      ]
      for (const cambios of malos23) {
        const respuesta = await editarColaPorHttp(e, ancla.id, cuerpoDeCola(cambios))
        expect(respuesta.statusCode, `${JSON.stringify(cambios)}: ${respuesta.body}`).toBe(400)
        expect(codigoDe(respuesta)).toBe("VALIDACION")
      }
      const sinVersion = await editarColaPorHttp(e, ancla.id, {
        titulo: "Serie de ataque",
        duracionMinutos: 60,
        dias: [1, 3, 5],
        hora: "11:00",
        hasta: "2027-02-12",
      })
      expect(sinVersion.statusCode, sinVersion.body).toBe(400)
      expect(await fotoDeLaClase(e.claseId)).toEqual(antes)

      for (const hora of ["00:00", "23:59"]) {
        const otra = await escenario()
        const respuesta = await programarPorHttp(otra, cuerpoBase({ hora, desde: "2027-02-02" }))
        expect(respuesta.statusCode, `${hora}: ${respuesta.body}`).toBe(201)
        const deLaOtra = await sesionesDeLaClase(otra.claseId)
        expect(new Set(horasLocales(deLaOtra))).toEqual(new Set([hora]))
      }
    })
  }, 120_000)

  it("ATQ-1JA-14 (c): un título con un carácter nulo o de control no da 500 ni en la ruta 22 ni en la ruta 2 (la misma regla de título)", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      for (const titulo of ["Álgebra\u0000en vivo", "Álgebra\u0007", "‮ovivne"]) {
        const serie = await programarPorHttp(e, cuerpoBase({ titulo }))
        const sola = await pedir({
          method: "POST",
          url: urlSesiones(e.claseId),
          token: e.tokenMaestro,
          payload: {
            titulo,
            inicio: "2027-02-02T16:00:00.000Z",
            duracionMinutos: 60,
          },
        })
        expect(serie.statusCode, `ruta 22 ${JSON.stringify(titulo)}: ${serie.body}`).toBeLessThan(
          500,
        )
        expect(sola.statusCode, `ruta 2 ${JSON.stringify(titulo)}: ${sola.body}`).toBeLessThan(500)
        expect(
          serie.statusCode === 201,
          `ruta 22 y ruta 2 deciden igual: ${JSON.stringify(titulo)}`,
        ).toBe(sola.statusCode === 201)
      }
    })
  }, 60_000)

  it("ATQ-1JA-15: un ancla de esta clase pedida por el maestro (o el admin) de otra clase con la ruta de su propia clase: 404 SESION_NO_ENCONTRADA en las rutas 23 y 24, y nada cambia", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      const sesiones = await serieBasePorHttp(e)
      const antes = await fotoDeLaClase(e.claseId)
      const ancla = enLaPosicion(sesiones, 2)
      for (const token of [e.tokenMaestroAjeno, e.tokenAdmin]) {
        const cambio = await pedir({
          method: "PUT",
          url: urlSiguientes(e.claseAjenaId, ancla.id),
          token,
          payload: cuerpoDeCola(),
        })
        expect(cambio.statusCode, cambio.body).toBe(404)
        expect(codigoDe(cambio)).toBe("SESION_NO_ENCONTRADA")
        const cancelacion = await pedir({
          method: "DELETE",
          url: urlSiguientes(e.claseAjenaId, ancla.id),
          token,
        })
        expect(cancelacion.statusCode, cancelacion.body).toBe(404)
        expect(codigoDe(cancelacion)).toBe("SESION_NO_ENCONTRADA")
      }
      expect(await fotoDeLaClase(e.claseId)).toEqual(antes)
      expect(await seriesDeLaClase(e.claseAjenaId)).toEqual([])
    })
  }, 60_000)
})

// La respuesta de «Solo esta» sobre una sesión de una serie trae la serie (sin version ni zona para nadie
// que no gestione); se valida con el esquema compartido para que una llave de más no pase.
describe("ATQ-1JA-16: la respuesta de «Solo esta» con serie pasa el esquema estricto", () => {
  it("ATQ-1JA-16: PUT «Solo esta» de una sesión de serie: 200 y sesionEnVivoRespuestaSchema la acepta; serie con zona y versión de la serie", async () => {
    await conRelojEn(T0, async () => {
      const e = await escenario()
      const sesiones = await serieBasePorHttp(e)
      const respuesta = await pedirSoloEsta(e, enLaPosicion(sesiones, 1), 30)
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      const { sesion } = sesionEnVivoRespuestaSchema.parse(respuesta.json())
      expect(sesion.serie).toMatchObject({
        dias: [1, 3, 5],
        hasta: "2027-02-12",
        zona: MX,
        version: 0,
      })
    })
  }, 60_000)
})

// §E10.4, «Estados y casos límite»: «Abierta, cerrada o terminada: nunca se edita ni se cancela; en la
// cola se conserva y se cuenta (DH-66 (a))». Una terminada sin abrir puede quedar en la cola (inicio ≥
// el del ancla) cuando el ancla dura más: «Solo esta» alarga el ancla a 180 minutos y mueve la tercera
// al mismo miércoles, de 10:30 a 10:45. A las 11:00 el ancla sigue en «Próximas» y la tercera ya está
// en «Anteriores».
describe("ATQ-1JA-17: una terminada sin abrir dentro de la cola", () => {
  const A_LAS_11 = new Date("2027-02-03T17:00:00.000Z")

  const prepararTerminadaEnLaCola = async () => {
    const e = await escenario()
    const sesiones = await serieBasePorHttp(e)
    const ancla = enLaPosicion(sesiones, 1)
    const tercera = enLaPosicion(sesiones, 2)
    const alargada = await pedir({
      method: "PUT",
      url: urlSesion(e.claseId, ancla.id),
      token: e.tokenMaestro,
      payload: {
        titulo: "Serie de ataque",
        inicio: ancla.inicio.toISOString(),
        duracionMinutos: 180,
        version: 0,
      },
    })
    expect(alargada.statusCode, alargada.body).toBe(200)
    const movida = await pedir({
      method: "PUT",
      url: urlSesion(e.claseId, tercera.id),
      token: e.tokenMaestro,
      payload: {
        titulo: "Serie de ataque",
        inicio: "2027-02-03T16:30:00.000Z",
        duracionMinutos: 15,
        version: 0,
      },
    })
    expect(movida.statusCode, movida.body).toBe(200)
    return { e, sesiones, ancla, tercera }
  }

  it("ATQ-1JA-17 (a): ruta 24 desde el ancla en curso: la tercera, terminada sin abrir, se conserva y se cuenta ({ 4, 1 })", async () => {
    const { e, ancla, tercera } = await conRelojEn(T0, prepararTerminadaEnLaCola)
    await conRelojEn(A_LAS_11, async () => {
      const token = await firmarTokenDePrueba({ usuarioId: e.maestro.id })
      const respuesta = await pedir({
        method: "DELETE",
        url: urlSiguientes(e.claseId, ancla.id),
        token,
      })
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      const quedan = await sesionesDeLaClase(e.claseId)
      expect(
        quedan.map((sesion) => sesion.id),
        "la terminada de la cola se conserva",
      ).toContain(tercera.id)
      expect(respuesta.json()).toEqual({ sesionesCanceladas: 4, sesionesConservadas: 1 })
    })
  }, 60_000)

  it("ATQ-1JA-17 (b): ruta 23 desde el ancla en curso, a las 12:00: la tercera, terminada sin abrir, se conserva, se cuenta y su fecha no se repite", async () => {
    const { e, ancla, tercera } = await conRelojEn(T0, prepararTerminadaEnLaCola)
    await conRelojEn(A_LAS_11, async () => {
      const token = await firmarTokenDePrueba({ usuarioId: e.maestro.id })
      const respuesta = await pedir({
        method: "PUT",
        url: urlSiguientes(e.claseId, ancla.id),
        token,
        payload: cuerpoDeCola({ hora: "12:00" }),
      })
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      const quedan = await sesionesDeLaClase(e.claseId)
      expect(
        quedan.map((sesion) => sesion.id),
        "la terminada de la cola se conserva",
      ).toContain(tercera.id)
      expect(fechasLocales(quedan).filter((fecha) => fecha === "2027-02-03")).toHaveLength(1)
      // Desde el 2027-02-03: el 3 lo ocupa la terminada; se crean el 5, el 8, el 10 y el 12.
      expect(respuesta.json()).toEqual({ sesionesProgramadas: 4, sesionesConservadas: 1 })
    })
  }, 60_000)
})
