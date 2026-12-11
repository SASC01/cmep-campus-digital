import { createHash } from "node:crypto"

import { XMLParser } from "fast-xml-parser"

import type { OpcionesDeEnVivo } from "../../config/envivo.js"
import type {
  GrabacionDelProveedor,
  ProveedorDeGrabaciones,
} from "../../core/envivo/fuentes-de-grabaciones.js"
import type {
  AperturaDeSala,
  EstadoDeLaSala,
  ProveedorDeAula,
} from "../../core/envivo/proveedor.js"
import {
  FORMA_DE_ID_DEL_PROVEEDOR,
  urlDelReproductorValida,
} from "../../core/envivo/grabaciones.js"
import { AppError } from "../../core/errores.js"

// BigBlueButton por su API (ENVIVO-01a, D-33). Único importador de fast-xml-parser (DH-15 a).
//
// Cada llamada es `${base}/api/${llamada}?${consulta}&checksum=${hash(llamada + consulta + secreto)}`.
// La consulta se firma exactamente como se envía: los valores se codifican con encodeURIComponent,
// más los caracteres que deja pasar y que fetch o el navegador volverían a codificar (!'()*), y el
// espacio como + (ENVIVO-01c2: el proveedor rechaza la firma con %20; la forma + es la de los
// ejemplos de BigBlueButton y vale también para un servidor estándar).
//
// Nada que salga de aquí lleva la URL, el secreto ni el checksum (§D-6): un fallo de red, de HTTP,
// de XML o un returncode=FAILED se traduce a 503 ENVIVO_NO_DISPONIBLE, y su causa registrable dice
// solo la llamada y el messageKey del proveedor.

export const MS_LIMITE_DE_LLAMADA = 5000

// MODERADORES_POR_ENCIMA_DEL_CUPO (DH-04): la sala admite el cupo de alumnos e invitados más tres
// lugares para los moderadores, que siempre entran.
const MODERADORES_POR_ENCIMA_DEL_CUPO = 3

// getRecordings acepta una lista separada por comas; más de 50 ids en una URL es un error de quien
// llama (el sondeo de 01d manda bloques de 20, §E-01d.1).
const MAXIMO_IDS_POR_LLAMADA = 50

// O-06 (ENVIVO-01d): el cuerpo de una respuesta se lee con tope. Una página del sondeo (20 reuniones
// con unas pocas grabaciones) pesa menos de 1 MiB; por encima de 4 MiB se deja de leer y es 503.
export const TOPE_DE_RESPUESTA_BYTES = 4 * 1024 * 1024

const MENSAJE_NO_DISPONIBLE =
  "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos."

// T-01 y T-05 (rondas 1 y 2): a la causa (que handlers/errores.ts registra en el log) solo pasan
// textos fijos nuestros y un messageKey de esta lista cerrada, las claves de la API de BigBlueButton
// que el código conoce. Cualquier otra clave, aunque parezca un identificador, no pasa: un texto
// libre del proveedor puede ser una firma o el secreto.
export const CLAVES_CONOCIDAS: ReadonlySet<string> = new Set([
  "checksumError",
  "notFound",
  "duplicateWarning",
  "idNotUnique",
  "noRecordings",
  "maxParticipantsReached",
  "invalidMeetingIdentifier",
  "missingParamMeetingID",
  "missingParamFullName",
  "missingParamRecordID",
  "mismatchCreateTimeParam",
  "meetingForciblyEnded",
  "sendRequestError",
])

const LONGITUD_MINIMA_PARA_COMPARAR = 6
const VENTANA_DE_COMPARACION = 8
const FIRMAS_QUE_SE_RECUERDAN = 32

