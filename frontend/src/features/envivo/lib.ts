import { editarSesionSchema, normalizarTextoLargo, programarSesionSchema } from "@campus/shared"

import {
  erroresDeFormularioDeApi,
  erroresPorCampo,
  esErrorDeCursor,
  mensajeDeErrorDeApi,
  mensajeDeErrorDeConsulta,
} from "@/lib/errores-de-api"
import { fechaLocalAIso, isoAFechaLocal } from "@/lib/fecha-local"
import { formatearFechaLargaConAno } from "@/lib/format"
import { CODIGOS_QUE_REDIRIGE_EL_CLIENTE, esApiError } from "@/services/apiClient"

import {
  CAMPOS_DE_CURSOR,
  CAMPOS_PINTADOS,
  CODIGOS_CON_AVISO,
  CODIGOS_SIN_PROMESA,
  CODIGOS_QUE_RENUEVAN_LA_LISTA,
  GENERICOS_POR_ACCION,
  GENERICOS_SIN_PROMESA,
  LIMITE_POR_PAGINA,
  OPCIONES_DE_DURACION,
  TEXTOS_EN_VIVO,
  TRADUCCION_DE_ERRORES_EN_VIVO,
} from "./data"
import type {
  AccionEnVivo,
  CursorDeSesiones,
  DestinoDelErrorAlCancelar,
  DestinoDelErrorAlGuardar,
  EditarSesion,
  ErroresFormulario,
  EstadoDeLaListaDeSesiones,
  ModoDelFormulario,
  MomentoDeSesiones,
  OpcionDeDuracion,
  ProgramarSesion,
  SesionEnVivo,
  ValoresDelFormularioDeSesion,
} from "./types"

// ENVIVO-01f (§E6.B.2, §E6.B.5): funciones puras de la página «Clases en vivo».

// ---------- Errores (envoltorios de lib/errores-de-api.ts) ----------

// El mensaje de un error de una acción, con el genérico de esa acción (T-27 a T-29).
export const mensajeDeErrorEnVivo = (error: unknown, accion: AccionEnVivo): string =>
  mensajeDeErrorDeApi(error, {
    ...TRADUCCION_DE_ERRORES_EN_VIVO,
    generico: GENERICOS_POR_ACCION[accion],
  })

// El mensaje de una lista: T-18 si el cursor ya no sirve; si no, el texto fijo del lugar (T-16), nunca
// el del servidor.
export const mensajeDeConsultaEnVivo = (error: unknown): string => {
  if (esErrorDeCursor(error, CAMPOS_DE_CURSOR)) return TEXTOS_EN_VIVO.cursorVencido
  return mensajeDeErrorDeConsulta(
    error,
    { ...TRADUCCION_DE_ERRORES_EN_VIVO, generico: TEXTOS_EN_VIVO.cargaFallida },
    TEXTOS_EN_VIVO.cargaFallida,
  )
}

// Un error con que apiClient ya sacó a la persona de la página.
export const errorQueRedirigeElCliente = (error: unknown): boolean =>
  esApiError(error) && CODIGOS_QUE_REDIRIGE_EL_CLIENTE.includes(error.codigo)

// El aviso de una entrada fallida, o null si apiClient ya redirigió (no se avisa).
export const mensajeDeEntradaEnVivo = (error: unknown): string | null =>
  errorQueRedirigeElCliente(error) ? null : mensajeDeErrorEnVivo(error, "entrar")

// El aviso de una escritura que terminó con la vista desmontada, o null si apiClient ya redirigió.
export const avisoConLaVistaDesmontada = (error: unknown, accion: AccionEnVivo): string | null =>
  errorQueRedirigeElCliente(error) ? null : mensajeDeErrorEnVivo(error, accion)

