import { z } from "zod"

import { textoDeUnaLineaSchema } from "./clases.js"

// ENVIVO-01b (§D-3, rutas 1 a 5; S-01 y S-03). Las clases en vivo de una clase: programar, editar,
// cancelar, listar y entrar al aula. Ninguna respuesta lleva el meetingID, el id del trabajo de la
// cola, correos, estado de pago ni restricción (§"Autorización").

// S-01: de 15 a 300 minutos (60 por omisión), hasta 366 días adelante. S-03: título de 1 a 120.
export const DURACION_MINIMA_MINUTOS = 15
export const DURACION_MAXIMA_MINUTOS = 300
export const DURACION_POR_OMISION_MINUTOS = 60
export const DIAS_MAXIMOS_DE_ANTICIPACION = 366
export const LONGITUD_MAXIMA_TITULO_SESION = 120

export const MENSAJE_TITULO_SESION = "Escribe el título de la clase en vivo"
export const MENSAJE_INICIO_SESION = "Elige la fecha y la hora"
export const MENSAJE_DURACION_SESION = `La duración debe ser de ${DURACION_MINIMA_MINUTOS} a ${DURACION_MAXIMA_MINUTOS} minutos`
const MENSAJE_VERSION_SESION = "La versión de la clase en vivo no es válida"
// Sin prefijo: validarParametros arma «cursor: no es válido» con el nombre del campo.
const MENSAJE_NO_VALIDO = "no es válido"

// N-23: el parámetro se llama sesionEnVivoId (sesionId ya nombra las sesiones de auth). Se pasa a
// minúsculas: un UUID es el mismo en mayúsculas y en minúsculas.
export const sesionEnVivoIdSchema = z
  .uuid("sesionEnVivoId: debe ser un identificador válido")
  .transform((id) => id.toLowerCase())

export const sesionEnVivoIdParamSchema = z.object({ sesionEnVivoId: sesionEnVivoIdSchema })

export const momentoDeSesionesSchema = z.enum(["proximas", "pasadas"], {
  error: "debe ser proximas o pasadas",
})

// Cursor con posición, como ADMIN-01: la página siguiente se pide con el id de la última fila y su
// inicio (el siguienteCursorInicio recibido), que el servidor compara como texto.
export const listaDeSesionesConsultaSchema = z.object({
  momento: momentoDeSesionesSchema,
  cursor: z
    .uuid({ error: MENSAJE_NO_VALIDO })
    .transform((id) => id.toLowerCase())
    .optional(),
  cursorInicio: z.string({ error: MENSAJE_NO_VALIDO }).max(40, MENSAJE_NO_VALIDO).optional(),
  limite: z.coerce
    .number({ error: "debe ser un número entero de 1 a 100" })
    .int("debe ser un número entero de 1 a 100")
    .min(1, "debe ser un número entero de 1 a 100")
    .max(100, "debe ser un número entero de 1 a 100")
    .optional()
    .default(20),
})

const tituloDeSesionSchema = textoDeUnaLineaSchema(
  LONGITUD_MAXIMA_TITULO_SESION,
  MENSAJE_TITULO_SESION,
)

const inicioDeSesionSchema = z.iso.datetime({ offset: true, error: MENSAJE_INICIO_SESION })

const duracionDeSesionSchema = z
  .number({ error: MENSAJE_DURACION_SESION })
  .int(MENSAJE_DURACION_SESION)
  .min(DURACION_MINIMA_MINUTOS, MENSAJE_DURACION_SESION)
  .max(DURACION_MAXIMA_MINUTOS, MENSAJE_DURACION_SESION)

// inicio null es «Iniciar ahora» (RF-40): el servidor pone la hora actual. La clave es obligatoria.
export const programarSesionSchema = z.object({
  titulo: tituloDeSesionSchema,
  inicio: inicioDeSesionSchema.nullable(),
  duracionMinutos: duracionDeSesionSchema.default(DURACION_POR_OMISION_MINUTOS),
})

export const editarSesionSchema = z.object({
  titulo: tituloDeSesionSchema,
  inicio: inicioDeSesionSchema,
  duracionMinutos: duracionDeSesionSchema,
  version: z
    .number({ error: MENSAJE_VERSION_SESION })
    .int(MENSAJE_VERSION_SESION)
    .min(0, MENSAJE_VERSION_SESION),
})

// version solo va a quien gestiona (maestros de la clase y admin); el alumno recibe puedeGestionar y
// puedeIniciar en false. Los decide el servidor (core/envivo/sesiones.ts); la interfaz solo los lee.
export const sesionEnVivoSchema = z.strictObject({
  id: z.uuid(),
  titulo: z.string(),
  inicio: z.iso.datetime(),
  duracionMinutos: z.number().int().min(DURACION_MINIMA_MINUTOS).max(DURACION_MAXIMA_MINUTOS),
  abierta: z.boolean(),
  puedeGestionar: z.boolean(),
  puedeIniciar: z.boolean(),
  version: z.number().int().min(0).optional(),
})

export const sesionEnVivoRespuestaSchema = z.strictObject({ sesion: sesionEnVivoSchema })

export const listaDeSesionesRespuestaSchema = z.strictObject({
  sesiones: z.array(sesionEnVivoSchema),
  siguienteCursor: z.uuid().nullable(),
  // El inicio de la última sesión de la página cuando hay siguiente; null si no.
  siguienteCursorInicio: z.iso.datetime().nullable(),
})

// La entrada firmada al aula: solo http o https (con otro protocolo, el parse del cliente falla).
export const entradaAlAulaSchema = z.strictObject({
  url: z.url({ protocol: /^https?$/, error: "La entrada al aula debe ser http o https" }),
})

export const CODIGOS_ENVIVO = {
  ENVIVO_NO_DISPONIBLE: "ENVIVO_NO_DISPONIBLE",
  CLASE_EN_VIVO_NO_INICIADA: "CLASE_EN_VIVO_NO_INICIADA",
  SALA_LLENA: "SALA_LLENA",
  SESION_YA_INICIADA: "SESION_YA_INICIADA",
  SESION_MODIFICADA: "SESION_MODIFICADA",
  SESION_NO_ENCONTRADA: "SESION_NO_ENCONTRADA",
} as const

export type CodigoEnVivo = (typeof CODIGOS_ENVIVO)[keyof typeof CODIGOS_ENVIVO]
export type SesionEnVivoIdParam = z.infer<typeof sesionEnVivoIdParamSchema>
export type MomentoDeSesiones = z.infer<typeof momentoDeSesionesSchema>
export type ListaDeSesionesConsulta = z.infer<typeof listaDeSesionesConsultaSchema>
export type ProgramarSesion = z.infer<typeof programarSesionSchema>
export type EditarSesion = z.infer<typeof editarSesionSchema>
export type SesionEnVivo = z.infer<typeof sesionEnVivoSchema>
export type SesionEnVivoRespuesta = z.infer<typeof sesionEnVivoRespuestaSchema>
export type ListaDeSesionesRespuesta = z.infer<typeof listaDeSesionesRespuestaSchema>
export type EntradaAlAula = z.infer<typeof entradaAlAulaSchema>
