import {
  CONFIRMAR_BORRADO_DE_CLASE,
  agregarAlumnoRespuestaSchema,
  candidatosMaestroRespuestaSchema,
  candidatosRespuestaSchema,
  claseRespuestaSchema,
  codigoClaseRespuestaSchema,
  comentarioRespuestaSchema,
  conteoDeBorradoRespuestaSchema,
  dudaRespuestaSchema,
  listaAlumnosRespuestaSchema,
  listaClasesAdminRespuestaSchema,
  listaClasesAnterioresRespuestaSchema,
  listaClasesImpartidasRespuestaSchema,
  listaClasesInscritasRespuestaSchema,
  listaComentariosRespuestaSchema,
  listaCategoriasRespuestaSchema,
  listaDudasRespuestaSchema,
  listaDeGrabacionesDeClaseRespuestaSchema,
  listaForosRespuestaSchema,
  listaPublicacionesRespuestaSchema,
  listaRecursosRespuestaSchema,
  listaTemasRespuestaSchema,
  listaTrabajoRespuestaSchema,
  maestrosDeClaseRespuestaSchema,
  moverElementoRespuestaSchema,
  personasRespuestaSchema,
  publicacionRespuestaSchema,
  recursoRespuestaSchema,
  reproduccionDeGrabacionRespuestaSchema,
  sinContenidoSchema,
  temaRespuestaSchema,
  unirseRespuestaSchema,
  type CrearClaseAdmin,
  type BloqueDeRecurso,
  type CrearComentario,
  type CrearDuda,
  type CrearRespuesta,
  type CrearTema,
  type ListaClasesAnterioresRespuesta,
  type ListaDudasRespuesta,
  type ListaTemasRespuesta,
  type ReemplazarCategorias,
  type SeccionDeTemas,
  type Unirse,
  proximasRespuestaSchema,
} from "@campus/shared"
import {
  hashKey,
  useInfiniteQuery,
  useIsMutating,
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type Query,
  type QueryClient,
  type QueryKey,
} from "@tanstack/react-query"
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react"
import { useLocation } from "react-router"
import { toast } from "sonner"

import { useMontado } from "@/components/clase/hooks"
import { esClaseArchivada } from "@/components/clase/lib"
import { useFocoAlPerderseElControl } from "@/components/foco/hooks"
import { vaHaciaGrabaciones } from "@/lib/ruta-de-clase"
import { consultaMe } from "@/services/sesionService"
import { api, esApiError } from "@/services/apiClient"
import { clavePrefijoDeCalificaciones } from "@/services/calificacionesService"
import {
  CLAVE_PREFIJO_EN_VIVO,
  CLAVE_PROXIMAS,
  CLAVE_REPRODUCCION_DE_GRABACION,
  claveGrabacionesDeClase,
  clavePrefijoDeSesiones,
} from "@/services/envivoService"
import {
  claveCategorias,
  claveForo,
  claveListaDeForos,
  clavePrefijoDeForos,
  clavePrefijoDelTrabajo,
  claveTarea,
  claveTemas,
  claveTrabajo,
  consultaCategorias,
  consultaTemas,
} from "@/services/trabajoService"

import {
  EVENTOS_QUE_TERMINAN_LA_LLEGADA,
  CLAVE_CLASES_ADMIN,
  claveClasesAdmin,
  claveConteoDeBorrado,
  claveGestionDeClase,
  claveOrdenDeTemas,
  CLAVE_CLASES_IMPARTIDAS,
  CLAVE_CLASES_INSCRITAS,
  claveAlumnos,
  claveCandidatos,
  claveClaseDetalle,
  claveClasesAnteriores,
  claveCodigoDeClase,
  claveComentarios,
  claveDudas,
  claveRegenerarCodigo,
  claveMaestrosCandidatos,
  clavePrefijoDeRecursos,
  claveRecurso,
  claveRecursos,
  claveRespuestas,
  claveTemasDeLaSeccion,
  clavePersonas,
  clavePublicaciones,
  CODIGOS_QUE_RENUEVAN_LAS_CATEGORIAS,
  CODIGOS_QUE_RENUEVAN_LAS_DUDAS,
  CODIGOS_QUE_RENUEVAN_EL_RECURSO,
  CODIGOS_QUE_RENUEVAN_LOS_RECURSOS,
  CODIGOS_QUE_RENUEVAN_LOS_TEMAS,
  LIMITE_CANDIDATOS,
  LIMITE_CLASES,
  LIMITE_COMENTARIOS,
  LIMITE_DUDAS,
  LIMITE_FOROS,
  LIMITE_PAGINAS_RECURSOS,
  LIMITE_PAGINAS_TRABAJO,
  LIMITE_PERSONAS,
  LIMITE_PRIMERA_PAGINA_RECURSOS,
  LIMITE_PRIMERA_PAGINA_TRABAJO,
  LIMITE_PUBLICACIONES,
  LIMITE_RESPUESTAS,
  MENSAJES_ERROR_CLASES_GENERALES,
  MAXIMO_LECTURAS_DE_RECURSOS_EN_VUELO,
  MAXIMO_LECTURAS_DE_TRABAJO_EN_VUELO,
  TEXTOS_BORRAR_CLASE,
  TEXTOS_BUSCADOR_ALUMNOS,
  TEXTOS_CATEGORIAS,
  TEXTOS_CLASES_ADMIN,
  TEXTOS_CODIGO,
  TEXTOS_COMENTARIOS,
  TEXTOS_DUDAS,
  TEXTOS_DUPLICAR_CLASE,
  TEXTOS_FORMULARIO_CLASE,
  TEXTOS_FORMULARIO_PUBLICACION,
  TEXTOS_FORMULARIO_RECURSO,
  TEXTOS_MAESTROS_DE_CLASE,
  TEXTOS_MURO,
  TEXTOS_RECURSOS,
  TEXTOS_RESPUESTAS,
  TEXTOS_TABLA_ALUMNOS,
  TEXTOS_TEMAS,
  TIEMPO_FRESCO_DEL_MURO_MS,
} from "./data"
import {
  consultaDeClasesAdmin,
  consultaDeClasesAnteriores,
  conservaLaListaTrasLaPagina,
  crearLimiteDeConcurrencia,
  desplazamientoParaVer,
  erroresDeCategoriasDeApi,
  erroresDelTemaDeApi,
  erroresDeFormularioClases,
  erroresDeLaDudaDeApi,
  erroresDeLaPublicacionDeApi,
  erroresDeLaRespuestaDeApi,
  erroresDelRecursoDeApi,
  errorQueRedirigeElCliente,
  errorQuitaLaVista,
  esCambioDeLaClaseEnGestion,
  esClaseQueYaNoExiste,
  esDudaNoEncontrada,
  focoPerdido,
  listaTraeLaClase,
  medidaDelIndicador,
  mensajeDeErrorClases,
  opcionEnElPanel,
  ordenDeLasVariables,
  paginaSiguienteDeGrabaciones,
  siguienteCursorDeClasesAdmin,
  siguienteCursorDeClasesAnteriores,
  temasEnElOrdenDe,
  terminoDeBusquedaValido,
  tiempoFrescoDelMuro,
  renuevaLasGrabaciones,
  renuevaProximas,
  rutaDeLasGrabaciones,
} from "./lib"
import type {
  AccionDeFilaDeClase,
  CrearAnuncio,
  CrearRecurso,
  CursorDeClasesAdmin,
  CursorDeGrabaciones,
  EstadoDeClases,
  ConsultaConClave,
  FilaPendienteDeFoco,
  MedidaDelIndicadorDeLaClase,
  ModoDelRecurso,
  PaginaConCursor,
  PaginaConCursorYSenal,
  PaginaDeClasesAdmin,
  PaginaDeClasesAnteriores,
  PaginaDeGrabaciones,
  PosicionDelPanel,
  VariablesDeAlumno,
  VariablesDeBorrarClase,
  VariablesDeDuplicarClase,
  VariablesDeEditarClase,
  VariablesDeEditarRecurso,
  VariablesDeMaestro,
  VariablesDeMarcarDuda,
  VariablesDeMoverElemento,
  VariablesDeOrdenarTemas,
  VariablesDeRenombrarTema,
} from "./types"

// El saludo del bloque destacado depende solo de la sesión (§D-A5): se ve aunque falle la consulta
// de clases. select evita volver a pedir /me: reutiliza la caché de consultaMe.
export const useNombreDeSesion = () => useQuery({ ...consultaMe, select: (me) => me.nombre })

const conCursor = (limite: number, cursor?: string): string => {
  const parametros = new URLSearchParams({ limite: String(limite) })
  if (cursor !== undefined) parametros.set("cursor", cursor)
  return parametros.toString()
}

export const useClasesInscritas = () =>
  useInfiniteQuery({
    queryKey: CLAVE_CLASES_INSCRITAS,
    queryFn: ({ pageParam }: PaginaConCursor) =>
      api(`/api/clases/inscritas?${conCursor(LIMITE_CLASES, pageParam)}`, {
        schema: listaClasesInscritasRespuestaSchema,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (ultimaPagina) => ultimaPagina.siguienteCursor ?? undefined,
  })

export const useClasesImpartidas = () =>
  useInfiniteQuery({
    queryKey: CLAVE_CLASES_IMPARTIDAS,
    queryFn: ({ pageParam }: PaginaConCursor) =>
      api(`/api/clases/impartidas?${conCursor(LIMITE_CLASES, pageParam)}`, {
        schema: listaClasesImpartidasRespuestaSchema,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (ultimaPagina) => ultimaPagina.siguienteCursor ?? undefined,
  })

export const useClase = (claseId: string) =>
  useQuery({
    queryKey: claveClaseDetalle(claseId),
    queryFn: () => api(`/api/clases/${claseId}`, { schema: claseRespuestaSchema }),
    select: (respuesta) => respuesta.clase,
  })

// enabled: solo quien ve el código (maestro y admin, PR-A22e) lo pide; un estudiante nunca llega a
// pedirlo.
export const useCodigoDeClase = (claseId: string, enabled: boolean) =>
  useQuery({
    queryKey: claveCodigoDeClase(claseId),
    queryFn: () => api(`/api/clases/${claseId}/codigo`, { schema: codigoClaseRespuestaSchema }),
    select: (respuesta) => respuesta.codigo,
    enabled,
    staleTime: 0,
    gcTime: 0,
  })

// ADMIN-01d1 (§D-9, §D-R0 y Enmienda 3): una escritura o una lectura de la clase que recibe 409
// CLASE_ARCHIVADA marca viejo el detalle de esa clase (solo esa consulta, `exact`). Con ClaseLayout
// montado, el detalle se vuelve a pedir y aparece el aviso de archivada sin los controles de escritura;
// desmontado, queda viejo y se pide al volver a abrir la clase. No avisa ni reinicia nada: el aviso es
// el de quien recibió el error. Con `cancelRefetch: false`, una segunda llamada por el mismo error (el
// gancho de la mutación y la escucha de ClaseLayout) se une a la petición en vuelo en lugar de repetirla.
const marcarViejoElDetalleAnteClaseArchivada = (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
  error: unknown,
) => {
  if (!esClaseArchivada(error)) return
  void queryClient.invalidateQueries(
    { queryKey: claveClaseDetalle(claseId), exact: true },
    { cancelRefetch: false },
  )
}

// ADMIN-01d1 (§D-9, Enmienda 3, M-07): mientras ClaseLayout está montado, escucha las dos cachés del
// QueryClient y, ante cualquier consulta o mutación que termina en 409 CLASE_ARCHIVADA (la solicitud de
// subida o la descarga de components/adjuntos, el código de la clase, una escritura de cualquier módulo),
// marca viejo el detalle de la clase abierta. No crea ni quita entradas de las cachés. Se da de baja al
// desmontarse o al cambiar de clase.
export const useDetalleViejoAnteClaseArchivada = (claseId: string) => {
  const queryClient = useQueryClient()
  useEffect(() => {
    const dejarLasConsultas = queryClient.getQueryCache().subscribe((evento) => {
      if (evento.type !== "updated" || evento.action.type !== "error") return
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, evento.action.error)
    })
    const dejarLasMutaciones = queryClient.getMutationCache().subscribe((evento) => {
      if (evento.type !== "updated" || evento.action.type !== "error") return
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, evento.action.error)
    })
    return () => {
      dejarLasConsultas()
      dejarLasMutaciones()
    }
  }, [queryClient, claseId])
}

// ADMIN-01d1 (§D-9, DESIGN.md §7.14): si la clase pasa a archivada o deja de estarlo (`clave` cambia) y el
// control que tenía el foco desapareció con ello (un formulario, «Restaurar» del aviso), el foco va al
// título de la clase y nunca a <body>. useFocoAlPerderseElControl decide si el control se perdió y lleva
// el foco a la raíz de la clase; desde ahí pasa al título. Si la persona soltó el foco o lo tiene en otro
// control, no se mueve. M-01 (a) de la verificación de 01d1: la raíz es enfocable (`tabIndex={-1}`), así
// que un clic en un espacio en blanco de la clase deja ahí el foco; esa es la forma de soltarlo dentro de
// la clase, y tampoco se mueve. Para distinguirla de la raíz que acaba de enfocar el gancho, se mira dónde
// estaba el foco al pintarse el cambio, antes de que corra el efecto del gancho.
export const useFocoAlTituloDeLaClase = (
  raizRef: RefObject<HTMLElement | null>,
  tituloRef: RefObject<HTMLElement | null>,
  clave: string,
) => {
  const raizYaTeniaElFoco = useRef(false)
  useLayoutEffect(() => {
    raizYaTeniaElFoco.current =
      raizRef.current !== null && document.activeElement === raizRef.current
  }, [clave, raizRef])
  useFocoAlPerderseElControl(raizRef, clave)
  useEffect(() => {
    if (raizYaTeniaElFoco.current) return
    if (raizRef.current === null || document.activeElement !== raizRef.current) return
    tituloRef.current?.focus()
  }, [clave, raizRef, tituloRef])
}

// Invalida las listas propias del rol tras crear, editar o unirse: los inicios y el panel quedan
// al día sin recargar.
// T-02 (ronda 1 de 02c): los helpers devuelven la recarga que disparan. invalidateQueries se resuelve
// cuando las consultas activas terminan de volver a pedirse; un onSuccess que la espera mantiene la
// mutación pendiente (y su botón en `enEspera`) hasta que el dato que esconde la acción ya llegó.
const invalidarListasDeClases = async (queryClient: ReturnType<typeof useQueryClient>) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: CLAVE_CLASES_INSCRITAS }),
    queryClient.invalidateQueries({ queryKey: CLAVE_CLASES_IMPARTIDAS }),
  ])
}

