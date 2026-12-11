import {
  reproduccionDeGrabacionSchema,
  type AntiguedadDeGrabaciones,
  type GrabacionDeClase,
  type OrigenDeGrabacion,
} from "@campus/shared"

import { AppError } from "../errores.js"
import type { GrabacionDelProveedor } from "./fuentes-de-grabaciones.js"

// ENVIVO-01d (§E-01d.1 a .3). Reglas puras de las grabaciones: la ventana y las páginas del sondeo,
// qué se registra, cómo se reproduce cada estado, las marcadoras de las listas y el origen de una
// grabación. El adaptador las aplica; nada aquí lee la base ni llama al proveedor.

const DIA_MS = 86_400_000

// S-08: el sondeo pregunta por las sesiones abiertas en los últimos 30 días.
export const DIAS_DE_SONDEO = 30
// N-02 y O-06: páginas de 20 sesiones, una llamada al proveedor por página.
export const REUNIONES_POR_PAGINA_DEL_SONDEO = 20
// La ruta 15 filtra «más de un año» con 365 días.
export const UN_ANO_MS = 365 * DIA_MS

export type EstadoDeGrabacion = "pendiente" | "lista" | "fallida" | "borrada"
export type TipoDeReproduccion = "reproductor" | "video"

export const errorGrabacionNoEncontrada = (): AppError =>
  new AppError("GRABACION_NO_ENCONTRADA", "Esa grabación ya no existe.", 404)

// D-01, aprobado por el humano (2026-11-30).
export const errorGrabacionNoDisponible = (): AppError =>
  new AppError(
    "GRABACION_NO_DISPONIBLE",
    "No pudimos abrir esta grabación: el proveedor ya no la tiene.",
    409,
  )

export const errorConfirmacionDeBorradoRequerida = (): AppError =>
  new AppError("CONFIRMACION_REQUERIDA", "Confirma el borrado de la grabación.", 409)

const errorCursorInvalido = (): AppError => new AppError("VALIDACION", "cursor: no es válido", 400)

// La clave del objeto es fija desde el registro (§E6.8): la copia, cuando exista, la usa tal cual.
export const claveDeGrabacion = (grabacionId: string): string => `grabaciones/${grabacionId}.mp4`

// El primer instante de la ventana del sondeo: las sesiones con abierta_en desde aquí hasta `ahora`.
export const inicioDeLaVentanaDelSondeo = (ahora: Date): Date =>
  new Date(ahora.getTime() - DIAS_DE_SONDEO * DIA_MS)

export interface MarcadoraDelSondeo {
  abiertaEn: Date
  id: string
}

// La página siguiente empieza después de la última sesión de esta, por (abierta_en, id). Una página
// incompleta es la última: no hay siguiente.
export const siguienteMarcadoraDelSondeo = (
  pagina: readonly MarcadoraDelSondeo[],
  limite: number,
): MarcadoraDelSondeo | null => {
  const ultima = pagina.at(-1)
  if (pagina.length < limite || ultima === undefined) return null
  return { abiertaEn: ultima.abiertaEn, id: ultima.id }
}

export interface SesionDeLaGrabacion {
  id: string
  titulo: string
}

export interface GrabacionPorRegistrar {
  recordId: string
  meetingId: string
  titulo: string
  grabadaEn: Date
  duracionSegundos: number | null
}

// T-45: lo que el registro escribe con datos del proveedor tiene que caber en sus columnas, decidido
// aquí y antes de escribir; si no, un solo dato raro haría fallar la transacción de la página en cada
// corrida y trabaría el sondeo. Lo que no cabe se normaliza a nulo (si la columna lo admite) o la
// grabación se descarta (si no).

// La forma de un id del proveedor (recordID y meetingID): la misma que getRecordings acepta de vuelta
// (exigirIds de adapters/live/bbb.ts la importa de aquí). Sin \u0000 (PostgreSQL no lo admite en un
// text) y hasta 256 caracteres (cabe de sobra en el índice único de record_id).
export const FORMA_DE_ID_DEL_PROVEEDOR = /^[A-Za-z0-9_.:-]{1,256}$/u
// duracion_segundos es INTEGER.
export const DURACION_MAXIMA_GUARDABLE_S = 2_147_483_647
// grabada_en es timestamptz(3): se admite de 1970 (el startTime del proveedor no tiene signo) al fin
// del año 9999, el rango que se escribe en ISO 8601 de cuatro cifras.
const FECHA_MAXIMA_GUARDABLE_MS = Date.UTC(9999, 11, 31, 23, 59, 59, 999)

