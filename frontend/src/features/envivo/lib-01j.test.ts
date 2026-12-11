// ENVIVO-01jb (§E10.7, §E10.9, §E10.11): las funciones puras de las series de clases en vivo (VIVO-1JB-01
// a 05), con Date fijo (N-38) y la zona real del proceso (las pruebas no la falsean).
import { expandirSerie, fechaLocal, revisarSerie } from "@campus/shared"
import { describe, expect, it, vi } from "vitest"

import { ENTRADAS_FUERA_DE_CONTRATO } from "@/lib/errores-de-api-fuera-de-contrato"
import { ApiError } from "@/services/apiClient"

import { GENERICOS_DE_SERIES, GENERICOS_DE_SERIES_SIN_PROMESA, TEXTOS_SERIES } from "./data"
import {
  aplicacionDeLaRespuesta,
  avisoDeSerieFueraDeLaVista,
  camposPintadosDeLaVista,
  conteoDeLaSerie,
  cuerpoDeEditarSiguientes,
  cuerpoDeProgramarSerie,
  desdeDeLaCola,
  destinoDelErrorDeLaSerie,
  destinoEnLaVista,
  fechaDeFinVisible,
  idsDeLaCola,
  mensajeDeErrorDeSerie,
  nombreDeLaZona,
  ofreceElAlcance,
  rutaDeLasSiguientes,
  textoDeLaRepeticion,
  textoDelBotonProgramar,
  validarFormularioDeLaSerie,
  valoresDeLaSerie,
  zonaDelNavegador,
  zonaDistintaDeLaDelNavegador,
} from "./lib"
import type {
  SesionConSerie,
  SesionEnVivo,
  ValoresDeLaSerie,
  ValoresDelFormularioDeSesion,
  VistaDelFormulario,
} from "./types"

// Lunes 7 de diciembre de 2026, 10:00 en la hora local: lejos de la medianoche.
const AHORA = new Date(2026, 11, 7, 10, 0)

const conRelojEn = <T>(instante: Date, trabajo: () => T): T => {
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(instante)
  try {
    return trabajo()
  } finally {
    vi.useRealTimers()
  }
}

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const SERIE_ID = "6a6b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const OTRA_SERIE_ID = "6a6b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d02"
const idSesion = (n: number) => `5a5b3c4d-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`

const BASE: ValoresDelFormularioDeSesion = {
  titulo: "  Repaso final ",
  fechaHora: "",
  duracionMinutos: "90",
}

const sesion = (n: number, inicio: string, extra: Partial<SesionEnVivo> = {}): SesionEnVivo => ({
  id: idSesion(n),
  titulo: `Clase ${String(n)}`,
  inicio,
  duracionMinutos: 60,
  abierta: false,
  puedeGestionar: true,
  puedeIniciar: true,
  version: 0,
  ...extra,
})

// Una serie de America/Mexico_City los lunes a las 00:30 (06:30 UTC; sin horario de verano desde 2022).
const ancla = (extra: Partial<SesionConSerie["serie"]> = {}): SesionConSerie => ({
  ...sesion(1, "2027-03-08T06:30:00.000Z"),
  serie: {
    id: SERIE_ID,
    dias: [1],
    hasta: "2027-04-26",
    zona: "America/Mexico_City",
    version: 3,
    ...extra,
  },
})

// Una zona distinta de la del proceso, elegida por el caso.
const zonaAjena = () =>
  zonaDelNavegador() === "Pacific/Kiritimati" ? "America/Mexico_City" : "Pacific/Kiritimati"

const validacion = (mensaje: string) => new ApiError("VALIDACION", mensaje, 400)
const error = (codigo: string, estado = 409, mensaje = "Texto del servidor") =>
  new ApiError(codigo, mensaje, estado)

const RE20 = TEXTOS_SERIES.serieModificada
const RE25 = GENERICOS_DE_SERIES.guardar
const RE26 = GENERICOS_DE_SERIES.cancelar

