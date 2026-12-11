import { randomBytes } from "node:crypto"

import type { MomentoDeSesiones } from "@campus/shared"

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
import { bloquearClase } from "./bloqueo-clase.js"
import {
  enTransaccion,
  ejecutorSqlDe,
  obtenerDb,
  type Ejecutor,
  type EjecutorSql,
} from "./cliente.js"
import type { Prisma } from "./generated/client.js"

// ENVIVO-01b (§D-4, §E2.2; S-05). Las clases en vivo de una clase. Toda consulta filtra por la clase
// de la ruta: una sesión de otra clase es "no encontrada", sin escribir ni revelar nada. Sin SQL
// propio: el candado es bloquearClase (pone en serie programar, editar y cancelar en la misma clase)
// y abierta_en se marca con un updateMany. La cola no se importa aquí: el handler pasa los callbacks
// (alGuardar, alReprogramar, alCancelar), que reciben el ejecutor SQL de esta misma transacción.

export interface SesionEnVivoDb {
  id: string
  titulo: string
  inicio: Date
  duracionMinutos: number
  abiertaEn: Date | null
  version: number
  // ENVIVO-01ja (§E10.7): la serie de la sesión, o null si es suelta.
  serie: { id: string; dias: number; hasta: Date; zona: string; version: number } | null
}

const SELECT_SESION = {
  id: true,
  titulo: true,
  inicio: true,
  duracionMinutos: true,
  abiertaEn: true,
  version: true,
  serie: { select: { id: true, dias: true, hasta: true, zona: true, version: true } },
} as const

// S-05: 128 bits aleatorios en base64url (22 caracteres, sin comas ni separadores). Nunca se deriva
// del id de la fila ni de la clase, y nunca sale en una respuesta. ENVIVO-01ja: se exporta para las
// sesiones de una serie (series-en-vivo.ts).
export const nuevoMeetingId = (): string => randomBytes(16).toString("base64url")

// El aviso diferido de una sesión: su id de trabajo y cuándo corre.
export interface AvisoDeSesion {
  sesionEnVivoId: string
  trabajoId: string
  inicio: Date
}

