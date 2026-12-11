// ENVIVO-01i (§E-01i.1 a §E-01i.3): las funciones puras de «Grabaciones» y «Clases vinculadas», sus
// traducciones con la tabla común de entradas fuera de contrato, las claves nuevas (VIVO-1I18) y la
// revisión estática de lo nuevo (VIVO-1I21).
import { matchQuery } from "@tanstack/react-query"
import { describe, expect, it } from "vitest"

import { ENTRADAS_FUERA_DE_CONTRATO } from "@/lib/errores-de-api-fuera-de-contrato"
import { ApiError } from "@/services/apiClient"
import {
  CLAVE_CLASES_INVITABLES,
  CLAVE_CLASES_PARA_VINCULAR,
  CLAVE_PREFIJO_DE_GRABACIONES,
  CLAVE_PREFIJO_DE_GRABACIONES_ADMIN,
  CLAVE_VINCULAR,
  CLAVE_VINCULOS,
  claveBorrarGrabacion,
  claveGrabacionesAdmin,
  claveGrabacionesDeClase,
  claveQuitarVinculo,
} from "@/services/envivoService"

import { TRADUCCION_DE_ERRORES_EN_VIVO, TRADUCCION_DE_ERRORES_SALAS } from "./data"
import {
  antiguedadDeLaUrl,
  clasesParaVincularDe,
  cuerpoDelDialogoDeBorrar,
  destinoDelErrorAlQuitar,
  destinoDelErrorDeGrabacion,
  destinoDelErrorDeVinculo,
  eleccionVigente,
  estadoDeLaListaAdmin,
  mensajeDeConsultaDeGrabacionesAdmin,
  mensajeDeConsultaDeVinculos,
  mensajeDeErrorDeGrabacionAdmin,
  mensajeDeErrorDeVinculo,
  ordenarClasesPorNombre,
  ordenarVinculos,
  origenActualDe,
  paginaSiguienteDeGrabacionesAdmin,
  rutaDeBorrarGrabacion,
  rutaDeClasesParaVincular,
  rutaDeLasGrabacionesAdmin,
  rutaDeLosVinculos,
  rutaDelVinculo,
  textoDeDondeSeVe,
  textoDeDuracionDeGrabacionAdmin,
  textoDeLaConfirmacionDeCambio,
  validarFormularioDeVinculo,
  vinculosDeLasPaginas,
} from "./lib"
import type { GrabacionAdmin, Vinculo } from "./types"

const fuentes = import.meta.glob<string>("/src/**/*.{ts,tsx}", {
  query: "?raw",
  import: "default",
  eager: true,
})

const validacion = (mensaje: string) => new ApiError("VALIDACION", mensaje, 400)
const error = (codigo: string, mensaje = "Texto del servidor", estado = 409) =>
  new ApiError(codigo, mensaje, estado)

const EI11 = "No pudimos cargar las grabaciones. Revisa tu conexión e inténtalo de nuevo."
const EI13 =
  "Las grabaciones cambiaron mientras las veías. Vuelve a abrir Grabaciones para verlas completas."
const EI19 = "No pudimos borrar la grabación. Inténtalo de nuevo."
const EI25 = "No pudimos vincular la clase. Inténtalo de nuevo."
const EI29 = "No pudimos cargar las clases vinculadas. Revisa tu conexión e inténtalo de nuevo."
const EI31 = "No pudimos quitar el vínculo. Inténtalo de nuevo."
const VC01 = "Una clase no puede recibir de sí misma. Elige otra clase de origen."
const VC02 = "Esta clase no recibe de ninguna clase de origen."

const ID = (n: number) => `2a2b3c4d-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`

const grabacion = (extra: Partial<GrabacionAdmin> = {}): GrabacionAdmin => ({
  id: ID(90),
  titulo: "Repaso",
  grabadaEn: "2026-11-30T15:00:00.000Z",
  duracionSegundos: 600,
  provisional: true,
  clases: [],
  origen: "clase",
  ...extra,
})

