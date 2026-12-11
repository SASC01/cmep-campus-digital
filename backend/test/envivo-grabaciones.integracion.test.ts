import fs, { readFileSync } from "node:fs"
import { join } from "node:path"

import {
  listaDeGrabacionesAdminRespuestaSchema,
  listaDeGrabacionesDeClaseRespuestaSchema,
  reproduccionDeGrabacionRespuestaSchema,
  type GrabacionAdmin,
} from "@campus/shared"
import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { borrarClaseDefinitivamente, registrarGrabaciones } from "../src/adapters/db/index.js"
import { construirApp } from "../src/app.js"
import { cargarEnv, type Env } from "../src/config/env.js"
import type { GrabacionDelProveedor } from "../src/core/envivo/fuentes-de-grabaciones.js"
import { procesarSondeoDeGrabaciones } from "../src/workers/envivo.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { archivarClaseDePrueba } from "./ayudas-clases-archivadas.js"
import {
  borrarMovimientosYClasesDePrueba,
  crearClaseDePrueba,
  idDelAdminDePrueba,
} from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  borrarGrabacionesDePrueba,
  borrarSalasDePrueba,
  codigoDe,
  construirAppDeGrabaciones,
  contarGrabacionesPorRecordId,
  crearEscenarioDeEnVivo,
  crearGrabacionDePrueba,
  crearSalaDePrueba,
  crearSesionDePrueba,
  ejecutorConPausa,
  HORA_MS,
  leerGrabacionPorRecordId,
  marcaDeGrabaciones,
  mensajeDe,
  pedirEnVivo,
  urlGrabacionAdmin,
  urlGrabaciones,
  urlGrabacionesAdmin,
  urlReproduccion,
  vincularClasesDePrueba,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"
