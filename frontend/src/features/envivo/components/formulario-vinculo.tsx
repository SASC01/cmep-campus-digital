import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import { toast } from "sonner"

import { Cargando } from "@/components/cargando"
import { useMontado } from "@/components/clase/hooks"
import { ErrorDeCampo } from "@/components/error-de-campo"
import { useFocoAlCargarMas } from "@/components/foco/hooks"
import { focoPerdido } from "@/components/foco/lib"
import { MensajeError } from "@/components/mensaje-error"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

import {
  ORDEN_DE_LOS_CAMPOS_DEL_VINCULO,
  TEXTOS_VINCULOS,
  VALORES_INICIALES_DEL_VINCULO,
} from "../data"
import { useVincular } from "../hooks"
import {
  clasesParaVincularDe,
  destinoDelErrorDeVinculo,
  eleccionVigente,
  estadoDeLaListaAdmin,
  hayErrores,
  mensajeDeErrorDeVinculo,
  origenActualDe,
  primerCampoConError,
  textoDeLaConfirmacionDeCambio,
  validarFormularioDeVinculo,
  vinculosDeLasPaginas,
} from "../lib"
import type {
  ConfirmacionDeCambio,
  ConsultaDeClasesParaVincular,
  ConsultaDeVinculos,
  ErroresFormulario,
  ValoresDelFormularioDeVinculo,
} from "../types"

interface FormularioVinculoProps {
  // Las dos lecturas las pide la vista, que las recarga al pulsar «Clases vinculadas».
  clases: ConsultaDeClasesParaVincular
  vinculos: ConsultaDeVinculos
}

