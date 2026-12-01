import { z } from "zod"

import { adjuntoSchema, MAXIMO_ADJUNTOS_POR_PUBLICACION } from "./archivos.js"
import { paginacionSchema } from "./enlaces-registro.js"

// Código de invitación (S-03): 7 caracteres de un alfabeto sin I, O, 0 ni 1 (32 símbolos, unos
// 3.4 × 10¹⁰ códigos posibles). codigoDesdeBytes (core/clases/codigo.ts) usa este mismo alfabeto.
export const ALFABETO_CODIGO_CLASE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
export const LONGITUD_CODIGO_CLASE = 7

// Al escribirlo, se aceptan minúsculas y una lista cerrada y explícita de separadores (S-03): nada
// de \s, que de JavaScript incluye separadores Unicode y, por herencia histórica, U+FEFF (el BOM),
// que quedaría fuera del código en lugar de rechazarse (ronda 1 del tester, T-04).
//
// Arbitraje del manager sobre S-03 (ronda 2 del tester, T-15: la corrección de T-04 dejaba fuera
// espacios y guiones visibles que un correo, un procesador de texto o un teclado móvil insertan al
// copiar o escribir el código). Espacios: el espacio y el tabulador ASCII, el espacio no separable
// (U+00A0, el que insertan correos y procesadores de texto), el espacio de cifra (U+2007), el
// espacio fino no separable (U+202F) y el espacio ideográfico (U+3000). Guiones: el guion ASCII,
// U+2010 (guion) y U+2011 (guion no separable). No se incluyen las rayas U+2012 a U+2015 (en
// español, "guion" y "raya" son cosas distintas) ni ningún otro separador o carácter de formato:
// U+FEFF y U+200B (los invisibles de T-04) siguen sin ser separadores y, por lo tanto, se rechazan
// en el regex final del esquema si sobreviven a este reemplazo.
const SEPARADORES_CODIGO_CLASE = /[ \t\-\u00a0\u2007\u202f\u3000\u2010\u2011]/g

// Solo pasa a mayúscula las letras ASCII a-z: String.prototype.toUpperCase() es consciente de
// Unicode y pliega o expande caracteres (ß → SS, ſ → S, la ligadura ﬀ → FF), lo que cambia la
// longitud del código o lo confunde con letras del alfabeto que nadie escribió (T-04). Cualquier
// carácter fuera de a-z pasa intacto, así que el regex final del esquema lo rechaza.
const aMayusculasSoloAscii = (texto: string): string =>
  Array.from(texto, (caracter) => {
    const punto = caracter.codePointAt(0) ?? 0
    return punto >= 0x61 && punto <= 0x7a ? String.fromCharCode(punto - 32) : caracter
  }).join("")

export const normalizarCodigoDeClase = (texto: string): string =>
  aMayusculasSoloAscii(texto.replace(SEPARADORES_CODIGO_CLASE, ""))

export const codigoInvitacionSchema = z
  .string({ error: "Escribe el código de la clase" })
  .max(40, "Escribe el código de la clase")
  .transform(normalizarCodigoDeClase)
  .pipe(z.string().regex(/^[A-HJ-NP-Z2-9]{7}$/, "Escribe los 7 caracteres del código"))

// Caracteres de control (\p{Cc}) y los inversores de dirección (U+202A a U+202E, U+2066 a
// U+2069): un nombre o un texto largo con ellos podría alterar cómo se lee en la interfaz.
const CARACTERES_DE_CONTROL = /[\p{Cc}]/u
const INVERSORES_DE_DIRECCION = /[\u202A-\u202E\u2066-\u2069]/u

// T-16 (ronda 2 del tester): U+2028 (separador de línea, Zl) y U+2029 (separador de párrafo, Zp)
// son saltos obligatorios según UAX #14, igual que \r y \n; "una sola línea" (S-02) los cubre a
// los cuatro.
const SEPARADORES_DE_LINEA_UNICODE = /[\r\n\u2028\u2029]/