// Segunda barrera (T-05): un texto que contiene el secreto, el host o una firma enviada (o 8
// caracteres seguidos de alguno), o que es un trozo de 6 o más de ellos, sin distinguir mayúsculas.
// Pura; la usan la causa del adaptador y la salida del script.
export const repiteUnDatoSensible = (valor: string, sensibles: readonly string[]): boolean => {
  const texto = valor.toLowerCase()
  for (const sensible of sensibles) {
    const dato = sensible.toLowerCase()
    if (dato === "") continue
    if (texto.includes(dato)) return true
    if (texto.length >= LONGITUD_MINIMA_PARA_COMPARAR && dato.includes(texto)) return true
    for (let i = 0; i + VENTANA_DE_COMPARACION <= dato.length; i += 1) {
      if (texto.includes(dato.slice(i, i + VENTANA_DE_COMPARACION))) return true
    }
  }
  return false
}

type MotivoDeFallo =
  | "FAILED"
  | "returncode no reconocido"
  | "respuesta no reconocida"
  | "sin respuesta"
  | "sin createTime"
  | "XML ilegible"
  | "XML sin returncode"
  | "parámetro no codificable"
  | "respuesta demasiado grande"
  | `HTTP ${number}`
// La forma de un id del proveedor vive en core/ (T-45): la misma para lo que se pide y lo que se
// registra.
const ID_SIN_SEPARADORES = FORMA_DE_ID_DEL_PROVEEDOR

export const envivoNoDisponible = (causa?: string): AppError =>
  new AppError(
    "ENVIVO_NO_DISPONIBLE",
    MENSAJE_NO_DISPONIBLE,
    503,
    causa === undefined ? {} : { causa: new Error(causa) },
  )

export interface DependenciasDeBbb {
  fetch: typeof fetch
  // Por omisión, AbortSignal.timeout. Las pruebas inyectan una señal vencida.
  limiteDeTiempo?: (ms: number) => AbortSignal
}

type Parametros = ReadonlyArray<readonly [string, string]>

type NodoXml = Record<string, unknown>

// Las respuestas de BigBlueButton no usan DOCTYPE; con estos límites una bomba de entidades no se
// expande. Las entidades de XML (&amp; en las URL de las grabaciones) sí se decodifican, hasta
// 10 000 por respuesta. parseTagValue en false: meetingID y recordID se leen como texto aunque
// parezcan números.
const lector = new XMLParser({
  ignoreAttributes: true,
  parseTagValue: false,
  htmlEntities: false,
  processEntities: {
    enabled: true,
    maxEntityCount: 10,
    maxEntitySize: 1000,
    maxTotalExpansions: 10_000,
    maxExpandedLength: 1_000_000,
  },
  isArray: (nombre) => nombre === "recording" || nombre === "format" || nombre === "meeting",
})

