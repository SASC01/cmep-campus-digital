import {
  anotarAulasEnUso,
  cerrarAulas,
  encolarCopiasDePendientes,
  leerAulasPorCerrar,
  leerSesionesParaSondeo,
  registrarGrabaciones,
  type AulaPorCerrar,
  type MarcadoraDelCierre,
} from "../adapters/db/index.js"
import { encolarVarios, programar, trabajar } from "../adapters/queue/index.js"
import type {
  FuenteDelVideo,
  GrabacionDelProveedor,
  ProveedorDeGrabaciones,
} from "../core/envivo/fuentes-de-grabaciones.js"
import {
  depurarGrabacionesDelProveedor,
  inicioDeLaVentanaDelSondeo,
  REUNIONES_POR_PAGINA_DEL_SONDEO,
  siguienteMarcadoraDelSondeo,
  type MarcadoraDelSondeo,
} from "../core/envivo/grabaciones.js"
import type { ProveedorDeAula } from "../core/envivo/proveedor.js"
import {
  AULAS_POR_PAGINA_DEL_CIERRE,
  corteDelCierre,
  decisionDelCierre,
  TOPE_DEL_CIERRE,
} from "../core/envivo/sesiones.js"
import { esAppError } from "../core/errores.js"
import {
  COLA_COPIAR_GRABACION,
  COLA_SONDEO_GRABACIONES,
  CRON_SONDEO_GRABACIONES,
  type DatosCopiarGrabacion,
} from "../core/eventos/envivo.js"

// ENVIVO-01d (§E-01d.1). El sondeo de grabaciones: cada 10 minutos pregunta al proveedor por las
// grabaciones de las sesiones abiertas en los últimos 30 días, de 20 en 20 (una llamada por página), y
// registra las nuevas. Con la fuente del MP4 disponible, encola además la copia de cada pendiente.
//
// Excepción escrita a «en workers/ un error se deja propagar» (M-02): solo el 503
// ENVIVO_NO_DISPONIBLE del proveedor termina la página sin error, con un aviso warn por página; la
// corrida siguiente vuelve a preguntar por las mismas reuniones y un reintento de pg-boss solo
// duplicaría la llamada. Todo lo demás (la base, un error de programación) se propaga y pg-boss
// reintenta. Ningún log lleva la URL de la cuenta, el secreto, la firma, los meetingID ni los
// recordID: solo la llamada, cuántas reuniones y la causa que ya limpió el adaptador.

export interface DependenciasDelSondeo {
  proveedor: ProveedorDeGrabaciones
  fuenteDelVideo: FuenteDelVideo
  reloj: () => Date
  log: {
    info: (obj: unknown, mensaje?: string) => void
    warn: (obj: unknown, mensaje?: string) => void
    error: (obj: unknown, mensaje?: string) => void
  }
}

// Las funciones de adapters/db que usa el sondeo; las pruebas las envuelven (una falla de la base).
export interface RepositorioDelSondeo {
  leerSesionesParaSondeo: typeof leerSesionesParaSondeo
  registrarGrabaciones: typeof registrarGrabaciones
  encolarCopiasDePendientes: typeof encolarCopiasDePendientes
}

const REPOSITORIO: RepositorioDelSondeo = {
  leerSesionesParaSondeo: (filtro) => leerSesionesParaSondeo(filtro),
  registrarGrabaciones: (listadas) => registrarGrabaciones(listadas),
  encolarCopiasDePendientes: (alEncolar) => encolarCopiasDePendientes(alEncolar),
}

export interface ColasDeEnVivo {
  sondeo: string
  copiar: string
}

const COLAS: ColasDeEnVivo = { sondeo: COLA_SONDEO_GRABACIONES, copiar: COLA_COPIAR_GRABACION }

const esFallaDelProveedor = (error: unknown): boolean =>
  esAppError(error) && error.codigo === "ENVIVO_NO_DISPONIBLE"

const causaDe = (error: unknown): string | null =>
  error instanceof Error && error.cause instanceof Error ? error.cause.message : null

export interface ResultadoDelSondeo {
  paginas: number
  fallidas: number
  registradas: number
  descartadas: number
  copiasEncoladas: number
}