// T-13 (ronda 1 de 01f) y decisión del humano (2026-11-24): el aviso de un error que llega cuando la
// clase ya pasó a solo lectura. Un código sin promesa (CODIGOS_SIN_PROMESA) da su texto; un fallo de la
// red o del servidor sin texto propio, el aviso de la acción sin pedir repetir (un 503
// ENVIVO_NO_DISPONIBLE tiene el suyo, que pide repetir, y calla); lo demás, null y se calla.
export const avisoTrasLaSoloLectura = (error: unknown, accion: AccionEnVivo): string | null => {
  if (esApiError(error) && CODIGOS_SIN_PROMESA.includes(error.codigo)) {
    return mensajeDeErrorEnVivo(error, accion)
  }
  if (!esFalloDeRedOServidor(error)) return null
  if (
    esApiError(error) &&
    Object.hasOwn(TRADUCCION_DE_ERRORES_EN_VIVO.mensajesPorCodigo, error.codigo)
  ) {
    return null
  }
  return GENERICOS_SIN_PROMESA[accion]
}

// Ronda 2 de 01f (T-15 y T-16): el aviso de una respuesta que llega cuando su formulario, su confirmación
// o su botón ya no están, decidido con el estado de la clase **al llegar la respuesta**: si está en solo
// lectura, el aviso que no pide repetir (o nada); si está activa, el completo (la acción se puede repetir).
export const avisoFueraDeLaVista = (
  error: unknown,
  accion: AccionEnVivo,
  claseEnSoloLectura: boolean,
): string | null =>
  claseEnSoloLectura
    ? avisoTrasLaSoloLectura(error, accion)
    : avisoConLaVistaDesmontada(error, accion)

// Ronda 2 de 01f: el aviso de una entrada fallida con el estado de la clase al llegar la respuesta.
export const mensajeDeEntradaSegunLaClase = (
  error: unknown,
  claseEnSoloLectura: boolean,
): string | null =>
  claseEnSoloLectura ? avisoTrasLaSoloLectura(error, "entrar") : mensajeDeEntradaEnVivo(error)

// El error del servidor de uno de los tres campos que pintan los formularios, o null.
export const erroresDelFormularioDeSesion = (error: unknown): ErroresFormulario | null =>
  erroresDeFormularioDeApi(error, CAMPOS_PINTADOS, (otro) => mensajeDeErrorEnVivo(otro, "guardar"))

export const tieneCodigo = (error: unknown, codigo: string): boolean =>
  esApiError(error) && error.codigo === codigo

// §E6.B.5: un 409 o un 404 de una clase en vivo que ya no está como la fila la muestra.
export const renuevaLaLista = (error: unknown): boolean =>
  esApiError(error) && CODIGOS_QUE_RENUEVAN_LA_LISTA.includes(error.codigo)

// K-01: sin conexión, un error que no es de la API o un 5xx.
export const esFalloDeRedOServidor = (error: unknown): boolean =>
  !esApiError(error) || error.codigo === "SIN_CONEXION" || error.estado >= 500

// K-01: lo que pinta una lista, leído solo del estado de su consulta (igual con la vista montada de
// nuevo): sin datos, el error o la carga; con datos, el error si el cursor venció o si el fallo no es
// de la red o del servidor; si lo es, la lista se conserva.
export const estadoDeLaListaDeSesiones = (consulta: {
  data: unknown
  isError: boolean
  error: unknown
}): EstadoDeLaListaDeSesiones => {
  if (consulta.data === undefined) return consulta.isError ? "error" : "cargando"
  if (!consulta.isError) return "datos"
  if (esErrorDeCursor(consulta.error, CAMPOS_DE_CURSOR)) return "error"
  return esFalloDeRedOServidor(consulta.error) ? "datos" : "error"
}

// ---------- Rutas de la API (rutas 1 a 5 de 01b) ----------

export const rutaDeLasSesiones = (claseId: string): string =>
  `/api/clases/${claseId}/sesiones-en-vivo`

export const rutaDeLaSesion = (claseId: string, sesionEnVivoId: string): string =>
  `${rutaDeLasSesiones(claseId)}/${sesionEnVivoId}`

export const rutaDeEntradaDeSesion = (claseId: string, sesionEnVivoId: string): string =>
  `${rutaDeLaSesion(claseId, sesionEnVivoId)}/entrada`

