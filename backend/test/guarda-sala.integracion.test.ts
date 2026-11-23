import { errorApiSchema } from "@campus/shared"
import Fastify, { type FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { construirApp } from "../src/app.js"
import { cargarEnv } from "../src/config/env.js"
import { manejoDeErrores } from "../src/handlers/errores.js"
import { protegido, registrarMiddleware } from "../src/middleware/index.js"
import { borrarUsuariosDePrueba, firmarTokenDePrueba } from "./ayudas-auth.js"
import { idDelAdminDePrueba } from "./ayudas-clases.js"

// ENVIVO-01c. VIVO-1C02 (ampliado por la Enmienda 4, §E4.5 y H-01): la guarda de rutas y el sexto
// paso de las salas. Como guarda-clase.integracion.test.ts, cada caso arma su instancia suelta de
// Fastify; construirApp solo inicializa la base, la autenticación y la cola.

const ids: string[] = []
let appBase: FastifyInstance | undefined

beforeAll(async () => {
  appBase = await construirApp({ env: cargarEnv() })
})

afterAll(async () => {
  await borrarUsuariosDePrueba(ids)
  await appBase?.close()
})

type Opciones = Parameters<typeof protegido>[0]
type Metodo = "GET" | "POST"

// Registra una sola ruta bajo /api con la cadena dada y arranca la instancia.
const arrancar = async (
  url: string,
  opciones: Opciones,
  metodo: Metodo = "GET",
): Promise<FastifyInstance> => {
  const app = Fastify({ logger: false })
  await app.register(manejoDeErrores)
  registrarMiddleware(app)
  await app.register(
    async (hijo) => {
      hijo.route({
        method: metodo,
        url,
        ...protegido(opciones),
        handler: async () => ({ ok: true }),
      })
    },
    { prefix: "/api" },
  )
  await app.ready()
  return app
}

const noArranca = async (
  url: string,
  opciones: Opciones,
  mensaje: string,
  metodo: Metodo = "GET",
): Promise<void> => {
  await expect(arrancar(url, opciones, metodo), url).rejects.toThrow(
    `La ruta ${metodo} /api${url} ${mensaje} (AGENTS.md, regla 2)`,
  )
}

const SIN_INVITACION = "tiene :salaId y no pasa por requireInvitacion"
const NOMBRE_DE_SALA = "nombra el parámetro de sala distinto de :salaId"

describe("VIVO-1C02: la guarda de rutas y :salaId", () => {
  it("VIVO-1C02d: /api/x/:salaId sin sexto paso no arranca; con requireInvitacion, sí", async () => {
    await noArranca("/x/:salaId", { roles: ["admin"] }, SIN_INVITACION)
    const app = await arrancar("/x/:salaId", { roles: ["admin"], pertenencia: "invitacion" })
    expect(app.hasRoute({ method: "GET", url: "/api/x/:salaId" })).toBe(true)
    await app.close()
  })

  it("VIVO-1C02e: /api/x/:salaId con requireMembership o requireOwnership no arranca", async () => {
    await noArranca("/x/:salaId", { roles: ["admin"], pertenencia: "inscripcion" }, SIN_INVITACION)
    await noArranca("/x/:salaId", { roles: ["admin"], pertenencia: "propiedad" }, SIN_INVITACION)
  })

  it("VIVO-1C02f: :claseId con requireInvitacion no arranca (requireInvitacion no cuenta como pertenencia a una clase)", async () => {
    await noArranca(
      "/x/:claseId",
      { roles: ["admin"], pertenencia: "invitacion" },
      "tiene :claseId y no pasa por requireMembership ni requireOwnership",
    )
  })

  it("VIVO-1C02g: :salaId junto a :claseId no arranca, con cualquiera de los sextos pasos", async () => {
    await noArranca(
      "/x/:claseId/y/:salaId",
      { roles: ["admin"], pertenencia: "propiedad" },
      SIN_INVITACION,
    )
    await noArranca(
      "/x/:claseId/y/:salaId",
      { roles: ["admin"], pertenencia: "invitacion" },
      "tiene :claseId y no pasa por requireMembership ni requireOwnership",
    )
  })

  it("VIVO-1C02h: :salaId?, :salaId(regex) y :sala-:salaId sin requireInvitacion no arrancan", async () => {
    for (const url of ["/x/:salaId?", "/x/:salaId(^\\d+)", "/x/:sala-:salaId"]) {
      await noArranca(url, { roles: ["admin"] }, SIN_INVITACION)
    }
  })

  it("VIVO-1C02i (H-01): bajo /salas/, un parámetro con otro nombre o caja no arranca, ni siquiera con requireInvitacion; un comodín sin requireInvitacion tampoco", async () => {
    for (const url of [
      "/x/salas/:id",
      "/x/salas/:salaid",
      "/x/salas/:sala_id",
      "/x/salas/:salaId2",
    ]) {
      await noArranca(url, { roles: ["admin"] }, NOMBRE_DE_SALA)
      await noArranca(url, { roles: ["admin"], pertenencia: "invitacion" }, NOMBRE_DE_SALA)
    }
    await noArranca("/x/salas/*", { roles: ["admin"] }, SIN_INVITACION)
    await noArranca("/x/salas/a/*", { roles: ["admin"] }, SIN_INVITACION)
  })

  it("VIVO-1C02j: /api/x/salas (GET y POST, sin parámetro) y /api/x/proximas con protegido() sin sexto paso sí arrancan", async () => {
    for (const [url, metodo] of [
      ["/x/salas", "GET"],
      ["/x/salas", "POST"],
      ["/x/proximas", "GET"],
    ] as const) {
      const app = await arrancar(url, { roles: ["admin"] }, metodo)
      expect(app.hasRoute({ method: metodo, url: `/api${url}` }), url).toBe(true)
      await app.close()
    }
  })

  it("VIVO-1C02k: una ruta con requireInvitacion y sin :salaId responde 500 SALA_AUSENTE; un :salaId mal formado, 400; una sala inexistente, 403 SIN_ACCESO_A_LA_SALA", async () => {
    const admin = await idDelAdminDePrueba()
    const token = await firmarTokenDePrueba({ usuarioId: admin })
    const sinParametro = await arrancar("/sin-sala", {
      roles: ["admin"],
      pertenencia: "invitacion",
    })
    const ausente = await sinParametro.inject({
      method: "GET",
      url: "/api/sin-sala",
      headers: { authorization: `Bearer ${token}` },
    })
    expect(ausente.statusCode).toBe(500)
    expect(errorApiSchema.parse(ausente.json()).error.codigo).toBe("SALA_AUSENTE")
    await sinParametro.close()

    const conSala = await arrancar("/x/:salaId", { roles: ["admin"], pertenencia: "invitacion" })
    const malFormado = await conSala.inject({
      method: "GET",
      url: "/api/x/no-es-uuid",
      headers: { authorization: `Bearer ${token}` },
    })
    expect(malFormado.statusCode).toBe(400)
    expect(errorApiSchema.parse(malFormado.json()).error.mensaje).toBe(
      "salaId: debe ser un identificador válido",
    )
    const inexistente = await conSala.inject({
      method: "GET",
      url: "/api/x/00000000-0000-4000-8000-000000000000",
      headers: { authorization: `Bearer ${token}` },
    })
    expect(inexistente.statusCode).toBe(403)
    expect(errorApiSchema.parse(inexistente.json()).error.codigo).toBe("SIN_ACCESO_A_LA_SALA")
    await conSala.close()
  })
})
