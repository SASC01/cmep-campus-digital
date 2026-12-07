import { randomUUID } from "node:crypto"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import {
  listaDeSalasRespuestaSchema,
  listaDeSesionesRespuestaSchema,
  proximasRespuestaSchema,
} from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { pino } from "pino"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { inicializarAuth } from "../src/adapters/auth/index.js"
import { inicializarDb, obtenerDb } from "../src/adapters/db/cliente.js"
import {
  anotarAulasEnUso,
  cerrarAulas,
  encolarCopiasDePendientes,
  leerAulasPorCerrar,
  leerSesionesParaSondeo,
  registrarGrabaciones,
} from "../src/adapters/db/index.js"
import { crearProveedorBbb } from "../src/adapters/live/bbb.js"
import { envivoNoDisponible } from "../src/adapters/live/index.js"
import { asegurarCola, buscarTrabajo, encolar, iniciarCola } from "../src/adapters/queue/index.js"
import { opcionesDeAuth } from "../src/config/auth.js"
import { opcionesDeCola } from "../src/config/cola.js"
import { cargarEnv } from "../src/config/env.js"
import type { OpcionesDeEnVivo } from "../src/config/envivo.js"
import type { ProveedorDeAula } from "../src/core/envivo/proveedor.js"
import {
  procesarCierreDeAulas,
  registrarConsumidoresDeEnVivo,
  type RepositorioDelCierre,
  type RepositorioDelSondeo,
} from "../src/workers/envivo.js"
import { borrarUsuariosDePrueba, crearUsuarioDePrueba, firmarTokenDePrueba } from "./ayudas-auth.js"
import {
  borrarMovimientosYClasesDePrueba,
  crearClaseDePrueba,
  inscribirDePrueba,
  tokenDelAdminDePrueba,
} from "./ayudas-clases.js"
import {
  borrarGrabacionesDePrueba,
  borrarSalasDePrueba,
  construirAppDeEnVivo,
  crearSalaDePrueba,
  crearSesionDePrueba,
  leerGrabacionPorRecordId,
  leerSesionDb,
  marcaDeGrabaciones,
  palabrasProhibidasEn,
  pedirEnVivo,
  urlEntrada,
  urlEntradaSala,
  urlProximas,
  urlSalasAdmin,
  urlSesiones,
} from "./ayudas-envivo.js"
import {
  crearFuenteDelVideoEnMemoria,
  crearProveedorDeGrabacionesEnMemoria,
  type ProveedorDeAulaEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// Ataques del Tester, ENVIVO-01d2b ronda 1 (ATQ-1D2B-…): el cierre de aulas del worker y la marca
// cerrada_en en las listas. Cada caso corre con un reloj fijo en su propia ventana, un año entre 2110 y
// 2125 (el programador usa 2062 a 2087; ningún otro archivo siembra sesiones en esos años), a las 18:00
// UTC del 15 de enero: la lectura de las candidatas es de toda la tabla. Las rutas escriben new Date():
// esos tramos fijan solo Date con vi.setSystemTime dentro de conRelojEn y lo sueltan en un finally.
// Ningún caso usa el reloj real. Nadie llama al proveedor: el doble en memoria o un fetch falso.

// La falla de la base dentro del consumidor (ATQ-1D2B-10): cerrarAulas del módulo que importa el
// worker, envuelto. Fuera de ese caso, pasa directo a la función real.
const control = vi.hoisted(() => ({ fallasDeCerrar: 0, intentosDeCerrar: 0 }))
vi.mock("../src/adapters/db/index.js", async (importOriginal) => {
  const original = await importOriginal<typeof import("../src/adapters/db/index.js")>()
  return {
    ...original,
    cerrarAulas: async (...args: Parameters<typeof original.cerrarAulas>) => {
      control.intentosDeCerrar += 1
      if (control.fallasDeCerrar > 0) {
        control.fallasDeCerrar -= 1
        throw new Error("ATQ-1D2B: falla simulada de la base en cerrarAulas")
      }
      return original.cerrarAulas(...args)
    },
  }
})

let app: FastifyInstance | undefined
let doble: ProveedorDeAulaEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const idsSalas: string[] = []
const marca = marcaDeGrabaciones()

const COLAS = {
  sondeoFalla: "PRUEBA_ATQ_1D2B_SONDEO_FALLA",
  cierreFalla: "PRUEBA_ATQ_1D2B_CIERRE_FALLA",
  copiar: "PRUEBA_ATQ_1D2B_COPIAR",
}

interface RegistroDeLog {
  nivel: "info" | "warn" | "error"
  obj: unknown
  mensaje: string | undefined
}
const registros: RegistroDeLog[] = []
const log = {
  info: (obj: unknown, mensaje?: string) => registros.push({ nivel: "info", obj, mensaje }),
  warn: (obj: unknown, mensaje?: string) => registros.push({ nivel: "warn", obj, mensaje }),
  error: (obj: unknown, mensaje?: string) => registros.push({ nivel: "error", obj, mensaje }),
}

beforeAll(async () => {
  const env = cargarEnv()
  inicializarDb({ connectionString: env.DATABASE_URL })
  await inicializarAuth(opcionesDeAuth(env))
  await iniciarCola({ ...opcionesDeCola(env, "worker"), log: pino({ level: "silent" }) })
  const retencion = { retentionSeconds: 3600, deleteAfterSeconds: 3600 }
  const conUnReintento = {
    retryLimit: 1,
    retryDelay: 1,
    retryBackoff: false,
    expireInSeconds: 60,
    ...retencion,
  }
  await asegurarCola(COLAS.sondeoFalla, conUnReintento)
  await asegurarCola(COLAS.cierreFalla, conUnReintento)
  await asegurarCola(COLAS.copiar, retencion)
  const construida = await construirAppDeEnVivo()
  app = construida.app
  doble = construida.doble
}, 30_000)

afterAll(async () => {
  vi.useRealTimers()
  await borrarGrabacionesDePrueba(marca)
  await borrarSalasDePrueba(idsSalas)
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

const obtenerDoble = (): ProveedorDeAulaEnMemoria => {
  if (!doble) throw new Error("El doble no se construyó en beforeAll")
  return doble
}

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]): Promise<LightMyRequestResponse> => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return pedirEnVivo(app, opciones)
}

const dobleLimpio = (): ProveedorDeAulaEnMemoria => {
  const d = obtenerDoble()
  d.llamadas.length = 0
  d.salas.clear()
  d.fallas.clear()
  d.antesDeAbrirSala = null
  d.modoDeApertura = "con-alguien-dentro"
  registros.length = 0
  return d
}

// La hora hh:mm:ss.ms UTC del 15 de enero de 2110 + n.
const reloj =
  (n: number) =>
  (hh: number, mm: number, ss = 0, ms = 0): Date =>
    new Date(Date.UTC(2110 + n, 0, 15, hh, mm, ss, ms))

const corrida = (
  proveedorDeAula: ProveedorDeAula,
  ahora: Date,
  repositorio?: RepositorioDelCierre,
) => procesarCierreDeAulas({ proveedorDeAula, reloj: () => ahora, log }, repositorio)