// ADMIN-01d2 (§D-9, Enmienda 11): el gancho vive en components/clase/hooks.ts, que lo usan también los
// ganchos de features/tareas; se reexporta con su nombre para que ningún importador de este módulo cambie.
export { useMontado }

// §D-11, variante de clase (Enmienda 1, M-01): con el formulario montado, `alFallar` y `alTerminar`
// (los callbacks de mutate) avisan y navegan, y el gancho calla. Con el formulario desmontado esos
// callbacks no corren: el gancho avisa una vez cualquier error, salvo uno con que apiClient ya redirige
// (la página se va), y el éxito, sin navegar (la persona ya está en otra pantalla).
const avisarErrorConElFormularioDesmontado = (montado: RefObject<boolean>, error: unknown) => {
  if (montado.current || errorQueRedirigeElCliente(error)) return
  toast.error(mensajeDeErrorClases(error))
}

// CLASES-02c (§D-2C2): crear y editar una clase son del administrador. El maestro ya no las crea.
export const useCrearClase = () => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: (datos: CrearClaseAdmin) =>
      api("/api/admin/clases", { method: "POST", body: datos, schema: claseRespuestaSchema }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CLAVE_CLASES_ADMIN })
      void invalidarListasDeClases(queryClient)
      if (!montado.current) toast.success(TEXTOS_FORMULARIO_CLASE.avisoCreada)
    },
    onError: (error) => avisarErrorConElFormularioDesmontado(montado, error),
  })
}

// El id llega al mutar (§D-2C5): sin un valor de respaldo para un claseId que falte.
export const useEditarClase = () => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: ({ claseId, datos }: VariablesDeEditarClase) =>
      api(`/api/admin/clases/${claseId}`, {
        method: "PUT",
        body: datos,
        schema: claseRespuestaSchema,
      }),
    onSuccess: (_respuesta, { claseId }) => {
      void queryClient.invalidateQueries({ queryKey: claveClaseDetalle(claseId) })
      void queryClient.invalidateQueries({ queryKey: CLAVE_CLASES_ADMIN })
      void invalidarListasDeClases(queryClient)
      // ENVIVO-01i (§E-01i.2): el nombre sale en «Se ve en», en los vínculos y en el detalle de una sala.
      marcarViejoEnVivo(queryClient)
      if (!montado.current) toast.success(TEXTOS_FORMULARIO_CLASE.avisoGuardada)
    },
    onError: (error, { claseId }) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      avisarErrorConElFormularioDesmontado(montado, error)
    },
  })
}

// La lista institucional (§D-2C2): de 50 en 50. ADMIN-01c (§D-10, §D-2 y Enmienda 5): una consulta por
// estado; en "Archivadas", la página siguiente lleva la posición de la fila del cursor.
export const useClasesAdmin = (estado: EstadoDeClases) =>
  useInfiniteQuery({
    queryKey: claveClasesAdmin(estado),
    queryFn: ({ pageParam }: PaginaDeClasesAdmin) =>
      api(`/api/admin/clases?${consultaDeClasesAdmin(estado, pageParam)}`, {
        schema: listaClasesAdminRespuestaSchema,
      }),
    initialPageParam: undefined as CursorDeClasesAdmin | undefined,
    getNextPageParam: (ultimaPagina) => siguienteCursorDeClasesAdmin(estado, ultimaPagina),
  })

// ADMIN-01d2 (§D-9, Enmienda 5): "Clases anteriores" del alumno y "Clases archivadas" del maestro, la
// misma consulta; la página siguiente lleva la posición de la fila del cursor.
export const useClasesAnteriores = () =>
  useInfiniteQuery({
    queryKey: claveClasesAnteriores(),
    queryFn: ({ pageParam }: PaginaDeClasesAnteriores) =>
      api(`/api/clases/anteriores?${consultaDeClasesAnteriores(pageParam)}`, {
        schema: listaClasesAnterioresRespuestaSchema,
      }),
    initialPageParam: undefined as PaginaDeClasesAnteriores["pageParam"],
    getNextPageParam: (ultimaPagina) => siguienteCursorDeClasesAnteriores(ultimaPagina),
  })

// ADMIN-01d2 (ADM-1D204, como useRecuperarListaDeClasesAdmin): las frases de las dos listas piden volver a
// abrirla. Una lista en error sale de la caché al desmontarse, así que regresar antes de que venza el
// staleTime la pide de nuevo desde la primera página; otra location.key con la vista montada llama a la
// función que devuelve. Una lista sana no se vuelve a pedir.
export const useRecuperarListaDeClasesAnteriores = () => {
  const queryClient = useQueryClient()
  useEffect(
    () => () => {
      const clave = claveClasesAnteriores()
      if (queryClient.getQueryState(clave)?.status !== "error") return
      queryClient.removeQueries({ queryKey: clave, exact: true })
    },
    [queryClient],
  )
  return () => {
    const clave = claveClasesAnteriores()
    const estado = queryClient.getQueryState(clave)
    if (estado?.status !== "error") return
    // CHORE-06b (§D-4, hermano de T-07 de ADMIN-01g): una lista en error que ya se está recargando
    // conserva status "error"; resetQueries descartaría esa recarga y lanzaría una segunda petición.
    if (estado.fetchStatus === "fetching") return
    void queryClient.resetQueries({ queryKey: clave, exact: true })
  }
}

// CHORE-06b (§D-6, fila 361; Enmienda 4, P-2): la barra lateral y las listas del inicio cuelgan de estas
// dos claves. Se invalidan solo las consultas que todavía traen la clase que se acaba de leer archivada
// (el predicate): las activas se piden de nuevo; una inactiva (el inicio sin montarse) queda vieja y se
// pide al montarse. Si ninguna la trae (la sesión del admin, o el maestro que la abre desde "Clases
// archivadas"), nada. El efecto corre más de una vez por clase (ClaseLayout y ClaseAnteriorView, o el
// regreso con el historial): una consulta ya invalidada no se vuelve a pedir, y lo que ya vuela no se
// cancela ni se duplica (PR-3; su precio, R-12).
const renovarLasListasSiTraenLaClase = (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
) => {
  for (const lista of [CLAVE_CLASES_INSCRITAS, CLAVE_CLASES_IMPARTIDAS]) {
    void queryClient.invalidateQueries(
      { queryKey: lista, predicate: (consulta) => listaTraeLaClase(consulta.state.data, claseId) },
      { cancelRefetch: false },
    )
  }
}

// ADMIN-01d2, ronda 1 (T-02, arbitraje del manager): quien lee el detalle de una clase archivada sabe que su
// lista de anteriores o de archivadas está vieja si no la trae. Se quita de la caché, no se marca vieja: así no
// se lee el vacío falso mientras se vuelve a pedir, y nadie la observa, porque la lista es otra ruta.
// Ronda 2 (T-04, arbitraje del manager): la regla completa. Al leer la clase archivada, la lista en caché solo
// se queda si no tiene nada en vuelo y ya trae esa clase, o si no hay nada que quitar (la sesión del admin). Lo
// que está en vuelo se pidió antes de saberlo, y el efecto no vuelve a correr cuando llega; quitada la consulta,
// su respuesta tardía no vuelve a entrar. El sentido contrario no: una clase restaurada que sigue en la lista
// no es falsa como un vacío, y al abrirla lleva a la clase (OA-2).
export const useClaseArchivadaEnSuLista = (claseId: string, archivada: boolean) => {
  const queryClient = useQueryClient()
  useEffect(() => {
    if (!archivada) return
    renovarLasListasSiTraenLaClase(queryClient, claseId)
    const clave = claveClasesAnteriores()
    const consulta = queryClient.getQueryState<InfiniteData<ListaClasesAnterioresRespuesta>>(clave)
    const enVuelo = consulta?.fetchStatus === "fetching"
    if (!enVuelo && consulta?.data === undefined) return
    if (
      !enVuelo &&
      consulta?.data?.pages.some((pagina) => pagina.clases.some((clase) => clase.id === claseId))
    ) {
      return
    }
    queryClient.removeQueries({ queryKey: clave, exact: true })
  }, [queryClient, claseId, archivada])
}

// ADMIN-01c (ADM-1C07, ADM-1C12): las frases de error y de lista cambiada piden volver a abrir la lista.
// Pulsar "Clases" estando ahí, cambiar de pestaña o ir atrás y adelante (otra location.key con la vista
// montada) llaman a la función que devuelve: si la lista visible quedó en error, se vuelve a pedir desde
// la primera página. Al desmontarse, las listas en error salen de la caché, así que regresar antes de que
// venza el staleTime las pide de nuevo. Una lista sana no se vuelve a pedir.
export const useRecuperarListaDeClasesAdmin = (estado: EstadoDeClases) => {
  const queryClient = useQueryClient()
  useEffect(
    () => () => {
      for (const clave of [claveClasesAdmin("activas"), claveClasesAdmin("archivadas")]) {
        if (queryClient.getQueryState(clave)?.status !== "error") continue
        queryClient.removeQueries({ queryKey: clave, exact: true })
      }
    },
    [queryClient],
  )
  return () => {
    const clave = claveClasesAdmin(estado)
    const consulta = queryClient.getQueryState(clave)
    if (consulta?.status !== "error") return
    // CHORE-06b (§D-4, hermano de T-07 de ADMIN-01g): como en "Clases anteriores".
    if (consulta.fetchStatus === "fetching") return
    void queryClient.resetQueries({ queryKey: clave, exact: true })
  }
}

// ADMIN-01c (matriz de 01c): tras archivar, restaurar o borrar, las dos listas del administrador y las
// listas propias de maestros y alumnos (con la barra lateral, que cuelga de ellas). Con el `claseId`,
// también el detalle de esa clase. Enmienda 10 (E10-6): sin claveClasesAnteriores.
// ENVIVO-01i (§E-01i.2): archivar, restaurar, borrar y editar una clase cambian lo que muestran las
// vistas de en vivo (la insignia «Archivada», las opciones de vincular e invitar, «Se ve en» y los
// vínculos). Todo ["envivo"] se marca viejo sin esperarlo ni cancelar lo que ya vuela: la gestión sigue
// pendiente solo hasta que sus listas de clases se renuevan.
const marcarViejoEnVivo = (queryClient: ReturnType<typeof useQueryClient>) => {
  void queryClient.invalidateQueries({ queryKey: CLAVE_PREFIJO_EN_VIVO }, { cancelRefetch: false })
}

const renovarTrasGestionar = async (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId?: string,
) => {
  marcarViejoEnVivo(queryClient)
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: CLAVE_CLASES_ADMIN }),
    invalidarListasDeClases(queryClient),
    claseId === undefined
      ? Promise.resolve()
      : queryClient.invalidateQueries({ queryKey: claveClaseDetalle(claseId), exact: true }),
  ])
}

// Un aviso por error, salvo uno con que apiClient ya redirige; si la clase ya no está como la fila la
// mostraba (otra sesión la archivó, la restauró o la borró), las listas se renuevan.
const avisarErrorDeGestion = async (
  queryClient: ReturnType<typeof useQueryClient>,
  error: unknown,
  claseId: string,
) => {
  if (!errorQueRedirigeElCliente(error)) toast.error(mensajeDeErrorClases(error))
  if (esCambioDeLaClaseEnGestion(error)) await renovarTrasGestionar(queryClient, claseId)
}

// ADMIN-01c (§D-10): archivar y restaurar. Los avisos viven aquí (la fila se desmonta al salir de la
// lista); la mutación sigue pendiente hasta que la lista renovada ya no tiene la fila (T-02 de 02c).
// Corrección de la ronda 1 (T-02): cada una lleva la clave de su clase (`claveGestionDeClase`), así que
// la fila o la confirmación que se vuelven a montar con la petición en vuelo la ven en la caché de
// mutaciones (useGestionEnVuelo) y no mandan otra.
export const useArchivarClase = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveGestionDeClase("archivar", claseId),
    mutationFn: () =>
      api(`/api/admin/clases/${claseId}/archivar`, {
        method: "POST",
        schema: claseRespuestaSchema,
      }),
    onSuccess: async () => {
      toast.success(TEXTOS_CLASES_ADMIN.avisoArchivada)
      await renovarTrasGestionar(queryClient, claseId)
    },
    onError: (error) => avisarErrorDeGestion(queryClient, error, claseId),
  })
}

export const useRestaurarClase = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveGestionDeClase("restaurar", claseId),
    mutationFn: () =>
      api(`/api/admin/clases/${claseId}/restaurar`, {
        method: "POST",
        schema: claseRespuestaSchema,
      }),
    onSuccess: async () => {
      toast.success(TEXTOS_CLASES_ADMIN.avisoRestaurada)
      await renovarTrasGestionar(queryClient, claseId)
    },
    onError: (error) => avisarErrorDeGestion(queryClient, error, claseId),
  })
}

// Corrección de la ronda 1 (T-02): si archivar o restaurar esa clase sigue en vuelo, aunque la haya
// lanzado otra instancia de la fila o de la confirmación que ya se desmontó. `enVuelo` sirve para pintar
// la espera; `sigueEnVuelo` se lee en el manejador, sin esperar otro render.
export const useGestionEnVuelo = (accion: "archivar" | "restaurar", claseId: string) => {
  const queryClient = useQueryClient()
  const mutationKey = claveGestionDeClase(accion, claseId)
  const enVuelo = useIsMutating({ mutationKey, exact: true }) > 0
  const sigueEnVuelo = () => queryClient.isMutating({ mutationKey, exact: true }) > 0
  return { enVuelo, sigueEnVuelo }
}

