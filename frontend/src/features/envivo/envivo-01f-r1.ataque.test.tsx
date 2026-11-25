// Ataque del Tester (ENVIVO-01f, ronda 1): la página «Clases en vivo» con el router real (`rutas`) y la
// configuración de TanStack Query de app/providers.tsx. El arnés (el servidor doble de las rutas 1 a 5
// de 01b y del marco de la clase) es una copia del de caminos-01f.test.tsx, para no depender de él.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

// ---------- El servidor doble de «Clases en vivo» (rutas 1 a 5 de 01b) y del marco de la clase ----------

type Rol = "estudiante" | "maestro" | "admin"
type Momento = "proximas" | "pasadas"

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const OTRA_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d02"
const BASES: Record<Rol, string> = {
  estudiante: "/estudiante/clases",
  maestro: "/maestro/clases",
  admin: "/admin/clases",
}
const MAESTRO = { id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }
const URL_DEL_AULA = "https://aula.ejemplo.mx/bigbluebutton/api/join?checksum=FIRMA-SECRETA-01F"
const ESPERA = { timeout: 5000 }
// Martes 1 de diciembre de 2026, 10:00 en la hora local (reloj fijo, que avanza con el tiempo real).
const AHORA = new Date(2026, 11, 1, 10, 0)
const ARCHIVADA_EN = "2026-11-20T15:00:00.000Z"

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const errorJson = (estado: number, codigo: string, mensaje: string) =>
  respuestaJson(estado, { error: { codigo, mensaje } })
const sinRed = () => Promise.reject(new TypeError("Failed to fetch"))

// Retiene una respuesta hasta que la prueba la suelta.
const retenida = () => {
  let soltar: (respuesta: Response | Promise<Response>) => void = () => undefined
  const promesa = new Promise<Response>((resolver) => {
    soltar = resolver
  })
  return { promesa, soltar: (respuesta: Response | Promise<Response>) => soltar(respuesta) }
}

interface SesionDoble {
  id: string
  titulo: string
  inicio: string
  duracionMinutos: number
  abierta: boolean
  version: number
}

const idSesion = (n: number) => `5a5b3c4d-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`
const hoyALas = (hora: number, minuto = 0) => new Date(2026, 11, 1, hora, minuto).toISOString()
const enDias = (dias: number, hora = 18) => new Date(2026, 11, 1 + dias, hora, 0).toISOString()
const sesion = (n: number, inicio: string, extra: Partial<SesionDoble> = {}): SesionDoble => ({
  id: idSesion(n),
  titulo: `Clase ${String(n)}`,
  inicio,
  duracionMinutos: 60,
  abierta: false,
  version: 0,
  ...extra,
})

interface DeLaClase {
  nombre: string
  archivada: boolean
  proximas: SesionDoble[]
  pasadas: SesionDoble[]
}

interface Llamada {
  metodo: string
  url: URL
  cuerpo: unknown
}

const ordenar = (filas: SesionDoble[], momento: Momento) =>
  filas.sort((a, b) =>
    momento === "proximas" ? a.inicio.localeCompare(b.inicio) : b.inicio.localeCompare(a.inicio),
  )

