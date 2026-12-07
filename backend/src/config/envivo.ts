import type { Env } from "./env.js"

export type AlgoritmoDeFirma = "sha1" | "sha256" | "sha384" | "sha512"

export interface OpcionesDeEnVivo {
  url: string
  secreto: string
  algoritmo: AlgoritmoDeFirma
  cupoPorSala: number
  tamanoMaximoMb: number
}

// Valores por omisión (ENVIVO-01a, DH-04 y §D-6): viven aquí y no en el esquema de env.ts, para que
// el entorno validado no cambie de forma cuando no hay cuenta de BigBlueButton.
const ALGORITMO_POR_OMISION: AlgoritmoDeFirma = "sha256"
// ENVIVO-01b (§E3.1): exportado para que construirApp tenga el cupo aunque no haya cuenta.
export const CUPO_POR_SALA_POR_OMISION = 50
const TAMANO_MAXIMO_MB_POR_OMISION = 4096

// ENVIVO-01d2a (DH-32 a, con DH-58 a): la página a la que vuelve quien sale del aula, la ruta neutral
// /inicio del frontend sobre la raíz de URL_PUBLICA_FRONTEND. Sin la variable, null: no se manda
// logoutURL. Va aparte de opcionesDeEnVivo, cuyo objeto no cambia.
export const urlDeSalidaDelAula = (env: Env): string | null => {
  if (env.URL_PUBLICA_FRONTEND === undefined) return null
  return new URL("/inicio", env.URL_PUBLICA_FRONTEND).toString()
}

// El aviso que la API escribe una vez al arrancar si hay cuenta del proveedor y no hay URL de salida
// (solo fuera de production: ahí env.ts no la deja arrancar sin ella). Sin la URL, el secreto ni
// ningún dato de la cuenta.
export const avisoDeSalidaDelAula = (env: Env): string | null => {
  if (env.BBB_URL === undefined || env.URL_PUBLICA_FRONTEND !== undefined) return null
  return "Sin URL_PUBLICA_FRONTEND: al terminar una clase en vivo, el proveedor deja a cada quien en su página."
}

// Único puente entre las variables BBB_* y adapters/live: adapters/ no lee process.env. Sin la cuenta
// (env.ts exige las dos juntas) no hay proveedor (null) y las clases en vivo responden 503.
export const opcionesDeEnVivo = (env: Env): OpcionesDeEnVivo | null => {
  if (env.BBB_URL === undefined || env.BBB_SECRET === undefined) return null
  return {
    url: env.BBB_URL,
    secreto: env.BBB_SECRET,
    algoritmo: env.BBB_CHECKSUM ?? ALGORITMO_POR_OMISION,
    cupoPorSala: env.ENVIVO_CUPO_POR_SALA ?? CUPO_POR_SALA_POR_OMISION,
    tamanoMaximoMb: env.GRABACION_TAMANO_MAXIMO_MB ?? TAMANO_MAXIMO_MB_POR_OMISION,
  }
}
