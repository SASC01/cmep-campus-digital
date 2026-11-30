// ENVIVO-01g1 (§E7.1, §E7.5, §E7.7): la traducción de la entrada desde «Próximas clases en vivo» por
// tipo (VIVO-1G11), el estado del bloque, la ruta de cada entrada, lo que subió a components/en-vivo y la
// revisión estática de lo compartido (VIVO-1G15).
import { describe, expect, it } from "vitest"

import { TEXTOS_DE_LA_CLASE } from "@/components/clase/data"
import { MENSAJES_DE_LA_ENTRADA, TEXTOS_DE_LA_ENTRADA } from "@/components/en-vivo/data"
import * as compartido from "@/components/en-vivo/lib"
import {
  ENTRADAS_FUERA_DE_CONTRATO,
  RESTOS_SIN_TEXTO_VISIBLE,
} from "@/lib/errores-de-api-fuera-de-contrato"
import { ApiError } from "@/services/apiClient"

import {
  estadoDeProximas,
  mensajeDeEntradaDesdeProximas,
  renuevaProximas,
  rutaDeEntradaDeProxima,
} from "./lib"

const T29 = "No pudimos abrir el aula. Inténtalo de nuevo."
const DE_CLASE: Record<string, string> = {
  CLASE_EN_VIVO_NO_INICIADA:
    "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.",
  SALA_LLENA: "La clase en vivo está llena. Avisa a tu maestro.",
  ENVIVO_NO_DISPONIBLE:
    "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos.",
  SESION_NO_ENCONTRADA: "Esa clase en vivo ya no existe.",
  CLASE_ARCHIVADA: "Esta clase está archivada: solo se puede consultar.",
  SIN_ACCESO_A_LA_CLASE: "No tienes acceso a esta clase.",
}
const DE_SALA: Record<string, string> = {
  CLASE_EN_VIVO_NO_INICIADA:
    "La administración todavía no inicia esta sala. Inténtalo en unos minutos.",
  SALA_LLENA: "La sala está llena. Avisa a administración.",
  ENVIVO_NO_DISPONIBLE:
    "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos.",
  SESION_NO_ENCONTRADA: "Esa sala ya no existe.",
  SIN_ACCESO_A_LA_SALA: "No tienes acceso a esta sala.",
}

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const SESION_ID = "5a5b3c4d-1c1f-4b8e-9a1e-000000000001"
const SALA_ID = "6a6b3c4d-1c1f-4b8e-9a1e-000000000001"
const validacion = (mensaje: string) => new ApiError("VALIDACION", mensaje, 400)
const proxima = (tipo: "clase" | "sala") => ({
  id: tipo === "clase" ? SESION_ID : SALA_ID,
  tipo,
  titulo: "Repaso",
  inicio: "2026-12-01T18:00:00.000Z",
  duracionMinutos: 60,
  clase: tipo === "clase" ? { id: CLASE_ID, nombre: "Historia" } : null,
})