// ADMIN-01c (§D-10, ADM-1C06): el conteo se pide cada vez que el diálogo se abre y nunca se sirve de la
// caché: staleTime y gcTime en 0, y el diálogo lo saca al cerrarse (useOlvidarConteoDeBorrado).
// Corrección de la ronda 1 (T-01): si la clase ya no está como la fila la muestra (otra pestaña la
// borró o la restauró), las listas y el detalle se renuevan, como al archivar o restaurar: al cerrar el
// diálogo, la fila ya no se ofrece.
export const useConteoDeBorrado = (claseId: string) => {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: claveConteoDeBorrado(claseId),
    queryFn: async () => {
      try {
        return await api(`/api/admin/clases/${claseId}/conteo-de-borrado`, {
          schema: conteoDeBorradoRespuestaSchema,
        })
      } catch (error) {
        if (esCambioDeLaClaseEnGestion(error)) void renovarTrasGestionar(queryClient, claseId)
        throw error
      }
    },
    staleTime: 0,
    gcTime: 0,
  })
}

export const useOlvidarConteoDeBorrado = () => {
  const queryClient = useQueryClient()
  return (claseId: string) =>
    queryClient.removeQueries({ queryKey: claveConteoDeBorrado(claseId), exact: true })
}

// ADMIN-01c (§D-10): el borrado definitivo, siempre con la confirmación. Con el diálogo abierto, su
// error se muestra dentro de él; con el diálogo desmontado, el gancho avisa una vez. Corrección de la
// ronda 1 (T-01): si la clase ya no existe (otra pestaña la borró), las listas se renuevan; el `409
// CLASE_NO_ARCHIVADA` sigue la matriz del plan (solo en el diálogo).
export const useBorrarClase = () => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: ({ id }: VariablesDeBorrarClase) =>
      api(`/api/admin/clases/${id}?confirmar=${CONFIRMAR_BORRADO_DE_CLASE}`, {
        method: "DELETE",
        schema: sinContenidoSchema,
      }),
    onSuccess: async () => {
      toast.success(TEXTOS_BORRAR_CLASE.avisoBorrada)
      await renovarTrasGestionar(queryClient)
    },
    onError: async (error, { id }) => {
      avisarErrorConElFormularioDesmontado(montado, error)
      if (esClaseQueYaNoExiste(error)) await renovarTrasGestionar(queryClient, id)
    },
  })
}

// ADMIN-01c (§D-10): duplicar, como crear una clase: con el formulario montado, sus callbacks avisan y
// navegan; desmontado, el gancho avisa (Enmienda 10: el aviso de duplicado sale siempre).
export const useDuplicarClase = () => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: ({ claseId, datos }: VariablesDeDuplicarClase) =>
      api(`/api/admin/clases/${claseId}/duplicar`, {
        method: "POST",
        body: datos,
        schema: claseRespuestaSchema,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CLAVE_CLASES_ADMIN })
      void invalidarListasDeClases(queryClient)
      if (!montado.current) toast.success(TEXTOS_DUPLICAR_CLASE.avisoDuplicada)
    },
    onError: (error) => avisarErrorConElFormularioDesmontado(montado, error),
  })
}

// Solo pregunta con un término que el servidor aceptaría; con menos de 3 letras no pide nada.
export const useCandidatosMaestro = (termino: string) =>
  useQuery({
    queryKey: claveMaestrosCandidatos(termino),
    queryFn: () => {
      const parametros = new URLSearchParams({ q: termino, limite: String(LIMITE_CANDIDATOS) })
      return api(`/api/admin/maestros/candidatos?${parametros.toString()}`, {
        schema: candidatosMaestroRespuestaSchema,
      })
    },
    enabled: terminoDeBusquedaValido(termino),
  })

// Tras asignar o retirar a un maestro, el detalle de la clase (sus `maestros`), la lista del
// administrador, los compañeros de esa clase y las listas propias quedan al día.
const invalidarMaestrosDeLaClase = async (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: claveClaseDetalle(claseId) }),
    queryClient.invalidateQueries({ queryKey: CLAVE_CLASES_ADMIN }),
    invalidarListasDeClases(queryClient),
  ])
}

// Los avisos viven aquí y no en los callbacks de mutate (§D-C5 bis): la fila del buscador puede
// desmontarse con la petición en vuelo.
export const useAsignarMaestro = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: VariablesDeMaestro) =>
      api(`/api/admin/clases/${claseId}/maestros`, {
        method: "POST",
        body: { maestroId: id },
        schema: maestrosDeClaseRespuestaSchema,
      }),
    // T-02: el aviso sale una vez, y la mutación sigue pendiente hasta que la clase recargada ya no
    // ofrece la acción (la insignia «Ya da esta clase» sustituye al botón).
    onSuccess: async (_respuesta, { nombre }) => {
      toast.success(TEXTOS_MAESTROS_DE_CLASE.asignado(nombre))
      await invalidarMaestrosDeLaClase(queryClient, claseId)
    },
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
    },
  })
}

export const useRetirarMaestro = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: VariablesDeMaestro) =>
      api(`/api/admin/clases/${claseId}/maestros/${id}`, {
        method: "DELETE",
        schema: maestrosDeClaseRespuestaSchema,
      }),
    onSuccess: async (_respuesta, { nombre }) => {
      toast.success(TEXTOS_MAESTROS_DE_CLASE.quitado(nombre))
      await invalidarMaestrosDeLaClase(queryClient, claseId)
    },
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
    },
  })
}

// T-03 (ronda 3 de 01d1): los avisos viven aquí y no en los callbacks de mutate: la clase puede archivarse
// con la petición en vuelo, o la persona salir de ella, y entonces CodigoDeClase ya no está. T-06 de
// CLASES: un fallo siempre avisa, para que nadie crea que el código viejo ya no sirve. Con la clase
// archivada, "Inténtalo de nuevo" no se cumpliría: dice por qué no se puede.
export const useRegenerarCodigo = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveRegenerarCodigo(claseId),
    mutationFn: () =>
      api(`/api/clases/${claseId}/codigo`, {
        method: "POST",
        schema: codigoClaseRespuestaSchema,
      }),
    onSuccess: (respuesta) => {
      queryClient.setQueryData(claveCodigoDeClase(claseId), respuesta)
      toast.success(TEXTOS_CODIGO.avisoRegenerado)
    },
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(
        esClaseArchivada(error) ? mensajeDeErrorClases(error) : TEXTOS_CODIGO.avisoErrorRegenerar,
      )
    },
  })
}

// CHORE-04 (§D-4 ter): si regenerar el código de esa clase sigue en vuelo, aunque el encabezado haya
// pasado por otra clase. `enVuelo` pinta la espera; `sigueEnVuelo` se lee en el manejador.
export const useRegeneracionEnVuelo = (claseId: string) => {
  const queryClient = useQueryClient()
  const mutationKey = claveRegenerarCodigo(claseId)
  const enVuelo = useIsMutating({ mutationKey, exact: true }) > 0
  const sigueEnVuelo = () => queryClient.isMutating({ mutationKey, exact: true }) > 0
  return { enVuelo, sigueEnVuelo }
}

export const useUnirseAClase = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (datos: Unirse) =>
      api("/api/clases/unirse", { method: "POST", body: datos, schema: unirseRespuestaSchema }),
    // ENVIVO-01g1 (§E7.3 (3)): la clase nueva puede traer clases en vivo a «Próximas» del inicio.
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CLAVE_PROXIMAS }, { cancelRefetch: false })
      return invalidarListasDeClases(queryClient)
    },
  })
}

// ENVIVO-01g1 (§E7.1): «Próximas clases en vivo» de los inicios del alumno y del maestro (ruta 12, hasta 20).
export const useProximasClasesEnVivo = () =>
  useQuery({
    queryKey: CLAVE_PROXIMAS,
    queryFn: ({ signal }) =>
      api("/api/envivo/proximas", { schema: proximasRespuestaSchema, signal }),
  })

// ENVIVO-01g1 (§E7.3 (3), §E7.4): una entrada fallida que dice que la fila ya no está (inexistente,
// clase archivada, sin acceso) vuelve a pedir «Próximas»; «Iniciar» con éxito deja vieja la lista de
// clases en vivo de esa clase (pasó a abierta). Funciones, no ganchos: el bloque las llama con su
// QueryClient desde los callbacks de BotonEntrar.
export const renovarProximasTrasLaEntrada = (queryClient: QueryClient, error: unknown) => {
  if (!renuevaProximas(error)) return
  void queryClient.invalidateQueries({ queryKey: CLAVE_PROXIMAS }, { cancelRefetch: false })
}

export const marcarViejasLasSesionesDeLaClase = (queryClient: QueryClient, claseId: string) => {
  void queryClient.invalidateQueries(
    { queryKey: clavePrefijoDeSesiones(claseId) },
    { cancelRefetch: false },
  )
}

// ENVIVO-01g2 (§E-01g2.1): «Grabaciones» de Recursos, de 20 en 20 con el cursor con posición. Sin el
// limitador de Recursos: es una sola lectura. Con el staleTime y el retry de app/providers.tsx.
export const useGrabacionesDeLaClase = (claseId: string) =>
  useInfiniteQuery({
    queryKey: claveGrabacionesDeClase(claseId),
    queryFn: ({ pageParam, signal }: PaginaDeGrabaciones) =>
      api(rutaDeLasGrabaciones(claseId, pageParam), {
        schema: listaDeGrabacionesDeClaseRespuestaSchema,
        signal,
      }),
    initialPageParam: undefined as CursorDeGrabaciones | undefined,
    getNextPageParam: paginaSiguienteDeGrabaciones,
  })

// La reproducción (ruta 14) es una mutación, no una consulta: ninguna URL entra a la caché de consultas.
// gcTime en 0 y la fila la reinicia en su finally, así sale de la caché de mutaciones en cuanto la fila
// guardó la respuesta en su estado (R-25). Sin onError ni avisos: los da la fila. La ruta viaja como
// variable, para que cada fila filtre la suya.
export const useReproducirGrabacion = () =>
  useMutation({
    mutationKey: CLAVE_REPRODUCCION_DE_GRABACION,
    mutationFn: (ruta: string) =>
      api(ruta, { method: "POST", schema: reproduccionDeGrabacionRespuestaSchema }),
    gcTime: 0,
  })

// Si la reproducción de esa ruta sigue en vuelo, aunque la haya lanzado una fila que ya se desmontó.
// `enVuelo` pinta la espera; `sigueEnVuelo` se lee en el manejador, sin esperar otro render.
export const useReproduccionEnVuelo = (ruta: string) => {
  const queryClient = useQueryClient()
  const filtro = {
    mutationKey: CLAVE_REPRODUCCION_DE_GRABACION,
    predicate: (mutacion: { state: { variables: unknown } }) => mutacion.state.variables === ruta,
  }
  const enVuelo = useIsMutating(filtro) > 0
  const sigueEnVuelo = () => queryClient.isMutating(filtro) > 0
  return { enVuelo, sigueEnVuelo }
}

// Una reproducción fallida que dice que la grabación ya no está vuelve a pedir la lista de la clase (sin
// cancelar ni duplicar lo que vuela). Función, no gancho: la fila la llama con su QueryClient.
export const renovarGrabacionesTrasLaReproduccion = (
  queryClient: QueryClient,
  claseId: string,
  error: unknown,
) => {
  if (!renuevaLasGrabaciones(error)) return
  void queryClient.invalidateQueries(
    { queryKey: claveGrabacionesDeClase(claseId) },
    { cancelRefetch: false },
  )
}

// CLASES-b (§D-B5).
export const usePersonas = (claseId: string) =>
  useInfiniteQuery({
    queryKey: clavePersonas(claseId),
    queryFn: ({ pageParam }: PaginaConCursor) =>
      api(`/api/clases/${claseId}/personas?${conCursor(LIMITE_PERSONAS, pageParam)}`, {
        schema: personasRespuestaSchema,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (ultimaPagina) => ultimaPagina.siguienteCursor ?? undefined,
  })

export const useAlumnos = (claseId: string) =>
  useInfiniteQuery({
    queryKey: claveAlumnos(claseId),
    queryFn: ({ pageParam }: PaginaConCursor) =>
      api(`/api/clases/${claseId}/alumnos?${conCursor(LIMITE_PERSONAS, pageParam)}`, {
        schema: listaAlumnosRespuestaSchema,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (ultimaPagina) => ultimaPagina.siguienteCursor ?? undefined,
  })

// Solo pregunta con un término que el servidor aceptaría (terminoDeBusquedaValido); con menos de 3
// letras no hace ninguna petición (RN-04).
export const useCandidatos = (claseId: string, termino: string) =>
  useQuery({
    queryKey: [...claveCandidatos(claseId), termino],
    queryFn: () => {
      const parametros = new URLSearchParams({ q: termino, limite: String(LIMITE_CANDIDATOS) })
      return api(`/api/clases/${claseId}/alumnos/candidatos?${parametros.toString()}`, {
        schema: candidatosRespuestaSchema,
      })
    },
    enabled: terminoDeBusquedaValido(termino),
  })

// Tras agregar o quitar, el roster, el buscador (el "Ya está en la clase" de cada fila), los
// compañeros de esa clase y el contador de alumnos de "Mis clases" quedan al día.
// FORO-01e (DH-21 a, decisión del humano 2026-11-17): también cambian quiénes aparecen en las entregas de
// cada tarea, en «Participantes» de cada foro y en el gradebook de la clase; se marcan viejos por prefijo
// (sin observador no se pide nada; al volver se piden).
const invalidarPersonasDeLaClase = async (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: claveAlumnos(claseId) }),
    queryClient.invalidateQueries({ queryKey: claveCandidatos(claseId) }),
    queryClient.invalidateQueries({ queryKey: clavePersonas(claseId) }),
    queryClient.invalidateQueries({ queryKey: CLAVE_CLASES_IMPARTIDAS }),
    queryClient.invalidateQueries({ queryKey: ["clases", claseId, "tareas"] }),
    queryClient.invalidateQueries({ queryKey: clavePrefijoDeForos(claseId) }),
    queryClient.invalidateQueries({ queryKey: clavePrefijoDeCalificaciones(claseId) }),
  ])
}

