import { type ModoDeLaSerie, revisarSerie, type SerieDeLaSesion } from "@campus/shared"

import type { RelacionConClase } from "../clases/pertenencia.js"
import { AppError } from "../errores.js"
import {
  errorSesionNoEncontrada,
  errorSesionYaIniciada,
  esDelMomento,
  terminaEn,
  validarSesion,
} from "./sesiones.js"

// ENVIVO-01ja (§E10.4, §E10.6 y §E10.7; DH-63 (a), DH-66 (a) y DH-67 (b)). Reglas puras de las series
// de clases en vivo: la expansión de una serie a sesiones, qué impide cambiar o cancelar «esta y las
// siguientes» y la serie en la vista de una sesión. El adaptador las aplica dentro de la transacción,
// con la fila de la clase bloqueada. Las fechas se calculan en shared/ (serie-en-vivo.ts), la misma
// función que usa la línea del conteo del cliente.

const TEXTOS_DE_LA_SERIE = {
  modificada:
    "Otra persona cambió esta serie de clases en vivo. Revisa los datos y vuelve a guardar.",
  sinSerie: "Esta clase en vivo no se repite.",
  terminada:
    "Esta clase en vivo ya terminó. Elige una de «Próximas» para cambiar o cancelar las siguientes.",
}

export const errorSerieModificada = (): AppError =>
  new AppError("SERIE_MODIFICADA", TEXTOS_DE_LA_SERIE.modificada, 409)

export const errorSesionSinSerie = (): AppError =>
  new AppError("SESION_SIN_SERIE", TEXTOS_DE_LA_SERIE.sinSerie, 409)

export const errorSesionTerminada = (): AppError =>
  new AppError("SESION_TERMINADA", TEXTOS_DE_LA_SERIE.terminada, 409)

// Los días de una serie son un mapa de bits: el bit n − 1 por el día ISO n (lunes = 1 … domingo = 64).
export const mascaraDeDias = (dias: readonly number[]): number =>
  dias.reduce((mascara, dia) => mascara | (1 << (dia - 1)), 0)

// Solo lee los bits 0 a 6: 0 y 128 dan []. El CHECK series_en_vivo_dias impide los dos en la base.
export const diasDeLaMascara = (mascara: number): number[] =>
  [1, 2, 3, 4, 5, 6, 7].filter((dia) => (mascara & (1 << (dia - 1))) !== 0)

export interface SesionDeLaSerie {
  inicio: Date
  terminaEn: Date
}

export interface PlanDeSerie {
  titulo: string
  duracionMinutos: number
  mascara: number
  sesiones: SesionDeLaSerie[]
}

export interface DatosDelPlanDeSerie {
  titulo: string
  duracionMinutos: number
  dias: readonly number[]
  hora: string
  desde: string
  hasta: string
  zona: string
  ahora: Date
}

const planear = (
  datos: DatosDelPlanDeSerie,
  modo: ModoDeLaSerie,
  fechasOcupadas: ReadonlySet<string>,
): PlanDeSerie => {
  const resultado = revisarSerie({
    dias: datos.dias,
    hora: datos.hora,
    desde: datos.desde,
    hasta: datos.hasta,
    zona: datos.zona,
    ahora: datos.ahora,
    fechasOcupadas,
    modo,
  })
  if (resultado.tipo === "error") {
    const campo = resultado.campo
    throw new AppError("VALIDACION", `${campo}: ${resultado.mensaje}`, 400)
  }

  const [primero] = resultado.inicios
  // revisarSerie no da ok sin inicios; la guarda solo estrecha el tipo.
  if (!primero) throw new AppError("VALIDACION", "La serie no tiene clases", 400)
  // El título y la duración siguen las reglas de una clase en vivo, con sus textos de hoy.
  const validada = validarSesion({
    titulo: datos.titulo,
    inicio: primero,
    duracionMinutos: datos.duracionMinutos,
    ahora: datos.ahora,
  })

  return {
    titulo: validada.titulo,
    duracionMinutos: validada.duracionMinutos,
    mascara: mascaraDeDias(datos.dias),
    sesiones: resultado.inicios.map((inicio) => ({
      inicio,
      terminaEn: terminaEn(inicio, validada.duracionMinutos),
    })),
  }
}

// Una serie nueva: zona es la del cuerpo (la del navegador de quien la programa), y desde no puede ser
// anterior a hoy en esa zona.
export const planearSerieNueva = (datos: DatosDelPlanDeSerie): PlanDeSerie =>
  planear(datos, "nueva", new Set())

// «Esta y las siguientes»: zona es la guardada en la serie (DH-67 (b)), desde es la fecha local del
// ancla en esa zona y fechasOcupadas, las fechas de las que se conservan (DH-66 (a)).
export const planearCola = (
  datos: DatosDelPlanDeSerie & { fechasOcupadas: ReadonlySet<string> },
): PlanDeSerie => planear(datos, "cola", datos.fechasOcupadas)

export interface AnclaDeLaCola {
  abiertaEn: Date | null
  terminaEn: Date
  cerradaEn: Date | null
  serie: { version: number } | null
}

// El orden de §E10.4: no existe ⇒ 404; sin serie; abierta (antes que la versión: volver a guardar no
// lo arregla); ya no es de «Próximas» (N-33: terminó sin abrirse); otra versión de la serie. Cancelar no
// lleva versión.
export const decidirOperacionDeCola = ({
  ancla,
  versionEnviada,
  ahora,
}: {
  ancla: AnclaDeLaCola | null
  versionEnviada?: number
  ahora: Date
}): void => {
  if (ancla === null) throw errorSesionNoEncontrada()
  if (ancla.serie === null) throw errorSesionSinSerie()
  if (ancla.abiertaEn !== null) throw errorSesionYaIniciada()
  if (!esDelMomento(ancla, "proximas", ahora)) throw errorSesionTerminada()
  if (versionEnviada !== undefined && ancla.serie.version !== versionEnviada) {
    throw errorSerieModificada()
  }
}

// La DATE de Prisma llega a medianoche UTC: su fecha de calendario es la de UTC.
export const fechaDeCalendario = (fecha: Date): string => fecha.toISOString().slice(0, 10)

export const fechaParaLaBase = (fecha: string): Date => new Date(`${fecha}T00:00:00.000Z`)

export interface FilaDeSerieParaVista {
  id: string
  dias: number
  hasta: Date
  zona: string
  version: number
}

// La versión y la zona solo van a quien gestiona (el formulario de «Esta y las siguientes»); el alumno
// recibe la serie para la etiqueta «Se repite».
export const vistaDeLaSerie = (
  serie: FilaDeSerieParaVista,
  relacion: RelacionConClase,
): SerieDeLaSesion => {
  const base = {
    id: serie.id,
    dias: diasDeLaMascara(serie.dias),
    hasta: fechaDeCalendario(serie.hasta),
  }
  if (relacion === "estudiante") return base
  return { ...base, zona: serie.zona, version: serie.version }
}
