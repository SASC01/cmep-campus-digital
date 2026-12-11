import { randomUUID } from "node:crypto"

import { pino } from "pino"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { inicializarAuth } from "../src/adapters/auth/index.js"
import { cerrarConexion, inicializarDb, obtenerDb } from "../src/adapters/db/cliente.js"
import {
  encolarCopiasDePendientes,
  leerSesionesParaSondeo,
  registrarGrabaciones,
} from "../src/adapters/db/index.js"
import {
  asegurarCola,
  buscarTrabajo,
  describirCola,
  detenerCola,
  encolar,
  iniciarCola,
} from "../src/adapters/queue/index.js"
import { opcionesDeAuth } from "../src/config/auth.js"
import { opcionesDeCola } from "../src/config/cola.js"
import { cargarEnv } from "../src/config/env.js"
import {
  COLA_SONDEO_GRABACIONES,
  COLA_SONDEO_GRABACIONES_FALLIDO,
  CRON_SONDEO_GRABACIONES,
} from "../src/core/eventos/envivo.js"
import {
  procesarSondeoDeGrabaciones,
  programarSondeoDeGrabaciones,
  registrarConsumidoresDeEnVivo,
  type DependenciasDelSondeo,
  type RepositorioDelSondeo,
} from "../src/workers/envivo.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import {
  borrarGrabacionesDePrueba,
  crearEscenarioDeEnVivo,
  crearGrabacionDePrueba,
  crearSesionDePrueba,
  leerGrabacionPorRecordId,
  marcaDeGrabaciones,
  trabajosDeCopia,
} from "./ayudas-envivo.js"
import {
  crearFuenteDelVideoEnMemoria,
  crearProveedorDeGrabacionesEnMemoria,
  type ProveedorDeGrabacionesEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// ENVIVO-01d. VIVO-1D07 (el sondeo de punta a punta con el doble) y VIVO-1D08 (la programación). El
// sondeo se llama directo con un reloj fijo en una ventana propia de cada caso (años sin otras
// sesiones), así las sesiones de otros archivos no entran en sus páginas. El recorrido por pg-boss
// (la falla de la base que se propaga) y la copia usan colas propias de este archivo, nunca
// SONDEO_GRABACIONES ni COPIAR_GRABACION (N-06).

const idsUsuarios: string[] = []
const idsClases: string[] = []
const marca = marcaDeGrabaciones()
let siguiente = 0

const COLAS = {
  sondeo: "PRUEBA_SONDEO_GRABACIONES",
  sondeoFallidos: "PRUEBA_SONDEO_GRABACIONES_FALLIDO",
  copiar: "PRUEBA_COPIAR_GRABACION",
  programada: "PRUEBA_SONDEO_PROGRAMADO",
}

const DIA_MS = 86_400_000

interface RegistroDeLog {
  nivel: "info" | "warn" | "error"
  obj: unknown
}
const registros: RegistroDeLog[] = []
const log = {
  info: (obj: unknown) => registros.push({ nivel: "info", obj }),
  warn: (obj: unknown) => registros.push({ nivel: "warn", obj }),
  error: (obj: unknown) => registros.push({ nivel: "error", obj }),
}

const REPOSITORIO: RepositorioDelSondeo = {
  leerSesionesParaSondeo: (filtro) => leerSesionesParaSondeo(filtro),
  registrarGrabaciones: (listadas) => registrarGrabaciones(listadas),
  encolarCopiasDePendientes: (alEncolar) => encolarCopiasDePendientes(alEncolar),
}

// El repositorio de la falla de la base: una página de una sesión (inventada, sin fila) y la base
// falla al registrarla, dentro del mismo bloque que atrapa las fallas del proveedor; esa captura no
// debe tragarla.
const REPOSITORIO_QUE_FALLA: RepositorioDelSondeo = {
  ...REPOSITORIO,
  leerSesionesParaSondeo: () =>
    Promise.resolve([
      { id: randomUUID(), meetingId: "reunion-de-la-falla-de-la-base", abiertaEn: new Date() },
    ]),
  registrarGrabaciones: () => Promise.reject(new Error("falla de la base simulada")),
}

type PoliticaConFallidos = NonNullable<Parameters<typeof asegurarCola>[1]> & { deadLetter: string }

beforeAll(async () => {
  const env = cargarEnv()
  inicializarDb({ connectionString: env.DATABASE_URL })
  await inicializarAuth(opcionesDeAuth(env))
  await iniciarCola({ ...opcionesDeCola(env, "worker"), log: pino({ level: "silent" }) })
  const retencion = { retentionSeconds: 3600, deleteAfterSeconds: 3600 }
  await asegurarCola(COLAS.sondeoFallidos, retencion)
  const politica: PoliticaConFallidos = {
    retryLimit: 1,
    retryDelay: 1,
    retryBackoff: false,
    expireInSeconds: 30,
    deadLetter: COLAS.sondeoFallidos,
    ...retencion,
  }
  await asegurarCola(COLAS.sondeo, politica)
  await asegurarCola(COLAS.copiar, retencion)
  await asegurarCola(COLAS.programada, retencion)
  await registrarConsumidoresDeEnVivo(
    {
      proveedor: crearProveedorDeGrabacionesEnMemoria().proveedor,
      fuenteDelVideo: crearFuenteDelVideoEnMemoria(false).fuente,
      reloj: () => new Date(),
      log,
    },
    { sondeo: COLAS.sondeo, copiar: COLAS.copiar },
    REPOSITORIO_QUE_FALLA,
  )
}, 30_000)

afterAll(async () => {
  await borrarGrabacionesDePrueba(marca)
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await detenerCola()
  await cerrarConexion()
})

const nuevoRecordId = (): string => {
  siguiente += 1
  return `${marca}-${String(siguiente)}`
}

const esperarHasta = async (condicion: () => Promise<boolean>, limiteMs = 25_000) => {
  const limite = Date.now() + limiteMs
  while (Date.now() < limite) {
    if (await condicion()) return
    await new Promise((resolver) => setTimeout(resolver, 200))
  }
  throw new Error("esperarHasta agotó el tiempo límite")
}

// Sesiones abiertas en `abiertas` (fechas), en una clase nueva, con una grabación publicada en el
// doble por cada una.
const sembrar = async (doble: ProveedorDeGrabacionesEnMemoria, abiertas: readonly Date[]) => {
  const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
  const sesiones: { meetingId: string; recordId: string }[] = []
  for (const abiertaEn of abiertas) {
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      inicio: abiertaEn,
      abiertaEn,
    })
    const recordId = nuevoRecordId()
    doble.grabaciones.set(sesion.meetingId, [
      {
        recordId,
        meetingId: sesion.meetingId,
        inicio: abiertaEn,
        fin: new Date(abiertaEn.getTime() + 3_600_000),
      },
    ])
    sesiones.push({ meetingId: sesion.meetingId, recordId })
  }
  return { e, sesiones }
}

