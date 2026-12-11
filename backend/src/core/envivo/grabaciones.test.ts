import { reproduccionDeGrabacionSchema } from "@campus/shared"
import { describe, expect, it } from "vitest"

import { esAppError } from "../errores.js"
import type { GrabacionAceptada } from "./grabaciones.js"
import {
  claveDeGrabacion,
  comprobarPosicionDeGrabacion,
  cumpleAntiguedad,
  cursorDeGrabaciones,
  DIAS_DE_SONDEO,
  duracionEnSegundos,
  errorGrabacionNoDisponible,
  errorGrabacionNoEncontrada,
  grabacionesParaRegistrar,
  inicioDeLaVentanaDelSondeo,
  limiteDeAntiguedad,
  origenDeGrabacion,
  REUNIONES_POR_PAGINA_DEL_SONDEO,
  siguienteMarcadoraDelSondeo,
  tipoDeReproduccion,
  UN_ANO_MS,
  depurarGrabacionesDelProveedor,
  destinoDeUnaSesionPerdida,
  errorRegistroSinConverger,
  grabacionesDelBorrado,
  INTENTOS_DEL_REGISTRO,
  vinculadasSinTomar,
  DURACION_MAXIMA_GUARDABLE_S,
  fechaGuardable,
  FORMA_DE_ID_DEL_PROVEEDOR,
  urlDelReproductorAdmitida,
  urlDelReproductorValida,
  vistaDeGrabacionDeClase,
} from "./grabaciones.js"

// ENVIVO-01d, VIVO-1D01 (§E-01d.1 a .3): reglas puras de las grabaciones.

const AHORA = new Date("2026-11-30T12:00:00.000Z")
const DIA_MS = 86_400_000

const capturar = (operacion: () => unknown) => {
  try {
    operacion()
  } catch (error) {
    if (esAppError(error)) return error
    throw error
  }
  throw new Error("Se esperaba un AppError y la operación terminó bien.")
}

describe("VIVO-1D01: la ventana y las páginas del sondeo", () => {
  it("VIVO-1D01a: la ventana empieza 30 días antes de ahora y las páginas son de 20", () => {
    expect(DIAS_DE_SONDEO).toBe(30)
    expect(REUNIONES_POR_PAGINA_DEL_SONDEO).toBe(20)
    expect(inicioDeLaVentanaDelSondeo(AHORA).toISOString()).toBe("2026-10-31T12:00:00.000Z")
  })

  it("VIVO-1D01b: la marcadora es la última sesión de una página completa; una página incompleta o vacía no tiene siguiente", () => {
    const pagina = Array.from({ length: 20 }, (_, i) => ({
      abiertaEn: new Date(AHORA.getTime() - (20 - i) * DIA_MS),
      id: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
    }))
    expect(siguienteMarcadoraDelSondeo(pagina, 20)).toEqual(pagina[19])
    expect(siguienteMarcadoraDelSondeo(pagina.slice(0, 5), 20)).toBeNull()
    expect(siguienteMarcadoraDelSondeo([], 20)).toBeNull()
  })
})

describe("VIVO-1D01: qué grabaciones se registran", () => {
  const listada = (recordId: string, meetingId: string, minutos = 10): GrabacionAceptada => ({
    recordId,
    meetingId,
    inicio: new Date(AHORA.getTime() - DIA_MS),
    fin: new Date(AHORA.getTime() - DIA_MS + minutos * 60_000),
  })

  it("VIVO-1D01c: solo las de una reunión nuestra, con el título de la sesión, su inicio y la duración; un recordID repetido cuenta una vez", () => {
    const sesiones = new Map([["m-nuestra", { id: "s-1", titulo: "Repaso" }]])
    const resultado = grabacionesParaRegistrar(
      [listada("r-1", "m-nuestra"), listada("r-2", "m-ajena"), listada("r-1", "m-nuestra")],
      sesiones,
    )
    expect(resultado).toEqual([
      {
        recordId: "r-1",
        meetingId: "m-nuestra",
        titulo: "Repaso",
        grabadaEn: new Date(AHORA.getTime() - DIA_MS),
        duracionSegundos: 600,
      },
    ])
    expect(grabacionesParaRegistrar([listada("r-3", "m-ajena")], sesiones)).toEqual([])
  })

  it("VIVO-1D01d: la duración sin fin o con un fin anterior al inicio no se conoce", () => {
    expect(duracionEnSegundos(AHORA, null)).toBeNull()
    expect(duracionEnSegundos(AHORA, new Date(AHORA.getTime() - 1000))).toBeNull()
    expect(duracionEnSegundos(AHORA, new Date(AHORA.getTime() + 1499))).toBe(1)
  })

  it("VIVO-1D01e: la clave del objeto es fija: grabaciones/{id}.mp4", () => {
    expect(claveDeGrabacion("abc")).toBe("grabaciones/abc.mp4")
  })
})

