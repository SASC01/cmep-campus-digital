import { z } from "zod"

import { textoDeUnaLineaSchema } from "./clases.js"
import { errorDeLasFechas, esFechaDeCalendario, esZonaValida } from "./serie-en-vivo.js"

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

// ENVIVO-01ja (§E10.6): la serie de una sesión, solo si la sesión es de una serie. version y zona solo
// van a quien gestiona; el alumno recibe la serie sin ellas, para la etiqueta «Se repite».
const LONGITUD_MAXIMA_ZONA = 64

export const serieDeLaSesionSchema = z.strictObject({
  id: z.uuid(),
  dias: z.array(z.number().int().min(1).max(7)).min(1).max(7),
  hasta: z.iso.date(),
  zona: z.string().min(1).max(LONGITUD_MAXIMA_ZONA).optional(),
  version: z.number().int().min(0).optional(),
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
  serie: serieDeLaSesionSchema.optional(),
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

// ENVIVO-01c (§D-3, rutas 6 a 12; DH-05 a). Las salas del administrador: se programan como una clase en
// vivo, sin clase, con invitados (clases completas y personas una por una). Las personas invitadas
// salen con nombre y rol, nunca con correo, estado de pago ni restricción.
export const MAXIMO_CLASES_INVITADAS = 50
export const MAXIMO_PERSONAS_INVITADAS = 200
export const MENSAJE_TITULO_SALA = "Escribe el título de la sala"
export const MENSAJE_SIN_INVITADOS = "Invita al menos a una clase o a una persona"

export const salaIdSchema = z
  .uuid("salaId: debe ser un identificador válido")
  .transform((id) => id.toLowerCase())

export const salaIdParamSchema = z.object({ salaId: salaIdSchema })

// Los ids se comparan en minúsculas: un UUID es el mismo en mayúsculas y en minúsculas.
const idsSinRepetidos = ({
  maximo,
  invalido,
  demasiados,
  repetido,
}: {
  maximo: number
  invalido: string
  demasiados: string
  repetido: string
}) =>
  z
    .array(
      z.uuid({ error: invalido }).transform((id) => id.toLowerCase()),
      { error: invalido },
    )
    .max(maximo, demasiados)
    .refine((ids) => new Set(ids).size === ids.length, repetido)

export const invitadosSchema = z
  .object(
    {
      claseIds: idsSinRepetidos({
        maximo: MAXIMO_CLASES_INVITADAS,
        invalido: "Elige una clase válida",
        demasiados: `Puedes invitar hasta ${MAXIMO_CLASES_INVITADAS} clases`,
        repetido: "Una clase está repetida",
      }),
      usuarioIds: idsSinRepetidos({
        maximo: MAXIMO_PERSONAS_INVITADAS,
        invalido: "Elige una persona válida",
        demasiados: `Puedes invitar hasta ${MAXIMO_PERSONAS_INVITADAS} personas`,
        repetido: "Una persona está repetida",
      }),
    },
    { error: MENSAJE_SIN_INVITADOS },
  )
  .refine(
    (invitados) => invitados.claseIds.length + invitados.usuarioIds.length > 0,
    MENSAJE_SIN_INVITADOS,
  )

const tituloDeSalaSchema = textoDeUnaLineaSchema(LONGITUD_MAXIMA_TITULO_SESION, MENSAJE_TITULO_SALA)

export const crearSalaSchema = z.object({
  titulo: tituloDeSalaSchema,
  inicio: inicioDeSesionSchema.nullable(),
  duracionMinutos: duracionDeSesionSchema.default(DURACION_POR_OMISION_MINUTOS),
  invitados: invitadosSchema,
})

export const editarSalaSchema = z.object({
  titulo: tituloDeSalaSchema,
  inicio: inicioDeSesionSchema,
  duracionMinutos: duracionDeSesionSchema,
  version: editarSesionSchema.shape.version,
  invitados: invitadosSchema,
})

export const rolDeInvitadoSchema = z.enum(["estudiante", "maestro"])

// Solo el admin ve una sala: siempre lleva la versión. puedeGestionar es falso si ya se abrió.
export const salaSchema = z.strictObject({
  id: z.uuid(),
  titulo: z.string(),
  inicio: z.iso.datetime(),
  duracionMinutos: z.number().int().min(DURACION_MINIMA_MINUTOS).max(DURACION_MAXIMA_MINUTOS),
  abierta: z.boolean(),
  puedeGestionar: z.boolean(),
  puedeIniciar: z.boolean(),
  version: z.number().int().min(0),
  invitados: z.strictObject({
    clases: z.array(z.strictObject({ id: z.uuid(), nombre: z.string() })),
    personas: z.array(
      z.strictObject({ id: z.uuid(), nombre: z.string(), rol: rolDeInvitadoSchema }),
    ),
  }),
})

export const salaRespuestaSchema = z.strictObject({ sala: salaSchema })

// La misma consulta que la lista de sesiones de una clase (momento y cursor con posición).
export const listaDeSalasConsultaSchema = listaDeSesionesConsultaSchema

export const listaDeSalasRespuestaSchema = z.strictObject({
  salas: z.array(salaSchema),
  siguienteCursor: z.uuid().nullable(),
  siguienteCursorInicio: z.iso.datetime().nullable(),
})

// «Próximas clases en vivo» (DH-13 a): las de hoy y los próximos 7 días, hasta 20, de las clases
// activas de quien las pide y de las salas a las que lo invitaron. clase es null en una sala.
export const MAXIMO_PROXIMAS = 20

export const proximaClaseEnVivoSchema = z.strictObject({
  id: z.uuid(),
  tipo: z.enum(["clase", "sala"]),
  titulo: z.string(),
  inicio: z.iso.datetime(),
  duracionMinutos: z.number().int().min(DURACION_MINIMA_MINUTOS).max(DURACION_MAXIMA_MINUTOS),
  clase: z.strictObject({ id: z.uuid(), nombre: z.string() }).nullable(),
})

export const proximasRespuestaSchema = z.strictObject({
  proximas: z.array(proximaClaseEnVivoSchema).max(MAXIMO_PROXIMAS),
})

// ENVIVO-01d (§E-01d.2 y .3, rutas 13, 14, 15 y 17). Las grabaciones de una clase y las del
// administrador. Ninguna respuesta lleva el recordID ni el meetingID del proveedor, la clave del objeto,
// el tamaño ni el estado de pago; el recordID solo viaja dentro de la URL del reproductor del proveedor
// (R-25, riesgo aceptado).
export const grabacionIdSchema = z
  .uuid("grabacionId: debe ser un identificador válido")
  .transform((id) => id.toLowerCase())

export const grabacionIdParamSchema = z.object({ grabacionId: grabacionIdSchema })

// Cursor con posición, como ADMIN-01: el id de la última fila y su grabadaEn (el
// siguienteCursorGrabadaEn recibido), que el servidor compara como texto. Sin prefijo literal en los
// mensajes: validarParametros arma «cursor: no es válido» con el nombre del campo.
const cursorDeGrabacionesSchema = {
  cursor: z
    .uuid({ error: MENSAJE_NO_VALIDO })
    .transform((id) => id.toLowerCase())
    .optional(),
  cursorGrabadaEn: z.string({ error: MENSAJE_NO_VALIDO }).max(40, MENSAJE_NO_VALIDO).optional(),
  limite: listaDeSesionesConsultaSchema.shape.limite,
}

export const listaDeGrabacionesConsultaSchema = z.object(cursorDeGrabacionesSchema)

// provisional: todavía se reproduce con el reproductor del proveedor (sin copia nuestra).
// descargable: hay copia nuestra (la descarga llega con la copia del MP4).
export const grabacionDeClaseSchema = z.strictObject({
  id: z.uuid(),
  titulo: z.string(),
  grabadaEn: z.iso.datetime(),
  duracionSegundos: z.number().int().min(0).nullable(),
  provisional: z.boolean(),
  descargable: z.boolean(),
})

export const listaDeGrabacionesDeClaseRespuestaSchema = z.strictObject({
  grabaciones: z.array(grabacionDeClaseSchema),
  siguienteCursor: z.uuid().nullable(),
  // La grabadaEn de la última grabación de la página cuando hay siguiente; null si no.
  siguienteCursorGrabadaEn: z.iso.datetime().nullable(),
})

// La API decide cómo se reproduce (§E-01d.2): con el reproductor del proveedor mientras no hay copia
// nuestra, y con la URL prefirmada de nuestro almacén cuando la hay. Solo http o https.
const urlDeReproduccionSchema = z.url({
  protocol: /^https?$/,
  error: "La URL de la grabación debe ser http o https",
})

export const reproduccionDeGrabacionSchema = z.discriminatedUnion("tipo", [
  z.strictObject({ tipo: z.literal("reproductor"), url: urlDeReproduccionSchema }),
  z.strictObject({
    tipo: z.literal("video"),
    url: urlDeReproduccionSchema,
    expiraEn: z.iso.datetime(),
  }),
])

export const reproduccionDeGrabacionRespuestaSchema = z.strictObject({
  reproduccion: reproduccionDeGrabacionSchema,
})

export const antiguedadDeGrabacionesSchema = z.enum(["todas", "mas-de-un-ano"], {
  error: "debe ser todas o mas-de-un-ano",
})

export const listaDeGrabacionesAdminConsultaSchema = z.object({
  antiguedad: antiguedadDeGrabacionesSchema.optional().default("todas"),
  ...cursorDeGrabacionesSchema,
})

// "clase": su sesión existe y es de una clase; "sala": su sesión existe y es una sala del
// administrador; "sin-sesion": su sesión ya no existe (el borrado definitivo de su clase).
export const origenDeGrabacionSchema = z.enum(["clase", "sala", "sin-sesion"])

export const grabacionAdminSchema = z.strictObject({
  id: z.uuid(),
  titulo: z.string(),
  grabadaEn: z.iso.datetime(),
  duracionSegundos: z.number().int().min(0).nullable(),
  provisional: z.boolean(),
  clases: z.array(z.strictObject({ id: z.uuid(), nombre: z.string() })),
  origen: origenDeGrabacionSchema,
})

export const listaDeGrabacionesAdminRespuestaSchema = z.strictObject({
  grabaciones: z.array(grabacionAdminSchema),
  siguienteCursor: z.uuid().nullable(),
  siguienteCursorGrabadaEn: z.iso.datetime().nullable(),
})

// Sin `confirmar`, el borrado responde 409 CONFIRMACION_REQUERIDA; con otro valor, 400 VALIDACION.
export const CONFIRMAR_BORRADO_DE_GRABACION = "borrar"

export const confirmarBorradoGrabacionSchema = z.object({
  confirmar: z.literal(CONFIRMAR_BORRADO_DE_GRABACION, { error: MENSAJE_NO_VALIDO }).optional(),
})

// ENVIVO-01e (§E-01e.1, rutas 19 a 21; DH-12 a). Las clases vinculadas: solo el administrador vincula
// una clase (la que recibe) a su clase de origen y quita ese vínculo. Sin prefijo literal en los
// mensajes: validarCuerpo y validarParametros arman «origenId: no es válido» y «cursor: no es válido».
export const vinculoCuerpoSchema = z.object({
  origenId: z.uuid({ error: MENSAJE_NO_VALIDO }).transform((id) => id.toLowerCase()),
})

export const listaDeVinculosConsultaSchema = z.object({
  cursor: z
    .uuid({ error: MENSAJE_NO_VALIDO })
    .transform((id) => id.toLowerCase())
    .optional(),
  limite: listaDeSesionesConsultaSchema.shape.limite,
})

export const claseDelVinculoSchema = z.strictObject({
  id: z.uuid(),
  nombre: z.string(),
  archivada: z.boolean(),
})

export const vinculoSchema = z.strictObject({
  clase: claseDelVinculoSchema,
  origen: claseDelVinculoSchema,
  creadoEn: z.iso.datetime(),
})

export const vinculoRespuestaSchema = z.strictObject({ vinculo: vinculoSchema })

export const listaDeVinculosRespuestaSchema = z.strictObject({
  vinculos: z.array(vinculoSchema),
  siguienteCursor: z.uuid().nullable(),
})

// ENVIVO-01ja (§E10.6, rutas 22 a 24; DH-67 (b)). Las series de clases en vivo: programar una serie y
// cambiar o cancelar «esta y las siguientes». La zona solo viaja al programar y se guarda en la serie.
// Mensajes sin prefijo: validarCuerpo arma «campo: mensaje» con la ruta de zod unida con puntos.
export const MENSAJE_DIAS_SERIE = "Elige al menos un día"
export const MENSAJE_HORA_SERIE = "Elige la hora"
export const MENSAJE_DESDE_SERIE = "Elige la fecha de inicio"
export const MENSAJE_HASTA_SERIE = "Elige la fecha de fin"
export const MENSAJE_ZONA_SERIE = "La zona horaria no es válida"
const MENSAJE_VERSION_SERIE = "La versión de la serie no es válida"

// Del 1 (lunes) al 7 (domingo), de 1 a 7 días y sin repetidos.
export const diasDeLaSerieSchema = z
  .array(
    z
      .number({ error: MENSAJE_DIAS_SERIE })
      .int(MENSAJE_DIAS_SERIE)
      .min(1, MENSAJE_DIAS_SERIE)
      .max(7, MENSAJE_DIAS_SERIE),
    { error: MENSAJE_DIAS_SERIE },
  )
  .min(1, MENSAJE_DIAS_SERIE)
  .max(7, MENSAJE_DIAS_SERIE)
  .refine((dias) => new Set(dias).size === dias.length, MENSAJE_DIAS_SERIE)

export const horaDeLaSerieSchema = z
  .string({ error: MENSAJE_HORA_SERIE })
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, MENSAJE_HORA_SERIE)

export const zonaSchema = z
  .string({ error: MENSAJE_ZONA_SERIE })
  .max(LONGITUD_MAXIMA_ZONA, MENSAJE_ZONA_SERIE)
  .refine(esZonaValida, MENSAJE_ZONA_SERIE)

const versionDeLaSerieSchema = z
  .number({ error: MENSAJE_VERSION_SERIE })
  .int(MENSAJE_VERSION_SERIE)
  .min(0, MENSAJE_VERSION_SERIE)

export const programarSerieSchema = z
  .object({
    titulo: tituloDeSesionSchema,
    duracionMinutos: duracionDeSesionSchema.default(DURACION_POR_OMISION_MINUTOS),
    dias: diasDeLaSerieSchema,
    hora: horaDeLaSerieSchema,
    desde: z.iso.date({ error: MENSAJE_DESDE_SERIE }),
    hasta: z.iso.date({ error: MENSAJE_HASTA_SERIE }),
    zona: zonaSchema,
  })
  .superRefine((serie, contexto) => {
    // zod 4 corre el superRefine aunque haya errores de campo: con una fecha inválida, nada más.
    if (!esFechaDeCalendario(serie.desde) || !esFechaDeCalendario(serie.hasta)) return
    const error = errorDeLasFechas(serie.desde, serie.hasta, "nueva")
    if (!error) return
    contexto.addIssue({ code: "custom", path: [error.campo], message: error.mensaje })
  })

// Sin desde (es la fecha del ancla; la regla de hasta la aplica core/) y sin zona (la de la serie):
// z.object descarta las llaves que no declara.
export const editarSiguientesSchema = z.object({
  titulo: tituloDeSesionSchema,
  duracionMinutos: duracionDeSesionSchema,
  dias: diasDeLaSerieSchema,
  hora: horaDeLaSerieSchema,
  hasta: z.iso.date({ error: MENSAJE_HASTA_SERIE }),
  version: versionDeLaSerieSchema,
})

export const serieProgramadaRespuestaSchema = z.strictObject({
  sesionesProgramadas: z.number().int().min(1),
})

export const siguientesEditadasRespuestaSchema = z.strictObject({
  sesionesProgramadas: z.number().int().min(1),
  sesionesConservadas: z.number().int().min(0),
})

export const siguientesCanceladasRespuestaSchema = z.strictObject({
  sesionesCanceladas: z.number().int().min(1),
  sesionesConservadas: z.number().int().min(0),
})

export const CODIGOS_ENVIVO = {
  ENVIVO_NO_DISPONIBLE: "ENVIVO_NO_DISPONIBLE",
  CLASE_EN_VIVO_NO_INICIADA: "CLASE_EN_VIVO_NO_INICIADA",
  SALA_LLENA: "SALA_LLENA",
  SESION_YA_INICIADA: "SESION_YA_INICIADA",
  SESION_MODIFICADA: "SESION_MODIFICADA",
  SESION_NO_ENCONTRADA: "SESION_NO_ENCONTRADA",
  SIN_ACCESO_A_LA_SALA: "SIN_ACCESO_A_LA_SALA",
  GRABACION_NO_ENCONTRADA: "GRABACION_NO_ENCONTRADA",
  GRABACION_NO_DISPONIBLE: "GRABACION_NO_DISPONIBLE",
  VINCULO_A_SI_MISMA: "VINCULO_A_SI_MISMA",
  VINCULO_EN_CADENA: "VINCULO_EN_CADENA",
  VINCULO_NO_ENCONTRADO: "VINCULO_NO_ENCONTRADO",
  CLASE_DE_ORIGEN_NO_ENCONTRADA: "CLASE_DE_ORIGEN_NO_ENCONTRADA",
  CLASE_DE_ORIGEN_ARCHIVADA: "CLASE_DE_ORIGEN_ARCHIVADA",
  SERIE_MODIFICADA: "SERIE_MODIFICADA",
  SESION_SIN_SERIE: "SESION_SIN_SERIE",
  SESION_TERMINADA: "SESION_TERMINADA",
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
export type SalaIdParam = z.infer<typeof salaIdParamSchema>
export type Invitados = z.infer<typeof invitadosSchema>
export type CrearSala = z.infer<typeof crearSalaSchema>
export type EditarSala = z.infer<typeof editarSalaSchema>
export type RolDeInvitado = z.infer<typeof rolDeInvitadoSchema>
export type Sala = z.infer<typeof salaSchema>
export type SalaRespuesta = z.infer<typeof salaRespuestaSchema>
export type ListaDeSalasConsulta = z.infer<typeof listaDeSalasConsultaSchema>
export type ListaDeSalasRespuesta = z.infer<typeof listaDeSalasRespuestaSchema>
export type ProximaClaseEnVivo = z.infer<typeof proximaClaseEnVivoSchema>
export type ProximasRespuesta = z.infer<typeof proximasRespuestaSchema>
export type GrabacionIdParam = z.infer<typeof grabacionIdParamSchema>
export type ListaDeGrabacionesConsulta = z.infer<typeof listaDeGrabacionesConsultaSchema>
export type GrabacionDeClase = z.infer<typeof grabacionDeClaseSchema>
export type ListaDeGrabacionesDeClaseRespuesta = z.infer<
  typeof listaDeGrabacionesDeClaseRespuestaSchema
>
export type ReproduccionDeGrabacion = z.infer<typeof reproduccionDeGrabacionSchema>
export type ReproduccionDeGrabacionRespuesta = z.infer<
  typeof reproduccionDeGrabacionRespuestaSchema
>
export type AntiguedadDeGrabaciones = z.infer<typeof antiguedadDeGrabacionesSchema>
export type ListaDeGrabacionesAdminConsulta = z.infer<typeof listaDeGrabacionesAdminConsultaSchema>
export type OrigenDeGrabacion = z.infer<typeof origenDeGrabacionSchema>
export type GrabacionAdmin = z.infer<typeof grabacionAdminSchema>
export type ListaDeGrabacionesAdminRespuesta = z.infer<
  typeof listaDeGrabacionesAdminRespuestaSchema
>
export type ConfirmarBorradoGrabacion = z.infer<typeof confirmarBorradoGrabacionSchema>
export type VinculoCuerpo = z.infer<typeof vinculoCuerpoSchema>
export type ListaDeVinculosConsulta = z.infer<typeof listaDeVinculosConsultaSchema>
export type ClaseDelVinculo = z.infer<typeof claseDelVinculoSchema>
export type Vinculo = z.infer<typeof vinculoSchema>
export type VinculoRespuesta = z.infer<typeof vinculoRespuestaSchema>
export type ListaDeVinculosRespuesta = z.infer<typeof listaDeVinculosRespuestaSchema>
export type ProgramarSerie = z.infer<typeof programarSerieSchema>
export type EditarSiguientes = z.infer<typeof editarSiguientesSchema>
export type SerieDeLaSesion = z.infer<typeof serieDeLaSesionSchema>
export type SerieProgramadaRespuesta = z.infer<typeof serieProgramadaRespuestaSchema>
export type SiguientesEditadasRespuesta = z.infer<typeof siguientesEditadasRespuestaSchema>
export type SiguientesCanceladasRespuesta = z.infer<typeof siguientesCanceladasRespuestaSchema>
