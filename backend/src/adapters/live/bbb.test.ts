import { createHash } from "node:crypto"

import { describe, expect, it, vi } from "vitest"

import { crearProveedorDeAulaEnMemoria } from "../../../test/proveedor-de-aula-en-memoria.js"
import type { OpcionesDeEnVivo } from "../../config/envivo.js"
import { AppError, esAppError } from "../../core/errores.js"
import {
  crearComprobacionesBbb,
  crearProveedorBbb,
  crearProveedorDeGrabacionesBbb,
  MS_LIMITE_DE_LLAMADA,
  TOPE_DE_RESPUESTA_BYTES,
} from "./bbb.js"
import { crearFuenteDelVideo, crearProveedorDeAula, crearProveedorDeGrabaciones } from "./index.js"

// ENVIVO-01a: ninguna prueba llama al proveedor. Las respuestas son muestras XML escritas aquí y el
// fetch es falso: registra cada llamada y devuelve la respuesta que le toca.

const SECRETO = "secreto-de-prueba-0123456789"
const HOST = "aula.prueba"

const opciones = (cambios: Partial<OpcionesDeEnVivo> = {}): OpcionesDeEnVivo => ({
  url: `https://${HOST}/bigbluebutton/`,
  secreto: SECRETO,
  algoritmo: "sha256",
  cupoPorSala: 50,
  tamanoMaximoMb: 4096,
  ...cambios,
})

interface LlamadaRegistrada {
  url: string
  init: RequestInit | undefined
}

type Respuesta = Response | (() => Promise<Response>)

const crearFetchFalso = (respuestas: Respuesta[] = []) => {
  const llamadas: LlamadaRegistrada[] = []
  const fetchFalso = async (entrada: string | URL | Request, init?: RequestInit) => {
    llamadas.push({ url: String(entrada), init })
    const siguiente = respuestas.shift()
    if (siguiente === undefined)
      throw new Error("El fetch falso no tiene más respuestas preparadas.")
    return typeof siguiente === "function" ? siguiente() : siguiente
  }
  return { llamadas, fetch: fetchFalso as typeof fetch }
}

const xml = (cuerpo: string, status = 200) =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<response>${cuerpo}</response>`, {
    status,
    headers: { "content-type": "text/xml" },
  })

const exito = (resto = "") => xml(`<returncode>SUCCESS</returncode>${resto}`)
const fallido = (messageKey: string) =>
  xml(
    `<returncode>FAILED</returncode><messageKey>${messageKey}</messageKey><message>Fallo en https://${HOST}/bigbluebutton/api con checksum=abc y ${SECRETO}</message>`,
  )

const consultaDe = (url: string): string => {
  const indice = url.indexOf("?")
  if (indice < 0) throw new Error(`La URL no tiene consulta: ${url}`)
  return url.slice(indice + 1)
}

const separarFirma = (url: string) => {
  const consulta = consultaDe(url)
  const marca = "&checksum="
  const indice = consulta.lastIndexOf(marca)
  if (indice < 0) throw new Error("La URL no lleva checksum.")
  return { sinFirma: consulta.slice(0, indice), checksum: consulta.slice(indice + marca.length) }
}

const llamadaDe = (url: string): string => {
  const sinConsulta = url.split("?")[0] ?? ""
  return sinConsulta.slice(sinConsulta.lastIndexOf("/") + 1)
}

const parametro = (url: string, nombre: string) => new URL(url).searchParams.get(nombre)

const primeraLlamada = (llamadas: LlamadaRegistrada[]): LlamadaRegistrada => {
  const llamada = llamadas[0]
  if (llamada === undefined) throw new Error("No se registró ninguna llamada al fetch falso.")
  return llamada
}

const capturar = async (promesa: Promise<unknown>): Promise<AppError> => {
  try {
    await promesa
  } catch (error) {
    if (esAppError(error)) return error
    throw error
  }
  throw new Error("Se esperaba un AppError y la operación terminó bien.")
}

const capturarSincrono = (operacion: () => unknown): AppError => {
  try {
    operacion()
  } catch (error) {
    if (esAppError(error)) return error
    throw error
  }
  throw new Error("Se esperaba un AppError y la operación terminó bien.")
}

// El error no lleva la URL, el host, el secreto ni la firma: ni en el mensaje, ni en sus propiedades,
// ni en su causa.
const expectErrorLimpio = (error: AppError) => {
  expect(error.codigo).toBe("ENVIVO_NO_DISPONIBLE")
  expect(error.estado).toBe(503)
  expect(error.message).toBe(
    "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos.",
  )
  const causa = error.cause instanceof Error ? `${error.cause.message} ${error.cause.stack}` : ""
  const todo = `${error.message} ${error.stack} ${JSON.stringify(error)} ${JSON.stringify(Object.entries(error))} ${causa}`
  for (const prohibido of [HOST, SECRETO, "checksum=", "https://", "bigbluebutton/api"]) {
    expect(todo).not.toContain(prohibido)
  }
}

const RESPUESTA_CREATE = `<meetingID>campus-prueba-abc</meetingID><internalMeetingID>interno</internalMeetingID><createTime>1700000000000</createTime><hasBeenForciblyEnded>false</hasBeenForciblyEnded>`

describe("adapters/live/bbb: firma (VIVO-1A03)", () => {
  // Vectores calculados aparte (node:crypto y sha256sum sobre el texto literal), no con bbb.ts.
  const CONSULTA_CREATE =
    "meetingID=campus-prueba-abc&name=Matem%C3%A1ticas+%26+F%C3%ADsica+%3D+1+%28O%27Brien%29&record=true&autoStartRecording=true&allowStartStopRecording=false&muteOnStart=true&webcamsOnlyForModerator=true&maxParticipants=53"
  const CONSULTA_JOIN =
    "meetingID=campus-prueba-abc&fullName=Jos%C3%A9+P%C3%A9rez&role=MODERATOR&userID=usuario-1&createTime=1700000000000"
  const VECTORES = {
    sha1: {
      create: "2ffc26f59c0925d26d60d05ddd319b8500620bc7",
      join: "d61a21c74309e8c741deed04a707e09a070ec054",
    },
    sha256: {
      create: "27f43b5bfdef659a830cd65c081a95402f5e8573fa783557bbf1494c09b5d1e0",
      join: "8cdc878169e37fc7aeb61697aee821161fe52d778c8f62478e86f8b748753a30",
    },
  } as const

  for (const algoritmo of ["sha1", "sha256"] as const) {
    it(`VIVO-1A03: el checksum de create coincide con el vector en ${algoritmo}`, async () => {
      const { llamadas, fetch } = crearFetchFalso([exito(RESPUESTA_CREATE)])
      const proveedor = crearProveedorBbb(opciones({ algoritmo }), { fetch })

      await proveedor.abrirSala({
        meetingId: "campus-prueba-abc",
        nombre: "Matemáticas & Física = 1 (O'Brien)",
        cupo: 50,
      })

      const { url } = primeraLlamada(llamadas)
      expect(url).toBe(
        `https://${HOST}/bigbluebutton/api/create?${CONSULTA_CREATE}&checksum=${VECTORES[algoritmo].create}`,
      )
    })

    it(`VIVO-1A03: el checksum de join coincide con el vector en ${algoritmo}`, () => {
      const { llamadas, fetch } = crearFetchFalso()
      const proveedor = crearProveedorBbb(opciones({ algoritmo }), { fetch })

      const enlace = proveedor.enlaceDeEntrada({
        meetingId: "campus-prueba-abc",
        nombreVisible: "José Pérez",
        usuarioId: "usuario-1",
        rol: "moderador",
        createTime: "1700000000000",
      })

      expect(enlace).toBe(
        `https://${HOST}/bigbluebutton/api/join?${CONSULTA_JOIN}&checksum=${VECTORES[algoritmo].join}`,
      )
      expect(llamadas).toHaveLength(0)
    })
  }
})

