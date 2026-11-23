import { describe, expect, it } from "vitest"

import { AppError } from "../errores.js"
import {
  decidirEntradaDeAsistente,
  exigirSesionAbierta,
  nombreEnElAula,
  rolEnElAula,
} from "./entrada.js"
import type { EstadoDeLaSala } from "./proveedor.js"

const ABIERTA_EN = new Date("2026-11-18T15:00:00.000Z")
const CREATE_TIME = "1763478000000"
const CUPO = 50

const NO_INICIADA_CLASE =
  "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos."
const NO_INICIADA_SALA = "La administración todavía no inicia esta sala. Inténtalo en unos minutos."

const errorDe = (fn: () => unknown): AppError => {
  try {
    fn()
  } catch (error) {
    if (error instanceof AppError) return error
    throw error
  }
  throw new Error("Se esperaba un AppError y la función no lanzó")
}

const estado = (parcial: Partial<EstadoDeLaSala>): EstadoDeLaSala => ({
  abierta: true,
  participantes: 0,
  moderadores: 0,
  createTime: CREATE_TIME,
  ...parcial,
})

describe("core/envivo/entrada (VIVO-1B05)", () => {
  it("VIVO-1B05 rol: maestro de la clase y admin moderan; el alumno asiste", () => {
    expect(rolEnElAula("maestro")).toBe("moderador")
    expect(rolEnElAula("admin")).toBe("moderador")
    expect(rolEnElAula("estudiante")).toBe("asistente")
  })

  it("VIVO-1B05 nombre: el admin entra como «Administración»; los demás, con su nombre", () => {
    expect(nombreEnElAula({ nombre: "Laura Pérez", rol: "admin" })).toBe("Administración")
    expect(nombreEnElAula({ nombre: "Laura Pérez", rol: "maestro" })).toBe("Laura Pérez")
    expect(nombreEnElAula({ nombre: "Ana Ruiz", rol: "estudiante" })).toBe("Ana Ruiz")
  })

  it("VIVO-1B05 (a): abiertaEn nulo ⇒ 409 no iniciada, también con el aula existente", () => {
    for (const sala of [estado({}), estado({ createTime: null, abierta: false })]) {
      const error = errorDe(() =>
        decidirEntradaDeAsistente({ abiertaEn: null, estado: sala, cupo: CUPO, tipo: "clase" }),
      )
      expect(error.codigo).toBe("CLASE_EN_VIVO_NO_INICIADA")
      expect(error.estado).toBe(409)
      expect(error.message).toBe(NO_INICIADA_CLASE)
    }
  })

  it("VIVO-1B05 (b): createTime nulo (el proveedor no conoce el aula) ⇒ 409 no iniciada", () => {
    const error = errorDe(() =>
      decidirEntradaDeAsistente({
        abiertaEn: ABIERTA_EN,
        estado: { abierta: false, participantes: 0, moderadores: 0, createTime: null },
        cupo: CUPO,
        tipo: "clase",
      }),
    )
    expect(error.codigo).toBe("CLASE_EN_VIVO_NO_INICIADA")
    expect(error.message).toBe(NO_INICIADA_CLASE)
  })

  it("VIVO-1B05 (c): aula creada sin nadie dentro ⇒ entra con ese createTime", () => {
    expect(
      decidirEntradaDeAsistente({
        abiertaEn: ABIERTA_EN,
        estado: { abierta: false, participantes: 0, moderadores: 0, createTime: CREATE_TIME },
        cupo: CUPO,
        tipo: "clase",
      }),
    ).toEqual({ createTime: CREATE_TIME })
  })

  it("VIVO-1B05 (d): 51 participantes con 1 moderador y cupo 50 ⇒ 409 SALA_LLENA", () => {
    const error = errorDe(() =>
      decidirEntradaDeAsistente({
        abiertaEn: ABIERTA_EN,
        estado: estado({ participantes: 51, moderadores: 1 }),
        cupo: CUPO,
        tipo: "clase",
      }),
    )
    expect(error.codigo).toBe("SALA_LLENA")
    expect(error.estado).toBe(409)
    expect(error.message).toBe("La clase en vivo está llena. Avisa a tu maestro.")
  })

  it("VIVO-1B05 (e): 50 participantes con 1 moderador ⇒ entra", () => {
    expect(
      decidirEntradaDeAsistente({
        abiertaEn: ABIERTA_EN,
        estado: estado({ participantes: 50, moderadores: 1 }),
        cupo: CUPO,
        tipo: "clase",
      }),
    ).toEqual({ createTime: CREATE_TIME })
  })

  it("VIVO-1B05 (f): 2 participantes con 5 moderadores cuenta cero asistentes ⇒ entra", () => {
    expect(
      decidirEntradaDeAsistente({
        abiertaEn: ABIERTA_EN,
        estado: estado({ participantes: 2, moderadores: 5 }),
        cupo: 1,
        tipo: "clase",
      }),
    ).toEqual({ createTime: CREATE_TIME })
  })

  it("VIVO-1B05 (g): con tipo «sala», los textos de la sala en (a), (b) y la sala llena", () => {
    const sinAbrir = errorDe(() =>
      decidirEntradaDeAsistente({ abiertaEn: null, estado: estado({}), cupo: CUPO, tipo: "sala" }),
    )
    expect(sinAbrir.codigo).toBe("CLASE_EN_VIVO_NO_INICIADA")
    expect(sinAbrir.message).toBe(NO_INICIADA_SALA)

    const sinAula = errorDe(() =>
      decidirEntradaDeAsistente({
        abiertaEn: ABIERTA_EN,
        estado: estado({ createTime: null, abierta: false }),
        cupo: CUPO,
        tipo: "sala",
      }),
    )
    expect(sinAula.message).toBe(NO_INICIADA_SALA)

    const llena = errorDe(() =>
      decidirEntradaDeAsistente({
        abiertaEn: ABIERTA_EN,
        estado: estado({ participantes: 50, moderadores: 0 }),
        cupo: CUPO,
        tipo: "sala",
      }),
    )
    expect(llena.codigo).toBe("SALA_LLENA")
    expect(llena.message).toBe("La sala está llena. Avisa a administración.")
  })

  it("VIVO-1B05 (h): exigirSesionAbierta, el paso 1 aparte, con el texto de la clase o de la sala", () => {
    expect(errorDe(() => exigirSesionAbierta(null, "clase")).message).toBe(NO_INICIADA_CLASE)
    expect(errorDe(() => exigirSesionAbierta(null, "sala")).message).toBe(NO_INICIADA_SALA)
    expect(errorDe(() => exigirSesionAbierta(null, "clase")).codigo).toBe(
      "CLASE_EN_VIVO_NO_INICIADA",
    )
    expect(() => exigirSesionAbierta(ABIERTA_EN, "clase")).not.toThrow()
  })
})