const dependencias = (
  doble: ProveedorDeGrabacionesEnMemoria,
  ahora: Date,
  disponible = false,
): DependenciasDelSondeo => ({
  proveedor: doble.proveedor,
  fuenteDelVideo: crearFuenteDelVideoEnMemoria(disponible).fuente,
  reloj: () => ahora,
  log,
})

const preguntadas = (doble: ProveedorDeGrabacionesEnMemoria): string[][] =>
  doble.llamadas.flatMap((l) =>
    l.operacion === "grabacionesDeReuniones" ? [l.datos.meetingIds] : [],
  )

const colasDePrueba = { sondeo: COLAS.sondeo, copiar: COLAS.copiar }

describe("VIVO-1D07: el sondeo de punta a punta con el doble", () => {
  it("VIVO-1D07: una sesión abierta hace 2 días con una grabación publicada queda registrada; una abierta hace 31 días no se pregunta", async () => {
    const ahora = new Date("2001-01-15T12:00:00.000Z")
    const doble = crearProveedorDeGrabacionesEnMemoria()
    const { e, sesiones } = await sembrar(doble, [
      new Date(ahora.getTime() - 2 * DIA_MS),
      new Date(ahora.getTime() - 31 * DIA_MS),
    ])
    const [reciente, vieja] = sesiones
    if (reciente === undefined || vieja === undefined) throw new Error("Precondición: dos sesiones")

    const resultado = await procesarSondeoDeGrabaciones(
      dependencias(doble, ahora),
      REPOSITORIO,
      colasDePrueba,
    )

    expect(resultado).toEqual({
      paginas: 1,
      fallidas: 0,
      registradas: 1,
      descartadas: 0,
      copiasEncoladas: 0,
    })
    expect(preguntadas(doble)).toEqual([[reciente.meetingId]])
    const registrada = await leerGrabacionPorRecordId(reciente.recordId)
    expect(registrada).toMatchObject({ estado: "pendiente", clases: [{ claseId: e.claseId }] })
    expect(await leerGrabacionPorRecordId(vieja.recordId)).toBeNull()
  })

  it("VIVO-1D07: con 45 sesiones, tres páginas y tres llamadas (20, 20 y 5)", async () => {
    const ahora = new Date("2002-06-15T12:00:00.000Z")
    const doble = crearProveedorDeGrabacionesEnMemoria()
    const abiertas = Array.from(
      { length: 45 },
      (_, i) => new Date(ahora.getTime() - 20 * DIA_MS + i * 60_000),
    )
    const { sesiones } = await sembrar(doble, abiertas)

    const resultado = await procesarSondeoDeGrabaciones(
      dependencias(doble, ahora),
      REPOSITORIO,
      colasDePrueba,
    )

    expect(resultado).toMatchObject({ paginas: 3, fallidas: 0, registradas: 45 })
    expect(preguntadas(doble).map((pagina) => pagina.length)).toEqual([20, 20, 5])
    expect(preguntadas(doble).flat()).toEqual(sesiones.map((s) => s.meetingId))
  }, 60_000)

  it("VIVO-1D07 (M-02): el proveedor caído en una página: esa página no registra, el trabajo termina sin error con un solo warn limpio, y las otras páginas sí se registran", async () => {
    const ahora = new Date("2003-03-15T12:00:00.000Z")
    const doble = crearProveedorDeGrabacionesEnMemoria()
    const abiertas = Array.from(
      { length: 45 },
      (_, i) => new Date(ahora.getTime() - 10 * DIA_MS + i * 60_000),
    )
    const { sesiones } = await sembrar(doble, abiertas)
    doble.fallarEnLlamadas.add(2)
    const desde = registros.length

    const resultado = await procesarSondeoDeGrabaciones(
      dependencias(doble, ahora),
      REPOSITORIO,
      colasDePrueba,
    )

    expect(resultado).toMatchObject({ paginas: 3, fallidas: 1, registradas: 25 })
    for (const [indice, sesion] of sesiones.entries()) {
      const registrada = await leerGrabacionPorRecordId(sesion.recordId)
      if (indice >= 20 && indice < 40) expect(registrada, String(indice)).toBeNull()
      else expect(registrada, String(indice)).not.toBeNull()
    }
    const avisos = registros.slice(desde).filter((r) => r.nivel === "warn")
    expect(avisos).toHaveLength(1)
    expect(avisos[0]?.obj).toMatchObject({ llamada: "getRecordings", reuniones: 20 })
    const texto = JSON.stringify(avisos[0]?.obj)
    for (const sesion of sesiones) {
      expect(texto).not.toContain(sesion.meetingId)
      expect(texto).not.toContain(sesion.recordId)
    }
    for (const prohibido of ["http", "checksum", "secret", "BBB_"]) {
      expect(texto).not.toContain(prohibido)
    }
  }, 60_000)

  it("VIVO-1D07 (M-02): una falla de la base se propaga: el trabajo falla y pg-boss lo reintenta hasta su cola de fallidos", async () => {
    await expect(
      procesarSondeoDeGrabaciones(
        dependencias(crearProveedorDeGrabacionesEnMemoria(), new Date()),
        REPOSITORIO_QUE_FALLA,
        colasDePrueba,
      ),
    ).rejects.toThrow("falla de la base simulada")

    const id = randomUUID()
    await encolar(COLAS.sondeo, {}, { id })
    await esperarHasta(async () => (await buscarTrabajo(COLAS.sondeo, id))?.estado === "failed")
    const reintentos = await obtenerDb().$queryRaw<{ retry_count: number }[]>`
      SELECT retry_count FROM pgboss.job WHERE name = ${COLAS.sondeo} AND id = ${id}::uuid`
    expect(reintentos[0]?.retry_count).toBe(1)
    await esperarHasta(async () => {
      const [fila] = await obtenerDb().$queryRaw<{ n: number }[]>`
        SELECT count(*)::int AS n FROM pgboss.job WHERE name = ${COLAS.sondeoFallidos}`
      return (fila?.n ?? 0) > 0
    })
  }, 60_000)

  it("VIVO-1D07: con la fuente «no disponible» no se encola ninguna copia; con una disponible, una por cada pendiente, también las de hace más de 30 días", async () => {
    const ahora = new Date("2004-08-15T12:00:00.000Z")
    const doble = crearProveedorDeGrabacionesEnMemoria()
    const reciente = await crearGrabacionDePrueba({ recordId: nuevoRecordId() })
    const antigua = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      grabadaEn: new Date(Date.now() - 400 * DIA_MS),
    })
    const lista = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), estado: "lista" })
    const borrada = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), estado: "borrada" })

    const sinFuente = await procesarSondeoDeGrabaciones(
      dependencias(doble, ahora, false),
      REPOSITORIO,
      colasDePrueba,
    )
    expect(sinFuente.copiasEncoladas).toBe(0)
    for (const { id } of [reciente, antigua]) {
      expect(await trabajosDeCopia(COLAS.copiar, id)).toEqual([])
    }

    const conFuente = await procesarSondeoDeGrabaciones(
      dependencias(doble, ahora, true),
      REPOSITORIO,
      colasDePrueba,
    )
    expect(conFuente.copiasEncoladas).toBeGreaterThanOrEqual(2)
    for (const { id } of [reciente, antigua]) {
      expect(await trabajosDeCopia(COLAS.copiar, id)).toEqual([{ id, datos: { grabacionId: id } }])
    }
    for (const { id } of [lista, borrada]) {
      expect(await trabajosDeCopia(COLAS.copiar, id)).toEqual([])
    }
  })
})

