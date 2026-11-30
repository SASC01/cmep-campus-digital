// ENVIVO-01f (§E6.B.2, §E6.B.5, §E6.B.6): las funciones puras de features/envivo/lib.ts. VIVO-1F06
// (fechas, duración e insignia, con reloj fijo), VIVO-1F23 (la traducción, con la tabla común de
// entradas fuera de contrato) y VIVO-1F28 (K-01: cuándo una lista con datos se conserva).
import { describe, expect, it } from "vitest"

import { TEXTOS_DE_LA_CLASE } from "@/components/clase/data"
import {
  ENTRADAS_FUERA_DE_CONTRATO,
  RESTOS_SIN_TEXTO_VISIBLE,
} from "@/lib/errores-de-api-fuera-de-contrato"
import * as fechaLocal from "@/lib/fecha-local"
import { ApiError } from "@/services/apiClient"

import {
  avisoTrasLaSoloLectura,
  cuerpoDeEditar,
  cuerpoDeProgramar,
  erroresDelFormularioDeSesion,
  esHoy,
  estadoDeLaListaDeSesiones,
  mensajeDeConsultaEnVivo,
  mensajeDeEntradaEnVivo,
  mensajeDeErrorEnVivo,
  opcionesDeDuracion,
  textoDeDuracion,
  textoDeFechaDeLaSesion,
  textoDeLaInsignia,
  validarFormularioDeSesion,
  valoresDeLaSesion,
} from "./lib"

const T01 = "Escribe el título de la clase en vivo"
const T02 = "Elige la fecha y la hora"
const T03 = "La fecha y hora deben ser futuras."
const T16 = "No pudimos cargar las clases en vivo. Revisa tu conexión e inténtalo de nuevo."
const T18 =
  "Las clases en vivo cambiaron mientras las veías. Vuelve a abrir Clases en vivo para verlas completas."
const T27 = "No pudimos guardar la clase en vivo. Inténtalo de nuevo."
const T28 = "No pudimos cancelar la clase en vivo. Inténtalo de nuevo."
const T29 = "No pudimos abrir el aula. Inténtalo de nuevo."

const GENERICOS = { guardar: T27, cancelar: T28, entrar: T29 } as const
const ACCIONES = ["guardar", "cancelar", "entrar"] as const

// Los códigos con texto fijo (§E6.B.5, T-30 a T-38): el texto es siempre el de la interfaz.
const TEXTOS_POR_CODIGO: Record<string, string> = {
  CLASE_EN_VIVO_NO_INICIADA:
    "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.",
  SALA_LLENA: "La clase en vivo está llena. Avisa a tu maestro.",
  ENVIVO_NO_DISPONIBLE:
    "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos.",
  SESION_YA_INICIADA: "Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.",
  SESION_MODIFICADA: "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.",
  SESION_NO_ENCONTRADA: "Esa clase en vivo ya no existe.",
  CLASE_ARCHIVADA: "Esta clase está archivada: solo se puede consultar.",
  SIN_ACCESO_A_LA_CLASE: "No tienes acceso a esta clase.",
  ROL_NO_PERMITIDO: "No tienes permiso para hacer esto.",
}

const validacion = (mensaje: string) => new ApiError("VALIDACION", mensaje, 400)

// Martes 1 de diciembre de 2026, 10:00 en la hora local de la máquina.
const AHORA = new Date(2026, 11, 1, 10, 0)
const local = (dia: number, hora: number, minuto = 0) =>
  new Date(2026, 11, dia, hora, minuto).toISOString()