// Regla única de contenido visible (CLASES-c, §D-C4). Un carácter visible es un punto de código de
// letra, número, puntuación o símbolo que no se ve vacío: no es ignorable por defecto (rellenos
// Hangul, selectores de variante…), ni el patrón Braille en blanco U+2800, ni la cabeza de nota nula
// U+1D159. Es la misma definición de nombreSchema de personas (auth.ts, T-11 y T-13), que conserva
// su copia privada porque ese archivo no se toca en este encargo. Los espacios, las marcas
// combinantes y los caracteres de formato (U+200B, U+200D, U+FE0F…) se admiten pero no cuentan:
// forman parte de emojis y de otros alfabetos, así que rechazarlos rompería textos válidos.
const CARACTER_VISIBLE = /[\p{L}\p{N}\p{P}\p{S}]/u
export const CARACTER_QUE_SE_VE_VACIO = /[\p{Default_Ignorable_Code_Point}\u2800\u{1D159}]/u

// Normaliza un texto largo (descripción de clase, publicación o comentario) antes de validarlo y
// guardarlo: CRLF y CR pasan a LF y se recorta en los extremos, sin tocar el interior (§D-C4). Vive
// aquí para que el servidor y los formularios apliquen la misma regla (T-31).
export const normalizarTextoLargo = (texto: string): string =>
  texto.replace(/\r\n|\r/g, "\n").trim()

// Se cuenta por punto de código (Array.from), no por unidades de UTF-16 ni por grafemas.
export const contarCaracteresVisibles = (texto: string): number =>
  Array.from(texto).filter(
    (caracter) => CARACTER_VISIBLE.test(caracter) && !CARACTER_QUE_SE_VE_VACIO.test(caracter),
  ).length

export const MINIMO_VISIBLES_NOMBRE_CLASE = 2
export const MINIMO_VISIBLES_TEXTO = 1

export const nombreClaseSchema = z
  .string({ error: "Escribe el nombre de la clase" })
  .trim()
  .min(2, "El nombre debe tener al menos 2 caracteres")
  .max(120, "El nombre no puede tener más de 120 caracteres")
  .refine(
    (texto) => !SEPARADORES_DE_LINEA_UNICODE.test(texto),
    "El nombre debe ser de una sola línea",
  )
  .refine((texto) => !CARACTERES_DE_CONTROL.test(texto), "El nombre tiene caracteres no permitidos")
  .refine(
    (texto) => !INVERSORES_DE_DIRECCION.test(texto),
    "El nombre tiene caracteres no permitidos",
  )
  // Último: sobre el texto ya recortado. Un nombre de caracteres invisibles se ve vacío.
  .refine(
    (texto) => contarCaracteresVisibles(texto) >= MINIMO_VISIBLES_NOMBRE_CLASE,
    "El nombre debe tener al menos 2 caracteres",
  )

// Un carácter de control (\p{Cc}) que no sea salto de línea ni tabulador: recorre el texto en
// puntos de código completos, sin una clase de caracteres con rangos de control literales
// (ESLint no-control-regex la marcaría, aunque estén escapados).
const tieneControlNoPermitido = (texto: string): boolean =>
  Array.from(texto).some(
    (caracter) => /\p{Cc}/u.test(caracter) && caracter !== "\n" && caracter !== "\t",
  )

// Permite \n y \t (varias líneas); prohíbe los demás caracteres de control C0/C1 y los inversores
// de dirección; admite el unificador de emoji (U+200D). Usado por descripcionClaseSchema (a) y,
// en CLASES-c, por el texto de publicaciones y comentarios.
const textoLargoCon = (max: number, tipo: z.ZodString) =>
  tipo
    .max(max, `No puede tener más de ${max} caracteres`)
    .refine((texto) => !tieneControlNoPermitido(texto), "El texto tiene caracteres no permitidos")
    .refine(
      (texto) => !INVERSORES_DE_DIRECCION.test(texto),
      "El texto tiene caracteres no permitidos",
    )

export const textoLargoSchema = (max: number) => textoLargoCon(max, z.string())

// Texto obligatorio de CLASES-c (título del material, anuncio y comentario): textoLargoSchema más
// al menos un carácter visible (§D-C4). `mensaje` es el del campo vacío y también el error de tipo
// (campo ausente o que no es texto), para que responda en español (N-C3).
export const textoConContenidoSchema = (max: number, mensaje: string) =>
  textoLargoCon(max, z.string({ error: mensaje })).refine(
    (texto) => contarCaracteresVisibles(texto) >= MINIMO_VISIBLES_TEXTO,
    mensaje,
  )

// TAREAS-01 (S-05): nombres de tema y de categoría y título de tarea: texto con contenido visible y
// de una sola línea (el mismo criterio que nombreClaseSchema, que rechaza \r, \n, U+2028 y U+2029).
export const textoDeUnaLineaSchema = (max: number, mensaje: string) =>
  textoConContenidoSchema(max, mensaje).refine(
    (texto) => !SEPARADORES_DE_LINEA_UNICODE.test(texto),
    "Debe ser de una sola línea",
  )

