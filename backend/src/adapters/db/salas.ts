import { randomBytes } from "node:crypto"

import type { MomentoDeSesiones, RolDeInvitado } from "@campus/shared"

import {
  diferenciaDeInvitados,
  validarInvitados,
  errorInvitadosNoValidos,
  type DatosDeInvitacion,
  type FilaDeSalaParaVista,
} from "../../core/envivo/salas.js"
import {
  comprobarPosicionDelCursor,
  cursorDeSesiones,
  decidirCancelacion,
  decidirEdicion,
  errorSesionNoEncontrada,
  momentoDelAviso,
  motivoSinFilasAfectadas,
  validarSesion,
} from "../../core/envivo/sesiones.js"
import { paginar } from "../../core/paginacion.js"
import {
  enTransaccion,
  ejecutorSqlDe,
  obtenerDb,
  type Ejecutor,
  type EjecutorSql,
} from "./cliente.js"
import { traducirErrorPrisma } from "./errores.js"
import type { Prisma } from "./generated/client.js"
import {
  filtroDelMomento,
  type AvisoDeSesion,
  type ReprogramacionDeSesion,
} from "./sesiones-en-vivo.js"

// ENVIVO-01c (§D-4, §E4.3 y §E4.5). Las salas del administrador: sesiones en vivo sin clase
// (clase_id nulo) con sus invitaciones. Toda consulta filtra por clase_id nulo: el id de una sesión
// de una clase no es una sala. Sin SQL propio (E6 no cambia): el candado es un updateMany de la fila
// de la sala (bloquearSala) y el sexto paso, un findFirst con filtros de relación. Orden de bloqueo:
// la sala, después sus invitaciones (y en 01d, su grabación). La cola no se importa aquí: el handler
// pasa los callbacks, que reciben el ejecutor SQL de esta misma transacción.

const TIPO = "sala"

// S-05 y G-02: el meetingID de una sala, como el de una sesión: 128 bits aleatorios en base64url.
const nuevoMeetingId = (): string => randomBytes(16).toString("base64url")

