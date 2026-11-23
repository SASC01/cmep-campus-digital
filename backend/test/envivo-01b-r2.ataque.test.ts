import { randomUUID } from "node:crypto"

import { listaDeSesionesRespuestaSchema, sesionEnVivoRespuestaSchema } from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { esDelMomento } from "../src/core/envivo/sesiones.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  codigoDe,
  construirAppDeEnVivo,
  crearEscenarioDeEnVivo,
  crearSesionDePrueba,
  HORA_MS,
  leerSesionDb,
  MINUTO_MS,
  pedirEnVivo,
  programarValido,
  trabajosDeSesion,
  urlEntrada,
  urlSesion,
  urlSesiones,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"

// ENVIVO-01b, ronda 2 del tester: los remedios de T-08 (la fila del cursor contra el filtro del
// momento) y T-09 (la relectura cuando editar o cancelar no afecta ninguna fila). Doble en memoria;
// base desechable; toda transacción que retiene filas lleva timeout explícito y ningún bloqueo de
// tabla. Ningún caso cuenta trabajos de toda la base: solo los de su sesión o su start_after.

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

const escenario = (): Promise<EscenarioDeEnVivo> => crearEscenarioDeEnVivo(idsUsuarios, idsClases)
const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms))
const VIVOS = new Set(["created", "retry", "active"])
const CURSOR_INVALIDO = { error: { codigo: "VALIDACION", mensaje: "cursor: no es válido" } }

const listar = (e: EscenarioDeEnVivo, consulta: string) =>
  pedir({ method: "GET", url: `${urlSesiones(e.claseId)}?${consulta}`, token: e.tokenMaestro })

const conCursor = (momento: string, limite: number, cursor: string, inicio: string) =>
  `momento=${momento}&limite=${String(limite)}&cursor=${cursor}&cursorInicio=${encodeURIComponent(inicio)}`

const programar = async (e: EscenarioDeEnVivo, inicio = new Date(Date.now() + 3 * HORA_MS)) => {
  const respuesta = await pedir({
    method: "POST",
    url: urlSesiones(e.claseId),
    token: e.tokenMaestro,
    payload: programarValido(inicio),
  })
  expect(respuesta.statusCode, respuesta.body).toBe(201)
  return sesionEnVivoRespuestaSchema.parse(respuesta.json()).sesion
}

type Operacion = () => Promise<LightMyRequestResponse>

const conFilaRetenida = async (
  tabla: "clases" | "sesiones_en_vivo",
  id: string,
  operaciones: readonly Operacion[],
): Promise<{ respuestas: LightMyRequestResponse[]; formadas: boolean[] }> => {
  const lanzadas: Promise<LightMyRequestResponse>[] = []
  const formadas: boolean[] = []
  await obtenerDb().$transaction(
    async (tx) => {
      const tomada =
        tabla === "clases"
          ? await tx.$queryRaw<{ id: string }[]>`
              SELECT id::text AS id FROM clases WHERE id = ${id}::uuid FOR UPDATE`
          : await tx.$queryRaw<{ id: string }[]>`
              SELECT id::text AS id FROM sesiones_en_vivo WHERE id = ${id}::uuid FOR UPDATE`
      expect(tomada, "Precondición: la retenedora tomó la fila").toHaveLength(1)
      const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
      if (!propio) throw new Error("Precondición: no se obtuvo el pid de la retenedora")
      let enEspera = 0
      for (const operacion of operaciones) {
        let terminada = false
        const lanzada = operacion()
        lanzada.then(
          () => (terminada = true),
          () => (terminada = true),
        )
        lanzadas.push(lanzada)
        const limite = Date.now() + 10_000
        let formada = false
        while (!formada && !terminada && Date.now() < limite) {
          formada = (await formadasDetrasDe(propio.pid)) >= enEspera + 1
          if (!formada) await esperar(25)
        }
        if (formada) enEspera++
        formadas.push(formada)
      }
      await esperar(100)
    },
    { timeout: 30_000, maxWait: 5_000 },
  )
  return { respuestas: await Promise.all(lanzadas), formadas }
}