// Programar (§D-4): bloquea la clase, valida con core/ (título, inicio, duración), inserta la sesión
// con su termina_en y el id del trabajo, y llama a alGuardar, que encola CLASE_POR_COMENZAR con el
// ejecutor SQL de esta transacción. Si algo lanza, no queda sesión ni trabajo.
export const programarSesion = (
  {
    id,
    claseId,
    creadoPor,
    trabajoId,
    ahora,
    titulo,
    inicio,
    duracionMinutos,
  }: {
    id: string
    claseId: string
    creadoPor: string
    trabajoId: string
    ahora: Date
    titulo: string
    inicio: Date | null
    duracionMinutos: number
  },
  alGuardar: (sql: EjecutorSql, aviso: AvisoDeSesion) => Promise<void>,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<SesionEnVivoDb> =>
  enTransaccion(ejecutor, async (tx) => {
    await bloquearClase(tx, claseId)
    const validada = validarSesion({ titulo, inicio, duracionMinutos, ahora })
    const creada = await tx.sesionEnVivo.create({
      data: {
        id,
        claseId,
        creadoPor,
        titulo: validada.titulo,
        inicio: validada.inicio,
        duracionMinutos: validada.duracionMinutos,
        terminaEn: validada.terminaEn,
        meetingId: nuevoMeetingId(),
        trabajoId,
      },
      select: SELECT_SESION,
    })
    await alGuardar(ejecutorSqlDe(tx), {
      sesionEnVivoId: id,
      trabajoId,
      inicio: momentoDelAviso(validada.inicio, ahora),
    })
    return creada
  })

// Qué hacer con el trabajo al editar (regla 8): si el inicio cambió, cancelar el vigente y programar
// otro con un id nuevo; si no, nada.
export interface ReprogramacionDeSesion {
  cancelar: string | null
  programar: AvisoDeSesion | null
}

const leerFilaDeLaClase = (
  tx: Prisma.TransactionClient,
  { claseId, sesionEnVivoId }: { claseId: string; sesionEnVivoId: string },
) =>
  tx.sesionEnVivo.findFirst({
    where: { id: sesionEnVivoId, claseId },
    select: { ...SELECT_SESION, trabajoId: true },
  })

// T-09: el updateMany o el deleteMany condicionado no tocó ninguna fila porque otra transacción la
// cambió en medio (la entrada de un moderador marca abierta_en sin tomar la clase). La fila se relee
// (otra sentencia: ve lo confirmado) y core/ dice por qué: 404, 409 SESION_YA_INICIADA o 409
// SESION_MODIFICADA.
const errorSinFilasAfectadas = async (
  tx: Prisma.TransactionClient,
  ids: { claseId: string; sesionEnVivoId: string },
) => motivoSinFilasAfectadas(await leerFilaDeLaClase(tx, ids))

// Editar (§D-4, §E2.2): bloquea la clase, lee la sesión dentro de ella (404 si no está), decide con
// core/ (abierta antes que versión), valida, recalcula termina_en y sube la versión. Si cambió el
// inicio, cancela el trabajo vigente y encola otro con idTrabajoNuevo; si solo cambió la duración o el
// título, el trabajo no se toca.
export const editarSesion = (
  {
    claseId,
    sesionEnVivoId,
    idTrabajoNuevo,
    ahora,
    titulo,
    inicio,
    duracionMinutos,
    version,
  }: {
    claseId: string
    sesionEnVivoId: string
    idTrabajoNuevo: string
    ahora: Date
    titulo: string
    inicio: Date
    duracionMinutos: number
    version: number
  },
  alReprogramar: (sql: EjecutorSql, plan: ReprogramacionDeSesion) => Promise<void>,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<SesionEnVivoDb> =>
  enTransaccion(ejecutor, async (tx) => {
    await bloquearClase(tx, claseId)
    const fila = await leerFilaDeLaClase(tx, { claseId, sesionEnVivoId })
    if (fila === null) throw errorSesionNoEncontrada()
    decidirEdicion({
      abiertaEn: fila.abiertaEn,
      versionGuardada: fila.version,
      versionEnviada: version,
    })
    const validada = validarSesion({ titulo, inicio, duracionMinutos, ahora })
    const cambiaElInicio = validada.inicio.getTime() !== fila.inicio.getTime()
    const trabajoId = cambiaElInicio ? idTrabajoNuevo : fila.trabajoId

    const { count } = await tx.sesionEnVivo.updateMany({
      where: { id: sesionEnVivoId, claseId, version: fila.version, abiertaEn: null },
      data: {
        titulo: validada.titulo,
        inicio: validada.inicio,
        duracionMinutos: validada.duracionMinutos,
        terminaEn: validada.terminaEn,
        trabajoId,
        version: { increment: 1 },
      },
    })
    if (count === 0) throw await errorSinFilasAfectadas(tx, { claseId, sesionEnVivoId })

    if (cambiaElInicio) {
      await alReprogramar(ejecutorSqlDe(tx), {
        cancelar: fila.trabajoId,
        programar: {
          sesionEnVivoId,
          trabajoId: idTrabajoNuevo,
          inicio: momentoDelAviso(validada.inicio, ahora),
        },
      })
    }
    const editada = await tx.sesionEnVivo.findFirst({
      where: { id: sesionEnVivoId, claseId },
      select: SELECT_SESION,
    })
    if (editada === null) throw errorSesionNoEncontrada()
    return editada
  })

// Cancelar (§D-4): bloquea la clase, lee la sesión dentro de ella (404 si no está), decide con core/
// (una abierta no se cancela), borra la fila con Prisma y llama a alCancelar con el trabajo vigente.
export const cancelarSesion = (
  { claseId, sesionEnVivoId }: { claseId: string; sesionEnVivoId: string },
  alCancelar: (sql: EjecutorSql, trabajoId: string | null) => Promise<void>,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<void> =>
  enTransaccion(ejecutor, async (tx) => {
    await bloquearClase(tx, claseId)
    const fila = await leerFilaDeLaClase(tx, { claseId, sesionEnVivoId })
    if (fila === null) throw errorSesionNoEncontrada()
    decidirCancelacion({ abiertaEn: fila.abiertaEn })
    const { count } = await tx.sesionEnVivo.deleteMany({
      where: { id: sesionEnVivoId, claseId, abiertaEn: null },
    })
    if (count === 0) throw await errorSinFilasAfectadas(tx, { claseId, sesionEnVivoId })
    await alCancelar(ejecutorSqlDe(tx), fila.trabajoId)
  })

export interface SesionParaEntrarDb {
  id: string
  titulo: string
  meetingId: string
  abiertaEn: Date | null
}

// La entrada (§D-4): lectura simple por la PK, dentro de la clase. El meetingID solo viaja al proveedor.
export const leerSesionParaEntrar = (
  { claseId, sesionEnVivoId }: { claseId: string; sesionEnVivoId: string },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<SesionParaEntrarDb | null> =>
  ejecutor.sesionEnVivo.findFirst({
    where: { id: sesionEnVivoId, claseId },
    select: { id: true, titulo: true, meetingId: true, abiertaEn: true },
  })

// ENVIVO-01d2a (DH-30 a, con DH-57 a): el grupo de una clase, los alumnos inscritos con cuenta activa,
// también los restringidos por pago. Los maestros y la administración entran como moderadores y los
// cubre el margen del adaptador. Un count por la llave de inscripciones (clase_id, usuario_id) y la
// de usuarios; sin SQL propio. Se cuenta en cada entrada: al abrir el aula y al decidir a un asistente.
export const contarGrupoDeLaClase = (
  claseId: string,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<number> => ejecutor.inscripcion.count({ where: { claseId, usuario: { activo: true } } })

// Después de que el proveedor abrió el aula (fuera de transacción): una sola sentencia. false si la
// sesión ya no existe en esa clase (se canceló mientras se abría): el handler responde 404 sin firmar.
// ENVIVO-01d2b (DH-55 a): la entrada de un moderador borra la marca del cierre (cerrada_en) en la
// misma sentencia: la sesión vuelve a «Próximas».
export const marcarSesionAbierta = async (
  { claseId, sesionEnVivoId, ahora }: { claseId: string; sesionEnVivoId: string; ahora: Date },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<boolean> => {
  const { count } = await ejecutor.sesionEnVivo.updateMany({
    where: { id: sesionEnVivoId, claseId },
    data: { abiertaEn: ahora, cerradaEn: null },
  })
  return count > 0
}

// ENVIVO-01d2b (§E-01d2.2, DH-29 a): el filtro de cada lista, el mismo que esDelMomento de core/.
// Próximas: termina_en >= ahora y sin cerrar; anteriores: termina_en < ahora o cerrada por el cierre.
// La condición nueva se lee en la fila: los índices de cada lista no cambian.
export const filtroDelMomento = (
  momento: MomentoDeSesiones,
  ahora: Date,
): Prisma.SesionEnVivoWhereInput =>
  momento === "proximas"
    ? { terminaEn: { gte: ahora }, cerradaEn: null }
    : { OR: [{ terminaEn: { lt: ahora } }, { cerradaEn: { not: null } }] }

export interface ListaDeSesionesDb {
  sesiones: SesionEnVivoDb[]
  siguienteCursor: string | null
  siguienteCursorInicio: Date | null
}

// Las sesiones de una clase (§E2.2): próximas (termina_en >= ahora y sin cerrar, por inicio e id
// ascendentes) o pasadas (termina_en < ahora o cerradas, descendentes; ENVIVO-01d2b), de `limite` en `limite`. El cursor viaja con su posición
// (cursorInicio, el siguienteCursorInicio que se entregó): la fila del cursor se lee dentro de la clase,
// debe cumplir el filtro del momento y su inicio debe coincidir como texto; si no, 400 (T-08). Cursor
// y página en una sola instantánea.
export const listarSesiones = (
  {
    claseId,
    momento,
    cursor,
    cursorInicio,
    limite,
    ahora,
  }: {
    claseId: string
    momento: MomentoDeSesiones
    cursor: string | undefined
    cursorInicio: string | undefined
    limite: number
    ahora: Date
  },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<ListaDeSesionesDb> =>
  enTransaccion(
    ejecutor,
    async (tx) => {
      const posicion = cursorDeSesiones(cursor, cursorInicio)
      let despues: Prisma.SesionEnVivoWhereInput = {}
      if (posicion !== null) {
        const delCursor = await tx.sesionEnVivo.findFirst({
          where: { id: posicion.id, claseId },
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
        where: { claseId, AND: [filtroDelMomento(momento, ahora), despues] },
        select: SELECT_SESION,
        orderBy: [{ inicio: direccion }, { id: direccion }],
        take: limite + 1,
      })
      const { pagina, siguienteCursor } = paginar(filas, limite, (fila) => fila.id)
      const ultima = pagina.at(-1)
      const siguienteCursorInicio =
        siguienteCursor !== null && ultima !== undefined ? ultima.inicio : null
      return { sesiones: pagina, siguienteCursor, siguienteCursorInicio }
    },
    { instantaneaUnica: true },
  )
