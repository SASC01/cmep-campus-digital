// Tester, ENVIVO-01g1, ronda 2. Ataque al remedio de T-40 (estadoDeProximas ante un código con que
// apiClient redirige) y a sus estados vecinos, con el router real (`rutas` de app/router) y la
// configuración del QueryClient de app/providers.tsx. Reloj fijo: martes 1 de diciembre de 2026, 10:00.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

type Rol = "estudiante" | "maestro"

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const MAESTRO = { id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }
const URL_DEL_AULA = "https://aula.ejemplo.mx/bigbluebutton/api/join?checksum=FIRMA-ATQ-1G"
const ESPERA = { timeout: 5000 }
const AHORA = new Date(2026, 11, 1, 10, 0)
const INICIO: Record<Rol, string> = { estudiante: "/estudiante", maestro: "/maestro" }
const BASES: Record<Rol, string> = {
  estudiante: "/estudiante/clases",
  maestro: "/maestro/clases",
}
const CLAVE_PROXIMAS = ["envivo", "proximas"]
const G03 =
  "No pudimos cargar tus próximas clases en vivo. Revisa tu conexión e inténtalo de nuevo."
const G04 = "No tienes clases en vivo en los próximos 7 días."

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const errorJson = (estado: number, codigo: string, mensaje: string) =>
  respuestaJson(estado, { error: { codigo, mensaje } })
const sinRed = () => Promise.reject(new TypeError("Failed to fetch"))

const retenida = () => {
  let soltar: (respuesta: Response | Promise<Response>) => void = () => undefined
  const promesa = new Promise<Response>((resolver) => {
    soltar = resolver
  })
  return { promesa, soltar: (respuesta: Response | Promise<Response>) => soltar(respuesta) }
}

interface ProximaDoble {
  id: string
  tipo: "clase" | "sala"
  titulo: string
  inicio: string
  duracionMinutos: number
  clase: { id: string; nombre: string } | null
}

const idSesion = (n: number) => `5a5b3c4d-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`
const idSala = (n: number) => `6a6b3c4d-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`
const enDias = (dias: number, hora = 18, minuto = 0) =>
  new Date(2026, 11, 1 + dias, hora, minuto).toISOString()
const deClase = (n: number, inicio: string): ProximaDoble => ({
  id: idSesion(n),
  tipo: "clase",
  titulo: `Clase en vivo ${String(n)}`,
  inicio,
  duracionMinutos: 60,
  clase: { id: CLASE_ID, nombre: "Historia" },
})
const deSala = (n: number, inicio: string): ProximaDoble => ({
  id: idSala(n),
  tipo: "sala",
  titulo: `Sala ${String(n)}`,
  inicio,
  duracionMinutos: 60,
  clase: null,
})

interface Llamada {
  metodo: string
  url: URL
}