import {
  crearFuenteDelVideoEnMemoria,
  crearProveedorDeGrabacionesEnMemoria,
  urlDelReproductorEnMemoria,
  type ProveedorDeGrabacionesEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// ENVIVO-01d. VIVO-1D03 (registrar), VIVO-1D04 (ruta 13), VIVO-1D05 (ruta 14, con el log capturado),
// VIVO-1D06 (rutas 15 y 17), VIVO-1D09 (el registro y el borrado definitivo a la vez, en los dos
// órdenes; M-03 y M-04) y VIVO-1D10 (los encolados llevan el sql de su transacción). Ninguna prueba
// llama al proveedor: la app recibe el doble en memoria.

let app: FastifyInstance | undefined
let doble: ProveedorDeGrabacionesEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const idsSalas: string[] = []
const marca = marcaDeGrabaciones()
let siguiente = 0

beforeAll(async () => {
  const construida = await construirAppDeGrabaciones()
  app = construida.app
  doble = construida.doble
})

afterAll(async () => {
  await borrarGrabacionesDePrueba(marca)
  await borrarSalasDePrueba(idsSalas)
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}

const obtenerDoble = (): ProveedorDeGrabacionesEnMemoria => {
  if (!doble) throw new Error("El doble no se construyó en beforeAll")
  return doble
}

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)

const nuevoRecordId = (): string => {
  siguiente += 1
  return `${marca}-${String(siguiente)}`
}

const escenario = (): Promise<EscenarioDeEnVivo> => crearEscenarioDeEnVivo(idsUsuarios, idsClases)

const listada = (
  recordId: string,
  meetingId: string,
  inicio = new Date(Date.now() - 2 * HORA_MS),
): GrabacionDelProveedor => ({
  recordId,
  meetingId,
  inicio,
  fin: new Date(inicio.getTime() + 30 * 60_000),
})

const referenciasDe = async (grabacionId: string): Promise<string[]> =>
  (
    await obtenerDb().grabacionDeClase.findMany({
      where: { grabacionId },
      select: { claseId: true },
      orderBy: { claseId: "asc" },
    })
  ).map((fila) => fila.claseId)

// Toda la lista del admin (ruta 15), página por página, con su marcadora.
const listaCompletaDelAdmin = async (token: string, filtro = ""): Promise<GrabacionAdmin[]> => {
  const todas: GrabacionAdmin[] = []
  let cursor: { id: string; grabadaEn: string } | null = null
  for (let vuelta = 0; vuelta < 200; vuelta += 1) {
    const consulta = new URLSearchParams({ limite: "100" })
    if (filtro !== "") consulta.set("antiguedad", filtro)
    if (cursor !== null) {
      consulta.set("cursor", cursor.id)
      consulta.set("cursorGrabadaEn", cursor.grabadaEn)
    }
    const respuesta = await pedir({
      method: "GET",
      url: `${urlGrabacionesAdmin}?${consulta.toString()}`,
      token,
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const pagina = listaDeGrabacionesAdminRespuestaSchema.parse(respuesta.json())
    todas.push(...pagina.grabaciones)
    if (pagina.siguienteCursor === null || pagina.siguienteCursorGrabadaEn === null) return todas
    cursor = { id: pagina.siguienteCursor, grabadaEn: pagina.siguienteCursorGrabadaEn }
  }
  throw new Error("La lista del admin no terminó en 200 páginas")
}

describe("VIVO-1D03: registrar", () => {
  it("VIVO-1D03: crea en pendiente con su clave fija y las referencias de la clase y de sus vinculadas (activas y archivadas); una de sala, sin referencias; otra corrida no duplica; una reunión ajena se ignora", async () => {
    const e = await escenario()
    const vinculadaActiva = await crearClaseDePrueba(idsClases, { maestroId: e.maestro.id })
    const vinculadaArchivada = await crearClaseDePrueba(idsClases, { maestroId: e.maestro.id })
    await vincularClasesDePrueba(vinculadaActiva.id, e.claseId)
    await vincularClasesDePrueba(vinculadaArchivada.id, e.claseId)
    await archivarClaseDePrueba(vinculadaArchivada.id)
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      titulo: "Repaso grabado",
      abiertaEn: new Date(),
    })
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: await idDelAdminDePrueba(),
      titulo: "Junta grabada",
      abiertaEn: new Date(),
      claseIds: [e.claseId],
    })
    const deClase = nuevoRecordId()
    const deSala = nuevoRecordId()
    const ajena = nuevoRecordId()
    const inicio = new Date(Date.now() - 3 * HORA_MS)
    inicio.setUTCMilliseconds(0)
    const lista = [
      listada(deClase, sesion.meetingId, inicio),
      listada(deSala, sala.meetingId, inicio),
      listada(ajena, "reunion-que-no-es-nuestra", inicio),
    ]

    expect(await registrarGrabaciones(lista)).toEqual({ registradas: 2 })

    const registrada = await leerGrabacionPorRecordId(deClase)
    if (registrada === null) throw new Error("Precondición: la grabación de la clase se registró")
    expect(registrada).toMatchObject({
      sesionId: sesion.id,
      titulo: "Repaso grabado",
      grabadaEn: inicio,
      duracionSegundos: 1800,
      claveObjeto: `grabaciones/${registrada.id}.mp4`,
      estado: "pendiente",
    })
    expect(registrada.clases.map((c) => c.claseId)).toEqual(
      [e.claseId, vinculadaActiva.id, vinculadaArchivada.id].sort(),
    )
    const deLaSala = await leerGrabacionPorRecordId(deSala)
    expect(deLaSala).toMatchObject({
      sesionId: sala.id,
      titulo: "Junta grabada",
      estado: "pendiente",
    })
    expect(deLaSala?.clases).toEqual([])
    expect(await contarGrabacionesPorRecordId(ajena)).toBe(0)

    expect(await registrarGrabaciones(lista)).toEqual({ registradas: 0 })
    for (const recordId of [deClase, deSala]) {
      expect(await contarGrabacionesPorRecordId(recordId)).toBe(1)
    }
    expect(await referenciasDe(registrada.id)).toHaveLength(3)
  })

  it("VIVO-1D03: una lápida no se vuelve a registrar ni recupera sus referencias", async () => {
    const e = await escenario()
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const recordId = nuevoRecordId()
    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)])).toEqual({
      registradas: 1,
    })
    const registrada = await leerGrabacionPorRecordId(recordId)
    if (registrada === null) throw new Error("Precondición: registrada")
    const borrado = await pedir({
      method: "DELETE",
      url: `${urlGrabacionAdmin(registrada.id)}?confirmar=borrar`,
      token: e.tokenAdmin,
    })
    expect(borrado.statusCode, borrado.body).toBe(204)

    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)])).toEqual({
      registradas: 0,
    })
    expect(await leerGrabacionPorRecordId(recordId)).toMatchObject({
      id: registrada.id,
      estado: "borrada",
      clases: [],
    })
  })
})

