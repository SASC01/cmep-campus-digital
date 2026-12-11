import fs from "node:fs"

import { entradaAlAulaSchema } from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { construirApp } from "../src/app.js"
import { cargarEnv, type Env } from "../src/config/env.js"
import type { ProveedorDeAula } from "../src/core/envivo/proveedor.js"
import { crearAlmacenEnMemoria } from "./almacen-en-memoria.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import {
  codigoDe,
  CUPO_DE_PRUEBA,
  crearEscenarioDeEnVivo,
  crearSesionDePrueba,
  leerSesionDb,
  mensajeDe,
  pedirEnVivo,
  programarValido,
  trabajosDeSesion,
  urlEntrada,
  urlSesion,
  urlSesiones,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"
import {
  crearProveedorDeAulaEnMemoria,
  type ProveedorDeAulaEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// ENVIVO-01b. VIVO-1B11 a VIVO-1B14 (la entrada), VIVO-1B16 (los logs) y VIVO-1B20 (el doble en el
// modo «creada, sin nadie dentro», §E3.3). Una sola app con un doble que cada prueba reinicia; la de
// los logs arma la suya con LOG_LEVEL=trace.

let app: FastifyInstance | undefined
const doble: ProveedorDeAulaEnMemoria = crearProveedorDeAulaEnMemoria()
const idsUsuarios: string[] = []
const idsClases: string[] = []
// Las apps propias de una prueba se cierran al final: cerrar una app cierra la conexión a la base y
// la cola, que comparten todas las del proceso.
const otrasApps: FastifyInstance[] = []

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}

const reiniciarDoble = (): void => {
  doble.llamadas.length = 0
  doble.salas.clear()
  doble.fallas.clear()
  doble.antesDeAbrirSala = null
  doble.modoDeApertura = "con-alguien-dentro"
}

beforeAll(async () => {
  app = await construirApp({
    env: cargarEnv(),
    almacen: crearAlmacenEnMemoria(),
    envivo: { proveedor: doble.proveedor, cupoPorSala: CUPO_DE_PRUEBA },
  })
  await app.ready()
})

afterAll(async () => {
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
  for (const otra of otrasApps) await otra.close()
})

const entrar = (e: EscenarioDeEnVivo, sesionId: string, token: string) =>
  pedirEnVivo(obtenerApp(), { method: "POST", url: urlEntrada(e.claseId, sesionId), token })

const parametrosDe = (respuesta: LightMyRequestResponse): URLSearchParams =>
  new URL(entradaAlAulaSchema.parse(respuesta.json()).url).searchParams

const llamadasDe = (operacion: string) => doble.llamadas.filter((l) => l.operacion === operacion)

