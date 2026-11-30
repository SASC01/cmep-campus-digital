import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"
import { toast } from "sonner"

import { useMontado } from "@/components/clase/hooks"
import { useEntrarAlAula } from "@/components/en-vivo/hooks"
import {
  abrirPestanaDelAula,
  cerrarPestana,
  llevarAlAula,
  rutaDeEntradaDeSala,
} from "@/components/en-vivo/lib"
import { ErrorDeCampo } from "@/components/error-de-campo"
import { MensajeError } from "@/components/mensaje-error"
import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button-variants"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

import {
  ESTADO_DE_VUELTA_A_EN_VIVO,
  ORDEN_DE_LOS_CAMPOS_DE_LA_SALA,
  RUTA_DE_EN_VIVO_DEL_ADMIN,
  TEXTOS_SALAS,
  VALORES_INICIALES_DE_LA_SALA,
} from "../data"
import { useCreacionDeSalaEnVuelo, useCrearSala, useEditarSala } from "../hooks"
import {
  avisoConLaVistaDesmontadaDeSala,
  cuerpoDeCrearSala,
  cuerpoDeEditarSala,
  destinoDelErrorDeLaSala,
  esFalloDeRedOServidor,
  hayErrores,
  mensajeDeEntradaDeSala,
  opcionesDeDuracion,
  primerCampoConError,
  validarFormularioDeSala,
  valoresDeLaSala,
} from "../lib"
import type {
  ClaseInvitada,
  ErroresFormulario,
  PedirDeNuevoLaSala,
  PersonaInvitada,
  Sala,
  ValoresDelFormularioDeSala,
} from "../types"
import { SelectorDeInvitados } from "./selector-de-invitados"

interface FormularioSalaProps {
  // Sin `sala`, crea una sala nueva (con «Iniciar ahora»); con ella, la edita.
  sala?: Sala
  // Al editar: vuelve a pedir la sala y da su resultado (tras un 409 SESION_MODIFICADA).
  alPedirDeNuevoLaSala?: PedirDeNuevoLaSala
}