describe("VIVO-1JB-01 · La validación local y el conteo", () => {
  it("VIVO-1JB-01 (a): validarFormularioDeLaSerie y conteoDeLaSerie dan lo mismo que revisarSerie con la zona del navegador y Date fijo", () => {
    conRelojEn(AHORA, () => {
      const zona = zonaDelNavegador()
      const hoy = fechaLocal(new Date(), zona)
      const valores: ValoresDeLaSerie = {
        repeticion: "semana",
        dias: [5, 1, 3],
        hora: "18:00",
        desde: hoy,
        hasta: "2026-12-18",
      }
      const revision = revisarSerie({
        dias: [1, 3, 5],
        hora: "18:00",
        desde: hoy,
        hasta: "2026-12-18",
        zona,
        ahora: new Date(),
        fechasOcupadas: new Set<string>(),
        modo: "nueva",
      })
      if (revision.tipo !== "ok") throw new Error("Precondición: la revisión de la serie es válida")
      expect(validarFormularioDeLaSerie(valores, BASE, "semana", new Date(), zona)).toEqual({})
      const conteo = conteoDeLaSerie(valores, BASE, "semana", new Date(), zona)
      const primera = revision.inicios.at(0)
      const ultima = revision.inicios.at(-1)
      if (primera === undefined || ultima === undefined) throw new Error("Precondición: inicios")
      expect(conteo).toEqual({
        total: revision.inicios.length,
        primera: fechaLocal(primera, zona),
        ultima: fechaLocal(ultima, zona),
      })
      expect(conteo?.total).toBe(6)
      const expansion = expandirSerie({
        dias: [1, 3, 5],
        hora: "18:00",
        desde: hoy,
        hasta: "2026-12-18",
        zona,
        fechasOcupadas: new Set<string>(),
      })
      expect(expansion.map((instante) => instante.toISOString())).toEqual(
        revision.inicios.map((instante) => instante.toISOString()),
      )
    })
  })

  it.each([
    [
      "la fecha de fin antes de la de inicio",
      { dias: [1], hora: "18:00", desde: "2026-12-14", hasta: "2026-12-10" },
    ],
    ["más de 6 meses", { dias: [1], hora: "18:00", desde: "2026-12-14", hasta: "2027-07-01" }],
    [
      "la fecha de inicio antes de hoy",
      { dias: [1], hora: "18:00", desde: "2026-12-01", hasta: "2026-12-18" },
    ],
    [
      "sin clases en esos días",
      { dias: [6], hora: "18:00", desde: "2026-12-07", hasta: "2026-12-11" },
    ],
  ])(
    "VIVO-1JB-01 (b): con %s, el error de revisarSerie va bajo su campo y el conteo es null",
    (_nombre, datos) => {
      conRelojEn(AHORA, () => {
        const zona = zonaDelNavegador()
        const revision = revisarSerie({
          ...datos,
          zona,
          ahora: new Date(),
          fechasOcupadas: new Set<string>(),
          modo: "nueva",
        })
        if (revision.tipo !== "error") throw new Error("Precondición: la revisión da un error")
        const valores: ValoresDeLaSerie = { repeticion: "semana", ...datos }
        expect(validarFormularioDeLaSerie(valores, BASE, "semana", new Date(), zona)).toEqual({
          [revision.campo]: revision.mensaje,
        })
        expect(conteoDeLaSerie(valores, BASE, "semana", new Date(), zona)).toBeNull()
      })
    },
  )

  it("VIVO-1JB-01 (c): sin días, sin hora y sin fechas, cada error bajo su campo y el conteo null; «Cada día» manda [1, 2, 3, 4, 5]", () => {
    conRelojEn(AHORA, () => {
      const zona = zonaDelNavegador()
      const vacios: ValoresDeLaSerie = {
        repeticion: "semana",
        dias: [],
        hora: "",
        desde: "",
        hasta: "",
      }
      expect(validarFormularioDeLaSerie(vacios, BASE, "semana", new Date(), zona)).toEqual({
        dias: "Elige al menos un día",
        hora: "Elige la hora",
        desde: "Elige la fecha de inicio",
        hasta: "Elige la fecha de fin",
      })
      expect(conteoDeLaSerie(vacios, BASE, "semana", new Date(), zona)).toBeNull()
      const cadaDia: ValoresDeLaSerie = {
        repeticion: "dia",
        dias: [],
        hora: "18:00",
        desde: "2026-12-07",
        hasta: "2026-12-11",
      }
      expect(cuerpoDeProgramarSerie(cadaDia, BASE, zona).dias).toEqual([1, 2, 3, 4, 5])
      expect(validarFormularioDeLaSerie(cadaDia, BASE, "dia", new Date(), zona)).toEqual({})
      expect(conteoDeLaSerie(cadaDia, BASE, "dia", new Date(), zona)?.total).toBe(5)
    })
  })

  it("VIVO-1JB-01 (d): en «siguientes», con la zona de la serie (America/Mexico_City), el ancla del lunes 06:30 UTC da «00:30», el lunes marcado y desde el lunes, sea cual sea la zona del proceso", () => {
    const deLaCola = ancla()
    expect(valoresDeLaSerie(deLaCola)).toEqual({
      repeticion: "semana",
      dias: [1],
      hora: "00:30",
      desde: "2027-03-08",
      hasta: "2027-04-26",
    })
    expect(desdeDeLaCola(deLaCola)).toBe("2027-03-08")
  })

  it("VIVO-1JB-01 (e): zonaDistintaDeLaDelNavegador compara las zonas resueltas (O-09): otra zona ⇒ true; la del proceso y su forma en minúsculas ⇒ false; una zona que Intl no conoce compara el texto sin lanzar", () => {
    const delProceso = zonaDelNavegador()
    const enMinusculas = delProceso.toLowerCase()
    const resuelta = new Intl.DateTimeFormat("en-US", { timeZone: enMinusculas }).resolvedOptions()
      .timeZone
    expect(resuelta, "Precondición: la forma en minúsculas resuelve a la zona del proceso").toBe(
      delProceso,
    )
    expect(zonaDistintaDeLaDelNavegador(ancla({ zona: zonaAjena() }))).toBe(true)
    expect(zonaDistintaDeLaDelNavegador(ancla({ zona: delProceso }))).toBe(false)
    expect(zonaDistintaDeLaDelNavegador(ancla({ zona: enMinusculas }))).toBe(false)
    expect(() => zonaDistintaDeLaDelNavegador(ancla({ zona: "Marte/Olimpo" }))).not.toThrow()
    expect(zonaDistintaDeLaDelNavegador(ancla({ zona: "Marte/Olimpo" }))).toBe(true)
  })

  it("VIVO-1JB-01 (f): textoDelBotonProgramar (DH-65 (c)): null ⇒ «Programar»; 1 ⇒ «Programar 1 clase en vivo»; 24 ⇒ «Programar 24 clases en vivo»", () => {
    expect(textoDelBotonProgramar(null)).toBe("Programar")
    expect(textoDelBotonProgramar({ total: 1, primera: "2026-12-07", ultima: "2026-12-07" })).toBe(
      "Programar 1 clase en vivo",
    )
    expect(textoDelBotonProgramar({ total: 24, primera: "2026-12-07", ultima: "2027-01-29" })).toBe(
      "Programar 24 clases en vivo",
    )
  })

  // N-49: el sustituto de Intl.DateTimeFormat es una función (se llama con new).
  const conNombreFalso = <T>(
    fabrica: () => { formatToParts: () => Intl.DateTimeFormatPart[] },
    trabajo: () => T,
  ): T => {
    const espia = vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function falso() {
      return fabrica() as unknown as Intl.DateTimeFormat
    } as unknown as typeof Intl.DateTimeFormat)
    try {
      return trabajo()
    } finally {
      espia.mockRestore()
    }
  }

  const partes = (nombre: string | null): Intl.DateTimeFormatPart[] => [
    { type: "hour", value: "6" },
    ...(nombre === null ? [] : [{ type: "timeZoneName" as const, value: nombre }]),
  ]

  it.each([
    ["sin parte timeZoneName", null, "America/Mexico_City"],
    ["con «   »", "   ", "America/Mexico_City"],
    ["con «GMT-06:00»", "GMT-06:00", "America/Mexico_City"],
    ["con «UTC»", "UTC", "America/Mexico_City"],
    ["con «hora del centro»", "hora del centro", "hora del centro"],
  ])(
    "VIVO-1JB-01 (g): nombreDeLaZona, con Intl.DateTimeFormat sustituido %s, da «%s» ⇒ «%s»",
    (_nombre, nombre, esperado) => {
      const resultado = conNombreFalso(
        () => ({ formatToParts: () => partes(nombre) }),
        () => nombreDeLaZona("America/Mexico_City"),
      )
      expect(resultado).toBe(esperado)
    },
  )

  it("VIVO-1JB-01 (h): nombreDeLaZona, con Intl.DateTimeFormat que lanza, da el IANA; con el Intl real, «Marte/Olimpo» no lanza y America/Mexico_City no da un desfase", () => {
    const lanzando = conNombreFalso(
      () => {
        throw new RangeError("Invalid time zone specified")
      },
      () => nombreDeLaZona("America/Mexico_City"),
    )
    expect(lanzando).toBe("America/Mexico_City")
    expect(nombreDeLaZona("Marte/Olimpo")).toBe("Marte/Olimpo")
    const real = nombreDeLaZona("America/Mexico_City")
    expect(real.trim()).not.toBe("")
    const esElIana = real === "America/Mexico_City"
    const esUnNombre = !real.startsWith("GMT") && !real.startsWith("UTC")
    expect(esElIana || esUnNombre, real).toBe(true)
  })
})