describe("adapters/live/bbb: la URL de cada llamada (VIVO-1A04)", () => {
  const bases = [
    `https://${HOST}/bigbluebutton`,
    `https://${HOST}/bigbluebutton/`,
    `https://${HOST}/bigbluebutton/api`,
    `https://${HOST}/bigbluebutton/api/`,
  ]

  it("VIVO-1A04: BBB_URL con o sin /api y con o sin barra final dan la misma URL", async () => {
    const urls: string[] = []
    const enlaces: string[] = []
    for (const url of bases) {
      const { llamadas, fetch } = crearFetchFalso([exito(RESPUESTA_CREATE)])
      const proveedor = crearProveedorBbb(opciones({ url }), { fetch })
      await proveedor.abrirSala({ meetingId: "m-1", nombre: "Sala", cupo: 10 })
      urls.push(primeraLlamada(llamadas).url)
      enlaces.push(
        proveedor.enlaceDeEntrada({
          meetingId: "m-1",
          nombreVisible: "Ana",
          usuarioId: "u-1",
          rol: "asistente",
          createTime: "1",
        }),
      )
    }

    expect(new Set(urls).size).toBe(1)
    expect(new Set(enlaces).size).toBe(1)
    expect(urls[0]?.startsWith(`https://${HOST}/bigbluebutton/api/create?`)).toBe(true)
    expect(enlaces[0]?.startsWith(`https://${HOST}/bigbluebutton/api/join?`)).toBe(true)
  })

  it("VIVO-1A04: espacios, acentos, &, = y ' se codifican igual en la consulta y en el checksum", async () => {
    const nombre = "Química y Física = Ciencias & Más (O'Neil) ¡ya!"
    const { llamadas, fetch } = crearFetchFalso([exito(RESPUESTA_CREATE)])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    await proveedor.abrirSala({ meetingId: "m-1", nombre, cupo: 10 })
    const enlace = proveedor.enlaceDeEntrada({
      meetingId: "m-1",
      nombreVisible: nombre,
      usuarioId: "u-1",
      rol: "asistente",
      createTime: "1",
    })

    for (const url of [primeraLlamada(llamadas).url, enlace]) {
      const { sinFirma, checksum } = separarFirma(url)
      // Ningún carácter que fetch o el navegador volverían a codificar: el texto firmado es el enviado.
      expect(sinFirma).toMatch(/^[A-Za-z0-9\-_.~%&=+]+$/)
      expect(new URL(url).search.slice(1)).toBe(consultaDe(url))
      const esperado = createHash("sha256")
        .update(llamadaDe(url) + sinFirma + SECRETO)
        .digest("hex")
      expect(checksum).toBe(esperado)
    }
    expect(parametro(primeraLlamada(llamadas).url, "name")).toBe(nombre)
    expect(parametro(enlace, "fullName")).toBe(nombre)
  })
})

describe("adapters/live/bbb: abrirSala (VIVO-1A05)", () => {
  it("VIVO-1A05: manda meetingID, name, grabación automática sin control, micrófono apagado, cámaras solo al moderador y maxParticipants = cupo + 3", async () => {
    const { llamadas, fetch } = crearFetchFalso([exito(RESPUESTA_CREATE)])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const apertura = await proveedor.abrirSala({
      meetingId: "campus-x",
      nombre: "Historia",
      cupo: 50,
    })

    const { url } = primeraLlamada(llamadas)
    expect(llamadaDe(url)).toBe("create")
    expect(parametro(url, "meetingID")).toBe("campus-x")
    expect(parametro(url, "name")).toBe("Historia")
    expect(parametro(url, "record")).toBe("true")
    expect(parametro(url, "autoStartRecording")).toBe("true")
    expect(parametro(url, "allowStartStopRecording")).toBe("false")
    expect(parametro(url, "muteOnStart")).toBe("true")
    expect(parametro(url, "webcamsOnlyForModerator")).toBe("true")
    expect(parametro(url, "maxParticipants")).toBe("53")
    expect(apertura).toEqual({ createTime: "1700000000000" })
  })

  it("VIVO-1A05: es idempotente: un duplicateWarning es éxito y devuelve el createTime del aula abierta", async () => {
    const { fetch } = crearFetchFalso([
      exito(RESPUESTA_CREATE),
      exito(
        `${RESPUESTA_CREATE}<messageKey>duplicateWarning</messageKey><message>This conference was already in existence and may currently be in progress.</message>`,
      ),
    ])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const primera = await proveedor.abrirSala({ meetingId: "campus-x", nombre: "H", cupo: 5 })
    const segunda = await proveedor.abrirSala({ meetingId: "campus-x", nombre: "H", cupo: 5 })

    expect(segunda).toEqual(primera)
  })

  it("VIVO-1A05: un create sin createTime es una respuesta que no se entiende: 503", async () => {
    const { fetch } = crearFetchFalso([exito("<meetingID>campus-x</meetingID>")])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    expectErrorLimpio(
      await capturar(proveedor.abrirSala({ meetingId: "campus-x", nombre: "H", cupo: 5 })),
    )
  })
})

describe("adapters/live/bbb: enlaceDeEntrada (VIVO-1A06)", () => {
  it("VIVO-1A06: firma en local: role MODERATOR o VIEWER, fullName, userID, meetingID y createTime, sin llamar a fetch", () => {
    const { llamadas, fetch } = crearFetchFalso()
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const moderador = proveedor.enlaceDeEntrada({
      meetingId: "campus-x",
      nombreVisible: "Administración",
      usuarioId: "id-admin",
      rol: "moderador",
      createTime: "1700000000000",
    })
    const asistente = proveedor.enlaceDeEntrada({
      meetingId: "campus-x",
      nombreVisible: "Luisa Gómez",
      usuarioId: "id-alumna",
      rol: "asistente",
      createTime: "1700000000000",
    })

    expect(llamadas).toHaveLength(0)
    expect(llamadaDe(moderador)).toBe("join")
    expect(parametro(moderador, "role")).toBe("MODERATOR")
    expect(parametro(moderador, "fullName")).toBe("Administración")
    expect(parametro(moderador, "userID")).toBe("id-admin")
    expect(parametro(moderador, "meetingID")).toBe("campus-x")
    expect(parametro(moderador, "createTime")).toBe("1700000000000")
    expect(parametro(asistente, "role")).toBe("VIEWER")
    expect(parametro(asistente, "fullName")).toBe("Luisa Gómez")
    expect(parametro(asistente, "userID")).toBe("id-alumna")
    expect(moderador).not.toContain(SECRETO)
  })
})

describe("adapters/live/bbb: estadoDeLaSala (VIVO-1A07)", () => {
  it("VIVO-1A07: lee running, participantCount, moderatorCount y createTime", async () => {
    const { llamadas, fetch } = crearFetchFalso([
      exito(
        "<meetingName>H</meetingName><meetingID>campus-x</meetingID><createTime>1700000000000</createTime><running>true</running><participantCount>12</participantCount><moderatorCount>2</moderatorCount>",
      ),
      exito(
        "<meetingID>campus-x</meetingID><createTime>1700000000001</createTime><running>false</running><participantCount>0</participantCount><moderatorCount>0</moderatorCount>",
      ),
    ])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    expect(await proveedor.estadoDeLaSala("campus-x")).toEqual({
      abierta: true,
      participantes: 12,
      moderadores: 2,
      createTime: "1700000000000",
    })
    expect(await proveedor.estadoDeLaSala("campus-x")).toEqual({
      abierta: false,
      participantes: 0,
      moderadores: 0,
      createTime: "1700000000001",
    })
    const { url } = primeraLlamada(llamadas)
    expect(llamadaDe(url)).toBe("getMeetingInfo")
    expect(parametro(url, "meetingID")).toBe("campus-x")
  })

  it("VIVO-1A07: notFound es una sala cerrada con cero participantes", async () => {
    const { fetch } = crearFetchFalso([fallido("notFound")])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    expect(await proveedor.estadoDeLaSala("campus-x")).toEqual({
      abierta: false,
      participantes: 0,
      moderadores: 0,
      createTime: null,
    })
  })
})

