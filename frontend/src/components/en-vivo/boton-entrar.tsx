import { useRef } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

import { useEntradaEnVuelo, useEntrarAlAula } from "./hooks"
import { abrirPestanaDelAula, cerrarPestana, llevarAlAula } from "./lib"

interface BotonEntrarProps {
  // La ruta de la entrada en la API (la de una clase en vivo o la de una sala).
  ruta: string
  // El texto visible y, detrás, el que solo oye el lector de pantalla (el título).
  texto: string
  nombreAccesible: string
  variant: "outline" | "primary"
  // El aviso de cada error lo da el módulo; null: no avisar (lo que redirige el cliente).
  mensajeDeError: (error: unknown) => string | null
  alEntrar?: () => void
  alFallar?: (error: unknown) => void
}

// ENVIVO-01f (§E6.B.2, DH-01; DESIGN.md §7.35): «Entrar» al aula. La pestaña nueva se abre en el mismo
// clic, antes de cualquier petición; si la entrada llega, la pestaña va al aula; si falla, se cierra y hay
// un solo aviso. La guarda con ref y la caché de mutaciones de su ruta (O-24) evitan una segunda entrada,
// también con el botón montado de nuevo mientras la primera vuela. El enlace nunca se pinta ni se registra.
export function BotonEntrar({
  ruta,
  texto,
  nombreAccesible,
  variant,
  mensajeDeError,
  alEntrar,
  alFallar,
}: BotonEntrarProps) {
  const entrar = useEntrarAlAula()
  const entrada = useEntradaEnVuelo(ruta)
  const entrandoRef = useRef(false)

  const handleEntrar = async () => {
    if (entrandoRef.current || entrada.sigueEnVuelo()) return
    entrandoRef.current = true
    const pestana = abrirPestanaDelAula()
    try {
      const respuesta = await entrar.mutateAsync(ruta)
      llevarAlAula(pestana, respuesta.url)
      alEntrar?.()
    } catch (error) {
      cerrarPestana(pestana)
      alFallar?.(error)
      const mensaje = mensajeDeError(error)
      if (mensaje !== null) toast.error(mensaje)
    } finally {
      entrandoRef.current = false
      entrar.reset()
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      enEspera={entrada.enVuelo}
      onClick={() => void handleEntrar()}
    >
      {texto} <span className="sr-only">{nombreAccesible}</span>
    </Button>
  )
}