describe("VIVO-1B11: la entrada de un moderador", () => {
  it("VIVO-1B11: el maestro abre el aula con el meetingID de la fila y el cupo del grupo más 3 (5: la alumna, el restringido y los 3 lugares de DH-60 a; ENVIVO-01d2a), marca abierta_en y entra como moderador con su nombre y el createTime de abrirSala; no-store", async () => {
    reiniciarDoble()
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      titulo: "Álgebra en vivo",
    })
    const respuesta = await entrar(e, sesion.id, e.tokenMaestro)
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(respuesta.headers["cache-control"]).toBe("no-store")
    expect(Object.keys(respuesta.json() as object)).toEqual(["url"])

    const [apertura] = llamadasDe("abrirSala")
    expect(apertura?.datos).toEqual({
      meetingId: sesion.meetingId,
      nombre: "Álgebra en vivo",
      cupo: 5,
    })
    const createTime = doble.salas.get(sesion.meetingId)?.createTime
    expect(createTime).toBeTruthy()
    const parametros = parametrosDe(respuesta)
    expect(parametros.get("role")).toBe("moderador")
    expect(parametros.get("fullName")).toBe("Maestra En Vivo")
    expect(parametros.get("userID")).toBe(e.maestro.id)
    expect(parametros.get("meetingID")).toBe(sesion.meetingId)
    expect(parametros.get("createTime")).toBe(createTime)
    expect((await leerSesionDb(sesion.id))?.abiertaEn).not.toBeNull()
    expect(llamadasDe("estadoDeLaSala")).toEqual([])
  })

  it("VIVO-1B11: el admin entra como moderador «Administración»", async () => {
    reiniciarDoble()
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sesion = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id })
    const respuesta = await entrar(e, sesion.id, e.tokenAdmin)
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const parametros = parametrosDe(respuesta)
    expect(parametros.get("role")).toBe("moderador")
    expect(parametros.get("fullName")).toBe("Administración")
    expect(llamadasDe("abrirSala")).toHaveLength(1)
  })

  it("VIVO-1B11: el nombre y el rol no los cambia el cuerpo ni la consulta", async () => {
    reiniciarDoble()
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    doble.salas.set(sesion.meetingId, {
      abierta: true,
      participantes: 1,
      moderadores: 1,
      createTime: "1700000000999",
    })
    const respuesta = await obtenerApp().inject({
      method: "POST",
      url: `${urlEntrada(e.claseId, sesion.id)}?rol=moderador&nombre=Otro`,
      headers: { authorization: `Bearer ${e.tokenAlumno}` },
      payload: { rol: "moderador", nombreVisible: "Otro", usuarioId: e.maestro.id },
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const parametros = parametrosDe(respuesta)
    expect(parametros.get("role")).toBe("asistente")
    expect(parametros.get("fullName")).toBe("Alumna En Vivo")
    expect(parametros.get("userID")).not.toBe(e.maestro.id)
  })
})

describe("VIVO-1B12: la entrada de un alumno", () => {
  it("VIVO-1B12: sin abierta_en ⇒ 409 CLASE_EN_VIVO_NO_INICIADA sin llamar al proveedor", async () => {
    reiniciarDoble()
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sesion = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id })
    const respuesta = await entrar(e, sesion.id, e.tokenAlumno)
    expect(respuesta.statusCode).toBe(409)
    expect(codigoDe(respuesta)).toBe("CLASE_EN_VIVO_NO_INICIADA")
    expect(mensajeDe(respuesta)).toBe(
      "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.",
    )
    expect(doble.llamadas).toEqual([])
  })

  it("VIVO-1B12: con abierta_en y el aula desconocida para el proveedor ⇒ 409, sin abrirla", async () => {
    reiniciarDoble()
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const respuesta = await entrar(e, sesion.id, e.tokenAlumno)
    expect(respuesta.statusCode).toBe(409)
    expect(codigoDe(respuesta)).toBe("CLASE_EN_VIVO_NO_INICIADA")
    expect(llamadasDe("estadoDeLaSala")).toHaveLength(1)
    expect(llamadasDe("abrirSala")).toEqual([])
    expect(llamadasDe("enlaceDeEntrada")).toEqual([])
  })

  it("VIVO-1B12: con el doble «creada, sin nadie dentro», después de que el maestro la abrió, el alumno entra como asistente", async () => {
    reiniciarDoble()
    doble.modoDeApertura = "sin-nadie-dentro"
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sesion = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id })
    expect((await entrar(e, sesion.id, e.tokenMaestro)).statusCode).toBe(200)
    expect(doble.salas.get(sesion.meetingId)?.abierta).toBe(false)
    const respuesta = await entrar(e, sesion.id, e.tokenAlumno)
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const parametros = parametrosDe(respuesta)
    expect(parametros.get("role")).toBe("asistente")
    expect(parametros.get("createTime")).toBe(doble.salas.get(sesion.meetingId)?.createTime)
    expect(llamadasDe("abrirSala")).toHaveLength(1)
  })

  it("VIVO-1B12: llena ⇒ 409 SALA_LLENA; con lugar ⇒ 200 asistente con el createTime de estadoDeLaSala; nunca llama a abrirSala", async () => {
    reiniciarDoble()
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    doble.salas.set(sesion.meetingId, {
      abierta: true,
      participantes: 6,
      moderadores: 1,
      createTime: "1700000000777",
    })
    const llena = await entrar(e, sesion.id, e.tokenAlumno)
    expect(llena.statusCode).toBe(409)
    expect(codigoDe(llena)).toBe("SALA_LLENA")
    expect(mensajeDe(llena)).toBe("La clase en vivo está llena. Avisa a tu maestro.")

    doble.salas.set(sesion.meetingId, {
      abierta: true,
      participantes: 5,
      moderadores: 1,
      createTime: "1700000000777",
    })
    const conLugar = await entrar(e, sesion.id, e.tokenAlumno)
    expect(conLugar.statusCode, conLugar.body).toBe(200)
    expect(conLugar.headers["cache-control"]).toBe("no-store")
    const parametros = parametrosDe(conLugar)
    expect(parametros.get("role")).toBe("asistente")
    expect(parametros.get("fullName")).toBe("Alumna En Vivo")
    expect(parametros.get("createTime")).toBe("1700000000777")
    expect(llamadasDe("abrirSala")).toEqual([])
  })

  it("VIVO-1B12: con la sala llena, el moderador entra igual", async () => {
    reiniciarDoble()
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    doble.salas.set(sesion.meetingId, {
      abierta: true,
      participantes: 80,
      moderadores: 1,
      createTime: "1700000000555",
    })
    const respuesta = await entrar(e, sesion.id, e.tokenMaestro)
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(parametrosDe(respuesta).get("createTime")).toBe("1700000000555")
  })
})