describe("adapters/live/bbb: fallas del proveedor (VIVO-1A08)", () => {
  const casos: Array<{ nombre: string; respuesta: Respuesta }> = [
    {
      nombre: "red caída",
      respuesta: () =>
        Promise.reject(
          new TypeError(`fetch failed: connect ECONNREFUSED ${HOST} checksum=abc ${SECRETO}`),
        ),
    },
    { nombre: "HTTP 500", respuesta: new Response(`Error en https://${HOST}/`, { status: 500 }) },
    { nombre: "XML ilegible", respuesta: new Response(`<html>${HOST}`, { status: 200 }) },
    { nombre: "texto que no es XML", respuesta: new Response("no es xml", { status: 200 }) },
    { nombre: "XML sin returncode", respuesta: xml("<otra>cosa</otra>") },
    { nombre: "returncode=FAILED", respuesta: fallido("checksumError") },
    {
      nombre: "una bomba de entidades en el XML (no se expande y el createTime no es un número)",
      respuesta: new Response(
        `<?xml version="1.0"?><!DOCTYPE r [<!ENTITY a "aaaaaaaaaa"><!ENTITY b "&a;&a;&a;&a;&a;&a;&a;&a;&a;&a;"><!ENTITY c "&b;&b;&b;&b;&b;&b;&b;&b;&b;&b;"><!ENTITY d "&c;&c;&c;&c;&c;&c;&c;&c;&c;&c;"><!ENTITY e "&d;&d;&d;&d;&d;&d;&d;&d;&d;&d;"><!ENTITY f "&e;&e;&e;&e;&e;&e;&e;&e;&e;&e;"><!ENTITY g "&f;&f;&f;&f;&f;&f;&f;&f;&f;&f;"><!ENTITY h "&g;&g;&g;&g;&g;&g;&g;&g;&g;&g;"><!ENTITY i "&h;&h;&h;&h;&h;&h;&h;&h;&h;&h;"><!ENTITY j "&i;&i;&i;&i;&i;&i;&i;&i;&i;&i;"><!ENTITY k "&j;&j;&j;&j;&j;&j;&j;&j;&j;&j;"><!ENTITY l "&k;&k;&k;&k;&k;&k;&k;&k;&k;&k;">]><response><returncode>SUCCESS</returncode><createTime>&l;</createTime></response>`,
        { status: 200 },
      ),
    },
  ]

  for (const { nombre, respuesta } of casos) {
    it(`VIVO-1A08: ${nombre} ⇒ 503 ENVIVO_NO_DISPONIBLE sin URL, secreto ni checksum`, async () => {
      const { fetch } = crearFetchFalso([respuesta])
      const proveedor = crearProveedorBbb(opciones(), { fetch })

      expectErrorLimpio(
        await capturar(proveedor.abrirSala({ meetingId: "campus-x", nombre: "H", cupo: 5 })),
      )
    })
  }

  it("VIVO-1A08: getMeetingInfo con FAILED distinto de notFound ⇒ 503", async () => {
    const { fetch } = crearFetchFalso([fallido("checksumError")])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    expectErrorLimpio(await capturar(proveedor.estadoDeLaSala("campus-x")))
  })

  it("VIVO-1A08: tiempo agotado: cada llamada pide una señal de 5 s y, si vence, responde 503", async () => {
    const pedidos: number[] = []
    const limiteDeTiempo = (ms: number) => {
      pedidos.push(ms)
      return AbortSignal.abort(new DOMException("tiempo agotado", "TimeoutError"))
    }
    const { llamadas, fetch } = crearFetchFalso([
      () => {
        const senal = llamadas[0]?.init?.signal
        if (!senal?.aborted) throw new Error("La llamada no llevó la señal vencida.")
        return Promise.reject(senal.reason)
      },
    ])
    const proveedor = crearProveedorBbb(opciones(), { fetch, limiteDeTiempo })

    expectErrorLimpio(await capturar(proveedor.estadoDeLaSala("campus-x")))
    expect(MS_LIMITE_DE_LLAMADA).toBe(5000)
    expect(pedidos).toEqual([5000])
  })

  it("VIVO-1A08: sin limiteDeTiempo inyectado, la llamada lleva una señal (AbortSignal.timeout)", async () => {
    const { llamadas, fetch } = crearFetchFalso([exito(RESPUESTA_CREATE)])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    await proveedor.abrirSala({ meetingId: "campus-x", nombre: "H", cupo: 5 })

    expect(primeraLlamada(llamadas).init?.signal).toBeInstanceOf(AbortSignal)
  })

  it("VIVO-1A08: la causa registrable dice solo la llamada y el messageKey", async () => {
    const { fetch } = crearFetchFalso([fallido("checksumError")])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const error = await capturar(
      proveedor.abrirSala({ meetingId: "campus-x", nombre: "H", cupo: 5 }),
    )

    expect(error.cause).toBeInstanceOf(Error)
    expect((error.cause as Error).message).toBe("BigBlueButton create: FAILED (checksumError)")
  })

  it("VIVO-1A08: un messageKey que no es un identificador no pasa a la causa", async () => {
    const { fetch } = crearFetchFalso([fallido(`https://${HOST}/x?checksum=1`)])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const error = await capturar(
      proveedor.abrirSala({ meetingId: "campus-x", nombre: "H", cupo: 5 }),
    )

    expectErrorLimpio(error)
    expect((error.cause as Error).message).toBe("BigBlueButton create: FAILED")
  })
})

describe("adapters/live/bbb: grabaciones, función interna del script (VIVO-1A09)", () => {
  const grabacion = (recordId: string, meetingId: string, url: string) =>
    `<recording><recordID>${recordId}</recordID><meetingID>${meetingId}</meetingID><internalMeetingID>${recordId}</internalMeetingID><name>Sala</name><published>true</published><state>published</state><startTime>1700000000000</startTime><endTime>1700000600000</endTime><playback><format><type>presentation</type><url>${url}</url><length>10</length></format><format><type>video</type><url>${url}video</url><length>10</length></format></playback></recording>`

  it("VIVO-1A09: varias grabaciones, con sus fechas, estado y formatos", async () => {
    const { llamadas, fetch } = crearFetchFalso([
      exito(
        `<recordings>${grabacion("r-1", "m-1", "https://aula.prueba/playback/1/")}${grabacion("r-2", "m-2", "https://aula.prueba/playback/2/")}</recordings>`,
      ),
    ])
    const comprobaciones = crearComprobacionesBbb(opciones(), { fetch })

    const grabaciones = await comprobaciones.listarGrabaciones({ meetingIds: ["m-1", "m-2"] })

    expect(grabaciones).toEqual([
      {
        recordId: "r-1",
        meetingId: "m-1",
        estado: "published",
        inicio: new Date(1700000000000),
        fin: new Date(1700000600000),
        formatos: [
          { tipo: "presentation", url: "https://aula.prueba/playback/1/" },
          { tipo: "video", url: "https://aula.prueba/playback/1/video" },
        ],
      },
      {
        recordId: "r-2",
        meetingId: "m-2",
        estado: "published",
        inicio: new Date(1700000000000),
        fin: new Date(1700000600000),
        formatos: [
          { tipo: "presentation", url: "https://aula.prueba/playback/2/" },
          { tipo: "video", url: "https://aula.prueba/playback/2/video" },
        ],
      },
    ])
    const { url } = primeraLlamada(llamadas)
    expect(llamadaDe(url)).toBe("getRecordings")
    expect(parametro(url, "meetingID")).toBe("m-1,m-2")
  })

  it("VIVO-1A09: una sola grabación con un solo formato (sin arreglo en el XML)", async () => {
    const { fetch } = crearFetchFalso([
      exito(
        "<recordings><recording><recordID>r-9</recordID><meetingID>m-9</meetingID><state>processing</state><startTime>1700000000000</startTime><endTime></endTime><playback><format><type>video</type><url>https://aula.prueba/v/9.mp4</url></format></playback></recording></recordings>",
      ),
    ])
    const comprobaciones = crearComprobacionesBbb(opciones(), { fetch })

    expect(await comprobaciones.listarGrabaciones({ recordIds: ["r-9"] })).toEqual([
      {
        recordId: "r-9",
        meetingId: "m-9",
        estado: "processing",
        inicio: new Date(1700000000000),
        fin: null,
        formatos: [{ tipo: "video", url: "https://aula.prueba/v/9.mp4" }],
      },
    ])
  })

  it("VIVO-1A09: ninguna (noRecordings) da una lista vacía", async () => {
    const { fetch } = crearFetchFalso([
      exito(
        "<recordings></recordings><messageKey>noRecordings</messageKey><message>There are no recordings for the meeting(s).</message>",
      ),
    ])
    const comprobaciones = crearComprobacionesBbb(opciones(), { fetch })

    expect(await comprobaciones.listarGrabaciones({ meetingIds: ["m-1"] })).toEqual([])
  })

  it("VIVO-1A09: las entidades &amp; de las URL se decodifican", async () => {
    const { fetch } = crearFetchFalso([
      exito(
        "<recordings><recording><recordID>r-1</recordID><meetingID>m-1</meetingID><state>published</state><startTime>1</startTime><endTime>2</endTime><playback><format><type>video</type><url>https://aula.prueba/v.mp4?a=1&amp;b=2&amp;c=&lt;3&gt;</url></format></playback></recording></recordings>",
      ),
    ])
    const comprobaciones = crearComprobacionesBbb(opciones(), { fetch })

    const [primera] = await comprobaciones.listarGrabaciones({ meetingIds: ["m-1"] })

    expect(primera?.formatos).toEqual([
      { tipo: "video", url: "https://aula.prueba/v.mp4?a=1&b=2&c=<3>" },
    ])
  })

  it("VIVO-1A09: miles de &amp; en una respuesta se decodifican sin pasar el límite de entidades", async () => {
    const consulta = "x=1&amp;".repeat(3000)
    const { fetch } = crearFetchFalso([
      exito(
        `<recordings><recording><recordID>r-1</recordID><meetingID>m-1</meetingID><state>published</state><startTime>1</startTime><endTime>2</endTime><playback><format><type>video</type><url>https://aula.prueba/v.mp4?${consulta}</url></format></playback></recording></recordings>`,
      ),
    ])
    const comprobaciones = crearComprobacionesBbb(opciones(), { fetch })

    const [primera] = await comprobaciones.listarGrabaciones({ meetingIds: ["m-1"] })

    expect(primera?.formatos[0]?.url).toBe(`https://aula.prueba/v.mp4?${"x=1&".repeat(3000)}`)
  })

  it("VIVO-1A09: manda offset y limit", async () => {
    const { llamadas, fetch } = crearFetchFalso([exito("<recordings></recordings>")])
    const comprobaciones = crearComprobacionesBbb(opciones(), { fetch })

    await comprobaciones.listarGrabaciones({ meetingIds: ["m-1"], offset: 100, limit: 50 })

    const { url } = primeraLlamada(llamadas)
    expect(parametro(url, "offset")).toBe("100")
    expect(parametro(url, "limit")).toBe("50")
  })

  it("VIVO-1A09: más de 50 meetingID o recordID en una llamada es un error de programación, sin red", async () => {
    const { llamadas, fetch } = crearFetchFalso()
    const comprobaciones = crearComprobacionesBbb(opciones(), { fetch })
    const muchos = Array.from({ length: 51 }, (_, i) => `m-${i}`)

    await expect(comprobaciones.listarGrabaciones({ meetingIds: muchos })).rejects.toThrow(/50/)
    await expect(comprobaciones.listarGrabaciones({ recordIds: muchos })).rejects.toThrow(/50/)
    await expect(comprobaciones.listarGrabaciones({})).rejects.toThrow()
    expect(llamadas).toHaveLength(0)
  })

  it("VIVO-1A09: un id con coma no se manda (la coma separa la lista del proveedor)", async () => {
    const { llamadas, fetch } = crearFetchFalso()
    const comprobaciones = crearComprobacionesBbb(opciones(), { fetch })

    await expect(comprobaciones.listarGrabaciones({ recordIds: ["r-1,r-2"] })).rejects.toThrow()
    expect(llamadas).toHaveLength(0)
  })
})

