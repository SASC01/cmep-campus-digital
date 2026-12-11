// ENVIVO-01ja (§E10.4 y §E10.6): la expansión de una serie de clases en vivo a sus fechas. Lógica pura,
// sin dependencias (solo Intl): la usan core/ y la línea del conteo del cliente, para que no puedan
// diferir. Las fechas (AAAA-MM-DD) y la hora (HH:mm, 24 h) son locales de la zona de la serie; las
// fechas se recorren como calendario (Date.UTC día por día) y solo la hora de cada una pasa a un
// instante.

export const MESES_MAXIMOS_DE_LA_SERIE = 6

// La misma regla que DIAS_MAXIMOS_DE_ANTICIPACION de envivo.ts. No se importa de ahí porque envivo.ts
// importa este archivo y se formaría un ciclo de importación; una prueba compara los dos valores.
export const DIAS_MAXIMOS_DE_ANTICIPACION_DE_LA_SERIE = 366

const MS_POR_MINUTO = 60_000
const MS_POR_DIA = 24 * 60 * MS_POR_MINUTO

const MENSAJE_FIN_ANTES_DEL_INICIO = "La fecha de fin debe ser igual o posterior a la de inicio"
const MENSAJE_FIN_ANTES_DE_ESTA_CLASE =
  "La fecha de fin debe ser igual o posterior a la de esta clase"
const MENSAJE_SERIE_DEMASIADO_LARGA = `La serie puede durar hasta ${MESES_MAXIMOS_DE_LA_SERIE} meses`
const MENSAJE_COLA_DEMASIADO_LARGA = `La serie puede durar hasta ${MESES_MAXIMOS_DE_LA_SERIE} meses desde esta clase`
const MENSAJE_INICIO_ANTES_DE_HOY = "La fecha de inicio no puede ser anterior a hoy"
const MENSAJE_SIN_CLASES = "No hay ninguna clase en esos días entre las dos fechas"
const MENSAJE_DEMASIADO_ADELANTE = `La serie se puede programar hasta ${DIAS_MAXIMOS_DE_ANTICIPACION_DE_LA_SERIE} días adelante`

export type ModoDeLaSerie = "nueva" | "cola"

export interface ErrorDeLaSerie {
  tipo: "error"
  campo: "desde" | "hasta"
  mensaje: string
}

export type ResultadoDeLaSerie = ErrorDeLaSerie | { tipo: "ok"; inicios: Date[] }

export interface DatosDeLaExpansion {
  dias: readonly number[]
  hora: string
  desde: string
  hasta: string
  zona: string
  fechasOcupadas: ReadonlySet<string>
}

export interface DatosDeLaRevision extends DatosDeLaExpansion {
  ahora: Date
  modo: ModoDeLaSerie
}

const PATRON_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/
const PATRON_HORA = /^([01]\d|2[0-3]):([0-5]\d)$/

const formatos = new Map<string, Intl.DateTimeFormat>()

// Un formateador por zona: el cálculo de una serie lo pide cientos de veces.
const formatoDe = (zona: string): Intl.DateTimeFormat => {
  const guardado = formatos.get(zona)
  if (guardado) return guardado
  const formato = new Intl.DateTimeFormat("en-US", {
    timeZone: zona,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
  formatos.set(zona, formato)
  return formato
}

interface PartesLocales {
  ano: number
  mes: number
  dia: number
  hora: number
  minuto: number
  segundo: number
}

const partesLocales = (instanteMs: number, zona: string): PartesLocales => {
  const partes = formatoDe(zona).formatToParts(new Date(instanteMs))
  const valor = (tipo: Intl.DateTimeFormatPartTypes): number =>
    Number(partes.find((parte) => parte.type === tipo)?.value)
  return {
    ano: valor("year"),
    mes: valor("month"),
    dia: valor("day"),
    hora: valor("hour"),
    minuto: valor("minute"),
    segundo: valor("second"),
  }
}

const dosDigitos = (numero: number): string => String(numero).padStart(2, "0")

const fechaDePartes = (partes: PartesLocales): string =>
  `${String(partes.ano).padStart(4, "0")}-${dosDigitos(partes.mes)}-${dosDigitos(partes.dia)}`

const horaDePartes = (partes: PartesLocales): string =>
  `${dosDigitos(partes.hora)}:${dosDigitos(partes.minuto)}`

// El desfase de la zona en un instante: la hora local leída como si fuera UTC, menos el instante.
const desfaseEn = (instanteMs: number, zona: string): number => {
  const partes = partesLocales(instanteMs, zona)
  const local = Date.UTC(
    partes.ano,
    partes.mes - 1,
    partes.dia,
    partes.hora,
    partes.minuto,
    partes.segundo,
  )
  return local - Math.floor(instanteMs / 1000) * 1000
}

const leerFecha = (fecha: string): { ano: number; mes: number; dia: number } => {
  const coincidencia = PATRON_FECHA.exec(fecha)
  if (!coincidencia) throw new RangeError(`La fecha ${fecha} no es válida`)
  return {
    ano: Number(coincidencia[1]),
    mes: Number(coincidencia[2]),
    dia: Number(coincidencia[3]),
  }
}

const fechaDeUtc = (instanteMs: number): string => {
  const fecha = new Date(instanteMs)
  return `${String(fecha.getUTCFullYear()).padStart(4, "0")}-${dosDigitos(fecha.getUTCMonth() + 1)}-${dosDigitos(fecha.getUTCDate())}`
}

const diasDelMes = (ano: number, mes: number): number =>
  new Date(Date.UTC(ano, mes, 0)).getUTCDate()

export const esZonaValida = (zona: string): boolean => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zona })
    return true
  } catch {
    return false
  }
}

