import { CODIGOS_ENVIVO, DURACION_POR_OMISION_MINUTOS } from "@campus/shared"

import { MENSAJES_DE_LA_ENTRADA, TEXTOS_DE_LA_ENTRADA } from "@/components/en-vivo/data"
import type { TraduccionDeErrores } from "@/lib/errores-de-api"

import type {
  AccionDeSala,
  AccionDeSerie,
  AccionDeVinculo,
  AccionEnVivo,
  DiaDeLaSemana,
  ModoDelFormularioDeSerie,
  OpcionDeAlcance,
  OpcionDeAntiguedad,
  OpcionDeDuracion,
  OpcionDeRepeticion,
  ValoresDeLaSerie,
  ValoresDelFormularioDeVinculo,
  ValoresDelFormularioDeSala,
  ValoresDelFormularioDeSesion,
} from "./types"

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
  // ENVIVO-01g2 (§E-01g2.1, GR-17 y GR-18): dónde están las grabaciones de la clase.
  notaDeGrabaciones: "Las grabaciones de esta clase están en Recursos.",
  irARecursos: "Ir a Recursos",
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
  // ENVIVO-01g1 (§E7.1): los textos de la entrada y de la fecha se escriben en
  // components/en-vivo/data.ts; aquí se toman los mismos valores.
  fechaYHora: TEXTOS_DE_LA_ENTRADA.fechaYHora,
  detalleDeLaFila: (fechaYHora: string, duracion: string) => `${fechaYHora} · ${duracion}`,
  insignia: TEXTOS_DE_LA_ENTRADA.insignia,
  entrar: TEXTOS_DE_LA_ENTRADA.entrar,
  entrarOculto: TEXTOS_DE_LA_ENTRADA.entrarOculto,
  iniciar: TEXTOS_DE_LA_ENTRADA.iniciar,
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
  entrar: TEXTOS_DE_LA_ENTRADA.generico,
}

// Decisión del humano (2026-11-24, "Aviso sin pedir repetir"): con la clase ya en solo lectura, un fallo
// de la red o del servidor que llega tarde dice solo lo que pasó, sin pedir repetir (la primera oración
// de cada genérico).
export const GENERICOS_SIN_PROMESA: Readonly<Record<AccionEnVivo, string>> = {
  guardar: "No pudimos guardar la clase en vivo.",
  cancelar: "No pudimos cancelar la clase en vivo.",
  entrar: "No pudimos abrir el aula.",
}

// T-38: el mismo texto en las traducciones de en vivo, de las salas, de las grabaciones y de los
// vínculos (ENVIVO-01i), escrito una vez.
const TEXTO_SIN_PERMISO = "No tienes permiso para hacer esto."

// §E6.B.5 (T-30 a T-38): todo texto es fijo, copiado de los de 01b, para no depender del servidor. El
// genérico lo pone cada acción (GENERICOS_POR_ACCION).
export const TRADUCCION_DE_ERRORES_EN_VIVO: Omit<TraduccionDeErrores, "generico"> = {
  mensajesPorCodigo: {
    // ENVIVO-01g1 (§E7.1): T-30 a T-32 y T-35 a T-37, desde components/en-vivo/data.ts.
    ...MENSAJES_DE_LA_ENTRADA.clase.mensajesPorCodigo,
    [CODIGOS_ENVIVO.SESION_YA_INICIADA]:
      "Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.",
    [CODIGOS_ENVIVO.SESION_MODIFICADA]:
      "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.",
    ROL_NO_PERMITIDO: TEXTO_SIN_PERMISO,
  },
  codigosConMensajeDelServidor: [],
  textosPorCampo: MENSAJES_DE_LA_ENTRADA.clase.textosPorCampo,
}

// ---------- ENVIVO-01h: las salas del administrador (§E8.6, S-02 a S-30) ----------

export const LIMITE_DE_CLASES_INVITABLES = 20
export const LIMITE_DE_PERSONAS_INVITABLES = 20

// §E8.4 (S-11): el aviso de una recarga fallida de las salas lleva este id de sonner.
export const ID_DEL_AVISO_DE_RECARGA_DE_SALAS = "envivo-salas-recarga"

