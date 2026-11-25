import { Link } from "react-router"

import { buttonVariants } from "@/components/ui/button-variants"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

import { FormularioSala } from "./components/formulario-sala"
import { RUTA_DE_EN_VIVO_DEL_ADMIN, TEXTOS_SALAS } from "./data"

// ENVIVO-01h (§E8.1; DESIGN.md §7.35): «Nueva sala», con «Volver a En vivo» y el formulario de una sala.
export function NuevaSalaView() {
  return (
    <Card>
      <CardHeader>
        <Link
          to={RUTA_DE_EN_VIVO_DEL_ADMIN}
          className={buttonVariants({ variant: "link", size: "enlace" })}
        >
          {TEXTOS_SALAS.volver}
        </Link>
        <h1 className="text-h1">{TEXTOS_SALAS.tituloNueva}</h1>
      </CardHeader>
      <CardContent>
        <FormularioSala />
      </CardContent>
    </Card>
  )
}
