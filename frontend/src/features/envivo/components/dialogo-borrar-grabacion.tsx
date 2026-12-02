import { useRef, useState } from "react"
import { toast } from "sonner"

import { useMontado } from "@/components/clase/hooks"
import { MensajeError } from "@/components/mensaje-error"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { TEXTOS_GRABACIONES_ADMIN } from "../data"
import { useBorrarGrabacion } from "../hooks"
import { cuerpoDelDialogoDeBorrar, destinoDelErrorDeGrabacion } from "../lib"
import type { GrabacionAdmin } from "../types"

interface DialogoAbiertoProps {
  grabacion: GrabacionAdmin
  alCerrar: (grabacionId: string) => void
  alSalir: (grabacionId: string) => void
}

// ENVIVO-01i (§E-01i.1, §E-01i.3; DESIGN.md §7.11): borrar una grabación, una acción destructiva que va
// en diálogo. Vive en el portal, fuera del contenedor del rol, así que su contenido lleva el contexto
// opaco y denso. Se monta solo abierto, con el foco en «Cancelar». Con el borrado en vuelo, «Cancelar» y
// Escape no cierran. El error se pinta dentro, en un solo mensaje (el del último envío); si la grabación
// ya no existe, el diálogo se cierra con un aviso y la fila sale. El foco al cerrarse lo decide la lista.
function DialogoAbierto({ grabacion, alCerrar, alSalir }: DialogoAbiertoProps) {
  const borrar = useBorrarGrabacion(grabacion.id)
  const montado = useMontado()
  const enviandoRef = useRef(false)
  const cancelarRef = useRef<HTMLButtonElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [donde, deshacer] = cuerpoDelDialogoDeBorrar(grabacion)

  const cerrar = () => {
    if (enviandoRef.current || borrar.isPending) return
    alCerrar(grabacion.id)
  }

  // Con el diálogo desmontado (se salió de la vista con la petición en vuelo), el éxito y el error avisan
  // una vez y nada navega.
  const handleBorrar = async () => {
    if (enviandoRef.current) return
    enviandoRef.current = true
    setError(null)
    try {
      await borrar.mutateAsync()
      toast.success(TEXTOS_GRABACIONES_ADMIN.borrada)
      if (montado.current) alSalir(grabacion.id)
    } catch (fallo) {
      const destino = destinoDelErrorDeGrabacion(fallo)
      if (destino.tipo === "ninguno") return
      if (destino.tipo === "ya-no-existe") {
        toast.error(destino.texto)
        if (montado.current) alSalir(grabacion.id)
        return
      }
      if (!montado.current) {
        toast.error(destino.texto)
        return
      }
      setError(destino.texto)
    } finally {
      enviandoRef.current = false
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(abierto) => {
        if (!abierto) cerrar()
      }}
    >
      <DialogContent
        data-material="opaco"
        data-densidad="densa"
        showCloseButton={false}
        aria-describedby={undefined}
        onOpenAutoFocus={(evento) => {
          evento.preventDefault()
          cancelarRef.current?.focus()
        }}
        onCloseAutoFocus={(evento) => evento.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="wrap-anywhere">
            {TEXTOS_GRABACIONES_ADMIN.tituloDelDialogo(grabacion.titulo)}
          </DialogTitle>
        </DialogHeader>
        <p className="wrap-anywhere">{donde}</p>
        <p>{deshacer}</p>
        {error !== null && <MensajeError mensaje={error} />}
        <DialogFooter>
          <Button ref={cancelarRef} type="button" variant="outline" onClick={cerrar}>
            {TEXTOS_GRABACIONES_ADMIN.cancelar}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => void handleBorrar()}
            enEspera={borrar.isPending}
          >
            {TEXTOS_GRABACIONES_ADMIN.siBorrar}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface DialogoBorrarGrabacionProps {
  grabacion: GrabacionAdmin | null
  alCerrar: (grabacionId: string) => void
  alSalir: (grabacionId: string) => void
}

// Quien lo abre le pasa la grabación; con `null` está cerrado.
export function DialogoBorrarGrabacion({
  grabacion,
  alCerrar,
  alSalir,
}: DialogoBorrarGrabacionProps) {
  if (grabacion === null) return null
  return (
    <DialogoAbierto
      key={grabacion.id}
      grabacion={grabacion}
      alCerrar={alCerrar}
      alSalir={alSalir}
    />
  )
}
