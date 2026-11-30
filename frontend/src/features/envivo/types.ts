import type {
  ListaDeSalasRespuesta as ListaDeSalasDeLaApi,
  Sala as SalaDeLaApi,
  ListaDeSesionesRespuesta,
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
