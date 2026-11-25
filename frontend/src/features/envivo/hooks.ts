import {
  listaClasesAdminRespuestaSchema,
  listaDeSalasRespuestaSchema,
  listaDeSesionesRespuestaSchema,
  listaUsuariosRespuestaSchema,
  salaRespuestaSchema,
  sesionEnVivoRespuestaSchema,
} from "@campus/shared"
import {
  useInfiniteQuery,
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"
import { useEffect, useRef, type RefObject } from "react"
import { toast } from "sonner"

import { esClaseArchivada } from "@/components/clase/lib"
import { focoPerdido } from "@/components/foco/lib"
import { api } from "@/services/apiClient"
import { claveClaseDetalle } from "@/services/clasesService"
import {
  CLAVE_CLASES_INVITABLES,
  CLAVE_CREAR_SALA,
  CLAVE_PREFIJO_DE_SALAS,
  CLAVE_PROXIMAS,
  claveBorrarSala,
  claveCancelarSesion,
  claveEditarSala,
  claveEditarSesion,
  clavePrefijoDeSesiones,
  clavePersonasInvitables,
  claveProgramarSesion,
  claveSala,
  claveSalas,
  claveSesiones,
} from "@/services/envivoService"

import {
  ID_DEL_AVISO_DE_CLASES_INVITABLES,
  ID_DEL_AVISO_DE_RECARGA,
  ID_DEL_AVISO_DE_RECARGA_DE_SALAS,
  RUTA_DE_LAS_SALAS,
  TEXTOS_EN_VIVO,
  TEXTOS_SALAS,
} from "./data"
import {
  esFalloDeRedOServidor,
  estadoDeLaListaDeSesiones,
  paginaSiguiente,
  renuevaLaLista,
  renuevaLasSalas,
  rutaDeClasesInvitables,
  rutaDeLaListaDeSesiones,
  rutaDeLaSala,
  rutaDeLasSalas,
  rutaDeLaSesion,
  rutaDeLasSesiones,
  rutaDePersonasInvitables,
  tieneCodigo,
  vecinaDeLaFila,
} from "./lib"
import type {
  ClaseRespuesta,
  ConsultaDeSalas,
  ConsultaDeSesiones,
  ControlDeLaFila,
  CrearSala,
  CursorDeSesiones,
  EditarSala,
  EditarSesion,
  MomentoDeSesiones,
  ProgramarSesion,
} from "./types"

// ENVIVO-01f (§E6.B.2): las dos listas de una clase («Próximas» y «Anteriores»), de 20 en 20, con el
// cursor con posición de la página anterior.
export const useSesionesEnVivo = (claseId: string, momento: MomentoDeSesiones) =>
  useInfiniteQuery({
    queryKey: claveSesiones(claseId, momento),
    queryFn: ({ pageParam, signal }) =>
      api(rutaDeLaListaDeSesiones(claseId, momento, pageParam), {
        schema: listaDeSesionesRespuestaSchema,
        signal,
      }),
    initialPageParam: null as CursorDeSesiones | null,
    getNextPageParam: (ultima) => paginaSiguiente(ultima),
  })

// §E6.B.4 (3): programar, editar y cancelar cambian las dos listas de la clase y «Próximas» de los
// inicios. Se marcan viejas sin cancelar lo que ya vuela; vuelven a pedirse solo las activas.
const marcarViejasLasListas = (queryClient: QueryClient, claseId: string) => {
  void queryClient.invalidateQueries(
    { queryKey: clavePrefijoDeSesiones(claseId) },
    { cancelRefetch: false },
  )
  void queryClient.invalidateQueries({ queryKey: CLAVE_PROXIMAS }, { cancelRefetch: false })
}

// §E6.B.5: ante 409 CLASE_ARCHIVADA, solo el detalle de esa clase (exacto; ClaseLayout pasa a solo
// lectura); ante un conflicto de la clase en vivo, la lista de la clase. Ningún aviso aquí.
const renovarTrasError = (queryClient: QueryClient, claseId: string, error: unknown) => {
  if (esClaseArchivada(error)) {
    void queryClient.invalidateQueries(
      { queryKey: claveClaseDetalle(claseId), exact: true },
      { cancelRefetch: false },
    )
    return
  }
  if (!renuevaLaLista(error)) return
  void queryClient.invalidateQueries(
    { queryKey: clavePrefijoDeSesiones(claseId) },
    { cancelRefetch: false },
  )
}

export const useProgramarSesion = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveProgramarSesion(claseId),
    mutationFn: (cuerpo: ProgramarSesion) =>
      api(rutaDeLasSesiones(claseId), {
        method: "POST",
        body: cuerpo,
        schema: sesionEnVivoRespuestaSchema,
      }),
    onSuccess: () => marcarViejasLasListas(queryClient, claseId),
    onError: (error) => renovarTrasError(queryClient, claseId, error),
  })
}

