import { randomBytes } from "node:crypto"
import { pathToFileURL } from "node:url"

import {
  CLAVES_CONOCIDAS,
  crearComprobacionesBbb,
  crearProveedorBbb,
  repiteUnDatoSensible,
} from "../adapters/live/bbb.js"
import { cargarEnv } from "../config/env.js"
import { type OpcionesDeEnVivo, opcionesDeEnVivo } from "../config/envivo.js"
import { esAppError } from "../core/errores.js"

// npm run envivo:comprobar -- <subcomando> (ENVIVO-01a, §D-1 y §E2.5): las comprobaciones con la
// cuenta de BigBlueButton de backend/.env, con el mismo adaptador que la API. Nunca corre en las
// pruebas (su prueba usa un fetch falso).
//
// Ninguna salida lleva el secreto, un checksum ni una URL, salvo el enlace de moderador de `crear`,
// que corre solo el humano en su terminal y es para su navegador (N-03). De las URL del proveedor se
// imprime solo la ruta, sin host ni consulta, y si el host es el de BBB_URL.

const USO =
  "Uso: npm run envivo:comprobar -- <version | firma | crear | grabaciones <meetingID> | video <recordID> | borrar <recordID>>"

const PREFIJO_DE_PRUEBA = "campus-prueba-"
const RANGO_DE_PRUEBA = "bytes=0-1023"
const MAXIMO_DE_SALTOS = 2
const MS_LIMITE_DEL_VIDEO = 15_000

// Un id del proveedor sin separadores: una coma haría de un recordID una lista.
const ID_VALIDO = /^[A-Za-z0-9_.:-]{1,256}$/u
export interface EntornoDelScript {
  opciones: OpcionesDeEnVivo
  produccion: boolean
  fetch: typeof fetch
  escribir: (linea: string) => void
  aleatorio?: () => string
}

const SIN_DATO_LEGIBLE = "(sin dato legible)"
const SEGMENTO_OTRO = "(otro)"
const REDIRECCIONES_SEGUIBLES = new Set([301, 302, 303, 307, 308])

// T-05 de la ronda 2: ningún texto libre del proveedor llega a la salida. Cada dato se imprime solo
// si está en una lista cerrada o tiene una forma exacta conocida, y además no repite el secreto, el
// host ni una firma que este proceso mandó (repiteUnDatoSensible, sin distinguir mayúsculas).
const RETURNCODES = new Set(["SUCCESS", "FAILED"])
const ESTADOS_DE_GRABACION = new Set([
  "published",
  "unpublished",
  "processing",
  "processed",
  "deleted",
])
const TIPOS_DE_FORMATO = new Set([
  "presentation",
  "video",
  "podcast",
  "notes",
  "screenshare",
  "capture",
  "statistics",
])
const TIPOS_DE_CONTENIDO = new Set([
  "video/mp4",
  "video/webm",
  "video/x-m4v",
  "video/x-matroska",
  "audio/mp4",
  "audio/mpeg",
  "audio/ogg",
  "application/octet-stream",
  "text/html",
  "text/xml",
  "application/xml",
  "text/plain",
])
const SEGMENTOS_CONOCIDOS = new Set([
  "bigbluebutton",
  "api",
  "playback",
  "presentation",
  "video",
  "podcast",
  "notes",
  "screenshare",
  "capture",
  "recording",
  "recordings",
  "download",
])
const VERSION_NUMERICA = /^\d{1,3}(?:\.\d{1,4}){0,3}$/u
// La forma de un recordID de BigBlueButton: el sha1 de la reunión interna y la marca de tiempo.
const RECORD_ID_DE_BBB = /^[0-9a-f]{40}-\d{13}$/u
// La forma del meetingID que crea `crear`: el prefijo y base64url.
const MEETING_ID_DE_PRUEBA = /^campus-prueba-[A-Za-z0-9_-]{1,43}$/u
const SEGMENTO_DE_VERSION = /^\d{1,2}\.\d{1,2}$/u
const ARCHIVO_CONOCIDO =
  /^[a-z0-9_-]{1,32}\.(?:mp4|m4v|webm|mkv|mp3|m4a|ogg|opus|xml|json|html|png|jpg|jpeg|svg|txt)$/iu

