// ENVIVO-01f (§E6.B.1, S-1F1): la conversión entre el control de fecha y hora del navegador y UTC ISO
// 8601, compartida por features/tareas (la fecha límite) y features/envivo (el inicio de una clase en
// vivo). Movida tal cual desde features/tareas/lib.ts, que la reexporta con los mismos nombres.

const dosDigitos = (n: number): string => String(n).padStart(2, "0")

// `datetime-local` da "2026-10-06T14:30" sin zona: es la hora del navegador (RNF-07). Se manda al
// servidor en UTC ISO 8601 (regla 7). Una cadena vacía o que no es una fecha da "", que el esquema
// del formulario rechaza con su mensaje.
export const fechaLocalAIso = (valor: string): string => {
  if (valor.trim() === "") return ""
  const fecha = new Date(valor)
  if (Number.isNaN(fecha.getTime())) return ""
  return fecha.toISOString()
}

// Lo contrario, para cargar un dato en el formulario: la fecha UTC del servidor, en la hora local
// del navegador y con la forma que pide `datetime-local`.
export const isoAFechaLocal = (iso: string): string => {
  const fecha = new Date(iso)
  if (Number.isNaN(fecha.getTime())) return ""
  const dia = `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`
  return `${dia}T${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}`
}
