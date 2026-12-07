import {
  listaClasesAdminRespuestaSchema,
  listaDeGrabacionesAdminRespuestaSchema,
  listaDeSalasRespuestaSchema,
  listaDeSesionesRespuestaSchema,
  listaDeVinculosRespuestaSchema,
  listaUsuariosRespuestaSchema,
  salaRespuestaSchema,
  serieProgramadaRespuestaSchema,
  sesionEnVivoRespuestaSchema,
  siguientesCanceladasRespuestaSchema,
  siguientesEditadasRespuestaSchema,
  vinculoRespuestaSchema,
} from "@campus/shared"
import {
  useInfiniteQuery,
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"
import { useCallback, useEffect, useRef, type RefObject } from "react"
import { toast } from "sonner"

import { esClaseArchivada } from "@/components/clase/lib"
import { focoPerdido } from "@/components/foco/lib"
import { api } from "@/services/apiClient"
import { claveClaseDetalle } from "@/services/clasesService"
import {
  CLAVE_CLASES_INVITABLES,
  CLAVE_CLASES_PARA_VINCULAR,
  CLAVE_CREAR_SALA,
  CLAVE_PREFIJO_DE_GRABACIONES,
  CLAVE_PREFIJO_DE_SALAS,
  CLAVE_PROXIMAS,
  CLAVE_VINCULAR,
  CLAVE_VINCULOS,
  claveBorrarGrabacion,
  claveBorrarSala,
  claveCancelarSesion,
  claveCancelarSiguientes,
  claveEditarSala,
  claveEditarSesion,
  claveEditarSiguientes,
  claveGrabacionesAdmin,
  clavePrefijoDeSesiones,
  clavePersonasInvitables,
  claveProgramarSerie,
  claveProgramarSesion,
  claveQuitarVinculo,
  claveSala,
  claveSalas,
  claveSesiones,
} from "@/services/envivoService"

import {
  CAMPOS_DE_CURSOR_DE_GRABACIONES,
  ID_DEL_AVISO_DE_CLASES_INVITABLES,
  ID_DEL_AVISO_DE_RECARGA,
  ID_DEL_AVISO_DE_RECARGA_DE_GRABACIONES,
  ID_DEL_AVISO_DE_RECARGA_DE_SALAS,
  ID_DEL_AVISO_DE_RECARGA_DE_VINCULOS,
  RUTA_DE_LAS_SALAS,
  TEXTOS_EN_VIVO,
  TEXTOS_GRABACIONES_ADMIN,
  TEXTOS_SALAS,
  TEXTOS_VINCULOS,
} from "./data"
import {
  esFalloDeRedOServidor,
  estadoDeLaListaAdmin,
  estadoDeLaListaDeSesiones,
  grabacionQueYaNoExiste,
  paginaSiguiente,
  paginaSiguienteDeGrabacionesAdmin,
  renuevaLaLista,
  renuevaLaListaPorLaSerie,
  renuevaLasOpciones,
  renuevaLasSalas,
  renuevaLosVinculos,
  rutaDeBorrarGrabacion,
  rutaDeClasesInvitables,
  rutaDeClasesParaVincular,
  rutaDeLasGrabacionesAdmin,
  rutaDeLosVinculos,
  rutaDelVinculo,
  rutaDeLaListaDeSesiones,
  rutaDeLaSala,
  rutaDeLasSalas,
  rutaDeLaSesion,
  rutaDeLasSeries,
  rutaDeLasSesiones,
  rutaDeLasSiguientes,
  rutaDePersonasInvitables,
  tieneCodigo,
  vecinaDeLaFila,
  vinculoQueYaNoEsta,
} from "./lib"
import type {
  AntiguedadDeGrabaciones,
  ClaseRespuesta,
  ConsultaDeClasesParaVincular,
  ConsultaDeGrabacionesAdmin,
  ConsultaDeSalas,
  ConsultaDeVinculos,
  ConsultaDeSesiones,
  ControlDeLaFila,
  CrearSala,
  CursorDeGrabacionesAdmin,
  CursorDeSesiones,
  EditarSala,
  EditarSesion,
  EditarSiguientes,
  MomentoDeSesiones,
  ProgramarSerie,
  ProgramarSesion,
  ValoresDelFormularioDeVinculo,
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
// M-20 (§E10.V): una función estable, para que el efecto del desmontaje del formulario dependa de ella sin
// correr en cada render; sigue leyendo la caché en el momento en que se llama.
export const useClaseEnSoloLecturaAhora = (claseId: string) => {
  const queryClient = useQueryClient()
  return useCallback(() => {
    const archivadaEn = queryClient.getQueryData<ClaseRespuesta>(claveClaseDetalle(claseId))?.clase
      .archivadaEn
    return archivadaEn !== undefined && archivadaEn !== null
  }, [queryClient, claseId])
}

// O-24: si programar sigue en vuelo en esa clase, aunque lo haya lanzado un formulario que ya se
// desmontó. `enVuelo` pinta la espera; `sigueEnVuelo` se lee en el manejador, sin esperar otro render.
// ENVIVO-01jb (§E10.7): mira las dos claves de programar (una sola o una serie), así que «Programar» no
// envía dos veces aunque cambie «Repetir» con una petición en vuelo.
export const useProgramacionEnVuelo = (claseId: string) => {
  const queryClient = useQueryClient()
  const deUna = claveProgramarSesion(claseId)
  const deLaSerie = claveProgramarSerie(claseId)
  const unaEnVuelo = useIsMutating({ mutationKey: deUna, exact: true })
  const serieEnVuelo = useIsMutating({ mutationKey: deLaSerie, exact: true })
  const enVuelo = unaEnVuelo + serieEnVuelo > 0
  const sigueEnVuelo = () =>
    queryClient.isMutating({ mutationKey: deUna, exact: true }) +
      queryClient.isMutating({ mutationKey: deLaSerie, exact: true }) >
    0
  return { enVuelo, sigueEnVuelo }
}

// ---------- ENVIVO-01jb: las series (§E10.7) ----------

// Ante 409 CLASE_ARCHIVADA, el detalle de la clase; ante un código que dice que la clase en vivo o su
// serie ya no están como la fila las muestra, la lista de la clase; ante un fallo de la red o del
// servidor, las listas y «Próximas» (la serie pudo guardarse y la respuesta perderse: la recarga lo
// muestra antes de que la persona repita).
const renovarTrasErrorDeLaSerie = (queryClient: QueryClient, claseId: string, error: unknown) => {
  if (esClaseArchivada(error)) {
    void queryClient.invalidateQueries(
      { queryKey: claveClaseDetalle(claseId), exact: true },
      { cancelRefetch: false },
    )
    return
  }
  if (esFalloDeRedOServidor(error)) {
    marcarViejasLasListas(queryClient, claseId)
    return
  }
  if (!renuevaLaListaPorLaSerie(error)) return
  void queryClient.invalidateQueries(
    { queryKey: clavePrefijoDeSesiones(claseId) },
    { cancelRefetch: false },
  )
}

export const useProgramarSerie = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveProgramarSerie(claseId),
    mutationFn: (cuerpo: ProgramarSerie) =>
      api(rutaDeLasSeries(claseId), {
        method: "POST",
        body: cuerpo,
        schema: serieProgramadaRespuestaSchema,
      }),
    onSuccess: () => marcarViejasLasListas(queryClient, claseId),
    onError: (error) => renovarTrasErrorDeLaSerie(queryClient, claseId, error),
  })
}

