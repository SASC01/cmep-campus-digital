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

// ENVIVO-01d (§E-01d.1). SONDEO_GRABACIONES es la cola programada del sondeo de getRecordings: el
// worker la programa cada 10 minutos y la consume de una corrida a la vez. Su trabajo no lleva datos.
// Una falla del proveedor termina la página sin error (la corrida siguiente vuelve a preguntar); lo
// demás se propaga y, tras los reintentos, el trabajo pasa a SONDEO_GRABACIONES_FALLIDO, que no tiene
// consumidor.
export const COLA_SONDEO_GRABACIONES = "SONDEO_GRABACIONES"
export const COLA_SONDEO_GRABACIONES_FALLIDO = "SONDEO_GRABACIONES_FALLIDO"
export const CRON_SONDEO_GRABACIONES = "*/10 * * * *"

export const datosSondeoGrabacionesSchema = z.strictObject({})

// COPIAR_GRABACION (DH-27 a): el sondeo la encola por cada grabación pendiente solo si la fuente del
// MP4 está disponible; sin consumidor hasta la subentrega del adaptador del MP4. El id del trabajo es
// el de la grabación (N-05), así el sondeo no la encola dos veces mientras espera. Los datos llevan
// solo el id: nunca el recordID, el título ni la URL del proveedor.
export const COLA_COPIAR_GRABACION = "COPIAR_GRABACION"

export const datosCopiarGrabacionSchema = z.strictObject({
  grabacionId: z.uuid(),
})

export type DatosCopiarGrabacion = z.infer<typeof datosCopiarGrabacionSchema>
