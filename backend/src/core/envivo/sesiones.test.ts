import { describe, expect, it } from "vitest"

import { AppError } from "../errores.js"
import {
  comprobarPosicionDelCursor,
  cursorDeSesiones,
  decidirCancelacion,
  decidirEdicion,
  MINUTOS_ANTES_DEL_AVISO,
  momentoDelAviso,
  motivoSinFilasAfectadas,
  terminaEn,
  validarSesion,
  vistaDeSesion,
} from "./sesiones.js"

const AHORA = new Date("2026-11-18T15:00:00.000Z")
const MINUTO = 60_000
const DIA = 86_400_000
const ID = "11111111-1111-4111-8111-111111111111"

const errorDe = (fn: () => unknown): AppError => {
  try {
    fn()
  } catch (error) {
    if (error instanceof AppError) return error
    throw error
  }
  throw new Error("Se esperaba un AppError y la función no lanzó")
}

const valida = {
  titulo: "Repaso de la unidad 2",
  inicio: new Date(AHORA.getTime() + 2 * 60 * MINUTO),
  duracionMinutos: 60,
  ahora: AHORA,
}

describe("core/envivo/sesiones · validarSesion (VIVO-1B02)", () => {
  it("VIVO-1B02a: una sesión válida devuelve el título recortado, el inicio, la duración y termina_en", () => {
    const resultado = validarSesion({ ...valida, titulo: "  Repaso  " })
    expect(resultado).toEqual({
      titulo: "Repaso",
      inicio: valida.inicio,
      duracionMinutos: 60,
      terminaEn: new Date(valida.inicio.getTime() + 60 * MINUTO),
    })
  })

  it("VIVO-1B02b: título vacío, de solo invisibles o de 121 caracteres ⇒ 400 VALIDACION", () => {
    for (const titulo of ["", "   ", "​⠀‍", "a".repeat(121)]) {
      const error = errorDe(() => validarSesion({ ...valida, titulo }))
      expect(error.codigo, JSON.stringify(titulo)).toBe("VALIDACION")
      expect(error.estado).toBe(400)
    }
    expect(errorDe(() => validarSesion({ ...valida, titulo: "" })).message).toBe(
      "Escribe el título de la clase en vivo",
    )
    expect(validarSesion({ ...valida, titulo: "a".repeat(120) }).titulo).toHaveLength(120)
  })

  it("VIVO-1B02c: inicio pasado ⇒ 400 «La fecha y hora deben ser futuras.»; justo ahora pasa", () => {
    const error = errorDe(() => validarSesion({ ...valida, inicio: new Date(AHORA.getTime() - 1) }))
    expect(error.codigo).toBe("VALIDACION")
    expect(error.message).toBe("La fecha y hora deben ser futuras.")
    expect(validarSesion({ ...valida, inicio: new Date(AHORA.getTime()) }).inicio).toEqual(AHORA)
  })

  it("VIVO-1B02d: inicio null es «ahora» (Iniciar ahora)", () => {
    const resultado = validarSesion({ ...valida, inicio: null })
    expect(resultado.inicio).toEqual(AHORA)
    expect(resultado.inicio).not.toBe(AHORA)
    expect(resultado.terminaEn).toEqual(new Date(AHORA.getTime() + 60 * MINUTO))
  })

  it("VIVO-1B02e: hasta 366 días adelante; a 367 días ⇒ 400", () => {
    expect(
      validarSesion({ ...valida, inicio: new Date(AHORA.getTime() + 366 * DIA) }).inicio,
    ).toEqual(new Date(AHORA.getTime() + 366 * DIA))
    const error = errorDe(() =>
      validarSesion({ ...valida, inicio: new Date(AHORA.getTime() + 367 * DIA) }),
    )
    expect(error.codigo).toBe("VALIDACION")
    expect(error.estado).toBe(400)
  })

  it("VIVO-1B02f: duración 14 y 301 ⇒ 400; 15 y 300 pasan; un decimal ⇒ 400", () => {
    for (const duracionMinutos of [14, 301, 59.5]) {
      const error = errorDe(() => validarSesion({ ...valida, duracionMinutos }))
      expect(error.codigo, String(duracionMinutos)).toBe("VALIDACION")
      expect(error.message).toBe("La duración debe ser de 15 a 300 minutos")
    }
    expect(validarSesion({ ...valida, duracionMinutos: 15 }).duracionMinutos).toBe(15)
    expect(validarSesion({ ...valida, duracionMinutos: 300 }).duracionMinutos).toBe(300)
  })

  it("VIVO-1B02g: terminaEn suma la duración en minutos al inicio", () => {
    const inicio = new Date("2026-11-20T23:30:00.000Z")
    expect(terminaEn(inicio, 45)).toEqual(new Date("2026-11-21T00:15:00.000Z"))
  })
})

