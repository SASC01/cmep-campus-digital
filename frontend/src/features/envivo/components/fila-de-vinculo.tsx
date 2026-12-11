import { useEffect, useRef } from "react"
import { toast } from "sonner"

import { useMontado } from "@/components/clase/hooks"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"

import { TEXTOS_VINCULOS } from "../data"
import { useQuitarVinculo } from "../hooks"
import { destinoDelErrorAlQuitar } from "../lib"
import type { ClaseDelVinculo, Vinculo } from "../types"

interface NombreDeClaseProps {
  clase: ClaseDelVinculo
}

// El nombre y, si la clase está archivada, la insignia con texto (el estado nunca solo con color).
function NombreDeClase({ clase }: NombreDeClaseProps) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="wrap-anywhere">{clase.nombre}</span>
      {clase.archivada && <Badge variant="muted">{TEXTOS_VINCULOS.archivada}</Badge>}
    </span>
  )
}

interface FilaDeVinculoProps {
  vinculo: Vinculo
  confirmando: boolean
  alConfirmar: (claseId: string) => void
  alCerrarConfirmacion: (claseId: string, volverAQuitar: boolean) => void
  alSalir: (claseId: string) => void
}

// ENVIVO-01i (§E-01i.1, §E-01i.3; DESIGN.md §7.14 y §7.35): un vínculo de la tabla. «Clase que recibe»,
// «Clase de origen» y «Quitar vínculo», con la confirmación en línea en la celda de acciones. El control
// se marca con data-control para que la lista lleve el foco al mismo de la fila vecina.
export function FilaDeVinculo({
  vinculo,
  confirmando,
  alConfirmar,
  alCerrarConfirmacion,
  alSalir,
}: FilaDeVinculoProps) {
  const claseId = vinculo.clase.id
  const quitar = useQuitarVinculo(claseId)
  const montado = useMontado()
  const quitandoRef = useRef(false)
  const noQuitarRef = useRef<HTMLButtonElement>(null)

  // §7.14: al pedir la confirmación, el foco va a «No quitar».
  useEffect(() => {
    if (!confirmando) return
    noQuitarRef.current?.focus()
  }, [confirmando])

  // Con la vista desmontada, un aviso (o EI-31) y nada navega.
  const handleQuitar = async () => {
    if (quitandoRef.current) return
    quitandoRef.current = true
    try {
      await quitar.mutateAsync()
      toast.success(TEXTOS_VINCULOS.quitado)
      if (montado.current) alSalir(claseId)
    } catch (fallo) {
      const destino = destinoDelErrorAlQuitar(fallo)
      if (destino.tipo === "ninguno") return
      toast.error(destino.texto)
      if (destino.sale && montado.current) alSalir(claseId)
    } finally {
      quitandoRef.current = false
    }
  }

  const handleNoQuitar = () => {
    if (quitandoRef.current) return
    alCerrarConfirmacion(claseId, true)
  }

  const acciones = () => {
    if (confirmando) {
      return (
        <div data-control="cancelar" className="flex flex-col gap-2 py-2">
          <p className="text-small">
            {TEXTOS_VINCULOS.confirmacionDeQuitar(vinculo.clase.nombre, vinculo.origen.nombre)}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              enEspera={quitar.isPending}
              onClick={() => void handleQuitar()}
            >
              {TEXTOS_VINCULOS.siQuitar}
            </Button>
            <Button
              ref={noQuitarRef}
              type="button"
              variant="outline"
              size="sm"
              onClick={handleNoQuitar}
            >
              {TEXTOS_VINCULOS.noQuitar}
            </Button>
          </div>
        </div>
      )
    }
    return (
      <span data-control="cancelar">
        <Button type="button" variant="ghost" onClick={() => alConfirmar(claseId)}>
          {TEXTOS_VINCULOS.quitarVinculo}{" "}
          <span className="sr-only">{TEXTOS_VINCULOS.quitarOculto(vinculo.clase.nombre)}</span>
        </Button>
      </span>
    )
  }

  return (
    <TableRow data-sesion-id={claseId} tabIndex={-1}>
      <TableCell className="font-bold">
        <NombreDeClase clase={vinculo.clase} />
      </TableCell>
      <TableCell>
        <NombreDeClase clase={vinculo.origen} />
      </TableCell>
      <TableCell>{acciones()}</TableCell>
    </TableRow>
  )
}
