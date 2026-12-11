import { randomUUID } from "node:crypto"

import type { Rol } from "@campus/shared"

import { puedeBorrar, puedeBorrarTarea, type ParticipanteDeAutoria } from "../../core/autoria.js"
import { vinculadasSinTomar } from "../../core/envivo/grabaciones.js"
import {
  errorPublicacionSinConverger,
  INTENTOS_AL_PUBLICAR,
  planDeCopiasDeRecurso,
  vinculadasQueReciben,
} from "../../core/envivo/recursos-compartidos.js"
import { AppError } from "../../core/errores.js"
import { paginar } from "../../core/paginacion.js"
import { bloqueEfectivo, puedeBorrarRecurso, type Bloque } from "../../core/recursos.js"
import { SELECT_ARCHIVO, VIGENCIA_PENDIENTE_MS, type ArchivoDb } from "./archivos.js"
import {
  enTransaccion,
  ejecutorSqlDe,
  obtenerDb,
  type Ejecutor,
  type EjecutorSql,
} from "./cliente.js"
import type { Prisma } from "./generated/client.js"
import { bloquearTemaParaUsar } from "./referencias.js"

// CLASES-c (§D-C2, §D-C3). El muro de una clase: publicaciones y comentarios. Toda consulta por
// publicación o comentario filtra además por la clase de la ruta: un id de otra clase es "no
// encontrado", sin escribir ni revelar nada.

// El rol del autor se selecciona solo para dos cosas: la firma "Administración" (firmaDelAutor) y
// puedeBorrar (core/autoria.ts). Nunca sale en una respuesta.
export interface AutorDb {
  id: string
  nombre: string
  rol: Rol
}

export interface PublicacionDb {
  id: string
  tipo: "anuncio" | "material" | "tarea"
  titulo: string | null
  texto: string
  autor: AutorDb
  creadoEn: Date
  comentarios: number
  // CLASES-d (C-21): siempre presente; [] si no tiene archivos.
  adjuntos: ArchivoDb[]
  // CLASES-02b (§D-2B2): core/autoria.ts, con el actor de la petición.
  puedeBorrar: boolean
  // TAREAS-01b (§D-6): el resumen de la tarea; null en un anuncio o un material.
  tarea: { fechaLimite: Date; puntos: number } | null
}

export interface ListaPublicacionesDb {
  publicaciones: PublicacionDb[]
  siguienteCursor: string | null
}

export interface ComentarioDb {
  id: string
  texto: string
  autor: AutorDb
  creadoEn: Date
  puedeBorrar: boolean
}

export interface ListaComentariosDb {
  comentarios: ComentarioDb[]
  siguienteCursor: string | null
}

// T-29: mismo código y mensaje que errorCursorInvalido de db/clases.ts y db/inscripciones.ts (cada
// archivo de db lleva el suyo; db/clases.ts no se toca en c). Un cursor borrado, ajeno o inexistente
// responde igual: sin oráculo.
const errorCursorInvalido = (): AppError => new AppError("VALIDACION", "cursor: no es válido", 400)

// §D-2B3: la autoría no cambia nunca, así que leerla y borrar en la misma transacción basta, sin
// candado. Se llama con el actor de la petición; dentro de una ruta con sexto paso, que el maestro
// sea de esa clase ya lo garantizó la cadena.
const errorBorradoNoPermitido = (): AppError =>
  new AppError("BORRADO_NO_PERMITIDO", "No puedes borrar lo que publicó otra persona.", 403)

const errorArchivoInvalido = (): AppError =>
  new AppError(
    "ARCHIVO_INVALIDO",
    "Uno de los archivos no coincide con lo que elegiste. Vuelve a adjuntarlo.",
    400,
  )

const errorTemaNoEncontrado = (): AppError =>
  new AppError("TEMA_NO_ENCONTRADO", "Ese tema ya no existe.", 404)

const SELECT_AUTOR = { select: { id: true, nombre: true, rol: true } } as const

