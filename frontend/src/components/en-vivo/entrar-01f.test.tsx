// ENVIVO-01f (§E6.B.2, §E6.B.5, DH-01): «Entrar» (BotonEntrar, components/en-vivo/) y la entrada desde
// la página «Clases en vivo»: la pestaña del aula se abre en el clic y se cierra si la entrada falla,
// el enlace nunca se muestra, un aviso por error, ninguno ante lo que redirige el cliente, una sola
// petición por doble clic (también con el botón montado de nuevo) y la vista desmontada.
// VIVO-1F15 (Entrar), VIVO-1F16 (Entrar), VIVO-1F20 y VIVO-1F21.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { BotonEntrar } from "@/components/en-vivo/boton-entrar"
import { mensajeDeEntradaEnVivo } from "@/features/envivo/lib"
import { irA } from "@/services/navegacion"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

type Rol = "estudiante" | "maestro" | "admin"

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const API = `/api/clases/${CLASE_ID}`
const URL_DEL_AULA = "https://aula.ejemplo.mx/bigbluebutton/api/join?checksum=FIRMA-SECRETA-01F"
const ESPERA = { timeout: 5000 }
const BASES: Record<Rol, string> = {
  estudiante: "/estudiante/clases",
  maestro: "/maestro/clases",
  admin: "/admin/clases",
}
const MAESTRO = { id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }

const T30 = "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos."
const T31 = "La clase en vivo está llena. Avisa a tu maestro."
const T32 =
  "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos."
const T29 = "No pudimos abrir el aula. Inténtalo de nuevo."

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const errorJson = (estado: number, codigo: string, mensaje: string) =>
  respuestaJson(estado, { error: { codigo, mensaje } })
const sinRed = () => Promise.reject(new TypeError("Failed to fetch"))

interface Pestana {
  opener: unknown
  location: { replace: ReturnType<typeof vi.fn> }
  close: ReturnType<typeof vi.fn>
}

const pestanaFalsa = (): Pestana => ({
  opener: { soyLaPlataforma: true },
  location: { replace: vi.fn() },
  close: vi.fn(),
})

// Retiene una respuesta hasta que la prueba la suelta.
const retenida = () => {
  let soltar: (respuesta: Response | Promise<Response>) => void = () => undefined
  const promesa = new Promise<Response>((resolver) => {
    soltar = resolver
  })
  return { promesa, soltar: (respuesta: Response | Promise<Response>) => soltar(respuesta) }
}

const nuevoCliente = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
  })

const RUTA = `${API}/sesiones-en-vivo/5a5b3c4d-1c1f-4b8e-9a1e-000000000001/entrada`

const llamadasDeEntrada = (fetchMock: ReturnType<typeof vi.fn<typeof fetch>>) =>
  fetchMock.mock.calls.filter(([entrada]) => String(entrada).endsWith("/entrada"))

const montarBoton = (
  cliente: QueryClient,
  mensajeDeError: (error: unknown) => string | null = mensajeDeEntradaEnVivo,
) =>
  render(
    <QueryClientProvider client={cliente}>
      <BotonEntrar
        ruta={RUTA}
        texto="Entrar"
        nombreAccesible="a Álgebra en vivo"
        variant="outline"
        mensajeDeError={mensajeDeError}
      />
    </QueryClientProvider>,
  )

let pestana: Pestana
let abrir: ReturnType<typeof vi.fn>
let asignar: ReturnType<typeof vi.fn>

beforeAll(async () => {
  await import("@/app/router")
}, 60_000)

