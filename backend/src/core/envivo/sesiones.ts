import {
  contarCaracteresVisibles,
  type MomentoDeSesiones,
  DIAS_MAXIMOS_DE_ANTICIPACION,
  DURACION_MAXIMA_MINUTOS,
  DURACION_MINIMA_MINUTOS,
  LONGITUD_MAXIMA_TITULO_SESION,
  MENSAJE_DURACION_SESION,
  MENSAJE_TITULO_SESION,
  MINIMO_VISIBLES_TEXTO,
  type SesionEnVivo,
} from "@campus/shared"

import type { RelacionConClase } from "../clases/pertenencia.js"
import { AppError } from "../errores.js"

// ENVIVO-01b (§D-4, §E2.2; S-01 y S-03). Reglas puras de las clases en vivo de una clase. El
// adaptador las aplica dentro de la transacción, con la fila de la clase bloqueada.

// El aviso CLASE_POR_COMENZAR se programa 15 minutos antes del inicio (§D-0).
export const MINUTOS_ANTES_DEL_AVISO = 15

const MINUTO_MS = 60_000
const DIA_MS = 86_400_000

const errorDeValidacion = (mensaje: string): AppError => new AppError("VALIDACION", mensaje, 400)

export const errorSesionNoEncontrada = (): AppError =>
  new AppError("SESION_NO_ENCONTRADA", "Esa clase en vivo ya no existe.", 404)

export const errorSesionYaIniciada = (): AppError =>
  new AppError(
    "SESION_YA_INICIADA",
    "Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.",
    409,
  )

export const errorSesionModificada = (): AppError =>
  new AppError(
    "SESION_MODIFICADA",
    "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.",
    409,
  )

const errorCursorInvalido = (): AppError => errorDeValidacion("cursor: no es válido")

// La hora de fin programada (§E2.2): la escribe el adaptador junto con el inicio y la duración, y el
// CHECK sesiones_en_vivo_termina_en la ata a los dos.
export const terminaEn = (inicio: Date, duracionMinutos: number): Date =>
  new Date(inicio.getTime() + duracionMinutos * MINUTO_MS)

export interface SesionValidada {
  titulo: string
  inicio: Date
  duracionMinutos: number
  terminaEn: Date
}

// inicio null es «Iniciar ahora»: la sesión empieza en `ahora` (RF-40). El inicio no puede ser
// anterior a `ahora` ni pasar de 366 días adelante.
export const validarSesion = ({
  titulo,
  inicio,
  duracionMinutos,
  ahora,
}: {
  titulo: string
  inicio: Date | null
  duracionMinutos: number
  ahora: Date
}): SesionValidada => {
  const tituloLimpio = titulo.trim()
  if (contarCaracteresVisibles(tituloLimpio) < MINIMO_VISIBLES_TEXTO) {
    throw errorDeValidacion(MENSAJE_TITULO_SESION)
  }
  if (tituloLimpio.length > LONGITUD_MAXIMA_TITULO_SESION) {
    throw errorDeValidacion(`No puede tener más de ${LONGITUD_MAXIMA_TITULO_SESION} caracteres`)
  }
  if (
    !Number.isInteger(duracionMinutos) ||
    duracionMinutos < DURACION_MINIMA_MINUTOS ||
    duracionMinutos > DURACION_MAXIMA_MINUTOS
  ) {
    throw errorDeValidacion(MENSAJE_DURACION_SESION)
  }

  const inicioReal = new Date((inicio ?? ahora).getTime())
  if (inicioReal.getTime() < ahora.getTime()) {
    throw errorDeValidacion("La fecha y hora deben ser futuras.")
  }
  if (inicioReal.getTime() > ahora.getTime() + DIAS_MAXIMOS_DE_ANTICIPACION * DIA_MS) {
    throw errorDeValidacion(
      `La clase en vivo se puede programar hasta ${DIAS_MAXIMOS_DE_ANTICIPACION} días adelante.`,
    )
  }

  return {
    titulo: tituloLimpio,
    inicio: inicioReal,
    duracionMinutos,
    terminaEn: terminaEn(inicioReal, duracionMinutos),
  }
}

// Una sesión ya abierta es historia (puede tener grabación): no se edita. Se decide antes que la
// versión porque volver a guardar no lo arregla.
export const decidirEdicion = ({
  abiertaEn,
  versionGuardada,
  versionEnviada,
}: {
  abiertaEn: Date | null
  versionGuardada: number
  versionEnviada: number
}): void => {
  if (abiertaEn !== null) throw errorSesionYaIniciada()
  if (versionGuardada !== versionEnviada) throw errorSesionModificada()
}

