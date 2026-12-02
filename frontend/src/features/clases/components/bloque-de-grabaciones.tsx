import { useEffect, useId, useRef, type ReactNode } from "react"

import { Cargando } from "@/components/cargando"
import { EstadoVacio } from "@/components/estado-vacio"
import {
  useMarcarViejaSiQuedoEnError,
  useRecargarAlPulsarLaSeccion,
} from "@/components/seccion/hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { unirPaginasSinRepetidas } from "@/lib/unir-paginas"
import { claveGrabacionesDeClase } from "@/services/envivoService"

import { ID_DEL_AVISO_DE_RECARGA_DE_RECURSOS, TEXTOS_GRABACIONES, TEXTOS_RECURSOS } from "../data"
import {
  useAvisoDeRecargaFallida,
  useFilaEnFoco,
  useFocoAlCargarMas,
  useGrabacionesDeLaClase,
  useIrAGrabacionesAlLlegar,
} from "../hooks"
import {
  errorQueRedirigeElCliente,
  estadoDeLasGrabaciones,
  focoPerdido,
  mensajeDeConsultaDeGrabaciones,
  vecinaDeFila,
} from "../lib"
import { FilaDeGrabacion } from "./fila-de-grabacion"

interface BloqueDeGrabacionesProps {
  claseId: string
}