// Una descripción vacía después de trim se guarda como null (S-02).
export const descripcionClaseSchema = z
  .string({ error: "La descripción debe ser texto" })
  .trim()
  .transform((texto) => (texto.length === 0 ? undefined : texto))
  .pipe(textoLargoSchema(2000).optional())
  .optional()

export const crearClaseSchema = z.object({
  nombre: nombreClaseSchema,
  descripcion: descripcionClaseSchema,
})

export const editarClaseSchema = crearClaseSchema

// CLASES-02 (§D-2A1): una clase tiene de uno a dos maestros, los asigna solo el administrador.
export const MAXIMO_MAESTROS_POR_CLASE = 2

// Los ids se comparan en minúsculas: un UUID es el mismo en mayúsculas y en minúsculas, y dos
// escrituras del mismo maestro chocarían con la llave primaria de maestros_de_clase.
export const maestroIdsSchema = z
  .array(z.uuid("maestroId: debe ser un identificador válido"), {
    error: "Elige al menos un maestro",
  })
  .min(1, "Elige al menos un maestro")
  .max(MAXIMO_MAESTROS_POR_CLASE, "Una clase puede tener hasta 2 maestros")
  .refine((ids) => new Set(ids.map((id) => id.toLowerCase())).size === ids.length, {
    error: "No repitas un maestro",
  })
  .transform((ids) => ids.map((id) => id.toLowerCase()))

export const crearClaseAdminSchema = crearClaseSchema.extend({ maestroIds: maestroIdsSchema })

// ADMIN-01b (§D-5, S-08): duplicar pide el nombre de la copia (editable) y de uno a dos maestros; la
// descripción se copia tal cual de la original.
export const duplicarClaseSchema = z.object({
  nombre: nombreClaseSchema,
  maestroIds: maestroIdsSchema,
})

// ADMIN-01b (§D-4, S-06): lo que se pierde al borrar definitivamente una clase archivada.
export const conteoDeBorradoRespuestaSchema = z.object({
  alumnos: z.number().int().min(0),
  actividades: z.number().int().min(0),
  entregas: z.number().int().min(0),
  calificaciones: z.number().int().min(0),
  archivos: z.number().int().min(0),
  // ENVIVO-01e (DH-10 a): las grabaciones de la clase que el borrado vuelve lápida (ninguna otra
  // clase las muestra) y las que se conservan (otra clase también las muestra).
  grabacionesQueSeBorran: z.number().int().min(0),
  grabacionesQueSeConservan: z.number().int().min(0),
})

// ADMIN-01b (§D-4): sin `confirmar`, el borrado responde 409 CONFIRMACION_REQUERIDA; con otro valor,
// 400 VALIDACION.
export const CONFIRMAR_BORRADO_DE_CLASE = "borrar"

export const confirmarBorradoClaseSchema = z.object({
  confirmar: z.literal(CONFIRMAR_BORRADO_DE_CLASE, { error: "no es válido" }).optional(),
})

export const asignarMaestroSchema = z.object({
  maestroId: z.uuid("maestroId: debe ser un identificador válido"),
})

export const maestroIdParamSchema = z.object({
  maestroId: z.uuid("maestroId: debe ser un identificador válido"),
})

export const unirseSchema = z.object({ codigo: codigoInvitacionSchema })

export const claseIdParamSchema = z.object({
  claseId: z.uuid("claseId: debe ser un identificador válido"),
})

// ADMIN-01e (S-16, P-01 a′): `cuentaDesactivada` solo viene en un maestro dado de baja (siempre
// `true`); un maestro activo no lleva la clave, así que las respuestas de hoy no cambian de forma.
const marcaDeCuentaDesactivada = { cuentaDesactivada: z.literal(true).optional() }

export const maestroDeClaseSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  ...marcaDeCuentaDesactivada,
})

// Sin codigoInvitacion (solo lo ven los maestros de la clase y el admin por GET/POST …/codigo, con
// no-store). `maestro` (el principal, `maestros[0]`) es un campo de compatibilidad (P-06 de
// CLASES-02): se retira con clases.maestro_id.
export const claseDetalleSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  maestro: maestroDeClaseSchema,
  maestros: z.array(maestroDeClaseSchema).min(1).max(MAXIMO_MAESTROS_POR_CLASE),
  // ADMIN-01a (S-14, DH-08): el backend nuevo siempre lo manda (null en una activa). Opcional para
  // que un frontend lea "ausente" como activa, que es lo que significa con un backend anterior.
  archivadaEn: z.iso.datetime().nullable().optional(),
})

