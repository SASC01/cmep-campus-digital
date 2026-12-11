import { reproduccionDeGrabacionRespuestaSchema } from "@campus/shared"
import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { procesarSondeoDeGrabaciones } from "../src/workers/envivo.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba, idDelAdminDePrueba } from "./ayudas-clases.js"
import {
  borrarGrabacionesDePrueba,
  borrarSalasDePrueba,
  codigoDe,
  construirAppDeGrabaciones,
  crearEscenarioDeEnVivo,
  crearGrabacionDePrueba,
  crearSalaDePrueba,
  crearSesionDePrueba,
  HORA_MS,
  marcaDeGrabaciones,
  pedirEnVivo,
  urlReproduccion,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"
import {
  crearFuenteDelVideoEnMemoria,
  crearProveedorDeGrabacionesEnMemoria,
  type ProveedorDeGrabacionesEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// Tester, ENVIVO-01d, ronda 2. Ataque al remedio de T-44 (un solo criterio para la URL del reproductor)
// y a sus hermanos: variantes de URL que el analizador normaliza, credenciales vacías o codificadas, el
// 404 con no-store, y las fechas que el registro escribe (una duración que no cabe en la columna). Solo
// dominios de prueba reservados; ninguna llamada al proveedor: la app recibe el doble en memoria.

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

describe("ATQ-1D-08 · el criterio único de la URL del reproductor, con variantes que el analizador normaliza", () => {
  it.each([
    ["una sola barra", "https:/reproductor-otro.prueba/playback/x"],
    ["barras invertidas", "https:\\\\reproductor-otro.prueba\\playback\\x"],
    ["tabulador dentro", "https://reproductor-otro.prueba/play\tback/x"],
    ["salto de línea dentro", "https://reproductor-otro.prueba/play\nback/x"],
    ["espacio al principio", " https://reproductor-otro.prueba/playback/x"],
    ["espacio al final", "https://reproductor-otro.prueba/playback/x "],
    ["esquema en mayúsculas", "HTTPS://REPRODUCTOR-OTRO.PRUEBA/playback/x"],
    ["punto final en el host", "https://reproductor-otro.prueba./playback/x"],
    ["puerto 443 explícito", "https://reproductor-otro.prueba:443/playback/x"],
    ["IPv6", "https://[::1]/playback/x"],
    ["host internacional", "https://reproducción.prueba/playback/x"],
    ["punycode", "https://xn--reproduccin-dhb.prueba/playback/x"],
    ["fragmento", "https://reproductor-otro.prueba/playback/x#t=10"],
    ["arroba sin usuario", "https://@reproductor-otro.prueba/playback/x"],
    ["usuario y clave vacíos", "https://:@reproductor-otro.prueba/playback/x"],
    ["usuario codificado", "https://usuario%40correo@reproductor-otro.prueba/playback/x"],
    ["solo clave", "https://:clave@reproductor-otro.prueba/playback/x"],
  ] as const)(
    "ATQ-1D-08 (%s): 200 con una URL que pasa la validación de salida, o 409; siempre no-store y nunca 500",
    async (_nombre, url) => {
      const e = await escenario()
      const recordId = nuevoRecordId()
      const { id } = await crearGrabacionDePrueba({ recordId, claseIds: [e.claseId] })
      obtenerDoble().reproductores.set(recordId, url)
      const respuesta = await pedir({
        method: "POST",
        url: urlReproduccion(e.claseId, id),
        token: e.tokenAlumno,
      })
      expect([200, 409], respuesta.body).toContain(respuesta.statusCode)
      expect(respuesta.headers["cache-control"]).toBe("no-store")
      if (respuesta.statusCode === 409) {
        expect(codigoDe(respuesta)).toBe("GRABACION_NO_DISPONIBLE")
        return
      }
      const { reproduccion } = reproduccionDeGrabacionRespuestaSchema.parse(respuesta.json())
      const analizada = new URL(reproduccion.url)
      expect(analizada.protocol).toBe("https:")
      expect(analizada.username).toBe("")
      expect(analizada.password).toBe("")
    },
  )
})

describe("ATQ-1D-09 · el 404 de la ruta 14 lleva no-store en cada caso", () => {
  it("ATQ-1D-09: lápida, otra clase, sala, id inexistente: 404 GRABACION_NO_ENCONTRADA con no-store y sin preguntar al proveedor", async () => {
    const e = await escenario()
    const lapida = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      estado: "borrada",
      claseIds: [e.claseId],
    })
    const ajena = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      claseIds: [e.claseAjenaId],
    })
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: await idDelAdminDePrueba(),
      abiertaEn: new Date(Date.now() - 2 * HORA_MS),
      usuarioIds: [e.alumno.id],
    })
    const deSala = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), sesionId: sala.id })
    const antes = obtenerDoble().llamadas.length
    for (const grabacionId of [
      lapida.id,
      ajena.id,
      deSala.id,
      "0b0b0b0b-1c1f-4b8e-9a1e-0f2a3b4c5d99",
    ]) {
      const respuesta = await pedir({
        method: "POST",
        url: urlReproduccion(e.claseId, grabacionId),
        token: e.tokenAlumno,
      })
      expect(respuesta.statusCode, grabacionId).toBe(404)
      expect(codigoDe(respuesta)).toBe("GRABACION_NO_ENCONTRADA")
      expect(respuesta.headers["cache-control"], grabacionId).toBe("no-store")
    }
    expect(obtenerDoble().llamadas.length).toBe(antes)
  })
})

