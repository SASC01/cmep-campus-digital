import {
  listaDeGrabacionesAdminRespuestaSchema,
  listaDeGrabacionesDeClaseRespuestaSchema,
  reproduccionDeGrabacionRespuestaSchema,
} from "@campus/shared"
import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { registrarGrabaciones } from "../src/adapters/db/index.js"
import { procesarSondeoDeGrabaciones } from "../src/workers/envivo.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import {
  borrarGrabacionesDePrueba,
  codigoDe,
  construirAppDeGrabaciones,
  crearEscenarioDeEnVivo,
  crearGrabacionDePrueba,
  crearSesionDePrueba,
  HORA_MS,
  marcaDeGrabaciones,
  pedirEnVivo,
  urlGrabacionAdmin,
  urlGrabaciones,
  urlGrabacionesAdmin,
  urlReproduccion,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"
import {
  crearFuenteDelVideoEnMemoria,
  crearProveedorDeGrabacionesEnMemoria,
  type ProveedorDeGrabacionesEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// Tester, ENVIVO-01d, ronda 1. Ataque a las rutas 13, 14, 15 y 17 y al registro de grabaciones
// (§E-01d.1 a .3): URLs del reproductor raras que da el proveedor (nunca un 500), el alumno deudor,
// las variantes de `confirmar` y el doble borrado, la paginación con empates y los cursores de otra
// lista, y dos registros a la vez. Ninguna prueba llama al proveedor: la app recibe el doble en memoria.

let app: FastifyInstance | undefined
let doble: ProveedorDeGrabacionesEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const marca = marcaDeGrabaciones()
let siguiente = 0

beforeAll(async () => {
  const construida = await construirAppDeGrabaciones()
  app = construida.app
  doble = construida.doble
})

afterAll(async () => {
  await borrarGrabacionesDePrueba(marca)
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

describe("ATQ-1D-01 · ruta 14: una URL del reproductor rara nunca da 500", () => {
  // §E-01d.2: el servidor valida la URL (https; http solo fuera de production; N-01: nunca el host
  // de la API). Lo que no pasa la validación es 409 GRABACION_NO_DISPONIBLE; un proveedor que falla,
  // 503. Ninguna respuesta del proveedor debe terminar en un 500 «Error no controlado».
  it.each([
    ["https sin barras (URL.canParse la acepta)", "https:reproductor-otro.prueba/playback/x"],
    ["javascript:", "javascript:alert(1)"],
    ["data:", "data:text/html,hola"],
    ["ftp:", "ftp://reproductor-otro.prueba/playback/x"],
    ["texto que no es URL", "no es una url"],
    ["el host de la API con mayúsculas y otro puerto", "https://LOCALHOST:9443/playback/x"],
    ["vacía", ""],
  ] as const)(
    "ATQ-1D-01 (%s): 409 o 503, con Cache-Control no-store, nunca 500",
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
      expect([409, 503], respuesta.body).toContain(respuesta.statusCode)
      expect(respuesta.headers["cache-control"]).toBe("no-store")
      expect(respuesta.body).not.toContain(recordId)
    },
  )
})

describe("ATQ-1D-02 · el alumno deudor sin restricción", () => {
  it("ATQ-1D-02: lista y reproduce, y ningún cuerpo lleva estadoPago", async () => {
    const e = await escenario()
    await obtenerDb().usuario.update({
      where: { id: e.alumno.id },
      data: { estadoPago: "deudor" },
    })
    const recordId = nuevoRecordId()
    const { id } = await crearGrabacionDePrueba({ recordId, claseIds: [e.claseId] })
    obtenerDoble().reproductores.set(
      recordId,
      "https://reproductor-otro.prueba/playback/presentacion",
    )
    const lista = await pedir({
      method: "GET",
      url: urlGrabaciones(e.claseId),
      token: e.tokenAlumno,
    })
    expect(lista.statusCode, lista.body).toBe(200)
    expect(lista.body).not.toMatch(/estadoPago|deudor|accesoRestringido/u)
    const reproduccion = await pedir({
      method: "POST",
      url: urlReproduccion(e.claseId, id),
      token: e.tokenAlumno,
    })
    expect(reproduccion.statusCode, reproduccion.body).toBe(200)
    expect(reproduccion.body).not.toMatch(/estadoPago|deudor|accesoRestringido/u)
  })
})

describe("ATQ-1D-03 · ruta 17: las variantes de confirmar y el doble borrado", () => {
  it.each([
    ["mayúsculas", "?confirmar=BORRAR", 400],
    ["vacío", "?confirmar=", 400],
    ["repetido", "?confirmar=borrar&confirmar=borrar", 400],
    ["sin confirmar", "", 409],
  ] as const)(
    "ATQ-1D-03 (%s): %s responde %i y la grabación sigue",
    async (_nombre, consulta, estado) => {
      const e = await escenario()
      const { id } = await crearGrabacionDePrueba({
        recordId: nuevoRecordId(),
        claseIds: [e.claseId],
      })
      const respuesta = await pedir({
        method: "DELETE",
        url: `${urlGrabacionAdmin(id)}${consulta}`,
        token: e.tokenAdmin,
      })
      expect(respuesta.statusCode, respuesta.body).toBe(estado)
      const fila = await obtenerDb().grabacion.findUnique({
        where: { id },
        select: { estado: true },
      })
      expect(fila?.estado).toBe("pendiente")
    },
  )

  it("ATQ-1D-03 (a la vez): dos borrados simultáneos dan un 204 y un 404, sin preguntar al proveedor", async () => {
    const e = await escenario()
    const { id } = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      claseIds: [e.claseId],
    })
    const antes = obtenerDoble().llamadas.length
    const respuestas = await Promise.all(
      [0, 1].map(() =>
        pedir({
          method: "DELETE",
          url: `${urlGrabacionAdmin(id)}?confirmar=borrar`,
          token: e.tokenAdmin,
        }),
      ),
    )
    expect(respuestas.map((r) => r.statusCode).sort()).toEqual([204, 404])
    const otra = respuestas.find((r) => r.statusCode === 404)
    if (otra === undefined) throw new Error("Precondición: un 404")
    expect(codigoDe(otra)).toBe("GRABACION_NO_ENCONTRADA")
    expect(obtenerDoble().llamadas.length).toBe(antes)
    expect(await obtenerDb().grabacionDeClase.count({ where: { grabacionId: id } })).toBe(0)
  })
})