describe("VIVO-1D01: cómo se reproduce cada estado", () => {
  it("VIVO-1D01f: pendiente y fallida con el reproductor; lista con video; borrada no se reproduce", () => {
    expect(tipoDeReproduccion("pendiente")).toBe("reproductor")
    expect(tipoDeReproduccion("fallida")).toBe("reproductor")
    expect(tipoDeReproduccion("lista")).toBe("video")
    expect(tipoDeReproduccion("borrada")).toBeNull()
  })

  it("VIVO-1D01g: la vista de la clase marca provisional sin copia y descargable con ella", () => {
    const base = {
      id: "11111111-1111-4111-8111-111111111111",
      titulo: "Repaso",
      grabadaEn: AHORA,
      duracionSegundos: 60,
    }
    expect(vistaDeGrabacionDeClase({ ...base, estado: "pendiente" })).toEqual({
      id: base.id,
      titulo: "Repaso",
      grabadaEn: AHORA.toISOString(),
      duracionSegundos: 60,
      provisional: true,
      descargable: false,
    })
    expect(vistaDeGrabacionDeClase({ ...base, estado: "lista" })).toMatchObject({
      provisional: false,
      descargable: true,
    })
  })

  it("VIVO-1D01h: los textos de 404 y de D-01", () => {
    expect(errorGrabacionNoEncontrada()).toMatchObject({
      codigo: "GRABACION_NO_ENCONTRADA",
      estado: 404,
      message: "Esa grabación ya no existe.",
    })
    expect(errorGrabacionNoDisponible()).toMatchObject({
      codigo: "GRABACION_NO_DISPONIBLE",
      estado: 409,
      message: "No pudimos abrir esta grabación: el proveedor ya no la tiene.",
    })
  })
})

describe("VIVO-1D01: la URL del reproductor (N-01)", () => {
  const admitida = (url: string, hostDeLaApi = "api.campus.prueba", soloHttps = true) =>
    urlDelReproductorAdmitida(url, { hostDeLaApi, soloHttps })

  it("VIVO-1D01i: una URL https de otro host se admite", () => {
    expect(admitida("https://reproductor.prueba/playback/presentation/2.3/r-1")).toBe(true)
  })

  it("VIVO-1D01j: una URL con el host de la propia API se rechaza, con otro puerto, otro esquema o en mayúsculas", () => {
    expect(admitida("https://api.campus.prueba/x")).toBe(false)
    expect(admitida("https://API.Campus.Prueba:8443/x")).toBe(false)
    expect(admitida("http://localhost/x", "localhost:80", false)).toBe(false)
    expect(admitida("https://localhost:3000/x", "LOCALHOST", false)).toBe(false)
  })

  it("VIVO-1D01k: http solo fuera de production; otro protocolo o un texto que no es URL, nunca", () => {
    expect(admitida("http://reproductor.prueba/x")).toBe(false)
    expect(admitida("http://reproductor.prueba/x", "api.campus.prueba", false)).toBe(true)
    expect(admitida("javascript:alert(1)", "api.campus.prueba", false)).toBe(false)
    expect(admitida("data:text/html,hola", "api.campus.prueba", false)).toBe(false)
    expect(admitida("no es una url", "api.campus.prueba", false)).toBe(false)
  })
})

