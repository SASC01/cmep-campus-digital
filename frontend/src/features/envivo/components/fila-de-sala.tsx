import { useEffect, useRef } from "react"
import { Link } from "react-router"
import { toast } from "sonner"

import { useMontado } from "@/components/clase/hooks"
import { BotonEntrar } from "@/components/en-vivo/boton-entrar"
import { rutaDeEntradaDeSala } from "@/components/en-vivo/lib"
import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button-variants"
import { TableCell, TableRow } from "@/components/ui/table"

import { RUTA_DE_EN_VIVO_DEL_ADMIN, TEXTOS_SALAS } from "../data"
import { useBorrarSala, useRenovarTrasEntrarALaSala } from "../hooks"
import {
  errorQueRedirigeElCliente,
  mensajeDeEntradaDeSala,
  mensajeDeErrorDeSala,
  textoDeDuracion,
  textoDeFechaDeLaSesion,
  textoDeInvitados,
  tieneCodigo,
} from "../lib"
import type { MomentoDeSesiones, Sala } from "../types"

interface FilaDeSalaProps {
  sala: Sala
  momento: MomentoDeSesiones
  confirmando: boolean
  alConfirmar: (salaId: string) => void
  alCerrarConfirmacion: (salaId: string, volverABorrar: boolean) => void
  alSalir: (salaId: string) => void
}

// ENVIVO-01h (§E8.1, §E8.4; DESIGN.md §7.35): una sala de la tabla. «Sala», «Inicio», «Duración»,
// «Invitados» (el conteo, DH-21 a) y «Acciones»: en «Próximas», «Iniciar» y, mientras nadie la abre,
// «Editar» y «Borrar sala»; en «Anteriores», sin «Iniciar» y, si nunca se abrió, solo «Borrar sala». La
// confirmación en línea de §7.14 va en la celda de acciones. Cada control se marca con data-control para
// que la lista lleve el foco al mismo de la fila vecina.
export function FilaDeSala({
  sala,
  momento,
  confirmando,
  alConfirmar,
  alCerrarConfirmacion,
  alSalir,
}: FilaDeSalaProps) {
  const borrar = useBorrarSala(sala.id)
  const renovar = useRenovarTrasEntrarALaSala(sala.id)
  const montado = useMontado()
  const borrandoRef = useRef(false)
  const noBorrarRef = useRef<HTMLButtonElement>(null)
  const esProxima = momento === "proximas"
  const enConfirmacion = confirmando && sala.puedeGestionar

  // §7.14: al pedir la confirmación, el foco va a «No borrar».
  useEffect(() => {
    if (!enConfirmacion) return
    noBorrarRef.current?.focus()
  }, [enConfirmacion])

  const handleFalloDeLaEntrada = (error: unknown) => {
    renovar.alFallar(error)
    if (tieneCodigo(error, "SESION_NO_ENCONTRADA")) alSalir(sala.id)
  }

  // §E8.4: el aviso de una respuesta tardía es completo (una sala no tiene contexto de solo lectura).
  const handleBorrarSala = async () => {
    if (borrandoRef.current) return
    borrandoRef.current = true
    try {
      await borrar.mutateAsync()
      toast.success(TEXTOS_SALAS.borrada)
      alSalir(sala.id)
    } catch (error) {
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorDeSala(error, "borrar"))
      if (!montado.current) return
      if (tieneCodigo(error, "SESION_YA_INICIADA")) alCerrarConfirmacion(sala.id, false)
      if (tieneCodigo(error, "SESION_NO_ENCONTRADA")) alSalir(sala.id)
    } finally {
      borrandoRef.current = false
    }
  }

  const handleNoBorrar = () => {
    if (borrandoRef.current) return
    alCerrarConfirmacion(sala.id, true)
  }

  const acciones = () => {
    if (enConfirmacion) {
      return (
        <div data-control="cancelar" className="flex flex-col gap-2 py-2">
          <p className="text-small">{TEXTOS_SALAS.confirmacion}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              enEspera={borrar.isPending}
              onClick={() => void handleBorrarSala()}
            >
              {TEXTOS_SALAS.siBorrar}
            </Button>
            <Button
              ref={noBorrarRef}
              type="button"
              variant="outline"
              size="sm"
              onClick={handleNoBorrar}
            >
              {TEXTOS_SALAS.noBorrar}
            </Button>
          </div>
        </div>
      )
    }
    return (
      <div className="flex flex-wrap items-center gap-2 py-1">
        {esProxima && (
          <span data-control="entrar">
            <BotonEntrar
              ruta={rutaDeEntradaDeSala(sala.id)}
              texto={TEXTOS_SALAS.iniciar}
              nombreAccesible={sala.titulo}
              variant="outline"
              mensajeDeError={mensajeDeEntradaDeSala}
              alEntrar={renovar.alEntrar}
              alFallar={handleFalloDeLaEntrada}
            />
          </span>
        )}
        {esProxima && sala.puedeGestionar && (
          <span data-control="editar">
            <Link
              to={`${RUTA_DE_EN_VIVO_DEL_ADMIN}/salas/${sala.id}`}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              {TEXTOS_SALAS.editar} <span className="sr-only">{sala.titulo}</span>
            </Link>
          </span>
        )}
        {sala.puedeGestionar && (
          <span data-control="cancelar">
            <Button type="button" variant="ghost" size="sm" onClick={() => alConfirmar(sala.id)}>
              {TEXTOS_SALAS.borrarSala} <span className="sr-only">{sala.titulo}</span>
            </Button>
          </span>
        )}
      </div>
    )
  }

  return (
    <TableRow data-sesion-id={sala.id} tabIndex={-1}>
      <TableCell className="font-bold wrap-anywhere">{sala.titulo}</TableCell>
      <TableCell>{textoDeFechaDeLaSesion(sala.inicio)}</TableCell>
      <TableCell>{textoDeDuracion(sala.duracionMinutos)}</TableCell>
      <TableCell>{textoDeInvitados(sala.invitados)}</TableCell>
      <TableCell>{acciones()}</TableCell>
    </TableRow>
  )
}
