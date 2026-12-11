import type { OpcionesDeEnVivo } from "../../config/envivo.js"
import type {
  FuenteDelVideo,
  ProveedorDeGrabaciones,
} from "../../core/envivo/fuentes-de-grabaciones.js"
import type { ProveedorDeAula } from "../../core/envivo/proveedor.js"
import {
  crearProveedorBbb,
  crearProveedorDeGrabacionesBbb,
  type DependenciasDeBbb,
  envivoNoDisponible,
} from "./bbb.js"

export { envivoNoDisponible } from "./bbb.js"

const DEPENDENCIAS_POR_OMISION: DependenciasDeBbb = {
  fetch: (entrada, init) => fetch(entrada, init),
}

// Sin la cuenta del proveedor (DH-18 a) la API arranca igual: cada operación responde 503
// ENVIVO_NO_DISPONIBLE. enlaceDeEntrada es síncrona, así que lanza en el acto.
const proveedorNoDisponible: ProveedorDeAula = {
  abrirSala: () => Promise.reject(envivoNoDisponible()),
  enlaceDeEntrada: () => {
    throw envivoNoDisponible()
  },
  estadoDeLaSala: () => Promise.reject(envivoNoDisponible()),
}

export const crearProveedorDeAula = (
  opciones: OpcionesDeEnVivo | null,
  dependencias: DependenciasDeBbb = DEPENDENCIAS_POR_OMISION,
): ProveedorDeAula => {
  if (opciones === null) return proveedorNoDisponible
  return crearProveedorBbb(opciones, dependencias)
}

// ENVIVO-01d (§E-01d.1 y .2): las grabaciones, con la misma cuenta. Sin ella, 503 en cada operación.
const proveedorDeGrabacionesNoDisponible: ProveedorDeGrabaciones = {
  grabacionesDeReuniones: () => Promise.reject(envivoNoDisponible()),
  reproductorDe: () => Promise.reject(envivoNoDisponible()),
}

export const crearProveedorDeGrabaciones = (
  opciones: OpcionesDeEnVivo | null,
  { soloHttps }: { soloHttps: boolean },
  dependencias: DependenciasDeBbb = DEPENDENCIAS_POR_OMISION,
): ProveedorDeGrabaciones => {
  if (opciones === null) return proveedorDeGrabacionesNoDisponible
  return crearProveedorDeGrabacionesBbb(opciones, dependencias, { soloHttps })
}

// DH-27 a y decisión 4 de §E8.9: la fuente del MP4 todavía no tiene implementación del proveedor. Su
// adaptador por omisión dice «no disponible» y el sondeo no encola ninguna copia. Cuando llegue la API
// del MP4, su adaptador va en un archivo aparte, sin tocar bbb.ts.
const fuenteDelVideoNoDisponible: FuenteDelVideo = {
  disponible: false,
  obtenerVideo: () => Promise.resolve(null),
}

export const crearFuenteDelVideo = (): FuenteDelVideo => fuenteDelVideoNoDisponible