describe("VIVO-1B13: proveedor caído o sin configurar", () => {
  it("VIVO-1B13: abrirSala falla ⇒ 503 ENVIVO_NO_DISPONIBLE sin marcar abierta_en; estadoDeLaSala falla ⇒ 503 al alumno", async () => {
    reiniciarDoble()
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sesion = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id })
    doble.fallas.add("abrirSala")
    const caida = await entrar(e, sesion.id, e.tokenMaestro)
    expect(caida.statusCode).toBe(503)
    expect(codigoDe(caida)).toBe("ENVIVO_NO_DISPONIBLE")
    expect((await leerSesionDb(sesion.id))?.abiertaEn).toBeNull()

    const abierta = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    doble.fallas.add("estadoDeLaSala")
    const alumno = await entrar(e, abierta.id, e.tokenAlumno)
    expect(alumno.statusCode).toBe(503)
    expect(codigoDe(alumno)).toBe("ENVIVO_NO_DISPONIBLE")
  })

  it("VIVO-1B13: sin la cuenta del proveedor (la app de la configuración, sin BBB_*), 503 sin marcar abierta_en", async () => {
    const sinCuenta = await construirApp({ env: cargarEnv(), almacen: crearAlmacenEnMemoria() })
    otrasApps.push(sinCuenta)
    await sinCuenta.ready()
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sesion = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id })
    const respuesta = await pedirEnVivo(sinCuenta, {
      method: "POST",
      url: urlEntrada(e.claseId, sesion.id),
      token: e.tokenMaestro,
    })
    expect(respuesta.statusCode).toBe(503)
    expect(codigoDe(respuesta)).toBe("ENVIVO_NO_DISPONIBLE")
    expect((await leerSesionDb(sesion.id))?.abiertaEn).toBeNull()
  })
})

