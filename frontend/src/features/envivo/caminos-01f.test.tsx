// ENVIVO-01f (§E6.B.6, K-01): las frases de recuperación de la página «Clases en vivo» por cada camino
// (VIVO-1F24, de la 0 a la 7) y la lista conservada con la vista montada de nuevo (VIVO-1F28), con el
// router real (`rutas`) y el QueryClient de app/providers.tsx (staleTime de 30 s y un reintento).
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

const T18 =
  "Las clases en vivo cambiaron mientras las veías. Vuelve a abrir Clases en vivo para verlas completas."

const ID_AVISO = "envivo-recarga"

type Estado = ReturnType<typeof crearServidor>["estado"]
type Camino = "pulsar" | "avisos" | "otra-clase" | "historial"

const CAMINOS: readonly Camino[] = ["pulsar", "avisos", "otra-clase", "historial"]

const T27 = "No pudimos guardar la clase en vivo. Inténtalo de nuevo."
const T28 = "No pudimos cancelar la clase en vivo. Inténtalo de nuevo."
const T29 = "No pudimos abrir el aula. Inténtalo de nuevo."
const T30 = "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos."
const T31 = "La clase en vivo está llena. Avisa a tu maestro."
const T32 =
  "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos."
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

describe("VIVO-1F24 · frase 0: T-16, la primera carga fallida", () => {
  const casos = (["proximas", "pasadas"] as const).flatMap((momento) =>
    CAMINOS.map((camino) => ({ momento, camino })),
  )

  it.each(casos)(
    "VIVO-1F24 (0, $momento, $camino): vuelve a pedir la primera página y la lista aparece sin T-16; la otra lista, fresca, no se pide",
    async ({ momento, camino }) => {
      const { estado, fetchMock, router } = await montarEn("maestro", (inicial) => {
        inicial.falla = (llamada) =>
          esLaPrimeraPagina(llamada, momento) ? errorJson(500, "ERROR_INTERNO", "x") : null
      })
      const nombre = momento === "proximas" ? "Próximas" : "Anteriores"
      const otro: Momento = momento === "proximas" ? "pasadas" : "proximas"
      expect(await within(listaDe(nombre)).findByText(T16, undefined, ESPERA)).toBeInTheDocument()
      estado.falla = () => null
      const antes = primerasPaginas(fetchMock, momento).length
      const otraAntes = listasPedidas(fetchMock, otro).length

      await recorrer(camino, router, "maestro")

      expect(
        await within(listaDe(nombre)).findByRole(
          "heading",
          { level: 4, name: momento === "proximas" ? "Clase 1" : "Clase 3" },
          ESPERA,
        ),
      ).toBeInTheDocument()
      expect(within(listaDe(nombre)).queryByText(T16)).toBeNull()
      expect(primerasPaginas(fetchMock, momento)).toHaveLength(antes + 1)
      await reposar()
      expect(listasPedidas(fetchMock, otro)).toHaveLength(otraAntes)
    },
  )
})

describe("VIVO-1F24 · frase 1: T-18, el cursor vencido", () => {
  const casos = (
    [
      { momento: "proximas", nombre: "Próximas", boton: "Ver más clases próximas" },
      { momento: "pasadas", nombre: "Anteriores", boton: "Ver más clases anteriores" },
    ] as const
  ).flatMap((lista) => CAMINOS.map((camino) => ({ ...lista, camino })))

  it.each(casos)(
    "VIVO-1F24 (1, $nombre, $camino): pide la primera página sin cursor y la lista vuelve sin T-18",
    async (caso) => {
      const { estado, fetchMock, router } = await montarEn("maestro", (inicial) => {
        claseDe(inicial).proximas = Array.from({ length: 22 }, (_, i) =>
          sesion(200 + i, enDias(i + 1, 9)),
        )
        claseDe(inicial).pasadas = Array.from({ length: 22 }, (_, i) =>
          sesion(300 + i, enDias(-(i + 1), 9)),
        )
      })
      const verMas = await within(listaDe(caso.nombre)).findByRole(
        "button",
        { name: caso.boton },
        ESPERA,
      )
      claseDe(estado)[caso.momento].splice(19, 1)
      fireEvent.click(verMas)
      expect(
        await within(listaDe(caso.nombre)).findByText(T18, undefined, ESPERA),
      ).toBeInTheDocument()
      const antes = primerasPaginas(fetchMock, caso.momento).length

      await recorrer(caso.camino, router, "maestro")

      await waitFor(() => expect(within(listaDe(caso.nombre)).queryByText(T18)).toBeNull(), ESPERA)
      expect(
        within(listaDe(caso.nombre)).getAllByRole("heading", { level: 4 }).length,
      ).toBeGreaterThan(0)
      expect(primerasPaginas(fetchMock, caso.momento).length).toBeGreaterThan(antes)
    },
  )
})