describe("VIVO-1F06 · fechas, duración e insignia (reloj fijo)", () => {
  it("VIVO-1F06 (a): esHoy da verdadero de las 00:00 a las 23:59 locales de hoy y falso ayer a las 23:59 y mañana a las 00:00", () => {
    expect(esHoy(local(1, 0, 0), AHORA)).toBe(true)
    expect(esHoy(local(1, 23, 59), AHORA)).toBe(true)
    expect(esHoy(local(1, 18, 0), AHORA)).toBe(true)
    expect(esHoy(new Date(2026, 10, 30, 23, 59).toISOString(), AHORA)).toBe(false)
    expect(esHoy(local(2, 0, 0), AHORA)).toBe(false)
    expect(esHoy(new Date(2027, 11, 1, 18, 0).toISOString(), AHORA)).toBe(false)
    expect(esHoy("no es una fecha", AHORA)).toBe(false)
  })

  it("VIVO-1F06 (b): la insignia dice «En vivo hoy · HH:MM» en 24 h", () => {
    expect(textoDeLaInsignia(local(1, 18, 0))).toBe("En vivo hoy · 18:00")
    expect(textoDeLaInsignia(local(1, 9, 5))).toBe("En vivo hoy · 09:05")
    expect(textoDeLaInsignia(local(1, 0, 0))).toBe("En vivo hoy · 00:00")
  })

  it("VIVO-1F06 (c): la fecha de una fila es la larga con año y la hora en 24 h", () => {
    expect(textoDeFechaDeLaSesion(local(2, 18, 0))).toBe("miércoles 2 de diciembre de 2026, 18:00")
    expect(textoDeFechaDeLaSesion(new Date(2027, 0, 4, 7, 30).toISOString())).toBe(
      "lunes 4 de enero de 2027, 07:30",
    )
  })

  it("VIVO-1F06 (d): textoDeDuracion para cada opción y para una que no está en la lista", () => {
    expect(
      [15, 30, 45, 60, 90, 120, 150, 180, 240, 300].map((minutos) => textoDeDuracion(minutos)),
    ).toEqual([
      "15 minutos",
      "30 minutos",
      "45 minutos",
      "1 hora",
      "1 hora 30 minutos",
      "2 horas",
      "2 horas 30 minutos",
      "3 horas",
      "4 horas",
      "5 horas",
    ])
    expect(textoDeDuracion(75)).toBe("75 minutos")
    expect(textoDeDuracion(299)).toBe("299 minutos")
  })

  it("VIVO-1F06 (e): opcionesDeDuracion agrega, en su lugar, la duración actual que no está en la lista (S-1F2)", () => {
    expect(opcionesDeDuracion(60).map((opcion) => opcion.minutos)).toEqual([
      15, 30, 45, 60, 90, 120, 150, 180, 240, 300,
    ])
    expect(opcionesDeDuracion(75).map((opcion) => opcion.minutos)).toEqual([
      15, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300,
    ])
    expect(opcionesDeDuracion(75).find((opcion) => opcion.minutos === 75)?.texto).toBe("75 minutos")
    expect(opcionesDeDuracion(undefined)).toHaveLength(10)
  })
})

describe("VIVO-1F07 (lib) · validación local y cuerpos", () => {
  const valores = { titulo: "Repaso", fechaHora: "2026-12-02T18:00", duracionMinutos: "60" }

  it("VIVO-1F07 (lib, a): sin errores con datos válidos; el cuerpo lleva inicio en UTC ISO 8601 de la hora local escrita", () => {
    expect(validarFormularioDeSesion(valores, "programar", AHORA)).toEqual({})
    expect(cuerpoDeProgramar(valores, { ahora: false })).toEqual({
      titulo: "Repaso",
      inicio: new Date(2026, 11, 2, 18, 0).toISOString(),
      duracionMinutos: 60,
    })
    expect(cuerpoDeProgramar(valores, { ahora: true })).toEqual({
      titulo: "Repaso",
      inicio: null,
      duracionMinutos: 60,
    })
    expect(cuerpoDeEditar({ ...valores, titulo: "  Repaso  " }, 3)).toEqual({
      titulo: "Repaso",
      inicio: new Date(2026, 11, 2, 18, 0).toISOString(),
      duracionMinutos: 60,
      version: 3,
    })
  })

  it.each([
    ["vacío", ""],
    ["de solo espacios", "   "],
    ["de invisibles", "\u{200B}\u{00A0}"],
  ])("VIVO-1F07 (lib, b): título %s ⇒ T-01", (_nombre, titulo) => {
    expect(validarFormularioDeSesion({ ...valores, titulo }, "programar", AHORA)).toEqual({
      titulo: T01,
    })
    expect(validarFormularioDeSesion({ ...valores, titulo }, "editar", AHORA)).toEqual({
      titulo: T01,
    })
  })

  it("VIVO-1F07 (lib, c): sin fecha ⇒ T-02; fecha pasada o igual a ahora ⇒ T-03; «Iniciar ahora» no lee la fecha", () => {
    expect(validarFormularioDeSesion({ ...valores, fechaHora: "" }, "programar", AHORA)).toEqual({
      inicio: T02,
    })
    expect(
      validarFormularioDeSesion({ ...valores, fechaHora: "2026-12-01T09:59" }, "programar", AHORA),
    ).toEqual({ inicio: T03 })
    expect(
      validarFormularioDeSesion({ ...valores, fechaHora: "2026-12-01T10:00" }, "editar", AHORA),
    ).toEqual({ inicio: T03 })
    expect(
      validarFormularioDeSesion({ ...valores, fechaHora: "" }, "programar", AHORA, {
        inmediata: true,
      }),
    ).toEqual({})
    expect(
      validarFormularioDeSesion({ ...valores, titulo: "" }, "programar", AHORA, {
        inmediata: true,
      }),
    ).toEqual({ titulo: T01 })
  })

  it("VIVO-1F07 (lib, d): valoresDeLaSesion lleva la fecha a la hora local y la duración a texto", () => {
    expect(
      valoresDeLaSesion({
        id: "5a5b3c4d-1c1f-4b8e-9a1e-000000000001",
        titulo: "Repaso",
        inicio: new Date(2026, 11, 2, 18, 30).toISOString(),
        duracionMinutos: 90,
        abierta: false,
        puedeGestionar: true,
        puedeIniciar: true,
        version: 2,
      }),
    ).toEqual({ titulo: "Repaso", fechaHora: "2026-12-02T18:30", duracionMinutos: "90" })
  })
})