// TAREAS-01b (S-08): el muro ignora el tipo "tarea" donde no aplica: borrar y comentar solo
// encuentran anuncios y materiales (una tarea tiene su propia ruta).
const TIPOS_DEL_MURO = ["anuncio", "material"] as const

// FORO-01a (§D-3.3, §E8.1): la lista sin tipo (la de compatibilidad) trae lo de siempre y nunca un
// foro, que tiene su propia ruta y que el esquema de respuesta del muro no admite.
const TIPOS_DE_LA_LISTA = ["anuncio", "material", "tarea"] as const

// El where de la lista ya excluye el foro: si llegara uno, es un error explícito y no un valor
// inventado (como errorElementoSinTitulo).
const tipoDeLaLista = (tipo: string): PublicacionDb["tipo"] => {
  if (tipo === "anuncio" || tipo === "material" || tipo === "tarea") return tipo
  throw new AppError("ERROR_INTERNO", "La lista del muro trajo un tipo que no admite.", 500)
}

const SELECT_PUBLICACION = {
  id: true,
  tipo: true,
  titulo: true,
  texto: true,
  creadoEn: true,
  autor: SELECT_AUTOR,
} as const

const SELECT_COMENTARIO = {
  id: true,
  texto: true,
  creadoEn: true,
  autor: SELECT_AUTOR,
} as const

export interface DatosDeLaPublicacion {
  id: string
  claseId: string
  autorId: string
  tipo: "anuncio" | "material"
  titulo: string | null
  texto: string
  // TAREAS-01a (§D-2): solo un material lleva tema; el handler pasa null en un anuncio.
  temaId?: string | null
  // CLASES-03a (§D-3.1, M-03): el bloque de un material (el handler lo pasa siempre); null en un
  // anuncio. Opcional para que las llamadas de antes sigan creando, como hoy, sin bloque.
  bloque?: Bloque | null
  archivos?: readonly ArchivoDb[]
}

// ENVIVO-01e2 (§E-01e2.2): las copias que creó la publicación en las vinculadas (sus ids y la clase
// de cada una) y los ids de los archivos copia. Vacías fuera del camino con copias o sin receptoras.
export interface CopiasDeLaPublicacion {
  publicaciones: { id: string; claseId: string }[]
  archivoIds: string[]
}

const sinAccesoALaClase = (): AppError =>
  new AppError("SIN_ACCESO_A_LA_CLASE", "No tienes acceso a esta clase.", 403)

// ENVIVO-01e2 (§E-01e2.2): un intento del camino con copias puede tener que esperar la fila de una
// vinculada que se está borrando; como el registro de grabaciones.
const TIMEOUT_DE_LA_PUBLICACION_CON_COPIAS_MS = 15_000

// Lo de siempre: el tema bloqueado antes de usarlo (referencias.ts; uno de otra clase o ya borrado
// es 404 y no se escribe ni se encola nada), la publicación y la confirmación de sus archivos. El
// UPDATE repite las condiciones por si algo cambió entre la lectura y la escritura (otra publicación
// que reclamó el mismo archivo, o el paso de las 24 h): si no confirma todas, 400. Sin archivos (c)
// no toca la tabla.
const escribirOriginal = async (
  tx: Prisma.TransactionClient,
  {
    id,
    claseId,
    autorId,
    tipo,
    titulo,
    texto,
    temaId = null,
    bloque = null,
    archivos = [],
  }: DatosDeLaPublicacion,
) => {
  if (temaId !== null && !(await bloquearTemaParaUsar(tx, { temaId, claseId }))) {
    throw errorTemaNoEncontrado()
  }
  const creada = await tx.publicacion.create({
    data: { id, claseId, autorId, tipo, titulo, texto, temaId, bloque },
    select: SELECT_PUBLICACION,
  })
  if (archivos.length > 0) {
    const { count } = await tx.archivo.updateMany({
      where: {
        id: { in: archivos.map((archivo) => archivo.id) },
        claseId,
        subidoPor: autorId,
        estado: "pendiente",
        publicacionId: null,
        creadoEn: { gt: new Date(Date.now() - VIGENCIA_PENDIENTE_MS) },
      },
      data: { estado: "confirmado", publicacionId: id },
    })
    if (count !== archivos.length) throw errorArchivoInvalido()
  }
  // El autor es quien crea: puede borrar lo suyo (core/autoria.ts).
  // FORO-01a (§E8.1): el tipo sale del parámetro, ya estrecho; la fila trae el enum completo.
  return {
    ...creada,
    tipo,
    comentarios: 0,
    adjuntos: [...archivos],
    puedeBorrar: puedeBorrar(creada.autor, creada.autor),
    tarea: null,
  } satisfies PublicacionDb
}