const preguntasPor = (d: ProveedorDeAulaEnMemoria, meetingId: string): number =>
  d.llamadas.filter((l) => l.operacion === "estadoDeLaSala" && l.datos.meetingId === meetingId)
    .length

const CREATE_TIME = "1700000000777"
const conGente = (d: ProveedorDeAulaEnMemoria, meetingId: string) =>
  d.salas.set(meetingId, {
    abierta: true,
    participantes: 3,
    moderadores: 1,
    createTime: CREATE_TIME,
  })

const conRelojEn = async <T>(t: Date, trabajo: () => Promise<T>): Promise<T> => {
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(t)
  try {
    return await trabajo()
  } finally {
    vi.useRealTimers()
  }
}

const leer = async (id: string) => {
  const fila = await leerSesionDb(id)
  if (fila === null) throw new Error(`Precondición: la sesión ${id} existe`)
  return fila
}

const iso = (fecha: Date | null | undefined): string | null =>
  fecha === null || fecha === undefined ? null : fecha.toISOString()

interface ClaseDePrueba {
  claseId: string
  maestroId: string
  alumnoId: string
}

const nuevaClase = async (): Promise<ClaseDePrueba> => {
  const maestro = await crearUsuarioDePrueba(idsUsuarios, { rol: "maestro" })
  const alumno = await crearUsuarioDePrueba(idsUsuarios, {})
  const clase = await crearClaseDePrueba(idsClases, { maestroId: maestro.id })
  await inscribirDePrueba(clase.id, alumno.id)
  return { claseId: clase.id, maestroId: maestro.id, alumnoId: alumno.id }
}

const sesionEn = (c: ClaseDePrueba, inicio: Date, abiertaEn: Date | null, duracionMinutos = 60) =>
  crearSesionDePrueba({
    claseId: c.claseId,
    creadoPor: c.maestroId,
    inicio,
    duracionMinutos,
    abiertaEn,
  })

const idDelAdmin = async (): Promise<string> => {
  const admin = await obtenerDb().usuario.findFirst({
    where: { rol: "admin" },
    select: { id: true },
  })
  if (admin === null) throw new Error("Precondición: la base desechable tiene el admin")
  return admin.id
}

// «Entrar» por la ruta de una clase, con el reloj fijo en t.
const entrarAClase = (t: Date, c: ClaseDePrueba, usuarioId: string, sesionId: string) =>
  conRelojEn(t, async () =>
    pedir({
      method: "POST",
      url: urlEntrada(c.claseId, sesionId),
      token: await firmarTokenDePrueba({ usuarioId }),
    }),
  )

const entrarASala = (t: Date, usuarioId: string | null, salaId: string) =>
  conRelojEn(t, async () =>
    pedir({
      method: "POST",
      url: urlEntradaSala(salaId),
      token:
        usuarioId === null
          ? await tokenDelAdminDePrueba()
          : await firmarTokenDePrueba({ usuarioId }),
    }),
  )

const codigoDe = (respuesta: LightMyRequestResponse): string | null => {
  try {
    const cuerpo = JSON.parse(respuesta.body) as { error?: { codigo?: unknown } }
    return typeof cuerpo.error?.codigo === "string" ? cuerpo.error.codigo : null
  } catch {
    return null
  }
}

const mensajeDe = (respuesta: LightMyRequestResponse): string | null => {
  try {
    const cuerpo = JSON.parse(respuesta.body) as { error?: { mensaje?: unknown } }
    return typeof cuerpo.error?.mensaje === "string" ? cuerpo.error.mensaje : null
  } catch {
    return null
  }
}

// La lista de una clase (momento y cursor) leída por `usuarioId` con el reloj en t.
const listaDeClase = (
  t: Date,
  c: ClaseDePrueba,
  usuarioId: string,
  consulta: string,
): Promise<LightMyRequestResponse> =>
  conRelojEn(t, async () =>
    pedir({
      method: "GET",
      url: `${urlSesiones(c.claseId)}?${consulta}`,
      token: await firmarTokenDePrueba({ usuarioId }),
    }),
  )

const listaDeSalas = (t: Date, consulta: string): Promise<LightMyRequestResponse> =>
  conRelojEn(t, async () =>
    pedir({
      method: "GET",
      url: `${urlSalasAdmin}?${consulta}`,
      token: await tokenDelAdminDePrueba(),
    }),
  )

const idsDeSesiones = (respuesta: LightMyRequestResponse): string[] => {
  expect(respuesta.statusCode, respuesta.body).toBe(200)
  return listaDeSesionesRespuestaSchema.parse(respuesta.json()).sesiones.map((s) => s.id)
}

const idsDeSalas = (respuesta: LightMyRequestResponse): string[] => {
  expect(respuesta.statusCode, respuesta.body).toBe(200)
  return listaDeSalasRespuestaSchema.parse(respuesta.json()).salas.map((s) => s.id)
}

const cursorDe = (respuesta: LightMyRequestResponse): string => {
  const cuerpo = respuesta.json() as {
    siguienteCursor: string | null
    siguienteCursorInicio: string | null
  }
  if (cuerpo.siguienteCursor === null || cuerpo.siguienteCursorInicio === null) {
    throw new Error("Precondición: la página trae cursor")
  }
  return `cursor=${cuerpo.siguienteCursor}&cursorInicio=${encodeURIComponent(cuerpo.siguienteCursorInicio)}`
}

const enProximasDelInicio = (t: Date, usuarioId: string, id: string): Promise<boolean> =>
  conRelojEn(t, async () => {
    const r = await pedir({
      method: "GET",
      url: urlProximas,
      token: await firmarTokenDePrueba({ usuarioId }),
    })
    expect(r.statusCode, r.body).toBe(200)
    return proximasRespuestaSchema.parse(r.json()).proximas.some((p) => p.id === id)
  })

const esperarHasta = async (condicion: () => Promise<boolean>, limiteMs = 40_000) => {
  const limite = Date.now() + limiteMs
  while (Date.now() < limite) {
    if (await condicion()) return
    await new Promise((resolver) => setTimeout(resolver, 200))
  }
  throw new Error("esperarHasta agotó el tiempo límite")
}

// Una barrera para n llegadas: cada una espera a que lleguen todas.
const barrera = (n: number) => {
  let llegadas = 0
  let soltar: () => void = () => undefined
  const abierta = new Promise<void>((resolver) => {
    soltar = resolver
  })
  return async () => {
    llegadas += 1
    if (llegadas >= n) soltar()
    await abierta
  }
}