export const claseInscritaSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  // Compatibilidad (P-06 de CLASES-02): el primer maestro de `maestros`.
  maestro: z.object({ nombre: z.string() }),
  maestros: z
    .array(z.object({ nombre: z.string() }))
    .min(1)
    .max(MAXIMO_MAESTROS_POR_CLASE),
})

export const claseImpartidaSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  alumnos: z.number().int().min(0),
})

export const listaClasesInscritasRespuestaSchema = z.object({
  clases: z.array(claseInscritaSchema),
  total: z.number().int().min(0),
  siguienteCursor: z.uuid().nullable(),
})

export const listaClasesImpartidasRespuestaSchema = z.object({
  clases: z.array(claseImpartidaSchema),
  total: z.number().int().min(0),
  siguienteCursor: z.uuid().nullable(),
})

export const unirseRespuestaSchema = z.object({
  clase: z.object({ id: z.uuid(), nombre: z.string() }),
  yaEstabas: z.boolean(),
})

export const codigoClaseRespuestaSchema = z.object({ codigo: z.string() })

export const claseRespuestaSchema = z.object({ clase: claseDetalleSchema })

// CLASES-02 (§D-2A3). Lista institucional del administrador.
export const claseAdminSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  maestros: z.array(maestroDeClaseSchema).min(1).max(MAXIMO_MAESTROS_POR_CLASE),
  alumnos: z.number().int().min(0),
  creadoEn: z.iso.datetime(),
  // ADMIN-01a (S-14): como en claseDetalleSchema.
  archivadaEn: z.iso.datetime().nullable().optional(),
})

export const listaClasesAdminRespuestaSchema = z.object({
  clases: z.array(claseAdminSchema),
  total: z.number().int().min(0),
  siguienteCursor: z.uuid().nullable(),
  // ADMIN-01a, Enmienda 5: solo con `estado=archivadas` y página siguiente; si no, null. Opcional
  // (como S-14) para un backend anterior al despliegue.
  siguienteCursorArchivadaEn: z.iso.datetime().nullable().optional(),
})

// ADMIN-01a (§D-2, DH-11). Sin `estado`, la lista del administrador trae todas las clases, como
// antes; con él, solo las activas o solo las archivadas.
export const estadoDeClasesSchema = z.enum(["activas", "archivadas"])

// ADMIN-01a, Enmienda 5 (§D-2, T-02): con `estado=archivadas`, la página siguiente se pide con la
// posición del cursor (`cursorArchivadaEn`, el `siguienteCursorArchivadaEn` recibido). Se compara
// como texto en el servidor; sin formato ni mensaje propio aquí.
export const listaClasesAdminConsultaSchema = paginacionSchema.extend({
  estado: estadoDeClasesSchema.optional(),
  cursorArchivadaEn: z.string().optional(),
})

// ADMIN-01a (§D-2, DH-02). Las clases archivadas del alumno o del maestro que las pide, de la
// archivada más recientemente a la más antigua. Sin estado de pago, restricción, correo ni versión.
export const claseAnteriorSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  maestros: z
    .array(z.object({ nombre: z.string() }))
    .min(1)
    .max(MAXIMO_MAESTROS_POR_CLASE),
  archivadaEn: z.iso.datetime(),
})

// ADMIN-01a, Enmienda 5 (§D-2, T-02): la página siguiente se pide con el cursor y su posición.
export const listaClasesAnterioresConsultaSchema = paginacionSchema.extend({
  cursorArchivadaEn: z.string().optional(),
})

export const listaClasesAnterioresRespuestaSchema = z.object({
  clases: z.array(claseAnteriorSchema),
  total: z.number().int().min(0),
  siguienteCursor: z.uuid().nullable(),
  // El archivadaEn de la última clase de la página cuando hay siguiente; null si no.
  siguienteCursorArchivadaEn: z.iso.datetime().nullable(),
})

export const maestrosDeClaseRespuestaSchema = z.object({
  maestros: z.array(maestroDeClaseSchema).min(1).max(MAXIMO_MAESTROS_POR_CLASE),
})