describe("VIVO-1JB-02 · La etiqueta de la repetición", () => {
  it("VIVO-1JB-02 (a): fechaDeFinVisible(«2027-06-04») da el viernes 4 de junio de 2027 en la zona real", () => {
    const visible = fechaDeFinVisible("2027-06-04")
    expect(visible).toMatch(/^viernes,? 4 de junio de 2027$/)
  })

  it.each([
    [[1, 3, 5], "Se repite los lunes, miércoles y viernes hasta el "],
    [[1, 2, 3, 4, 5], "Se repite de lunes a viernes hasta el "],
    [[1, 2, 3, 4, 5, 6, 7], "Se repite todos los días hasta el "],
    [[6], "Se repite los sábados hasta el "],
    [[6, 7], "Se repite los sábados y domingos hasta el "],
  ])("VIVO-1JB-02 (b): los días %j ⇒ «%s…»", (dias, inicio) => {
    const fecha = fechaDeFinVisible("2027-06-04")
    expect(textoDeLaRepeticion({ id: SERIE_ID, dias, hasta: "2027-06-04" })).toBe(
      `${inicio}${fecha}`,
    )
  })
})

describe("VIVO-1JB-03 · Las traducciones y los destinos", () => {
  it("VIVO-1JB-03 (a): mensajeDeErrorDeSerie recorre ENTRADAS_FUERA_DE_CONTRATO con las dos acciones (texto legible, nunca vacío ni con la ruta)", () => {
    expect(ENTRADAS_FUERA_DE_CONTRATO.length).toBeGreaterThan(50)
    for (const entrada of ENTRADAS_FUERA_DE_CONTRATO) {
      const fallo = validacion(entrada.mensaje)
      expect(mensajeDeErrorDeSerie(fallo, "guardar"), entrada.mensaje).toBe(entrada.resto ?? RE25)
      expect(mensajeDeErrorDeSerie(fallo, "cancelar"), entrada.mensaje).toBe(entrada.resto ?? RE26)
    }
  })

  it("VIVO-1JB-03 (b): los códigos de la serie dan sus textos fijos aunque el servidor mande otros", () => {
    expect(mensajeDeErrorDeSerie(error("SERIE_MODIFICADA"), "guardar")).toBe(RE20)
    expect(mensajeDeErrorDeSerie(error("SESION_SIN_SERIE"), "cancelar")).toBe(
      TEXTOS_SERIES.sinSerie,
    )
    expect(mensajeDeErrorDeSerie(error("SESION_TERMINADA"), "guardar")).toBe(
      TEXTOS_SERIES.terminada,
    )
    expect(mensajeDeErrorDeSerie(error("ERROR_INTERNO", 500), "guardar")).toBe(RE25)
    expect(mensajeDeErrorDeSerie(new TypeError("Failed to fetch"), "cancelar")).toBe(RE26)
  })

  it("VIVO-1JB-03 (c): avisoDeSerieFueraDeLaVista: lo que redirige ⇒ null; desmontada, el aviso completo; en solo lectura, sin promesa, el código sin promesa con su texto y el conflicto en silencio", () => {
    for (const soloLectura of [false, true]) {
      expect(
        avisoDeSerieFueraDeLaVista(error("ACCESO_RESTRINGIDO", 403), "guardar", soloLectura),
      ).toBeNull()
      expect(
        avisoDeSerieFueraDeLaVista(error("NO_AUTENTICADO", 401), "cancelar", soloLectura),
      ).toBeNull()
    }
    const red = new TypeError("Failed to fetch")
    expect(avisoDeSerieFueraDeLaVista(red, "guardar", false)).toBe(RE25)
    expect(avisoDeSerieFueraDeLaVista(red, "cancelar", false)).toBe(RE26)
    expect(avisoDeSerieFueraDeLaVista(error("SERIE_MODIFICADA"), "guardar", false)).toBe(RE20)
    expect(avisoDeSerieFueraDeLaVista(red, "guardar", true)).toBe(
      GENERICOS_DE_SERIES_SIN_PROMESA.guardar,
    )
    expect(avisoDeSerieFueraDeLaVista(error("ERROR_INTERNO", 500), "cancelar", true)).toBe(
      GENERICOS_DE_SERIES_SIN_PROMESA.cancelar,
    )
    const archivada = error("CLASE_ARCHIVADA")
    expect(avisoDeSerieFueraDeLaVista(archivada, "guardar", true)).toBe(
      mensajeDeErrorDeSerie(archivada, "guardar"),
    )
    expect(avisoDeSerieFueraDeLaVista(archivada, "guardar", true)).not.toBe(RE25)
    expect(avisoDeSerieFueraDeLaVista(error("SERIE_MODIFICADA"), "guardar", true)).toBeNull()
    expect(avisoDeSerieFueraDeLaVista(error("SESION_TERMINADA"), "cancelar", true)).toBeNull()
  })

  it("VIVO-1JB-03 (d): destinoDelErrorDeLaSerie por modo: «dias» en «dia», «desde» en «siguientes» y «version» en cualquiera ⇒ general, nunca un campo", () => {
    expect(destinoDelErrorDeLaSerie(validacion("dias: Elige al menos un día"), "dia")).toEqual({
      tipo: "general",
      texto: "Elige al menos un día",
    })
    expect(destinoDelErrorDeLaSerie(validacion("dias: Elige al menos un día"), "semana")).toEqual({
      tipo: "campos",
      errores: { dias: "Elige al menos un día" },
    })
    const desde = "desde: La fecha de inicio no puede ser anterior a hoy"
    expect(destinoDelErrorDeLaSerie(validacion(desde), "siguientes")).toEqual({
      tipo: "general",
      texto: "La fecha de inicio no puede ser anterior a hoy",
    })
    expect(destinoDelErrorDeLaSerie(validacion(desde), "semana")).toEqual({
      tipo: "campos",
      errores: { desde: "La fecha de inicio no puede ser anterior a hoy" },
    })
    for (const modo of ["semana", "dia", "siguientes"] as const) {
      expect(
        destinoDelErrorDeLaSerie(validacion("version: La versión de la serie no es válida"), modo),
      ).toEqual({ tipo: "general", texto: "La versión de la serie no es válida" })
    }
  })

  it("VIVO-1JB-03 (e): destinoDelErrorDeLaSerie: el conflicto solo en «siguientes»; ya iniciada y sin serie cierran; no encontrada y terminada sacan la fila; lo que redirige, nada", () => {
    expect(destinoDelErrorDeLaSerie(error("SERIE_MODIFICADA"), "siguientes")).toEqual({
      tipo: "conflicto",
      texto: RE20,
    })
    expect(destinoDelErrorDeLaSerie(error("SESION_SIN_SERIE"), "siguientes")).toEqual({
      tipo: "aviso",
      texto: TEXTOS_SERIES.sinSerie,
      despues: "cerrar",
    })
    expect(destinoDelErrorDeLaSerie(error("SESION_TERMINADA"), "siguientes")).toEqual({
      tipo: "aviso",
      texto: TEXTOS_SERIES.terminada,
      despues: "salir",
    })
    expect(
      destinoDelErrorDeLaSerie(error("SESION_NO_ENCONTRADA", 404), "siguientes"),
    ).toMatchObject({ tipo: "aviso", despues: "salir" })
    expect(destinoDelErrorDeLaSerie(error("SESION_YA_INICIADA"), "siguientes")).toMatchObject({
      tipo: "aviso",
      despues: "cerrar",
    })
    expect(destinoDelErrorDeLaSerie(error("CLASE_ARCHIVADA"), "semana")).toMatchObject({
      tipo: "aviso",
      despues: "nada",
    })
    expect(destinoDelErrorDeLaSerie(error("ACCESO_RESTRINGIDO", 403), "semana")).toEqual({
      tipo: "ninguno",
    })
    expect(destinoDelErrorDeLaSerie(new TypeError("Failed to fetch"), "semana")).toEqual({
      tipo: "general",
      texto: RE25,
    })
  })
})