export const useEditarSesion = (claseId: string, sesionEnVivoId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveEditarSesion(sesionEnVivoId),
    mutationFn: (cuerpo: EditarSesion) =>
      api(rutaDeLaSesion(claseId, sesionEnVivoId), {
        method: "PUT",
        body: cuerpo,
        schema: sesionEnVivoRespuestaSchema,
      }),
    onSuccess: () => marcarViejasLasListas(queryClient, claseId),
    onError: (error) => renovarTrasError(queryClient, claseId, error),
  })
}

// El 204 no trae cuerpo: se acepta cualquiera.
const SIN_CUERPO = { parse: (): null => null }

export const useCancelarSesion = (claseId: string, sesionEnVivoId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveCancelarSesion(sesionEnVivoId),
    mutationFn: () =>
      api(rutaDeLaSesion(claseId, sesionEnVivoId), { method: "DELETE", schema: SIN_CUERPO }),
    onSuccess: () => marcarViejasLasListas(queryClient, claseId),
    onError: (error) => renovarTrasError(queryClient, claseId, error),
  })
}

// Ronda 2 de 01f (T-15 y T-16): si la clase está **ahora** en solo lectura, leído de la caché del detalle
// de la clase (la misma consulta de la que ClaseLayout saca el contexto de solo lectura). Se llama al
// llegar la respuesta de una acción, no al empezar, y funciona aunque la página ya se haya desmontado.
export const useClaseEnSoloLecturaAhora = (claseId: string) => {
  const queryClient = useQueryClient()
  return () => {
    const archivadaEn = queryClient.getQueryData<ClaseRespuesta>(claveClaseDetalle(claseId))?.clase
      .archivadaEn
    return archivadaEn !== undefined && archivadaEn !== null
  }
}

// O-24: si programar sigue en vuelo en esa clase, aunque lo haya lanzado un formulario que ya se
// desmontó. `enVuelo` pinta la espera; `sigueEnVuelo` se lee en el manejador, sin esperar otro render.
export const useProgramacionEnVuelo = (claseId: string) => {
  const queryClient = useQueryClient()
  const mutationKey = claveProgramarSesion(claseId)
  const enVuelo = useIsMutating({ mutationKey, exact: true }) > 0
  const sigueEnVuelo = () => queryClient.isMutating({ mutationKey, exact: true }) > 0
  return { enVuelo, sigueEnVuelo }
}

// §E6.B.2, "Flujo", punto 6: tras la entrada (de «Entrar», «Iniciar» o «Iniciar ahora»). Como
// moderador, la clase en vivo pasa a abierta y pierde «Editar» y «Cancelar clase»: la lista se marca
// vieja. Si falla, el detalle ante CLASE_ARCHIVADA y la lista ante SESION_NO_ENCONTRADA.
export const useRenovarTrasLaEntrada = (claseId: string) => {
  const queryClient = useQueryClient()
  const alEntrarComoModerador = () => {
    void queryClient.invalidateQueries(
      { queryKey: clavePrefijoDeSesiones(claseId) },
      { cancelRefetch: false },
    )
  }
  const alFallarLaEntrada = (error: unknown) => {
    if (esClaseArchivada(error) || tieneCodigo(error, "SESION_NO_ENCONTRADA")) {
      renovarTrasError(queryClient, claseId, error)
    }
  }
  return { alEntrarComoModerador, alFallarLaEntrada }
}