// El correo completo de un maestro solo lo ve el administrador (S-06).
export const candidatoMaestroSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  email: z.string(),
})

export const candidatosMaestroRespuestaSchema = z.object({
  candidatos: z.array(candidatoMaestroSchema),
  hayMas: z.boolean(),
})

// paginacionSchema se reutiliza desde enlaces-registro.ts, sin moverlo (§D-A3).
export { paginacionSchema }

// CLASES-b (§D-B1). El roster y las personas paginan de 50 en 50 por defecto (hasta 100); el resto
// de las listas sigue con paginacionSchema (20 por defecto).
export const paginacionRosterSchema = paginacionSchema.extend({
  limite: z.coerce.number().int().min(1).max(100).optional().default(50),
})

export const estadoPagoSchema = z.enum(["al_corriente", "deudor"])

// Lo que ve un compañero: nombre y nada más (RN-02, S-09). Sin correo, estado de pago ni restricción.
export const personaDeClaseSchema = z.object({ id: z.uuid(), nombre: z.string() })

// CLASES-02b (RF-19, §D-2B4): "Personas" lleva el correo completo de los maestros y de los
// compañeros, y nunca el estado de pago ni la restricción de acceso.
export const personaConCorreoSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  email: z.string(),
})

export const personasRespuestaSchema = z.object({
  // Compatibilidad (P-06 de CLASES-02): el primer maestro de `maestros`.
  maestro: personaConCorreoSchema,
  maestros: z
    .array(personaConCorreoSchema.extend(marcaDeCuentaDesactivada))
    .min(1)
    .max(MAXIMO_MAESTROS_POR_CLASE),
  alumnos: z.array(personaConCorreoSchema),
  totalAlumnos: z.number().int().min(0),
  siguienteCursor: z.uuid().nullable(),
})

// Roster de los maestros de la clase y del admin (S-10): el único lugar donde salen el correo completo y los datos de pago.
export const alumnoDeClaseSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  email: z.string(),
  estadoPago: estadoPagoSchema,
  accesoRestringido: z.boolean(),
  origen: z.enum(["codigo", "manual"]),
  inscritoEn: z.iso.datetime(),
})

export const listaAlumnosRespuestaSchema = z.object({
  alumnos: z.array(alumnoDeClaseSchema),
  total: z.number().int().min(0),
  siguienteCursor: z.uuid().nullable(),
})

// T-20 (ronda 1 de CLASES-b): S-11 pide de 3 a 120 caracteres DESPUÉS de normalizar (quitar
// acentos, minúsculas y espacios juntos), igual que core/ (prepararTerminoDeBusqueda) y el
// frontend (terminoDeBusquedaValido). Medir el texto crudo rechazaba términos válidos (hangul: "각"
// son 3 puntos de código al descomponerlo) y rechazaba "abc" seguido de espacios de sobra.
// Única definición de la normalización del término de búsqueda (T-24): core/ (prepararTerminoDeBusqueda)
// y el frontend (terminoDeBusquedaValido) la importan de aquí. Es la misma que aplica core/auth a
// nombre_busqueda (normalizarParaBusqueda): el término y el nombre guardado se comparan normalizados.
export const normalizarTerminoDeBusqueda = (texto: string): string =>
  texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim()

export const LONGITUD_MINIMA_BUSQUEDA = 3
export const LONGITUD_MAXIMA_BUSQUEDA = 120
// Tope del texto crudo, solo para no procesar entradas absurdas.
export const LONGITUD_MAXIMA_BUSQUEDA_CRUDA = 1000

// Cómo queda un término frente a S-11: "largo" (más de 120 normalizados, o más de 1000 en crudo),
// "corto" (menos de 3 normalizados) o "valido". El frontend decide con esto si pregunta, y el
// esquema de abajo es el mismo criterio del lado del servidor.
export const estadoDeTerminoDeBusqueda = (texto: string): "valido" | "corto" | "largo" => {
  if (Array.from(texto).length > LONGITUD_MAXIMA_BUSQUEDA_CRUDA) return "largo"
  const normalizado = Array.from(normalizarTerminoDeBusqueda(texto)).length
  if (normalizado > LONGITUD_MAXIMA_BUSQUEDA) return "largo"
  if (normalizado < LONGITUD_MINIMA_BUSQUEDA) return "corto"
  return "valido"
}

