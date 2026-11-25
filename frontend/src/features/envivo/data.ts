import { CODIGOS_ENVIVO, DURACION_POR_OMISION_MINUTOS } from "@campus/shared"

import { TEXTOS_DE_LA_CLASE } from "@/components/clase/data"
import type { TraduccionDeErrores } from "@/lib/errores-de-api"

import type { AccionEnVivo, OpcionDeDuracion, ValoresDelFormularioDeSesion } from "./types"

// ENVIVO-01f (§E6.B.2): de 20 en 20, como el servidor por omisión.
export const LIMITE_POR_PAGINA = 20

// §E6.B.5 (T-17): el aviso de una recarga fallida con datos lleva este id de sonner; si fallan las dos
// listas, se ve uno.
export const ID_DEL_AVISO_DE_RECARGA = "envivo-recarga"

// Los nombres de campo de los cursores de la lista (el 400 «cursor: no es válido»).
export const CAMPOS_DE_CURSOR: readonly string[] = ["cursor", "cursorInicio"]

// Los campos que pintan los dos formularios (programar y editar).
export const CAMPOS_PINTADOS: readonly string[] = ["titulo", "inicio", "duracionMinutos"]

// §E6.B.5: los conflictos que renuevan la lista de la clase.
export const CODIGOS_QUE_RENUEVAN_LA_LISTA: readonly string[] = [
  CODIGOS_ENVIVO.SESION_NO_ENCONTRADA,
  CODIGOS_ENVIVO.SESION_YA_INICIADA,
  CODIGOS_ENVIVO.SESION_MODIFICADA,
]

// §E6.B.5: al guardar, estos errores dan un aviso y nada más (la página pasa a solo lectura o la siguiente
// lectura de ClaseLayout decide).
export const CODIGOS_CON_AVISO: readonly string[] = [
  "CLASE_ARCHIVADA",
  "SIN_ACCESO_A_LA_CLASE",
  "ROL_NO_PERMITIDO",
]

// T-13 (ronda 1 de 01f): con la clase ya en solo lectura, solo estos errores avisan: sus textos no
// piden repetir una acción que la clase archivada ya no ofrece. Los demás (el conflicto de versión, la
// red, el servidor, el aula sin iniciar o no disponible) callan.
export const CODIGOS_SIN_PROMESA: readonly string[] = [
  "CLASE_ARCHIVADA",
  "SESION_YA_INICIADA",
  "SESION_NO_ENCONTRADA",
  "SIN_ACCESO_A_LA_CLASE",
  "ROL_NO_PERMITIDO",
  "SALA_LLENA",
]

// §E6.B.7 (T-09, S-1F2): diez duraciones, 1 hora por omisión.
export const OPCIONES_DE_DURACION: readonly OpcionDeDuracion[] = [
  { minutos: 15, texto: "15 minutos" },
  { minutos: 30, texto: "30 minutos" },
  { minutos: 45, texto: "45 minutos" },
  { minutos: 60, texto: "1 hora" },
  { minutos: 90, texto: "1 hora 30 minutos" },
  { minutos: 120, texto: "2 horas" },
  { minutos: 150, texto: "2 horas 30 minutos" },
  { minutos: 180, texto: "3 horas" },
  { minutos: 240, texto: "4 horas" },
  { minutos: 300, texto: "5 horas" },
]

export const VALORES_INICIALES: ValoresDelFormularioDeSesion = {
  titulo: "",
  fechaHora: "",
  duracionMinutos: String(DURACION_POR_OMISION_MINUTOS),
}

