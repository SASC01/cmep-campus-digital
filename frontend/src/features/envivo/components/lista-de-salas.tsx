import { useId, useRef, useState, type ReactNode } from "react"

import { Cargando } from "@/components/cargando"
import { EstadoVacio } from "@/components/estado-vacio"
import { useFocoAlCargarMas } from "@/components/foco/hooks"
import { MensajeError } from "@/components/mensaje-error"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { unirPaginasSinRepetidas } from "@/lib/unir-paginas"

import { TEXTOS_SALAS } from "../data"
import { useFocoDeLaLista } from "../hooks"
import { estadoDeLaListaDeSesiones, mensajeDeConsultaDeSalas } from "../lib"
import type { ConsultaDeSalas, MomentoDeSesiones } from "../types"
import { FilaDeSala } from "./fila-de-sala"

interface ListaDeSalasProps {
  momento: MomentoDeSesiones
  // La consulta la pide la vista, que la recarga al pulsar «En vivo» (§E8.5, frase 1).
  salas: ConsultaDeSalas
}

// ENVIVO-01h (§E8.1, §E8.3 (6), §E8.4; DESIGN.md §7.35): «Próximas salas» o «Salas anteriores», una
// tabla densa (§7.9) de 20 en 20 con «Ver más». Los estados salen solo de la consulta (la regla de K-01:
// con datos, la red o el servidor conservan; el cursor vencido dice S-12; otro error, el suyo). Guarda
// qué fila se confirma y las filas que ya salieron; el foco lo decide useFocoDeLaLista (a la vecina o al
// h2 al borrar; a «Iniciar» si la sala se abre).
export function ListaDeSalas({ momento, salas }: ListaDeSalasProps) {
  const idTitulo = useId()
  const encabezadoRef = useRef<HTMLHeadingElement>(null)
  const listaRef = useRef<HTMLElement>(null)
  const [confirmandoId, setConfirmandoId] = useState<string | null>(null)
  const [salieron, setSalieron] = useState<readonly string[]>([])
  const estado = estadoDeLaListaDeSesiones(salas)
  const filas =
    estado === "datos" && salas.data !== undefined
      ? unirPaginasSinRepetidas(salas.data.pages.map((pagina) => pagina.salas)).filter(
          (sala) => !salieron.includes(sala.id),
        )
      : undefined
  const ids = filas?.map((sala) => sala.id)
  const esProximas = momento === "proximas"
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

  const handleCerrarConfirmacion = (id: string, volverABorrar: boolean) => {
    setConfirmandoId(null)
    if (volverABorrar) pedirFoco(id, "cancelar")
  }

  const handleSalir = (id: string) => {
    setSalieron((anteriores) => (anteriores.includes(id) ? anteriores : [...anteriores, id]))
  }

  const contenido = (): ReactNode => {
    if (estado === "error") return <MensajeError mensaje={mensajeDeConsultaDeSalas(salas.error)} />
    if (filas === undefined) return <Cargando texto={TEXTOS_SALAS.cargando} />
    if (filas.length === 0 && !salas.hasNextPage) {
      return (
        <EstadoVacio
          titulo={esProximas ? TEXTOS_SALAS.vacioProximas : TEXTOS_SALAS.vacioAnteriores}
        />
      )
    }
    return (
      <>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{TEXTOS_SALAS.columnas.sala}</TableHead>
              <TableHead>{TEXTOS_SALAS.columnas.inicio}</TableHead>
              <TableHead>{TEXTOS_SALAS.columnas.duracion}</TableHead>
              <TableHead>{TEXTOS_SALAS.columnas.invitados}</TableHead>
              <TableHead>{TEXTOS_SALAS.columnas.acciones}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filas.map((sala) => (
              <FilaDeSala
                key={sala.id}
                sala={sala}
                momento={momento}
                confirmando={confirmandoId === sala.id}
                alConfirmar={handleConfirmar}
                alCerrarConfirmacion={handleCerrarConfirmacion}
                alSalir={handleSalir}
              />
            ))}
          </TableBody>
        </Table>
        {salas.hasNextPage && (
          <Button
            ref={refVerMas}
            type="button"
            variant="outline"
            onClick={() => void salas.fetchNextPage({ cancelRefetch: false })}
            enEspera={salas.isFetching}
            className="self-start"
          >
            {esProximas ? TEXTOS_SALAS.verMasProximas : TEXTOS_SALAS.verMasAnteriores}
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
            {esProximas ? TEXTOS_SALAS.proximas : TEXTOS_SALAS.anteriores}
          </h2>
          {contenido()}
        </CardContent>
      </Card>
    </section>
  )
}