// q: máximo de 120 puntos de código normalizados. Con menos de 3 en el texto crudo Y en el
// normalizado es VALIDACION ("ab", ""); un texto crudo largo que normaliza a menos de 3 ("  ab  ")
// lo responde core/ como 400 BUSQUEDA_MUY_CORTA.
export const busquedaCandidatosSchema = z.object({
  q: z.string({ error: "Escribe al menos 3 letras" }).superRefine((texto, contexto) => {
    const crudo = Array.from(texto).length
    const normalizado = Array.from(normalizarTerminoDeBusqueda(texto)).length
    if (crudo > LONGITUD_MAXIMA_BUSQUEDA_CRUDA || normalizado > LONGITUD_MAXIMA_BUSQUEDA) {
      contexto.addIssue({
        code: "custom",
        message: "La búsqueda no puede tener más de 120 caracteres",
      })
      return
    }
    if (Math.max(crudo, normalizado) < LONGITUD_MINIMA_BUSQUEDA) {
      contexto.addIssue({ code: "custom", message: "Escribe al menos 3 letras" })
    }
  }),
  limite: z.coerce.number().int().min(1).max(50).optional().default(20),
})

// Sin ningún campo con el correo completo (P-05 f): solo el enmascarado.
export const candidatoSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  correoEnmascarado: z.string(),
  yaInscrito: z.boolean(),
})

export const candidatosRespuestaSchema = z.object({
  candidatos: z.array(candidatoSchema),
  hayMas: z.boolean(),
})

export const agregarAlumnoSchema = z.object({
  alumnoId: z.uuid("alumnoId: debe ser un identificador válido"),
})

// Sin estadoPago, accesoRestringido ni correo (M-01).
export const agregarAlumnoRespuestaSchema = z.object({
  alumno: personaDeClaseSchema,
  yaEstaba: z.boolean(),
})

export const alumnoIdParamSchema = z.object({
  alumnoId: z.uuid("alumnoId: debe ser un identificador válido"),
})

// CLASES-c (§D-C2, §D-C4). El muro: anuncios y materiales con comentarios.
export const tipoPublicacionSchema = z.enum(["anuncio", "material"])

const MENSAJE_TIPO_PUBLICACION = "Elige si es un anuncio o un material"
const MENSAJE_DESCRIPCION_MATERIAL = "La descripción debe ser texto"

// CLASES-d (§D-D4, C-22): hasta 5 ids sin repetidos; sin ids, []. CLASES-03a (T-04): los repetidos se
// comparan en minúsculas, porque un UUID es el mismo en mayúsculas y en minúsculas. El frontend los manda siempre.
export const archivoIdsSchema = z
  .array(z.uuid({ error: "Un archivo adjunto no es válido" }), {
    error: "Los archivos adjuntos deben ser una lista",
  })
  .max(MAXIMO_ADJUNTOS_POR_PUBLICACION, {
    error: `Puedes adjuntar hasta ${MAXIMO_ADJUNTOS_POR_PUBLICACION} archivos`,
  })
  .refine((ids) => new Set(ids.map((id) => id.toLowerCase())).size === ids.length, {
    error: "No repitas un archivo adjunto",
  })
  .default([])

export const crearPublicacionSchema = z.discriminatedUnion(
  "tipo",
  [
    z.object({
      tipo: z.literal("anuncio"),
      texto: textoConContenidoSchema(5000, "Escribe el anuncio"),
      archivoIds: archivoIdsSchema,
    }),
    z.object({
      tipo: z.literal("material"),
      titulo: textoConContenidoSchema(200, "Escribe el título del material"),
      texto: textoLargoCon(5000, z.string({ error: MENSAJE_DESCRIPCION_MATERIAL })).optional(),
      archivoIds: archivoIdsSchema,
      // TAREAS-01 (Enmienda 1, M-01): sin .default. Ausente o null es "Sin tema" (el handler hace
      // ?? null) y un cuerpo sin la clave sale de safeParse igual que antes.
      temaId: z.uuid("temaId: debe ser un identificador válido").nullable().optional(),
    }),
  ],
  { error: MENSAJE_TIPO_PUBLICACION },
)

export const crearComentarioSchema = z.object({
  texto: textoConContenidoSchema(1000, "Escribe tu comentario"),
})

// CLASES-02b (§D-2B1): lo que publica el administrador sale firmado con este texto y
// `administracion: true`; el rol nunca sale. El id es el real de la cuenta (P-11).
export const FIRMA_ADMINISTRACION = "Administración"