describe("ATQ-VIVO-B10: control positivo de la consulta por start_after (ATQ-VIVO-B02b de la r1)", () => {
  it("ATQ-VIVO-B10: un programar normal deja exactamente un trabajo con start_after = inicio − 15 min", async () => {
    const e = await escenario()
    const inicio = new Date(Date.now() + 2 * HORA_MS + Math.floor(Math.random() * 3_600_000))
    await programar(e, inicio)
    const propios = await obtenerDb().$queryRaw<{ n: number }[]>`
      SELECT count(*)::int AS n FROM pgboss.job
      WHERE name = 'CLASE_POR_COMENZAR' AND start_after = ${new Date(inicio.getTime() - 15 * MINUTO_MS)}`
    expect(propios[0]?.n).toBe(1)
  })
})

describe("ATQ-VIVO-B11: la fila del cursor (T-08)", () => {
  it("ATQ-VIVO-B11a: el cursor con el id de una sesión de otra clase ⇒ 400 con el mismo cuerpo que un id inexistente", async () => {
    const e = await escenario()
    const inicio = new Date(Date.now() + 2 * HORA_MS)
    const ajena = await crearSesionDePrueba({
      claseId: e.claseAjenaId,
      creadoPor: e.maestro.id,
      inicio,
    })
    const conAjena = await listar(e, conCursor("proximas", 5, ajena.id, inicio.toISOString()))
    const conInexistente = await listar(
      e,
      conCursor("proximas", 5, randomUUID(), inicio.toISOString()),
    )
    expect(conAjena.statusCode).toBe(400)
    expect(conAjena.json()).toEqual(CURSOR_INVALIDO)
    expect(conAjena.body).toBe(conInexistente.body)
  })

  it("ATQ-VIVO-B11b: la sesión del cursor se edita (otro inicio) o se cancela entre dos páginas ⇒ 400", async () => {
    const e = await escenario()
    const ids: string[] = []
    for (const horas of [2, 3, 4]) {
      ids.push(
        (
          await crearSesionDePrueba({
            claseId: e.claseId,
            creadoPor: e.maestro.id,
            inicio: new Date(Date.now() + horas * HORA_MS),
          })
        ).id,
      )
    }
    const primera = listaDeSesionesRespuestaSchema.parse(
      (await listar(e, "momento=proximas&limite=1")).json(),
    )
    const cursor = String(primera.siguienteCursor)
    const posicion = String(primera.siguienteCursorInicio)
    const nuevo = new Date(Date.parse(posicion) + 30 * MINUTO_MS)
    await obtenerDb().sesionEnVivo.update({
      where: { id: cursor },
      data: { inicio: nuevo, terminaEn: new Date(nuevo.getTime() + 60 * MINUTO_MS) },
    })
    expect((await listar(e, conCursor("proximas", 1, cursor, posicion))).json()).toEqual(
      CURSOR_INVALIDO,
    )
    await obtenerDb().sesionEnVivo.delete({ where: { id: cursor } })
    expect((await listar(e, conCursor("proximas", 1, cursor, posicion))).json()).toEqual(
      CURSOR_INVALIDO,
    )
  })

  it("ATQ-VIVO-B11c: el inicio correcto con otro id de la clase, y el id correcto con el inicio de otra fila ⇒ 400", async () => {
    const e = await escenario()
    const a = new Date(Date.now() + 2 * HORA_MS)
    const b = new Date(Date.now() + 3 * HORA_MS)
    const sa = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id, inicio: a })
    const sb = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id, inicio: b })
    for (const consulta of [
      conCursor("proximas", 5, sb.id, a.toISOString()),
      conCursor("proximas", 5, sa.id, b.toISOString()),
    ]) {
      const respuesta = await listar(e, consulta)
      expect(respuesta.statusCode, respuesta.body).toBe(400)
      expect(respuesta.json()).toEqual(CURSOR_INVALIDO)
    }
  })

  it("ATQ-VIVO-B11d: esDelMomento usa el mismo corte que la página: termina_en == ahora es de próximas y no de pasadas; un ms antes, de pasadas", () => {
    const ahora = new Date("2026-11-18T12:00:00.000Z")
    const justo = { terminaEn: new Date(ahora.getTime()) }
    const antes = { terminaEn: new Date(ahora.getTime() - 1) }
    expect([esDelMomento(justo, "proximas", ahora), esDelMomento(justo, "pasadas", ahora)]).toEqual(
      [true, false],
    )
    expect([esDelMomento(antes, "proximas", ahora), esDelMomento(antes, "pasadas", ahora)]).toEqual(
      [false, true],
    )
  })

  it("ATQ-VIVO-B11e: recorrer las dos listas completas con empates de inicio: cada sesión una sola vez, en su lista y en su orden", async () => {
    const e = await escenario()
    const futuro = new Date(Date.now() + 5 * HORA_MS)
    futuro.setUTCMilliseconds(0)
    const pasado = new Date(Date.now() - 10 * HORA_MS)
    pasado.setUTCMilliseconds(0)
    const crear = async (inicio: Date) =>
      (await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id, inicio })).id
    const proximasEsperadas: string[] = []
    const pasadasEsperadas: string[] = []
    for (let i = 0; i < 6; i++) proximasEsperadas.push(await crear(futuro))
    proximasEsperadas.push(await crear(new Date(futuro.getTime() + HORA_MS)))
    proximasEsperadas.push(await crear(new Date(futuro.getTime() - HORA_MS)))
    for (let i = 0; i < 4; i++) pasadasEsperadas.push(await crear(pasado))
    pasadasEsperadas.push(await crear(new Date(pasado.getTime() - HORA_MS)))
    pasadasEsperadas.push(await crear(new Date(pasado.getTime() + HORA_MS)))

    const recorrer = async (momento: string, limite: number) => {
      const vistos: { id: string; inicio: string }[] = []
      let consulta = `momento=${momento}&limite=${String(limite)}`
      for (let pagina = 0; pagina < 20; pagina++) {
        const respuesta = await listar(e, consulta)
        expect(respuesta.statusCode, respuesta.body).toBe(200)
        const cuerpo = listaDeSesionesRespuestaSchema.parse(respuesta.json())
        vistos.push(...cuerpo.sesiones.map((s) => ({ id: s.id, inicio: s.inicio })))
        if (cuerpo.siguienteCursor === null) return vistos
        consulta = conCursor(
          momento,
          limite,
          cuerpo.siguienteCursor,
          String(cuerpo.siguienteCursorInicio),
        )
      }
      throw new Error("La lista no terminó en 20 páginas")
    }
    const clave = (s: { id: string; inicio: string }) => `${s.inicio}|${s.id}`
    const proximas = await recorrer("proximas", 2)
    const pasadas = await recorrer("pasadas", 3)
    expect(proximas.map((s) => s.id).sort()).toEqual([...proximasEsperadas].sort())
    expect(pasadas.map((s) => s.id).sort()).toEqual([...pasadasEsperadas].sort())
    expect(proximas.map(clave)).toEqual([...proximas.map(clave)].sort())
    expect(pasadas.map(clave)).toEqual([...pasadas.map(clave)].sort().reverse())
  })
})

