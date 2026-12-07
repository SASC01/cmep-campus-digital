import { listaDeSesionesRespuestaSchema } from "@campus/shared"
import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import {
  construirAppDeEnVivo,
  crearEscenarioDeEnVivo,
  pedirEnVivo,
  urlSesion,
  urlSesiones,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"

// Ataques del Tester, ENVIVO-01ja ronda 1 (punto 4 del manager): `hasta` es una DATE. Con el proceso en
// TZ=Pacific/Kiritimati (+14) o TZ=America/Tijuana (−8/−7), la ida (fechaParaLaBase y el adaptador de
// pg) y la vuelta (fechaDeCalendario y la vista) no deben mover el día. El archivo no fija la zona del
// proceso: se corre desde PowerShell con `$env:TZ` y `$env:ATQ_TZ_ESPERADA` (el reporte trae las dos
// corridas); en la suite corre en la zona del equipo. Reloj fijo con conRelojEn; fechas de 2027 y 2028 en
// clases propias.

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

const hastaEnLaBase = async (claseId: string): Promise<string | undefined> => {
  const [fila] = await obtenerDb().$queryRaw<{ hasta: string }[]>`
    SELECT hasta::text AS hasta FROM series_en_vivo WHERE clase_id = ${claseId}::uuid`
  return fila?.hasta
}

const hastaDePrisma = async (claseId: string): Promise<string | undefined> => {
  const serie = await obtenerDb().serieEnVivo.findFirst({ where: { claseId } })
  return serie?.hasta.toISOString().slice(0, 10)
}

const hastaEnLaVista = async (e: EscenarioDeEnVivo, token: string): Promise<string[]> => {
  const respuesta = await pedir({
    method: "GET",
    url: `${urlSesiones(e.claseId)}?momento=proximas&limite=100`,
    token,
  })
  expect(respuesta.statusCode, respuesta.body).toBe(200)
  const { sesiones } = listaDeSesionesRespuestaSchema.parse(respuesta.json())
  return [...new Set(sesiones.map((sesion) => sesion.serie?.hasta ?? "sin serie"))]
}

const comprobarHasta = async (e: EscenarioDeEnVivo, esperado: string): Promise<void> => {
  expect(await hastaEnLaBase(e.claseId), "la DATE en la base").toBe(esperado)
  expect(await hastaDePrisma(e.claseId), "la DATE leída por Prisma").toBe(esperado)
  expect(await hastaEnLaVista(e, e.tokenMaestro), "la vista del maestro").toEqual([esperado])
  expect(await hastaEnLaVista(e, e.tokenAlumno), "la vista del alumno").toEqual([esperado])
}

describe("ATQ-1JA-18: hasta no se corre de día con la zona del proceso (punto 4 del manager)", () => {
  // ATQ_TZ_ESPERADA la pone quien corre el archivo junto con TZ: si TZ no llegó al proceso (Git Bash la
  // quita a los programas de Windows), la corrida falla aquí en vez de pasar en la zona del equipo.
  it("ATQ-1JA-18 (precondición): la zona del proceso es la pedida, y Date e Intl la ven igual", () => {
    const delProceso = Intl.DateTimeFormat().resolvedOptions().timeZone
    const esperada = process.env.ATQ_TZ_ESPERADA
    expect(delProceso.length).toBeGreaterThan(0)
    expect(
      esperada === undefined || (delProceso === esperada && process.env.TZ === esperada),
      `esperada ${esperada}, TZ=${process.env.TZ}, proceso ${delProceso}`,
    ).toBe(true)
    const instante = Date.UTC(2027, 0, 15, 12)
    const partes = new Intl.DateTimeFormat("en-US", {
      timeZone: delProceso,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(new Date(instante))
    const valor = (tipo: string): number =>
      Number(partes.find((parte) => parte.type === tipo)?.value)
    const local = Date.UTC(
      valor("year"),
      valor("month") - 1,
      valor("day"),
      valor("hour"),
      valor("minute"),
    )
    expect(-new Date(instante).getTimezoneOffset() * 60_000, "Date y Intl, el mismo desfase").toBe(
      local - instante,
    )
  })

  it("ATQ-1JA-18 (a): programar con hasta 2027-01-31, la cola hasta 2027-02-07 y cancelar desde la tercera (hasta 2027-01-12): la base, Prisma y las dos vistas dicen el mismo día", async () => {
    await conRelojEn(new Date("2027-01-10T12:00:00.000Z"), async () => {
      const e = await escenario()
      const programada = await pedir({
        method: "POST",
        url: `/api/clases/${e.claseId}/series-en-vivo`,
        token: e.tokenMaestro,
        payload: {
          titulo: "Serie de ataque",
          duracionMinutos: 60,
          dias: [1, 2, 3, 4, 5, 6, 7],
          hora: "00:30",
          desde: "2027-01-11",
          hasta: "2027-01-31",
          zona: MX,
        },
      })
      expect(programada.statusCode, programada.body).toBe(201)
      await comprobarHasta(e, "2027-01-31")

      const sesiones = await obtenerDb().sesionEnVivo.findMany({
        where: { claseId: e.claseId },
        orderBy: { inicio: "asc" },
        select: { id: true },
      })
      const [primera] = sesiones
      if (!primera) throw new Error("Precondición: la serie tiene sesiones")
      const cambiada = await pedir({
        method: "PUT",
        url: `${urlSesion(e.claseId, primera.id)}/siguientes`,
        token: e.tokenMaestro,
        payload: {
          titulo: "Serie de ataque",
          duracionMinutos: 60,
          dias: [1, 2, 3, 4, 5, 6, 7],
          hora: "00:30",
          hasta: "2027-02-07",
          version: 0,
        },
      })
      expect(cambiada.statusCode, cambiada.body).toBe(200)
      await comprobarHasta(e, "2027-02-07")

      const nuevas = await obtenerDb().sesionEnVivo.findMany({
        where: { claseId: e.claseId },
        orderBy: { inicio: "asc" },
        select: { id: true },
      })
      const tercera = nuevas[2]
      if (!tercera) throw new Error("Precondición: hay una tercera sesión")
      const cancelada = await pedir({
        method: "DELETE",
        url: `${urlSesion(e.claseId, tercera.id)}/siguientes`,
        token: e.tokenMaestro,
      })
      expect(cancelada.statusCode, cancelada.body).toBe(200)
      await comprobarHasta(e, "2027-01-12")
    })
  }, 60_000)

  it("ATQ-1JA-18 (b): fin de año: hasta 2027-12-31 y 2028-01-01, y el 29 de febrero de 2028", async () => {
    for (const [ahora, desde, hasta] of [
      ["2027-12-01T12:00:00.000Z", "2027-12-27", "2027-12-31"],
      ["2027-12-01T12:00:00.000Z", "2027-12-27", "2028-01-01"],
      ["2028-02-01T12:00:00.000Z", "2028-02-27", "2028-02-29"],
    ] as const) {
      await conRelojEn(new Date(ahora), async () => {
        const e = await escenario()
        const programada = await pedir({
          method: "POST",
          url: `/api/clases/${e.claseId}/series-en-vivo`,
          token: e.tokenMaestro,
          payload: {
            titulo: "Serie de ataque",
            duracionMinutos: 60,
            dias: [1, 2, 3, 4, 5, 6, 7],
            hora: "23:30",
            desde,
            hasta,
            zona: MX,
          },
        })
        expect(programada.statusCode, programada.body).toBe(201)
        await comprobarHasta(e, hasta)
      })
    }
  }, 60_000)
})