describe("VIVO-1D03 (T-45): registrar directo también depura", () => {
  it("VIVO-1D03 (T-45): con una grabación sin inicio, una con un recordID con \u0000 y una con una duración que no cabe en INTEGER, registra la buena y la larga (con duración nula), sin error", async () => {
    const e = await escenario()
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const inicio = new Date(Date.now() - 2 * HORA_MS)
    const buena = nuevoRecordId()
    const larga = nuevoRecordId()
    const resultado = await registrarGrabaciones([
      listada(buena, sesion.meetingId, inicio),
      { recordId: nuevoRecordId(), meetingId: sesion.meetingId, inicio: null, fin: null },
      { ...listada(nuevoRecordId(), sesion.meetingId, inicio), recordId: `${marca}\u0000x` },
      {
        recordId: larga,
        meetingId: sesion.meetingId,
        inicio,
        fin: new Date(inicio.getTime() + 2_147_483_648 * 1000),
      },
    ])
    expect(resultado).toEqual({ registradas: 2 })
    expect(await leerGrabacionPorRecordId(buena)).toMatchObject({ duracionSegundos: 1800 })
    expect(await leerGrabacionPorRecordId(larga)).toMatchObject({ duracionSegundos: null })
  })
})

describe("VIVO-1D04: la ruta 13", () => {
  it("VIVO-1D04: solo las de esa clase, sin las borradas, de la más reciente a la más antigua, de 20 en 20 con la marcadora; provisional y descargable", async () => {
    const e = await escenario()
    const base = Date.now() - 10 * HORA_MS
    const propias: string[] = []
    for (let i = 0; i < 24; i += 1) {
      const { id } = await crearGrabacionDePrueba({
        recordId: nuevoRecordId(),
        grabadaEn: new Date(base + i * 60_000),
        estado: i === 23 ? "lista" : "pendiente",
        claseIds: [e.claseId],
      })
      propias.push(id)
    }
    await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      grabadaEn: new Date(base + 50 * 60_000),
      estado: "borrada",
      claseIds: [e.claseId],
    })
    await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      grabadaEn: new Date(base + 60 * 60_000),
      claseIds: [e.claseAjenaId],
    })

    const primera = await pedir({
      method: "GET",
      url: urlGrabaciones(e.claseId),
      token: e.tokenAlumno,
    })
    expect(primera.statusCode, primera.body).toBe(200)
    const p1 = listaDeGrabacionesDeClaseRespuestaSchema.parse(primera.json())
    expect(p1.grabaciones).toHaveLength(20)
    expect(p1.grabaciones.map((g) => g.id)).toEqual([...propias].reverse().slice(0, 20))
    expect(p1.grabaciones[0]).toMatchObject({ provisional: false, descargable: true })
    expect(p1.grabaciones[1]).toMatchObject({ provisional: true, descargable: false })
    if (p1.siguienteCursor === null || p1.siguienteCursorGrabadaEn === null) {
      throw new Error("Precondición: hay una segunda página")
    }

    const consulta = new URLSearchParams({
      cursor: p1.siguienteCursor,
      cursorGrabadaEn: p1.siguienteCursorGrabadaEn,
    })
    const segunda = await pedir({
      method: "GET",
      url: `${urlGrabaciones(e.claseId)}?${consulta.toString()}`,
      token: e.tokenMaestro,
    })
    const p2 = listaDeGrabacionesDeClaseRespuestaSchema.parse(segunda.json())
    expect(p2.grabaciones.map((g) => g.id)).toEqual([...propias].reverse().slice(20))
    expect(p2.siguienteCursor).toBeNull()
    expect(p2.siguienteCursorGrabadaEn).toBeNull()

    const otraPosicion = new URLSearchParams({
      cursor: p1.siguienteCursor,
      cursorGrabadaEn: new Date(base).toISOString(),
    })
    const malCursor = await pedir({
      method: "GET",
      url: `${urlGrabaciones(e.claseId)}?${otraPosicion.toString()}`,
      token: e.tokenMaestro,
    })
    expect(malCursor.statusCode).toBe(400)
    expect(mensajeDe(malCursor)).toBe("cursor: no es válido")
    const sinPosicion = await pedir({
      method: "GET",
      url: `${urlGrabaciones(e.claseId)}?cursor=${p1.siguienteCursor}`,
      token: e.tokenMaestro,
    })
    expect(sinPosicion.statusCode).toBe(400)
  })
})