// ENVIVO-01i (§E-01i.1, §E-01i.3; DESIGN.md §7.35): «Vincular una clase». Dos NativeSelect con las clases
// activas por nombre y «Vincular», la acción principal. La validación local reemplaza el error del
// servidor, que vive en el estado del formulario: la persona lee un solo mensaje, el del envío que acaba
// de hacer. Si la clase que recibe ya recibe de otra (M-01, DH-53 (a)), «Vincular» pide antes la
// confirmación en línea de §7.14, en su lugar; con ella abierta, un envío del formulario no hace nada.
export function FormularioVinculo({ clases, vinculos }: FormularioVinculoProps) {
  const idTitulo = useId()
  const idClase = useId()
  const idOrigen = useId()
  const vincular = useVincular()
  const montado = useMontado()
  const enviandoRef = useRef(false)
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const claseRef = useRef<HTMLSelectElement>(null)
  const origenRef = useRef<HTMLSelectElement>(null)
  const vincularRef = useRef<HTMLButtonElement>(null)
  const noCambiarRef = useRef<HTMLButtonElement>(null)
  const enfocarVincularRef = useRef(false)
  const estadoPrevioRef = useRef<string | null>(null)
  const [elegidos, setElegidos] = useState<ValoresDelFormularioDeVinculo>(
    VALORES_INICIALES_DEL_VINCULO,
  )
  const [errores, setErrores] = useState<ErroresFormulario>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [confirmacion, setConfirmacion] = useState<ConfirmacionDeCambio | null>(null)

  const estado = estadoDeLaListaAdmin(clases, [])
  const opciones =
    estado === "datos" && clases.data !== undefined
      ? clasesParaVincularDe(clases.data.pages)
      : undefined
  // Lo elegido se conserva salvo que la opción ya no esté en la lista renovada.
  const valores: ValoresDelFormularioDeVinculo = {
    claseId: eleccionVigente(elegidos.claseId, opciones),
    origenId: eleccionVigente(elegidos.origenId, opciones),
  }
  const cargados =
    vinculos.data === undefined || vinculos.isError
      ? undefined
      : vinculosDeLasPaginas(vinculos.data.pages)

  const enfocarClase = (): boolean => {
    claseRef.current?.focus()
    return claseRef.current !== null
  }
  const refCargarMas = useFocoAlCargarMas(
    opciones?.map((opcion) => opcion.id),
    enfocarClase,
    () => tituloRef.current?.focus(),
  )

  // §7.14: al aparecer la confirmación, el foco va a «No cambiar» o «No vincular».
  useEffect(() => {
    if (confirmacion === null) return
    noCambiarRef.current?.focus()
  }, [confirmacion])

  // Tras cerrar la confirmación, el foco vuelve a «Vincular»; si una recarga quita los campos con el
  // foco en uno (S-19 en su lugar), va al h2.
  useEffect(() => {
    const previo = estadoPrevioRef.current
    estadoPrevioRef.current = estado
    if (enfocarVincularRef.current && vincularRef.current !== null) {
      enfocarVincularRef.current = false
      vincularRef.current.focus()
      return
    }
    if (previo === "datos" && estado !== "datos" && focoPerdido(document)) {
      tituloRef.current?.focus()
    }
  })

  const nombreDe = (id: string): string =>
    opciones?.find((opcion) => opcion.id === id)?.nombre ?? id

  const enfocarCampo = (campo: string | null) => {
    if (campo === "claseId") claseRef.current?.focus()
    if (campo === "origenId") origenRef.current?.focus()
  }

  const cambiar = (campo: keyof ValoresDelFormularioDeVinculo, valor: string) => {
    setElegidos({ ...valores, [campo]: valor })
    setConfirmacion(null)
  }

  // Manda el PUT: lo llaman «Vincular» (sin confirmación) y «Sí, cambiar de origen» o «Sí, vincular»,
  // que comprueban antes la guarda. Con el formulario desmontado, un aviso (o EI-26) y nada navega.
  const handleEnviar = async (datos: ValoresDelFormularioDeVinculo) => {
    enviandoRef.current = true
    try {
      await vincular.mutateAsync(datos)
      toast.success(TEXTOS_VINCULOS.vinculada)
      if (!montado.current) return
      if (confirmacion !== null) enfocarVincularRef.current = true
      setConfirmacion(null)
      setElegidos(VALORES_INICIALES_DEL_VINCULO)
    } catch (fallo) {
      const destino = destinoDelErrorDeVinculo(fallo)
      if (destino.tipo === "ninguno") return
      if (!montado.current) {
        toast.error(mensajeDeErrorDeVinculo(fallo, "vincular"))
        return
      }
      setConfirmacion(null)
      if (destino.tipo === "campos") {
        setErrores(destino.errores)
        enfocarCampo(primerCampoConError(destino.errores, ORDEN_DE_LOS_CAMPOS_DEL_VINCULO))
        return
      }
      setErrorGeneral(destino.texto)
      enfocarVincularRef.current = true
    } finally {
      enviandoRef.current = false
    }
  }

  const handleVincular = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviandoRef.current) return
    if (confirmacion !== null) return
    const locales = validarFormularioDeVinculo(valores)
    setErrorGeneral(null)
    setErrores(locales)
    if (hayErrores(locales)) {
      enfocarCampo(primerCampoConError(locales, ORDEN_DE_LOS_CAMPOS_DEL_VINCULO))
      return
    }
    const origen = origenActualDe(valores.claseId, valores.origenId, cargados, vinculos.hasNextPage)
    if (origen.tipo === "otro") {
      setConfirmacion({
        tipo: "otro",
        clase: nombreDe(valores.claseId),
        actual: origen.nombre,
        nuevo: nombreDe(valores.origenId),
      })
      return
    }
    if (origen.tipo === "desconocido") {
      setConfirmacion({
        tipo: "desconocido",
        clase: nombreDe(valores.claseId),
        nuevo: nombreDe(valores.origenId),
      })
      return
    }
    void handleEnviar(valores)
  }

  const handleConfirmarCambio = () => {
    if (enviandoRef.current) return
    void handleEnviar(valores)
  }

  const handleNoCambiar = () => {
    if (enviandoRef.current) return
    enfocarVincularRef.current = true
    setConfirmacion(null)
  }

  const errorDe = (campo: string): string | undefined => errores[campo]

  const accion = (): ReactNode => {
    if (confirmacion === null) {
      return (
        <Button
          ref={vincularRef}
          type="submit"
          variant="primary"
          enEspera={vincular.isPending}
          className="self-start"
        >
          {TEXTOS_VINCULOS.vincular}
        </Button>
      )
    }
    const conocido = confirmacion.tipo === "otro"
    return (
      <div className="flex flex-col gap-2">
        <p className="text-small">{textoDeLaConfirmacionDeCambio(confirmacion)}</p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="primary"
            enEspera={vincular.isPending}
            onClick={handleConfirmarCambio}
          >
            {conocido ? TEXTOS_VINCULOS.siCambiar : TEXTOS_VINCULOS.siVincular}
          </Button>
          <Button ref={noCambiarRef} type="button" variant="outline" onClick={handleNoCambiar}>
            {conocido ? TEXTOS_VINCULOS.noCambiar : TEXTOS_VINCULOS.noVincular}
          </Button>
        </div>
      </div>
    )
  }

  const campo = (
    id: string,
    nombre: keyof ValoresDelFormularioDeVinculo,
    etiqueta: string,
    ref: typeof claseRef,
  ): ReactNode => (
    <div className="flex flex-1 flex-col gap-2">
      <Label htmlFor={id}>{etiqueta}</Label>
      <NativeSelect
        ref={ref}
        id={id}
        name={nombre}
        value={valores[nombre]}
        onChange={(evento) => cambiar(nombre, evento.target.value)}
        aria-invalid={errorDe(nombre) !== undefined}
        aria-describedby={errorDe(nombre) === undefined ? undefined : `${id}-error`}
      >
        <NativeSelectOption value="">{TEXTOS_VINCULOS.eligeUnaClase}</NativeSelectOption>
        {opciones?.map((opcion) => (
          <NativeSelectOption key={opcion.id} value={opcion.id}>
            {opcion.nombre}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {errorDe(nombre) && <ErrorDeCampo id={`${id}-error`}>{errorDe(nombre)}</ErrorDeCampo>}
    </div>
  )

  const contenido = (): ReactNode => {
    if (estado === "error") return <MensajeError mensaje={TEXTOS_VINCULOS.clasesSinCargar} />
    if (opciones === undefined) return <Cargando texto={TEXTOS_VINCULOS.cargandoClases} />
    return (
      <form noValidate onSubmit={handleVincular} className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row">
          {campo(idClase, "claseId", TEXTOS_VINCULOS.campoClase, claseRef)}
          {campo(idOrigen, "origenId", TEXTOS_VINCULOS.campoOrigen, origenRef)}
        </div>
        {clases.hasNextPage && (
          <Button
            ref={refCargarMas}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void clases.fetchNextPage({ cancelRefetch: false })}
            enEspera={clases.isFetching}
            className="self-start"
          >
            {TEXTOS_VINCULOS.cargarMasClases}
          </Button>
        )}
        {errorGeneral !== null && <MensajeError mensaje={errorGeneral} />}
        {accion()}
      </form>
    )
  }

  return (
    <section aria-labelledby={idTitulo}>
      <Card className="gap-4">
        <CardContent className="flex flex-col gap-4">
          <h2 ref={tituloRef} id={idTitulo} tabIndex={-1} className="text-h2">
            {TEXTOS_VINCULOS.tituloDelFormulario}
          </h2>
          <p className="text-small text-muted-foreground">{TEXTOS_VINCULOS.nota}</p>
          {contenido()}
        </CardContent>
      </Card>
    </section>
  )
}