describe("ATQ-1D2B-01: los bordes de DH-59 (a) en una sola corrida (cerrar, anotar, nada)", () => {
  it("ATQ-1D2B-01: a las 18:10:00 (corte 18:09:00), cada sesión cae del lado que dicen la hora de inicio, el corte y la hora de fin, al milisegundo", async () => {
    const d = dobleLimpio()
    const hora = reloj(0)
    const c = await nuevaClase()
    const inicio = hora(18, 0)
    // Cerrar: abierta justo a la hora; abierta 1 ms antes del corte; termina justo ahora.
    const aLaHora = await sesionEn(c, inicio, inicio)
    const antesDelCorte = await sesionEn(c, inicio, hora(18, 8, 59, 999))
    const terminaAhora = await sesionEn(c, hora(17, 10), hora(17, 10))
    // Nada: 1 ms antes de la hora y olvidada.
    const unMsAntes = await sesionEn(c, inicio, hora(17, 59, 59, 999))
    // Anotar: 1 ms antes de la hora con gente; empieza justo en el corte con gente.
    const unMsAntesConGente = await sesionEn(c, inicio, hora(17, 59, 59, 999))
    conGente(d, unMsAntesConGente.meetingId)
    const empiezaEnElCorte = await sesionEn(c, hora(18, 9), hora(18, 5))
    conGente(d, empiezaEnElCorte.meetingId)
    // No se preguntan: abierta justo en el corte; empieza 1 ms después del corte; terminó hace 1 ms.
    const abiertaEnElCorte = await sesionEn(c, inicio, hora(18, 9))
    const empiezaTrasElCorte = await sesionEn(c, hora(18, 9, 0, 1), hora(18, 5))
    conGente(d, empiezaTrasElCorte.meetingId)
    const terminoHaceUnMs = await sesionEn(c, hora(17, 9, 59, 999), hora(17, 10))

    const ahora = hora(18, 10)
    const resultado = await corrida(d.proveedor, ahora)

    const estado = async (s: { id: string; meetingId: string }) => {
      const fila = await leer(s.id)
      return {
        preguntas: preguntasPor(d, s.meetingId),
        abiertaEn: iso(fila.abiertaEn),
        cerradaEn: iso(fila.cerradaEn),
      }
    }
    expect({
      aLaHora: await estado(aLaHora),
      antesDelCorte: await estado(antesDelCorte),
      terminaAhora: await estado(terminaAhora),
      unMsAntes: await estado(unMsAntes),
      unMsAntesConGente: await estado(unMsAntesConGente),
      empiezaEnElCorte: await estado(empiezaEnElCorte),
      abiertaEnElCorte: await estado(abiertaEnElCorte),
      empiezaTrasElCorte: await estado(empiezaTrasElCorte),
      terminoHaceUnMs: await estado(terminoHaceUnMs),
    }).toEqual({
      aLaHora: { preguntas: 1, abiertaEn: iso(inicio), cerradaEn: iso(ahora) },
      antesDelCorte: { preguntas: 1, abiertaEn: iso(hora(18, 8, 59, 999)), cerradaEn: iso(ahora) },
      terminaAhora: { preguntas: 1, abiertaEn: iso(hora(17, 10)), cerradaEn: iso(ahora) },
      unMsAntes: { preguntas: 1, abiertaEn: iso(hora(17, 59, 59, 999)), cerradaEn: null },
      unMsAntesConGente: { preguntas: 1, abiertaEn: iso(ahora), cerradaEn: null },
      empiezaEnElCorte: { preguntas: 1, abiertaEn: iso(ahora), cerradaEn: null },
      abiertaEnElCorte: { preguntas: 0, abiertaEn: iso(hora(18, 9)), cerradaEn: null },
      empiezaTrasElCorte: { preguntas: 0, abiertaEn: iso(hora(18, 5)), cerradaEn: null },
      terminoHaceUnMs: { preguntas: 0, abiertaEn: iso(hora(17, 10)), cerradaEn: null },
    })
    expect(resultado).toEqual({ revisadas: 6, cerradas: 3, anotadas: 2, fallidas: 0 })
  })
})

describe("ATQ-1D2B-02 y 03: cerrada, vuelta a abrir y terminada otra vez; el asistente con la página vieja", () => {
  it("ATQ-1D2B-02 (clase): cerrada a las 18:10, el alumno con la página vieja recibe 409 sin escribir nada; el maestro la reabre a las 18:20 y el alumno entra; la corrida de las 18:20:30 no la mira, la de las 18:30 no la cierra, y olvidada se cierra a las 18:40 con un cerrada_en nuevo", async () => {
    const d = dobleLimpio()
    const hora = reloj(1)
    const c = await nuevaClase()
    const sesion = await sesionEn(c, hora(18, 0), hora(18, 2))

    expect(await corrida(d.proveedor, hora(18, 10))).toMatchObject({ cerradas: 1 })
    expect(iso((await leer(sesion.id)).cerradaEn)).toBe(iso(hora(18, 10)))

    const vieja = await entrarAClase(hora(18, 11), c, c.alumnoId, sesion.id)
    expect([vieja.statusCode, codigoDe(vieja)]).toEqual([409, "CLASE_EN_VIVO_NO_INICIADA"])
    const trasLaVieja = await leer(sesion.id)
    expect([iso(trasLaVieja.abiertaEn), iso(trasLaVieja.cerradaEn)]).toEqual([
      iso(hora(18, 2)),
      iso(hora(18, 10)),
    ])
    expect(d.llamadas.filter((l) => l.operacion === "abrirSala")).toHaveLength(0)

    const delMaestro = await entrarAClase(hora(18, 20), c, c.maestroId, sesion.id)
    expect(delMaestro.statusCode, delMaestro.body).toBe(200)
    const reabierta = await leer(sesion.id)
    expect([iso(reabierta.abiertaEn), iso(reabierta.cerradaEn)]).toEqual([iso(hora(18, 20)), null])
    const delAlumno = await entrarAClase(hora(18, 21), c, c.alumnoId, sesion.id)
    expect(delAlumno.statusCode, delAlumno.body).toBe(200)

    const preguntasAntes = preguntasPor(d, sesion.meetingId)
    expect(await corrida(d.proveedor, hora(18, 20, 30))).toMatchObject({ revisadas: 0 })
    expect(preguntasPor(d, sesion.meetingId)).toBe(preguntasAntes)
    expect(await corrida(d.proveedor, hora(18, 30))).toMatchObject({ revisadas: 1, cerradas: 0 })
    expect(await enProximasDelInicio(hora(18, 31), c.alumnoId, sesion.id)).toBe(true)

    d.salas.delete(sesion.meetingId)
    expect(await corrida(d.proveedor, hora(18, 40))).toMatchObject({ revisadas: 1, cerradas: 1 })
    const otraVez = await leer(sesion.id)
    expect([iso(otraVez.abiertaEn), iso(otraVez.cerradaEn)]).toEqual([
      iso(hora(18, 20)),
      iso(hora(18, 40)),
    ])
    expect(await enProximasDelInicio(hora(18, 41), c.alumnoId, sesion.id)).toBe(false)
    const pasadas = await listaDeClase(hora(18, 41), c, c.alumnoId, "momento=pasadas")
    expect(idsDeSesiones(pasadas)).toContain(sesion.id)
    const proximas = await listaDeClase(hora(18, 41), c, c.alumnoId, "momento=proximas")
    expect(idsDeSesiones(proximas)).not.toContain(sesion.id)
  })

  it("ATQ-1D2B-03 (sala): cerrada a las 18:10, la invitada con la página vieja recibe 409 sin escribir; el administrador la reabre y la invitada entra; olvidada otra vez, la corrida de las 18:40 la cierra de nuevo", async () => {
    const d = dobleLimpio()
    const hora = reloj(2)
    const adminId = await idDelAdmin()
    const invitada = await crearUsuarioDePrueba(idsUsuarios, {})
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      inicio: hora(18, 0),
      duracionMinutos: 60,
      abiertaEn: hora(18, 2),
      usuarioIds: [invitada.id],
    })

    expect(await corrida(d.proveedor, hora(18, 10))).toMatchObject({ cerradas: 1 })
    const vieja = await entrarASala(hora(18, 11), invitada.id, sala.id)
    expect([vieja.statusCode, codigoDe(vieja)]).toEqual([409, "CLASE_EN_VIVO_NO_INICIADA"])
    const trasLaVieja = await leer(sala.id)
    expect([iso(trasLaVieja.abiertaEn), iso(trasLaVieja.cerradaEn)]).toEqual([
      iso(hora(18, 2)),
      iso(hora(18, 10)),
    ])
    expect(await enProximasDelInicio(hora(18, 11), invitada.id, sala.id)).toBe(false)

    const delAdmin = await entrarASala(hora(18, 20), null, sala.id)
    expect(delAdmin.statusCode, delAdmin.body).toBe(200)
    expect(iso((await leer(sala.id)).cerradaEn)).toBeNull()
    const deLaInvitada = await entrarASala(hora(18, 21), invitada.id, sala.id)
    expect(deLaInvitada.statusCode, deLaInvitada.body).toBe(200)
    expect(await enProximasDelInicio(hora(18, 22), invitada.id, sala.id)).toBe(true)
    expect(await corrida(d.proveedor, hora(18, 30))).toMatchObject({ revisadas: 1, cerradas: 0 })

    d.salas.delete(sala.meetingId)
    expect(await corrida(d.proveedor, hora(18, 40))).toMatchObject({ revisadas: 1, cerradas: 1 })
    const otraVez = await leer(sala.id)
    expect([iso(otraVez.abiertaEn), iso(otraVez.cerradaEn)]).toEqual([
      iso(hora(18, 20)),
      iso(hora(18, 40)),
    ])
    expect(idsDeSalas(await listaDeSalas(hora(18, 41), "momento=proximas"))).not.toContain(sala.id)
    expect(idsDeSalas(await listaDeSalas(hora(18, 41), "momento=pasadas&limite=100"))).toContain(
      sala.id,
    )
  })
})