// ---------- El registro desde el sondeo, con fechas en sus bordes (reloj fijo en 1994 y 1995) ----------

const DIA_MS = 86_400_000
// La columna duracion_segundos es INTEGER: su máximo.
const ENTERO_MAXIMO = 2_147_483_647

const sondear = (proveedor: ProveedorDeGrabacionesEnMemoria, ahora: Date) =>
  procesarSondeoDeGrabaciones({
    proveedor: proveedor.proveedor,
    fuenteDelVideo: crearFuenteDelVideoEnMemoria(false).fuente,
    reloj: () => ahora,
    log: { info: () => undefined, warn: () => undefined, error: () => undefined },
  })

describe("ATQ-1D-10 · el sondeo con fechas que se leen pero no caben en lo que se escribe", () => {
  it("ATQ-1D-10 (duración enorme): una grabación con un fin válido pero muy lejano no traba el sondeo ni a las demás de la página", async () => {
    const e = await escenario()
    const ahora = new Date("1994-06-15T12:00:00.000Z")
    const { meetingId } = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(ahora.getTime() - 3 * HORA_MS),
    })
    const inicio = new Date(ahora.getTime() - 3 * HORA_MS)
    // Un fin a más de 68 años: la duración en segundos ya no cabe en INTEGER.
    const finLejano = new Date(inicio.getTime() + (ENTERO_MAXIMO + 1) * 1000)
    expect(Number.isNaN(finLejano.getTime())).toBe(false)
    const rara = nuevoRecordId()
    const normal = nuevoRecordId()
    const proveedor = crearProveedorDeGrabacionesEnMemoria()
    proveedor.grabaciones.set(meetingId, [
      { recordId: rara, meetingId, inicio, fin: finLejano },
      { recordId: normal, meetingId, inicio, fin: new Date(inicio.getTime() + 30 * 60_000) },
    ])
    const resultado = await sondear(proveedor, ahora)
    expect(resultado.fallidas).toBe(0)
    const registrada = await obtenerDb().grabacion.findUnique({
      where: { recordId: normal },
      select: { id: true },
    })
    expect(registrada, "la grabación normal de la misma página quedó registrada").not.toBeNull()
  })

  it("ATQ-1D-10 (inicio en 0): una grabación con startTime 0 se registra sin error y su duración cabe o es nula", async () => {
    const e = await escenario()
    const ahora = new Date("1995-06-15T12:00:00.000Z")
    const { meetingId } = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(ahora.getTime() - 2 * DIA_MS),
    })
    const recordId = nuevoRecordId()
    const proveedor = crearProveedorDeGrabacionesEnMemoria()
    proveedor.grabaciones.set(meetingId, [
      { recordId, meetingId, inicio: new Date(0), fin: new Date(60_000) },
    ])
    const resultado = await sondear(proveedor, ahora)
    expect(resultado.registradas).toBe(1)
    const fila = await obtenerDb().grabacion.findUnique({
      where: { recordId },
      select: { duracionSegundos: true },
    })
    expect(fila?.duracionSegundos).toBe(60)
  })
})
