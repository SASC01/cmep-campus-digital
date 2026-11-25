// ENVIVO-01h (§E8.1, §E8.4, §E8.5): las funciones puras de las salas del administrador en
// features/envivo/lib.ts (VIVO-1H21): el conteo de invitados, los cuerpos, los valores de una sala, la
// validación local, las rutas y la traducción con la tabla común de entradas fuera de contrato.
import { describe, expect, it } from "vitest"

import {
  ENTRADAS_FUERA_DE_CONTRATO,
  RESTOS_SIN_TEXTO_VISIBLE,
} from "@/lib/errores-de-api-fuera-de-contrato"
import { ApiError } from "@/services/apiClient"

import {
  avisoConLaVistaDesmontadaDeSala,
  cuerpoDeCrearSala,
  cuerpoDeEditarSala,
  erroresDelFormularioDeSala,
  esPersonaInvitable,
  estadoDeLaSalaEditada,
  mensajeDeConsultaDeSalas,
  mensajeDeEntradaDeSala,
  mensajeDeErrorDeSala,
  rutaDeClasesInvitables,
  rutaDeLaSala,
  rutaDeLasSalas,
  rutaDePersonasInvitables,
  revisarBusquedaDePersonas,
  terminoDeBusquedaSuficiente,
  textoDeInvitados,
  validarFormularioDeSala,
  valoresDeLaSala,
} from "./lib"

const S10 = "No pudimos cargar las salas. Revisa tu conexión e inténtalo de nuevo."
const S12 = "Las salas cambiaron mientras las veías. Vuelve a abrir En vivo para verlas completas."
const S25 = "No pudimos guardar la sala. Inténtalo de nuevo."
const S26 = "No pudimos borrar la sala. Inténtalo de nuevo."
const S27 = "Otra persona cambió esta sala. Revisa los datos y vuelve a guardar."
const S29 = "Esta sala ya se abrió: no se puede cambiar ni borrar."
const G08 = "Esa sala ya no existe."
const G09 = "No tienes acceso a esta sala."
const T29 = "No pudimos abrir el aula. Inténtalo de nuevo."
const T32 =
  "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos."
const T38 = "No tienes permiso para hacer esto."
const SIN_INVITADOS = "Invita al menos a una clase o a una persona"

const GENERICOS = { guardar: S25, borrar: S26 } as const
const FIJOS: Record<string, string> = {
  SESION_YA_INICIADA: S29,
  SESION_MODIFICADA: S27,
  SESION_NO_ENCONTRADA: G08,
  SIN_ACCESO_A_LA_SALA: G09,
  ENVIVO_NO_DISPONIBLE: T32,
  ROL_NO_PERMITIDO: T38,
}

const validacion = (mensaje: string) => new ApiError("VALIDACION", mensaje, 400)
const id = (prefijo: string, n: number) =>
  `${prefijo}-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`
const claseId = (n: number) => id("2a2b3c4d", n)
const personaId = (n: number) => id("4a4b3c4d", n)
const SALA_ID = id("6a6b3c4d", 1)

// Martes 1 de diciembre de 2026, 10:00 en la hora local.
const AHORA = new Date(2026, 11, 1, 10, 0)

const valores = (extra: Partial<Parameters<typeof cuerpoDeCrearSala>[0]> = {}) => ({
  titulo: "Junta de padres",
  fechaHora: "2026-12-03T17:30",
  duracionMinutos: "90",
  clases: [{ id: claseId(1), nombre: "Historia" }],
  personas: [{ id: personaId(1), nombre: "Ana López", rol: "maestro" as const }],
  ...extra,
})

