import { z } from "zod"

// ENVIVO-01b (§D-7; regla 8 de AGENTS.md). CLASE_POR_COMENZAR es un trabajo diferido a 15 minutos
// antes del inicio de una clase en vivo, encolado en la misma transacción que la sesión. Editar el
// inicio lo cancela y lo recrea con un id nuevo (sesiones_en_vivo.trabajo_id guarda el vigente) y
// cancelar la sesión lo cancela. Sin consumidor hasta NOTIFICACIONES, que termina sin avisar si la
// sesión ya no existe, si su trabajo_id cambió o si la clase está archivada. Los datos llevan solo el
// id de la sesión: nunca el título, nombres, correos ni el meetingID.
export const COLA_CLASE_POR_COMENZAR = "CLASE_POR_COMENZAR"

export const datosClasePorComenzarSchema = z.strictObject({
  sesionEnVivoId: z.uuid(),
})

export type DatosClasePorComenzar = z.infer<typeof datosClasePorComenzarSchema>