export const procesarSondeoDeGrabaciones = async (
  deps: DependenciasDelSondeo,
  repositorio: RepositorioDelSondeo = REPOSITORIO,
  colas: ColasDeEnVivo = COLAS,
): Promise<ResultadoDelSondeo> => {
  const ahora = deps.reloj()
  const desde = inicioDeLaVentanaDelSondeo(ahora)
  const resultado: ResultadoDelSondeo = {
    paginas: 0,
    fallidas: 0,
    registradas: 0,
    descartadas: 0,
    copiasEncoladas: 0,
  }
  let despuesDe: MarcadoraDelSondeo | null = null
  for (;;) {
    const pagina = await repositorio.leerSesionesParaSondeo({
      desde,
      hasta: ahora,
      despuesDe,
      limite: REUNIONES_POR_PAGINA_DEL_SONDEO,
    })
    if (pagina.length === 0) break
    resultado.paginas += 1
    const pedidas = pagina.map((sesion) => sesion.meetingId)
    let listadas: GrabacionDelProveedor[] | null = null
    try {
      listadas = await deps.proveedor.grabacionesDeReuniones(pedidas)
    } catch (error) {
      if (!esFallaDelProveedor(error)) throw error
      resultado.fallidas += 1
      deps.log.warn(
        {
          evento: "sondeo_de_grabaciones_fallido",
          llamada: "getRecordings",
          reuniones: pagina.length,
          causa: causaDe(error),
        },
        "El proveedor no respondió el sondeo de grabaciones",
      )
    }
    if (listadas !== null) {
      // T-45: lo que no cabe en lo que se escribe se descarta o se normaliza en core/ antes de la
      // transacción; nada del proveedor la hace fallar. N-01: un aviso por página, solo con la cifra.
      // El registro queda fuera del try: un error de la base se propaga (pg-boss reintenta).
      const { aceptadas, descartadas } = depurarGrabacionesDelProveedor(listadas, new Set(pedidas))
      if (descartadas > 0) {
        resultado.descartadas += descartadas
        deps.log.warn(
          { evento: "grabaciones_descartadas", descartadas },
          "El proveedor dio grabaciones que no se pueden registrar",
        )
      }
      const { registradas } = await repositorio.registrarGrabaciones(aceptadas)
      resultado.registradas += registradas
    }
    despuesDe = siguienteMarcadoraDelSondeo(pagina, REUNIONES_POR_PAGINA_DEL_SONDEO)
    if (despuesDe === null) break
  }

  // DH-27 a: con el adaptador por omisión («no disponible») no se encola nada.
  if (deps.fuenteDelVideo.disponible) {
    const { encoladas } = await repositorio.encolarCopiasDePendientes(async (sql, grabacionIds) => {
      await encolarVarios(
        colas.copiar,
        grabacionIds.map((grabacionId) => {
          const datos: DatosCopiarGrabacion = { grabacionId }
          return { id: grabacionId, datos }
        }),
        { sql },
      )
    })
    resultado.copiasEncoladas = encoladas
  }
  return resultado
}

// ENVIVO-01d2b (§E-01d2.2; DH-29 a, con DH-55, DH-56 y DH-59 a). El cierre de aulas: en la misma
// corrida, después del sondeo, pregunta al proveedor (getMeetingInfo, en serie) por cada sesión
// abierta, sin cerrar y en su horario que se abrió y empezó antes del corte, de 50 en 50 y hasta 50
// por corrida. Con decisionDelCierre de core/: cierra las abiertas a la hora cuya aula terminó y anota
// en uso las abiertas antes de la hora que el proveedor muestra con gente dentro. Un 503 de un aula
// no la toca (un aviso warn por corrida, con la cifra y la causa limpia, sin meetingID); un error de
// la base se propaga y pg-boss reintenta la corrida entera (las dos partes son idempotentes).

export interface DependenciasDelCierre {
  proveedorDeAula: ProveedorDeAula
  reloj: () => Date
  log: DependenciasDelSondeo["log"]
}

// Las funciones de adapters/db que usa el cierre; las pruebas las envuelven (una falla de la base).
export interface RepositorioDelCierre {
  leerAulasPorCerrar: typeof leerAulasPorCerrar
  cerrarAulas: typeof cerrarAulas
  anotarAulasEnUso: typeof anotarAulasEnUso
}

const REPOSITORIO_DEL_CIERRE: RepositorioDelCierre = {
  leerAulasPorCerrar: (filtro) => leerAulasPorCerrar(filtro),
  cerrarAulas: (datos) => cerrarAulas(datos),
  anotarAulasEnUso: (datos) => anotarAulasEnUso(datos),
}