const leerVinculadasDelOrigen = (tx: Prisma.TransactionClient, origenId: string) =>
  tx.claseVinculada.findMany({ where: { origenId }, select: { claseId: true } })

// §E-01e2.2, paso 2 (§E-01e2.3 y §E-01e2.T): toma FOR NO KEY UPDATE, en orden de id y en una sola
// sentencia, el origen y sus vinculadas de la primera lectura, antes de escribir nada. Devuelve las que
// siguen existiendo con su archivada (tras esperar una fila, la toma ve su versión confirmada; desde
// ahí nadie la archiva, la restaura ni le cambia el vínculo hasta que esta transacción confirma).
// T-48: no FOR SHARE, que es compatible con el FOR SHARE de duplicar; así duplicar una vinculada nunca
// lee una copia que esta publicación confirma después de su comprobación de copias en curso (M-02 de
// ADMIN-01): o la publicación espera a que duplicar confirme, o duplicar espera y responde 409. Por lo
// mismo, otra publicación del mismo origen y el registro de grabaciones van en serie con esta. No se
// llama bloquearClase, que toma una sola clase.
const tomarClasesParaCopiar = async (
  tx: Prisma.TransactionClient,
  claseIds: readonly string[],
): Promise<Map<string, { archivada: boolean }>> => {
  const filas = await tx.$queryRaw<{ id: string; archivada: boolean }[]>`
    SELECT id::text AS id, archivada_en IS NOT NULL AS archivada
    FROM clases
    WHERE id = ANY(${[...new Set(claseIds)]}::uuid[])
    ORDER BY id
    FOR NO KEY UPDATE`
  return new Map(filas.map((fila) => [fila.id, { archivada: fila.archivada }]))
}

// La única marca que atrapa el ciclo del camino con copias: la relectura trajo una vinculada que no
// se tomó (un vínculo nuevo confirmó en medio). Tomarla ahora rompería el orden de id (§E-01e2.3).
class ReintentoDeLaPublicacion extends Error {}

