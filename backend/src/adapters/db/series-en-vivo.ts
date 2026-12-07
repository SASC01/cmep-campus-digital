import { fechaLocal, instanteLocal } from "@campus/shared"

import {
  decidirOperacionDeCola,
  errorSerieModificada,
  fechaParaLaBase,
  planearCola,
  planearSerieNueva,
  type PlanDeSerie,
} from "../../core/envivo/series.js"
import {
  errorSesionNoEncontrada,
  momentoDelAviso,
  motivoSinFilasAfectadas,
} from "../../core/envivo/sesiones.js"
import { bloquearClase } from "./bloqueo-clase.js"
import {
  enTransaccion,
  ejecutorSqlDe,
  obtenerDb,
  type Ejecutor,
  type EjecutorSql,
} from "./cliente.js"
import type { Prisma } from "./generated/client.js"
import { nuevoMeetingId, type AvisoDeSesion } from "./sesiones-en-vivo.js"

// ENVIVO-01ja (§E10.4, §E10.7 y §E10.8; DH-62 (a), DH-63 (a), DH-66 (a) y DH-67 (b)). Las series de
// clases en vivo: programar una serie y cambiar o cancelar «esta y las siguientes». Cada operación es
// una transacción con un número fijo de sentencias, sin importar cuántas sesiones toque (un
// createMany, un deleteMany, un cancel y un insert de pg-boss): ninguna consulta dentro de un ciclo.
// Sin SQL propio. La cola no se importa aquí: el handler pasa los callbacks, que reciben el ejecutor
// SQL de esta misma transacción (regla 8). La zona de «esta y las siguientes» es siempre la guardada
// en la serie, nunca una de la petición.

export interface ProgramacionDeSerie {
  serieId: string
  claseId: string
  creadoPor: string
  nuevoId: () => string
  ahora: Date
  titulo: string
  duracionMinutos: number
  dias: readonly number[]
  hora: string
  desde: string
  hasta: string
  zona: string
}

export interface CambioDeSiguientes {
  claseId: string
  sesionEnVivoId: string
  creadoPor: string
  nuevoId: () => string
  ahora: Date
  titulo: string
  duracionMinutos: number
  dias: readonly number[]
  hora: string
  hasta: string
  version: number
}

export interface ReprogramacionDeLaCola {
  cancelar: string[]
  programar: AvisoDeSesion[]
}

// Las filas nuevas de un plan, con su id, su meeting_id y su trabajo; y sus avisos.
const filasDelPlan = (
  plan: PlanDeSerie,
  {
    serieId,
    claseId,
    creadoPor,
    nuevoId,
    ahora,
  }: { serieId: string; claseId: string; creadoPor: string; nuevoId: () => string; ahora: Date },
) => {
  const filas = plan.sesiones.map((sesion) => ({
    id: nuevoId(),
    claseId,
    creadoPor,
    serieId,
    titulo: plan.titulo,
    inicio: sesion.inicio,
    duracionMinutos: plan.duracionMinutos,
    terminaEn: sesion.terminaEn,
    meetingId: nuevoMeetingId(),
    trabajoId: nuevoId(),
  }))
  const avisos: AvisoDeSesion[] = filas.map((fila) => ({
    sesionEnVivoId: fila.id,
    trabajoId: fila.trabajoId,
    inicio: momentoDelAviso(fila.inicio, ahora),
  }))
  return { filas, avisos }
}

