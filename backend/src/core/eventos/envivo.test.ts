import { describe, expect, it } from "vitest"

import { COLA_CLASE_POR_COMENZAR, datosClasePorComenzarSchema } from "./envivo.js"

const ID = "11111111-1111-4111-8111-111111111111"

describe("core/eventos/envivo (ENVIVO-01b, §D-7)", () => {
  it("VIVO-1B06e: la cola se llama CLASE_POR_COMENZAR", () => {
    expect(COLA_CLASE_POR_COMENZAR).toBe("CLASE_POR_COMENZAR")
  })

  it("VIVO-1B06f: los datos llevan solo el id de la sesión; nada de texto, correos ni llaves de más", () => {
    expect(datosClasePorComenzarSchema.parse({ sesionEnVivoId: ID })).toEqual({
      sesionEnVivoId: ID,
    })
    expect(datosClasePorComenzarSchema.safeParse({}).success).toBe(false)
    expect(datosClasePorComenzarSchema.safeParse({ sesionEnVivoId: "no-es-uuid" }).success).toBe(
      false,
    )
    for (const extra of [{ titulo: "Repaso" }, { correo: "a@b.mx" }, { meetingId: "x" }]) {
      expect(
        datosClasePorComenzarSchema.safeParse({ sesionEnVivoId: ID, ...extra }).success,
        JSON.stringify(extra),
      ).toBe(false)
    }
  })
})