// Un intento del camino con copias (§E-01e2.2, pasos 1 a 9). Corre en READ COMMITTED, el nivel de
// enTransaccion: la relectura, hecha después de la toma, ve lo que confirmó quien llegó antes. Las
// receptoras salen de la relectura, nunca de la primera lectura (la lección de T-47). Las copias son
// dos sentencias (un createMany por tabla), sea cual sea el número de receptoras y de adjuntos.
const intentarConCopias = (
  datos: DatosDeLaPublicacion,
  alGuardar: (sql: EjecutorSql, copias: CopiasDeLaPublicacion) => Promise<void>,
  ejecutor: Ejecutor,
): Promise<PublicacionDb> =>
  enTransaccion(
    ejecutor,
    async (tx) => {
      const primera = await leerVinculadasDelOrigen(tx, datos.claseId)
      const tomadas = await tomarClasesParaCopiar(tx, [
        datos.claseId,
        ...primera.map((v) => v.claseId),
      ])
      // El origen se borró después del sexto paso: nada se escribe (antes, un 23503 al insertar).
      if (!tomadas.has(datos.claseId)) throw sinAccesoALaClase()
      const relectura = await leerVinculadasDelOrigen(tx, datos.claseId)
      if (vinculadasSinTomar(relectura, new Set(tomadas.keys())).length > 0) {
        throw new ReintentoDeLaPublicacion()
      }
      const receptoras = vinculadasQueReciben(relectura, tomadas)

      const publicacion = await escribirOriginal(tx, datos)
      const copias: CopiasDeLaPublicacion = { publicaciones: [], archivoIds: [] }
      if (receptoras.length > 0) {
        const temaId = datos.temaId ?? null
        const tema =
          temaId === null
            ? null
            : await tx.tema.findUnique({ where: { id: temaId }, select: { nombre: true } })
        const temas = await tx.tema.findMany({
          where: { claseId: { in: receptoras } },
          select: { id: true, claseId: true, nombre: true },
        })
        const archivos =
          (datos.archivos ?? []).length === 0
            ? []
            : await tx.archivo.findMany({
                where: { publicacionId: datos.id, estado: "confirmado" },
                select: {
                  id: true,
                  nombre: true,
                  tipo: true,
                  tamano: true,
                  subidoPor: true,
                  creadoEn: true,
                },
                orderBy: [{ creadoEn: "asc" }, { id: "asc" }],
              })
        const plan = planDeCopiasDeRecurso(
          {
            autorId: datos.autorId,
            titulo: datos.titulo,
            texto: datos.texto,
            nombreDelTema: tema?.nombre ?? null,
            archivos,
          },
          receptoras,
          temas,
          { ahora: new Date(), generarId: randomUUID },
        )
        await tx.publicacion.createMany({ data: plan.publicaciones })
        if (plan.archivos.length > 0) await tx.archivo.createMany({ data: plan.archivos })
        copias.publicaciones = plan.publicaciones.map(({ id, claseId }) => ({ id, claseId }))
        copias.archivoIds = plan.archivos.map(({ id }) => id)
      }
      await alGuardar(ejecutorSqlDe(tx), copias)
      return publicacion
    },
    { timeout: TIMEOUT_DE_LA_PUBLICACION_CON_COPIAS_MS },
  )

