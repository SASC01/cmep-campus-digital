import {
  contarCaracteresVisibles,
  type MomentoDeSesiones,
  DIAS_MAXIMOS_DE_ANTICIPACION,
  DURACION_MAXIMA_MINUTOS,
  DURACION_MINIMA_MINUTOS,
  LONGITUD_MAXIMA_TITULO_SESION,
  MENSAJE_DURACION_SESION,
  MENSAJE_TITULO_SALA,
  MENSAJE_TITULO_SESION,
  MINIMO_VISIBLES_TEXTO,
  type SesionEnVivo,
} from "@campus/shared"

import type { RelacionConClase } from "../clases/pertenencia.js"
import { AppError } from "../errores.js"
import type { TipoDeAula } from "./entrada.js"
import type { EstadoDeLaSala } from "./proveedor.js"
// series.ts también importa de este archivo; las dos solo se usan dentro de funciones.
import { type FilaDeSerieParaVista, vistaDeLaSerie } from "./series.js"

// ENVIVO-01b (§D-4, §E2.2; S-01 y S-03). Reglas puras de las clases en vivo de una clase. El
// adaptador las aplica dentro de la transacción, con la fila de la clase bloqueada.

// El aviso CLASE_POR_COMENZAR se programa 15 minutos antes del inicio (§D-0).
export const MINUTOS_ANTES_DEL_AVISO = 15

const MINUTO_MS = 60_000
const DIA_MS = 86_400_000

const errorDeValidacion = (mensaje: string): AppError => new AppError("VALIDACION", mensaje, 400)

// ENVIVO-01c (§E4.3, N-10 y N-29): una sala del administrador sigue las mismas reglas con sus textos.
// Sin `tipo`, los de la clase en vivo (01b).
const TEXTOS: Record<
  TipoDeAula,
  {
    noEncontrada: string
    yaIniciada: string
    modificada: string
    titulo: string
    anticipacion: string
  }
> = {
  clase: {
    noEncontrada: "Esa clase en vivo ya no existe.",
    yaIniciada: "Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.",
    modificada: "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.",
    titulo: MENSAJE_TITULO_SESION,
    anticipacion: `La clase en vivo se puede programar hasta ${DIAS_MAXIMOS_DE_ANTICIPACION} días adelante.`,
  },
  sala: {
    noEncontrada: "Esa sala ya no existe.",
    yaIniciada: "Esta sala ya se abrió: no se puede cambiar ni borrar.",
    modificada: "Otra persona cambió esta sala. Revisa los datos y vuelve a guardar.",
    titulo: MENSAJE_TITULO_SALA,
    anticipacion: `La sala se puede programar hasta ${DIAS_MAXIMOS_DE_ANTICIPACION} días adelante.`,
  },
}

export const errorSesionNoEncontrada = (tipo: TipoDeAula = "clase"): AppError =>
  new AppError("SESION_NO_ENCONTRADA", TEXTOS[tipo].noEncontrada, 404)

export const errorSesionYaIniciada = (tipo: TipoDeAula = "clase"): AppError =>
  new AppError("SESION_YA_INICIADA", TEXTOS[tipo].yaIniciada, 409)

export const errorSesionModificada = (tipo: TipoDeAula = "clase"): AppError =>
  new AppError("SESION_MODIFICADA", TEXTOS[tipo].modificada, 409)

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
  tipo = "clase",
}: {
  titulo: string
  inicio: Date | null
  duracionMinutos: number
  ahora: Date
  tipo?: TipoDeAula
}): SesionValidada => {
  const tituloLimpio = titulo.trim()
  if (contarCaracteresVisibles(tituloLimpio) < MINIMO_VISIBLES_TEXTO) {
    throw errorDeValidacion(TEXTOS[tipo].titulo)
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
    throw errorDeValidacion(TEXTOS[tipo].anticipacion)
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
  tipo = "clase",
}: {
  abiertaEn: Date | null
  versionGuardada: number
  versionEnviada: number
  tipo?: TipoDeAula
}): void => {
  if (abiertaEn !== null) throw errorSesionYaIniciada(tipo)
  if (versionGuardada !== versionEnviada) throw errorSesionModificada(tipo)
}

export const decidirCancelacion = ({
  abiertaEn,
  tipo = "clase",
}: {
  abiertaEn: Date | null
  tipo?: TipoDeAula
}): void => {
  if (abiertaEn !== null) throw errorSesionYaIniciada(tipo)
}

