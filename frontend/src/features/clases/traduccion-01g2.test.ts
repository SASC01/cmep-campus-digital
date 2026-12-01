// ENVIVO-01g2 (§E-01g2.1, §E-01g2.2, §E-01g2.6): la traducción de la lista y de la reproducción de las
// grabaciones (VIVO-1G2-16), sus funciones puras y sus claves (VIVO-1G2-17) y la revisión estática de lo
// nuevo (VIVO-1G2-18).
import { describe, expect, it } from "vitest"

import { textoDeFechaDeLaSesion } from "@/components/en-vivo/lib"
import { mensajeDeErrorDeApi } from "@/lib/errores-de-api"
import {
  ENTRADAS_FUERA_DE_CONTRATO,
  RESTOS_SIN_TEXTO_VISIBLE,
} from "@/lib/errores-de-api-fuera-de-contrato"
import { ApiError } from "@/services/apiClient"
import { textosSueltosEnJsx } from "@/test/textos-sueltos-en-jsx"
import {
  CLAVE_PREFIJO_DE_GRABACIONES,
  CLAVE_REPRODUCCION_DE_GRABACION,
  claveGrabacionesDeClase,
  clavePrefijoDeSesiones,
} from "@/services/envivoService"

import { ATRIBUTOS_DEL_REPRODUCTOR, TRADUCCION_DE_ERRORES_CLASES } from "./data"
import {
  detalleDeLaGrabacion,
  estadoDeLasGrabaciones,
  mensajeDeConsultaDeGrabaciones,
  mensajeDeReproduccion,
  paginaSiguienteDeGrabaciones,
  renuevaLasGrabaciones,
  rutaDeLasGrabaciones,
  rutaDeReproduccion,
  textoDeDuracionDeGrabacion,
} from "./lib"

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const GRABACION_ID = "5a5b3c4d-1c1f-4b8e-9a1e-000000000001"
const GRABADA_EN = "2026-12-02T18:00:00.000Z"

const GR04 = "No pudimos cargar las grabaciones. Revisa tu conexión e inténtalo de nuevo."
const GR05 =
  "Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas."
const GR14 = "No pudimos abrir la grabación. Inténtalo de nuevo."
const GR15 = "No pudimos abrir la grabación en este momento. Inténtalo de nuevo en unos minutos."
const D01 = "No pudimos abrir esta grabación: el proveedor ya no la tiene."
const NO_EXISTE = "Esa grabación ya no existe."
const SIN_ACCESO = "No tienes acceso a esta clase."
const ARCHIVADA = "Esta clase está archivada: solo se puede consultar."
const ARCHIVOS = "Los archivos no están disponibles en este momento. Inténtalo más tarde."

const validacion = (mensaje: string) => new ApiError("VALIDACION", mensaje, 400)
const REDIRIGEN = [
  new ApiError("ACCESO_RESTRINGIDO", "x", 403),
  new ApiError("CAMBIO_DE_CONTRASENA_REQUERIDO", "x", 403),
  new ApiError("NO_AUTENTICADO", "x", 401),
]
const grabacion = (duracionSegundos: number | null) => ({
  id: GRABACION_ID,
  titulo: "Repaso",
  grabadaEn: GRABADA_EN,
  duracionSegundos,
  provisional: true,
  descargable: false,
})