// M-10 (revisión de 02c): retorno temprano en lugar de if/else.
const avisarAlumnoAgregado = (yaEstaba: boolean, nombre: string) => {
  if (yaEstaba) {
    toast(TEXTOS_BUSCADOR_ALUMNOS.yaEstaba(nombre))
    return
  }
  toast.success(TEXTOS_BUSCADOR_ALUMNOS.agregado(nombre))
}

export const useAgregarAlumno = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (alumnoId: string) =>
      api(`/api/clases/${claseId}/alumnos`, {
        method: "POST",
        body: { alumnoId },
        schema: agregarAlumnoRespuestaSchema,
      }),
    // §D-C5 bis: los avisos viven aquí y no en los callbacks de mutate de la fila. Si la persona escribe
    // otro término con el POST en vuelo, la fila se desmonta y TanStack Query no llama a los callbacks
    // de mutate; los de useMutation corren aunque el componente ya no exista.
    onSuccess: async (respuesta) => {
      avisarAlumnoAgregado(respuesta.yaEstaba, respuesta.alumno.nombre)
      // T-02 (hermano): la mutación sigue pendiente hasta que los candidatos recargados ya no ofrecen
      // «Agregar a la clase».
      await invalidarPersonasDeLaClase(queryClient, claseId)
    },
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
    },
  })
}

export const useQuitarAlumno = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: VariablesDeAlumno) =>
      api(`/api/clases/${claseId}/alumnos/${id}`, {
        method: "DELETE",
        schema: sinContenidoSchema,
      }),
    // O-10 (revisión de 02c): el aviso sale aquí, una vez, como en sus cinco hermanos, y la mutación
    // sigue pendiente (botón en enEspera) hasta que el roster recargado ya no trae a la persona. Por
    // eso tampoco hay callbacks en el mutate de la fila: la fila puede desmontarse con la petición
    // en vuelo (§D-C5 bis).
    onSuccess: async (_respuesta, { nombre }) => {
      toast.success(TEXTOS_TABLA_ALUMNOS.quitado(nombre))
      await invalidarPersonasDeLaClase(queryClient, claseId)
    },
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
    },
  })
}

// Devuelve `valor` después de `ms` sin cambios: el buscador espera 300 ms desde la última tecla
// antes de preguntar (RN-04).
export const useTerminoDiferido = (valor: string, ms: number): string => {
  const [diferido, setDiferido] = useState(valor)
  useEffect(() => {
    const temporizador = setTimeout(() => setDiferido(valor), ms)
    return () => clearTimeout(temporizador)
  }, [valor, ms])
  return diferido
}

// Foco que sobrevive cuando su control se desmonta o se reemplaza (T-21 a T-26, DESIGN.md §7.14).
// Un control con el foco que desaparece lo deja en <body>, y el navegador no avisa con ningún
// evento: por eso se recuerda qué fila tiene el foco y cada componente reacciona después de cada
// render, sin depender del onSuccess de ninguna petición (un componente desmontado no lo recibe).
//
// useFilaEnFoco(atributo) devuelve un ref con el valor del atributo `data-…` de la fila que tiene el
// foco, o null: focusin lo marca al entrar a una fila (y lo borra al ir a otro lado) y focusout lo
// borra si la persona se fue a ningún elemento (un clic en blanco) y el control sigue en el
// documento. O-19 (ronda 2 de 02d, mismo criterio que T-08 de components/layout/hooks.ts): al cambiar
// de pestaña o de aplicación el navegador también dispara focusout sin relatedTarget sobre un control
// que sigue montado, y la ventana pierde el foco justo después; en ese caso la memoria se conserva.
export const useFilaEnFoco = (atributo: string) => {
  const filaEnFoco = useRef<string | null>(null)
  const ventanaConFoco = useRef(true)
  useEffect(() => {
    const alEntrar = (evento: FocusEvent) => {
      const fila = evento.target instanceof Element ? evento.target.closest(`[${atributo}]`) : null
      filaEnFoco.current = fila?.getAttribute(atributo) ?? null
    }
    const alSalir = (evento: FocusEvent) => {
      const objetivo = evento.target
      if (evento.relatedTarget !== null || !(objetivo instanceof Element)) return
      setTimeout(() => {
        if (!objetivo.isConnected || !ventanaConFoco.current || !document.hasFocus()) return
        filaEnFoco.current = null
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
  }, [atributo])
  return filaEnFoco
}

// ADMIN-01f (§D-11): useFocoAlCargarMas sube a components/foco/hooks.ts, porque también lo usan las
// tablas de features/admin; se reexporta con el mismo nombre para que sus usos y las simulaciones de
// ./hooks no cambien.
export { useFocoAlCargarMas } from "@/components/foco/hooks"

// T-04 (ronda 2 de 02c, DESIGN.md §7.14, precedente T-29 de CLASES-c): una recarga que falla después
// de una acción sustituye la vista por un MensajeError, y el botón que tenía el foco desaparece. Este
// hook lleva el foco a `destinoRef` (el encabezado de la rama de error, o un contenedor propio con
// tabIndex={-1} que envuelve al MensajeError) cuando la consulta pasa a error y el foco se perdió. Se
// reacciona después del render, no en el onSuccess de la petición.
// T-05 (ronda 3 de 02c): solo tras una recarga. `tieneDatos` dice si la consulta tiene datos; el hook
// recuerda que los hubo, y no mueve el foco si nunca los tuvo: una primera carga que falla no pierde
// ningún control (el foco ya estaba en <body>), igual que una vista que nace en error o un foco que la
// persona eligió.
// T-06 (ronda 4 de 02c): la memoria del gancho es de una consulta. `clave` identifica la consulta (el
// claseId, por ejemplo): cuando cambia, las vistas que reutilizan la misma instancia (ConClaseDeLaRuta
// no usa key) empiezan de cero, sin el "hubo datos" ni el error de la clase anterior, y ese render no
// mueve el foco.
export const useFocoAlPasarAError = (
  esError: boolean,
  tieneDatos: boolean,
  clave: string,
  destinoRef: RefObject<HTMLElement | null>,
) => {
  const eraError = useRef(esError)
  const huboDatos = useRef(tieneDatos)
  const clavePrevia = useRef(clave)
  useEffect(() => {
    if (clavePrevia.current !== clave) {
      clavePrevia.current = clave
      eraError.current = esError
      huboDatos.current = tieneDatos
      return
    }
    const habiaError = eraError.current
    eraError.current = esError
    if (tieneDatos) huboDatos.current = true
    if (!esError || habiaError || !huboDatos.current || !focoPerdido(document)) return
    destinoRef.current?.focus()
  })
}

// ADMIN-01c (DESIGN.md §7.14, T-21): cuando una fila sale de la lista con el foco dentro (archivar,
// restaurar) o después de borrarla desde el diálogo, el foco va al mismo control de la fila que ocupa su
// lugar (la siguiente o, si era la última, la anterior) y, si no queda ninguna, al encabezado. Se decide
// después de cada render, cuando la fila ya no está en los datos. Devuelve con qué marcar la fila borrada
// desde el diálogo, porque entonces el foco estaba en el diálogo y no en la fila.
export const useFocoAlQuitarUnaClase = (
  ids: string[] | undefined,
  accion: AccionDeFilaDeClase,
  enfocarEncabezado: () => void,
) => {
  const filaEnFocoRef = useFilaEnFoco("data-clase-id")
  const pendiente = useRef<FilaPendienteDeFoco | null>(null)
  // Corrección de la ronda 1 (M-02): el último lugar en que se vio cada fila. La fila puede haber salido
  // varios renders antes de que se decida el foco (la lista se renovó con el diálogo abierto), así que su
  // lugar no se lee de la lista anterior sino de aquí.
  const ultimoLugar = useRef(new Map<string, number>())
  useEffect(() => {
    if (ids === undefined) return
    const enFoco = filaEnFocoRef.current
    const objetivo = pendiente.current ?? (enFoco === null ? null : { id: enFoco, accion })
    const lugar = objetivo === null ? undefined : ultimoLugar.current.get(objetivo.id)
    ids.forEach((id, indice) => ultimoLugar.current.set(id, indice))
    if (objetivo === null || ids.includes(objetivo.id)) return
    pendiente.current = null
    filaEnFocoRef.current = null
    ultimoLugar.current.delete(objetivo.id)
    if (!focoPerdido(document)) return
    const vecina = ids[Math.min(lugar ?? 0, ids.length - 1)]
    const destino =
      vecina === undefined
        ? null
        : document.querySelector<HTMLElement>(
            `[data-clase-id="${vecina}"] [data-accion="${objetivo.accion}"]`,
          )
    if (destino !== null) {
      destino.focus()
      return
    }
    enfocarEncabezado()
  })
  return (id: string) => {
    pendiente.current = { id, accion: "borrar" }
  }
}

// ADMIN-01c (DESIGN.md §7.14): al cerrar el diálogo de borrado sin borrar, el foco vuelve al «Borrar
// definitivamente» que lo abrió; se mueve después del render en que el diálogo ya no está. Devuelve con
// qué marcar la clase de ese botón al cerrarlo.
export const useFocoAlCerrarElBorrado = (abierto: boolean) => {
  const devolverA = useRef<string | null>(null)
  useEffect(() => {
    const id = devolverA.current
    if (id === null || abierto) return
    devolverA.current = null
    document.querySelector<HTMLElement>(`[data-clase-id="${id}"] [data-accion="borrar"]`)?.focus()
  })
  return (id: string) => {
    devolverA.current = id
  }
}

// CLASES-c (§D-C2, §D-C5). El muro y los comentarios paginan de 20 en 20, con el cursor del servidor.
export const usePublicaciones = (claseId: string) =>
  useInfiniteQuery({
    queryKey: clavePublicaciones(claseId),
    queryFn: ({ pageParam }: PaginaConCursor) =>
      // CLASES-03c2 (§D-7.5): Avisos pide solo los anuncios; la clave no cambia.
      api(
        `/api/clases/${claseId}/publicaciones?tipo=anuncio&${conCursor(LIMITE_PUBLICACIONES, pageParam)}`,
        { schema: listaPublicacionesRespuestaSchema },
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (ultimaPagina) => ultimaPagina.siguienteCursor ?? undefined,
    // d (T-40): las vistas previas del muro son URL firmadas; el muro se vuelve viejo antes de que
    // venza la primera. dataUpdatedAt se renueva con cada página, por eso es una función.
    staleTime: (consulta) => {
      const datos = consulta.state.data
      if (datos === undefined) return TIEMPO_FRESCO_DEL_MURO_MS
      return tiempoFrescoDelMuro(datos.pages, consulta.state.dataUpdatedAt)
    },
  })

// Los conteos de comentarios de cada publicación salen de la lista del muro: tras comentar o borrar
// un comentario, solo esa consulta (exact) se vuelve a pedir, junto con los comentarios abiertos.
const invalidarMuro = async (queryClient: ReturnType<typeof useQueryClient>, claseId: string) => {
  await queryClient.invalidateQueries({ queryKey: clavePublicaciones(claseId), exact: true })
}

// CLASES-03d (§D-8.4, §D-8.7): Avisos solo publica anuncios; los recursos se publican con
// useCrearRecurso.
export const useCrearPublicacion = (claseId: string) => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: (datos: CrearAnuncio) =>
      api(`/api/clases/${claseId}/publicaciones`, {
        method: "POST",
        body: datos,
        schema: publicacionRespuestaSchema,
      }),
    // T-30: los avisos viven aquí y no en los callbacks de mutate: los de useMutation corren aunque
    // el formulario ya no esté montado.
    onSuccess: () => {
      void invalidarMuro(queryClient, claseId)
      toast.success(TEXTOS_FORMULARIO_PUBLICACION.avisoPublicado)
    },
    // §D-11 (O-16, N-05): el error del campo lo muestra el formulario solo si sigue montado; si no, se
    // avisa. No hay ninguna espera antes de decidirlo.
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (montado.current && erroresDeLaPublicacionDeApi(error, "anuncio")) return
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
    },
  })
}

// Los avisos de los borrados viven aquí y no en los callbacks de mutate: al borrar, el componente
// desaparece cuando llega la lista nueva y TanStack Query no llamaría a esos callbacks (§D-C5 bis).
export const useBorrarPublicacion = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (publicacionId: string) =>
      api(`/api/clases/${claseId}/publicaciones/${publicacionId}`, {
        method: "DELETE",
        schema: sinContenidoSchema,
      }),
    onSuccess: async () => {
      toast.success(TEXTOS_MURO.avisoPublicacionBorrada)
      await invalidarMuro(queryClient, claseId)
    },
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
    },
  })
}

// Los comentarios se piden solo mientras la publicación está abierta: el componente que usa este
// hook se monta al abrirla.
export const useComentarios = (claseId: string, publicacionId: string) =>
  useInfiniteQuery({
    queryKey: claveComentarios(claseId, publicacionId),
    queryFn: ({ pageParam }: PaginaConCursor) =>
      api(
        `/api/clases/${claseId}/publicaciones/${publicacionId}/comentarios?${conCursor(LIMITE_COMENTARIOS, pageParam)}`,
        { schema: listaComentariosRespuestaSchema },
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (ultimaPagina) => ultimaPagina.siguienteCursor ?? undefined,
  })

const invalidarComentarios = async (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
  publicacionId: string,
) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: claveComentarios(claseId, publicacionId) }),
    invalidarMuro(queryClient, claseId),
    // CLASES-03d (§D-8.4): el conteo de comentarios de un recurso vive en su lista.
    queryClient.invalidateQueries({ queryKey: clavePrefijoDeRecursos(claseId) }),
  ])
}

