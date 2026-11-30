import { randomUUID } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { listaDeSesionesRespuestaSchema, sesionEnVivoRespuestaSchema } from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { programarSesion } from "../src/adapters/db/index.js"
import { encolar } from "../src/adapters/queue/index.js"
import { COLA_CLASE_POR_COMENZAR } from "../src/core/eventos/envivo.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  codigoDe,
  construirAppDeEnVivo,
  contarSesiones,
  crearEscenarioDeEnVivo,
  crearSesionDePrueba,
  HORA_MS,
  leerSesionDb,
  mensajeDe,
  MINUTO_MS,
  pedirEnVivo,
  programarValido,
  trabajosDeSesion,
  urlSesion,
  urlSesiones,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"

// ENVIVO-01b. VIVO-1B04 (por la API), VIVO-1B06 a VIVO-1B10, VIVO-1B14 (una sesión de otra clase),
// VIVO-1B15, VIVO-1B17 y VIVO-1B19: programar, editar, cancelar y listar las clases en vivo de una
// clase, con el trabajo CLASE_POR_COMENZAR sincronizado en la misma transacción (regla 8).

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

const programar = async (e: EscenarioDeEnVivo, cuerpo: object = programarValido()) => {
  const respuesta = await pedir({
    method: "POST",
    url: urlSesiones(e.claseId),
    token: e.tokenMaestro,
    payload: cuerpo,
  })
  expect(respuesta.statusCode, respuesta.body).toBe(201)
  return sesionEnVivoRespuestaSchema.parse(respuesta.json()).sesion
}

const INGLES = /Invalid|expected|received|Unrecognized|Required/