const crearServidor = (rol: Rol) => {
  const estado = {
    clases: {
      [CLASE_ID]: {
        nombre: "Historia",
        archivada: false,
        proximas: [sesion(1, hoyALas(18)), sesion(2, enDias(1))],
        pasadas: [sesion(3, enDias(-1), { abierta: true }), sesion(4, enDias(-2))],
      },
      [OTRA_ID]: {
        nombre: "Química",
        archivada: false,
        proximas: [sesion(11, enDias(2), { titulo: "Química en vivo" })],
        pasadas: [],
      },
    } as Record<string, DeLaClase>,
    // Respuesta propia para una petición (null: la de siempre).
    falla: (() => null) as (llamada: Llamada) => Response | Promise<Response> | null,
    // Filas que el servidor repite al inicio de la página siguiente (para la unión sin repetidas).
    repetirEnLaSiguiente: false,
    inesperadas: [] as string[],
    siguiente: 100,
  }
  const vista = (s: SesionDoble) =>
    rol === "estudiante"
      ? {
          id: s.id,
          titulo: s.titulo,
          inicio: s.inicio,
          duracionMinutos: s.duracionMinutos,
          abierta: s.abierta,
          puedeGestionar: false,
          puedeIniciar: false,
        }
      : { ...s, puedeGestionar: !s.abierta, puedeIniciar: true }
  const buscar = (clase: DeLaClase, id: string) => {
    for (const momento of ["proximas", "pasadas"] as const) {
      const fila = clase[momento].find((s) => s.id === id)
      if (fila !== undefined) return { fila, momento }
    }
    return null
  }
  const noEncontrada = () =>
    errorJson(404, "SESION_NO_ENCONTRADA", "Esa clase en vivo ya no existe.")
  const fetchMock = vi.fn<typeof fetch>(async (entrada, init) => {
    const url = new URL(String(entrada), "http://x")
    const metodo = init?.method ?? "GET"
    const cuerpo = typeof init?.body === "string" ? (JSON.parse(init.body) as unknown) : undefined
    if (url.pathname === "/api/auth/refrescar") {
      return respuestaJson(200, { tokenAcceso: "restaurado" })
    }
    if (url.pathname === "/api/me") {
      return respuestaJson(200, {
        id: "4a4b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09",
        nombre: "Ana López",
        email: "ana@ejemplo.mx",
        rol,
        debeCambiarContrasena: false,
        accesoRestringido: false,
      })
    }
    const propia = estado.falla({ metodo, url, cuerpo })
    if (propia !== null) return propia
    if (url.pathname === "/api/clases/inscritas" || url.pathname === "/api/clases/impartidas") {
      return respuestaJson(200, { clases: [], total: 0, siguienteCursor: null })
    }
    const deLaClase = /^\/api\/clases\/([^/]+)(\/.*)?$/.exec(url.pathname)
    const clase = deLaClase === null ? undefined : estado.clases[deLaClase[1] ?? ""]
    if (deLaClase === null || clase === undefined) {
      estado.inesperadas.push(`${metodo} ${url.pathname}${url.search}`)
      return errorJson(500, "ERROR_INTERNO", "no esperada")
    }
    const claseId = deLaClase[1] ?? ""
    const resto = deLaClase[2] ?? ""
    if (resto === "" && metodo === "GET") {
      return respuestaJson(200, {
        clase: {
          id: claseId,
          nombre: clase.nombre,
          descripcion: null,
          maestro: MAESTRO,
          maestros: [MAESTRO],
          archivadaEn: clase.archivada ? ARCHIVADA_EN : null,
        },
      })
    }
    if (resto === "/codigo") return respuestaJson(200, { codigo: "ABCDEFG" })
    if (resto === "/publicaciones" && metodo === "GET") {
      return respuestaJson(200, { publicaciones: [], siguienteCursor: null })
    }
    if (resto === "/sesiones-en-vivo" && metodo === "GET") {
      const momento = url.searchParams.get("momento") as Momento
      const filas = clase[momento]
      const limite = Number(url.searchParams.get("limite") ?? "20")
      const cursor = url.searchParams.get("cursor")
      let inicio = 0
      if (cursor !== null) {
        const indice = filas.findIndex((fila) => fila.id === cursor)
        if (indice === -1) return errorJson(400, "VALIDACION", "cursor: no es válido")
        inicio = indice + 1
      }
      const pagina = filas.slice(inicio, inicio + limite)
      const repetida = cursor !== null && estado.repetirEnLaSiguiente ? filas.slice(0, 1) : []
      const ultima = pagina.at(-1)
      const hay = filas.length > inicio + limite && ultima !== undefined
      return respuestaJson(200, {
        sesiones: [...repetida, ...pagina].map(vista),
        siguienteCursor: hay ? ultima.id : null,
        siguienteCursorInicio: hay ? ultima.inicio : null,
      })
    }
    if (resto === "/sesiones-en-vivo" && metodo === "POST") {
      if (clase.archivada) {
        return errorJson(
          409,
          "CLASE_ARCHIVADA",
          "Esta clase está archivada: solo se puede consultar.",
        )
      }
      const datos = cuerpo as { titulo: string; inicio: string | null; duracionMinutos: number }
      estado.siguiente += 1
      const nueva = sesion(estado.siguiente, datos.inicio ?? new Date().toISOString(), {
        titulo: datos.titulo,
        duracionMinutos: datos.duracionMinutos,
      })
      clase.proximas.push(nueva)
      ordenar(clase.proximas, "proximas")
      return respuestaJson(201, { sesion: vista(nueva) })
    }
    const deLaSesion = /^\/sesiones-en-vivo\/([^/]+)(\/entrada)?$/.exec(resto)
    if (deLaSesion !== null) {
      const encontrada = buscar(clase, deLaSesion[1] ?? "")
      if (encontrada === null) return noEncontrada()
      const { fila, momento } = encontrada
      if (deLaSesion[2] === "/entrada" && metodo === "POST") {
        if (rol === "estudiante" && !fila.abierta) {
          return errorJson(
            409,
            "CLASE_EN_VIVO_NO_INICIADA",
            "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.",
          )
        }
        if (rol !== "estudiante") fila.abierta = true
        return respuestaJson(200, { url: URL_DEL_AULA })
      }
      if (fila.abierta) {
        return errorJson(
          409,
          "SESION_YA_INICIADA",
          "Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.",
        )
      }
      if (metodo === "DELETE") {
        clase[momento] = clase[momento].filter((s) => s.id !== fila.id)
        return new Response(null, { status: 204 })
      }
      if (metodo === "PUT") {
        const datos = cuerpo as {
          titulo: string
          inicio: string
          duracionMinutos: number
          version: number
        }
        if (datos.version !== fila.version) {
          return errorJson(
            409,
            "SESION_MODIFICADA",
            "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.",
          )
        }
        fila.titulo = datos.titulo
        fila.inicio = datos.inicio
        fila.duracionMinutos = datos.duracionMinutos
        fila.version += 1
        ordenar(clase[momento], momento)
        return respuestaJson(200, { sesion: vista(fila) })
      }
    }
    estado.inesperadas.push(`${metodo} ${url.pathname}${url.search}`)
    return errorJson(500, "ERROR_INTERNO", "no esperada")
  })
  vi.stubGlobal("fetch", fetchMock)
  return { estado, fetchMock }
}

