import { salaIdParamSchema } from "@campus/shared"
import type { FastifyRequest, preHandlerAsyncHookHandler } from "fastify"

import { buscarDatosDeInvitacion } from "../adapters/db/index.js"
import {
  evaluarInvitacion,
  relacionConLaSala,
  type RelacionConLaSala,
} from "../core/envivo/salas.js"
import { AppError } from "../core/errores.js"
import { perfilDe } from "./tipos.js"

export interface SalaDeLaRuta {
  id: string
  relacion: RelacionConLaSala
}

// Sexto paso de las rutas con :salaId (ENVIVO-01c, §E4.5): resuelve la sala de la ruta y la relación
// del perfil con ella, en una consulta, y la deja en request.sala para que el handler la lea con
// salaDe(request). Una sala inexistente, ajena o el id de una sesión de una clase dan el mismo 403
// SIN_ACCESO_A_LA_SALA; el admin pasa solo si la ruta lo nombra en `roles` (admiteAdmin). El alumno
// restringido ya se detuvo en withAccess.
const resolverSalaDeLaRuta = async (
  request: FastifyRequest,
  admiteAdmin: boolean,
): Promise<SalaDeLaRuta> => {
  const salaId = (request.params as Record<string, unknown> | undefined)?.salaId
  if (salaId === undefined) {
    throw new AppError("SALA_AUSENTE", "La ruta no tiene el parámetro :salaId.", 500)
  }

  const validado = salaIdParamSchema.safeParse({ salaId })
  if (!validado.success) {
    throw new AppError("VALIDACION", "salaId: debe ser un identificador válido", 400)
  }

  const perfil = perfilDe(request)
  const datos = await buscarDatosDeInvitacion(validado.data.salaId, perfil.id)
  const error = evaluarInvitacion(perfil, datos, admiteAdmin)
  if (error) throw error
  return { id: validado.data.salaId, relacion: relacionConLaSala(perfil) }
}

export const requireInvitacion = ({
  admiteAdmin,
}: {
  admiteAdmin: boolean
}): preHandlerAsyncHookHandler =>
  async function requireInvitacion(request) {
    request.sala = await resolverSalaDeLaRuta(request, admiteAdmin)
  }