export interface ResultadoDelCierre {
  revisadas: number
  cerradas: number
  anotadas: number
  fallidas: number
}

const siguienteMarcadoraDelCierre = (
  pagina: readonly AulaPorCerrar[],
  limite: number,
): MarcadoraDelCierre | null => {
  const ultima = pagina.at(-1)
  if (pagina.length < limite || ultima === undefined) return null
  return { terminaEn: ultima.terminaEn, id: ultima.id }
}

export const procesarCierreDeAulas = async (
  deps: DependenciasDelCierre,
  repositorio: RepositorioDelCierre = REPOSITORIO_DEL_CIERRE,
): Promise<ResultadoDelCierre> => {
  const ahora = deps.reloj()
  const corte = corteDelCierre(ahora)
  const resultado: ResultadoDelCierre = { revisadas: 0, cerradas: 0, anotadas: 0, fallidas: 0 }
  let causa: string | null = null
  let despuesDe: MarcadoraDelCierre | null = null
  while (resultado.revisadas < TOPE_DEL_CIERRE) {
    const limite = Math.min(AULAS_POR_PAGINA_DEL_CIERRE, TOPE_DEL_CIERRE - resultado.revisadas)
    const pagina = await repositorio.leerAulasPorCerrar({ ahora, corte, despuesDe, limite })
    if (pagina.length === 0) break
    resultado.revisadas += pagina.length
    const porCerrar: string[] = []
    const porAnotar: string[] = []
    for (const sesion of pagina) {
      try {
        const estado = await deps.proveedorDeAula.estadoDeLaSala(sesion.meetingId)
        const decision = decisionDelCierre(sesion, estado)
        if (decision === "cerrar") porCerrar.push(sesion.id)
        if (decision === "anotar") porAnotar.push(sesion.id)
      } catch (error) {
        if (!esFallaDelProveedor(error)) throw error
        resultado.fallidas += 1
        causa ??= causaDe(error)
      }
    }
    // Fuera del try: un error de la base se propaga (pg-boss reintenta).
    if (porCerrar.length > 0) {
      resultado.cerradas += await repositorio.cerrarAulas({ ids: porCerrar, corte, ahora })
    }
    if (porAnotar.length > 0) {
      resultado.anotadas += await repositorio.anotarAulasEnUso({ ids: porAnotar, corte, ahora })
    }
    despuesDe = siguienteMarcadoraDelCierre(pagina, limite)
    if (despuesDe === null) break
  }
  if (resultado.fallidas > 0) {
    deps.log.warn(
      {
        evento: "cierre_de_aulas_fallido",
        llamada: "getMeetingInfo",
        fallidas: resultado.fallidas,
        causa,
      },
      "El proveedor no respondió el estado de algunas aulas",
    )
  }
  return resultado
}

// El consumidor recibe, además, el proveedor del aula de la API (opcional): sin él no hay cierre.
export type DependenciasDelConsumidorDeEnVivo = DependenciasDelSondeo & {
  proveedorDeAula?: ProveedorDeAula
}

// Registra el consumidor del sondeo. Las colas son un parámetro (N-06), para que las pruebas usen
// las suyas sin competir con el worker. batchSize 1 (trabajar) y la política singleton de la cola:
// una corrida a la vez (también del cierre, que corre después del sondeo, en la misma corrida).
export const registrarConsumidoresDeEnVivo = async (
  deps: DependenciasDelConsumidorDeEnVivo,
  colas: ColasDeEnVivo = COLAS,
  repositorio: RepositorioDelSondeo = REPOSITORIO,
): Promise<void> => {
  await trabajar(colas.sondeo, async () => {
    const resultado = await procesarSondeoDeGrabaciones(deps, repositorio, colas)
    deps.log.info({ evento: "sondeo_de_grabaciones", ...resultado })
    if (deps.proveedorDeAula === undefined) return
    const cierre = await procesarCierreDeAulas({
      proveedorDeAula: deps.proveedorDeAula,
      reloj: deps.reloj,
      log: deps.log,
    })
    deps.log.info({ evento: "cierre_de_aulas", ...cierre })
  })
}

// La programación del sondeo, cada 10 minutos; solo el worker la llama.
export const programarSondeoDeGrabaciones = (cola: string = COLA_SONDEO_GRABACIONES) =>
  programar(cola, CRON_SONDEO_GRABACIONES)