export const rutaDeLaListaDeSesiones = (
  claseId: string,
  momento: MomentoDeSesiones,
  pagina: CursorDeSesiones | null,
): string => {
  const parametros = new URLSearchParams({ momento, limite: String(LIMITE_POR_PAGINA) })
  if (pagina !== null) {
    parametros.set("cursor", pagina.cursor)
    parametros.set("cursorInicio", pagina.cursorInicio)
  }
  return `${rutaDeLasSesiones(claseId)}?${parametros.toString()}`
}

export const paginaSiguiente = (respuesta: {
  siguienteCursor: string | null
  siguienteCursorInicio: string | null
}): CursorDeSesiones | undefined => {
  if (respuesta.siguienteCursor === null || respuesta.siguienteCursorInicio === null) {
    return undefined
  }
  return { cursor: respuesta.siguienteCursor, cursorInicio: respuesta.siguienteCursorInicio }
}

// ---------- El formulario ----------

export const cuerpoDeProgramar = (
  valores: ValoresDelFormularioDeSesion,
  opciones: { ahora: boolean },
): ProgramarSesion => ({
  titulo: normalizarTextoLargo(valores.titulo),
  inicio: opciones.ahora ? null : fechaLocalAIso(valores.fechaHora),
  duracionMinutos: Number(valores.duracionMinutos),
})

export const cuerpoDeEditar = (
  valores: ValoresDelFormularioDeSesion,
  version: number,
): EditarSesion => ({
  titulo: normalizarTextoLargo(valores.titulo),
  inicio: fechaLocalAIso(valores.fechaHora),
  duracionMinutos: Number(valores.duracionMinutos),
  version,
})

const esFutura = (inicio: string | null, ahora: Date): boolean =>
  inicio === null || new Date(inicio).getTime() > ahora.getTime()

// El esquema de shared/ y, además, que la fecha sea futura (con `ahora` explícito). «Iniciar ahora»
// (`inmediata`, S-1F3) no lee la fecha. Las incidencias pasan por erroresPorCampo (K-04).
export const validarFormularioDeSesion = (
  valores: ValoresDelFormularioDeSesion,
  modo: ModoDelFormulario,
  ahora: Date,
  opciones: { inmediata: boolean } = { inmediata: false },
): ErroresFormulario => {
  if (modo === "editar") {
    const cuerpo = cuerpoDeEditar(valores, 0)
    const resultado = editarSesionSchema.safeParse(cuerpo)
    if (!resultado.success) return erroresPorCampo(resultado.error.issues)
    return esFutura(cuerpo.inicio, ahora) ? {} : { inicio: TEXTOS_EN_VIVO.fechaFutura }
  }
  const cuerpo = cuerpoDeProgramar(valores, { ahora: opciones.inmediata })
  const resultado = programarSesionSchema.safeParse(cuerpo)
  if (!resultado.success) return erroresPorCampo(resultado.error.issues)
  return esFutura(cuerpo.inicio, ahora) ? {} : { inicio: TEXTOS_EN_VIVO.fechaFutura }
}

export const hayErrores = (errores: ErroresFormulario): boolean =>
  Object.values(errores).some((mensaje) => mensaje !== undefined)

export const valoresDeLaSesion = (sesion: SesionEnVivo): ValoresDelFormularioDeSesion => ({
  titulo: sesion.titulo,
  fechaHora: isoAFechaLocal(sesion.inicio),
  duracionMinutos: String(sesion.duracionMinutos),
})

// S-1F2: si la duración actual no está en la lista (otra forma de crearla), se agrega en su lugar.
export const opcionesDeDuracion = (actual: number | undefined): OpcionDeDuracion[] => {
  if (actual === undefined || OPCIONES_DE_DURACION.some((opcion) => opcion.minutos === actual)) {
    return [...OPCIONES_DE_DURACION]
  }
  return [
    ...OPCIONES_DE_DURACION,
    { minutos: actual, texto: TEXTOS_EN_VIVO.otraDuracion(actual) },
  ].sort((a, b) => a.minutos - b.minutos)
}

