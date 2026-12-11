import { useId } from "react"

import { OPCIONES_DE_ALCANCE } from "../data"
import type { AlcanceDeLaSerie as Alcance } from "../types"

interface AlcanceDeLaSerieProps {
  leyenda: string
  alcance: Alcance
  alCambiar: (alcance: Alcance) => void
}

// ENVIVO-01jb (§E10.9; DESIGN.md §7.35): qué clases de la serie cambian o se cancelan, «Solo esta» o
// «Esta y las siguientes», con dos radios nativos (como las casillas del selector de invitados) en un
// fieldset con su leyenda visible. Encabeza la edición o la confirmación en línea; cambiar de alcance
// deja el foco en el radio. Sin enEspera.
export function AlcanceDeLaSerie({ leyenda, alcance, alCambiar }: AlcanceDeLaSerieProps) {
  const nombre = useId()
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-small font-bold text-foreground">{leyenda}</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {OPCIONES_DE_ALCANCE.map((opcion) => (
          <label key={opcion.valor} className="inline-flex cursor-pointer items-center gap-2 py-1">
            <input
              type="radio"
              name={nombre}
              value={opcion.valor}
              className="size-4 accent-primary"
              checked={alcance === opcion.valor}
              onChange={() => alCambiar(opcion.valor)}
            />
            <span>{opcion.texto}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
