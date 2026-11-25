import { useQueryClient } from "@tanstack/react-query"
import { useId, useRef, useState, type ReactNode } from "react"

import { BotonEntrar } from "@/components/en-vivo/boton-entrar"
import { TEXTOS_DE_LA_ENTRADA } from "@/components/en-vivo/data"
import { esHoy, textoDeFechaDeLaSesion, textoDeLaInsignia } from "@/components/en-vivo/lib"
import { useFocoAlPerderseElControl } from "@/components/foco/hooks"
import {
  useMarcarViejaSiQuedoEnError,
  useRecargarAlPulsarLaSeccion,
} from "@/components/seccion/hooks"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { CLAVE_PROXIMAS } from "@/services/envivoService"

import { TEXTOS_PROXIMAS } from "../data"
import {
  marcarViejasLasSesionesDeLaClase,
  renovarProximasTrasLaEntrada,
  useProximasClasesEnVivo,
} from "../hooks"
import { estadoDeProximas, mensajeDeEntradaDesdeProximas, rutaDeEntradaDeProxima } from "../lib"
import type { ProximaClaseEnVivo } from "../types"

interface ProximasClasesEnVivoProps {
  rol: "estudiante" | "maestro"
}

interface FilaDeProximaProps {
  proxima: ProximaClaseEnVivo
  rol: "estudiante" | "maestro"
}

// ENVIVO-01g1 (§E7.1; DESIGN.md §7.35): una clase en vivo o una sala de «Próximas». El título es texto (no
// encabezado); debajo, la clase o «Sala de la administración» y la fecha con la hora; la insignia de
// evento si es hoy; a la derecha, «Iniciar» para el maestro en sus clases y «Entrar» en lo demás (el
// maestro invitado a una sala entra como asistente). El aviso de la entrada es completo (§E7.4).
function FilaDeProxima({ proxima, rol }: FilaDeProximaProps) {
  const queryClient = useQueryClient()
  const iniciar = rol === "maestro" && proxima.tipo === "clase"
  const claseId = proxima.clase === null ? null : proxima.clase.id

  const handleEntrado = () => {
    if (!iniciar || claseId === null) return
    marcarViejasLasSesionesDeLaClase(queryClient, claseId)
  }

  const handleFalloDeLaEntrada = (error: unknown) => {
    renovarProximasTrasLaEntrada(queryClient, error)
  }

  const handleMensajeDeError = (error: unknown) =>
    mensajeDeEntradaDesdeProximas(error, proxima.tipo)

  return (
    <li className="flex flex-col gap-3 border-b border-border py-3 last:border-0 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-bold wrap-anywhere">{proxima.titulo}</p>
        <p className="text-small wrap-anywhere text-muted-foreground">
          {proxima.clase === null ? TEXTOS_PROXIMAS.sala : proxima.clase.nombre}
        </p>
        <p className="text-small text-muted-foreground">{textoDeFechaDeLaSesion(proxima.inicio)}</p>
        {esHoy(proxima.inicio, new Date()) && (
          <Badge variant="evento">{textoDeLaInsignia(proxima.inicio)}</Badge>
        )}
      </div>
      <BotonEntrar
        ruta={rutaDeEntradaDeProxima(proxima)}
        texto={iniciar ? TEXTOS_DE_LA_ENTRADA.iniciar : TEXTOS_DE_LA_ENTRADA.entrar}
        nombreAccesible={
          iniciar ? proxima.titulo : TEXTOS_DE_LA_ENTRADA.entrarOculto(proxima.titulo)
        }
        variant="outline"
        mensajeDeError={handleMensajeDeError}
        alEntrar={handleEntrado}
        alFallar={handleFalloDeLaEntrada}
      />
    </li>
  )
}

// ENVIVO-01g1 (§E7.1, §E7.3 (6), §E7.4; DESIGN.md §7.35): «Próximas clases en vivo» en los inicios del
// alumno y del maestro: hoy y los próximos 7 días, hasta 20, en el orden del servidor. Mientras carga, o
// vacío sin haber tenido filas, no se pinta. Sin datos, o con un error que no es de la red ni del
// servidor, dice G-03 como nota (sin alert ni aviso); con un fallo de la red o del servidor en una
// recarga, conserva las filas. Si se queda sin filas después de haberlas mostrado, dice G-04. Si una fila
// sale con el foco en su botón, el foco va a la section, nunca a <body>.
export function ProximasClasesEnVivo({ rol }: ProximasClasesEnVivoProps) {
  const proximas = useProximasClasesEnVivo()
  const idTitulo = useId()
  const seccionRef = useRef<HTMLElement>(null)
  const estado = estadoDeProximas(proximas)
  const filas = estado === "datos" ? proximas.data?.proximas : undefined
  const [huboFilas, setHuboFilas] = useState(false)
  if (filas !== undefined && filas.length > 0 && !huboFilas) setHuboFilas(true)

  // Pulsar «Inicio» estando en el inicio vuelve a pedirla si está en error o vieja; si quedó en error,
  // se marca vieja al salir (§E7.5, frase 1).
  useRecargarAlPulsarLaSeccion(proximas)
  useMarcarViejaSiQuedoEnError(CLAVE_PROXIMAS)
  useFocoAlPerderseElControl(
    seccionRef,
    filas === undefined ? estado : filas.map((proxima) => proxima.id).join(","),
  )

  if (estado === "nada" && !huboFilas) return null

  const contenido = (): ReactNode => {
    if (estado === "error") return <p className="text-small">{TEXTOS_PROXIMAS.error}</p>
    if (filas === undefined) {
      return <p className="text-small text-muted-foreground">{TEXTOS_PROXIMAS.vacio}</p>
    }
    return (
      <ul className="flex flex-col">
        {filas.map((proxima) => (
          <FilaDeProxima key={proxima.id} proxima={proxima} rol={rol} />
        ))}
      </ul>
    )
  }

  return (
    <Card>
      <CardContent>
        <section
          ref={seccionRef}
          tabIndex={-1}
          aria-labelledby={idTitulo}
          className="flex flex-col gap-4"
        >
          <h2 id={idTitulo} className="text-h2">
            {TEXTOS_PROXIMAS.titulo}
          </h2>
          {contenido()}
        </section>
      </CardContent>
    </Card>
  )
}
