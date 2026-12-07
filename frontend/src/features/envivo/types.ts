import type {
  AntiguedadDeGrabaciones as AntiguedadDeLaApi,
  ListaClasesAdminRespuesta as ListaClasesAdminDeLaApi,
  ListaDeGrabacionesAdminRespuesta as ListaDeGrabacionesAdminDeLaApi,
  ListaDeVinculosRespuesta as ListaDeVinculosDeLaApi,
  ListaDeSalasRespuesta as ListaDeSalasDeLaApi,
  Sala as SalaDeLaApi,
  ListaDeSesionesRespuesta,
  SerieDeLaSesion as SerieDeLaSesionDeLaApi,
  SesionEnVivo as SesionEnVivoDeLaApi,
} from "@campus/shared"
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query"

import type { ErroresFormulario as ErroresFormularioDeLaSesion } from "@/lib/errores-de-api"

// ENVIVO-01f (§E6.B.2): los tipos de la API se infieren de shared/ y se reexportan aquí (regla 7 de
// CLAUDE.md); los de la interfaz se declaran aquí.
export type {
  ClaseRespuesta,
  EditarSesion,
  ListaDeSesionesRespuesta,
  MomentoDeSesiones,
  ProgramarSesion,
  SesionEnVivo,
} from "@campus/shared"
export type { ErroresFormulario } from "@/lib/errores-de-api"

// Lo que escribe la persona: la fecha y hora en la forma del control del navegador y la duración como
// el valor del select.
export interface ValoresDelFormularioDeSesion {
  titulo: string
  fechaHora: string
  duracionMinutos: string
}

export type ModoDelFormulario = "programar" | "editar"

// §E6.B.5: el genérico de un error depende de la acción.
export type AccionEnVivo = "guardar" | "cancelar" | "entrar"

// La página siguiente de una lista se pide con el id y el inicio de la última fila (cursor con
// posición).
export interface CursorDeSesiones {
  cursor: string
  cursorInicio: string
}

export interface OpcionDeDuracion {
  minutos: number
  texto: string
}

// K-01: lo que una lista pinta según el estado de su consulta.
export type EstadoDeLaListaDeSesiones = "error" | "cargando" | "datos"

export type ConsultaDeSesiones = UseInfiniteQueryResult<InfiniteData<ListaDeSesionesRespuesta>>

// El control de una fila que tenía el foco, para llevarlo al mismo de la fila vecina.
export type ControlDeLaFila = "entrar" | "editar" | "cancelar"

// §E6.B.5: qué hace un formulario con el error de su envío (programar, «Iniciar ahora» o guardar).
export type DestinoDelErrorAlGuardar =
  | { tipo: "ninguno" }
  | { tipo: "aviso"; texto: string; despues: DespuesDelAviso }
  | { tipo: "conflicto"; texto: string }
  | { tipo: "campos"; errores: ErroresFormularioDeLaSesion }
  | { tipo: "general"; texto: string }

// §E6.B.5: qué hace la confirmación de cancelar con su error (siempre un aviso, salvo lo que redirige).
export type DestinoDelErrorAlCancelar =
  { tipo: "ninguno" } | { tipo: "aviso"; texto: string; despues: DespuesDelAviso }

// Tras el aviso: nada (la confirmación sigue para repetir), cerrar el formulario o la confirmación
// (la clase en vivo ya se abrió) o sacar la fila (ya no existe).
export type DespuesDelAviso = "nada" | "cerrar" | "salir"

// ENVIVO-01h (§E8.1): las salas del administrador. Los tipos de la API salen de shared/.
export type {
  CrearSala,
  EditarSala,
  ListaClasesAdminRespuesta,
  ListaDeSalasRespuesta,
  ListaUsuariosRespuesta,
  RolDeInvitado,
  Sala,
  SalaRespuesta,
  UsuarioAdminFila,
} from "@campus/shared"

// Una clase y una persona invitadas, como las guarda el formulario (con el nombre, para pintarlas).
export interface ClaseInvitada {
  id: string
  nombre: string
}

export interface PersonaInvitada {
  id: string
  nombre: string
  rol: "estudiante" | "maestro"
}