describe("VIVO-1G11 · la traducción de la entrada desde «Próximas»", () => {
  it.each([
    ["clase", DE_CLASE],
    ["sala", DE_SALA],
  ] as const)(
    "VIVO-1G11 (a, %s): cada código da su texto fijo aunque el servidor mande otro o nada visible; otro error, el genérico T-29",
    (tipo, textos) => {
      for (const [codigo, texto] of Object.entries(textos)) {
        expect(mensajeDeEntradaDesdeProximas(new ApiError(codigo, "Otro texto.", 409), tipo)).toBe(
          texto,
        )
        for (const resto of RESTOS_SIN_TEXTO_VISIBLE) {
          expect(mensajeDeEntradaDesdeProximas(new ApiError(codigo, resto, 409), tipo)).toBe(texto)
        }
      }
      expect(mensajeDeEntradaDesdeProximas(new ApiError("ERROR_INTERNO", "x", 500), tipo)).toBe(T29)
      expect(mensajeDeEntradaDesdeProximas(new ApiError("SIN_CONEXION", "x", 0), tipo)).toBe(T29)
      expect(mensajeDeEntradaDesdeProximas(new TypeError("Failed to fetch"), tipo)).toBe(T29)
      expect(
        mensajeDeEntradaDesdeProximas(new ApiError("OTRO", "Texto del servidor", 409), tipo),
      ).toBe(T29)
    },
  )

  it("VIVO-1G11 (b): los textos de una sala no se cruzan con los de una clase", () => {
    expect(
      mensajeDeEntradaDesdeProximas(new ApiError("SIN_ACCESO_A_LA_SALA", "x", 403), "clase"),
    ).toBe(T29)
    expect(mensajeDeEntradaDesdeProximas(new ApiError("CLASE_ARCHIVADA", "x", 409), "sala")).toBe(
      T29,
    )
  })

  it.each(["clase", "sala"] as const)(
    "VIVO-1G11 (c, %s): recorre ENTRADAS_FUERA_DE_CONTRATO; los VALIDACION de los ids dan su texto fijo",
    (tipo) => {
      expect(ENTRADAS_FUERA_DE_CONTRATO.length).toBeGreaterThan(50)
      for (const entrada of ENTRADAS_FUERA_DE_CONTRATO) {
        expect(
          mensajeDeEntradaDesdeProximas(validacion(entrada.mensaje), tipo),
          entrada.mensaje,
        ).toBe(entrada.resto ?? T29)
      }
      if (tipo === "clase") {
        expect(
          mensajeDeEntradaDesdeProximas(
            validacion("sesionEnVivoId: debe ser un identificador válido"),
            tipo,
          ),
        ).toBe(DE_CLASE.SESION_NO_ENCONTRADA)
        expect(
          mensajeDeEntradaDesdeProximas(
            validacion("claseId: debe ser un identificador válido"),
            tipo,
          ),
        ).toBe(TEXTOS_DE_LA_CLASE.sinAcceso)
        return
      }
      expect(
        mensajeDeEntradaDesdeProximas(validacion("salaId: debe ser un identificador válido"), tipo),
      ).toBe(DE_SALA.SESION_NO_ENCONTRADA)
    },
  )

  it("VIVO-1G11 (d): null solo ante los tres códigos que redirigen", () => {
    for (const tipo of ["clase", "sala"] as const) {
      for (const codigo of [
        "ACCESO_RESTRINGIDO",
        "CAMBIO_DE_CONTRASENA_REQUERIDO",
        "NO_AUTENTICADO",
      ]) {
        expect(mensajeDeEntradaDesdeProximas(new ApiError(codigo, "x", 403), tipo)).toBeNull()
      }
      expect(
        mensajeDeEntradaDesdeProximas(new ApiError("ROL_NO_PERMITIDO", "x", 403), tipo),
      ).not.toBeNull()
    }
  })

  it("VIVO-1G11 (e): renuevaProximas ante la sesión inexistente, la clase archivada y la falta de acceso; no ante el resto", () => {
    for (const codigo of [
      "SESION_NO_ENCONTRADA",
      "CLASE_ARCHIVADA",
      "SIN_ACCESO_A_LA_CLASE",
      "SIN_ACCESO_A_LA_SALA",
    ]) {
      expect(renuevaProximas(new ApiError(codigo, "x", 404))).toBe(true)
    }
    for (const error of [
      new ApiError("CLASE_EN_VIVO_NO_INICIADA", "x", 409),
      new ApiError("SALA_LLENA", "x", 409),
      new ApiError("SIN_CONEXION", "x", 0),
      new TypeError("x"),
    ]) {
      expect(renuevaProximas(error)).toBe(false)
    }
  })

  it("VIVO-1G11 (f): estadoDeProximas por cada combinación", () => {
    const conFilas = { proximas: [proxima("clase")] }
    const vacia = { proximas: [] }
    const red = new ApiError("SIN_CONEXION", "x", 0)
    expect(estadoDeProximas({ data: undefined, isError: false, error: null })).toBe("nada")
    expect(estadoDeProximas({ data: vacia, isError: false, error: null })).toBe("nada")
    expect(estadoDeProximas({ data: conFilas, isError: false, error: null })).toBe("datos")
    expect(estadoDeProximas({ data: undefined, isError: true, error: red })).toBe("error")
    expect(
      estadoDeProximas({ data: undefined, isError: true, error: new ApiError("X", "x", 500) }),
    ).toBe("error")
    expect(estadoDeProximas({ data: conFilas, isError: true, error: red })).toBe("datos")
    expect(
      estadoDeProximas({
        data: conFilas,
        isError: true,
        error: new ApiError("ERROR_INTERNO", "x", 502),
      }),
    ).toBe("datos")
    expect(estadoDeProximas({ data: conFilas, isError: true, error: new TypeError("x") })).toBe(
      "datos",
    )
    for (const error of [
      new ApiError("ROL_NO_PERMITIDO", "x", 403),
      new ApiError("NO_ENCONTRADO", "x", 404),
      new ApiError("DEMASIADAS_SOLICITUDES", "x", 429),
    ]) {
      expect(estadoDeProximas({ data: conFilas, isError: true, error })).toBe("error")
    }
    for (const codigo of [
      "ACCESO_RESTRINGIDO",
      "CAMBIO_DE_CONTRASENA_REQUERIDO",
      "NO_AUTENTICADO",
    ]) {
      expect(
        estadoDeProximas({ data: undefined, isError: true, error: new ApiError(codigo, "x", 403) }),
      ).toBe("nada")
    }
  })

  it("VIVO-1G11 (f2, T-40): con filas, un código que redirige conserva las filas; sin filas, nada; nunca el error", () => {
    const conFilas = { proximas: [proxima("clase")] }
    const vacia = { proximas: [] }
    for (const codigo of [
      "ACCESO_RESTRINGIDO",
      "CAMBIO_DE_CONTRASENA_REQUERIDO",
      "NO_AUTENTICADO",
    ]) {
      const error = new ApiError(codigo, "x", codigo === "NO_AUTENTICADO" ? 401 : 403)
      expect(estadoDeProximas({ data: conFilas, isError: true, error })).toBe("datos")
      expect(estadoDeProximas({ data: vacia, isError: true, error })).toBe("nada")
      expect(estadoDeProximas({ data: undefined, isError: true, error })).toBe("nada")
    }
  })

  it("VIVO-1G11 (g): rutaDeEntradaDeProxima por tipo", () => {
    expect(rutaDeEntradaDeProxima(proxima("clase"))).toBe(
      `/api/clases/${CLASE_ID}/sesiones-en-vivo/${SESION_ID}/entrada`,
    )
    expect(rutaDeEntradaDeProxima(proxima("sala"))).toBe(`/api/envivo/salas/${SALA_ID}/entrada`)
  })

  it("VIVO-1G11 (h): las funciones movidas son la misma desde components/en-vivo/lib y desde features/envivo/lib, y los textos de features/envivo/data.ts no cambian", async () => {
    // Importación dinámica: un módulo no importa de otro (regla 9), tampoco en sus pruebas estáticas.
    const envivoLib = await import("@/features/envivo/lib")
    const envivoData = await import("@/features/envivo/data")
    expect(envivoLib.esHoy).toBe(compartido.esHoy)
    expect(envivoLib.textoDeLaInsignia).toBe(compartido.textoDeLaInsignia)
    expect(envivoLib.textoDeFechaDeLaSesion).toBe(compartido.textoDeFechaDeLaSesion)
    expect(envivoLib.rutaDeEntradaDeSesion).toBe(compartido.rutaDeEntradaDeSesion)
    expect(compartido.rutaDeEntradaDeSesion(CLASE_ID, SESION_ID)).toBe(
      `/api/clases/${CLASE_ID}/sesiones-en-vivo/${SESION_ID}/entrada`,
    )
    expect(compartido.rutaDeEntradaDeSala(SALA_ID)).toBe(`/api/envivo/salas/${SALA_ID}/entrada`)
    const { TEXTOS_EN_VIVO, GENERICOS_POR_ACCION, TRADUCCION_DE_ERRORES_EN_VIVO } = envivoData
    expect(TEXTOS_EN_VIVO.entrar).toBe("Entrar")
    expect(TEXTOS_EN_VIVO.iniciar).toBe("Iniciar")
    expect(TEXTOS_EN_VIVO.entrarOculto("Repaso")).toBe("a Repaso")
    expect(TEXTOS_EN_VIVO.insignia("18:00")).toBe("En vivo hoy · 18:00")
    expect(TEXTOS_EN_VIVO.fechaYHora("hoy", "18:00")).toBe("hoy, 18:00")
    expect(GENERICOS_POR_ACCION.entrar).toBe(T29)
    expect(TEXTOS_DE_LA_ENTRADA.generico).toBe(T29)
    for (const [codigo, texto] of Object.entries(DE_CLASE)) {
      expect(TRADUCCION_DE_ERRORES_EN_VIVO.mensajesPorCodigo[codigo]).toBe(texto)
      expect(MENSAJES_DE_LA_ENTRADA.clase.mensajesPorCodigo[codigo]).toBe(texto)
    }
    expect(TRADUCCION_DE_ERRORES_EN_VIVO.textosPorCampo).toEqual({
      claseId: TEXTOS_DE_LA_CLASE.sinAcceso,
      sesionEnVivoId: DE_CLASE.SESION_NO_ENCONTRADA,
    })
  })
})