// ENVIVO-01h2 (§E9.4, B7): el orden en que se pintan los campos de cada formulario; el foco va al
// primero con error.
export const ORDEN_DE_LOS_CAMPOS_DE_LA_SALA: readonly string[] = [
  "titulo",
  "inicio",
  "duracionMinutos",
  "invitados",
]
export const ORDEN_DE_LOS_CAMPOS_DE_LA_SESION: readonly string[] = [
  "titulo",
  "inicio",
  "duracionMinutos",
]

// Los campos que pinta el formulario de una sala.
export const CAMPOS_PINTADOS_DE_LA_SALA: readonly string[] = [
  "titulo",
  "inicio",
  "duracionMinutos",
  "invitados",
]

// Los conflictos que renuevan las salas (las listas y el detalle).
export const CODIGOS_QUE_RENUEVAN_LAS_SALAS: readonly string[] = [
  CODIGOS_ENVIVO.SESION_NO_ENCONTRADA,
  CODIGOS_ENVIVO.SESION_YA_INICIADA,
  CODIGOS_ENVIVO.SESION_MODIFICADA,
]

// Los códigos con que la sala ya no se puede editar: la vista se reemplaza.
export const CODIGOS_QUE_REEMPLAZAN_LA_SALA: readonly string[] = [
  CODIGOS_ENVIVO.SESION_NO_ENCONTRADA,
  CODIGOS_ENVIVO.SESION_YA_INICIADA,
]

export const VALORES_INICIALES_DE_LA_SALA: ValoresDelFormularioDeSala = {
  titulo: "",
  fechaHora: "",
  duracionMinutos: String(DURACION_POR_OMISION_MINUTOS),
  clases: [],
  personas: [],
}

export const RUTA_DE_EN_VIVO_DEL_ADMIN = "/admin/en-vivo"

// La ruta de las salas en la API (rutas 6 a 10 de 01c).
export const RUTA_DE_LAS_SALAS = "/api/admin/salas"

// §E8.4 (S-19): el aviso de «Cargar más clases» fallido con clases a la vista.
export const ID_DEL_AVISO_DE_CLASES_INVITABLES = "envivo-clases-invitables"
export const RUTA_DE_NUEVA_SALA = "/admin/en-vivo/salas/nueva"

// La navegación de vuelta a «En vivo» tras crear o guardar una sala lleva el foco al h1.
export const ESTADO_DE_VUELTA_A_EN_VIVO = { enfocarTitulo: true } as const