const crearFiltros = (opciones: OpcionesDeEnVivo, firmasVistas: readonly string[]) => {
  const host = new URL(opciones.url.trim()).hostname
  const repite = (valor: string) =>
    repiteUnDatoSensible(valor, [opciones.secreto, host, ...firmasVistas])
  const deLista = (valor: string | null | undefined, lista: ReadonlySet<string>) =>
    valor !== null && valor !== undefined && lista.has(valor) && !repite(valor)
      ? valor
      : SIN_DATO_LEGIBLE
  const conForma = (valor: string | null | undefined, forma: RegExp) =>
    valor !== null && valor !== undefined && forma.test(valor) && !repite(valor)
      ? valor
      : SIN_DATO_LEGIBLE
  const segmentoLegible = (segmento: string): string => {
    if (segmento === "") return ""
    const conocido =
      SEGMENTOS_CONOCIDOS.has(segmento) ||
      SEGMENTO_DE_VERSION.test(segmento) ||
      RECORD_ID_DE_BBB.test(segmento) ||
      ARCHIVO_CONOCIDO.test(segmento)
    return conocido && !repite(segmento) ? segmento : SEGMENTO_OTRO
  }

  return {
    versionLegible: (valor: string | null) => conForma(valor, VERSION_NUMERICA),
    returncodeLegible: (valor: string | null) => deLista(valor, RETURNCODES),
    recordIdLegible: (valor: string) => conForma(valor, RECORD_ID_DE_BBB),
    meetingIdLegible: (valor: string) => conForma(valor, MEETING_ID_DE_PRUEBA),
    estadoLegible: (valor: string) => deLista(valor, ESTADOS_DE_GRABACION),
    formatoLegible: (valor: string) => {
      const tipo = deLista(valor, TIPOS_DE_FORMATO)
      return tipo === SIN_DATO_LEGIBLE ? SEGMENTO_OTRO : tipo
    },
    // Solo «tipo/subtipo» de la lista, en minúsculas y sin parámetros.
    contenidoLegible: (valor: string | null) =>
      deLista(valor?.split(";")[0]?.trim().toLowerCase(), TIPOS_DE_CONTENIDO),
    claveLegible: (messageKey: string | null) => {
      if (messageKey === null) return ""
      const valor = deLista(messageKey, CLAVES_CONOCIDAS)
      return valor === SIN_DATO_LEGIBLE ? ` ${SIN_DATO_LEGIBLE}` : ` (${valor})`
    },
    // La forma de la ruta (§E1.7): cada segmento conocido, un recordID, un archivo con extensión
    // conocida u «(otro)»; nunca el host ni la consulta.
    rutaLegible: (url: URL | null) =>
      url === null ? "(no es una URL)" : url.pathname.split("/").map(segmentoLegible).join("/"),
  }
}

// T-06 y T-07 (rondas 2 y 3): «el mismo recurso» es solo lo que un servidor no puede distinguir
// (RFC 3986, §6.2.2): el fragmento, la caja del esquema y del host y el puerto por omisión (los
// normaliza URL), «.» y «..» (los resuelve URL), la caja de los dígitos de un %XX y la codificación
// de un carácter no reservado (%7E por «~»). Lo demás es otra URL y se sigue: la barra final, la
// consulta (también «?» vacío contra ausente, u otro orden), %2F contra «/» y las barras dobles.
const NO_RESERVADO = /^[A-Za-z0-9\-._~]$/u
const rutaNormalizada = (ruta: string): string =>
  ruta.replace(/%([0-9A-Fa-f]{2})/gu, (codigo, hex: string) => {
    const caracter = String.fromCharCode(Number.parseInt(hex, 16))
    return NO_RESERVADO.test(caracter) ? caracter : codigo.toUpperCase()
  })
// La consulta tal como viaja: URL.search da "" tanto para «?» vacío como para ninguna consulta.
const consultaCruda = (url: URL): string => {
  const sinFragmento = url.href.split("#")[0] ?? ""
  const inicio = sinFragmento.indexOf("?")
  return inicio < 0 ? "" : sinFragmento.slice(inicio)
}
const mismoRecurso = (a: URL, b: URL): boolean =>
  a.protocol === b.protocol &&
  a.host === b.host &&
  rutaNormalizada(a.pathname) === rutaNormalizada(b.pathname) &&
  consultaCruda(a) === consultaCruda(b)

const fechaLegible = (valor: Date | null): string =>
  valor === null || Number.isNaN(valor.getTime()) ? "(sin dato)" : valor.toISOString()

const urlDe = (texto: string, base?: URL): URL | null => {
  try {
    return new URL(texto, base)
  } catch {
    return null
  }
}

const describirFallo = (error: unknown): string[] => {
  if (!esAppError(error)) return ["La comprobación falló por un error inesperado."]
  const causa = error.cause instanceof Error ? [`detalle: ${error.cause.message}`] : []
  return [error.message, ...causa]
}

