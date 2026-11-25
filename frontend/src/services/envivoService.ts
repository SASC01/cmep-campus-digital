import type { MomentoDeSesiones } from "@campus/shared"

// ENVIVO-01f (§E6.B.2). Claves de las clases en vivo, compartidas por features/envivo (01f), los
// inicios de features/clases («Próximas clases en vivo», 01g1) y las salas del administrador (01h).
// Solo claves, sin consultas. Todas empiezan por "envivo" y un segmento fijo; el id va siempre
// después de su segmento fijo.
export const CLAVE_PREFIJO_EN_VIVO = ["envivo"] as const

// Las dos listas de una clase («Próximas» y «Anteriores»): el prefijo alcanza las dos y ninguna de
// otra clase.
export const clavePrefijoDeSesiones = (claseId: string) =>
  [...CLAVE_PREFIJO_EN_VIVO, "sesiones", claseId] as const

export const claveSesiones = (claseId: string, momento: MomentoDeSesiones) =>
  [...clavePrefijoDeSesiones(claseId), momento] as const

// «Próximas clases en vivo» de los inicios: la consulta llega con 01g1; desde 01f se marca vieja al
// programar, editar o cancelar.
export const CLAVE_PROXIMAS = [...CLAVE_PREFIJO_EN_VIVO, "proximas"] as const

// Claves de las mutaciones: la guarda de doble clic las lee en la caché de mutaciones.
export const claveProgramarSesion = (claseId: string) =>
  [...CLAVE_PREFIJO_EN_VIVO, "programar", claseId] as const

export const claveEditarSesion = (sesionEnVivoId: string) =>
  [...CLAVE_PREFIJO_EN_VIVO, "editar", sesionEnVivoId] as const

export const claveCancelarSesion = (sesionEnVivoId: string) =>
  [...CLAVE_PREFIJO_EN_VIVO, "cancelar", sesionEnVivoId] as const

// La entrada al aula: la ruta viaja como variable de la mutación, para que una sala (01h) y una clase
// en vivo compartan la clave y cada botón filtre la suya.
export const CLAVE_ENTRADA_AL_AULA = [...CLAVE_PREFIJO_EN_VIVO, "entrada"] as const