// §E6.B.5 (T-17, K-01): un aviso por cada fallo nuevo de una recarga o de un «Ver más» que conserva la
// lista (la red o el servidor, con datos). Uno solo aunque fallen las dos listas en el mismo render, y
// con un solo id de sonner si fallan en renders distintos. Montar con un fallo ya ocurrido no avisa; con
// otra clase, empieza de cero.
export const useAvisoDeRecargaFallidaDeSesiones = (
  proximas: ConsultaDeSesiones,
  anteriores: ConsultaDeSesiones,
  claseId: string,
) => {
  const vistos = useRef({
    claseId,
    proximas: proximas.errorUpdateCount,
    anteriores: anteriores.errorUpdateCount,
  })
  const conservaConFallo = (consulta: ConsultaDeSesiones) =>
    consulta.isError &&
    estadoDeLaListaDeSesiones(consulta) === "datos" &&
    esFalloDeRedOServidor(consulta.error)
  const proximasConservada = conservaConFallo(proximas)
  const anterioresConservada = conservaConFallo(anteriores)
  useEffect(() => {
    const previos = vistos.current
    vistos.current = {
      claseId,
      proximas: proximas.errorUpdateCount,
      anteriores: anteriores.errorUpdateCount,
    }
    if (previos.claseId !== claseId) return
    const nuevoEnProximas = previos.proximas !== proximas.errorUpdateCount && proximasConservada
    const nuevoEnAnteriores =
      previos.anteriores !== anteriores.errorUpdateCount && anterioresConservada
    if (!nuevoEnProximas && !nuevoEnAnteriores) return
    toast.error(TEXTOS_EN_VIVO.recargaFallida, { id: ID_DEL_AVISO_DE_RECARGA })
  }, [
    claseId,
    proximas.errorUpdateCount,
    anteriores.errorUpdateCount,
    proximasConservada,
    anterioresConservada,
  ])
}

// §E6.B.4 (6): qué fila y qué control de una lista tenían el foco. focusin lo marca al entrar a un
// control de una fila (y lo borra al ir a otro lado); un focusout sin destino con el control aún en el
// documento (un clic en blanco) lo borra; al cambiar de pestaña o de aplicación se conserva (el mismo
// criterio que useFilaEnFoco de features/clases).
const useControlEnFoco = (listaRef: RefObject<HTMLElement | null>) => {
  const enFoco = useRef<{ id: string; control: ControlDeLaFila | null } | null>(null)
  const ventanaConFoco = useRef(true)
  useEffect(() => {
    const alEntrar = (evento: FocusEvent) => {
      const destino = evento.target
      const lista = listaRef.current
      if (!(destino instanceof Element) || lista === null || !lista.contains(destino)) {
        enFoco.current = null
        return
      }
      const fila = destino.closest("[data-sesion-id]")
      const id = fila?.getAttribute("data-sesion-id") ?? null
      const control = destino.closest("[data-control]")?.getAttribute("data-control") ?? null
      enFoco.current =
        id === null ? null : { id, control: control === null ? null : (control as ControlDeLaFila) }
    }
    const alSalir = (evento: FocusEvent) => {
      const objetivo = evento.target
      if (evento.relatedTarget !== null || !(objetivo instanceof Element)) return
      setTimeout(() => {
        if (!objetivo.isConnected || !ventanaConFoco.current || !document.hasFocus()) return
        enFoco.current = null
      }, 0)
    }
    const alPerderLaVentana = () => {
      ventanaConFoco.current = false
    }
    const alRecuperarLaVentana = () => {
      ventanaConFoco.current = true
    }
    const alCambiarLaVisibilidad = () => {
      ventanaConFoco.current = !document.hidden
    }
    document.addEventListener("focusin", alEntrar)
    document.addEventListener("focusout", alSalir)
    document.addEventListener("visibilitychange", alCambiarLaVisibilidad)
    window.addEventListener("blur", alPerderLaVentana)
    window.addEventListener("focus", alRecuperarLaVentana)
    return () => {
      document.removeEventListener("focusin", alEntrar)
      document.removeEventListener("focusout", alSalir)
      document.removeEventListener("visibilitychange", alCambiarLaVisibilidad)
      window.removeEventListener("blur", alPerderLaVentana)
      window.removeEventListener("focus", alRecuperarLaVentana)
    }
  }, [listaRef])
  return enFoco
}

const enfocarEn = (raiz: HTMLElement | null, selector: string): boolean => {
  const elemento = raiz?.querySelector<HTMLElement>(selector) ?? null
  elemento?.focus()
  return elemento !== null
}

const selectorDeLaFila = (id: string) => `[data-sesion-id="${id}"]`

const selectorDelControl = (id: string, control: ControlDeLaFila) =>
  `${selectorDeLaFila(id)} [data-control="${control}"] button`