describe("VIVO-1D01: el origen de una grabación y la marcadora de la ruta 15", () => {
  it("VIVO-1D01l: clase, sala o sin sesión", () => {
    expect(origenDeGrabacion({ claseId: "c-1" })).toBe("clase")
    expect(origenDeGrabacion({ claseId: null })).toBe("sala")
    expect(origenDeGrabacion(null)).toBe("sin-sesion")
  })

  it("VIVO-1D01m: el cursor va con su posición, los dos o ninguno; la fila debe existir y tener la misma grabadaEn", () => {
    expect(cursorDeGrabaciones(undefined, undefined)).toBeNull()
    expect(cursorDeGrabaciones("id-1", AHORA.toISOString())).toEqual({
      id: "id-1",
      grabadaEn: AHORA.toISOString(),
    })
    for (const operacion of [
      () => cursorDeGrabaciones("id-1", undefined),
      () => cursorDeGrabaciones(undefined, AHORA.toISOString()),
      () => comprobarPosicionDeGrabacion(null, AHORA.toISOString()),
      () => comprobarPosicionDeGrabacion({ grabadaEn: AHORA }, "2026-11-30T12:00:00Z"),
    ]) {
      expect(capturar(operacion)).toMatchObject({
        codigo: "VALIDACION",
        estado: 400,
        message: "cursor: no es válido",
      })
    }
    const fila = { grabadaEn: AHORA, id: "x" }
    expect(comprobarPosicionDeGrabacion(fila, AHORA.toISOString())).toBe(fila)
  })

  it("VIVO-1D01n: «más de un año» son las grabadas antes de 365 días; «todas» no filtra", () => {
    expect(limiteDeAntiguedad("todas", AHORA)).toBeNull()
    const limite = limiteDeAntiguedad("mas-de-un-ano", AHORA)
    expect(limite?.getTime()).toBe(AHORA.getTime() - UN_ANO_MS)
    expect(cumpleAntiguedad(new Date(AHORA.getTime() - UN_ANO_MS - 1), limite)).toBe(true)
    expect(cumpleAntiguedad(new Date(AHORA.getTime() - UN_ANO_MS), limite)).toBe(false)
    expect(cumpleAntiguedad(AHORA, null)).toBe(true)
  })
})

describe("VIVO-1D01: un solo criterio para la URL del reproductor (T-44)", () => {
  const MUESTRAS = [
    "https://reproductor.prueba/playback/presentation/2.3/r-1?a=1&b=2",
    "http://reproductor.prueba/playback/x",
    "https:reproductor.prueba/playback/x",
    "https:/reproductor.prueba/playback/x",
    "https:///reproductor.prueba/x",
    "https://usuario:clave@reproductor.prueba/x",
    "https://usuario@reproductor.prueba/x",
    "https://:clave@reproductor.prueba/x",
    "HTTPS://REPRODUCTOR.PRUEBA/X",
    " https://reproductor.prueba/x",
    "https://reproductor.prueba/x\n",
    "https://[::1]/x",
    "https://reproductor.prueba:99999/x",
    "javascript:alert(1)",
    "data:text/html,hola",
    "ftp://reproductor.prueba/x",
    "no es una url",
    "",
  ]

  it("VIVO-1D01o: toda URL que el criterio admite pasa el esquema de salida de la ruta 14, tal cual, en production y fuera", () => {
    let admitidas = 0
    for (const soloHttps of [true, false]) {
      for (const url of MUESTRAS) {
        if (!urlDelReproductorValida(url, { soloHttps })) continue
        admitidas += 1
        expect(
          reproduccionDeGrabacionSchema.safeParse({ tipo: "reproductor", url }).success,
          url,
        ).toBe(true)
      }
    }
    expect(admitidas, "Precondición: alguna muestra se admite").toBeGreaterThan(0)
  })

  it("VIVO-1D01p: https sin barras y las credenciales se rechazan; la ruta 14 usa el mismo criterio", () => {
    for (const url of [
      "https:reproductor.prueba/playback/x",
      "https://usuario:clave@reproductor.prueba/x",
      "https://usuario@reproductor.prueba/x",
      "https://:clave@reproductor.prueba/x",
    ]) {
      expect(urlDelReproductorValida(url, { soloHttps: false }), url).toBe(false)
      expect(
        urlDelReproductorAdmitida(url, { hostDeLaApi: "api.campus.prueba", soloHttps: false }),
        url,
      ).toBe(false)
    }
    expect(
      urlDelReproductorValida("https://reproductor.prueba/playback/x", { soloHttps: true }),
    ).toBe(true)
  })
})