describe("ATQ-1D-04 · ruta 13: empates de grabadaEn y cursores de otra lista", () => {
  it("ATQ-1D-04 (empates): con limite=1, tres grabaciones del mismo instante salen una vez cada una", async () => {
    const e = await escenario()
    const mismo = new Date(Date.now() - 5 * HORA_MS)
    const ids = await Promise.all(
      [0, 1, 2].map(
        async () =>
          (
            await crearGrabacionDePrueba({
              recordId: nuevoRecordId(),
              grabadaEn: mismo,
              claseIds: [e.claseId],
            })
          ).id,
      ),
    )
    const vistas: string[] = []
    let cursor: { id: string; grabadaEn: string } | null = null
    for (let vuelta = 0; vuelta < 10; vuelta += 1) {
      const consulta = new URLSearchParams({ limite: "1" })
      if (cursor !== null) {
        consulta.set("cursor", cursor.id)
        consulta.set("cursorGrabadaEn", cursor.grabadaEn)
      }
      const respuesta = await pedir({
        method: "GET",
        url: `${urlGrabaciones(e.claseId)}?${consulta.toString()}`,
        token: e.tokenAlumno,
      })
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      const pagina = listaDeGrabacionesDeClaseRespuestaSchema.parse(respuesta.json())
      vistas.push(...pagina.grabaciones.map((g) => g.id))
      if (pagina.siguienteCursor === null || pagina.siguienteCursorGrabadaEn === null) break
      cursor = { id: pagina.siguienteCursor, grabadaEn: pagina.siguienteCursorGrabadaEn }
    }
    expect([...vistas].sort()).toEqual([...ids].sort())
    expect(new Set(vistas).size).toBe(3)
  })

  it("ATQ-1D-04 (cursores): el de otra clase, el de una lápida y la marcadora con otro formato del mismo instante dan 400", async () => {
    const e = await escenario()
    const grabadaEn = new Date(Date.now() - 6 * HORA_MS)
    const deLaAjena = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      grabadaEn,
      claseIds: [e.claseAjenaId],
    })
    const propia = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      grabadaEn,
      claseIds: [e.claseId],
    })
    const lapida = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      grabadaEn,
      estado: "borrada",
      claseIds: [e.claseId],
    })
    const iso = grabadaEn.toISOString()
    for (const [cursor, cursorGrabadaEn] of [
      [deLaAjena.id, iso],
      [lapida.id, iso],
      [propia.id, iso.replace("Z", "+00:00")],
    ] as const) {
      const consulta = new URLSearchParams({ cursor, cursorGrabadaEn })
      const respuesta = await pedir({
        method: "GET",
        url: `${urlGrabaciones(e.claseId)}?${consulta.toString()}`,
        token: e.tokenAlumno,
      })
      expect(respuesta.statusCode, `${cursor} ${cursorGrabadaEn}`).toBe(400)
      expect(codigoDe(respuesta)).toBe("VALIDACION")
    }
  })
})

