import { useEffect, useRef } from "react"
import { toast } from "sonner"

import { useMontado } from "@/components/clase/hooks"
import { BotonEntrar } from "@/components/en-vivo/boton-entrar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

import { TEXTOS_EN_VIVO } from "../data"
import { useCancelarSesion, useClaseEnSoloLecturaAhora, useRenovarTrasLaEntrada } from "../hooks"
import {
  avisoFueraDeLaVista,
  destinoDelErrorAlCancelar,
  esHoy,
  mensajeDeEntradaSegunLaClase,
  rutaDeEntradaDeSesion,
  textoDeDuracion,
  textoDeFechaDeLaSesion,
  textoDeLaInsignia,
  tieneCodigo,
} from "../lib"
import type { MomentoDeSesiones, SesionEnVivo } from "../types"
import { FormularioSesion } from "./formulario-sesion"

interface FilaDeSesionProps {
  claseId: string
  sesion: SesionEnVivo
  momento: MomentoDeSesiones
  soloLectura: boolean
  editando: boolean
  confirmando: boolean
  fallosDeLaLista: number
  alEditar: (sesionEnVivoId: string) => void
  alCerrarEdicion: (sesionEnVivoId: string, volverAlEditar: boolean) => void
  alConfirmar: (sesionEnVivoId: string) => void
  alCerrarConfirmacion: (sesionEnVivoId: string, volverACancelar: boolean) => void
  alSalir: (sesionEnVivoId: string) => void
  alPedirDeNuevoLaLista: () => void
}