describe("VIVO-1D01: lo que llega del proveedor cabe en lo que se escribe (T-45)", () => {
  const INICIO = new Date("2026-11-29T10:00:00.000Z")
  const buena = {
    recordId: "abc123-1700000000000",
    meetingId: "reunion_pedida-1",
    inicio: INICIO,
    fin: new Date(INICIO.getTime() + 60_000),
  }
  const pedidas = new Set([buena.meetingId])

  it("VIVO-1D01q: se descartan, y se cuentan, las de un inicio que no es una fecha guardable (nulo, inválido, negativo, después de 9999) o de un id fuera de la forma (vacío, con \u0000, con separadores, de 257)", () => {
    const malas = [
      { ...buena, inicio: null },
      { ...buena, inicio: new Date(Number.NaN) },
      { ...buena, inicio: new Date(-1) },
      { ...buena, inicio: new Date(Date.UTC(10000, 0, 1)) },
      { ...buena, inicio: new Date(8.64e15) },
      { ...buena, recordId: "" },
      { ...buena, recordId: "r\u0000x" },
      { ...buena, recordId: "r con espacio" },
      { ...buena, recordId: "r,coma" },
      { ...buena, recordId: "r".repeat(257) },
      { ...buena, meetingId: "reunion\u0000" },
    ]
    const { aceptadas, descartadas } = depurarGrabacionesDelProveedor([buena, ...malas])
    expect(descartadas).toBe(malas.length)
    expect(aceptadas).toEqual([buena])
  })

  it("VIVO-1D01r: con la lista de la página, la de una reunión que no se pidió se descarta; sin ella, no", () => {
    const ajena = { ...buena, recordId: "otra", meetingId: "reunion-no-pedida" }
    expect(depurarGrabacionesDelProveedor([buena, ajena], pedidas)).toEqual({
      aceptadas: [buena],
      descartadas: 1,
    })
    expect(depurarGrabacionesDelProveedor([buena, ajena]).descartadas).toBe(0)
  })

  it("VIVO-1D01s: se aceptan los bordes: inicio 0, el último instante de 9999 y un recordID de 256 con . y :", () => {
    const bordes = [
      { ...buena, inicio: new Date(0), fin: new Date(60_000) },
      { ...buena, inicio: new Date(Date.UTC(9999, 11, 31, 23, 59, 59, 999)), fin: null },
      { ...buena, recordId: `${"a".repeat(254)}.:` },
    ]
    expect(depurarGrabacionesDelProveedor(bordes, pedidas)).toEqual({
      aceptadas: bordes,
      descartadas: 0,
    })
  })

  it("VIVO-1D01t: un fin que no es guardable se lee como sin fin; una duración negativa o que no cabe en INTEGER es nula; la que cabe justo se conserva", () => {
    const [sinFin] = depurarGrabacionesDelProveedor([
      { ...buena, fin: new Date(Date.UTC(10000, 0, 1)) },
    ]).aceptadas
    expect(sinFin?.fin).toBeNull()
    expect(DURACION_MAXIMA_GUARDABLE_S).toBe(2_147_483_647)
    expect(duracionEnSegundos(INICIO, new Date(INICIO.getTime() - 1000))).toBeNull()
    expect(
      duracionEnSegundos(
        INICIO,
        new Date(INICIO.getTime() + (DURACION_MAXIMA_GUARDABLE_S + 1) * 1000),
      ),
    ).toBeNull()
    expect(
      duracionEnSegundos(INICIO, new Date(INICIO.getTime() + DURACION_MAXIMA_GUARDABLE_S * 1000)),
    ).toBe(DURACION_MAXIMA_GUARDABLE_S)
    const [registrable] = grabacionesParaRegistrar(
      [{ ...buena, fin: new Date(INICIO.getTime() + (DURACION_MAXIMA_GUARDABLE_S + 1) * 1000) }],
      new Map([[buena.meetingId, { id: "s", titulo: "T" }]]),
    )
    expect(registrable?.duracionSegundos).toBeNull()
  })

  it("VIVO-1D01u: fechaGuardable y la forma del id son las que usa el adaptador (una sola regla)", () => {
    expect(fechaGuardable(null)).toBeNull()
    expect(fechaGuardable(new Date(0))?.getTime()).toBe(0)
    expect(FORMA_DE_ID_DEL_PROVEEDOR.test("abc-1:2.3_4")).toBe(true)
    expect(FORMA_DE_ID_DEL_PROVEEDOR.test("abc 1")).toBe(false)
  })
})

