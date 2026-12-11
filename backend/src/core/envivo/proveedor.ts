// Puerto del aula en vivo (ENVIVO-01a, §D-0). core/ no conoce BigBlueButton: adapters/live lo
// implementa contra su API y test/proveedor-de-aula-en-memoria.ts, para las pruebas. Las operaciones
// que fallan lanzan el AppError 503 ENVIVO_NO_DISPONIBLE, sin la URL, el secreto ni la firma.
//
// createTime (N-22): identifica una apertura concreta del aula. La entrada lo lleva, así un enlace
// reenviado deja de servir cuando el aula se cierra y se vuelve a crear (R-05).

export type RolEnElAula = "moderador" | "asistente"

export interface AperturaDeSala {
  createTime: string
}

export interface EstadoDeLaSala {
  abierta: boolean
  participantes: number
  moderadores: number
  createTime: string | null
}

export interface ProveedorDeAula {
  // Crea el aula si no existe; si ya existe, es éxito y devuelve su createTime (idempotente).
  // cupo: alumnos e invitados, el tamaño del grupo con su tope (DH-30); los moderadores entran aunque
  // la sala esté llena. urlDeSalida (ENVIVO-01d2a, DH-58): a dónde vuelve quien sale del aula; una
  // sola por aula. Sin ella, el proveedor deja a la persona en su página.
  abrirSala(o: {
    meetingId: string
    nombre: string
    cupo: number
    urlDeSalida?: string
  }): Promise<AperturaDeSala>
  // Firma la entrada en local, sin red.
  enlaceDeEntrada(o: {
    meetingId: string
    nombreVisible: string
    usuarioId: string
    rol: RolEnElAula
    createTime: string
  }): string
  // Un aula que el proveedor no conoce está cerrada, con cero participantes.
  estadoDeLaSala(meetingId: string): Promise<EstadoDeLaSala>
}
