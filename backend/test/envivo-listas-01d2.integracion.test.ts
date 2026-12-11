import {
  listaDeSalasRespuestaSchema,
  listaDeSesionesRespuestaSchema,
  proximasRespuestaSchema,
} from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import {
  borrarSalasDePrueba,
  codigoDe,
  construirAppDeEnVivo,
  crearEscenarioDeEnVivo,
  crearSalaDePrueba,
  crearSesionDePrueba,
  MINUTO_MS,
  mensajeDe,
  pedirEnVivo,
  urlProximas,
  urlSalasAdmin,
  urlSesiones,
} from "./ayudas-envivo.js"

// ENVIVO-01d2b (§E-01d2.2; DH-29 a). VIVO-1D2B-03: una sesión cerrada en su horario sale de
// «Próximas» (la de los inicios, la de la clase y la de las salas) y aparece en «Anteriores»; el cursor
// de una fila que se cerró entre dos páginas da el 400 de siempre; y ninguna respuesta lleva
// cerradaEn. Aquí la marca se pone directo en la base: el cierre del worker lo prueba
// envivo-cierre-01d2.integracion.test.ts. Cada caso compara con una sesión de control, abierta en el
// mismo horario y sin cerrar, en la misma página.

let app: FastifyInstance | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const idsSalas: string[] = []

beforeAll(async () => {
  app = (await construirAppDeEnVivo()).app
})

afterAll(async () => {
  await borrarSalasDePrueba(idsSalas)
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]): Promise<LightMyRequestResponse> => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return pedirEnVivo(app, opciones)
}

// Una sesión en su horario (empezó hace 10 minutos y termina en 50), abierta por un moderador.
const enSuHorario = () => {
  const inicio = new Date(Date.now() - 10 * MINUTO_MS)
  return { inicio, duracionMinutos: 60, abiertaEn: new Date(inicio.getTime() + MINUTO_MS) }
}

const cerrar = (id: string) =>
  obtenerDb().sesionEnVivo.update({
    where: { id },
    data: { cerradaEn: new Date() },
    select: { id: true },
  })

const sinCerradaEn = (respuesta: LightMyRequestResponse): void => {
  expect(respuesta.body).not.toContain("cerradaEn")
  expect(respuesta.body).not.toContain("cerrada_en")
}