export const TEXTOS_SALAS = {
  titulo: "En vivo",
  nuevaSala: "Nueva sala",
  proximas: "Próximas salas",
  anteriores: "Salas anteriores",
  columnas: {
    sala: "Sala",
    inicio: "Inicio",
    duracion: "Duración",
    invitados: "Invitados",
    acciones: "Acciones",
  },
  conteoDeClases: (n: number) => (n === 1 ? "1 clase" : `${String(n)} clases`),
  conteoDePersonas: (n: number) => (n === 1 ? "1 persona" : `${String(n)} personas`),
  conteoDeAmbos: (clases: string, personas: string) => `${clases} y ${personas}`,
  vacioProximas: "No hay salas programadas.",
  vacioAnteriores: "Aún no hay salas anteriores.",
  cargando: "Cargando las salas…",
  verMasProximas: "Ver más salas próximas",
  verMasAnteriores: "Ver más salas anteriores",
  cargaFallida: "No pudimos cargar las salas. Revisa tu conexión e inténtalo de nuevo.",
  recargaFallida: "No pudimos actualizar las salas. Mostramos la última versión que tenemos.",
  cursorVencido:
    "Las salas cambiaron mientras las veías. Vuelve a abrir En vivo para verlas completas.",
  iniciar: TEXTOS_DE_LA_ENTRADA.iniciar,
  editar: "Editar",
  borrarSala: "Borrar sala",
  confirmacion: "Nadie podrá entrar a esta sala y saldrá de la lista.",
  siBorrar: "Sí, borrar sala",
  noBorrar: "No borrar",
  volver: "Volver a En vivo",
  tituloNueva: "Nueva sala",
  tituloEditar: "Editar sala",
  campoTitulo: "Título de la sala",
  campoFechaHora: TEXTOS_EN_VIVO.campoFechaHora,
  campoDuracion: TEXTOS_EN_VIVO.campoDuracion,
  crearSala: "Crear sala",
  iniciarAhora: TEXTOS_EN_VIVO.iniciarAhora,
  guardarCambios: TEXTOS_EN_VIVO.guardarCambios,
  cancelar: TEXTOS_EN_VIVO.cancelar,
  invitados: "Invitados",
  clases: "Clases",
  personas: "Personas",
  cargarMasClases: "Cargar más clases",
  clasesFueraDeLaLista: "Clases invitadas que ya no están en la lista",
  sinClasesActivas: "No hay clases activas.",
  clasesSinCargar: "No pudimos cargar las clases. Revisa tu conexión e inténtalo de nuevo.",
  busquedaFallida: "No pudimos buscar. Revisa tu conexión e inténtalo de nuevo.",
  campoBuscar: "Buscar persona por nombre o correo",
  buscar: "Buscar",
  escribeTresLetras: "Escribe al menos 3 letras",
  // El tope del término, el mismo texto aprobado de features/admin y features/clases (cada módulo tiene
  // el suyo, regla 9); el número es LONGITUD_MAXIMA_BUSQUEDA de shared/.
  muyLargo: "La búsqueda no puede tener más de 120 caracteres",
  invitar: "Invitar",
  invitarOculto: (nombre: string) => `a ${nombre}`,
  invitada: "Invitada",
  quitar: "Quitar",
  quitarOculto: (nombre: string) => `a ${nombre}`,
  roles: { estudiante: "Alumno", maestro: "Maestro" },
  personasInvitadas: "Personas invitadas",
  creada: "Sala creada.",
  masResultados: "Hay más resultados: escribe más letras para encontrar a la persona.",
  sinResultados: "No encontramos a nadie con esa búsqueda.",
  borrada: "Sala borrada.",
  guardados: TEXTOS_EN_VIVO.guardados,
  modificada: "Otra persona cambió esta sala. Revisa los datos y vuelve a guardar.",
  recargaTrasConflictoFallida:
    "No pudimos cargar la sala actual. Revisa tu conexión e inténtalo de nuevo.",
  abierta: "Esta sala ya se abrió: no se puede cambiar ni borrar.",
  salaSinCargar: "No pudimos cargar la sala. Revisa tu conexión e inténtalo de nuevo.",
  cargandoSala: "Cargando la sala…",
} as const

// §E8.4 (S-25 y S-26): el genérico de cada acción de una sala.
export const GENERICOS_DE_SALAS: Readonly<Record<AccionDeSala, string>> = {
  guardar: "No pudimos guardar la sala. Inténtalo de nuevo.",
  borrar: "No pudimos borrar la sala. Inténtalo de nuevo.",
}

// §E8.4: los códigos fijos de una sala, copiados del servidor de 01c. Se arman sobre los de la entrada a
// una clase en vivo (para ROL_NO_PERMITIDO, T-38) y los de la entrada a una sala (G-08, G-09 y T-32, de
// components/en-vivo/data.ts), y se suman los de la sala ya abierta (S-29) y del conflicto (S-27). El
// genérico lo pone cada acción.
export const TRADUCCION_DE_ERRORES_SALAS: Omit<TraduccionDeErrores, "generico"> = {
  mensajesPorCodigo: {
    ...TRADUCCION_DE_ERRORES_EN_VIVO.mensajesPorCodigo,
    ...MENSAJES_DE_LA_ENTRADA.sala.mensajesPorCodigo,
    [CODIGOS_ENVIVO.SESION_YA_INICIADA]: TEXTOS_SALAS.abierta,
    [CODIGOS_ENVIVO.SESION_MODIFICADA]: TEXTOS_SALAS.modificada,
  },
  codigosConMensajeDelServidor: [],
  textosPorCampo: MENSAJES_DE_LA_ENTRADA.sala.textosPorCampo,
}