// §E6.B.4 (6) y §E6.B.5 (DESIGN.md §7.14 y §7.35): el foco de una lista cuando desaparece el control que
// lo tenía, decidido después de cada render, nunca en el onSuccess de una petición. Si la fila sigue (se
// abrió y perdió «Editar» y «Cancelar clase», o se cerró su formulario o su confirmación), a su «Iniciar»
// o «Entrar» y, si no lo tiene, al h3. Si la fila salió, al mismo control de la vecina, a la vecina o al
// h3. Si la lista se reemplazó por su error, al h3. Con la clase en solo lectura no lo mueve: ClaseLayout
// lo lleva al h1 (§7.32), también con lo que llega después. `pedirFoco` deja pedido un control de una
// fila para después del render (por ejemplo, «Editar» al cerrar su formulario).
export const useFocoDeLaLista = (
  listaRef: RefObject<HTMLElement | null>,
  encabezadoRef: RefObject<HTMLElement | null>,
  ids: readonly string[] | undefined,
  soloLectura: boolean,
) => {
  const enFocoRef = useControlEnFoco(listaRef)
  const idsPrevios = useRef<readonly string[] | undefined>(undefined)
  const pedido = useRef<{ id: string; control: ControlDeLaFila } | null>(null)

  useEffect(() => {
    const previos = idsPrevios.current
    idsPrevios.current = ids
    const lista = listaRef.current
    const pendiente = pedido.current
    pedido.current = null
    if (soloLectura) return
    if (
      pendiente !== null &&
      enfocarEn(lista, selectorDelControl(pendiente.id, pendiente.control))
    ) {
      return
    }
    const marca = enFocoRef.current
    if (marca === null || !focoPerdido(document)) return
    enFocoRef.current = null
    if (ids === undefined) {
      encabezadoRef.current?.focus()
      return
    }
    if (ids.includes(marca.id)) {
      if (enfocarEn(lista, selectorDelControl(marca.id, "entrar"))) return
      encabezadoRef.current?.focus()
      return
    }
    const vecina = vecinaDeLaFila(previos, ids, marca.id)
    if (vecina === undefined) {
      encabezadoRef.current?.focus()
      return
    }
    if (marca.control !== null && enfocarEn(lista, selectorDelControl(vecina, marca.control)))
      return
    if (enfocarEn(lista, selectorDeLaFila(vecina))) return
    encabezadoRef.current?.focus()
  })

  const pedirFoco = (id: string, control: ControlDeLaFila) => {
    pedido.current = { id, control }
  }
  return pedirFoco
}

// ---------- ENVIVO-01h: las salas del administrador (§E8.1, §E8.3) ----------

// Las dos listas de salas («Próximas salas» y «Salas anteriores»), de 20 en 20, con cursor con posición.
export const useSalas = (momento: MomentoDeSesiones) =>
  useInfiniteQuery({
    queryKey: claveSalas(momento),
    queryFn: ({ pageParam, signal }) =>
      api(rutaDeLasSalas(momento, pageParam), { schema: listaDeSalasRespuestaSchema, signal }),
    initialPageParam: null as CursorDeSesiones | null,
    getNextPageParam: (ultima) => paginaSiguiente(ultima),
  })

// La sala que se edita: se lee cada vez que se abre la edición (staleTime 0).
export const useSala = (salaId: string) =>
  useQuery({
    queryKey: claveSala(salaId),
    queryFn: ({ signal }) => api(rutaDeLaSala(salaId), { schema: salaRespuestaSchema, signal }),
    staleTime: 0,
  })

// Las clases activas que se pueden invitar, de 20 en 20; se piden cada vez que se abre el formulario.
export const useClasesInvitables = () =>
  useInfiniteQuery({
    queryKey: CLAVE_CLASES_INVITABLES,
    queryFn: ({ pageParam, signal }) =>
      api(rutaDeClasesInvitables(pageParam), { schema: listaClasesAdminRespuestaSchema, signal }),
    initialPageParam: null as string | null,
    getNextPageParam: (ultima) => ultima.siguienteCursor ?? undefined,
    staleTime: 0,
  })

// La búsqueda de personas por un término ya buscado (null: no se pide nada).
export const usePersonasInvitables = (termino: string | null) =>
  useQuery({
    queryKey: clavePersonasInvitables(termino ?? ""),
    queryFn: ({ signal }) =>
      api(rutaDePersonasInvitables(termino ?? ""), {
        schema: listaUsuariosRespuestaSchema,
        signal,
      }),
    enabled: termino !== null,
    staleTime: 0,
  })

// §E8.3 (3): crear, guardar, borrar e «Iniciar» una sala cambian las dos listas y su detalle.
const marcarViejasLasSalas = (queryClient: QueryClient, salaId?: string) => {
  void queryClient.invalidateQueries({ queryKey: CLAVE_PREFIJO_DE_SALAS }, { cancelRefetch: false })
  if (salaId === undefined) return
  void queryClient.invalidateQueries(
    { queryKey: claveSala(salaId), exact: true },
    { cancelRefetch: false },
  )
}

const renovarLasSalasTrasError = (queryClient: QueryClient, error: unknown, salaId?: string) => {
  if (!renuevaLasSalas(error)) return
  marcarViejasLasSalas(queryClient, salaId)
}

