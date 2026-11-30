import { useEffect, useRef } from "react"
import { Link, useLocation } from "react-router"

import {
  useMarcarViejaSiQuedoEnError,
  useRecargarAlPulsarLaSeccion,
} from "@/components/seccion/hooks"
import { buttonVariants } from "@/components/ui/button-variants"
import { Card, CardAction, CardHeader } from "@/components/ui/card"
import { claveSalas } from "@/services/envivoService"

import { ListaDeSalas } from "./components/lista-de-salas"
import { RUTA_DE_NUEVA_SALA, TEXTOS_SALAS } from "./data"
import { useAvisoDeRecargaFallidaDeSalas, useSalas } from "./hooks"
import { pideFocoAlTitulo } from "./lib"

// ENVIVO-01h (§E8.1; DESIGN.md §7.35): «En vivo» del administrador, con sus salas. Una Card con el h1 y
// «Nueva sala» (la única acción principal) y, debajo, «Próximas salas» y «Salas anteriores». Pulsar «En
// vivo» estando aquí vuelve a pedir la lista en error o vieja; una lista que quedó en error se marca vieja
// al salir (§E8.5, frase 1). Al volver de crear o guardar una sala, el foco va al h1.
export function SalasView() {
  const { state } = useLocation()
  const proximas = useSalas("proximas")
  const anteriores = useSalas("pasadas")
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const enfocarTitulo = pideFocoAlTitulo(state)

  useRecargarAlPulsarLaSeccion(proximas, anteriores)
  useMarcarViejaSiQuedoEnError(claveSalas("proximas"))
  useMarcarViejaSiQuedoEnError(claveSalas("pasadas"))
  useAvisoDeRecargaFallidaDeSalas(proximas, anteriores)

  useEffect(() => {
    if (!enfocarTitulo) return
    tituloRef.current?.focus()
  }, [enfocarTitulo])

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <h1 ref={tituloRef} tabIndex={-1} className="text-h1">
            {TEXTOS_SALAS.titulo}
          </h1>
          <CardAction>
            <Link to={RUTA_DE_NUEVA_SALA} className={buttonVariants({ variant: "primary" })}>
              {TEXTOS_SALAS.nuevaSala}
            </Link>
          </CardAction>
        </CardHeader>
      </Card>
      <ListaDeSalas momento="proximas" salas={proximas} />
      <ListaDeSalas momento="pasadas" salas={anteriores} />
    </div>
  )
}
