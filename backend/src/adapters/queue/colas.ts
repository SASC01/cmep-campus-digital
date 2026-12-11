import {
  COLA_AVISO_FALLIDO,
  COLA_CALIFICACION_PUBLICADA,
  COLA_COMENTARIO_CREADO,
  COLA_ENTREGA_REALIZADA,
  COLA_MATERIAL_CREADO,
  COLA_PUBLICACION_CREADA,
  COLA_RECORDATORIO_24H,
  COLA_TAREA_CREADA,
} from "../../core/eventos/avisos-de-clase.js"
import {
  COLA_CLASE_POR_COMENZAR,
  COLA_COPIAR_GRABACION,
  COLA_SONDEO_GRABACIONES,
  COLA_SONDEO_GRABACIONES_FALLIDO,
} from "../../core/eventos/envivo.js"
import {
  COLA_BORRAR_OBJETOS,
  COLA_BORRAR_OBJETOS_FALLIDO,
  COLA_COPIAR_OBJETOS,
  COLA_COPIAR_OBJETOS_FALLIDO,
} from "../../core/eventos/objetos.js"
import {
  COLA_CORREO_DE_CUENTA,
  COLA_CORREO_DE_CUENTA_FALLIDO,
} from "../../core/eventos/correo-de-cuenta.js"

// N-02: retención corta (1 día) en las dos colas de correos de cuenta, frente a los 14/7 días por
// defecto de pg-boss (QUEUE_DEFAULTS). Acota el crecimiento de pgboss.job ante un abuso de
// /auth/recuperar y el tiempo que el correo (dato personal, S-14) vive en la cola.
export const RETENCION_COLAS_DE_CORREO_S = 86_400

// Retención de los avisos del muro (§D-C3): 7 días. Sin consumidor hasta NOTIFICACIONES, los
// trabajos esperan en la cola; los datos llevan solo ids.
export const RETENCION_COLAS_DE_AVISOS_S = 604_800

// ENVIVO-01d: un trabajo del sondeo de grabaciones que no corrió en 1 día ya no sirve (la corrida
// siguiente vuelve a preguntar).
export const RETENCION_DEL_SONDEO_S = 86_400

export interface OpcionDeCola {
  nombre: string
  opciones: {
    // ENVIVO-01d: "singleton" deja un solo trabajo activo a la vez (el sondeo de grabaciones).
    policy?: "singleton"
    retryLimit?: number
    retryDelay?: number
    retryBackoff?: boolean
    expireInSeconds?: number
    deadLetter?: string
    retentionSeconds: number
    deleteAfterSeconds: number
  }
}

