import { ExternalLink, Maximize } from "lucide-react"
import { useRef, type SyntheticEvent } from "react"
import { toast } from "sonner"

import { useMontado } from "@/components/clase/hooks"
import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button-variants"

import { ATRIBUTOS_DEL_REPRODUCTOR, TEXTOS_GRABACIONES } from "../data"
import { usePantallaCompleta } from "../hooks"
import { pantallaCompletaDisponible } from "../lib"
import type { ReproduccionAbierta } from "../types"

interface ReproductorDeGrabacionProps {
  id: string
  titulo: string
  reproduccion: ReproduccionAbierta
  // Rama video: el segundo en que falló y si seguía reproduciéndose (la fila renueva la URL).
  alFallarElVideo: (segundo: number, seguia: boolean) => void
  // Rama video: llegó a reproducirse (la renovación anterior ya sirvió).
  alReproducir: () => void
}

// ENVIVO-01g2 (§E-01g2.1, §E-01d.4; DESIGN.md §7.35): la grabación abierta, a todo el ancho.
// Con el reproductor del proveedor, un iframe con los atributos de ATRIBUTOS_DEL_REPRODUCTOR y, siempre
// a la vista (no se puede saber si el recuadro cargó), GR-12 y «Abrir en otra pestaña», con el opener
// cortado. Con nuestra copia (DH-33 a), el video del navegador en 16:9, sin aviso ni enlace: su URL
// vence, y al fallar la fila pide otra y retoma el mismo segundo. Sin subtítulos (R-27).
// ENVIVO-01g2b (§E-01g2b.1 y .2, DH-44 a DH-46): la nota y la línea con el enlace y «Ver en pantalla
// completa» van antes del iframe, en todos los anchos; bajo 640 px el iframe mide 420 px de alto sin
// pasar del alto visible. El botón solo aparece donde el navegador ofrece la pantalla completa.
export function ReproductorDeGrabacion({
  id,
  titulo,
  reproduccion,
  alFallarElVideo,
  alReproducir,
}: ReproductorDeGrabacionProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const botonRef = useRef<HTMLButtonElement>(null)
  const pidiendoRef = useRef(false)
  const montado = useMontado()
  // Antes de elegir la rama (las reglas de los ganchos); en la rama video no hay iframe y no marca nada.
  usePantallaCompleta(iframeRef, botonRef, pidiendoRef)

  // B1 (N-02): la guarda síncrona, y la petición en el mismo turno del clic, antes de cualquier await
  // (la API exige el gesto). Con la pantalla completa de cualquier elemento puesta, no se pide otra.
  // Un rechazo avisa una vez, y ninguna con el reproductor desmontado.
  const handlePantallaCompleta = async () => {
    if (pidiendoRef.current || (document.fullscreenElement ?? null) !== null) return
    const iframe = iframeRef.current
    if (iframe === null) return
    pidiendoRef.current = true
    try {
      const pedida = iframe.requestFullscreen()
      await pedida
    } catch {
      if (montado.current) toast.error(TEXTOS_GRABACIONES.pantallaCompletaFallida)
    } finally {
      pidiendoRef.current = false
    }
  }

  const handleMetadatos = (evento: SyntheticEvent<HTMLVideoElement>) => {
    const video = evento.currentTarget
    video.currentTime = reproduccion.inicioEn
    if (!reproduccion.seguir) return
    // Si el navegador no deja seguir reproduciendo sin un gesto, el video queda en pausa en ese
    // segundo: la persona lo reanuda con sus controles, sin aviso.
    video.play().catch(() => undefined)
  }

  const handleError = (evento: SyntheticEvent<HTMLVideoElement>) => {
    const video = evento.currentTarget
    alFallarElVideo(video.currentTime, !video.paused)
  }

  if (reproduccion.tipo === "video") {
    return (
      <div id={id}>
        <video
          src={reproduccion.url}
          controls
          preload="metadata"
          aria-label={TEXTOS_GRABACIONES.grabacionDe(titulo)}
          className="aspect-video w-full rounded-row border border-border"
          onLoadedMetadata={handleMetadatos}
          onPlaying={alReproducir}
          onError={handleError}
        />
      </div>
    )
  }

  return (
    <div id={id} className="flex flex-col gap-2">
      <p className="text-small text-muted-foreground">{TEXTOS_GRABACIONES.siNoCarga}</p>
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={reproduccion.url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "link", size: "enlace" })}
        >
          <ExternalLink aria-hidden="true" className="size-4" />
          {TEXTOS_GRABACIONES.abrirEnOtraPestana} <span className="sr-only">{titulo}</span>
        </a>
        {pantallaCompletaDisponible(document) && (
          <Button
            ref={botonRef}
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void handlePantallaCompleta()}
          >
            <Maximize aria-hidden="true" className="size-4" />
            {TEXTOS_GRABACIONES.pantallaCompleta} <span className="sr-only">{titulo}</span>
          </Button>
        )}
      </div>
      <div className="aspect-video w-full overflow-hidden rounded-row border border-border max-sm:aspect-auto max-sm:h-105 max-sm:max-h-svh">
        <iframe
          ref={iframeRef}
          src={reproduccion.url}
          title={TEXTOS_GRABACIONES.reproductorDe(titulo)}
          sandbox={ATRIBUTOS_DEL_REPRODUCTOR.sandbox}
          allow={ATRIBUTOS_DEL_REPRODUCTOR.allow}
          allowFullScreen
          referrerPolicy={ATRIBUTOS_DEL_REPRODUCTOR.referrerPolicy}
          loading={ATRIBUTOS_DEL_REPRODUCTOR.loading}
          className="size-full"
        />
      </div>
    </div>
  )
}
