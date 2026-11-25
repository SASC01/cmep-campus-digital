// Tester, ENVIVO-01g1, ronda 1. Ataque a «Próximas clases en vivo» de los inicios (§E7.3 (6), §E7.4,
// §E7.5), con el router real (`rutas` de app/router) y la configuración del QueryClient de
// app/providers.tsx. Reloj fijo: martes 1 de diciembre de 2026, 10:00 local.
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
const T35 = "Esa clase en vivo ya no existe."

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

const entradasPedidas = (fetchMock: FetchMock) =>
  fetchMock.mock.calls
    .filter(([entrada, init]) => init?.method === "POST" && String(entrada).endsWith("/entrada"))
    .map(([entrada]) => String(entrada))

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

describe("ATQ-1G-01 · una recarga que responde un código que redirige no afirma vacío", () => {
  // Observación del manager: con filas ya mostradas, estadoDeProximas da "nada" ante un código que
  // redirige y huboFilas pinta G-04, que afirma que no hay clases en vivo en los próximos 7 días; la
  // API no lo dijo. irA es window.location.assign: la página sigue a la vista hasta que el navegador
  // carga la siguiente.
  it.each([
    ["ACCESO_RESTRINGIDO", 403, "/acceso-restringido"],
    ["CAMBIO_DE_CONTRASENA_REQUERIDO", 403, "/cambiar-contrasena"],
  ] as const)(
    "ATQ-1G-01 (%s): con filas, la recarga redirige y el bloque no dice G-04",
    async (codigo, estadoHttp, destino) => {
      const { estado } = crearServidor("estudiante")
      const cliente = nuevoCliente()
      await montar([INICIO.estudiante], cliente)
      await esperarBloque()
      expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
      estado.falla = ({ url }) =>
        url.pathname === "/api/envivo/proximas" ? errorJson(estadoHttp, codigo, "x") : null
      await act(() => cliente.invalidateQueries({ queryKey: CLAVE_PROXIMAS }))
      await waitFor(() => expect(irA).toHaveBeenCalledWith(destino), ESPERA)
      await reposar(300)
      expect(screen.queryByText(G04)).toBeNull()
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("ATQ-1G-01 (NO_AUTENTICADO): con filas, la sesión se pierde en la recarga y el bloque no dice G-04", async () => {
    const { estado } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
    estado.refrescoFalla = true
    estado.falla = ({ url }) =>
      url.pathname === "/api/envivo/proximas" ? errorJson(401, "NO_AUTENTICADO", "x") : null
    await act(() => cliente.invalidateQueries({ queryKey: CLAVE_PROXIMAS }))
    await waitFor(() => expect(irA).toHaveBeenCalledWith("/login"), ESPERA)
    await reposar(300)
    expect(screen.queryByText(G04)).toBeNull()
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("ATQ-1G-02 · el foco cuando una recarga reemplaza las filas por G-03", () => {
  it.each([
    ["404", () => errorJson(404, "NO_ENCONTRADO", "x")],
    ["403", () => errorJson(403, "ROL_NO_PERMITIDO", "x")],
    ["respuesta inválida", () => respuestaJson(200, { proximas: "no es lista" })],
  ] as const)(
    "ATQ-1G-02 (%s): el botón con el foco sale y el foco va a la section, nunca a <body>",
    async (_nombre, respuesta) => {
      const { estado } = crearServidor("estudiante")
      const cliente = nuevoCliente()
      await montar([INICIO.estudiante], cliente)
      await esperarBloque()
      const boton = botonDe("Sala 2")
      boton.focus()
      expect(document.activeElement).toBe(boton)
      estado.falla = ({ url }) => (url.pathname === "/api/envivo/proximas" ? respuesta() : null)
      await act(() => cliente.invalidateQueries({ queryKey: CLAVE_PROXIMAS }))
      expect(await within(bloque()).findByText(G03, undefined, ESPERA)).toBeInTheDocument()
      await waitFor(() => expect(document.activeElement).toBe(bloque()))
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("ATQ-1G-02 (red): la recarga falla por la red, las filas se quedan y el foco no se mueve", async () => {
    const { estado } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    const boton = botonDe("Sala 2")
    boton.focus()
    estado.falla = ({ url }) => (url.pathname === "/api/envivo/proximas" ? sinRed() : null)
    await act(() => cliente.invalidateQueries({ queryKey: CLAVE_PROXIMAS }))
    await reposar(1500)
    expect(within(bloque()).queryByText(G03)).toBeNull()
    expect(document.activeElement).toBe(botonDe("Sala 2"))
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("ATQ-1G-03 · el foco cuando una recarga correcta quita la fila", () => {
  it.each(["estudiante", "maestro"] as const)(
    "ATQ-1G-03 (%s, pulsar «Inicio» con la lista vieja): la fila con el foco sale y el foco va a la section",
    async (rol) => {
      const { estado, fetchMock } = crearServidor(rol)
      await montar([INICIO[rol]])
      await esperarBloque()
      const boton = botonDe("Clase en vivo 1", rol)
      boton.focus()
      estado.proximas = estado.proximas.filter((p) => p.titulo !== "Clase en vivo 1")
      vi.setSystemTime(new Date(AHORA.getTime() + 31_000))
      const antes = proximasPedidas(fetchMock).length
      irAInicioPorLaBarra()
      await waitFor(
        () => expect(within(bloque()).queryByText("Clase en vivo 1")).toBeNull(),
        ESPERA,
      )
      expect(proximasPedidas(fetchMock).length).toBeGreaterThan(antes)
      await waitFor(() => expect(document.activeElement).toBe(bloque()))
    },
  )

  it("ATQ-1G-03 (todas salen): G-04, la section se conserva y tiene el foco", async () => {
    const { estado } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    botonDe("Clase en vivo 3").focus()
    estado.proximas = []
    await act(() => cliente.invalidateQueries({ queryKey: CLAVE_PROXIMAS }))
    expect(await within(bloque()).findByText(G04, undefined, ESPERA)).toBeInTheDocument()
    await waitFor(() => expect(document.activeElement).toBe(bloque()))
  })
})

describe("ATQ-1G-04 · la entrada en vuelo desde «Próximas» y la misma sesión en «Clases en vivo»", () => {
  it("ATQ-1G-04: con la entrada en vuelo, «Entrar» de la misma sesión en la página de la clase no manda otra", async () => {
    const { estado, fetchMock } = crearServidor("estudiante")
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/entrada") ? retencion.promesa : null
    const { router } = await montar([INICIO.estudiante])
    await esperarBloque()
    fireEvent.click(botonDe("Clase en vivo 1"))
    await waitFor(() => expect(entradasPedidas(fetchMock)).toHaveLength(1))
    await act(() => router.navigate(`${BASES.estudiante}/${CLASE_ID}/en-vivo`))
    const otro = await screen.findByRole("button", { name: "Entrar a Clase en vivo 1" }, ESPERA)
    await waitFor(() => expect(otro).toHaveAttribute("aria-busy", "true"))
    fireEvent.click(otro)
    fireEvent.click(otro)
    await reposar()
    expect(entradasPedidas(fetchMock)).toHaveLength(1)
    expect(abrir).toHaveBeenCalledTimes(1)
    retencion.soltar(respuestaJson(200, { url: URL_DEL_AULA }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledTimes(1))
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("ATQ-1G-05 · G-03 que llega en una recarga con filas, por cada camino de la frase", () => {
  const CAMINOS = ["pulsar «Inicio»", "ir a una clase y volver", "atrás y adelante"] as const
  const casos = (["estudiante", "maestro"] as const).flatMap((rol) =>
    CAMINOS.map((camino) => ({ rol, camino })),
  )

  it.each(casos)(
    "ATQ-1G-05 ($rol, $camino): vuelve a pedir «Próximas», G-03 desaparece y vuelven las filas",
    async ({ rol, camino }) => {
      const { estado, fetchMock } = crearServidor(rol)
      const entradas =
        camino === "atrás y adelante" ? [`${BASES[rol]}/${CLASE_ID}`, INICIO[rol]] : [INICIO[rol]]
      const { router } = await montar(entradas)
      await esperarBloque()
      expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
      // La lista se pone vieja y «Inicio» la recarga con un 404: G-03 en lugar de las filas.
      estado.falla = ({ url }) =>
        url.pathname === "/api/envivo/proximas" ? errorJson(404, "NO_ENCONTRADO", "x") : null
      vi.setSystemTime(new Date(AHORA.getTime() + 31_000))
      irAInicioPorLaBarra()
      expect(await within(bloque()).findByText(G03, undefined, ESPERA)).toBeInTheDocument()
      estado.falla = () => null
      const antes = proximasPedidas(fetchMock).length

      if (camino === "pulsar «Inicio»") irAInicioPorLaBarra()
      if (camino === "ir a una clase y volver") {
        await act(() => router.navigate(`${BASES[rol]}/${CLASE_ID}`))
        await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
        await act(() => router.navigate(INICIO[rol]))
      }
      if (camino === "atrás y adelante") {
        await act(() => router.navigate(-1))
        await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
        await act(() => router.navigate(1))
      }

      await esperarBloque()
      await waitFor(() => expect(within(bloque()).queryByText(G03)).toBeNull(), ESPERA)
      expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
      expect(proximasPedidas(fetchMock).length).toBeGreaterThan(antes)
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )
})

describe("ATQ-1G-06 · las filas conservadas tras un fallo de red no se sirven viejas al volver", () => {
  it("ATQ-1G-06: con las filas conservadas por un fallo de red, ir a una clase y volver antes de 30 s pide «Próximas» otra vez", async () => {
    const { estado, fetchMock } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    const { router } = await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    estado.falla = ({ url }) => (url.pathname === "/api/envivo/proximas" ? sinRed() : null)
    await act(() => cliente.invalidateQueries({ queryKey: CLAVE_PROXIMAS }))
    await reposar(1500)
    expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
    estado.falla = () => null
    estado.proximas = [deSala(2, enDias(1, 9))]
    const antes = proximasPedidas(fetchMock).length
    await act(() => router.navigate(`${BASES.estudiante}/${CLASE_ID}`))
    await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
    await act(() => router.navigate(INICIO.estudiante))
    await esperarBloque()
    await waitFor(() => expect(proximasPedidas(fetchMock).length).toBe(antes + 1), ESPERA)
    await waitFor(() => expect(within(bloque()).queryByText("Clase en vivo 1")).toBeNull())
    expect(filaDe("Sala 2")).toBeInTheDocument()
  })
})

describe("ATQ-1G-07 · errores de la entrada de una sala que redirigen", () => {
  it.each([
    ["ACCESO_RESTRINGIDO", "/acceso-restringido"],
    ["CAMBIO_DE_CONTRASENA_REQUERIDO", "/cambiar-contrasena"],
  ] as const)(
    "ATQ-1G-07 (sala, %s): sin aviso, la pestaña se cierra y «Próximas» no se pide otra vez",
    async (codigo, destino) => {
      const { estado, fetchMock } = crearServidor("maestro")
      await montar([INICIO.maestro])
      await esperarBloque()
      await reposar()
      const antes = proximasPedidas(fetchMock).length
      estado.falla = ({ metodo, url }) =>
        metodo === "POST" && url.pathname.endsWith("/entrada") ? errorJson(403, codigo, "x") : null
      fireEvent.click(botonDe("Sala 2", "maestro"))
      await waitFor(() => expect(irA).toHaveBeenCalledWith(destino))
      await waitFor(() => expect(pestana.close).toHaveBeenCalledTimes(1))
      await reposar()
      expect(aviso.error).not.toHaveBeenCalled()
      expect(proximasPedidas(fetchMock).length).toBe(antes)
    },
  )
})

describe("ATQ-1G-08 · la entrada fallida con la vista desmontada que dice que la fila ya no está", () => {
  it("ATQ-1G-08: SESION_NO_ENCONTRADA llega con el inicio desmontado; un aviso y, al volver, la fila ya no está", async () => {
    const { estado, fetchMock } = crearServidor("estudiante")
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/entrada") ? retencion.promesa : null
    const { router } = await montar([INICIO.estudiante])
    await esperarBloque()
    fireEvent.click(botonDe("Clase en vivo 1"))
    await act(() => router.navigate(`${BASES.estudiante}/${CLASE_ID}`))
    await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
    estado.proximas = estado.proximas.filter((p) => p.titulo !== "Clase en vivo 1")
    retencion.soltar(errorJson(404, "SESION_NO_ENCONTRADA", "otro texto"))
    await waitFor(() => expect(pestana.close).toHaveBeenCalledTimes(1))
    await reposar(300)
    expect(aviso.error.mock.calls).toEqual([[T35]])
    const antes = proximasPedidas(fetchMock).length
    await act(() => router.navigate(INICIO.estudiante))
    await esperarBloque()
    await waitFor(() => expect(proximasPedidas(fetchMock).length).toBe(antes + 1), ESPERA)
    await waitFor(() => expect(within(bloque()).queryByText("Clase en vivo 1")).toBeNull())
  })
})
