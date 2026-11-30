import { useRef, useState, type ReactNode } from "react"
import { Link, useParams } from "react-router"

import { Cargando } from "@/components/cargando"
import { useFocoAlPerderseElControl } from "@/components/foco/hooks"
import { MensajeError } from "@/components/mensaje-error"
import { buttonVariants } from "@/components/ui/button-variants"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

import { FormularioSala } from "./components/formulario-sala"
import { RUTA_DE_EN_VIVO_DEL_ADMIN, TEXTOS_SALAS } from "./data"
import { useSala } from "./hooks"
import { estadoDeLaSalaEditada, mensajeDeErrorDeSala } from "./lib"

interface EdicionDeLaSalaProps {
  salaId: string
}

// ENVIVO-01h (§E8.1, §E8.3 (6), §E8.4): la edición de una sala. Lee la sala cada vez que se abre y monta
// el formulario solo con esa lectura (T-12). Si la sala ya se abrió, dice S-29; si ya no existe, G-08; si
// no se pudo leer, S-30; en los tres, sin formulario y con «Volver a En vivo». Si un control desaparece
// porque la vista se reemplaza, el foco va a la raíz (tabIndex -1), nunca a <body>.
function EdicionDeLaSala({ salaId }: EdicionDeLaSalaProps) {
  const sala = useSala(salaId)
  const raizRef = useRef<HTMLDivElement>(null)
  // T-12: el formulario se monta solo con la lectura hecha al abrir la vista, nunca con la sala que ya
  // estaba en la caché; una vez que llegó, se queda aunque una recarga posterior falle.
  const [lecturaAlAbrir, setLecturaAlAbrir] = useState(false)
  const llegoLaLectura = sala.isFetchedAfterMount && sala.data !== undefined && !sala.isError
  if (llegoLaLectura && !lecturaAlAbrir) setLecturaAlAbrir(true)
  const estado = estadoDeLaSalaEditada(sala, lecturaAlAbrir || llegoLaLectura)
  useFocoAlPerderseElControl(raizRef, estado)

  const handlePedirDeNuevoLaSala = () => sala.refetch({ cancelRefetch: false })

  const contenido = (): ReactNode => {
    if (estado === "cargando") return <Cargando texto={TEXTOS_SALAS.cargandoSala} />
    if (estado === "error") return <MensajeError mensaje={TEXTOS_SALAS.salaSinCargar} />
    if (estado === "no-existe") {
      return <MensajeError mensaje={mensajeDeErrorDeSala(sala.error, "guardar")} />
    }
    if (estado === "abierta" || sala.data === undefined) {
      return <MensajeError mensaje={TEXTOS_SALAS.abierta} />
    }
    return <FormularioSala sala={sala.data.sala} alPedirDeNuevoLaSala={handlePedirDeNuevoLaSala} />
  }

  return (
    <div ref={raizRef} tabIndex={-1}>
      <Card>
        <CardHeader>
          <Link
            to={RUTA_DE_EN_VIVO_DEL_ADMIN}
            className={buttonVariants({ variant: "link", size: "enlace" })}
          >
            {TEXTOS_SALAS.volver}
          </Link>
          <h1 className="text-h1">{TEXTOS_SALAS.tituloEditar}</h1>
        </CardHeader>
        <CardContent>{contenido()}</CardContent>
      </Card>
    </div>
  )
}

// CLAUDE.md › Componentes: lo abierto es del id de la ruta; el id se baja a minúsculas, como el servidor.
export function EditarSalaView() {
  const { salaId } = useParams<{ salaId: string }>()
  const id = (salaId ?? "").toLowerCase()
  return <EdicionDeLaSala key={id} salaId={id} />
}