export const useEditarSiguientes = (claseId: string, sesionEnVivoId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveEditarSiguientes(sesionEnVivoId),
    mutationFn: (cuerpo: EditarSiguientes) =>
      api(rutaDeLasSiguientes(claseId, sesionEnVivoId), {
        method: "PUT",
        body: cuerpo,
        schema: siguientesEditadasRespuestaSchema,
      }),
    onSuccess: () => marcarViejasLasListas(queryClient, claseId),
    onError: (error) => renovarTrasErrorDeLaSerie(queryClient, claseId, error),
  })
}

export const useCancelarSiguientes = (claseId: string, sesionEnVivoId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveCancelarSiguientes(sesionEnVivoId),
    mutationFn: () =>
      api(rutaDeLasSiguientes(claseId, sesionEnVivoId), {
        method: "DELETE",
        schema: siguientesCanceladasRespuestaSchema,
      }),
    onSuccess: () => marcarViejasLasListas(queryClient, claseId),
    onError: (error) => renovarTrasErrorDeLaSerie(queryClient, claseId, error),
  })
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
// o «Entrar»; si no lo tiene, a lo primero de su formulario o su confirmación abiertos (T-57, por
// ejemplo, cuando desaparece el alcance), y si no, al h3. Si la fila salió, al mismo control de la vecina, a la vecina o al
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
      // T-57: con su formulario o su confirmación abiertos, a lo primero de lo abierto.
      if (enfocarEn(lista, `${selectorDeLaFila(marca.id)} [data-foco-de-lo-abierto]`)) return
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

// ---------- ENVIVO-01i: las grabaciones y los vínculos del administrador (§E-01i.1 a §E-01i.3) ----------