describe("adapters/live/index: sin configuración (VIVO-1A11)", () => {
  it("VIVO-1A11: crearProveedorDeAula(null): toda operación lanza 503 ENVIVO_NO_DISPONIBLE", async () => {
    const proveedor = crearProveedorDeAula(null)

    expectErrorLimpio(await capturar(proveedor.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 })))
    expectErrorLimpio(await capturar(proveedor.estadoDeLaSala("m")))
    expectErrorLimpio(
      capturarSincrono(() =>
        proveedor.enlaceDeEntrada({
          meetingId: "m",
          nombreVisible: "n",
          usuarioId: "u",
          rol: "asistente",
          createTime: "1",
        }),
      ),
    )
  })

  it("VIVO-1A11: con configuración, crearProveedorDeAula usa BigBlueButton con el fetch dado", async () => {
    const { llamadas, fetch } = crearFetchFalso([exito(RESPUESTA_CREATE)])
    const proveedor = crearProveedorDeAula(opciones(), { fetch })

    await proveedor.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 })

    expect(llamadaDe(primeraLlamada(llamadas).url)).toBe("create")
  })
})

describe("test/proveedor-de-aula-en-memoria: el doble cumple el contrato del puerto (VIVO-1A12)", () => {
  it("VIVO-1A12: abrir, consultar y entrar; registra cada llamada; abrir dos veces es idempotente", async () => {
    const doble = crearProveedorDeAulaEnMemoria()

    expect(await doble.proveedor.estadoDeLaSala("m-1")).toEqual({
      abierta: false,
      participantes: 0,
      moderadores: 0,
      createTime: null,
    })
    const primera = await doble.proveedor.abrirSala({ meetingId: "m-1", nombre: "S", cupo: 5 })
    const segunda = await doble.proveedor.abrirSala({ meetingId: "m-1", nombre: "S", cupo: 5 })
    expect(segunda).toEqual(primera)
    expect(await doble.proveedor.estadoDeLaSala("m-1")).toEqual({
      abierta: true,
      participantes: 0,
      moderadores: 0,
      createTime: primera.createTime,
    })

    const enlace = doble.proveedor.enlaceDeEntrada({
      meetingId: "m-1",
      nombreVisible: "Ana",
      usuarioId: "u-1",
      rol: "asistente",
      createTime: primera.createTime,
    })
    expect(new URL(enlace).searchParams.get("role")).toBe("asistente")

    expect(doble.llamadas.map((llamada) => llamada.operacion)).toEqual([
      "estadoDeLaSala",
      "abrirSala",
      "abrirSala",
      "estadoDeLaSala",
      "enlaceDeEntrada",
    ])
    expect(doble.llamadas[1]?.datos).toEqual({ meetingId: "m-1", nombre: "S", cupo: 5 })
  })

  it("VIVO-1A12: el estado de una sala se configura y cada operación puede fallar con 503", async () => {
    const doble = crearProveedorDeAulaEnMemoria()
    doble.salas.set("m-2", { abierta: true, participantes: 50, moderadores: 1, createTime: "7" })

    expect(await doble.proveedor.estadoDeLaSala("m-2")).toEqual({
      abierta: true,
      participantes: 50,
      moderadores: 1,
      createTime: "7",
    })

    doble.fallas.add("abrirSala")
    doble.fallas.add("estadoDeLaSala")
    doble.fallas.add("enlaceDeEntrada")
    expectErrorLimpio(
      await capturar(doble.proveedor.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 })),
    )
    expectErrorLimpio(await capturar(doble.proveedor.estadoDeLaSala("m-2")))
    expectErrorLimpio(
      capturarSincrono(() =>
        doble.proveedor.enlaceDeEntrada({
          meetingId: "m",
          nombreVisible: "n",
          usuarioId: "u",
          rol: "moderador",
          createTime: "1",
        }),
      ),
    )
    expect(doble.salas.has("m")).toBe(false)
  })

  it("VIVO-1A12: antesDeAbrirSala retiene la apertura hasta que la prueba la suelta", async () => {
    const doble = crearProveedorDeAulaEnMemoria()
    let soltar: () => void = () => {
      throw new Error("La retención no se preparó.")
    }
    doble.antesDeAbrirSala = () =>
      new Promise<void>((resolver) => {
        soltar = resolver
      })

    const apertura = doble.proveedor.abrirSala({ meetingId: "m-3", nombre: "S", cupo: 5 })
    await Promise.resolve()
    expect(doble.salas.has("m-3")).toBe(false)
    soltar()
    await apertura

    expect(doble.salas.get("m-3")?.abierta).toBe(true)
  })
})

// Corrección de la ronda 1 (T-01, T-02, T-03 y O-05): hermanos que las *.ataque del tester no cubren.
describe("adapters/live/bbb: lo que el proveedor devuelve no llega a la causa (VIVO-1A08, T-01)", () => {
  const SECRETO_ALFANUMERICO = "SecretoSinGuiones0123456789"

  it("VIVO-1A08 (T-01): un messageKey que repite el secreto (o parte de él) no pasa a la causa", async () => {
    for (const messageKey of [SECRETO_ALFANUMERICO, "SecretoSinGuiones"]) {
      const { fetch } = crearFetchFalso([fallido(messageKey)])
      const proveedor = crearProveedorBbb(opciones({ secreto: SECRETO_ALFANUMERICO }), { fetch })

      const error = await capturar(proveedor.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 }))

      expect((error.cause as Error).message).toBe("BigBlueButton create: FAILED")
      expect((error.cause as Error).message).not.toContain("SecretoSinGuiones")
    }
  })

  it("VIVO-1A08 (T-01): solo pasa a la causa un messageKey con forma de identificador camelCase", async () => {
    for (const [messageKey, causa] of [
      ["maxParticipantsReached", "BigBlueButton create: FAILED (maxParticipantsReached)"],
      ["clave-con-guiones", "BigBlueButton create: FAILED"],
      ["clave_con_guion_bajo", "BigBlueButton create: FAILED"],
      ["1empiezaConNumero", "BigBlueButton create: FAILED"],
      ["a".repeat(41), "BigBlueButton create: FAILED"],
    ] as const) {
      const { fetch } = crearFetchFalso([fallido(messageKey)])
      const proveedor = crearProveedorBbb(opciones(), { fetch })

      const error = await capturar(proveedor.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 }))

      expect((error.cause as Error).message).toBe(causa)
    }
  })

  it("VIVO-1A08 (T-01): un returncode que no es SUCCESS ni FAILED se informa con un texto fijo", async () => {
    for (const returncode of ["OTRO", "failed", SECRETO]) {
      const { fetch } = crearFetchFalso([xml(`<returncode>${returncode}</returncode>`)])
      const proveedor = crearProveedorBbb(opciones(), { fetch })

      const error = await capturar(proveedor.estadoDeLaSala("m"))

      expectErrorLimpio(error)
      expect((error.cause as Error).message).toBe(
        "BigBlueButton getMeetingInfo: returncode no reconocido",
      )
    }
  })

  it("VIVO-1A08 (T-01): la causa de cada una de las seis llamadas solo lleva textos fijos", async () => {
    const eco = `<returncode>FAILED https://${HOST}/x?checksum=1 ${SECRETO}</returncode><messageKey>${SECRETO}</messageKey>`
    const comprobaciones = (fetch: typeof globalThis.fetch) =>
      crearComprobacionesBbb(opciones(), { fetch })
    const proveedor = (fetch: typeof globalThis.fetch) => crearProveedorBbb(opciones(), { fetch })
    const llamadas: Array<[string, (fetch: typeof globalThis.fetch) => Promise<unknown>]> = [
      ["create", (f) => proveedor(f).abrirSala({ meetingId: "m", nombre: "n", cupo: 2 })],
      ["getMeetingInfo", (f) => proveedor(f).estadoDeLaSala("m")],
      ["version", (f) => comprobaciones(f).version()],
      ["getRecordings", (f) => comprobaciones(f).listarGrabaciones({ recordIds: ["r-1"] })],
    ]
    for (const [llamada, operacion] of llamadas) {
      const { fetch } = crearFetchFalso([xml(eco)])

      const error = await capturar(operacion(fetch))

      expectErrorLimpio(error)
      expect((error.cause as Error).message).toBe(
        `BigBlueButton ${llamada}: returncode no reconocido`,
      )
    }
    // getMeetings y deleteRecordings no lanzan con FAILED: devuelven el resultado al script, que lo
    // filtra al imprimir (comprobar-bbb.test.ts). Con red caída, su causa es fija.
    for (const [llamada, operacion] of [
      ["getMeetings", (f: typeof globalThis.fetch) => comprobaciones(f).firma()],
      [
        "deleteRecordings",
        (f: typeof globalThis.fetch) => comprobaciones(f).borrarGrabacion("r-1"),
      ],
    ] as const) {
      const { fetch } = crearFetchFalso([
        () => Promise.reject(new TypeError(`fetch failed https://${HOST}/ ${SECRETO}`)),
      ])

      const error = await capturar(operacion(fetch))

      expectErrorLimpio(error)
      expect((error.cause as Error).message).toBe(`BigBlueButton ${llamada}: sin respuesta`)
    }
  })

  it("VIVO-1A08 (O-05): un valor que encodeURIComponent no puede codificar da 503, también al firmar la entrada", async () => {
    const roto = "Ana \uD800"
    const { llamadas, fetch } = crearFetchFalso()
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const alAbrir = await capturar(proveedor.abrirSala({ meetingId: "m", nombre: roto, cupo: 2 }))
    expectErrorLimpio(alAbrir)
    expect((alAbrir.cause as Error).message).toBe("BigBlueButton create: parámetro no codificable")

    const alEntrar = capturarSincrono(() =>
      proveedor.enlaceDeEntrada({
        meetingId: "m",
        nombreVisible: roto,
        usuarioId: "u",
        rol: "asistente",
        createTime: "1",
      }),
    )
    expectErrorLimpio(alEntrar)
    expect(llamadas).toHaveLength(0)
  })
})