describe("VIVO-1B06 y VIVO-1B07: programar", () => {
  it("VIVO-1B06: 201; la fila con termina_en y un meetingID de 128 bits; un CLASE_POR_COMENZAR con start_after = inicio − 15 min y su id en trabajo_id", async () => {
    const e = await escenario()
    const inicio = new Date(Date.now() + 2 * HORA_MS)
    inicio.setUTCMilliseconds(0)
    const sesion = await programar(e, programarValido(inicio))
    expect(sesion).toMatchObject({
      titulo: "Repaso de la unidad 2",
      inicio: inicio.toISOString(),
      duracionMinutos: 60,
      abierta: false,
      puedeGestionar: true,
      puedeIniciar: true,
      version: 0,
    })
    const fila = await leerSesionDb(sesion.id)
    if (fila === null) throw new Error("Precondición: la fila existe")
    expect(fila.claseId).toBe(e.claseId)
    expect(fila.creadoPor).toBe(e.maestro.id)
    expect(fila.terminaEn.getTime()).toBe(inicio.getTime() + 60 * MINUTO_MS)
    expect(fila.meetingId).toMatch(/^[A-Za-z0-9_-]{22}$/)
    expect(fila.meetingId).not.toContain(sesion.id)
    expect(fila.abiertaEn).toBeNull()
    const trabajos = await trabajosDeSesion(sesion.id)
    expect(trabajos).toHaveLength(1)
    expect(trabajos[0]?.id).toBe(fila.trabajoId)
    expect(trabajos[0]?.state).toBe("created")
    expect(trabajos[0]?.start_after.getTime()).toBe(inicio.getTime() - 15 * MINUTO_MS)
    expect(trabajos[0]?.datos).toEqual({ sesionEnVivoId: sesion.id })
  })

  it("VIVO-1B06: dos sesiones nunca comparten meetingID", async () => {
    const e = await escenario()
    const a = await programar(e)
    const b = await programar(e)
    const [filaA, filaB] = [await leerSesionDb(a.id), await leerSesionDb(b.id)]
    expect(filaA?.meetingId).toBeDefined()
    expect(filaA?.meetingId).not.toBe(filaB?.meetingId)
  })

  it("VIVO-1B06: si la transacción falla después de encolar, no queda sesión ni trabajo (misma transacción)", async () => {
    const e = await escenario()
    const id = randomUUID()
    const trabajoId = randomUUID()
    await expect(
      programarSesion(
        {
          id,
          claseId: e.claseId,
          creadoPor: e.maestro.id,
          trabajoId,
          ahora: new Date(),
          titulo: "Falla a propósito",
          inicio: new Date(Date.now() + HORA_MS),
          duracionMinutos: 60,
        },
        async (sql, aviso) => {
          await encolar(
            COLA_CLASE_POR_COMENZAR,
            { sesionEnVivoId: aviso.sesionEnVivoId },
            { id: aviso.trabajoId, sql, inicio: aviso.inicio },
          )
          throw new Error("falla después de encolar")
        },
      ),
    ).rejects.toThrow("falla después de encolar")
    expect(await leerSesionDb(id)).toBeNull()
    expect(await trabajosDeSesion(id)).toEqual([])
  })

  it("VIVO-1B06: con el INSERT forzado a fallar (autor inexistente, FK), no queda sesión ni trabajo", async () => {
    const e = await escenario()
    const id = randomUUID()
    let encolado = false
    await expect(
      programarSesion(
        {
          id,
          claseId: e.claseId,
          creadoPor: randomUUID(),
          trabajoId: randomUUID(),
          ahora: new Date(),
          titulo: "Autor inexistente",
          inicio: new Date(Date.now() + HORA_MS),
          duracionMinutos: 60,
        },
        async () => {
          encolado = true
        },
      ),
    ).rejects.toThrow()
    expect(encolado).toBe(false)
    expect(await leerSesionDb(id)).toBeNull()
    expect(await trabajosDeSesion(id)).toEqual([])
  })

  it("VIVO-1B07: «Iniciar ahora» (inicio null): el inicio es la hora del servidor y el trabajo es inmediato", async () => {
    const e = await escenario()
    const antes = Date.now()
    const sesion = await programar(e, programarValido(null))
    const despues = Date.now()
    const inicio = new Date(sesion.inicio).getTime()
    expect(inicio).toBeGreaterThanOrEqual(antes)
    expect(inicio).toBeLessThanOrEqual(despues)
    const [trabajo] = await trabajosDeSesion(sesion.id)
    expect(trabajo?.state).toBe("created")
    expect(trabajo?.start_after.getTime()).toBeGreaterThanOrEqual(antes)
    expect(trabajo?.start_after.getTime()).toBeLessThanOrEqual(despues)
  })

  it("VIVO-1B02 por la API: un inicio en el pasado responde 400 «La fecha y hora deben ser futuras.» sin escribir", async () => {
    const e = await escenario()
    const respuesta = await pedir({
      method: "POST",
      url: urlSesiones(e.claseId),
      token: e.tokenMaestro,
      payload: programarValido(new Date(Date.now() - MINUTO_MS)),
    })
    expect(respuesta.statusCode).toBe(400)
    expect(mensajeDe(respuesta)).toBe("La fecha y hora deben ser futuras.")
    expect(await contarSesiones(e.claseId)).toBe(0)
  })
})

describe("VIVO-1B06: el evento va en la transacción del dato (regla 5)", () => {
  // La reversión de un encolado con `sql` la prueba el caso «si la transacción falla después de
  // encolar»; este fija que el handler pasa siempre ese `sql` (una petición no puede forzar la falla).
  it("VIVO-1B06: cada encolar y cancelar de handlers/envivo/sesiones.ts lleva el sql de la transacción", () => {
    const handler = readFileSync(
      join(import.meta.dirname, "..", "src", "handlers", "envivo", "sesiones.ts"),
      "utf8",
    )
    const llamadas = [...handler.matchAll(/\b(encolar|cancelar)\(([^)]*\{[^}]*\})/g)]
    expect(llamadas.map((m) => m[1])).toEqual(["encolar", "cancelar", "encolar", "cancelar"])
    for (const llamada of llamadas) expect(llamada[2], llamada[0]).toMatch(/\bsql\b/)
  })
})

