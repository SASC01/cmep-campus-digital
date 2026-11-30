import { formatearFechaLargaConAno } from "@/lib/format"

import { TEXTOS_DE_LA_ENTRADA } from "./data"

// ENVIVO-01f (§E6.B.2, DH-01): la pestaña del aula de una clase en vivo. Compartido por features/envivo
// (01f), los inicios de features/clases (01g1) y las salas del administrador (01h).

// Se abre en el mismo clic, antes de pedir la entrada, para que el navegador no la bloquee; se le corta
// el acceso a esta página (opener). Devuelve la pestaña nueva o null si el navegador la bloqueó.
export const abrirPestanaDelAula = (): Window | null => {
  const pestana = window.open("", "_blank")
  if (pestana !== null) pestana.opener = null
  return pestana
}

// Con la pestaña, le pone el enlace firmado con replace (la página vacía no queda en su historial). Sin
// ella (la bloqueó el navegador), la plataforma va al aula en la misma pestaña. El enlace no se guarda ni
// se muestra.
export const llevarAlAula = (pestana: Window | null, url: string): void => {
  if (pestana === null) {
    window.location.assign(url)
    return
  }
  pestana.location.replace(url)
}

// Si la entrada falla, la pestaña vacía se cierra.
export const cerrarPestana = (pestana: Window | null): void => {
  pestana?.close()
}

// ENVIVO-01g1 (§E7.1): movidas tal cual desde features/envivo/lib.ts, que las reexporta; las usan
// también «Próximas clases en vivo» de los inicios (features/clases).

// Las rutas de la entrada en la API: la de una clase en vivo (ruta 5) y la de una sala (ruta 11).
export const rutaDeEntradaDeSesion = (claseId: string, sesionEnVivoId: string): string =>
  `/api/clases/${claseId}/sesiones-en-vivo/${sesionEnVivoId}/entrada`

export const rutaDeEntradaDeSala = (salaId: string): string => `/api/envivo/salas/${salaId}/entrada`

// Fechas, en la hora local del navegador y en 24 h.
const FORMATO_DE_HORA = new Intl.DateTimeFormat("es-MX", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

const horaDe = (fecha: Date): string => FORMATO_DE_HORA.format(fecha)

export const esHoy = (iso: string, ahora: Date): boolean => {
  const fecha = new Date(iso)
  if (Number.isNaN(fecha.getTime())) return false
  return (
    fecha.getFullYear() === ahora.getFullYear() &&
    fecha.getMonth() === ahora.getMonth() &&
    fecha.getDate() === ahora.getDate()
  )
}

export const textoDeLaInsignia = (iso: string): string =>
  TEXTOS_DE_LA_ENTRADA.insignia(horaDe(new Date(iso)))

export const textoDeFechaDeLaSesion = (iso: string): string => {
  const fecha = new Date(iso)
  return TEXTOS_DE_LA_ENTRADA.fechaYHora(formatearFechaLargaConAno(fecha), horaDe(fecha))
}
