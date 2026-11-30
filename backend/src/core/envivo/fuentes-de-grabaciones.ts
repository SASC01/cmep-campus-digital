// Puertos de las grabaciones (ENVIVO-01d, §E-01d.1 y .2; decisión 4 de §E8.9). Separados de
// ProveedorDeAula, que no cambia: core/ no conoce BigBlueButton ni la API del MP4 del proveedor.
// adapters/live los implementa y test/proveedor-de-aula-en-memoria.ts tiene sus dobles. Las
// operaciones que fallan lanzan el AppError 503 ENVIVO_NO_DISPONIBLE, sin la URL, el secreto ni la
// firma.

// Una grabación publicada que el proveedor lista para una reunión (getRecordings), tal como llega:
// inicio y fin pueden faltar o no ser fechas guardables, y los ids pueden traer cualquier texto. Lo
// depura depurarGrabacionesDelProveedor (core/envivo/grabaciones.ts, T-45) antes de escribir.
export interface GrabacionDelProveedor {
  recordId: string
  meetingId: string
  inicio: Date | null
  fin: Date | null
}

export interface ProveedorDeGrabaciones {
  // Las grabaciones publicadas de hasta 50 reuniones, en una sola llamada. El sondeo pide de 20 en 20.
  grabacionesDeReuniones(meetingIds: readonly string[]): Promise<GrabacionDelProveedor[]>
  // La URL del reproductor del proveedor (formato presentation) de una grabación, pedida en cada
  // reproducción y nunca guardada. null si el proveedor ya no la lista o no tiene ese formato.
  reproductorDe(recordId: string): Promise<string | null>
}

// El MP4 de una grabación, en flujo (la copia nunca lo carga entero en memoria).
export interface VideoDelProveedor {
  cuerpo: AsyncIterable<Uint8Array>
  tipo: string
  tamano: number | null
}

// La fuente del MP4 (DH-27 a): hoy sin implementación del proveedor. Con `disponible` en falso el
// sondeo no encola ninguna copia y la grabación sigue con el reproductor del proveedor.
export interface FuenteDelVideo {
  disponible: boolean
  obtenerVideo(recordId: string): Promise<VideoDelProveedor | null>
}