describe("VIVO-1B08, VIVO-1B19 y VIVO-1B04: editar", () => {
  const editar = (e: EscenarioDeEnVivo, sesionId: string, cuerpo: object) =>
    pedir({
      method: "PUT",
      url: urlSesion(e.claseId, sesionId),
      token: e.tokenMaestro,
      payload: cuerpo,
    })

  it("VIVO-1B08: editar el inicio cancela el trabajo viejo y crea otro con id nuevo; la versión sube", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const viejo = (await leerSesionDb(sesion.id))?.trabajoId
    if (viejo === null || viejo === undefined) throw new Error("Precondición: trabajo_id")
    const nuevoInicio = new Date(Date.now() + 5 * HORA_MS)
    nuevoInicio.setUTCMilliseconds(0)
    const respuesta = await editar(e, sesion.id, {
      titulo: sesion.titulo,
      inicio: nuevoInicio.toISOString(),
      duracionMinutos: 60,
      version: 0,
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(sesionEnVivoRespuestaSchema.parse(respuesta.json()).sesion.version).toBe(1)
    const fila = await leerSesionDb(sesion.id)
    expect(fila?.trabajoId).not.toBe(viejo)
    expect(fila?.version).toBe(1)
    const trabajos = await trabajosDeSesion(sesion.id)
    expect(trabajos).toHaveLength(2)
    expect(trabajos.find((t) => t.id === viejo)?.state).toBe("cancelled")
    const nuevo = trabajos.find((t) => t.id === fila?.trabajoId)
    expect(nuevo?.state).toBe("created")
    expect(nuevo?.start_after.getTime()).toBe(nuevoInicio.getTime() - 15 * MINUTO_MS)
  })

  it("VIVO-1B08: editar solo el título no toca el trabajo; la versión sube", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const antes = await leerSesionDb(sesion.id)
    const respuesta = await editar(e, sesion.id, {
      titulo: "Otro título",
      inicio: sesion.inicio,
      duracionMinutos: 60,
      version: 0,
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const despues = await leerSesionDb(sesion.id)
    expect(despues?.titulo).toBe("Otro título")
    expect(despues?.version).toBe(1)
    expect(despues?.trabajoId).toBe(antes?.trabajoId)
    expect((await trabajosDeSesion(sesion.id)).map((t) => t.state)).toEqual(["created"])
  })

  it("VIVO-1B19: editar solo la duración recalcula termina_en y no toca el trabajo; editar el inicio lo recalcula y recrea el trabajo", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const inicio = new Date(sesion.inicio)
    const r1 = await editar(e, sesion.id, {
      titulo: sesion.titulo,
      inicio: sesion.inicio,
      duracionMinutos: 90,
      version: 0,
    })
    expect(r1.statusCode, r1.body).toBe(200)
    const tras1 = await leerSesionDb(sesion.id)
    expect(tras1?.terminaEn.getTime()).toBe(inicio.getTime() + 90 * MINUTO_MS)
    expect((await trabajosDeSesion(sesion.id)).map((t) => t.state)).toEqual(["created"])

    const otroInicio = new Date(inicio.getTime() + HORA_MS)
    const r2 = await editar(e, sesion.id, {
      titulo: sesion.titulo,
      inicio: otroInicio.toISOString(),
      duracionMinutos: 90,
      version: 1,
    })
    expect(r2.statusCode, r2.body).toBe(200)
    const tras2 = await leerSesionDb(sesion.id)
    expect(tras2?.terminaEn.getTime()).toBe(otroInicio.getTime() + 90 * MINUTO_MS)
    expect((await trabajosDeSesion(sesion.id)).map((t) => t.state).sort()).toEqual([
      "cancelled",
      "created",
    ])
  })

  it("VIVO-1B04 por la API: otra versión ⇒ 409 SESION_MODIFICADA; una abierta ⇒ 409 SESION_YA_INICIADA; sin escribir", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const modificada = await editar(e, sesion.id, {
      titulo: "Choque",
      inicio: sesion.inicio,
      duracionMinutos: 60,
      version: 7,
    })
    expect(modificada.statusCode).toBe(409)
    expect(codigoDe(modificada)).toBe("SESION_MODIFICADA")

    const abierta = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const iniciada = await editar(e, abierta.id, {
      titulo: "Choque",
      inicio: new Date(Date.now() + HORA_MS).toISOString(),
      duracionMinutos: 60,
      version: 0,
    })
    expect(iniciada.statusCode).toBe(409)
    expect(codigoDe(iniciada)).toBe("SESION_YA_INICIADA")
    expect((await leerSesionDb(sesion.id))?.titulo).toBe("Repaso de la unidad 2")
    expect((await leerSesionDb(abierta.id))?.titulo).toBe("Clase en vivo de prueba")
  })

  it("VIVO-1B15: dos ediciones a la vez con la misma versión: una 200 y la otra 409 SESION_MODIFICADA", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const cuerpo = (titulo: string) => ({
      titulo,
      inicio: sesion.inicio,
      duracionMinutos: 60,
      version: 0,
    })
    const respuestas = await Promise.all([
      editar(e, sesion.id, cuerpo("Primera")),
      editar(e, sesion.id, cuerpo("Segunda")),
    ])
    expect(respuestas.map((r) => r.statusCode).sort()).toEqual([200, 409])
    const perdedora = respuestas.find((r) => r.statusCode === 409)
    if (perdedora === undefined) throw new Error("Precondición: una respuesta 409")
    expect(codigoDe(perdedora)).toBe("SESION_MODIFICADA")
    expect((await leerSesionDb(sesion.id))?.version).toBe(1)
  })
})