type FetchMock = ReturnType<typeof crearServidor>["fetchMock"]

const llamadasDe = (fetchMock: FetchMock, metodo: string, final: string) =>
  fetchMock.mock.calls
    .filter(([, init]) => (init?.method ?? "GET") === metodo)
    .map(([entrada, init]) => ({
      url: new URL(String(entrada), "http://x"),
      cuerpo: typeof init?.body === "string" ? (JSON.parse(init.body) as unknown) : undefined,
    }))
    .filter(({ url }) => url.pathname.endsWith(final))

const listasPedidas = (fetchMock: FetchMock, momento: Momento, claseId = CLASE_ID) =>
  llamadasDe(fetchMock, "GET", `/api/clases/${claseId}/sesiones-en-vivo`).filter(
    ({ url }) => url.searchParams.get("momento") === momento,
  )

const nuevoCliente = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
  })

const EN_VIVO = (rol: Rol, claseId = CLASE_ID) => `${BASES[rol]}/${claseId}/en-vivo`
const AVISOS = (rol: Rol, claseId = CLASE_ID) => `${BASES[rol]}/${claseId}`

const montar = async (entradas: string[], cliente?: QueryClient) => {
  const { rutas } = await import("@/app/router")
  const router = createMemoryRouter(rutas, { initialEntries: entradas })
  const arbol = <RouterProvider router={router} />
  const vista = render(
    cliente === undefined ? (
      <Providers>{arbol}</Providers>
    ) : (
      <QueryClientProvider client={cliente}>{arbol}</QueryClientProvider>
    ),
  )
  return { router, vista }
}

const reposar = (ms = 150) => act(() => new Promise((resolver) => setTimeout(resolver, ms)))

const esperarPagina = () =>
  screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)

const listaDe = (nombre: "Próximas" | "Anteriores") => {
  const encabezado = screen.getByRole("heading", { level: 3, name: nombre })
  const seccion = encabezado.closest("section")
  if (seccion === null) throw new Error(`Precondición: la lista «${nombre}»`)
  return seccion
}

const filaDe = async (titulo: string) => {
  const encabezado = await screen.findByRole("heading", { level: 4, name: titulo }, ESPERA)
  const fila = encabezado.closest("li")
  if (fila === null) throw new Error(`Precondición: la fila «${titulo}»`)
  return fila
}

const enlaceEnVivo = () => screen.getByRole("link", { name: "Clases en vivo" })

interface Pestana {
  opener: unknown
  location: { replace: ReturnType<typeof vi.fn> }
  close: ReturnType<typeof vi.fn>
}

let pestana: Pestana
let abrir: ReturnType<typeof vi.fn>

beforeAll(async () => {
  await import("@/app/router")
}, 60_000)

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], shouldAdvanceTime: true, now: AHORA })
  aviso.mockClear()
  aviso.success.mockClear()
  aviso.error.mockClear()
  vi.mocked(irA).mockClear()
  pestana = { opener: { soyLaPlataforma: true }, location: { replace: vi.fn() }, close: vi.fn() }
  abrir = vi.fn(() => pestana)
  vi.stubGlobal("open", abrir)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