describe("VIVO-1JB-04 · Las filas cargadas de la cola", () => {
  it("VIVO-1JB-04: idsDeLaCola: la misma serie, desde el inicio del ancla y sin abrir; otra serie, una suelta, una anterior y una abierta quedan fuera", () => {
    const deLaCola = ancla()
    const serie = deLaCola.serie
    const filas: SesionEnVivo[] = [
      sesion(9, "2027-03-01T06:30:00.000Z", { serie }),
      deLaCola,
      sesion(2, "2027-03-15T06:30:00.000Z", { serie }),
      sesion(3, "2027-03-22T06:30:00.000Z", { serie, abierta: true }),
      sesion(4, "2027-03-29T06:30:00.000Z", { serie: { ...serie, id: OTRA_SERIE_ID } }),
      sesion(5, "2027-03-30T06:30:00.000Z"),
      sesion(6, "2027-04-05T06:30:00.000Z", { serie }),
    ]
    expect(idsDeLaCola(filas, deLaCola)).toEqual([idSesion(1), idSesion(2), idSesion(6)])
  })

  it("VIVO-1JB-04 (b): ofreceElAlcance (N-46): false sin zona, sin versión, fuera de «Próximas», sin gestionar o en solo lectura; true con las dos", () => {
    const completa = ancla()
    const sinZona = {
      id: completa.serie.id,
      dias: completa.serie.dias,
      hasta: "2027-04-26",
      version: 3,
    }
    const sinVersion = {
      id: completa.serie.id,
      dias: completa.serie.dias,
      hasta: "2027-04-26",
      zona: "America/Mexico_City",
    }
    expect(ofreceElAlcance(completa, true, false, "proximas")).toBe(true)
    expect(ofreceElAlcance({ ...completa, serie: sinZona }, true, false, "proximas")).toBe(false)
    expect(ofreceElAlcance({ ...completa, serie: sinVersion }, true, false, "proximas")).toBe(false)
    expect(ofreceElAlcance(completa, true, false, "pasadas")).toBe(false)
    expect(ofreceElAlcance(completa, false, false, "proximas")).toBe(false)
    expect(ofreceElAlcance(completa, true, true, "proximas")).toBe(false)
    expect(ofreceElAlcance(sesion(7, "2027-03-08T06:30:00.000Z"), true, false, "proximas")).toBe(
      false,
    )
  })
})

