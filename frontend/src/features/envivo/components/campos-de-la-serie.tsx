import { useId, type ReactNode, type RefObject } from "react"

import { ErrorDeCampo } from "@/components/error-de-campo"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { DIAS_DE_LA_SEMANA, TEXTOS_SERIES } from "../data"
import type { ErroresFormulario, ModoDelFormularioDeSerie, ValoresDeLaSerie } from "../types"

interface CamposDeLaSerieProps {
  modo: ModoDelFormularioDeSerie
  valores: ValoresDeLaSerie
  errores: ErroresFormulario
  // «Esta y las siguientes»: RE-10 («Desde el {fecha}») en lugar de «Fecha de inicio», y RE-30 bajo
  // «Hora» cuando la zona de la serie no es la del navegador (null: no se pinta).
  desdeVisible: string | null
  avisoDeLaZona: string | null
  // La línea del conteo (RE-11 o RE-12), o null con datos no válidos o incompletos.
  conteo: string | null
  alCambiar: (campo: "hora" | "desde" | "hasta", valor: string) => void
  alMarcarDia: (dia: number, marcado: boolean) => void
  primerDiaRef: RefObject<HTMLInputElement | null>
  horaRef: RefObject<HTMLInputElement | null>
  desdeRef: RefObject<HTMLInputElement | null>
  hastaRef: RefObject<HTMLInputElement | null>
  // «Duración», que va después de las fechas y antes de la línea del conteo.
  children: ReactNode
}

// ENVIVO-01jb (§E10.7, §E10.9, N-40; DESIGN.md §7.35): los campos de una serie. «Días» (siete casillas
// nativas en un fieldset con su leyenda; sin ellas con «Cada día»), «Hora», las fechas y, bajo todo, la
// línea del conteo con aria-live. A 360 px, las casillas se acomodan en varias líneas y «Hora» y las
// fechas van una debajo de otra, a todo el ancho; desde sm, en una fila. Sin enEspera y sin vidrio.
export function CamposDeLaSerie({
  modo,
  valores,
  errores,
  desdeVisible,
  avisoDeLaZona,
  conteo,
  alCambiar,
  alMarcarDia,
  primerDiaRef,
  horaRef,
  desdeRef,
  hastaRef,
  children,
}: CamposDeLaSerieProps) {
  const idDias = useId()
  const idHora = useId()
  const idDesde = useId()
  const idHasta = useId()
  const errorDe = (campo: string) => errores[campo]
  const conDias = modo !== "dia"
  const conDesde = modo !== "siguientes"

  const describir = (id: string, campo: string, extra?: string) => {
    const conError = errorDe(campo) === undefined ? [] : [`${id}-error`]
    const ids = [...conError, ...(extra === undefined ? [] : [extra])]
    return ids.length === 0 ? undefined : ids.join(" ")
  }

  return (
    <>
      {desdeVisible !== null && (
        <p className="text-small text-muted-foreground">{TEXTOS_SERIES.desdeEl(desdeVisible)}</p>
      )}
      {conDias && (
        <fieldset
          className="flex flex-col gap-2"
          aria-invalid={errorDe("dias") !== undefined}
          aria-describedby={describir(idDias, "dias")}
        >
          <legend className="text-small font-bold text-foreground">{TEXTOS_SERIES.dias}</legend>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {DIAS_DE_LA_SEMANA.map((dia, indice) => (
              <label key={dia.dia} className="inline-flex cursor-pointer items-center gap-2 py-1">
                <input
                  ref={indice === 0 ? primerDiaRef : undefined}
                  type="checkbox"
                  name="dias"
                  value={String(dia.dia)}
                  className="size-4 accent-primary"
                  checked={valores.dias.includes(dia.dia)}
                  onChange={(evento) => alMarcarDia(dia.dia, evento.target.checked)}
                />
                <span>{dia.nombre}</span>
              </label>
            ))}
          </div>
          {errorDe("dias") && <ErrorDeCampo id={`${idDias}-error`}>{errorDe("dias")}</ErrorDeCampo>}
        </fieldset>
      )}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex flex-1 flex-col gap-2">
          <Label htmlFor={idHora}>{TEXTOS_SERIES.hora}</Label>
          <Input
            ref={horaRef}
            id={idHora}
            name="hora"
            type="time"
            autoComplete="off"
            value={valores.hora}
            onChange={(evento) => alCambiar("hora", evento.target.value)}
            aria-invalid={errorDe("hora") !== undefined}
            aria-describedby={describir(
              idHora,
              "hora",
              avisoDeLaZona === null ? undefined : `${idHora}-zona`,
            )}
          />
          {errorDe("hora") && <ErrorDeCampo id={`${idHora}-error`}>{errorDe("hora")}</ErrorDeCampo>}
          {avisoDeLaZona !== null && (
            <p id={`${idHora}-zona`} className="text-small text-muted-foreground">
              {avisoDeLaZona}
            </p>
          )}
        </div>
        {conDesde && (
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor={idDesde}>{TEXTOS_SERIES.fechaDeInicio}</Label>
            <Input
              ref={desdeRef}
              id={idDesde}
              name="desde"
              type="date"
              autoComplete="off"
              value={valores.desde}
              onChange={(evento) => alCambiar("desde", evento.target.value)}
              aria-invalid={errorDe("desde") !== undefined}
              aria-describedby={describir(idDesde, "desde")}
            />
            {errorDe("desde") && (
              <ErrorDeCampo id={`${idDesde}-error`}>{errorDe("desde")}</ErrorDeCampo>
            )}
          </div>
        )}
        <div className="flex flex-1 flex-col gap-2">
          <Label htmlFor={idHasta}>{TEXTOS_SERIES.fechaDeFin}</Label>
          <Input
            ref={hastaRef}
            id={idHasta}
            name="hasta"
            type="date"
            autoComplete="off"
            value={valores.hasta}
            onChange={(evento) => alCambiar("hasta", evento.target.value)}
            aria-invalid={errorDe("hasta") !== undefined}
            aria-describedby={describir(idHasta, "hasta")}
          />
          {errorDe("hasta") && (
            <ErrorDeCampo id={`${idHasta}-error`}>{errorDe("hasta")}</ErrorDeCampo>
          )}
        </div>
      </div>
      {children}
      <p aria-live="polite" className="text-small">
        {conteo}
      </p>
    </>
  )
}