// Una fecha AAAA-MM-DD que existe en el calendario (2026-02-30 no).
export const esFechaDeCalendario = (fecha: string): boolean => {
  const coincidencia = PATRON_FECHA.exec(fecha)
  if (!coincidencia) return false
  const ano = Number(coincidencia[1])
  const mes = Number(coincidencia[2])
  const dia = Number(coincidencia[3])
  if (mes < 1 || mes > 12) return false
  return dia >= 1 && dia <= diasDelMes(ano, mes)
}

export const fechaLocal = (instante: Date, zona: string): string =>
  fechaDePartes(partesLocales(instante.getTime(), zona))

export const horaLocal = (instante: Date, zona: string): string =>
  horaDePartes(partesLocales(instante.getTime(), zona))

export const sumarDias = (fecha: string, dias: number): string => {
  const { ano, mes, dia } = leerFecha(fecha)
  return fechaDeUtc(Date.UTC(ano, mes - 1, dia + dias))
}

// ISO: 1 lunes … 7 domingo.
export const diaDeLaSemana = (fecha: string): number => {
  const { ano, mes, dia } = leerFecha(fecha)
  const diaUtc = new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay()
  return diaUtc === 0 ? 7 : diaUtc
}

// La regla «compatible» de Temporal (§E10.4): si la hora local existe dos veces, la más temprana; si no
// existe, la del desfase de antes del salto, que corre la hora hacia adelante lo que dura el salto.
export const instanteLocal = (fecha: string, hora: string, zona: string): Date => {
  const { ano, mes, dia } = leerFecha(fecha)
  const coincidencia = PATRON_HORA.exec(hora)
  if (!coincidencia) throw new RangeError(`La hora ${hora} no es válida`)
  const ingenuo = Date.UTC(ano, mes - 1, dia, Number(coincidencia[1]), Number(coincidencia[2]))
  const antes = ingenuo - desfaseEn(ingenuo - MS_POR_DIA, zona)
  const despues = ingenuo - desfaseEn(ingenuo + MS_POR_DIA, zona)

  const esLaPedida = (candidato: number): boolean => {
    const partes = partesLocales(candidato, zona)
    return fechaDePartes(partes) === fecha && horaDePartes(partes) === hora
  }

  const validos = [antes, despues].filter(esLaPedida)
  if (validos.length === 0) return new Date(antes)
  return new Date(Math.min(...validos))
}

// Seis meses de calendario, con el día recortado al último del mes (2026-08-31 ⇒ 2027-02-28).
export const fechaMaximaDeFin = (desde: string): string => {
  const { ano, mes, dia } = leerFecha(desde)
  const indice = mes - 1 + MESES_MAXIMOS_DE_LA_SERIE
  const anoFinal = ano + Math.floor(indice / 12)
  const mesFinal = (indice % 12) + 1
  const diaFinal = Math.min(dia, diasDelMes(anoFinal, mesFinal))
  return `${String(anoFinal).padStart(4, "0")}-${dosDigitos(mesFinal)}-${dosDigitos(diaFinal)}`
}

// Un instante por fecha de [desde, hasta] cuyo día está en dias y que no está ocupada, en orden.
export const expandirSerie = ({
  dias,
  hora,
  desde,
  hasta,
  zona,
  fechasOcupadas,
}: DatosDeLaExpansion): Date[] => {
  const inicios: Date[] = []
  for (let fecha = desde; fecha <= hasta; fecha = sumarDias(fecha, 1)) {
    if (!dias.includes(diaDeLaSemana(fecha))) continue
    if (fechasOcupadas.has(fecha)) continue
    inicios.push(instanteLocal(fecha, hora, zona))
  }
  return inicios
}

export const errorDeLasFechas = (
  desde: string,
  hasta: string,
  modo: ModoDeLaSerie,
): ErrorDeLaSerie | null => {
  if (hasta < desde) {
    const mensaje =
      modo === "nueva" ? MENSAJE_FIN_ANTES_DEL_INICIO : MENSAJE_FIN_ANTES_DE_ESTA_CLASE
    return { tipo: "error", campo: "hasta", mensaje }
  }
  if (hasta > fechaMaximaDeFin(desde)) {
    const mensaje = modo === "nueva" ? MENSAJE_SERIE_DEMASIADO_LARGA : MENSAJE_COLA_DEMASIADO_LARGA
    return { tipo: "error", campo: "hasta", mensaje }
  }
  return null
}

export const revisarSerie = (datos: DatosDeLaRevision): ResultadoDeLaSerie => {
  const { desde, hasta, zona, ahora, modo } = datos
  const errorDeFechas = errorDeLasFechas(desde, hasta, modo)
  if (errorDeFechas) return errorDeFechas

  if (modo === "nueva" && desde < fechaLocal(ahora, zona)) {
    return { tipo: "error", campo: "desde", mensaje: MENSAJE_INICIO_ANTES_DE_HOY }
  }

  const inicios = expandirSerie(datos).filter((inicio) => inicio.getTime() >= ahora.getTime())
  const ultimo = inicios.at(-1)
  if (!ultimo) return { tipo: "error", campo: "hasta", mensaje: MENSAJE_SIN_CLASES }

  const limite = ahora.getTime() + DIAS_MAXIMOS_DE_ANTICIPACION_DE_LA_SERIE * MS_POR_DIA
  if (ultimo.getTime() > limite) {
    return { tipo: "error", campo: "hasta", mensaje: MENSAJE_DEMASIADO_ADELANTE }
  }

  return { tipo: "ok", inicios }
}