// ENVIVO-01h (§E8.1, §E8.4, §E8.5; DESIGN.md §7.35): crear o editar una sala del administrador. El error
// del servidor vive en el estado del formulario (por campo o general): cada envío lo limpia antes de
// validar en local. T-12: la versión que se manda es la de la lectura con que se abrió (o la de la
// recarga tras un conflicto), nunca la de una consulta viva. T-14: tras un 409 SESION_MODIFICADA, dice
// S-27, vuelve a pedir la sala y, al llegar esa respuesta, reemplaza los valores y la versión y lleva el
// foco a «Título de la sala»; si esa recarga falla, dice S-28 y «Guardar cambios» vuelve a pedir la sala
// sin PUT. Con el formulario desmontado, el error se avisa una vez y nada navega.
export function FormularioSala({ sala, alPedirDeNuevoLaSala }: FormularioSalaProps) {
  const esEditar = sala !== undefined
  const navigate = useNavigate()
  const crear = useCrearSala()
  const editar = useEditarSala(esEditar ? sala.id : "")
  const entrar = useEntrarAlAula()
  const creacion = useCreacionDeSalaEnVuelo()
  const montado = useMontado()
  const idTitulo = useId()
  const idFechaHora = useId()
  const idDuracion = useId()
  const idInvitados = useId()
  const tituloRef = useRef<HTMLInputElement>(null)
  const fechaHoraRef = useRef<HTMLInputElement>(null)
  const duracionRef = useRef<HTMLSelectElement>(null)
  const invitadosRef = useRef<HTMLHeadingElement>(null)
  // ENVIVO-01h2 (B7): el campo al que va el foco tras un envío con errores de campo (la validación local
  // o un VALIDACION de un campo pintado); se decide después del render, con su contador.
  const campoConFocoRef = useRef<string | null>(null)
  const enviandoRef = useRef(false)
  const iniciandoRef = useRef(false)
  const [valores, setValores] = useState<ValoresDelFormularioDeSala>(() =>
    esEditar ? valoresDeLaSala(sala) : VALORES_INICIALES_DE_LA_SALA,
  )
  const [versionEditada, setVersionEditada] = useState(esEditar ? sala.version : undefined)
  const [errores, setErrores] = useState<ErroresFormulario>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [recargaFallida, setRecargaFallida] = useState(false)
  const [iniciando, setIniciando] = useState(false)
  const [focoAlTitulo, setFocoAlTitulo] = useState(0)
  const [focoAlError, setFocoAlError] = useState(0)

  useEffect(() => {
    if (focoAlTitulo === 0) return
    tituloRef.current?.focus()
  }, [focoAlTitulo])

  useEffect(() => {
    if (focoAlError === 0) return
    const campo = campoConFocoRef.current
    if (campo === "titulo") tituloRef.current?.focus()
    if (campo === "inicio") fechaHoraRef.current?.focus()
    if (campo === "duracionMinutos") duracionRef.current?.focus()
    if (campo === "invitados") invitadosRef.current?.focus()
  }, [focoAlError])

  const llevarElFocoAlPrimerError = (conError: ErroresFormulario) => {
    campoConFocoRef.current = primerCampoConError(conError, ORDEN_DE_LOS_CAMPOS_DE_LA_SALA)
    if (campoConFocoRef.current === null) return
    setFocoAlError((anterior) => anterior + 1)
  }

  const cambiar = (campo: "titulo" | "fechaHora" | "duracionMinutos", valor: string) => {
    setValores((actuales) => ({ ...actuales, [campo]: valor }))
  }

  const cambiarClases = (clases: readonly ClaseInvitada[]) => {
    setValores((actuales) => ({ ...actuales, clases }))
  }

  const cambiarPersonas = (personas: readonly PersonaInvitada[]) => {
    setValores((actuales) => ({ ...actuales, personas }))
  }

  const volverALaLista = () => {
    if (!montado.current) return
    void navigate(RUTA_DE_EN_VIVO_DEL_ADMIN, { state: ESTADO_DE_VUELTA_A_EN_VIVO })
  }

  // T-14: lo que se decide con la respuesta de la recarga que pidió el conflicto (o «Guardar cambios»
  // tras una recarga fallida). Si la sala ya no existe o ya se abrió, la vista se reemplaza sola.
  const recargarTrasConflicto = async () => {
    if (alPedirDeNuevoLaSala === undefined) return
    const resultado = await alPedirDeNuevoLaSala()
    if (!montado.current) return
    if (resultado.isError) {
      if (!esFalloDeRedOServidor(resultado.error)) return
      setRecargaFallida(true)
      setErrorGeneral(TEXTOS_SALAS.recargaTrasConflictoFallida)
      return
    }
    if (resultado.data === undefined || !resultado.data.sala.puedeGestionar) return
    setValores(valoresDeLaSala(resultado.data.sala))
    setVersionEditada(resultado.data.sala.version)
    if (recargaFallida) setErrorGeneral(null)
    setRecargaFallida(false)
    setFocoAlTitulo((anterior) => anterior + 1)
  }

  const mostrarErrorDelEnvio = (error: unknown) => {
    if (!montado.current) {
      const texto = avisoConLaVistaDesmontadaDeSala(error)
      if (texto !== null) toast.error(texto)
      return
    }
    const destino = destinoDelErrorDeLaSala(error, esEditar ? "editar" : "nueva")
    if (destino.tipo === "ninguno") return
    if (destino.tipo === "campos") {
      setErrores(destino.errores)
      llevarElFocoAlPrimerError(destino.errores)
      return
    }
    if (destino.tipo === "aviso") {
      toast.error(destino.texto)
      return
    }
    setErrores({})
    setErrorGeneral(destino.texto)
    if (destino.tipo === "conflicto") void recargarTrasConflicto()
  }

  const handleCrear = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviandoRef.current || iniciandoRef.current || creacion.sigueEnVuelo()) return
    setErrorGeneral(null)
    const locales = validarFormularioDeSala(valores, "nueva", new Date())
    setErrores(locales)
    if (hayErrores(locales)) {
      llevarElFocoAlPrimerError(locales)
      return
    }
    enviandoRef.current = true
    try {
      await crear.mutateAsync(cuerpoDeCrearSala(valores, { ahora: false }))
      toast.success(TEXTOS_SALAS.creada)
      volverALaLista()
    } catch (error) {
      mostrarErrorDelEnvio(error)
    } finally {
      enviandoRef.current = false
    }
  }

  const handleGuardar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviandoRef.current || versionEditada === undefined) return
    // T-14: mientras la recarga tras el conflicto esté fallida, «Guardar cambios» vuelve a pedir la sala.
    if (recargaFallida) {
      await recargarTrasConflicto()
      return
    }
    setErrorGeneral(null)
    const locales = validarFormularioDeSala(valores, "editar", new Date())
    setErrores(locales)
    if (hayErrores(locales)) {
      llevarElFocoAlPrimerError(locales)
      return
    }
    enviandoRef.current = true
    try {
      await editar.mutateAsync(cuerpoDeEditarSala(valores, versionEditada))
      toast.success(TEXTOS_SALAS.guardados)
      volverALaLista()
    } catch (error) {
      mostrarErrorDelEnvio(error)
    } finally {
      enviandoRef.current = false
    }
  }

  // «Iniciar ahora» (decisión 5 de 01c): valida el título y los invitados; la pestaña se abre en el clic,
  // se crea la sala con la hora actual y se pide la entrada como moderador. Si falla cualquiera de los
  // dos pasos, la pestaña se cierra. Con la sala creada, vuelve a la lista.
  const handleIniciarAhora = async () => {
    if (iniciandoRef.current || enviandoRef.current || creacion.sigueEnVuelo()) return
    setErrorGeneral(null)
    const locales = validarFormularioDeSala(valores, "nueva", new Date(), { inmediata: true })
    setErrores(locales)
    if (hayErrores(locales)) {
      llevarElFocoAlPrimerError(locales)
      return
    }
    iniciandoRef.current = true
    setIniciando(true)
    const pestana = abrirPestanaDelAula()
    let creada = false
    try {
      const respuesta = await crear.mutateAsync(cuerpoDeCrearSala(valores, { ahora: true }))
      creada = true
      const entrada = await entrar.mutateAsync(rutaDeEntradaDeSala(respuesta.sala.id))
      llevarAlAula(pestana, entrada.url)
      volverALaLista()
    } catch (error) {
      cerrarPestana(pestana)
      if (!creada) {
        mostrarErrorDelEnvio(error)
        return
      }
      const texto = mensajeDeEntradaDeSala(error)
      if (texto !== null) toast.error(texto)
      volverALaLista()
    } finally {
      iniciandoRef.current = false
      setIniciando(false)
      entrar.reset()
    }
  }

  const enEsperaDelEnvio = esEditar ? editar.isPending : creacion.enVuelo && !iniciando
  const opciones = opcionesDeDuracion(Number(valores.duracionMinutos))
  const errorDe = (campo: string) => errores[campo]

  return (
    <form
      noValidate
      onSubmit={(evento) => void (esEditar ? handleGuardar(evento) : handleCrear(evento))}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={idTitulo}>{TEXTOS_SALAS.campoTitulo}</Label>
        <Input
          ref={tituloRef}
          id={idTitulo}
          name="titulo"
          autoComplete="off"
          value={valores.titulo}
          onChange={(evento) => cambiar("titulo", evento.target.value)}
          aria-invalid={errorDe("titulo") !== undefined}
          aria-describedby={errorDe("titulo") === undefined ? undefined : `${idTitulo}-error`}
        />
        {errorDe("titulo") && (
          <ErrorDeCampo id={`${idTitulo}-error`}>{errorDe("titulo")}</ErrorDeCampo>
        )}
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex flex-1 flex-col gap-2">
          <Label htmlFor={idFechaHora}>{TEXTOS_SALAS.campoFechaHora}</Label>
          <Input
            ref={fechaHoraRef}
            id={idFechaHora}
            name="fechaHora"
            type="datetime-local"
            autoComplete="off"
            value={valores.fechaHora}
            onChange={(evento) => cambiar("fechaHora", evento.target.value)}
            aria-invalid={errorDe("inicio") !== undefined}
            aria-describedby={errorDe("inicio") === undefined ? undefined : `${idFechaHora}-error`}
          />
          {errorDe("inicio") && (
            <ErrorDeCampo id={`${idFechaHora}-error`}>{errorDe("inicio")}</ErrorDeCampo>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <Label htmlFor={idDuracion}>{TEXTOS_SALAS.campoDuracion}</Label>
          <NativeSelect
            ref={duracionRef}
            id={idDuracion}
            name="duracionMinutos"
            autoComplete="off"
            value={valores.duracionMinutos}
            onChange={(evento) => cambiar("duracionMinutos", evento.target.value)}
            aria-invalid={errorDe("duracionMinutos") !== undefined}
            aria-describedby={
              errorDe("duracionMinutos") === undefined ? undefined : `${idDuracion}-error`
            }
          >
            {opciones.map((opcion) => (
              <NativeSelectOption key={opcion.minutos} value={String(opcion.minutos)}>
                {opcion.texto}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          {errorDe("duracionMinutos") && (
            <ErrorDeCampo id={`${idDuracion}-error`}>{errorDe("duracionMinutos")}</ErrorDeCampo>
          )}
        </div>
      </div>
      <SelectorDeInvitados
        clases={valores.clases}
        personas={valores.personas}
        alCambiarClases={cambiarClases}
        alCambiarPersonas={cambiarPersonas}
        error={errorDe("invitados")}
        idDelError={`${idInvitados}-error`}
        tituloRef={invitadosRef}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary" enEspera={enEsperaDelEnvio}>
          {esEditar ? TEXTOS_SALAS.guardarCambios : TEXTOS_SALAS.crearSala}
        </Button>
        {!esEditar && (
          <Button
            type="button"
            variant="outline"
            enEspera={iniciando}
            onClick={() => void handleIniciarAhora()}
          >
            {TEXTOS_SALAS.iniciarAhora}
          </Button>
        )}
        {esEditar && (
          <Link to={RUTA_DE_EN_VIVO_DEL_ADMIN} className={buttonVariants({ variant: "ghost" })}>
            {TEXTOS_SALAS.cancelar}
          </Link>
        )}
      </div>
      {errorGeneral !== null && <MensajeError mensaje={errorGeneral} />}
    </form>
  )
}