export const useCrearSala = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: CLAVE_CREAR_SALA,
    mutationFn: (cuerpo: CrearSala) =>
      api(RUTA_DE_LAS_SALAS, { method: "POST", body: cuerpo, schema: salaRespuestaSchema }),
    onSuccess: () => marcarViejasLasSalas(queryClient),
  })
}

export const useEditarSala = (salaId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveEditarSala(salaId),
    mutationFn: (cuerpo: EditarSala) =>
      api(rutaDeLaSala(salaId), { method: "PUT", body: cuerpo, schema: salaRespuestaSchema }),
    onSuccess: () => marcarViejasLasSalas(queryClient, salaId),
    onError: (error) => renovarLasSalasTrasError(queryClient, error, salaId),
  })
}

export const useBorrarSala = (salaId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveBorrarSala(salaId),
    mutationFn: () => api(rutaDeLaSala(salaId), { method: "DELETE", schema: SIN_CUERPO }),
    onSuccess: () => marcarViejasLasSalas(queryClient, salaId),
    onError: (error) => renovarLasSalasTrasError(queryClient, error, salaId),
  })
}

// O-24: si crear una sala sigue en vuelo, aunque la haya lanzado un formulario que ya se desmontó.
export const useCreacionDeSalaEnVuelo = () => {
  const queryClient = useQueryClient()
  const enVuelo = useIsMutating({ mutationKey: CLAVE_CREAR_SALA, exact: true }) > 0
  const sigueEnVuelo = () =>
    queryClient.isMutating({ mutationKey: CLAVE_CREAR_SALA, exact: true }) > 0
  return { enVuelo, sigueEnVuelo }
}

// «Iniciar» una sala: con éxito, la sala pasa a abierta (pierde «Editar» y «Borrar sala»); si ya no
// existe, también se renuevan las listas.
export const useRenovarTrasEntrarALaSala = (salaId: string) => {
  const queryClient = useQueryClient()
  const alEntrar = () => marcarViejasLasSalas(queryClient, salaId)
  const alFallar = (error: unknown) => {
    if (tieneCodigo(error, "SESION_NO_ENCONTRADA")) marcarViejasLasSalas(queryClient, salaId)
  }
  return { alEntrar, alFallar }
}

// §E8.4 (S-11): un aviso por cada fallo nuevo de una recarga o de un «Ver más» que conserva una lista de
// salas (red o servidor, con datos); uno solo si fallan las dos en el mismo render y el mismo id de
// sonner si fallan en renders distintos. Montar con un fallo ya ocurrido no avisa.
export const useAvisoDeRecargaFallidaDeSalas = (
  proximas: ConsultaDeSalas,
  anteriores: ConsultaDeSalas,
) => {
  const vistos = useRef({
    proximas: proximas.errorUpdateCount,
    anteriores: anteriores.errorUpdateCount,
  })
  const conservaConFallo = (consulta: ConsultaDeSalas) =>
    consulta.isError &&
    estadoDeLaListaDeSesiones(consulta) === "datos" &&
    esFalloDeRedOServidor(consulta.error)
  const proximasConservada = conservaConFallo(proximas)
  const anterioresConservada = conservaConFallo(anteriores)
  useEffect(() => {
    const previos = vistos.current
    vistos.current = {
      proximas: proximas.errorUpdateCount,
      anteriores: anteriores.errorUpdateCount,
    }
    const nuevoEnProximas = previos.proximas !== proximas.errorUpdateCount && proximasConservada
    const nuevoEnAnteriores =
      previos.anteriores !== anteriores.errorUpdateCount && anterioresConservada
    if (!nuevoEnProximas && !nuevoEnAnteriores) return
    toast.error(TEXTOS_SALAS.recargaFallida, { id: ID_DEL_AVISO_DE_RECARGA_DE_SALAS })
  }, [
    proximas.errorUpdateCount,
    anteriores.errorUpdateCount,
    proximasConservada,
    anterioresConservada,
  ])
}

// §E8.4 (S-19): «Cargar más clases» que falla por la red o el servidor con clases a la vista las
// conserva y avisa una vez por fallo. Montar con un fallo ya ocurrido no avisa.
export const useAvisoDeClasesSinCargar = (errorUpdateCount: number, conserva: boolean) => {
  const vistos = useRef(errorUpdateCount)
  useEffect(() => {
    if (vistos.current === errorUpdateCount) return
    vistos.current = errorUpdateCount
    if (!conserva) return
    toast.error(TEXTOS_SALAS.clasesSinCargar, { id: ID_DEL_AVISO_DE_CLASES_INVITABLES })
  }, [errorUpdateCount, conserva])
}