describe("ATQ-1D2B-04: «Iniciar» de una sala y el cierre en la misma corrida, en los dos órdenes", () => {
  it("ATQ-1D2B-04 (a): el cierre lee «no la conoce» y el administrador entra por la ruta antes de que el cierre escriba: no se cierra", async () => {
    const d = dobleLimpio()
    const hora = reloj(3)
    const adminId = await idDelAdmin()
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      inicio: hora(18, 0),
      duracionMinutos: 60,
      abiertaEn: hora(18, 2),
    })
    let entro = false
    const proveedor: ProveedorDeAula = {
      ...d.proveedor,
      estadoDeLaSala: async (meetingId) => {
        const estado = await d.proveedor.estadoDeLaSala(meetingId)
        if (meetingId === sala.meetingId && !entro) {
          entro = true
          const r = await entrarASala(hora(18, 10, 1), null, sala.id)
          expect(r.statusCode, r.body).toBe(200)
        }
        return estado
      },
    }
    const resultado = await corrida(proveedor, hora(18, 10))
    expect(entro).toBe(true)
    expect(resultado).toMatchObject({ revisadas: 1, cerradas: 0 })
    const fila = await leer(sala.id)
    expect([iso(fila.abiertaEn), iso(fila.cerradaEn)]).toEqual([iso(hora(18, 10, 1)), null])
  })

  it("ATQ-1D2B-04 (b): el cierre escribe y el administrador entra antes de que termine la misma corrida: queda abierta, y la corrida siguiente, con el aula viva, no la cierra", async () => {
    const d = dobleLimpio()
    const hora = reloj(4)
    const adminId = await idDelAdmin()
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      inicio: hora(18, 0),
      duracionMinutos: 60,
      abiertaEn: hora(18, 2),
    })
    let cerradaAntesDeEntrar: string | null = null
    const repositorio: RepositorioDelCierre = {
      leerAulasPorCerrar: (filtro) => leerAulasPorCerrar(filtro),
      cerrarAulas: async (datos) => {
        const n = await cerrarAulas(datos)
        cerradaAntesDeEntrar = iso((await leer(sala.id)).cerradaEn)
        const r = await entrarASala(hora(18, 10, 5), null, sala.id)
        expect(r.statusCode, r.body).toBe(200)
        return n
      },
      anotarAulasEnUso: (datos) => anotarAulasEnUso(datos),
    }
    expect(await corrida(d.proveedor, hora(18, 10), repositorio)).toMatchObject({ cerradas: 1 })
    expect(cerradaAntesDeEntrar).toBe(iso(hora(18, 10)))
    const fila = await leer(sala.id)
    expect([iso(fila.abiertaEn), iso(fila.cerradaEn)]).toEqual([iso(hora(18, 10, 5)), null])
    expect(await corrida(d.proveedor, hora(18, 20))).toMatchObject({ revisadas: 1, cerradas: 0 })
    expect(iso((await leer(sala.id)).cerradaEn)).toBeNull()
  })
})