describe("VIVO-1D07 (T-45): ningún dato de una grabación del proveedor traba el sondeo", () => {
  it("VIVO-1D07 (T-45): una mala entre buenas en la primera página, todas malas en la intermedia y una ajena en la última; lo bueno se registra, lo que no cabe se normaliza, lo demás se descarta con un warn por página solo con la cifra; la segunda corrida no registra a medias ni repite filas", async () => {
    const ahora = new Date("2005-06-15T12:00:00.000Z")
    const doble = crearProveedorDeGrabacionesEnMemoria()
    const abiertas = Array.from(
      { length: 45 },
      (_, i) => new Date(ahora.getTime() - 5 * DIA_MS + i * 60_000),
    )
    const { sesiones } = await sembrar(doble, abiertas)
    const meetingDe = (i: number): string => {
      const sesion = sesiones[i]
      if (sesion === undefined) throw new Error(`Precondición: la sesión ${String(i)}`)
      return sesion.meetingId
    }
    const agregar = (i: number, extra: object) => {
      const meetingId = meetingDe(i)
      const actuales = doble.grabaciones.get(meetingId) ?? []
      const base = actuales[0]
      if (base === undefined) throw new Error("Precondición: la grabación sembrada")
      doble.grabaciones.set(meetingId, [...actuales, { ...base, ...extra }])
    }
    // Página 1: una que no cabe en INTEGER (se normaliza) y dos con un recordID imposible.
    const enorme = nuevoRecordId()
    const inicioEnorme = abiertas[3] ?? ahora
    agregar(3, {
      recordId: enorme,
      inicio: inicioEnorme,
      fin: new Date(inicioEnorme.getTime() + 2_147_483_648 * 1000),
    })
    agregar(5, { recordId: `${marca} con espacio` })
    agregar(7, { recordId: `${marca}\u0000nulo` })
    // Página 2: todas sin inicio.
    for (let i = 20; i < 40; i += 1) {
      doble.grabaciones.set(meetingDe(i), [
        { recordId: nuevoRecordId(), meetingId: meetingDe(i), inicio: null, fin: null },
      ])
    }
    // Página 3: una de una reunión que no se pidió.
    agregar(42, { recordId: nuevoRecordId(), meetingId: "reunion-que-no-se-pidio" })

    const desde = registros.length
    const primera = await procesarSondeoDeGrabaciones(
      dependencias(doble, ahora),
      REPOSITORIO,
      colasDePrueba,
    )

    expect(primera).toEqual({
      paginas: 3,
      fallidas: 0,
      registradas: 26,
      descartadas: 23,
      copiasEncoladas: 0,
    })
    for (const [indice, sesion] of sesiones.entries()) {
      const registrada = await leerGrabacionPorRecordId(sesion.recordId)
      if (indice >= 20 && indice < 40) expect(registrada, String(indice)).toBeNull()
      else expect(registrada, String(indice)).toMatchObject({ estado: "pendiente" })
    }
    expect(await leerGrabacionPorRecordId(enorme)).toMatchObject({
      estado: "pendiente",
      duracionSegundos: null,
    })
    const avisos = registros.slice(desde).filter((r) => r.nivel === "warn")
    expect(avisos.map((r) => r.obj)).toEqual([
      { evento: "grabaciones_descartadas", descartadas: 2 },
      { evento: "grabaciones_descartadas", descartadas: 20 },
      { evento: "grabaciones_descartadas", descartadas: 1 },
    ])
    const filas = await obtenerDb().grabacion.count({ where: { recordId: { startsWith: marca } } })

    const desdeSegunda = registros.length
    const segunda = await procesarSondeoDeGrabaciones(
      dependencias(doble, ahora),
      REPOSITORIO,
      colasDePrueba,
    )
    expect(segunda).toEqual({
      paginas: 3,
      fallidas: 0,
      registradas: 0,
      descartadas: 23,
      copiasEncoladas: 0,
    })
    expect(await obtenerDb().grabacion.count({ where: { recordId: { startsWith: marca } } })).toBe(
      filas,
    )
    const avisosSegunda = registros.slice(desdeSegunda).filter((r) => r.nivel === "warn")
    expect(avisosSegunda.map((r) => r.obj)).toEqual(avisos.map((r) => r.obj))
    expect(
      avisosSegunda.every(
        (r) => (r.obj as { evento?: string }).evento !== "sondeo_de_grabaciones_fallido",
      ),
    ).toBe(true)
  }, 60_000)

  it("VIVO-1D07 (T-45): una falla de la base después de depurar se propaga (no se traga)", async () => {
    const ahora = new Date("2006-06-15T12:00:00.000Z")
    const doble = crearProveedorDeGrabacionesEnMemoria()
    await sembrar(doble, [new Date(ahora.getTime() - DIA_MS)])
    let recibidas = -1
    const repositorio: RepositorioDelSondeo = {
      ...REPOSITORIO,
      registrarGrabaciones: (listadas) => {
        recibidas = listadas.length
        return Promise.reject(new Error("falla de la base al escribir"))
      },
    }
    await expect(
      procesarSondeoDeGrabaciones(dependencias(doble, ahora), repositorio, colasDePrueba),
    ).rejects.toThrow("falla de la base al escribir")
    expect(recibidas).toBe(1)
  })
})

describe("VIVO-1D08: la programación", () => {
  it("VIVO-1D08: SONDEO_GRABACIONES existe con su política (una corrida a la vez, 3 reintentos, su cola de fallidos) y el worker la programa con su cron", async () => {
    expect(await describirCola(COLA_SONDEO_GRABACIONES)).toMatchObject({
      retryLimit: 3,
      retryBackoff: true,
      deadLetter: COLA_SONDEO_GRABACIONES_FALLIDO,
    })
    const [cola] = await obtenerDb().$queryRaw<{ policy: string }[]>`
      SELECT policy FROM pgboss.queue WHERE name = ${COLA_SONDEO_GRABACIONES}`
    expect(cola?.policy).toBe("singleton")

    await programarSondeoDeGrabaciones(COLAS.programada)
    const programadas = await obtenerDb().$queryRaw<{ cron: string }[]>`
      SELECT cron FROM pgboss.schedule WHERE name = ${COLAS.programada}`
    expect(programadas).toEqual([{ cron: CRON_SONDEO_GRABACIONES }])
    expect(CRON_SONDEO_GRABACIONES).toBe("*/10 * * * *")
  })
})