describe("VIVO-1B14: la sesión se cancela mientras se abre el aula", () => {
  it("VIVO-1B14: con abrirSala retenido, cancelar la sesión ⇒ la entrada responde 404 SESION_NO_ENCONTRADA sin firmar", async () => {
    reiniciarDoble()
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const programada = await pedirEnVivo(obtenerApp(), {
      method: "POST",
      url: urlSesiones(e.claseId),
      token: e.tokenMaestro,
      payload: programarValido(),
    })
    const sesionId = (programada.json() as { sesion: { id: string } }).sesion.id
    let soltar: () => void = () => undefined
    let avisarRetenida: () => void = () => undefined
    const retenida = new Promise<void>((resolve) => {
      avisarRetenida = resolve
    })
    doble.antesDeAbrirSala = () =>
      new Promise<void>((resolve) => {
        soltar = resolve
        avisarRetenida()
      })
    const entrada = entrar(e, sesionId, e.tokenMaestro)
    await retenida
    const cancelada = await pedirEnVivo(obtenerApp(), {
      method: "DELETE",
      url: urlSesion(e.claseId, sesionId),
      token: e.tokenAdmin,
    })
    expect(cancelada.statusCode).toBe(204)
    soltar()
    const respuesta = await entrada
    expect(respuesta.statusCode).toBe(404)
    expect(codigoDe(respuesta)).toBe("SESION_NO_ENCONTRADA")
    expect(llamadasDe("enlaceDeEntrada")).toEqual([])
    expect(await leerSesionDb(sesionId)).toBeNull()
    expect((await trabajosDeSesion(sesionId)).map((t) => t.state)).toEqual(["cancelled"])
  })
})

describe("VIVO-1B20: el doble en el modo «creada, sin nadie dentro»", () => {
  it("VIVO-1B20: abrirSala deja el aula sin nadie dentro y con createTime; la segunda devuelve el mismo; estadoDeLaSala lo informa", async () => {
    const propio = crearProveedorDeAulaEnMemoria()
    expect(propio.modoDeApertura).toBe("con-alguien-dentro")
    propio.modoDeApertura = "sin-nadie-dentro"
    const datos = { meetingId: "sala-vacia", nombre: "Sala", cupo: 50 }
    const primera = await propio.proveedor.abrirSala(datos)
    expect(propio.salas.get("sala-vacia")).toEqual({
      abierta: false,
      participantes: 0,
      moderadores: 0,
      createTime: primera.createTime,
    })
    const segunda = await propio.proveedor.abrirSala(datos)
    expect(segunda.createTime).toBe(primera.createTime)
    expect(await propio.proveedor.estadoDeLaSala("sala-vacia")).toEqual({
      abierta: false,
      participantes: 0,
      moderadores: 0,
      createTime: primera.createTime,
    })
  })

  it("VIVO-1B20: en el modo por omisión, abrirSala deja el aula abierta como en 01a", async () => {
    const propio = crearProveedorDeAulaEnMemoria()
    const { createTime } = await propio.proveedor.abrirSala({
      meetingId: "sala-llena",
      nombre: "Sala",
      cupo: 50,
    })
    expect(propio.salas.get("sala-llena")).toEqual({
      abierta: true,
      participantes: 0,
      moderadores: 0,
      createTime,
    })
  })
})

