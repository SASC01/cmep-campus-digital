import {
  encolarCopiasDePendientes,
  leerSesionesParaSondeo,
  registrarGrabaciones,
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

// Registra el consumidor del sondeo. Las colas son un parámetro (N-06), para que las pruebas usen
// las suyas sin competir con el worker. batchSize 1 (trabajar) y la política singleton de la cola:
// una corrida a la vez.
export const registrarConsumidoresDeEnVivo = async (
  deps: DependenciasDelSondeo,
  colas: ColasDeEnVivo = COLAS,
  repositorio: RepositorioDelSondeo = REPOSITORIO,
): Promise<void> => {
  await trabajar(colas.sondeo, async () => {
    const resultado = await procesarSondeoDeGrabaciones(deps, repositorio, colas)
    deps.log.info({ evento: "sondeo_de_grabaciones", ...resultado })
  })
}

// La programación del sondeo, cada 10 minutos; solo el worker la llama.
export const programarSondeoDeGrabaciones = (cola: string = COLA_SONDEO_GRABACIONES) =>
  programar(cola, CRON_SONDEO_GRABACIONES)