describe("VIVO-1B15: editar toma primero la fila de la clase", () => {
  it("VIVO-1B15: con la fila de la clase retenida por otra transacción que cambia la sesión, la edición espera a la clase y responde 409 SESION_MODIFICADA (no 404 ni 200)", async () => {
    const e = await escenario()
    const sesion = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id })
    const inicio = (await leerSesionDb(sesion.id))?.inicio
    if (inicio === undefined) throw new Error("Precondición: la sesión existe")
    let edicion: Promise<LightMyRequestResponse> | undefined
    await obtenerDb().$transaction(
      async (tx) => {
        // El mismo candado de bloquearClase: actualizado_en de la clase (FOR NO KEY UPDATE).
        await tx.clase.updateMany({ where: { id: e.claseId }, data: { actualizadoEn: new Date() } })
        await tx.sesionEnVivo.updateMany({
          where: { id: sesion.id },
          data: { titulo: "De la otra transacción", version: { increment: 1 } },
        })
        const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
        if (!propio) throw new Error("Precondición: no se obtuvo el pid de la transacción")
        edicion = pedir({
          method: "PUT",
          url: urlSesion(e.claseId, sesion.id),
          token: e.tokenMaestro,
          payload: {
            titulo: "De la petición",
            inicio: inicio.toISOString(),
            duracionMinutos: 60,
            version: 0,
          },
        })
        const limite = Date.now() + 10_000
        let formada = false
        while (!formada && Date.now() < limite) {
          formada = (await formadasDetrasDe(propio.pid)) >= 1
          if (!formada) await new Promise((resolver) => setTimeout(resolver, 25))
        }
        expect(formada, "Precondición: la edición no llegó a esperar").toBe(true)
      },
      { timeout: 30_000, maxWait: 5_000 },
    )
    if (!edicion) throw new Error("Precondición: la edición no se lanzó")
    const respuesta = await edicion
    expect(respuesta.statusCode, respuesta.body).toBe(409)
    expect(codigoDe(respuesta)).toBe("SESION_MODIFICADA")
    const fila = await leerSesionDb(sesion.id)
    expect(fila?.titulo).toBe("De la otra transacción")
    expect(fila?.version).toBe(1)
  })
})

