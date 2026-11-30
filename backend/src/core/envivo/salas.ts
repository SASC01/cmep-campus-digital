import {
  MAXIMO_CLASES_INVITADAS,
  MAXIMO_PERSONAS_INVITADAS,
  MENSAJE_SIN_INVITADOS,
  type RolDeInvitado,
  type Sala,
} from "@campus/shared"

import { AppError } from "../errores.js"
import type { RolEnElAula } from "./proveedor.js"

// ENVIVO-01c (§D-3, rutas 6 a 11; DH-05 a; §E4.3 y §E4.5). Reglas puras de las salas del
// administrador: quién puede ser invitado y quién entra. El sexto paso (requireInvitacion) decide con
// evaluarInvitacion; el adaptador valida los invitados con validarInvitados dentro de su transacción.

export const errorInvitadosNoValidos = (): AppError =>
  new AppError("VALIDACION", "Hay una clase o una persona que ya no se puede invitar.", 400)

export const errorSinAccesoALaSala = (): AppError =>
  new AppError("SIN_ACCESO_A_LA_SALA", "No tienes acceso a esta sala.", 403)

const errorDeValidacion = (mensaje: string): AppError => new AppError("VALIDACION", mensaje, 400)

const sinRepetidos = (ids: readonly string[]): boolean =>
  new Set(ids.map((id) => id.toLowerCase())).size === ids.length

// De 0 a 50 clases y de 0 a 200 personas, sin repetidos y al menos un invitado. clasesValidas y
// personasValidas son las que el adaptador encontró: clases que existen y están activas; personas
// que existen, están activas y no son el admin. Si falta alguna, 400 con un solo texto (no dice
// cuál: la interfaz vuelve a pedir las listas).
export const validarInvitados = ({
  claseIds,
  usuarioIds,
  clasesValidas,
  personasValidas,
}: {
  claseIds: readonly string[]
  usuarioIds: readonly string[]
  clasesValidas: number
  personasValidas: number
}): void => {
  if (claseIds.length + usuarioIds.length === 0) throw errorDeValidacion(MENSAJE_SIN_INVITADOS)
  if (claseIds.length > MAXIMO_CLASES_INVITADAS) {
    throw errorDeValidacion(`Puedes invitar hasta ${MAXIMO_CLASES_INVITADAS} clases`)
  }
  if (usuarioIds.length > MAXIMO_PERSONAS_INVITADAS) {
    throw errorDeValidacion(`Puedes invitar hasta ${MAXIMO_PERSONAS_INVITADAS} personas`)
  }
  if (!sinRepetidos(claseIds) || !sinRepetidos(usuarioIds)) {
    throw errorDeValidacion("Hay un invitado repetido")
  }
  if (clasesValidas !== claseIds.length || personasValidas !== usuarioIds.length) {
    throw errorInvitadosNoValidos()
  }
}

// Lo que el sexto paso sabe de una sala, en una consulta: null si no existe como sala (también el id
// de una sesión de una clase); invitado, si la persona está invitada directamente o por una clase
// activa donde está inscrita o es maestra.
export interface DatosDeInvitacion {
  invitado: boolean
}

export type RelacionConLaSala = "admin" | "invitado"

// El mismo 403 para una sala inexistente, ajena o una sesión de una clase. El admin pasa en toda sala
// que exista solo si la ruta lo nombra en `roles` (admiteAdmin, cerrado por defecto); nunca como
// invitado.
export const evaluarInvitacion = (
  perfil: { rol: string },
  datos: DatosDeInvitacion | null,
  admiteAdmin: boolean,
): AppError | null => {
  if (datos === null) return errorSinAccesoALaSala()
  if (perfil.rol === "admin") return admiteAdmin ? null : errorSinAccesoALaSala()
  if (!datos.invitado) return errorSinAccesoALaSala()
  return null
}

// Después de evaluarInvitacion: el admin modera; quien entró invitado, asiste.
export const relacionConLaSala = (perfil: { rol: string }): RelacionConLaSala =>
  perfil.rol === "admin" ? "admin" : "invitado"

export const rolEnLaSala = (relacion: RelacionConLaSala): RolEnElAula =>
  relacion === "admin" ? "moderador" : "asistente"

export interface FilaDeSalaParaVista {
  id: string
  titulo: string
  inicio: Date
  duracionMinutos: number
  abiertaEn: Date | null
  version: number
  clases: { id: string; nombre: string }[]
  personas: { id: string; nombre: string; rol: RolDeInvitado }[]
}

// Solo el admin ve una sala: lleva la versión; una sala abierta ya no se edita ni se borra.
export const vistaDeSala = (fila: FilaDeSalaParaVista): Sala => ({
  id: fila.id,
  titulo: fila.titulo,
  inicio: fila.inicio.toISOString(),
  duracionMinutos: fila.duracionMinutos,
  abierta: fila.abiertaEn !== null,
  puedeGestionar: fila.abiertaEn === null,
  puedeIniciar: true,
  version: fila.version,
  invitados: { clases: fila.clases, personas: fila.personas },
})

// T-10 (arbitraje de la ronda 1 de 01c): editar reemplaza las invitaciones por diferencia. Entran
// las clases y las personas pedidas que la sala no tiene; salen (por el id de su fila) las que tiene
// y ya no se piden; las que se conservan no aparecen en ninguna de las dos, así que no se tocan.
export interface InvitacionActual {
  id: string
  claseId: string | null
  usuarioId: string | null
}

export const diferenciaDeInvitados = (
  actuales: readonly InvitacionActual[],
  pedidos: { claseIds: readonly string[]; usuarioIds: readonly string[] },
): { entran: { claseIds: string[]; usuarioIds: string[] }; salen: string[] } => {
  const clasesActuales = new Set(actuales.flatMap((i) => (i.claseId === null ? [] : [i.claseId])))
  const personasActuales = new Set(
    actuales.flatMap((i) => (i.usuarioId === null ? [] : [i.usuarioId])),
  )
  const clasesPedidas = new Set(pedidos.claseIds)
  const personasPedidas = new Set(pedidos.usuarioIds)
  return {
    entran: {
      claseIds: pedidos.claseIds.filter((id) => !clasesActuales.has(id)),
      usuarioIds: pedidos.usuarioIds.filter((id) => !personasActuales.has(id)),
    },
    salen: actuales
      .filter(
        (i) =>
          (i.claseId !== null && !clasesPedidas.has(i.claseId)) ||
          (i.usuarioId !== null && !personasPedidas.has(i.usuarioId)),
      )
      .map((i) => i.id),
  }
}
