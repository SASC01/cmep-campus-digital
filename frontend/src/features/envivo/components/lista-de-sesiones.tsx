import { useEffect, useId, useRef, useState, type ReactNode } from "react"

import { Cargando } from "@/components/cargando"
import { EstadoVacio } from "@/components/estado-vacio"
import { useFocoAlCargarMas } from "@/components/foco/hooks"
import { MensajeError } from "@/components/mensaje-error"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { unirPaginasSinRepetidas } from "@/lib/unir-paginas"

import { TEXTOS_EN_VIVO } from "../data"
import { useFocoDeLaLista } from "../hooks"
import { estadoDeLaListaDeSesiones, idsDeLaCola, mensajeDeConsultaEnVivo } from "../lib"
import type { ConsultaDeSesiones, MomentoDeSesiones, SesionConSerie, SesionEnVivo } from "../types"
import { FilaDeSesion } from "./fila-de-sesion"

interface ListaDeSesionesProps {
  claseId: string
  momento: MomentoDeSesiones
  // La consulta de la lista la pide la página, que la recarga al pulsar «Clases en vivo» (§E6.B.6).
  sesiones: ConsultaDeSesiones
  soloLectura: boolean
}

// ENVIVO-01f (§E6.B.2, K-01; DESIGN.md §7.35): «Próximas» o «Anteriores», en una Card con su h3 y una
// lista con divisores, de 20 en 20 con «Ver más». Los estados salen solo de la consulta
// (estadoDeLaListaDeSesiones): sin datos, el error o la carga; con datos, la lista se conserva ante la red
// o el servidor (una recarga o un «Ver más» fallidos, también con la vista montada de nuevo) y se
// reemplaza por su error ante cualquier otro, o por T-18 si el cursor venció, sin «Ver más». Guarda qué
// fila se edita y cuál se confirma (una a la vez) y las filas que ya salieron (cancelada o inexistente).
// ENVIVO-01jb (§E10.7): tras «Esta y las siguientes», salen en el acto el ancla y las filas cargadas de
// su cola (las de las filas a la vista cuando llega la respuesta); el foco lo lleva useFocoDeLaLista a la
// vecina, con la regla de hoy.
export function ListaDeSesiones({ claseId, momento, sesiones, soloLectura }: ListaDeSesionesProps) {
  const idTitulo = useId()
  const encabezadoRef = useRef<HTMLHeadingElement>(null)
  const listaRef = useRef<HTMLElement>(null)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [confirmandoId, setConfirmandoId] = useState<string | null>(null)
  const [salieron, setSalieron] = useState<readonly string[]>([])
  const estado = estadoDeLaListaDeSesiones(sesiones)
  const filas =
    estado === "datos" && sesiones.data !== undefined
      ? unirPaginasSinRepetidas(sesiones.data.pages.map((pagina) => pagina.sesiones)).filter(
          (sesion) => !salieron.includes(sesion.id),
        )
      : undefined
  const ids = filas?.map((sesion) => sesion.id)
  // Las filas a la vista, leídas al llegar la respuesta de la cola (no las del render en que se envió).
  const filasRef = useRef<readonly SesionEnVivo[] | undefined>(filas)
  useEffect(() => {
    filasRef.current = filas
  })
  const esProximas = momento === "proximas"
  const pedirFoco = useFocoDeLaLista(listaRef, encabezadoRef, ids, soloLectura)

  const enfocarFila = (id: string): boolean => {
    const fila = listaRef.current?.querySelector<HTMLElement>(`[data-sesion-id="${id}"]`) ?? null
    fila?.focus()
    return fila !== null
  }
  const refVerMas = useFocoAlCargarMas(ids, enfocarFila, () => encabezadoRef.current?.focus())

  const handleEditar = (id: string) => {
    setConfirmandoId(null)
    setEditandoId(id)
  }

  const handleCerrarEdicion = (id: string, volverAlEditar: boolean) => {
    setEditandoId(null)
    if (volverAlEditar) pedirFoco(id, "editar")
  }

  const handleConfirmar = (id: string) => {
    setEditandoId(null)
    setConfirmandoId(id)
  }

  const handleCerrarConfirmacion = (id: string, volverACancelar: boolean) => {
    setConfirmandoId(null)
    if (volverACancelar) pedirFoco(id, "cancelar")
  }

  const handleSalir = (id: string) => {
    setSalieron((anteriores) => (anteriores.includes(id) ? anteriores : [...anteriores, id]))
  }

  const handleSalirLaCola = (ancla: SesionConSerie) => {
    const aLaVista = filasRef.current
    const cola = aLaVista === undefined ? [ancla.id] : [ancla.id, ...idsDeLaCola(aLaVista, ancla)]
    setSalieron((anteriores) => [...new Set([...anteriores, ...cola])])
  }

  const handlePedirDeNuevoLaLista = () => {
    void sesiones.refetch({ cancelRefetch: false })
  }

  const contenido = (): ReactNode => {
    if (estado === "error")
      return <MensajeError mensaje={mensajeDeConsultaEnVivo(sesiones.error)} />
    if (filas === undefined) return <Cargando texto={TEXTOS_EN_VIVO.cargando} />
    if (filas.length === 0 && !sesiones.hasNextPage) {
      return (
        <EstadoVacio
          titulo={esProximas ? TEXTOS_EN_VIVO.vacioProximas : TEXTOS_EN_VIVO.vacioAnteriores}
        />
      )
    }
    return (
      <>
        <ul className="flex flex-col">
          {filas.map((sesion) => (
            <FilaDeSesion
              key={sesion.id}
              claseId={claseId}
              sesion={sesion}
              momento={momento}
              soloLectura={soloLectura}
              editando={editandoId === sesion.id}
              confirmando={confirmandoId === sesion.id}
              fallosDeLaLista={sesiones.errorUpdateCount}
              alEditar={handleEditar}
              alCerrarEdicion={handleCerrarEdicion}
              alConfirmar={handleConfirmar}
              alCerrarConfirmacion={handleCerrarConfirmacion}
              alSalir={handleSalir}
              alSalirLaCola={handleSalirLaCola}
              alPedirDeNuevoLaLista={handlePedirDeNuevoLaLista}
            />
          ))}
        </ul>
        {sesiones.hasNextPage && (
          <Button
            ref={refVerMas}
            type="button"
            variant="outline"
            onClick={() => void sesiones.fetchNextPage({ cancelRefetch: false })}
            enEspera={sesiones.isFetching}
            className="self-start"
          >
            {esProximas ? TEXTOS_EN_VIVO.verMasProximas : TEXTOS_EN_VIVO.verMasAnteriores}
          </Button>
        )}
      </>
    )
  }

  return (
    <section ref={listaRef} aria-labelledby={idTitulo}>
      <Card className="gap-4">
        <CardContent className="flex flex-col gap-4">
          <h3 ref={encabezadoRef} id={idTitulo} tabIndex={-1} className="text-h3 font-bold">
            {esProximas ? TEXTOS_EN_VIVO.proximas : TEXTOS_EN_VIVO.anteriores}
          </h3>
          {contenido()}
        </CardContent>
      </Card>
    </section>
  )
}