describe("VIVO-1B09: cancelar", () => {
  it("VIVO-1B09: borra la fila y cancela su trabajo", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const respuesta = await pedir({
      method: "DELETE",
      url: urlSesion(e.claseId, sesion.id),
      token: e.tokenMaestro,
    })
    expect(respuesta.statusCode).toBe(204)
    expect(await leerSesionDb(sesion.id)).toBeNull()
    expect((await trabajosDeSesion(sesion.id)).map((t) => t.state)).toEqual(["cancelled"])
  })

  it("VIVO-1B09: una abierta ⇒ 409 SESION_YA_INICIADA sin borrar ni cancelar", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const respuesta1 = await pedir({
      method: "POST",
      url: `${urlSesion(e.claseId, sesion.id)}/entrada`,
      token: e.tokenMaestro,
    })
    expect(respuesta1.statusCode).toBe(200)
    const respuesta = await pedir({
      method: "DELETE",
      url: urlSesion(e.claseId, sesion.id),
      token: e.tokenAdmin,
    })
    expect(respuesta.statusCode).toBe(409)
    expect(codigoDe(respuesta)).toBe("SESION_YA_INICIADA")
    expect(await leerSesionDb(sesion.id)).not.toBeNull()
    expect((await trabajosDeSesion(sesion.id)).map((t) => t.state)).toEqual(["created"])
  })
})

describe("VIVO-1B14: una sesión de otra clase por la ruta de esta", () => {
  it("VIVO-1B14: editar, cancelar y entrar responden 404 SESION_NO_ENCONTRADA, sin escribir ni encolar", async () => {
    const e = await escenario()
    const ajena = await crearSesionDePrueba({ claseId: e.claseAjenaId, creadoPor: e.maestro.id })
    const antes = await leerSesionDb(ajena.id)
    const respuestas = [
      await pedir({
        method: "PUT",
        url: urlSesion(e.claseId, ajena.id),
        token: e.tokenMaestro,
        payload: {
          titulo: "Intruso",
          inicio: new Date(Date.now() + 3 * HORA_MS).toISOString(),
          duracionMinutos: 60,
          version: 0,
        },
      }),
      await pedir({ method: "DELETE", url: urlSesion(e.claseId, ajena.id), token: e.tokenMaestro }),
      await pedir({
        method: "POST",
        url: `${urlSesion(e.claseId, ajena.id)}/entrada`,
        token: e.tokenMaestro,
      }),
    ]
    for (const respuesta of respuestas) {
      expect(respuesta.statusCode).toBe(404)
      expect(codigoDe(respuesta)).toBe("SESION_NO_ENCONTRADA")
      expect(mensajeDe(respuesta)).toBe("Esa clase en vivo ya no existe.")
    }
    expect(await leerSesionDb(ajena.id)).toEqual(antes)
    expect(await trabajosDeSesion(ajena.id)).toEqual([])
  })
})