describe("VIVO-1G2-16 · la traducción de la lista y de la reproducción", () => {
  it("VIVO-1G2-16 (a): «Ver grabación» da el texto fijo de cada código aunque el servidor mande otro o nada visible", () => {
    const textos: Record<string, [number, string]> = {
      GRABACION_NO_ENCONTRADA: [404, NO_EXISTE],
      GRABACION_NO_DISPONIBLE: [409, D01],
      ENVIVO_NO_DISPONIBLE: [503, GR15],
      ALMACEN_NO_CONFIGURADO: [503, ARCHIVOS],
      ALMACEN_NO_DISPONIBLE: [503, ARCHIVOS],
      CLASE_ARCHIVADA: [409, ARCHIVADA],
      SIN_ACCESO_A_LA_CLASE: [403, SIN_ACCESO],
    }
    for (const [codigo, [estado, texto]] of Object.entries(textos)) {
      expect(mensajeDeReproduccion(new ApiError(codigo, "Otro texto del servidor.", estado))).toBe(
        texto,
      )
      for (const resto of RESTOS_SIN_TEXTO_VISIBLE) {
        expect(mensajeDeReproduccion(new ApiError(codigo, resto, estado))).toBe(texto)
      }
    }
    expect(mensajeDeReproduccion(new ApiError("ERROR_INTERNO", "x", 500))).toBe(GR14)
    expect(mensajeDeReproduccion(new ApiError("SIN_CONEXION", "x", 0))).toBe(GR14)
    expect(mensajeDeReproduccion(new TypeError("Failed to fetch"))).toBe(GR14)
    expect(mensajeDeReproduccion(new ApiError("OTRO", "Texto del servidor", 409))).toBe(GR14)
  })

  it("VIVO-1G2-16 (b): los tres que redirigen no dan texto (null), en la reproducción", () => {
    for (const error of REDIRIGEN) expect(mensajeDeReproduccion(error)).toBeNull()
  })

  it("VIVO-1G2-16 (c): la reproducción recorre ENTRADAS_FUERA_DE_CONTRATO: un texto legible, nunca vacío ni con la ruta; los VALIDACION de los ids dan su texto fijo", () => {
    expect(ENTRADAS_FUERA_DE_CONTRATO.length).toBeGreaterThan(50)
    for (const entrada of ENTRADAS_FUERA_DE_CONTRATO) {
      const texto = mensajeDeReproduccion(validacion(entrada.mensaje))
      expect(texto, entrada.mensaje).toBe(entrada.resto ?? GR14)
      expect(texto?.trim(), entrada.mensaje).not.toBe("")
    }
    expect(mensajeDeReproduccion(validacion("grabacionId: debe ser un identificador válido"))).toBe(
      NO_EXISTE,
    )
    expect(mensajeDeReproduccion(validacion("claseId: debe ser un identificador válido"))).toBe(
      SIN_ACCESO,
    )
  })

  it("VIVO-1G2-16 (d): la lista recorre ENTRADAS_FUERA_DE_CONTRATO con el texto fijo del lugar; cursor y cursorGrabadaEn ⇒ GR-05; claseId ⇒ sinAcceso; limite ⇒ GR-04", () => {
    for (const entrada of ENTRADAS_FUERA_DE_CONTRATO) {
      const texto = mensajeDeConsultaDeGrabaciones(validacion(entrada.mensaje))
      expect([GR04, GR05], entrada.mensaje).toContain(texto)
    }
    expect(mensajeDeConsultaDeGrabaciones(validacion("cursor: no es válido"))).toBe(GR05)
    expect(mensajeDeConsultaDeGrabaciones(validacion("cursorGrabadaEn: no es válido"))).toBe(GR05)
    expect(
      mensajeDeConsultaDeGrabaciones(validacion("claseId: debe ser un identificador válido")),
    ).toBe(SIN_ACCESO)
    expect(mensajeDeConsultaDeGrabaciones(validacion("limite: no es válido"))).toBe(GR04)
    expect(mensajeDeConsultaDeGrabaciones(new ApiError("ERROR_INTERNO", "x", 500))).toBe(GR04)
    expect(mensajeDeConsultaDeGrabaciones(new ApiError("SIN_CONEXION", "x", 0))).toBe(GR04)
    expect(mensajeDeConsultaDeGrabaciones(new TypeError("Failed to fetch"))).toBe(GR04)
    expect(
      mensajeDeConsultaDeGrabaciones(new ApiError("SIN_ACCESO_A_LA_CLASE", "Otro texto.", 403)),
    ).toBe(SIN_ACCESO)
    expect(mensajeDeConsultaDeGrabaciones(new ApiError("CLASE_ARCHIVADA", ARCHIVADA, 409))).toBe(
      ARCHIVADA,
    )
  })

  it("VIVO-1G2-16 (e): TRADUCCION_DE_ERRORES_CLASES da «Esa grabación ya no existe.» para el código y para grabacionId", () => {
    expect(
      mensajeDeErrorDeApi(
        new ApiError("GRABACION_NO_ENCONTRADA", "x", 404),
        TRADUCCION_DE_ERRORES_CLASES,
      ),
    ).toBe(NO_EXISTE)
    expect(
      mensajeDeErrorDeApi(
        validacion("grabacionId: debe ser un identificador válido"),
        TRADUCCION_DE_ERRORES_CLASES,
      ),
    ).toBe(NO_EXISTE)
  })
})

