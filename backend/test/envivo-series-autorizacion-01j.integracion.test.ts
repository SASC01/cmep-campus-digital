import { diaDeLaSemana, fechaLocal, sumarDias } from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { COLA_CLASE_POR_COMENZAR } from "../src/core/eventos/envivo.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { archivarClaseDePrueba } from "./ayudas-clases-archivadas.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import {
  codigoDe,
  construirAppDeEnVivo,
  crearEscenarioDeEnVivo,
  pedirEnVivo,
  programarValido,
  urlSesion,
  urlSesiones,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"

// ENVIVO-01ja (§E10.6 y §E10.8). VIVO-1JA-25: la autorización de las rutas 22 a 24 (programar una serie,
// cambiar y cancelar «esta y las siguientes»), con la cadena de las rutas 2 a 4; en cada rechazo no se
// escribe nada (ni series, ni sesiones, ni trabajos nuevos o cancelados). Y sin estado de pago: la lista
// del alumno no trae ningún campo de gestión ni de la cuenta.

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

const MX = "America/Mexico_City"

const lunesBase = (): string => {
  let fecha = sumarDias(fechaLocal(new Date(), MX), 2)
  while (diaDeLaSemana(fecha) !== 1) fecha = sumarDias(fecha, 1)
  return fecha
}

const cuerpoSerie = () => {
  const desde = lunesBase()
  return {
    titulo: "Álgebra en vivo",
    duracionMinutos: 60,
    dias: [1, 3, 5],
    hora: "18:00",
    desde,
    hasta: sumarDias(desde, 11),
    zona: MX,
  }
}

const cuerpoDeCola = () => ({
  titulo: "Álgebra en vivo",
  duracionMinutos: 60,
  dias: [2, 4],
  hora: "19:00",
  hasta: sumarDias(lunesBase(), 11),
  version: 0,
})

const urlSeries = (claseId: string): string => `/api/clases/${claseId}/series-en-vivo`
const urlSiguientes = (claseId: string, sesionId: string): string =>
  `${urlSesion(claseId, sesionId)}/siguientes`

interface Preparado {
  e: EscenarioDeEnVivo
  anclaId: string
}

// Una clase con una serie de 6 programada por su maestra; el ancla es la tercera.
const preparar = async (): Promise<Preparado> => {
  const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
  const respuesta = await pedir({
    method: "POST",
    url: urlSeries(e.claseId),
    token: e.tokenMaestro,
    payload: cuerpoSerie(),
  })
  expect(respuesta.statusCode, respuesta.body).toBe(201)
  const sesiones = await obtenerDb().sesionEnVivo.findMany({
    where: { claseId: e.claseId },
    orderBy: { inicio: "asc" },
    select: { id: true },
  })
  const ancla = sesiones[2]
  if (!ancla) throw new Error("Precondición: la serie tiene una tercera sesión")
  return { e, anclaId: ancla.id }
}

type Ruta = "programar" | "cambiar" | "cancelar"

const pedirRuta = (
  ruta: Ruta,
  { claseId, anclaId, token }: { claseId: string; anclaId: string; token?: string },
): Promise<LightMyRequestResponse> => {
  const base = token === undefined ? {} : { token }
  if (ruta === "programar") {
    return pedir({ method: "POST", url: urlSeries(claseId), payload: cuerpoSerie(), ...base })
  }
  if (ruta === "cambiar") {
    return pedir({
      method: "PUT",
      url: urlSiguientes(claseId, anclaId),
      payload: cuerpoDeCola(),
      ...base,
    })
  }
  return pedir({ method: "DELETE", url: urlSiguientes(claseId, anclaId), ...base })
}

// Las series, las sesiones y los trabajos de la cola de todas las clases del escenario.
const foto = async (e: EscenarioDeEnVivo) => {
  const clases = [e.claseId, e.claseAjenaId]
  const series = await obtenerDb().serieEnVivo.findMany({
    where: { claseId: { in: clases } },
    orderBy: { id: "asc" },
    select: { id: true, dias: true, hasta: true, version: true },
  })
  const sesiones = await obtenerDb().sesionEnVivo.findMany({
    where: { claseId: { in: clases } },
    orderBy: { id: "asc" },
    select: { id: true, inicio: true, version: true, trabajoId: true, serieId: true },
  })
  const ids = sesiones.map((sesion) => sesion.id)
  const trabajos = await obtenerDb().$queryRaw<{ id: string; state: string }[]>`
    SELECT id::text AS id, state::text AS state FROM pgboss.job
    WHERE name = ${COLA_CLASE_POR_COMENZAR} AND data ->> 'sesionEnVivoId' = ANY(${ids}::text[])
    ORDER BY id`
  return { series, sesiones, trabajos }
}

const RUTAS: Ruta[] = ["programar", "cambiar", "cancelar"]

describe("VIVO-1JA-25: la autorización de las rutas 22 a 24", () => {
  it.each(RUTAS)(
    "VIVO-1JA-25 (%s): sin token 401; estudiante 403 ROL_NO_PERMITIDO; restringido 403 ACCESO_RESTRINGIDO; cambio pendiente 403 CAMBIO_DE_CONTRASENA_REQUERIDO; maestro de otra clase, lo mismo que la ruta 2; ids mal formados 400; y nada se escribe",
    async (ruta) => {
      const { e, anclaId } = await preparar()
      const antes = await foto(e)

      const casos: [string | undefined, number, string | null][] = [
        [undefined, 401, null],
        [e.tokenAlumno, 403, "ROL_NO_PERMITIDO"],
        [e.tokenAlumnoRestringido, 403, "ACCESO_RESTRINGIDO"],
        [e.tokenMaestroConCambio, 403, "CAMBIO_DE_CONTRASENA_REQUERIDO"],
      ]
      for (const [token, estado, codigo] of casos) {
        const respuesta = await pedirRuta(ruta, {
          claseId: e.claseId,
          anclaId,
          ...(token === undefined ? {} : { token }),
        })
        expect(respuesta.statusCode, `${ruta} ${codigo ?? "sin token"}: ${respuesta.body}`).toBe(
          estado,
        )
        if (codigo !== null) expect(codigoDe(respuesta)).toBe(codigo)
      }

      // La ruta 2, leída en el mismo caso con el maestro de otra clase.
      const deLaRuta2 = await pedir({
        method: "POST",
        url: urlSesiones(e.claseId),
        token: e.tokenMaestroAjeno,
        payload: programarValido(),
      })
      expect(deLaRuta2.statusCode).toBeGreaterThanOrEqual(400)
      const ajeno = await pedirRuta(ruta, {
        claseId: e.claseId,
        anclaId,
        token: e.tokenMaestroAjeno,
      })
      expect(ajeno.statusCode, ajeno.body).toBe(deLaRuta2.statusCode)
      expect(codigoDe(ajeno)).toBe(codigoDe(deLaRuta2))

      const claseMalFormada = await pedirRuta(ruta, {
        claseId: "no-es-un-uuid",
        anclaId,
        token: e.tokenMaestro,
      })
      expect(claseMalFormada.statusCode, claseMalFormada.body).toBe(400)
      if (ruta !== "programar") {
        const sesionMalFormada = await pedirRuta(ruta, {
          claseId: e.claseId,
          anclaId: "no-es-un-uuid",
          token: e.tokenMaestro,
        })
        expect(sesionMalFormada.statusCode, sesionMalFormada.body).toBe(400)
      }

      expect(await foto(e)).toEqual(antes)
    },
    60_000,
  )

  it.each(RUTAS)(
    "VIVO-1JA-25 (%s): en una clase archivada, 409 CLASE_ARCHIVADA y nada se escribe",
    async (ruta) => {
      const { e, anclaId } = await preparar()
      await archivarClaseDePrueba(e.claseId)
      const antes = await foto(e)
      for (const token of [e.tokenMaestro, e.tokenAdmin]) {
        const respuesta = await pedirRuta(ruta, { claseId: e.claseId, anclaId, token })
        expect(respuesta.statusCode, respuesta.body).toBe(409)
        expect(codigoDe(respuesta)).toBe("CLASE_ARCHIVADA")
      }
      expect(await foto(e)).toEqual(antes)
    },
    60_000,
  )

  it.each([
    ["maestro", "programar", 201],
    ["maestro", "cambiar", 200],
    ["maestro", "cancelar", 200],
    ["admin", "programar", 201],
    ["admin", "cambiar", 200],
    ["admin", "cancelar", 200],
  ] as const)(
    "VIVO-1JA-25: el %s de la clase puede %s (%i), y la respuesta lleva solo sus conteos",
    async (actor, ruta, estado) => {
      const { e, anclaId } = await preparar()
      const token = actor === "maestro" ? e.tokenMaestro : e.tokenAdmin
      const respuesta = await pedirRuta(ruta, { claseId: e.claseId, anclaId, token })
      expect(respuesta.statusCode, respuesta.body).toBe(estado)
      const llaves: Record<Ruta, string[]> = {
        programar: ["sesionesProgramadas"],
        cambiar: ["sesionesConservadas", "sesionesProgramadas"],
        cancelar: ["sesionesCanceladas", "sesionesConservadas"],
      }
      expect(Object.keys(respuesta.json() as object).sort()).toEqual(llaves[ruta])
    },
    60_000,
  )

  it("VIVO-1JA-25: sin estado de pago: la lista de la ruta 1 como alumno, recorrida a fondo, no tiene estadoPago, accesoRestringido, version, zona, meetingId ni trabajoId en ningún nivel", async () => {
    const { e } = await preparar()
    const respuesta = await pedir({
      method: "GET",
      url: `${urlSesiones(e.claseId)}?momento=proximas&limite=100`,
      token: e.tokenAlumno,
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const prohibidas = new Set([
      "estadoPago",
      "accesoRestringido",
      "version",
      "zona",
      "meetingId",
      "trabajoId",
    ])
    const encontradas: string[] = []
    const recorrer = (valor: unknown): void => {
      if (Array.isArray(valor)) {
        for (const hijo of valor) recorrer(hijo)
        return
      }
      if (valor === null || typeof valor !== "object") return
      for (const [llave, hijo] of Object.entries(valor)) {
        if (prohibidas.has(llave)) encontradas.push(llave)
        recorrer(hijo)
      }
    }
    const cuerpo: unknown = respuesta.json()
    recorrer(cuerpo)
    expect(encontradas).toEqual([])
    const sesiones = (cuerpo as { sesiones: { serie?: unknown }[] }).sesiones
    expect(sesiones).toHaveLength(6)
    expect(sesiones.every((sesion) => sesion.serie !== undefined)).toBe(true)
  })
})