const ejecutarSubcomando = async (
  argumentos: readonly string[],
  entorno: EntornoDelScript,
): Promise<number> => {
  const { opciones, escribir } = entorno
  // Las firmas que este proceso manda: la segunda barrera las busca en todo lo que se imprime.
  const firmasVistas: string[] = []
  const fetchConRegistro: typeof fetch = (entrada, init) => {
    const firma = urlDe(String(entrada))?.searchParams.get("checksum")
    if (firma) firmasVistas.push(firma)
    return entorno.fetch(entrada, init)
  }
  const filtros = crearFiltros(opciones, firmasVistas)
  const { returncodeLegible, claveLegible, rutaLegible, formatoLegible } = filtros
  const dependencias = { fetch: fetchConRegistro }
  const comprobaciones = crearComprobacionesBbb(opciones, dependencias)
  const hostDeLaCuenta = new URL(opciones.url).host
  const esDelMismoHost = (url: URL) =>
    (url.protocol === "https:" || url.protocol === "http:") && url.host === hostDeLaCuenta
  const [subcomando, argumento] = argumentos

  if (subcomando === "version") {
    const { bbbVersion, apiVersion } = await comprobaciones.version()
    escribir(`bbbVersion: ${filtros.versionLegible(bbbVersion)}`)
    escribir(`apiVersion: ${filtros.versionLegible(apiVersion)}`)
    return 0
  }

  if (subcomando === "firma") {
    const { returncode, messageKey } = await comprobaciones.firma()
    const clave = claveLegible(messageKey)
    escribir(`firma con ${opciones.algoritmo}: ${returncodeLegible(returncode)}${clave}`)
    return returncode === "SUCCESS" ? 0 : 1
  }

  if (subcomando === "crear") {
    const aleatorio = entorno.aleatorio ?? (() => randomBytes(16).toString("base64url"))
    const meetingId = `${PREFIJO_DE_PRUEBA}${aleatorio()}`
    const proveedor = crearProveedorBbb(opciones, dependencias)
    const { createTime } = await proveedor.abrirSala({
      meetingId,
      nombre: "Campus Digital: sala de prueba",
      cupo: opciones.cupoPorSala,
    })
    escribir(`meetingID: ${meetingId}`)
    escribir(
      "Enlace de moderador, solo para tu navegador (no lo compartas ni lo guardes en ningún archivo):",
    )
    escribir(
      proveedor.enlaceDeEntrada({
        meetingId,
        nombreVisible: "Prueba de Campus Digital",
        usuarioId: `${PREFIJO_DE_PRUEBA}moderador`,
        rol: "moderador",
        createTime,
      }),
    )
    return 0
  }

  if (subcomando === "grabaciones" && argumento !== undefined && ID_VALIDO.test(argumento)) {
    const grabaciones = await comprobaciones.listarGrabaciones({ meetingIds: [argumento] })
    if (grabaciones.length === 0) escribir("sin grabaciones")
    for (const grabacion of grabaciones) {
      escribir(`recordID: ${filtros.recordIdLegible(grabacion.recordId)}`)
      escribir(`meetingID: ${filtros.meetingIdLegible(grabacion.meetingId)}`)
      escribir(`state: ${filtros.estadoLegible(grabacion.estado)}`)
      escribir(`startTime: ${fechaLegible(grabacion.inicio)}`)
      escribir(`endTime: ${fechaLegible(grabacion.fin)}`)
      for (const formato of grabacion.formatos) {
        const url = urlDe(formato.url)
        const ruta = rutaLegible(url)
        const mismo = url !== null && esDelMismoHost(url) ? "sí" : "no"
        escribir(
          `formato ${formatoLegible(formato.tipo)}: ruta ${ruta}; mismo host que BBB_URL: ${mismo}`,
        )
      }
    }
    return 0
  }

  if (subcomando === "video" && argumento !== undefined && ID_VALIDO.test(argumento)) {
    const [grabacion] = (await comprobaciones.listarGrabaciones({ recordIds: [argumento] })).filter(
      (candidata) => candidata.recordId === argumento,
    )
    if (grabacion === undefined) {
      escribir("No se encontró esa grabación.")
      return 1
    }
    const formato =
      grabacion.formatos.find(({ tipo }) => tipo === "video") ??
      grabacion.formatos.find(({ tipo }) => /video|mp4/iu.test(tipo))
    if (formato === undefined) {
      const tipos = grabacion.formatos.map(({ tipo }) => formatoLegible(tipo)).join(", ")
      escribir(`La grabación no tiene un formato de video. Formatos: ${tipos || "ninguno"}.`)
      return 1
    }
    const inicial = urlDe(formato.url)
    escribir(`formato: ${formatoLegible(formato.tipo)}`)
    escribir(`ruta: ${rutaLegible(inicial)}`)
    if (inicial === null || !esDelMismoHost(inicial)) {
      escribir("mismo host que BBB_URL: no")
      escribir("No se pide el video: su host no es el de BBB_URL.")
      return 1
    }
    escribir("mismo host que BBB_URL: sí")

    let actual = inicial
    let redireccion = "no"
    for (let salto = 0; salto <= MAXIMO_DE_SALTOS; salto += 1) {
      const respuesta = await entorno.fetch(actual, {
        method: "GET",
        headers: { Range: RANGO_DE_PRUEBA },
        redirect: "manual",
        signal: AbortSignal.timeout(MS_LIMITE_DEL_VIDEO),
      })
      await respuesta.body?.cancel()
      if (respuesta.status < 300 || respuesta.status >= 400) {
        escribir(`redirección: ${redireccion}`)
        escribir(`estado HTTP: ${respuesta.status}`)
        escribir(`Content-Type: ${filtros.contenidoLegible(respuesta.headers.get("content-type"))}`)
        const total = /\/(\d+)$/u.exec(respuesta.headers.get("content-range") ?? "")?.[1]
        escribir(`tamaño total: ${total === undefined ? "(sin dato)" : `${total} bytes`}`)
        return respuesta.status === 206 || respuesta.status === 200 ? 0 : 1
      }
      // T-04 de la ronda 1: un 3xx que no es redirección (300, 304, 305), sin Location, con una
      // Location vacía o que apunta a la misma URL no se sigue ni cuenta como redirección.
      const ubicacion = respuesta.headers.get("location")?.trim() ?? ""
      const destino = ubicacion === "" ? null : urlDe(ubicacion, actual)
      if (
        !REDIRECCIONES_SEGUIBLES.has(respuesta.status) ||
        ubicacion === "" ||
        (destino !== null && mismoRecurso(destino, actual))
      ) {
        escribir(`estado HTTP: ${respuesta.status}`)
        escribir("redirección: sin destino que seguir; no se sigue")
        return 1
      }
      if (destino === null || !esDelMismoHost(destino)) {
        escribir("redirección: sí, a otro host")
        escribir("No se sigue la redirección: su host no es el de BBB_URL.")
        return 1
      }
      redireccion = "sí, al mismo host"
      actual = destino
    }
    escribir(`redirección: más de ${MAXIMO_DE_SALTOS} saltos; no se sigue`)
    return 1
  }

  if (subcomando === "borrar" && argumento !== undefined && ID_VALIDO.test(argumento)) {
    // F-01: solo grabaciones de prueba (las que crea `crear`) y nunca en production.
    if (entorno.produccion) {
      escribir("borrar no corre con NODE_ENV=production.")
      return 1
    }
    const [grabacion] = (await comprobaciones.listarGrabaciones({ recordIds: [argumento] })).filter(
      (candidata) => candidata.recordId === argumento,
    )
    if (grabacion === undefined || !grabacion.meetingId.startsWith(PREFIJO_DE_PRUEBA)) {
      escribir("borrada: no (no es una grabación de prueba)")
      return 1
    }
    const { borrada, returncode, messageKey } = await comprobaciones.borrarGrabacion(argumento)
    const clave = claveLegible(messageKey)
    escribir(`borrada: ${borrada ? "sí" : "no"}`)
    escribir(`returncode: ${returncodeLegible(returncode)}${clave}`)
    return borrada ? 0 : 1
  }

  escribir(USO)
  return 1
}

export const ejecutarComprobacion = async (
  argumentos: readonly string[],
  entorno: EntornoDelScript,
): Promise<number> => {
  try {
    return await ejecutarSubcomando(argumentos, entorno)
  } catch (error) {
    for (const linea of describirFallo(error)) entorno.escribir(linea)
    return 1
  }
}

const principal = async (): Promise<number> => {
  const env = cargarEnv()
  const opciones = opcionesDeEnVivo(env)
  if (opciones === null) {
    console.error(
      "Faltan BBB_URL y BBB_SECRET en backend/.env (los da el proveedor; ver README.md).",
    )
    return 1
  }
  return ejecutarComprobacion(process.argv.slice(2), {
    opciones,
    produccion: env.NODE_ENV === "production",
    fetch: (entrada, init) => fetch(entrada, init),
    escribir: (linea) => console.log(linea),
  })
}

// Solo corre al ejecutarlo (tsx src/scripts/comprobar-bbb.ts), no al importarlo desde su prueba.
const rutaEjecutada = process.argv[1]
if (rutaEjecutada !== undefined && import.meta.url === pathToFileURL(rutaEjecutada).href) {
  process.exitCode = await principal()
}
