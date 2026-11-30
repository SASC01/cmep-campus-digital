import {
  listaDeGrabacionesAdminRespuestaSchema,
  listaDeGrabacionesDeClaseRespuestaSchema,
} from "@campus/shared"
import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import {
  encolarCopiasDePendientes,
  leerSesionesParaSondeo,
  registrarGrabaciones,
} from "../src/adapters/db/index.js"
import type { GrabacionDelProveedor } from "../src/core/envivo/fuentes-de-grabaciones.js"
import { procesarSondeoDeGrabaciones, type RepositorioDelSondeo } from "../src/workers/envivo.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import {
  borrarGrabacionesDePrueba,
  construirAppDeGrabaciones,
  crearEscenarioDeEnVivo,
  crearGrabacionDePrueba,
  crearSesionDePrueba,
  HORA_MS,
  marcaDeGrabaciones,
  pedirEnVivo,
  urlGrabaciones,
  urlGrabacionesAdmin,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"
import {
  crearFuenteDelVideoEnMemoria,
  crearProveedorDeGrabacionesEnMemoria,
  type ProveedorDeGrabacionesEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// Tester, ENVIVO-01d, ronda 3. Ataque a la depuración única de T-45 (depurarGrabacionesDelProveedor):
// los bordes de las fechas, de la duración y de los ids en una sola página; una página toda mala
// seguida de una falla de la base y su reintento; registrarGrabaciones directo con todo descartable;
// y las rutas 13 y 15 con una grabación sin duración y otra de 1970. El sondeo se llama directo con un
// reloj fijo en ventanas propias (1987 a 1989); ninguna llamada al proveedor real.

let app: FastifyInstance | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const marca = marcaDeGrabaciones()
let siguiente = 0

beforeAll(async () => {
  const construida = await construirAppDeGrabaciones()
  app = construida.app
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

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)

const nuevoRecordId = (): string => {
  siguiente += 1
  return `${marca}-${String(siguiente)}`
}

const escenario = (): Promise<EscenarioDeEnVivo> => crearEscenarioDeEnVivo(idsUsuarios, idsClases)

const REPOSITORIO: RepositorioDelSondeo = {
  leerSesionesParaSondeo: (filtro) => leerSesionesParaSondeo(filtro),
  registrarGrabaciones: (listadas) => registrarGrabaciones(listadas),
  encolarCopiasDePendientes: (alEncolar) => encolarCopiasDePendientes(alEncolar),
}

interface Aviso {
  nivel: "info" | "warn" | "error"
  obj: unknown
}

const sondear = (
  proveedor: ProveedorDeGrabacionesEnMemoria,
  ahora: Date,
  avisos: Aviso[],
  repositorio: RepositorioDelSondeo = REPOSITORIO,
) =>
  procesarSondeoDeGrabaciones(
    {
      proveedor: proveedor.proveedor,
      fuenteDelVideo: crearFuenteDelVideoEnMemoria(false).fuente,
      reloj: () => ahora,
      log: {
        info: (obj) => avisos.push({ nivel: "info", obj }),
        warn: (obj) => avisos.push({ nivel: "warn", obj }),
        error: (obj) => avisos.push({ nivel: "error", obj }),
      },
    },
    repositorio,
  )

const fila = (recordId: string) =>
  obtenerDb().grabacion.findUnique({
    where: { recordId },
    select: { grabadaEn: true, duracionSegundos: true },
  })

const DIA_MS = 86_400_000
const ULTIMO_DE_9999 = Date.UTC(9999, 11, 31, 23, 59, 59, 999)
const ENTERO_MAXIMO = 2_147_483_647

describe("ATQ-1D-11 · la depuración con todos los bordes en una sola página", () => {
  it("ATQ-1D-11: acepta los bordes, normaliza lo que no cabe, descarta lo demás con un warn que solo lleva la cifra", async () => {
    const e = await escenario()
    const ahora = new Date("1987-06-15T12:00:00.000Z")
    const { meetingId } = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(ahora.getTime() - 3 * HORA_MS),
    })
    // Una sesión nuestra fuera de la ventana: su meetingID no está en esta página.
    const fuera = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(ahora.getTime() - 40 * DIA_MS),
    })
    const base = new Date(ahora.getTime() - 3 * HORA_MS)
    const id256 = `${marca}-` + "a:.".repeat(Math.ceil(256 / 3)).slice(0, 256 - marca.length - 1)
    const id257 = `${id256}b`
    expect(id256).toHaveLength(256)
    expect(id257).toHaveLength(257)
    const r = {
      ultimo9999: nuevoRecordId(),
      cero: nuevoRecordId(),
      mismoFin: nuevoRecordId(),
      finAntes: nuevoRecordId(),
      maxima: nuevoRecordId(),
      masUno: nuevoRecordId(),
      finNoGuardable: nuevoRecordId(),
      primero10000: nuevoRecordId(),
      negativo: nuevoRecordId(),
      parecida: `${nuevoRecordId()}ａ`,
      nuloEnMeeting: nuevoRecordId(),
      deOtraReunion: nuevoRecordId(),
      sinInicio: nuevoRecordId(),
    }
    const g = (
      recordId: string,
      inicio: Date | null,
      fin: Date | null,
      reunion = meetingId,
    ): GrabacionDelProveedor => ({ recordId, meetingId: reunion, inicio, fin })
    const proveedor = crearProveedorDeGrabacionesEnMemoria()
    proveedor.grabaciones.set(meetingId, [
      g(r.ultimo9999, new Date(ULTIMO_DE_9999), null),
      g(r.cero, new Date(0), new Date(1000)),
      g(r.mismoFin, base, base),
      g(r.finAntes, base, new Date(base.getTime() - 1)),
      g(r.maxima, base, new Date(base.getTime() + ENTERO_MAXIMO * 1000)),
      g(r.masUno, base, new Date(base.getTime() + (ENTERO_MAXIMO + 1) * 1000)),
      g(r.finNoGuardable, base, new Date(ULTIMO_DE_9999 + 1)),
      g(id256, base, null),
      // Descartables: inicio en 10000, negativo, sin inicio, ids fuera de la forma y otra reunión.
      g(r.primero10000, new Date(ULTIMO_DE_9999 + 1), null),
      g(r.negativo, new Date(-1), null),
      g(r.sinInicio, null, null),
      g(id257, base, null),
      g(r.parecida, base, null),
      g(r.nuloEnMeeting, base, null, `${meetingId}\u0000`),
      g(r.deOtraReunion, base, null, fuera.meetingId),
    ])
    const avisos: Aviso[] = []
    const resultado = await sondear(proveedor, ahora, avisos)

    expect(resultado.fallidas).toBe(0)
    expect(resultado.descartadas).toBe(7)
    expect(resultado.registradas).toBe(8)
    expect((await fila(r.ultimo9999))?.grabadaEn.getTime()).toBe(ULTIMO_DE_9999)
    expect((await fila(r.cero))?.grabadaEn.getTime()).toBe(0)
    expect((await fila(r.mismoFin))?.duracionSegundos).toBe(0)
    expect((await fila(r.finAntes))?.duracionSegundos).toBeNull()
    expect((await fila(r.maxima))?.duracionSegundos).toBe(ENTERO_MAXIMO)
    expect((await fila(r.masUno))?.duracionSegundos).toBeNull()
    expect((await fila(r.finNoGuardable))?.duracionSegundos).toBeNull()
    expect(await fila(id256)).not.toBeNull()
    for (const descartada of [
      r.primero10000,
      r.negativo,
      r.sinInicio,
      id257,
      r.parecida,
      r.nuloEnMeeting,
      r.deOtraReunion,
    ]) {
      expect(await fila(descartada), descartada).toBeNull()
    }

    const warns = avisos.filter((aviso) => aviso.nivel === "warn")
    expect(warns.map((aviso) => aviso.obj)).toEqual([
      { evento: "grabaciones_descartadas", descartadas: 7 },
    ])
    const todo = JSON.stringify(avisos)
    expect(todo).not.toContain(marca)
    expect(todo).not.toContain(meetingId)
  })
})