export const autorDelMuroSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  administracion: z.boolean(),
})

// TAREAS-01b (§D-6): lo que el muro puede devolver; tipoPublicacionSchema sigue siendo lo que se puede
// publicar (anuncio o material): una tarea solo nace por su propia ruta.
export const tipoDeElementoDelMuroSchema = z.enum(["anuncio", "material", "tarea"])

export const resumenDeTareaSchema = z.object({
  fechaLimite: z.iso.datetime(),
  puntos: z.number().int().min(1).max(1000),
})

export const publicacionSchema = z.object({
  id: z.uuid(),
  tipo: tipoDeElementoDelMuroSchema,
  titulo: z.string().nullable(),
  texto: z.string(),
  autor: autorDelMuroSchema,
  creadoEn: z.iso.datetime(),
  comentarios: z.number().int().min(0),
  // C-21: obligatorio, sin .default ni .optional; una publicación sin archivos lleva [].
  adjuntos: z.array(adjuntoSchema),
  // CLASES-02b (§D-2B2): lo decide el servidor con core/autoria.ts; la interfaz solo lo lee.
  puedeBorrar: z.boolean(),
  // TAREAS-01b (C-5): obligatoria, sin .default ni .optional; null en anuncios y materiales.
  tarea: resumenDeTareaSchema.nullable(),
})

export const publicacionRespuestaSchema = z.object({ publicacion: publicacionSchema })

export const listaPublicacionesRespuestaSchema = z.object({
  publicaciones: z.array(publicacionSchema),
  siguienteCursor: z.uuid().nullable(),
})

// CLASES-03a (§D-3.2, DH-02 b): "Avisos" pide solo anuncios. Opcional para que la lista de hoy no
// cambie; otro valor o el parámetro repetido (llega como arreglo) responden 400.
export const avisosQuerySchema = paginacionSchema.extend({
  tipo: z.literal("anuncio", { error: "tipo: no es válido" }).optional(),
})

export const comentarioSchema = z.object({
  id: z.uuid(),
  texto: z.string(),
  autor: autorDelMuroSchema,
  creadoEn: z.iso.datetime(),
  propio: z.boolean(),
  puedeBorrar: z.boolean(),
})

export const comentarioRespuestaSchema = z.object({ comentario: comentarioSchema })

export const listaComentariosRespuestaSchema = z.object({
  comentarios: z.array(comentarioSchema),
  siguienteCursor: z.uuid().nullable(),
})

export const publicacionIdParamSchema = z.object({
  publicacionId: z.uuid("publicacionId: debe ser un identificador válido"),
})

export const publicacionYComentarioParamSchema = publicacionIdParamSchema.extend({
  comentarioId: z.uuid("comentarioId: debe ser un identificador válido"),
})

export const comentarioIdParamSchema = z.object({
  comentarioId: z.uuid("comentarioId: debe ser un identificador válido"),
})

export const CODIGOS_CLASES = {
  SIN_ACCESO_A_LA_CLASE: "SIN_ACCESO_A_LA_CLASE",
  CODIGO_INVALIDO: "CODIGO_INVALIDO",
  ALUMNO_NO_ENCONTRADO: "ALUMNO_NO_ENCONTRADO",
  PUBLICACION_NO_ENCONTRADA: "PUBLICACION_NO_ENCONTRADA",
  COMENTARIO_NO_ENCONTRADO: "COMENTARIO_NO_ENCONTRADO",
  BUSQUEDA_MUY_CORTA: "BUSQUEDA_MUY_CORTA",
  BORRADO_NO_PERMITIDO: "BORRADO_NO_PERMITIDO",
  MAESTRO_NO_ENCONTRADO: "MAESTRO_NO_ENCONTRADO",
  TOPE_DE_MAESTROS: "TOPE_DE_MAESTROS",
  CLASE_SIN_MAESTRO: "CLASE_SIN_MAESTRO",
} as const

