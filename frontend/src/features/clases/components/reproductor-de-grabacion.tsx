import { ExternalLink } from "lucide-react"
import type { SyntheticEvent } from "react"

import { buttonVariants } from "@/components/ui/button-variants"

import { ATRIBUTOS_DEL_REPRODUCTOR, TEXTOS_GRABACIONES } from "../data"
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

// ENVIVO-01g2 (§E-01g2.1, §E-01d.4; DESIGN.md §7.35): la grabación abierta, a todo el ancho y en 16:9.
// Con el reproductor del proveedor, un iframe con los atributos de ATRIBUTOS_DEL_REPRODUCTOR y, siempre
// debajo (no se puede saber si el recuadro cargó), GR-12 y «Abrir en otra pestaña», con el opener
// cortado. Con nuestra copia (DH-33 a), el video del navegador, sin aviso ni enlace: su URL vence, y al
// fallar la fila pide otra y retoma el mismo segundo. Sin subtítulos (R-27).
export function ReproductorDeGrabacion({
  id,
  titulo,
  reproduccion,
  alFallarElVideo,
  alReproducir,
}: ReproductorDeGrabacionProps) {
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
      <div className="aspect-video w-full overflow-hidden rounded-row border border-border">
        <iframe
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
      <p className="text-small text-muted-foreground">{TEXTOS_GRABACIONES.siNoCarga}</p>
      <a
        href={reproduccion.url}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonVariants({ variant: "link", size: "enlace" })}
      >
        <ExternalLink aria-hidden="true" className="size-4" />
        {TEXTOS_GRABACIONES.abrirEnOtraPestana} <span className="sr-only">{titulo}</span>
      </a>
    </div>
  )
}