describe("core/envivo/sesiones · momentoDelAviso (VIVO-1B03)", () => {
  it("VIVO-1B03a: a 2 horas, inicio − 15 min", () => {
    const inicio = new Date(AHORA.getTime() + 2 * 60 * MINUTO)
    expect(MINUTOS_ANTES_DEL_AVISO).toBe(15)
    expect(momentoDelAviso(inicio, AHORA)).toEqual(new Date(inicio.getTime() - 15 * MINUTO))
  })

  it("VIVO-1B03b: a 10 minutos (o ya empezada), ahora; nunca antes de ahora", () => {
    expect(momentoDelAviso(new Date(AHORA.getTime() + 10 * MINUTO), AHORA)).toEqual(AHORA)
    expect(momentoDelAviso(AHORA, AHORA)).toEqual(AHORA)
    expect(momentoDelAviso(new Date(AHORA.getTime() + 15 * MINUTO), AHORA)).toEqual(AHORA)
  })
})

describe("core/envivo/sesiones · decidirEdicion y decidirCancelacion (VIVO-1B04)", () => {
  it("VIVO-1B04a: versión distinta ⇒ 409 SESION_MODIFICADA", () => {
    const error = errorDe(() =>
      decidirEdicion({ abiertaEn: null, versionGuardada: 3, versionEnviada: 2 }),
    )
    expect(error.codigo).toBe("SESION_MODIFICADA")
    expect(error.estado).toBe(409)
    expect(error.message).toBe(
      "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.",
    )
  })

  it("VIVO-1B04b: abierta ⇒ 409 SESION_YA_INICIADA (también con la versión distinta)", () => {
    for (const versionEnviada of [3, 2]) {
      const error = errorDe(() =>
        decidirEdicion({ abiertaEn: AHORA, versionGuardada: 3, versionEnviada }),
      )
      expect(error.codigo).toBe("SESION_YA_INICIADA")
      expect(error.estado).toBe(409)
      expect(error.message).toBe(
        "Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.",
      )
    }
  })

  it("VIVO-1B04c: sin abrir y con la misma versión, no lanza", () => {
    expect(() =>
      decidirEdicion({ abiertaEn: null, versionGuardada: 3, versionEnviada: 3 }),
    ).not.toThrow()
  })

  it("VIVO-1B04d: cancelar una abierta ⇒ 409 SESION_YA_INICIADA; sin abrir, no lanza", () => {
    expect(errorDe(() => decidirCancelacion({ abiertaEn: AHORA })).codigo).toBe(
      "SESION_YA_INICIADA",
    )
    expect(() => decidirCancelacion({ abiertaEn: null })).not.toThrow()
  })
})