// ---------- ENVIVO-01i: las grabaciones y los vínculos del administrador (§E-01i.6, EI-01 a EI-37) ----------

// EI-01 y EI-02: el control de «En vivo» del administrador.
export const TEXTOS_EN_VIVO_ADMIN = {
  secciones: "Secciones de En vivo",
  salas: "Salas",
  grabaciones: "Grabaciones",
  vinculos: "Clases vinculadas",
} as const

export const RUTA_DE_GRABACIONES_DEL_ADMIN = "/admin/en-vivo/grabaciones"
export const RUTA_DE_VINCULOS_DEL_ADMIN = "/admin/en-vivo/vinculos"

// Las rutas de la API (rutas 15, 17 y 19 a 21 de 01d y 01e).
export const RUTA_DE_LAS_GRABACIONES_ADMIN = "/api/admin/grabaciones"
export const RUTA_DE_LOS_VINCULOS = "/api/admin/vinculos"

export const LIMITE_DE_GRABACIONES_ADMIN = 20
export const LIMITE_DE_VINCULOS = 100
export const LIMITE_DE_CLASES_PARA_VINCULAR = 100

// El filtro «Mostrar» vive en la URL como ?antiguedad=; sin él, «Todas».
export const PARAMETRO_DE_ANTIGUEDAD = "antiguedad"

// Los ids de sonner de los avisos de una recarga fallida con filas: uno por vista (en «Clases
// vinculadas», también el de «Cargar más clases» fallido con opciones a la vista).
export const ID_DEL_AVISO_DE_RECARGA_DE_GRABACIONES = "envivo-grabaciones-recarga"
export const ID_DEL_AVISO_DE_RECARGA_DE_VINCULOS = "envivo-vinculos-recarga"

// Los nombres de campo de los dos cursores de las grabaciones (el 400 «cursor: no es válido»).
export const CAMPOS_DE_CURSOR_DE_GRABACIONES: readonly string[] = ["cursor", "cursorGrabadaEn"]

// Los campos que pinta el formulario «Vincular» y su orden (el foco va al primero con error).
export const CAMPOS_PINTADOS_DEL_VINCULO: readonly string[] = ["claseId", "origenId"]
export const ORDEN_DE_LOS_CAMPOS_DEL_VINCULO: readonly string[] = ["claseId", "origenId"]

export const VALORES_INICIALES_DEL_VINCULO: ValoresDelFormularioDeVinculo = {
  claseId: "",
  origenId: "",
}

export const TEXTOS_GRABACIONES_ADMIN = {
  titulo: "Grabaciones",
  filtro: "Mostrar",
  columnas: {
    grabacion: "Grabación",
    grabadaEl: "Grabada el",
    duracion: "Duración",
    seVeEn: "Se ve en",
    acciones: "Acciones",
  },
  // EI-06: «Se ve en» sin clases, según el origen de la grabación.
  sinClases: {
    sala: "Ninguna clase: es de una sala",
    "sin-sesion": "Ninguna clase: su clase se borró",
    clase: "Ninguna clase",
  },
  sinDato: "Sin dato",
  unMinuto: "1 minuto",
  vacio: "Aún no hay grabaciones.",
  vacioMasDeUnAno: "No hay grabaciones de más de un año.",
  cargando: "Cargando las grabaciones…",
  verMas: "Ver más grabaciones",
  cargaFallida: "No pudimos cargar las grabaciones. Revisa tu conexión e inténtalo de nuevo.",
  recargaFallida: "No pudimos actualizar las grabaciones. Mostramos la última versión que tenemos.",
  cursorVencido:
    "Las grabaciones cambiaron mientras las veías. Vuelve a abrir Grabaciones para verlas completas.",
  borrar: "Borrar",
  tituloDelDialogo: (titulo: string) => `Borrar la grabación «${titulo}»`,
  dejaraDeVerseEn: (clases: string) => `Dejará de verse en ${clases}.`,
  ningunaClaseLaMuestra: "Ninguna clase la muestra.",
  noSePuedeDeshacer: "No se puede deshacer. En el proveedor de clases en vivo sigue guardada.",
  cancelar: "Cancelar",
  siBorrar: "Sí, borrar grabación",
  borrada: "Grabación borrada.",
  generico: "No pudimos borrar la grabación. Inténtalo de nuevo.",
  noExiste: "Esa grabación ya no existe.",
  confirmacionRequerida: "Confirma el borrado de la grabación.",
} as const

