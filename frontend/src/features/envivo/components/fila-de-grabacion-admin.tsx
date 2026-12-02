import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"

import { TEXTOS_GRABACIONES_ADMIN } from "../data"
import { textoDeDondeSeVe, textoDeDuracionDeGrabacionAdmin, textoDeFechaDeLaSesion } from "../lib"
import type { GrabacionAdmin } from "../types"

interface FilaDeGrabacionAdminProps {
  grabacion: GrabacionAdmin
  alBorrar: (grabacion: GrabacionAdmin) => void
}

// ENVIVO-01i (§E-01i.1; DESIGN.md §7.35): una grabación de la tabla del administrador. «Grabación»,
// «Grabada el» (fecha larga con año y hora en 24 h), «Duración» (minutos redondeados, nunca 0), «Se ve
// en» y «Borrar», que abre el diálogo. El control se marca con data-control para que la lista lleve el
// foco al mismo de la fila vecina.
export function FilaDeGrabacionAdmin({ grabacion, alBorrar }: FilaDeGrabacionAdminProps) {
  const handleAbrir = () => {
    alBorrar(grabacion)
  }

  return (
    <TableRow data-sesion-id={grabacion.id} tabIndex={-1}>
      <TableCell className="font-bold wrap-anywhere">{grabacion.titulo}</TableCell>
      <TableCell>{textoDeFechaDeLaSesion(grabacion.grabadaEn)}</TableCell>
      <TableCell>{textoDeDuracionDeGrabacionAdmin(grabacion.duracionSegundos)}</TableCell>
      <TableCell className="wrap-anywhere">{textoDeDondeSeVe(grabacion)}</TableCell>
      <TableCell>
        <span data-control="cancelar">
          <Button type="button" variant="ghost" onClick={handleAbrir}>
            {TEXTOS_GRABACIONES_ADMIN.borrar} <span className="sr-only">{grabacion.titulo}</span>
          </Button>
        </span>
      </TableCell>
    </TableRow>
  )
}
