import { useId, useRef, useState, type ReactNode } from "react"

import { Cargando } from "@/components/cargando"
import { EstadoVacio } from "@/components/estado-vacio"
import { useFocoAlCargarMas } from "@/components/foco/hooks"
import { MensajeError } from "@/components/mensaje-error"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { unirPaginasSinRepetidas } from "@/lib/unir-paginas"

import { CAMPOS_DE_CURSOR_DE_GRABACIONES, TEXTOS_GRABACIONES_ADMIN } from "../data"
import { useFocoAlCerrarElDialogo, useFocoDeLaLista } from "../hooks"
import { estadoDeLaListaAdmin, mensajeDeConsultaDeGrabacionesAdmin } from "../lib"
import type { AntiguedadDeGrabaciones, ConsultaDeGrabacionesAdmin, GrabacionAdmin } from "../types"
import { DialogoBorrarGrabacion } from "./dialogo-borrar-grabacion"
import { FilaDeGrabacionAdmin } from "./fila-de-grabacion-admin"

interface ListaDeGrabacionesAdminProps {
  // La consulta la pide la vista, que la recarga al pulsar «Grabaciones» (§E-01i.3, frase 1).
  grabaciones: ConsultaDeGrabacionesAdmin
  antiguedad: AntiguedadDeGrabaciones
  filtro: ReactNode
}

// ENVIVO-01i (§E-01i.1, §E-01i.3; DESIGN.md §7.9 y §7.35): «Grabaciones» del administrador, una tabla
// densa de 20 en 20 con «Ver más». Los estados salen solo de la consulta (con datos, la red o el
// servidor conservan; un cursor vencido dice EI-13; otro error, el suyo). Guarda la grabación del diálogo
// y las filas que ya salieron. El foco: al cerrar el diálogo, useFocoAlCerrarElDialogo; si una recarga
// quita la fila con el foco en su «Borrar», useFocoDeLaLista.
export function ListaDeGrabacionesAdmin({
  grabaciones,
  antiguedad,
  filtro,
}: ListaDeGrabacionesAdminProps) {
  const idTitulo = useId()
  const encabezadoRef = useRef<HTMLHeadingElement>(null)
  const listaRef = useRef<HTMLElement>(null)
  const [abierta, setAbierta] = useState<GrabacionAdmin | null>(null)
  const [salieron, setSalieron] = useState<readonly string[]>([])
  const estado = estadoDeLaListaAdmin(grabaciones, CAMPOS_DE_CURSOR_DE_GRABACIONES)
  const filas =
    estado === "datos" && grabaciones.data !== undefined
      ? unirPaginasSinRepetidas(grabaciones.data.pages.map((pagina) => pagina.grabaciones)).filter(
          (grabacion) => !salieron.includes(grabacion.id),
        )
      : undefined
  const ids = filas?.map((grabacion) => grabacion.id)
  useFocoDeLaLista(listaRef, encabezadoRef, ids, false)
  const focoDelDialogo = useFocoAlCerrarElDialogo(listaRef, encabezadoRef, ids)

  const enfocarFila = (id: string): boolean => {
    const fila = listaRef.current?.querySelector<HTMLElement>(`[data-sesion-id="${id}"]`) ?? null
    fila?.focus()
    return fila !== null
  }
  const refVerMas = useFocoAlCargarMas(ids, enfocarFila, () => encabezadoRef.current?.focus())

  const handleAbrir = (grabacion: GrabacionAdmin) => {
    focoDelDialogo.alAbrir(grabacion.id)
    setAbierta(grabacion)
  }

  const handleCerrar = (id: string) => {
    focoDelDialogo.alCerrar(id)
    setAbierta(null)
  }

  const handleSalir = (id: string) => {
    focoDelDialogo.alCerrar(id)
    setAbierta(null)
    setSalieron((anteriores) => (anteriores.includes(id) ? anteriores : [...anteriores, id]))
  }

  const vacio =
    antiguedad === "mas-de-un-ano"
      ? TEXTOS_GRABACIONES_ADMIN.vacioMasDeUnAno
      : TEXTOS_GRABACIONES_ADMIN.vacio

  const contenido = (): ReactNode => {
    if (estado === "error") {
      return <MensajeError mensaje={mensajeDeConsultaDeGrabacionesAdmin(grabaciones.error)} />
    }
    if (filas === undefined) return <Cargando texto={TEXTOS_GRABACIONES_ADMIN.cargando} />
    if (filas.length === 0 && !grabaciones.hasNextPage) return <EstadoVacio titulo={vacio} />
    return (
      <>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{TEXTOS_GRABACIONES_ADMIN.columnas.grabacion}</TableHead>
              <TableHead>{TEXTOS_GRABACIONES_ADMIN.columnas.grabadaEl}</TableHead>
              <TableHead>{TEXTOS_GRABACIONES_ADMIN.columnas.duracion}</TableHead>
              <TableHead>{TEXTOS_GRABACIONES_ADMIN.columnas.seVeEn}</TableHead>
              <TableHead>{TEXTOS_GRABACIONES_ADMIN.columnas.acciones}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filas.map((grabacion) => (
              <FilaDeGrabacionAdmin
                key={grabacion.id}
                grabacion={grabacion}
                alBorrar={handleAbrir}
              />
            ))}
          </TableBody>
        </Table>
        {grabaciones.hasNextPage && (
          <Button
            ref={refVerMas}
            type="button"
            variant="outline"
            onClick={() => void grabaciones.fetchNextPage({ cancelRefetch: false })}
            enEspera={grabaciones.isFetching}
            className="self-start"
          >
            {TEXTOS_GRABACIONES_ADMIN.verMas}
          </Button>
        )}
      </>
    )
  }

  return (
    <section ref={listaRef} aria-labelledby={idTitulo}>
      <Card className="gap-4">
        <CardContent className="flex flex-col gap-4">
          <h2 ref={encabezadoRef} id={idTitulo} tabIndex={-1} className="text-h2">
            {TEXTOS_GRABACIONES_ADMIN.titulo}
          </h2>
          {filtro}
          {contenido()}
        </CardContent>
      </Card>
      <DialogoBorrarGrabacion grabacion={abierta} alCerrar={handleCerrar} alSalir={handleSalir} />
    </section>
  )
}
