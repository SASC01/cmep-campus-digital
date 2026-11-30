// ENVIVO-01h2 (§E9.1): subió tal cual desde features/clases/lib.ts (CLASES-03), porque ahora la usan
// también la barra inferior del marco (components/layout). features/clases la reexporta.

// Lo que se mide de una opción y de su panel desplazable (en px).
export interface MedidaDeOpcion {
  offsetLeft: number
  offsetWidth: number
}

export interface MedidaDelPanel {
  scrollLeft: number
  clientWidth: number
}

// El scrollLeft que deja la opción entera a la vista dentro de su panel, o null si ya lo está. Si la
// opción es más ancha que el panel, se alinea su inicio.
export const desplazamientoParaVer = (
  panel: MedidaDelPanel,
  opcion: MedidaDeOpcion,
): number | null => {
  const inicio = opcion.offsetLeft
  const fin = opcion.offsetLeft + opcion.offsetWidth
  if (inicio < panel.scrollLeft) return inicio
  if (fin <= panel.scrollLeft + panel.clientWidth) return null
  if (opcion.offsetWidth >= panel.clientWidth) return inicio
  return fin - panel.clientWidth
}