describe("VIVO-1G2-17 · funciones puras y claves", () => {
  it("VIVO-1G2-17 (a): textoDeDuracionDeGrabacion redondea al minuto más cercano, en singular y plural, y nunca dice «0»", () => {
    const casos: [number, string][] = [
      [0, "menos de 1 minuto"],
      [29, "menos de 1 minuto"],
      [30, "1 minuto"],
      [59, "1 minuto"],
      [60, "1 minuto"],
      [89, "1 minuto"],
      [90, "2 minutos"],
      [209, "3 minutos"],
      [3570, "1 hora"],
      [3599, "1 hora"],
      [3600, "1 hora"],
      [3629, "1 hora"],
      [3660, "1 hora 1 minuto"],
      [5400, "1 hora 30 minutos"],
      [7200, "2 horas"],
      [7260, "2 horas 1 minuto"],
    ]
    for (const [segundos, texto] of casos) {
      expect(textoDeDuracionDeGrabacion(segundos), String(segundos)).toBe(texto)
      expect(textoDeDuracionDeGrabacion(segundos)).not.toMatch(/\b0 /)
    }
  })

  it("VIVO-1G2-17 (b): detalleDeLaGrabacion con duración y sin ella (DH-36 a: se omite)", () => {
    const fecha = textoDeFechaDeLaSesion(GRABADA_EN)
    expect(detalleDeLaGrabacion(grabacion(3660))).toBe(`Grabada el ${fecha} · 1 hora 1 minuto`)
    expect(detalleDeLaGrabacion(grabacion(null))).toBe(`Grabada el ${fecha}`)
    expect(detalleDeLaGrabacion(grabacion(0))).toBe(`Grabada el ${fecha} · menos de 1 minuto`)
  })

  it("VIVO-1G2-17 (c): las rutas de la lista (sin y con página) y de la reproducción", () => {
    expect(rutaDeLasGrabaciones(CLASE_ID, undefined)).toBe(
      `/api/clases/${CLASE_ID}/grabaciones?limite=20`,
    )
    const conPagina = new URL(
      rutaDeLasGrabaciones(CLASE_ID, { cursor: GRABACION_ID, cursorGrabadaEn: GRABADA_EN }),
      "http://x",
    )
    expect(conPagina.pathname).toBe(`/api/clases/${CLASE_ID}/grabaciones`)
    expect(conPagina.searchParams.get("limite")).toBe("20")
    expect(conPagina.searchParams.get("cursor")).toBe(GRABACION_ID)
    expect(conPagina.searchParams.get("cursorGrabadaEn")).toBe(GRABADA_EN)
    expect(rutaDeReproduccion(CLASE_ID, GRABACION_ID)).toBe(
      `/api/clases/${CLASE_ID}/grabaciones/${GRABACION_ID}/reproduccion`,
    )
  })

  it("VIVO-1G2-17 (d): paginaSiguienteDeGrabaciones con los dos cursores, con uno solo y con ninguno", () => {
    const respuesta = (
      siguienteCursor: string | null,
      siguienteCursorGrabadaEn: string | null,
    ) => ({
      grabaciones: [],
      siguienteCursor,
      siguienteCursorGrabadaEn,
    })
    expect(paginaSiguienteDeGrabaciones(respuesta(GRABACION_ID, GRABADA_EN))).toEqual({
      cursor: GRABACION_ID,
      cursorGrabadaEn: GRABADA_EN,
    })
    expect(paginaSiguienteDeGrabaciones(respuesta(GRABACION_ID, null))).toBeUndefined()
    expect(paginaSiguienteDeGrabaciones(respuesta(null, GRABADA_EN))).toBeUndefined()
    expect(paginaSiguienteDeGrabaciones(respuesta(null, null))).toBeUndefined()
  })

  it("VIVO-1G2-17 (e): estadoDeLasGrabaciones en cada combinación de datos y error", () => {
    const con = { pages: [{ grabaciones: [grabacion(60)] }] }
    const vacia = { pages: [{ grabaciones: [] }] }
    const red = new ApiError("SIN_CONEXION", "x", 0)
    const servidor = new ApiError("ERROR_INTERNO", "x", 500)
    const sinAcceso = new ApiError("SIN_ACCESO_A_LA_CLASE", "x", 403)
    const archivada = new ApiError("CLASE_ARCHIVADA", ARCHIVADA, 409)
    const cursor = validacion("cursor: no es válido")
    const deClase = validacion("claseId: debe ser un identificador válido")
    const estado = (data: typeof con | undefined, error: unknown) =>
      estadoDeLasGrabaciones({ data, isError: error !== null, error })
    expect(estado(undefined, null)).toBe("cargando")
    for (const error of [red, servidor, sinAcceso, archivada, cursor, deClase]) {
      expect(estado(undefined, error)).toBe("error")
    }
    for (const error of REDIRIGEN) {
      expect(estado(undefined, error)).toBe("cargando")
      expect(estado(con, error)).toBe("datos")
    }
    expect(estado(con, null)).toBe("datos")
    expect(estado(vacia, null)).toBe("vacio")
    expect(estado(con, red)).toBe("datos")
    expect(estado(con, servidor)).toBe("datos")
    expect(estado(con, new TypeError("Failed to fetch"))).toBe("datos")
    for (const error of [sinAcceso, archivada, cursor, deClase, validacion("limite: x")]) {
      expect(estado(con, error)).toBe("error")
    }
  })

  it("VIVO-1G2-17 (f): renuevaLasGrabaciones con GRABACION_NO_ENCONTRADA o un VALIDACION de grabacionId, y con nada más", () => {
    expect(renuevaLasGrabaciones(new ApiError("GRABACION_NO_ENCONTRADA", "x", 404))).toBe(true)
    expect(renuevaLasGrabaciones(validacion("grabacionId: debe ser un identificador válido"))).toBe(
      true,
    )
    for (const error of [
      new ApiError("GRABACION_NO_DISPONIBLE", "x", 409),
      new ApiError("CLASE_ARCHIVADA", "x", 409),
      new ApiError("SIN_ACCESO_A_LA_CLASE", "x", 403),
      new ApiError("ERROR_INTERNO", "x", 500),
      validacion("claseId: x"),
      new TypeError("Failed to fetch"),
    ]) {
      expect(renuevaLasGrabaciones(error)).toBe(false)
    }
  })

  it("VIVO-1G2-17 (g): las claves: [envivo, grabaciones, clase, id]; el prefijo alcanza la lista y no las sesiones", () => {
    expect(claveGrabacionesDeClase(CLASE_ID)).toEqual(["envivo", "grabaciones", "clase", CLASE_ID])
    expect(CLAVE_REPRODUCCION_DE_GRABACION).toEqual(["envivo", "reproduccion"])
    const alcanza = (prefijo: readonly string[], clave: readonly string[]) =>
      prefijo.every((segmento, i) => clave[i] === segmento)
    expect(alcanza(CLAVE_PREFIJO_DE_GRABACIONES, claveGrabacionesDeClase(CLASE_ID))).toBe(true)
    expect(alcanza(CLAVE_PREFIJO_DE_GRABACIONES, clavePrefijoDeSesiones(CLASE_ID))).toBe(false)
  })
})

