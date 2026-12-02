import {
  useMarcarViejaSiQuedoEnError,
  useRecargarAlPulsarLaSeccion,
} from "@/components/seccion/hooks"
import { claveSalas } from "@/services/envivoService"

import { ListaDeSalas } from "./components/lista-de-salas"
import { useAvisoDeRecargaFallidaDeSalas, useSalas } from "./hooks"

// ENVIVO-01h (§E8.1; DESIGN.md §7.35): las salas del administrador, «Próximas salas» y «Salas
// anteriores». Pulsar «En vivo» (o «Salas») estando aquí vuelve a pedir la lista en error o vieja; una
// lista que quedó en error se marca vieja al salir (§E8.5, frase 1). Desde ENVIVO-01i, el h1, «Nueva
// sala» y el foco al volver de crear o guardar una sala viven en la ruta de diseño (EnVivoAdminLayout).
export function SalasView() {
  const proximas = useSalas("proximas")
  const anteriores = useSalas("pasadas")

  useRecargarAlPulsarLaSeccion(proximas, anteriores)
  useMarcarViejaSiQuedoEnError(claveSalas("proximas"))
  useMarcarViejaSiQuedoEnError(claveSalas("pasadas"))
  useAvisoDeRecargaFallidaDeSalas(proximas, anteriores)

  return (
    <div className="flex flex-col gap-4">
      <ListaDeSalas momento="proximas" salas={proximas} />
      <ListaDeSalas momento="pasadas" salas={anteriores} />
    </div>
  )
}