describe("VIVO-1B10 y VIVO-1B19: las listas", () => {
  const lista = async (e: EscenarioDeEnVivo, token: string, consulta: Record<string, string>) => {
    const respuesta = await pedir({
      method: "GET",
      url: `${urlSesiones(e.claseId)}?${new URLSearchParams(consulta).toString()}`,
      token,
    })
    return respuesta
  }

  it("VIVO-1B10: próximas ascendentes y pasadas descendentes, de 20 en 20, con cursor y cursorInicio", async () => {
    const e = await escenario()
    const base = Date.now() + 24 * HORA_MS
    for (let i = 0; i < 25; i += 1) {
      await crearSesionDePrueba({
        claseId: e.claseId,
        creadoPor: e.maestro.id,
        inicio: new Date(base + (24 - i) * HORA_MS),
        titulo: `Próxima ${String(24 - i).padStart(2, "0")}`,
      })
    }
    for (let i = 0; i < 3; i += 1) {
      await crearSesionDePrueba({
        claseId: e.claseId,
        creadoPor: e.maestro.id,
        inicio: new Date(Date.now() - (i + 3) * 24 * HORA_MS),
        titulo: `Pasada ${String(i)}`,
      })
    }
    const p1 = listaDeSesionesRespuestaSchema.parse(
      (await lista(e, e.tokenMaestro, { momento: "proximas" })).json(),
    )
    expect(p1.sesiones).toHaveLength(20)
    expect(p1.sesiones.map((s) => s.titulo)).toEqual(
      Array.from({ length: 20 }, (_, i) => `Próxima ${String(i).padStart(2, "0")}`),
    )
    if (p1.siguienteCursor === null || p1.siguienteCursorInicio === null) {
      throw new Error("Precondición: hay página siguiente")
    }
    expect(p1.siguienteCursorInicio).toBe(p1.sesiones.at(-1)?.inicio)
    const p2 = listaDeSesionesRespuestaSchema.parse(
      (
        await lista(e, e.tokenMaestro, {
          momento: "proximas",
          cursor: p1.siguienteCursor,
          cursorInicio: p1.siguienteCursorInicio,
        })
      ).json(),
    )
    expect(p2.sesiones.map((s) => s.titulo)).toEqual(
      Array.from({ length: 5 }, (_, i) => `Próxima ${String(i + 20).padStart(2, "0")}`),
    )
    expect(p2.siguienteCursor).toBeNull()
    expect(p2.siguienteCursorInicio).toBeNull()

    const pasadas = listaDeSesionesRespuestaSchema.parse(
      (await lista(e, e.tokenMaestro, { momento: "pasadas" })).json(),
    )
    expect(pasadas.sesiones.map((s) => s.titulo)).toEqual(["Pasada 0", "Pasada 1", "Pasada 2"])
  })

  it("VIVO-1B10: cursor sin posición, posición distinta, otro formato ISO o cursor de otra clase ⇒ 400 «cursor: no es válido»", async () => {
    const e = await escenario()
    const propia = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id })
    const ajena = await crearSesionDePrueba({ claseId: e.claseAjenaId, creadoPor: e.maestro.id })
    const inicio = (await leerSesionDb(propia.id))?.inicio
    if (inicio === undefined) throw new Error("Precondición: la sesión existe")
    const casos: Record<string, string>[] = [
      { momento: "proximas", cursor: propia.id },
      { momento: "proximas", cursorInicio: inicio.toISOString() },
      {
        momento: "proximas",
        cursor: propia.id,
        cursorInicio: new Date(inicio.getTime() + 1).toISOString(),
      },
      {
        momento: "proximas",
        cursor: propia.id,
        cursorInicio: inicio.toISOString().replace("Z", "+00:00"),
      },
      { momento: "proximas", cursor: ajena.id, cursorInicio: inicio.toISOString() },
      { momento: "proximas", cursor: "no-es-uuid", cursorInicio: inicio.toISOString() },
    ]
    for (const consulta of casos) {
      const respuesta = await lista(e, e.tokenMaestro, consulta)
      expect(respuesta.statusCode, JSON.stringify(consulta)).toBe(400)
      expect(codigoDe(respuesta)).toBe("VALIDACION")
      expect(mensajeDe(respuesta)).toBe("cursor: no es válido")
    }
    const valido = await lista(e, e.tokenMaestro, {
      momento: "proximas",
      cursor: propia.id.toUpperCase(),
      cursorInicio: inicio.toISOString(),
    })
    expect(valido.statusCode, valido.body).toBe(200)
  })

  it("VIVO-1B10h: la fila del cursor debe seguir en la lista que se pide (T-08): cursor de pasadas en próximas, de próximas en pasadas, cancelada, terminada entre páginas o un id de otra tabla ⇒ 400 «cursor: no es válido»", async () => {
    const e = await escenario()
    const proxima = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      inicio: new Date(Date.now() + 2 * HORA_MS),
    })
    const pasada = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      inicio: new Date(Date.now() - 5 * HORA_MS),
    })
    const enCurso = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      inicio: new Date(Date.now() - 20 * MINUTO_MS),
      duracionMinutos: 60,
    })
    const cancelada = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      inicio: new Date(Date.now() + 3 * HORA_MS),
    })
    const inicioDe = async (id: string): Promise<string> => {
      const fila = await leerSesionDb(id)
      if (fila === null) throw new Error("Precondición: la sesión existe")
      return fila.inicio.toISOString()
    }
    const cursores = {
      proxima: { cursor: proxima.id, cursorInicio: await inicioDe(proxima.id) },
      pasada: { cursor: pasada.id, cursorInicio: await inicioDe(pasada.id) },
      enCurso: { cursor: enCurso.id, cursorInicio: await inicioDe(enCurso.id) },
      cancelada: { cursor: cancelada.id, cursorInicio: await inicioDe(cancelada.id) },
    }
    // Los cursores válidos en su propia lista, antes de cambiar nada.
    for (const [momento, cursor] of [
      ["proximas", cursores.proxima],
      ["pasadas", cursores.pasada],
      ["proximas", cursores.enCurso],
      ["proximas", cursores.cancelada],
    ] as const) {
      const respuesta = await lista(e, e.tokenMaestro, { momento, ...cursor })
      expect(respuesta.statusCode, `${momento} ${cursor.cursor}`).toBe(200)
    }
    // Entre dos páginas: la en curso termina (misma hora de inicio, 15 min) y la otra se cancela.
    await obtenerDb().sesionEnVivo.update({
      where: { id: enCurso.id },
      data: {
        duracionMinutos: 15,
        terminaEn: new Date(new Date(cursores.enCurso.cursorInicio).getTime() + 15 * MINUTO_MS),
      },
      select: { id: true },
    })
    const cancelar = await pedir({
      method: "DELETE",
      url: urlSesion(e.claseId, cancelada.id),
      token: e.tokenMaestro,
    })
    expect(cancelar.statusCode).toBe(204)
    const casos: [string, Record<string, string>][] = [
      ["de pasadas en próximas", { momento: "proximas", ...cursores.pasada }],
      ["de próximas en pasadas", { momento: "pasadas", ...cursores.proxima }],
      ["terminó entre páginas", { momento: "proximas", ...cursores.enCurso }],
      ["cancelada entre páginas", { momento: "proximas", ...cursores.cancelada }],
      [
        "un id de otra tabla (la clase)",
        { momento: "proximas", cursor: e.claseId, cursorInicio: cursores.proxima.cursorInicio },
      ],
    ]
    for (const [nombre, consulta] of casos) {
      const respuesta = await lista(e, e.tokenMaestro, consulta)
      expect(respuesta.statusCode, nombre).toBe(400)
      expect(codigoDe(respuesta), nombre).toBe("VALIDACION")
      expect(mensajeDe(respuesta), nombre).toBe("cursor: no es válido")
    }
    // La que terminó sí sirve ahora como cursor de pasadas.
    const enPasadas = await lista(e, e.tokenMaestro, { momento: "pasadas", ...cursores.enCurso })
    expect(enPasadas.statusCode, enPasadas.body).toBe(200)
    expect(
      listaDeSesionesRespuestaSchema.parse(enPasadas.json()).sesiones.map((s) => s.id),
    ).toEqual([pasada.id])
  })

  it("VIVO-1B10: el alumno no recibe la versión y sus permisos son falsos; el maestro y el admin sí", async () => {
    const e = await escenario()
    await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id })
    const delAlumno = listaDeSesionesRespuestaSchema.parse(
      (await lista(e, e.tokenAlumno, { momento: "proximas" })).json(),
    )
    expect(delAlumno.sesiones).toHaveLength(1)
    for (const sesion of delAlumno.sesiones) {
      expect(Object.hasOwn(sesion, "version")).toBe(false)
      expect(sesion.puedeGestionar).toBe(false)
      expect(sesion.puedeIniciar).toBe(false)
    }
    for (const token of [e.tokenMaestro, e.tokenAdmin]) {
      const otra = listaDeSesionesRespuestaSchema.parse(
        (await lista(e, token, { momento: "proximas" })).json(),
      )
      expect(otra.sesiones[0]?.version).toBe(0)
      expect(otra.sesiones[0]?.puedeGestionar).toBe(true)
      expect(otra.sesiones[0]?.puedeIniciar).toBe(true)
    }
  })

  it("VIVO-1B19: una sesión en curso (empezó hace 10 min, dura 60) sale en próximas; una que terminó hace un minuto, en pasadas", async () => {
    const e = await escenario()
    await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      titulo: "En curso",
      inicio: new Date(Date.now() - 10 * MINUTO_MS),
      duracionMinutos: 60,
    })
    await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      titulo: "Recién terminada",
      inicio: new Date(Date.now() - 61 * MINUTO_MS),
      duracionMinutos: 60,
    })
    const proximas = listaDeSesionesRespuestaSchema.parse(
      (await lista(e, e.tokenMaestro, { momento: "proximas" })).json(),
    )
    const pasadas = listaDeSesionesRespuestaSchema.parse(
      (await lista(e, e.tokenMaestro, { momento: "pasadas" })).json(),
    )
    expect(proximas.sesiones.map((s) => s.titulo)).toEqual(["En curso"])
    expect(pasadas.sesiones.map((s) => s.titulo)).toEqual(["Recién terminada"])
  })
})