// El id lo genera el handler (N-03): es también el id del trabajo de la cola (el eventId). La
// publicación, la confirmación de sus archivos (d), las copias en las vinculadas (ENVIVO-01e2) y lo
// que haga alGuardar (encolar los avisos y las copias de objetos, con el ejecutor SQL de esta misma
// transacción) confirman juntos o ninguno: si algo lanza, todo se revierte. `archivos` son las filas
// que el handler ya leyó con buscarArchivosParaConfirmar.
// ENVIVO-01e2 (§E-01e2.2): dos caminos. Un recurso de aprendizaje (material con bloque aprendizaje)
// va por el camino con copias, tenga o no vinculadas: toma siempre la fila del origen y reintenta, a
// lo más INTENTOS_AL_PUBLICAR veces; agotado, 500 PUBLICACION_SIN_CONVERGER sin escribir nada. Todo lo
// demás va por el camino de siempre, con una transacción y las mismas sentencias.
export const crearPublicacion = async (
  datos: DatosDeLaPublicacion,
  alGuardar: (sql: EjecutorSql, copias: CopiasDeLaPublicacion) => Promise<void>,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<PublicacionDb> => {
  if (datos.tipo !== "material" || datos.bloque !== "aprendizaje") {
    return enTransaccion(ejecutor, async (tx) => {
      const publicacion = await escribirOriginal(tx, datos)
      await alGuardar(ejecutorSqlDe(tx), { publicaciones: [], archivoIds: [] })
      return publicacion
    })
  }
  for (let intento = 1; intento <= INTENTOS_AL_PUBLICAR; intento += 1) {
    try {
      return await intentarConCopias(datos, alGuardar, ejecutor)
    } catch (error) {
      if (!(error instanceof ReintentoDeLaPublicacion)) throw error
    }
  }
  throw errorPublicacionSinConverger()
}

// Más reciente primero. Cursor de Prisma sobre la PK (el orden es creado_en DESC, id DESC, que
// sigue el índice de la clase). El conteo de comentarios sale de una sola consulta agrupada para
// toda la página, fuera de cualquier ciclo.
// FIX-CLASES (T-01): la comprobación del cursor, la página, el conteo y los adjuntos corren en una
// sola instantánea; si la publicación del cursor se borra después de comprobarla, la página sigue
// viéndola y devuelve las que siguen en lugar de quedar vacía. Con el ejecutor de una transacción
// externa, corre con el aislamiento de esa transacción (hoy solo la llama muro.ts, sin ejecutor).
// TAREAS-01b (§D-6, §D-12): la relación `tarea` va en el select de la página y los maestros de la
// clase (para el puedeBorrar de una tarea) se leen con `tx`, después de la página y antes de
// devolver, una sola consulta y solo si la página trae alguna tarea: todo dentro de la instantánea.
// CLASES-03a (§D-3.2): con `tipo`, solo anuncios (que nunca llevan tema), también en la comprobación
// del cursor: un cursor que es un material o una tarea responde 400. Sin él, lo de hoy.
export const listarPublicaciones = (
  {
    claseId,
    cursor,
    limite,
    actor,
    tipo,
  }: {
    claseId: string
    cursor: string | undefined
    limite: number
    actor: ParticipanteDeAutoria
    tipo?: "anuncio" | undefined
  },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<ListaPublicacionesDb> =>
  enTransaccion(
    ejecutor,
    async (tx) => {
      const donde =
        tipo === undefined
          ? { claseId, tipo: { in: [...TIPOS_DE_LA_LISTA] } }
          : { claseId, tipo, temaId: null }
      if (cursor !== undefined) {
        const delCursor = await tx.publicacion.findFirst({
          where: { ...donde, id: cursor },
          select: { id: true },
        })
        if (delCursor === null) throw errorCursorInvalido()
      }
      const filas = await tx.publicacion.findMany({
        where: donde,
        select: { ...SELECT_PUBLICACION, tarea: { select: { fechaLimite: true, puntos: true } } },
        orderBy: [{ creadoEn: "desc" }, { id: "desc" }],
        take: limite + 1,
        ...(cursor === undefined ? {} : { cursor: { id: cursor }, skip: 1 }),
      })
      const { pagina, siguienteCursor } = paginar(filas, limite, (fila) => fila.id)
      if (pagina.length === 0) return { publicaciones: [], siguienteCursor }

      const conteos = await tx.comentario.groupBy({
        by: ["publicacionId"],
        where: { publicacionId: { in: pagina.map((fila) => fila.id) } },
        _count: { _all: true },
      })
      const comentariosPorPublicacion = new Map(
        conteos.map((conteo) => [conteo.publicacionId, conteo._count._all]),
      )
      // d: una sola consulta para los adjuntos de toda la página (índice archivos(publicacion_id)).
      const archivos = await tx.archivo.findMany({
        where: { publicacionId: { in: pagina.map((fila) => fila.id) }, estado: "confirmado" },
        select: { ...SELECT_ARCHIVO, publicacionId: true },
        orderBy: [{ creadoEn: "asc" }, { id: "asc" }],
      })
      const adjuntosPorPublicacion = new Map<string, ArchivoDb[]>()
      for (const { publicacionId, ...archivo } of archivos) {
        if (publicacionId === null) continue
        adjuntosPorPublicacion.set(publicacionId, [
          ...(adjuntosPorPublicacion.get(publicacionId) ?? []),
          archivo,
        ])
      }
      // P-04 (b): puedeBorrar de una tarea depende de si su autor sigue en la clase.
      const hayTareas = pagina.some((fila) => fila.tipo === "tarea")
      const maestrosDeLaClase = hayTareas
        ? new Set(
            (
              await tx.maestroDeClase.findMany({ where: { claseId }, select: { maestroId: true } })
            ).map((maestro) => maestro.maestroId),
          )
        : new Set<string>()
      return {
        publicaciones: pagina.map((fila) => ({
          ...fila,
          tipo: tipoDeLaLista(fila.tipo),
          comentarios: comentariosPorPublicacion.get(fila.id) ?? 0,
          adjuntos: adjuntosPorPublicacion.get(fila.id) ?? [],
          puedeBorrar:
            fila.tipo === "tarea"
              ? puedeBorrarTarea(actor, fila.autor, maestrosDeLaClase.has(fila.autor.id))
              : puedeBorrar(actor, fila.autor),
        })),
        siguienteCursor,
      }
    },
    { instantaneaUnica: true },
  )

interface FilaDePublicacionBloqueada {
  tipo: "anuncio" | "material"
  bloque: Bloque | null
  autor_id: string
}

// Borra con id y clase_id; sus comentarios caen en cascada. false: no existe en esa clase. 403
// BORRADO_NO_PERMITIDO (sin escribir nada) si core/autoria.ts no deja a este actor. d: antes del
// DELETE, en la misma transacción, sus archivos pasan a descartado y pierden la publicación (el
// CHECK de §D-D1 lo exige, y publicacion_id es NO ACTION); los objetos siguen en el almacén hasta la
// limpieza diaria. El filtro por clase_id evita descartar los archivos de una publicación ajena.
// CLASES-03a (§D-3.8, RN-07): un material (un recurso) decide con la regla de su bloque; con el
// bloque que le dio su autor al publicar coincide con puedeBorrar. Un anuncio, como hoy.
// CLASES-03a (T-01, T-02): la fila de la publicación se bloquea FOR UPDATE antes de tocar sus
// archivos, como borrarTarea. Editar un recurso mueve sus archivos con la fila bloqueada: sin este
// orden, el borrado tomaba los archivos y esperaba la fila mientras la edición, con la fila, esperaba
// los archivos (40P01), o la edición confirmaba un archivo nuevo que el DELETE ya no veía (P2003).
// Ahora quedan en serie: si la edición va primero, el borrado ve sus archivos al reanudar; si el
// borrado va primero, la edición ya no encuentra la fila (404).
export const borrarPublicacion = (
  {
    claseId,
    publicacionId,
    actor,
  }: { claseId: string; publicacionId: string; actor: ParticipanteDeAutoria },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<boolean> =>
  enTransaccion(ejecutor, async (tx) => {
    const [fila] = await tx.$queryRaw<FilaDePublicacionBloqueada[]>`
      SELECT p.tipo::text AS tipo, p.bloque::text AS bloque, p.autor_id
      FROM publicaciones p
      WHERE p.id = ${publicacionId}::uuid AND p.clase_id = ${claseId}::uuid
        AND p.tipo IN ('anuncio', 'material')
      FOR UPDATE`
    if (fila === undefined) return false
    const autor = await tx.usuario.findUnique({
      where: { id: fila.autor_id },
      select: { id: true, rol: true },
    })
    if (autor === null) return false
    const { tipo, bloque } = fila
    const permitido =
      tipo === "material"
        ? puedeBorrarRecurso(actor, autor, bloqueEfectivo(bloque, autor))
        : puedeBorrar(actor, autor)
    if (!permitido) throw errorBorradoNoPermitido()

    // ADMIN-01b (M-02): un archivo descartado deja de ser una copia en curso.
    await tx.archivo.updateMany({
      where: { publicacionId, claseId },
      data: { estado: "descartado", publicacionId: null, copiaDe: null },
    })
    const { count } = await tx.publicacion.deleteMany({
      where: { id: publicacionId, claseId, tipo: { in: [...TIPOS_DEL_MURO] } },
    })
    return count > 0
  })

// null: la publicación no existe en esa clase.
// FIX-CLASES (T-02): la comprobación de la publicación, la del cursor y la página corren en una sola
// instantánea (mismo remedio y misma regla del ejecutor externo que listarPublicaciones).
export const listarComentarios = (
  {
    claseId,
    publicacionId,
    cursor,
    limite,
    actor,
  }: {
    claseId: string
    publicacionId: string
    cursor: string | undefined
    limite: number
    actor: ParticipanteDeAutoria
  },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<ListaComentariosDb | null> =>
  enTransaccion(
    ejecutor,
    async (tx) => {
      const publicacion = await tx.publicacion.findFirst({
        where: { id: publicacionId, claseId, tipo: { in: [...TIPOS_DEL_MURO] } },
        select: { id: true },
      })
      if (publicacion === null) return null

      if (cursor !== undefined) {
        const delCursor = await tx.comentario.findFirst({
          where: { id: cursor, publicacionId },
          select: { id: true },
        })
        if (delCursor === null) throw errorCursorInvalido()
      }
      const filas = await tx.comentario.findMany({
        where: { publicacionId },
        select: SELECT_COMENTARIO,
        orderBy: [{ creadoEn: "asc" }, { id: "asc" }],
        take: limite + 1,
        ...(cursor === undefined ? {} : { cursor: { id: cursor }, skip: 1 }),
      })
      const { pagina, siguienteCursor } = paginar(filas, limite, (fila) => fila.id)
      return {
        comentarios: pagina.map((fila) => ({
          ...fila,
          puedeBorrar: puedeBorrar(actor, fila.autor),
        })),
        siguienteCursor,
      }
    },
    { instantaneaUnica: true },
  )

// N-09: la transacción lee primero la publicación con FOR SHARE (única consulta cruda nueva de la
// subentrega, etiquetada y parametrizada). Sin fila (la publicación no es de esa clase o ya se
// borró), devuelve null sin insertar. Un borrado simultáneo espera a que este comentario confirme y
// lo borra en cascada; si el borrado confirma antes, el FOR SHARE ya no ve la fila.
export const crearComentario = (
  {
    id,
    claseId,
    publicacionId,
    autorId,
    texto,
  }: { id: string; claseId: string; publicacionId: string; autorId: string; texto: string },
  alGuardar: (sql: EjecutorSql) => Promise<void>,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<ComentarioDb | null> =>
  enTransaccion(ejecutor, async (tx) => {
    const publicacion = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM publicaciones
      WHERE id = ${publicacionId}::uuid AND clase_id = ${claseId}::uuid
        AND tipo IN ('anuncio', 'material')
      FOR SHARE`
    if (publicacion.length === 0) return null

    const creado = await tx.comentario.create({
      data: { id, publicacionId, autorId, texto },
      select: SELECT_COMENTARIO,
    })
    await alGuardar(ejecutorSqlDe(tx))
    return { ...creado, puedeBorrar: puedeBorrar(creado.autor, creado.autor) }
  })

// §D-2B3: la misma regla de autoría que las publicaciones (core/autoria.ts), dentro de la
// transacción. false: no existe ahí (o ya lo borró otra petición). 403 BORRADO_NO_PERMITIDO sin
// escribir nada si el actor no puede.
export const borrarComentario = (
  {
    claseId,
    publicacionId,
    comentarioId,
    actor,
  }: { claseId: string; publicacionId: string; comentarioId: string; actor: ParticipanteDeAutoria },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<boolean> =>
  enTransaccion(ejecutor, async (tx) => {
    const comentario = await tx.comentario.findFirst({
      where: { id: comentarioId, publicacionId, publicacion: { claseId } },
      select: { autor: SELECT_AUTOR },
    })
    if (comentario === null) return false
    if (!puedeBorrar(actor, comentario.autor)) throw errorBorradoNoPermitido()

    const { count } = await tx.comentario.deleteMany({
      where: { id: comentarioId, publicacionId, publicacion: { claseId } },
    })
    return count > 0
  })

// "Mis comentarios": autor_id va dentro de la condición del borrado, así que el comentario de otra
// persona no se toca. false: no existe, no es de esa clase o no es del autor.
export const borrarMiComentario = async (
  { claseId, comentarioId, autorId }: { claseId: string; comentarioId: string; autorId: string },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<boolean> => {
  const { count } = await ejecutor.comentario.deleteMany({
    where: { id: comentarioId, autorId, publicacion: { claseId } },
  })
  return count > 0
}
