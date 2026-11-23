import { proximasRespuestaSchema } from "@campus/shared"
import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba, crearClaseDePrueba } from "./ayudas-clases.js"
import {
  borrarSalasDePrueba,
  codigoDe,
  construirAppDeEnVivo,
  crearEscenarioDeSalas,
  crearSalaDePrueba,
  crearSesionDePrueba,
  HORA_MS,
  MINUTO_MS,
  palabrasProhibidasEn,
  pedirEnVivo,
  urlProximas,
} from "./ayudas-envivo.js"

// ENVIVO-01c. VIVO-1C07: «Próximas» (ruta 12). Las de hoy y los próximos 7 días, hasta 20, de las
// clases activas de quien las pide (inscrita o maestra) y de las salas a las que la invitaron
// (directamente o por una de esas clases), en orden ascendente.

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

const pedirProximas = (token: string) => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return pedirEnVivo(app, { method: "GET", url: urlProximas, token })
}

const titulosDe = async (token: string): Promise<string[]> => {
  const respuesta = await pedirProximas(token)
  expect(respuesta.statusCode, respuesta.body).toBe(200)
  expect(palabrasProhibidasEn(respuesta)).toEqual([])
  return proximasRespuestaSchema.parse(respuesta.json()).proximas.map((p) => p.titulo)
}

describe("VIVO-1C07: «Próximas»", () => {
  it("VIVO-1C07a: el alumno ve las de sus clases activas y las salas a las que lo invitaron (directo o por clase), en curso y hasta 7 días, ascendentes; no las de una clase archivada, una ajena, una sala sin invitación ni las que terminaron o empiezan después", async () => {
    const e = await crearEscenarioDeSalas(idsUsuarios, idsClases)
    const ahora = Date.now()
    const clase = (titulo: string, inicio: number, claseId = e.claseId, duracion = 60) =>
      crearSesionDePrueba({
        claseId,
        creadoPor: e.maestra.id,
        titulo,
        inicio: new Date(inicio),
        duracionMinutos: duracion,
      })
    await clase("C en curso", ahora - 10 * MINUTO_MS)
    await clase("C mañana", ahora + 24 * HORA_MS)
    await clase("C terminó", ahora - 2 * HORA_MS)
    await clase("C en 8 días", ahora + 8 * 24 * HORA_MS)
    await clase("C archivada", ahora + 2 * HORA_MS, e.claseArchivadaId)
    const ajena = await crearClaseDePrueba(idsClases, { maestroId: e.maestra.id })
    await clase("C ajena", ahora + 3 * HORA_MS, ajena.id)
    await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      titulo: "S por clase",
      inicio: new Date(ahora + 4 * HORA_MS),
      claseIds: [e.claseId],
    })
    await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      titulo: "S directa",
      inicio: new Date(ahora + 5 * HORA_MS),
      usuarioIds: [e.alumna.id],
    })
    await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      titulo: "S por clase y directa",
      inicio: new Date(ahora + 6 * HORA_MS),
      claseIds: [e.claseId],
      usuarioIds: [e.alumna.id],
    })
    await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      titulo: "S por archivada",
      inicio: new Date(ahora + 7 * HORA_MS),
      claseIds: [e.claseArchivadaId],
    })
    await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      titulo: "S sin invitación",
      inicio: new Date(ahora + 8 * HORA_MS),
      usuarioIds: [e.directa.id],
    })
    expect(await titulosDe(e.tokenAlumno)).toEqual([
      "C en curso",
      "S por clase",
      "S directa",
      "S por clase y directa",
      "C mañana",
    ])
  })

  it("VIVO-1C07b: el maestro ve las de sus clases y las salas que invitan a su clase; la respuesta lleva el tipo y la clase", async () => {
    const e = await crearEscenarioDeSalas(idsUsuarios, idsClases)
    const ahora = Date.now()
    await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestra.id,
      titulo: "Clase",
      inicio: new Date(ahora + HORA_MS),
    })
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      titulo: "Sala",
      inicio: new Date(ahora + 2 * HORA_MS),
      claseIds: [e.claseId],
    })
    const respuesta = await pedirProximas(e.tokenMaestro)
    expect(respuesta.statusCode).toBe(200)
    const { proximas } = proximasRespuestaSchema.parse(respuesta.json())
    expect(proximas.map((p) => [p.titulo, p.tipo])).toEqual([
      ["Clase", "clase"],
      ["Sala", "sala"],
    ])
    expect(proximas[0]?.clase?.id).toBe(e.claseId)
    expect(proximas[1]).toMatchObject({ id: sala.id, clase: null })
  })

  it("VIVO-1C07c: hasta 20, aunque haya más", async () => {
    const e = await crearEscenarioDeSalas(idsUsuarios, idsClases)
    const ahora = Date.now()
    for (let i = 0; i < 22; i += 1) {
      await crearSesionDePrueba({
        claseId: e.claseId,
        creadoPor: e.maestra.id,
        titulo: `Sesión ${String(i).padStart(2, "0")}`,
        inicio: new Date(ahora + (i + 1) * HORA_MS),
      })
    }
    const titulos = await titulosDe(e.tokenAlumno)
    expect(titulos).toHaveLength(20)
    expect(titulos[0]).toBe("Sesión 00")
    expect(titulos[19]).toBe("Sesión 19")
  })

  it("VIVO-1C07d: el admin recibe 403 ROL_NO_PERMITIDO", async () => {
    const e = await crearEscenarioDeSalas(idsUsuarios, idsClases)
    const respuesta = await pedirProximas(e.tokenAdmin)
    expect(respuesta.statusCode).toBe(403)
    expect(codigoDe(respuesta)).toBe("ROL_NO_PERMITIDO")
  })
})