describe("VIVO-1B17: validación en español", () => {
  it("VIVO-1B17: cuerpo ausente, tipos equivocados y consultas mal formadas responden 400 en español, sin escribir", async () => {
    const e = await escenario()
    const sesion = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id })
    const casos = [
      { method: "POST" as const, url: urlSesiones(e.claseId) },
      { method: "POST" as const, url: urlSesiones(e.claseId), payload: { titulo: 5 } },
      {
        method: "POST" as const,
        url: urlSesiones(e.claseId),
        payload: { titulo: "Bien", inicio: "mañana", duracionMinutos: 60 },
      },
      {
        method: "POST" as const,
        url: urlSesiones(e.claseId),
        payload: { titulo: "Bien", inicio: null, duracionMinutos: "60" },
      },
      { method: "POST" as const, url: urlSesiones(e.claseId), payload: { titulo: "Bien" } },
      { method: "POST" as const, url: urlSesiones(e.claseId), payload: [] },
      { method: "PUT" as const, url: urlSesion(e.claseId, sesion.id), payload: {} },
      {
        method: "PUT" as const,
        url: urlSesion(e.claseId, sesion.id),
        payload: { titulo: "Bien", inicio: null, duracionMinutos: 60, version: "0" },
      },
      { method: "PUT" as const, url: urlSesion(e.claseId, "no-es-uuid"), payload: {} },
      { method: "GET" as const, url: urlSesiones(e.claseId) },
      { method: "GET" as const, url: `${urlSesiones(e.claseId)}?momento=hoy` },
      { method: "GET" as const, url: `${urlSesiones(e.claseId)}?momento=proximas&limite=abc` },
      { method: "GET" as const, url: `${urlSesiones(e.claseId)}?momento=proximas&limite=101` },
      {
        method: "GET" as const,
        url: `${urlSesiones(e.claseId)}?momento=proximas&momento=pasadas`,
      },
    ]
    for (const caso of casos) {
      const respuesta = await pedir({ ...caso, token: e.tokenMaestro })
      expect(
        respuesta.statusCode,
        `${caso.method} ${caso.url} ${JSON.stringify(caso.payload)}`,
      ).toBe(400)
      expect(codigoDe(respuesta)).toBe("VALIDACION")
      expect(mensajeDe(respuesta)).not.toMatch(INGLES)
    }
    expect(await contarSesiones(e.claseId)).toBe(1)
  })

  it("VIVO-1B17: los campos de más se ignoran (ni el meetingID ni abierta_en se pueden escribir desde el cuerpo)", async () => {
    const e = await escenario()
    const sesion = await programar(e, {
      ...programarValido(),
      meetingId: "elegido-por-el-cliente",
      abiertaEn: new Date().toISOString(),
      version: 9,
    })
    const fila = await leerSesionDb(sesion.id)
    expect(fila?.meetingId).not.toBe("elegido-por-el-cliente")
    expect(fila?.abiertaEn).toBeNull()
    expect(fila?.version).toBe(0)
  })
})
