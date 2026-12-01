import { describe, expect, it } from "vitest"

import { decidirQuitarVinculo, decidirVinculo } from "./vinculos.js"

// ENVIVO-01e, VIVO-1E01 (§E-01e.1): las reglas de un vínculo y su orden de precedencia.

const CLASE = "11111111-1111-4111-8111-111111111111"
const ORIGEN = "22222222-2222-4222-8222-222222222222"

const base = {
  claseId: CLASE,
  origenId: ORIGEN,
  origen: { archivada: false },
  origenRecibeDeOtra: false,
  claseEsOrigen: false,
}

const resumen = (error: ReturnType<typeof decidirVinculo>) =>
  error === null ? null : { codigo: error.codigo, estado: error.estado, mensaje: error.message }

describe("VIVO-1E01: decidirVinculo y decidirQuitarVinculo", () => {
  it("VIVO-1E01a: sin ningún impedimento, null", () => {
    expect(decidirVinculo(base)).toBeNull()
  })

  it("VIVO-1E01b: cada caso con su código, su estado y su texto", () => {
    expect(resumen(decidirVinculo({ ...base, origenId: CLASE }))).toEqual({
      codigo: "VINCULO_A_SI_MISMA",
      estado: 409,
      mensaje: "Una clase no puede recibir de sí misma. Elige otra clase de origen.",
    })
    expect(resumen(decidirVinculo({ ...base, origen: null }))).toEqual({
      codigo: "CLASE_DE_ORIGEN_NO_ENCONTRADA",
      estado: 404,
      mensaje: "No encontramos esa clase de origen.",
    })
    expect(resumen(decidirVinculo({ ...base, origen: { archivada: true } }))).toEqual({
      codigo: "CLASE_DE_ORIGEN_ARCHIVADA",
      estado: 409,
      mensaje: "La clase de origen está archivada.",
    })
    expect(resumen(decidirVinculo({ ...base, origenRecibeDeOtra: true }))).toEqual({
      codigo: "VINCULO_EN_CADENA",
      estado: 409,
      mensaje: "Esa clase ya recibe de otra clase: no puede ser clase de origen.",
    })
    expect(resumen(decidirVinculo({ ...base, claseEsOrigen: true }))).toEqual({
      codigo: "VINCULO_EN_CADENA",
      estado: 409,
      mensaje: "Esta clase ya es clase de origen de otra: no puede recibir.",
    })
  })

  it("VIVO-1E01c: el orden de precedencia: la misma clase, el origen inexistente, archivado, que recibe de otra y la que ya es origen", () => {
    const todo = {
      claseId: CLASE,
      origenId: CLASE.toUpperCase(),
      origen: null,
      origenRecibeDeOtra: true,
      claseEsOrigen: true,
    }
    expect(decidirVinculo(todo)?.codigo).toBe("VINCULO_A_SI_MISMA")
    expect(decidirVinculo({ ...todo, origenId: ORIGEN })?.codigo).toBe(
      "CLASE_DE_ORIGEN_NO_ENCONTRADA",
    )
    expect(decidirVinculo({ ...todo, origenId: ORIGEN, origen: { archivada: true } })?.codigo).toBe(
      "CLASE_DE_ORIGEN_ARCHIVADA",
    )
    expect(
      decidirVinculo({ ...todo, origenId: ORIGEN, origen: { archivada: false } })?.message,
    ).toBe("Esa clase ya recibe de otra clase: no puede ser clase de origen.")
  })

  it("VIVO-1E01d: quitar un vínculo que no existe da 404 VINCULO_NO_ENCONTRADO (VC-02); uno que existe, null", () => {
    expect(resumen(decidirQuitarVinculo(false))).toEqual({
      codigo: "VINCULO_NO_ENCONTRADO",
      estado: 404,
      mensaje: "Esta clase no recibe de ninguna clase de origen.",
    })
    expect(decidirQuitarVinculo(true)).toBeNull()
  })
})