describe("ATQ-1D2B-05 y 06: el cursor de «Anteriores» con las cerradas en su horario", () => {
  it("ATQ-1D2B-05 (a, clase): la cerrada sale primero en «Anteriores»; con su cursor, la página 2 da la pasada siguiente, y si el maestro la reabre entre las dos páginas, el mismo cursor da 400 «cursor: no es válido»", async () => {
    const d = dobleLimpio()
    const hora = reloj(5)
    const c = await nuevaClase()
    const p1 = await sesionEn(c, hora(10, 0), null)
    const p2 = await sesionEn(c, hora(12, 0), null)
    const cerrada = await sesionEn(c, hora(18, 0), hora(18, 2))
    expect(await corrida(d.proveedor, hora(18, 10))).toMatchObject({ cerradas: 1 })

    const pagina1 = await listaDeClase(hora(18, 11), c, c.alumnoId, "momento=pasadas&limite=1")
    expect(idsDeSesiones(pagina1)).toEqual([cerrada.id])
    const cursor = cursorDe(pagina1)
    const control = await listaDeClase(
      hora(18, 11, 30),
      c,
      c.alumnoId,
      `momento=pasadas&limite=1&${cursor}`,
    )
    expect(idsDeSesiones(control)).toEqual([p2.id])

    const reabre = await entrarAClase(hora(18, 12), c, c.maestroId, cerrada.id)
    expect(reabre.statusCode, reabre.body).toBe(200)
    const pagina2 = await listaDeClase(
      hora(18, 13),
      c,
      c.alumnoId,
      `momento=pasadas&limite=1&${cursor}`,
    )
    expect([pagina2.statusCode, codigoDe(pagina2), mensajeDe(pagina2)]).toEqual([
      400,
      "VALIDACION",
      "cursor: no es válido",
    ])
    const todas = await listaDeClase(hora(18, 13), c, c.alumnoId, "momento=pasadas")
    expect(idsDeSesiones(todas)).toEqual([p2.id, p1.id])
  })

  it("ATQ-1D2B-05 (b, clase): una sesión con inicio posterior al cursor que se cierra entre dos páginas no aparece en la página 2 ni repite filas; la página 1 nueva la trae primero", async () => {
    const d = dobleLimpio()
    const hora = reloj(6)
    const c = await nuevaClase()
    const p1 = await sesionEn(c, hora(10, 0), null)
    const p2 = await sesionEn(c, hora(12, 0), null)
    const larga = await sesionEn(c, hora(15, 0), hora(15, 1), 240)

    const pagina1 = await listaDeClase(hora(18, 5), c, c.alumnoId, "momento=pasadas&limite=1")
    expect(idsDeSesiones(pagina1)).toEqual([p2.id])
    const cursor = cursorDe(pagina1)
    expect(await corrida(d.proveedor, hora(18, 10))).toMatchObject({ cerradas: 1 })

    const pagina2 = await listaDeClase(
      hora(18, 11),
      c,
      c.alumnoId,
      `momento=pasadas&limite=10&${cursor}`,
    )
    expect(idsDeSesiones(pagina2)).toEqual([p1.id])
    const nueva = await listaDeClase(hora(18, 11), c, c.alumnoId, "momento=pasadas&limite=10")
    expect(idsDeSesiones(nueva)).toEqual([larga.id, p2.id, p1.id])
    const proximas = await listaDeClase(hora(18, 11), c, c.alumnoId, "momento=proximas")
    expect(idsDeSesiones(proximas)).not.toContain(larga.id)
  })

  it("ATQ-1D2B-06 (a, sala): la sala cerrada sale primero en «Salas anteriores»; si el administrador la reabre entre dos páginas, su cursor da 400 «cursor: no es válido»; sin reabrir, el cursor sirve", async () => {
    const d = dobleLimpio()
    const hora = reloj(7)
    const adminId = await idDelAdmin()
    const anterior = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      inicio: hora(12, 0),
      duracionMinutos: 60,
    })
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      inicio: hora(18, 0),
      duracionMinutos: 60,
      abiertaEn: hora(18, 2),
    })
    expect(await corrida(d.proveedor, hora(18, 10))).toMatchObject({ cerradas: 1 })

    const pagina1 = await listaDeSalas(hora(18, 11), "momento=pasadas&limite=1")
    expect(idsDeSalas(pagina1)).toEqual([sala.id])
    const cursor = cursorDe(pagina1)
    const control = await listaDeSalas(hora(18, 11, 30), `momento=pasadas&limite=1&${cursor}`)
    expect(idsDeSalas(control)).toEqual([anterior.id])

    const reabre = await entrarASala(hora(18, 12), null, sala.id)
    expect(reabre.statusCode, reabre.body).toBe(200)
    const pagina2 = await listaDeSalas(hora(18, 13), `momento=pasadas&limite=1&${cursor}`)
    expect([pagina2.statusCode, codigoDe(pagina2), mensajeDe(pagina2)]).toEqual([
      400,
      "VALIDACION",
      "cursor: no es válido",
    ])
    expect(idsDeSalas(await listaDeSalas(hora(18, 13), "momento=proximas&limite=100"))).toContain(
      sala.id,
    )
  })

  it("ATQ-1D2B-06 (b, sala): una sala con inicio posterior al cursor que se cierra entre dos páginas no aparece en la página 2 ni repite filas; la página 1 nueva la trae primero", async () => {
    const d = dobleLimpio()
    const hora = reloj(8)
    const adminId = await idDelAdmin()
    const anterior = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      inicio: hora(12, 0),
      duracionMinutos: 60,
    })
    const larga = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      inicio: hora(15, 0),
      duracionMinutos: 240,
      abiertaEn: hora(15, 1),
    })
    const pagina1 = await listaDeSalas(hora(18, 5), "momento=pasadas&limite=1")
    expect(idsDeSalas(pagina1)).toEqual([anterior.id])
    const cursor = cursorDe(pagina1)
    expect(await corrida(d.proveedor, hora(18, 10))).toMatchObject({ cerradas: 1 })

    const pagina2 = idsDeSalas(
      await listaDeSalas(hora(18, 11), `momento=pasadas&limite=100&${cursor}`),
    )
    expect(pagina2).not.toContain(larga.id)
    expect(pagina2).not.toContain(anterior.id)
    expect(idsDeSalas(await listaDeSalas(hora(18, 11), "momento=pasadas&limite=2"))).toEqual([
      larga.id,
      anterior.id,
    ])
  })
})