describe("VIVO-1D05: la ruta 14", () => {
  const montarGrabacion = async (
    e: EscenarioDeEnVivo,
    estado: "pendiente" | "lista" | "fallida" = "pendiente",
  ) => {
    const recordId = nuevoRecordId()
    const { id } = await crearGrabacionDePrueba({ recordId, estado, claseIds: [e.claseId] })
    return { id, recordId }
  }

  it("VIVO-1D05: una pendiente y una fallida, con el reproductor del doble y Cache-Control no-store", async () => {
    const e = await escenario()
    for (const estado of ["pendiente", "fallida"] as const) {
      const { id, recordId } = await montarGrabacion(e, estado)
      obtenerDoble().reproductores.set(recordId, urlDelReproductorEnMemoria(recordId))
      const respuesta = await pedir({
        method: "POST",
        url: urlReproduccion(e.claseId, id),
        token: e.tokenAlumno,
      })
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      expect(respuesta.headers["cache-control"]).toBe("no-store")
      expect(reproduccionDeGrabacionRespuestaSchema.parse(respuesta.json())).toEqual({
        reproduccion: { tipo: "reproductor", url: urlDelReproductorEnMemoria(recordId) },
      })
    }
  })

  it("VIVO-1D05: sin el formato, 409 D-01; con el origen de la API, 409 D-01 (N-01); el proveedor caído, 503", async () => {
    const e = await escenario()
    const sinFormato = await montarGrabacion(e)
    const r1 = await pedir({
      method: "POST",
      url: urlReproduccion(e.claseId, sinFormato.id),
      token: e.tokenMaestro,
    })
    expect(r1.statusCode).toBe(409)
    expect(codigoDe(r1)).toBe("GRABACION_NO_DISPONIBLE")
    expect(mensajeDe(r1)).toBe("No pudimos abrir esta grabación: el proveedor ya no la tiene.")

    const mismoOrigen = await montarGrabacion(e)
    for (const url of [
      `http://localhost/playback/${mismoOrigen.recordId}`,
      `https://LOCALHOST:8443/playback/${mismoOrigen.recordId}`,
    ]) {
      obtenerDoble().reproductores.set(mismoOrigen.recordId, url)
      const r2 = await pedir({
        method: "POST",
        url: urlReproduccion(e.claseId, mismoOrigen.id),
        token: e.tokenMaestro,
      })
      expect(r2.statusCode, url).toBe(409)
      expect(codigoDe(r2)).toBe("GRABACION_NO_DISPONIBLE")
    }

    const caido = await montarGrabacion(e)
    obtenerDoble().reproductores.set(caido.recordId, urlDelReproductorEnMemoria(caido.recordId))
    obtenerDoble().fallas.add("reproductorDe")
    try {
      const r3 = await pedir({
        method: "POST",
        url: urlReproduccion(e.claseId, caido.id),
        token: e.tokenMaestro,
      })
      expect(r3.statusCode).toBe(503)
      expect(codigoDe(r3)).toBe("ENVIVO_NO_DISPONIBLE")
    } finally {
      obtenerDoble().fallas.delete("reproductorDe")
    }
  })

  it("VIVO-1D05: una lista (armada en la prueba) responde video con la URL prefirmada de nuestro almacén, sin preguntar al proveedor", async () => {
    const e = await escenario()
    const { id } = await montarGrabacion(e, "lista")
    const antes = obtenerDoble().llamadas.length
    const respuesta = await pedir({
      method: "POST",
      url: urlReproduccion(e.claseId, id),
      token: e.tokenAlumno,
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(respuesta.headers["cache-control"]).toBe("no-store")
    const { reproduccion } = reproduccionDeGrabacionRespuestaSchema.parse(respuesta.json())
    if (reproduccion.tipo !== "video") throw new Error("Se esperaba tipo video")
    expect(reproduccion.url).toBe(
      `https://almacen-en-memoria.test/descarga/grabaciones/${id}.mp4?expira=300`,
    )
    expect(Date.parse(reproduccion.expiraEn)).toBeGreaterThan(Date.now())
    expect(obtenerDoble().llamadas.length).toBe(antes)
  })

  it("VIVO-1D05 (M-02): con el log de la API capturado, ni la URL del reproductor ni el recordID aparecen en ninguna línea, en las respuestas 200, 409 y 503", async () => {
    const e = await escenario()
    const exito = await montarGrabacion(e)
    const sinFormato = await montarGrabacion(e)
    const caido = await montarGrabacion(e)
    const propio = await construirAppDeGrabacionesConLog()
    const url = urlDelReproductorEnMemoria(exito.recordId)
    propio.doble.reproductores.set(exito.recordId, url)
    const estados: number[] = []
    let capturado = ""
    const restaurar = capturarSalida((texto) => {
      capturado += texto
    })
    try {
      await propio.app.ready()
      for (const { id } of [exito, sinFormato]) {
        const r = await propio.app.inject({
          method: "POST",
          url: urlReproduccion(e.claseId, id),
          headers: { authorization: `Bearer ${e.tokenMaestro}` },
        })
        estados.push(r.statusCode)
      }
      propio.doble.fallas.add("reproductorDe")
      const r = await propio.app.inject({
        method: "POST",
        url: urlReproduccion(e.claseId, caido.id),
        headers: { authorization: `Bearer ${e.tokenMaestro}` },
      })
      estados.push(r.statusCode)
    } finally {
      restaurar()
    }
    // Sin close: su onClose detendría la cola y la conexión que comparte con la app de este archivo.
    expect(estados).toEqual([200, 409, 503])
    expect(capturado.length, "Precondición: el log escribió algo").toBeGreaterThan(0)
    expect(capturado).toContain("/reproduccion")
    for (const prohibido of [
      url,
      encodeURIComponent(url),
      "reproductor-en-memoria",
      exito.recordId,
      sinFormato.recordId,
      caido.recordId,
    ]) {
      expect(capturado, prohibido).not.toContain(prohibido)
    }
  })
})

// El log de pino (descriptores 1 y 2, como logs-usuarios-admin) mientras dura la prueba.
const capturarSalida = (alEscribir: (texto: string) => void): (() => void) => {
  const writeSyncOriginal = fs.writeSync
  const writeOriginal = fs.write
  const stdoutOriginal = process.stdout.write.bind(process.stdout)
  const stderrOriginal = process.stderr.write.bind(process.stderr)
  const aTexto = (dato: unknown): string => {
    if (typeof dato === "string") return dato
    if (dato instanceof Uint8Array) return Buffer.from(dato).toString("utf8")
    return ""
  }
  const writeSyncCapturado = (fd: number, dato: unknown, ...resto: unknown[]): number => {
    if (fd === 1 || fd === 2) {
      const texto = aTexto(dato)
      alEscribir(texto)
      return Buffer.byteLength(texto)
    }
    return (writeSyncOriginal as (...a: unknown[]) => number)(fd, dato, ...resto)
  }
  const writeCapturado = (fd: number, dato: unknown, ...resto: unknown[]): void => {
    const retrollamada = resto.at(-1)
    if ((fd === 1 || fd === 2) && typeof retrollamada === "function") {
      const texto = aTexto(dato)
      alEscribir(texto)
      ;(retrollamada as (e: null, n: number) => void)(null, Buffer.byteLength(texto))
      return
    }
    ;(writeOriginal as (...a: unknown[]) => void)(fd, dato, ...resto)
  }
  Object.assign(fs, { writeSync: writeSyncCapturado, write: writeCapturado })
  process.stdout.write = ((dato: unknown) => {
    alEscribir(aTexto(dato))
    return true
  }) as typeof process.stdout.write
  process.stderr.write = ((dato: unknown) => {
    alEscribir(aTexto(dato))
    return true
  }) as typeof process.stderr.write
  return () => {
    Object.assign(fs, { writeSync: writeSyncOriginal, write: writeOriginal })
    process.stdout.write = stdoutOriginal
    process.stderr.write = stderrOriginal
  }
}

const construirAppDeGrabacionesConLog = async () => {
  const base = cargarEnv()
  const env: Env = { ...base, LOG_LEVEL: "trace" }
  const propio = crearProveedorDeGrabacionesEnMemoria()
  const appConLog = await construirApp({
    env,
    almacen: null,
    grabaciones: { proveedor: propio.proveedor, soloHttps: false },
  })
  return { app: appConLog, doble: propio }
}

describe("VIVO-1D06: las rutas 15 y 17", () => {
  it("VIVO-1D06: la lista del admin con sus clases, las de sala y las sin sesión, con su marcadora y el filtro de más de un año", async () => {
    const e = await escenario()
    const segunda = await crearClaseDePrueba(idsClases, {
      maestroId: e.maestro.id,
      nombre: "Aaa segunda",
    })
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: await idDelAdminDePrueba(),
      abiertaEn: new Date(),
      claseIds: [e.claseId],
    })
    const ahora = Date.now()
    const deClase = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      sesionId: sesion.id,
      grabadaEn: new Date(ahora - 2 * HORA_MS),
      claseIds: [e.claseId, segunda.id],
    })
    const deSala = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      sesionId: sala.id,
      grabadaEn: new Date(ahora - 3 * HORA_MS),
    })
    const vieja = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      grabadaEn: new Date(ahora - 400 * 24 * HORA_MS),
    })
    const borrada = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      estado: "borrada",
      grabadaEn: new Date(ahora - 4 * HORA_MS),
    })

    const todas = await listaCompletaDelAdmin(e.tokenAdmin)
    const porId = new Map(todas.map((g) => [g.id, g]))
    expect(porId.get(deClase.id)).toMatchObject({
      origen: "clase",
      provisional: true,
      clases: [
        { id: segunda.id, nombre: "Aaa segunda" },
        { id: e.claseId, nombre: "Clase de prueba" },
      ],
    })
    expect(porId.get(deSala.id)).toMatchObject({ origen: "sala", clases: [] })
    expect(porId.get(vieja.id)).toMatchObject({ origen: "sin-sesion", clases: [] })
    expect(porId.has(borrada.id)).toBe(false)
    const orden = todas
      .map((g) => g.id)
      .filter((id) => [deClase.id, deSala.id, vieja.id].includes(id))
    expect(orden).toEqual([deClase.id, deSala.id, vieja.id])
    expect(new Set(todas.map((g) => g.id)).size).toBe(todas.length)

    const viejas = await listaCompletaDelAdmin(e.tokenAdmin, "mas-de-un-ano")
    expect(viejas.map((g) => g.id)).toContain(vieja.id)
    expect(viejas.map((g) => g.id)).not.toContain(deClase.id)

    const cursorDeOtroFiltro = new URLSearchParams({
      antiguedad: "mas-de-un-ano",
      cursor: deClase.id,
      cursorGrabadaEn: new Date(ahora - 2 * HORA_MS).toISOString(),
    })
    const r = await pedir({
      method: "GET",
      url: `${urlGrabacionesAdmin}?${cursorDeOtroFiltro.toString()}`,
      token: e.tokenAdmin,
    })
    expect(r.statusCode).toBe(400)
    expect(mensajeDe(r)).toBe("cursor: no es válido")
    const antiguedadMala = await pedir({
      method: "GET",
      url: `${urlGrabacionesAdmin}?antiguedad=siempre`,
      token: e.tokenAdmin,
    })
    expect(antiguedadMala.statusCode).toBe(400)
    expect(mensajeDe(antiguedadMala)).toBe("antiguedad: debe ser todas o mas-de-un-ano")
  })

  it("VIVO-1D06: borrar sin confirmar es 409, con otro valor 400; con confirmar deja la lápida, quita las referencias, ya no aparece en la 13 ni en la 15, no toca el proveedor (DH-28 a) y otra vez es 404", async () => {
    const e = await escenario()
    const recordId = nuevoRecordId()
    const grabadaEn = new Date(Date.now() - HORA_MS)
    grabadaEn.setUTCMilliseconds(0)
    const { id } = await crearGrabacionDePrueba({
      recordId,
      titulo: "Para borrar",
      grabadaEn,
      claseIds: [e.claseId, e.claseAjenaId],
    })
    const antes = obtenerDoble().llamadas.length

    const sinConfirmar = await pedir({
      method: "DELETE",
      url: urlGrabacionAdmin(id),
      token: e.tokenAdmin,
    })
    expect(sinConfirmar.statusCode).toBe(409)
    expect(codigoDe(sinConfirmar)).toBe("CONFIRMACION_REQUERIDA")
    const otroValor = await pedir({
      method: "DELETE",
      url: `${urlGrabacionAdmin(id)}?confirmar=si`,
      token: e.tokenAdmin,
    })
    expect(otroValor.statusCode).toBe(400)
    expect(await referenciasDe(id)).toHaveLength(2)

    const borrado = await pedir({
      method: "DELETE",
      url: `${urlGrabacionAdmin(id)}?confirmar=borrar`,
      token: e.tokenAdmin,
    })
    expect(borrado.statusCode, borrado.body).toBe(204)
    expect(await leerGrabacionPorRecordId(recordId)).toMatchObject({
      id,
      titulo: "Para borrar",
      grabadaEn,
      estado: "borrada",
      clases: [],
    })
    const lista13 = await pedir({
      method: "GET",
      url: urlGrabaciones(e.claseId),
      token: e.tokenAdmin,
    })
    expect(listaDeGrabacionesDeClaseRespuestaSchema.parse(lista13.json()).grabaciones).toEqual([])
    expect((await listaCompletaDelAdmin(e.tokenAdmin)).map((g) => g.id)).not.toContain(id)
    const reproducir = await pedir({
      method: "POST",
      url: urlReproduccion(e.claseId, id),
      token: e.tokenAdmin,
    })
    expect(reproducir.statusCode).toBe(404)

    const otraVez = await pedir({
      method: "DELETE",
      url: `${urlGrabacionAdmin(id)}?confirmar=borrar`,
      token: e.tokenAdmin,
    })
    expect(otraVez.statusCode).toBe(404)
    expect(codigoDe(otraVez)).toBe("GRABACION_NO_ENCONTRADA")
    const inexistente = await pedir({
      method: "DELETE",
      url: `${urlGrabacionAdmin("00000000-0000-4000-8000-000000000000")}?confirmar=borrar`,
      token: e.tokenAdmin,
    })
    expect(inexistente.statusCode).toBe(404)
    expect(obtenerDoble().llamadas.length).toBe(antes)
  })
})