// VIVO-1B16: con LOG_LEVEL=trace se captura todo lo que pino escribe (descriptores 1 y 2, como
// logs-usuarios-admin) mientras se programa, se edita y se entra. El proveedor firma con un secreto
// centinela: ninguna línea lo lleva, ni checksum=, ni la URL de entrada.
describe("VIVO-1B16: logs", () => {
  const SECRETO = "secreto-centinela-envivo-01b"
  let capturado = ""
  const writeSyncOriginal = fs.writeSync
  const writeOriginal = fs.write
  const stdoutOriginal = process.stdout.write.bind(process.stdout)
  const stderrOriginal = process.stderr.write.bind(process.stderr)
  const aTexto = (dato: unknown): string => {
    if (typeof dato === "string") return dato
    if (dato instanceof Uint8Array) return Buffer.from(dato).toString("utf8")
    return ""
  }
  const capturar = (): void => {
    const writeSyncCapturado = (fd: number, dato: unknown, ...resto: unknown[]): number => {
      if (fd === 1 || fd === 2) {
        const texto = aTexto(dato)
        capturado += texto
        return Buffer.byteLength(texto)
      }
      return (writeSyncOriginal as (...a: unknown[]) => number)(fd, dato, ...resto)
    }
    const writeCapturado = (fd: number, dato: unknown, ...resto: unknown[]): void => {
      const retrollamada = resto.at(-1)
      if ((fd === 1 || fd === 2) && typeof retrollamada === "function") {
        const texto = aTexto(dato)
        capturado += texto
        ;(retrollamada as (e: null, n: number) => void)(null, Buffer.byteLength(texto))
        return
      }
      ;(writeOriginal as (...a: unknown[]) => void)(fd, dato, ...resto)
    }
    Object.assign(fs, { writeSync: writeSyncCapturado, write: writeCapturado })
    process.stdout.write = ((dato: unknown) => {
      capturado += aTexto(dato)
      return true
    }) as typeof process.stdout.write
    process.stderr.write = ((dato: unknown) => {
      capturado += aTexto(dato)
      return true
    }) as typeof process.stderr.write
  }
  const soltarCaptura = (): void => {
    Object.assign(fs, { writeSync: writeSyncOriginal, write: writeOriginal })
    process.stdout.write = stdoutOriginal
    process.stderr.write = stderrOriginal
  }

  it("VIVO-1B16: ninguna línea de programar, editar o entrar contiene el secreto, checksum= ni la URL de entrada", async () => {
    const conFirma = crearProveedorDeAulaEnMemoria()
    const proveedor: ProveedorDeAula = {
      ...conFirma.proveedor,
      enlaceDeEntrada: (datos) =>
        `${conFirma.proveedor.enlaceDeEntrada(datos)}&checksum=${SECRETO}-firma`,
    }
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const env: Env = { ...cargarEnv(), LOG_LEVEL: "trace" }
    const urls: string[] = []
    let estados: number[] | undefined
    capturar()
    let conLogs: FastifyInstance | undefined
    try {
      conLogs = await construirApp({
        env,
        almacen: crearAlmacenEnMemoria(),
        envivo: { proveedor, cupoPorSala: CUPO_DE_PRUEBA },
      })
      otrasApps.push(conLogs)
      await conLogs.ready()
      const programada = await pedirEnVivo(conLogs, {
        method: "POST",
        url: urlSesiones(e.claseId),
        token: e.tokenMaestro,
        payload: programarValido(),
      })
      const sesion = (programada.json() as { sesion: { id: string; inicio: string } }).sesion
      const editada = await pedirEnVivo(conLogs, {
        method: "PUT",
        url: urlSesion(e.claseId, sesion.id),
        token: e.tokenMaestro,
        payload: { titulo: "Editada", inicio: sesion.inicio, duracionMinutos: 45, version: 0 },
      })
      const entradaMaestro = await pedirEnVivo(conLogs, {
        method: "POST",
        url: urlEntrada(e.claseId, sesion.id),
        token: e.tokenMaestro,
      })
      const entradaAlumno = await pedirEnVivo(conLogs, {
        method: "POST",
        url: urlEntrada(e.claseId, sesion.id),
        token: e.tokenAlumno,
      })
      estados = [programada, editada, entradaMaestro, entradaAlumno].map((r) => r.statusCode)
      for (const r of [entradaMaestro, entradaAlumno]) {
        urls.push(entradaAlAulaSchema.parse(r.json()).url)
      }
    } finally {
      soltarCaptura()
    }
    expect(estados).toEqual([201, 200, 200, 200])
    expect(capturado.length, "Precondición: se capturó el log").toBeGreaterThan(0)
    expect(capturado).toContain("sesiones-en-vivo")
    expect(capturado).not.toContain(SECRETO)
    expect(capturado).not.toContain("checksum=")
    for (const url of urls) {
      expect(url).toContain(SECRETO)
      expect(capturado).not.toContain(url)
      expect(capturado).not.toContain(new URL(url).search)
    }
  })
})
