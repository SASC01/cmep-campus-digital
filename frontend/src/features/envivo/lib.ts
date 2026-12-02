import {
  antiguedadDeGrabacionesSchema,
  CODIGOS_ENVIVO,
  CONFIRMAR_BORRADO_DE_GRABACION,
  crearSalaSchema,
  editarSalaSchema,
  editarSesionSchema,
  estadoDeTerminoDeBusqueda,
  normalizarTextoLargo,
  programarSesionSchema,
} from "@campus/shared"

import { MENSAJES_DE_LA_ENTRADA, TEXTOS_DE_LA_ENTRADA } from "@/components/en-vivo/data"

import {
  campoDeErrorDeApi,
  erroresDeFormularioDeApi,
  erroresPorCampo,
  esErrorDeCursor,
  mensajeDeErrorDeApi,
  mensajeDeErrorDeConsulta,
} from "@/lib/errores-de-api"
import { fechaLocalAIso, isoAFechaLocal } from "@/lib/fecha-local"
import { unirPaginasSinRepetidas } from "@/lib/unir-paginas"
import { CODIGOS_QUE_REDIRIGE_EL_CLIENTE, esApiError } from "@/services/apiClient"

import {
  CAMPOS_DE_CURSOR,
  CAMPOS_DE_CURSOR_DE_GRABACIONES,
  CAMPOS_PINTADOS,
  CAMPOS_PINTADOS_DE_LA_SALA,
  CAMPOS_PINTADOS_DEL_VINCULO,
  CODIGOS_CON_AVISO,
  CODIGOS_DE_LA_CLASE,
  CODIGOS_DEL_ORIGEN,
  CODIGOS_QUE_RENUEVAN_LAS_OPCIONES,
  CODIGOS_QUE_SACAN_EL_VINCULO,
  CODIGOS_SIN_PROMESA,
  CODIGOS_QUE_REEMPLAZAN_LA_SALA,
  CODIGOS_QUE_RENUEVAN_LA_LISTA,
  CODIGOS_QUE_RENUEVAN_LAS_SALAS,
  GENERICOS_DE_SALAS,
  GENERICOS_DE_VINCULOS,
  GENERICOS_POR_ACCION,
  GENERICOS_SIN_PROMESA,
  LIMITE_DE_CLASES_INVITABLES,
  LIMITE_DE_CLASES_PARA_VINCULAR,
  LIMITE_DE_GRABACIONES_ADMIN,
  LIMITE_DE_PERSONAS_INVITABLES,
  LIMITE_DE_VINCULOS,
  LIMITE_POR_PAGINA,
  OPCIONES_DE_DURACION,
  RUTA_DE_LAS_GRABACIONES_ADMIN,
  RUTA_DE_LAS_SALAS,
  RUTA_DE_LOS_VINCULOS,
  TEXTOS_EN_VIVO,
  TEXTOS_GRABACIONES_ADMIN,
  TEXTOS_SALAS,
  TEXTOS_VINCULOS,
  TRADUCCION_DE_ERRORES_EN_VIVO,
  TRADUCCION_DE_ERRORES_GRABACIONES_ADMIN,
  TRADUCCION_DE_ERRORES_SALAS,
  TRADUCCION_DE_ERRORES_VINCULOS,
} from "./data"
import type {
  AccionDeSala,
  AccionDeVinculo,
  AccionEnVivo,
  AntiguedadDeGrabaciones,
  ClaseParaVincular,
  ConfirmacionDeCambio,
  CrearSala,
  CursorDeGrabacionesAdmin,
  CursorDeSesiones,
  DestinoDelErrorAlQuitar,
  DestinoDelErrorDeGrabacion,
  DestinoDelErrorDeLaSala,
  DestinoDelErrorDeVinculo,
  DestinoDelErrorAlCancelar,
  DestinoDelErrorAlGuardar,
  EditarSala,
  EditarSesion,
  ErroresFormulario,
  EstadoDeLaListaDeSesiones,
  EstadoDeLaSalaEditada,
  GrabacionAdmin,
  ModoDelFormulario,
  ModoDelFormularioDeSala,
  MomentoDeSesiones,
  OpcionDeDuracion,
  OrigenActual,
  ProgramarSesion,
  RevisionDeLaBusqueda,
  Sala,
  SesionEnVivo,
  ValoresDelFormularioDeSala,
  ValoresDelFormularioDeSesion,
  ValoresDelFormularioDeVinculo,
  Vinculo,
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

// ENVIVO-01h2 (§E9.4, B7): el primer campo del orden con texto de error, o null si ninguno lo tiene.
export const primerCampoConError = (
  errores: ErroresFormulario,
  orden: readonly string[],
): string | null => orden.find((campo) => (errores[campo] ?? "") !== "") ?? null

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

// ---------- Fechas ----------

// ENVIVO-01g1 (§E7.1): esHoy, textoDeLaInsignia y textoDeFechaDeLaSesion (y rutaDeEntradaDeSesion,
// arriba) subieron a components/en-vivo/lib.ts; se reexportan con el mismo nombre.
export {
  esHoy,
  rutaDeEntradaDeSesion,
  textoDeFechaDeLaSesion,
  textoDeLaInsignia,
} from "@/components/en-vivo/lib"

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

// ---------- ENVIVO-01h: las salas del administrador (§E8.1, §E8.4) ----------

// El mensaje de un error de una acción sobre una sala, con el genérico de esa acción (S-25 o S-26).
export const mensajeDeErrorDeSala = (error: unknown, accion: AccionDeSala): string =>
  mensajeDeErrorDeApi(error, {
    ...TRADUCCION_DE_ERRORES_SALAS,
    generico: GENERICOS_DE_SALAS[accion],
  })

// El mensaje de una lista de salas: S-12 si el cursor ya no sirve; si no, el texto fijo S-10.
export const mensajeDeConsultaDeSalas = (error: unknown): string => {
  if (esErrorDeCursor(error, CAMPOS_DE_CURSOR)) return TEXTOS_SALAS.cursorVencido
  return mensajeDeErrorDeConsulta(
    error,
    { ...TRADUCCION_DE_ERRORES_SALAS, generico: TEXTOS_SALAS.cargaFallida },
    TEXTOS_SALAS.cargaFallida,
  )
}

// El aviso de «Iniciar» una sala: null ante lo que redirige el cliente; si no, los textos de una sala
// (G-06 a G-09 y T-32) y el genérico T-29.
export const mensajeDeEntradaDeSala = (error: unknown): string | null => {
  if (errorQueRedirigeElCliente(error)) return null
  return mensajeDeErrorDeApi(error, {
    generico: TEXTOS_DE_LA_ENTRADA.generico,
    mensajesPorCodigo: MENSAJES_DE_LA_ENTRADA.sala.mensajesPorCodigo,
    codigosConMensajeDelServidor: [],
    textosPorCampo: MENSAJES_DE_LA_ENTRADA.sala.textosPorCampo,
  })
}

// El error del servidor de uno de los cuatro campos que pinta el formulario de una sala, o null.
export const erroresDelFormularioDeSala = (error: unknown): ErroresFormulario | null =>
  erroresDeFormularioDeApi(error, CAMPOS_PINTADOS_DE_LA_SALA, (otro) =>
    mensajeDeErrorDeSala(otro, "guardar"),
  )

// §E8.4: un 404 o un 409 de la sala que ya no está como la lista o el formulario la muestran.
export const renuevaLasSalas = (error: unknown): boolean =>
  esApiError(error) && CODIGOS_QUE_RENUEVAN_LAS_SALAS.includes(error.codigo)

// Crear, «Iniciar ahora» o guardar, con el formulario montado: nada ante lo que redirige; el conflicto
// de versión en el formulario (S-27); la sala que ya se abrió o ya no existe reemplaza la vista; sin
// acceso o sin permiso, un aviso; el error de un campo pintado bajo su campo; cualquier otro, en el
// formulario.
export const destinoDelErrorDeLaSala = (
  error: unknown,
  modo: ModoDelFormularioDeSala,
): DestinoDelErrorDeLaSala => {
  if (errorQueRedirigeElCliente(error)) return { tipo: "ninguno" }
  const texto = mensajeDeErrorDeSala(error, "guardar")
  if (modo === "editar" && tieneCodigo(error, "SESION_MODIFICADA")) {
    return { tipo: "conflicto", texto }
  }
  if (
    modo === "editar" &&
    esApiError(error) &&
    CODIGOS_QUE_REEMPLAZAN_LA_SALA.includes(error.codigo)
  ) {
    // T-42: el texto (S-29 o G-08) queda en el formulario hasta que la recarga reemplace la vista; si
    // esa recarga falla, la persona igual lee por qué no se guardó.
    return { tipo: "reemplaza", texto }
  }
  if (tieneCodigo(error, "SIN_ACCESO_A_LA_SALA") || tieneCodigo(error, "ROL_NO_PERMITIDO")) {
    return { tipo: "aviso", texto }
  }
  const errores = erroresDelFormularioDeSala(error)
  if (errores !== null) return { tipo: "campos", errores }
  return { tipo: "general", texto }
}

// Las rutas de las salas (rutas 6 a 10 de 01c) y del selector de invitados (ADMIN-01).

export const rutaDeLasSalas = (
  momento: MomentoDeSesiones,
  pagina: CursorDeSesiones | null,
): string => {
  const parametros = new URLSearchParams({ momento, limite: String(LIMITE_POR_PAGINA) })
  if (pagina !== null) {
    parametros.set("cursor", pagina.cursor)
    parametros.set("cursorInicio", pagina.cursorInicio)
  }
  return `${RUTA_DE_LAS_SALAS}?${parametros.toString()}`
}

export const rutaDeLaSala = (salaId: string): string => `${RUTA_DE_LAS_SALAS}/${salaId}`

export const rutaDeClasesInvitables = (cursor: string | null): string => {
  const parametros = new URLSearchParams({
    estado: "activas",
    limite: String(LIMITE_DE_CLASES_INVITABLES),
  })
  if (cursor !== null) parametros.set("cursor", cursor)
  return `/api/admin/clases?${parametros.toString()}`
}

export const rutaDePersonasInvitables = (termino: string): string => {
  const parametros = new URLSearchParams({
    q: termino,
    limite: String(LIMITE_DE_PERSONAS_INVITABLES),
  })
  return `/api/admin/usuarios?${parametros.toString()}`
}

// La búsqueda pide al menos 3 letras normalizadas (el mismo criterio del servidor).
export const terminoDeBusquedaSuficiente = (termino: string): boolean =>
  estadoDeTerminoDeBusqueda(termino) !== "corto"

// Se construye con su código para no escribir el carácter en el archivo.
const CARACTER_NULO = String.fromCharCode(0)

// Decisión del humano sobre la PARADA de 01h («Igual que en usuarios»): el buscador revisa el término con
// el criterio del servidor (estadoDeTerminoDeBusqueda de shared/) antes de pedir. Corto: S-21; largo:
// el tope junto al campo; con el carácter nulo no se pide y no hay nadie (ningún nombre ni correo
// guardado lo tiene), así la interfaz nunca provoca el 400 del servidor.
export const revisarBusquedaDePersonas = (termino: string): RevisionDeLaBusqueda => {
  const estado = estadoDeTerminoDeBusqueda(termino)
  if (estado !== "valido") return estado
  if (termino.includes(CARACTER_NULO)) return "sin-pedir"
  return "pedir"
}

// Solo se invitan cuentas activas de alumno o maestro (el servidor lo exige de todas formas).
export const esPersonaInvitable = (fila: { rol: string; activo: boolean }): boolean =>
  fila.activo && (fila.rol === "estudiante" || fila.rol === "maestro")

// S-06: el conteo de los invitados, nunca la lista (DH-21 a).
export const textoDeInvitados = (invitados: {
  clases: readonly unknown[]
  personas: readonly unknown[]
}): string => {
  const clases = TEXTOS_SALAS.conteoDeClases(invitados.clases.length)
  const personas = TEXTOS_SALAS.conteoDePersonas(invitados.personas.length)
  if (invitados.clases.length === 0) return personas
  if (invitados.personas.length === 0) return clases
  return TEXTOS_SALAS.conteoDeAmbos(clases, personas)
}

const invitadosDe = (valores: ValoresDelFormularioDeSala) => ({
  claseIds: valores.clases.map((clase) => clase.id),
  usuarioIds: valores.personas.map((persona) => persona.id),
})

export const cuerpoDeCrearSala = (
  valores: ValoresDelFormularioDeSala,
  opciones: { ahora: boolean },
): CrearSala => ({
  titulo: normalizarTextoLargo(valores.titulo),
  inicio: opciones.ahora ? null : fechaLocalAIso(valores.fechaHora),
  duracionMinutos: Number(valores.duracionMinutos),
  invitados: invitadosDe(valores),
})

export const cuerpoDeEditarSala = (
  valores: ValoresDelFormularioDeSala,
  version: number,
): EditarSala => ({
  titulo: normalizarTextoLargo(valores.titulo),
  inicio: fechaLocalAIso(valores.fechaHora),
  duracionMinutos: Number(valores.duracionMinutos),
  invitados: invitadosDe(valores),
  version,
})

export const valoresDeLaSala = (sala: Sala): ValoresDelFormularioDeSala => ({
  titulo: sala.titulo,
  fechaHora: isoAFechaLocal(sala.inicio),
  duracionMinutos: String(sala.duracionMinutos),
  clases: sala.invitados.clases.map((clase) => ({ id: clase.id, nombre: clase.nombre })),
  personas: sala.invitados.personas.map((persona) => ({
    id: persona.id,
    nombre: persona.nombre,
    rol: persona.rol,
  })),
})

// El esquema de shared/ (título, fecha, duración e invitados: al menos uno, hasta 50 clases y 200
// personas) y, además, que la fecha sea futura. «Iniciar ahora» no lee la fecha.
export const validarFormularioDeSala = (
  valores: ValoresDelFormularioDeSala,
  modo: ModoDelFormularioDeSala,
  ahora: Date,
  opciones: { inmediata: boolean } = { inmediata: false },
): ErroresFormulario => {
  if (modo === "editar") {
    const cuerpo = cuerpoDeEditarSala(valores, 0)
    const resultado = editarSalaSchema.safeParse(cuerpo)
    if (!resultado.success) return erroresPorCampo(resultado.error.issues)
    return esFutura(cuerpo.inicio, ahora) ? {} : { inicio: TEXTOS_EN_VIVO.fechaFutura }
  }
  const cuerpo = cuerpoDeCrearSala(valores, { ahora: opciones.inmediata })
  const resultado = crearSalaSchema.safeParse(cuerpo)
  if (!resultado.success) return erroresPorCampo(resultado.error.issues)
  return esFutura(cuerpo.inicio, ahora) ? {} : { inicio: TEXTOS_EN_VIVO.fechaFutura }
}

// Lo que pinta la edición de una sala. Antes de abrir el formulario, solo con una lectura hecha al abrir
// la vista (nunca con la que había en la caché): cargando o, si falló, S-30. Ya abierto, un 404 dice G-08,
// la sala abierta dice S-29 y cualquier otro fallo de una recarga deja el formulario (que dice S-28).
// T-43 (§E8.4): la sala no existe con un 404 y con un 400 VALIDACION de salaId (un id que no es un
// identificador): ningún reintento la trae, y los dos se traducen a G-08.
const salaQueNoExiste = (error: unknown): boolean =>
  tieneCodigo(error, "SESION_NO_ENCONTRADA") || campoDeErrorDeApi(error) === "salaId"

export const estadoDeLaSalaEditada = (
  consulta: {
    data: { sala: { puedeGestionar: boolean } } | undefined
    isError: boolean
    error: unknown
  },
  lecturaAlAbrir: boolean,
): EstadoDeLaSalaEditada => {
  if (consulta.isError && salaQueNoExiste(consulta.error)) return "no-existe"
  if (!lecturaAlAbrir) return consulta.isError ? "error" : "cargando"
  if (consulta.data === undefined) return "error"
  if (!consulta.data.sala.puedeGestionar) return "abierta"
  return "formulario"
}

// El aviso de una escritura de una sala que terminó con el formulario desmontado: completo (§E8.4, una
// sala no tiene contexto de solo lectura), o null si apiClient ya redirigió.
export const avisoConLaVistaDesmontadaDeSala = (error: unknown): string | null =>
  errorQueRedirigeElCliente(error) ? null : mensajeDeErrorDeSala(error, "guardar")

// Si la navegación de vuelta a «En vivo» pide llevar el foco al h1 (tras crear o guardar una sala).
export const pideFocoAlTitulo = (estado: unknown): boolean =>
  typeof estado === "object" &&
  estado !== null &&
  "enfocarTitulo" in estado &&
  estado.enfocarTitulo === true

// ---------- ENVIVO-01i: las grabaciones y los vínculos del administrador (§E-01i.1, §E-01i.3) ----------

// Los errores de las grabaciones: el genérico EI-19 al borrar; en la lista, EI-13 si un cursor ya no
// sirve y, si no, el texto fijo EI-11, nunca el del servidor.
export const mensajeDeErrorDeGrabacionAdmin = (error: unknown): string =>
  mensajeDeErrorDeApi(error, {
    ...TRADUCCION_DE_ERRORES_GRABACIONES_ADMIN,
    generico: TEXTOS_GRABACIONES_ADMIN.generico,
  })

export const mensajeDeConsultaDeGrabacionesAdmin = (error: unknown): string => {
  if (esErrorDeCursor(error, CAMPOS_DE_CURSOR_DE_GRABACIONES)) {
    return TEXTOS_GRABACIONES_ADMIN.cursorVencido
  }
  return mensajeDeErrorDeConsulta(
    error,
    { ...TRADUCCION_DE_ERRORES_GRABACIONES_ADMIN, generico: TEXTOS_GRABACIONES_ADMIN.cargaFallida },
    TEXTOS_GRABACIONES_ADMIN.cargaFallida,
  )
}

// Los errores de los vínculos: el genérico de cada acción (EI-25 o EI-31); en la lista, el texto fijo
// EI-29 (el cursor de los vínculos es la llave y no vence: no hay frase de cursor).
export const mensajeDeErrorDeVinculo = (error: unknown, accion: AccionDeVinculo): string =>
  mensajeDeErrorDeApi(error, {
    ...TRADUCCION_DE_ERRORES_VINCULOS,
    generico: GENERICOS_DE_VINCULOS[accion],
  })

export const mensajeDeConsultaDeVinculos = (error: unknown): string =>
  mensajeDeErrorDeConsulta(
    error,
    { ...TRADUCCION_DE_ERRORES_VINCULOS, generico: TEXTOS_VINCULOS.cargaFallida },
    TEXTOS_VINCULOS.cargaFallida,
  )

// K-01, con los cursores de cada lista: sin datos, el error o la carga; con datos, el error si un cursor
// venció o si el fallo no es de la red o del servidor; si lo es, la lista se conserva.
export const estadoDeLaListaAdmin = (
  consulta: { data: unknown; isError: boolean; error: unknown },
  camposDeCursor: readonly string[],
): EstadoDeLaListaDeSesiones => {
  if (consulta.data === undefined) return consulta.isError ? "error" : "cargando"
  if (!consulta.isError) return "datos"
  if (esErrorDeCursor(consulta.error, camposDeCursor)) return "error"
  return esFalloDeRedOServidor(consulta.error) ? "datos" : "error"
}

// Las rutas de la API: la lista de grabaciones (ruta 15), el borrado confirmado (ruta 17), los vínculos
// (rutas 19 a 21) y las clases activas que se pueden vincular.
export const rutaDeLasGrabacionesAdmin = (
  antiguedad: AntiguedadDeGrabaciones,
  pagina: CursorDeGrabacionesAdmin | null,
): string => {
  const parametros = new URLSearchParams({
    antiguedad,
    limite: String(LIMITE_DE_GRABACIONES_ADMIN),
  })
  if (pagina !== null) {
    parametros.set("cursor", pagina.cursor)
    parametros.set("cursorGrabadaEn", pagina.cursorGrabadaEn)
  }
  return `${RUTA_DE_LAS_GRABACIONES_ADMIN}?${parametros.toString()}`
}

export const rutaDeBorrarGrabacion = (grabacionId: string): string => {
  const parametros = new URLSearchParams({ confirmar: CONFIRMAR_BORRADO_DE_GRABACION })
  return `${RUTA_DE_LAS_GRABACIONES_ADMIN}/${grabacionId}?${parametros.toString()}`
}

export const rutaDeLosVinculos = (cursor: string | null): string => {
  const parametros = new URLSearchParams({ limite: String(LIMITE_DE_VINCULOS) })
  if (cursor !== null) parametros.set("cursor", cursor)
  return `${RUTA_DE_LOS_VINCULOS}?${parametros.toString()}`
}

export const rutaDelVinculo = (claseId: string): string => `/api/admin/clases/${claseId}/vinculo`

export const rutaDeClasesParaVincular = (cursor: string | null): string => {
  const parametros = new URLSearchParams({
    estado: "activas",
    limite: String(LIMITE_DE_CLASES_PARA_VINCULAR),
  })
  if (cursor !== null) parametros.set("cursor", cursor)
  return `/api/admin/clases?${parametros.toString()}`
}

// La página siguiente de las grabaciones lleva los dos cursores; sin uno de los dos no hay.
export const paginaSiguienteDeGrabacionesAdmin = (respuesta: {
  siguienteCursor: string | null
  siguienteCursorGrabadaEn: string | null
}): CursorDeGrabacionesAdmin | undefined => {
  if (respuesta.siguienteCursor === null || respuesta.siguienteCursorGrabadaEn === null) {
    return undefined
  }
  return { cursor: respuesta.siguienteCursor, cursorGrabadaEn: respuesta.siguienteCursorGrabadaEn }
}

// El filtro de la URL: un valor que no es de la lista (o ninguno) es «Todas».
export const antiguedadDeLaUrl = (valor: string | null): AntiguedadDeGrabaciones => {
  const resultado = antiguedadDeGrabacionesSchema.safeParse(valor)
  return resultado.success ? resultado.data : "todas"
}

// «Duración»: los minutos redondeados al más cercano, nunca 0; sin duración conocida, EI-07.
export const textoDeDuracionDeGrabacionAdmin = (segundos: number | null): string => {
  if (segundos === null) return TEXTOS_GRABACIONES_ADMIN.sinDato
  const minutos = Math.max(1, Math.round(segundos / 60))
  if (minutos === 1) return TEXTOS_GRABACIONES_ADMIN.unMinuto
  return textoDeDuracion(minutos)
}

const LISTA_DE_NOMBRES = new Intl.ListFormat("es", { type: "conjunction" })

// «Se ve en»: los nombres en el orden del servidor, unidos como se dicen; sin clases, EI-06 según el
// origen de la grabación.
export const textoDeDondeSeVe = (grabacion: GrabacionAdmin): string => {
  if (grabacion.clases.length === 0) return TEXTOS_GRABACIONES_ADMIN.sinClases[grabacion.origen]
  return LISTA_DE_NOMBRES.format(grabacion.clases.map((clase) => clase.nombre))
}

// EI-16: dónde deja de verse y que no se puede deshacer.
export const cuerpoDelDialogoDeBorrar = (grabacion: GrabacionAdmin): readonly string[] => {
  const donde =
    grabacion.clases.length === 0
      ? TEXTOS_GRABACIONES_ADMIN.ningunaClaseLaMuestra
      : TEXTOS_GRABACIONES_ADMIN.dejaraDeVerseEn(
          LISTA_DE_NOMBRES.format(grabacion.clases.map((clase) => clase.nombre)),
        )
  return [donde, TEXTOS_GRABACIONES_ADMIN.noSePuedeDeshacer]
}

// DH-50 (a): sin distinguir mayúsculas ni acentos.
const compararNombres = (a: string, b: string): number =>
  a.localeCompare(b, "es", { sensitivity: "base" })

// DH-50 (a): por el nombre de la clase que recibe; a igualdad, por el de la clase de origen y por el id.
export const ordenarVinculos = (vinculos: readonly Vinculo[]): Vinculo[] =>
  [...vinculos].sort(
    (a, b) =>
      compararNombres(a.clase.nombre, b.clase.nombre) ||
      compararNombres(a.origen.nombre, b.origen.nombre) ||
      a.clase.id.localeCompare(b.clase.id),
  )

// N-02: las opciones de «Vincular», por nombre con la misma comparación; a igualdad, por el id.
export const ordenarClasesPorNombre = (clases: readonly ClaseParaVincular[]): ClaseParaVincular[] =>
  [...clases].sort((a, b) => compararNombres(a.nombre, b.nombre) || a.id.localeCompare(b.id))

// M-01, DH-53 (a): de quién recibe hoy la clase elegida, leído de la lista de vínculos cargada
// (`undefined` si la lista está cargando o en error). Sin ella en lo cargado: ninguno si la lista está
// completa; desconocido si quedan páginas sin pedir.
export const origenActualDe = (
  claseId: string,
  origenId: string,
  vinculos: readonly Vinculo[] | undefined,
  hayMasPaginas: boolean,
): OrigenActual => {
  if (vinculos === undefined) return { tipo: "desconocido" }
  const vinculo = vinculos.find((fila) => fila.clase.id === claseId)
  if (vinculo === undefined) return hayMasPaginas ? { tipo: "desconocido" } : { tipo: "ninguno" }
  if (vinculo.origen.id === origenId) return { tipo: "mismo" }
  return { tipo: "otro", nombre: vinculo.origen.nombre }
}

// El texto de la confirmación de cambiar de origen (EI-34 o EI-35).
export const textoDeLaConfirmacionDeCambio = (confirmacion: ConfirmacionDeCambio): string => {
  if (confirmacion.tipo === "otro") {
    return TEXTOS_VINCULOS.cambioDeOrigen(
      confirmacion.clase,
      confirmacion.actual,
      confirmacion.nuevo,
    )
  }
  return TEXTOS_VINCULOS.origenDesconocido(confirmacion.clase, confirmacion.nuevo)
}

// EI-23 y VC-01: los dos campos elegidos y distintos.
export const validarFormularioDeVinculo = (
  valores: ValoresDelFormularioDeVinculo,
): ErroresFormulario => {
  const errores: ErroresFormulario = {}
  if (valores.claseId === "") errores.claseId = TEXTOS_VINCULOS.eligeLaClase
  if (valores.origenId === "") errores.origenId = TEXTOS_VINCULOS.eligeElOrigen
  if (valores.claseId !== "" && valores.claseId === valores.origenId) {
    errores.origenId = TEXTOS_VINCULOS.aSiMisma
  }
  return errores
}

// Lo elegido se conserva salvo que la opción ya no esté en la lista renovada.
export const eleccionVigente = (
  id: string,
  clases: readonly ClaseParaVincular[] | undefined,
): string => {
  if (id === "" || clases === undefined) return id
  return clases.some((clase) => clase.id === id) ? id : ""
}

// §E-01i.3: dónde va el error de «Vincular». Nada ante lo que redirige; bajo «Clase de origen» o «Clase
// que recibe» según el código o el campo de un VALIDACION sin ruta; cualquier otro, al formulario.
export const destinoDelErrorDeVinculo = (error: unknown): DestinoDelErrorDeVinculo => {
  if (errorQueRedirigeElCliente(error)) return { tipo: "ninguno" }
  const texto = mensajeDeErrorDeVinculo(error, "vincular")
  if (esApiError(error) && CODIGOS_DEL_ORIGEN.includes(error.codigo)) {
    return { tipo: "campos", errores: { origenId: texto } }
  }
  if (esApiError(error) && CODIGOS_DE_LA_CLASE.includes(error.codigo)) {
    return { tipo: "campos", errores: { claseId: texto } }
  }
  const errores = erroresDeFormularioDeApi(error, CAMPOS_PINTADOS_DEL_VINCULO, (otro) =>
    mensajeDeErrorDeVinculo(otro, "vincular"),
  )
  if (errores !== null) return { tipo: "campos", errores }
  return { tipo: "general", texto }
}

// §E-01i.2: los errores de vincular que cambian las opciones o la tabla.
export const renuevaLasOpciones = (error: unknown): boolean =>
  esApiError(error) && CODIGOS_QUE_RENUEVAN_LAS_OPCIONES.includes(error.codigo)

export const renuevaLosVinculos = (error: unknown): boolean =>
  tieneCodigo(error, CODIGOS_ENVIVO.VINCULO_EN_CADENA) || tieneCodigo(error, "CLASE_ARCHIVADA")

// La grabación ya no existe: el 404 o un VALIDACION de grabacionId (sin ruta).
export const grabacionQueYaNoExiste = (error: unknown): boolean =>
  tieneCodigo(error, CODIGOS_ENVIVO.GRABACION_NO_ENCONTRADA) ||
  campoDeErrorDeApi(error) === "grabacionId"

// §E-01i.3: qué hace el diálogo con el error del borrado.
export const destinoDelErrorDeGrabacion = (error: unknown): DestinoDelErrorDeGrabacion => {
  if (errorQueRedirigeElCliente(error)) return { tipo: "ninguno" }
  const texto = mensajeDeErrorDeGrabacionAdmin(error)
  if (grabacionQueYaNoExiste(error)) return { tipo: "ya-no-existe", texto }
  return { tipo: "dentro", texto }
}

// El vínculo ya no está como la tabla lo muestra: VC-02, sin acceso o un VALIDACION de claseId.
export const vinculoQueYaNoEsta = (error: unknown): boolean =>
  (esApiError(error) && CODIGOS_QUE_SACAN_EL_VINCULO.includes(error.codigo)) ||
  campoDeErrorDeApi(error) === "claseId"

// §E-01i.3: «Sí, quitar vínculo» avisa siempre (salvo lo que redirige); si el vínculo ya no está, la
// fila sale.
export const destinoDelErrorAlQuitar = (error: unknown): DestinoDelErrorAlQuitar => {
  if (errorQueRedirigeElCliente(error)) return { tipo: "ninguno" }
  return {
    tipo: "aviso",
    texto: mensajeDeErrorDeVinculo(error, "quitar"),
    sale: vinculoQueYaNoEsta(error),
  }
}

// Las opciones de «Vincular»: las clases de las páginas cargadas, sin repetidas y por nombre (N-02).
export const clasesParaVincularDe = (
  paginas: readonly { clases: readonly ClaseParaVincular[] }[],
): ClaseParaVincular[] =>
  ordenarClasesPorNombre(
    unirPaginasSinRepetidas(paginas.map((pagina) => pagina.clases)).map((clase) => ({
      id: clase.id,
      nombre: clase.nombre,
    })),
  )

// Los vínculos de las páginas cargadas, en orden alfabético (DH-50 (a)). El cursor de los vínculos es la
// llave de la clase que recibe: una clase no se repite entre páginas.
export const vinculosDeLasPaginas = (
  paginas: readonly { vinculos: readonly Vinculo[] }[],
): Vinculo[] => ordenarVinculos(paginas.flatMap((pagina) => pagina.vinculos))
