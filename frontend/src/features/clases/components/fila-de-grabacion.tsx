import { useQueryClient } from "@tanstack/react-query"
import { useEffect, useId, useRef, useState } from "react"
import { toast } from "sonner"

import { useMontado } from "@/components/clase/hooks"
import { Button } from "@/components/ui/button"

import { TEXTOS_GRABACIONES } from "../data"
import {
  renovarGrabacionesTrasLaReproduccion,
  useReproduccionEnVuelo,
  useReproducirGrabacion,
} from "../hooks"
import {
  detalleDeLaGrabacion,
  focoPerdido,
  mensajeDeReproduccion,
  rutaDeReproduccion,
} from "../lib"
import type { GrabacionDeClase, ReproduccionAbierta } from "../types"
import { ReproductorDeGrabacion } from "./reproductor-de-grabacion"

interface FilaDeGrabacionProps {
  claseId: string
  grabacion: GrabacionDeClase
}

// ENVIVO-01g2 (§E-01g2.1, §E-01g2.2; DESIGN.md §7.35): una grabación de la clase. «Ver grabación» pide la
// reproducción (un POST cada vez: la URL nunca se guarda fuera del estado de la fila, R-25) y abre el
// reproductor debajo; el mismo botón dice TEXTOS_GRABACIONES.ocultar y lo cierra sin pedir nada, con el foco en
// él. Cada fila tiene su estado y su guarda por ruta (DH-38 a: varias abiertas a la vez). Un error avisa
// una vez (nada ante lo que redirige); si la grabación ya no existe, la lista se pide otra vez. Con la
// fila desmontada, nada se avisa ni se pinta.
export function FilaDeGrabacion({ claseId, grabacion }: FilaDeGrabacionProps) {
  const queryClient = useQueryClient()
  const ruta = rutaDeReproduccion(claseId, grabacion.id)
  const reproducir = useReproducirGrabacion()
  const reproduccionEnVuelo = useReproduccionEnVuelo(ruta)
  const montado = useMontado()
  const idDelReproductor = useId()
  const botonRef = useRef<HTMLButtonElement>(null)
  const pidiendoRef = useRef(false)
  const [abierta, setAbierta] = useState<ReproduccionAbierta | null>(null)
  const [focoAlBoton, setFocoAlBoton] = useState(0)

  // El reproductor se cerró por un fallo con el foco dentro: el foco va al botón, nunca a <body>.
  useEffect(() => {
    if (focoAlBoton === 0 || !focoPerdido(document)) return
    botonRef.current?.focus()
  }, [focoAlBoton])

  const avisarDelError = (error: unknown) => {
    renovarGrabacionesTrasLaReproduccion(queryClient, claseId, error)
    if (!montado.current) return false
    const mensaje = mensajeDeReproduccion(error)
    if (mensaje !== null) toast.error(mensaje)
    return true
  }

  const handleVer = async () => {
    if (pidiendoRef.current || reproduccionEnVuelo.sigueEnVuelo()) return
    pidiendoRef.current = true
    try {
      const { reproduccion } = await reproducir.mutateAsync(ruta)
      if (!montado.current) return
      setAbierta({ ...reproduccion, inicioEn: 0, seguir: false, renovada: false })
    } catch (error) {
      avisarDelError(error)
    } finally {
      pidiendoRef.current = false
      reproducir.reset()
    }
  }

  const handleBoton = () => {
    if (abierta !== null) {
      setAbierta(null)
      return
    }
    void handleVer()
  }

  // DH-09 a (rama video): la URL venció o el video falló. Si ya se había renovado y no llegó a
  // reproducirse desde entonces, es el segundo fallo seguido: se cierra con GR-14. Si no, se pide otra
  // URL y se retoma el mismo segundo (y la reproducción, si seguía).
  const handleRenovar = async (segundo: number, seguia: boolean) => {
    if (abierta === null) return
    if (abierta.renovada) {
      setAbierta(null)
      toast.error(TEXTOS_GRABACIONES.noPudimosAbrir)
      setFocoAlBoton((anterior) => anterior + 1)
      return
    }
    if (pidiendoRef.current || reproduccionEnVuelo.sigueEnVuelo()) return
    pidiendoRef.current = true
    try {
      const { reproduccion } = await reproducir.mutateAsync(ruta)
      if (!montado.current) return
      setAbierta({ ...reproduccion, inicioEn: segundo, seguir: seguia, renovada: true })
    } catch (error) {
      if (!avisarDelError(error)) return
      setAbierta(null)
      setFocoAlBoton((anterior) => anterior + 1)
    } finally {
      pidiendoRef.current = false
      reproducir.reset()
    }
  }

  const handleFalloDelVideo = (segundo: number, seguia: boolean) => {
    void handleRenovar(segundo, seguia)
  }

  const handleReproduciendo = () => {
    setAbierta((actual) => (actual === null ? null : { ...actual, renovada: false }))
  }

  return (
    <li
      data-grabacion-id={grabacion.id}
      tabIndex={-1}
      className="flex flex-col gap-3 border-b border-border py-3 last:border-0"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="text-body font-bold wrap-anywhere">{grabacion.titulo}</h3>
          <p className="text-small text-muted-foreground">{detalleDeLaGrabacion(grabacion)}</p>
        </div>
        <Button
          ref={botonRef}
          type="button"
          variant="outline"
          size="sm"
          data-ver-grabacion=""
          aria-expanded={abierta !== null}
          aria-controls={abierta === null ? undefined : idDelReproductor}
          enEspera={reproduccionEnVuelo.enVuelo}
          onClick={handleBoton}
          className="self-start"
        >
          {abierta === null ? TEXTOS_GRABACIONES.ver : TEXTOS_GRABACIONES.ocultar}{" "}
          <span className="sr-only">{grabacion.titulo}</span>
        </Button>
      </div>
      {abierta !== null && (
        <ReproductorDeGrabacion
          id={idDelReproductor}
          titulo={grabacion.titulo}
          reproduccion={abierta}
          alFallarElVideo={handleFalloDelVideo}
          alReproducir={handleReproduciendo}
        />
      )}
    </li>
  )
}