export interface ValoresDelFormularioDeSala {
  titulo: string
  fechaHora: string
  duracionMinutos: string
  clases: readonly ClaseInvitada[]
  personas: readonly PersonaInvitada[]
}

export type ModoDelFormularioDeSala = "nueva" | "editar"

// §E8.4: el genérico de un error de una sala depende de la acción.
export type AccionDeSala = "guardar" | "borrar"

export type ConsultaDeSalas = UseInfiniteQueryResult<InfiniteData<ListaDeSalasDeLaApi>>

// Lo que pinta la edición de una sala según su lectura (§E8.1, §E8.4).
export type EstadoDeLaSalaEditada = "cargando" | "error" | "no-existe" | "abierta" | "formulario"

// Qué hace el formulario de una sala con el error de su envío.
// Lo que hace «Buscar» con el término escrito (decisión del humano sobre la PARADA de 01h).
export type RevisionDeLaBusqueda = "corto" | "largo" | "sin-pedir" | "pedir"

export type DestinoDelErrorDeLaSala =
  | { tipo: "ninguno" }
  | { tipo: "aviso"; texto: string }
  | { tipo: "conflicto"; texto: string }
  | { tipo: "reemplaza"; texto: string }
  | { tipo: "campos"; errores: ErroresFormularioDeLaSesion }
  | { tipo: "general"; texto: string }

// T-14 (§E8.1): cómo vuelve a pedir la sala el formulario tras un conflicto, con el resultado de esa
// recarga (lo que decide qué hacer al llegar la respuesta).
export interface ResultadoDeLaRecargaDeLaSala {
  data: { sala: SalaDeLaApi } | undefined
  isError: boolean
  error: unknown
}

export type PedirDeNuevoLaSala = () => Promise<ResultadoDeLaRecargaDeLaSala>

// ---------- ENVIVO-01i: las grabaciones y los vínculos del administrador (§E-01i.1) ----------

export type {
  AntiguedadDeGrabaciones,
  ClaseDelVinculo,
  GrabacionAdmin,
  ListaDeGrabacionesAdminRespuesta,
  ListaDeVinculosRespuesta,
  OrigenDeGrabacion,
  Vinculo,
} from "@campus/shared"

// La página siguiente de las grabaciones se pide con el id y la grabadaEn de la última fila.
export interface CursorDeGrabacionesAdmin {
  cursor: string
  cursorGrabadaEn: string
}

export interface OpcionDeAntiguedad {
  valor: AntiguedadDeLaApi
  texto: string
}

export type ConsultaDeGrabacionesAdmin = UseInfiniteQueryResult<
  InfiniteData<ListaDeGrabacionesAdminDeLaApi>
>

export type ConsultaDeVinculos = UseInfiniteQueryResult<InfiniteData<ListaDeVinculosDeLaApi>>

export type ConsultaDeClasesParaVincular = UseInfiniteQueryResult<
  InfiniteData<ListaClasesAdminDeLaApi>
>

// Lo que elige la persona en «Vincular una clase»: los ids, o "" con «Elige una clase».
export interface ValoresDelFormularioDeVinculo {
  claseId: string
  origenId: string
}

// §E-01i.3: el genérico de un error de un vínculo depende de la acción.
export type AccionDeVinculo = "vincular" | "quitar"

// Una opción de los dos campos de «Vincular» (una clase activa).
export interface ClaseParaVincular {
  id: string
  nombre: string
}

// DH-53 (a), M-01: de quién recibe hoy la clase elegida, según la lista de vínculos cargada.
export type OrigenActual =
  | { tipo: "ninguno" }
  | { tipo: "mismo" }
  | { tipo: "otro"; nombre: string }
  | { tipo: "desconocido" }

// La confirmación en línea de cambiar de origen, con los nombres que pinta.
export type ConfirmacionDeCambio =
  | { tipo: "otro"; clase: string; actual: string; nuevo: string }
  | { tipo: "desconocido"; clase: string; nuevo: string }

// §E-01i.3: qué hace el formulario «Vincular» con el error de su envío.
export type DestinoDelErrorDeVinculo =
  | { tipo: "ninguno" }
  | { tipo: "campos"; errores: ErroresFormularioDeLaSesion }
  | { tipo: "general"; texto: string }