const crearServidor = (rol: Rol) => {
  const estado = {
    proximas: [deClase(1, enDias(0)), deSala(2, enDias(1, 9)), deClase(3, enDias(2))],
    falla: (() => null) as (llamada: Llamada) => Response | Promise<Response> | null,
    refrescoFalla: false,
  }
  const fetchMock = vi.fn<typeof fetch>(async (entrada, init) => {
    const url = new URL(String(entrada), "http://x")
    const metodo = init?.method ?? "GET"
    if (url.pathname === "/api/auth/refrescar") {
      return estado.refrescoFalla
        ? errorJson(401, "NO_AUTENTICADO", "x")
        : respuestaJson(200, { tokenAcceso: "restaurado" })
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
    const propia = estado.falla({ metodo, url })
    if (propia !== null) return propia
    if (url.pathname === "/api/clases/inscritas") {
      return respuestaJson(200, {
        clases: [
          {
            id: CLASE_ID,
            nombre: "Historia",
            maestro: { nombre: MAESTRO.nombre },
            maestros: [{ nombre: MAESTRO.nombre }],
          },
        ],
        total: 1,
        siguienteCursor: null,
      })
    }
    if (url.pathname === "/api/clases/impartidas") {
      return respuestaJson(200, {
        clases: [{ id: CLASE_ID, nombre: "Historia", alumnos: 3 }],
        total: 1,
        siguienteCursor: null,
      })
    }
    if (url.pathname === "/api/envivo/proximas" && metodo === "GET") {
      return respuestaJson(200, { proximas: estado.proximas })
    }
    if (url.pathname.endsWith("/entrada") && metodo === "POST") {
      return respuestaJson(200, { url: URL_DEL_AULA })
    }
    if (url.pathname === `/api/clases/${CLASE_ID}` && metodo === "GET") {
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
    if (url.pathname === `/api/clases/${CLASE_ID}/codigo`) {
      return respuestaJson(200, { codigo: "ABCDEFG" })
    }
    if (url.pathname === `/api/clases/${CLASE_ID}/publicaciones` && metodo === "GET") {
      return respuestaJson(200, { publicaciones: [], siguienteCursor: null })
    }
    if (url.pathname === `/api/clases/${CLASE_ID}/sesiones-en-vivo` && metodo === "GET") {
      const vista =
        rol === "estudiante"
          ? { puedeGestionar: false, puedeIniciar: false }
          : { puedeGestionar: true, puedeIniciar: true, version: 0 }
      const filas =
        url.searchParams.get("momento") === "proximas"
          ? [
              {
                id: idSesion(1),
                titulo: "Clase en vivo 1",
                inicio: enDias(0),
                duracionMinutos: 60,
                abierta: false,
                ...vista,
              },
            ]
          : []
      return respuestaJson(200, {
        sesiones: filas,
        siguienteCursor: null,
        siguienteCursorInicio: null,
      })
    }
    return errorJson(500, "ERROR_INTERNO", "no esperada")
  })
  vi.stubGlobal("fetch", fetchMock)
  return { estado, fetchMock }
}

type FetchMock = ReturnType<typeof crearServidor>["fetchMock"]

const proximasPedidas = (fetchMock: FetchMock) =>
  fetchMock.mock.calls
    .filter(([, init]) => (init?.method ?? "GET") === "GET")
    .map(([entrada]) => new URL(String(entrada), "http://x"))
    .filter((url) => url.pathname === "/api/envivo/proximas")

// La misma configuración que app/providers.tsx, para poder invalidar desde la prueba.
const nuevoCliente = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
  })

const montar = async (entradas: string[], cliente?: QueryClient) => {
  const { rutas } = await import("@/app/router")
  const router = createMemoryRouter(rutas, { initialEntries: entradas })
  const arbol = <RouterProvider router={router} />
  render(
    cliente === undefined ? (
      <Providers>{arbol}</Providers>
    ) : (
      <QueryClientProvider client={cliente}>{arbol}</QueryClientProvider>
    ),
  )
  return { router }
}

const reposar = (ms = 150) => act(() => new Promise((resolver) => setTimeout(resolver, ms)))

const bloque = () => {
  const encabezado = screen.getByRole("heading", { level: 2, name: "Próximas clases en vivo" })
  const seccion = encabezado.closest("section")
  if (seccion === null) throw new Error("Precondición: el bloque «Próximas clases en vivo»")
  return seccion
}

const esperarBloque = () =>
  screen.findByRole("heading", { level: 2, name: "Próximas clases en vivo" }, ESPERA)

const filaDe = (titulo: string) => {
  const texto = within(bloque()).getByText(titulo, { selector: "p" })
  const fila = texto.closest("li")
  if (fila === null) throw new Error(`Precondición: la fila «${titulo}»`)
  return fila
}

const botonDe = (titulo: string, rol: Rol = "estudiante") =>
  within(filaDe(titulo)).getByRole("button", {
    name:
      rol === "maestro" && titulo.startsWith("Clase") ? `Iniciar ${titulo}` : `Entrar a ${titulo}`,
  })