const fuentes = import.meta.glob<string>("/src/**/*.{ts,tsx}", {
  query: "?raw",
  import: "default",
  eager: true,
})
const sinComentarios = (texto: string) =>
  texto.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1")
const NUEVOS = [
  "/src/features/clases/components/bloque-de-grabaciones.tsx",
  "/src/features/clases/components/fila-de-grabacion.tsx",
  "/src/features/clases/components/reproductor-de-grabacion.tsx",
]
const DE_PRODUCCION = Object.entries(fuentes).filter(
  ([ruta]) => !/\.test\.tsx?$/.test(ruta) && !ruta.includes("-de-prueba"),
)

describe("VIVO-1G2-18 · revisión estática de lo nuevo", () => {
  it("VIVO-1G2-18 (a): los archivos nuevos existen", () => {
    for (const ruta of NUEVOS) expect(fuentes[ruta], ruta).toBeDefined()
  })

  it("VIVO-1G2-18 (b): features/clases no importa de @/features/envivo", () => {
    const fallas = DE_PRODUCCION.filter(
      ([ruta, texto]) =>
        ruta.startsWith("/src/features/clases/") && /from\s+["']@\/features\/envivo/.test(texto),
    ).map(([ruta]) => ruta)
    expect(fallas).toEqual([])
  })

  it("VIVO-1G2-18 (c): _blank en features/clases solo en reproductor-de-grabacion.tsx, una vez, con rel noopener noreferrer en el mismo elemento", () => {
    const conBlank = DE_PRODUCCION.filter(
      ([ruta, texto]) => ruta.startsWith("/src/features/clases/") && texto.includes("_blank"),
    ).map(([ruta]) => ruta)
    expect(conBlank).toEqual(["/src/features/clases/components/reproductor-de-grabacion.tsx"])
    const reproductor =
      fuentes["/src/features/clases/components/reproductor-de-grabacion.tsx"] ?? ""
    expect(reproductor.match(/_blank/g)).toHaveLength(1)
    expect(reproductor).toMatch(/target="_blank"\s+rel="noopener noreferrer"/)
  })

  it("VIVO-1G2-18 (d): el sandbox del iframe sale de ATRIBUTOS_DEL_REPRODUCTOR y dice exactamente allow-scripts allow-same-origin", () => {
    expect(ATRIBUTOS_DEL_REPRODUCTOR.sandbox).toBe("allow-scripts allow-same-origin")
    const reproductor = sinComentarios(
      fuentes["/src/features/clases/components/reproductor-de-grabacion.tsx"] ?? "",
    )
    expect(reproductor).toMatch(/sandbox=\{ATRIBUTOS_DEL_REPRODUCTOR\.sandbox\}/)
    expect(reproductor).not.toMatch(/sandbox="/)
    expect(reproductor).not.toMatch(/allow-popups|allow-downloads|allow-forms|allow-top/)
  })

  it("VIVO-1G2-18 (e): ningún sacarDeLaCacheAlAsentar con la clave de la reproducción", () => {
    const fallas = DE_PRODUCCION.filter(
      ([, texto]) =>
        texto.includes("sacarDeLaCacheAlAsentar") &&
        texto.includes("CLAVE_REPRODUCCION_DE_GRABACION"),
    ).map(([ruta]) => ruta)
    expect(fallas).toEqual([])
  })

  it("VIVO-1G2-18 (f): los textos nuevos solo en data.ts: ningún texto suelto en el JSX de los archivos nuevos", () => {
    // T-46 (hermano): los textos del JSX los da el analizador de TypeScript, no una expresión que
    // vacía interfaces.
    const sueltos = NUEVOS.flatMap((ruta) =>
      textosSueltosEnJsx(ruta, fuentes[ruta] ?? "").map((textoSuelto) => `${ruta}: ${textoSuelto}`),
    )
    expect(sueltos).toEqual([])
    const atributos = NUEVOS.flatMap((ruta) =>
      [...sinComentarios(fuentes[ruta] ?? "").matchAll(/\b(aria-label|title|alt)="([^"]*)"/g)].map(
        (coincidencia) => `${ruta}: ${coincidencia[0]}`,
      ),
    )
    expect(atributos).toEqual([])
  })

  it("VIVO-1G2-18 (g): ningún localStorage, sessionStorage ni console. en los archivos nuevos", () => {
    for (const ruta of NUEVOS) {
      const texto = sinComentarios(fuentes[ruta] ?? "")
      expect(texto, ruta).not.toMatch(/\blocalStorage\b|\bsessionStorage\b|\bconsole\./)
    }
  })
})
