import { randomBytes, randomUUID } from "node:crypto"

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
  borrarClaseDefinitivamente,
  cerrarAulas,
  leerAulasPorCerrar,
  leerSesionesParaSondeo,
} from "../src/adapters/db/index.js"
import { envivoNoDisponible } from "../src/adapters/live/index.js"
import { asegurarCola, buscarTrabajo, encolar, iniciarCola } from "../src/adapters/queue/index.js"
import { opcionesDeAuth } from "../src/config/auth.js"
import { opcionesDeCola } from "../src/config/cola.js"
import { cargarEnv } from "../src/config/env.js"
import type { EstadoDeLaSala, ProveedorDeAula } from "../src/core/envivo/proveedor.js"
import {
  procesarCierreDeAulas,
  procesarSondeoDeGrabaciones,
  registrarConsumidoresDeEnVivo,
  type RepositorioDelCierre,
} from "../src/workers/envivo.js"
import { borrarUsuariosDePrueba, crearUsuarioDePrueba, firmarTokenDePrueba } from "./ayudas-auth.js"
import { archivarClaseDePrueba } from "./ayudas-clases-archivadas.js"
import {
  borrarMovimientosYClasesDePrueba,
  crearClaseDePrueba,
  inscribirDePrueba,
  tokenDelAdminDePrueba,
} from "./ayudas-clases.js"
import {
  borrarGrabacionesDePrueba,
  borrarSalasDePrueba,
  callbacksDelBorradoQueGuardan,
  construirAppDeEnVivo,
  crearSalaDePrueba,
  crearSesionDePrueba,
  ejecutorConPausa,
  leerGrabacionPorRecordId,
  leerSesionDb,
  marcaDeGrabaciones,
  MINUTO_MS,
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

// ENVIVO-01d2b (§E-01d2.2 y §E-01d2.5; DH-29 a, con DH-55, DH-56 y DH-59 a). VIVO-1D2B-04 a 12: el
// cierre de aulas del worker con el doble del proveedor. Cada caso corre el cierre con un reloj fijo en
// una ventana propia (un año entre 2062 y 2090, a las 18:00 UTC), sin otras sesiones: la lectura de
// las candidatas es de toda la tabla, y así el cierre nunca toca las sesiones de otros archivos. La
// entrada de un moderador por la ruta escribe new Date(): esos casos fijan el reloj del proceso con
// vi.setSystemTime en la misma ventana (solo Date; los temporizadores siguen reales). Solo los casos
// del consumidor corren con el reloj real, y su doble responde 503 por toda aula que no es suya.

let app: FastifyInstance | undefined
let doble: ProveedorDeAulaEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const idsSalas: string[] = []
const marca = marcaDeGrabaciones()

const COLAS = {
  sinCierre: "PRUEBA_CIERRE_SIN_PROVEEDOR",
  conCierre: "PRUEBA_CIERRE_CON_PROVEEDOR",
  copiar: "PRUEBA_CIERRE_COPIAR",
}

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

beforeAll(async () => {
  const env = cargarEnv()
  inicializarDb({ connectionString: env.DATABASE_URL })
  await inicializarAuth(opcionesDeAuth(env))
  // La cola en modo worker antes que la app (iniciarCola no se repite): los casos del consumidor
  // registran sus consumidores en colas propias de este archivo.
  await iniciarCola({ ...opcionesDeCola(env, "worker"), log: pino({ level: "silent" }) })
  const retencion = { retentionSeconds: 3600, deleteAfterSeconds: 3600 }
  await asegurarCola(COLAS.sinCierre, { retryLimit: 0, expireInSeconds: 60, ...retencion })
  await asegurarCola(COLAS.conCierre, { retryLimit: 0, expireInSeconds: 60, ...retencion })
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

// Un doble limpio por caso: sin salas, sin llamadas ni fallas.
const dobleLimpio = (): ProveedorDeAulaEnMemoria => {
  const d = obtenerDoble()
  d.llamadas.length = 0
  d.salas.clear()
  d.fallas.clear()
  d.antesDeAbrirSala = null
  d.modoDeApertura = "con-alguien-dentro"
  return d
}

// La hora `hh:mm` UTC del 15 de enero del año de la ventana `n` (2061 + n).
const reloj =
  (n: number) =>
  (hh: number, mm: number, ss = 0): Date =>
    new Date(Date.UTC(2061 + n, 0, 15, hh, mm, ss))

const corrida = (
  proveedorDeAula: ProveedorDeAula,
  ahora: Date,
  repositorio?: RepositorioDelCierre,
) => procesarCierreDeAulas({ proveedorDeAula, reloj: () => ahora, log }, repositorio)

const preguntasPor = (d: ProveedorDeAulaEnMemoria, meetingId: string): number =>
  d.llamadas.filter((l) => l.operacion === "estadoDeLaSala" && l.datos.meetingId === meetingId)
    .length

const CREATE_TIME = "1700000000999"
const conGente = (d: ProveedorDeAulaEnMemoria, meetingId: string, participantes = 3) =>
  d.salas.set(meetingId, {
    abierta: true,
    participantes,
    moderadores: 1,
    createTime: CREATE_TIME,
  })
const vacia = (d: ProveedorDeAulaEnMemoria, meetingId: string) =>
  d.salas.set(meetingId, {
    abierta: true,
    participantes: 0,
    moderadores: 0,
    createTime: CREATE_TIME,
  })
const sinNadieDentro = (d: ProveedorDeAulaEnMemoria, meetingId: string) =>
  d.salas.set(meetingId, {
    abierta: false,
    participantes: 0,
    moderadores: 0,
    createTime: CREATE_TIME,
  })
const olvidada = (d: ProveedorDeAulaEnMemoria, meetingId: string) => d.salas.delete(meetingId)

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

// Una clase en vivo de 18:00 a 19:00 en la ventana, abierta a `abiertaEn`.
const sesionDe18a19 = (c: ClaseDePrueba, hora: (hh: number, mm: number) => Date, abiertaEn: Date) =>
  crearSesionDePrueba({
    claseId: c.claseId,
    creadoPor: c.maestroId,
    inicio: hora(18, 0),
    duracionMinutos: 60,
    abiertaEn,
  })

const leer = async (id: string) => {
  const fila = await leerSesionDb(id)
  if (fila === null) throw new Error(`Precondición: la sesión ${id} existe`)
  return fila
}

// El reloj del proceso fijo en `t` (solo Date) mientras corre `trabajo`: la ruta escribe new Date().
const conRelojEn = async <T>(t: Date, trabajo: () => Promise<T>): Promise<T> => {
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(t)
  try {
    return await trabajo()
  } finally {
    vi.useRealTimers()
  }
}

// «Iniciar» de un moderador por la ruta, a la hora `t`.
const iniciarA = (t: Date, c: ClaseDePrueba, sesionId: string) =>
  conRelojEn(t, async () => {
    const respuesta = await pedir({
      method: "POST",
      url: urlEntrada(c.claseId, sesionId),
      token: await firmarTokenDePrueba({ usuarioId: c.maestroId }),
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
  })

// Si la sesión está en «Próximas» de la clase y en «Próximas» del inicio del alumno, a la hora `t`.
const enProximasA = (t: Date, c: ClaseDePrueba, sesionId: string) =>
  conRelojEn(t, async () => {
    const token = await firmarTokenDePrueba({ usuarioId: c.alumnoId })
    const deLaClase = await pedir({
      method: "GET",
      url: `${urlSesiones(c.claseId)}?momento=proximas`,
      token,
    })
    expect(deLaClase.statusCode, deLaClase.body).toBe(200)
    const delInicio = await pedir({ method: "GET", url: urlProximas, token })
    expect(delInicio.statusCode, delInicio.body).toBe(200)
    return {
      clase: listaDeSesionesRespuestaSchema
        .parse(deLaClase.json())
        .sesiones.some((s) => s.id === sesionId),
      inicio: proximasRespuestaSchema
        .parse(delInicio.json())
        .proximas.some((p) => p.id === sesionId),
    }
  })

const idDelAdmin = async (): Promise<string> => {
  const admin = await obtenerDb().usuario.findFirst({
    where: { rol: "admin" },
    select: { id: true },
  })
  if (admin === null) throw new Error("Precondición: la base desechable tiene el admin")
  return admin.id
}

const esperarHasta = async (condicion: () => Promise<boolean>, limiteMs = 25_000) => {
  const limite = Date.now() + limiteMs
  while (Date.now() < limite) {
    if (await condicion()) return
    await new Promise((resolver) => setTimeout(resolver, 200))
  }
  throw new Error("esperarHasta agotó el tiempo límite")
}

const pausa = (ms: number) =>
  new Promise<"tiempo">((resolver) => setTimeout(() => resolver("tiempo"), ms))

describe("VIVO-1D2B-04: qué aulas cierra una corrida", () => {
  it("VIVO-1D2B-04: con dos aulas abiertas en su horario, una que el proveedor no conoce y otra que sí, la corrida cierra solo la primera", async () => {
    const d = dobleLimpio()
    const hora = reloj(1)
    const c = await nuevaClase()
    const olvidadaPorElProveedor = await sesionDe18a19(c, hora, hora(18, 2))
    const enCurso = await sesionDe18a19(c, hora, hora(18, 2))
    conGente(d, enCurso.meetingId)

    const resultado = await corrida(d.proveedor, hora(18, 10))
    expect(resultado).toMatchObject({ revisadas: 2, cerradas: 1, anotadas: 0, fallidas: 0 })
    expect((await leer(olvidadaPorElProveedor.id)).cerradaEn?.toISOString()).toBe(
      hora(18, 10).toISOString(),
    )
    expect((await leer(enCurso.id)).cerradaEn).toBeNull()
    expect(preguntasPor(d, olvidadaPorElProveedor.meetingId)).toBe(1)
    expect(preguntasPor(d, enCurso.meetingId)).toBe(1)
  })

  it("VIVO-1D2B-04: un aula creada sin nadie dentro (se conoce) no se cierra; una que el doble da como conocida, sin correr y sin createTime (N-02), se cierra", async () => {
    const d = dobleLimpio()
    const hora = reloj(2)
    const c = await nuevaClase()
    const creada = await sesionDe18a19(c, hora, hora(18, 2))
    const sinCreateTime = await sesionDe18a19(c, hora, hora(18, 2))
    sinNadieDentro(d, creada.meetingId)
    d.salas.set(sinCreateTime.meetingId, {
      abierta: false,
      participantes: 0,
      moderadores: 0,
      createTime: null,
    })

    await corrida(d.proveedor, hora(18, 10))
    expect((await leer(creada.id)).cerradaEn).toBeNull()
    expect((await leer(sinCreateTime.id)).cerradaEn).not.toBeNull()
  })

  it("VIVO-1D2B-04: no se preguntan una abierta después del corte, una que ya pasó su hora de fin ni una que todavía no empieza; sin candidatas, ninguna llamada al proveedor", async () => {
    const d = dobleLimpio()
    const hora = reloj(3)
    const c = await nuevaClase()
    // El corte de la corrida de las 18:10 es 18:09.
    const despuesDelCorte = await sesionDe18a19(c, hora, hora(18, 9, 30))
    const terminada = await crearSesionDePrueba({
      claseId: c.claseId,
      creadoPor: c.maestroId,
      inicio: hora(17, 0),
      duracionMinutos: 60,
      abiertaEn: hora(17, 1),
    })
    const porEmpezar = await crearSesionDePrueba({
      claseId: c.claseId,
      creadoPor: c.maestroId,
      inicio: hora(18, 30),
      duracionMinutos: 60,
      abiertaEn: hora(18, 0),
    })

    const resultado = await corrida(d.proveedor, hora(18, 10))
    expect(resultado).toMatchObject({ revisadas: 0, cerradas: 0, anotadas: 0, fallidas: 0 })
    expect(d.llamadas).toEqual([])
    for (const { id } of [despuesDelCorte, terminada, porEmpezar]) {
      expect((await leer(id)).cerradaEn).toBeNull()
    }
  })
})

describe("VIVO-1D2B-05: las fallas y el tope", () => {
  it("VIVO-1D2B-05: un 503 de una de dos aulas cierra solo la otra y deja un aviso warn con la cifra y la causa limpia, sin meetingID", async () => {
    const d = dobleLimpio()
    const hora = reloj(4)
    const c = await nuevaClase()
    const conFalla = await sesionDe18a19(c, hora, hora(18, 2))
    const sinFalla = await sesionDe18a19(c, hora, hora(18, 2))
    const proveedor: ProveedorDeAula = {
      ...d.proveedor,
      estadoDeLaSala: (meetingId) =>
        meetingId === conFalla.meetingId
          ? Promise.reject(envivoNoDisponible("tiempo de espera agotado"))
          : d.proveedor.estadoDeLaSala(meetingId),
    }
    registros.length = 0

    const resultado = await corrida(proveedor, hora(18, 10))
    expect(resultado).toMatchObject({ revisadas: 2, cerradas: 1, fallidas: 1 })
    expect((await leer(conFalla.id)).cerradaEn).toBeNull()
    expect((await leer(sinFalla.id)).cerradaEn).not.toBeNull()
    const avisos = registros.filter((r) => r.nivel === "warn")
    expect(avisos.map((r) => r.obj)).toEqual([
      {
        evento: "cierre_de_aulas_fallido",
        llamada: "getMeetingInfo",
        fallidas: 1,
        causa: "tiempo de espera agotado",
      },
    ])
    const texto = JSON.stringify(registros)
    for (const prohibido of [conFalla.meetingId, sinFalla.meetingId, conFalla.id, "http"]) {
      expect(texto).not.toContain(prohibido)
    }
  })

  it("VIVO-1D2B-05: un error de la base se propaga", async () => {
    const d = dobleLimpio()
    const hora = reloj(5)
    const c = await nuevaClase()
    await sesionDe18a19(c, hora, hora(18, 2))
    const repositorio: RepositorioDelCierre = {
      leerAulasPorCerrar: (filtro) => leerAulasPorCerrar(filtro),
      cerrarAulas: () => Promise.reject(new Error("falla de la base simulada")),
      anotarAulasEnUso: (datos) => anotarAulasEnUso(datos),
    }
    await expect(corrida(d.proveedor, hora(18, 10), repositorio)).rejects.toThrow(
      "falla de la base simulada",
    )
  })

  it("VIVO-1D2B-05 (M-07, el tope): con 60 sesiones a su hora que el doble ya no conoce, la corrida pregunta por las 50 de termina_en más temprano y las cierra, y la siguiente por las otras 10; con 60 que siguen en uso, cada corrida pregunta por las mismas 50", async () => {
    const d = dobleLimpio()
    const c = await nuevaClase()
    const sembrar = async (hora: (hh: number, mm: number) => Date) => {
      const filas = Array.from({ length: 60 }, (_, i) => ({
        id: randomUUID(),
        claseId: c.claseId,
        creadoPor: c.maestroId,
        titulo: `Tope ${String(i)}`,
        inicio: hora(18, 0),
        duracionMinutos: 60 + i,
        terminaEn: new Date(hora(18, 0).getTime() + (60 + i) * MINUTO_MS),
        meetingId: randomBytes(16).toString("base64url"),
        abiertaEn: hora(18, 1),
      }))
      await obtenerDb().sesionEnVivo.createMany({ data: filas })
      return filas
    }
    const preguntadas = () =>
      d.llamadas.flatMap((l) => (l.operacion === "estadoDeLaSala" ? [l.datos.meetingId] : []))

    // Olvidadas por el proveedor: 50 y después 10.
    const olvidadas = reloj(6)
    const primeras = await sembrar(olvidadas)
    const primera = await corrida(d.proveedor, olvidadas(18, 10))
    expect(primera).toMatchObject({ revisadas: 50, cerradas: 50 })
    expect(preguntadas()).toEqual(primeras.slice(0, 50).map((f) => f.meetingId))
    d.llamadas.length = 0
    const segunda = await corrida(d.proveedor, olvidadas(18, 20))
    expect(segunda).toMatchObject({ revisadas: 10, cerradas: 10 })
    expect(preguntadas()).toEqual(primeras.slice(50).map((f) => f.meetingId))
    const abiertas = await obtenerDb().sesionEnVivo.count({
      where: { id: { in: primeras.map((f) => f.id) }, cerradaEn: null },
    })
    expect(abiertas).toBe(0)

    // En uso: el tope lo comparten las que siguen (R-55).
    d.llamadas.length = 0
    const enUso = reloj(7)
    const segundas = await sembrar(enUso)
    for (const fila of segundas) conGente(d, fila.meetingId)
    for (const t of [enUso(18, 10), enUso(18, 20)]) {
      d.llamadas.length = 0
      const resultado = await corrida(d.proveedor, t)
      expect(resultado).toMatchObject({ revisadas: 50, cerradas: 0, anotadas: 0 })
      expect(preguntadas()).toEqual(segundas.slice(0, 50).map((f) => f.meetingId))
    }
  }, 60_000)

  it("VIVO-1D2B-05: sin proveedorDeAula (el consumidor sin la dependencia) no hay cierre, y el sondeo de grabaciones corre igual", async () => {
    const d = dobleLimpio()
    const c = await nuevaClase()
    const ahora = Date.now()
    const sesion = await crearSesionDePrueba({
      claseId: c.claseId,
      creadoPor: c.maestroId,
      inicio: new Date(ahora - 12 * MINUTO_MS),
      duracionMinutos: 60,
      abiertaEn: new Date(ahora - 11 * MINUTO_MS),
    })
    const grabaciones = crearProveedorDeGrabacionesEnMemoria()
    const recordId = `${marca}-sin-cierre`
    grabaciones.grabaciones.set(sesion.meetingId, [
      {
        recordId,
        meetingId: sesion.meetingId,
        inicio: new Date(ahora - 11 * MINUTO_MS),
        fin: new Date(ahora - MINUTO_MS),
      },
    ])
    await registrarConsumidoresDeEnVivo(
      {
        proveedor: grabaciones.proveedor,
        fuenteDelVideo: crearFuenteDelVideoEnMemoria(false).fuente,
        reloj: () => new Date(),
        log,
      },
      { sondeo: COLAS.sinCierre, copiar: COLAS.copiar },
    )
    const id = randomUUID()
    await encolar(COLAS.sinCierre, {}, { id })
    await esperarHasta(
      async () => (await buscarTrabajo(COLAS.sinCierre, id))?.estado === "completed",
    )
    expect(await leerGrabacionPorRecordId(recordId)).not.toBeNull()
    expect(d.llamadas).toEqual([])
    expect((await leer(sesion.id)).cerradaEn).toBeNull()
  }, 60_000)

  it("VIVO-1D2B-05: con proveedorDeAula, la corrida del consumidor cierra después del sondeo de grabaciones", async () => {
    const d = dobleLimpio()
    const c = await nuevaClase()
    const ahora = Date.now()
    // Termina pronto, para quedar al principio de la página por termina_en.
    const sesion = await crearSesionDePrueba({
      claseId: c.claseId,
      creadoPor: c.maestroId,
      inicio: new Date(ahora - 12 * MINUTO_MS),
      duracionMinutos: 15,
      abiertaEn: new Date(ahora - 11 * MINUTO_MS),
    })
    // Toda aula que no es de este caso responde 503: el cierre no escribe en las de otros archivos.
    const proveedorDeAula: ProveedorDeAula = {
      ...d.proveedor,
      estadoDeLaSala: (meetingId) =>
        meetingId === sesion.meetingId
          ? d.proveedor.estadoDeLaSala(meetingId)
          : Promise.reject(envivoNoDisponible()),
    }
    const grabaciones = crearProveedorDeGrabacionesEnMemoria()
    await registrarConsumidoresDeEnVivo(
      {
        proveedor: grabaciones.proveedor,
        fuenteDelVideo: crearFuenteDelVideoEnMemoria(false).fuente,
        reloj: () => new Date(),
        log,
        proveedorDeAula,
      },
      { sondeo: COLAS.conCierre, copiar: COLAS.copiar },
    )
    const id = randomUUID()
    await encolar(COLAS.conCierre, {}, { id })
    await esperarHasta(
      async () => (await buscarTrabajo(COLAS.conCierre, id))?.estado === "completed",
    )
    expect((await leer(sesion.id)).cerradaEn).not.toBeNull()
    expect(preguntasPor(d, sesion.meetingId)).toBe(1)
    expect(
      grabaciones.llamadas.some(
        (l) =>
          l.operacion === "grabacionesDeReuniones" && l.datos.meetingIds.includes(sesion.meetingId),
      ),
    ).toBe(true)
  }, 60_000)
})

describe("VIVO-1D2B-06: la carrera con «Iniciar»", () => {
  it("VIVO-1D2B-06 (a): el cierre lee «no la conoce», un moderador entra por la ruta antes de que el cierre escriba, y la sesión no se cierra: abierta_en ya es posterior al corte", async () => {
    const d = dobleLimpio()
    const hora = reloj(8)
    const c = await nuevaClase()
    const sesion = await sesionDe18a19(c, hora, hora(18, 2))
    let entro = false
    const proveedor: ProveedorDeAula = {
      ...d.proveedor,
      estadoDeLaSala: async (meetingId) => {
        const estado = await d.proveedor.estadoDeLaSala(meetingId)
        if (meetingId === sesion.meetingId && !entro) {
          entro = true
          await iniciarA(hora(18, 10), c, sesion.id)
        }
        return estado
      },
    }

    const resultado = await corrida(proveedor, hora(18, 10))
    expect(entro).toBe(true)
    expect(resultado).toMatchObject({ revisadas: 1, cerradas: 0 })
    const fila = await leer(sesion.id)
    expect(fila.cerradaEn).toBeNull()
    expect(fila.abiertaEn?.toISOString()).toBe(hora(18, 10).toISOString())
  })

  it("VIVO-1D2B-06 (b): el cierre escribe primero y el moderador entra después por la ruta: queda abierta (cerrada_en en NULL)", async () => {
    const d = dobleLimpio()
    const hora = reloj(9)
    const c = await nuevaClase()
    const sesion = await sesionDe18a19(c, hora, hora(18, 2))
    await corrida(d.proveedor, hora(18, 10))
    expect((await leer(sesion.id)).cerradaEn).not.toBeNull()

    await iniciarA(hora(18, 12), c, sesion.id)
    const fila = await leer(sesion.id)
    expect(fila.cerradaEn).toBeNull()
    expect(fila.abiertaEn?.toISOString()).toBe(hora(18, 12).toISOString())
  })

  it("VIVO-1D2B-06 (c): con la fila retenida por una transacción de la prueba (FOR UPDATE), el cierre termina sin esperarla y la deja sin cerrar; la corrida siguiente, ya suelta, la cierra", async () => {
    const d = dobleLimpio()
    const hora = reloj(10)
    const c = await nuevaClase()
    const sesion = await sesionDe18a19(c, hora, hora(18, 2))
    let resultado: Awaited<ReturnType<typeof corrida>> | "tiempo" | undefined
    let enVuelo: ReturnType<typeof corrida> | undefined
    await obtenerDb().$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT id FROM sesiones_en_vivo WHERE id = ${sesion.id}::uuid FOR UPDATE`
        enVuelo = corrida(d.proveedor, hora(18, 10))
        resultado = await Promise.race([enVuelo, pausa(5_000)])
      },
      { timeout: 20_000, maxWait: 5_000 },
    )
    if (enVuelo !== undefined) await enVuelo
    expect(resultado, "El cierre esperó la fila retenida").not.toBe("tiempo")
    expect(resultado).toMatchObject({ revisadas: 1, cerradas: 0 })
    expect((await leer(sesion.id)).cerradaEn).toBeNull()

    const siguiente = await corrida(d.proveedor, hora(18, 20))
    expect(siguiente).toMatchObject({ revisadas: 1, cerradas: 1 })
    expect((await leer(sesion.id)).cerradaEn).not.toBeNull()
  }, 30_000)
})

describe("VIVO-1D2B-07: el borrado definitivo a la vez", () => {
  it("VIVO-1D2B-07: con la clase en borrado (su transacción retenida después de tomar la clase y borrar sus sesiones), el cierre no espera ni falla, y no hay 40P01", async () => {
    const d = dobleLimpio()
    const hora = reloj(11)
    const c = await nuevaClase()
    const sesion = await sesionDe18a19(c, hora, hora(18, 2))
    await archivarClaseDePrueba(c.claseId)
    const cbs = callbacksDelBorradoQueGuardan()
    let resultado: Awaited<ReturnType<typeof corrida>> | "tiempo" | undefined
    let enVuelo: ReturnType<typeof corrida> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("clase.deleteMany", async () => {
      enVuelo = corrida(d.proveedor, hora(18, 10))
      resultado = await Promise.race([enVuelo, pausa(5_000)])
    })
    await borrarClaseDefinitivamente(
      { claseId: c.claseId, confirmado: true, ...cbs.callbacks },
      ejecutor,
    )
    expect(disparado()).toBe(true)
    if (enVuelo !== undefined) await enVuelo
    expect(resultado, "El cierre esperó al borrado").not.toBe("tiempo")
    expect(resultado).toMatchObject({ revisadas: 1, cerradas: 0, fallidas: 0 })
    expect(await leerSesionDb(sesion.id)).toBeNull()
  }, 30_000)
})

describe("VIVO-1D2B-08: una sesión cerrada sigue en el sondeo de grabaciones", () => {
  it("VIVO-1D2B-08: leerSesionesParaSondeo devuelve la sesión cerrada y su grabación se registra", async () => {
    const d = dobleLimpio()
    const hora = reloj(12)
    const c = await nuevaClase()
    const sesion = await sesionDe18a19(c, hora, hora(18, 2))
    await corrida(d.proveedor, hora(18, 40))
    expect((await leer(sesion.id)).cerradaEn).not.toBeNull()

    const pagina = await leerSesionesParaSondeo({
      desde: hora(17, 0),
      hasta: hora(19, 0),
      despuesDe: null,
      limite: 20,
    })
    expect(pagina.map((s) => s.id)).toContain(sesion.id)

    const grabaciones = crearProveedorDeGrabacionesEnMemoria()
    const recordId = `${marca}-cerrada`
    grabaciones.grabaciones.set(sesion.meetingId, [
      { recordId, meetingId: sesion.meetingId, inicio: hora(18, 2), fin: hora(18, 35) },
    ])
    await procesarSondeoDeGrabaciones(
      {
        proveedor: grabaciones.proveedor,
        fuenteDelVideo: crearFuenteDelVideoEnMemoria(false).fuente,
        reloj: () => hora(19, 30),
        log,
      },
      undefined,
      { sondeo: COLAS.sinCierre, copiar: COLAS.copiar },
    )
    expect((await leerGrabacionPorRecordId(recordId))?.sesionId).toBe(sesion.id)
  })
})

describe("VIVO-1D2B-09: las salas", () => {
  it("VIVO-1D2B-09: una sala abierta a su hora y cerrada por el cierre sale de «Próximas» de su invitada y de «Próximas salas»; el administrador la vuelve a abrir con «Iniciar» y vuelve a «Próximas»", async () => {
    const d = dobleLimpio()
    const hora = reloj(13)
    const adminId = await idDelAdmin()
    const invitada = await crearUsuarioDePrueba(idsUsuarios, {})
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      inicio: hora(18, 0),
      duracionMinutos: 60,
      abiertaEn: hora(18, 2),
      usuarioIds: [invitada.id],
    })
    const enProximas = (t: Date) =>
      conRelojEn(t, async () => {
        const deLaInvitada = await pedir({
          method: "GET",
          url: urlProximas,
          token: await firmarTokenDePrueba({ usuarioId: invitada.id }),
        })
        const salas = await pedir({
          method: "GET",
          url: `${urlSalasAdmin}?momento=proximas`,
          token: await tokenDelAdminDePrueba(),
        })
        expect(deLaInvitada.statusCode, deLaInvitada.body).toBe(200)
        expect(salas.statusCode, salas.body).toBe(200)
        return {
          invitada: proximasRespuestaSchema
            .parse(deLaInvitada.json())
            .proximas.some((p) => p.id === sala.id),
          salas: listaDeSalasRespuestaSchema
            .parse(salas.json())
            .salas.some((s) => s.id === sala.id),
        }
      })
    expect(await enProximas(hora(18, 9))).toEqual({ invitada: true, salas: true })

    await corrida(d.proveedor, hora(18, 10))
    expect((await leer(sala.id)).cerradaEn).not.toBeNull()
    expect(await enProximas(hora(18, 11))).toEqual({ invitada: false, salas: false })

    await conRelojEn(hora(18, 12), async () => {
      const respuesta = await pedir({
        method: "POST",
        url: urlEntradaSala(sala.id),
        token: await tokenDelAdminDePrueba(),
      })
      expect(respuesta.statusCode, respuesta.body).toBe(200)
    })
    expect((await leer(sala.id)).cerradaEn).toBeNull()
    expect(await enProximas(hora(18, 13))).toEqual({ invitada: true, salas: true })
  })
})

describe("VIVO-1D2B-10: abrir antes de la hora (M-04; los estados de §E-01d2.2, una clase de 18:00 a 19:00)", () => {
  it("VIVO-1D2B-10 (a): abierta a las 17:30 y olvidada por el proveedor desde las 17:35: las corridas de las 17:40, 17:50 y 18:00 no preguntan por ella, la de las 18:10 la pregunta una vez, ninguna la anota ni la cierra, y a las 18:30 sigue en «Próximas» de la clase y del inicio del alumno", async () => {
    const d = dobleLimpio()
    const hora = reloj(14)
    const c = await nuevaClase()
    const sesion = await sesionDe18a19(c, hora, hora(17, 30))
    for (const [hh, mm] of [
      [17, 40],
      [17, 50],
      [18, 0],
    ] as const) {
      await corrida(d.proveedor, hora(hh, mm))
      expect(preguntasPor(d, sesion.meetingId), `${String(hh)}:${String(mm)}`).toBe(0)
    }
    await corrida(d.proveedor, hora(18, 10))
    expect(preguntasPor(d, sesion.meetingId)).toBe(1)
    await corrida(d.proveedor, hora(18, 20))
    await corrida(d.proveedor, hora(18, 30))
    const fila = await leer(sesion.id)
    expect(fila.cerradaEn).toBeNull()
    expect(fila.abiertaEn?.toISOString()).toBe(hora(17, 30).toISOString())
    expect(await enProximasA(hora(18, 30), c, sesion.id)).toEqual({ clase: true, inicio: true })
  })

  it("VIVO-1D2B-10 (a′): abierta a las 17:55 sin que entre nadie más, con el aula que corre vacía o creada sin nadie dentro, olvidada desde las 18:15: ninguna corrida la anota ni la cierra, y a las 18:30 sigue en «Próximas»", async () => {
    const d = dobleLimpio()
    const hora = reloj(15)
    const c = await nuevaClase()
    const corriendoVacia = await sesionDe18a19(c, hora, hora(17, 55))
    const creadaSinNadie = await sesionDe18a19(c, hora, hora(17, 55))
    vacia(d, corriendoVacia.meetingId)
    sinNadieDentro(d, creadaSinNadie.meetingId)
    await corrida(d.proveedor, hora(18, 0))
    await corrida(d.proveedor, hora(18, 10))
    olvidada(d, corriendoVacia.meetingId)
    olvidada(d, creadaSinNadie.meetingId)
    await corrida(d.proveedor, hora(18, 20))
    await corrida(d.proveedor, hora(18, 30))
    for (const { id } of [corriendoVacia, creadaSinNadie]) {
      const fila = await leer(id)
      expect(fila.cerradaEn, id).toBeNull()
      expect(fila.abiertaEn?.toISOString(), id).toBe(hora(17, 55).toISOString())
      expect(await enProximasA(hora(18, 30), c, id)).toEqual({ clase: true, inicio: true })
    }
  })

  it("VIVO-1D2B-10 (b) y (g): abierta a las 17:55 y con gente dentro a las 18:10 (también con un solo moderador): esa corrida deja abierta_en en 18:10 y no la cierra; a las 18:20 sigue con gente y no se cierra; a las 18:30 el doble no la conoce y se cierra", async () => {
    const d = dobleLimpio()
    const hora = reloj(16)
    const c = await nuevaClase()
    const conAlumnos = await sesionDe18a19(c, hora, hora(17, 55))
    const elMaestroSolo = await sesionDe18a19(c, hora, hora(17, 55))
    conGente(d, conAlumnos.meetingId, 3)
    conGente(d, elMaestroSolo.meetingId, 1)
    await corrida(d.proveedor, hora(18, 0))
    const anotacion = await corrida(d.proveedor, hora(18, 10))
    expect(anotacion).toMatchObject({ anotadas: 2, cerradas: 0 })
    for (const { id } of [conAlumnos, elMaestroSolo]) {
      const fila = await leer(id)
      expect(fila.abiertaEn?.toISOString(), id).toBe(hora(18, 10).toISOString())
      expect(fila.cerradaEn, id).toBeNull()
    }
    await corrida(d.proveedor, hora(18, 20))
    for (const { id } of [conAlumnos, elMaestroSolo]) {
      expect((await leer(id)).cerradaEn, id).toBeNull()
    }
    olvidada(d, conAlumnos.meetingId)
    olvidada(d, elMaestroSolo.meetingId)
    await corrida(d.proveedor, hora(18, 30))
    for (const { id } of [conAlumnos, elMaestroSolo]) {
      expect((await leer(id)).cerradaEn?.toISOString(), id).toBe(hora(18, 30).toISOString())
      expect(await enProximasA(hora(18, 31), c, id)).toEqual({ clase: false, inicio: false })
    }
  })

  it("VIVO-1D2B-10 (h): abierta a las 17:55, con gente a las 18:00 (cuando la corrida todavía no la mira) y olvidada desde las 18:06: ninguna corrida la anota ni la cierra; con un 503 a las 18:10 y olvidada a las 18:20, igual", async () => {
    const d = dobleLimpio()
    const hora = reloj(17)
    const c = await nuevaClase()
    const corta = await sesionDe18a19(c, hora, hora(17, 55))
    const conFalla = await sesionDe18a19(c, hora, hora(17, 55))
    conGente(d, corta.meetingId)
    conGente(d, conFalla.meetingId)
    await corrida(d.proveedor, hora(18, 0))
    olvidada(d, corta.meetingId)
    const proveedorConFalla: ProveedorDeAula = {
      ...d.proveedor,
      estadoDeLaSala: (meetingId) =>
        meetingId === conFalla.meetingId
          ? Promise.reject(envivoNoDisponible())
          : d.proveedor.estadoDeLaSala(meetingId),
    }
    await corrida(proveedorConFalla, hora(18, 10))
    olvidada(d, conFalla.meetingId)
    for (const [hh, mm] of [
      [18, 20],
      [18, 30],
      [18, 50],
    ] as const) {
      await corrida(d.proveedor, hora(hh, mm))
    }
    for (const { id } of [corta, conFalla]) {
      const fila = await leer(id)
      expect(fila.cerradaEn, id).toBeNull()
      expect(fila.abiertaEn?.toISOString(), id).toBe(hora(17, 55).toISOString())
    }
    expect(await enProximasA(hora(18, 55), c, corta.id)).toEqual({ clase: true, inicio: true })
    expect(await enProximasA(hora(19, 0, 1), c, corta.id)).toEqual({ clase: false, inicio: false })
  })

  it("VIVO-1D2B-10 (c): abierta a las 18:00 y olvidada a las 18:30 (la caída a media clase): se cierra", async () => {
    const d = dobleLimpio()
    const hora = reloj(18)
    const c = await nuevaClase()
    const sesion = await sesionDe18a19(c, hora, hora(18, 0))
    conGente(d, sesion.meetingId)
    await corrida(d.proveedor, hora(18, 10))
    await corrida(d.proveedor, hora(18, 20))
    expect((await leer(sesion.id)).cerradaEn).toBeNull()
    olvidada(d, sesion.meetingId)
    await corrida(d.proveedor, hora(18, 30))
    expect((await leer(sesion.id)).cerradaEn?.toISOString()).toBe(hora(18, 30).toISOString())
  })

  it("VIVO-1D2B-10 (d): abierta a las 17:30 y olvidada; el maestro entra por la ruta a las 18:05: desde ahí cuenta como abierta a la hora, y olvidada a las 18:20, se cierra", async () => {
    const d = dobleLimpio()
    const hora = reloj(19)
    const c = await nuevaClase()
    const sesion = await sesionDe18a19(c, hora, hora(17, 30))
    await corrida(d.proveedor, hora(17, 40))
    await iniciarA(hora(18, 5), c, sesion.id)
    expect((await leer(sesion.id)).abiertaEn?.toISOString()).toBe(hora(18, 5).toISOString())
    await corrida(d.proveedor, hora(18, 10))
    expect((await leer(sesion.id)).cerradaEn).toBeNull()
    olvidada(d, sesion.meetingId)
    await corrida(d.proveedor, hora(18, 20))
    expect((await leer(sesion.id)).cerradaEn?.toISOString()).toBe(hora(18, 20).toISOString())
  })

  it("VIVO-1D2B-10 (e): «Iniciar ahora», con inicio igual a la hora de creación y la entrada un instante después, olvidada en la corrida siguiente: se cierra", async () => {
    const d = dobleLimpio()
    const hora = reloj(20)
    const c = await nuevaClase()
    const sesion = await crearSesionDePrueba({
      claseId: c.claseId,
      creadoPor: c.maestroId,
      inicio: hora(18, 3),
      duracionMinutos: 60,
      abiertaEn: hora(18, 3, 1),
    })
    await corrida(d.proveedor, hora(18, 10))
    expect((await leer(sesion.id)).cerradaEn?.toISOString()).toBe(hora(18, 10).toISOString())
  })

  it("VIVO-1D2B-10 (f): una sala abierta antes de su hora y olvidada no se cierra; otra, con gente después de su hora, se anota", async () => {
    const d = dobleLimpio()
    const hora = reloj(21)
    const adminId = await idDelAdmin()
    const datos = {
      creadoPor: adminId,
      inicio: hora(18, 0),
      duracionMinutos: 60,
      abiertaEn: hora(17, 50),
    }
    const olvidadaAntes = await crearSalaDePrueba(idsSalas, datos)
    const conGenteDespues = await crearSalaDePrueba(idsSalas, datos)
    conGente(d, conGenteDespues.meetingId)
    await corrida(d.proveedor, hora(18, 10))
    const primera = await leer(olvidadaAntes.id)
    expect(primera.cerradaEn).toBeNull()
    expect(primera.abiertaEn?.toISOString()).toBe(hora(17, 50).toISOString())
    const segunda = await leer(conGenteDespues.id)
    expect(segunda.cerradaEn).toBeNull()
    expect(segunda.abiertaEn?.toISOString()).toBe(hora(18, 10).toISOString())
  })
})

describe("VIVO-1D2B-11: la anotación y sus carreras (M-04)", () => {
  it("VIVO-1D2B-11: la anotación escribe solo abierta_en, y solo en las sesiones abiertas antes de la hora, ya empezadas y con gente dentro; una segunda corrida con gente dentro no vuelve a escribir", async () => {
    const d = dobleLimpio()
    const hora = reloj(22)
    const c = await nuevaClase()
    const anotable = await sesionDe18a19(c, hora, hora(17, 55))
    const aLaHora = await sesionDe18a19(c, hora, hora(18, 2))
    const sinGente = await sesionDe18a19(c, hora, hora(17, 55))
    conGente(d, anotable.meetingId)
    conGente(d, aLaHora.meetingId)
    vacia(d, sinGente.meetingId)
    const antes = await leer(anotable.id)
    await corrida(d.proveedor, hora(18, 10))
    const despues = await leer(anotable.id)
    expect(despues).toEqual({ ...antes, abiertaEn: hora(18, 10) })
    expect((await leer(aLaHora.id)).abiertaEn?.toISOString()).toBe(hora(18, 2).toISOString())
    expect((await leer(sinGente.id)).abiertaEn?.toISOString()).toBe(hora(17, 55).toISOString())

    const segunda = await corrida(d.proveedor, hora(18, 20))
    expect(segunda).toMatchObject({ anotadas: 0 })
    expect((await leer(anotable.id)).abiertaEn?.toISOString()).toBe(hora(18, 10).toISOString())
  })

  it("VIVO-1D2B-11: con la fila retenida por una transacción de la prueba (FOR UPDATE), la anotación termina sin esperarla y no la toca; la corrida siguiente, ya suelta, la anota", async () => {
    const d = dobleLimpio()
    const hora = reloj(23)
    const c = await nuevaClase()
    const sesion = await sesionDe18a19(c, hora, hora(17, 55))
    conGente(d, sesion.meetingId)
    let resultado: Awaited<ReturnType<typeof corrida>> | "tiempo" | undefined
    let enVuelo: ReturnType<typeof corrida> | undefined
    await obtenerDb().$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT id FROM sesiones_en_vivo WHERE id = ${sesion.id}::uuid FOR UPDATE`
        enVuelo = corrida(d.proveedor, hora(18, 10))
        resultado = await Promise.race([enVuelo, pausa(5_000)])
      },
      { timeout: 20_000, maxWait: 5_000 },
    )
    if (enVuelo !== undefined) await enVuelo
    expect(resultado, "La anotación esperó la fila retenida").not.toBe("tiempo")
    expect(resultado).toMatchObject({ revisadas: 1, anotadas: 0 })
    expect((await leer(sesion.id)).abiertaEn?.toISOString()).toBe(hora(17, 55).toISOString())

    const siguiente = await corrida(d.proveedor, hora(18, 20))
    expect(siguiente).toMatchObject({ anotadas: 1 })
    expect((await leer(sesion.id)).abiertaEn?.toISOString()).toBe(hora(18, 20).toISOString())
  }, 30_000)

  it("VIVO-1D2B-11: un moderador que entra entre la lectura del estado y la escritura, con una hora distinta de la de la corrida, conserva su hora: la anotación vuelve a comprobar abierta_en < inicio", async () => {
    const d = dobleLimpio()
    const hora = reloj(24)
    const c = await nuevaClase()
    const sesion = await sesionDe18a19(c, hora, hora(17, 55))
    conGente(d, sesion.meetingId)
    let entro = false
    const proveedor: ProveedorDeAula = {
      ...d.proveedor,
      estadoDeLaSala: async (meetingId) => {
        const estado: EstadoDeLaSala = await d.proveedor.estadoDeLaSala(meetingId)
        if (meetingId === sesion.meetingId && !entro) {
          entro = true
          await iniciarA(hora(18, 10, 30), c, sesion.id)
        }
        return estado
      },
    }
    const resultado = await corrida(proveedor, hora(18, 10))
    expect(entro).toBe(true)
    expect(resultado).toMatchObject({ anotadas: 0 })
    const fila = await leer(sesion.id)
    expect(fila.abiertaEn?.toISOString()).toBe(hora(18, 10, 30).toISOString())
    expect(fila.cerradaEn).toBeNull()
  })
})

describe("VIVO-1D2B-12: las condiciones de las dos sentencias (M-07), por llamada directa", () => {
  it("VIVO-1D2B-12: cerrarAulas cierra la fila que cumple todo, y no cambian una con abierta_en < inicio, una con abierta_en >= corte, una ya cerrada (conserva su cerrada_en) ni una que cumple todo pero no está en ids", async () => {
    const hora = reloj(25)
    const c = await nuevaClase()
    const corte = hora(18, 9)
    const ahora = hora(18, 10)
    const cumple = await sesionDe18a19(c, hora, hora(18, 2))
    const antesDeLaHora = await sesionDe18a19(c, hora, hora(17, 55))
    const despuesDelCorte = await sesionDe18a19(c, hora, hora(18, 9))
    const yaCerrada = await sesionDe18a19(c, hora, hora(18, 2))
    const fueraDeIds = await sesionDe18a19(c, hora, hora(18, 2))
    await obtenerDb().sesionEnVivo.update({
      where: { id: yaCerrada.id },
      data: { cerradaEn: hora(18, 5) },
      select: { id: true },
    })
    const ids = [cumple, antesDeLaHora, despuesDelCorte, yaCerrada].map((s) => s.id)

    expect(await cerrarAulas({ ids, corte, ahora })).toBe(1)
    expect((await leer(cumple.id)).cerradaEn?.toISOString()).toBe(ahora.toISOString())
    for (const { id } of [antesDeLaHora, despuesDelCorte, fueraDeIds]) {
      expect((await leer(id)).cerradaEn, id).toBeNull()
    }
    expect((await leer(yaCerrada.id)).cerradaEn?.toISOString()).toBe(hora(18, 5).toISOString())
  })

  it("VIVO-1D2B-12: anotarAulasEnUso deja abierta_en = ahora en la fila que cumple todo, y no cambian una con abierta_en >= inicio, una con inicio > corte, una ya cerrada ni una que no está en ids", async () => {
    const hora = reloj(26)
    const c = await nuevaClase()
    const corte = hora(18, 9)
    const ahora = hora(18, 10)
    const cumple = await sesionDe18a19(c, hora, hora(17, 55))
    const aLaHora = await sesionDe18a19(c, hora, hora(18, 2))
    const porEmpezar = await crearSesionDePrueba({
      claseId: c.claseId,
      creadoPor: c.maestroId,
      inicio: hora(18, 9, 30),
      duracionMinutos: 60,
      abiertaEn: hora(17, 55),
    })
    const yaCerrada = await sesionDe18a19(c, hora, hora(17, 55))
    const fueraDeIds = await sesionDe18a19(c, hora, hora(17, 55))
    await obtenerDb().sesionEnVivo.update({
      where: { id: yaCerrada.id },
      data: { cerradaEn: hora(18, 5) },
      select: { id: true },
    })
    const ids = [cumple, aLaHora, porEmpezar, yaCerrada].map((s) => s.id)

    expect(await anotarAulasEnUso({ ids, corte, ahora })).toBe(1)
    expect((await leer(cumple.id)).abiertaEn?.toISOString()).toBe(ahora.toISOString())
    expect((await leer(aLaHora.id)).abiertaEn?.toISOString()).toBe(hora(18, 2).toISOString())
    for (const { id } of [porEmpezar, yaCerrada, fueraDeIds]) {
      expect((await leer(id)).abiertaEn?.toISOString(), id).toBe(hora(17, 55).toISOString())
    }
  })
})