describe("VIVO-1D2B-03: la clase cerrada en su horario sale de «Próximas»", () => {
  it("VIVO-1D2B-03: una sesión de una clase cerrada en su horario sale de «Próximas» de los inicios (alumno y maestro) y de «Próximas» de la clase, y aparece en «Anteriores»; ninguna respuesta lleva cerradaEn", async () => {
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const cerrada = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      titulo: "Cerrada en su horario",
      ...enSuHorario(),
    })
    const control = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      titulo: "Abierta en su horario",
      ...enSuHorario(),
    })
    await cerrar(cerrada.id)

    for (const token of [e.tokenAlumno, e.tokenMaestro]) {
      const respuesta = await pedir({ method: "GET", url: urlProximas, token })
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      sinCerradaEn(respuesta)
      const ids = proximasRespuestaSchema.parse(respuesta.json()).proximas.map((p) => p.id)
      expect(ids).toContain(control.id)
      expect(ids).not.toContain(cerrada.id)
    }

    for (const token of [e.tokenAlumno, e.tokenMaestro, e.tokenAdmin]) {
      const proximas = await pedir({
        method: "GET",
        url: `${urlSesiones(e.claseId)}?momento=proximas`,
        token,
      })
      expect(proximas.statusCode, proximas.body).toBe(200)
      sinCerradaEn(proximas)
      expect(
        listaDeSesionesRespuestaSchema.parse(proximas.json()).sesiones.map((s) => s.id),
      ).toEqual([control.id])

      const anteriores = await pedir({
        method: "GET",
        url: `${urlSesiones(e.claseId)}?momento=pasadas`,
        token,
      })
      expect(anteriores.statusCode, anteriores.body).toBe(200)
      sinCerradaEn(anteriores)
      const pasadas = listaDeSesionesRespuestaSchema.parse(anteriores.json()).sesiones
      expect(pasadas.map((s) => s.id)).toEqual([cerrada.id])
      // Como cualquier pasada abierta: sin «Editar» ni «Cancelar clase».
      expect(pasadas[0]?.abierta).toBe(true)
    }
  })

  it("VIVO-1D2B-03: una sala cerrada en su horario sale de «Próximas salas» y de «Próximas» de su invitada, y aparece en «Salas anteriores»; ninguna respuesta lleva cerradaEn", async () => {
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const admin = await obtenerDb().usuario.findFirst({
      where: { rol: "admin" },
      select: { id: true },
    })
    if (admin === null) throw new Error("Precondición: la base desechable tiene el admin")
    const cerrada = await crearSalaDePrueba(idsSalas, {
      creadoPor: admin.id,
      titulo: "Sala cerrada en su horario",
      usuarioIds: [e.alumno.id],
      ...enSuHorario(),
    })
    const control = await crearSalaDePrueba(idsSalas, {
      creadoPor: admin.id,
      titulo: "Sala abierta en su horario",
      usuarioIds: [e.alumno.id],
      ...enSuHorario(),
    })
    await cerrar(cerrada.id)

    const proximasDeLaInvitada = await pedir({
      method: "GET",
      url: urlProximas,
      token: e.tokenAlumno,
    })
    expect(proximasDeLaInvitada.statusCode, proximasDeLaInvitada.body).toBe(200)
    sinCerradaEn(proximasDeLaInvitada)
    const deLaInvitada = proximasRespuestaSchema
      .parse(proximasDeLaInvitada.json())
      .proximas.map((p) => p.id)
    expect(deLaInvitada).toContain(control.id)
    expect(deLaInvitada).not.toContain(cerrada.id)

    const proximas = await pedir({
      method: "GET",
      url: `${urlSalasAdmin}?momento=proximas&limite=100`,
      token: e.tokenAdmin,
    })
    expect(proximas.statusCode, proximas.body).toBe(200)
    sinCerradaEn(proximas)
    const proximasIds = listaDeSalasRespuestaSchema.parse(proximas.json()).salas.map((s) => s.id)
    expect(proximasIds).toContain(control.id)
    expect(proximasIds).not.toContain(cerrada.id)

    const anteriores = await pedir({
      method: "GET",
      url: `${urlSalasAdmin}?momento=pasadas&limite=100`,
      token: e.tokenAdmin,
    })
    expect(anteriores.statusCode, anteriores.body).toBe(200)
    sinCerradaEn(anteriores)
    const anterioresIds = listaDeSalasRespuestaSchema
      .parse(anteriores.json())
      .salas.map((s) => s.id)
    expect(anterioresIds).toContain(cerrada.id)
    expect(anterioresIds).not.toContain(control.id)
  })

  it("VIVO-1D2B-03: un cursor de «Próximas» cuya fila se cerró entre dos páginas da 400 con «cursor: no es válido», en la clase y en las salas", async () => {
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const primera = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      ...enSuHorario(),
    })
    await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      inicio: new Date(Date.now() + 60 * MINUTO_MS),
    })
    const pagina = await pedir({
      method: "GET",
      url: `${urlSesiones(e.claseId)}?momento=proximas&limite=1`,
      token: e.tokenMaestro,
    })
    expect(pagina.statusCode, pagina.body).toBe(200)
    const p1 = listaDeSesionesRespuestaSchema.parse(pagina.json())
    expect(p1.sesiones.map((s) => s.id)).toEqual([primera.id])
    if (p1.siguienteCursor === null || p1.siguienteCursorInicio === null) {
      throw new Error("Precondición: hay página siguiente")
    }
    await cerrar(primera.id)
    const consulta = new URLSearchParams({
      momento: "proximas",
      limite: "1",
      cursor: p1.siguienteCursor,
      cursorInicio: p1.siguienteCursorInicio,
    })
    const segunda = await pedir({
      method: "GET",
      url: `${urlSesiones(e.claseId)}?${consulta.toString()}`,
      token: e.tokenMaestro,
    })
    expect(segunda.statusCode, segunda.body).toBe(400)
    expect(codigoDe(segunda)).toBe("VALIDACION")
    expect(mensajeDe(segunda)).toBe("cursor: no es válido")

    // Las salas: la fila del cursor, una sala en su horario que se cierra entre dos páginas.
    const admin = await obtenerDb().usuario.findFirst({
      where: { rol: "admin" },
      select: { id: true },
    })
    if (admin === null) throw new Error("Precondición: la base desechable tiene el admin")
    const sala = await crearSalaDePrueba(idsSalas, { creadoPor: admin.id, ...enSuHorario() })
    const posicion = new URLSearchParams({
      momento: "proximas",
      limite: "1",
      cursor: sala.id,
      cursorInicio: (
        await obtenerDb().sesionEnVivo.findUniqueOrThrow({
          where: { id: sala.id },
          select: { inicio: true },
        })
      ).inicio.toISOString(),
    })
    const antes = await pedir({
      method: "GET",
      url: `${urlSalasAdmin}?${posicion.toString()}`,
      token: e.tokenAdmin,
    })
    expect(antes.statusCode, antes.body).toBe(200)
    await cerrar(sala.id)
    const despues = await pedir({
      method: "GET",
      url: `${urlSalasAdmin}?${posicion.toString()}`,
      token: e.tokenAdmin,
    })
    expect(despues.statusCode, despues.body).toBe(400)
    expect(mensajeDe(despues)).toBe("cursor: no es válido")
  })
})