// EI-04: las dos opciones del filtro.
export const OPCIONES_DE_ANTIGUEDAD: readonly OpcionDeAntiguedad[] = [
  { valor: "todas", texto: "Todas las grabaciones" },
  { valor: "mas-de-un-ano", texto: "Las de más de un año" },
]

// §E-01i.3: los textos fijos del borrado de una grabación (copias de core/envivo/grabaciones.ts). El
// genérico lo pone cada uso.
export const TRADUCCION_DE_ERRORES_GRABACIONES_ADMIN: Omit<TraduccionDeErrores, "generico"> = {
  mensajesPorCodigo: {
    [CODIGOS_ENVIVO.GRABACION_NO_ENCONTRADA]: TEXTOS_GRABACIONES_ADMIN.noExiste,
    CONFIRMACION_REQUERIDA: TEXTOS_GRABACIONES_ADMIN.confirmacionRequerida,
    ROL_NO_PERMITIDO: TEXTO_SIN_PERMISO,
  },
  codigosConMensajeDelServidor: [],
  textosPorCampo: { grabacionId: TEXTOS_GRABACIONES_ADMIN.noExiste },
}

export const TEXTOS_VINCULOS = {
  tituloDelFormulario: "Vincular una clase",
  nota: "La clase que recibe muestra las grabaciones de su clase de origen, las que ya tiene y las nuevas, y los recursos de aprendizaje que se publiquen desde ahora.",
  campoClase: "Clase que recibe",
  campoOrigen: "Clase de origen",
  eligeUnaClase: "Elige una clase",
  vincular: "Vincular",
  eligeLaClase: "Elige la clase que recibe",
  eligeElOrigen: "Elige la clase de origen",
  // VC-01 y VC-02, aprobados (copias de core/envivo/vinculos.ts).
  aSiMisma: "Una clase no puede recibir de sí misma. Elige otra clase de origen.",
  noRecibe: "Esta clase no recibe de ninguna clase de origen.",
  origenNoEncontrado: "No encontramos esa clase de origen.",
  origenArchivado: "La clase de origen está archivada.",
  claseArchivada: "Esa clase está archivada. Elige una clase activa.",
  claseNoExiste: "Esa clase ya no existe.",
  vinculada: "Clase vinculada.",
  titulo: "Clases vinculadas",
  columnas: {
    clase: "Clase que recibe",
    origen: "Clase de origen",
    acciones: "Acciones",
  },
  archivada: "Archivada",
  vacio: "Aún no hay clases vinculadas.",
  cargando: "Cargando las clases vinculadas…",
  verMas: "Ver más clases vinculadas",
  cargaFallida: "No pudimos cargar las clases vinculadas. Revisa tu conexión e inténtalo de nuevo.",
  recargaFallida:
    "No pudimos actualizar las clases vinculadas. Mostramos la última versión que tenemos.",
  quitarVinculo: "Quitar vínculo",
  quitarOculto: (clase: string) => `de ${clase}`,
  confirmacionDeQuitar: (clase: string, origen: string) =>
    `${clase} conservará lo que ya recibió; lo nuevo de ${origen} ya no le llegará.`,
  siQuitar: "Sí, quitar vínculo",
  noQuitar: "No quitar",
  quitado: "Vínculo quitado.",
  cargandoClases: "Cargando las clases…",
  cargarMasClases: TEXTOS_SALAS.cargarMasClases,
  clasesSinCargar: TEXTOS_SALAS.clasesSinCargar,
  // EI-34 a EI-37 (M-01, DH-53 (a)): la confirmación de cambiar de origen.
  cambioDeOrigen: (clase: string, actual: string, nuevo: string) =>
    `${clase} recibe hoy de ${actual}. Si la vinculas a ${nuevo}, dejará de recibir lo nuevo de ${actual} y conservará lo que ya recibió.`,
  origenDesconocido: (clase: string, nuevo: string) =>
    `No pudimos revisar si ${clase} ya recibe de otra clase. Si recibe, al vincularla a ${nuevo} dejará de recibir lo nuevo de su clase de origen actual y conservará lo que ya recibió.`,
  siCambiar: "Sí, cambiar de origen",
  noCambiar: "No cambiar",
  siVincular: "Sí, vincular",
  noVincular: "No vincular",
} as const

