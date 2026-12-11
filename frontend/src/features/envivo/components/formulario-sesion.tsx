import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react"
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

import {
  OPCIONES_DE_REPETICION,
  ORDEN_DE_LOS_CAMPOS_DE_LA_SERIE,
  ORDEN_DE_LOS_CAMPOS_DE_LA_SESION,
  TEXTOS_EN_VIVO,
  TEXTOS_SERIES,
  VALORES_INICIALES,
  VALORES_INICIALES_DE_LA_SERIE,
} from "../data"
import {
  useClaseEnSoloLecturaAhora,
  useEditarSesion,
  useEditarSiguientes,
  useProgramacionEnVuelo,
  useProgramarSerie,
  useProgramarSesion,
  useRenovarTrasLaEntrada,
} from "../hooks"
import {
  aplicacionDeLaRespuesta,
  avisoDeLaColaGuardada,
  avisoDeSerieFueraDeLaVista,
  avisoFueraDeLaVista,
  conDiaMarcado,
  conteoDeLaSerie,
  cuerpoDeEditar,
  cuerpoDeEditarSiguientes,
  cuerpoDeProgramar,
  cuerpoDeProgramarSerie,
  desdeDeLaCola,
  destinoDelErrorAlGuardar,
  destinoDelErrorDeLaSerie,
  destinoEnLaVista,
  fechaDeFinVisible,
  hayErrores,
  mensajeDeEntradaSegunLaClase,
  nombreDeLaZona,
  opcionesDeDuracion,
  primerCampoConError,
  rutaDeEntradaDeSesion,
  textoDelBotonProgramar,
  textoDelConteo,
  validarFormularioDeLaSerie,
  validarFormularioDeSesion,
  valoresAlCambiarLaRepeticion,
  valoresDeLaSerie,
  valoresDeLaSesion,
  zonaDeLaSerie,
  zonaDelNavegador,
  zonaDistintaDeLaDelNavegador,
} from "../lib"
import type {
  AlcanceDeLaSerie as Alcance,
  DestinoDelErrorAlGuardar,
  ErroresFormulario,
  ModoDelFormularioDeSerie,
  Repeticion,
  RespuestaPorAplicar,
  SesionConSerie,
  SesionEnVivo,
  ValoresDeLaSerie,
  ValoresDelFormularioDeSesion,
  VistaDelFormulario,
} from "../types"
import { AlcanceDeLaSerie } from "./alcance-de-la-serie"
import { CamposDeLaSerie } from "./campos-de-la-serie"

interface FormularioSesionProps {
  claseId: string
  // Sin `sesion`, programa una clase en vivo nueva (con «Iniciar ahora») o una serie; con ella, la edita
  // en su fila.
  sesion?: SesionEnVivo
  // Al editar una sesión de una serie en «Próximas», con la zona y la versión de la serie (N-46): se
  // ofrece «Solo esta» o «Esta y las siguientes».
  ancla?: SesionConSerie | undefined
  // Al editar: los fallos de la lista (su errorUpdateCount), para saber si la recarga tras un conflicto
  // falló (T-39), y cómo volver a pedirla.
  fallosDeLaLista?: number
  alPedirDeNuevoLaLista?: () => void
  // Al editar: se cierra el formulario (`true`: el foco vuelve a «Editar» de su fila).
  alTerminar?: (volverAlEditar: boolean) => void
  // Al editar: la clase en vivo ya no existe y su fila sale.
  alSalirLaFila?: () => void
  // «Esta y las siguientes» guardada: el ancla y las filas cargadas de la cola salen.
  alSalirLaCola?: (() => void) | undefined
}

