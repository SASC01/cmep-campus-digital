import { claveDeNombre } from "@campus/shared"

import { claveDeMaterial } from "../archivos/politica.js"
import type { ArchivoDeLaCopia, DatosDeLaCopia, RecursoDeLaCopia } from "../clases/duplicado.js"
import { AppError } from "../errores.js"

// ENVIVO-01e2 (§E-01e2.1 y .2; PB-2 a, N-11 y DH-43 a). Los recursos de aprendizaje compartidos con
// las clases vinculadas: al publicar en una clase de origen, cada vinculada activa recibe su propia
// copia, con sus adjuntos (filas nuevas con copia_de; el objeto lo copia el almacén) y su tema por
// nombre. Puro: recibe lo leído con las clases tomadas, la hora y un generador de ids.

// Como el registro de grabaciones (§E-01e.3): si la relectura trae una vinculada que no se tomó, la
// publicación revierte y vuelve a empezar, a lo más tres veces.
export const INTENTOS_AL_PUBLICAR = 3

// RC-01, aprobado por el humano (2026-12-01). La interfaz muestra su genérico ante un 500.
export const errorPublicacionSinConverger = (): AppError =>
  new AppError(
    "PUBLICACION_SIN_CONVERGER",
    "No pudimos publicar el recurso. Inténtalo de nuevo.",
    500,
  )

// Las receptoras: las vinculadas de la relectura (la verdad, T-47) que se tomaron y no están
// archivadas (N-11; DH-43 a: una restaurada recibe desde la restauración), en orden de id y sin
// repetidas.
export const vinculadasQueReciben = (
  vinculadas: readonly { claseId: string }[],
  tomadas: ReadonlyMap<string, { archivada: boolean }>,
): string[] =>
  [...new Set(vinculadas.map((v) => v.claseId))]
    .filter((claseId) => tomadas.get(claseId)?.archivada === false)
    .sort()

export interface ArchivoDelRecurso {
  id: string
  nombre: string
  tipo: string
  tamano: number
  subidoPor: string
  creadoEn: Date
}

export interface RecursoCompartido {
  autorId: string
  titulo: string | null
  texto: string
  nombreDelTema: string | null
  archivos: readonly ArchivoDelRecurso[]
}

export interface TemaDeReceptora {
  id: string
  claseId: string
  nombre: string
}

export interface PlanDeCopiasDeRecurso {
  publicaciones: RecursoDeLaCopia[]
  archivos: ArchivoDeLaCopia[]
}

const compararArchivos = (a: ArchivoDelRecurso, b: ArchivoDelRecurso): number => {
  const porFecha = a.creadoEn.getTime() - b.creadoEn.getTime()
  if (porFecha !== 0) return porFecha
  if (a.id < b.id) return -1
  if (a.id > b.id) return 1
  return 0
}

// Una publicación por receptora (el mismo autor, título y texto; bloque aprendizaje; versión 0) con
// el tema de la receptora cuyo nombre coincide por claveDeNombre, o «Sin tema». Por cada adjunto del
// original, en su orden (creadoEn, id), un archivo confirmado de la receptora, con copia_de = el
// original y creadoEn = ahora + i ms para conservar ese orden (como N-04 de duplicar).
export const planDeCopiasDeRecurso = (
  original: RecursoCompartido,
  receptoras: readonly string[],
  temas: readonly TemaDeReceptora[],
  { ahora, generarId }: Omit<DatosDeLaCopia, "claseId">,
): PlanDeCopiasDeRecurso => {
  const clave = original.nombreDelTema === null ? null : claveDeNombre(original.nombreDelTema)
  const adjuntos = [...original.archivos].sort(compararArchivos)
  const publicaciones: RecursoDeLaCopia[] = []
  const archivos: ArchivoDeLaCopia[] = []
  for (const claseId of receptoras) {
    const tema =
      clave === null
        ? undefined
        : temas.find((t) => t.claseId === claseId && claveDeNombre(t.nombre) === clave)
    const publicacionId = generarId()
    publicaciones.push({
      id: publicacionId,
      claseId,
      autorId: original.autorId,
      tipo: "material",
      titulo: original.titulo,
      texto: original.texto,
      temaId: tema?.id ?? null,
      bloque: "aprendizaje",
      version: 0,
      creadoEn: ahora,
    })
    adjuntos.forEach((adjunto, indice) => {
      const id = generarId()
      archivos.push({
        id,
        claseId,
        publicacionId,
        estado: "confirmado",
        nombre: adjunto.nombre,
        tipo: adjunto.tipo,
        tamano: adjunto.tamano,
        subidoPor: adjunto.subidoPor,
        claveObjeto: claveDeMaterial(claseId, id),
        copiaDe: adjunto.id,
        creadoEn: new Date(ahora.getTime() + indice),
      })
    })
  }
  return { publicaciones, archivos }
}