// EI-25 y EI-31: el genérico de cada acción de un vínculo.
export const GENERICOS_DE_VINCULOS: Readonly<Record<AccionDeVinculo, string>> = {
  vincular: "No pudimos vincular la clase. Inténtalo de nuevo.",
  quitar: "No pudimos quitar el vínculo. Inténtalo de nuevo.",
}

// §E-01i.3: los textos fijos de vincular y quitar. VINCULO_EN_CADENA tiene dos textos del servidor, ya
// aprobados, y el cliente no sabe cuál de los dos lados formó la cadena (S-I3): se muestra el del
// servidor, o el genérico si viene vacío.
export const TRADUCCION_DE_ERRORES_VINCULOS: Omit<TraduccionDeErrores, "generico"> = {
  mensajesPorCodigo: {
    [CODIGOS_ENVIVO.VINCULO_A_SI_MISMA]: TEXTOS_VINCULOS.aSiMisma,
    [CODIGOS_ENVIVO.VINCULO_NO_ENCONTRADO]: TEXTOS_VINCULOS.noRecibe,
    [CODIGOS_ENVIVO.CLASE_DE_ORIGEN_NO_ENCONTRADA]: TEXTOS_VINCULOS.origenNoEncontrado,
    [CODIGOS_ENVIVO.CLASE_DE_ORIGEN_ARCHIVADA]: TEXTOS_VINCULOS.origenArchivado,
    CLASE_ARCHIVADA: TEXTOS_VINCULOS.claseArchivada,
    SIN_ACCESO_A_LA_CLASE: TEXTOS_VINCULOS.claseNoExiste,
    ROL_NO_PERMITIDO: TEXTO_SIN_PERMISO,
  },
  codigosConMensajeDelServidor: [CODIGOS_ENVIVO.VINCULO_EN_CADENA],
  textosPorCampo: {
    claseId: TEXTOS_VINCULOS.claseNoExiste,
    origenId: TEXTOS_VINCULOS.origenNoEncontrado,
  },
}

// §E-01i.3: dónde va el error de cada código al vincular (bajo su campo); los demás, al formulario.
export const CODIGOS_DEL_ORIGEN: readonly string[] = [
  CODIGOS_ENVIVO.VINCULO_A_SI_MISMA,
  CODIGOS_ENVIVO.CLASE_DE_ORIGEN_NO_ENCONTRADA,
  CODIGOS_ENVIVO.CLASE_DE_ORIGEN_ARCHIVADA,
]
export const CODIGOS_DE_LA_CLASE: readonly string[] = ["CLASE_ARCHIVADA", "SIN_ACCESO_A_LA_CLASE"]

// §E-01i.2: los códigos de vincular que cambian las opciones (las clases para vincular).
export const CODIGOS_QUE_RENUEVAN_LAS_OPCIONES: readonly string[] = [
  CODIGOS_ENVIVO.CLASE_DE_ORIGEN_NO_ENCONTRADA,
  CODIGOS_ENVIVO.CLASE_DE_ORIGEN_ARCHIVADA,
  "CLASE_ARCHIVADA",
  "SIN_ACCESO_A_LA_CLASE",
]

// §E-01i.3: con estos, «Sí, quitar vínculo» saca la fila (ya no está como la tabla la muestra).
export const CODIGOS_QUE_SACAN_EL_VINCULO: readonly string[] = [
  CODIGOS_ENVIVO.VINCULO_NO_ENCONTRADO,
  "SIN_ACCESO_A_LA_CLASE",
]

// ---------- ENVIVO-01jb: las series de clases en vivo (§E10.9, RE-01 a RE-32) ----------