export const fechaGuardable = (fecha: Date | null): Date | null => {
  if (fecha === null) return null
  const milisegundos = fecha.getTime()
  if (Number.isNaN(milisegundos) || milisegundos < 0) return null
  return milisegundos > FECHA_MAXIMA_GUARDABLE_MS ? null : fecha
}

// La duración que se conoce: del inicio al fin, en segundos enteros. Sin fin, con un fin anterior al
// inicio o con una que no cabe en INTEGER, no se conoce (nulo).
export const duracionEnSegundos = (inicio: Date, fin: Date | null): number | null => {
  if (fin === null) return null
  const milisegundos = fin.getTime() - inicio.getTime()
  if (Number.isNaN(milisegundos) || milisegundos < 0) return null
  const segundos = Math.round(milisegundos / 1000)
  return segundos > DURACION_MAXIMA_GUARDABLE_S ? null : segundos
}

// Una grabación que se puede escribir: su inicio es una fecha guardable.
export interface GrabacionAceptada extends GrabacionDelProveedor {
  inicio: Date
}

// Depura lo que dio el proveedor antes de escribir nada (T-45 y N-01). Se descarta la grabación con un
// recordID o un meetingID fuera de la forma, con un inicio que no es una fecha guardable, o (si se
// pasa la lista) de una reunión que no se pidió. Un fin que no es guardable se lee como sin fin. El
// recordID repetido dentro de la respuesta y el ya registrado los resuelve el registro (una sola
// grabación; skipDuplicates). Devuelve cuántas descartó, sin decir cuáles.
export const depurarGrabacionesDelProveedor = (
  listadas: readonly GrabacionDelProveedor[],
  meetingIdsPedidos: ReadonlySet<string> | null = null,
): { aceptadas: GrabacionAceptada[]; descartadas: number } => {
  const aceptadas: GrabacionAceptada[] = []
  let descartadas = 0
  for (const grabacion of listadas) {
    const inicio = fechaGuardable(grabacion.inicio)
    const formaValida =
      FORMA_DE_ID_DEL_PROVEEDOR.test(grabacion.recordId) &&
      FORMA_DE_ID_DEL_PROVEEDOR.test(grabacion.meetingId)
    const pedida = meetingIdsPedidos === null || meetingIdsPedidos.has(grabacion.meetingId)
    if (inicio === null || !formaValida || !pedida) {
      descartadas += 1
      continue
    }
    aceptadas.push({
      recordId: grabacion.recordId,
      meetingId: grabacion.meetingId,
      inicio,
      fin: fechaGuardable(grabacion.fin),
    })
  }
  return { aceptadas, descartadas }
}

// Solo se registran las grabaciones de una reunión nuestra (una sesión, de clase o sala); las demás
// se ignoran. Un recordID repetido en la respuesta cuenta una vez.
export const grabacionesParaRegistrar = (
  listadas: readonly GrabacionAceptada[],
  sesionesPorMeetingId: ReadonlyMap<string, SesionDeLaGrabacion>,
): GrabacionPorRegistrar[] => {
  const vistas = new Set<string>()
  const porRegistrar: GrabacionPorRegistrar[] = []
  for (const grabacion of listadas) {
    const sesion = sesionesPorMeetingId.get(grabacion.meetingId)
    if (sesion === undefined || vistas.has(grabacion.recordId)) continue
    vistas.add(grabacion.recordId)
    porRegistrar.push({
      recordId: grabacion.recordId,
      meetingId: grabacion.meetingId,
      titulo: sesion.titulo,
      grabadaEn: grabacion.inicio,
      duracionSegundos: duracionEnSegundos(grabacion.inicio, grabacion.fin),
    })
  }
  return porRegistrar
}