describe("ATQ-1D-05 · ruta 15: empates y una grabación sin sesión", () => {
  it("ATQ-1D-05: con limite=1, las tres empatadas salen una vez; la sin sesión sale con origen «sin-sesion» y en ninguna clase", async () => {
    const e = await escenario()
    const mismo = new Date(Date.now() - 7 * HORA_MS)
    const empatadas = await Promise.all(
      [0, 1, 2].map(
        async () =>
          (
            await crearGrabacionDePrueba({
              recordId: nuevoRecordId(),
              grabadaEn: mismo,
              claseIds: [e.claseId],
            })
          ).id,
      ),
    )
    const sinSesion = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      grabadaEn: mismo,
      sesionId: null,
      claseIds: [],
    })
    const vistas = new Map<string, { origen: string; clases: number }>()
    let cursor: { id: string; grabadaEn: string } | null = null
    for (let vuelta = 0; vuelta < 400; vuelta += 1) {
      const consulta = new URLSearchParams({ limite: "1" })
      if (cursor !== null) {
        consulta.set("cursor", cursor.id)
        consulta.set("cursorGrabadaEn", cursor.grabadaEn)
      }
      const respuesta = await pedir({
        method: "GET",
        url: `${urlGrabacionesAdmin}?${consulta.toString()}`,
        token: e.tokenAdmin,
      })
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      const pagina = listaDeGrabacionesAdminRespuestaSchema.parse(respuesta.json())
      for (const g of pagina.grabaciones) {
        expect(vistas.has(g.id), `repetida ${g.id}`).toBe(false)
        vistas.set(g.id, { origen: g.origen, clases: g.clases.length })
      }
      if (pagina.siguienteCursor === null || pagina.siguienteCursorGrabadaEn === null) break
      cursor = { id: pagina.siguienteCursor, grabadaEn: pagina.siguienteCursorGrabadaEn }
    }
    // crearGrabacionDePrueba deja sesion_id nulo: el origen de las empatadas es «sin-sesion» con su
    // referencia; lo que importa aquí es que cada una sale una sola vez.
    for (const id of empatadas)
      expect(vistas.get(id), id).toEqual({ origen: "sin-sesion", clases: 1 })
    expect(vistas.get(sinSesion.id)).toEqual({ origen: "sin-sesion", clases: 0 })
    const deLaClase = await pedir({
      method: "GET",
      url: `${urlGrabaciones(e.claseId)}?limite=100`,
      token: e.tokenMaestro,
    })
    const ids = listaDeGrabacionesDeClaseRespuestaSchema
      .parse(deLaClase.json())
      .grabaciones.map((g) => g.id)
    expect(ids).not.toContain(sinSesion.id)
  })
})

