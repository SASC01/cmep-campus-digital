import { AppError } from "../errores.js"

// ENVIVO-01e (§E-01e.1; DH-12 a). Las reglas puras de un vínculo entre clases: la clase que recibe y
// su clase de origen. El adaptador las aplica dentro de la transacción, con las dos clases tomadas en
// orden de id, así nadie cambia las cadenas en medio.

// VC-01, aprobado por el humano (2026-12-01).
export const errorVinculoASiMisma = (): AppError =>
  new AppError(
    "VINCULO_A_SI_MISMA",
    "Una clase no puede recibir de sí misma. Elige otra clase de origen.",
    409,
  )

export const errorClaseDeOrigenNoEncontrada = (): AppError =>
  new AppError("CLASE_DE_ORIGEN_NO_ENCONTRADA", "No encontramos esa clase de origen.", 404)

export const errorClaseDeOrigenArchivada = (): AppError =>
  new AppError("CLASE_DE_ORIGEN_ARCHIVADA", "La clase de origen está archivada.", 409)

export const errorOrigenRecibeDeOtra = (): AppError =>
  new AppError(
    "VINCULO_EN_CADENA",
    "Esa clase ya recibe de otra clase: no puede ser clase de origen.",
    409,
  )

export const errorClaseYaEsOrigen = (): AppError =>
  new AppError(
    "VINCULO_EN_CADENA",
    "Esta clase ya es clase de origen de otra: no puede recibir.",
    409,
  )

// VC-02, aprobado por el humano (2026-12-01).
export const errorVinculoNoEncontrado = (): AppError =>
  new AppError("VINCULO_NO_ENCONTRADO", "Esta clase no recibe de ninguna clase de origen.", 404)

// El orden es parte de la regla: la misma clase, el origen que no existe, el origen archivado, el
// origen que ya recibe de otra y, al final, la que recibe que ya es origen de otra (sin cadenas).
export const decidirVinculo = ({
  claseId,
  origenId,
  origen,
  origenRecibeDeOtra,
  claseEsOrigen,
}: {
  claseId: string
  origenId: string
  origen: { archivada: boolean } | null
  origenRecibeDeOtra: boolean
  claseEsOrigen: boolean
}): AppError | null => {
  if (claseId.toLowerCase() === origenId.toLowerCase()) return errorVinculoASiMisma()
  if (origen === null) return errorClaseDeOrigenNoEncontrada()
  if (origen.archivada) return errorClaseDeOrigenArchivada()
  if (origenRecibeDeOtra) return errorOrigenRecibeDeOtra()
  if (claseEsOrigen) return errorClaseYaEsOrigen()
  return null
}

// Quitar un vínculo que no existe.
export const decidirQuitarVinculo = (existia: boolean): AppError | null =>
  existia ? null : errorVinculoNoEncontrado()