describe("adapters/live/bbb: estadoDeLaSala solo con una respuesta que se entiende (VIVO-1A07, T-02)", () => {
  it("VIVO-1A07 (T-02): notFound solo cierra la sala con returncode FAILED; con otro returncode es 503", async () => {
    const { fetch } = crearFetchFalso([
      xml("<returncode>OTRO</returncode><messageKey>notFound</messageKey>"),
    ])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    expectErrorLimpio(await capturar(proveedor.estadoDeLaSala("m")))
  })

  const casos: Array<[string, string]> = [
    [
      "sin running",
      "<participantCount>3</participantCount><moderatorCount>1</moderatorCount><createTime>1</createTime>",
    ],
    [
      "con running que no es true ni false",
      "<running>si</running><participantCount>3</participantCount><moderatorCount>1</moderatorCount><createTime>1</createTime>",
    ],
    [
      "sin moderatorCount",
      "<running>true</running><participantCount>3</participantCount><createTime>1</createTime>",
    ],
    [
      "con moderatorCount que no es un número",
      "<running>true</running><participantCount>3</participantCount><moderatorCount>-1</moderatorCount><createTime>1</createTime>",
    ],
    [
      "abierta sin createTime",
      "<running>true</running><participantCount>3</participantCount><moderatorCount>1</moderatorCount>",
    ],
    [
      "con un createTime que no es un número (O-10)",
      "<running>false</running><participantCount>0</participantCount><moderatorCount>0</moderatorCount><createTime>ayer</createTime>",
    ],
  ]

  for (const [nombre, cuerpo] of casos) {
    it(`VIVO-1A07 (T-02): SUCCESS ${nombre} ⇒ 503`, async () => {
      const { fetch } = crearFetchFalso([exito(cuerpo)])
      const proveedor = crearProveedorBbb(opciones(), { fetch })

      expectErrorLimpio(await capturar(proveedor.estadoDeLaSala("m")))
    })
  }

  it("VIVO-1A07 (T-02): una sala cerrada sin createTime sigue siendo una respuesta válida", async () => {
    const { fetch } = crearFetchFalso([
      exito(
        "<running>false</running><participantCount>0</participantCount><moderatorCount>0</moderatorCount>",
      ),
    ])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    expect(await proveedor.estadoDeLaSala("m")).toEqual({
      abierta: false,
      participantes: 0,
      moderadores: 0,
      createTime: null,
    })
  })
})

describe("adapters/live/bbb: la base de la API se arma con la URL analizada (VIVO-1A04, T-03)", () => {
  it("VIVO-1A04 (T-03): barras repetidas dentro de la ruta se juntan; sin credenciales en la llamada ni en la entrada", async () => {
    for (const url of [
      `https://${HOST}//bigbluebutton//api//`,
      `https://usuario:clave@${HOST}/bigbluebutton/`,
    ]) {
      const { llamadas, fetch } = crearFetchFalso([exito(RESPUESTA_CREATE)])
      const proveedor = crearProveedorBbb(opciones({ url }), { fetch })

      await proveedor.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 })
      const enlace = proveedor.enlaceDeEntrada({
        meetingId: "m",
        nombreVisible: "n",
        usuarioId: "u",
        rol: "asistente",
        createTime: "1",
      })

      expect(
        primeraLlamada(llamadas).url.startsWith(`https://${HOST}/bigbluebutton/api/create?`),
      ).toBe(true)
      expect(enlace.startsWith(`https://${HOST}/bigbluebutton/api/join?`)).toBe(true)
    }
  })
})

// Corrección de la ronda 2 (T-05): a la causa solo llegan claves de una lista cerrada; además, nunca
// la firma de una llamada ni el secreto, en ninguna caja.
describe("adapters/live/bbb: la causa solo lleva claves conocidas, nunca una firma ni el secreto (VIVO-1A08, T-05)", () => {
  const firmaDe = (url: string): string => {
    const valor = new URL(url).searchParams.get("checksum")
    if (valor === null) throw new Error("La llamada no llevó checksum.")
    return valor
  }

  it("VIVO-1A08 (T-05): un messageKey camelCase que no está en la lista cerrada no pasa a la causa", async () => {
    for (const messageKey of ["otraCosa", "abcdef", "ChecksumError", "notfound"]) {
      const { fetch } = crearFetchFalso([fallido(messageKey)])
      const proveedor = crearProveedorBbb(opciones(), { fetch })

      const error = await capturar(proveedor.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 }))

      expect((error.cause as Error).message).toBe("BigBlueButton create: FAILED")
    }
  })

  for (const algoritmo of ["sha1", "sha256", "sha384", "sha512"] as const) {
    it(`VIVO-1A08 (T-05): la firma de la propia llamada en ${algoritmo}, en minúsculas, mayúsculas o mezclada, no pasa a la causa`, async () => {
      for (const caja of [
        (f: string) => f,
        (f: string) => f.toUpperCase(),
        (f: string) => `x${f.slice(0, 20).toUpperCase()}${f.slice(20)}`,
      ]) {
        let enviada = ""
        const fetchQueDevuelveLaFirma = (async (entrada: string | URL | Request) => {
          enviada = firmaDe(String(entrada))
          return xml(`<returncode>FAILED</returncode><messageKey>${caja(enviada)}</messageKey>`)
        }) as typeof globalThis.fetch
        const proveedor = crearProveedorBbb(opciones({ algoritmo }), {
          fetch: fetchQueDevuelveLaFirma,
        })

        const error = await capturar(proveedor.estadoDeLaSala("m-1"))

        const causa = (error.cause as Error).message.toLowerCase()
        expect(causa).toBe("bigbluebutton getmeetinginfo: failed")
        expect(causa).not.toContain(enviada.slice(0, 12))
      }
    })
  }

  it("VIVO-1A08 (T-05): una clave conocida que es un trozo del secreto no pasa a la causa (segunda barrera)", async () => {
    const { fetch } = crearFetchFalso([fallido("notFound")])
    const proveedor = crearProveedorBbb(opciones({ secreto: "SecretoConNotFoundDentro0123" }), {
      fetch,
    })

    const error = await capturar(proveedor.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 }))

    expect((error.cause as Error).message).toBe("BigBlueButton create: FAILED")
  })

  it("VIVO-1A08 (T-05): el secreto en otra caja o un trozo de él no pasa a la causa", async () => {
    const secreto = "8cd8ef52e8e101574e400365b55e11a6"
    for (const messageKey of [
      `X${secreto.toUpperCase()}`,
      `a${secreto.slice(0, 16).toUpperCase()}`,
      secreto.slice(3, 13),
    ]) {
      const { fetch } = crearFetchFalso([fallido(messageKey)])
      const proveedor = crearProveedorBbb(opciones({ secreto }), { fetch })

      const error = await capturar(proveedor.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 }))

      expect((error.cause as Error).message).toBe("BigBlueButton create: FAILED")
    }
  })
})

