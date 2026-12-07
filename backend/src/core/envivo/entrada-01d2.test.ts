import { describe, expect, it } from "vitest"

import { conUrlDeSalida, cupoDeLaSesion } from "./entrada.js"

// ENVIVO-01d2a (§E-01d2.1; DH-30 a, con DH-57 a; §E-01d2.T, DH-60 a): el cupo de un aula es el tamaño
// de su grupo más 3 lugares para reentradas, con ENVIVO_CUPO_POR_SALA (de 2 a 300) como tope.

describe("VIVO-1D2A-01: cupoDeLaSesion", () => {
  it("VIVO-1D2A-01: con tope 27, un grupo de 0 da 3; de 12, 15; de 24, 27; de 40, 27 (el grupo más 3 lugares, con el tope; DH-60 a)", () => {
    expect(cupoDeLaSesion(0, 27)).toBe(3)
    expect(cupoDeLaSesion(12, 27)).toBe(15)
    expect(cupoDeLaSesion(24, 27)).toBe(27)
    expect(cupoDeLaSesion(40, 27)).toBe(27)
  })

  it("VIVO-1D2A-01: con tope 50, un grupo de 1 da 4; y el tope más chico que admite la configuración (2) se respeta: (3, 2) da 2", () => {
    expect(cupoDeLaSesion(1, 50)).toBe(4)
    expect(cupoDeLaSesion(3, 2)).toBe(2)
  })
})

describe("VIVO-1D2A-08: conUrlDeSalida", () => {
  it("VIVO-1D2A-08: con la URL configurada da { urlDeSalida }; con null o sin ella, un objeto sin la llave", () => {
    expect(conUrlDeSalida("http://127.0.0.1:5173/inicio")).toEqual({
      urlDeSalida: "http://127.0.0.1:5173/inicio",
    })
    for (const ausente of [null, undefined]) {
      const resultado = conUrlDeSalida(ausente)
      expect(resultado).toEqual({})
      expect("urlDeSalida" in resultado).toBe(false)
    }
  })
})