describe("VIVO-1H21 · las funciones puras de las salas", () => {
  it("VIVO-1H21 (a): textoDeInvitados en sus seis formas", () => {
    const clases = (n: number) =>
      Array.from({ length: n }, (_, i) => ({ id: claseId(i), nombre: `C${String(i)}` }))
    const personas = (n: number) =>
      Array.from({ length: n }, (_, i) => ({
        id: personaId(i),
        nombre: `P${String(i)}`,
        rol: "estudiante" as const,
      }))
    expect(textoDeInvitados({ clases: clases(2), personas: personas(5) })).toBe(
      "2 clases y 5 personas",
    )
    expect(textoDeInvitados({ clases: clases(1), personas: personas(1) })).toBe(
      "1 clase y 1 persona",
    )
    expect(textoDeInvitados({ clases: clases(1), personas: [] })).toBe("1 clase")
    expect(textoDeInvitados({ clases: [], personas: personas(1) })).toBe("1 persona")
    expect(textoDeInvitados({ clases: clases(3), personas: [] })).toBe("3 clases")
    expect(textoDeInvitados({ clases: [], personas: personas(4) })).toBe("4 personas")
  })

  it("VIVO-1H21 (b): los cuerpos llevan inicio en UTC, la duración como número y los ids de los invitados", () => {
    expect(cuerpoDeCrearSala(valores({ titulo: "  Junta de padres " }), { ahora: false })).toEqual({
      titulo: "Junta de padres",
      inicio: new Date(2026, 11, 3, 17, 30).toISOString(),
      duracionMinutos: 90,
      invitados: { claseIds: [claseId(1)], usuarioIds: [personaId(1)] },
    })
    expect(cuerpoDeCrearSala(valores(), { ahora: true }).inicio).toBeNull()
    expect(cuerpoDeEditarSala(valores(), 4)).toEqual({
      titulo: "Junta de padres",
      inicio: new Date(2026, 11, 3, 17, 30).toISOString(),
      duracionMinutos: 90,
      invitados: { claseIds: [claseId(1)], usuarioIds: [personaId(1)] },
      version: 4,
    })
  })

  it("VIVO-1H21 (c): valoresDeLaSala lleva la sala del servidor a los valores del formulario", () => {
    expect(
      valoresDeLaSala({
        id: SALA_ID,
        titulo: "Junta",
        inicio: new Date(2026, 11, 3, 17, 30).toISOString(),
        duracionMinutos: 75,
        abierta: false,
        puedeGestionar: true,
        puedeIniciar: true,
        version: 2,
        invitados: {
          clases: [{ id: claseId(1), nombre: "Historia" }],
          personas: [{ id: personaId(1), nombre: "Ana López", rol: "estudiante" }],
        },
      }),
    ).toEqual({
      titulo: "Junta",
      fechaHora: "2026-12-03T17:30",
      duracionMinutos: "75",
      clases: [{ id: claseId(1), nombre: "Historia" }],
      personas: [{ id: personaId(1), nombre: "Ana López", rol: "estudiante" }],
    })
  })

  it("VIVO-1H21 (d): validarFormularioDeSala: título vacío, fecha pasada, sin invitados, más de 50 clases o 200 personas; «Iniciar ahora» no lee la fecha", () => {
    expect(validarFormularioDeSala(valores(), "nueva", AHORA)).toEqual({})
    expect(validarFormularioDeSala(valores({ titulo: "  " }), "nueva", AHORA)).toEqual({
      titulo: "Escribe el título de la sala",
    })
    expect(validarFormularioDeSala(valores({ fechaHora: "" }), "nueva", AHORA)).toEqual({
      inicio: "Elige la fecha y la hora",
    })
    expect(
      validarFormularioDeSala(valores({ fechaHora: "2026-12-01T09:00" }), "editar", AHORA),
    ).toEqual({ inicio: "La fecha y hora deben ser futuras." })
    expect(validarFormularioDeSala(valores({ clases: [], personas: [] }), "nueva", AHORA)).toEqual({
      invitados: SIN_INVITADOS,
    })
    expect(
      validarFormularioDeSala(
        valores({
          clases: Array.from({ length: 51 }, (_, i) => ({ id: claseId(i), nombre: "C" })),
        }),
        "nueva",
        AHORA,
      ),
    ).toEqual({ invitados: "Puedes invitar hasta 50 clases" })
    expect(
      validarFormularioDeSala(
        valores({
          personas: Array.from({ length: 201 }, (_, i) => ({
            id: personaId(i),
            nombre: "P",
            rol: "estudiante" as const,
          })),
        }),
        "editar",
        AHORA,
      ),
    ).toEqual({ invitados: "Puedes invitar hasta 200 personas" })
    expect(
      validarFormularioDeSala(valores({ fechaHora: "" }), "nueva", AHORA, { inmediata: true }),
    ).toEqual({})
  })

  it("VIVO-1H21 (e): las rutas de las salas, de la lista de clases y de la búsqueda", () => {
    expect(rutaDeLasSalas("proximas", null)).toBe("/api/admin/salas?momento=proximas&limite=20")
    expect(
      rutaDeLasSalas("pasadas", { cursor: SALA_ID, cursorInicio: "2026-11-30T17:00:00.000Z" }),
    ).toBe(
      `/api/admin/salas?momento=pasadas&limite=20&cursor=${SALA_ID}&cursorInicio=2026-11-30T17%3A00%3A00.000Z`,
    )
    expect(rutaDeLaSala(SALA_ID)).toBe(`/api/admin/salas/${SALA_ID}`)
    expect(rutaDeClasesInvitables(null)).toBe("/api/admin/clases?estado=activas&limite=20")
    expect(rutaDeClasesInvitables(claseId(3))).toBe(
      `/api/admin/clases?estado=activas&limite=20&cursor=${claseId(3)}`,
    )
    expect(rutaDePersonasInvitables("Ana López")).toBe(
      "/api/admin/usuarios?q=Ana+L%C3%B3pez&limite=20",
    )
  })

  it("VIVO-1H21 (f): la búsqueda pide 3 letras normalizadas; solo se invitan cuentas activas de alumno o maestro", () => {
    expect(terminoDeBusquedaSuficiente("ab")).toBe(false)
    expect(terminoDeBusquedaSuficiente("  áb  ")).toBe(false)
    expect(terminoDeBusquedaSuficiente("ana")).toBe(true)
    const fila = (rol: "estudiante" | "maestro" | "admin", activo: boolean) => ({
      id: personaId(1),
      nombre: "Ana",
      email: "ana@ejemplo.mx",
      rol,
      activo,
      creadoEn: "2026-01-01T00:00:00.000Z",
    })
    expect(esPersonaInvitable(fila("estudiante", true))).toBe(true)
    expect(esPersonaInvitable(fila("maestro", true))).toBe(true)
    expect(esPersonaInvitable(fila("admin", true))).toBe(false)
    expect(esPersonaInvitable(fila("estudiante", false))).toBe(false)
  })

  it("VIVO-1H21 (g): mensajeDeErrorDeSala (dos acciones), mensajeDeEntradaDeSala y mensajeDeConsultaDeSalas recorren ENTRADAS_FUERA_DE_CONTRATO", () => {
    expect(ENTRADAS_FUERA_DE_CONTRATO.length).toBeGreaterThan(50)
    for (const accion of ["guardar", "borrar"] as const) {
      for (const entrada of ENTRADAS_FUERA_DE_CONTRATO) {
        expect(mensajeDeErrorDeSala(validacion(entrada.mensaje), accion), entrada.mensaje).toBe(
          entrada.resto ?? GENERICOS[accion],
        )
      }
    }
    for (const entrada of ENTRADAS_FUERA_DE_CONTRATO) {
      expect(mensajeDeEntradaDeSala(validacion(entrada.mensaje))).toBe(entrada.resto ?? T29)
      expect(mensajeDeConsultaDeSalas(validacion(entrada.mensaje))).toBe(S10)
    }
    expect(mensajeDeConsultaDeSalas(validacion("cursor: no es válido"))).toBe(S12)
    expect(mensajeDeConsultaDeSalas(validacion("cursorInicio: no es válido"))).toBe(S12)
    expect(mensajeDeConsultaDeSalas(new ApiError("SIN_CONEXION", "x", 0))).toBe(S10)
  })

  it("VIVO-1H21 (h): los textos fijos aunque el servidor mande otros; el genérico de cada acción; salaId da G-08", () => {
    for (const accion of ["guardar", "borrar"] as const) {
      for (const [codigo, texto] of Object.entries(FIJOS)) {
        expect(mensajeDeErrorDeSala(new ApiError(codigo, "Otro texto.", 409), accion)).toBe(texto)
        for (const resto of RESTOS_SIN_TEXTO_VISIBLE) {
          expect(mensajeDeErrorDeSala(new ApiError(codigo, resto, 409), accion)).toBe(texto)
        }
      }
      expect(mensajeDeErrorDeSala(new ApiError("ERROR_INTERNO", "x", 500), accion)).toBe(
        GENERICOS[accion],
      )
      expect(mensajeDeErrorDeSala(new TypeError("Failed to fetch"), accion)).toBe(GENERICOS[accion])
      expect(
        mensajeDeErrorDeSala(validacion("salaId: debe ser un identificador válido"), accion),
      ).toBe(G08)
    }
    expect(
      mensajeDeErrorDeSala(
        validacion("Hay una clase o una persona que ya no se puede invitar."),
        "guardar",
      ),
    ).toBe("Hay una clase o una persona que ya no se puede invitar.")
  })

  it("VIVO-1H21 (i): mensajeDeEntradaDeSala: null solo ante los tres que redirigen; los de la sala por código", () => {
    for (const codigo of [
      "ACCESO_RESTRINGIDO",
      "CAMBIO_DE_CONTRASENA_REQUERIDO",
      "NO_AUTENTICADO",
    ]) {
      expect(mensajeDeEntradaDeSala(new ApiError(codigo, "x", 403))).toBeNull()
    }
    expect(mensajeDeEntradaDeSala(new ApiError("SESION_NO_ENCONTRADA", "x", 404))).toBe(G08)
    expect(mensajeDeEntradaDeSala(new ApiError("ENVIVO_NO_DISPONIBLE", "x", 503))).toBe(T32)
    expect(mensajeDeEntradaDeSala(new ApiError("ERROR_INTERNO", "x", 500))).toBe(T29)
  })

  it("VIVO-1H21 (j): erroresDelFormularioDeSala solo marca los cuatro campos pintados", () => {
    expect(erroresDelFormularioDeSala(validacion("titulo: Escribe el título de la sala"))).toEqual({
      titulo: "Escribe el título de la sala",
    })
    expect(erroresDelFormularioDeSala(validacion(`invitados: ${SIN_INVITADOS}`))).toEqual({
      invitados: SIN_INVITADOS,
    })
    for (const mensaje of [
      "invitados.claseIds.0: Elige una clase válida",
      "version: La versión de la clase en vivo no es válida",
      "cuerpo: No es válido",
      "Hay una clase o una persona que ya no se puede invitar.",
    ]) {
      expect(erroresDelFormularioDeSala(validacion(mensaje)), mensaje).toBeNull()
    }
  })

  it("VIVO-1H21 (k, T-43): estadoDeLaSalaEditada da «no-existe» ante SESION_NO_ENCONTRADA y ante un VALIDACION de salaId; otro error al abrir, «error»", () => {
    const sala = { sala: { puedeGestionar: true } }
    for (const error of [
      new ApiError("SESION_NO_ENCONTRADA", "x", 404),
      validacion("salaId: debe ser un identificador válido"),
    ]) {
      expect(estadoDeLaSalaEditada({ data: undefined, isError: true, error }, false)).toBe(
        "no-existe",
      )
      expect(estadoDeLaSalaEditada({ data: sala, isError: true, error }, true)).toBe("no-existe")
    }
    for (const error of [
      new ApiError("SIN_CONEXION", "x", 0),
      new ApiError("ERROR_INTERNO", "x", 500),
      validacion("limite: debe ser un número"),
    ]) {
      expect(estadoDeLaSalaEditada({ data: undefined, isError: true, error }, false)).toBe("error")
    }
  })

  it("VIVO-1H21 (l, T-42): con la vista desmontada, SESION_YA_INICIADA avisa S-29 y el 404, G-08; lo que redirige, nada", () => {
    expect(avisoConLaVistaDesmontadaDeSala(new ApiError("SESION_YA_INICIADA", "x", 409))).toBe(
      "Esta sala ya se abrió: no se puede cambiar ni borrar.",
    )
    expect(avisoConLaVistaDesmontadaDeSala(new ApiError("SESION_NO_ENCONTRADA", "x", 404))).toBe(
      "Esa sala ya no existe.",
    )
    expect(avisoConLaVistaDesmontadaDeSala(new ApiError("ACCESO_RESTRINGIDO", "x", 403))).toBeNull()
  })

  it("VIVO-1H21 (m, PARADA): revisarBusquedaDePersonas con el criterio del servidor: corto, largo (normalizado o crudo), con el carácter nulo y justo 120", () => {
    const nulo = String.fromCharCode(0)
    expect(revisarBusquedaDePersonas("ab")).toBe("corto")
    expect(revisarBusquedaDePersonas("a".repeat(121))).toBe("largo")
    expect(revisarBusquedaDePersonas(`ana${" ".repeat(1000)}`)).toBe("largo")
    expect(revisarBusquedaDePersonas(`ana${nulo}`)).toBe("sin-pedir")
    expect(revisarBusquedaDePersonas("a".repeat(120))).toBe("pedir")
    expect(revisarBusquedaDePersonas("ana")).toBe("pedir")
  })
})