export const decidirCancelacion = ({ abiertaEn }: { abiertaEn: Date | null }): void => {
  if (abiertaEn !== null) throw errorSesionYaIniciada()
}

// T-09. Una escritura condicionada (editar o cancelar) que no tocó ninguna fila: otra transacción
// cambió la sesión entre la lectura y la escritura (la entrada de un moderador no toma la clase). La
// razón sale de la fila releída, en el mismo orden que decidirEdicion: no existe ⇒ 404; abierta ⇒ 409
// SESION_YA_INICIADA (antes que la versión); si sigue sin abrir, otra persona la cambió en medio (otra
// versión al editar) ⇒ 409 SESION_MODIFICADA.
export const motivoSinFilasAfectadas = (fila: { abiertaEn: Date | null } | null): AppError => {
  if (fila === null) return errorSesionNoEncontrada()
  if (fila.abiertaEn !== null) return errorSesionYaIniciada()
  return errorSesionModificada()
}

// El trabajo CLASE_POR_COMENZAR corre 15 minutos antes del inicio, o en `ahora` si ese momento ya
// pasó; nunca antes de `ahora`.
export const momentoDelAviso = (inicio: Date, ahora: Date): Date => {
  const aviso = inicio.getTime() - MINUTOS_ANTES_DEL_AVISO * MINUTO_MS
  return new Date(Math.max(aviso, ahora.getTime()))
}

// Cursor con posición (como ADMIN-01): el id de la última fila y su inicio, los dos o ninguno.
export const cursorDeSesiones = (
  cursor: string | undefined,
  cursorInicio: string | undefined,
): { id: string; inicio: string } | null => {
  if (cursor === undefined && cursorInicio === undefined) return null
  if (cursor === undefined || cursorInicio === undefined) throw errorCursorInvalido()
  return { id: cursor, inicio: cursorInicio }
}

// Si una sesión pertenece a la lista del momento (§E2.2): próximas, termina_en >= ahora (también las
// que están en curso); pasadas, termina_en < ahora. El mismo corte que el filtro de la página.
export const esDelMomento = (
  fila: { terminaEn: Date },
  momento: MomentoDeSesiones,
  ahora: Date,
): boolean =>
  momento === "proximas"
    ? fila.terminaEn.getTime() >= ahora.getTime()
    : fila.terminaEn.getTime() < ahora.getTime()

// La fila del cursor, leída dentro de la clase de la ruta (null si no está en ella: otra clase, otra
// tabla o cancelada), debe cumplir el filtro de la lista que se pide (T-08: un cursor de próximas no
// sirve en pasadas, ni una sesión que terminó entre dos páginas) y tener el mismo inicio, comparado
// como texto (si se editó entre dos páginas). Si no, 400 en vez de una página que empieza en otro
// lugar. Devuelve la fila comprobada.
export const comprobarPosicionDelCursor = <T extends { inicio: Date; terminaEn: Date }>(
  fila: T | null,
  {
    cursorInicio,
    momento,
    ahora,
  }: { cursorInicio: string; momento: MomentoDeSesiones; ahora: Date },
): T => {
  if (fila === null) throw errorCursorInvalido()
  if (!esDelMomento(fila, momento, ahora)) throw errorCursorInvalido()
  if (fila.inicio.toISOString() !== cursorInicio) throw errorCursorInvalido()
  return fila
}

export interface FilaDeSesionParaVista {
  id: string
  titulo: string
  inicio: Date
  duracionMinutos: number
  abiertaEn: Date | null
  version: number
}

// Moderan (y gestionan) los maestros de la clase y el admin (DH-06 a). Una abierta ya no se edita ni
// se cancela, pero se vuelve a iniciar. El alumno no recibe la versión.
export const vistaDeSesion = (
  fila: FilaDeSesionParaVista,
  relacion: RelacionConClase,
): SesionEnVivo => {
  const base = {
    id: fila.id,
    titulo: fila.titulo,
    inicio: fila.inicio.toISOString(),
    duracionMinutos: fila.duracionMinutos,
    abierta: fila.abiertaEn !== null,
  }
  if (relacion === "estudiante") {
    return { ...base, puedeGestionar: false, puedeIniciar: false }
  }
  return {
    ...base,
    puedeGestionar: fila.abiertaEn === null,
    puedeIniciar: true,
    version: fila.version,
  }
}