// §E-01d.2: sin copia nuestra (pendiente o fallida), el reproductor del proveedor; con copia (lista),
// nuestro video. Una lápida (borrada) no se reproduce.
export const tipoDeReproduccion = (estado: EstadoDeGrabacion): TipoDeReproduccion | null => {
  if (estado === "borrada") return null
  if (estado === "lista") return "video"
  return "reproductor"
}

// T-44: el único criterio para la URL del reproductor que da el proveedor. Lo usan el adaptador, que
// la recibe (si no pasa, 503), y la ruta 14 (409). Empieza por el mismo esquema de salida de la ruta
// 14 (reproduccionDeGrabacionSchema), con la URL tal cual se entregará: así la respuesta nunca puede
// fallar su validación por un dato externo. Encima: el analizador de WHATWG, https (http solo fuera de
// production) y sin credenciales (usuario:clave@ acabaría en el iframe y en un enlace).
export const urlDelReproductorValida = (
  url: string,
  { soloHttps }: { soloHttps: boolean },
): boolean => {
  if (!reproduccionDeGrabacionSchema.safeParse({ tipo: "reproductor", url }).success) return false
  if (!URL.canParse(url)) return false
  const analizada = new URL(url)
  if (analizada.username !== "" || analizada.password !== "") return false
  return analizada.protocol === "https:" || (!soloHttps && analizada.protocol === "http:")
}

// N-01: el sandbox del iframe (§E-01d.4) solo aísla al reproductor si es de otro origen. Además del
// criterio de urlDelReproductorValida, se rechaza la URL cuyo host es el de la propia API, sin
// importar el puerto ni el esquema (más estricto que comparar el origen).
export const urlDelReproductorAdmitida = (
  url: string,
  { hostDeLaApi, soloHttps }: { hostDeLaApi: string; soloHttps: boolean },
): boolean => {
  if (!urlDelReproductorValida(url, { soloHttps })) return false
  const hostname = hostDeLaApi.toLowerCase().replace(/:\d+$/u, "")
  return new URL(url).hostname.toLowerCase() !== hostname
}

export interface FilaDeGrabacionDeClase {
  id: string
  titulo: string
  grabadaEn: Date
  duracionSegundos: number | null
  estado: EstadoDeGrabacion
}

export const vistaDeGrabacionDeClase = (fila: FilaDeGrabacionDeClase): GrabacionDeClase => ({
  id: fila.id,
  titulo: fila.titulo,
  grabadaEn: fila.grabadaEn.toISOString(),
  duracionSegundos: fila.duracionSegundos,
  provisional: fila.estado !== "lista",
  descargable: fila.estado === "lista",
})

// §E-01d.3 (M-01): "clase" si su sesión existe y tiene clase; "sala" si existe sin clase;
// "sin-sesion" si sesion_id es nulo.
export const origenDeGrabacion = (sesion: { claseId: string | null } | null): OrigenDeGrabacion => {
  if (sesion === null) return "sin-sesion"
  return sesion.claseId === null ? "sala" : "clase"
}

// El primer instante que ya no es «más de un año»: con "mas-de-un-ano", solo las grabadas antes.
export const limiteDeAntiguedad = (
  antiguedad: AntiguedadDeGrabaciones,
  ahora: Date,
): Date | null => (antiguedad === "todas" ? null : new Date(ahora.getTime() - UN_ANO_MS))

// Cursor con posición (como ADMIN-01): el id de la última fila y su grabadaEn, los dos o ninguno.
export const cursorDeGrabaciones = (
  cursor: string | undefined,
  cursorGrabadaEn: string | undefined,
): { id: string; grabadaEn: string } | null => {
  if (cursor === undefined && cursorGrabadaEn === undefined) return null
  if (cursor === undefined || cursorGrabadaEn === undefined) throw errorCursorInvalido()
  return { id: cursor, grabadaEn: cursorGrabadaEn }
}

// La fila del cursor (null si no está en la lista: otra clase, una lápida, otro filtro) debe tener la
// misma grabadaEn, comparada como texto. Si no, 400 en vez de una página que empieza en otro lugar.
export const comprobarPosicionDeGrabacion = <T extends { grabadaEn: Date }>(
  fila: T | null,
  cursorGrabadaEn: string,
): T => {
  if (fila === null) throw errorCursorInvalido()
  if (fila.grabadaEn.toISOString() !== cursorGrabadaEn) throw errorCursorInvalido()
  return fila
}