// La cola de fallidos va primero: createQueue exige que exista antes que CORREO_DE_CUENTA (su
// deadLetter). Sin reintentos ni deadLetter propio.
export const OPCIONES_DE_COLAS: readonly OpcionDeCola[] = [
  {
    nombre: COLA_CORREO_DE_CUENTA_FALLIDO,
    opciones: {
      retentionSeconds: RETENCION_COLAS_DE_CORREO_S,
      deleteAfterSeconds: RETENCION_COLAS_DE_CORREO_S,
    },
  },
  {
    nombre: COLA_CORREO_DE_CUENTA,
    opciones: {
      retryLimit: 3,
      retryDelay: 30,
      retryBackoff: true,
      expireInSeconds: 300,
      deadLetter: COLA_CORREO_DE_CUENTA_FALLIDO,
      retentionSeconds: RETENCION_COLAS_DE_CORREO_S,
      deleteAfterSeconds: RETENCION_COLAS_DE_CORREO_S,
    },
  },
  // Avisos del muro (CLASES-c, §D-C3). AVISO_FALLIDO va antes que las tres colas que la usan de
  // deadLetter, sin reintentos. TAREAS-01b suma TAREA_CREADA y RECORDATORIO_24H con la misma política
  // (la retención de un trabajo diferido cuenta desde su start_after). ENTREGAS-01b suma
  // ENTREGA_REALIZADA con la misma política, y CALIFICACIONES-01a, CALIFICACION_PUBLICADA. Se crean al
  // arrancar (API y worker) y esperan sin consumidor. ENVIVO-01b (§D-7) suma CLASE_POR_COMENZAR, el
  // trabajo diferido de una clase en vivo, con la misma política.
  {
    nombre: COLA_AVISO_FALLIDO,
    opciones: {
      retentionSeconds: RETENCION_COLAS_DE_AVISOS_S,
      deleteAfterSeconds: RETENCION_COLAS_DE_AVISOS_S,
    },
  },
  ...[
    COLA_PUBLICACION_CREADA,
    COLA_MATERIAL_CREADO,
    COLA_COMENTARIO_CREADO,
    COLA_TAREA_CREADA,
    COLA_RECORDATORIO_24H,
    COLA_ENTREGA_REALIZADA,
    COLA_CALIFICACION_PUBLICADA,
    COLA_CLASE_POR_COMENZAR,
  ].map((nombre): OpcionDeCola => ({
    nombre,
    opciones: {
      retryLimit: 3,
      retryDelay: 30,
      retryBackoff: true,
      expireInSeconds: 300,
      deadLetter: COLA_AVISO_FALLIDO,
      retentionSeconds: RETENCION_COLAS_DE_AVISOS_S,
      deleteAfterSeconds: RETENCION_COLAS_DE_AVISOS_S,
    },
  })),
  // Objetos del almacén (ADMIN-01b, §D-6): la política de los avisos (3 reintentos con espera
  // exponencial y 7 días de retención). Cada cola de fallidos va antes que la cola que la usa.
  ...[
    { nombre: COLA_BORRAR_OBJETOS, fallidos: COLA_BORRAR_OBJETOS_FALLIDO },
    { nombre: COLA_COPIAR_OBJETOS, fallidos: COLA_COPIAR_OBJETOS_FALLIDO },
  ].flatMap(({ nombre, fallidos }): OpcionDeCola[] => [
    {
      nombre: fallidos,
      opciones: {
        retentionSeconds: RETENCION_COLAS_DE_AVISOS_S,
        deleteAfterSeconds: RETENCION_COLAS_DE_AVISOS_S,
      },
    },
    {
      nombre,
      opciones: {
        retryLimit: 3,
        retryDelay: 30,
        retryBackoff: true,
        expireInSeconds: 300,
        deadLetter: fallidos,
        retentionSeconds: RETENCION_COLAS_DE_AVISOS_S,
        deleteAfterSeconds: RETENCION_COLAS_DE_AVISOS_S,
      },
    },
  ]),
  // Grabaciones (ENVIVO-01d, §E-01d.1). SONDEO_GRABACIONES es la cola programada del sondeo: una
  // corrida a la vez (singleton), 3 reintentos con espera exponencial ante una falla que no es del
  // proveedor, y después su cola de fallidos, sin consumidor. Retiene 1 día: un sondeo viejo no sirve.
  // COPIAR_GRABACION espera sin consumidor hasta la subentrega del adaptador del MP4, con la política
  // de los objetos del almacén; esa subentrega le suma su cola de fallidos.
  {
    nombre: COLA_SONDEO_GRABACIONES_FALLIDO,
    opciones: {
      retentionSeconds: RETENCION_COLAS_DE_AVISOS_S,
      deleteAfterSeconds: RETENCION_COLAS_DE_AVISOS_S,
    },
  },
  {
    nombre: COLA_SONDEO_GRABACIONES,
    opciones: {
      policy: "singleton",
      retryLimit: 3,
      retryDelay: 30,
      retryBackoff: true,
      expireInSeconds: 600,
      deadLetter: COLA_SONDEO_GRABACIONES_FALLIDO,
      retentionSeconds: RETENCION_DEL_SONDEO_S,
      deleteAfterSeconds: RETENCION_DEL_SONDEO_S,
    },
  },
  {
    nombre: COLA_COPIAR_GRABACION,
    opciones: {
      retryLimit: 3,
      retryDelay: 30,
      retryBackoff: true,
      expireInSeconds: 300,
      retentionSeconds: RETENCION_COLAS_DE_AVISOS_S,
      deleteAfterSeconds: RETENCION_COLAS_DE_AVISOS_S,
    },
  },
]