const irAInicioPorLaBarra = () =>
  fireEvent.click(screen.getAllByRole("link", { name: "Inicio" })[0] as HTMLElement)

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

const REDIRIGEN = [
  ["ACCESO_RESTRINGIDO", 403, "/acceso-restringido"],
  ["CAMBIO_DE_CONTRASENA_REQUERIDO", 403, "/cambiar-contrasena"],
] as const

const responderEnProximas =
  (respuesta: () => Response | Promise<Response>) =>
  ({ url }: Llamada): Response | Promise<Response> | null =>
    url.pathname === "/api/envivo/proximas" ? respuesta() : null

const recargar = (cliente: QueryClient) =>
  act(() => cliente.invalidateQueries({ queryKey: CLAVE_PROXIMAS }))

describe("ATQ-1G-09 · el bloque en G-03 por un 4xx con filas guardadas y luego un código que redirige", () => {
  // Ronda 3 (arbitraje de T-41 del manager, revision.md, 2026-11-25: no es hallazgo). Un código que
  // redirige no agrega nada propio: ni aviso, ni un G-03 nuevo, ni G-04, y el foco nunca cae en <body>.
  // Que vuelvan las filas guardadas se acepta (irA es una recarga completa). Ya no se afirma que G-03 se
  // quede ni que las filas no vuelvan. irA: con retry: 1 de app/providers.tsx, la consulta se pide dos
  // veces y apiClient llama a irA en cada intento; se afirma lo que ocurre (dos veces, siempre con su
  // destino), no «una vez».
  it.each(REDIRIGEN)(
    "ATQ-1G-09 (%s): un código que redirige no agrega aviso, G-03 nuevo ni G-04; irA siempre con su destino y el foco nunca en body",
    async (codigo, estadoHttp, destino) => {
      const { estado } = crearServidor("estudiante")
      const cliente = nuevoCliente()
      await montar([INICIO.estudiante], cliente)
      await esperarBloque()
      botonDe("Clase en vivo 1").focus()
      estado.falla = responderEnProximas(() => errorJson(404, "NO_ENCONTRADO", "x"))
      await recargar(cliente)
      const g03Previo = await within(bloque()).findByText(G03, undefined, ESPERA)
      await waitFor(() => expect(document.activeElement).toBe(bloque()))
      estado.falla = responderEnProximas(() => errorJson(estadoHttp, codigo, "x"))
      await recargar(cliente)
      await waitFor(() => expect(irA).toHaveBeenCalledWith(destino), ESPERA)
      await reposar(1500)
      expect(vi.mocked(irA).mock.calls).toEqual([[destino], [destino]])
      expect(aviso.error).not.toHaveBeenCalled()
      expect(aviso).not.toHaveBeenCalled()
      expect(screen.queryByText(G04)).toBeNull()
      const g03Despues = within(bloque()).queryByText(G03)
      expect(g03Despues === null || g03Despues === g03Previo).toBe(true)
      expect(document.activeElement).not.toBe(document.body)
      expect(document.activeElement?.isConnected).toBe(true)
    },
  )
})