// Si una grabación cumple el filtro de antigüedad de la ruta 15 (la fila del cursor también).
export const cumpleAntiguedad = (grabadaEn: Date, limite: Date | null): boolean =>
  limite === null || grabadaEn.getTime() < limite.getTime()

// Las clases que muestran una grabación, por nombre y después por id, para una respuesta estable.
export const ordenarClases = <T extends { id: string; nombre: string }>(
  clases: readonly T[],
): T[] =>
  [...clases].sort((a, b) => a.nombre.localeCompare(b.nombre, "es") || (a.id < b.id ? -1 : 1))

// --- ENVIVO-01e (§E-01e.3 y .4) ------------------------------------------------------------------

// §E-01e.3: el registro reintenta si, con sus clases ya tomadas, encuentra una vinculada que no tomó
// (un vínculo nuevo se confirmó entre la primera lectura y el FOR SHARE). A lo más tres intentos.
export const INTENTOS_DEL_REGISTRO = 3

// N-02: interno, sin ids ni datos de la cuenta. El registro corre en el worker: nunca se responde por
// la API, solo queda en su log y en el reintento de pg-boss.
export const errorRegistroSinConverger = (): AppError =>
  new AppError(
    "REGISTRO_SIN_CONVERGER",
    "El registro de grabaciones no pudo tomar sus clases en tres intentos.",
    500,
  )

// Las vinculadas que la segunda lectura trae y que no están entre las clases tomadas.
export const vinculadasSinTomar = (
  vinculadas: readonly { claseId: string }[],
  tomadas: ReadonlySet<string>,
): string[] => [
  ...new Set(vinculadas.map((v) => v.claseId).filter((claseId) => !tomadas.has(claseId))),
]

export interface DestinoDeUnaGrabacion {
  estado: "pendiente" | "borrada"
  clases: string[]
}

// §E-01e.3, la sesión que desaparece (corregido por T-47; DH-42 a). Con las clases tomadas, la
// relectura es la verdad: si la sesión ya no está en ella (el borrado definitivo de su clase llegó
// primero), la grabación nace como lápida, sin sesión ni referencias. No recibe datos de la primera
// lectura a propósito: borrado el origen, sus vínculos cayeron en cascada, y ya no se distingue un
// vínculo que se quitó o cambió antes del borrado de uno que cayó con él; repartir por la primera
// lectura le daba la grabación a una clase que ya no estaba vinculada. Nada se borra del proveedor.
export const destinoDeUnaSesionPerdida = (): DestinoDeUnaGrabacion => ({
  estado: "borrada",
  clases: [],
})

export interface EstadoParaElBorrado {
  estado: EstadoDeGrabacion
  claveObjeto: string
}

export interface GrabacionesDelBorrado {
  seBorran: string[]
  seConservan: string[]
  // Las claves de las que se borran y tienen copia nuestra (lista): van a BORRAR_OBJETOS.
  clavesDeObjetos: string[]
}

// §E-01e.4 (DH-10 a): las grabaciones de la clase (sus referencias y las de sus sesiones), sin las
// lápidas. Se conserva la que otra clase también muestra; se borra (lápida) la que ninguna otra
// clase muestra. Una id sin estado conocido (ya no existe) no cuenta.
export const grabacionesDelBorrado = ({
  deLaClase,
  compartidas,
  estados,
}: {
  deLaClase: readonly string[]
  compartidas: ReadonlySet<string>
  estados: ReadonlyMap<string, EstadoParaElBorrado>
}): GrabacionesDelBorrado => {
  const seBorran: string[] = []
  const seConservan: string[] = []
  const clavesDeObjetos: string[] = []
  for (const id of [...new Set(deLaClase)].sort()) {
    const fila = estados.get(id)
    if (fila === undefined || fila.estado === "borrada") continue
    if (compartidas.has(id)) {
      seConservan.push(id)
      continue
    }
    seBorran.push(id)
    if (fila.estado === "lista") clavesDeObjetos.push(fila.claveObjeto)
  }
  return { seBorran, seConservan, clavesDeObjetos }
}