describe("ATQ-VIVO-B12: la relectura de editar y cancelar (T-09)", () => {
  it("ATQ-VIVO-B12a: versión vieja y sesión abierta a la vez ⇒ 409 SESION_YA_INICIADA (abierta antes que versión)", async () => {
    const e = await escenario()
    const sesion = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
      version: 3,
    })
    const respuesta = await pedir({
      method: "PUT",
      url: urlSesion(e.claseId, sesion.id),
      token: e.tokenMaestro,
      payload: {
        titulo: "Tarde",
        inicio: new Date(Date.now() + 4 * HORA_MS).toISOString(),
        duracionMinutos: 60,
        version: 0,
      },
    })
    expect(respuesta.statusCode, respuesta.body).toBe(409)
    expect(codigoDe(respuesta)).toBe("SESION_YA_INICIADA")
  })

  it("ATQ-VIVO-B12b: cancelar dos veces a la vez ⇒ 204 y 404; la sesión no existe y su trabajo queda cancelado", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const cancelar = () =>
      pedir({ method: "DELETE", url: urlSesion(e.claseId, sesion.id), token: e.tokenMaestro })
    const { respuestas, formadas } = await conFilaRetenida("clases", e.claseId, [
      cancelar,
      cancelar,
    ])
    expect(formadas).toEqual([true, true])
    expect(respuestas.map((r) => r.statusCode)).toEqual([204, 404])
    expect(codigoDe(respuestas[1] as LightMyRequestResponse)).toBe("SESION_NO_ENCONTRADA")
    expect(await leerSesionDb(sesion.id)).toBeNull()
    expect((await trabajosDeSesion(sesion.id)).filter((t) => VIVOS.has(t.state))).toEqual([])
  }, 60_000)

  it("ATQ-VIVO-B12c: cancelar y después editar a la vez ⇒ 204 y 404; ningún trabajo vivo", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const { respuestas, formadas } = await conFilaRetenida("sesiones_en_vivo", sesion.id, [
      () =>
        pedir({ method: "DELETE", url: urlSesion(e.claseId, sesion.id), token: e.tokenMaestro }),
      () =>
        pedir({
          method: "PUT",
          url: urlSesion(e.claseId, sesion.id),
          token: e.tokenAdmin,
          payload: {
            titulo: "Movida",
            inicio: new Date(Date.now() + 6 * HORA_MS).toISOString(),
            duracionMinutos: 60,
            version: 0,
          },
        }),
    ])
    expect(formadas).toEqual([true, true])
    expect(respuestas.map((r) => r.statusCode)).toEqual([204, 404])
    expect(await leerSesionDb(sesion.id)).toBeNull()
    expect((await trabajosDeSesion(sesion.id)).filter((t) => VIVOS.has(t.state))).toEqual([])
  }, 60_000)

  it("ATQ-VIVO-B12d: el maestro abre el aula mientras se edita la hora (la edición primero) ⇒ 200 y 200; la sesión queda abierta con la hora nueva y un solo trabajo vivo, el de la hora nueva", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const nuevo = new Date(Date.now() + 6 * HORA_MS)
    nuevo.setUTCMilliseconds(0)
    const { respuestas, formadas } = await conFilaRetenida("sesiones_en_vivo", sesion.id, [
      () =>
        pedir({
          method: "PUT",
          url: urlSesion(e.claseId, sesion.id),
          token: e.tokenAdmin,
          payload: {
            titulo: "Movida",
            inicio: nuevo.toISOString(),
            duracionMinutos: 60,
            version: 0,
          },
        }),
      () => pedir({ method: "POST", url: urlEntrada(e.claseId, sesion.id), token: e.tokenMaestro }),
    ])
    expect(formadas).toEqual([true, true])
    expect(respuestas.map((r) => r.statusCode)).toEqual([200, 200])
    const fila = await leerSesionDb(sesion.id)
    expect(fila?.inicio.toISOString()).toBe(nuevo.toISOString())
    expect(fila?.abiertaEn).not.toBeNull()
    const vivos = (await trabajosDeSesion(sesion.id)).filter((t) => VIVOS.has(t.state))
    expect(vivos.map((t) => t.id)).toEqual([fila?.trabajoId])
    expect(vivos[0]?.start_after.toISOString()).toBe(
      new Date(nuevo.getTime() - 15 * MINUTO_MS).toISOString(),
    )
  }, 60_000)
})