// §E-01i.3: qué hace el diálogo de borrar una grabación con el error de su envío.
export type DestinoDelErrorDeGrabacion =
  { tipo: "ninguno" } | { tipo: "ya-no-existe"; texto: string } | { tipo: "dentro"; texto: string }

// §E-01i.3: qué hace «Sí, quitar vínculo» con su error: siempre un aviso (salvo lo que redirige); si
// la fila ya no está, sale.
export type DestinoDelErrorAlQuitar =
  { tipo: "ninguno" } | { tipo: "aviso"; texto: string; sale: boolean }

// ---------- ENVIVO-01jb: las series de clases en vivo (§E10.7, §E10.9) ----------

export type {
  EditarSiguientes,
  ProgramarSerie,
  SerieDeLaSesion,
  SerieProgramadaRespuesta,
  SiguientesCanceladasRespuesta,
  SiguientesEditadasRespuesta,
} from "@campus/shared"

// «Repetir»: no se repite, cada semana (los días marcados) o cada día, de lunes a viernes (DH-61 (a)).
export type Repeticion = "no" | "semana" | "dia"

// Qué clases de la serie cambian o se cancelan.
export type AlcanceDeLaSerie = "esta" | "siguientes"

// El genérico de un error de una serie depende de la acción.
export type AccionDeSerie = "guardar" | "cancelar"

// Los modos del formulario que pintan los campos de una serie: programar «Cada semana» o «Cada día»,
// o cambiar «Esta y las siguientes».
export type ModoDelFormularioDeSerie = "semana" | "dia" | "siguientes"

// T-55 (§E10.7): la vista del formulario, la del envío y la que se ve al llegar su respuesta.
export type VistaDelFormulario = ModoDelFormulario | ModoDelFormularioDeSerie

// T-58 (§E10.V): la respuesta de un envío que se pinta en el render, con la vista de ese render y después
// de los reinicios (M-16 y T-56). `yaSeAplico` (§E10.W, M-24): la devolvió T-56 tras pintarse una vez, así
// que se vuelve a decidir sin mover el foco.
export interface RespuestaPorAplicar {
  yaSeAplico: boolean
  destino: DestinoDelErrorAlGuardar
  enviadaEn: VistaDelFormulario
  enviada: { alcance: AlcanceDeLaSerie; version: number | undefined }
  fallos: number
}

// T-58 (§E10.V): lo que el render pinta de una respuesta: errores por campo, el mensaje del formulario,
// si registra el conflicto y el campo al que va el foco.
export interface AplicacionDeLaRespuesta {
  errores: ErroresFormularioDeLaSesion
  errorGeneral: string | null
  registraConflicto: boolean
  campoConFoco: string | null
}

// Lo que escribe la persona en los campos de una serie: los días (ISO, 1 lunes … 7 domingo), la hora
// (HH:mm) y las fechas (AAAA-MM-DD), locales de la zona del cálculo.
export interface ValoresDeLaSerie {
  repeticion: Repeticion
  dias: number[]
  hora: string
  desde: string
  hasta: string
}

// La línea del conteo: cuántas y las fechas locales (AAAA-MM-DD) de la primera y la última, en la zona
// del cálculo (DH-67 (b)), para que la zona del navegador no las mueva de día.
export interface ConteoDeLaSerie {
  total: number
  primera: string
  ultima: string
}

export interface OpcionDeRepeticion {
  valor: Repeticion
  texto: string
}

export interface OpcionDeAlcance {
  valor: AlcanceDeLaSerie
  texto: string
}

export interface DiaDeLaSemana {
  dia: number
  nombre: string
  plural: string
}

// Qué hace el formulario con el error de un envío de una serie (programar o «Esta y las siguientes»):
// los mismos destinos que al guardar una sola.
export type DestinoDelErrorDeLaSerie = DestinoDelErrorAlGuardar

// N-46: la serie de una sesión cuando trae lo que necesita «Esta y las siguientes» (la zona y la
// versión, que solo reciben quienes gestionan); sin ellas, el alcance no se ofrece.
export type SerieGestionable = SerieDeLaSesionDeLaApi & { zona: string; version: number }

export type SesionConSerie = SesionEnVivoDeLaApi & { serie: SerieGestionable }
