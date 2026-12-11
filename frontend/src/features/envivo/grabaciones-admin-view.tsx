import { useId, type ChangeEvent } from "react"
import { useSearchParams } from "react-router"

import {
  useMarcarViejaSiQuedoEnError,
  useRecargarAlPulsarLaSeccion,
} from "@/components/seccion/hooks"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { claveGrabacionesAdmin } from "@/services/envivoService"

import { ListaDeGrabacionesAdmin } from "./components/lista-de-grabaciones-admin"
import { OPCIONES_DE_ANTIGUEDAD, PARAMETRO_DE_ANTIGUEDAD, TEXTOS_GRABACIONES_ADMIN } from "./data"
import { useAvisoDeRecargaFallidaDeGrabaciones, useGrabacionesAdmin } from "./hooks"
import { antiguedadDeLaUrl } from "./lib"

// ENVIVO-01i (§E-01i.1, §E-01i.3; DESIGN.md §7.35): «Grabaciones» de «En vivo» del administrador. El
// filtro «Mostrar» vive en la URL (?antiguedad=): sin él, o con un valor que no es de la lista, «Todas»,
// sin escribir nada. Pulsar «Grabaciones» estando aquí vuelve a pedir la lista en error o vieja; la que
// quedó en error se marca vieja al dejarla (otra antigüedad, otra opción o atrás).
export function GrabacionesAdminView() {
  const idFiltro = useId()
  const [parametros, setParametros] = useSearchParams()
  const antiguedad = antiguedadDeLaUrl(parametros.get(PARAMETRO_DE_ANTIGUEDAD))
  const grabaciones = useGrabacionesAdmin(antiguedad)

  useRecargarAlPulsarLaSeccion(grabaciones)
  useMarcarViejaSiQuedoEnError(claveGrabacionesAdmin(antiguedad))
  useAvisoDeRecargaFallidaDeGrabaciones(grabaciones, antiguedad)

  const handleCambiarElFiltro = (evento: ChangeEvent<HTMLSelectElement>) => {
    const elegida = antiguedadDeLaUrl(evento.target.value)
    const siguientes = new URLSearchParams(parametros)
    siguientes.delete(PARAMETRO_DE_ANTIGUEDAD)
    if (elegida !== "todas") siguientes.set(PARAMETRO_DE_ANTIGUEDAD, elegida)
    setParametros(siguientes)
  }

  const filtro = (
    <div className="flex w-full flex-col gap-2 sm:w-64">
      <Label htmlFor={idFiltro}>{TEXTOS_GRABACIONES_ADMIN.filtro}</Label>
      <NativeSelect id={idFiltro} value={antiguedad} onChange={handleCambiarElFiltro}>
        {OPCIONES_DE_ANTIGUEDAD.map((opcion) => (
          <NativeSelectOption key={opcion.valor} value={opcion.valor}>
            {opcion.texto}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  )

  return (
    <ListaDeGrabacionesAdmin grabaciones={grabaciones} antiguedad={antiguedad} filtro={filtro} />
  )
}
