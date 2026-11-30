import { entradaAlAulaSchema } from "@campus/shared"
import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query"

import { api } from "@/services/apiClient"
import { CLAVE_ENTRADA_AL_AULA } from "@/services/envivoService"

// ENVIVO-01f (§E6.B.2, §E6.B.5, DH-01): la entrada firmada al aula, sin cuerpo y por services/apiClient.
// Sin onError ni avisos: los da quien la llama. El enlace es un dato sensible mientras el aula esté
// abierta (R-05): gcTime en 0 y quien la llama la reinicia en su finally, así sale de la caché de
// mutaciones en cuanto se usa. La ruta viaja como variable (la de una clase en vivo o la de una sala).
export const useEntrarAlAula = () =>
  useMutation({
    mutationKey: CLAVE_ENTRADA_AL_AULA,
    mutationFn: (ruta: string) => api(ruta, { method: "POST", schema: entradaAlAulaSchema }),
    gcTime: 0,
  })

// O-24: si la entrada de esa ruta sigue en vuelo, aunque la haya lanzado un botón que ya se desmontó.
// `enVuelo` sirve para pintar la espera; `sigueEnVuelo` se lee en el manejador, sin esperar otro render.
export const useEntradaEnVuelo = (ruta: string) => {
  const queryClient = useQueryClient()
  const filtro = {
    mutationKey: CLAVE_ENTRADA_AL_AULA,
    predicate: (mutacion: { state: { variables: unknown } }) => mutacion.state.variables === ruta,
  }
  const enVuelo = useIsMutating(filtro) > 0
  const sigueEnVuelo = () => queryClient.isMutating(filtro) > 0
  return { enVuelo, sigueEnVuelo }
}