// ENVIVO-01c2 (§E5): el proveedor de desarrollo rechaza la firma con %20 y acepta el espacio como +;
// además responde getRecordings con la raíz <root>. Los vectores se calcularon aparte (node:crypto
// sobre el texto literal), no con bbb.ts.
const valorCrudo = (url: string, nombre: string): string => {
  const { sinFirma } = separarFirma(url)
  const par = sinFirma.split("&").find((trozo) => trozo.startsWith(`${nombre}=`))
  if (par === undefined) throw new Error(`La consulta no lleva ${nombre}.`)
  return par.slice(nombre.length + 1)
}

const expectFirmaDeLoEnviado = (url: string) => {
  const { sinFirma, checksum } = separarFirma(url)
  expect(new URL(url).href).toBe(url)
  expect(new URL(url).search.slice(1)).toBe(consultaDe(url))
  expect(checksum).toBe(
    createHash("sha256")
      .update(llamadaDe(url) + sinFirma + SECRETO)
      .digest("hex"),
  )
}

const entradaCon = (nombreVisible: string) => {
  const { fetch } = crearFetchFalso()
  return crearProveedorBbb(opciones(), { fetch }).enlaceDeEntrada({
    meetingId: "m-1",
    nombreVisible,
    usuarioId: "u-1",
    rol: "asistente",
    createTime: "1",
  })
}

describe("adapters/live/bbb: el espacio viaja como + (ENVIVO-01c2, §E5.2)", () => {
  it("VIVO-1A30: el espacio sale como +, también al principio, al final y doble, y la consulta enviada es la firmada", async () => {
    const { llamadas, fetch } = crearFetchFalso([exito(RESPUESTA_CREATE)])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    await proveedor.abrirSala({ meetingId: "m-1", nombre: " a  b ", cupo: 10 })
    const enlace = entradaCon(" a  b ")

    const { url } = primeraLlamada(llamadas)
    expect(valorCrudo(url, "name")).toBe("+a++b+")
    expect(valorCrudo(enlace, "fullName")).toBe("+a++b+")
    expect(url).not.toContain("%20")
    expect(enlace).not.toContain("%20")
    expect(parametro(url, "name")).toBe(" a  b ")
    expect(parametro(enlace, "fullName")).toBe(" a  b ")
    expectFirmaDeLoEnviado(url)
    expectFirmaDeLoEnviado(enlace)
  })

  it("VIVO-1A31: un + escrito por la persona sale como %2B y un «%20» escrito por ella como %2520", async () => {
    const { llamadas, fetch } = crearFetchFalso([exito(RESPUESTA_CREATE)])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    await proveedor.abrirSala({ meetingId: "m-1", nombre: "a+b%20c", cupo: 10 })
    const enlace = entradaCon("a+b%20c")

    const { url } = primeraLlamada(llamadas)
    expect(valorCrudo(url, "name")).toBe("a%2Bb%2520c")
    expect(valorCrudo(enlace, "fullName")).toBe("a%2Bb%2520c")
    expect(parametro(url, "name")).toBe("a+b%20c")
    expect(parametro(enlace, "fullName")).toBe("a+b%20c")
    expectFirmaDeLoEnviado(url)
    expectFirmaDeLoEnviado(enlace)
  })

  it("VIVO-1A32: «José Peña (O'Neil) 3°B» en name de create y en fullName de join da la consulta literal y el checksum del vector", async () => {
    const nombre = "José Peña (O'Neil) 3°B"
    const { llamadas, fetch } = crearFetchFalso([exito(RESPUESTA_CREATE)])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    await proveedor.abrirSala({ meetingId: "m-1", nombre, cupo: 10 })
    const enlace = entradaCon(nombre)

    expect(primeraLlamada(llamadas).url).toBe(
      `https://${HOST}/bigbluebutton/api/create?meetingID=m-1&name=Jos%C3%A9+Pe%C3%B1a+%28O%27Neil%29+3%C2%B0B&record=true&autoStartRecording=true&allowStartStopRecording=false&muteOnStart=true&webcamsOnlyForModerator=true&maxParticipants=13&checksum=0add272f6219c31b609da77689f7592d348816b0cff3a14a0a79377d8bb8bb7a`,
    )
    expect(enlace).toBe(
      `https://${HOST}/bigbluebutton/api/join?meetingID=m-1&fullName=Jos%C3%A9+Pe%C3%B1a+%28O%27Neil%29+3%C2%B0B&role=VIEWER&userID=u-1&createTime=1&checksum=1b73ac1532a451d9dc597200f6302f13610c0cd0d28cde0fe4ba6896dfc7799c`,
    )
  })

  it("VIVO-1A33: con todo el ASCII imprimible, acentos y un emoji, la salida solo tiene A-Za-z0-9-_.~, %XX en mayúsculas y +", () => {
    const ascii = Array.from({ length: 0x7e - 0x20 + 1 }, (_, i) => String.fromCharCode(0x20 + i))
    const valores = [ascii.join(""), ...ascii, "áéíóúüñÁÉÍÓÚÜÑ°¿¡", "😀", "  ", "%2B%20+"]
    for (const valor of valores) {
      const enlace = entradaCon(valor)
      const crudo = valorCrudo(enlace, "fullName")

      expect(crudo).toMatch(/^(?:[A-Za-z0-9\-_.~+]|%[0-9A-F]{2})+$/)
      expect(crudo).not.toContain("%20")
      expect(parametro(enlace, "fullName")).toBe(valor)
      expectFirmaDeLoEnviado(enlace)
    }
  })

  it("VIVO-1A37: abrirSala con el nombre del crear del script firma con +: name=Campus+Digital%3A+sala+de+prueba", async () => {
    const { llamadas, fetch } = crearFetchFalso([exito(RESPUESTA_CREATE)])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    await proveedor.abrirSala({
      meetingId: "campus-prueba-abc",
      nombre: "Campus Digital: sala de prueba",
      cupo: 50,
    })

    const { url } = primeraLlamada(llamadas)
    expect(url).toContain("&name=Campus+Digital%3A+sala+de+prueba&")
    expectFirmaDeLoEnviado(url)
  })
})

