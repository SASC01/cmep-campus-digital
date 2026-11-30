import { envivoNoDisponible } from "../src/adapters/live/index.js"
import type {
  AperturaDeSala,
  EstadoDeLaSala,
  ProveedorDeAula,
  RolEnElAula,
} from "../src/core/envivo/proveedor.js"

// Doble en memoria del puerto ProveedorDeAula (ENVIVO-01a, VIVO-1A12): ninguna prueba llama al
// proveedor. Registra cada llamada; el estado de cada sala, las fallas y una retención de la apertura
// se configuran desde la prueba. Las grabaciones llegan con el puerto de 01d.

export type OperacionDelAula = keyof ProveedorDeAula

// ENVIVO-01b (§E3.3, O-01): cómo deja el aula abrirSala. "con-alguien-dentro" (por omisión) es la
// conducta de 01a: el aula queda abierta. "sin-nadie-dentro" imita a BigBlueButton entre el create
// del maestro y su entrada: el aula existe (con createTime) pero nadie está dentro (abierta: false,
// 0 y 0). Las pruebas que necesitan gente dentro editan `salas`.
export type ModoDeApertura = "con-alguien-dentro" | "sin-nadie-dentro"

export type LlamadaAlAula =
  | { operacion: "abrirSala"; datos: { meetingId: string; nombre: string; cupo: number } }
  | {
      operacion: "enlaceDeEntrada"
      datos: {
        meetingId: string
        nombreVisible: string
        usuarioId: string
        rol: RolEnElAula
        createTime: string
      }
    }
  | { operacion: "estadoDeLaSala"; datos: { meetingId: string } }

export interface ProveedorDeAulaEnMemoria {
  proveedor: ProveedorDeAula
  llamadas: LlamadaAlAula[]
  // Estado de cada sala por meetingId; una sala que no está aquí está cerrada.
  salas: Map<string, EstadoDeLaSala>
  // Las operaciones de este conjunto lanzan el 503 ENVIVO_NO_DISPONIBLE del adaptador.
  fallas: Set<OperacionDelAula>
  // Si no es null, abrirSala la espera antes de abrir (para carreras como cancelar mientras se abre).
  antesDeAbrirSala: (() => Promise<void>) | null
  modoDeApertura: ModoDeApertura
}

const CREATE_TIME_INICIAL = 1_700_000_000_000

export const crearProveedorDeAulaEnMemoria = (): ProveedorDeAulaEnMemoria => {
  const llamadas: LlamadaAlAula[] = []
  const salas = new Map<string, EstadoDeLaSala>()
  const fallas = new Set<OperacionDelAula>()
  let aperturas = 0

  const doble: ProveedorDeAulaEnMemoria = {
    llamadas,
    salas,
    fallas,
    antesDeAbrirSala: null,
    modoDeApertura: "con-alguien-dentro",
    proveedor: {
      abrirSala: async (datos): Promise<AperturaDeSala> => {
        llamadas.push({ operacion: "abrirSala", datos: { ...datos } })
        if (fallas.has("abrirSala")) throw envivoNoDisponible()
        if (doble.antesDeAbrirSala !== null) await doble.antesDeAbrirSala()
        const actual = salas.get(datos.meetingId)
        if (doble.modoDeApertura === "sin-nadie-dentro") {
          // Como el duplicateWarning del proveedor: un aula que existe devuelve su mismo createTime.
          if (actual !== undefined && actual.createTime !== null) {
            return { createTime: actual.createTime }
          }
          aperturas += 1
          const creada = String(CREATE_TIME_INICIAL + aperturas)
          salas.set(datos.meetingId, {
            abierta: false,
            participantes: 0,
            moderadores: 0,
            createTime: creada,
          })
          return { createTime: creada }
        }
        if (actual?.abierta && actual.createTime !== null) return { createTime: actual.createTime }
        aperturas += 1
        const createTime = String(CREATE_TIME_INICIAL + aperturas)
        salas.set(datos.meetingId, { abierta: true, participantes: 0, moderadores: 0, createTime })
        return { createTime }
      },

      enlaceDeEntrada: (datos) => {
        llamadas.push({ operacion: "enlaceDeEntrada", datos: { ...datos } })
        if (fallas.has("enlaceDeEntrada")) throw envivoNoDisponible()
        const consulta = new URLSearchParams({
          meetingID: datos.meetingId,
          fullName: datos.nombreVisible,
          userID: datos.usuarioId,
          role: datos.rol,
          createTime: datos.createTime,
        })
        return `https://aula-en-memoria.prueba/join?${consulta.toString()}`
      },

      estadoDeLaSala: async (meetingId): Promise<EstadoDeLaSala> => {
        llamadas.push({ operacion: "estadoDeLaSala", datos: { meetingId } })
        if (fallas.has("estadoDeLaSala")) throw envivoNoDisponible()
        const actual = salas.get(meetingId)
        if (actual === undefined) {
          return { abierta: false, participantes: 0, moderadores: 0, createTime: null }
        }
        return { ...actual }
      },
    },
  }

  return doble
}