beforeEach(() => {
  aviso.mockClear()
  aviso.success.mockClear()
  aviso.error.mockClear()
  vi.mocked(irA).mockClear()
  pestana = pestanaFalsa()
  abrir = vi.fn(() => pestana)
  vi.stubGlobal("open", abrir)
  asignar = vi.fn()
  vi.stubGlobal("location", { ...window.location, assign: asignar })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("VIVO-1F21 · BotonEntrar: la pestaña, el enlace y los avisos", () => {
  it("VIVO-1F21 (a): abre la pestaña en el clic, antes de pedir la entrada; le anula opener y la lleva al aula con location.replace, sin aviso", async () => {
    const orden: string[] = []
    abrir.mockImplementation(() => {
      orden.push("open")
      return pestana
    })
    const fetchMock = vi.fn<typeof fetch>(() => {
      orden.push("fetch")
      return Promise.resolve(respuestaJson(200, { url: URL_DEL_AULA }))
    })
    vi.stubGlobal("fetch", fetchMock)
    montarBoton(nuevoCliente())

    fireEvent.click(screen.getByRole("button", { name: "Entrar a Álgebra en vivo" }))

    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA))
    expect(orden).toEqual(["open", "fetch"])
    expect(abrir).toHaveBeenCalledTimes(1)
    expect(pestana.opener).toBeNull()
    expect(pestana.close).not.toHaveBeenCalled()
    expect(asignar).not.toHaveBeenCalled()
    expect(aviso.error).not.toHaveBeenCalled()
    expect(aviso.success).not.toHaveBeenCalled()
    const [, init] = fetchMock.mock.calls[0] ?? []
    expect(init?.method).toBe("POST")
    expect(init?.body).toBeUndefined()
  })

  it("VIVO-1F21 (b): con la pestaña bloqueada (window.open da null), window.location.assign recibe el enlace y no hay aviso", async () => {
    abrir.mockImplementation(() => null)
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() => Promise.resolve(respuestaJson(200, { url: URL_DEL_AULA }))),
    )
    montarBoton(nuevoCliente())

    fireEvent.click(screen.getByRole("button", { name: "Entrar a Álgebra en vivo" }))

    await waitFor(() => expect(asignar).toHaveBeenCalledWith(URL_DEL_AULA))
    expect(asignar).toHaveBeenCalledTimes(1)
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1F21 (c): el enlace nunca aparece en el DOM, en un aviso ni en la consola, y no queda en la caché de mutaciones después de asentarse", async () => {
    const consola = (["log", "info", "warn", "error", "debug"] as const).map((metodo) =>
      vi.spyOn(console, metodo),
    )
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() => Promise.resolve(respuestaJson(200, { url: URL_DEL_AULA }))),
    )
    const cliente = nuevoCliente()
    montarBoton(cliente)

    fireEvent.click(screen.getByRole("button", { name: "Entrar a Álgebra en vivo" }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledTimes(1))
    await act(() => new Promise((resolver) => setTimeout(resolver, 50)))

    expect(document.body.innerHTML).not.toContain("FIRMA-SECRETA")
    expect(document.body.innerHTML).not.toContain("aula.ejemplo.mx")
    const enAvisos = [...aviso.mock.calls, ...aviso.error.mock.calls, ...aviso.success.mock.calls]
    expect(JSON.stringify(enAvisos)).not.toContain("FIRMA-SECRETA")
    for (const espia of consola) {
      expect(JSON.stringify(espia.mock.calls)).not.toContain("FIRMA-SECRETA")
    }
    const mutaciones = cliente.getMutationCache().getAll()
    expect(JSON.stringify(mutaciones.map((mutacion) => mutacion.state.data ?? null))).not.toContain(
      "FIRMA-SECRETA",
    )
    expect(mutaciones.filter((mutacion) => mutacion.state.data !== undefined)).toEqual([])
  })

  it.each([
    ["CLASE_EN_VIVO_NO_INICIADA", () => errorJson(409, "CLASE_EN_VIVO_NO_INICIADA", "otro"), T30],
    ["SALA_LLENA", () => errorJson(409, "SALA_LLENA", "otro"), T31],
    ["ENVIVO_NO_DISPONIBLE", () => errorJson(503, "ENVIVO_NO_DISPONIBLE", "otro"), T32],
    ["la red caída", sinRed, T29],
    ["un 500", () => errorJson(500, "ERROR_INTERNO", "Algo"), T29],
  ] as const)(
    "VIVO-1F21 (d): con %s, la pestaña se cierra y hay un solo aviso con su texto fijo",
    async (_nombre, respuesta, texto) => {
      vi.stubGlobal(
        "fetch",
        vi.fn<typeof fetch>(async () => respuesta()),
      )
      montarBoton(nuevoCliente())

      fireEvent.click(screen.getByRole("button", { name: "Entrar a Álgebra en vivo" }))

      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
      expect(aviso.error).toHaveBeenCalledWith(texto)
      expect(pestana.close).toHaveBeenCalledTimes(1)
      expect(pestana.location.replace).not.toHaveBeenCalled()
      expect(asignar).not.toHaveBeenCalled()
      await waitFor(() =>
        expect(
          screen.getByRole("button", { name: "Entrar a Álgebra en vivo" }),
        ).not.toHaveAttribute("aria-busy"),
      )
    },
  )

  it("VIVO-1F21 (e): con mensajeDeError en null, la pestaña se cierra sin aviso", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() => Promise.resolve(errorJson(409, "SALA_LLENA", "x"))),
    )
    montarBoton(nuevoCliente(), () => null)

    fireEvent.click(screen.getByRole("button", { name: "Entrar a Álgebra en vivo" }))

    await waitFor(() => expect(pestana.close).toHaveBeenCalledTimes(1))
    await act(() => new Promise((resolver) => setTimeout(resolver, 30)))
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("VIVO-1F15 · «Entrar»: una petición por doble clic, también con el botón montado de nuevo", () => {
  it("VIVO-1F15 (Entrar, a): dos clics seguidos mandan una sola entrada y abren una sola pestaña; el botón queda en espera", async () => {
    const respuesta = retenida()
    const fetchMock = vi.fn<typeof fetch>(() => respuesta.promesa)
    vi.stubGlobal("fetch", fetchMock)
    montarBoton(nuevoCliente())
    const boton = screen.getByRole("button", { name: "Entrar a Álgebra en vivo" })

    fireEvent.click(boton)
    fireEvent.click(boton)

    await waitFor(() => expect(boton).toHaveAttribute("aria-busy", "true"))
    fireEvent.click(boton)
    expect(llamadasDeEntrada(fetchMock)).toHaveLength(1)
    expect(abrir).toHaveBeenCalledTimes(1)
    respuesta.soltar(respuestaJson(200, { url: URL_DEL_AULA }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledTimes(1))
  })

  it("VIVO-1F15 (Entrar, b): con la entrada en vuelo, el botón montado de nuevo no manda otra (la caché de mutaciones); al asentarse, sí", async () => {
    const respuesta = retenida()
    const fetchMock = vi.fn<typeof fetch>(() => respuesta.promesa)
    vi.stubGlobal("fetch", fetchMock)
    const cliente = nuevoCliente()
    const primero = montarBoton(cliente)
    fireEvent.click(screen.getByRole("button", { name: "Entrar a Álgebra en vivo" }))
    await waitFor(() => expect(llamadasDeEntrada(fetchMock)).toHaveLength(1))
    primero.unmount()

    montarBoton(cliente)
    const otro = screen.getByRole("button", { name: "Entrar a Álgebra en vivo" })
    await waitFor(() => expect(otro).toHaveAttribute("aria-busy", "true"))
    fireEvent.click(otro)
    expect(llamadasDeEntrada(fetchMock)).toHaveLength(1)
    expect(abrir).toHaveBeenCalledTimes(1)

    respuesta.soltar(respuestaJson(200, { url: URL_DEL_AULA }))
    await waitFor(() => expect(otro).not.toHaveAttribute("aria-busy"))
    fetchMock.mockImplementation(() => Promise.resolve(respuestaJson(200, { url: URL_DEL_AULA })))
    fireEvent.click(otro)
    await waitFor(() => expect(llamadasDeEntrada(fetchMock)).toHaveLength(2))
  })

  it("VIVO-1F15 (Entrar, c): la espera es de su ruta: otra fila con otra ruta sí entra mientras la primera vuela", async () => {
    const respuesta = retenida()
    const fetchMock = vi.fn<typeof fetch>((entrada) =>
      String(entrada) === RUTA
        ? respuesta.promesa
        : Promise.resolve(respuestaJson(200, { url: URL_DEL_AULA })),
    )
    vi.stubGlobal("fetch", fetchMock)
    render(
      <QueryClientProvider client={nuevoCliente()}>
        <BotonEntrar
          ruta={RUTA}
          texto="Entrar"
          nombreAccesible="a Uno"
          variant="outline"
          mensajeDeError={mensajeDeEntradaEnVivo}
        />
        <BotonEntrar
          ruta={`${API}/sesiones-en-vivo/5a5b3c4d-1c1f-4b8e-9a1e-000000000002/entrada`}
          texto="Entrar"
          nombreAccesible="a Dos"
          variant="outline"
          mensajeDeError={mensajeDeEntradaEnVivo}
        />
      </QueryClientProvider>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Entrar a Uno" }))
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Entrar a Uno" })).toHaveAttribute("aria-busy"),
    )
    expect(screen.getByRole("button", { name: "Entrar a Dos" })).not.toHaveAttribute("aria-busy")
    fireEvent.click(screen.getByRole("button", { name: "Entrar a Dos" }))
    await waitFor(() => expect(llamadasDeEntrada(fetchMock)).toHaveLength(2))
    respuesta.soltar(respuestaJson(200, { url: URL_DEL_AULA }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledTimes(2))
  })
})

// ---------- La página, con el router real ----------

interface SesionDoble {
  id: string
  titulo: string
  inicio: string
  duracionMinutos: number
  abierta: boolean
  version: number
}

const idSesion = (n: number) => `5a5b3c4d-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`
const enUnaSemana = (n: number) => new Date(Date.UTC(2031, 0, 10 + n, 17, 0)).toISOString()

const crearServidor = (rol: Rol) => {
  const estado = {
    proximas: [1, 2].map((n): SesionDoble => ({
      id: idSesion(n),
      titulo: `Clase ${String(n)}`,
      inicio: enUnaSemana(n),
      duracionMinutos: 60,
      abierta: false,
      version: 0,
    })),
    falla: (() => null) as (metodo: string, url: URL) => Response | Promise<Response> | null,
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
  const fetchMock = vi.fn<typeof fetch>(async (entrada, init) => {
    const url = new URL(String(entrada), "http://x")
    const metodo = init?.method ?? "GET"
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
    const propia = estado.falla(metodo, url)
    if (propia !== null) return propia
    if (url.pathname === "/api/clases/inscritas" || url.pathname === "/api/clases/impartidas") {
      return respuestaJson(200, { clases: [], total: 0, siguienteCursor: null })
    }
    if (url.pathname === API) {
      return respuestaJson(200, {
        clase: {
          id: CLASE_ID,
          nombre: "Historia",
          descripcion: null,
          maestro: MAESTRO,
          maestros: [MAESTRO],
          archivadaEn: null,
        },
      })
    }
    if (url.pathname === `${API}/codigo`) return respuestaJson(200, { codigo: "ABCDEFG" })
    if (url.pathname === `${API}/publicaciones`) {
      return respuestaJson(200, { publicaciones: [], siguienteCursor: null })
    }
    if (url.pathname === `${API}/sesiones-en-vivo` && metodo === "GET") {
      const filas = url.searchParams.get("momento") === "proximas" ? estado.proximas : []
      return respuestaJson(200, {
        sesiones: filas.map(vista),
        siguienteCursor: null,
        siguienteCursorInicio: null,
      })
    }
    if (url.pathname.endsWith("/entrada") && metodo === "POST") {
      return respuestaJson(200, { url: URL_DEL_AULA })
    }
    return errorJson(500, "ERROR_INTERNO", "no esperada")
  })
  vi.stubGlobal("fetch", fetchMock)
  return { estado, fetchMock }
}

const montarPagina = async (rol: Rol, cliente?: QueryClient) => {
  const { rutas } = await import("@/app/router")
  const router = createMemoryRouter(rutas, {
    initialEntries: [`${BASES[rol]}/${CLASE_ID}/en-vivo`],
  })
  const arbol = <RouterProvider router={router} />
  render(
    cliente === undefined ? (
      <Providers>{arbol}</Providers>
    ) : (
      <QueryClientProvider client={cliente}>{arbol}</QueryClientProvider>
    ),
  )
  await screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)
  return router
}

const filaDe = async (titulo: string) => {
  const encabezado = await screen.findByRole("heading", { level: 4, name: titulo }, ESPERA)
  const fila = encabezado.closest("li")
  if (fila === null) throw new Error(`Precondición: la fila «${titulo}»`)
  return fila
}

const irAAvisos = () =>
  fireEvent.click(
    within(screen.getByRole("list", { name: "Secciones de la clase" })).getByRole("link", {
      name: "Avisos",
    }),
  )

describe("VIVO-1F16 · «Entrar» con la vista desmontada", () => {
  it("VIVO-1F16 (Entrar, a): con la entrada en vuelo se navega a «Avisos»; al llegar, la pestaña va al aula y no hay aviso ni navegación", async () => {
    const { estado, fetchMock } = crearServidor("estudiante")
    const respuesta = retenida()
    estado.falla = (metodo, url) =>
      metodo === "POST" && url.pathname.endsWith("/entrada") ? respuesta.promesa : null
    const router = await montarPagina("estudiante")
    const fila = await filaDe("Clase 1")

    fireEvent.click(within(fila).getByRole("button", { name: "Entrar a Clase 1" }))
    await waitFor(() => expect(llamadasDeEntrada(fetchMock)).toHaveLength(1))
    irAAvisos()
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`${BASES.estudiante}/${CLASE_ID}`),
    )
    expect(screen.queryByRole("heading", { level: 2, name: "Clases en vivo" })).toBeNull()

    const foco = document.activeElement
    respuesta.soltar(respuestaJson(200, { url: URL_DEL_AULA }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA))
    expect(router.state.location.pathname).toBe(`${BASES.estudiante}/${CLASE_ID}`)
    expect(aviso.error).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(foco)
  })

  it("VIVO-1F16 (Entrar, b): si la entrada falla con la vista desmontada, la pestaña se cierra y hay un aviso", async () => {
    const { estado } = crearServidor("estudiante")
    const respuesta = retenida()
    estado.falla = (metodo, url) =>
      metodo === "POST" && url.pathname.endsWith("/entrada") ? respuesta.promesa : null
    const router = await montarPagina("estudiante")
    const fila = await filaDe("Clase 2")

    fireEvent.click(within(fila).getByRole("button", { name: "Entrar a Clase 2" }))
    irAAvisos()
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`${BASES.estudiante}/${CLASE_ID}`),
    )

    respuesta.soltar(errorJson(409, "CLASE_EN_VIVO_NO_INICIADA", "otro"))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    expect(aviso.error).toHaveBeenCalledWith(T30)
    expect(pestana.close).toHaveBeenCalledTimes(1)
    expect(router.state.location.pathname).toBe(`${BASES.estudiante}/${CLASE_ID}`)
  })
})