describe("ATQ-1D-06 · dos registros de la misma lista a la vez (dos sondeos)", () => {
  it("ATQ-1D-06: los dos terminan sin error; una sola grabación, una sola referencia por clase", async () => {
    const e = await escenario()
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(Date.now() - 3 * HORA_MS),
    })
    const recordId = nuevoRecordId()
    const inicio = new Date(Date.now() - 3 * HORA_MS)
    const listadas = [
      { recordId, meetingId: sesion.meetingId, inicio, fin: new Date(inicio.getTime() + 600_000) },
    ]
    const resultados = await Promise.all([
      registrarGrabaciones(listadas),
      registrarGrabaciones(listadas),
      registrarGrabaciones(listadas),
    ])
    expect(resultados.map((r) => r.registradas).reduce((a, b) => a + b, 0)).toBe(1)
    const filas = await obtenerDb().grabacion.findMany({
      where: { recordId },
      select: { id: true, sesionId: true, estado: true },
    })
    expect(filas).toHaveLength(1)
    const [fila] = filas
    if (fila === undefined) throw new Error("Precondición: la grabación")
    expect(fila.sesionId).toBe(sesion.id)
    expect(
      await obtenerDb().grabacionDeClase.findMany({
        where: { grabacionId: fila.id },
        select: { claseId: true },
      }),
    ).toEqual([{ claseId: e.claseId }])
    const respuesta = await pedir({
      method: "POST",
      url: urlReproduccion(e.claseId, fila.id),
      token: e.tokenAlumno,
    })
    expect(respuesta.statusCode).not.toBe(500)
    expect(reproduccionDeGrabacionRespuestaSchema.safeParse(respuesta.json()).success).toBe(
      respuesta.statusCode === 200,
    )
  })
})

// ---------- El sondeo, llamado directo con un reloj fijo en ventanas propias (1991 a 1993) ----------

const DIA_MS = 86_400_000

const sondear = (doble: ProveedorDeGrabacionesEnMemoria, ahora: Date) =>
  procesarSondeoDeGrabaciones({
    proveedor: doble.proveedor,
    fuenteDelVideo: crearFuenteDelVideoEnMemoria(false).fuente,
    reloj: () => ahora,
    log: { info: () => undefined, warn: () => undefined, error: () => undefined },
  })

const reunionesPedidas = (doble: ProveedorDeGrabacionesEnMemoria): string[][] =>
  doble.llamadas.flatMap((llamada) =>
    llamada.operacion === "grabacionesDeReuniones" ? [llamada.datos.meetingIds] : [],
  )

const sesionesAbiertas = async (
  e: EscenarioDeEnVivo,
  abiertas: readonly Date[],
): Promise<string[]> => {
  const meetingIds: string[] = []
  for (const abiertaEn of abiertas) {
    const { meetingId } = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn,
    })
    meetingIds.push(meetingId)
  }
  return meetingIds
}