// §E6.B.7: los textos de la página, aprobados en bloque (2026-11-24).
export const TEXTOS_EN_VIVO = {
  titulo: "Clases en vivo",
  notaDelAula:
    "Si nadie entra al aula en unos minutos, se cierra sola. Si pasa, vuelve a pulsar «Iniciar».",
  tituloProgramar: "Programar clase en vivo",
  campoTitulo: "Título",
  campoFechaHora: "Fecha y hora",
  campoDuracion: "Duración",
  otraDuracion: (minutos: number) => `${String(minutos)} minutos`,
  programar: "Programar",
  iniciarAhora: "Iniciar ahora",
  guardarCambios: "Guardar cambios",
  cancelar: "Cancelar",
  proximas: "Próximas",
  anteriores: "Anteriores",
  vacioProximas: "No hay clases en vivo programadas.",
  vacioAnteriores: "Aún no hay clases en vivo anteriores.",
  cargando: "Cargando las clases en vivo…",
  cargaFallida: "No pudimos cargar las clases en vivo. Revisa tu conexión e inténtalo de nuevo.",
  recargaFallida:
    "No pudimos actualizar las clases en vivo. Mostramos la última versión que tenemos.",
  cursorVencido:
    "Las clases en vivo cambiaron mientras las veías. Vuelve a abrir Clases en vivo para verlas completas.",
  verMasProximas: "Ver más clases próximas",
  verMasAnteriores: "Ver más clases anteriores",
  fechaYHora: (fecha: string, hora: string) => `${fecha}, ${hora}`,
  detalleDeLaFila: (fechaYHora: string, duracion: string) => `${fechaYHora} · ${duracion}`,
  insignia: (hora: string) => `En vivo hoy · ${hora}`,
  entrar: "Entrar",
  entrarOculto: (titulo: string) => `a ${titulo}`,
  iniciar: "Iniciar",
  editar: "Editar",
  cancelarClase: "Cancelar clase",
  confirmacion: "Nadie podrá entrar a esta clase en vivo y saldrá de la lista.",
  siCancelar: "Sí, cancelar clase",
  noCancelar: "No cancelar",
  programada: "Clase en vivo programada.",
  guardados: "Cambios guardados.",
  cancelada: "Clase en vivo cancelada.",
  fechaFutura: "La fecha y hora deben ser futuras.",
  recargaTrasConflictoFallida:
    "No pudimos cargar la clase en vivo actual. Revisa tu conexión e inténtalo de nuevo.",
} as const

// §E6.B.5 (T-27 a T-29): el genérico de cada acción.
export const GENERICOS_POR_ACCION: Readonly<Record<AccionEnVivo, string>> = {
  guardar: "No pudimos guardar la clase en vivo. Inténtalo de nuevo.",
  cancelar: "No pudimos cancelar la clase en vivo. Inténtalo de nuevo.",
  entrar: "No pudimos abrir el aula. Inténtalo de nuevo.",
}

// Decisión del humano (2026-11-24, "Aviso sin pedir repetir"): con la clase ya en solo lectura, un fallo
// de la red o del servidor que llega tarde dice solo lo que pasó, sin pedir repetir (la primera oración
// de cada genérico).
export const GENERICOS_SIN_PROMESA: Readonly<Record<AccionEnVivo, string>> = {
  guardar: "No pudimos guardar la clase en vivo.",
  cancelar: "No pudimos cancelar la clase en vivo.",
  entrar: "No pudimos abrir el aula.",
}

// §E6.B.5 (T-30 a T-38): todo texto es fijo, copiado de los de 01b, para no depender del servidor. El
// genérico lo pone cada acción (GENERICOS_POR_ACCION).
export const TRADUCCION_DE_ERRORES_EN_VIVO: Omit<TraduccionDeErrores, "generico"> = {
  mensajesPorCodigo: {
    [CODIGOS_ENVIVO.CLASE_EN_VIVO_NO_INICIADA]:
      "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.",
    [CODIGOS_ENVIVO.SALA_LLENA]: "La clase en vivo está llena. Avisa a tu maestro.",
    [CODIGOS_ENVIVO.ENVIVO_NO_DISPONIBLE]:
      "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos.",
    [CODIGOS_ENVIVO.SESION_YA_INICIADA]:
      "Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.",
    [CODIGOS_ENVIVO.SESION_MODIFICADA]:
      "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.",
    [CODIGOS_ENVIVO.SESION_NO_ENCONTRADA]: "Esa clase en vivo ya no existe.",
    CLASE_ARCHIVADA: TEXTOS_DE_LA_CLASE.archivada,
    SIN_ACCESO_A_LA_CLASE: TEXTOS_DE_LA_CLASE.sinAcceso,
    ROL_NO_PERMITIDO: "No tienes permiso para hacer esto.",
  },
  codigosConMensajeDelServidor: [],
  textosPorCampo: {
    claseId: TEXTOS_DE_LA_CLASE.sinAcceso,
    sesionEnVivoId: "Esa clase en vivo ya no existe.",
  },
}
