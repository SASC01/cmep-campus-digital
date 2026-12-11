import { describe, expect, it } from "vitest"

import {
  COLA_CLASE_POR_COMENZAR,
  COLA_COPIAR_GRABACION,
  COLA_SONDEO_GRABACIONES,
  COLA_SONDEO_GRABACIONES_FALLIDO,
  CRON_SONDEO_GRABACIONES,
  datosClasePorComenzarSchema,
  datosCopiarGrabacionSchema,
  datosSondeoGrabacionesSchema,
} from "./envivo.js"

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

describe("core/eventos/envivo: las colas de las grabaciones (ENVIVO-01d, §E-01d.1)", () => {
  it("VIVO-1D08a: SONDEO_GRABACIONES, su cola de fallidos y su cron cada 10 minutos; COPIAR_GRABACION", () => {
    expect(COLA_SONDEO_GRABACIONES).toBe("SONDEO_GRABACIONES")
    expect(COLA_SONDEO_GRABACIONES_FALLIDO).toBe("SONDEO_GRABACIONES_FALLIDO")
    expect(CRON_SONDEO_GRABACIONES).toBe("*/10 * * * *")
    expect(COLA_COPIAR_GRABACION).toBe("COPIAR_GRABACION")
  })

  it("VIVO-1D08b: el sondeo no lleva datos y la copia lleva solo el id de la grabación", () => {
    expect(datosSondeoGrabacionesSchema.parse({})).toEqual({})
    expect(datosSondeoGrabacionesSchema.safeParse({ recordId: "r" }).success).toBe(false)
    expect(datosCopiarGrabacionSchema.parse({ grabacionId: ID })).toEqual({ grabacionId: ID })
    expect(datosCopiarGrabacionSchema.safeParse({}).success).toBe(false)
    expect(datosCopiarGrabacionSchema.safeParse({ grabacionId: "no-es-uuid" }).success).toBe(false)
    for (const extra of [{ recordId: "r" }, { titulo: "Repaso" }, { url: "https://x.prueba" }]) {
      expect(
        datosCopiarGrabacionSchema.safeParse({ grabacionId: ID, ...extra }).success,
        JSON.stringify(extra),
      ).toBe(false)
    }
  })
})
