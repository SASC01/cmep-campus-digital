import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { toast } from "sonner"

import { useMontado } from "@/components/clase/hooks"
import { useEntrarAlAula } from "@/components/en-vivo/hooks"
import { abrirPestanaDelAula, cerrarPestana, llevarAlAula } from "@/components/en-vivo/lib"
import { ErrorDeCampo } from "@/components/error-de-campo"
import { MensajeError } from "@/components/mensaje-error"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

import { ORDEN_DE_LOS_CAMPOS_DE_LA_SESION, TEXTOS_EN_VIVO, VALORES_INICIALES } from "../data"
import {
  useClaseEnSoloLecturaAhora,
  useEditarSesion,
  useProgramacionEnVuelo,
  useProgramarSesion,
  useRenovarTrasLaEntrada,
} from "../hooks"
import {
  avisoFueraDeLaVista,
  cuerpoDeEditar,
  cuerpoDeProgramar,
  destinoDelErrorAlGuardar,
  hayErrores,
  mensajeDeEntradaSegunLaClase,
  opcionesDeDuracion,
  primerCampoConError,
  rutaDeEntradaDeSesion,
  validarFormularioDeSesion,
  valoresDeLaSesion,
} from "../lib"
import type { ErroresFormulario, SesionEnVivo, ValoresDelFormularioDeSesion } from "../types"

interface FormularioSesionProps {
  claseId: string
  // Sin `sesion`, programa una clase en vivo nueva (con «Iniciar ahora»); con ella, la edita en su fila.
  sesion?: SesionEnVivo
  // Al editar: los fallos de la lista (su errorUpdateCount), para saber si la recarga tras un conflicto
  // falló (T-39), y cómo volver a pedirla.
  fallosDeLaLista?: number
  alPedirDeNuevoLaLista?: () => void
  // Al editar: se cierra el formulario (`true`: el foco vuelve a «Editar» de su fila).
  alTerminar?: (volverAlEditar: boolean) => void
  // Al editar: la clase en vivo ya no existe y su fila sale.
  alSalirLaFila?: () => void
}

