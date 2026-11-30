import { PgBoss, type QueueOptions } from "pg-boss"

import { AppError } from "../../core/errores.js"
import type { EjecutorSql } from "../db/cliente.js"
import { OPCIONES_DE_COLAS } from "./colas.js"

// Único importador de pg-boss del proyecto (regla 1). Idempotente, como inicializarDb: construirApp
// puede ejecutarse más de una vez en el mismo proceso (pruebas).
let boss: PgBoss | undefined

export interface OpcionesIniciarCola {
  connectionString: string
  rol: "api" | "worker"
  maxConexiones: number
  sondeoSegundos?: number
  log: { error: (obj: unknown, mensaje?: string) => void }
}

const obtenerBoss = (): PgBoss => {
  if (!boss) {
    throw new AppError("COLA_NO_INICIALIZADA", "La cola de trabajos no está inicializada.", 500)
  }
  return boss
}

// La API no supervisa ni programa (supervise: false, schedule: false): el worker es quien lo hace.
// Ambos aseguran las dos colas al arrancar (createQueue es idempotente).
export const iniciarCola = async ({
  connectionString,
  rol,
  maxConexiones,
  log,
}: OpcionesIniciarCola): Promise<void> => {
  if (boss) return
  const instancia = new PgBoss({
    connectionString,
    max: maxConexiones,
    supervise: rol === "worker",
    schedule: rol === "worker",
  })
  instancia.on("error", (err: unknown) => log.error({ err }, "Error de pg-boss"))
  await instancia.start()
  for (const { nombre, opciones } of OPCIONES_DE_COLAS) {
    await instancia.createQueue(nombre, opciones)
  }
  boss = instancia
}

export interface OpcionesEncolar {
  id: string
  sql?: EjecutorSql
  // TAREAS-01b (S-15): trabajo diferido; pg-boss lo deja disponible a partir de este momento.
  inicio?: Date
}

// El eventId es el id del trabajo (C-02): un segundo encolado con el mismo id no crea otro trabajo
// (ON CONFLICT DO NOTHING de pg-boss) y encolar lo trata como éxito.
export const encolar = async (
  nombre: string,
  datos: object,
  { id, sql, inicio }: OpcionesEncolar,
): Promise<void> => {
  await obtenerBoss().send(nombre, datos, {
    id,
    ...(sql ? { db: sql } : {}),
    ...(inicio ? { startAfter: inicio } : {}),
  })
}

// TAREAS-01b (S-15): cancela un trabajo (un recordatorio diferido que ya no aplica) dentro de la
// transacción del dato. `sql` es obligatorio: no existe la cancelación fuera de una transacción (si la
// transacción se revierte, el trabajo vuelve a estar vivo). Un id que no existe o que ya corrió no
// hace nada.
export const cancelar = async (
  nombre: string,
  id: string,
  { sql }: { sql: EjecutorSql },
): Promise<void> => {
  await obtenerBoss().cancel(nombre, id, { db: sql })
}

// ADMIN-01b (§D-4): cancela una lista de trabajos con un solo `cancel` de pg-boss, dentro de la
// transacción del dato (`sql` obligatorio, como en `cancelar`): si la transacción se revierte, los
// trabajos siguen vivos. Una lista vacía no hace nada.
export const cancelarVarios = async (
  nombre: string,
  ids: readonly string[],
  { sql }: { sql: EjecutorSql },
): Promise<void> => {
  if (ids.length === 0) return
  await obtenerBoss().cancel(nombre, [...ids], { db: sql })
}

// ENVIVO-01d (§E-01d.1): programa una cola con un cron (schedule de pg-boss), sin datos. Solo el
// worker programa (la API arranca con schedule: false). Idempotente: programar otra vez la misma cola
// reemplaza su cron. Las ocurrencias que vencieron con el worker caído no se mandan (missed: skip).
export const programar = async (nombre: string, cron: string): Promise<void> => {
  await obtenerBoss().schedule(nombre, cron, {}, { missed: "skip" })
}

export const asegurarCola = async (nombre: string, opciones: QueueOptions = {}): Promise<void> => {
  await obtenerBoss().createQueue(nombre, opciones)
}

export interface TrabajoParaEncolarEnLote {
  id: string
  datos: object
  // ADMIN-01b (N-09): trabajo diferido; pg-boss lo deja disponible a partir de este momento.
  inicio?: Date
}