export const textoDeDuracion = (minutos: number): string =>
  OPCIONES_DE_DURACION.find((opcion) => opcion.minutos === minutos)?.texto ??
  TEXTOS_EN_VIVO.otraDuracion(minutos)

// ---------- Fechas (en la hora local del navegador) ----------

const FORMATO_DE_HORA = new Intl.DateTimeFormat("es-MX", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

const horaDe = (fecha: Date): string => FORMATO_DE_HORA.format(fecha)

export const esHoy = (iso: string, ahora: Date): boolean => {
  const fecha = new Date(iso)
  if (Number.isNaN(fecha.getTime())) return false
  return (
    fecha.getFullYear() === ahora.getFullYear() &&
    fecha.getMonth() === ahora.getMonth() &&
    fecha.getDate() === ahora.getDate()
  )
}

export const textoDeLaInsignia = (iso: string): string =>
  TEXTOS_EN_VIVO.insignia(horaDe(new Date(iso)))

export const textoDeFechaDeLaSesion = (iso: string): string => {
  const fecha = new Date(iso)
  return TEXTOS_EN_VIVO.fechaYHora(formatearFechaLargaConAno(fecha), horaDe(fecha))
}

// ---------- Foco ----------

// §7.14: la fila que ocupa el lugar de la que salió (la siguiente o, si era la última, la anterior).
export const vecinaDeLaFila = (
  previos: readonly string[] | undefined,
  actuales: readonly string[],
  id: string,
): string | undefined => {
  if (actuales.length === 0) return undefined
  const indice = previos?.indexOf(id) ?? -1
  return actuales[Math.min(Math.max(indice, 0), actuales.length - 1)]
}

// ---------- Qué hacer con el error de una escritura (§E6.B.5) ----------

// Programar, el primer paso de «Iniciar ahora» y «Guardar cambios», con la vista montada: nada ante lo
// que redirige; el conflicto de versión en el formulario (T-34); un aviso ante la clase en vivo que ya se
// abrió (y se cierra el formulario), la que ya no existe (y sale la fila), la clase archivada o sin
// acceso; el error de un campo pintado bajo su campo; cualquier otro, en el formulario.
export const destinoDelErrorAlGuardar = (
  error: unknown,
  modo: ModoDelFormulario,
): DestinoDelErrorAlGuardar => {
  if (errorQueRedirigeElCliente(error)) return { tipo: "ninguno" }
  const texto = mensajeDeErrorEnVivo(error, "guardar")
  if (modo === "editar" && tieneCodigo(error, "SESION_MODIFICADA")) {
    return { tipo: "conflicto", texto }
  }
  if (tieneCodigo(error, "SESION_YA_INICIADA")) return { tipo: "aviso", texto, despues: "cerrar" }
  if (tieneCodigo(error, "SESION_NO_ENCONTRADA")) return { tipo: "aviso", texto, despues: "salir" }
  if (esApiError(error) && CODIGOS_CON_AVISO.includes(error.codigo)) {
    return { tipo: "aviso", texto, despues: "nada" }
  }
  const errores = erroresDelFormularioDeSesion(error)
  if (errores !== null) return { tipo: "campos", errores }
  return { tipo: "general", texto }
}

// «Sí, cancelar clase»: siempre un aviso, salvo lo que redirige. Con la red o el servidor caídos, la
// confirmación sigue para repetir.
export const destinoDelErrorAlCancelar = (error: unknown): DestinoDelErrorAlCancelar => {
  if (errorQueRedirigeElCliente(error)) return { tipo: "ninguno" }
  const texto = mensajeDeErrorEnVivo(error, "cancelar")
  if (tieneCodigo(error, "SESION_YA_INICIADA")) return { tipo: "aviso", texto, despues: "cerrar" }
  if (tieneCodigo(error, "SESION_NO_ENCONTRADA")) return { tipo: "aviso", texto, despues: "salir" }
  return { tipo: "aviso", texto, despues: "nada" }
}