// Todas las grabaciones de la plataforma, de 20 en 20, con los dos cursores de la última fila. Cada
// antigüedad es su propia consulta.
export const useGrabacionesAdmin = (antiguedad: AntiguedadDeGrabaciones) =>
  useInfiniteQuery({
    queryKey: claveGrabacionesAdmin(antiguedad),
    queryFn: ({ pageParam, signal }) =>
      api(rutaDeLasGrabacionesAdmin(antiguedad, pageParam), {
        schema: listaDeGrabacionesAdminRespuestaSchema,
        signal,
      }),
    initialPageParam: null as CursorDeGrabacionesAdmin | null,
    getNextPageParam: (ultima) => paginaSiguienteDeGrabacionesAdmin(ultima),
  })

// §E-01i.2: la lápida sale de todas las listas de grabaciones (las del administrador y las de cada
// clase en la caché).
const marcarViejasLasGrabaciones = (queryClient: QueryClient) => {
  void queryClient.invalidateQueries(
    { queryKey: CLAVE_PREFIJO_DE_GRABACIONES },
    { cancelRefetch: false },
  )
}

export const useBorrarGrabacion = (grabacionId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveBorrarGrabacion(grabacionId),
    mutationFn: () =>
      api(rutaDeBorrarGrabacion(grabacionId), { method: "DELETE", schema: SIN_CUERPO }),
    onSuccess: () => marcarViejasLasGrabaciones(queryClient),
    onError: (error) => {
      if (grabacionQueYaNoExiste(error)) marcarViejasLasGrabaciones(queryClient)
    },
  })
}

// Los vínculos, de 100 en 100 (DH-50 (a): la vista los ordena por nombre).
export const useVinculos = () =>
  useInfiniteQuery({
    queryKey: CLAVE_VINCULOS,
    queryFn: ({ pageParam, signal }) =>
      api(rutaDeLosVinculos(pageParam), { schema: listaDeVinculosRespuestaSchema, signal }),
    initialPageParam: null as string | null,
    getNextPageParam: (ultima) => ultima.siguienteCursor ?? undefined,
  })

// Las clases activas que se pueden vincular, de 100 en 100; se piden cada vez que se abre la vista.
export const useClasesParaVincular = () =>
  useInfiniteQuery({
    queryKey: CLAVE_CLASES_PARA_VINCULAR,
    queryFn: ({ pageParam, signal }) =>
      api(rutaDeClasesParaVincular(pageParam), {
        schema: listaClasesAdminRespuestaSchema,
        signal,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (ultima) => ultima.siguienteCursor ?? undefined,
    staleTime: 0,
  })

const marcarViejosLosVinculos = (queryClient: QueryClient) => {
  void queryClient.invalidateQueries({ queryKey: CLAVE_VINCULOS }, { cancelRefetch: false })
}

// §E-01i.2: vincular cambia la tabla y las grabaciones que muestra la clase que recibe (y «Se ve en»);
// sus errores renuevan lo que ya no es como la persona lo vio.
export const useVincular = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: CLAVE_VINCULAR,
    mutationFn: ({ claseId, origenId }: ValoresDelFormularioDeVinculo) =>
      api(rutaDelVinculo(claseId), {
        method: "PUT",
        body: { origenId },
        schema: vinculoRespuestaSchema,
      }),
    onSuccess: () => {
      marcarViejosLosVinculos(queryClient)
      marcarViejasLasGrabaciones(queryClient)
    },
    onError: (error) => {
      if (renuevaLasOpciones(error)) {
        void queryClient.invalidateQueries(
          { queryKey: CLAVE_CLASES_PARA_VINCULAR },
          { cancelRefetch: false },
        )
      }
      if (renuevaLosVinculos(error)) marcarViejosLosVinculos(queryClient)
    },
  })
}

// Quitar conserva lo recibido (DH-12 (a)): solo cambia la tabla.
export const useQuitarVinculo = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveQuitarVinculo(claseId),
    mutationFn: () => api(rutaDelVinculo(claseId), { method: "DELETE", schema: SIN_CUERPO }),
    onSuccess: () => marcarViejosLosVinculos(queryClient),
    onError: (error) => {
      if (vinculoQueYaNoEsta(error)) marcarViejosLosVinculos(queryClient)
    },
  })
}