export const useComentar = (claseId: string, publicacionId: string) => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: (datos: CrearComentario) =>
      api(`/api/clases/${claseId}/publicaciones/${publicacionId}/comentarios`, {
        method: "POST",
        body: datos,
        schema: comentarioRespuestaSchema,
      }),
    // T-30: mismo criterio que useCrearPublicacion.
    onSuccess: () => {
      void invalidarComentarios(queryClient, claseId, publicacionId)
      toast.success(TEXTOS_COMENTARIOS.avisoComentado)
    },
    // §D-11 (O-16): el error del campo lo muestra el formulario solo si sigue montado; si no, se avisa.
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (montado.current && erroresDeFormularioClases(error, ["texto"])) return
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
    },
  })
}

// CLASES-02c (§D-2C4): un solo borrado de comentarios, el de la ruta general; el servidor decide
// con su regla de autoría (`puedeBorrar` de cada comentario dice quién ve el botón).
export const useBorrarComentario = (claseId: string, publicacionId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (comentarioId: string) =>
      api(`/api/clases/${claseId}/publicaciones/${publicacionId}/comentarios/${comentarioId}`, {
        method: "DELETE",
        schema: sinContenidoSchema,
      }),
    onSuccess: async () => {
      toast.success(TEXTOS_COMENTARIOS.avisoComentarioBorrado)
      await invalidarComentarios(queryClient, claseId, publicacionId)
    },
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
    },
  })
}

// TAREAS-01c (§D-9): useSolicitarSubida y useUrlDeDescarga viven en components/adjuntos/hooks.ts.
export { useSolicitarSubida, useUrlDeDescarga } from "@/components/adjuntos/hooks"

// TAREAS-01e (§D-11). "Trabajo de clase", temas y categorías, con las claves y las consultas de
// services/trabajoService.ts (las mismas que usa features/tareas).

// La lista de temas con sus conteos. `enabled`: el formulario del muro solo la pide con "Material", y
// "Actividades de aprendizaje", solo para maestro y admin (la frase de borrar un tema; N-08).
export const useTemas = (claseId: string, enabled = true) =>
  useQuery({ ...consultaTemas(claseId), enabled })

// CLASES-03d (T-02 y T-03 de las rondas 1 y 2): la lista total de temas para el formulario de un
// recurso. Al crear, la de siempre. Al editar, solo cuenta una lista PEDIDA después de abrir el
// formulario: al abrir se pide la lista y la que llega de esa petición la confirma. Si ya había una
// petición en vuelo antes de abrir (por ejemplo, la de «Recursos», que salió antes de la lectura fresca
// del recurso), no cuenta: se espera (o se cancela) y sale otra; si la que está en vuelo es la del propio
// montaje (no había lista o estaba vieja), se espera esa, sin una segunda. Mientras no llega, o si falla,
// `lista` es undefined: el formulario no decide que el tema del recurso "ya no está".
// Enmienda 13 (E13-9): si la lectura pedida al abrir falla, `lecturaFallida` lo dice (la nota del
// formulario) y cualquier respuesta correcta que llegue DESPUÉS de esa falla (una invalidación, recuperar
// la red, otra lectura) confirma la lista. "Después" se cuenta con el contador de datos de la consulta
// (`dataUpdateCount`), nunca con relojes: una respuesta que llegó antes de la falla no cuenta. Una
// lectura posterior en vuelo o fallida no confirma nada.
export const useTemasDelRecurso = (claseId: string, editar: boolean) => {
  const queryClient = useQueryClient()
  const [peticionPrevia] = useState(
    () => queryClient.getQueryState(consultaTemas(claseId).queryKey)?.fetchStatus === "fetching",
  )
  const [confirmada, setConfirmada] = useState(!editar)
  // El contador de datos de la consulta cuando falló la lectura pedida al abrir; null si no falló.
  const [datosAlFallar, setDatosAlFallar] = useState<number | null>(null)
  // "all": el componente se vuelve a pintar al terminar cada lectura, aunque traiga los mismos datos, y
  // así lee el contador de datos al día (por omisión TanStack Query solo avisa de lo que se lee).
  const temas = useQuery({ ...consultaTemas(claseId), notifyOnChangeProps: "all" })
  const pidioRef = useRef(false)

  useEffect(() => {
    if (!editar || pidioRef.current) return
    pidioRef.current = true
    const pedir = async () => {
      // Con una petición previa en vuelo, TanStack Query solo la cancela si la consulta ya tiene datos;
      // sin datos, se une a ella. Por eso, con una previa, se espera a que termine y después se pide otra:
      // solo la respuesta de esa confirma la lista.
      if (peticionPrevia) await temas.refetch({ cancelRefetch: true })
      const resultado = await temas.refetch({ cancelRefetch: false })
      if (resultado.isSuccess) {
        setConfirmada(true)
        return
      }
      setDatosAlFallar(
        queryClient.getQueryState(consultaTemas(claseId).queryKey)?.dataUpdateCount ?? 0,
      )
    }
    void pedir()
  }, [editar, peticionPrevia, temas, queryClient, claseId])

  const datosAhora =
    queryClient.getQueryState(consultaTemas(claseId).queryKey)?.dataUpdateCount ?? 0
  const confirmadaTrasFallar = datosAlFallar !== null && datosAhora > datosAlFallar
  const vigente = confirmada || confirmadaTrasFallar
  return {
    temas,
    lista: vigente ? temas.data?.temas : undefined,
    lecturaFallida: datosAlFallar !== null && !vigente,
  }
}

// CLASES-03c2 (§D-7.6): los mismos temas, en su orden, con los conteos de una sección. De ella sale la
// estructura de la sección (temas, orden, nombres, conteos y "Sin tema").
export const useTemasDeLaSeccion = (claseId: string, seccion: SeccionDeTemas) =>
  useQuery({
    queryKey: claveTemasDeLaSeccion(claseId, seccion),
    queryFn: () => {
      // FORO-01d (§D-8.3, E1-4): "Actividades" también cuenta los foros (conForos=si); la clave no
      // cambia. "Recursos" pide como siempre.
      const parametros = new URLSearchParams({ seccion })
      if (seccion === "actividades") parametros.set("conForos", "si")
      return api(`/api/clases/${claseId}/temas?${parametros.toString()}`, {
        schema: listaTemasRespuestaSchema,
      })
    },
  })

// Enmienda 5: una sola instancia por módulo. Toda lectura de GET …/trabajo (primera página y "Ver más")
// pasa por aquí: como máximo 6 en vuelo y las demás en fila, en el orden en que se montan las secciones.
const limiteDeTrabajo = crearLimiteDeConcurrencia(MAXIMO_LECTURAS_DE_TRABAJO_EN_VUELO)

// La primera página pide 5 y "Ver más", 20. El `signal` de TanStack Query saca de la fila a la que espera
// y cancela la que está en curso cuando la sección se desmonta o cambia de clase.
export const useTrabajo = (claseId: string, tema: string) =>
  useInfiniteQuery({
    queryKey: claveTrabajo(claseId, tema),
    queryFn: ({ pageParam, signal }: PaginaConCursorYSenal) => {
      const limite =
        pageParam === undefined ? LIMITE_PRIMERA_PAGINA_TRABAJO : LIMITE_PAGINAS_TRABAJO
      // CLASES-03c2 (§D-7.6): "Actividades de aprendizaje" pide solo las actividades del tema.
      // FORO-01d (§D-8.3, E1-4): con conForos=si también trae los foros; la clave no cambia.
      const parametros = new URLSearchParams({
        tema,
        seccion: "actividades",
        conForos: "si",
        limite: String(limite),
      })
      if (pageParam !== undefined) parametros.set("cursor", pageParam)
      return limiteDeTrabajo.ejecutar(
        () =>
          api(`/api/clases/${claseId}/trabajo?${parametros.toString()}`, {
            schema: listaTrabajoRespuestaSchema,
            signal,
          }),
        signal,
      )
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (ultimaPagina) => ultimaPagina.siguienteCursor ?? undefined,
  })

// Un aviso por cada fallo nuevo de una recarga que conserva los datos en caché (la vista no se
// reemplaza por un error). Montar la vista con un fallo ya ocurrido no avisa. CLASES-03d (§D-8.1): con
// `idDelAviso`, el aviso lleva ese id de sonner (dos fallos de lugares distintos dejan uno a la vista);
// sin él, el aviso es el de siempre. `clave`: el id que protege; si cambia, empieza de cero.
export const useAvisoDeRecargaFallida = (
  errorUpdateCount: number,
  hayDatos: boolean,
  texto: string,
  clave: string,
  idDelAviso?: string,
) => {
  const fallosVistos = useRef(errorUpdateCount)
  const clavePrevia = useRef(clave)
  useEffect(() => {
    // CHORE-06a (T-03): una vista que sobrevive al cambio de clase empieza de cero con la consulta de la
    // otra clase, sin repetir ni heredar su aviso (como useFocoAlPasarAError).
    if (clavePrevia.current !== clave) {
      clavePrevia.current = clave
      fallosVistos.current = errorUpdateCount
      return
    }
    if (fallosVistos.current === errorUpdateCount) return
    fallosVistos.current = errorUpdateCount
    if (!hayDatos) return
    if (idDelAviso === undefined) {
      toast.error(texto)
      return
    }
    toast.error(texto, { id: idDelAviso })
  }, [errorUpdateCount, hayDatos, texto, idDelAviso, clave])
}

// CHORE-06b (§D-5; Enmienda 5, T-04 y T-05): el fallo de la página que conservó la lista es de la
// consulta, no del componente: sobrevive a que la vista se monte de nuevo con la recuperación en vuelo y
// cada consulta tiene el suyo. Sale de la memoria con la consulta (gcTime, removeQueries, clear).
const fallosDePaginaConservados = new WeakMap<Query, string>()

// CHORE-06b (§D-5, M-02 de la Enmienda 3b; Enmienda 5): la lista que conservó un fallo de la página
// siguiente se sigue viendo mientras una recarga la recupera (pulsar, volver, el salto de clase, una
// invalidación, cerrar y abrir): la recarga borra la dirección del fallo, pero el error es el mismo
// (mismo errorUpdateCount y errorUpdatedAt) hasta que llega la respuesta. Un fallo nuevo de una recarga
// sí reemplaza la lista (DH-02 a). La marca la registra un efecto, no el render.
export const useListaConservadaTrasLaPagina = (
  queryKey: QueryKey,
  isFetchNextPageError: boolean,
  isError: boolean,
  errorUpdateCount: number,
  errorUpdatedAt: number,
  error: unknown,
): boolean => {
  const consulta = useQueryClient().getQueryCache().find({ queryKey, exact: true })
  const ahora = conservaLaListaTrasLaPagina({ isFetchNextPageError, error })
  const fallo = `${String(errorUpdateCount)}:${String(errorUpdatedAt)}`
  useEffect(() => {
    if (!ahora || consulta === undefined) return
    fallosDePaginaConservados.set(consulta, fallo)
  }, [ahora, consulta, fallo])
  return (
    ahora ||
    (isError && consulta !== undefined && fallosDePaginaConservados.get(consulta) === fallo)
  )
}

const invalidarTemas = (queryClient: ReturnType<typeof useQueryClient>, claseId: string) =>
  queryClient.invalidateQueries({ queryKey: claveTemas(claseId) })

// Solo las listas por sección (cuelgan de la clave de los temas, un nivel más abajo); el total no.
const filtroDeLasSecciones = (claseId: string) => {
  const prefijo = claveTemas(claseId)
  return {
    queryKey: prefijo,
    predicate: (consulta: ConsultaConClave) => consulta.queryKey.length > prefijo.length,
  }
}

const invalidarTemasDeLasSecciones = (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
) => queryClient.invalidateQueries(filtroDeLasSecciones(claseId))

const invalidarTemasYTrabajo = async (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
) => {
  await Promise.all([
    invalidarTemas(queryClient, claseId),
    queryClient.invalidateQueries({ queryKey: clavePrefijoDelTrabajo(claseId) }),
    // CLASES-03d (§D-7.6): un tema borrado o un elemento movido también cambia "Recursos".
    queryClient.invalidateQueries({ queryKey: clavePrefijoDeRecursos(claseId) }),
  ])
}

// Un error que dice que lo que se ve ya no es lo del servidor (un tema que ya no existe, un nombre que
// otro tomó, el orden que cambió, el elemento que ya no está) vuelve a pedir los temas y el trabajo.
const renovarTrasError = async (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
  error: unknown,
) => {
  if (!esApiError(error)) return
  if (!CODIGOS_QUE_RENUEVAN_LOS_TEMAS.includes(error.codigo)) return
  await invalidarTemasYTrabajo(queryClient, claseId)
}

// §D-11 (O-16): el error del nombre lo muestra el formulario solo si sigue montado; cualquier otro se
// avisa al momento. M-01 de la verificación de 03c2: lo que decide se lee después de la última espera
// (la renovación de temas y trabajo con TEMA_REPETIDO): TanStack Query espera este onError antes de
// llamar a los callbacks de mutate, y si el formulario se desmonta durante esa espera ya no pinta nada.
const avisarErrorDelTema = async (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
  montado: RefObject<boolean>,
  error: unknown,
) => {
  const delCampo = erroresDelTemaDeApi(error) !== null
  // CHORE-06a (§D-3): con un error con que apiClient ya redirige no se avisa; la renovación sigue (con
  // esos códigos no renueva nada).
  const avisa = !errorQueRedirigeElCliente(error)
  if (avisa && !delCampo) toast.error(mensajeDeErrorClases(error))
  await renovarTrasError(queryClient, claseId, error)
  if (avisa && delCampo && !montado.current) toast.error(mensajeDeErrorClases(error))
}

// Los avisos viven en los hooks y no en los callbacks de mutate (patrón T-30): corren aunque el
// componente ya no esté montado. Un error del nombre lo muestra el formulario, sin aviso. El onSuccess
// espera la lista nueva, así que el botón sigue en espera hasta que el tema ya aparece.
export const useCrearTema = (claseId: string) => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: (datos: CrearTema) =>
      api(`/api/clases/${claseId}/temas`, {
        method: "POST",
        body: datos,
        schema: temaRespuestaSchema,
      }),
    onSuccess: async () => {
      toast.success(TEXTOS_TEMAS.avisoCreado)
      await invalidarTemas(queryClient, claseId)
    },
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      return avisarErrorDelTema(queryClient, claseId, montado, error)
    },
  })
}

