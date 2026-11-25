import type { ListaDeSesionesRespuesta } from "@campus/shared"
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