describe("VIVO-1JB-05 · Los cuerpos y la ruta", () => {
  it("VIVO-1JB-05 (a): programar lleva la zona del navegador, el título normalizado y la duración como número", () => {
    const zona = zonaDelNavegador()
    const cuerpo = cuerpoDeProgramarSerie(
      {
        repeticion: "semana",
        dias: [5, 1],
        hora: "18:00",
        desde: "2026-12-07",
        hasta: "2026-12-18",
      },
      BASE,
      zona,
    )
    expect(cuerpo).toEqual({
      titulo: "Repaso final",
      duracionMinutos: 90,
      dias: [1, 5],
      hora: "18:00",
      desde: "2026-12-07",
      hasta: "2026-12-18",
      zona,
    })
    expect(Object.keys(cuerpo).sort()).toEqual(
      ["desde", "dias", "duracionMinutos", "hasta", "hora", "titulo", "zona"].sort(),
    )
  })

  it("VIVO-1JB-05 (b): «Esta y las siguientes» no lleva zona ni desde y lleva la versión de la serie", () => {
    const deLaCola = ancla()
    const cuerpo = cuerpoDeEditarSiguientes(
      valoresDeLaSerie(deLaCola),
      BASE,
      deLaCola.serie.version,
    )
    expect(cuerpo).toEqual({
      titulo: "Repaso final",
      duracionMinutos: 90,
      dias: [1],
      hora: "00:30",
      hasta: "2027-04-26",
      version: 3,
    })
    expect(Object.keys(cuerpo)).not.toContain("zona")
    expect(Object.keys(cuerpo)).not.toContain("desde")
  })

  it("VIVO-1JB-05 (c): la ruta del DELETE de la cola no lleva consulta", () => {
    const ruta = rutaDeLasSiguientes(CLASE_ID, idSesion(1))
    expect(ruta).toBe(`/api/clases/${CLASE_ID}/sesiones-en-vivo/${idSesion(1)}/siguientes`)
    expect(ruta).not.toContain("?")
  })
})