// El sexto paso (requireInvitacion), en una consulta: la sala por su id con clase_id nulo y, si
// existe, si la persona está invitada directamente o por una clase activa donde está inscrita o es
// maestra. null si no hay sala.
export const buscarDatosDeInvitacion = async (
  salaId: string,
  usuarioId: string,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<DatosDeInvitacion | null> => {
  const sala = await ejecutor.sesionEnVivo.findFirst({
    where: { id: salaId, claseId: null },
    select: {
      id: true,
      invitaciones: {
        where: {
          OR: [
            { usuarioId },
            {
              clase: {
                archivadaEn: null,
                OR: [
                  { inscripciones: { some: { usuarioId } } },
                  { maestros: { some: { maestroId: usuarioId } } },
                ],
              },
            },
          ],
        },
        select: { id: true },
        take: 1,
      },
    },
  })
  if (sala === null) return null
  return { invitado: sala.invitaciones.length > 0 }
}

// El candado de una sala (§E4.3): un updateMany de actualizado_en toma FOR NO KEY UPDATE sobre la
// fila, sin SQL propio, como bloquearClase. Pone en serie editar, borrar y abrir la misma sala.
// count = 0: la sala ya no existe.
export const bloquearSala = async (tx: Prisma.TransactionClient, salaId: string): Promise<void> => {
  const { count } = await tx.sesionEnVivo.updateMany({
    where: { id: salaId, claseId: null },
    data: { actualizadoEn: new Date() },
  })
  if (count === 0) throw errorSesionNoEncontrada(TIPO)
}

const SELECT_SALA = {
  id: true,
  titulo: true,
  inicio: true,
  duracionMinutos: true,
  abiertaEn: true,
  version: true,
  invitaciones: {
    select: {
      clase: { select: { id: true, nombre: true } },
      usuario: { select: { id: true, nombre: true, rol: true } },
    },
  },
} as const

interface FilaDeSala {
  id: string
  titulo: string
  inicio: Date
  duracionMinutos: number
  abiertaEn: Date | null
  version: number
  invitaciones: {
    clase: { id: string; nombre: string } | null
    usuario: { id: string; nombre: string; rol: string } | null
  }[]
}

const porNombre = (a: { nombre: string; id: string }, b: { nombre: string; id: string }): number =>
  a.nombre.localeCompare(b.nombre, "es") || a.id.localeCompare(b.id)

// Las personas invitadas solo pueden ser alumnos o maestros (validarInvitados). Un admin invitado no
// llega aquí; si llegara, es un dato imposible.
const comoRolDeInvitado = (rol: string): RolDeInvitado => {
  if (rol === "estudiante" || rol === "maestro") return rol
  throw new Error("Una persona invitada a una sala no es alumno ni maestro.")
}

const aSala = (fila: FilaDeSala): FilaDeSalaParaVista => ({
  id: fila.id,
  titulo: fila.titulo,
  inicio: fila.inicio,
  duracionMinutos: fila.duracionMinutos,
  abiertaEn: fila.abiertaEn,
  version: fila.version,
  clases: fila.invitaciones
    .flatMap((invitacion) => (invitacion.clase === null ? [] : [invitacion.clase]))
    .sort(porNombre),
  personas: fila.invitaciones
    .flatMap((invitacion) =>
      invitacion.usuario === null
        ? []
        : [
            {
              id: invitacion.usuario.id,
              nombre: invitacion.usuario.nombre,
              rol: comoRolDeInvitado(invitacion.usuario.rol),
            },
          ],
    )
    .sort(porNombre),
})

const leerSalaCon = async (
  tx: Prisma.TransactionClient,
  salaId: string,
): Promise<FilaDeSalaParaVista | null> => {
  const fila = await tx.sesionEnVivo.findFirst({
    where: { id: salaId, claseId: null },
    select: SELECT_SALA,
  })
  return fila === null ? null : aSala(fila)
}

// Una sala con sus invitados (ruta 8): la sala y sus invitaciones en una instantánea.
export const leerSala = (
  salaId: string,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<FilaDeSalaParaVista | null> =>
  enTransaccion(ejecutor, (tx) => leerSalaCon(tx, salaId), { instantaneaUnica: true })

export interface InvitadosDb {
  claseIds: readonly string[]
  usuarioIds: readonly string[]
}

// §D-4 "Sala nueva o editada": una consulta para las clases (existen y están activas) y otra para
// las personas (existen, están activas y no son el admin); core/ decide.
const comprobarInvitados = async (
  tx: Prisma.TransactionClient,
  { claseIds, usuarioIds }: InvitadosDb,
): Promise<void> => {
  const clasesValidas =
    claseIds.length === 0
      ? 0
      : await tx.clase.count({ where: { id: { in: [...claseIds] }, archivadaEn: null } })
  const personasValidas =
    usuarioIds.length === 0
      ? 0
      : await tx.usuario.count({
          where: {
            id: { in: [...usuarioIds] },
            activo: true,
            rol: { in: ["estudiante", "maestro"] },
          },
        })
  validarInvitados({ claseIds, usuarioIds, clasesValidas, personasValidas })
}

// H-02 (§E4.3): una clase invitada que se borra entre la validación y el createMany hace chocar la
// llave foránea; se traduce al mismo 400 de la validación, nunca un 500, y la transacción no deja
// ni la sala ni sus invitaciones.
const crearInvitaciones = async (
  tx: Prisma.TransactionClient,
  salaId: string,
  { claseIds, usuarioIds }: InvitadosDb,
): Promise<void> => {
  if (claseIds.length + usuarioIds.length === 0) return
  await tx.invitacionDeSala
    .createMany({
      data: [
        ...claseIds.map((claseId) => ({ sesionId: salaId, claseId })),
        ...usuarioIds.map((usuarioId) => ({ sesionId: salaId, usuarioId })),
      ],
    })
    .catch((error: unknown) =>
      traducirErrorPrisma(error, {
        alDuplicar: () => errorInvitadosNoValidos(),
        alFaltarReferencia: () => errorInvitadosNoValidos(),
      }),
    )
}

// T-10 (arbitraje de la ronda 1 de 01c): con la sala ya bloqueada, se leen sus invitaciones actuales
// (una consulta); se crean PRIMERO solo las que entran y DESPUÉS se borran, por su id, solo las que
// salen; las que se conservan no se tocan. Así la edición nunca toma la fila de una invitación a una
// clase y luego pide esa clase por la llave foránea, el orden inverso al del borrado definitivo de una
// clase (la clase y después, en cascada, sus invitaciones): no hay ciclo. Si una clase que entra se
// borró en medio, la llave foránea da el 400 de H-02 (crearInvitaciones).
const reemplazarInvitaciones = async (
  tx: Prisma.TransactionClient,
  salaId: string,
  invitados: InvitadosDb,
): Promise<void> => {
  const actuales = await tx.invitacionDeSala.findMany({
    where: { sesionId: salaId },
    select: { id: true, claseId: true, usuarioId: true },
  })
  const { entran, salen } = diferenciaDeInvitados(actuales, invitados)
  await crearInvitaciones(tx, salaId, entran)
  if (salen.length === 0) return
  await tx.invitacionDeSala.deleteMany({ where: { id: { in: salen }, sesionId: salaId } })
}

// Crear una sala (ruta 7): valida con core/ (título, inicio, duración, con los textos de la sala) y
// los invitados, inserta la sala sin clase, sus invitaciones y llama a alGuardar, que encola
// CLASE_POR_COMENZAR con el ejecutor SQL de esta transacción. Si algo lanza, no queda sala,
// invitación ni trabajo.
export const crearSala = (
  {
    id,
    creadoPor,
    trabajoId,
    ahora,
    titulo,
    inicio,
    duracionMinutos,
    invitados,
  }: {
    id: string
    creadoPor: string
    trabajoId: string
    ahora: Date
    titulo: string
    inicio: Date | null
    duracionMinutos: number
    invitados: InvitadosDb
  },
  alGuardar: (sql: EjecutorSql, aviso: AvisoDeSesion) => Promise<void>,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<FilaDeSalaParaVista> =>
  enTransaccion(ejecutor, async (tx) => {
    const validada = validarSesion({ titulo, inicio, duracionMinutos, ahora, tipo: TIPO })
    await comprobarInvitados(tx, invitados)
    await tx.sesionEnVivo.create({
      data: {
        id,
        claseId: null,
        creadoPor,
        titulo: validada.titulo,
        inicio: validada.inicio,
        duracionMinutos: validada.duracionMinutos,
        terminaEn: validada.terminaEn,
        meetingId: nuevoMeetingId(),
        trabajoId,
      },
      select: { id: true },
    })
    await crearInvitaciones(tx, id, invitados)
    await alGuardar(ejecutorSqlDe(tx), {
      sesionEnVivoId: id,
      trabajoId,
      inicio: momentoDelAviso(validada.inicio, ahora),
    })
    const creada = await leerSalaCon(tx, id)
    if (creada === null) throw errorSesionNoEncontrada(TIPO)
    return creada
  })

const leerFilaDeLaSala = (tx: Prisma.TransactionClient, salaId: string) =>
  tx.sesionEnVivo.findFirst({
    where: { id: salaId, claseId: null },
    select: { inicio: true, abiertaEn: true, version: true, trabajoId: true },
  })

// T-09 de 01b con los textos de la sala: la escritura condicionada no tocó filas; se relee la sala
// (otra sentencia: ve lo confirmado) y core/ dice por qué.
const errorSinFilasAfectadas = async (tx: Prisma.TransactionClient, salaId: string) =>
  motivoSinFilasAfectadas(await leerFilaDeLaSala(tx, salaId), TIPO)

// Editar una sala (ruta 9; §E4.3): primero el candado de la sala, después su fila (trabajo_id,
// abierta_en y versión). Decide con core/ (abierta antes que versión), valida, recalcula termina_en,
// sube la versión y reemplaza las invitaciones por diferencia (reemplazarInvitaciones: crea primero
// las que entran y después borra las que salen; T-10). Si cambió el inicio, cancela el trabajo
// vigente y encola otro con idTrabajoNuevo.
export const editarSala = (
  {
    salaId,
    idTrabajoNuevo,
    ahora,
    titulo,
    inicio,
    duracionMinutos,
    version,
    invitados,
  }: {
    salaId: string
    idTrabajoNuevo: string
    ahora: Date
    titulo: string
    inicio: Date
    duracionMinutos: number
    version: number
    invitados: InvitadosDb
  },
  alReprogramar: (sql: EjecutorSql, plan: ReprogramacionDeSesion) => Promise<void>,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<FilaDeSalaParaVista> =>
  enTransaccion(ejecutor, async (tx) => {
    await bloquearSala(tx, salaId)
    const fila = await leerFilaDeLaSala(tx, salaId)
    if (fila === null) throw errorSesionNoEncontrada(TIPO)
    decidirEdicion({
      abiertaEn: fila.abiertaEn,
      versionGuardada: fila.version,
      versionEnviada: version,
      tipo: TIPO,
    })
    const validada = validarSesion({ titulo, inicio, duracionMinutos, ahora, tipo: TIPO })
    await comprobarInvitados(tx, invitados)
    const cambiaElInicio = validada.inicio.getTime() !== fila.inicio.getTime()
    const trabajoId = cambiaElInicio ? idTrabajoNuevo : fila.trabajoId

    const { count } = await tx.sesionEnVivo.updateMany({
      where: { id: salaId, claseId: null, version: fila.version, abiertaEn: null },
      data: {
        titulo: validada.titulo,
        inicio: validada.inicio,
        duracionMinutos: validada.duracionMinutos,
        terminaEn: validada.terminaEn,
        trabajoId,
        version: { increment: 1 },
      },
    })
    if (count === 0) throw await errorSinFilasAfectadas(tx, salaId)

    await reemplazarInvitaciones(tx, salaId, invitados)

    if (cambiaElInicio) {
      await alReprogramar(ejecutorSqlDe(tx), {
        cancelar: fila.trabajoId,
        programar: {
          sesionEnVivoId: salaId,
          trabajoId: idTrabajoNuevo,
          inicio: momentoDelAviso(validada.inicio, ahora),
        },
      })
    }
    const editada = await leerSalaCon(tx, salaId)
    if (editada === null) throw errorSesionNoEncontrada(TIPO)
    return editada
  })

// Borrar una sala (ruta 10; N-10 y §E4.3): primero el candado, después su fila; una abierta no se
// borra (409). Borra la sala con Prisma (sus invitaciones caen en cascada) y llama a alBorrar con el
// trabajo vigente, leído con el candado tomado.
export const borrarSala = (
  { salaId }: { salaId: string },
  alBorrar: (sql: EjecutorSql, trabajoId: string | null) => Promise<void>,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<void> =>
  enTransaccion(ejecutor, async (tx) => {
    await bloquearSala(tx, salaId)
    const fila = await leerFilaDeLaSala(tx, salaId)
    if (fila === null) throw errorSesionNoEncontrada(TIPO)
    decidirCancelacion({ abiertaEn: fila.abiertaEn, tipo: TIPO })
    const { count } = await tx.sesionEnVivo.deleteMany({
      where: { id: salaId, claseId: null, abiertaEn: null },
    })
    if (count === 0) throw await errorSinFilasAfectadas(tx, salaId)
    await alBorrar(ejecutorSqlDe(tx), fila.trabajoId)
  })

export interface SalaParaEntrarDb {
  id: string
  titulo: string
  meetingId: string
  abiertaEn: Date | null
}

// La entrada a una sala (ruta 11): lectura simple por la PK, con clase_id nulo. El meetingID solo
// viaja al proveedor.
export const leerSalaParaEntrar = (
  salaId: string,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<SalaParaEntrarDb | null> =>
  ejecutor.sesionEnVivo.findFirst({
    where: { id: salaId, claseId: null },
    select: { id: true, titulo: true, meetingId: true, abiertaEn: true },
  })

// Después de que el proveedor abrió el aula: una sola sentencia, que espera el candado de la sala si
// otra transacción la edita o la borra. false si la sala ya no existe (404 sin firmar). ENVIVO-01d2b
// (DH-55 a): borra la marca del cierre (cerrada_en): la sala vuelve a «Próximas».
export const marcarSalaAbierta = async (
  { salaId, ahora }: { salaId: string; ahora: Date },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<boolean> => {
  const { count } = await ejecutor.sesionEnVivo.updateMany({
    where: { id: salaId, claseId: null },
    data: { abiertaEn: ahora, cerradaEn: null },
  })
  return count > 0
}

export interface ListaDeSalasDb {
  salas: FilaDeSalaParaVista[]
  siguienteCursor: string | null
  siguienteCursorInicio: Date | null
}

// Las salas del admin (ruta 6; §E4.3): próximas (termina_en >= ahora y sin cerrar, por inicio e id
// ascendentes) o pasadas (termina_en < ahora o cerradas, descendentes; ENVIVO-01d2b), con sus
// invitados. La fila del cursor se lee con
// clase_id nulo (el id de una sesión de una clase da el mismo 400 que uno inexistente), debe cumplir
// el filtro del momento y tener el mismo inicio (T-08). Cursor y página en una sola instantánea.
export const listarSalas = (
  {
    momento,
    cursor,
    cursorInicio,
    limite,
    ahora,
  }: {
    momento: MomentoDeSesiones
    cursor: string | undefined
    cursorInicio: string | undefined
    limite: number
    ahora: Date
  },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<ListaDeSalasDb> =>
  enTransaccion(
    ejecutor,
    async (tx) => {
      const posicion = cursorDeSesiones(cursor, cursorInicio)
      let despues: Prisma.SesionEnVivoWhereInput = {}
      if (posicion !== null) {
        const delCursor = await tx.sesionEnVivo.findFirst({
          where: { id: posicion.id, claseId: null },
          select: { id: true, inicio: true, terminaEn: true, cerradaEn: true },
        })
        const { inicio, id } = comprobarPosicionDelCursor(delCursor, {
          cursorInicio: posicion.inicio,
          momento,
          ahora,
        })
        despues =
          momento === "proximas"
            ? { OR: [{ inicio: { gt: inicio } }, { inicio, id: { gt: id } }] }
            : { OR: [{ inicio: { lt: inicio } }, { inicio, id: { lt: id } }] }
      }
      const proximas = momento === "proximas"
      const direccion = proximas ? "asc" : "desc"
      const filas = await tx.sesionEnVivo.findMany({
        where: { claseId: null, AND: [filtroDelMomento(momento, ahora), despues] },
        select: SELECT_SALA,
        orderBy: [{ inicio: direccion }, { id: direccion }],
        take: limite + 1,
      })
      const { pagina, siguienteCursor } = paginar(filas, limite, (fila) => fila.id)
      const ultima = pagina.at(-1)
      const siguienteCursorInicio =
        siguienteCursor !== null && ultima !== undefined ? ultima.inicio : null
      return { salas: pagina.map(aSala), siguienteCursor, siguienteCursorInicio }
    },
    { instantaneaUnica: true },
  )