describe("VIVO-1F20 · el alumno restringido y el cambio de contraseña: sin aviso, apiClient redirige", () => {
  it.each([
    ["ACCESO_RESTRINGIDO", "/acceso-restringido"],
    ["CAMBIO_DE_CONTRASENA_REQUERIDO", "/cambiar-contrasena"],
  ] as const)(
    "VIVO-1F20 (a): %s en «Entrar»: la pestaña se cierra, sin aviso, e irA lleva a %s",
    async (codigo, destino) => {
      const { estado } = crearServidor("estudiante")
      estado.falla = (metodo, url) =>
        metodo === "POST" && url.pathname.endsWith("/entrada")
          ? errorJson(403, codigo, "Tu acceso está restringido.")
          : null
      await montarPagina("estudiante")
      const fila = await filaDe("Clase 1")

      fireEvent.click(within(fila).getByRole("button", { name: "Entrar a Clase 1" }))

      await waitFor(() => expect(irA).toHaveBeenCalledWith(destino))
      await waitFor(() => expect(pestana.close).toHaveBeenCalledTimes(1))
      await act(() => new Promise((resolver) => setTimeout(resolver, 50)))
      expect(aviso.error).not.toHaveBeenCalled()
      expect(aviso).not.toHaveBeenCalled()
    },
  )

  it.each([
    ["ACCESO_RESTRINGIDO", "/acceso-restringido"],
    ["CAMBIO_DE_CONTRASENA_REQUERIDO", "/cambiar-contrasena"],
  ] as const)(
    "VIVO-1F20 (b): %s en la lista: sin aviso, e irA lleva a %s",
    async (codigo, destino) => {
      const { estado } = crearServidor("estudiante")
      estado.falla = (metodo, url) =>
        metodo === "GET" && url.pathname === `${API}/sesiones-en-vivo`
          ? errorJson(403, codigo, "Tu acceso está restringido.")
          : null
      await montarPagina("estudiante")

      await waitFor(() => expect(irA).toHaveBeenCalledWith(destino))
      await act(() => new Promise((resolver) => setTimeout(resolver, 50)))
      expect(aviso.error).not.toHaveBeenCalled()
      expect(aviso).not.toHaveBeenCalled()
    },
  )
})