// VIVO-1G15: revisión estática de lo compartido.
const fuentes = import.meta.glob<string>("/src/**/*.{ts,tsx}", {
  query: "?raw",
  import: "default",
  eager: true,
})
const deProduccion = Object.entries(fuentes).filter(([ruta]) => !/\.test\.tsx?$/.test(ruta))
const sinComentarios = (texto: string) =>
  texto
    .replace(/\/\*[\s\S]*?\*\//g, (comentario) => comentario.replace(/[^\n]/g, ""))
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1")

describe("VIVO-1G15 · lo compartido entre features/envivo y features/clases", () => {
  it("VIVO-1G15 (a): features/clases no importa de @/features/envivo", () => {
    expect(
      deProduccion
        .filter(([ruta]) => ruta.startsWith("/src/features/clases/"))
        .filter(([, texto]) => /from\s+["']@\/features\/envivo/.test(texto))
        .map(([ruta]) => ruta),
    ).toEqual([])
  })

  it("VIVO-1G15 (b): esHoy, textoDeLaInsignia, textoDeFechaDeLaSesion, rutaDeEntradaDeSesion y rutaDeEntradaDeSala se definen una sola vez, en components/en-vivo/lib.ts", () => {
    for (const nombre of [
      "esHoy",
      "textoDeLaInsignia",
      "textoDeFechaDeLaSesion",
      "rutaDeEntradaDeSesion",
      "rutaDeEntradaDeSala",
    ]) {
      const definicion = new RegExp(`^\\s*(export\\s+)?(const|function)\\s+${nombre}\\b`, "m")
      expect(
        deProduccion
          .filter(([, texto]) => definicion.test(sinComentarios(texto)))
          .map(([ruta]) => ruta),
        nombre,
      ).toEqual(["/src/components/en-vivo/lib.ts"])
    }
  })

  it("VIVO-1G15 (c): los textos de la entrada se escriben una sola vez, en components/en-vivo/data.ts", () => {
    for (const texto of [
      "Tu maestro todavía no inicia esta clase en vivo",
      "La administración todavía no inicia esta sala",
      "La clase en vivo está llena",
      "La sala está llena",
      "Las clases en vivo no están disponibles en este momento",
      "Esa clase en vivo ya no existe",
      "Esa sala ya no existe",
      "No tienes acceso a esta sala",
      "No pudimos abrir el aula. Inténtalo de nuevo.",
      "En vivo hoy",
    ]) {
      expect(
        deProduccion
          .filter(([, codigo]) => sinComentarios(codigo).includes(texto))
          .map(([ruta]) => ruta),
        texto,
      ).toEqual(["/src/components/en-vivo/data.ts"])
    }
  })
})