// Un + o un % de la persona ya salen como %2B y %25: el + de la salida solo puede ser un espacio.
const codificar = (valor: string): string =>
  encodeURIComponent(valor)
    .replace(/[!'()*]/gu, (caracter) => `%${caracter.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/gu, "+")

const armarConsulta = (parametros: Parametros): string =>
  parametros.map(([nombre, valor]) => `${nombre}=${codificar(valor)}`).join("&")

// BBB_URL puede terminar en /bigbluebutton, /bigbluebutton/, /bigbluebutton/api o /bigbluebutton/api/.
// Se arma con la URL analizada (T-03 de la ronda 1): solo el origen (sin credenciales) y la ruta, con
// las barras repetidas juntas; nunca la consulta, el fragmento ni los blancos de alrededor.
const baseDeLaApi = (url: string): string => {
  const analizada = new URL(url.trim())
  const ruta = analizada.pathname.replace(/\/{2,}/gu, "/").replace(/\/+$/u, "")
  const sinApi = ruta.endsWith("/api") ? ruta.slice(0, -"/api".length) : ruta
  return `${analizada.origin}${sinApi}/api`
}

const texto = (valor: unknown): string | null => {
  if (typeof valor === "string") return valor
  if (typeof valor === "number" || typeof valor === "boolean") return String(valor)
  return null
}

const entero = (valor: unknown): number | null => {
  const crudo = texto(valor)
  if (crudo === null || !/^\d+$/u.test(crudo.trim())) return null
  return Number(crudo.trim())
}

// createTime viaja en la entrada (N-22): solo se acepta el número de milisegundos que da el proveedor,
// mayor que 0 (O-14: un 0, también con ceros de más, no identifica ninguna apertura).
const createTimeDe = (valor: unknown): string | null => {
  const crudo = texto(valor)?.trim()
  return crudo !== undefined && /^\d{1,20}$/u.test(crudo) && /[1-9]/u.test(crudo) ? crudo : null
}

// ENVIVO-01d (hermano de T-44): un número que no cabe en una fecha (Invalid Date) se lee como sin
// fecha; si no, el registro fallaría al escribirlo y trabaría todas las corridas del sondeo.
const fecha = (valor: unknown): Date | null => {
  const milisegundos = entero(valor)
  if (milisegundos === null) return null
  const leida = new Date(milisegundos)
  return Number.isNaN(leida.getTime()) ? null : leida
}

const nodo = (valor: unknown): NodoXml | null =>
  typeof valor === "object" && valor !== null && !Array.isArray(valor) ? (valor as NodoXml) : null

const lista = (valor: unknown): NodoXml[] => {
  if (!Array.isArray(valor)) return []
  return valor.map(nodo).filter((elemento): elemento is NodoXml => elemento !== null)
}

// ENVIVO-01c2 (§E5.3): el proveedor de desarrollo responde getRecordings con <root> en lugar de
// <response>. Vale exactamente una de las dos y que sea un nodo; ninguna, las dos o una repetida (el
// lector la vuelve lista) no se leen. La declaración <?xml …?> no cuenta.
const RAICES = ["response", "root"] as const
const raizDe = (leido: unknown): NodoXml | null => {
  const documento = nodo(leido)
  if (documento === null) return null
  const presentes = RAICES.filter((raiz) => Object.hasOwn(documento, raiz))
  const [unica] = presentes
  if (presentes.length !== 1 || unica === undefined) return null
  return nodo(documento[unica])
}

const exigirIds = (ids: readonly string[]): string => {
  if (ids.length === 0) throw new Error("getRecordings necesita al menos un id.")
  if (ids.length > MAXIMO_IDS_POR_LLAMADA) {
    throw new Error(`getRecordings admite hasta ${MAXIMO_IDS_POR_LLAMADA} ids por llamada.`)
  }
  for (const id of ids) {
    if (!ID_SIN_SEPARADORES.test(id))
      throw new Error("Un id no tiene la forma de un id del proveedor.")
  }
  return ids.join(",")
}

export interface RespuestaDeBbb {
  returncode: string
  messageKey: string | null
  datos: NodoXml
}

export interface FormatoDeGrabacion {
  tipo: string
  url: string
}

export interface GrabacionListada {
  recordId: string
  meetingId: string
  estado: string
  inicio: Date | null
  fin: Date | null
  formatos: FormatoDeGrabacion[]
}

export interface FiltroDeGrabaciones {
  meetingIds?: readonly string[]
  recordIds?: readonly string[]
  offset?: number
  limit?: number
}

const crearCliente = (opciones: OpcionesDeEnVivo, dependencias: DependenciasDeBbb) => {
  const base = baseDeLaApi(opciones.url)
  const hostDeLaCuenta = new URL(base).hostname.toLowerCase()
  const firmasEnviadas: string[] = []
  const limiteDeTiempo = dependencias.limiteDeTiempo ?? ((ms: number) => AbortSignal.timeout(ms))

  const firmar = (llamada: string, parametros: Parametros): string => {
    let consulta: string
    try {
      consulta = armarConsulta(parametros)
    } catch {
      // URIError de encodeURIComponent (un texto con un sustituto suelto, O-05): sin su mensaje.
      throw fallo(llamada, "parámetro no codificable")
    }
    const checksum = createHash(opciones.algoritmo)
      .update(llamada + consulta + opciones.secreto)
      .digest("hex")
    firmasEnviadas.push(checksum)
    if (firmasEnviadas.length > FIRMAS_QUE_SE_RECUERDAN) firmasEnviadas.shift()
    return `${base}/${llamada}?${consulta === "" ? "" : `${consulta}&`}checksum=${checksum}`
  }

  const claveRegistrable = (messageKey: string | null | undefined): string => {
    if (!messageKey || !CLAVES_CONOCIDAS.has(messageKey)) return ""
    const sensibles = [opciones.secreto, hostDeLaCuenta, ...firmasEnviadas]
    return repiteUnDatoSensible(messageKey, sensibles) ? "" : ` (${messageKey})`
  }

  function fallo(llamada: string, motivo: MotivoDeFallo, messageKey?: string | null): AppError {
    return envivoNoDisponible(`BigBlueButton ${llamada}: ${motivo}${claveRegistrable(messageKey)}`)
  }

  // O-06: lee el cuerpo por partes y deja de leer (cancela el flujo) en cuanto pasa del tope, sin
  // guardar lo que llegó de más.
  const leerConTope = async (llamada: string, respuesta: Response): Promise<string> => {
    if (respuesta.body === null) return ""
    const flujo = respuesta.body.getReader()
    const partes: Uint8Array[] = []
    let total = 0
    for (;;) {
      const { done, value } = await flujo.read()
      if (done) break
      total += value.byteLength
      if (total > TOPE_DE_RESPUESTA_BYTES) {
        await flujo.cancel().catch(() => undefined)
        throw fallo(llamada, "respuesta demasiado grande")
      }
      partes.push(value)
    }
    return new TextDecoder().decode(Buffer.concat(partes))
  }

  // Pide y lee el XML. Lanza 503 por red, tiempo, HTTP o XML; un returncode FAILED lo decide quien
  // llama (notFound de getMeetingInfo no es una falla). Una respuesta no OK cancela su cuerpo sin
  // leerlo (O-06).
  const pedir = async (llamada: string, url: string): Promise<RespuestaDeBbb> => {
    let cuerpo: string
    try {
      const respuesta = await dependencias.fetch(url, {
        method: "GET",
        redirect: "error",
        signal: limiteDeTiempo(MS_LIMITE_DE_LLAMADA),
      })
      if (!respuesta.ok) {
        await respuesta.body?.cancel().catch(() => undefined)
        throw fallo(llamada, `HTTP ${respuesta.status}`)
      }
      cuerpo = await leerConTope(llamada, respuesta)
    } catch (error) {
      if (error instanceof AppError) throw error
      throw fallo(llamada, "sin respuesta")
    }

    let leido: unknown
    try {
      leido = lector.parse(cuerpo)
    } catch {
      throw fallo(llamada, "XML ilegible")
    }
    const respuesta = raizDe(leido)
    const returncode = texto(respuesta?.returncode)
    if (respuesta === null || returncode === null) throw fallo(llamada, "XML sin returncode")
    return { returncode, messageKey: texto(respuesta.messageKey), datos: respuesta }
  }

  const llamar = (llamada: string, parametros: Parametros) =>
    pedir(llamada, firmar(llamada, parametros))

  const exigirExito = (llamada: string, respuesta: RespuestaDeBbb): RespuestaDeBbb => {
    if (respuesta.returncode === "SUCCESS") return respuesta
    if (respuesta.returncode === "FAILED") throw fallo(llamada, "FAILED", respuesta.messageKey)
    throw fallo(llamada, "returncode no reconocido")
  }

  return { base, firmar, pedir, llamar, exigirExito, fallo }
}

export const crearProveedorBbb = (
  opciones: OpcionesDeEnVivo,
  dependencias: DependenciasDeBbb,
): ProveedorDeAula => {
  const cliente = crearCliente(opciones, dependencias)

  return {
    abrirSala: async ({ meetingId, nombre, cupo, urlDeSalida }): Promise<AperturaDeSala> => {
      // ENVIVO-01d2a (DH-58 a): logoutURL va al final y solo si llega, así la consulta sin ella es la
      // de antes, byte por byte.
      const salida: Parametros = urlDeSalida === undefined ? [] : [["logoutURL", urlDeSalida]]
      const respuesta = cliente.exigirExito(
        "create",
        await cliente.llamar("create", [
          ["meetingID", meetingId],
          ["name", nombre],
          // DH-02 a: grabación automática y sin control del maestro.
          ["record", "true"],
          ["autoStartRecording", "true"],
          ["allowStartStopRecording", "false"],
          // DH-03 a: micrófono apagado al entrar y cámaras de los alumnos solo para el moderador.
          ["muteOnStart", "true"],
          ["webcamsOnlyForModerator", "true"],
          ["maxParticipants", String(cupo + MODERADORES_POR_ENCIMA_DEL_CUPO)],
          ...salida,
        ]),
      )
      // Un duplicateWarning es SUCCESS: el aula ya existía y la respuesta trae su createTime.
      const createTime = createTimeDe(respuesta.datos.createTime)
      if (createTime === null) throw cliente.fallo("create", "sin createTime")
      return { createTime }
    },

    enlaceDeEntrada: ({ meetingId, nombreVisible, usuarioId, rol, createTime }) =>
      cliente.firmar("join", [
        ["meetingID", meetingId],
        ["fullName", nombreVisible],
        ["role", rol === "moderador" ? "MODERATOR" : "VIEWER"],
        ["userID", usuarioId],
        ["createTime", createTime],
      ]),

    estadoDeLaSala: async (meetingId): Promise<EstadoDeLaSala> => {
      const respuesta = await cliente.llamar("getMeetingInfo", [["meetingID", meetingId]])
      if (respuesta.returncode === "FAILED" && respuesta.messageKey === "notFound") {
        return { abierta: false, participantes: 0, moderadores: 0, createTime: null }
      }
      const { datos } = cliente.exigirExito("getMeetingInfo", respuesta)
      // T-02 de la ronda 1: el cupo (DH-04) se decide con estos datos; una respuesta que no se
      // entiende es 503, nunca una sala vacía. createTime puede faltar solo en una sala cerrada.
      const running = texto(datos.running)
      const participantes = entero(datos.participantCount)
      const moderadores = entero(datos.moderatorCount)
      const createTime = createTimeDe(datos.createTime)
      const createTimeIlegible = datos.createTime !== undefined && createTime === null
      if (
        (running !== "true" && running !== "false") ||
        participantes === null ||
        moderadores === null ||
        createTimeIlegible ||
        (running === "true" && createTime === null)
      ) {
        throw cliente.fallo("getMeetingInfo", "respuesta no reconocida")
      }
      return { abierta: running === "true", participantes, moderadores, createTime }
    },
  }
}

const formatosDe = (grabacion: NodoXml): FormatoDeGrabacion[] =>
  lista(nodo(grabacion.playback)?.format).flatMap((formato) => {
    const tipo = texto(formato.type)
    const url = texto(formato.url)
    return tipo === null || url === null ? [] : [{ tipo, url }]
  })

const grabacionDe = (grabacion: NodoXml): GrabacionListada[] => {
  const recordId = texto(grabacion.recordID)
  const meetingId = texto(grabacion.meetingID)
  if (recordId === null || meetingId === null) return []
  return [
    {
      recordId,
      meetingId,
      estado: texto(grabacion.state) ?? "",
      inicio: fecha(grabacion.startTime),
      fin: fecha(grabacion.endTime),
      formatos: formatosDe(grabacion),
    },
  ]
}

type ClienteBbb = ReturnType<typeof crearCliente>

// La lectura de getRecordings (VIVO-1A09), una sola para el script y para el puerto de 01d (D-1).
const leerGrabaciones = async (
  cliente: ClienteBbb,
  filtro: FiltroDeGrabaciones,
): Promise<GrabacionListada[]> => {
  const parametros: Array<readonly [string, string]> = []
  if (filtro.recordIds !== undefined) parametros.push(["recordID", exigirIds(filtro.recordIds)])
  if (filtro.meetingIds !== undefined) {
    parametros.push(["meetingID", exigirIds(filtro.meetingIds)])
  }
  if (parametros.length === 0) throw new Error("getRecordings necesita meetingIds o recordIds.")
  if (filtro.offset !== undefined) parametros.push(["offset", String(filtro.offset)])
  if (filtro.limit !== undefined) parametros.push(["limit", String(filtro.limit)])

  const { datos } = cliente.exigirExito(
    "getRecordings",
    await cliente.llamar("getRecordings", parametros),
  )
  return lista(nodo(datos.recordings)?.recording).flatMap(grabacionDe)
}

// ENVIVO-01d (§E-01d.1 y .2). El sondeo pregunta por reunión y la reproducción por recordID, con la
// misma lectura de getRecordings. Solo cuentan las publicadas (una sin publicar la toma una corrida
// posterior); el resto llega tal cual y lo depura core/ antes de escribir, contando lo que descarta
// (T-45 y N-01). soloHttps (production): la URL del reproductor debe ser https; si el proveedor da
// otra cosa, la respuesta no se reconoce (503), nunca se entrega.
export const crearProveedorDeGrabacionesBbb = (
  opciones: OpcionesDeEnVivo,
  dependencias: DependenciasDeBbb,
  { soloHttps }: { soloHttps: boolean },
): ProveedorDeGrabaciones => {
  const cliente = crearCliente(opciones, dependencias)

  return {
    grabacionesDeReuniones: async (meetingIds): Promise<GrabacionDelProveedor[]> => {
      if (meetingIds.length === 0) return []
      const listadas = await leerGrabaciones(cliente, { meetingIds })
      return listadas.flatMap((grabacion) =>
        grabacion.estado === "published"
          ? [
              {
                recordId: grabacion.recordId,
                meetingId: grabacion.meetingId,
                inicio: grabacion.inicio,
                fin: grabacion.fin,
              },
            ]
          : [],
      )
    },

    reproductorDe: async (recordId): Promise<string | null> => {
      const listadas = await leerGrabaciones(cliente, { recordIds: [recordId] })
      const grabacion = listadas.find((listada) => listada.recordId === recordId)
      const url = grabacion?.formatos.find((formato) => formato.tipo === "presentation")?.url
      if (url === undefined) return null
      // T-44: el mismo criterio que la ruta 14 (core/envivo/grabaciones.ts).
      if (!urlDelReproductorValida(url, { soloHttps })) {
        throw cliente.fallo("getRecordings", "respuesta no reconocida")
      }
      return url
    },
  }
}

// Funciones internas del adaptador para el script de comprobaciones (ENVIVO-01a, §D-1 y §E2.5). No
// son parte del puerto: el sondeo y la reproducción usan crearProveedorDeGrabacionesBbb (01d).
export const crearComprobacionesBbb = (
  opciones: OpcionesDeEnVivo,
  dependencias: DependenciasDeBbb,
) => {
  const cliente = crearCliente(opciones, dependencias)

  return {
    // La raíz de la API responde la versión sin firma.
    version: async (): Promise<{ bbbVersion: string | null; apiVersion: string | null }> => {
      const { datos } = cliente.exigirExito("version", await cliente.pedir("version", cliente.base))
      return { bbbVersion: texto(datos.bbbVersion), apiVersion: texto(datos.version) }
    },

    // getMeetings firmado con el algoritmo configurado: FAILED (checksumError) no lanza.
    firma: async (): Promise<{ returncode: string; messageKey: string | null }> => {
      const respuesta = await cliente.llamar("getMeetings", [])
      return { returncode: respuesta.returncode, messageKey: respuesta.messageKey }
    },

    listarGrabaciones: (filtro: FiltroDeGrabaciones): Promise<GrabacionListada[]> =>
      leerGrabaciones(cliente, filtro),

    // deleteRecordings de un solo recordID: FAILED (notFound) no lanza; lo informa.
    borrarGrabacion: async (
      recordId: string,
    ): Promise<{ borrada: boolean; returncode: string; messageKey: string | null }> => {
      const respuesta = await cliente.llamar("deleteRecordings", [
        ["recordID", exigirIds([recordId])],
      ])
      return {
        borrada: respuesta.returncode === "SUCCESS" && texto(respuesta.datos.deleted) === "true",
        returncode: respuesta.returncode,
        messageKey: respuesta.messageKey,
      }
    },
  }
}

export type ComprobacionesBbb = ReturnType<typeof crearComprobacionesBbb>