// «Repetir» (RE-01 a RE-04; DH-61 (a)).
export const OPCIONES_DE_REPETICION: readonly OpcionDeRepeticion[] = [
  { valor: "no", texto: "No se repite" },
  { valor: "semana", texto: "Cada semana" },
  { valor: "dia", texto: "Cada día, de lunes a viernes" },
]

// RE-06 y RE-29: los días ISO (1 lunes … 7 domingo), con su nombre y su plural.
export const DIAS_DE_LA_SEMANA: readonly DiaDeLaSemana[] = [
  { dia: 1, nombre: "Lunes", plural: "lunes" },
  { dia: 2, nombre: "Martes", plural: "martes" },
  { dia: 3, nombre: "Miércoles", plural: "miércoles" },
  { dia: 4, nombre: "Jueves", plural: "jueves" },
  { dia: 5, nombre: "Viernes", plural: "viernes" },
  { dia: 6, nombre: "Sábado", plural: "sábados" },
  { dia: 7, nombre: "Domingo", plural: "domingos" },
]

// DH-61 (a): «Cada día» es de lunes a viernes.
export const DIAS_DE_CADA_DIA: readonly number[] = [1, 2, 3, 4, 5]

export const VALORES_INICIALES_DE_LA_SERIE: ValoresDeLaSerie = {
  repeticion: "no",
  dias: [],
  hora: "",
  desde: "",
  hasta: "",
}

export const TEXTOS_SERIES = {
  repetir: "Repetir",
  dias: "Días",
  hora: "Hora",
  fechaDeInicio: "Fecha de inicio",
  fechaDeFin: "Fecha de fin",
  desdeEl: (fecha: string) => `Desde el ${fecha}`,
  conteoAlProgramar: (total: number, primera: string, ultima: string) =>
    total === 1
      ? `Se programará 1 clase en vivo: el ${primera}.`
      : `Se programarán ${String(total)} clases en vivo: la primera el ${primera} y la última el ${ultima}.`,
  conteoDeLaCola: (total: number, primera: string, ultima: string) =>
    total === 1
      ? `Quedará 1 clase en vivo: el ${primera}.`
      : `Quedarán ${String(total)} clases en vivo desde esta: la primera el ${primera} y la última el ${ultima}.`,
  queCambian: "¿Qué clases cambian?",
  queSeCancelan: "¿Qué clases se cancelan?",
  soloEsta: "Solo esta",
  estaYLasSiguientes: "Esta y las siguientes",
  confirmacionDeLaCola:
    "Nadie podrá entrar a esta clase en vivo ni a las siguientes de la serie, y saldrán de la lista. Las que ya se abrieron o ya terminaron se conservan.",
  siCancelarClases: "Sí, cancelar clases",
  repiteLos: (dias: string, fecha: string) => `Se repite los ${dias} hasta el ${fecha}`,
  repiteEntreSemana: (fecha: string) => `Se repite de lunes a viernes hasta el ${fecha}`,
  repiteDiario: (fecha: string) => `Se repite todos los días hasta el ${fecha}`,
  serieModificada:
    "Otra persona cambió esta serie de clases en vivo. Revisa los datos y vuelve a guardar.",
  sinSerie: "Esta clase en vivo no se repite.",
  terminada:
    "Esta clase en vivo ya terminó. Elige una de «Próximas» para cambiar o cancelar las siguientes.",
  programadas: (total: number) =>
    total === 1
      ? "Se programó 1 clase en vivo."
      : `Se programaron ${String(total)} clases en vivo.`,
  guardadas: (total: number) =>
    total === 1
      ? "Cambios guardados en 1 clase en vivo."
      : `Cambios guardados en ${String(total)} clases en vivo.`,
  conservadasSinCambio: (conservadas: number) =>
    conservadas === 1
      ? "1 ya se había abierto o ya había terminado y no cambió."
      : `${String(conservadas)} ya se habían abierto o ya habían terminado y no cambiaron.`,
  canceladas: (total: number) =>
    total === 1 ? "Se canceló 1 clase en vivo." : `Se cancelaron ${String(total)} clases en vivo.`,
  conservadasSinCancelar: (conservadas: number) =>
    conservadas === 1
      ? "1 ya se había abierto o ya había terminado y se conserva."
      : `${String(conservadas)} ya se habían abierto o ya habían terminado y se conservan.`,
  // Un aviso y su agregado de las conservadas (RE-23 y RE-24), separados por un espacio.
  conAgregado: (aviso: string, agregado: string) => `${aviso} ${agregado}`,
  zonaDeLaSerie: (zona: string) =>
    `Los días y la hora son de la zona horaria de la serie (${zona}).`,
  botonProgramar: (total: number) =>
    total === 1 ? "Programar 1 clase en vivo" : `Programar ${String(total)} clases en vivo`,
} as const