describe("ATQ-1D-12 · una página toda mala seguida de una falla de la base, y el reintento", () => {
  it("ATQ-1D-12: el warn de la primera página sale, la falla de la base se propaga y el reintento registra una sola vez", async () => {
    const e = await escenario()
    const ahora = new Date("1988-06-15T12:00:00.000Z")
    const sesiones: { meetingId: string }[] = []
    for (let i = 0; i < 21; i += 1) {
      sesiones.push(
        await crearSesionDePrueba({
          claseId: e.claseId,
          creadoPor: e.maestro.id,
          abiertaEn: new Date(ahora.getTime() - (i + 1) * HORA_MS),
        }),
      )
    }
    const proveedor = crearProveedorDeGrabacionesEnMemoria()
    // Las 20 primeras por abierta_en son las de i = 20 a 1 (orden ascendente); la página 1 toda mala.
    const ordenadas = [...sesiones].reverse()
    for (const sesion of ordenadas.slice(0, 20)) {
      proveedor.grabaciones.set(sesion.meetingId, [
        { recordId: nuevoRecordId(), meetingId: sesion.meetingId, inicio: null, fin: null },
      ])
    }
    const ultima = ordenadas[20]
    if (ultima === undefined) throw new Error("Precondición: la sesión 21")
    const buena = nuevoRecordId()
    const inicio = new Date(ahora.getTime() - 2 * HORA_MS)
    proveedor.grabaciones.set(ultima.meetingId, [
      { recordId: buena, meetingId: ultima.meetingId, inicio, fin: null },
    ])

    let llamadas = 0
    const conFalla: RepositorioDelSondeo = {
      ...REPOSITORIO,
      registrarGrabaciones: async (listadas) => {
        llamadas += 1
        if (llamadas === 2) throw new Error("falla de la base simulada")
        return REPOSITORIO.registrarGrabaciones(listadas)
      },
    }
    const avisos: Aviso[] = []
    await expect(sondear(proveedor, ahora, avisos, conFalla)).rejects.toThrow(
      "falla de la base simulada",
    )
    expect(avisos.filter((a) => a.nivel === "warn").map((a) => a.obj)).toEqual([
      { evento: "grabaciones_descartadas", descartadas: 20 },
    ])
    expect(await fila(buena)).toBeNull()

    const otra: Aviso[] = []
    const resultado = await sondear(proveedor, ahora, otra)
    expect(resultado.registradas).toBe(1)
    const otraVez = await sondear(proveedor, ahora, [])
    expect(otraVez.registradas).toBe(0)
    expect(await obtenerDb().grabacion.count({ where: { recordId: buena } })).toBe(1)
  })
})