describe("ATQ-1D-07 · el sondeo: páginas justas, empates y el límite de 30 días", () => {
  it("ATQ-1D-07 (páginas justas): 20 sesiones, una llamada de 20; 40, dos llamadas de 20", async () => {
    const e = await escenario()
    const ahora = new Date("1991-06-15T12:00:00.000Z")
    const primeras = await sesionesAbiertas(
      e,
      Array.from({ length: 20 }, (_, i) => new Date(ahora.getTime() - (i + 1) * HORA_MS)),
    )
    const doble1 = crearProveedorDeGrabacionesEnMemoria()
    const resultado1 = await sondear(doble1, ahora)
    expect(reunionesPedidas(doble1).map((ids) => ids.length)).toEqual([20])
    expect(new Set(reunionesPedidas(doble1).flat())).toEqual(new Set(primeras))
    expect(resultado1.fallidas).toBe(0)

    const otras = await sesionesAbiertas(
      e,
      Array.from({ length: 20 }, (_, i) => new Date(ahora.getTime() - (i + 30) * HORA_MS)),
    )
    const doble2 = crearProveedorDeGrabacionesEnMemoria()
    await sondear(doble2, ahora)
    expect(reunionesPedidas(doble2).map((ids) => ids.length)).toEqual([20, 20])
    expect(new Set(reunionesPedidas(doble2).flat())).toEqual(new Set([...primeras, ...otras]))
  })

  it("ATQ-1D-07 (empates de abierta_en): 21 sesiones abiertas en el mismo instante, cada reunión una sola vez", async () => {
    const e = await escenario()
    const ahora = new Date("1992-06-15T12:00:00.000Z")
    const mismo = new Date(ahora.getTime() - 2 * HORA_MS)
    const meetingIds = await sesionesAbiertas(
      e,
      Array.from({ length: 21 }, () => mismo),
    )
    const doble = crearProveedorDeGrabacionesEnMemoria()
    await sondear(doble, ahora)
    const pedidas = reunionesPedidas(doble)
    expect(pedidas.map((ids) => ids.length)).toEqual([20, 1])
    expect(pedidas.flat()).toHaveLength(21)
    expect(new Set(pedidas.flat())).toEqual(new Set(meetingIds))
  })

  it("ATQ-1D-07 (30 días exactos): la abierta justo en el borde entra; un milisegundo antes y una del futuro, no", async () => {
    const e = await escenario()
    const ahora = new Date("1993-06-15T12:00:00.000Z")
    const [enElBorde, antesDelBorde, delFuturo] = await sesionesAbiertas(e, [
      new Date(ahora.getTime() - 30 * DIA_MS),
      new Date(ahora.getTime() - 30 * DIA_MS - 1),
      new Date(ahora.getTime() + 1),
    ])
    const doble = crearProveedorDeGrabacionesEnMemoria()
    await sondear(doble, ahora)
    const pedidas = reunionesPedidas(doble).flat()
    expect(pedidas).toContain(enElBorde)
    expect(pedidas).not.toContain(antesDelBorde)
    expect(pedidas).not.toContain(delFuturo)
  })

  it("ATQ-1D-07 (el mismo recordID dos veces en la respuesta): se registra una vez, con sus referencias", async () => {
    const e = await escenario()
    const ahora = new Date("1993-09-15T12:00:00.000Z")
    const [meetingId] = await sesionesAbiertas(e, [new Date(ahora.getTime() - 3 * HORA_MS)])
    if (meetingId === undefined) throw new Error("Precondición: la sesión")
    const recordId = nuevoRecordId()
    const inicio = new Date(ahora.getTime() - 3 * HORA_MS)
    const grabacion = { recordId, meetingId, inicio, fin: new Date(inicio.getTime() + 60_000) }
    const doble = crearProveedorDeGrabacionesEnMemoria()
    doble.grabaciones.set(meetingId, [grabacion, { ...grabacion }])
    const resultado = await sondear(doble, ahora)
    expect(resultado.registradas).toBe(1)
    const filas = await obtenerDb().grabacion.findMany({
      where: { recordId },
      select: { id: true },
    })
    expect(filas).toHaveLength(1)
    const [fila] = filas
    if (fila === undefined) throw new Error("Precondición: la grabación")
    expect(await obtenerDb().grabacionDeClase.count({ where: { grabacionId: fila.id } })).toBe(1)
  })
})