// T-09. Una escritura condicionada (editar o cancelar) que no tocó ninguna fila: otra transacción
// cambió la sesión entre la lectura y la escritura (la entrada de un moderador no toma la clase). La
// razón sale de la fila releída, en el mismo orden que decidirEdicion: no existe ⇒ 404; abierta ⇒ 409
// SESION_YA_INICIADA (antes que la versión); si sigue sin abrir, otra persona la cambió en medio (otra
// versión al editar) ⇒ 409 SESION_MODIFICADA.
export const motivoSinFilasAfectadas = (
  fila: { abiertaEn: Date | null } | null,
  tipo: TipoDeAula = "clase",
): AppError => {
  if (fila === null) return errorSesionNoEncontrada(tipo)
  if (fila.abiertaEn !== null) return errorSesionYaIniciada(tipo)
  return errorSesionModificada(tipo)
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
// ENVIVO-01d2b (§E-01d2.2, DH-29 a): una sesión que el cierre marcó cerrada (cerradaEn) es de
// pasadas aunque siga en su horario. cerradaEn es opcional: sin ella, lo de antes.
export const esDelMomento = (
  fila: { terminaEn: Date; cerradaEn?: Date | null },
  momento: MomentoDeSesiones,
  ahora: Date,
): boolean => {
  const cerrada = fila.cerradaEn !== undefined && fila.cerradaEn !== null
  if (momento === "proximas") return fila.terminaEn.getTime() >= ahora.getTime() && !cerrada
  return fila.terminaEn.getTime() < ahora.getTime() || cerrada
}

// La fila del cursor, leída dentro de la clase de la ruta (null si no está en ella: otra clase, otra
// tabla o cancelada), debe cumplir el filtro de la lista que se pide (T-08: un cursor de próximas no
// sirve en pasadas, ni una sesión que terminó entre dos páginas) y tener el mismo inicio, comparado
// como texto (si se editó entre dos páginas). Si no, 400 en vez de una página que empieza en otro
// lugar. Devuelve la fila comprobada.
export const comprobarPosicionDelCursor = <
  T extends { inicio: Date; terminaEn: Date; cerradaEn?: Date | null },
>(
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
  // ENVIVO-01ja (§E10.7): opcional, para que las llamadas de antes compilen igual.
  serie?: FilaDeSerieParaVista | null
}

// Moderan (y gestionan) los maestros de la clase y el admin (DH-06 a). Una abierta ya no se edita ni
// se cancela, pero se vuelve a iniciar. El alumno no recibe la versión. La serie va solo si la sesión
// es de una serie: sin ella, la llave no se escribe (ni con undefined ni con null).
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
    ...(fila.serie ? { serie: vistaDeLaSerie(fila.serie, relacion) } : {}),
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

// --- El cierre de aulas (ENVIVO-01d2b, §E-01d2.2; DH-29 a, con DH-55, DH-56 y DH-59 a) -----------

// El corte es el instante en que empieza la corrida menos un minuto, por un posible desfase de reloj
// entre la API y el worker: solo se miran las sesiones abiertas (y empezadas) antes del corte.
export const MARGEN_DEL_CIERRE_MS = 60_000
// Hasta 50 sesiones por corrida, de 50 en 50 por (termina_en, id); las demás, en la siguiente. El
// tope lo comparten el cierre y la anotación (R-55).
export const TOPE_DEL_CIERRE = 50
export const AULAS_POR_PAGINA_DEL_CIERRE = 50

export const corteDelCierre = (ahora: Date): Date =>
  new Date(ahora.getTime() - MARGEN_DEL_CIERRE_MS)

// N-02: el aula terminó si el proveedor no da su createTime: no la conoce (notFound) o la conoce, no
// corre y no trae createTime (la que el adaptador llama «una sala cerrada»). Un aula creada en la que
// todavía no entra nadie trae createTime: no terminó.
export const aulaTerminada = (estado: EstadoDeLaSala): boolean => estado.createTime === null

export type DecisionDelCierre = "cerrar" | "anotar" | "nada"

// M-07. Qué hace el cierre con una sesión abierta, sin cerrar y en su horario, según el estado de su
// aula. abiertaEn es la última entrada de un moderador o la corrida que la vio en uso:
// - abierta a la hora de la clase o después (abiertaEn >= inicio) y el aula terminó: cerrar;
// - abierta antes de la hora y el aula en uso ahora (corre y tiene a alguien dentro): anotarla, para
//   que cuente como abierta a la hora y una corrida posterior la cierre cuando termine;
// - en cualquier otro caso, nada (puede ser una prueba anticipada: sigue en «Próximas»).
// El corte no se mira aquí: lo filtran la lectura y las dos sentencias.
export const decisionDelCierre = (
  sesion: { inicio: Date; abiertaEn: Date },
  estado: EstadoDeLaSala,
): DecisionDelCierre => {
  if (sesion.abiertaEn.getTime() >= sesion.inicio.getTime()) {
    return aulaTerminada(estado) ? "cerrar" : "nada"
  }
  if (estado.abierta && estado.participantes > 0) return "anotar"
  return "nada"
}