export const useRenombrarTema = (claseId: string) => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: ({ temaId, nombre }: VariablesDeRenombrarTema) =>
      api(`/api/clases/${claseId}/temas/${temaId}`, {
        method: "PUT",
        body: { nombre },
        schema: temaRespuestaSchema,
      }),
    onSuccess: async () => {
      toast.success(TEXTOS_TEMAS.avisoRenombrado)
      // El nombre del tema también sale en el detalle de sus tareas y de sus foros (FORO-01c2, T-03).
      await Promise.all([
        invalidarTemas(queryClient, claseId),
        queryClient.invalidateQueries({ queryKey: ["clases", claseId, "tareas"] }),
        queryClient.invalidateQueries({ queryKey: clavePrefijoDeForos(claseId) }),
      ])
    },
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      return avisarErrorDelTema(queryClient, claseId, montado, error)
    },
  })
}

// Borrar un tema pasa sus elementos a "Sin tema": cambian los temas y las listas del trabajo.
export const useBorrarTema = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (temaId: string) =>
      api(`/api/clases/${claseId}/temas/${temaId}`, {
        method: "DELETE",
        schema: sinContenidoSchema,
      }),
    onSuccess: async () => {
      toast.success(TEXTOS_TEMAS.avisoBorrado)
      // FORO-01c2 (T-03): el tema también sale en el detalle de sus foros.
      await Promise.all([
        invalidarTemasYTrabajo(queryClient, claseId),
        queryClient.invalidateQueries({ queryKey: ["clases", claseId, "tareas"] }),
        queryClient.invalidateQueries({ queryKey: clavePrefijoDeForos(claseId) }),
      ])
    },
    onError: async (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
      await renovarTrasError(queryClient, claseId, error)
    },
  })
}

// T-01 (ronda 1 de 03c2) y M-01 de su verificación. Tras "Subir"/"Bajar", una lista por sección que no
// trajo el orden nuevo (su recarga falló, o no se volvió a pedir porque no hay vista que la use) toma el
// orden de la respuesta con sus propios conteos, para que el siguiente "Subir"/"Bajar" no parta del
// orden viejo. Escribirla la daría por recién llegada: por eso queda marcada vieja enseguida (sin
// pedirla ahora), y se vuelve a pedir al montar aunque no hayan pasado 30 s. Una lista cuyo error
// reemplaza la vista (sin acceso a la clase) no se toca: su error se sigue mostrando, sin acciones.
// Una recarga que sí llegó tampoco: lo que dice el servidor manda.
const ponerElOrdenEnLasSeccionesSinElNuevo = async (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
  respuesta: ListaTemasRespuesta,
) => {
  const sinElOrdenNuevo = queryClient
    .getQueryCache()
    .findAll(filtroDeLasSecciones(claseId))
    .filter((consulta) => {
      const { status, error } = consulta.state
      if (status === "error" && errorQuitaLaVista(error)) return false
      return status === "error" || consulta.getObserversCount() === 0
    })
  await Promise.all(
    sinElOrdenNuevo.map(({ queryKey }) => {
      queryClient.setQueryData<ListaTemasRespuesta>(queryKey, (lista) =>
        lista === undefined ? lista : temasEnElOrdenDe(lista, respuesta),
      )
      return queryClient.invalidateQueries({ queryKey, exact: true, refetchType: "none" })
    }),
  )
}

// "Subir" y "Bajar" envían el orden completo; la respuesta es la lista nueva (la misma forma del GET).
// Con 409 ORDEN_DESACTUALIZADO la lista se vuelve a pedir y el aviso lo dice. CLASES-03c2 (§D-7.6): la
// respuesta trae los conteos totales, así que escribe la lista total y espera la recarga de las listas
// por sección: el botón sigue en espera hasta que la vista ya muestra el orden nuevo. T-01 (ronda 1 de
// 03c2): una lista por sección que no pudo traer el orden nuevo (su recarga falló, o no se volvió a
// pedir porque no hay vista que la use) toma, al terminar la espera, el orden de la respuesta
// (ponerElOrdenEnLasSeccionesSinElNuevo). Corre aunque la vista esté desmontada.
export const useOrdenarTemas = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: claveOrdenDeTemas(claseId),
    mutationFn: ({ temaIds }: VariablesDeOrdenarTemas) =>
      api(`/api/clases/${claseId}/temas/orden`, {
        method: "PUT",
        body: { temaIds },
        schema: listaTemasRespuestaSchema,
      }),
    onSuccess: async (respuesta) => {
      queryClient.setQueryData(claveTemas(claseId), respuesta)
      await invalidarTemasDeLasSecciones(queryClient, claseId)
      await ponerElOrdenEnLasSeccionesSinElNuevo(queryClient, claseId, respuesta)
    },
    onError: async (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
      await renovarTrasError(queryClient, claseId, error)
    },
  })
}

// CHORE-04 (§D-4, fila 29): el orden de esa clase que sigue en vuelo, aunque lo haya lanzado una vista que
// ya se desmontó. `ordenEnVuelo` pinta la espera del control que lo lanzó; `sigueEnVuelo` se lee en el
// manejador, sin esperar otro render (como useGestionEnVuelo).
export const useOrdenDeTemasEnVuelo = (claseId: string) => {
  const queryClient = useQueryClient()
  const mutationKey = claveOrdenDeTemas(claseId)
  const ordenes = useMutationState({
    filters: { mutationKey, exact: true, status: "pending" },
    select: (mutacion) => ordenDeLasVariables(mutacion.state.variables),
  })
  const ordenEnVuelo = ordenes.find((orden) => orden !== null) ?? null
  const sigueEnVuelo = () => queryClient.isMutating({ mutationKey, exact: true }) > 0
  return { ordenEnVuelo, sigueEnVuelo }
}

// Mover un elemento de tema (P-02 b: organiza la clase, no es editarlo). Cambian los conteos, las dos
// listas del trabajo y el tema del detalle de la tarea.
export const useMoverElemento = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ publicacionId, temaId }: VariablesDeMoverElemento) =>
      api(`/api/clases/${claseId}/publicaciones/${publicacionId}/tema`, {
        method: "PUT",
        body: { temaId },
        schema: moverElementoRespuestaSchema,
      }),
    onSuccess: async (_respuesta, { publicacionId, titulo, nombreDelTema }) => {
      toast.success(TEXTOS_TEMAS.avisoMovido(titulo, nombreDelTema))
      await Promise.all([
        invalidarTemasYTrabajo(queryClient, claseId),
        queryClient.invalidateQueries({ queryKey: claveTarea(claseId, publicacionId) }),
        // FORO-01d (§E11.1, nota (c)): mover un foro cambia el tema de su detalle (no sus
        // participaciones, que cuelgan de esa clave: exact).
        queryClient.invalidateQueries({ queryKey: claveForo(claseId, publicacionId), exact: true }),
        // CLASES-03d (§D-8.4): mover un recurso sube su versión; su edición se vuelve a pedir.
        queryClient.invalidateQueries({ queryKey: claveRecurso(claseId, publicacionId) }),
      ])
    },
    // CLASES-03d (§D-14): con un error con que apiClient ya redirige, la página se va y no se avisa.
    // MOVER_NO_PERMITIDO renueva las listas (CODIGOS_QUE_RENUEVAN_LOS_TEMAS): el control desaparece.
    onError: async (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
      await renovarTrasError(queryClient, claseId, error)
    },
  })
}

// CLASES-03d (§D-8.2): "Recursos" tiene su propia instancia del limitador (otra que la de
// "Actividades"). Toda lectura de GET …/recursos (primera página y "Ver más") pasa por aquí: como máximo
// 6 en vuelo y las demás en fila, en el orden en que se montan las secciones.
const limiteDeRecursos = crearLimiteDeConcurrencia(MAXIMO_LECTURAS_DE_RECURSOS_EN_VUELO)

// La primera página pide 5 y "Ver más", 20. El `signal` de TanStack Query saca de la fila a la que espera
// y cancela la que está en curso cuando la sección se desmonta.
export const useRecursos = (claseId: string, bloque: BloqueDeRecurso, tema: string) =>
  useInfiniteQuery({
    queryKey: claveRecursos(claseId, bloque, tema),
    queryFn: ({ pageParam, signal }: PaginaConCursorYSenal) => {
      const limite =
        pageParam === undefined ? LIMITE_PRIMERA_PAGINA_RECURSOS : LIMITE_PAGINAS_RECURSOS
      const parametros = new URLSearchParams({ bloque, tema, limite: String(limite) })
      if (pageParam !== undefined) parametros.set("cursor", pageParam)
      return limiteDeRecursos.ejecutar(
        () =>
          api(`/api/clases/${claseId}/recursos?${parametros.toString()}`, {
            schema: listaRecursosRespuestaSchema,
            signal,
          }),
        signal,
      )
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (ultimaPagina) => ultimaPagina.siguienteCursor ?? undefined,
  })

// §D-8.6: el recurso que se edita (con su versión y su tema). Solo lo piden los maestros de la clase y
// el admin, desde "Editar recurso".
export const useRecurso = (claseId: string, recursoId: string) =>
  useQuery({
    queryKey: claveRecurso(claseId, recursoId),
    queryFn: () =>
      api(`/api/clases/${claseId}/recursos/${recursoId}`, { schema: recursoRespuestaSchema }),
  })

// Publicar, editar o borrar un recurso cambia las listas de "Recursos" y los conteos de los temas (el
// total y, por colgar de su clave, los de cada sección).
const invalidarRecursosYTemas = async (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: clavePrefijoDeRecursos(claseId) }),
    invalidarTemas(queryClient, claseId),
  ])
}

// Un error al guardar que dice que el recurso abierto ya no es el del servidor (ya no existe, ya no se
// puede editar, se perdió el acceso) vuelve a pedirlo, con las listas: la vista se reemplaza o pierde
// `puedeEditar`. Un tema que ya no existe renueva los temas (la regla de siempre).
const renovarTrasErrorDelRecurso = async (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
  recursoId: string,
  error: unknown,
) => {
  if (!esApiError(error)) return
  // T-04 (ronda 2 de 03d): un 409 dice que el recurso en caché ya no es la versión del servidor. Se marca
  // viejo sin pedirlo: con la vista montada, la recarga la hace recargarTrasConflicto; con la vista
  // desmontada no hay recarga (§D-14) y la próxima apertura hace la lectura fresca.
  if (error.codigo === "RECURSO_MODIFICADO") {
    await queryClient.invalidateQueries({
      queryKey: claveRecurso(claseId, recursoId),
      refetchType: "none",
    })
    return
  }
  if (!CODIGOS_QUE_RENUEVAN_EL_RECURSO.includes(error.codigo)) {
    await renovarTrasError(queryClient, claseId, error)
    return
  }
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: claveRecurso(claseId, recursoId) }),
    invalidarRecursosYTemas(queryClient, claseId),
  ])
}

// §D-11 (O-16) en "Nuevo recurso" y "Editar recurso". Un error del título o de la descripción lo
// muestra el formulario solo si sigue montado; cualquier otro se avisa al momento, salvo uno con que
// apiClient ya redirige (la página se va). M-01 de la verificación de 03c2: lo que decide se lee después
// de la última espera (la renovación), porque TanStack Query espera este onError antes de llamar a los
// callbacks de mutate, y si el formulario se desmonta durante esa espera ya no pinta nada.
const avisarErrorDelRecurso = async (
  montado: RefObject<boolean>,
  modo: ModoDelRecurso,
  error: unknown,
  renovar: () => Promise<void>,
) => {
  if (errorQueRedirigeElCliente(error)) return
  const delCampo = erroresDelRecursoDeApi(error, modo) !== null
  if (!delCampo) toast.error(mensajeDeErrorClases(error))
  await renovar()
  if (delCampo && !montado.current) toast.error(mensajeDeErrorClases(error))
}

// §D-8.4: un recurso se publica por la ruta de las publicaciones, como material (el servidor le pone el
// bloque del rol del autor). Los avisos viven aquí (patrón T-30): corren aunque el formulario ya no esté.
export const useCrearRecurso = (claseId: string) => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: (datos: CrearRecurso) =>
      api(`/api/clases/${claseId}/publicaciones`, {
        method: "POST",
        body: datos,
        schema: publicacionRespuestaSchema,
      }),
    onSuccess: () => {
      void invalidarRecursosYTemas(queryClient, claseId)
      toast.success(TEXTOS_FORMULARIO_RECURSO.avisoPublicado)
    },
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      return avisarErrorDelRecurso(montado, "crear", error, () =>
        renovarTrasError(queryClient, claseId, error),
      )
    },
  })
}

// §D-8.5: editar exige la versión con que se abrió el formulario (409 RECURSO_MODIFICADO si ya es otra).
// La respuesta es el recurso guardado: se escribe en su consulta, y las listas y los temas se renuevan.
export const useEditarRecurso = (claseId: string) => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: ({ recursoId, datos }: VariablesDeEditarRecurso) =>
      api(`/api/clases/${claseId}/recursos/${recursoId}`, {
        method: "PUT",
        body: datos,
        schema: recursoRespuestaSchema,
      }),
    onSuccess: (respuesta, { recursoId }) => {
      queryClient.setQueryData(claveRecurso(claseId, recursoId), respuesta)
      void invalidarRecursosYTemas(queryClient, claseId)
      toast.success(TEXTOS_FORMULARIO_RECURSO.avisoGuardado)
    },
    onError: (error, { recursoId }) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      return avisarErrorDelRecurso(montado, "editar", error, () =>
        renovarTrasErrorDelRecurso(queryClient, claseId, recursoId, error),
      )
    },
  })
}

