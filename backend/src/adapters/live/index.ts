import type { OpcionesDeEnVivo } from "../../config/envivo.js"
import type { ProveedorDeAula } from "../../core/envivo/proveedor.js"
import { crearProveedorBbb, type DependenciasDeBbb, envivoNoDisponible } from "./bbb.js"

export { envivoNoDisponible } from "./bbb.js"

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
  dependencias: DependenciasDeBbb = { fetch: (entrada, init) => fetch(entrada, init) },
): ProveedorDeAula => {
  if (opciones === null) return proveedorNoDisponible
  return crearProveedorBbb(opciones, dependencias)
}