describe("ATQ-1D2B-07: el adaptador real (fetch falso) ante respuestas raras del proveedor", () => {
  it("ATQ-1D2B-07: checksumError, un messageKey raro con la URL firmada, SUCCESS con notFound, «NotFound», running «TRUE», la red y un HTTP 500 cuentan como fallidas y no cierran; notFound y la terminada sin createTime cierran; el warn no repite meetingID, firma, secreto ni host", async () => {
    dobleLimpio()
    const hora = reloj(9)
    const c = await nuevaClase()
    const HOST = "aula-atq.ejemplo-de-prueba.mx"
    const SECRETO = "secreto-atq-1d2b-0123456789abcdef"
    const opciones: OpcionesDeEnVivo = {
      url: `https://${HOST}/bigbluebutton/`,
      secreto: SECRETO,
      algoritmo: "sha256",
      cupoPorSala: 50,
      tamanoMaximoMb: 4096,
    }
    const xml = (cuerpo: string, status = 200) =>
      new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<response>${cuerpo}</response>`, {
        status,
        headers: { "content-type": "text/xml" },
      })
    type Clase = (url: string) => Promise<Response>
    const clases: [string, Clase][] = [
      [
        "claveRara",
        (url) =>
          Promise.resolve(
            xml(
              `<returncode>FAILED</returncode><messageKey>${encodeURIComponent(url)}</messageKey>`,
            ),
          ),
      ],
      [
        "checksum",
        () =>
          Promise.resolve(
            xml(
              `<returncode>FAILED</returncode><messageKey>checksumError</messageKey><message>Checksums do not match</message>`,
            ),
          ),
      ],
      [
        "exitoConNotFound",
        () =>
          Promise.resolve(xml(`<returncode>SUCCESS</returncode><messageKey>notFound</messageKey>`)),
      ],
      [
        "notFoundMayus",
        () =>
          Promise.resolve(xml(`<returncode>FAILED</returncode><messageKey>NotFound</messageKey>`)),
      ],
      [
        "runningRaro",
        () =>
          Promise.resolve(
            xml(
              `<returncode>SUCCESS</returncode><running>TRUE</running><participantCount>0</participantCount><moderatorCount>0</moderatorCount><createTime>1700000000123</createTime>`,
            ),
          ),
      ],
      ["red", (url) => Promise.reject(new Error(`fallo de red en ${url}`))],
      ["http500", (url) => Promise.resolve(xml(`<message>${url}</message>`, 500))],
      [
        "cerrable",
        () =>
          Promise.resolve(xml(`<returncode>FAILED</returncode><messageKey>notFound</messageKey>`)),
      ],
      [
        "terminadaSinCreateTime",
        () =>
          Promise.resolve(
            xml(
              `<returncode>SUCCESS</returncode><running>false</running><participantCount>0</participantCount><moderatorCount>0</moderatorCount>`,
            ),
          ),
      ],
      [
        "creadaSinNadie",
        () =>
          Promise.resolve(
            xml(
              `<returncode>SUCCESS</returncode><running>false</running><participantCount>0</participantCount><moderatorCount>0</moderatorCount><createTime>1700000000123</createTime>`,
            ),
          ),
      ],
    ]
    const porMeeting = new Map<string, Clase>()
    const sesiones = new Map<string, { id: string; meetingId: string }>()
    let duracion = 61
    for (const [nombre, responder] of clases) {
      const s = await sesionEn(c, hora(18, 0), hora(18, 2), duracion)
      duracion += 1
      porMeeting.set(s.meetingId, responder)
      sesiones.set(nombre, s)
    }
    const urls: string[] = []
    const fetchFalso = (entrada: string | URL | Request): Promise<Response> => {
      const url = String(entrada)
      urls.push(url)
      const meetingId = new URL(url).searchParams.get("meetingID") ?? ""
      const responder = porMeeting.get(meetingId)
      if (responder === undefined) {
        return Promise.resolve(
          xml(`<returncode>FAILED</returncode><messageKey>checksumError</messageKey>`),
        )
      }
      return responder(url)
    }
    const proveedor = crearProveedorBbb(opciones, { fetch: fetchFalso as typeof fetch })

    const resultado = await corrida(proveedor, hora(18, 10))
    expect(resultado).toEqual({ revisadas: 10, cerradas: 2, anotadas: 0, fallidas: 7 })
    const cerradas: string[] = []
    for (const [nombre, s] of sesiones) {
      if ((await leer(s.id)).cerradaEn !== null) cerradas.push(nombre)
    }
    expect(cerradas.sort()).toEqual(["cerrable", "terminadaSinCreateTime"])

    const avisos = registros.filter((r) => r.nivel === "warn")
    expect(avisos).toHaveLength(1)
    expect(avisos[0]?.obj).toEqual({
      evento: "cierre_de_aulas_fallido",
      llamada: "getMeetingInfo",
      fallidas: 7,
      causa: "BigBlueButton getMeetingInfo: FAILED",
    })
    const texto = JSON.stringify(registros)
    const firmas = urls.map((u) => new URL(u).searchParams.get("checksum") ?? "")
    expect(firmas.every((f) => f.length > 0)).toBe(true)
    const fugas = [
      ...[...sesiones.values()].map((s) => s.meetingId),
      ...firmas,
      SECRETO,
      HOST,
      "checksum=",
    ].filter((dato) => texto.includes(dato))
    expect(fugas).toEqual([])
  })
})

describe("ATQ-1D2B-08: fallas de la base en el cierre, llamado directo", () => {
  it("ATQ-1D2B-08: si la anotación falla después de cerrar, lo cerrado queda cerrado y lo demás intacto; el reintento no vuelve a preguntar por las cerradas ni las cierra otra vez y anota una sola vez; si la lectura falla, nadie pregunta al proveedor", async () => {
    const d = dobleLimpio()
    const hora = reloj(10)
    const c = await nuevaClase()
    const x1 = await sesionEn(c, hora(18, 0), hora(18, 2))
    const x2 = await sesionEn(c, hora(18, 0), hora(18, 2))
    const temprana = await sesionEn(c, hora(18, 0), hora(17, 50))
    conGente(d, temprana.meetingId)
    const conAnotacionRota: RepositorioDelCierre = {
      leerAulasPorCerrar: (filtro) => leerAulasPorCerrar(filtro),
      cerrarAulas: (datos) => cerrarAulas(datos),
      anotarAulasEnUso: () => Promise.reject(new Error("ATQ-1D2B: falla simulada al anotar")),
    }
    await expect(corrida(d.proveedor, hora(18, 10), conAnotacionRota)).rejects.toThrow(
      "ATQ-1D2B: falla simulada al anotar",
    )
    expect(iso((await leer(x1.id)).cerradaEn)).toBe(iso(hora(18, 10)))
    expect(iso((await leer(x2.id)).cerradaEn)).toBe(iso(hora(18, 10)))
    expect(iso((await leer(temprana.id)).abiertaEn)).toBe(iso(hora(17, 50)))

    const reintento = await corrida(d.proveedor, hora(18, 10, 30))
    expect(reintento).toEqual({ revisadas: 1, cerradas: 0, anotadas: 1, fallidas: 0 })
    expect([
      preguntasPor(d, x1.meetingId),
      preguntasPor(d, x2.meetingId),
      preguntasPor(d, temprana.meetingId),
    ]).toEqual([1, 1, 2])
    expect(iso((await leer(x1.id)).cerradaEn)).toBe(iso(hora(18, 10)))
    expect(iso((await leer(temprana.id)).abiertaEn)).toBe(iso(hora(18, 10, 30)))
    expect(await corrida(d.proveedor, hora(18, 10, 45))).toMatchObject({ anotadas: 0 })
    expect(iso((await leer(temprana.id)).abiertaEn)).toBe(iso(hora(18, 10, 30)))

    const nueva = await sesionEn(c, hora(18, 0), hora(18, 3))
    const conLecturaRota: RepositorioDelCierre = {
      leerAulasPorCerrar: () => Promise.reject(new Error("ATQ-1D2B: falla simulada al leer")),
      cerrarAulas: (datos) => cerrarAulas(datos),
      anotarAulasEnUso: (datos) => anotarAulasEnUso(datos),
    }
    const llamadasAntes = d.llamadas.length
    await expect(corrida(d.proveedor, hora(18, 20), conLecturaRota)).rejects.toThrow(
      "ATQ-1D2B: falla simulada al leer",
    )
    expect(d.llamadas.length).toBe(llamadasAntes)
    expect((await leer(nueva.id)).cerradaEn).toBeNull()
  })
})

// El consumidor con un reloj fijo en su ventana, su propia cola (un reintento a 1 s) y un proveedor
// del aula que responde 503 por toda aula que no es del caso.
const consumidorDelCaso = async ({
  cola,
  ahora,
  meetingId,
  d,
  grabaciones,
  repositorioDelSondeo,
}: {
  cola: string
  ahora: Date
  meetingId: string
  d: ProveedorDeAulaEnMemoria
  grabaciones: ReturnType<typeof crearProveedorDeGrabacionesEnMemoria>
  repositorioDelSondeo?: RepositorioDelSondeo
}) => {
  const proveedorDeAula: ProveedorDeAula = {
    ...d.proveedor,
    estadoDeLaSala: (id) =>
      id === meetingId ? d.proveedor.estadoDeLaSala(id) : Promise.reject(envivoNoDisponible()),
  }
  await registrarConsumidoresDeEnVivo(
    {
      proveedor: grabaciones.proveedor,
      fuenteDelVideo: crearFuenteDelVideoEnMemoria(false).fuente,
      reloj: () => ahora,
      log,
      proveedorDeAula,
    },
    { sondeo: cola, copiar: COLAS.copiar },
    repositorioDelSondeo,
  )
  const id = randomUUID()
  await encolar(cola, {}, { id })
  await esperarHasta(async () => (await buscarTrabajo(cola, id))?.estado === "completed")
}

const pedidasPorElSondeo = (
  grabaciones: ReturnType<typeof crearProveedorDeGrabacionesEnMemoria>,
  meetingId: string,
): number =>
  grabaciones.llamadas.filter(
    (l) => l.operacion === "grabacionesDeReuniones" && l.datos.meetingIds.includes(meetingId),
  ).length

describe("ATQ-1D2B-09 y 10: fallas de la base dentro del consumidor (pg-boss reintenta la corrida)", () => {
  it("ATQ-1D2B-09: el sondeo falla en el primer intento: ese intento no cierra nada; el reintento registra la grabación una vez y cierra la sesión una vez", async () => {
    const d = dobleLimpio()
    const hora = reloj(11)
    const c = await nuevaClase()
    const sesion = await sesionEn(c, hora(18, 0), hora(18, 2))
    const grabaciones = crearProveedorDeGrabacionesEnMemoria()
    const recordId = `${marca}-sondeo-roto`
    grabaciones.grabaciones.set(sesion.meetingId, [
      { recordId, meetingId: sesion.meetingId, inicio: hora(18, 2), fin: hora(18, 8) },
    ])
    let intentosDeRegistrar = 0
    const repositorioDelSondeo: RepositorioDelSondeo = {
      leerSesionesParaSondeo: (filtro) => leerSesionesParaSondeo(filtro),
      registrarGrabaciones: (listadas) => {
        intentosDeRegistrar += 1
        if (intentosDeRegistrar === 1) {
          return Promise.reject(new Error("ATQ-1D2B: falla simulada al registrar"))
        }
        return registrarGrabaciones(listadas)
      },
      encolarCopiasDePendientes: (alEncolar) => encolarCopiasDePendientes(alEncolar),
    }
    await consumidorDelCaso({
      cola: COLAS.sondeoFalla,
      ahora: hora(18, 10),
      meetingId: sesion.meetingId,
      d,
      grabaciones,
      repositorioDelSondeo,
    })
    expect(intentosDeRegistrar).toBe(2)
    expect(pedidasPorElSondeo(grabaciones, sesion.meetingId)).toBe(2)
    expect(preguntasPor(d, sesion.meetingId)).toBe(1)
    expect(await obtenerDb().grabacion.count({ where: { recordId } })).toBe(1)
    expect(await leerGrabacionPorRecordId(recordId)).toMatchObject({ sesionId: sesion.id })
    expect(iso((await leer(sesion.id)).cerradaEn)).toBe(iso(hora(18, 10)))
  }, 60_000)

  it("ATQ-1D2B-10: el cierre falla en la base después del sondeo: el reintento repite el sondeo sin duplicar la grabación y cierra la sesión una sola vez", async () => {
    const d = dobleLimpio()
    const hora = reloj(12)
    const c = await nuevaClase()
    const sesion = await sesionEn(c, hora(18, 0), hora(18, 2))
    const grabaciones = crearProveedorDeGrabacionesEnMemoria()
    const recordId = `${marca}-cierre-roto`
    grabaciones.grabaciones.set(sesion.meetingId, [
      { recordId, meetingId: sesion.meetingId, inicio: hora(18, 2), fin: hora(18, 8) },
    ])
    control.intentosDeCerrar = 0
    control.fallasDeCerrar = 1
    try {
      await consumidorDelCaso({
        cola: COLAS.cierreFalla,
        ahora: hora(18, 10),
        meetingId: sesion.meetingId,
        d,
        grabaciones,
      })
    } finally {
      control.fallasDeCerrar = 0
    }
    expect(control.intentosDeCerrar).toBe(2)
    expect(pedidasPorElSondeo(grabaciones, sesion.meetingId)).toBe(2)
    expect(preguntasPor(d, sesion.meetingId)).toBe(2)
    expect(await obtenerDb().grabacion.count({ where: { recordId } })).toBe(1)
    expect(iso((await leer(sesion.id)).cerradaEn)).toBe(iso(hora(18, 10)))
  }, 60_000)
})

describe("ATQ-1D2B-11: dos corridas a la vez (SKIP LOCKED)", () => {
  it("ATQ-1D2B-11: dos corridas que leen las mismas candidatas y escriben a la vez cierran cada sesión una sola vez y anotan cada una una sola vez, sin errores ni esperas", async () => {
    const d = dobleLimpio()
    const hora = reloj(13)
    const c = await nuevaClase()
    const olvidadas: { id: string; meetingId: string }[] = []
    for (let i = 0; i < 6; i += 1) olvidadas.push(await sesionEn(c, hora(18, 0), hora(18, 2)))
    const tempranas: { id: string; meetingId: string }[] = []
    for (let i = 0; i < 3; i += 1) {
      const s = await sesionEn(c, hora(18, 0), hora(17, 50))
      conGente(d, s.meetingId)
      tempranas.push(s)
    }
    // Ninguna corrida pregunta al proveedor antes de que las dos hayan leído sus candidatas, y las
    // dos sentencias de cada una salen juntas.
    const alPreguntar = barrera(2)
    const alCerrar = barrera(2)
    const alAnotar = barrera(2)
    const proveedorDeLaCorrida = (): ProveedorDeAula => {
      let primera = true
      return {
        ...d.proveedor,
        estadoDeLaSala: async (meetingId) => {
          if (primera) {
            primera = false
            await alPreguntar()
          }
          return d.proveedor.estadoDeLaSala(meetingId)
        },
      }
    }
    const repositorio: RepositorioDelCierre = {
      leerAulasPorCerrar: (filtro) => leerAulasPorCerrar(filtro),
      cerrarAulas: async (datos) => {
        await alCerrar()
        return cerrarAulas(datos)
      },
      anotarAulasEnUso: async (datos) => {
        await alAnotar()
        return anotarAulasEnUso(datos)
      },
    }
    const ahoraA = hora(18, 10)
    const ahoraB = hora(18, 10, 30)
    const limite = new Promise<"tiempo">((resolver) => setTimeout(() => resolver("tiempo"), 20_000))
    const ambas = Promise.all([
      corrida(proveedorDeLaCorrida(), ahoraA, repositorio),
      corrida(proveedorDeLaCorrida(), ahoraB, repositorio),
    ])
    const resultado = await Promise.race([ambas, limite])
    if (resultado === "tiempo") throw new Error("Las dos corridas no terminaron en 20 s")
    const [a, b] = resultado
    expect([a.revisadas, b.revisadas]).toEqual([9, 9])
    expect(a.cerradas + b.cerradas).toBe(6)
    expect(a.anotadas + b.anotadas).toBe(3)
    const validas = [iso(ahoraA), iso(ahoraB)]
    for (const s of olvidadas) {
      const fila = await leer(s.id)
      expect(validas).toContain(iso(fila.cerradaEn))
      expect(iso(fila.abiertaEn)).toBe(iso(hora(18, 2)))
    }
    for (const s of tempranas) {
      const fila = await leer(s.id)
      expect(validas).toContain(iso(fila.abiertaEn))
      expect(fila.cerradaEn).toBeNull()
    }
  }, 30_000)
})

describe("ATQ-1D2B-12: autorización y fugas en las rutas que leen la marca", () => {
  it("ATQ-1D2B-12: con una clase cerrada en su horario, ninguna respuesta lleva cerradaEn ni las palabras prohibidas; el alumno restringido, el maestro ajeno y el alumno no inscrito no la ven ni la reabren", async () => {
    const d = dobleLimpio()
    const hora = reloj(14)
    const c = await nuevaClase()
    const restringido = await crearUsuarioDePrueba(idsUsuarios, {
      accesoRestringido: true,
      motivoRestriccion: "Prueba ATQ-1D2B",
    })
    await inscribirDePrueba(c.claseId, restringido.id)
    const maestroAjeno = await crearUsuarioDePrueba(idsUsuarios, { rol: "maestro" })
    await crearClaseDePrueba(idsClases, { maestroId: maestroAjeno.id })
    const alumnoAjeno = await crearUsuarioDePrueba(idsUsuarios, {})
    const sesion = await sesionEn(c, hora(18, 0), hora(18, 2))
    expect(await corrida(d.proveedor, hora(18, 10))).toMatchObject({ cerradas: 1 })
    const t = hora(18, 11)

    const sinFugas = (r: LightMyRequestResponse) => ({
      palabras: palabrasProhibidasEn(r),
      cerrada: /cerrad/iu.test(r.body),
    })
    for (const usuarioId of [c.alumnoId, c.maestroId, await idDelAdmin()]) {
      const pasadas = await listaDeClase(t, c, usuarioId, "momento=pasadas")
      expect(idsDeSesiones(pasadas)).toContain(sesion.id)
      expect(sinFugas(pasadas)).toEqual({ palabras: [], cerrada: false })
      const proximas = await listaDeClase(t, c, usuarioId, "momento=proximas")
      expect(idsDeSesiones(proximas)).not.toContain(sesion.id)
      expect(sinFugas(proximas)).toEqual({ palabras: [], cerrada: false })
    }
    const delInicio = await conRelojEn(t, async () =>
      pedir({
        method: "GET",
        url: urlProximas,
        token: await firmarTokenDePrueba({ usuarioId: c.alumnoId }),
      }),
    )
    expect(delInicio.statusCode).toBe(200)
    expect(sinFugas(delInicio)).toEqual({ palabras: [], cerrada: false })
    const salasAdmin = await listaDeSalas(t, "momento=pasadas&limite=100")
    expect(sinFugas(salasAdmin)).toEqual({ palabras: [], cerrada: false })

    const delRestringido = await listaDeClase(t, c, restringido.id, "momento=pasadas")
    expect([delRestringido.statusCode, codigoDe(delRestringido)]).toEqual([
      403,
      "ACCESO_RESTRINGIDO",
    ])
    const entradaRestringido = await entrarAClase(t, c, restringido.id, sesion.id)
    expect([entradaRestringido.statusCode, codigoDe(entradaRestringido)]).toEqual([
      403,
      "ACCESO_RESTRINGIDO",
    ])
    const inicioRestringido = await conRelojEn(t, async () =>
      pedir({
        method: "GET",
        url: urlProximas,
        token: await firmarTokenDePrueba({ usuarioId: restringido.id }),
      }),
    )
    expect([inicioRestringido.statusCode, codigoDe(inicioRestringido)]).toEqual([
      403,
      "ACCESO_RESTRINGIDO",
    ])

    for (const ajeno of [maestroAjeno.id, alumnoAjeno.id]) {
      const lista = await listaDeClase(t, c, ajeno, "momento=pasadas")
      expect(lista.statusCode).toBeGreaterThanOrEqual(400)
      expect(lista.body).not.toContain(sesion.id)
      const entrada = await entrarAClase(t, c, ajeno, sesion.id)
      expect(entrada.statusCode).toBeGreaterThanOrEqual(400)
      expect(entrada.body).not.toContain("url")
    }
    const salasDelAlumno = await conRelojEn(t, async () =>
      pedir({
        method: "GET",
        url: `${urlSalasAdmin}?momento=pasadas`,
        token: await firmarTokenDePrueba({ usuarioId: c.alumnoId }),
      }),
    )
    expect(salasDelAlumno.statusCode).toBe(403)
    expect(d.llamadas.filter((l) => l.operacion === "abrirSala")).toHaveLength(0)
    const fila = await leer(sesion.id)
    expect([iso(fila.abiertaEn), iso(fila.cerradaEn)]).toEqual([
      iso(hora(18, 2)),
      iso(hora(18, 10)),
    ])
  })
})

// La raíz de src/ del backend, desde este archivo (test/).
const SRC = join(import.meta.dirname, "..", "src")
const archivosTs = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const ruta = join(dir, e.name)
    if (e.isDirectory()) return e.name === "generated" ? [] : archivosTs(ruta)
    return e.name.endsWith(".ts") && !e.name.endsWith(".test.ts") ? [ruta] : []
  })
const sinComentarios = (texto: string): string =>
  texto
    .split("\n")
    .filter((linea) => !linea.trim().startsWith("//"))
    .join("\n")

describe("ATQ-1D2B-13: revisión estática del cierre (reglas 1, 4, 5 y 9; la regla de E6)", () => {
  it("ATQ-1D2B-13: cerrada_en se escribe en SQL solo en grabaciones.ts y proximas.ts; cerradaEn no llega a handlers/ ni a shared/; el SQL nuevo no usa Unsafe; el ciclo de las aulas no consulta la base; el worker no usa console", () => {
    const relativa = (ruta: string) =>
      ruta
        .slice(SRC.length + 1)
        .split("\\")
        .join("/")
    const conSql = archivosTs(SRC)
      .filter((ruta) => sinComentarios(readFileSync(ruta, "utf8")).includes("cerrada_en"))
      .map(relativa)
      .sort()
    expect(conSql).toEqual(["adapters/db/grabaciones.ts", "adapters/db/proximas.ts"])

    const enHandlers = archivosTs(join(SRC, "handlers"))
      .filter((ruta) => /cerradaEn|cerrada_en/u.test(readFileSync(ruta, "utf8")))
      .map(relativa)
    expect(enHandlers).toEqual([])
    const SHARED = join(SRC, "..", "..", "shared", "src")
    const enShared = archivosTs(SHARED).filter((ruta) =>
      /cerradaEn|cerrada_en/u.test(readFileSync(ruta, "utf8")),
    )
    expect(enShared).toEqual([])

    for (const archivo of ["adapters/db/grabaciones.ts", "adapters/db/proximas.ts"]) {
      expect(readFileSync(join(SRC, archivo), "utf8")).not.toMatch(/Unsafe/u)
    }

    const worker = readFileSync(join(SRC, "workers", "envivo.ts"), "utf8")
    const inicioDelCierre = worker.indexOf("export const procesarCierreDeAulas")
    expect(inicioDelCierre).toBeGreaterThan(0)
    const cuerpo = worker.slice(inicioDelCierre)
    const inicioDelCiclo = cuerpo.indexOf("for (const sesion of pagina)")
    const finDelCiclo = cuerpo.indexOf("// Fuera del try")
    expect([inicioDelCiclo > 0, finDelCiclo > inicioDelCiclo]).toEqual([true, true])
    const ciclo = cuerpo.slice(inicioDelCiclo, finDelCiclo)
    expect(ciclo).toContain("estadoDeLaSala")
    expect(ciclo).not.toMatch(/repositorio\.|obtenerDb|\$queryRaw|\$executeRaw|leerAulas/u)
    expect(worker).not.toMatch(/console\./u)
  })
})