describe("VIVO-1JB-21 · El destino del error en la vista que se ve (T-55, M-14)", () => {
  // Los campos de cada vista, escritos a mano (§E10.7), no leídos de data.ts.
  const PINTADOS: Record<VistaDelFormulario, readonly string[]> = {
    programar: ["titulo", "inicio", "duracionMinutos"],
    editar: ["titulo", "inicio", "duracionMinutos"],
    semana: ["titulo", "dias", "hora", "desde", "hasta", "duracionMinutos"],
    dia: ["titulo", "hora", "desde", "hasta", "duracionMinutos"],
    siguientes: ["titulo", "dias", "hora", "hasta", "duracionMinutos"],
  }
  const VISTAS = Object.keys(PINTADOS) as VistaDelFormulario[]
  const CAMPOS = ["titulo", "inicio", "duracionMinutos", "dias", "hora", "desde", "hasta"]

  it("VIVO-1JB-21 (lib a): camposPintadosDeLaVista da los campos de cada una de las cinco vistas", () => {
    for (const vista of VISTAS) {
      expect([...camposPintadosDeLaVista(vista)].sort()).toEqual([...PINTADOS[vista]].sort())
    }
  })

  it("VIVO-1JB-21 (lib b): un campo de la vista del envío queda bajo su campo solo si lo pintan las dos vistas; si no, su texto va al mensaje del formulario", () => {
    let pares = 0
    for (const enviadaEn of VISTAS) {
      for (const campo of CAMPOS) {
        if (!PINTADOS[enviadaEn].includes(campo)) continue
        for (const vista of VISTAS) {
          const destino = { tipo: "campos" as const, errores: { [campo]: `Texto de ${campo}` } }
          const esperado = PINTADOS[vista].includes(campo)
            ? destino
            : { tipo: "general", texto: `Texto de ${campo}` }
          expect(
            destinoEnLaVista(destino, enviadaEn, vista),
            `${campo}: ${enviadaEn} → ${vista}`,
          ).toEqual(esperado)
          pares += 1
        }
      }
    }
    // 3 + 3 + 6 + 5 + 5 campos por vista del envío, por las cinco vistas que se ven.
    expect(pares).toBe(110)
  })

  it("VIVO-1JB-21 (lib c): «dias» enviado en «Cada semana» y visto en «Cada día» o «No se repite» va al mensaje; «inicio» de «Solo esta» en «Esta y las siguientes», también", () => {
    const dias = { tipo: "campos" as const, errores: { dias: "Elige al menos un día" } }
    expect(destinoEnLaVista(dias, "semana", "dia")).toEqual({
      tipo: "general",
      texto: "Elige al menos un día",
    })
    expect(destinoEnLaVista(dias, "semana", "programar")).toEqual({
      tipo: "general",
      texto: "Elige al menos un día",
    })
    expect(destinoEnLaVista(dias, "semana", "semana")).toBe(dias)
    const inicio = { tipo: "campos" as const, errores: { inicio: "La fecha ya pasó" } }
    expect(destinoEnLaVista(inicio, "editar", "siguientes")).toEqual({
      tipo: "general",
      texto: "La fecha ya pasó",
    })
    expect(destinoEnLaVista(inicio, "editar", "editar")).toBe(inicio)
  })

  it("VIVO-1JB-21 (lib d): el conflicto en otra vista pasa al mensaje con su mismo texto; en la del envío queda igual", () => {
    for (const enviadaEn of VISTAS) {
      for (const vista of VISTAS) {
        const conflicto = { tipo: "conflicto" as const, texto: RE20 }
        const esperado = enviadaEn === vista ? conflicto : { tipo: "general", texto: RE20 }
        expect(destinoEnLaVista(conflicto, enviadaEn, vista), `${enviadaEn} → ${vista}`).toEqual(
          esperado,
        )
      }
    }
  })

  it("VIVO-1JB-21 (lib e): «aviso», «general» y «ninguno» quedan igual en cualquier par de vistas", () => {
    const destinos = [
      { tipo: "aviso" as const, texto: TEXTOS_SERIES.sinSerie, despues: "cerrar" as const },
      { tipo: "aviso" as const, texto: TEXTOS_SERIES.terminada, despues: "salir" as const },
      { tipo: "aviso" as const, texto: "La clase está archivada", despues: "nada" as const },
      { tipo: "general" as const, texto: RE25 },
      { tipo: "ninguno" as const },
    ]
    for (const destino of destinos) {
      for (const enviadaEn of VISTAS) {
        for (const vista of VISTAS) {
          expect(destinoEnLaVista(destino, enviadaEn, vista)).toBe(destino)
        }
      }
    }
  })

  it("VIVO-1JB-21 (lib f): sobre los destinos reales: un VALIDACION de «dias» en «Cada día» enviado en «Cada semana» y un SERIE_MODIFICADA visto en «Solo esta» van al mensaje sin la ruta", () => {
    expect(
      destinoEnLaVista(
        destinoDelErrorDeLaSerie(validacion("dias: Elige al menos un día"), "semana"),
        "semana",
        "dia",
      ),
    ).toEqual({ tipo: "general", texto: "Elige al menos un día" })
    expect(
      destinoEnLaVista(
        destinoDelErrorDeLaSerie(error("SERIE_MODIFICADA"), "siguientes"),
        "siguientes",
        "editar",
      ),
    ).toEqual({ tipo: "general", texto: RE20 })
  })
})

