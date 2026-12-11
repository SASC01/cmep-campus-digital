import { randomUUID } from "node:crypto"

import type { AntiguedadDeGrabaciones } from "@campus/shared"

import type { GrabacionDelProveedor } from "../../core/envivo/fuentes-de-grabaciones.js"
import {
  claveDeGrabacion,
  depurarGrabacionesDelProveedor,
  destinoDeUnaSesionPerdida,
  errorRegistroSinConverger,
  grabacionesDelBorrado,
  INTENTOS_DEL_REGISTRO,
  vinculadasSinTomar,
  type DestinoDeUnaGrabacion,
  type GrabacionAceptada,
  type GrabacionesDelBorrado,
  comprobarPosicionDeGrabacion,
  cumpleAntiguedad,
  cursorDeGrabaciones,
  errorGrabacionNoEncontrada,
  grabacionesParaRegistrar,
  limiteDeAntiguedad,
  type EstadoDeGrabacion,
  type MarcadoraDelSondeo,
  type SesionDeLaGrabacion,
} from "../../core/envivo/grabaciones.js"
import { paginar } from "../../core/paginacion.js"
import {
  ejecutorSqlDe,
  enTransaccion,
  obtenerDb,
  type Ejecutor,
  type EjecutorSql,
} from "./cliente.js"
import { Prisma } from "./generated/client.js"

// ENVIVO-01d (§E-01d.1 a .3). Las grabaciones: el registro del sondeo, la lista de una clase, la de
// la administración y el borrado (la lápida). Nada aquí llama al proveedor ni importa la cola: el
// worker pasa los callbacks que encolan con el ejecutor SQL de la transacción.

// La transacción del registro espera, como mucho, la fila de una clase que se está borrando.
const TIMEOUT_DEL_REGISTRO_MS = 15_000
// Las copias pendientes se encolan de 100 en 100 (DH-27 a: solo con la fuente del MP4 disponible).
const PENDIENTES_POR_PAGINA = 100

// --- El sondeo ---------------------------------------------------------------------------------

export interface SesionParaSondeo {
  id: string
  meetingId: string
  abiertaEn: Date
}