// RE-15 y RE-16: el alcance, con «Solo esta» primero (la marcada al abrir).
export const OPCIONES_DE_ALCANCE: readonly OpcionDeAlcance[] = [
  { valor: "esta", texto: TEXTOS_SERIES.soloEsta },
  { valor: "siguientes", texto: TEXTOS_SERIES.estaYLasSiguientes },
]

// RE-25 y RE-26: el genérico de cada acción de una serie, y su versión sin pedir repetir.
export const GENERICOS_DE_SERIES: Readonly<Record<AccionDeSerie, string>> = {
  guardar: "No pudimos guardar las clases en vivo. Inténtalo de nuevo.",
  cancelar: "No pudimos cancelar las clases en vivo. Inténtalo de nuevo.",
}

export const GENERICOS_DE_SERIES_SIN_PROMESA: Readonly<Record<AccionDeSerie, string>> = {
  guardar: "No pudimos guardar las clases en vivo.",
  cancelar: "No pudimos cancelar las clases en vivo.",
}

// §E10.7: un mapa aparte del de una sola (VIVO-1I21 (c) fija las llaves de
// TRADUCCION_DE_ERRORES_EN_VIVO), con lo de esa traducción y los tres códigos de la serie (RE-20, RE-21
// y RE-31, copias del servidor). El genérico lo pone cada acción.
export const TRADUCCION_DE_ERRORES_SERIES: Omit<TraduccionDeErrores, "generico"> = {
  mensajesPorCodigo: {
    ...TRADUCCION_DE_ERRORES_EN_VIVO.mensajesPorCodigo,
    [CODIGOS_ENVIVO.SERIE_MODIFICADA]: TEXTOS_SERIES.serieModificada,
    [CODIGOS_ENVIVO.SESION_SIN_SERIE]: TEXTOS_SERIES.sinSerie,
    [CODIGOS_ENVIVO.SESION_TERMINADA]: TEXTOS_SERIES.terminada,
  },
  codigosConMensajeDelServidor: [],
  textosPorCampo: TRADUCCION_DE_ERRORES_EN_VIVO.textosPorCampo,
}

// Los códigos con que la clase en vivo o su serie ya no están como la fila las muestra: la lista de la
// clase se pide otra vez.
export const CODIGOS_QUE_RENUEVAN_LA_LISTA_DE_LA_SERIE: readonly string[] = [
  CODIGOS_ENVIVO.SESION_NO_ENCONTRADA,
  CODIGOS_ENVIVO.SESION_YA_INICIADA,
  CODIGOS_ENVIVO.SERIE_MODIFICADA,
  CODIGOS_ENVIVO.SESION_SIN_SERIE,
  CODIGOS_ENVIVO.SESION_TERMINADA,
]

// Los campos que pinta cada modo de una serie: un VALIDACION de otro campo va al formulario.
export const CAMPOS_PINTADOS_DE_LA_SERIE: Readonly<
  Record<ModoDelFormularioDeSerie, readonly string[]>
> = {
  semana: ["titulo", "dias", "hora", "desde", "hasta", "duracionMinutos"],
  dia: ["titulo", "hora", "desde", "hasta", "duracionMinutos"],
  siguientes: ["titulo", "dias", "hora", "hasta", "duracionMinutos"],
}

// El orden en que se pintan los campos de una serie: el foco va al primero con error.
export const ORDEN_DE_LOS_CAMPOS_DE_LA_SERIE: readonly string[] = [
  "titulo",
  "dias",
  "hora",
  "desde",
  "hasta",
  "duracionMinutos",
]
