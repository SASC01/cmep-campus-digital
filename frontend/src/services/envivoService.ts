import type { AntiguedadDeGrabaciones, MomentoDeSesiones } from "@campus/shared"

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

// ENVIVO-01jb (§E10.9): las mutaciones de una serie, cada una con su segmento fijo y el id canónico
// (el claseId de la ruta o el id de la sesión ancla) en la tercera posición.
export const claveProgramarSerie = (claseId: string) =>
  [...CLAVE_PREFIJO_EN_VIVO, "programar-serie", claseId] as const

export const claveEditarSiguientes = (sesionEnVivoId: string) =>
  [...CLAVE_PREFIJO_EN_VIVO, "editar-siguientes", sesionEnVivoId] as const

export const claveCancelarSiguientes = (sesionEnVivoId: string) =>
  [...CLAVE_PREFIJO_EN_VIVO, "cancelar-siguientes", sesionEnVivoId] as const

// La entrada al aula: la ruta viaja como variable de la mutación, para que una sala (01h) y una clase
// en vivo compartan la clave y cada botón filtre la suya.
export const CLAVE_ENTRADA_AL_AULA = [...CLAVE_PREFIJO_EN_VIVO, "entrada"] as const

// ENVIVO-01h (§E8.3 (4)): las salas del administrador. "salas" (las dos listas) y "sala" (el detalle)
// son segmentos distintos: el prefijo de las listas no alcanza el detalle.
export const CLAVE_PREFIJO_DE_SALAS = [...CLAVE_PREFIJO_EN_VIVO, "salas"] as const

export const claveSalas = (momento: MomentoDeSesiones) =>
  [...CLAVE_PREFIJO_DE_SALAS, momento] as const

export const claveSala = (salaId: string) => [...CLAVE_PREFIJO_EN_VIVO, "sala", salaId] as const

// Lo que se puede invitar: las clases activas y la búsqueda de personas, por término.
export const CLAVE_CLASES_INVITABLES = [...CLAVE_PREFIJO_EN_VIVO, "invitables", "clases"] as const

export const clavePersonasInvitables = (termino: string) =>
  [...CLAVE_PREFIJO_EN_VIVO, "invitables", "personas", termino] as const

// Claves de las mutaciones de las salas.
export const CLAVE_CREAR_SALA = [...CLAVE_PREFIJO_EN_VIVO, "crear-sala"] as const

export const claveEditarSala = (salaId: string) =>
  [...CLAVE_PREFIJO_EN_VIVO, "editar-sala", salaId] as const

export const claveBorrarSala = (salaId: string) =>
  [...CLAVE_PREFIJO_EN_VIVO, "borrar-sala", salaId] as const

// ENVIVO-01g2 (§E-01g2.1): las grabaciones de una clase. "grabaciones" alcanza la lista de toda clase (y,
// con 01i, la del administrador, con su propio segmento fijo); el id va después del segmento fijo
// "clase". La reproducción es una mutación: la ruta viaja como variable, como la entrada al aula.
export const CLAVE_PREFIJO_DE_GRABACIONES = [...CLAVE_PREFIJO_EN_VIVO, "grabaciones"] as const

export const claveGrabacionesDeClase = (claseId: string) =>
  [...CLAVE_PREFIJO_DE_GRABACIONES, "clase", claseId] as const

export const CLAVE_REPRODUCCION_DE_GRABACION = [...CLAVE_PREFIJO_EN_VIVO, "reproduccion"] as const

// ENVIVO-01i (§E-01i.2): las grabaciones del administrador cuelgan del mismo prefijo, con su propio
// segmento fijo "admin" (distinto de "clase"): una lápida invalida de una vez la lista del administrador
// y la de cada clase. La antigüedad es un segmento de valores cerrados.
export const CLAVE_PREFIJO_DE_GRABACIONES_ADMIN = [
  ...CLAVE_PREFIJO_DE_GRABACIONES,
  "admin",
] as const

export const claveGrabacionesAdmin = (antiguedad: AntiguedadDeGrabaciones) =>
  [...CLAVE_PREFIJO_DE_GRABACIONES_ADMIN, antiguedad] as const

// Los vínculos entre clases y las clases activas que se pueden vincular (de 100 en 100; no comparte
// clave con las invitables de una sala, de 20 en 20). Son segmentos distintos.
export const CLAVE_VINCULOS = [...CLAVE_PREFIJO_EN_VIVO, "vinculos"] as const

export const CLAVE_CLASES_PARA_VINCULAR = [...CLAVE_PREFIJO_EN_VIVO, "vinculables"] as const

// Claves de las mutaciones: borrar una grabación, vincular (la clase viaja como variable) y quitar un
// vínculo.
export const claveBorrarGrabacion = (grabacionId: string) =>
  [...CLAVE_PREFIJO_EN_VIVO, "borrar-grabacion", grabacionId] as const

export const CLAVE_VINCULAR = [...CLAVE_PREFIJO_EN_VIVO, "vincular"] as const

export const claveQuitarVinculo = (claseId: string) =>
  [...CLAVE_PREFIJO_EN_VIVO, "quitar-vinculo", claseId] as const