describe("adapters/live/bbb: la raíz response o root (ENVIVO-01c2, §E5.3)", () => {
  const conRaiz = (raiz: string, cuerpo: string) =>
    new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<${raiz}>${cuerpo}</${raiz}>`, {
      status: 200,
      headers: { "content-type": "text/xml" },
    })
  const crudo = (texto: string) =>
    new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${texto}`, {
      status: 200,
      headers: { "content-type": "text/xml" },
    })

  const SIN_GRABACIONES =
    "<returncode>SUCCESS</returncode><recordings></recordings><messageKey>noRecordings</messageKey><message>There are no recordings for the meeting(s).</message>"
  const UNA_GRABACION =
    "<returncode>SUCCESS</returncode><recordings><recording><recordID>r-1</recordID><meetingID>m-1</meetingID><state>published</state><startTime>1700000000000</startTime><endTime>1700000600000</endTime><playback><format><type>video</type><url>https://aula.prueba/v/1.mp4</url></format></playback></recording></recordings>"
  const SALA_ABIERTA =
    "<returncode>SUCCESS</returncode><meetingID>m-1</meetingID><createTime>1700000000000</createTime><running>true</running><participantCount>4</participantCount><moderatorCount>1</moderatorCount>"

  it("VIVO-1A34: getRecordings y getMeetingInfo con raíz <root> se leen igual que con <response>", async () => {
    const leer = async (raiz: string) => {
      const { fetch } = crearFetchFalso([
        conRaiz(raiz, SIN_GRABACIONES),
        conRaiz(raiz, UNA_GRABACION),
        conRaiz(raiz, SALA_ABIERTA),
        conRaiz(raiz, "<returncode>FAILED</returncode><messageKey>notFound</messageKey>"),
      ])
      const comprobaciones = crearComprobacionesBbb(opciones(), { fetch })
      const proveedor = crearProveedorBbb(opciones(), { fetch })
      return [
        await comprobaciones.listarGrabaciones({ meetingIds: ["m-1"] }),
        await comprobaciones.listarGrabaciones({ meetingIds: ["m-1"] }),
        await proveedor.estadoDeLaSala("m-1"),
        await proveedor.estadoDeLaSala("m-1"),
      ]
    }

    const conRoot = await leer("root")

    expect(conRoot).toEqual(await leer("response"))
    expect(conRoot).toEqual([
      [],
      [
        {
          recordId: "r-1",
          meetingId: "m-1",
          estado: "published",
          inicio: new Date(1700000000000),
          fin: new Date(1700000600000),
          formatos: [{ tipo: "video", url: "https://aula.prueba/v/1.mp4" }],
        },
      ],
      { abierta: true, participantes: 4, moderadores: 1, createTime: "1700000000000" },
      { abierta: false, participantes: 0, moderadores: 0, createTime: null },
    ])
  })

  const hostiles: Array<[string, string]> = [
    ["sin response ni root", "<otra><returncode>SUCCESS</returncode></otra>"],
    ["con response y root", `<response>${SALA_ABIERTA}</response><root>${SALA_ABIERTA}</root>`],
    ["con dos root", `<root>${SALA_ABIERTA}</root><root>${SALA_ABIERTA}</root>`],
    [
      "con dos response",
      `<response>${SALA_ABIERTA}</response><response>${SALA_ABIERTA}</response>`,
    ],
    ["con <root> de texto", `<root>SUCCESS https://${HOST}/x?checksum=1 ${SECRETO}</root>`],
    ["con <root/> vacía", "<root/>"],
  ]

  for (const [nombre, texto] of hostiles) {
    it(`VIVO-1A35: un XML ${nombre} ⇒ 503 «XML sin returncode», sin URL, secreto ni firma`, async () => {
      const { fetch } = crearFetchFalso([crudo(texto), crudo(texto)])
      const proveedor = crearProveedorBbb(opciones(), { fetch })
      const comprobaciones = crearComprobacionesBbb(opciones(), { fetch })

      const alConsultar = await capturar(proveedor.estadoDeLaSala("m-1"))
      const alListar = await capturar(comprobaciones.listarGrabaciones({ meetingIds: ["m-1"] }))

      expectErrorLimpio(alConsultar)
      expectErrorLimpio(alListar)
      expect((alConsultar.cause as Error).message).toBe(
        "BigBlueButton getMeetingInfo: XML sin returncode",
      )
      expect((alListar.cause as Error).message).toBe(
        "BigBlueButton getRecordings: XML sin returncode",
      )
    })
  }

  it("VIVO-1A36: con raíz <root>, un messageKey fuera de la lista, uno que repite el secreto o el host y la firma enviada no pasan a la causa", async () => {
    const secreto = "8cd8ef52e8e101574e400365b55e11a6"
    for (const messageKey of [
      "otraCosa",
      `X${secreto.toUpperCase()}`,
      secreto.slice(3, 13),
      HOST,
      `https://${HOST}/x?checksum=1`,
    ]) {
      const { fetch } = crearFetchFalso([
        conRaiz("root", `<returncode>FAILED</returncode><messageKey>${messageKey}</messageKey>`),
      ])
      const proveedor = crearProveedorBbb(opciones({ secreto }), { fetch })

      const error = await capturar(proveedor.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 }))

      expectErrorLimpio(error)
      expect((error.cause as Error).message).toBe("BigBlueButton create: FAILED")
    }

    const { fetch: fetchConClave } = crearFetchFalso([
      conRaiz("root", "<returncode>FAILED</returncode><messageKey>notFound</messageKey>"),
    ])
    const conSecretoQueLaContiene = crearProveedorBbb(
      opciones({ secreto: "SecretoConNotFoundDentro0123" }),
      { fetch: fetchConClave },
    )
    const trozoDelSecreto = await capturar(
      conSecretoQueLaContiene.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 }),
    )
    expect((trozoDelSecreto.cause as Error).message).toBe("BigBlueButton create: FAILED")

    for (const algoritmo of ["sha1", "sha512"] as const) {
      let enviada = ""
      const fetchQueDevuelveLaFirma = (async (entrada: string | URL | Request) => {
        enviada = new URL(String(entrada)).searchParams.get("checksum") ?? ""
        return conRaiz(
          "root",
          `<returncode>FAILED</returncode><messageKey>${enviada.toUpperCase()}</messageKey>`,
        )
      }) as typeof globalThis.fetch
      const proveedor = crearProveedorBbb(opciones({ algoritmo }), {
        fetch: fetchQueDevuelveLaFirma,
      })

      const conFirma = await capturar(proveedor.estadoDeLaSala("m-1"))

      expect(enviada).not.toBe("")
      expect((conFirma.cause as Error).message).toBe("BigBlueButton getMeetingInfo: FAILED")
    }
  })
})