// ENVIVO-01f (§E6.B.2, §E6.B.5, S-1F1 a S-1F3; DESIGN.md §7.35): programar una clase en vivo («Programar»
// e «Iniciar ahora») o editarla en su fila («Guardar cambios» y «Cancelar»). El error del servidor vive
// en el estado del formulario (por campo o general): cada envío lo limpia antes de validar en local, así
// que se lee un solo mensaje, el del envío que se acaba de hacer. Cada botón que envía lleva su guarda
// con ref; «Programar» e «Iniciar ahora» leen además la caché de mutaciones (O-24). Con el formulario
// desmontado, el error se avisa una vez y nada más.
export function FormularioSesion({
  claseId,
  sesion,
  fallosDeLaLista = 0,
  alPedirDeNuevoLaLista,
  alTerminar,
  alSalirLaFila,
}: FormularioSesionProps) {
  const esEditar = sesion !== undefined
  const programar = useProgramarSesion(claseId)
  const editar = useEditarSesion(claseId, esEditar ? sesion.id : "")
  const entrar = useEntrarAlAula()
  const programacion = useProgramacionEnVuelo(claseId)
  const renovar = useRenovarTrasLaEntrada(claseId)
  const montado = useMontado()
  const claseEnSoloLecturaAhora = useClaseEnSoloLecturaAhora(claseId)
  // T-14 (ronda 2): los fallos de la lista al llegar el 409, no los del render en que se pulsó «Guardar
  // cambios»: T-39 solo si falla la recarga que pidió ese 409.
  const fallosDeLaListaRef = useRef(fallosDeLaLista)
  useEffect(() => {
    fallosDeLaListaRef.current = fallosDeLaLista
  })
  const idTitulo = useId()
  const idFechaHora = useId()
  const idDuracion = useId()
  const tituloRef = useRef<HTMLInputElement>(null)
  const fechaHoraRef = useRef<HTMLInputElement>(null)
  const duracionRef = useRef<HTMLSelectElement>(null)
  // ENVIVO-01h2 (B7): el campo al que va el foco tras un envío con errores de campo (la validación local
  // o un VALIDACION de un campo pintado); se decide después del render, con su contador.
  const campoConFocoRef = useRef<string | null>(null)
  const enviandoRef = useRef(false)
  const iniciandoRef = useRef(false)
  const [valores, setValores] = useState<ValoresDelFormularioDeSesion>(() =>
    esEditar ? valoresDeLaSesion(sesion) : VALORES_INICIALES,
  )
  const [errores, setErrores] = useState<ErroresFormulario>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [iniciando, setIniciando] = useState(false)
  // §E6.B.5 (T-34 y T-39): tras un 409 SESION_MODIFICADA, la versión que se mandó y los fallos de la
  // lista en ese momento. Cuando llega la fila con otra versión, los valores se reemplazan y el foco va a
  // «Título»; si la recarga falla, el mensaje pasa a T-39 y «Guardar cambios» vuelve a pedir la lista.
  const [conflicto, setConflicto] = useState<{ version: number; fallos: number } | null>(null)
  // T-12 (ronda 1 de 01f): la versión que se manda es la de los valores del formulario (la de cuando se
  // abrió «Editar» o la que trajo el último conflicto), nunca la de la fila viva, que cambia con cada
  // recarga de la lista; así el servidor responde 409 SESION_MODIFICADA si otra persona la cambió.
  const [versionEditada, setVersionEditada] = useState(esEditar ? sesion.version : undefined)
  const [recargaFallida, setRecargaFallida] = useState(false)
  const [focoAlTitulo, setFocoAlTitulo] = useState(0)
  const [focoAlError, setFocoAlError] = useState(0)

  const llegoOtraVersion = conflicto !== null && esEditar && sesion.version !== conflicto.version
  if (llegoOtraVersion) {
    setConflicto(null)
    setValores(valoresDeLaSesion(sesion))
    setVersionEditada(sesion.version)
    if (recargaFallida) setErrorGeneral(null)
    setRecargaFallida(false)
    setFocoAlTitulo(focoAlTitulo + 1)
  }
  if (!llegoOtraVersion && conflicto !== null && fallosDeLaLista !== conflicto.fallos) {
    setConflicto({ ...conflicto, fallos: fallosDeLaLista })
    setRecargaFallida(true)
    setErrorGeneral(TEXTOS_EN_VIVO.recargaTrasConflictoFallida)
  }

  // Al abrir la edición, el foco va a «Título»; también cuando llegan los datos tras un conflicto.
  useEffect(() => {
    if (!esEditar && focoAlTitulo === 0) return
    tituloRef.current?.focus()
  }, [esEditar, focoAlTitulo])

  useEffect(() => {
    if (focoAlError === 0) return
    const campo = campoConFocoRef.current
    if (campo === "titulo") tituloRef.current?.focus()
    if (campo === "inicio") fechaHoraRef.current?.focus()
    if (campo === "duracionMinutos") duracionRef.current?.focus()
  }, [focoAlError])

  const llevarElFocoAlPrimerError = (conError: ErroresFormulario) => {
    campoConFocoRef.current = primerCampoConError(conError, ORDEN_DE_LOS_CAMPOS_DE_LA_SESION)
    if (campoConFocoRef.current === null) return
    setFocoAlError((anterior) => anterior + 1)
  }

  const cambiar = (campo: keyof ValoresDelFormularioDeSesion, valor: string) => {
    setValores((actuales) => ({ ...actuales, [campo]: valor }))
  }

  const mostrarErrorDelEnvio = (error: unknown) => {
    // T-15 y T-16 (ronda 2): con la clase en solo lectura al llegar la respuesta, o sin el formulario, un
    // aviso decidido con el estado de la clase en ese momento.
    const soloLectura = claseEnSoloLecturaAhora()
    if (soloLectura || !montado.current) {
      const texto = avisoFueraDeLaVista(error, "guardar", soloLectura)
      if (texto !== null) toast.error(texto)
      return
    }
    const destino = destinoDelErrorAlGuardar(error, esEditar ? "editar" : "programar")
    if (destino.tipo === "ninguno") return
    if (destino.tipo === "campos") {
      setErrores(destino.errores)
      llevarElFocoAlPrimerError(destino.errores)
      return
    }
    if (destino.tipo === "general") {
      setErrores({})
      setErrorGeneral(destino.texto)
      return
    }
    if (destino.tipo === "conflicto") {
      setErrores({})
      setErrorGeneral(destino.texto)
      setRecargaFallida(false)
      if (versionEditada !== undefined) {
        setConflicto({ version: versionEditada, fallos: fallosDeLaListaRef.current })
      }
      return
    }
    toast.error(destino.texto)
    if (destino.despues === "cerrar") alTerminar?.(false)
    if (destino.despues === "salir") alSalirLaFila?.()
  }

  const handleProgramar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviandoRef.current || iniciandoRef.current || programacion.sigueEnVuelo()) return
    setErrorGeneral(null)
    const locales = validarFormularioDeSesion(valores, "programar", new Date())
    setErrores(locales)
    if (hayErrores(locales)) {
      llevarElFocoAlPrimerError(locales)
      return
    }
    enviandoRef.current = true
    try {
      await programar.mutateAsync(cuerpoDeProgramar(valores, { ahora: false }))
      toast.success(TEXTOS_EN_VIVO.programada)
      setValores(VALORES_INICIALES)
    } catch (error) {
      mostrarErrorDelEnvio(error)
    } finally {
      enviandoRef.current = false
    }
  }

  const handleGuardar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviandoRef.current || versionEditada === undefined) return
    // T-39: mientras la recarga tras el conflicto esté fallida, «Guardar cambios» vuelve a pedir la
    // lista, sin mandar los datos con una versión vieja.
    if (recargaFallida) {
      alPedirDeNuevoLaLista?.()
      return
    }
    setErrorGeneral(null)
    const locales = validarFormularioDeSesion(valores, "editar", new Date())
    setErrores(locales)
    if (hayErrores(locales)) {
      llevarElFocoAlPrimerError(locales)
      return
    }
    enviandoRef.current = true
    try {
      await editar.mutateAsync(cuerpoDeEditar(valores, versionEditada))
      toast.success(TEXTOS_EN_VIVO.guardados)
      alTerminar?.(true)
    } catch (error) {
      mostrarErrorDelEnvio(error)
    } finally {
      enviandoRef.current = false
    }
  }

  // S-1F3 y DH-01: «Iniciar ahora» valida el título y la duración; la pestaña se abre en el clic, se
  // programa la clase en vivo con la hora actual y se pide la entrada como moderador. Si falla el
  // primero, el error va al formulario; si falla la entrada, un aviso (la clase en vivo ya existe). En
  // los dos casos, la pestaña se cierra.
  const handleIniciarAhora = async () => {
    if (iniciandoRef.current || enviandoRef.current || programacion.sigueEnVuelo()) return
    setErrorGeneral(null)
    const locales = validarFormularioDeSesion(valores, "programar", new Date(), {
      inmediata: true,
    })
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
      const respuesta = await programar.mutateAsync(cuerpoDeProgramar(valores, { ahora: true }))
      creada = true
      setValores(VALORES_INICIALES)
      const entrada = await entrar.mutateAsync(rutaDeEntradaDeSesion(claseId, respuesta.sesion.id))
      llevarAlAula(pestana, entrada.url)
      renovar.alEntrarComoModerador()
    } catch (error) {
      cerrarPestana(pestana)
      if (!creada) {
        mostrarErrorDelEnvio(error)
        return
      }
      renovar.alFallarLaEntrada(error)
      const texto = mensajeDeEntradaSegunLaClase(error, claseEnSoloLecturaAhora())
      if (texto !== null) toast.error(texto)
    } finally {
      iniciandoRef.current = false
      setIniciando(false)
      entrar.reset()
    }
  }

  const handleCancelar = () => {
    if (enviandoRef.current) return
    alTerminar?.(true)
  }

  const enEsperaDelEnvio = esEditar ? editar.isPending : programacion.enVuelo && !iniciando
  // La lista de duraciones sale de lo escrito, no de la fila viva: una recarga no la cambia (T-12).
  const opciones = opcionesDeDuracion(Number(valores.duracionMinutos))
  const errorDe = (campo: string) => errores[campo]

  const formulario = (
    <form
      noValidate
      onSubmit={(evento) => void (esEditar ? handleGuardar(evento) : handleProgramar(evento))}
      className="flex flex-col gap-4"
    >
      {!esEditar && <h3 className="text-h3 font-bold">{TEXTOS_EN_VIVO.tituloProgramar}</h3>}
      <div className="flex flex-col gap-2">
        <Label htmlFor={idTitulo}>{TEXTOS_EN_VIVO.campoTitulo}</Label>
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
          <Label htmlFor={idFechaHora}>{TEXTOS_EN_VIVO.campoFechaHora}</Label>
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
          <Label htmlFor={idDuracion}>{TEXTOS_EN_VIVO.campoDuracion}</Label>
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
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          variant={esEditar ? "outline" : "primary"}
          size={esEditar ? "sm" : "default"}
          enEspera={enEsperaDelEnvio}
        >
          {esEditar ? TEXTOS_EN_VIVO.guardarCambios : TEXTOS_EN_VIVO.programar}
        </Button>
        {!esEditar && (
          <Button
            type="button"
            variant="outline"
            enEspera={iniciando}
            onClick={() => void handleIniciarAhora()}
          >
            {TEXTOS_EN_VIVO.iniciarAhora}
          </Button>
        )}
        {esEditar && (
          <Button type="button" variant="ghost" size="sm" onClick={handleCancelar}>
            {TEXTOS_EN_VIVO.cancelar}
          </Button>
        )}
      </div>
      {errorGeneral !== null && <MensajeError mensaje={errorGeneral} />}
    </form>
  )

  if (esEditar) return formulario

  return (
    <Card>
      <CardContent>{formulario}</CardContent>
    </Card>
  )
}