describe("VIVO-1F23 · la traducción del módulo", () => {
  it("VIVO-1F23 (a): mensajeDeErrorEnVivo (tres acciones) y mensajeDeEntradaEnVivo recorren ENTRADAS_FUERA_DE_CONTRATO: el texto sin la ruta o el genérico de la acción", () => {
    expect(ENTRADAS_FUERA_DE_CONTRATO.length).toBeGreaterThan(50)
    for (const accion of ACCIONES) {
      for (const entrada of ENTRADAS_FUERA_DE_CONTRATO) {
        expect(mensajeDeErrorEnVivo(validacion(entrada.mensaje), accion), entrada.mensaje).toBe(
          entrada.resto ?? GENERICOS[accion],
        )
      }
    }
    for (const entrada of ENTRADAS_FUERA_DE_CONTRATO) {
      expect(mensajeDeEntradaEnVivo(validacion(entrada.mensaje))).toBe(entrada.resto ?? T29)
    }
  })

  it("VIVO-1F23 (b): mensajeDeConsultaEnVivo recorre la tabla y nunca muestra texto del servidor: T-16 ante un VALIDACION, T-18 ante el cursor vencido", () => {
    for (const entrada of ENTRADAS_FUERA_DE_CONTRATO) {
      expect(mensajeDeConsultaEnVivo(validacion(entrada.mensaje)), entrada.mensaje).toBe(T16)
    }
    expect(mensajeDeConsultaEnVivo(validacion("cursor: no es válido"))).toBe(T18)
    expect(mensajeDeConsultaEnVivo(validacion("cursorInicio: no es válido"))).toBe(T18)
    expect(mensajeDeConsultaEnVivo(new ApiError("SIN_CONEXION", "x", 0))).toBe(T16)
    expect(mensajeDeConsultaEnVivo(new ApiError("ERROR_INTERNO", "Detalle interno", 500))).toBe(T16)
    expect(mensajeDeConsultaEnVivo(new TypeError("Failed to fetch"))).toBe(T16)
    expect(mensajeDeConsultaEnVivo(new ApiError("SIN_ACCESO_A_LA_CLASE", "x", 403))).toBe(
      TEXTOS_DE_LA_CLASE.sinAcceso,
    )
  })

  it("VIVO-1F23 (c): cada código de la tabla da su texto fijo aunque el servidor mande otro, en las tres acciones; sin texto visible del servidor, igual", () => {
    for (const accion of ACCIONES) {
      for (const [codigo, texto] of Object.entries(TEXTOS_POR_CODIGO)) {
        expect(
          mensajeDeErrorEnVivo(new ApiError(codigo, "Otro texto del servidor.", 409), accion),
        ).toBe(texto)
        for (const resto of RESTOS_SIN_TEXTO_VISIBLE) {
          expect(mensajeDeErrorEnVivo(new ApiError(codigo, resto, 409), accion)).toBe(texto)
        }
      }
      expect(mensajeDeErrorEnVivo(new ApiError("ERROR_INTERNO", "Detalle", 500), accion)).toBe(
        GENERICOS[accion],
      )
      expect(
        mensajeDeErrorEnVivo(new ApiError("OTRO_CODIGO", "Texto del servidor", 409), accion),
      ).toBe(GENERICOS[accion])
      expect(mensajeDeErrorEnVivo(new TypeError("Failed to fetch"), accion)).toBe(GENERICOS[accion])
      expect(
        mensajeDeErrorEnVivo(validacion("claseId: debe ser un identificador válido"), accion),
      ).toBe(TEXTOS_DE_LA_CLASE.sinAcceso)
      expect(
        mensajeDeErrorEnVivo(
          validacion("sesionEnVivoId: debe ser un identificador válido"),
          accion,
        ),
      ).toBe(TEXTOS_POR_CODIGO.SESION_NO_ENCONTRADA)
    }
  })

  it("VIVO-1F23 (d): mensajeDeEntradaEnVivo da null solo ante los tres códigos que redirigen", () => {
    for (const codigo of [
      "ACCESO_RESTRINGIDO",
      "CAMBIO_DE_CONTRASENA_REQUERIDO",
      "NO_AUTENTICADO",
    ]) {
      expect(mensajeDeEntradaEnVivo(new ApiError(codigo, "x", 403))).toBeNull()
    }
    for (const [codigo, texto] of Object.entries(TEXTOS_POR_CODIGO)) {
      expect(mensajeDeEntradaEnVivo(new ApiError(codigo, "x", 409))).toBe(texto)
    }
    expect(mensajeDeEntradaEnVivo(new ApiError("SIN_CONEXION", "x", 0))).toBe(T29)
    expect(mensajeDeEntradaEnVivo(new TypeError("Failed to fetch"))).toBe(T29)
  })

  it("VIVO-1F23 (g): avisoTrasLaSoloLectura: los códigos sin promesa dan su texto; la red y el servidor, el aviso sin pedir repetir de cada acción; lo que promete repetir y lo que redirige, null", () => {
    const SIN_PROMESA = {
      guardar: "No pudimos guardar la clase en vivo.",
      cancelar: "No pudimos cancelar la clase en vivo.",
      entrar: "No pudimos abrir el aula.",
    } as const
    for (const accion of ACCIONES) {
      for (const codigo of [
        "CLASE_ARCHIVADA",
        "SESION_YA_INICIADA",
        "SESION_NO_ENCONTRADA",
        "SIN_ACCESO_A_LA_CLASE",
        "ROL_NO_PERMITIDO",
        "SALA_LLENA",
      ]) {
        expect(avisoTrasLaSoloLectura(new ApiError(codigo, "x", 409), accion)).toBe(
          TEXTOS_POR_CODIGO[codigo],
        )
      }
      for (const error of [
        new ApiError("SIN_CONEXION", "x", 0),
        new TypeError("Failed to fetch"),
        new ApiError("ERROR_INTERNO", "x", 500),
        new ApiError("SIN_CONEXION", "x", 502),
      ]) {
        expect(avisoTrasLaSoloLectura(error, accion)).toBe(SIN_PROMESA[accion])
      }
      for (const error of [
        new ApiError("SESION_MODIFICADA", "x", 409),
        new ApiError("CLASE_EN_VIVO_NO_INICIADA", "x", 409),
        new ApiError("ENVIVO_NO_DISPONIBLE", "x", 503),
        new ApiError("ACCESO_RESTRINGIDO", "x", 403),
        new ApiError("NO_AUTENTICADO", "x", 401),
        validacion("titulo: Escribe el título de la clase en vivo"),
        new ApiError("DEMASIADAS_SOLICITUDES", "x", 429),
      ]) {
        expect(avisoTrasLaSoloLectura(error, accion)).toBeNull()
      }
    }
  })

  it("VIVO-1F23 (e): erroresDelFormularioDeSesion solo marca los tres campos pintados; el resto da null", () => {
    expect(
      erroresDelFormularioDeSesion(validacion("titulo: No puede tener más de 120 caracteres")),
    ).toEqual({
      titulo: "No puede tener más de 120 caracteres",
    })
    expect(erroresDelFormularioDeSesion(validacion("inicio: Elige la fecha y la hora"))).toEqual({
      inicio: T02,
    })
    expect(
      erroresDelFormularioDeSesion(
        validacion("duracionMinutos: La duración debe ser de 15 a 300 minutos"),
      ),
    ).toEqual({ duracionMinutos: "La duración debe ser de 15 a 300 minutos" })
    expect(erroresDelFormularioDeSesion(validacion("titulo: "))).toEqual({ titulo: T27 })
    for (const mensaje of [
      "version: La versión de la clase en vivo no es válida",
      "cuerpo: No es válido",
      "claseId: debe ser un identificador válido",
      "titulo.0: Escribe el título de la clase en vivo",
      "inicio.fecha: Elige la fecha y la hora",
      "x.1.y: Algo",
    ]) {
      expect(erroresDelFormularioDeSesion(validacion(mensaje)), mensaje).toBeNull()
    }
    expect(erroresDelFormularioDeSesion(new ApiError("SIN_CONEXION", "x", 0))).toBeNull()
    expect(erroresDelFormularioDeSesion(new TypeError("x"))).toBeNull()
  })

  it("VIVO-1F23 (f): fechaLocalAIso e isoAFechaLocal desde @/lib/fecha-local y desde features/tareas/lib son la misma función", async () => {
    // Importación dinámica: un módulo no importa de otro (regla 9), tampoco en sus pruebas estáticas.
    const tareasLib = await import("@/features/tareas/lib")
    expect(tareasLib.fechaLocalAIso).toBe(fechaLocal.fechaLocalAIso)
    expect(tareasLib.isoAFechaLocal).toBe(fechaLocal.isoAFechaLocal)
    expect(fechaLocal.fechaLocalAIso("")).toBe("")
    expect(fechaLocal.isoAFechaLocal(fechaLocal.fechaLocalAIso("2026-12-02T18:00"))).toBe(
      "2026-12-02T18:00",
    )
  })
})