// ENVIVO-01f (§E6.B.2, §E6.B.5, DH-20, O-23; DESIGN.md §7.35): una clase en vivo de una lista. Título en
// h4, fecha y hora con la duración y, si es de hoy en «Próximas», la insignia de evento. En «Próximas»,
// «Entrar» (alumno) o «Iniciar» (quien modera) y, mientras nadie la abre, «Editar» y «Cancelar clase»; en
// «Anteriores», solo «Cancelar clase» si nunca se abrió. En una clase archivada, ningún control. Cada
// control se marca con data-control para que la lista lleve el foco al mismo de la fila vecina.
export function FilaDeSesion({
  claseId,
  sesion,
  momento,
  soloLectura,
  editando,
  confirmando,
  fallosDeLaLista,
  alEditar,
  alCerrarEdicion,
  alConfirmar,
  alCerrarConfirmacion,
  alSalir,
  alPedirDeNuevoLaLista,
}: FilaDeSesionProps) {
  const cancelar = useCancelarSesion(claseId, sesion.id)
  const renovar = useRenovarTrasLaEntrada(claseId)
  const montado = useMontado()
  const claseEnSoloLecturaAhora = useClaseEnSoloLecturaAhora(claseId)
  const cancelandoRef = useRef(false)
  const noCancelarRef = useRef<HTMLButtonElement>(null)
  const esProxima = momento === "proximas"
  const gestionable = sesion.puedeGestionar && !soloLectura
  const puedeEditar = esProxima && gestionable && sesion.version !== undefined
  const enEdicion = editando && puedeEditar
  const enConfirmacion = confirmando && gestionable
  const conInsignia = esProxima && esHoy(sesion.inicio, new Date())

  // §7.14: al pedir la confirmación, el foco va a «No cancelar».
  useEffect(() => {
    if (!enConfirmacion) return
    noCancelarRef.current?.focus()
  }, [enConfirmacion])

  const handleEntrado = () => {
    if (sesion.puedeIniciar) renovar.alEntrarComoModerador()
  }

  const handleFalloDeLaEntrada = (error: unknown) => {
    renovar.alFallarLaEntrada(error)
    if (tieneCodigo(error, "SESION_NO_ENCONTRADA")) alSalir(sesion.id)
  }

  // T-13 y ronda 2: el aviso de la entrada se decide con el estado de la clase al llegar la respuesta.
  const mensajeDeLaEntrada = (error: unknown) =>
    mensajeDeEntradaSegunLaClase(error, claseEnSoloLecturaAhora())

  const handleCancelarClase = async () => {
    if (cancelandoRef.current) return
    cancelandoRef.current = true
    try {
      await cancelar.mutateAsync()
      toast.success(TEXTOS_EN_VIVO.cancelada)
      alSalir(sesion.id)
    } catch (error) {
      // T-15 y T-16 (ronda 2): con la clase en solo lectura al llegar la respuesta, o sin la
      // confirmación, un aviso decidido con el estado de la clase en ese momento.
      const soloLectura = claseEnSoloLecturaAhora()
      if (soloLectura || !montado.current) {
        const texto = avisoFueraDeLaVista(error, "cancelar", soloLectura)
        if (texto !== null) toast.error(texto)
        return
      }
      const destino = destinoDelErrorAlCancelar(error)
      if (destino.tipo === "ninguno") return
      toast.error(destino.texto)
      if (destino.despues === "cerrar") alCerrarConfirmacion(sesion.id, false)
      if (destino.despues === "salir") alSalir(sesion.id)
    } finally {
      cancelandoRef.current = false
    }
  }

  const handleNoCancelar = () => {
    if (cancelandoRef.current) return
    alCerrarConfirmacion(sesion.id, true)
  }

  const controles = () => {
    if (soloLectura || enEdicion || enConfirmacion) return null
    const entrar = esProxima && (
      <span data-control="entrar">
        <BotonEntrar
          ruta={rutaDeEntradaDeSesion(claseId, sesion.id)}
          texto={sesion.puedeIniciar ? TEXTOS_EN_VIVO.iniciar : TEXTOS_EN_VIVO.entrar}
          nombreAccesible={
            sesion.puedeIniciar ? sesion.titulo : TEXTOS_EN_VIVO.entrarOculto(sesion.titulo)
          }
          variant="outline"
          mensajeDeError={mensajeDeLaEntrada}
          alEntrar={handleEntrado}
          alFallar={handleFalloDeLaEntrada}
        />
      </span>
    )
    return (
      <div className="flex flex-wrap items-center gap-2">
        {entrar}
        {puedeEditar && (
          <span data-control="editar">
            <Button type="button" variant="ghost" size="sm" onClick={() => alEditar(sesion.id)}>
              {TEXTOS_EN_VIVO.editar} <span className="sr-only">{sesion.titulo}</span>
            </Button>
          </span>
        )}
        {gestionable && (
          <span data-control="cancelar">
            <Button type="button" variant="ghost" size="sm" onClick={() => alConfirmar(sesion.id)}>
              {TEXTOS_EN_VIVO.cancelarClase} <span className="sr-only">{sesion.titulo}</span>
            </Button>
          </span>
        )}
      </div>
    )
  }

  return (
    <li
      data-sesion-id={sesion.id}
      tabIndex={-1}
      className="flex flex-col gap-3 border-b border-border py-3 last:border-0"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h4 className="font-bold wrap-anywhere">{sesion.titulo}</h4>
          <p className="text-small text-muted-foreground">
            {TEXTOS_EN_VIVO.detalleDeLaFila(
              textoDeFechaDeLaSesion(sesion.inicio),
              textoDeDuracion(sesion.duracionMinutos),
            )}
          </p>
          {conInsignia && <Badge variant="evento">{textoDeLaInsignia(sesion.inicio)}</Badge>}
        </div>
        {controles()}
      </div>
      {enEdicion && (
        <div data-control="editar">
          <FormularioSesion
            claseId={claseId}
            sesion={sesion}
            fallosDeLaLista={fallosDeLaLista}
            alPedirDeNuevoLaLista={alPedirDeNuevoLaLista}
            alTerminar={(volver) => alCerrarEdicion(sesion.id, volver)}
            alSalirLaFila={() => alSalir(sesion.id)}
          />
        </div>
      )}
      {enConfirmacion && (
        <div data-control="cancelar" className="flex flex-col gap-2">
          <p className="text-small">{TEXTOS_EN_VIVO.confirmacion}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              enEspera={cancelar.isPending}
              onClick={() => void handleCancelarClase()}
            >
              {TEXTOS_EN_VIVO.siCancelar}
            </Button>
            <Button
              ref={noCancelarRef}
              type="button"
              variant="outline"
              size="sm"
              onClick={handleNoCancelar}
            >
              {TEXTOS_EN_VIVO.noCancelar}
            </Button>
          </div>
        </div>
      )}
    </li>
  )
}
