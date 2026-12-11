import { useRef } from "react"
import { Link, useLocation } from "react-router"

import { ConClaseDeLaRuta } from "@/components/clase/con-clase-de-la-ruta"
import { useSoloLecturaDeLaClase } from "@/components/clase/hooks"
import { useFocoAlPerderseElControl } from "@/components/foco/hooks"
import { claveDeFocoDeLaConsulta } from "@/components/foco/lib"
import {
  useMarcarViejaSiQuedoEnError,
  useRecargarAlPulsarLaSeccion,
} from "@/components/seccion/hooks"
import { buttonVariants } from "@/components/ui/button-variants"
import { Card, CardContent } from "@/components/ui/card"
import { baseDeClase, ESTADO_HACIA_GRABACIONES, perspectivaDeRuta } from "@/lib/ruta-de-clase"
import { claveSesiones } from "@/services/envivoService"

import { FormularioSesion } from "./components/formulario-sesion"
import { ListaDeSesiones } from "./components/lista-de-sesiones"
import { TEXTOS_EN_VIVO } from "./data"
import { useAvisoDeRecargaFallidaDeSesiones, useSesionesEnVivo } from "./hooks"

interface PaginaEnVivoProps {
  claseId: string
}

// ENVIVO-01f (§E6.B.2; DESIGN.md §7.35): «Clases en vivo» de una clase, en las tres perspectivas, bajo el
// encabezado de la clase y sin sección activa. Arriba, el h2 y, para quien gestiona en una clase activa,
// la nota del aula vacía (S-1F6) y el formulario de programar; después, «Próximas» y «Anteriores». La
// ruta decide la perspectiva; el servidor exige la propiedad de todas formas (requireOwnership). Pulsar
// «Clases en vivo» estando aquí vuelve a pedir la lista en error o vieja, y una lista que quedó en error
// se marca vieja al salir (§E6.B.6, frases 0 y 1).
function PaginaEnVivo({ claseId }: PaginaEnVivoProps) {
  const { pathname } = useLocation()
  const perspectiva = perspectivaDeRuta(pathname)
  const gestiona = perspectiva !== "estudiante"
  const soloLectura = useSoloLecturaDeLaClase()
  const proximas = useSesionesEnVivo(claseId, "proximas")
  const anteriores = useSesionesEnVivo(claseId, "pasadas")
  const raizRef = useRef<HTMLDivElement>(null)
  const conControles = gestiona && !soloLectura

  useRecargarAlPulsarLaSeccion(proximas, anteriores)
  useMarcarViejaSiQuedoEnError(claveSesiones(claseId, "proximas"))
  useMarcarViejaSiQuedoEnError(claveSesiones(claseId, "pasadas"))
  useAvisoDeRecargaFallidaDeSesiones(proximas, anteriores, claseId)
  // Defensa: si un control desaparece con un cambio de las listas que ninguna de ellas atendió, el foco
  // va a la raíz de la página, nunca a <body>.
  useFocoAlPerderseElControl(
    raizRef,
    `${claveDeFocoDeLaConsulta(`${claseId}:proximas`, proximas)}|${claveDeFocoDeLaConsulta(`${claseId}:pasadas`, anteriores)}`,
  )

  return (
    <div ref={raizRef} tabIndex={-1} className="flex flex-col gap-5">
      <Card>
        <CardContent className="flex flex-col gap-2">
          <h2 className="text-h2">{TEXTOS_EN_VIVO.titulo}</h2>
          {conControles && (
            <p className="text-small text-muted-foreground">{TEXTOS_EN_VIVO.notaDelAula}</p>
          )}
          {/* ENVIVO-01g2 (§E-01g2.1): para todos, también en una clase archivada. */}
          <p className="text-small text-muted-foreground">{TEXTOS_EN_VIVO.notaDeGrabaciones}</p>
          <Link
            to={`${baseDeClase(perspectiva, claseId)}/recursos`}
            state={ESTADO_HACIA_GRABACIONES}
            className={buttonVariants({ variant: "link", size: "enlace" })}
          >
            {TEXTOS_EN_VIVO.irARecursos}
          </Link>
        </CardContent>
      </Card>
      {conControles && <FormularioSesion claseId={claseId} />}
      <ListaDeSesiones
        claseId={claseId}
        momento="proximas"
        sesiones={proximas}
        soloLectura={soloLectura}
      />
      <ListaDeSesiones
        claseId={claseId}
        momento="pasadas"
        sesiones={anteriores}
        soloLectura={soloLectura}
      />
    </div>
  )
}

// CH6-A30 (a): la key por claseId; lo abierto (el formulario, la edición, la confirmación y la memoria
// del aviso) es de la clase.
export function EnVivoView() {
  return (
    <ConClaseDeLaRuta>
      {(claseId) => <PaginaEnVivo key={claseId} claseId={claseId} />}
    </ConClaseDeLaRuta>
  )
}