const vinculo = (clase: [number, string], origen: [number, string]): Vinculo => ({
  clase: { id: ID(clase[0]), nombre: clase[1], archivada: false },
  origen: { id: ID(origen[0]), nombre: origen[1], archivada: false },
  creadoEn: "2026-11-01T00:00:00.000Z",
})

describe("VIVO-1I18 · las funciones puras de 01i", () => {
  it("VIVO-1I18 (a): las rutas de la API, con y sin página", () => {
    expect(rutaDeLasGrabacionesAdmin("todas", null)).toBe(
      "/api/admin/grabaciones?antiguedad=todas&limite=20",
    )
    expect(
      rutaDeLasGrabacionesAdmin("mas-de-un-ano", {
        cursor: ID(1),
        cursorGrabadaEn: "2026-11-30T15:00:00.000Z",
      }),
    ).toBe(
      `/api/admin/grabaciones?antiguedad=mas-de-un-ano&limite=20&cursor=${ID(1)}&cursorGrabadaEn=2026-11-30T15%3A00%3A00.000Z`,
    )
    expect(rutaDeBorrarGrabacion(ID(2))).toBe(`/api/admin/grabaciones/${ID(2)}?confirmar=borrar`)
    expect(rutaDeLosVinculos(null)).toBe("/api/admin/vinculos?limite=100")
    expect(rutaDeLosVinculos(ID(3))).toBe(`/api/admin/vinculos?limite=100&cursor=${ID(3)}`)
    expect(rutaDelVinculo(ID(4))).toBe(`/api/admin/clases/${ID(4)}/vinculo`)
    expect(rutaDeClasesParaVincular(null)).toBe("/api/admin/clases?estado=activas&limite=100")
    expect(rutaDeClasesParaVincular(ID(5))).toBe(
      `/api/admin/clases?estado=activas&limite=100&cursor=${ID(5)}`,
    )
  })

  it("VIVO-1I18 (b): paginaSiguienteDeGrabacionesAdmin con los dos cursores, uno y ninguno", () => {
    const fecha = "2026-11-30T15:00:00.000Z"
    expect(
      paginaSiguienteDeGrabacionesAdmin({
        siguienteCursor: ID(1),
        siguienteCursorGrabadaEn: fecha,
      }),
    ).toEqual({ cursor: ID(1), cursorGrabadaEn: fecha })
    expect(
      paginaSiguienteDeGrabacionesAdmin({ siguienteCursor: ID(1), siguienteCursorGrabadaEn: null }),
    ).toBeUndefined()
    expect(
      paginaSiguienteDeGrabacionesAdmin({ siguienteCursor: null, siguienteCursorGrabadaEn: fecha }),
    ).toBeUndefined()
    expect(
      paginaSiguienteDeGrabacionesAdmin({ siguienteCursor: null, siguienteCursorGrabadaEn: null }),
    ).toBeUndefined()
  })

  it("VIVO-1I18 (c): antiguedadDeLaUrl", () => {
    expect(antiguedadDeLaUrl(null)).toBe("todas")
    expect(antiguedadDeLaUrl("todas")).toBe("todas")
    expect(antiguedadDeLaUrl("mas-de-un-ano")).toBe("mas-de-un-ano")
    for (const raro of ["", "MAS-DE-UN-ANO", "mas-de-un-año", " todas", "1"]) {
      expect(antiguedadDeLaUrl(raro), raro).toBe("todas")
    }
  })

  it("VIVO-1I18 (d): textoDeDuracionDeGrabacionAdmin redondea al minuto más cercano, nunca 0", () => {
    expect(textoDeDuracionDeGrabacionAdmin(null)).toBe("Sin dato")
    expect(textoDeDuracionDeGrabacionAdmin(0)).toBe("1 minuto")
    expect(textoDeDuracionDeGrabacionAdmin(30)).toBe("1 minuto")
    expect(textoDeDuracionDeGrabacionAdmin(89)).toBe("1 minuto")
    expect(textoDeDuracionDeGrabacionAdmin(90)).toBe("2 minutos")
    expect(textoDeDuracionDeGrabacionAdmin(900)).toBe("15 minutos")
    expect(textoDeDuracionDeGrabacionAdmin(3600)).toBe("1 hora")
    expect(textoDeDuracionDeGrabacionAdmin(4000)).toBe("67 minutos")
  })

  it("VIVO-1I18 (e): textoDeDondeSeVe y cuerpoDelDialogoDeBorrar", () => {
    const clases = [
      { id: ID(1), nombre: "Historia A" },
      { id: ID(2), nombre: "Historia B" },
      { id: ID(3), nombre: "Cívica" },
    ]
    expect(textoDeDondeSeVe(grabacion({ clases: clases.slice(0, 1) }))).toBe("Historia A")
    expect(textoDeDondeSeVe(grabacion({ clases: clases.slice(0, 2) }))).toBe(
      // Intl.ListFormat dice «e» delante de «Hi» (la regla del español), no «y».
      "Historia A e Historia B",
    )
    expect(textoDeDondeSeVe(grabacion({ clases }))).toBe("Historia A, Historia B y Cívica")
    expect(textoDeDondeSeVe(grabacion({ origen: "sala" }))).toBe("Ninguna clase: es de una sala")
    expect(textoDeDondeSeVe(grabacion({ origen: "sin-sesion" }))).toBe(
      "Ninguna clase: su clase se borró",
    )
    expect(textoDeDondeSeVe(grabacion({ origen: "clase" }))).toBe("Ninguna clase")
    const fija = "No se puede deshacer. En el proveedor de clases en vivo sigue guardada."
    expect(cuerpoDelDialogoDeBorrar(grabacion({ clases }))).toEqual([
      "Dejará de verse en Historia A, Historia B y Cívica.",
      fija,
    ])
    expect(cuerpoDelDialogoDeBorrar(grabacion())).toEqual(["Ninguna clase la muestra.", fija])
  })

  it("VIVO-1I18 (f): ordenarVinculos y ordenarClasesPorNombre, sin acentos ni mayúsculas; a igualdad, por el origen y por el id", () => {
    const vinculos = [
      vinculo([1, "Cívica B"], [8, "Zoología"]),
      vinculo([2, "biología 2"], [5, "Biología 1"]),
      vinculo([3, "Álgebra B"], [6, "Álgebra A"]),
      vinculo([7, "Cívica B"], [4, "Cívica A"]),
      vinculo([9, "Cívica B"], [4, "Cívica A"]),
    ]
    expect(ordenarVinculos(vinculos).map((v) => [v.clase.id, v.origen.nombre])).toEqual([
      [ID(3), "Álgebra A"],
      [ID(2), "Biología 1"],
      [ID(7), "Cívica A"],
      [ID(9), "Cívica A"],
      [ID(1), "Zoología"],
    ])
    expect(vinculos[0]?.clase.id).toBe(ID(1))
    expect(
      ordenarClasesPorNombre([
        { id: ID(3), nombre: "Cívica" },
        { id: ID(2), nombre: "biología" },
        { id: ID(1), nombre: "Álgebra" },
        { id: ID(0), nombre: "BIOLOGÍA" },
      ]).map((c) => c.id),
    ).toEqual([ID(1), ID(0), ID(2), ID(3)])
    expect(
      clasesParaVincularDe([
        { clases: [{ id: ID(2), nombre: "Cívica" }] },
        {
          clases: [
            { id: ID(2), nombre: "Cívica" },
            { id: ID(1), nombre: "Álgebra" },
          ],
        },
      ]),
    ).toEqual([
      { id: ID(1), nombre: "Álgebra" },
      { id: ID(2), nombre: "Cívica" },
    ])
    expect(
      vinculosDeLasPaginas([
        { vinculos: vinculos.slice(0, 2) },
        { vinculos: vinculos.slice(2, 3) },
      ]).map((v) => v.clase.id),
    ).toEqual([ID(3), ID(2), ID(1)])
  })

  it("VIVO-1I18 (g): origenActualDe en sus cuatro resultados (M-01)", () => {
    const cargados = [vinculo([5, "Biología B"], [4, "Biología A"])]
    expect(origenActualDe(ID(3), ID(1), cargados, false)).toEqual({ tipo: "ninguno" })
    expect(origenActualDe(ID(5), ID(4), cargados, false)).toEqual({ tipo: "mismo" })
    expect(origenActualDe(ID(5), ID(6), cargados, true)).toEqual({
      tipo: "otro",
      nombre: "Biología A",
    })
    expect(origenActualDe(ID(3), ID(1), cargados, true)).toEqual({ tipo: "desconocido" })
    expect(origenActualDe(ID(5), ID(6), undefined, false)).toEqual({ tipo: "desconocido" })
    expect(
      textoDeLaConfirmacionDeCambio({
        tipo: "otro",
        clase: "Biología B",
        actual: "Biología A",
        nuevo: "Biología C",
      }),
    ).toBe(
      "Biología B recibe hoy de Biología A. Si la vinculas a Biología C, dejará de recibir lo nuevo de Biología A y conservará lo que ya recibió.",
    )
    expect(
      textoDeLaConfirmacionDeCambio({
        tipo: "desconocido",
        clase: "Biología B",
        nuevo: "Biología C",
      }),
    ).toBe(
      "No pudimos revisar si Biología B ya recibe de otra clase. Si recibe, al vincularla a Biología C dejará de recibir lo nuevo de su clase de origen actual y conservará lo que ya recibió.",
    )
  })

  it("VIVO-1I18 (h): validarFormularioDeVinculo y eleccionVigente", () => {
    expect(validarFormularioDeVinculo({ claseId: "", origenId: "" })).toEqual({
      claseId: "Elige la clase que recibe",
      origenId: "Elige la clase de origen",
    })
    expect(validarFormularioDeVinculo({ claseId: ID(1), origenId: "" })).toEqual({
      origenId: "Elige la clase de origen",
    })
    expect(validarFormularioDeVinculo({ claseId: ID(1), origenId: ID(1) })).toEqual({
      origenId: VC01,
    })
    expect(validarFormularioDeVinculo({ claseId: ID(1), origenId: ID(2) })).toEqual({})
    const clases = [{ id: ID(1), nombre: "A" }]
    expect(eleccionVigente(ID(1), clases)).toBe(ID(1))
    expect(eleccionVigente(ID(2), clases)).toBe("")
    expect(eleccionVigente("", clases)).toBe("")
    expect(eleccionVigente(ID(2), undefined)).toBe(ID(2))
  })

  it("VIVO-1I18 (i): destinoDelErrorDeVinculo por código, destinoDelErrorDeGrabacion y destinoDelErrorAlQuitar", () => {
    const campos = (texto: string, campo: string) => ({
      tipo: "campos",
      errores: { [campo]: texto },
    })
    expect(destinoDelErrorDeVinculo(error("VINCULO_A_SI_MISMA"))).toEqual(campos(VC01, "origenId"))
    expect(destinoDelErrorDeVinculo(error("CLASE_DE_ORIGEN_NO_ENCONTRADA", "x", 404))).toEqual(
      campos("No encontramos esa clase de origen.", "origenId"),
    )
    expect(destinoDelErrorDeVinculo(error("CLASE_DE_ORIGEN_ARCHIVADA"))).toEqual(
      campos("La clase de origen está archivada.", "origenId"),
    )
    expect(destinoDelErrorDeVinculo(error("CLASE_ARCHIVADA"))).toEqual(
      campos("Esa clase está archivada. Elige una clase activa.", "claseId"),
    )
    expect(destinoDelErrorDeVinculo(error("SIN_ACCESO_A_LA_CLASE", "x", 403))).toEqual(
      campos("Esa clase ya no existe.", "claseId"),
    )
    expect(destinoDelErrorDeVinculo(validacion("claseId: no es válido"))).toEqual(
      campos("Esa clase ya no existe.", "claseId"),
    )
    expect(destinoDelErrorDeVinculo(validacion("origenId: no es válido"))).toEqual(
      campos("No encontramos esa clase de origen.", "origenId"),
    )
    expect(destinoDelErrorDeVinculo(error("VINCULO_EN_CADENA", "Esa clase ya recibe."))).toEqual({
      tipo: "general",
      texto: "Esa clase ya recibe.",
    })
    expect(destinoDelErrorDeVinculo(error("VINCULO_EN_CADENA", "  "))).toEqual({
      tipo: "general",
      texto: EI25,
    })
    expect(destinoDelErrorDeVinculo(error("ROL_NO_PERMITIDO", "x", 403))).toEqual({
      tipo: "general",
      texto: "No tienes permiso para hacer esto.",
    })
    expect(destinoDelErrorDeVinculo(error("ERROR_INTERNO", "x", 500))).toEqual({
      tipo: "general",
      texto: EI25,
    })
    expect(destinoDelErrorDeVinculo(new ApiError("SIN_CONEXION", "x", 0))).toEqual({
      tipo: "general",
      texto: EI25,
    })
    for (const codigo of [
      "ACCESO_RESTRINGIDO",
      "CAMBIO_DE_CONTRASENA_REQUERIDO",
      "NO_AUTENTICADO",
    ]) {
      expect(destinoDelErrorDeVinculo(error(codigo, "x", 403))).toEqual({ tipo: "ninguno" })
      expect(destinoDelErrorDeGrabacion(error(codigo, "x", 403))).toEqual({ tipo: "ninguno" })
      expect(destinoDelErrorAlQuitar(error(codigo, "x", 403))).toEqual({ tipo: "ninguno" })
    }
    const yaNoExiste = { tipo: "ya-no-existe", texto: "Esa grabación ya no existe." }
    expect(destinoDelErrorDeGrabacion(error("GRABACION_NO_ENCONTRADA", "Otro", 404))).toEqual(
      yaNoExiste,
    )
    expect(destinoDelErrorDeGrabacion(validacion("grabacionId: no es válido"))).toEqual(yaNoExiste)
    expect(destinoDelErrorDeGrabacion(validacion("grabacionId.0: x"))).toEqual({
      tipo: "dentro",
      texto: "x",
    })
    expect(destinoDelErrorDeGrabacion(error("CONFIRMACION_REQUERIDA", "Otro"))).toEqual({
      tipo: "dentro",
      texto: "Confirma el borrado de la grabación.",
    })
    expect(destinoDelErrorAlQuitar(error("VINCULO_NO_ENCONTRADO", "x", 404))).toEqual({
      tipo: "aviso",
      texto: VC02,
      sale: true,
    })
    expect(destinoDelErrorAlQuitar(validacion("claseId: x"))).toEqual({
      tipo: "aviso",
      texto: "Esa clase ya no existe.",
      sale: true,
    })
    expect(destinoDelErrorAlQuitar(validacion("claseId.0: x"))).toEqual({
      tipo: "aviso",
      texto: "x",
      sale: false,
    })
    expect(destinoDelErrorAlQuitar(new ApiError("SIN_CONEXION", "x", 0))).toEqual({
      tipo: "aviso",
      texto: EI31,
      sale: false,
    })
  })

  it("VIVO-1I18 (j): las cuatro traducciones recorren ENTRADAS_FUERA_DE_CONTRATO (texto legible, nunca vacío ni con la ruta)", () => {
    expect(ENTRADAS_FUERA_DE_CONTRATO.length).toBeGreaterThan(50)
    for (const entrada of ENTRADAS_FUERA_DE_CONTRATO) {
      const fallo = validacion(entrada.mensaje)
      expect(mensajeDeErrorDeGrabacionAdmin(fallo), entrada.mensaje).toBe(entrada.resto ?? EI19)
      expect(mensajeDeErrorDeVinculo(fallo, "vincular"), entrada.mensaje).toBe(
        entrada.resto ?? EI25,
      )
      expect(mensajeDeErrorDeVinculo(fallo, "quitar"), entrada.mensaje).toBe(entrada.resto ?? EI31)
      expect(mensajeDeConsultaDeGrabacionesAdmin(fallo), entrada.mensaje).toBe(EI11)
      expect(mensajeDeConsultaDeVinculos(fallo), entrada.mensaje).toBe(EI29)
    }
  })

  it("VIVO-1I18 (k): los textos fijos aunque el servidor mande otros; la frase de cursor y el estado de las listas", () => {
    expect(mensajeDeErrorDeGrabacionAdmin(error("GRABACION_NO_ENCONTRADA", "Otro", 404))).toBe(
      "Esa grabación ya no existe.",
    )
    expect(mensajeDeErrorDeVinculo(error("VINCULO_A_SI_MISMA", "Otro"), "vincular")).toBe(VC01)
    expect(mensajeDeErrorDeVinculo(error("VINCULO_NO_ENCONTRADO", "Otro", 404), "quitar")).toBe(
      VC02,
    )
    expect(mensajeDeErrorDeVinculo(error("ERROR_INTERNO", "Otro", 500), "quitar")).toBe(EI31)
    expect(mensajeDeConsultaDeGrabacionesAdmin(validacion("cursor: no es válido"))).toBe(EI13)
    expect(mensajeDeConsultaDeGrabacionesAdmin(validacion("cursorGrabadaEn: no es válido"))).toBe(
      EI13,
    )
    expect(mensajeDeConsultaDeGrabacionesAdmin(error("ERROR_INTERNO", "Otro", 500))).toBe(EI11)
    expect(mensajeDeConsultaDeVinculos(validacion("cursor: no es válido"))).toBe(EI29)
    expect(mensajeDeConsultaDeVinculos(error("ERROR_INTERNO", "Otro", 500))).toBe(EI29)
    const campos = ["cursor", "cursorGrabadaEn"]
    expect(estadoDeLaListaAdmin({ data: undefined, isError: false, error: null }, campos)).toBe(
      "cargando",
    )
    expect(estadoDeLaListaAdmin({ data: undefined, isError: true, error: null }, campos)).toBe(
      "error",
    )
    expect(
      estadoDeLaListaAdmin(
        { data: {}, isError: true, error: new ApiError("SIN_CONEXION", "x", 0) },
        campos,
      ),
    ).toBe("datos")
    expect(
      estadoDeLaListaAdmin(
        { data: {}, isError: true, error: validacion("cursorGrabadaEn: x") },
        campos,
      ),
    ).toBe("error")
    expect(
      estadoDeLaListaAdmin({ data: {}, isError: true, error: error("ROL_NO_PERMITIDO") }, campos),
    ).toBe("error")
  })

  it("VIVO-1I18 (l): las claves nuevas y su alcance", () => {
    expect(claveGrabacionesAdmin("todas")).toEqual(["envivo", "grabaciones", "admin", "todas"])
    expect(claveGrabacionesAdmin("mas-de-un-ano")).toEqual([
      "envivo",
      "grabaciones",
      "admin",
      "mas-de-un-ano",
    ])
    const alcanza = (prefijo: readonly unknown[], clave: readonly unknown[]) =>
      matchQuery({ queryKey: prefijo }, { queryKey: clave, queryHash: "" } as never)
    expect(alcanza(CLAVE_PREFIJO_DE_GRABACIONES, claveGrabacionesAdmin("todas"))).toBe(true)
    expect(alcanza(CLAVE_PREFIJO_DE_GRABACIONES, claveGrabacionesDeClase(ID(1)))).toBe(true)
    expect(alcanza(CLAVE_PREFIJO_DE_GRABACIONES_ADMIN, claveGrabacionesDeClase(ID(1)))).toBe(false)
    expect(alcanza(CLAVE_VINCULOS, CLAVE_CLASES_PARA_VINCULAR)).toBe(false)
    expect(alcanza(CLAVE_CLASES_PARA_VINCULAR, CLAVE_CLASES_INVITABLES)).toBe(false)
    expect(CLAVE_VINCULOS).toEqual(["envivo", "vinculos"])
    expect(CLAVE_CLASES_PARA_VINCULAR).toEqual(["envivo", "vinculables"])
    expect(CLAVE_VINCULAR).toEqual(["envivo", "vincular"])
    expect(claveBorrarGrabacion(ID(1))).toEqual(["envivo", "borrar-grabacion", ID(1)])
    expect(claveQuitarVinculo(ID(1))).toEqual(["envivo", "quitar-vinculo", ID(1)])
  })
})