describe("ATQ-1G-10 · T-40: las filas se quedan y el foco no se mueve ante un código que redirige", () => {
  it.each(REDIRIGEN)(
    "ATQ-1G-10 (maestro, %s): «Iniciar» conserva el foco, sin G-03, G-04 ni aviso",
    async (codigo, estadoHttp, destino) => {
      const { estado } = crearServidor("maestro")
      const cliente = nuevoCliente()
      await montar([INICIO.maestro], cliente)
      await esperarBloque()
      const boton = botonDe("Clase en vivo 1", "maestro")
      boton.focus()
      estado.falla = responderEnProximas(() => errorJson(estadoHttp, codigo, "x"))
      await recargar(cliente)
      await waitFor(() => expect(irA).toHaveBeenCalledWith(destino), ESPERA)
      await reposar(300)
      expect(document.activeElement).toBe(botonDe("Clase en vivo 1", "maestro"))
      expect(within(bloque()).queryByText(G03)).toBeNull()
      expect(screen.queryByText(G04)).toBeNull()
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("ATQ-1G-10 (NO_AUTENTICADO, foco): las filas se quedan y el foco sigue en su botón", async () => {
    const { estado } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    botonDe("Sala 2").focus()
    estado.refrescoFalla = true
    estado.falla = responderEnProximas(() => errorJson(401, "NO_AUTENTICADO", "x"))
    await recargar(cliente)
    await waitFor(() => expect(irA).toHaveBeenCalledWith("/login"), ESPERA)
    await reposar(300)
    expect(document.activeElement).toBe(botonDe("Sala 2"))
    expect(screen.queryByText(G04)).toBeNull()
    expect(within(bloque()).queryByText(G03)).toBeNull()
  })
})

describe("ATQ-1G-11 · un código que redirige seguido de otra respuesta", () => {
  it("ATQ-1G-11 (luego correcta): con filas, un código que redirige y después una recarga correcta pinta la lista nueva", async () => {
    const { estado } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    estado.falla = responderEnProximas(() => errorJson(403, "ACCESO_RESTRINGIDO", "x"))
    await recargar(cliente)
    await waitFor(() => expect(irA).toHaveBeenCalled(), ESPERA)
    estado.falla = () => null
    estado.proximas = [deSala(2, enDias(1, 9))]
    await recargar(cliente)
    await waitFor(() => expect(within(bloque()).queryByText("Clase en vivo 1")).toBeNull(), ESPERA)
    expect(filaDe("Sala 2")).toBeInTheDocument()
    expect(within(bloque()).queryByText(G03)).toBeNull()
  })

  it("ATQ-1G-11 (luego vacía): con filas, un código que redirige y después la lista vacía dice G-04", async () => {
    const { estado } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    estado.falla = responderEnProximas(() => errorJson(403, "ACCESO_RESTRINGIDO", "x"))
    await recargar(cliente)
    await waitFor(() => expect(irA).toHaveBeenCalled(), ESPERA)
    estado.falla = () => null
    estado.proximas = []
    await recargar(cliente)
    expect(await within(bloque()).findByText(G04, undefined, ESPERA)).toBeInTheDocument()
  })

  it("ATQ-1G-11 (luego red): con filas, un código que redirige y después un fallo de red conserva las filas sin G-03", async () => {
    const { estado } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    estado.falla = responderEnProximas(() => errorJson(403, "ACCESO_RESTRINGIDO", "x"))
    await recargar(cliente)
    await waitFor(() => expect(irA).toHaveBeenCalled(), ESPERA)
    estado.falla = responderEnProximas(sinRed)
    await recargar(cliente)
    await reposar(1500)
    expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
    expect(within(bloque()).queryByText(G03)).toBeNull()
    expect(screen.queryByText(G04)).toBeNull()
  })

  it("ATQ-1G-11 (luego 404): con filas, un código que redirige y después un 404 pinta G-03 en lugar de las filas", async () => {
    const { estado } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    estado.falla = responderEnProximas(() => errorJson(403, "ACCESO_RESTRINGIDO", "x"))
    await recargar(cliente)
    await waitFor(() => expect(irA).toHaveBeenCalled(), ESPERA)
    estado.falla = responderEnProximas(() => errorJson(404, "NO_ENCONTRADO", "x"))
    await recargar(cliente)
    expect(await within(bloque()).findByText(G03, undefined, ESPERA)).toBeInTheDocument()
    expect(within(bloque()).queryByRole("listitem")).toBeNull()
  })

  it("ATQ-1G-11 (red y luego redirige): las filas conservadas por la red se quedan ante un código que redirige", async () => {
    const { estado } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    estado.falla = responderEnProximas(sinRed)
    await recargar(cliente)
    await reposar(1500)
    expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
    estado.falla = responderEnProximas(() => errorJson(403, "CAMBIO_DE_CONTRASENA_REQUERIDO", "x"))
    await recargar(cliente)
    await waitFor(() => expect(irA).toHaveBeenCalledWith("/cambiar-contrasena"), ESPERA)
    await reposar(300)
    expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
    expect(within(bloque()).queryByText(G03)).toBeNull()
    expect(screen.queryByText(G04)).toBeNull()
  })
})

describe("ATQ-1G-12 · primera carga y bloque sin filas ante un código que redirige", () => {
  it("ATQ-1G-12 (primera carga y después «Inicio»): no pinta nada y, con una respuesta correcta, aparecen las filas", async () => {
    const { estado } = crearServidor("estudiante")
    estado.falla = responderEnProximas(() => errorJson(403, "ACCESO_RESTRINGIDO", "x"))
    await montar([INICIO.estudiante])
    await waitFor(() => expect(irA).toHaveBeenCalledWith("/acceso-restringido"), ESPERA)
    await reposar(1500)
    expect(screen.queryByRole("heading", { name: "Próximas clases en vivo" })).toBeNull()
    expect(screen.queryByText(G03)).toBeNull()
    estado.falla = () => null
    irAInicioPorLaBarra()
    await esperarBloque()
    expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
  })

  it("ATQ-1G-12 (G-03 sin datos y luego redirige): G-03 sale, no aparece G-04 ni un aviso", async () => {
    const { estado } = crearServidor("estudiante")
    estado.falla = responderEnProximas(() => errorJson(500, "ERROR_INTERNO", "x"))
    const cliente = nuevoCliente()
    await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    expect(await within(bloque()).findByText(G03, undefined, ESPERA)).toBeInTheDocument()
    estado.falla = responderEnProximas(() => errorJson(403, "ACCESO_RESTRINGIDO", "x"))
    await recargar(cliente)
    await waitFor(() => expect(irA).toHaveBeenCalledWith("/acceso-restringido"), ESPERA)
    await reposar(300)
    expect(screen.queryByText(G04)).toBeNull()
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("ATQ-1G-12 (G-04 y luego redirige): G-04 se queda, sin G-03 ni aviso", async () => {
    const { estado } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    estado.proximas = []
    await recargar(cliente)
    expect(await within(bloque()).findByText(G04, undefined, ESPERA)).toBeInTheDocument()
    estado.falla = responderEnProximas(() => errorJson(403, "ACCESO_RESTRINGIDO", "x"))
    await recargar(cliente)
    await waitFor(() => expect(irA).toHaveBeenCalledWith("/acceso-restringido"), ESPERA)
    await reposar(300)
    expect(within(bloque()).getByText(G04)).toBeInTheDocument()
    expect(within(bloque()).queryByText(G03)).toBeNull()
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("ATQ-1G-13 · el código que redirige llega con el inicio desmontado", () => {
  it("ATQ-1G-13: la recarga en vuelo responde ACCESO_RESTRINGIDO tras salir a una clase; al volver, se pide otra vez y se ven las filas nuevas", async () => {
    const { estado, fetchMock } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    const { router } = await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    const retencion = retenida()
    estado.falla = responderEnProximas(() => retencion.promesa)
    await act(() => {
      void cliente.invalidateQueries({ queryKey: CLAVE_PROXIMAS })
    })
    await act(() => router.navigate(`${BASES.estudiante}/${CLASE_ID}`))
    await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
    retencion.soltar(errorJson(403, "ACCESO_RESTRINGIDO", "x"))
    await reposar(300)
    estado.falla = () => null
    estado.proximas = [deSala(2, enDias(1, 9))]
    const antes = proximasPedidas(fetchMock).length
    await act(() => router.navigate(INICIO.estudiante))
    await esperarBloque()
    await waitFor(() => expect(proximasPedidas(fetchMock).length).toBe(antes + 1), ESPERA)
    await waitFor(() => expect(within(bloque()).queryByText("Clase en vivo 1")).toBeNull())
    expect(filaDe("Sala 2")).toBeInTheDocument()
    expect(screen.queryByText(G04)).toBeNull()
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

// ---------- Ronda 3: lo que quedaba sin cubrir de 01g1 ----------

describe("ATQ-1G-14 · frase G-03 del maestro en la primera carga, por cada camino", () => {
  const CAMINOS = ["pulsar «Inicio»", "ir a una clase y volver", "atrás y adelante"] as const

  it.each(CAMINOS)(
    "ATQ-1G-14 (maestro, %s): vuelve a pedir «Próximas», G-03 desaparece y aparecen las filas",
    async (camino) => {
      const { estado, fetchMock } = crearServidor("maestro")
      estado.falla = responderEnProximas(() => errorJson(500, "ERROR_INTERNO", "x"))
      const entradas =
        camino === "atrás y adelante"
          ? [`${BASES.maestro}/${CLASE_ID}`, INICIO.maestro]
          : [INICIO.maestro]
      const { router } = await montar(entradas)
      await esperarBloque()
      expect(await within(bloque()).findByText(G03, undefined, ESPERA)).toBeInTheDocument()
      estado.falla = () => null
      const antes = proximasPedidas(fetchMock).length

      if (camino === "pulsar «Inicio»") irAInicioPorLaBarra()
      if (camino === "ir a una clase y volver") {
        await act(() => router.navigate(`${BASES.maestro}/${CLASE_ID}`))
        await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
        await act(() => router.navigate(INICIO.maestro))
      }
      if (camino === "atrás y adelante") {
        await act(() => router.navigate(-1))
        await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
        await act(() => router.navigate(1))
      }

      await esperarBloque()
      await waitFor(() => expect(within(bloque()).queryByText(G03)).toBeNull(), ESPERA)
      expect(botonDe("Clase en vivo 1", "maestro")).toBeInTheDocument()
      expect(proximasPedidas(fetchMock).length).toBeGreaterThan(antes)
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )
})

describe("ATQ-1G-15 · pulsar «Inicio» con «Próximas» en vuelo", () => {
  it("ATQ-1G-15: dos pulsaciones con la primera carga en vuelo no mandan otra petición", async () => {
    const { estado, fetchMock } = crearServidor("estudiante")
    const retencion = retenida()
    estado.falla = responderEnProximas(() => retencion.promesa)
    await montar([INICIO.estudiante])
    await waitFor(() => expect(proximasPedidas(fetchMock)).toHaveLength(1), ESPERA)
    irAInicioPorLaBarra()
    irAInicioPorLaBarra()
    await reposar(300)
    expect(proximasPedidas(fetchMock)).toHaveLength(1)
    retencion.soltar(respuestaJson(200, { proximas: estado.proximas }))
    await esperarBloque()
    expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
    await reposar(300)
    expect(proximasPedidas(fetchMock)).toHaveLength(1)
  })
})

describe("ATQ-1G-16 · unirse a una clase que falla", () => {
  it("ATQ-1G-16: un error al unirse no vuelve a pedir «Próximas»", async () => {
    const { fetchMock } = crearServidor("estudiante")
    await montar([INICIO.estudiante])
    await esperarBloque()
    await reposar()
    const antes = proximasPedidas(fetchMock).length
    fireEvent.change(screen.getByLabelText("Código de la clase"), { target: { value: "ABCDEFG" } })
    fireEvent.click(screen.getByRole("button", { name: "Unirme a la clase" }))
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.some(([entrada]) => String(entrada).endsWith("/api/clases/unirse")),
      ).toBe(true),
    )
    await reposar(600)
    expect(proximasPedidas(fetchMock).length).toBe(antes)
    expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
  })
})