export type CodigoClases = (typeof CODIGOS_CLASES)[keyof typeof CODIGOS_CLASES]
export type CrearClase = z.infer<typeof crearClaseSchema>
export type EditarClase = z.infer<typeof editarClaseSchema>
export type CrearClaseAdmin = z.infer<typeof crearClaseAdminSchema>
export type DuplicarClase = z.infer<typeof duplicarClaseSchema>
export type ConteoDeBorradoRespuesta = z.infer<typeof conteoDeBorradoRespuestaSchema>
export type ConfirmarBorradoClase = z.infer<typeof confirmarBorradoClaseSchema>
export type AsignarMaestro = z.infer<typeof asignarMaestroSchema>
export type MaestroIdParam = z.infer<typeof maestroIdParamSchema>
export type Unirse = z.infer<typeof unirseSchema>
export type ClaseIdParam = z.infer<typeof claseIdParamSchema>
export type ClaseDetalle = z.infer<typeof claseDetalleSchema>
export type ClaseInscrita = z.infer<typeof claseInscritaSchema>
export type ClaseImpartida = z.infer<typeof claseImpartidaSchema>
export type ListaClasesInscritasRespuesta = z.infer<typeof listaClasesInscritasRespuestaSchema>
export type ListaClasesImpartidasRespuesta = z.infer<typeof listaClasesImpartidasRespuestaSchema>
export type UnirseRespuesta = z.infer<typeof unirseRespuestaSchema>
export type CodigoClaseRespuesta = z.infer<typeof codigoClaseRespuestaSchema>
export type ClaseRespuesta = z.infer<typeof claseRespuestaSchema>
export type ClaseAdmin = z.infer<typeof claseAdminSchema>
export type ListaClasesAdminRespuesta = z.infer<typeof listaClasesAdminRespuestaSchema>
export type EstadoDeClases = z.infer<typeof estadoDeClasesSchema>
export type ListaClasesAdminConsulta = z.infer<typeof listaClasesAdminConsultaSchema>
export type ClaseAnterior = z.infer<typeof claseAnteriorSchema>
export type ListaClasesAnterioresConsulta = z.infer<typeof listaClasesAnterioresConsultaSchema>
export type ListaClasesAnterioresRespuesta = z.infer<typeof listaClasesAnterioresRespuestaSchema>
export type MaestrosDeClaseRespuesta = z.infer<typeof maestrosDeClaseRespuestaSchema>
export type CandidatoMaestro = z.infer<typeof candidatoMaestroSchema>
export type CandidatosMaestroRespuesta = z.infer<typeof candidatosMaestroRespuestaSchema>
export type PaginacionRoster = z.infer<typeof paginacionRosterSchema>
export type EstadoPagoAlumno = z.infer<typeof estadoPagoSchema>
export type PersonaDeClase = z.infer<typeof personaDeClaseSchema>
export type PersonaConCorreo = z.infer<typeof personaConCorreoSchema>
export type PersonasRespuesta = z.infer<typeof personasRespuestaSchema>
export type AlumnoDeClase = z.infer<typeof alumnoDeClaseSchema>
export type ListaAlumnosRespuesta = z.infer<typeof listaAlumnosRespuestaSchema>
export type BusquedaCandidatos = z.infer<typeof busquedaCandidatosSchema>
export type Candidato = z.infer<typeof candidatoSchema>
export type CandidatosRespuesta = z.infer<typeof candidatosRespuestaSchema>
export type AgregarAlumno = z.infer<typeof agregarAlumnoSchema>
export type AgregarAlumnoRespuesta = z.infer<typeof agregarAlumnoRespuestaSchema>
export type AlumnoIdParam = z.infer<typeof alumnoIdParamSchema>
export type TipoPublicacion = z.infer<typeof tipoPublicacionSchema>
export type TipoDeElementoDelMuro = z.infer<typeof tipoDeElementoDelMuroSchema>
export type ResumenDeTarea = z.infer<typeof resumenDeTareaSchema>
export type CrearPublicacion = z.infer<typeof crearPublicacionSchema>
export type CrearComentario = z.infer<typeof crearComentarioSchema>
export type Publicacion = z.infer<typeof publicacionSchema>
export type PublicacionRespuesta = z.infer<typeof publicacionRespuestaSchema>
export type ListaPublicacionesRespuesta = z.infer<typeof listaPublicacionesRespuestaSchema>
export type AvisosQuery = z.infer<typeof avisosQuerySchema>
export type Comentario = z.infer<typeof comentarioSchema>
export type ComentarioRespuesta = z.infer<typeof comentarioRespuestaSchema>
export type ListaComentariosRespuesta = z.infer<typeof listaComentariosRespuestaSchema>
export type PublicacionIdParam = z.infer<typeof publicacionIdParamSchema>
export type PublicacionYComentarioParam = z.infer<typeof publicacionYComentarioParamSchema>
export type ComentarioIdParam = z.infer<typeof comentarioIdParamSchema>