// §E-01i.3: un aviso (EI-12) por cada fallo nuevo de una recarga o de «Ver más» que conserva la lista de
// grabaciones (la red o el servidor, con filas). Montar, o cambiar de antigüedad, con un fallo ya
// ocurrido no avisa.
export const useAvisoDeRecargaFallidaDeGrabaciones = (
  grabaciones: ConsultaDeGrabacionesAdmin,
  antiguedad: AntiguedadDeGrabaciones,
) => {
  const vistos = useRef({ antiguedad, errores: grabaciones.errorUpdateCount })
  const conservada =
    grabaciones.isError &&
    estadoDeLaListaAdmin(grabaciones, CAMPOS_DE_CURSOR_DE_GRABACIONES) === "datos" &&
    esFalloDeRedOServidor(grabaciones.error)
  useEffect(() => {
    const previos = vistos.current
    vistos.current = { antiguedad, errores: grabaciones.errorUpdateCount }
    if (previos.antiguedad !== antiguedad) return
    if (previos.errores === grabaciones.errorUpdateCount || !conservada) return
    toast.error(TEXTOS_GRABACIONES_ADMIN.recargaFallida, {
      id: ID_DEL_AVISO_DE_RECARGA_DE_GRABACIONES,
    })
  }, [antiguedad, grabaciones.errorUpdateCount, conservada])
}

// §E-01i.3: un solo aviso por vista (un id de sonner) por cada fallo nuevo de las dos lecturas de
// «Clases vinculadas» que se conservan. El texto sale del estado de las dos al llegar el fallo, no de
// cuál llegó: EI-29 (la segunda oración) mientras la tabla esté en su fallo conservado; si no, S-19 (las
// clases, también «Cargar más clases», con opciones a la vista). Así EI-29 queda arriba de S-19 en
// cualquier orden de llegada (T-49): un fallo de las clases que llega después del de la tabla vuelve a
// decir EI-29. Montar con un fallo ya ocurrido no avisa.
export const useAvisoDeRecargaFallidaDeVinculos = (
  vinculos: ConsultaDeVinculos,
  clases: ConsultaDeClasesParaVincular,
) => {
  const vistos = useRef({ vinculos: vinculos.errorUpdateCount, clases: clases.errorUpdateCount })
  const conservaConFallo = (consulta: { data: unknown; isError: boolean; error: unknown }) =>
    consulta.isError &&
    estadoDeLaListaAdmin(consulta, []) === "datos" &&
    esFalloDeRedOServidor(consulta.error)
  const vinculosConservados = conservaConFallo(vinculos)
  const clasesConservadas = conservaConFallo(clases)
  useEffect(() => {
    const previos = vistos.current
    vistos.current = { vinculos: vinculos.errorUpdateCount, clases: clases.errorUpdateCount }
    const nuevoEnVinculos = previos.vinculos !== vinculos.errorUpdateCount && vinculosConservados
    const nuevoEnClases = previos.clases !== clases.errorUpdateCount && clasesConservadas
    if (!nuevoEnVinculos && !nuevoEnClases) return
    const texto = vinculosConservados
      ? TEXTOS_VINCULOS.recargaFallida
      : TEXTOS_VINCULOS.clasesSinCargar
    toast.error(texto, { id: ID_DEL_AVISO_DE_RECARGA_DE_VINCULOS })
  }, [vinculos.errorUpdateCount, clases.errorUpdateCount, vinculosConservados, clasesConservadas])
}

// §E-01i.3 (foco): el foco al cerrar el diálogo de borrar una grabación, decidido después del render.
// Si la fila sigue, a su «Borrar»; si salió (se borró, ya no existía o una recarga la quitó con el
// diálogo abierto), al «Borrar» de la vecina, a la vecina o al h2. La vecina sale de la última lista de
// ids que tenía a la grabación del diálogo.
export const useFocoAlCerrarElDialogo = (
  listaRef: RefObject<HTMLElement | null>,
  encabezadoRef: RefObject<HTMLElement | null>,
  ids: readonly string[] | undefined,
) => {
  const abierta = useRef<string | null>(null)
  const conLaGrabacion = useRef<readonly string[] | undefined>(undefined)
  const pendiente = useRef<string | null>(null)

  useEffect(() => {
    const id = abierta.current
    if (id !== null && ids?.includes(id) === true) conLaGrabacion.current = ids
    const cerrada = pendiente.current
    pendiente.current = null
    if (cerrada === null) return
    const lista = listaRef.current
    if (ids?.includes(cerrada) === true) {
      if (enfocarEn(lista, selectorDelControl(cerrada, "cancelar"))) return
      encabezadoRef.current?.focus()
      return
    }
    const vecina =
      ids === undefined ? undefined : vecinaDeLaFila(conLaGrabacion.current, ids, cerrada)
    if (vecina === undefined) {
      encabezadoRef.current?.focus()
      return
    }
    if (enfocarEn(lista, selectorDelControl(vecina, "cancelar"))) return
    if (enfocarEn(lista, selectorDeLaFila(vecina))) return
    encabezadoRef.current?.focus()
  })

  const alAbrir = (id: string) => {
    abierta.current = id
    conLaGrabacion.current = ids
  }
  const alCerrar = (id: string) => {
    abierta.current = null
    pendiente.current = id
  }
  return { alAbrir, alCerrar }
}
