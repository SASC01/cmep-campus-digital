import {
  useMarcarViejaSiQuedoEnError,
  useRecargarAlPulsarLaSeccion,
} from "@/components/seccion/hooks"
import { CLAVE_CLASES_PARA_VINCULAR, CLAVE_VINCULOS } from "@/services/envivoService"

import { FormularioVinculo } from "./components/formulario-vinculo"
import { ListaDeVinculos } from "./components/lista-de-vinculos"
import { useAvisoDeRecargaFallidaDeVinculos, useClasesParaVincular, useVinculos } from "./hooks"

// ENVIVO-01i (§E-01i.1, §E-01i.3; DESIGN.md §7.35): «Clases vinculadas» de «En vivo» del administrador:
// «Vincular una clase» (la acción principal) y la tabla de los vínculos. Las dos lecturas son
// independientes; pulsar «Clases vinculadas» estando aquí vuelve a pedir las que están en error o viejas
// (las clases para vincular siempre lo están: se piden cada vez), y la que quedó en error se marca vieja
// al salir. Un solo aviso de recarga por vista.
export function VinculosView() {
  const vinculos = useVinculos()
  const clases = useClasesParaVincular()

  useRecargarAlPulsarLaSeccion(vinculos, clases)
  useMarcarViejaSiQuedoEnError(CLAVE_VINCULOS)
  useMarcarViejaSiQuedoEnError(CLAVE_CLASES_PARA_VINCULAR)
  useAvisoDeRecargaFallidaDeVinculos(vinculos, clases)

  return (
    <div className="flex flex-col gap-4">
      <FormularioVinculo clases={clases} vinculos={vinculos} />
      <ListaDeVinculos vinculos={vinculos} />
    </div>
  )
}