describe("ATQ-1D-13 · registrarGrabaciones directo con todo descartable", () => {
  it("ATQ-1D-13: devuelve 0, no escribe nada y no falla", async () => {
    const recordIds = [nuevoRecordId(), nuevoRecordId(), nuevoRecordId()]
    const resultado = await registrarGrabaciones([
      { recordId: recordIds[0] ?? "", meetingId: "reunion-x", inicio: null, fin: null },
      {
        recordId: `${recordIds[1] ?? ""} con espacio`,
        meetingId: "reunion-x",
        inicio: new Date(),
        fin: null,
      },
      { recordId: recordIds[2] ?? "", meetingId: "reunion\u0000x", inicio: new Date(), fin: null },
    ])
    expect(resultado).toEqual({ registradas: 0 })
    expect(await obtenerDb().grabacion.count({ where: { recordId: { in: recordIds } } })).toBe(0)
  })
})

describe("ATQ-1D-14 · las rutas 13 y 15 con una grabación sin duración y otra de 1970", () => {
  it("ATQ-1D-14: el orden, la marcadora y el esquema de la respuesta; nunca 500", async () => {
    const e = await escenario()
    const sinDuracion = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      grabadaEn: new Date(Date.now() - 2 * HORA_MS),
      duracionSegundos: null,
      claseIds: [e.claseId],
    })
    const de1970 = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      grabadaEn: new Date(0),
      duracionSegundos: ENTERO_MAXIMO,
      claseIds: [e.claseId],
    })
    const primera = await pedir({
      method: "GET",
      url: `${urlGrabaciones(e.claseId)}?limite=1`,
      token: e.tokenAlumno,
    })
    expect(primera.statusCode, primera.body).toBe(200)
    const p1 = listaDeGrabacionesDeClaseRespuestaSchema.parse(primera.json())
    expect(p1.grabaciones.map((x) => [x.id, x.duracionSegundos])).toEqual([[sinDuracion.id, null]])
    if (p1.siguienteCursor === null || p1.siguienteCursorGrabadaEn === null) {
      throw new Error("Precondición: hay segunda página")
    }
    const segunda = await pedir({
      method: "GET",
      url: `${urlGrabaciones(e.claseId)}?limite=1&cursor=${p1.siguienteCursor}&cursorGrabadaEn=${encodeURIComponent(p1.siguienteCursorGrabadaEn)}`,
      token: e.tokenAlumno,
    })
    expect(segunda.statusCode, segunda.body).toBe(200)
    const p2 = listaDeGrabacionesDeClaseRespuestaSchema.parse(segunda.json())
    expect(p2.grabaciones.map((x) => [x.id, x.grabadaEn, x.duracionSegundos])).toEqual([
      [de1970.id, "1970-01-01T00:00:00.000Z", ENTERO_MAXIMO],
    ])
    expect(p2.siguienteCursor).toBeNull()

    const admin = await pedir({
      method: "GET",
      url: `${urlGrabacionesAdmin}?antiguedad=mas-de-un-ano&limite=100`,
      token: e.tokenAdmin,
    })
    expect(admin.statusCode, admin.body).toBe(200)
    const lista = listaDeGrabacionesAdminRespuestaSchema.parse(admin.json())
    const ids = lista.grabaciones.map((x) => x.id)
    expect(ids).not.toContain(sinDuracion.id)
    if (!ids.includes(de1970.id)) {
      // Con muchas grabaciones viejas de otros archivos, la de 1970 es la última: se busca al final.
      expect(lista.siguienteCursor, "la de 1970 no salió en la primera página").not.toBeNull()
    }
  })
})