const T16 = "No pudimos cargar las clases en vivo. Revisa tu conexión e inténtalo de nuevo."

const T17 = "No pudimos actualizar las clases en vivo. Mostramos la última versión que tenemos."

const ID_AVISO = "envivo-recarga"

type Estado = ReturnType<typeof crearServidor>["estado"]
type Camino = "pulsar" | "avisos" | "otra-clase" | "historial"

const T27 = "No pudimos guardar la clase en vivo. Inténtalo de nuevo."
const T29 = "No pudimos abrir el aula. Inténtalo de nuevo."
const T34 = "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar."
const T37 = "No tienes acceso a esta clase."
const T39 = "No pudimos cargar la clase en vivo actual. Revisa tu conexión e inténtalo de nuevo."
const FUTURA = "2026-12-03T17:30"

const claseDe = (estado: Estado) => {
  const encontrada = estado.clases[CLASE_ID]
  if (encontrada === undefined) throw new Error("Precondición: la clase")
  return encontrada
}

// La página empieza con «Avisos» detrás en el historial, para el camino de atrás y adelante.
const montarEn = async (rol: Rol, preparar?: (estado: Estado) => void, cliente?: QueryClient) => {
  const servidor = crearServidor(rol)
  preparar?.(servidor.estado)
  const montaje = await montar([AVISOS(rol), EN_VIVO(rol)], cliente)
  await esperarPagina()
  return { ...servidor, ...montaje }
}

// Cada camino de §E6.B.6 que vuelve a la página: pulsar «Clases en vivo» estando en ella, ir a «Avisos»
// y volver antes de los 30 s, saltar a la misma página de otra clase y volver, y atrás y adelante.
const recorrer = async (
  camino: Camino,
  router: ReturnType<typeof createMemoryRouter>,
  rol: Rol,
) => {
  if (camino === "pulsar") {
    fireEvent.click(enlaceEnVivo())
    return
  }
  if (camino === "avisos") {
    await act(() => router.navigate(AVISOS(rol)))
    await screen.findByRole("list", { name: "Secciones de la clase" }, ESPERA)
    await act(() => router.navigate(EN_VIVO(rol)))
    await esperarPagina()
    return
  }
  if (camino === "otra-clase") {
    await act(() => router.navigate(EN_VIVO(rol, OTRA_ID)))
    await screen.findByRole("heading", { level: 4, name: "Química en vivo" }, ESPERA)
    await act(() => router.navigate(EN_VIVO(rol)))
    await esperarPagina()
    return
  }
  await act(() => router.navigate(-1))
  await waitFor(() => expect(router.state.location.pathname).toBe(AVISOS(rol)))
  await act(() => router.navigate(1))
  await esperarPagina()
}

const primerasPaginas = (fetchMock: FetchMock, momento: Momento) =>
  listasPedidas(fetchMock, momento).filter(({ url }) => url.searchParams.get("cursor") === null)

const vistaDelMaestro = (s: SesionDoble) => ({
  ...s,
  puedeGestionar: !s.abierta,
  puedeIniciar: true,
})

const paginaJson = (filas: readonly SesionDoble[], limite = 20) => {
  const pagina = filas.slice(0, limite)
  const ultima = pagina.at(-1)
  const hay = filas.length > limite && ultima !== undefined
  return respuestaJson(200, {
    sesiones: pagina.map(vistaDelMaestro),
    siguienteCursor: hay ? ultima.id : null,
    siguienteCursorInicio: hay ? ultima.inicio : null,
  })
}

const esLaPrimeraPagina = (llamada: Llamada, momento: Momento) =>
  llamada.metodo === "GET" &&
  llamada.url.pathname === `/api/clases/${CLASE_ID}/sesiones-en-vivo` &&
  llamada.url.searchParams.get("momento") === momento &&
  llamada.url.searchParams.get("cursor") === null

const T24 = "Clase en vivo programada."

const formularioDeProgramar = () => {
  const formulario = screen
    .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
    .closest("form")
  if (formulario === null) throw new Error("Precondición: el formulario de programar")
  return formulario
}

const abrirEdicion = async (titulo: string) => {
  const fila = await filaDe(titulo)
  fireEvent.click(within(fila).getByRole("button", { name: `Editar ${titulo}` }))
  const formulario = fila.querySelector("form")
  if (formulario === null) throw new Error("Precondición: el formulario de edición")
  return { fila, formulario }
}

const sesionDelServidor = (estado: Estado, n: number) => {
  const de = claseDe(estado)
  const encontrada = [...de.proximas, ...de.pasadas].find((s) => s.id === idSesion(n))
  if (encontrada === undefined) throw new Error(`Precondición: la clase en vivo ${String(n)}`)
  return encontrada
}