describe("VIVO-1F24 · frase 2: T-34, SESION_MODIFICADA", () => {
  const conConflicto = async () => {
    const montaje = await montarEn("maestro")
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    const formulario = fila.querySelector("form")
    if (formulario === null) throw new Error("Precondición: el formulario de edición")
    const otra = claseDe(montaje.estado).proximas.find((s) => s.id === idSesion(2))
    if (otra === undefined) throw new Error("Precondición: la clase en vivo 2")
    otra.titulo = "Clase 2 de otra persona"
    otra.version = 1
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    expect(await within(formulario).findByText(T34, undefined, ESPERA)).toBeInTheDocument()
    await waitFor(() =>
      expect((within(formulario).getByLabelText("Título") as HTMLInputElement).value).toBe(
        "Clase 2 de otra persona",
      ),
    )
    return { ...montaje, fila, formulario }
  }

  it("VIVO-1F24 (2a): volver a guardar después de la recarga manda la versión nueva; 200 y el formulario se cierra", async () => {
    const { fetchMock, fila, formulario } = await conConflicto()
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(fila.querySelector("form")).toBeNull())
    const versiones = fetchMock.mock.calls
      .filter(([, init]) => init?.method === "PUT")
      .map(([, init]) => (JSON.parse(String(init?.body)) as { version: number }).version)
    expect(versiones).toEqual([0, 1])
    expect(screen.queryByText(T34)).toBeNull()
  })

  it("VIVO-1F24 (2b): «Cancelar» y volver a abrir «Editar» abre con los datos de la recarga, sin T-34", async () => {
    const { fila, formulario } = await conConflicto()
    fireEvent.click(within(formulario).getByRole("button", { name: "Cancelar" }))
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2 de otra persona" }))
    const otro = fila.querySelector("form")
    if (otro === null) throw new Error("Precondición: el formulario de nuevo")
    expect((within(otro).getByLabelText("Título") as HTMLInputElement).value).toBe(
      "Clase 2 de otra persona",
    )
    expect(within(otro).queryByText(T34)).toBeNull()
  })

  it("VIVO-1F24 (2c): ir a otra sección y volver: el formulario ya no está y la fila trae los datos de la recarga", async () => {
    const { router } = await conConflicto()
    await recorrer("avisos", router, "maestro")
    const fila = await filaDe("Clase 2 de otra persona")
    expect(fila.querySelector("form")).toBeNull()
    expect(screen.queryByText(T34)).toBeNull()
  })

  it("VIVO-1F24 (2d): pulsar «Clases en vivo» estando en la página no vuelve a pedir la lista fresca; el formulario sigue con T-34", async () => {
    const { fetchMock, router, formulario } = await conConflicto()
    await reposar()
    const antes = listasPedidas(fetchMock, "proximas").length
    await recorrer("pulsar", router, "maestro")
    await reposar()
    expect(listasPedidas(fetchMock, "proximas")).toHaveLength(antes)
    expect(within(formulario).getByText(T34)).toBeInTheDocument()
  })
})