describe("adapters/live/bbb: el puerto de grabaciones (ENVIVO-01d, VIVO-1D02)", () => {
  const REPRODUCTOR = "https://reproductor.prueba/playback/presentation/2.3/r-1?a=1&b=2"
  const grabacionXml = (
    recordId: string,
    meetingId: string,
    { estado = "published", formatos = "" }: { estado?: string; formatos?: string } = {},
  ) =>
    `<recording><recordID>${recordId}</recordID><meetingID>${meetingId}</meetingID><state>${estado}</state><startTime>1700000000000</startTime><endTime>1700000600000</endTime><playback>${formatos}</playback></recording>`
  const presentacion = (url: string) =>
    `<format><type>presentation</type><url>${url.replaceAll("&", "&amp;")}</url></format>`
  const conRaiz = (raiz: string, cuerpo: string) =>
    new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<${raiz}>${cuerpo}</${raiz}>`, {
      status: 200,
      headers: { "content-type": "text/xml" },
    })
  const conGrabaciones = (raiz: string, grabaciones: string) =>
    conRaiz(raiz, `<returncode>SUCCESS</returncode><recordings>${grabaciones}</recordings>`)
  const SIN_GRABACIONES =
    "<returncode>SUCCESS</returncode><recordings></recordings><messageKey>noRecordings</messageKey>"
  const proveedorCon = (respuestas: Respuesta[], soloHttps = true) => {
    const falso = crearFetchFalso(respuestas)
    return {
      ...falso,
      proveedor: crearProveedorDeGrabacionesBbb(opciones(), { fetch: falso.fetch }, { soloHttps }),
    }
  }

  it("VIVO-1D02a: grabacionesDeReuniones con varias, con <response> y con <root>: una sola llamada, solo las publicadas con inicio", async () => {
    for (const raiz of ["response", "root"]) {
      const { proveedor, llamadas } = proveedorCon([
        conGrabaciones(
          raiz,
          grabacionXml("r-1", "m-1") +
            grabacionXml("r-2", "m-2") +
            grabacionXml("r-3", "m-2", { estado: "processing" }),
        ),
      ])

      const grabaciones = await proveedor.grabacionesDeReuniones(["m-1", "m-2"])

      expect(grabaciones, raiz).toEqual([
        {
          recordId: "r-1",
          meetingId: "m-1",
          inicio: new Date(1700000000000),
          fin: new Date(1700000600000),
        },
        {
          recordId: "r-2",
          meetingId: "m-2",
          inicio: new Date(1700000000000),
          fin: new Date(1700000600000),
        },
      ])
      expect(llamadas).toHaveLength(1)
      const { url } = primeraLlamada(llamadas)
      expect(llamadaDe(url)).toBe("getRecordings")
      expect(parametro(url, "meetingID")).toBe("m-1,m-2")
    }
  })

  it("VIVO-1D02b: una sola grabación (sin arreglo), ninguna (noRecordings) y una lista vacía sin llamar", async () => {
    const { proveedor, llamadas } = proveedorCon([
      conGrabaciones("response", grabacionXml("r-1", "m-1")),
      xml(SIN_GRABACIONES),
    ])
    expect((await proveedor.grabacionesDeReuniones(["m-1"])).map((g) => g.recordId)).toEqual([
      "r-1",
    ])
    expect(await proveedor.grabacionesDeReuniones(["m-9"])).toEqual([])
    expect(await proveedor.grabacionesDeReuniones([])).toEqual([])
    expect(llamadas).toHaveLength(2)
  })

  it("VIVO-1D02c: reproductorDe lee el formato presentation por recordID, con &amp; decodificado", async () => {
    const { proveedor, llamadas } = proveedorCon([
      conGrabaciones(
        "root",
        grabacionXml("r-1", "m-1", {
          formatos:
            "<format><type>podcast</type><url>https://reproductor.prueba/podcast</url></format>" +
            presentacion(REPRODUCTOR),
        }),
      ),
    ])

    expect(await proveedor.reproductorDe("r-1")).toBe(REPRODUCTOR)
    const { url } = primeraLlamada(llamadas)
    expect(llamadaDe(url)).toBe("getRecordings")
    expect(parametro(url, "recordID")).toBe("r-1")
  })

  it("VIVO-1D02d: sin el formato presentation o sin la grabación, null", async () => {
    const { proveedor } = proveedorCon([
      conGrabaciones(
        "response",
        grabacionXml("r-1", "m-1", {
          formatos:
            "<format><type>video</type><url>https://reproductor.prueba/v.mp4</url></format>",
        }),
      ),
      xml(SIN_GRABACIONES),
      conGrabaciones(
        "response",
        grabacionXml("r-otra", "m-1", { formatos: presentacion(REPRODUCTOR) }),
      ),
    ])
    expect(await proveedor.reproductorDe("r-1")).toBeNull()
    expect(await proveedor.reproductorDe("r-1")).toBeNull()
    expect(await proveedor.reproductorDe("r-1")).toBeNull()
  })

  it("VIVO-1D02e: una URL del reproductor que no es https en production se rechaza (503 sin la URL); fuera de production, http pasa", async () => {
    const http = "http://reproductor.prueba/playback/presentation/2.3/r-1"
    for (const url of [http, "javascript:alert(1)", "no es url"]) {
      const { proveedor } = proveedorCon([
        conGrabaciones("response", grabacionXml("r-1", "m-1", { formatos: presentacion(url) })),
      ])
      const error = await capturar(proveedor.reproductorDe("r-1"))
      expectErrorLimpio(error)
      expect((error.cause as Error).message).toBe(
        "BigBlueButton getRecordings: respuesta no reconocida",
      )
      expect(`${JSON.stringify(error)} ${(error.cause as Error).message}`).not.toContain(
        "reproductor.prueba",
      )
    }
    const { proveedor } = proveedorCon(
      [conGrabaciones("response", grabacionXml("r-1", "m-1", { formatos: presentacion(http) }))],
      false,
    )
    expect(await proveedor.reproductorDe("r-1")).toBe(http)
  })

  it("VIVO-1D02f: los fallos (red, HTTP 500, XML ilegible, FAILED) dan 503 sin la URL ni el secreto", async () => {
    const fallos = (): Respuesta[] => [
      () => Promise.reject(new TypeError(`fetch failed https://${HOST}/ ${SECRETO}`)),
      new Response(`Error en https://${HOST}/`, { status: 500 }),
      new Response(`<html>${HOST}`, { status: 200 }),
      fallido("checksumError"),
    ]
    for (const operacion of ["grabacionesDeReuniones", "reproductorDe"] as const) {
      const { proveedor } = proveedorCon(fallos())
      for (let i = 0; i < 4; i += 1) {
        const error = await capturar(
          operacion === "grabacionesDeReuniones"
            ? proveedor.grabacionesDeReuniones(["m-1"])
            : proveedor.reproductorDe("r-1"),
        )
        expectErrorLimpio(error)
      }
    }
  })

  it("VIVO-1D02g (O-06): una respuesta de más de 4 MiB da 503 «respuesta demasiado grande» sin leerla entera", async () => {
    const PARTE = 1024 * 1024
    let entregadas = 0
    const sinFin = new ReadableStream<Uint8Array>({
      pull(controlador) {
        entregadas += 1
        controlador.enqueue(new Uint8Array(PARTE).fill(0x20))
      },
    })
    const { proveedor } = proveedorCon([
      new Response(sinFin, { status: 200, headers: { "content-type": "text/xml" } }),
    ])

    const error = await capturar(proveedor.grabacionesDeReuniones(["m-1"]))

    expectErrorLimpio(error)
    expect((error.cause as Error).message).toBe(
      "BigBlueButton getRecordings: respuesta demasiado grande",
    )
    expect(TOPE_DE_RESPUESTA_BYTES).toBe(4 * 1024 * 1024)
    // Se leen las partes hasta pasar el tope (5 de 1 MiB), y a lo sumo dos adelantadas por el flujo.
    expect(entregadas).toBeGreaterThanOrEqual(5)
    expect(entregadas).toBeLessThanOrEqual(7)
  })

  it("VIVO-1D02h (O-06): una respuesta no OK cancela su cuerpo sin leerlo", async () => {
    const respuesta = new Response(`Error en https://${HOST}/`, { status: 502 })
    const cuerpo = respuesta.body
    if (cuerpo === null) throw new Error("Precondición: la respuesta tiene cuerpo")
    const cancelar = vi.spyOn(cuerpo, "cancel")
    const { proveedor } = proveedorCon([respuesta])

    const error = await capturar(proveedor.grabacionesDeReuniones(["m-1"]))

    expectErrorLimpio(error)
    expect((error.cause as Error).message).toBe("BigBlueButton getRecordings: HTTP 502")
    expect(cancelar).toHaveBeenCalledTimes(1)
  })

  it("VIVO-1D02i (O-06): una página del sondeo, 20 reuniones con 3 grabaciones cada una, cabe y se lee entera", async () => {
    const meetingIds = Array.from({ length: 20 }, (_, i) => `m-${String(i)}`)
    const grabaciones = meetingIds
      .flatMap((meetingId) =>
        [1, 2, 3].map((n) =>
          grabacionXml(`r-${meetingId}-${String(n)}`, meetingId, {
            formatos: presentacion(`${REPRODUCTOR}&meeting=${meetingId}&n=${String(n)}`),
          }),
        ),
      )
      .join("")
    const respuesta = conGrabaciones("response", grabaciones)
    const tamano = (await respuesta.clone().arrayBuffer()).byteLength
    expect(tamano).toBeLessThan(1024 * 1024)
    const { proveedor } = proveedorCon([respuesta])

    expect(await proveedor.grabacionesDeReuniones(meetingIds)).toHaveLength(60)
  })

  it("VIVO-1D02j (O-14): un createTime de 0 se rechaza en create y en getMeetingInfo", async () => {
    for (const cero of ["0", "000"]) {
      const { fetch } = crearFetchFalso([
        exito(`<meetingID>m</meetingID><createTime>${cero}</createTime>`),
        exito(
          `<meetingID>m-1</meetingID><createTime>${cero}</createTime><running>true</running><participantCount>1</participantCount><moderatorCount>1</moderatorCount>`,
        ),
      ])
      const proveedor = crearProveedorBbb(opciones(), { fetch })
      expectErrorLimpio(
        await capturar(proveedor.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 })),
      )
      expectErrorLimpio(await capturar(proveedor.estadoDeLaSala("m-1")))
    }
  })

  it("VIVO-1D02k: sin la cuenta, las dos operaciones dan 503; la fuente del video por omisión no está disponible", async () => {
    const proveedor = crearProveedorDeGrabaciones(null, { soloHttps: true })
    expectErrorLimpio(await capturar(proveedor.grabacionesDeReuniones(["m-1"])))
    expectErrorLimpio(await capturar(proveedor.reproductorDe("r-1")))
    const fuente = crearFuenteDelVideo()
    expect(fuente.disponible).toBe(false)
    expect(await fuente.obtenerVideo("r-1")).toBeNull()
  })
})

describe("adapters/live/bbb: lo que llega del proveedor en getRecordings (ENVIVO-01d, T-44 y sus hermanos)", () => {
  const grabacion = (recordId: string, inicio: string, formatos = "") =>
    `<recording><recordID>${recordId}</recordID><meetingID>m-1</meetingID><state>published</state><startTime>${inicio}</startTime><endTime>1700000600000</endTime><playback>${formatos}</playback></recording>`
  const respuesta = (grabaciones: string) =>
    xml(`<returncode>SUCCESS</returncode><recordings>${grabaciones}</recordings>`)
  const presentacion = (url: string) =>
    `<format><type>presentation</type><url>${url.replaceAll("&", "&amp;")}</url></format>`
  const proveedorCon = (respuestas: Respuesta[], soloHttps = false) =>
    crearProveedorDeGrabacionesBbb(
      opciones(),
      { fetch: crearFetchFalso(respuestas).fetch },
      { soloHttps },
    )

  it("VIVO-1D02l (T-44): reproductorDe rechaza con 503 una URL que el esquema de salida no admite (https sin barras) y una con credenciales, en production y fuera", async () => {
    for (const soloHttps of [true, false]) {
      for (const url of [
        "https:reproductor.prueba/playback/x",
        "https://usuario:clave@reproductor.prueba/playback/x",
        "https://usuario@reproductor.prueba/playback/x",
      ]) {
        const proveedor = proveedorCon(
          [respuesta(grabacion("r-1", "1700000000000", presentacion(url)))],
          soloHttps,
        )
        const error = await capturar(proveedor.reproductorDe("r-1"))
        expectErrorLimpio(error)
        expect((error.cause as Error).message, url).toBe(
          "BigBlueButton getRecordings: respuesta no reconocida",
        )
      }
    }
  })

  it("VIVO-1D02m (hermanos de T-44 y T-45): el adaptador entrega las publicadas tal como llegan, con un startTime que no cabe en una fecha como sin inicio; las depura y cuenta core/", async () => {
    const proveedor = proveedorCon([
      respuesta(
        grabacion("r-bien", "1700000000000") +
          grabacion("r-fecha", "99999999999999999999") +
          grabacion("r con espacio", "1700000000000") +
          grabacion("r,coma", "1700000000000"),
      ),
    ])
    const grabaciones = await proveedor.grabacionesDeReuniones(["m-1"])
    expect(grabaciones.map((g) => [g.recordId, g.inicio?.getTime() ?? null])).toEqual([
      ["r-bien", 1700000000000],
      ["r-fecha", null],
      ["r con espacio", 1700000000000],
      ["r,coma", 1700000000000],
    ])
  })

  it("VIVO-1D02n (hermano de T-44): un endTime que no cabe en una fecha se lee como sin fin", async () => {
    const proveedor = proveedorCon([
      respuesta(
        grabacion("r-1", "1700000000000").replace(
          "<endTime>1700000600000</endTime>",
          "<endTime>99999999999999999999</endTime>",
        ),
      ),
    ])
    const [unica] = await proveedor.grabacionesDeReuniones(["m-1"])
    expect(unica?.fin).toBeNull()
  })
})