describe("core/envivo/sesiones · cursor con posición (VIVO-1B10, parte pura)", () => {
  it("VIVO-1B10a: sin cursor ni posición ⇒ null; los dos ⇒ el par", () => {
    expect(cursorDeSesiones(undefined, undefined)).toBeNull()
    expect(cursorDeSesiones(ID, "2026-11-18T15:00:00.000Z")).toEqual({
      id: ID,
      inicio: "2026-11-18T15:00:00.000Z",
    })
  })

  it("VIVO-1B10b: cursor sin posición o posición sin cursor ⇒ 400 «cursor: no es válido»", () => {
    for (const [cursor, inicio] of [
      [ID, undefined],
      [undefined, "2026-11-18T15:00:00.000Z"],
    ] as const) {
      const error = errorDe(() => cursorDeSesiones(cursor, inicio))
      expect(error.codigo).toBe("VALIDACION")
      expect(error.estado).toBe(400)
      expect(error.message).toBe("cursor: no es válido")
    }
  })

  it("VIVO-1B10c: fila ajena (null), posición distinta u otro formato ISO ⇒ 400; la misma pasa", () => {
    const inicio = new Date("2026-11-19T15:00:00.000Z")
    const fila = { inicio, terminaEn: new Date(inicio.getTime() + 60 * MINUTO) }
    const lista = (cursorInicio: string) => ({
      cursorInicio,
      momento: "proximas" as const,
      ahora: AHORA,
    })
    expect(
      errorDe(() => comprobarPosicionDelCursor(null, lista(inicio.toISOString()))).message,
    ).toBe("cursor: no es válido")
    expect(
      errorDe(() => comprobarPosicionDelCursor(fila, lista("2026-11-19T15:00:01.000Z"))).codigo,
    ).toBe("VALIDACION")
    expect(
      errorDe(() => comprobarPosicionDelCursor(fila, lista("2026-11-19T15:00:00.000+00:00")))
        .codigo,
    ).toBe("VALIDACION")
    expect(comprobarPosicionDelCursor(fila, lista(inicio.toISOString()))).toBe(fila)
  })

  it("VIVO-1B10g: la fila del cursor debe cumplir el filtro del momento (T-08): una próxima no sirve en pasadas ni una pasada en próximas; termina_en igual a ahora es próxima", () => {
    const proxima = {
      inicio: new Date(AHORA.getTime() - 10 * MINUTO),
      terminaEn: new Date(AHORA.getTime() + 50 * MINUTO),
    }
    const pasada = {
      inicio: new Date(AHORA.getTime() - 61 * MINUTO),
      terminaEn: new Date(AHORA.getTime() - MINUTO),
    }
    const enElBorde = {
      inicio: new Date(AHORA.getTime() - 60 * MINUTO),
      terminaEn: new Date(AHORA.getTime()),
    }
    const con = (fila: { inicio: Date; terminaEn: Date }, momento: "proximas" | "pasadas") => () =>
      comprobarPosicionDelCursor(fila, {
        cursorInicio: fila.inicio.toISOString(),
        momento,
        ahora: AHORA,
      })
    expect(errorDe(con(proxima, "pasadas")).message).toBe("cursor: no es válido")
    expect(errorDe(con(pasada, "proximas")).message).toBe("cursor: no es válido")
    expect(errorDe(con(enElBorde, "pasadas")).codigo).toBe("VALIDACION")
    expect(con(proxima, "proximas")()).toBe(proxima)
    expect(con(enElBorde, "proximas")()).toBe(enElBorde)
    expect(con(pasada, "pasadas")()).toBe(pasada)
  })
})

describe("core/envivo/sesiones · motivoSinFilasAfectadas (T-09)", () => {
  it("VIVO-1B04e: una escritura que no tocó filas se explica con la fila releída: no existe ⇒ 404; abierta ⇒ 409 SESION_YA_INICIADA (antes que la versión); sin abrir ⇒ 409 SESION_MODIFICADA", () => {
    const noExiste = motivoSinFilasAfectadas(null)
    expect(noExiste.codigo).toBe("SESION_NO_ENCONTRADA")
    expect(noExiste.estado).toBe(404)
    const abierta = motivoSinFilasAfectadas({ abiertaEn: AHORA })
    expect(abierta.codigo).toBe("SESION_YA_INICIADA")
    expect(abierta.estado).toBe(409)
    const cambiada = motivoSinFilasAfectadas({ abiertaEn: null })
    expect(cambiada.codigo).toBe("SESION_MODIFICADA")
    expect(cambiada.estado).toBe(409)
  })
})

describe("core/envivo/sesiones · vistaDeSesion (VIVO-1B10, parte pura)", () => {
  const fila = {
    id: ID,
    titulo: "Repaso",
    inicio: new Date("2026-11-19T16:00:00.000Z"),
    duracionMinutos: 60,
    abiertaEn: null as Date | null,
    version: 2,
  }

  it("VIVO-1B10d: maestro y admin gestionan e inician y reciben la versión", () => {
    for (const relacion of ["maestro", "admin"] as const) {
      expect(vistaDeSesion(fila, relacion)).toEqual({
        id: ID,
        titulo: "Repaso",
        inicio: "2026-11-19T16:00:00.000Z",
        duracionMinutos: 60,
        abierta: false,
        puedeGestionar: true,
        puedeIniciar: true,
        version: 2,
      })
    }
  })

  it("VIVO-1B10e: una abierta ya no se gestiona, pero se inicia", () => {
    const vista = vistaDeSesion({ ...fila, abiertaEn: AHORA }, "maestro")
    expect(vista.abierta).toBe(true)
    expect(vista.puedeGestionar).toBe(false)
    expect(vista.puedeIniciar).toBe(true)
  })

  it("VIVO-1B10f: el alumno no recibe la versión y sus permisos son falsos", () => {
    const vista = vistaDeSesion({ ...fila, abiertaEn: AHORA }, "estudiante")
    expect(vista).toEqual({
      id: ID,
      titulo: "Repaso",
      inicio: "2026-11-19T16:00:00.000Z",
      duracionMinutos: 60,
      abierta: true,
      puedeGestionar: false,
      puedeIniciar: false,
    })
    expect(Object.hasOwn(vista, "version")).toBe(false)
  })
})
