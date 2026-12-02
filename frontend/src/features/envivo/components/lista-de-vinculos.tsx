import { useId, useRef, useState, type ReactNode } from "react"

import { Cargando } from "@/components/cargando"
import { EstadoVacio } from "@/components/estado-vacio"
import { useFocoAlCargarMas } from "@/components/foco/hooks"
import { MensajeError } from "@/components/mensaje-error"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { TEXTOS_VINCULOS } from "../data"
import { useFocoDeLaLista } from "../hooks"
import { estadoDeLaListaAdmin, mensajeDeConsultaDeVinculos, vinculosDeLasPaginas } from "../lib"
import type { ConsultaDeVinculos } from "../types"
import { FilaDeVinculo } from "./fila-de-vinculo"

interface ListaDeVinculosProps {
  // La consulta la pide la vista, que la recarga al pulsar «Clases vinculadas» (§E-01i.3, frase 2).
  vinculos: ConsultaDeVinculos
}

// ENVIVO-01i (§E-01i.1, §E-01i.3; DESIGN.md §7.9 y §7.35): «Clases vinculadas», una tabla densa de 100 en
// 100 con «Ver más», en orden alfabético de la clase que recibe (DH-50 (a)). Los estados salen solo de la
// consulta (con datos, la red o el servidor conservan; otro error, el suyo). Guarda qué fila se confirma
// y las que ya salieron; el foco lo decide useFocoDeLaLista (al «Quitar vínculo» de la vecina, a la
// vecina o al h2).
export function ListaDeVinculos({ vinculos }: ListaDeVinculosProps) {
  const idTitulo = useId()
  const encabezadoRef = useRef<HTMLHeadingElement>(null)
  const listaRef = useRef<HTMLElement>(null)
  const [confirmandoId, setConfirmandoId] = useState<string | null>(null)
  const [salieron, setSalieron] = useState<readonly string[]>([])
  const estado = estadoDeLaListaAdmin(vinculos, [])
  const filas =
    estado === "datos" && vinculos.data !== undefined
      ? vinculosDeLasPaginas(vinculos.data.pages).filter(
          (vinculo) => !salieron.includes(vinculo.clase.id),
        )
      : undefined
  const ids = filas?.map((vinculo) => vinculo.clase.id)
  const pedirFoco = useFocoDeLaLista(listaRef, encabezadoRef, ids, false)

  const enfocarFila = (id: string): boolean => {
    const fila = listaRef.current?.querySelector<HTMLElement>(`[data-sesion-id="${id}"]`) ?? null
    fila?.focus()
    return fila !== null
  }
  const refVerMas = useFocoAlCargarMas(ids, enfocarFila, () => encabezadoRef.current?.focus())

  const handleConfirmar = (id: string) => {
    setConfirmandoId(id)
  }

  const handleCerrarConfirmacion = (id: string, volverAQuitar: boolean) => {
    setConfirmandoId(null)
    if (volverAQuitar) pedirFoco(id, "cancelar")
  }

  const handleSalir = (id: string) => {
    setSalieron((anteriores) => (anteriores.includes(id) ? anteriores : [...anteriores, id]))
  }

  const contenido = (): ReactNode => {
    if (estado === "error") {
      return <MensajeError mensaje={mensajeDeConsultaDeVinculos(vinculos.error)} />
    }
    if (filas === undefined) return <Cargando texto={TEXTOS_VINCULOS.cargando} />
    if (filas.length === 0 && !vinculos.hasNextPage) {
      return <EstadoVacio titulo={TEXTOS_VINCULOS.vacio} />
    }
    return (
      <>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{TEXTOS_VINCULOS.columnas.clase}</TableHead>
              <TableHead>{TEXTOS_VINCULOS.columnas.origen}</TableHead>
              <TableHead>{TEXTOS_VINCULOS.columnas.acciones}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filas.map((vinculo) => (
              <FilaDeVinculo
                key={vinculo.clase.id}
                vinculo={vinculo}
                confirmando={confirmandoId === vinculo.clase.id}
                alConfirmar={handleConfirmar}
                alCerrarConfirmacion={handleCerrarConfirmacion}
                alSalir={handleSalir}
              />
            ))}
          </TableBody>
        </Table>
        {vinculos.hasNextPage && (
          <Button
            ref={refVerMas}
            type="button"
            variant="outline"
            onClick={() => void vinculos.fetchNextPage({ cancelRefetch: false })}
            enEspera={vinculos.isFetching}
            className="self-start"
          >
            {TEXTOS_VINCULOS.verMas}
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
            {TEXTOS_VINCULOS.titulo}
          </h2>
          {contenido()}
        </CardContent>
      </Card>
    </section>
  )
}