const versionesDelPut = (fetchMock: FetchMock, n: number) =>
  llamadasDe(fetchMock, "PUT", `/sesiones-en-vivo/${idSesion(n)}`).map(
    ({ cuerpo }) => (cuerpo as { version: number }).version,
  )

const esLaEntrada = (llamada: Llamada) =>
  llamada.metodo === "POST" && llamada.url.pathname.endsWith("/entrada")

const contieneElEnlace = (valor: unknown) => JSON.stringify(valor).includes("FIRMA-SECRETA-01F")

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-F01 · La versión con que se mandan los cambios es la de la fila cuando se abrió «Editar».
// Si una recarga de la lista (por programar otra clase en vivo o por «Iniciar» de otra fila) trae la
// fila con la versión nueva de otra persona mientras el formulario sigue abierto con lo escrito, el PUT
// no debe llevar esa versión nueva: pisaría en silencio el cambio de la otra persona, que es justo lo
// que el 409 SESION_MODIFICADA (T-34, §E6.B.5) existe para impedir.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-F01 · editar con una recarga silenciosa en medio", () => {
  const DISPARADORES = [
    {
      nombre: "programar otra clase en vivo",
      disparar: async () => {
        const formulario = formularioDeProgramar()
        fireEvent.change(within(formulario).getByLabelText("Título"), {
          target: { value: "Repaso general" },
        })
        fireEvent.change(within(formulario).getByLabelText("Fecha y hora"), {
          target: { value: FUTURA },
        })
        fireEvent.click(within(formulario).getByRole("button", { name: "Programar" }))
        await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(T24), ESPERA)
      },
    },
    {
      nombre: "«Iniciar» de otra fila",
      disparar: async () => {
        const otra = await filaDe("Clase 1")
        fireEvent.click(within(otra).getByRole("button", { name: "Iniciar Clase 1" }))
        await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledTimes(1), ESPERA)
      },
    },
  ] as const

  it.each(DISPARADORES)(
    "ATQ-VIVO-F01 ($nombre): el PUT lleva la versión con que se abrió la edición y el cambio de la otra persona no se pisa",
    async ({ disparar }) => {
      const { estado, fetchMock } = await montarEn("maestro")
      const { formulario } = await abrirEdicion("Clase 2")
      fireEvent.change(within(formulario).getByLabelText("Título"), {
        target: { value: "Mi cambio" },
      })
      const delServidor = sesionDelServidor(estado, 2)
      delServidor.titulo = "Cambio de otra persona"
      delServidor.version = 1
      const antes = primerasPaginas(fetchMock, "proximas").length

      await disparar()
      await waitFor(
        () => expect(primerasPaginas(fetchMock, "proximas").length).toBeGreaterThan(antes),
        ESPERA,
      )
      await reposar()
      expect(
        (within(formulario).getByLabelText("Título") as HTMLInputElement).value,
        "Precondición: el formulario sigue abierto con lo escrito",
      ).toBe("Mi cambio")

      fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      await waitFor(() => expect(versionesDelPut(fetchMock, 2)).toHaveLength(1), ESPERA)
      await reposar()
      expect(versionesDelPut(fetchMock, 2), "la versión que se leyó al abrir «Editar»").toEqual([0])
      expect(delServidor.titulo, "el cambio de la otra persona sigue en el servidor").toBe(
        "Cambio de otra persona",
      )
      expect(aviso.success).not.toHaveBeenCalledWith("Cambios guardados.")
    },
  )
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-F02 · Un enlace del aula que no es http ni https nunca navega: ni la pestaña nueva ni, con
// la ventana bloqueada, esta página (como PR-D17a de la descarga). La pestaña se cierra y hay un aviso.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-F02 · un enlace del aula con otro protocolo", () => {
  const URLS = [
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "  javascript:alert(document.cookie)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "//aula.ejemplo.mx/sin-protocolo",
  ]
  let asignar: ReturnType<typeof vi.fn>

  beforeEach(() => {
    asignar = vi.fn()
    vi.stubGlobal("location", { ...window.location, assign: asignar })
  })

  it.each(URLS)(
    "ATQ-VIVO-F02 («Iniciar», %s): no navega nada, la pestaña se cierra y un solo aviso T-29",
    async (enlace) => {
      const { estado } = await montarEn("maestro")
      estado.falla = (llamada) =>
        esLaEntrada(llamada) ? respuestaJson(200, { url: enlace }) : null
      const fila = await filaDe("Clase 1")
      fireEvent.click(within(fila).getByRole("button", { name: "Iniciar Clase 1" }))
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
      expect(aviso.error).toHaveBeenCalledWith(T29)
      expect(pestana.location.replace).not.toHaveBeenCalled()
      expect(pestana.close).toHaveBeenCalledTimes(1)
      expect(asignar).not.toHaveBeenCalled()
    },
  )

  it.each(URLS)(
    "ATQ-VIVO-F02 («Entrar» con la ventana bloqueada, %s): esta página no navega y un solo aviso T-29",
    async (enlace) => {
      abrir.mockReturnValue(null)
      const { estado } = await montarEn("estudiante", (inicial) => {
        const primera = claseDe(inicial).proximas[0]
        if (primera === undefined) throw new Error("Precondición: la primera fila")
        primera.abierta = true
      })
      estado.falla = (llamada) =>
        esLaEntrada(llamada) ? respuestaJson(200, { url: enlace }) : null
      const fila = await filaDe("Clase 1")
      fireEvent.click(within(fila).getByRole("button", { name: "Entrar a Clase 1" }))
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
      expect(aviso.error).toHaveBeenCalledWith(T29)
      expect(asignar).not.toHaveBeenCalled()
    },
  )

  it("ATQ-VIVO-F02 («Iniciar ahora», javascript:): la clase en vivo se crea, la pestaña se cierra sin navegar y un solo aviso T-29", async () => {
    const { estado } = await montarEn("maestro")
    estado.falla = (llamada) =>
      esLaEntrada(llamada) ? respuestaJson(200, { url: "javascript:alert(1)" }) : null
    const formulario = formularioDeProgramar()
    fireEvent.change(within(formulario).getByLabelText("Título"), {
      target: { value: "Ahora mismo" },
    })
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
    expect(aviso.error).toHaveBeenCalledWith(T29)
    expect(pestana.location.replace).not.toHaveBeenCalled()
    expect(pestana.close).toHaveBeenCalledTimes(1)
    expect(asignar).not.toHaveBeenCalled()
    expect(await filaDe("Ahora mismo")).toBeInTheDocument()
  })
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-F03 · El enlace firmado no queda en ninguna caché ni en el DOM tras asentarse, también si la
// persona salió de la página con la entrada en vuelo (R-05, §E6.B.5 DH-01).
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-F03 · el enlace del aula con la vista desmontada", () => {
  const revisarQueNoQuedo = async (cliente: QueryClient) => {
    await reposar(200)
    const mutaciones = cliente
      .getMutationCache()
      .getAll()
      .filter((mutacion) => contieneElEnlace(mutacion.state))
    expect(mutaciones, "ninguna mutación guarda el enlace").toEqual([])
    const consultas = cliente
      .getQueryCache()
      .getAll()
      .filter((consulta) => contieneElEnlace(consulta.state.data))
    expect(consultas, "ninguna consulta guarda el enlace").toEqual([])
    expect(document.body.innerHTML).not.toContain("FIRMA-SECRETA-01F")
  }

  it("ATQ-VIVO-F03 («Iniciar»): con la entrada en vuelo se va a «Avisos»; al llegar, la pestaña va al aula, sin aviso, y el enlace no queda en ninguna caché", async () => {
    const cliente = nuevoCliente()
    const { estado, router } = await montarEn("maestro", undefined, cliente)
    const retencion = retenida()
    estado.falla = (llamada) => (esLaEntrada(llamada) ? retencion.promesa : null)
    const fila = await filaDe("Clase 1")
    fireEvent.click(within(fila).getByRole("button", { name: "Iniciar Clase 1" }))
    await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
    await act(() => router.navigate(AVISOS("maestro")))
    await screen.findByRole("list", { name: "Secciones de la clase" }, ESPERA)
    retencion.soltar(respuestaJson(200, { url: URL_DEL_AULA }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA), ESPERA)
    await revisarQueNoQuedo(cliente)
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("ATQ-VIVO-F03 («Iniciar ahora»): con la entrada en vuelo se va a «Avisos»; al llegar, la pestaña va al aula y el enlace no queda en ninguna caché", async () => {
    const cliente = nuevoCliente()
    const { estado, fetchMock, router } = await montarEn("maestro", undefined, cliente)
    const retencion = retenida()
    estado.falla = (llamada) => (esLaEntrada(llamada) ? retencion.promesa : null)
    const formulario = formularioDeProgramar()
    fireEvent.change(within(formulario).getByLabelText("Título"), {
      target: { value: "Ahora mismo" },
    })
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await waitFor(() => expect(llamadasDe(fetchMock, "POST", "/entrada")).toHaveLength(1), ESPERA)
    await act(() => router.navigate(AVISOS("maestro")))
    await screen.findByRole("list", { name: "Secciones de la clase" }, ESPERA)
    retencion.soltar(respuestaJson(200, { url: URL_DEL_AULA }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA), ESPERA)
    await revisarQueNoQuedo(cliente)
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-F04 · «Iniciar ahora» con su segundo paso (la entrada) en vuelo: otro clic en «Iniciar ahora»
// o en «Iniciar» de la fila recién creada no programa otra clase en vivo, no pide otra entrada ni abre
// otra pestaña.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-F04 · «Iniciar ahora» con la entrada en vuelo", () => {
  it("ATQ-VIVO-F04: un solo POST de programar, una sola entrada y una sola pestaña", async () => {
    const { estado, fetchMock } = await montarEn("maestro")
    const retencion = retenida()
    estado.falla = (llamada) => (esLaEntrada(llamada) ? retencion.promesa : null)
    const formulario = formularioDeProgramar()
    fireEvent.change(within(formulario).getByLabelText("Título"), {
      target: { value: "Ahora mismo" },
    })
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await waitFor(() => expect(llamadasDe(fetchMock, "POST", "/entrada")).toHaveLength(1), ESPERA)

    fireEvent.change(within(formulario).getByLabelText("Título"), {
      target: { value: "Otra vez" },
    })
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    const nueva = await filaDe("Ahora mismo")
    fireEvent.click(within(nueva).getByRole("button", { name: "Iniciar Ahora mismo" }))
    await reposar()
    expect(llamadasDe(fetchMock, "POST", "/sesiones-en-vivo")).toHaveLength(1)
    expect(llamadasDe(fetchMock, "POST", "/entrada")).toHaveLength(1)
    expect(abrir).toHaveBeenCalledTimes(1)

    retencion.soltar(respuestaJson(200, { url: URL_DEL_AULA }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledTimes(1), ESPERA)
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-F05 · Las dos listas en desenlaces distintos (K-01): «Próximas» conservada por la red y
// «Anteriores» reemplazada por un 403, un solo aviso T-17; con la vista montada de nuevo y las dos
// recargas retenidas, «Próximas» sigue a la vista sin T-16; al llegar, las dos con datos y sin más avisos.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-F05 · una lista conservada y la otra reemplazada", () => {
  it.each(["avisos", "historial", "otra-clase"] as const)(
    "ATQ-VIVO-F05 (%s): un solo aviso T-17; la conservada sigue a la vista al montarse de nuevo; al llegar, las dos listas sin errores",
    async (camino) => {
      const cliente = nuevoCliente()
      const { estado, router } = await montarEn("maestro", undefined, cliente)
      await filaDe("Clase 1")
      await filaDe("Clase 4")
      estado.falla = (llamada) => {
        if (esLaPrimeraPagina(llamada, "proximas")) return sinRed()
        if (esLaPrimeraPagina(llamada, "pasadas")) {
          return errorJson(403, "SIN_ACCESO_A_LA_CLASE", "x")
        }
        return null
      }
      await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "sesiones", CLASE_ID] }))
      expect(
        await within(listaDe("Anteriores")).findByText(T37, undefined, ESPERA),
      ).toBeInTheDocument()
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
      expect(aviso.error).toHaveBeenCalledWith(T17, { id: ID_AVISO })
      expect(
        within(listaDe("Próximas")).getByRole("heading", { level: 4, name: "Clase 1" }),
      ).toBeInTheDocument()

      const proximas = retenida()
      const pasadas = retenida()
      estado.falla = (llamada) => {
        if (esLaPrimeraPagina(llamada, "proximas")) return proximas.promesa
        if (esLaPrimeraPagina(llamada, "pasadas")) return pasadas.promesa
        return null
      }
      await recorrer(camino, router, "maestro")
      await reposar()
      expect(
        within(listaDe("Próximas")).getByRole("heading", { level: 4, name: "Clase 1" }),
      ).toBeInTheDocument()
      expect(screen.queryByText(T16)).toBeNull()

      estado.falla = () => null
      proximas.soltar(paginaJson(claseDe(estado).proximas))
      pasadas.soltar(paginaJson(claseDe(estado).pasadas))
      expect(
        await within(listaDe("Anteriores")).findByRole(
          "heading",
          { level: 4, name: "Clase 4" },
          ESPERA,
        ),
      ).toBeInTheDocument()
      expect(within(listaDe("Anteriores")).queryByText(T37)).toBeNull()
      await reposar(300)
      expect(aviso.error).toHaveBeenCalledTimes(1)
    },
  )
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-F06 · 409 SESION_MODIFICADA con la recarga fallida: T-39 en el formulario, un solo aviso
// T-17 (el de la lista) y ningún T-34 a la vez en el formulario; lo escrito se conserva.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-F06 · el conflicto con la recarga fallida", () => {
  it("ATQ-VIVO-F06: T-39 y un solo T-17; al repetir y volver a fallar, sigue un solo mensaje en el formulario", async () => {
    const { estado } = await montarEn("maestro")
    const { formulario } = await abrirEdicion("Clase 2")
    fireEvent.change(within(formulario).getByLabelText("Título"), {
      target: { value: "Mi versión" },
    })
    sesionDelServidor(estado, 2).version = 1
    estado.falla = (llamada) => (esLaPrimeraPagina(llamada, "proximas") ? sinRed() : null)
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    expect(await within(formulario).findByText(T39, undefined, ESPERA)).toBeInTheDocument()
    await reposar(300)
    expect(aviso.error).toHaveBeenCalledTimes(1)
    expect(aviso.error).toHaveBeenCalledWith(T17, { id: ID_AVISO })
    expect(within(formulario).queryByText(T34)).toBeNull()
    expect((within(formulario).getByLabelText("Título") as HTMLInputElement).value).toBe(
      "Mi versión",
    )

    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(2), ESPERA)
    expect(within(formulario).getAllByText(T39)).toHaveLength(1)
    expect(within(formulario).queryByText(T34)).toBeNull()
  })
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-F07 · La clase pasa a archivada con «Guardar cambios» en vuelo (decisión 9: sin
// useGeneracionDeSoloLectura). Lo que llega después no pinta controles, no mueve el foco del h1 y da a lo
// sumo un aviso; nunca uno que pida volver a guardar en una clase de solo lectura.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-F07 · la respuesta que llega después de la solo lectura", () => {
  const DESENLACES = [
    {
      nombre: "200",
      respuesta: () =>
        respuestaJson(200, { sesion: vistaDelMaestro({ ...sesion(2, enDias(1)), version: 1 }) }),
    },
    {
      nombre: "409 CLASE_ARCHIVADA",
      respuesta: () => errorJson(409, "CLASE_ARCHIVADA", "Esta clase está archivada."),
    },
    {
      nombre: "409 SESION_MODIFICADA",
      respuesta: () => errorJson(409, "SESION_MODIFICADA", "Otra persona cambió."),
    },
    {
      nombre: "red caída",
      respuesta: () => sinRed(),
    },
  ] as const

  it.each(DESENLACES)(
    "ATQ-VIVO-F07 ($nombre): sin controles, el foco en el h1 y a lo sumo un aviso, ninguno que pida volver a guardar",
    async ({ respuesta }) => {
      const cliente = nuevoCliente()
      const { estado } = await montarEn("maestro", undefined, cliente)
      const { formulario } = await abrirEdicion("Clase 2")
      const retencion = retenida()
      estado.falla = ({ metodo }) => (metodo === "PUT" ? retencion.promesa : null)
      const guardar = within(formulario).getByRole("button", { name: "Guardar cambios" })
      guardar.focus()
      fireEvent.click(guardar)
      await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)

      claseDe(estado).archivada = true
      await act(() => cliente.invalidateQueries({ queryKey: ["clases", CLASE_ID], exact: true }))
      await waitFor(
        () =>
          expect(
            screen.queryByRole("heading", { level: 3, name: "Programar clase en vivo" }),
          ).toBeNull(),
        ESPERA,
      )
      const h1 = screen.getByRole("heading", { level: 1, name: "Historia" })
      await waitFor(() => expect(document.activeElement).toBe(h1), ESPERA)

      retencion.soltar(respuesta())
      await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
      await reposar(300)
      expect(within(listaDe("Próximas")).queryAllByRole("button")).toEqual([])
      expect(within(listaDe("Próximas")).queryAllByRole("textbox")).toEqual([])
      expect(document.activeElement).toBe(h1)
      const avisos = [...aviso.error.mock.calls, ...aviso.success.mock.calls].map(
        ([texto]) => texto as unknown,
      )
      expect(avisos.length, `avisos: ${JSON.stringify(avisos)}`).toBeLessThanOrEqual(1)
      expect(
        avisos,
        "ningún aviso pide volver a guardar en una clase de solo lectura",
      ).not.toContain(T34)
      expect(avisos).not.toContain(T27)
    },
  )
})