describe("VIVO-1F24 · frase 3: T-39, la recarga tras el conflicto falló", () => {
  const conT39 = async () => {
    const montaje = await montarEn("maestro")
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    const formulario = fila.querySelector("form")
    if (formulario === null) throw new Error("Precondición: el formulario de edición")
    const otra = claseDe(montaje.estado).proximas.find((s) => s.id === idSesion(2))
    if (otra === undefined) throw new Error("Precondición: la clase en vivo 2")
    otra.titulo = "Clase 2 de otra persona"
    otra.version = 1
    montaje.estado.falla = (llamada) => (esLaPrimeraPagina(llamada, "proximas") ? sinRed() : null)
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    expect(await within(formulario).findByText(T39, undefined, ESPERA)).toBeInTheDocument()
    montaje.estado.falla = () => null
    return { ...montaje, fila, formulario }
  }

  it("VIVO-1F24 (3a): repetir «Guardar cambios» pide la lista y no el PUT; al llegar, valores nuevos y sin T-39", async () => {
    const { fetchMock, formulario } = await conT39()
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() =>
      expect((within(formulario).getByLabelText("Título") as HTMLInputElement).value).toBe(
        "Clase 2 de otra persona",
      ),
    )
    expect(within(formulario).queryByText(T39)).toBeNull()
    expect(fetchMock.mock.calls.filter(([, init]) => init?.method === "PUT")).toHaveLength(1)
  })

  it("VIVO-1F24 (3b): pulsar «Clases en vivo» vuelve a pedir la lista en error; al llegar, valores nuevos y sin T-39", async () => {
    const { router, formulario } = await conT39()
    await recorrer("pulsar", router, "maestro")
    await waitFor(() =>
      expect((within(formulario).getByLabelText("Título") as HTMLInputElement).value).toBe(
        "Clase 2 de otra persona",
      ),
    )
    expect(within(formulario).queryByText(T39)).toBeNull()
  })

  it("VIVO-1F24 (3c): ir a otra sección y volver: la lista se pide de nuevo y trae los datos nuevos", async () => {
    const { router, fetchMock } = await conT39()
    const antes = primerasPaginas(fetchMock, "proximas").length
    await recorrer("avisos", router, "maestro")
    expect(await filaDe("Clase 2 de otra persona")).toBeInTheDocument()
    expect(primerasPaginas(fetchMock, "proximas").length).toBeGreaterThan(antes)
    expect(screen.queryByText(T39)).toBeNull()
  })
})

describe("VIVO-1F24 · frase 4: T-30, T-32 y T-29 en «Entrar»", () => {
  const ERRORES = [
    { texto: T30, respuesta: () => errorJson(409, "CLASE_EN_VIVO_NO_INICIADA", "otro") },
    { texto: T32, respuesta: () => errorJson(503, "ENVIVO_NO_DISPONIBLE", "otro") },
    { texto: T29, respuesta: sinRed },
  ] as const

  const casos = ERRORES.flatMap((error) =>
    (["misma-fila", "avisos", "pulsar"] as const).map((camino) => ({ ...error, camino })),
  )

  it.each(casos)(
    "VIVO-1F24 (4, $texto, $camino): con éxito, otra entrada (nunca una guardada) lleva la pestaña al aula, sin aviso",
    async (caso) => {
      const { estado, fetchMock, router } = await montarEn("estudiante")
      estado.falla = ({ metodo, url }) =>
        metodo === "POST" && url.pathname.endsWith("/entrada") ? caso.respuesta() : null
      fireEvent.click(
        within(await filaDe("Clase 1")).getByRole("button", { name: "Entrar a Clase 1" }),
      )
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(caso.texto))
      estado.falla = () => null
      const fila = claseDe(estado).proximas.find((s) => s.id === idSesion(1))
      if (fila === undefined) throw new Error("Precondición: la clase en vivo 1")
      fila.abierta = true
      if (caso.camino === "avisos") await recorrer("avisos", router, "estudiante")
      if (caso.camino === "pulsar") await recorrer("pulsar", router, "estudiante")
      await waitFor(() =>
        expect(
          within(
            screen.getByRole("heading", { level: 4, name: "Clase 1" }).closest("li") as HTMLElement,
          ).getByRole("button", { name: "Entrar a Clase 1" }),
        ).not.toHaveAttribute("aria-busy"),
      )
      fireEvent.click(
        within(await filaDe("Clase 1")).getByRole("button", { name: "Entrar a Clase 1" }),
      )
      await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA))
      expect(llamadasDe(fetchMock, "POST", "/entrada")).toHaveLength(2)
      expect(aviso.error).toHaveBeenCalledTimes(1)
    },
  )
})