describe("VIVO-1D09: el registro y el borrado definitivo de la clase a la vez (M-03 y M-04)", () => {
  const sinCola = {
    cancelarRecordatorios: () => Promise.resolve(),
    encolarBorrados: () => Promise.resolve(),
    cancelarClasesEnVivo: () => Promise.resolve(),
  }

  const esperarFormada = async (pid: number, terminada: () => boolean): Promise<void> => {
    const limite = Date.now() + 10_000
    while (Date.now() < limite) {
      if (terminada()) return
      if ((await formadasDetrasDe(pid)) >= 1) {
        // Margen para que la espera quede asentada antes de soltar la fila.
        await new Promise((resolver) => setTimeout(resolver, 100))
        return
      }
      await new Promise((resolver) => setTimeout(resolver, 25))
    }
    throw new Error("Precondición: la segunda operación no se formó detrás de la fila en 10 s")
  }

  const montarClaseArchivadaConSesion = async () => {
    const e = await escenario()
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    await archivarClaseDePrueba(e.claseId)
    return { e, sesion, recordId: nuevoRecordId() }
  }

  const comprobarLapida = async (e: EscenarioDeEnVivo, recordId: string) => {
    const grabacion = await leerGrabacionPorRecordId(recordId)
    expect(grabacion).toMatchObject({ estado: "borrada", sesionId: null, clases: [] })
    if (grabacion === null) throw new Error("Precondición: la grabación quedó registrada")
    expect(await referenciasDe(grabacion.id)).toEqual([])
    const delAdmin = (await listaCompletaDelAdmin(e.tokenAdmin)).find((g) => g.id === grabacion.id)
    expect(delAdmin).toBeUndefined()
    return grabacion
  }

  it("VIVO-1D09 (a): el borrado retiene la clase y el registro se forma detrás; los dos terminan sin error y la grabación nace como lápida, sin sesión ni referencias (ENVIVO-01e, DH-10); el sondeo siguiente no la duplica ni pregunta por su reunión", async () => {
    const { e, sesion, recordId } = await montarClaseArchivadaConSesion()
    // El puerto no tiene un borrado: nada de esto llama al proveedor (DH-28 a).
    const llamadasAntes = obtenerDoble().llamadas.length
    let registro: Promise<{ registradas: number }> | undefined
    let registroTerminado = false
    const { ejecutor, disparado } = ejecutorConPausa("archivo.findFirst", async (pid) => {
      registro = registrarGrabaciones([listada(recordId, sesion.meetingId)])
      registro.then(
        () => (registroTerminado = true),
        () => (registroTerminado = true),
      )
      await esperarFormada(pid, () => registroTerminado)
      expect(registroTerminado, "El registro esperó la fila de la clase").toBe(false)
    })

    await borrarClaseDefinitivamente({ claseId: e.claseId, confirmado: true, ...sinCola }, ejecutor)
    expect(disparado()).toBe(true)
    if (registro === undefined) throw new Error("Precondición: el registro se lanzó")
    expect(await registro).toEqual({ registradas: 1 })
    expect(await obtenerDb().clase.count({ where: { id: e.claseId } })).toBe(0)
    await comprobarLapida(e, recordId)
    expect(obtenerDoble().llamadas.length).toBe(llamadasAntes)

    const dobleDelSondeo = obtenerDoble()
    dobleDelSondeo.grabaciones.set(sesion.meetingId, [listada(recordId, sesion.meetingId)])
    const desde = dobleDelSondeo.llamadas.length
    await procesarSondeoDeGrabaciones({
      proveedor: dobleDelSondeo.proveedor,
      fuenteDelVideo: crearFuenteDelVideoEnMemoria(false).fuente,
      reloj: () => new Date(),
      log: { info: () => undefined, warn: () => undefined, error: () => undefined },
    })
    const preguntadas = dobleDelSondeo.llamadas
      .slice(desde)
      .flatMap((l) => (l.operacion === "grabacionesDeReuniones" ? l.datos.meetingIds : []))
    expect(preguntadas).not.toContain(sesion.meetingId)
    expect(await contarGrabacionesPorRecordId(recordId)).toBe(1)
    dobleDelSondeo.grabaciones.delete(sesion.meetingId)
  }, 60_000)

  it("VIVO-1D09 (b): el registro retiene su FOR SHARE de la clase y el borrado se forma detrás; los dos terminan y la grabación queda como lápida con sesion_id nulo (ENVIVO-01e, DH-10)", async () => {
    const { e, sesion, recordId } = await montarClaseArchivadaConSesion()
    let borrado: Promise<void> | undefined
    let borradoTerminado = false
    const { ejecutor, disparado } = ejecutorConPausa(
      "grabacion.createManyAndReturn",
      async (pid) => {
        borrado = borrarClaseDefinitivamente({ claseId: e.claseId, confirmado: true, ...sinCola })
        borrado.then(
          () => (borradoTerminado = true),
          () => (borradoTerminado = true),
        )
        await esperarFormada(pid, () => borradoTerminado)
        expect(borradoTerminado, "El borrado esperó la fila de la clase").toBe(false)
      },
    )

    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)).toEqual({
      registradas: 1,
    })
    expect(disparado()).toBe(true)
    if (borrado === undefined) throw new Error("Precondición: el borrado se lanzó")
    await borrado
    expect(await obtenerDb().clase.count({ where: { id: e.claseId } })).toBe(0)
    await comprobarLapida(e, recordId)
  }, 60_000)
})

describe("VIVO-1D10: el evento va en la transacción del dato (regla 5)", () => {
  it("VIVO-1D10: cada encolar de handlers/envivo/grabaciones.ts y workers/envivo.ts lleva el sql de su transacción", () => {
    const leer = (...partes: string[]) =>
      readFileSync(join(import.meta.dirname, "..", "src", ...partes), "utf8")
    const handler = leer("handlers", "envivo", "grabaciones.ts")
    const worker = leer("workers", "envivo.ts")
    expect(handler).not.toMatch(/\b(encolar|encolarVarios|cancelar)\(/)
    const llamadas = [
      ...worker.matchAll(/\b(encolar|encolarVarios|cancelar)\(([\s\S]*?\{[^}]*\})\s*,?\s*\)/g),
    ]
    expect(llamadas.map((m) => m[1])).toEqual(["encolarVarios"])
    for (const llamada of llamadas) expect(llamada[2], llamada[0]).toMatch(/\{\s*sql\s*\}\s*$/)
  })
})