// §D-8.3: borrar un recurso es borrar su publicación. Al éxito, el aviso, las listas y los temas se
// renuevan y su edición sale de la caché. Con 403 o 404, el aviso y la lista se renuevan (la fila que ya
// no está desaparece y `puedeBorrar` se actualiza). La mutación sigue pendiente hasta que la lista nueva
// llegó, así que "Sí, borrar recurso" espera con ella.
export const useBorrarRecurso = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (recursoId: string) =>
      api(`/api/clases/${claseId}/publicaciones/${recursoId}`, {
        method: "DELETE",
        schema: sinContenidoSchema,
      }),
    onSuccess: async (_respuesta, recursoId) => {
      toast.success(TEXTOS_RECURSOS.avisoBorrado)
      queryClient.removeQueries({ queryKey: claveRecurso(claseId, recursoId), exact: true })
      await invalidarRecursosYTemas(queryClient, claseId)
    },
    // T-05 (ronda 2 de 03d): con 404 el recurso ya no existe y su edición sale de la caché, como con el
    // 204; con 403 sigue existiendo y su edición se marca vieja, sin pedirla.
    // Enmienda 13 (decisión (2) del humano): el 404 de esta ruta (PUBLICACION_NO_ENCONTRADA) dice "Ese
    // recurso ya no existe.", no el texto de Avisos.
    onError: async (error, recursoId) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      const recursoQueYaNoEsta = esApiError(error) && error.codigo === "PUBLICACION_NO_ENCONTRADA"
      toast.error(
        recursoQueYaNoEsta
          ? MENSAJES_ERROR_CLASES_GENERALES.recursoNoEncontrado
          : mensajeDeErrorClases(error),
      )
      if (!esApiError(error) || !CODIGOS_QUE_RENUEVAN_LOS_RECURSOS.includes(error.codigo)) return
      const deSuEdicion = { queryKey: claveRecurso(claseId, recursoId), exact: true }
      if (error.codigo === "PUBLICACION_NO_ENCONTRADA") {
        queryClient.removeQueries(deSuEdicion)
      } else {
        await queryClient.invalidateQueries({ ...deSuEdicion, refetchType: "none" })
      }
      await invalidarRecursosYTemas(queryClient, claseId)
    },
  })
}

// CLASES-03e (§D-9.4). "Dudas": la lista, de la más reciente a la más antigua, de 20 en 20.
export const useDudas = (claseId: string) =>
  useInfiniteQuery({
    queryKey: claveDudas(claseId),
    queryFn: ({ pageParam }: PaginaConCursor) =>
      api(`/api/clases/${claseId}/dudas?${conCursor(LIMITE_DUDAS, pageParam)}`, {
        schema: listaDudasRespuestaSchema,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (ultimaPagina) => ultimaPagina.siguienteCursor ?? undefined,
  })

// FORO-01c1 (§D-8.2): la lista de la sección "Foro", del más reciente al más antiguo, de 20 en 20.
export const useForos = (claseId: string) =>
  useInfiniteQuery({
    queryKey: claveListaDeForos(claseId),
    queryFn: ({ pageParam }: PaginaConCursor) =>
      api(`/api/clases/${claseId}/foros?${conCursor(LIMITE_FOROS, pageParam)}`, {
        schema: listaForosRespuestaSchema,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (ultimaPagina) => ultimaPagina.siguienteCursor ?? undefined,
  })

// Solo la lista (exact): las respuestas abiertas viven fuera de su clave.
const invalidarDudas = async (queryClient: ReturnType<typeof useQueryClient>, claseId: string) => {
  await queryClient.invalidateQueries({ queryKey: claveDudas(claseId), exact: true })
}

// Las respuestas de una duda: se piden solo mientras su bloque está desplegado (el componente que usa
// este gancho se monta al abrirlo), de la más antigua a la más reciente. `pedir` es false mientras la
// duda se borra o si ya no existe (T-02 de la ronda 1): la consulta no se vuelve a pedir.
export const useRespuestas = (claseId: string, dudaId: string, pedir = true) =>
  useInfiniteQuery({
    enabled: pedir,
    queryKey: claveRespuestas(claseId, dudaId),
    queryFn: ({ pageParam }: PaginaConCursor) =>
      api(
        `/api/clases/${claseId}/dudas/${dudaId}/respuestas?${conCursor(LIMITE_RESPUESTAS, pageParam)}`,
        { schema: listaComentariosRespuestaSchema },
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (ultimaPagina) => ultimaPagina.siguienteCursor ?? undefined,
  })

// El conteo de respuestas de cada duda vive en la lista: tras responder o borrar una respuesta se
// renuevan las respuestas de esa duda y la lista.
const invalidarRespuestasYDudas = async (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
  dudaId: string,
) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: claveRespuestas(claseId, dudaId) }),
    invalidarDudas(queryClient, claseId),
  ])
}

// §D-9.4: con DUDA_NO_ENCONTRADA, RESPUESTA_NO_ENCONTRADA o BORRADO_NO_PERMITIDO lo que se ve ya no es lo
// del servidor: la lista (y las respuestas de esa duda) se renuevan; la duda que ya no está desaparece y
// `puedeBorrar` se actualiza.
const renuevaLasDudas = (error: unknown): boolean =>
  esApiError(error) && CODIGOS_QUE_RENUEVAN_LAS_DUDAS.includes(error.codigo)

// T-02 (ronda 1 de 03e): tras un error de una acción sobre una respuesta. Si la duda ya no existe, solo se
// renueva la lista (la fila y su bloque salen con ella): volver a pedir sus respuestas daría otro 404 que
// el bloque pintaría como un error en la fila, además del aviso. Con cualquier otro código que renueva, la
// duda sigue y se renuevan sus respuestas y la lista.
const renovarTrasErrorDeRespuesta = async (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
  dudaId: string,
  error: unknown,
) => {
  if (!renuevaLasDudas(error)) return
  if (esDudaNoEncontrada(error)) {
    await invalidarDudas(queryClient, claseId)
    return
  }
  await invalidarRespuestasYDudas(queryClient, claseId, dudaId)
}

// T-02 (ronda 1 de 03e): un GET de las respuestas que dice que la duda ya no existe (se abrió o se pidió
// "Ver más" de una duda que otra persona borró) renueva la lista, para que la fila salga. Una vez por
// fallo; el bloque muestra mientras tanto su único mensaje, sin aviso.
export const useRenovarSiLaDudaYaNoEsta = (
  claseId: string,
  errorUpdateCount: number,
  error: unknown,
) => {
  const queryClient = useQueryClient()
  const fallosVistos = useRef(errorUpdateCount)
  useEffect(() => {
    if (fallosVistos.current === errorUpdateCount) return
    fallosVistos.current = errorUpdateCount
    if (!esDudaNoEncontrada(error)) return
    void invalidarDudas(queryClient, claseId)
  }, [errorUpdateCount, error, queryClient, claseId])
}

// CHORE-06b (§D-5, hermano de T-02 de CLASES-03e): abrir los comentarios o pedir "Ver más comentarios"
// de una publicación que otra persona borró renueva las listas de Avisos y de Recursos, para que la fila
// salga. Una vez por fallo; el bloque muestra mientras tanto su único mensaje, sin aviso. Con la clave
// (clase y publicación): si cambia, empieza de cero sin renovar (Regla de la clave).
export const useRenovarSiLaPublicacionYaNoEsta = (
  claseId: string,
  publicacionId: string,
  errorUpdateCount: number,
  error: unknown,
) => {
  const queryClient = useQueryClient()
  const fallosVistos = useRef(errorUpdateCount)
  const clave = `${claseId}:${publicacionId}`
  const clavePrevia = useRef(clave)
  useEffect(() => {
    if (clavePrevia.current !== clave) {
      clavePrevia.current = clave
      fallosVistos.current = errorUpdateCount
      return
    }
    if (fallosVistos.current === errorUpdateCount) return
    fallosVistos.current = errorUpdateCount
    if (!esApiError(error) || error.codigo !== "PUBLICACION_NO_ENCONTRADA") return
    void invalidarMuro(queryClient, claseId)
    void queryClient.invalidateQueries({ queryKey: clavePrefijoDeRecursos(claseId) })
  }, [errorUpdateCount, error, queryClient, claseId, clave])
}

// §D-11 (O-16) en "Publicar duda" y "Responder": un error del texto lo muestra el formulario solo si
// sigue montado; cualquier otro se avisa al momento, salvo uno con que apiClient ya redirige (la página
// se va). Lo que decide si el formulario sigue montado se lee DESPUÉS de la última espera (la
// renovación), porque TanStack Query espera este onError antes de llamar a los callbacks de mutate y el
// formulario puede desmontarse durante esa espera (M-01 de la verificación de 03c2).
const avisarErrorDelTexto = async (
  montado: RefObject<boolean>,
  delCampo: boolean,
  error: unknown,
  renovar: () => Promise<void>,
) => {
  if (errorQueRedirigeElCliente(error)) return
  if (!delCampo) toast.error(mensajeDeErrorClases(error))
  await renovar()
  if (delCampo && !montado.current) toast.error(mensajeDeErrorClases(error))
}

// Los avisos viven en los ganchos (patrón T-30): corren aunque el formulario ya no esté montado.
export const useCrearDuda = (claseId: string) => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: (datos: CrearDuda) =>
      api(`/api/clases/${claseId}/dudas`, {
        method: "POST",
        body: datos,
        schema: dudaRespuestaSchema,
      }),
    onSuccess: () => {
      void invalidarDudas(queryClient, claseId)
      toast.success(TEXTOS_DUDAS.avisoPublicada)
    },
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      return avisarErrorDelTexto(montado, erroresDeLaDudaDeApi(error) !== null, error, async () => {
        if (renuevaLasDudas(error)) await invalidarDudas(queryClient, claseId)
      })
    },
  })
}

// "Marcar como resuelta" / "Quitar «Resuelta»" (P-07: maestros de la clase y admin). La mutación sigue
// pendiente hasta que la lista nueva llegó: el botón sigue en espera y cambia de texto con el dato del
// servidor, sin desmontarse.
export const useMarcarDuda = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ dudaId, resuelta }: VariablesDeMarcarDuda) =>
      api(`/api/clases/${claseId}/dudas/${dudaId}/resuelta`, {
        method: "PUT",
        body: { resuelta },
        schema: dudaRespuestaSchema,
      }),
    onSuccess: async (_respuesta, { resuelta }) => {
      toast.success(resuelta ? TEXTOS_DUDAS.avisoMarcada : TEXTOS_DUDAS.avisoDesmarcada)
      await invalidarDudas(queryClient, claseId)
    },
    onError: async (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
      if (renuevaLasDudas(error)) await invalidarDudas(queryClient, claseId)
    },
  })
}

// T-03 (ronda 2 de 03e) y T-05 (ronda 3): las respuestas de una duda que se va (se borró o ya no existe)
// salen de la caché cuando nadie las observa, nunca antes. Con TanStack Query 5.103.2, quitar la consulta con
// su observador montado hace que el siguiente pintado construya una consulta nueva sin datos (isPending) y
// el bloque cambie lo que se veía por "Cargando…". Y como plegar y desplegar el bloque mientras llega la
// lista crea otra consulta (vacía, desactivada), la escucha no termina con el primer observador que se va:
// cada consulta de esa clave que se queda sin observadores sale, hasta que la duda ya no está en la lista
// y no queda ninguna consulta de sus respuestas. Si la lista sale de la caché (cerrar sesión), deja de
// escuchar: la caché ya se vació.
const quitarRespuestasDeUnaDudaQueSeVa = (
  queryClient: ReturnType<typeof useQueryClient>,
  claseId: string,
  dudaId: string,
) => {
  const filtro = { queryKey: claveRespuestas(claseId, dudaId), exact: true }
  const hashDeLasRespuestas = hashKey(claveRespuestas(claseId, dudaId))
  const hashDeLaLista = hashKey(claveDudas(claseId))
  const cache = queryClient.getQueryCache()
  const quitarSiNadieLaObserva = () => {
    const consulta = cache.find(filtro)
    if (consulta === undefined || consulta.getObserversCount() > 0) return
    queryClient.removeQueries(filtro)
  }
  const sigueEnLaLista = () =>
    queryClient
      .getQueryData<InfiniteData<ListaDudasRespuesta>>(claveDudas(claseId))
      ?.pages.some((pagina) => pagina.dudas.some(({ id }) => id === dudaId)) === true
  quitarSiNadieLaObserva()
  const dejarDeEscuchar = cache.subscribe((evento) => {
    if (evento.query.queryHash === hashDeLaLista && evento.type === "removed") {
      dejarDeEscuchar()
      return
    }
    if (evento.query.queryHash === hashDeLasRespuestas && evento.type === "observerRemoved") {
      quitarSiNadieLaObserva()
    }
    if (sigueEnLaLista() || cache.find(filtro) !== undefined) return
    dejarDeEscuchar()
  })
}

// Borrar una duda borra sus respuestas (DH-05): al éxito, sus respuestas salen de la caché (cuando su
// bloque se cierra, T-03 y T-05) y la lista se renueva; con 404 también salen (la duda ya no está). La mutación
// sigue pendiente hasta que la lista nueva llegó, así que "Sí, borrar duda" espera con ella.
export const useBorrarDuda = (claseId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (dudaId: string) =>
      api(`/api/clases/${claseId}/dudas/${dudaId}`, {
        method: "DELETE",
        schema: sinContenidoSchema,
      }),
    onSuccess: async (_respuesta, dudaId) => {
      toast.success(TEXTOS_DUDAS.avisoBorrada)
      quitarRespuestasDeUnaDudaQueSeVa(queryClient, claseId, dudaId)
      await invalidarDudas(queryClient, claseId)
    },
    onError: async (error, dudaId) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
      if (!renuevaLasDudas(error)) return
      if (esDudaNoEncontrada(error)) quitarRespuestasDeUnaDudaQueSeVa(queryClient, claseId, dudaId)
      await invalidarDudas(queryClient, claseId)
    },
  })
}

