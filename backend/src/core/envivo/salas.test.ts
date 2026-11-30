import { describe, expect, it } from "vitest"

import { AppError } from "../errores.js"
import {
  diferenciaDeInvitados,
  errorInvitadosNoValidos,
  errorSinAccesoALaSala,
  evaluarInvitacion,
  relacionConLaSala,
  rolEnLaSala,
  validarInvitados,
  vistaDeSala,
} from "./salas.js"
import {
  decidirCancelacion,
  decidirEdicion,
  errorSesionModificada,
  errorSesionNoEncontrada,
  errorSesionYaIniciada,
  motivoSinFilasAfectadas,
  validarSesion,
} from "./sesiones.js"

const AHORA = new Date("2026-11-23T15:00:00.000Z")
const DIA = 86_400_000
const ID = "11111111-1111-4111-8111-111111111111"
const OTRO = "22222222-2222-4222-8222-222222222222"

const errorDe = (fn: () => unknown): AppError => {
  try {
    fn()
  } catch (error) {
    if (error instanceof AppError) return error
    throw error
  }
  throw new Error("Se esperaba un AppError y la función no lanzó")
}

const TEXTOS_DE_LA_SALA = {
  noEncontrada: "Esa sala ya no existe.",
  yaIniciada: "Esta sala ya se abrió: no se puede cambiar ni borrar.",
  modificada: "Otra persona cambió esta sala. Revisa los datos y vuelve a guardar.",
  titulo: "Escribe el título de la sala",
  anticipacion: "La sala se puede programar hasta 366 días adelante.",
}