// ENVIVO-01g2 (§E-01g2.1, §E-01g2.2; DESIGN.md §7.35): «Grabaciones» al final de Recursos, para las tres
// perspectivas (también en una clase archivada: solo se lee). De 20 en 20 con «Ver más grabaciones», de
// la más reciente a la más antigua. Sin datos, o con un error que no es de la red ni del servidor, una
// nota en línea (sin alert ni aviso); una recarga fallida por la red o el servidor conserva las filas y
// avisa con el aviso de Recursos (el mismo id: uno a la vista). Si una fila sale con el foco en ella, el
// foco va al «Ver grabación» de la vecina o, sin vecinas, al h2; nunca a <body>.
export function BloqueDeGrabaciones({ claseId }: BloqueDeGrabacionesProps) {
  const grabaciones = useGrabacionesDeLaClase(claseId)
  const idTitulo = useId()
  const encabezadoRef = useRef<HTMLHeadingElement>(null)
  const bloqueRef = useRef<HTMLElement>(null)
  const filaEnFocoRef = useFilaEnFoco("data-grabacion-id")
  const idsPrevios = useRef<string[] | undefined>(undefined)
  const clasePrevia = useRef(claseId)
  const estado = estadoDeLasGrabaciones(grabaciones)
  const cargadas =
    grabaciones.data === undefined
      ? undefined
      : unirPaginasSinRepetidas(grabaciones.data.pages.map((pagina) => pagina.grabaciones))
  const filas = estado === "datos" ? cargadas : undefined
  let ids: string[] | undefined = undefined
  if (estado === "datos") ids = filas?.map((grabacion) => grabacion.id)
  else if (estado === "vacio") ids = []

  useAvisoDeRecargaFallida(
    grabaciones.errorUpdateCount,
    // Observación (ii): de la misma función que decide la nota; nunca la nota y el aviso a la vez.
    estado === "datos" && !errorQueRedirigeElCliente(grabaciones.error),
    TEXTOS_RECURSOS.recargaFallida,
    claseId,
    ID_DEL_AVISO_DE_RECARGA_DE_RECURSOS,
  )

  // Pulsar «Recursos» estando ahí la vuelve a pedir si está en error o vieja; si quedó en error, se marca
  // vieja al salir (frases GR-04, GR-05 y sinAcceso).
  useRecargarAlPulsarLaSeccion(grabaciones)
  // ENVIVO-01g2b (C1): «Ir a Recursos» de «Clases en vivo» llega con el foco en el h2.
  useIrAGrabacionesAlLlegar(encabezadoRef)
  useMarcarViejaSiQuedoEnError(claveGrabacionesDeClase(claseId))

  const enfocarFila = (id: string): boolean => {
    const fila = bloqueRef.current?.querySelector<HTMLElement>(`[data-grabacion-id="${id}"]`)
    fila?.focus()
    return fila !== null && fila !== undefined
  }

  const refVerMas = useFocoAlCargarMas(ids, enfocarFila, () => encabezadoRef.current?.focus())

  // El foco dentro del iframe de otro origen puede no disparar focusin en la página: al perder la ventana
  // el foco, si lo tiene un iframe de una fila de este bloque, se anota esa fila. N-02: la escucha se
  // quita al desmontar y no anota filas de otro bloque.
  useEffect(() => {
    const alPerderLaVentana = () => {
      const activo = document.activeElement
      if (!(activo instanceof HTMLIFrameElement)) return
      const fila = activo.closest("[data-grabacion-id]")
      if (fila === null || bloqueRef.current?.contains(fila) !== true) return
      filaEnFocoRef.current = fila.getAttribute("data-grabacion-id")
    }
    window.addEventListener("blur", alPerderLaVentana)
    return () => window.removeEventListener("blur", alPerderLaVentana)
  }, [filaEnFocoRef])

  // §7.14: una fila que sale con el foco en ella (su botón, el iframe, el enlace o el video) lo pasa al
  // «Ver grabación» de la vecina y, sin vecinas (o con la nota en lugar de la lista), al h2. Si la fila
  // sigue, la atiende la fila. Al cambiar de clase con el foco dentro del bloque, al h2.
  useEffect(() => {
    const previos = idsPrevios.current
    idsPrevios.current = ids
    const idEnFoco = filaEnFocoRef.current
    if (clasePrevia.current !== claseId) {
      clasePrevia.current = claseId
      if (idEnFoco === null || !focoPerdido(document)) return
      filaEnFocoRef.current = null
      encabezadoRef.current?.focus()
      return
    }
    if (idEnFoco === null || previos?.includes(idEnFoco) !== true) return
    if (ids?.includes(idEnFoco) === true) return
    if (!focoPerdido(document)) return
    filaEnFocoRef.current = null
    const vecina = ids === undefined ? undefined : vecinaDeFila(previos, ids, idEnFoco)
    const boton =
      vecina === undefined
        ? null
        : (bloqueRef.current?.querySelector<HTMLElement>(
            `[data-grabacion-id="${vecina}"] [data-ver-grabacion]`,
          ) ?? null)
    if (boton !== null) {
      boton.focus()
      return
    }
    encabezadoRef.current?.focus()
  })

  const contenido = (): ReactNode => {
    if (estado === "cargando") return <Cargando texto={TEXTOS_GRABACIONES.cargando} />
    if (estado === "error") {
      return (
        <Card>
          <CardContent>
            <p className="text-small text-muted-foreground">
              {mensajeDeConsultaDeGrabaciones(grabaciones.error)}
            </p>
          </CardContent>
        </Card>
      )
    }
    if (filas === undefined || filas.length === 0) {
      return (
        <Card>
          <EstadoVacio titulo={TEXTOS_GRABACIONES.vacio} />
        </Card>
      )
    }
    return (
      <Card>
        <CardContent className="flex flex-col gap-4">
          <ul className="flex flex-col">
            {filas.map((grabacion) => (
              <FilaDeGrabacion
                key={`${claseId}:${grabacion.id}`}
                claseId={claseId}
                grabacion={grabacion}
              />
            ))}
          </ul>
          {grabaciones.hasNextPage && (
            <Button
              ref={refVerMas}
              type="button"
              variant="outline"
              onClick={() => void grabaciones.fetchNextPage({ cancelRefetch: false })}
              enEspera={grabaciones.isFetching}
              className="self-start"
            >
              {TEXTOS_GRABACIONES.verMas}
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <section ref={bloqueRef} aria-labelledby={idTitulo} className="flex flex-col gap-4">
      <h2 ref={encabezadoRef} id={idTitulo} tabIndex={-1} className="scroll-mt-5 text-h2">
        {TEXTOS_GRABACIONES.titulo}
      </h2>
      {contenido()}
    </section>
  )
}