describe("VIVO-1E02: el borrado con grabaciones, la sesión que desaparece y el reintento (ENVIVO-01e)", () => {
  const estado = (
    e: "pendiente" | "lista" | "fallida" | "borrada",
    clave = `grabaciones/${e}.mp4`,
  ) => ({
    estado: e,
    claveObjeto: clave,
  })

  it("VIVO-1E02a: grabacionesDelBorrado: propia, compartida, de una sesión sin referencia, recibida que otra aún muestra o que ya no, lápida ignorada y una lista que da su clave", () => {
    const estados = new Map([
      ["a-propia", estado("pendiente")],
      ["b-compartida", estado("pendiente")],
      ["c-de-sesion", estado("fallida")],
      ["d-recibida-que-otra-muestra", estado("pendiente")],
      ["e-recibida-que-nadie-mas-muestra", estado("pendiente")],
      ["f-lapida", estado("borrada")],
      ["g-lista", estado("lista", "grabaciones/g.mp4")],
    ])
    const resultado = grabacionesDelBorrado({
      deLaClase: [
        "a-propia",
        "b-compartida",
        "c-de-sesion",
        "d-recibida-que-otra-muestra",
        "e-recibida-que-nadie-mas-muestra",
        "f-lapida",
        "g-lista",
        "a-propia",
        "h-ya-no-existe",
      ],
      compartidas: new Set(["b-compartida", "d-recibida-que-otra-muestra", "f-lapida"]),
      estados,
    })
    expect(resultado).toEqual({
      seBorran: ["a-propia", "c-de-sesion", "e-recibida-que-nadie-mas-muestra", "g-lista"],
      seConservan: ["b-compartida", "d-recibida-que-otra-muestra"],
      clavesDeObjetos: ["grabaciones/g.mp4"],
    })
  })

  it("VIVO-1E02b (T-47): destinoDeUnaSesionPerdida: sin sesión en la relectura, siempre lápida, sin referencias; no recibe datos de la primera lectura", () => {
    expect(destinoDeUnaSesionPerdida()).toEqual({ estado: "borrada", clases: [] })
    expect(destinoDeUnaSesionPerdida.length).toBe(0)
  })

  it("VIVO-1E02c: vinculadasSinTomar, sin repetidas; INTENTOS_DEL_REGISTRO y el error sin datos", () => {
    expect(
      vinculadasSinTomar(
        [{ claseId: "a" }, { claseId: "b" }, { claseId: "b" }, { claseId: "c" }],
        new Set(["a"]),
      ),
    ).toEqual(["b", "c"])
    expect(vinculadasSinTomar([{ claseId: "a" }], new Set(["a"]))).toEqual([])
    expect(INTENTOS_DEL_REGISTRO).toBe(3)
    expect(errorRegistroSinConverger()).toMatchObject({
      codigo: "REGISTRO_SIN_CONVERGER",
      estado: 500,
      message: "El registro de grabaciones no pudo tomar sus clases en tres intentos.",
    })
  })
})