describe("VIVO-1F24 · frases 5, 6 y 7", () => {
  it("VIVO-1F24 (5): tras una primera entrada asentada, pulsar «Iniciar» otra vez en la misma fila pide otra entrada", async () => {
    const { fetchMock } = await montarEn("maestro")
    const fila = await filaDe("Clase 1")
    fireEvent.click(within(fila).getByRole("button", { name: "Iniciar Clase 1" }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledTimes(1))
    await waitFor(() =>
      expect(within(fila).getByRole("button", { name: "Iniciar Clase 1" })).not.toHaveAttribute(
        "aria-busy",
      ),
    )
    fireEvent.click(within(fila).getByRole("button", { name: "Iniciar Clase 1" }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledTimes(2))
    expect(llamadasDe(fetchMock, "POST", "/entrada")).toHaveLength(2)
  })

  it.each(["Programar", "Iniciar ahora"] as const)(
    "VIVO-1F24 (6, %s): tras T-27, repetir manda otra petición y, con éxito, el mensaje desaparece",
    async (boton) => {
      const { estado, fetchMock } = await montarEn("maestro")
      estado.falla = ({ metodo, url }) =>
        metodo === "POST" && url.pathname.endsWith("/sesiones-en-vivo")
          ? errorJson(500, "ERROR_INTERNO", "x")
          : null
      const formulario = screen
        .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
        .closest("form")
      if (formulario === null) throw new Error("Precondición: el formulario")
      fireEvent.change(within(formulario).getByLabelText("Título"), { target: { value: "Repaso" } })
      fireEvent.change(within(formulario).getByLabelText("Fecha y hora"), {
        target: { value: FUTURA },
      })
      fireEvent.click(within(formulario).getByRole("button", { name: boton }))
      expect(await within(formulario).findByText(T27, undefined, ESPERA)).toBeInTheDocument()
      estado.falla = () => null
      fireEvent.click(within(formulario).getByRole("button", { name: boton }))
      await waitFor(() => expect(within(formulario).queryByText(T27)).toBeNull())
      await waitFor(() =>
        expect(
          llamadasDe(fetchMock, "POST", `/api/clases/${CLASE_ID}/sesiones-en-vivo`),
        ).toHaveLength(2),
      )
    },
  )

  it("VIVO-1F24 (6, Guardar cambios): tras T-27, repetir manda otro PUT y, con éxito, el formulario se cierra", async () => {
    const { estado, fetchMock } = await montarEn("maestro")
    estado.falla = ({ metodo }) => (metodo === "PUT" ? errorJson(500, "ERROR_INTERNO", "x") : null)
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    const formulario = fila.querySelector("form")
    if (formulario === null) throw new Error("Precondición: el formulario")
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    expect(await within(formulario).findByText(T27, undefined, ESPERA)).toBeInTheDocument()
    estado.falla = () => null
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(fila.querySelector("form")).toBeNull())
    expect(fetchMock.mock.calls.filter(([, init]) => init?.method === "PUT")).toHaveLength(2)
  })

  it("VIVO-1F24 (6, Sí, cancelar clase): tras T-28, repetir manda otro DELETE y, con éxito, la fila sale", async () => {
    const { estado, fetchMock } = await montarEn("maestro")
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? sinRed() : null)
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Cancelar clase Clase 2" }))
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(T28))
    estado.falla = () => null
    await waitFor(() =>
      expect(within(fila).getByRole("button", { name: "Sí, cancelar clase" })).not.toHaveAttribute(
        "aria-busy",
      ),
    )
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await waitFor(() =>
      expect(screen.queryByRole("heading", { level: 4, name: "Clase 2" })).toBeNull(),
    )
    expect(fetchMock.mock.calls.filter(([, init]) => init?.method === "DELETE")).toHaveLength(2)
    expect(aviso.success).toHaveBeenCalledWith("Clase en vivo cancelada.")
  })

  it("VIVO-1F24 (7): SALA_LLENA dice T-31 tal cual (pide una acción fuera de la interfaz)", async () => {
    const { estado } = await montarEn("estudiante")
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/entrada")
        ? errorJson(409, "SALA_LLENA", "otro")
        : null
    fireEvent.click(
      within(await filaDe("Clase 1")).getByRole("button", { name: "Entrar a Clase 1" }),
    )
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    expect(aviso.error).toHaveBeenCalledWith(T31)
  })
})