// ---------- VIVO-1JB-25: lo que el render pinta de una respuesta (T-58, §E10.V) ----------

describe("VIVO-1JB-25 · aplicacionDeLaRespuesta", () => {
  const TODAS: readonly VistaDelFormulario[] = [
    "programar",
    "editar",
    "semana",
    "dia",
    "siguientes",
  ]
  const DE_LA_SESION: readonly VistaDelFormulario[] = ["programar", "editar"]

  it.each(TODAS)(
    "VIVO-1JB-25 (%s): «campos» con uno y con dos campos: los errores tal cual, sin error general ni conflicto, y el foco al primero en el orden de la vista",
    (vista) => {
      const deSesion = DE_LA_SESION.includes(vista)
      const uno = { titulo: "Escribe un título más corto" }
      expect(aplicacionDeLaRespuesta({ tipo: "campos", errores: uno }, vista)).toEqual({
        errores: uno,
        errorGeneral: null,
        registraConflicto: false,
        campoConFoco: "titulo",
      })
      // En la sesión, «Duración» va antes que «Días» (que no pinta); en la serie, «Días» va antes.
      const dos = { duracionMinutos: "Elige la duración", dias: "Elige al menos un día" }
      expect(aplicacionDeLaRespuesta({ tipo: "campos", errores: dos }, vista)).toEqual({
        errores: dos,
        errorGeneral: null,
        registraConflicto: false,
        campoConFoco: deSesion ? "duracionMinutos" : "dias",
      })
      // Un campo que el orden de la vista no tiene: sin foco.
      const fuera = { hora: "Elige la hora" }
      expect(aplicacionDeLaRespuesta({ tipo: "campos", errores: fuera }, vista)).toEqual({
        errores: fuera,
        errorGeneral: null,
        registraConflicto: false,
        campoConFoco: deSesion ? null : "hora",
      })
    },
  )

  it.each(TODAS)(
    "VIVO-1JB-25 (%s): «general» y «conflicto» van al mensaje del formulario, sin errores de campo ni foco; solo «conflicto» lo registra",
    (vista) => {
      expect(aplicacionDeLaRespuesta({ tipo: "general", texto: RE25 }, vista)).toEqual({
        errores: {},
        errorGeneral: RE25,
        registraConflicto: false,
        campoConFoco: null,
      })
      expect(aplicacionDeLaRespuesta({ tipo: "conflicto", texto: RE20 }, vista)).toEqual({
        errores: {},
        errorGeneral: RE20,
        registraConflicto: true,
        campoConFoco: null,
      })
    },
  )

  it.each(TODAS)(
    "VIVO-1JB-25 (%s): «aviso» y «ninguno» no pintan nada en el formulario",
    (vista) => {
      expect(
        aplicacionDeLaRespuesta(
          { tipo: "aviso", texto: "La clase en vivo ya empezó", despues: "cerrar" },
          vista,
        ),
      ).toBeNull()
      expect(aplicacionDeLaRespuesta({ tipo: "ninguno" }, vista)).toBeNull()
    },
  )
})