const DE_01I = [
  "/src/features/envivo/en-vivo-admin-layout.tsx",
  "/src/features/envivo/grabaciones-admin-view.tsx",
  "/src/features/envivo/vinculos-view.tsx",
  "/src/features/envivo/components/lista-de-grabaciones-admin.tsx",
  "/src/features/envivo/components/fila-de-grabacion-admin.tsx",
  "/src/features/envivo/components/dialogo-borrar-grabacion.tsx",
  "/src/features/envivo/components/formulario-vinculo.tsx",
  "/src/features/envivo/components/lista-de-vinculos.tsx",
  "/src/features/envivo/components/fila-de-vinculo.tsx",
  "/src/features/envivo/data.ts",
  "/src/features/envivo/lib.ts",
  "/src/features/envivo/hooks.ts",
  "/src/features/envivo/types.ts",
  "/src/services/envivoService.ts",
]

describe("VIVO-1I21 · revisión estática de lo nuevo de 01i", () => {
  it("VIVO-1I21 (a): ningún archivo de 01i tiene translate-x-[ ni in-data-[", () => {
    const faltan = DE_01I.filter((ruta) => fuentes[ruta] === undefined)
    expect(faltan).toEqual([])
    const fallas = DE_01I.filter((ruta) => /translate-x-\[|in-data-\[/.test(fuentes[ruta] ?? ""))
    expect(fallas).toEqual([])
  })

  it("VIVO-1I21 (b): en-vivo-admin-layout.tsx usa useMatch y no lee pathname", () => {
    const disenio = fuentes["/src/features/envivo/en-vivo-admin-layout.tsx"] ?? ""
    expect(disenio).toMatch(/\buseMatch\(/)
    expect(disenio).not.toMatch(/pathname/)
  })

  it("VIVO-1I21 (c): TRADUCCION_DE_ERRORES_EN_VIVO y TRADUCCION_DE_ERRORES_SALAS siguen iguales", () => {
    expect(TRADUCCION_DE_ERRORES_EN_VIVO.codigosConMensajeDelServidor).toEqual([])
    expect(TRADUCCION_DE_ERRORES_SALAS.codigosConMensajeDelServidor).toEqual([])
    expect(TRADUCCION_DE_ERRORES_EN_VIVO.mensajesPorCodigo.ROL_NO_PERMITIDO).toBe(
      "No tienes permiso para hacer esto.",
    )
    expect(Object.keys(TRADUCCION_DE_ERRORES_EN_VIVO.mensajesPorCodigo).sort()).toEqual(
      [
        "CLASE_ARCHIVADA",
        "CLASE_EN_VIVO_NO_INICIADA",
        "ENVIVO_NO_DISPONIBLE",
        "ROL_NO_PERMITIDO",
        "SALA_LLENA",
        "SESION_MODIFICADA",
        "SESION_NO_ENCONTRADA",
        "SESION_YA_INICIADA",
        "SIN_ACCESO_A_LA_CLASE",
      ].sort(),
    )
    expect(Object.keys(TRADUCCION_DE_ERRORES_SALAS.mensajesPorCodigo)).not.toContain(
      "VINCULO_EN_CADENA",
    )
    expect(Object.keys(TRADUCCION_DE_ERRORES_SALAS.mensajesPorCodigo)).not.toContain(
      "GRABACION_NO_ENCONTRADA",
    )
  })
})