describe("VIVO-1F28 (lib) · estadoDeLaListaDeSesiones (K-01)", () => {
  const conDatos = { pages: [] }
  const red = new ApiError("SIN_CONEXION", "x", 0)

  it("VIVO-1F28 (lib, a): sin datos: con error, el error; sin error, cargando", () => {
    expect(estadoDeLaListaDeSesiones({ data: undefined, isError: true, error: red })).toBe("error")
    expect(
      estadoDeLaListaDeSesiones({
        data: undefined,
        isError: true,
        error: validacion("cursor: no es válido"),
      }),
    ).toBe("error")
    expect(estadoDeLaListaDeSesiones({ data: undefined, isError: false, error: null })).toBe(
      "cargando",
    )
    expect(estadoDeLaListaDeSesiones({ data: conDatos, isError: false, error: null })).toBe("datos")
  })

  it("VIVO-1F28 (lib, b): con datos y el cursor vencido (cursor o cursorInicio), el error (T-18)", () => {
    for (const mensaje of ["cursor: no es válido", "cursorInicio: no es válido"]) {
      expect(
        estadoDeLaListaDeSesiones({ data: conDatos, isError: true, error: validacion(mensaje) }),
      ).toBe("error")
    }
  })

  it.each([
    ["la red caída (SIN_CONEXION)", new ApiError("SIN_CONEXION", "x", 0)],
    ["un error que no es de la API", new TypeError("Failed to fetch")],
    ["un 500", new ApiError("ERROR_INTERNO", "x", 500)],
    ["un 502", new ApiError("SIN_CONEXION", "x", 502)],
    ["un 503", new ApiError("ENVIVO_NO_DISPONIBLE", "x", 503)],
  ])("VIVO-1F28 (lib, c): con datos y %s, la lista se conserva", (_nombre, error) => {
    expect(estadoDeLaListaDeSesiones({ data: conDatos, isError: true, error })).toBe("datos")
  })

  it.each([
    ["un 403", new ApiError("SIN_ACCESO_A_LA_CLASE", "x", 403)],
    ["un 404", new ApiError("CLASE_NO_ENCONTRADA", "x", 404)],
    ["un 409", new ApiError("CLASE_ARCHIVADA", "x", 409)],
    ["un 429", new ApiError("DEMASIADAS_SOLICITUDES", "x", 429)],
    ["otro VALIDACION", validacion("limite: debe ser un número entero de 1 a 100")],
  ])("VIVO-1F28 (lib, d): con datos y %s, la lista se reemplaza por su error", (_nombre, error) => {
    expect(estadoDeLaListaDeSesiones({ data: conDatos, isError: true, error })).toBe("error")
  })
})