describe("VIVO-1F28 · la lista conservada y la vista montada de nuevo (K-01)", () => {
  type Origen = "ver-mas" | "recarga"
  type Desenlace = "exito" | "red" | "403"

  const casos = (["ver-mas", "recarga"] as const).flatMap((origen: Origen) =>
    CAMINOS.flatMap((camino) =>
      (["exito", "red", "403"] as const).map((desenlace: Desenlace) => ({
        origen,
        camino,
        desenlace,
      })),
    ),
  )

  it.each(casos)(
    "VIVO-1F28 ($origen, $camino, $desenlace): con la recarga retenida, la lista sigue a la vista sin T-16; al soltarla, la nueva, un aviso T-17 o el error",
    async ({ origen, camino, desenlace }) => {
      const cliente = nuevoCliente()
      const { estado, router } = await montarEn(
        "maestro",
        (inicial) => {
          claseDe(inicial).proximas = Array.from({ length: 22 }, (_, i) =>
            sesion(200 + i, enDias(i + 1, 9)),
          )
        },
        cliente,
      )
      await filaDe("Clase 200")
      if (origen === "ver-mas") {
        estado.falla = ({ url }) => (url.searchParams.get("cursor") !== null ? sinRed() : null)
        fireEvent.click(
          await within(listaDe("Próximas")).findByRole(
            "button",
            { name: "Ver más clases próximas" },
            ESPERA,
          ),
        )
      } else {
        estado.falla = (llamada) => (esLaPrimeraPagina(llamada, "proximas") ? sinRed() : null)
        await act(() =>
          cliente.invalidateQueries({ queryKey: ["envivo", "sesiones", CLASE_ID, "proximas"] }),
        )
      }
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
      expect(aviso.error).toHaveBeenCalledWith(T17, { id: ID_AVISO })
      expect(await filaDe("Clase 200")).toBeInTheDocument()

      const retencion = retenida()
      estado.falla = (llamada) =>
        esLaPrimeraPagina(llamada, "proximas") ? retencion.promesa : null
      await recorrer(camino, router, "maestro")
      await reposar()
      expect(await filaDe("Clase 200")).toBeInTheDocument()
      expect(screen.queryByText(T16)).toBeNull()
      expect(aviso.error).toHaveBeenCalledTimes(1)

      if (desenlace === "exito") {
        const nueva = claseDe(estado).proximas
        const primera = nueva[0]
        if (primera === undefined) throw new Error("Precondición: la primera fila")
        primera.titulo = "Clase 200 renovada"
        estado.falla = () => null
        retencion.soltar(paginaJson(nueva))
        expect(await filaDe("Clase 200 renovada")).toBeInTheDocument()
        expect(screen.queryByRole("heading", { level: 4, name: "Clase 200" })).toBeNull()
        expect(aviso.error).toHaveBeenCalledTimes(1)
        return
      }
      if (desenlace === "red") {
        estado.falla = (llamada) => (esLaPrimeraPagina(llamada, "proximas") ? sinRed() : null)
        retencion.soltar(sinRed())
        await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(2), ESPERA)
        expect(aviso.error).toHaveBeenLastCalledWith(T17, { id: ID_AVISO })
        expect(await filaDe("Clase 200")).toBeInTheDocument()
        expect(screen.queryByText(T16)).toBeNull()
        await reposar(300)
        expect(aviso.error).toHaveBeenCalledTimes(2)
        return
      }
      retencion.soltar(errorJson(403, "SIN_ACCESO_A_LA_CLASE", "x"))
      estado.falla = (llamada) =>
        esLaPrimeraPagina(llamada, "proximas") ? errorJson(403, "SIN_ACCESO_A_LA_CLASE", "x") : null
      expect(
        await within(listaDe("Próximas")).findByText(T37, undefined, ESPERA),
      ).toBeInTheDocument()
      expect(within(listaDe("Próximas")).queryByRole("heading", { level: 4 })).toBeNull()
      expect(aviso.error).toHaveBeenCalledTimes(1)
    },
  )
})