// ENVIVO-01f (§E6.B.2, §E6.B.5, S-1F1 a S-1F3; DESIGN.md §7.35): programar una clase en vivo («Programar»
// e «Iniciar ahora») o editarla en su fila («Guardar cambios» y «Cancelar»). El error del servidor vive
// en el estado del formulario (por campo o general): cada envío lo limpia antes de validar en local, así
// que se lee un solo mensaje, el del envío que se acaba de hacer. Cada botón que envía lleva su guarda
// con ref; «Programar» e «Iniciar ahora» leen además la caché de mutaciones (O-24). Con el formulario
// desmontado, el error se avisa una vez y nada más.
// ENVIVO-01jb (§E10.9): «Repetir» programa una serie («Cada semana» o «Cada día, de lunes a viernes»),
// con la línea del conteo y el número en el botón (DH-65 (c)); al editar una sesión de una serie, el
// alcance elige entre la edición de hoy y «Esta y las siguientes», en la zona de la serie (DH-68 (a)).
export function FormularioSesion({
  claseId,
  sesion,
  ancla,
  fallosDeLaLista = 0,
  alPedirDeNuevoLaLista,
  alTerminar,
  alSalirLaFila,
  alSalirLaCola,
}: FormularioSesionProps) {
  const esEditar = sesion !== undefined
  const programar = useProgramarSesion(claseId)
  const programarSerie = useProgramarSerie(claseId)
  const editar = useEditarSesion(claseId, esEditar ? sesion.id : "")
  const editarSiguientes = useEditarSiguientes(claseId, esEditar ? sesion.id : "")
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
  const idRepetir = useId()
  const idFechaHora = useId()
  const idDuracion = useId()
  const tituloRef = useRef<HTMLInputElement>(null)
  const fechaHoraRef = useRef<HTMLInputElement>(null)
  const duracionRef = useRef<HTMLSelectElement>(null)
  const primerDiaRef = useRef<HTMLInputElement>(null)
  const horaRef = useRef<HTMLInputElement>(null)
  const desdeRef = useRef<HTMLInputElement>(null)
  const hastaRef = useRef<HTMLInputElement>(null)
  const enviandoRef = useRef(false)
  const iniciandoRef = useRef(false)
  const [valores, setValores] = useState<ValoresDelFormularioDeSesion>(() =>
    esEditar ? valoresDeLaSesion(sesion) : VALORES_INICIALES,
  )
  // ENVIVO-01jb: lo que se escribe de una serie (al programar, con «Repetir»; al editar, los valores de
  // «Esta y las siguientes»).
  const [serie, setSerie] = useState<ValoresDeLaSerie>(VALORES_INICIALES_DE_LA_SERIE)
  const [alcance, setAlcance] = useState<Alcance>("esta")
  // La versión de la serie que se manda: la de cuando se eligió «Esta y las siguientes» o la que trajo
  // el último conflicto, nunca la de la fila viva (como T-12).
  const [versionDeLaSerie, setVersionDeLaSerie] = useState<number | undefined>(undefined)
  const [errores, setErrores] = useState<ErroresFormulario>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [iniciando, setIniciando] = useState(false)
  // §E6.B.5 (T-34 y T-39): tras un 409 SESION_MODIFICADA (o SERIE_MODIFICADA, con «Esta y las
  // siguientes»), el alcance, la versión que se mandó y los fallos de la lista en ese momento. Cuando
  // llega la fila con otra versión, los valores se reemplazan y el foco va a «Título»; si la recarga
  // falla, el mensaje pasa a T-39 y «Guardar cambios» vuelve a pedir la lista.
  const [conflicto, setConflicto] = useState<{
    alcance: Alcance
    version: number
    fallos: number
  } | null>(null)
  // T-12 (ronda 1 de 01f): la versión que se manda es la de los valores del formulario (la de cuando se
  // abrió «Editar» o la que trajo el último conflicto), nunca la de la fila viva, que cambia con cada
  // recarga de la lista; así el servidor responde 409 SESION_MODIFICADA si otra persona la cambió.
  const [versionEditada, setVersionEditada] = useState(esEditar ? sesion.version : undefined)
  const [recargaFallida, setRecargaFallida] = useState(false)
  const [focoAlTitulo, setFocoAlTitulo] = useState(0)
  const [focoAlError, setFocoAlError] = useState(0)
  // ENVIVO-01h2 (B7): el campo al que va el foco tras un envío con errores de campo (la validación local
  // o un VALIDACION de un campo pintado); se decide después del render, con su contador.
  const [campoConFoco, setCampoConFoco] = useState<string | null>(null)
  // T-58 (§E10.V y §E10.W): la respuesta de un envío que espera el render que la pinta, y la que está a la
  // vista (`null` si no hay, si registró un conflicto o si M-16 la reemplazó). Una recarga nunca borra lo
  // que respondió el servidor: T-56 la devuelve a la espera para volver a decidirla en la vista que queda.
  const [respuestaPorAplicar, setRespuestaPorAplicar] = useState<RespuestaPorAplicar | null>(null)
  const [respuestaAplicada, setRespuestaAplicada] = useState<RespuestaPorAplicar | null>(null)
  // §E10.W, W.3 (c): T-56 quitó «Esta y las siguientes»; un conflicto de la cola que se aplica después se
  // decide con esa vista y sigue a M-16. La apagan la persona (el alcance o un envío nuevo).
  const [alcanceQuitadoPorLaRecarga, setAlcanceQuitadoPorLaRecarga] = useState(false)

  // N-46: sin la serie con su zona y su versión, solo la edición de hoy.
  const anclaDeLaCola = esEditar && alcance === "siguientes" ? ancla : undefined
  // M-16 (§E10.7, §E10.9): un solo bloque de estado derivado. Primero, el conflicto pendiente al que
  // llegó otra versión (una versión viva `undefined`, la fila sin serie, cuenta como otra): el reemplazo
  // de hoy y, sin la serie, el alcance de vuelta a «Solo esta» en el mismo paso, para que RE-20 se quede.
  // Solo sin conflicto pendiente, T-56: la fila perdió la serie gestionable con «Esta y las siguientes»
  // elegida; el alcance vuelve a «Solo esta» y se limpian los errores, sin aviso. Después, T-39. Al final
  // (T-58, §E10.V y §E10.W), solo si no actuó ninguno de los anteriores, la respuesta por aplicar, con la
  // vista de esta pasada: en cualquier orden, una recarga que quita la vista no borra lo que respondió el
  // servidor; T-56 lo devuelve y aquí se vuelve a decidir en la vista que queda.
  const modoDeSerie = ((): ModoDelFormularioDeSerie | null => {
    if (anclaDeLaCola !== undefined) return "siguientes"
    if (esEditar || serie.repeticion === "no") return null
    return serie.repeticion
  })()
  const vistaVisible: VistaDelFormulario = modoDeSerie ?? (esEditar ? "editar" : "programar")
  const versionViva = conflicto?.alcance === "siguientes" ? ancla?.serie.version : sesion?.version
  const llegoOtraVersion = conflicto !== null && esEditar && versionViva !== conflicto.version
  const perdioLaSerie =
    conflicto === null && esEditar && alcance === "siguientes" && ancla === undefined
  const fallaLaRecarga =
    !llegoOtraVersion && conflicto !== null && fallosDeLaLista !== conflicto.fallos
  const aplicaLaRespuesta =
    !llegoOtraVersion && !perdioLaSerie && !fallaLaRecarga && respuestaPorAplicar !== null
  if (llegoOtraVersion) {
    setConflicto(null)
    setValores(valoresDeLaSesion(sesion))
    setVersionEditada(sesion.version)
    if (ancla !== undefined) {
      setSerie(valoresDeLaSerie(ancla))
      setVersionDeLaSerie(ancla.serie.version)
    }
    if (ancla === undefined) setAlcance("esta")
    if (recargaFallida) setErrorGeneral(null)
    setRecargaFallida(false)
    setFocoAlTitulo(focoAlTitulo + 1)
    // M-21: M-16 reemplaza los valores a los que contestaba la respuesta a la vista; nunca vuelve.
    setRespuestaAplicada(null)
  }
  // §E10.W (W.3 (b) y M-21): T-56 limpia los errores de campo y conserva el error general, que solo puede
  // ser del servidor; la respuesta a la vista vuelve a esperar su render (sin mover el foco otra vez).
  if (perdioLaSerie) {
    setAlcance("esta")
    setErrores({})
    setConflicto(null)
    setRecargaFallida(false)
    setAlcanceQuitadoPorLaRecarga(true)
    setRespuestaPorAplicar(
      respuestaPorAplicar ??
        (respuestaAplicada === null ? null : { ...respuestaAplicada, yaSeAplico: true }),
    )
    setRespuestaAplicada(null)
  }
  if (fallaLaRecarga) {
    setConflicto({ ...conflicto, fallos: fallosDeLaLista })
    setRecargaFallida(true)
    setErrorGeneral(TEXTOS_EN_VIVO.recargaTrasConflictoFallida)
  }
  if (aplicaLaRespuesta) {
    // W.3 (c): el conflicto de la cola con el alcance quitado por la recarga se decide en su vista.
    const vistaDeLaRespuesta: VistaDelFormulario =
      respuestaPorAplicar.destino.tipo === "conflicto" &&
      respuestaPorAplicar.enviadaEn === "siguientes" &&
      alcanceQuitadoPorLaRecarga
        ? "siguientes"
        : vistaVisible
    const aplicacion = aplicacionDeLaRespuesta(
      destinoEnLaVista(
        respuestaPorAplicar.destino,
        respuestaPorAplicar.enviadaEn,
        vistaDeLaRespuesta,
      ),
      vistaDeLaRespuesta,
    )
    setRespuestaPorAplicar(null)
    // Ningún conflicto, registrado o no, es la respuesta a la vista: su texto vive en `errorGeneral` y T-56
    // lo conserva (§E10.X).
    setRespuestaAplicada(
      respuestaPorAplicar.destino.tipo === "conflicto" ? null : respuestaPorAplicar,
    )
    if (aplicacion !== null) {
      setErrores(aplicacion.errores)
      setErrorGeneral(aplicacion.errorGeneral)
    }
    if (aplicacion?.registraConflicto === true) setRecargaFallida(false)
    const { enviada } = respuestaPorAplicar
    if (aplicacion?.registraConflicto === true && enviada.version !== undefined) {
      setConflicto({
        alcance: enviada.alcance,
        version: enviada.version,
        fallos: respuestaPorAplicar.fallos,
      })
    }
    // M-24: solo la primera aplicación mueve el foco; la que devolvió T-56 lo deja donde está.
    if (
      aplicacion !== null &&
      aplicacion.campoConFoco !== null &&
      !respuestaPorAplicar.yaSeAplico
    ) {
      setCampoConFoco(aplicacion.campoConFoco)
      setFocoAlError(focoAlError + 1)
    }
  }

  // Al abrir la edición, el foco va a «Título»; también cuando llegan los datos tras un conflicto.
  useEffect(() => {
    if (!esEditar && focoAlTitulo === 0) return
    tituloRef.current?.focus()
  }, [esEditar, focoAlTitulo])

  useEffect(() => {
    if (focoAlError === 0) return
    if (campoConFoco === "titulo") tituloRef.current?.focus()
    if (campoConFoco === "inicio") fechaHoraRef.current?.focus()
    if (campoConFoco === "duracionMinutos") duracionRef.current?.focus()
    if (campoConFoco === "dias") primerDiaRef.current?.focus()
    if (campoConFoco === "hora") horaRef.current?.focus()
    if (campoConFoco === "desde") desdeRef.current?.focus()
    if (campoConFoco === "hasta") hastaRef.current?.focus()
  }, [focoAlError, campoConFoco])

  const llevarElFocoAlPrimerError = (conError: ErroresFormulario, orden: readonly string[]) => {
    const campo = primerCampoConError(conError, orden)
    if (campo === null) return
    setCampoConFoco(campo)
    setFocoAlError((anterior) => anterior + 1)
  }

  // V.2.5 y W.4: un envío nuevo descarta lo que esperaba pintarse y lo que estaba a la vista; la persona lee
  // un solo mensaje, el suyo.
  const descartarLoPorPintar = () => {
    setRespuestaPorAplicar(null)
    setRespuestaAplicada(null)
    setAlcanceQuitadoPorLaRecarga(false)
  }

  const cambiar = (campo: keyof ValoresDelFormularioDeSesion, valor: string) => {
    setValores((actuales) => ({ ...actuales, [campo]: valor }))
  }

  const cambiarDeLaSerie = (campo: "hora" | "desde" | "hasta", valor: string) => {
    setSerie((actuales) => ({ ...actuales, [campo]: valor }))
  }

  const marcarDia = (dia: number, marcado: boolean) => {
    setSerie((actuales) => ({ ...actuales, dias: conDiaMarcado(actuales.dias, dia, marcado) }))
  }

  // §E10.9: «Título» y «Duración» se conservan al cambiar de modo, y los errores se limpian.
  const handleCambiarRepeticion = (repeticion: Repeticion) => {
    setSerie((actuales) => valoresAlCambiarLaRepeticion(actuales, repeticion, new Date()))
    setErrores({})
    setErrorGeneral(null)
    // W.3 (d): descarta la respuesta ya aplicada; la que espera su render se muestra con la vista nueva.
    setRespuestaAplicada(null)
  }

  // §E10.9: cambiar de alcance limpia los errores, el error general, el conflicto y la recarga fallida;
  // «Esta y las siguientes» toma los valores y la versión de la serie. El foco se queda en el radio.
  const handleCambiarAlcance = (nuevo: Alcance) => {
    setAlcance(nuevo)
    setErrores({})
    setErrorGeneral(null)
    setConflicto(null)
    setRecargaFallida(false)
    // W.3 (d): descarta la respuesta ya aplicada y la marca de la recarga.
    setRespuestaAplicada(null)
    setAlcanceQuitadoPorLaRecarga(false)
    // O-14: «Solo esta» conserva la versión de cuando se abrió «Editar» o la del último conflicto.
    if (nuevo !== "siguientes" || ancla === undefined) return
    setSerie(valoresDeLaSerie(ancla))
    setVersionDeLaSerie(ancla.serie.version)
  }

  // Los avisos y lo que redirige no dependen de la vista: se aplican al llegar la respuesta (§E10.V, V.2.1).
  const avisarDelDestino = (destino: DestinoDelErrorAlGuardar) => {
    if (destino.tipo !== "aviso") return
    toast.error(destino.texto)
    if (destino.despues === "cerrar") alTerminar?.(false)
    if (destino.despues === "salir") alSalirLaFila?.()
  }

  // T-58 (§E10.V, V.2.1): al llegar, el destino de la acción enviada, con la vista del envío. Un aviso o lo
  // que redirige, en el acto; lo demás se guarda para el render que lo pinta, con la vista de ese render
  // y después de sus reinicios (el paso 4 del bloque de estado derivado).
  const guardarOAvisar = (
    destino: DestinoDelErrorAlGuardar,
    enviadaEn: VistaDelFormulario,
    enviada: { alcance: Alcance; version: number | undefined },
  ) => {
    if (destino.tipo === "ninguno" || destino.tipo === "aviso") {
      avisarDelDestino(destino)
      return
    }
    // T-14: los fallos de la lista al llegar el 409.
    setRespuestaPorAplicar({
      yaSeAplico: false,
      destino,
      enviadaEn,
      enviada,
      fallos: fallosDeLaListaRef.current,
    })
  }

  // T-55 (§E10.9): el texto sale de la acción enviada (`enviadaEn`) y el destino, de la vista del render que
  // lo pinta.
  const mostrarErrorDelEnvio = (error: unknown, enviadaEn: "programar" | "editar") => {
    // T-15 y T-16 (ronda 2): con la clase en solo lectura al llegar la respuesta, o sin el formulario, un
    // aviso decidido con el estado de la clase en ese momento.
    const soloLectura = claseEnSoloLecturaAhora()
    if (soloLectura || !montado.current) {
      const texto = avisoFueraDeLaVista(error, "guardar", soloLectura)
      if (texto !== null) toast.error(texto)
      return
    }
    guardarOAvisar(destinoDelErrorAlGuardar(error, enviadaEn), enviadaEn, {
      alcance: "esta",
      version: versionEditada,
    })
  }

  // ENVIVO-01jb: el error de una serie, con su traducción y sus genéricos (RE-25).
  const mostrarErrorDeLaSerie = (error: unknown, modo: ModoDelFormularioDeSerie) => {
    const soloLectura = claseEnSoloLecturaAhora()
    if (soloLectura || !montado.current) {
      const texto = avisoDeSerieFueraDeLaVista(error, "guardar", soloLectura)
      if (texto !== null) toast.error(texto)
      return
    }
    guardarOAvisar(destinoDelErrorDeLaSerie(error, modo), modo, {
      alcance: "siguientes",
      version: versionDeLaSerie,
    })
  }

  const handleProgramar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviandoRef.current || iniciandoRef.current || programacion.sigueEnVuelo()) return
    setErrorGeneral(null)
    descartarLoPorPintar()
    const locales = validarFormularioDeSesion(valores, "programar", new Date())
    setErrores(locales)
    if (hayErrores(locales)) {
      llevarElFocoAlPrimerError(locales, ORDEN_DE_LOS_CAMPOS_DE_LA_SESION)
      return
    }
    enviandoRef.current = true
    try {
      await programar.mutateAsync(cuerpoDeProgramar(valores, { ahora: false }))
      toast.success(TEXTOS_EN_VIVO.programada)
      setValores(VALORES_INICIALES)
      setSerie(VALORES_INICIALES_DE_LA_SERIE)
    } catch (error) {
      mostrarErrorDelEnvio(error, "programar")
    } finally {
      enviandoRef.current = false
    }
  }

  // ENVIVO-01jb (§E10.9): «Programar» con «Cada semana» o «Cada día», en la zona del navegador. Con
  // éxito, RE-22 y los valores iniciales (con «No se repite»); el foco se queda en «Programar».
  const handleProgramarSerie = async (
    evento: FormEvent<HTMLFormElement>,
    modo: ModoDelFormularioDeSerie,
  ) => {
    evento.preventDefault()
    if (enviandoRef.current || iniciandoRef.current || programacion.sigueEnVuelo()) return
    setErrorGeneral(null)
    descartarLoPorPintar()
    const zona = zonaDelNavegador()
    const locales = validarFormularioDeLaSerie(serie, valores, modo, new Date(), zona)
    setErrores(locales)
    if (hayErrores(locales)) {
      llevarElFocoAlPrimerError(locales, ORDEN_DE_LOS_CAMPOS_DE_LA_SERIE)
      return
    }
    enviandoRef.current = true
    try {
      const respuesta = await programarSerie.mutateAsync(
        cuerpoDeProgramarSerie(serie, valores, zona),
      )
      toast.success(TEXTOS_SERIES.programadas(respuesta.sesionesProgramadas))
      setValores(VALORES_INICIALES)
      setSerie(VALORES_INICIALES_DE_LA_SERIE)
    } catch (error) {
      mostrarErrorDeLaSerie(error, modo)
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
    descartarLoPorPintar()
    const locales = validarFormularioDeSesion(valores, "editar", new Date())
    setErrores(locales)
    if (hayErrores(locales)) {
      llevarElFocoAlPrimerError(locales, ORDEN_DE_LOS_CAMPOS_DE_LA_SESION)
      return
    }
    enviandoRef.current = true
    try {
      await editar.mutateAsync(cuerpoDeEditar(valores, versionEditada))
      toast.success(TEXTOS_EN_VIVO.guardados)
      alTerminar?.(true)
    } catch (error) {
      mostrarErrorDelEnvio(error, "editar")
    } finally {
      enviandoRef.current = false
    }
  }

  // ENVIVO-01jb (§E10.9): «Guardar cambios» con «Esta y las siguientes», validado en la zona de la serie
  // y desde la fecha del ancla. Con éxito, RE-23 y la cola sale de la lista en el acto (el foco lo lleva
  // la lista a la vecina).
  const handleGuardarSiguientes = async (
    evento: FormEvent<HTMLFormElement>,
    deLaCola: SesionConSerie,
  ) => {
    evento.preventDefault()
    if (enviandoRef.current || versionDeLaSerie === undefined) return
    if (recargaFallida) {
      alPedirDeNuevoLaLista?.()
      return
    }
    setErrorGeneral(null)
    descartarLoPorPintar()
    const locales = validarFormularioDeLaSerie(
      serie,
      valores,
      "siguientes",
      new Date(),
      zonaDeLaSerie(deLaCola),
      desdeDeLaCola(deLaCola),
    )
    setErrores(locales)
    if (hayErrores(locales)) {
      llevarElFocoAlPrimerError(locales, ORDEN_DE_LOS_CAMPOS_DE_LA_SERIE)
      return
    }
    enviandoRef.current = true
    try {
      const respuesta = await editarSiguientes.mutateAsync(
        cuerpoDeEditarSiguientes(serie, valores, versionDeLaSerie),
      )
      toast.success(
        avisoDeLaColaGuardada(respuesta.sesionesProgramadas, respuesta.sesionesConservadas),
      )
      alSalirLaCola?.()
    } catch (error) {
      mostrarErrorDeLaSerie(error, "siguientes")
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
    descartarLoPorPintar()
    const locales = validarFormularioDeSesion(valores, "programar", new Date(), {
      inmediata: true,
    })
    setErrores(locales)
    if (hayErrores(locales)) {
      llevarElFocoAlPrimerError(locales, ORDEN_DE_LOS_CAMPOS_DE_LA_SESION)
      return
    }
    iniciandoRef.current = true
    setIniciando(true)
    const pestana = abrirPestanaDelAula()
    let creada = false
    try {
      const respuesta = await programar.mutateAsync(cuerpoDeProgramar(valores, { ahora: true }))
      creada = true
      // M-15: al crearse, también la serie vuelve a sus valores iniciales, aunque falle la entrada.
      setValores(VALORES_INICIALES)
      setSerie(VALORES_INICIALES_DE_LA_SERIE)
      const entrada = await entrar.mutateAsync(rutaDeEntradaDeSesion(claseId, respuesta.sesion.id))
      llevarAlAula(pestana, entrada.url)
      renovar.alEntrarComoModerador()
    } catch (error) {
      cerrarPestana(pestana)
      if (!creada) {
        // M-15: se envió una sola; el destino se decide con la vista que se ve al llegar.
        mostrarErrorDelEnvio(error, "programar")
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

  const handleEnviar = (evento: FormEvent<HTMLFormElement>) => {
    if (anclaDeLaCola !== undefined) return handleGuardarSiguientes(evento, anclaDeLaCola)
    if (esEditar) return handleGuardar(evento)
    if (modoDeSerie !== null) return handleProgramarSerie(evento, modoDeSerie)
    return handleProgramar(evento)
  }

  // DH-67 (b): la zona del cálculo es la de la serie en «Esta y las siguientes» y la del navegador al
  // programar.
  const zonaDelCalculo =
    anclaDeLaCola === undefined ? zonaDelNavegador() : zonaDeLaSerie(anclaDeLaCola)
  const conteo =
    modoDeSerie === null
      ? null
      : conteoDeLaSerie(
          serie,
          valores,
          modoDeSerie,
          new Date(),
          zonaDelCalculo,
          anclaDeLaCola === undefined ? undefined : desdeDeLaCola(anclaDeLaCola),
        )
  const textoDelConteoVisible =
    conteo === null || modoDeSerie === null ? null : textoDelConteo(conteo, modoDeSerie)
  const avisoDeLaZona =
    anclaDeLaCola !== undefined && zonaDistintaDeLaDelNavegador(anclaDeLaCola)
      ? TEXTOS_SERIES.zonaDeLaSerie(nombreDeLaZona(zonaDeLaSerie(anclaDeLaCola)))
      : null

  const enEsperaDelEnvio = esEditar
    ? editar.isPending || editarSiguientes.isPending
    : programacion.enVuelo && !iniciando
  const textoDelEnvio = (): string => {
    if (esEditar) return TEXTOS_EN_VIVO.guardarCambios
    if (modoDeSerie === null) return TEXTOS_EN_VIVO.programar
    return textoDelBotonProgramar(conteo)
  }
  // La lista de duraciones sale de lo escrito, no de la fila viva: una recarga no la cambia (T-12).
  const opciones = opcionesDeDuracion(Number(valores.duracionMinutos))
  const errorDe = (campo: string) => errores[campo]

  const duracion = (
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
  )

  // Los campos de cada modo, en un solo lugar del árbol, para que el botón de envío sea el mismo
  // elemento en todos (el foco se queda en «Programar» al volver a «No se repite»).
  const camposDelModo = (): ReactNode => {
    if (modoDeSerie !== null) {
      return (
        <CamposDeLaSerie
          modo={modoDeSerie}
          valores={serie}
          errores={errores}
          desdeVisible={
            anclaDeLaCola === undefined ? null : fechaDeFinVisible(desdeDeLaCola(anclaDeLaCola))
          }
          avisoDeLaZona={avisoDeLaZona}
          conteo={textoDelConteoVisible}
          alCambiar={cambiarDeLaSerie}
          alMarcarDia={marcarDia}
          primerDiaRef={primerDiaRef}
          horaRef={horaRef}
          desdeRef={desdeRef}
          hastaRef={hastaRef}
        >
          {duracion}
        </CamposDeLaSerie>
      )
    }
    return (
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
        {duracion}
      </div>
    )
  }

  const formulario = (
    <form
      noValidate
      onSubmit={(evento) => void handleEnviar(evento)}
      className="flex flex-col gap-4"
    >
      {!esEditar && <h3 className="text-h3 font-bold">{TEXTOS_EN_VIVO.tituloProgramar}</h3>}
      {ancla !== undefined && (
        <AlcanceDeLaSerie
          leyenda={TEXTOS_SERIES.queCambian}
          alcance={alcance}
          alCambiar={handleCambiarAlcance}
        />
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor={idTitulo}>{TEXTOS_EN_VIVO.campoTitulo}</Label>
        <Input
          ref={tituloRef}
          id={idTitulo}
          // T-57: lo abierto de la fila al que la lista lleva el foco si desaparece el control que lo tenía.
          data-foco-de-lo-abierto=""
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
      {!esEditar && (
        <div className="flex flex-col gap-2">
          <Label htmlFor={idRepetir}>{TEXTOS_SERIES.repetir}</Label>
          <NativeSelect
            id={idRepetir}
            name="repeticion"
            autoComplete="off"
            value={serie.repeticion}
            onChange={(evento) => handleCambiarRepeticion(evento.target.value as Repeticion)}
          >
            {OPCIONES_DE_REPETICION.map((opcion) => (
              <NativeSelectOption key={opcion.valor} value={opcion.valor}>
                {opcion.texto}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      )}
      {camposDelModo()}
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          variant={esEditar ? "outline" : "primary"}
          size={esEditar ? "sm" : "default"}
          enEspera={enEsperaDelEnvio}
        >
          {textoDelEnvio()}
        </Button>
        {!esEditar && modoDeSerie === null && (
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