// Programar (ruta 22): bloquea la clase, planea con core/ (título, duración y fechas en la zona del
// cuerpo), crea la serie y todas sus sesiones con un solo createMany, y llama una vez a alGuardar con
// todos los avisos. Si algo lanza, no queda serie, sesión ni trabajo.
export const programarSerie = (
  datos: ProgramacionDeSerie,
  alGuardar: (sql: EjecutorSql, avisos: AvisoDeSesion[]) => Promise<void>,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<{ sesionesProgramadas: number }> =>
  enTransaccion(ejecutor, async (tx) => {
    await bloquearClase(tx, datos.claseId)
    const plan = planearSerieNueva(datos)
    await tx.serieEnVivo.create({
      data: {
        id: datos.serieId,
        claseId: datos.claseId,
        dias: plan.mascara,
        hasta: fechaParaLaBase(datos.hasta),
        zona: datos.zona,
      },
      select: { id: true },
    })
    const { filas, avisos } = filasDelPlan(plan, datos)
    await tx.sesionEnVivo.createMany({ data: filas })
    await alGuardar(ejecutorSqlDe(tx), avisos)
    return { sesionesProgramadas: filas.length }
  })

// El ancla, dentro de la clase de la ruta (una sesión de otra clase o una sala no está), con su serie.
const leerAncla = (
  tx: Prisma.TransactionClient,
  { claseId, sesionEnVivoId }: { claseId: string; sesionEnVivoId: string },
) =>
  tx.sesionEnVivo.findFirst({
    where: { id: sesionEnVivoId, claseId },
    select: {
      id: true,
      serieId: true,
      inicio: true,
      terminaEn: true,
      abiertaEn: true,
      cerradaEn: true,
      serie: { select: { id: true, version: true, zona: true } },
    },
  })

interface SerieDelAncla {
  serieId: string
  zona: string
  version: number
  inicio: Date
}

// El ancla leída y decidida con core/: 404, sin serie, abierta, terminada (N-33) y, al cambiar, otra
// versión de la serie.
const anclaDecidida = async (
  tx: Prisma.TransactionClient,
  ids: { claseId: string; sesionEnVivoId: string },
  ahora: Date,
  versionEnviada?: number,
): Promise<SerieDelAncla> => {
  const ancla = await leerAncla(tx, ids)
  decidirOperacionDeCola({
    ancla,
    ...(versionEnviada === undefined ? {} : { versionEnviada }),
    ahora,
  })
  // decidirOperacionDeCola ya lanzó en los dos casos; la guarda solo estrecha el tipo.
  if (ancla === null || ancla.serie === null) throw errorSesionNoEncontrada()
  return {
    serieId: ancla.serie.id,
    zona: ancla.serie.zona,
    version: ancla.serie.version,
    inicio: ancla.inicio,
  }
}

// Las candidatas de la cola: de la serie, desde el inicio del ancla, sin abrir y sin terminar
// (termina_en >= ahora, el borde de «Próximas»): una que terminó sin abrirse es historia y se
// conserva (DH-66 (a), T-54). Después, un solo deleteMany por esos ids con abierta_en IS NULL: una
// que alguien abrió en medio no se borra. El deleteMany no repite termina_en: ahora es fijo en la
// transacción y termina_en solo cambia con la ruta 3, que espera la misma fila de la clase.
const borrarCandidatas = async (
  tx: Prisma.TransactionClient,
  {
    claseId,
    serieId,
    inicio,
    ahora,
  }: { claseId: string; serieId: string; inicio: Date; ahora: Date },
) => {
  const candidatas = await tx.sesionEnVivo.findMany({
    where: {
      serieId,
      claseId,
      inicio: { gte: inicio },
      abiertaEn: null,
      terminaEn: { gte: ahora },
    },
    select: { id: true, trabajoId: true },
  })
  const { count } = await tx.sesionEnVivo.deleteMany({
    where: { id: { in: candidatas.map((candidata) => candidata.id) }, abiertaEn: null },
  })
  return { candidatas, borradas: count }
}

// Los trabajos de las candidatas que ya no están (las borradas).
const trabajosDeLasBorradas = (
  candidatas: readonly { id: string; trabajoId: string | null }[],
  quedan: ReadonlySet<string>,
): string[] =>
  candidatas.flatMap((candidata) =>
    quedan.has(candidata.id) || candidata.trabajoId === null ? [] : [candidata.trabajoId],
  )

// Cambiar «esta y las siguientes» (ruta 23): las que no se han abierto ni terminado desde el ancla se
// borran y se vuelven a crear con los días, la hora y la fecha de fin nuevos, en la zona de la serie;
// las abiertas y las terminadas sin abrir se conservan con su trabajo y su fecha no se repite (DH-66
// (a), T-54). La serie sube su versión.
export const editarSiguientes = (
  datos: CambioDeSiguientes,
  alReprogramar: (sql: EjecutorSql, plan: ReprogramacionDeLaCola) => Promise<void>,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<{ sesionesProgramadas: number; sesionesConservadas: number }> =>
  enTransaccion(ejecutor, async (tx) => {
    await bloquearClase(tx, datos.claseId)
    const ancla = await anclaDecidida(tx, datos, datos.ahora, datos.version)
    const desde = fechaLocal(ancla.inicio, ancla.zona)

    const { candidatas } = await borrarCandidatas(tx, {
      claseId: datos.claseId,
      serieId: ancla.serieId,
      inicio: ancla.inicio,
      ahora: datos.ahora,
    })
    // Las que quedan desde el inicio del día del ancla: entre ellas, las abiertas de la cola, las que
    // alguien abrió en medio y las que terminaron sin abrirse.
    const quedan = await tx.sesionEnVivo.findMany({
      where: { serieId: ancla.serieId, inicio: { gte: instanteLocal(desde, "00:00", ancla.zona) } },
      select: { id: true, inicio: true },
    })

    const plan = planearCola({
      titulo: datos.titulo,
      duracionMinutos: datos.duracionMinutos,
      dias: datos.dias,
      hora: datos.hora,
      desde,
      hasta: datos.hasta,
      zona: ancla.zona,
      ahora: datos.ahora,
      fechasOcupadas: new Set(quedan.map((sesion) => fechaLocal(sesion.inicio, ancla.zona))),
    })
    const { filas, avisos } = filasDelPlan(plan, { ...datos, serieId: ancla.serieId })
    await tx.sesionEnVivo.createMany({ data: filas })

    const { count } = await tx.serieEnVivo.updateMany({
      where: { id: ancla.serieId, version: ancla.version },
      data: {
        dias: plan.mascara,
        hasta: fechaParaLaBase(datos.hasta),
        version: { increment: 1 },
      },
    })
    if (count === 0) throw errorSerieModificada()

    const idsQueQuedan = new Set(quedan.map((sesion) => sesion.id))
    await alReprogramar(ejecutorSqlDe(tx), {
      cancelar: trabajosDeLasBorradas(candidatas, idsQueQuedan),
      programar: avisos,
    })
    return {
      sesionesProgramadas: filas.length,
      sesionesConservadas: quedan.filter((sesion) => sesion.inicio >= ancla.inicio).length,
    }
  })

// Cancelar «esta y las siguientes» (ruta 24): las que no se han abierto ni terminado desde el ancla se
// borran; las abiertas y las terminadas sin abrir se conservan y se cuentan. La serie toma como fecha de fin la de su última sesión, en su
// zona, o se borra si no le queda ninguna.
export const cancelarSiguientes = (
  datos: { claseId: string; sesionEnVivoId: string; ahora: Date },
  alCancelar: (sql: EjecutorSql, trabajoIds: string[]) => Promise<void>,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<{ sesionesCanceladas: number; sesionesConservadas: number }> =>
  enTransaccion(ejecutor, async (tx) => {
    await bloquearClase(tx, datos.claseId)
    const ancla = await anclaDecidida(tx, datos, datos.ahora)
    const { candidatas, borradas } = await borrarCandidatas(tx, {
      claseId: datos.claseId,
      serieId: ancla.serieId,
      inicio: ancla.inicio,
      ahora: datos.ahora,
    })
    // El ancla se abrió en medio (la entrada no toma la clase): la razón sale de la fila releída.
    if (borradas === 0) throw motivoSinFilasAfectadas(await leerAncla(tx, datos))

    const quedan = await tx.sesionEnVivo.findMany({
      where: { serieId: ancla.serieId, inicio: { gte: ancla.inicio } },
      select: { id: true },
    })
    const ultima = await tx.sesionEnVivo.findFirst({
      where: { serieId: ancla.serieId },
      orderBy: { inicio: "desc" },
      select: { inicio: true },
    })
    if (ultima === null) {
      await tx.serieEnVivo.deleteMany({ where: { id: ancla.serieId, sesiones: { none: {} } } })
    } else {
      await tx.serieEnVivo.updateMany({
        where: { id: ancla.serieId },
        data: {
          hasta: fechaParaLaBase(fechaLocal(ultima.inicio, ancla.zona)),
          version: { increment: 1 },
        },
      })
    }

    const idsQueQuedan = new Set(quedan.map((sesion) => sesion.id))
    await alCancelar(ejecutorSqlDe(tx), trabajosDeLasBorradas(candidatas, idsQueQuedan))
    return { sesionesCanceladas: borradas, sesionesConservadas: quedan.length }
  })
