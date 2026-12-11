import { errorClaseArchivada } from "../../core/clases/archivada.js"
import {
  decidirQuitarVinculo,
  decidirVinculo,
  errorClaseDeOrigenNoEncontrada,
} from "../../core/envivo/vinculos.js"
import { esAppError } from "../../core/errores.js"
import { paginar } from "../../core/paginacion.js"
import { bloquearClase } from "./bloqueo-clase.js"
import { enTransaccion, obtenerDb, type Ejecutor } from "./cliente.js"
import type { Prisma } from "./generated/client.js"
import { copiarReferenciasDeOrigen } from "./grabaciones.js"

// ENVIVO-01e (§E-01e.1 a .3). Los vínculos entre clases: la que recibe (clase_id, llave primaria) y su
// clase de origen. Sin SQL propio (E6 de bloqueo-usuario): el candado es bloquearClase, y la copia de
// las referencias vive en grabaciones.ts. Orden de bloqueo (§E-01e.3): las clases, en orden de id,
// antes de tocar nada más; nadie toma una clase después de una grabación.

export interface ClaseDelVinculoDb {
  id: string
  nombre: string
  archivada: boolean
}

export interface VinculoDb {
  clase: ClaseDelVinculoDb
  origen: ClaseDelVinculoDb
  creadoEn: Date
}

const SELECT_CLASE = { id: true, nombre: true, archivadaEn: true } as const

const claseDelVinculo = (fila: {
  id: string
  nombre: string
  archivadaEn: Date | null
}): ClaseDelVinculoDb => ({
  id: fila.id,
  nombre: fila.nombre,
  archivada: fila.archivadaEn !== null,
})

const esSinAccesoALaClase = (error: unknown): boolean =>
  esAppError(error) && error.codigo === "SIN_ACCESO_A_LA_CLASE"

// Ruta 20 (§E-01e.1): vincular o cambiar de origen, en una transacción. 1. La misma clase, sin tomar
// nada. 2. Las dos clases con bloquearClase en orden de id; un origen que ya no existe se traduce aquí,
// y solo aquí, a 404 CLASE_DE_ORIGEN_NO_ENCONTRADA (la que recibe, 403 como toda ruta con :claseId).
// 3. Con las dos tomadas, lee lo que decide (nadie lo cambia en medio: todo escritor de un vínculo toma
// la clase que recibe). 4. core/ decide. 5. upsert (el mismo origen es idempotente; otro lo cambia y
// renueva creado_en). 6. La copia de las referencias del origen (DH-39 a).
export const vincularClase = (
  { claseId, origenId }: { claseId: string; origenId: string },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<VinculoDb> =>
  enTransaccion(ejecutor, async (tx) => {
    const mismaClase = decidirVinculo({
      claseId,
      origenId,
      origen: { archivada: false },
      origenRecibeDeOtra: false,
      claseEsOrigen: false,
    })
    if (mismaClase !== null) throw mismaClase

    for (const id of [claseId, origenId].sort()) {
      try {
        await bloquearClase(tx, id)
      } catch (error) {
        if (id === origenId && esSinAccesoALaClase(error)) throw errorClaseDeOrigenNoEncontrada()
        throw error
      }
    }

    const clases = await tx.clase.findMany({
      where: { id: { in: [claseId, origenId] } },
      select: SELECT_CLASE,
    })
    const clase = clases.find((fila) => fila.id === claseId)
    const origen = clases.find((fila) => fila.id === origenId)
    if (clase === undefined) throw new Error("La clase tomada no se leyó.")
    if (clase.archivadaEn !== null) throw errorClaseArchivada()
    const delOrigen = await tx.claseVinculada.findUnique({
      where: { claseId: origenId },
      select: { claseId: true },
    })
    const comoOrigen = await tx.claseVinculada.findFirst({
      where: { origenId: claseId },
      select: { claseId: true },
    })
    const error = decidirVinculo({
      claseId,
      origenId,
      origen: origen === undefined ? null : { archivada: origen.archivadaEn !== null },
      origenRecibeDeOtra: delOrigen !== null,
      claseEsOrigen: comoOrigen !== null,
    })
    if (error !== null) throw error

    const actual = await tx.claseVinculada.findUnique({
      where: { claseId },
      select: { origenId: true },
    })
    if (actual?.origenId !== origenId) {
      await tx.claseVinculada.upsert({
        where: { claseId },
        create: { claseId, origenId },
        update: { origenId, creadoEn: new Date() },
        select: { claseId: true },
      })
    }
    await copiarReferenciasDeOrigen(tx, { claseId, origenId })

    const vinculo = await tx.claseVinculada.findUnique({
      where: { claseId },
      select: {
        creadoEn: true,
        clase: { select: SELECT_CLASE },
        origen: { select: SELECT_CLASE },
      },
    })
    if (vinculo === null) throw new Error("El vínculo recién escrito no se leyó.")
    return {
      clase: claseDelVinculo(vinculo.clase),
      origen: claseDelVinculo(vinculo.origen),
      creadoEn: vinculo.creadoEn,
    }
  })

// Ruta 21 (§E-01e.1): quitar el vínculo, con la clase que recibe tomada. Conserva lo recibido (DH-12
// a): no borra ninguna referencia. No toma el origen (§E-01e.3).
export const quitarVinculo = (claseId: string, ejecutor: Ejecutor = obtenerDb()): Promise<void> =>
  enTransaccion(ejecutor, async (tx) => {
    await bloquearClase(tx, claseId)
    const { count } = await tx.claseVinculada.deleteMany({ where: { claseId } })
    const error = decidirQuitarVinculo(count > 0)
    if (error !== null) throw error
  })

export interface ListaDeVinculosDb {
  vinculos: VinculoDb[]
  siguienteCursor: string | null
}

// Ruta 19 (§E-01e.1): los vínculos en orden de clase_id (la llave primaria, que no cambia ni se
// repite: el cursor no lleva posición y uno ya quitado no da error), con los nombres de las dos
// clases por relación, en la instantánea única.
export const listarVinculos = (
  { cursor, limite }: { cursor: string | undefined; limite: number },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<ListaDeVinculosDb> =>
  enTransaccion(
    ejecutor,
    async (tx) => {
      const despues: Prisma.ClaseVinculadaWhereInput =
        cursor === undefined ? {} : { claseId: { gt: cursor } }
      const filas = await tx.claseVinculada.findMany({
        where: despues,
        select: {
          claseId: true,
          creadoEn: true,
          clase: { select: SELECT_CLASE },
          origen: { select: SELECT_CLASE },
        },
        orderBy: { claseId: "asc" },
        take: limite + 1,
      })
      const { pagina, siguienteCursor } = paginar(filas, limite, (fila) => fila.claseId)
      return {
        vinculos: pagina.map((fila) => ({
          clase: claseDelVinculo(fila.clase),
          origen: claseDelVinculo(fila.origen),
          creadoEn: fila.creadoEn,
        })),
        siguienteCursor,
      }
    },
    { instantaneaUnica: true },
  )