// AUTH-03c, §D-C4: encolado en lote dentro de una transacción. `sql` es obligatorio: no existe el
// encolado en lote fuera de una transacción (los trabajos deben nacer con los datos que crea, o
// ninguno). Un solo `insert` de pg-boss, con los trabajos como un único parámetro JSON; heredan
// `retry_limit`, `retry_backoff`, `dead_letter` y la retención de la política de la cola.
export const encolarVarios = async (
  nombre: string,
  trabajos: TrabajoParaEncolarEnLote[],
  { sql }: { sql: EjecutorSql },
): Promise<void> => {
  await obtenerBoss().insert(
    nombre,
    trabajos.map(({ id, datos, inicio }) => ({
      id,
      data: datos,
      ...(inicio ? { startAfter: inicio } : {}),
    })),
    { db: sql },
  )
}

export interface DescripcionDeCola {
  retryLimit: number
  retryDelay: number
  retryBackoff: boolean
  expireInSeconds: number
  deadLetter: string | null
  retentionSeconds: number
  deleteAfterSeconds: number
}

export const describirCola = async (nombre: string): Promise<DescripcionDeCola | null> => {
  const cola = await obtenerBoss().getQueue(nombre)
  if (!cola) return null
  return {
    retryLimit: cola.retryLimit ?? 0,
    retryDelay: cola.retryDelay ?? 0,
    retryBackoff: cola.retryBackoff ?? false,
    expireInSeconds: cola.expireInSeconds ?? 0,
    deadLetter: cola.deadLetter ?? null,
    retentionSeconds: cola.retentionSeconds ?? 0,
    deleteAfterSeconds: cola.deleteAfterSeconds ?? 0,
  }
}

export interface TrabajoRecibido {
  id: string
  datos: unknown
}

// batchSize: 1, siempre (DEC-15): un correo a la vez, muy por debajo del límite de Resend.
export const trabajar = async (
  nombre: string,
  manejador: (trabajo: TrabajoRecibido) => Promise<void>,
  { sondeoSegundos }: { sondeoSegundos?: number } = {},
): Promise<void> => {
  await obtenerBoss().work(
    nombre,
    {
      batchSize: 1,
      ...(sondeoSegundos === undefined ? {} : { pollingIntervalSeconds: sondeoSegundos }),
    },
    async (trabajos) => {
      for (const trabajo of trabajos) {
        await manejador({ id: trabajo.id, datos: trabajo.data })
      }
    },
  )
}

export interface TrabajoFallidoRecibido {
  id: string
  idOriginal: string | null
  // ADMIN-01b (N-02): pg-boss copia los datos del trabajo original al de la cola de fallidos.
  datos: unknown
}

// T-02: el consumidor de la cola de fallidos necesita el id del trabajo original (el eventId,
// C-02), no el de la copia que pg-boss crea al pasarlo a la cola de fallidos. pg-boss 12 lo expone
// como sourceId cuando se pide con includeMetadata: true (dist/plans.js:600, dist/types.d.ts:1048).
export const trabajarFallidos = async (
  nombre: string,
  manejador: (trabajo: TrabajoFallidoRecibido) => Promise<void>,
  { sondeoSegundos }: { sondeoSegundos?: number } = {},
): Promise<void> => {
  await obtenerBoss().work(
    nombre,
    {
      batchSize: 1,
      includeMetadata: true,
      ...(sondeoSegundos === undefined ? {} : { pollingIntervalSeconds: sondeoSegundos }),
    },
    async (trabajos) => {
      for (const trabajo of trabajos) {
        await manejador({ id: trabajo.id, idOriginal: trabajo.sourceId, datos: trabajo.data })
      }
    },
  )
}

export const dejarDeTrabajar = async (nombre: string): Promise<void> => {
  await obtenerBoss().offWork(nombre)
}

export const buscarTrabajo = async (
  nombre: string,
  id: string,
): Promise<{ estado: string; datos: unknown } | null> => {
  const trabajo = await obtenerBoss().getJobById(nombre, id)
  if (!trabajo) return null
  return { estado: trabajo.state, datos: trabajo.data }
}

export const detenerCola = async (): Promise<void> => {
  if (!boss) return
  const instancia = boss
  boss = undefined
  await instancia.stop({ graceful: true, timeout: 30_000, close: true })
}