export const useResponder = (claseId: string, dudaId: string) => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: (datos: CrearRespuesta) =>
      api(`/api/clases/${claseId}/dudas/${dudaId}/respuestas`, {
        method: "POST",
        body: datos,
        schema: comentarioRespuestaSchema,
      }),
    onSuccess: () => {
      void invalidarRespuestasYDudas(queryClient, claseId, dudaId)
      toast.success(TEXTOS_RESPUESTAS.avisoPublicada)
    },
    onError: (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      return avisarErrorDelTexto(montado, erroresDeLaRespuestaDeApi(error) !== null, error, () =>
        renovarTrasErrorDeRespuesta(queryClient, claseId, dudaId, error),
      )
    },
  })
}

export const useBorrarRespuesta = (claseId: string, dudaId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (respuestaId: string) =>
      api(`/api/clases/${claseId}/dudas/${dudaId}/respuestas/${respuestaId}`, {
        method: "DELETE",
        schema: sinContenidoSchema,
      }),
    onSuccess: async () => {
      toast.success(TEXTOS_RESPUESTAS.avisoBorrada)
      await invalidarRespuestasYDudas(queryClient, claseId, dudaId)
    },
    onError: async (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
      await renovarTrasErrorDeRespuesta(queryClient, claseId, dudaId, error)
    },
  })
}

export const useCategorias = (claseId: string, enabled = true) =>
  useQuery({ ...consultaCategorias(claseId), enabled })

// La lista de categorías que hay en la caché (la que dejó la última respuesta del servidor): el editor
// parte de ella tras un conflicto.
export const useCategoriasEnCache = (claseId: string) => {
  const queryClient = useQueryClient()
  return () => queryClient.getQueryData(consultaCategorias(claseId).queryKey)
}

// Las categorías se guardan en bloque (S-06). La respuesta es la lista guardada. Un error de una fila
// o de la lista lo muestra el editor; un conflicto (una categoría que ganó tareas o que ya no existe)
// avisa con el mensaje del servidor y vuelve a pedir la lista antes de terminar.
export const useGuardarCategorias = (claseId: string) => {
  const queryClient = useQueryClient()
  const montado = useMontado()
  return useMutation({
    mutationFn: (datos: ReemplazarCategorias) =>
      api(`/api/clases/${claseId}/categorias`, {
        method: "PUT",
        body: datos,
        schema: listaCategoriasRespuestaSchema,
      }),
    onSuccess: async (respuesta) => {
      queryClient.setQueryData(claveCategorias(claseId), respuesta)
      toast.success(TEXTOS_CATEGORIAS.avisoGuardadas)
      // La categoría y su peso también salen en el detalle de las tareas y de los foros (FORO-01c2, T-03).
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["clases", claseId, "tareas"] }),
        queryClient.invalidateQueries({ queryKey: clavePrefijoDeForos(claseId) }),
      ])
    },
    onError: async (error) => {
      marcarViejoElDetalleAnteClaseArchivada(queryClient, claseId, error)
      // T-03 (ronda 3 de 01d1), como useComentar: el error de una fila lo pinta el editor solo si sigue
      // montado; si no (la clase se archivó o la persona salió), se avisa.
      if (montado.current && erroresDeCategoriasDeApi(error, []) !== null) return
      if (errorQueRedirigeElCliente(error)) return
      toast.error(mensajeDeErrorClases(error))
      if (!esApiError(error) || !CODIGOS_QUE_RENUEVAN_LAS_CATEGORIAS.includes(error.codigo)) return
      await queryClient.invalidateQueries({ queryKey: claveCategorias(claseId) })
    },
  })
}

// CLASES-03 (§D-7.2, DH-03): el indicador de la sección activa toma la posición y el ancho de su
// opción (cada una a su ancho natural). Se mide antes de pintar al montar y al cambiar la sección
// activa, y solo entonces el panel se desplaza para dejar la opción a la vista (la página nunca). Un
// ResizeObserver sobre la lista y la carga de las fuentes vuelven a medir sin desplazar, si existen
// en el entorno. Sin sección activa (activa < 0) no mide.
// CLASES-03c1 (T-01 de la ronda 1): el indicador solo se desliza al cambiar de una sección a otra de
// la misma clase. Sin sección activa se olvida la medida, y la de otra clase (otra `base`) no se
// devuelve: al entrar, al volver de una pantalla sin sección o al cambiar de clase, el indicador no
// está en la página cuando se mide y aparece ya en su lugar, sin una posición vieja desde la que
// deslizarse.
export const useIndicadorDeSecciones = (activa: number, base: string) => {
  const panelRef = useRef<HTMLDivElement>(null)
  const listaRef = useRef<HTMLUListElement>(null)
  const [medida, setMedida] = useState<MedidaDelIndicadorDeLaClase | null>(null)
  // Se olvida durante el render (no en un efecto), en cuanto no hay sección activa.
  if (activa < 0 && medida !== null) setMedida(null)

  useLayoutEffect(() => {
    const opcion = opcionDeLaLista(listaRef.current, activa)
    if (opcion === null) return
    setMedida(conservarSiIgual({ ...medidaDelIndicador(opcion), base }))
    const panel = panelRef.current
    const lista = listaRef.current
    if (panel === null || lista === null) return
    // T-02: la opción se lleva a las coordenadas del área desplazable del panel (con su relleno).
    const enElPanel = opcionEnElPanel(
      opcion,
      lista.getBoundingClientRect().left,
      posicionDelPanel(panel),
    )
    const destino = desplazamientoParaVer(panel, enElPanel)
    if (destino === null) return
    panel.scrollLeft = destino
  }, [activa, base])

  useEffect(() => {
    const lista = listaRef.current
    if (activa < 0 || lista === null) return
    let vigente = true
    const volverAMedir = () => {
      const opcion = opcionDeLaLista(listaRef.current, activa)
      if (!vigente || opcion === null) return
      setMedida(conservarSiIgual({ ...medidaDelIndicador(opcion), base }))
    }
    const observador =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(volverAMedir)
    observador?.observe(lista)
    if ("fonts" in document && document.fonts !== undefined) {
      void document.fonts.ready.then(volverAMedir)
    }
    return () => {
      vigente = false
      observador?.disconnect()
    }
  }, [activa, base])

  const medidaDeLaClase = medida !== null && medida.base === base ? medida : null
  return { panelRef, listaRef, medida: medidaDeLaClase }
}

// El <li> de la sección activa (null sin sección activa o si la lista todavía no está).
const opcionDeLaLista = (lista: HTMLUListElement | null, activa: number): HTMLElement | null => {
  if (activa < 0 || lista === null) return null
  const opcion = lista.children[activa]
  return opcion instanceof HTMLElement ? opcion : null
}

// Una medida igual a la anterior (en la misma clase) no vuelve a pintar el indicador.
const conservarSiIgual =
  (nueva: MedidaDelIndicadorDeLaClase) =>
  (previa: MedidaDelIndicadorDeLaClase | null): MedidaDelIndicadorDeLaClase =>
    previa !== null &&
    previa.base === nueva.base &&
    previa.x === nueva.x &&
    previa.ancho === nueva.ancho
      ? previa
      : nueva

// Lo que opcionEnElPanel necesita del panel: su borde izquierdo en la ventana, su borde y su
// desplazamiento.
const posicionDelPanel = (panel: HTMLElement): PosicionDelPanel => ({
  left: panel.getBoundingClientRect().left,
  clientLeft: panel.clientLeft,
  scrollLeft: panel.scrollLeft,
})

// ENVIVO-01g2b (§E-01g2b.2, §E-01g2b.R y §E-01g2b.P, M-01): al salir de la pantalla completa, solo el
// reproductor que entró lleva el foco perdido a su botón (con dos grabaciones abiertas, la otra no se
// mueve). Cada reproductor recuerda qué iframe suyo entró (el mismo dato que se compara con
// document.fullscreenElement); uno que no entró nunca mueve el foco. Si el foco quedó en el
// reproductor, no se mueve. La escucha se quita al desmontar.
// ENVIVO-01g2c (§E-01g2c.3 (a1), DH-48 (a), N-03): la guarda del clic se suelta también con las señales
// del navegador de su propio iframe (fullscreenerror con ese target, o fullscreenchange con ese
// elemento en pantalla completa); la de otra fila no la suelta. El aviso sigue saliendo solo del
// rechazo de la promesa. Sin temporizadores.
export const usePantallaCompleta = (
  iframeRef: RefObject<HTMLIFrameElement | null>,
  botonRef: RefObject<HTMLButtonElement | null>,
  pidiendoRef: RefObject<boolean>,
) => {
  const iframeEnPantallaCompletaRef = useRef<HTMLIFrameElement | null>(null)
  useEffect(() => {
    const alCambiar = () => {
      // N-02: sin la API (jsdom, o solo con prefijo), la propiedad es undefined: nada en pantalla
      // completa.
      const actual = document.fullscreenElement ?? null
      const iframe = iframeRef.current
      if (iframe !== null && actual === iframe) {
        iframeEnPantallaCompletaRef.current = iframe
        pidiendoRef.current = false
        return
      }
      const entro = iframeEnPantallaCompletaRef.current
      if (entro === null) return
      iframeEnPantallaCompletaRef.current = null
      if (actual !== null || !focoPerdido(document)) return
      botonRef.current?.focus()
    }
    const alFallar = (evento: Event) => {
      const iframe = iframeRef.current
      if (iframe === null || evento.target !== iframe) return
      pidiendoRef.current = false
    }
    document.addEventListener("fullscreenchange", alCambiar)
    document.addEventListener("fullscreenerror", alFallar)
    return () => {
      document.removeEventListener("fullscreenchange", alCambiar)
      document.removeEventListener("fullscreenerror", alFallar)
    }
  }, [iframeRef, botonRef, pidiendoRef])
}

// ENVIVO-01g2b (§E-01g2b.3, C1 y N-01) y ENVIVO-01g2c (§E-01g2c.2, M-02): el estado de cada llegada a
// Recursos con el estado de «Ir a Recursos», por objeto location. React Router crea uno por navegación
// (también al volver con atrás), así que cada llegada se atiende aparte; un montaje nuevo sin navegar
// ve el mismo objeto. Al recargar, la memoria empieza vacía. Lo que el router ya no usa no se retiene.
// `enfocada`: el foco ya fue al h2 (una sola vez por llegada). `terminada`: la persona ya actuó; solo
// ella la marca, nunca la limpieza del efecto.
const estadoDeLasLlegadas = new WeakMap<object, { enfocada: boolean; terminada: boolean }>()

// La llegada pone el foco una vez en el h2 «Grabaciones», sin desplazar, y sostiene el título arriba
// (scrollIntoView con block start, sin animación) al empezar, en el cuadro siguiente y con cada cambio
// de altura de la página: lo de arriba carga después y lo empujaba fuera de la ventana. Termina cuando
// la persona actúa (toca, rueda, dedo o tecla) o mueve el foco a otro elemento; no hay fin por la carga
// ni por quietud (M-01). La limpieza del efecto (desmontaje, otra location o la de StrictMode) quita
// todo sin terminar la llegada, así que la segunda pasada o un remontaje antes de que la persona actúe
// retoman el sostén sin volver a enfocar. El estado de la navegación nunca se limpia: un replace sería
// otra location.key y contaría como pulsar «Recursos».
export const useIrAGrabacionesAlLlegar = (encabezadoRef: RefObject<HTMLHeadingElement | null>) => {
  const location = useLocation()
  useEffect(() => {
    if (!vaHaciaGrabaciones(location.state)) return
    const encabezado = encabezadoRef.current
    if (encabezado === null) return
    const llegada = estadoDeLasLlegadas.get(location) ?? { enfocada: false, terminada: false }
    estadoDeLasLlegadas.set(location, llegada)
    if (llegada.terminada) return
    if (llegada.enfocada === false) {
      encabezado.focus({ preventScroll: true })
      llegada.enfocada = true
    }

    const llevarArriba = () => {
      encabezado.scrollIntoView({ block: "start" })
    }
    const conCuadros = typeof requestAnimationFrame !== "undefined"
    const cuadros: number[] = []
    const enElCuadroSiguiente = (llamar: () => void) => {
      if (conCuadros) {
        cuadros.push(requestAnimationFrame(llamar))
        return
      }
      cuadros.push(window.setTimeout(llamar, 0))
    }
    const observador =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(llevarArriba)

    const limpiar = () => {
      for (const evento of EVENTOS_QUE_TERMINAN_LA_LLEGADA) {
        window.removeEventListener(evento, terminar, { capture: true })
      }
      encabezado.removeEventListener("focusout", alSalirDelEncabezado)
      observador?.disconnect()
      for (const cuadro of cuadros) {
        if (conCuadros) cancelAnimationFrame(cuadro)
        else window.clearTimeout(cuadro)
      }
      cuadros.length = 0
    }
    const terminar = () => {
      llegada.terminada = true
      limpiar()
    }
    // El foco que pasa a otro elemento conectado (no <body>) es una acción de la persona. Si el h2 sale
    // del documento (un remontaje), no lo es.
    const terminaSiElFocoEstaEnOtroElemento = (destino: Element | null) => {
      if (destino === null || destino === encabezado || destino === document.body) return
      if (!destino.isConnected) return
      terminar()
    }
    const alSalirDelEncabezado = (evento: FocusEvent) => {
      if (evento.relatedTarget instanceof Element) {
        terminaSiElFocoEstaEnOtroElemento(evento.relatedTarget)
        return
      }
      enElCuadroSiguiente(() => {
        terminaSiElFocoEstaEnOtroElemento(document.activeElement)
      })
    }

    for (const evento of EVENTOS_QUE_TERMINAN_LA_LLEGADA) {
      window.addEventListener(evento, terminar, { capture: true, passive: true })
    }
    encabezado.addEventListener("focusout", alSalirDelEncabezado)
    llevarArriba()
    if (conCuadros) enElCuadroSiguiente(llevarArriba)
    observador?.observe(document.body)
    return limpiar
  }, [location, encabezadoRef])
}