// Una página del sondeo (N-02): las sesiones de clases y de salas abiertas dentro de la ventana, por
// (abierta_en, id) ascendentes, después de la marcadora. Filtra por abierta_en (el índice parcial de
// las abiertas).
export const leerSesionesParaSondeo = async (
  {
    desde,
    hasta,
    despuesDe,
    limite,
  }: { desde: Date; hasta: Date; despuesDe: MarcadoraDelSondeo | null; limite: number },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<SesionParaSondeo[]> => {
  const despues: Prisma.SesionEnVivoWhereInput =
    despuesDe === null
      ? {}
      : {
          OR: [
            { abiertaEn: { gt: despuesDe.abiertaEn } },
            { abiertaEn: despuesDe.abiertaEn, id: { gt: despuesDe.id } },
          ],
        }
  const filas = await ejecutor.sesionEnVivo.findMany({
    where: { abiertaEn: { not: null, gte: desde, lte: hasta }, ...despues },
    select: { id: true, meetingId: true, abiertaEn: true },
    orderBy: [{ abiertaEn: "asc" }, { id: "asc" }],
    take: limite,
  })
  return filas.flatMap((fila) =>
    fila.abiertaEn === null
      ? []
      : [{ id: fila.id, meetingId: fila.meetingId, abiertaEn: fila.abiertaEn }],
  )
}

// --- El cierre de aulas (ENVIVO-01d2b, §E-01d2.2 y §E-01d2.P, punto 4) -----------------------

export interface AulaPorCerrar {
  id: string
  meetingId: string
  inicio: Date
  abiertaEn: Date
  terminaEn: Date
}

export interface MarcadoraDelCierre {
  terminaEn: Date
  id: string
}

export interface FiltroDelCierre {
  ahora: Date
  corte: Date
  despuesDe: MarcadoraDelCierre | null
  limite: number
}

// Las candidatas del cierre: abiertas, sin cerrar, que todavía saldrían en «Próximas» (termina_en >=
// ahora), abiertas y empezadas antes del corte, por (termina_en, id) después de la marcadora. La
// condición implica el predicado del índice parcial sesiones_en_vivo_abiertas_sin_cerrar_idx, que da
// la página en su orden sin ordenar ni recorrer las cerradas. Exportada aparte para su EXPLAIN
// (VIVO-1D2B-01).
export const sentenciaParaLeerAulasPorCerrar = ({
  ahora,
  corte,
  despuesDe,
  limite,
}: FiltroDelCierre): Prisma.Sql => {
  const marcadora =
    despuesDe === null
      ? Prisma.empty
      : Prisma.sql`AND (termina_en, id) > (${despuesDe.terminaEn}::timestamptz, ${despuesDe.id}::uuid)`
  return Prisma.sql`
  SELECT id, meeting_id AS "meetingId", inicio, abierta_en AS "abiertaEn", termina_en AS "terminaEn"
  FROM sesiones_en_vivo
  WHERE abierta_en IS NOT NULL AND cerrada_en IS NULL
    AND termina_en >= ${ahora}::timestamptz AND abierta_en < ${corte}::timestamptz
    AND inicio <= ${corte}::timestamptz
    ${marcadora}
  ORDER BY termina_en, id
  LIMIT ${limite}`
}

export const leerAulasPorCerrar = (
  filtro: FiltroDelCierre,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<AulaPorCerrar[]> =>
  ejecutor.$queryRaw<AulaPorCerrar[]>(sentenciaParaLeerAulasPorCerrar(filtro))

export interface EscrituraDelCierre {
  ids: readonly string[]
  corte: Date
  ahora: Date
}

// Cierra las sesiones de la página que el proveedor ya no conoce, en una sola sentencia y sin
// transacción alrededor. Vuelve a comprobar sobre la fila tomada que sigue sin cerrar, que se abrió a
// la hora de la clase o después y antes del corte: si un moderador la abrió de nuevo después del corte,
// no se cierra. SKIP LOCKED: una fila tomada (la entrada de un moderador, el borrado definitivo de su
// clase) se salta y se revisa en la corrida siguiente; el cierre nunca espera. cerrada_en no es llave:
// FOR NO KEY UPDATE no choca con el FOR KEY SHARE de las llaves foráneas del registro de grabaciones.
export const cerrarAulas = (
  { ids, corte, ahora }: EscrituraDelCierre,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<number> =>
  ejecutor.$executeRaw`
    UPDATE sesiones_en_vivo SET cerrada_en = ${ahora}::timestamptz
    WHERE id IN (
      SELECT id FROM sesiones_en_vivo
      WHERE id = ANY(${[...ids]}::uuid[]) AND cerrada_en IS NULL
        AND abierta_en < ${corte}::timestamptz AND abierta_en >= inicio
      ORDER BY id
      FOR NO KEY UPDATE SKIP LOCKED
    )`

// M-04 (DH-59 a): anota en uso las sesiones abiertas antes de su hora que el proveedor muestra con
// gente dentro ya empezada la clase: abierta_en = ahora, y desde ahí cuentan como abiertas a la hora.
// Una sola sentencia; vuelve a comprobar abierta_en < inicio (si un moderador entró en medio, ya no
// hace falta y no la toca). Mismo SKIP LOCKED y mismo modo que el cierre: abierta_en no es llave.
export const anotarAulasEnUso = (
  { ids, corte, ahora }: EscrituraDelCierre,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<number> =>
  ejecutor.$executeRaw`
    UPDATE sesiones_en_vivo SET abierta_en = ${ahora}::timestamptz
    WHERE id IN (
      SELECT id FROM sesiones_en_vivo
      WHERE id = ANY(${[...ids]}::uuid[]) AND cerrada_en IS NULL
        AND abierta_en < inicio AND inicio <= ${corte}::timestamptz
      ORDER BY id
      FOR NO KEY UPDATE SKIP LOCKED
    )`

interface SesionLeida extends SesionDeLaGrabacion {
  meetingId: string
  claseId: string | null
}

const leerSesionesPorMeetingId = async (
  tx: Prisma.TransactionClient,
  meetingIds: readonly string[],
): Promise<Map<string, SesionLeida>> => {
  const filas = await tx.sesionEnVivo.findMany({
    where: { meetingId: { in: [...meetingIds] } },
    select: { id: true, titulo: true, meetingId: true, claseId: true },
  })
  return new Map(filas.map((fila) => [fila.meetingId, fila]))
}

const leerVinculadasDe = async (
  tx: Prisma.TransactionClient,
  claseIds: readonly string[],
): Promise<{ claseId: string; origenId: string }[]> => {
  if (claseIds.length === 0) return []
  return tx.claseVinculada.findMany({
    where: { origenId: { in: [...claseIds] } },
    select: { claseId: true, origenId: true },
  })
}

// M-03: toma en modo compartido, en orden de id y en una sola sentencia, las filas de las clases de
// las sesiones del grupo y de sus vinculadas, antes de insertar nada. Así el registro toma primero al
// padre, como el borrado definitivo (FOR UPDATE de la clase): no hay ciclo. Devuelve las que siguen
// existiendo (una clase borrada mientras se esperaba ya no sale). No se llama bloquearClase: ese
// nombre es el FOR NO KEY UPDATE de bloqueo-clase.ts.
const tomarClasesParaRegistrar = async (
  tx: Prisma.TransactionClient,
  claseIds: readonly string[],
): Promise<Set<string>> => {
  if (claseIds.length === 0) return new Set()
  const filas = await tx.$queryRaw<{ id: string }[]>`
    SELECT id::text AS id
    FROM clases
    WHERE id = ANY(${[...claseIds]}::uuid[])
    ORDER BY id
    FOR SHARE`
  return new Set(filas.map((fila) => fila.id))
}

// Registrar (§E-01d.1; §E-01e.3): una transacción por página del sondeo, con su reintento.
//
// Corre en READ COMMITTED, el nivel por omisión de enTransaccion, y el remedio de M-04 depende de eso:
// cada sentencia ve lo confirmado antes de empezar, así que la segunda lectura de las sesiones y de
// las vinculadas, hecha después de tomarClasesParaRegistrar, ya ve lo que confirmó un borrado
// definitivo o un vínculo nuevo mientras se esperaba la fila de la clase. Con una instantánea única,
// esa segunda lectura seguiría viendo lo de antes.
//
// 1. Lee sin bloqueo las sesiones del grupo y las vinculadas de sus clases. 2. Toma esas clases (M-03).
// 3. Vuelve a leer las sesiones y las vinculadas (M-04). Si trae una vinculada que no tomó (un
// vínculo nuevo se confirmó en medio), revierte sin escribir nada y vuelve a empezar: tomarla ahora
// rompería el orden de id (§E-01e.3). 4. Escribe con la segunda lectura: la grabación de una sesión
// que existe va a su clase y a sus vinculadas tomadas; la de una sesión que ya no existe sigue a
// destinoDeUnaSesionPerdida: nace lápida (T-47; la relectura es la verdad, nunca la primera lectura).
// Crea las nuevas con skipDuplicates por record_id (una lápida no vuelve) y, en un solo
// INSERT … SELECT, sus referencias; las de una sala no llevan referencias.
class ReintentoDelRegistro extends Error {}

const intentarRegistro = (
  aceptadas: readonly GrabacionAceptada[],
  meetingIds: readonly string[],
  ejecutor: Ejecutor,
): Promise<{ registradas: number }> =>
  enTransaccion(
    ejecutor,
    async (tx) => {
      const primera = await leerSesionesPorMeetingId(tx, meetingIds)
      const porRegistrar = grabacionesParaRegistrar(aceptadas, primera)
      if (porRegistrar.length === 0) return { registradas: 0 }

      const clasesDeLasSesiones = [
        ...new Set(
          [...primera.values()].flatMap((sesion) =>
            sesion.claseId === null ? [] : [sesion.claseId],
          ),
        ),
      ]
      const vinculadasAntes = await leerVinculadasDe(tx, clasesDeLasSesiones)
      const tomadas = await tomarClasesParaRegistrar(tx, [
        ...new Set([...clasesDeLasSesiones, ...vinculadasAntes.map((v) => v.claseId)]),
      ])

      const segunda = await leerSesionesPorMeetingId(tx, meetingIds)
      const vinculadas = await leerVinculadasDe(
        tx,
        clasesDeLasSesiones.filter((claseId) => tomadas.has(claseId)),
      )
      if (vinculadasSinTomar(vinculadas, tomadas).length > 0) throw new ReintentoDelRegistro()

      const destinos = new Map<string, DestinoDeUnaGrabacion>()
      const nuevas = porRegistrar.map((grabacion) => {
        const id = randomUUID()
        const sesion = segunda.get(grabacion.meetingId) ?? null
        const destino: DestinoDeUnaGrabacion =
          sesion === null
            ? destinoDeUnaSesionPerdida()
            : {
                estado: "pendiente",
                clases:
                  sesion.claseId === null || !tomadas.has(sesion.claseId)
                    ? []
                    : [
                        sesion.claseId,
                        ...vinculadas
                          .filter((v) => v.origenId === sesion.claseId && tomadas.has(v.claseId))
                          .map((v) => v.claseId),
                      ],
              }
        destinos.set(grabacion.recordId, destino)
        return {
          id,
          recordId: grabacion.recordId,
          sesionId: sesion?.id ?? null,
          titulo: grabacion.titulo,
          grabadaEn: grabacion.grabadaEn,
          duracionSegundos: grabacion.duracionSegundos,
          claveObjeto: claveDeGrabacion(id),
          estado: destino.estado,
        }
      })
      const creadas = await tx.grabacion.createManyAndReturn({
        data: nuevas,
        skipDuplicates: true,
        select: { id: true, recordId: true },
      })

      const grabacionIds: string[] = []
      const claseIds: string[] = []
      for (const creada of creadas) {
        for (const destino of destinos.get(creada.recordId)?.clases ?? []) {
          grabacionIds.push(creada.id)
          claseIds.push(destino)
        }
      }
      if (grabacionIds.length > 0) {
        await tx.$executeRaw`
          INSERT INTO grabaciones_de_clase (clase_id, grabacion_id, grabada_en)
          SELECT r.clase_id, g.id, g.grabada_en
          FROM unnest(${grabacionIds}::uuid[], ${claseIds}::uuid[]) AS r(grabacion_id, clase_id)
          JOIN grabaciones g ON g.id = r.grabacion_id
          ON CONFLICT DO NOTHING`
      }
      return { registradas: creadas.length }
    },
    { timeout: TIMEOUT_DEL_REGISTRO_MS },
  )

export const registrarGrabaciones = async (
  listadas: readonly GrabacionDelProveedor[],
  ejecutor: Ejecutor = obtenerDb(),
): Promise<{ registradas: number }> => {
  // T-45: solo se escribe lo que cabe en las columnas (core/ decide). El sondeo ya depuró y contó lo
  // descartado; aquí se vuelve a depurar para quien llame directo. Lo que falle después de esto es de
  // la base y se propaga.
  const { aceptadas } = depurarGrabacionesDelProveedor(listadas)
  if (aceptadas.length === 0) return { registradas: 0 }
  const meetingIds = [...new Set(aceptadas.map((grabacion) => grabacion.meetingId))]
  // Solo la marca del reintento se atrapa; cualquier otro error se propaga.
  for (let intento = 1; intento <= INTENTOS_DEL_REGISTRO; intento += 1) {
    try {
      return await intentarRegistro(aceptadas, meetingIds, ejecutor)
    } catch (error) {
      if (!(error instanceof ReintentoDelRegistro)) throw error
    }
  }
  throw errorRegistroSinConverger()
}

// DH-27 a: con la fuente del MP4 disponible, el sondeo encola la copia de cada grabación pendiente,
// también de las anteriores (respuesta d). Por páginas de 100 por id (la llave primaria), cada una en
// su transacción, con el callback que encola con el ejecutor SQL de esa transacción.
export const encolarCopiasDePendientes = async (
  alEncolar: (sql: EjecutorSql, grabacionIds: string[]) => Promise<void>,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<{ encoladas: number }> => {
  let encoladas = 0
  let despuesDe: string | null = null
  for (;;) {
    const desde: string | null = despuesDe
    const ids: string[] = await enTransaccion(ejecutor, async (tx) => {
      const filas = await tx.grabacion.findMany({
        where: { estado: "pendiente", ...(desde === null ? {} : { id: { gt: desde } }) },
        select: { id: true },
        orderBy: { id: "asc" },
        take: PENDIENTES_POR_PAGINA,
      })
      const pagina = filas.map((fila) => fila.id)
      if (pagina.length > 0) await alEncolar(ejecutorSqlDe(tx), pagina)
      return pagina
    })
    encoladas += ids.length
    const ultima = ids.at(-1)
    if (ids.length < PENDIENTES_POR_PAGINA || ultima === undefined) return { encoladas }
    despuesDe = ultima
  }
}

// --- La lista de una clase (ruta 13) y la reproducción (ruta 14) --------------------------------

export interface GrabacionDeClaseDb {
  id: string
  titulo: string
  grabadaEn: Date
  duracionSegundos: number | null
  estado: EstadoDeGrabacion
}

export interface ListaDeGrabacionesDeClaseDb {
  grabaciones: GrabacionDeClaseDb[]
  siguienteCursor: string | null
  siguienteCursorGrabadaEn: Date | null
}

const SIN_LAPIDAS = { grabacion: { estado: { not: "borrada" as const } } }

// Las referencias de la clase cuyo estado no es borrada, de la más reciente a la más antigua (el
// índice grabaciones_de_clase_clase_id_grabada_en_idx). La fila del cursor se lee dentro de la clase
// y debe tener la misma grabadaEn. Cursor y página en una sola instantánea.
export const listarGrabacionesDeClase = (
  {
    claseId,
    cursor,
    cursorGrabadaEn,
    limite,
  }: {
    claseId: string
    cursor: string | undefined
    cursorGrabadaEn: string | undefined
    limite: number
  },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<ListaDeGrabacionesDeClaseDb> =>
  enTransaccion(
    ejecutor,
    async (tx) => {
      const posicion = cursorDeGrabaciones(cursor, cursorGrabadaEn)
      let despues: Prisma.GrabacionDeClaseWhereInput = {}
      if (posicion !== null) {
        const delCursor = await tx.grabacionDeClase.findFirst({
          where: { claseId, grabacionId: posicion.id, ...SIN_LAPIDAS },
          select: { grabacionId: true, grabadaEn: true },
        })
        const { grabadaEn, grabacionId } = comprobarPosicionDeGrabacion(
          delCursor,
          posicion.grabadaEn,
        )
        despues = {
          OR: [{ grabadaEn: { lt: grabadaEn } }, { grabadaEn, grabacionId: { lt: grabacionId } }],
        }
      }
      const filas = await tx.grabacionDeClase.findMany({
        where: { claseId, ...SIN_LAPIDAS, ...despues },
        select: {
          grabacionId: true,
          grabadaEn: true,
          grabacion: { select: { titulo: true, duracionSegundos: true, estado: true } },
        },
        orderBy: [{ grabadaEn: "desc" }, { grabacionId: "desc" }],
        take: limite + 1,
      })
      const { pagina, siguienteCursor } = paginar(filas, limite, (fila) => fila.grabacionId)
      const ultima = pagina.at(-1)
      return {
        grabaciones: pagina.map((fila) => ({
          id: fila.grabacionId,
          titulo: fila.grabacion.titulo,
          grabadaEn: fila.grabadaEn,
          duracionSegundos: fila.grabacion.duracionSegundos,
          estado: fila.grabacion.estado,
        })),
        siguienteCursor,
        siguienteCursorGrabadaEn:
          siguienteCursor !== null && ultima !== undefined ? ultima.grabadaEn : null,
      }
    },
    { instantaneaUnica: true },
  )

export interface GrabacionParaReproducirDb {
  id: string
  titulo: string
  recordId: string
  claveObjeto: string
  estado: EstadoDeGrabacion
}

// Una grabación de la clase de la ruta, por su referencia: la de otra clase, la de una sala o una
// lápida es "no encontrada" (404, sin preguntar al proveedor).
export const leerGrabacionDeClase = (
  { claseId, grabacionId }: { claseId: string; grabacionId: string },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<GrabacionParaReproducirDb | null> =>
  enTransaccion(
    ejecutor,
    async (tx) => {
      const referencia = await tx.grabacionDeClase.findFirst({
        where: { claseId, grabacionId, ...SIN_LAPIDAS },
        select: {
          grabacion: {
            select: { id: true, titulo: true, recordId: true, claveObjeto: true, estado: true },
          },
        },
      })
      return referencia?.grabacion ?? null
    },
    { instantaneaUnica: true },
  )

// --- La administración (rutas 15 y 17) ----------------------------------------------------------

export interface GrabacionAdminDb {
  id: string
  titulo: string
  grabadaEn: Date
  duracionSegundos: number | null
  estado: EstadoDeGrabacion
  sesion: { claseId: string | null } | null
  clases: { id: string; nombre: string }[]
}

export interface ListaDeGrabacionesAdminDb {
  grabaciones: GrabacionAdminDb[]
  siguienteCursor: string | null
  siguienteCursorGrabadaEn: Date | null
}

// Todas las grabaciones que no son lápidas, de la más reciente a la más antigua (el índice
// (grabada_en DESC, id DESC)), con su propia marcadora (T-11 de 01c), y con «más de un año» si se
// pide. La fila del cursor debe cumplir el mismo filtro. Cursor, página y clases en una instantánea.
export const listarGrabacionesAdmin = (
  {
    antiguedad,
    cursor,
    cursorGrabadaEn,
    limite,
    ahora,
  }: {
    antiguedad: AntiguedadDeGrabaciones
    cursor: string | undefined
    cursorGrabadaEn: string | undefined
    limite: number
    ahora: Date
  },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<ListaDeGrabacionesAdminDb> =>
  enTransaccion(
    ejecutor,
    async (tx) => {
      const antesDe = limiteDeAntiguedad(antiguedad, ahora)
      const posicion = cursorDeGrabaciones(cursor, cursorGrabadaEn)
      let despues: Prisma.GrabacionWhereInput = {}
      if (posicion !== null) {
        const delCursor = await tx.grabacion.findFirst({
          where: { id: posicion.id, estado: { not: "borrada" } },
          select: { id: true, grabadaEn: true },
        })
        const filaDelFiltro =
          delCursor !== null && cumpleAntiguedad(delCursor.grabadaEn, antesDe) ? delCursor : null
        const { grabadaEn, id } = comprobarPosicionDeGrabacion(filaDelFiltro, posicion.grabadaEn)
        despues = { OR: [{ grabadaEn: { lt: grabadaEn } }, { grabadaEn, id: { lt: id } }] }
      }
      const filas = await tx.grabacion.findMany({
        where: {
          estado: { not: "borrada" },
          ...(antesDe === null ? {} : { grabadaEn: { lt: antesDe } }),
          ...despues,
        },
        select: {
          id: true,
          titulo: true,
          grabadaEn: true,
          duracionSegundos: true,
          estado: true,
          sesion: { select: { claseId: true } },
          clases: { select: { clase: { select: { id: true, nombre: true } } } },
        },
        orderBy: [{ grabadaEn: "desc" }, { id: "desc" }],
        take: limite + 1,
      })
      const { pagina, siguienteCursor } = paginar(filas, limite, (fila) => fila.id)
      const ultima = pagina.at(-1)
      return {
        grabaciones: pagina.map((fila) => ({
          id: fila.id,
          titulo: fila.titulo,
          grabadaEn: fila.grabadaEn,
          duracionSegundos: fila.duracionSegundos,
          estado: fila.estado,
          sesion: fila.sesion,
          clases: fila.clases.map((referencia) => referencia.clase),
        })),
        siguienteCursor,
        siguienteCursorGrabadaEn:
          siguienteCursor !== null && ultima !== undefined ? ultima.grabadaEn : null,
      }
    },
    { instantaneaUnica: true },
  )

// Ruta 17 (§E-01d.3, DH-28 a): la lápida y sus referencias fuera, en una transacción. La lápida
// conserva record_id, título y fecha para que el sondeo no la vuelva a traer. Nada se borra en el
// proveedor. Una lápida o un id que no existe: 404.
export const borrarGrabacion = (
  grabacionId: string,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<void> =>
  enTransaccion(ejecutor, async (tx) => {
    const { count } = await tx.grabacion.updateMany({
      where: { id: grabacionId, estado: { not: "borrada" } },
      data: { estado: "borrada" },
    })
    if (count === 0) throw errorGrabacionNoEncontrada()
    await tx.grabacionDeClase.deleteMany({ where: { grabacionId } })
  })

// --- ENVIVO-01e: los vínculos y el borrado definitivo (§E-01e.2 a .4) ---------------------------

// §E-01e.2 (DH-39 a): al vincular, la clase que recibe obtiene todo lo que su origen muestra en ese
// momento y no es lápida (pendiente, lista y fallida), en un solo INSERT … SELECT, dentro de la
// transacción del vínculo (las dos clases ya tomadas). Devuelve cuántas referencias creó.
export const copiarReferenciasDeOrigen = (
  tx: Prisma.TransactionClient,
  { claseId, origenId }: { claseId: string; origenId: string },
): Promise<number> =>
  tx.$executeRaw`
    INSERT INTO grabaciones_de_clase (clase_id, grabacion_id, grabada_en)
    SELECT ${claseId}::uuid, gc.grabacion_id, gc.grabada_en
    FROM grabaciones_de_clase gc
    JOIN grabaciones g ON g.id = gc.grabacion_id
    WHERE gc.clase_id = ${origenId}::uuid AND g.estado <> 'borrada'
    ON CONFLICT DO NOTHING`

// §E-01e.4, paso 0 (M-01, en la forma de M-03): la sentencia que toma las grabaciones de una clase
// (sus referencias y las de sus sesiones, sin lápidas) en orden de id, antes de clasificar. Un solo
// IN con la unión de los ids, que PostgreSQL vuelve semiunión y resuelve por grabaciones_pkey. Se
// exporta el fragmento para que VIVO-1E15 (c) pida el plan de esta misma sentencia, sin copiarla.
export const sentenciaParaTomarGrabacionesDeClase = (claseId: string): Prisma.Sql => Prisma.sql`
  SELECT g.id::text AS id
  FROM grabaciones g
  WHERE g.id IN (
          SELECT gc.grabacion_id
          FROM grabaciones_de_clase gc
          WHERE gc.clase_id = ${claseId}::uuid
          UNION
          SELECT g2.id
          FROM sesiones_en_vivo s
          JOIN grabaciones g2 ON g2.sesion_id = s.id
          WHERE s.clase_id = ${claseId}::uuid
        )
    AND g.estado <> 'borrada'
  ORDER BY g.id
  FOR NO KEY UPDATE OF g`

export const tomarGrabacionesDeClase = async (
  tx: Prisma.TransactionClient,
  claseId: string,
): Promise<string[]> => {
  const filas = await tx.$queryRaw<{ id: string }[]>(sentenciaParaTomarGrabacionesDeClase(claseId))
  return filas.map((fila) => fila.id)
}

// §E-01e.4: qué grabaciones de la clase se borran y cuáles se conservan, igual en el conteo y en el
// borrado. Cuatro lecturas por índice, sin consulta por fila: las referencias de la clase, las
// grabaciones de sus sesiones, las de esa unión que otra clase también muestra, y el estado y la clave
// de todas ellas. Corre en la transacción de quien la llama (la instantánea del conteo o el
// READ COMMITTED del borrado, después de tomar las grabaciones).
export const clasificarGrabacionesDeClase = async (
  tx: Prisma.TransactionClient,
  claseId: string,
): Promise<GrabacionesDelBorrado> => {
  const referencias = await tx.grabacionDeClase.findMany({
    where: { claseId },
    select: { grabacionId: true },
  })
  const deSesiones = await tx.grabacion.findMany({
    where: { sesion: { claseId } },
    select: { id: true },
  })
  const deLaClase = [
    ...new Set([...referencias.map((r) => r.grabacionId), ...deSesiones.map((g) => g.id)]),
  ]
  if (deLaClase.length === 0) return { seBorran: [], seConservan: [], clavesDeObjetos: [] }
  const deOtras = await tx.grabacionDeClase.findMany({
    where: { grabacionId: { in: deLaClase }, claseId: { not: claseId } },
    select: { grabacionId: true },
    distinct: ["grabacionId"],
  })
  const estados = await tx.grabacion.findMany({
    where: { id: { in: deLaClase } },
    select: { id: true, estado: true, claveObjeto: true },
  })
  return grabacionesDelBorrado({
    deLaClase,
    compartidas: new Set(deOtras.map((r) => r.grabacionId)),
    estados: new Map(
      estados.map((fila) => [fila.id, { estado: fila.estado, claveObjeto: fila.claveObjeto }]),
    ),
  })
}

// §E-01e.4, paso 1: las que se borran quedan como lápida (conserva record_id, título y fecha). Sus
// referencias, que solo son de la clase, caen con la cascada de la clase.
export const volverLapidas = async (
  tx: Prisma.TransactionClient,
  grabacionIds: readonly string[],
): Promise<void> => {
  if (grabacionIds.length === 0) return
  await tx.grabacion.updateMany({
    where: { id: { in: [...grabacionIds] }, estado: { not: "borrada" } },
    data: { estado: "borrada", tamano: null },
  })
}