describe("core/envivo/salas · validarInvitados (VIVO-1C01)", () => {
  const base = { claseIds: [ID], usuarioIds: [OTRO], clasesValidas: 1, personasValidas: 1 }

  it("VIVO-1C01a: con todas las clases activas y las personas válidas, no lanza", () => {
    expect(() => validarInvitados(base)).not.toThrow()
    expect(() => validarInvitados({ ...base, usuarioIds: [], personasValidas: 0 })).not.toThrow()
    expect(() => validarInvitados({ ...base, claseIds: [], clasesValidas: 0 })).not.toThrow()
  })

  it("VIVO-1C01b: sin invitados, con 51 clases, con 201 personas o con repetidos ⇒ 400 VALIDACION", () => {
    const muchas = (n: number) =>
      Array.from({ length: n }, (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`)
    const casos = [
      { claseIds: [], usuarioIds: [], clasesValidas: 0, personasValidas: 0 },
      { claseIds: muchas(51), usuarioIds: [], clasesValidas: 51, personasValidas: 0 },
      { claseIds: [], usuarioIds: muchas(201), clasesValidas: 0, personasValidas: 201 },
      { claseIds: [ID, ID], usuarioIds: [], clasesValidas: 1, personasValidas: 0 },
      {
        claseIds: [],
        usuarioIds: [OTRO, OTRO.toUpperCase()],
        clasesValidas: 0,
        personasValidas: 1,
      },
    ]
    for (const caso of casos) {
      const error = errorDe(() => validarInvitados(caso))
      expect(error.codigo, JSON.stringify(caso).slice(0, 80)).toBe("VALIDACION")
      expect(error.estado).toBe(400)
    }
    expect(() =>
      validarInvitados({
        claseIds: muchas(50),
        usuarioIds: muchas(200),
        clasesValidas: 50,
        personasValidas: 200,
      }),
    ).not.toThrow()
  })

  it("VIVO-1C01c: una clase archivada o inexistente, o una persona inactiva o admin (cuentas menores) ⇒ 400 «Hay una clase o una persona que ya no se puede invitar.»", () => {
    for (const caso of [
      { ...base, clasesValidas: 0 },
      { ...base, personasValidas: 0 },
    ]) {
      const error = errorDe(() => validarInvitados(caso))
      expect(error.codigo).toBe("VALIDACION")
      expect(error.message).toBe("Hay una clase o una persona que ya no se puede invitar.")
    }
    expect(errorInvitadosNoValidos().message).toBe(
      "Hay una clase o una persona que ya no se puede invitar.",
    )
  })
})

describe("core/envivo/salas · evaluarInvitacion y la relación (VIVO-1C01)", () => {
  it("VIVO-1C01d: sala inexistente (datos null) ⇒ 403 SIN_ACCESO_A_LA_SALA para todos, también el admin", () => {
    for (const rol of ["estudiante", "maestro", "admin"] as const) {
      const error = evaluarInvitacion({ rol }, null, true)
      expect(error?.codigo, rol).toBe("SIN_ACCESO_A_LA_SALA")
      expect(error?.estado).toBe(403)
      expect(error?.message).toBe("No tienes acceso a esta sala.")
    }
  })

  it("VIVO-1C01e: invitado (directo o por una clase activa, como alumno o como maestro) ⇒ pasa; no invitado ⇒ 403", () => {
    for (const rol of ["estudiante", "maestro"] as const) {
      expect(evaluarInvitacion({ rol }, { invitado: true }, false), rol).toBeNull()
      expect(evaluarInvitacion({ rol }, { invitado: true }, true), rol).toBeNull()
      expect(evaluarInvitacion({ rol }, { invitado: false }, true)?.codigo, rol).toBe(
        "SIN_ACCESO_A_LA_SALA",
      )
    }
  })

  it("VIVO-1C01f: el admin pasa en toda sala que exista solo si la ruta lo nombra en roles", () => {
    expect(evaluarInvitacion({ rol: "admin" }, { invitado: false }, true)).toBeNull()
    expect(evaluarInvitacion({ rol: "admin" }, { invitado: false }, false)?.codigo).toBe(
      "SIN_ACCESO_A_LA_SALA",
    )
    expect(evaluarInvitacion({ rol: "admin" }, { invitado: true }, false)?.codigo).toBe(
      "SIN_ACCESO_A_LA_SALA",
    )
    expect(errorSinAccesoALaSala().codigo).toBe("SIN_ACCESO_A_LA_SALA")
  })

  it("VIVO-1C01g: la relación y el rol en el aula: el admin modera; el invitado asiste", () => {
    expect(relacionConLaSala({ rol: "admin" })).toBe("admin")
    expect(relacionConLaSala({ rol: "maestro" })).toBe("invitado")
    expect(relacionConLaSala({ rol: "estudiante" })).toBe("invitado")
    expect(rolEnLaSala("admin")).toBe("moderador")
    expect(rolEnLaSala("invitado")).toBe("asistente")
  })
})

describe("core/envivo/salas · vistaDeSala (VIVO-1C08)", () => {
  it("VIVO-1C08a: la sala lleva la versión e invitados con nombre y rol, sin correo; puedeGestionar es falso si ya se abrió", () => {
    const fila = {
      id: ID,
      titulo: "Junta",
      inicio: new Date("2026-11-24T16:00:00.000Z"),
      duracionMinutos: 60,
      abiertaEn: null as Date | null,
      version: 2,
      clases: [{ id: OTRO, nombre: "Álgebra" }],
      personas: [{ id: ID, nombre: "Ana", rol: "maestro" as const }],
    }
    expect(vistaDeSala(fila)).toEqual({
      id: ID,
      titulo: "Junta",
      inicio: "2026-11-24T16:00:00.000Z",
      duracionMinutos: 60,
      abierta: false,
      puedeGestionar: true,
      puedeIniciar: true,
      version: 2,
      invitados: {
        clases: [{ id: OTRO, nombre: "Álgebra" }],
        personas: [{ id: ID, nombre: "Ana", rol: "maestro" }],
      },
    })
    const abierta = vistaDeSala({ ...fila, abiertaEn: AHORA })
    expect(abierta.abierta).toBe(true)
    expect(abierta.puedeGestionar).toBe(false)
  })
})

describe("core/envivo/sesiones con tipo «sala» (VIVO-1C33)", () => {
  it("VIVO-1C33a: los textos de la sala en los errores, decidirEdicion, decidirCancelacion y motivoSinFilasAfectadas", () => {
    expect(errorSesionNoEncontrada("sala").message).toBe(TEXTOS_DE_LA_SALA.noEncontrada)
    expect(errorSesionNoEncontrada("sala").codigo).toBe("SESION_NO_ENCONTRADA")
    expect(errorSesionYaIniciada("sala").message).toBe(TEXTOS_DE_LA_SALA.yaIniciada)
    expect(errorSesionModificada("sala").message).toBe(TEXTOS_DE_LA_SALA.modificada)
    expect(
      errorDe(() =>
        decidirEdicion({ abiertaEn: AHORA, versionGuardada: 1, versionEnviada: 1, tipo: "sala" }),
      ).message,
    ).toBe(TEXTOS_DE_LA_SALA.yaIniciada)
    expect(
      errorDe(() =>
        decidirEdicion({ abiertaEn: null, versionGuardada: 2, versionEnviada: 1, tipo: "sala" }),
      ).message,
    ).toBe(TEXTOS_DE_LA_SALA.modificada)
    expect(errorDe(() => decidirCancelacion({ abiertaEn: AHORA, tipo: "sala" })).message).toBe(
      TEXTOS_DE_LA_SALA.yaIniciada,
    )
    expect(motivoSinFilasAfectadas(null, "sala").message).toBe(TEXTOS_DE_LA_SALA.noEncontrada)
    expect(motivoSinFilasAfectadas({ abiertaEn: AHORA }, "sala").message).toBe(
      TEXTOS_DE_LA_SALA.yaIniciada,
    )
    expect(motivoSinFilasAfectadas({ abiertaEn: null }, "sala").message).toBe(
      TEXTOS_DE_LA_SALA.modificada,
    )
  })

  it("VIVO-1C33b: validarSesion con tipo «sala»: el título y el límite de 366 días dicen «sala»", () => {
    const valida = {
      titulo: "Junta",
      inicio: new Date(AHORA.getTime() + DIA),
      duracionMinutos: 60,
      ahora: AHORA,
      tipo: "sala" as const,
    }
    expect(errorDe(() => validarSesion({ ...valida, titulo: "  " })).message).toBe(
      TEXTOS_DE_LA_SALA.titulo,
    )
    expect(
      errorDe(() => validarSesion({ ...valida, inicio: new Date(AHORA.getTime() + 367 * DIA) }))
        .message,
    ).toBe(TEXTOS_DE_LA_SALA.anticipacion)
    expect(validarSesion(valida).titulo).toBe("Junta")
  })

  it("VIVO-1C33c: con tipo omitido, los textos de 01b (la clase en vivo)", () => {
    expect(errorSesionNoEncontrada().message).toBe("Esa clase en vivo ya no existe.")
    expect(errorSesionYaIniciada().message).toBe(
      "Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.",
    )
    expect(errorSesionModificada().message).toBe(
      "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.",
    )
    expect(motivoSinFilasAfectadas(null).message).toBe("Esa clase en vivo ya no existe.")
    expect(
      errorDe(() => validarSesion({ titulo: "", inicio: null, duracionMinutos: 60, ahora: AHORA }))
        .message,
    ).toBe("Escribe el título de la clase en vivo")
    expect(
      errorDe(() =>
        validarSesion({
          titulo: "Repaso",
          inicio: new Date(AHORA.getTime() + 367 * DIA),
          duracionMinutos: 60,
          ahora: AHORA,
        }),
      ).message,
    ).toBe("La clase en vivo se puede programar hasta 366 días adelante.")
  })
})

describe("core/envivo/salas · diferenciaDeInvitados (T-10)", () => {
  const C1 = "11111111-1111-4111-8111-111111111111"
  const C2 = "22222222-2222-4222-8222-222222222222"
  const P1 = "33333333-3333-4333-8333-333333333333"
  const P2 = "44444444-4444-4444-8444-444444444444"
  const actuales = [
    { id: "i-c1", claseId: C1, usuarioId: null },
    { id: "i-p1", claseId: null, usuarioId: P1 },
  ]

  it("VIVO-1C36g: entran solo las nuevas; salen solo las que ya no están (por id); las que se conservan no aparecen en ninguna de las dos", () => {
    expect(diferenciaDeInvitados(actuales, { claseIds: [C1, C2], usuarioIds: [P2] })).toEqual({
      entran: { claseIds: [C2], usuarioIds: [P2] },
      salen: ["i-p1"],
    })
    expect(diferenciaDeInvitados(actuales, { claseIds: [C1], usuarioIds: [P1] })).toEqual({
      entran: { claseIds: [], usuarioIds: [] },
      salen: [],
    })
    expect(diferenciaDeInvitados([], { claseIds: [C1], usuarioIds: [] })).toEqual({
      entran: { claseIds: [C1], usuarioIds: [] },
      salen: [],
    })
    expect(diferenciaDeInvitados(actuales, { claseIds: [], usuarioIds: [P2] })).toEqual({
      entran: { claseIds: [], usuarioIds: [P2] },
      salen: ["i-c1", "i-p1"],
    })
  })
})
