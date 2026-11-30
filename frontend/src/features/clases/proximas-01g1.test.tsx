// ENVIVO-01g1 (§E7.1, §E7.4, §E7.7): «Próximas clases en vivo» en los inicios, con el router real (`rutas`)
// y el QueryClient de app/providers.tsx: VIVO-1G01 a 1G09, 1G13 y 1G14.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

// ---------- El servidor doble de los inicios, de «Próximas» (ruta 12) y de las entradas (rutas 5 y 11) ----------

type Rol = "estudiante" | "maestro" | "admin"

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const MAESTRO = { id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }
const URL_DEL_AULA = "https://aula.ejemplo.mx/bigbluebutton/api/join?checksum=FIRMA-SECRETA-01G1"
const ESPERA = { timeout: 5000 }
// Martes 1 de diciembre de 2026, 10:00 en la hora local (reloj fijo, que avanza con el tiempo real).
const AHORA = new Date(2026, 11, 1, 10, 0)
const INICIO: Record<Rol, string> = {
  estudiante: "/estudiante",
  maestro: "/maestro",
  admin: "/admin",
}
const BASES: Record<Rol, string> = {
  estudiante: "/estudiante/clases",
  maestro: "/maestro/clases",
  admin: "/admin/clases",
}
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
const deClase = (
  n: number,
  inicio: string,
  titulo = `Clase en vivo ${String(n)}`,
): ProximaDoble => ({
  id: idSesion(n),
  tipo: "clase",
  titulo,
  inicio,
  duracionMinutos: 60,
  clase: { id: CLASE_ID, nombre: "Historia" },
})
const deSala = (n: number, inicio: string, titulo = `Sala ${String(n)}`): ProximaDoble => ({
  id: idSala(n),
  tipo: "sala",
  titulo,
  inicio,
  duracionMinutos: 60,
  clase: null,
})

interface Llamada {
  metodo: string
  url: URL
  cuerpo: unknown
}

const crearServidor = (rol: Rol) => {
  const estado = {
    proximas: [deClase(1, enDias(0)), deSala(2, enDias(1, 9)), deClase(3, enDias(2))],
    falla: (() => null) as (llamada: Llamada) => Response | Promise<Response> | null,
    inesperadas: [] as string[],
  }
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
    if (url.pathname === "/api/clases/unirse" && metodo === "POST") {
      return respuestaJson(200, { clase: { id: CLASE_ID, nombre: "Historia" }, yaEstabas: false })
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
      return respuestaJson(200, {
        sesiones: [],
        siguienteCursor: null,
        siguienteCursorInicio: null,
      })
    }
    estado.inesperadas.push(`${metodo} ${url.pathname}${url.search}`)
    return errorJson(500, "ERROR_INTERNO", "no esperada")
  })
  vi.stubGlobal("fetch", fetchMock)
  return { estado, fetchMock }
}

type FetchMock = ReturnType<typeof crearServidor>["fetchMock"]

const pedidasDe = (fetchMock: FetchMock, metodo: string, pathname: string) =>
  fetchMock.mock.calls
    .filter(([, init]) => (init?.method ?? "GET") === metodo)
    .map(([entrada]) => new URL(String(entrada), "http://x"))
    .filter((url) => url.pathname === pathname)

const proximasPedidas = (fetchMock: FetchMock) =>
  pedidasDe(fetchMock, "GET", "/api/envivo/proximas")

const entradasPedidas = (fetchMock: FetchMock) =>
  fetchMock.mock.calls
    .filter(([entrada, init]) => init?.method === "POST" && String(entrada).endsWith("/entrada"))
    .map(([entrada]) => String(entrada))

const nuevoCliente = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
  })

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

const esperarInicio = (rol: Rol) =>
  screen.findByRole(
    "heading",
    { level: 2, name: "Mis clases" },
    rol === "admin" ? undefined : ESPERA,
  )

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

const T30 = "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos."
const T29 = "No pudimos abrir el aula. Inténtalo de nuevo."

const fallaLaEntrada =
  (respuesta: () => Response | Promise<Response>) =>
  ({ metodo, url }: Llamada) =>
    metodo === "POST" && url.pathname.endsWith("/entrada") ? respuesta() : null

describe("VIVO-1G01 · el bloque en los dos inicios", () => {
  it.each(["estudiante", "maestro"] as const)(
    "VIVO-1G01 (a, %s): entre el bloque destacado y «Mis clases», con su h2; las filas en el orden del servidor con título, clase o «Sala de la administración», fecha y hora, e insignia solo hoy; ninguna primary; el título no es encabezado",
    async (rol) => {
      crearServidor(rol)
      await montar([INICIO[rol]])
      const h2 = await esperarBloque()
      const h1 = screen.getByRole("heading", { level: 1 })
      const misClases = await esperarInicio(rol)
      expect(h1.compareDocumentPosition(h2) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      expect(h2.compareDocumentPosition(misClases) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      const filas = within(bloque()).getAllByRole("listitem")
      expect(filas.map((fila) => fila.querySelector("p")?.textContent)).toEqual([
        "Clase en vivo 1",
        "Sala 2",
        "Clase en vivo 3",
      ])
      expect(within(filas[0] as HTMLElement).getByText("Historia")).toBeInTheDocument()
      expect(
        within(filas[1] as HTMLElement).getByText("Sala de la administración"),
      ).toBeInTheDocument()
      expect(
        within(filas[0] as HTMLElement).getByText("martes 1 de diciembre de 2026, 18:00"),
      ).toBeInTheDocument()
      expect(within(filas[0] as HTMLElement).getByText("En vivo hoy · 18:00")).toHaveAttribute(
        "data-slot",
        "badge",
      )
      expect(within(filas[1] as HTMLElement).queryByText(/En vivo hoy/)).toBeNull()
      expect(within(filas[2] as HTMLElement).queryByText(/En vivo hoy/)).toBeNull()
      expect(bloque().querySelectorAll('[data-variant="primary"]')).toHaveLength(0)
      expect(
        within(bloque())
          .getAllByRole("heading")
          .map((h) => h.textContent),
      ).toEqual(["Próximas clases en vivo"])
    },
  )

  it("VIVO-1G01 (b): la insignia a las 23:59 de hoy sí y a las 00:00 de mañana no (reloj fijo)", async () => {
    const { estado } = crearServidor("estudiante")
    estado.proximas = [
      deClase(1, enDias(0, 23, 59), "Tarde"),
      deClase(2, enDias(1, 0, 0), "Medianoche"),
    ]
    await montar([INICIO.estudiante])
    await esperarBloque()
    expect(within(filaDe("Tarde")).getByText("En vivo hoy · 23:59")).toBeInTheDocument()
    expect(within(filaDe("Medianoche")).queryByText(/En vivo hoy/)).toBeNull()
  })
})

describe("VIVO-1G02 · los estados del bloque", () => {
  it("VIVO-1G02 (a): mientras carga y vacío, el bloque no se pinta", async () => {
    const { estado } = crearServidor("estudiante")
    const retencion = retenida()
    estado.falla = ({ url }) => (url.pathname === "/api/envivo/proximas" ? retencion.promesa : null)
    await montar([INICIO.estudiante])
    await esperarInicio("estudiante")
    await reposar()
    expect(screen.queryByRole("heading", { name: "Próximas clases en vivo" })).toBeNull()
    retencion.soltar(respuestaJson(200, { proximas: [] }))
    await reposar(300)
    expect(screen.queryByRole("heading", { name: "Próximas clases en vivo" })).toBeNull()
  })

  it.each([
    ["un 500", () => errorJson(500, "ERROR_INTERNO", "Detalle")],
    ["la red caída", sinRed],
    ["un 403", () => errorJson(403, "ROL_NO_PERMITIDO", "x")],
  ] as const)(
    "VIVO-1G02 (b): sin datos y con %s, el bloque dice G-03 sin role=alert ni aviso",
    async (_nombre, respuesta) => {
      const { estado } = crearServidor("estudiante")
      estado.falla = ({ url }) => (url.pathname === "/api/envivo/proximas" ? respuesta() : null)
      await montar([INICIO.estudiante])
      await esperarBloque()
      expect(await within(bloque()).findByText(G03, undefined, ESPERA)).toBeInTheDocument()
      expect(within(bloque()).queryByRole("alert")).toBeNull()
      expect(aviso.error).not.toHaveBeenCalled()
      expect(screen.queryByText("Detalle")).toBeNull()
    },
  )

  it.each([
    ["la red caída", sinRed, "conserva"],
    ["un 502", () => errorJson(502, "ERROR_INTERNO", "x"), "conserva"],
    ["un 403", () => errorJson(403, "ROL_NO_PERMITIDO", "x"), "G-03"],
    ["un 404", () => errorJson(404, "NO_ENCONTRADO", "x"), "G-03"],
  ] as const)(
    "VIVO-1G02 (c): con datos, una recarga que falla con %s: %s, sin aviso",
    async (_nombre, respuesta, desenlace) => {
      const { estado } = crearServidor("estudiante")
      const cliente = nuevoCliente()
      await montar([INICIO.estudiante], cliente)
      await esperarBloque()
      expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
      estado.falla = ({ url }) => (url.pathname === "/api/envivo/proximas" ? respuesta() : null)
      await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "proximas"] }))
      await reposar(1500)
      if (desenlace === "conserva") {
        expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
        expect(within(bloque()).queryByText(G03)).toBeNull()
      } else {
        expect(await within(bloque()).findByText(G03, undefined, ESPERA)).toBeInTheDocument()
        expect(within(bloque()).queryByRole("listitem")).toBeNull()
      }
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("VIVO-1G02 (d): si las filas salen mientras se ve, el bloque dice G-04", async () => {
    const { estado } = crearServidor("estudiante")
    const cliente = nuevoCliente()
    await montar([INICIO.estudiante], cliente)
    await esperarBloque()
    estado.proximas = []
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "proximas"] }))
    expect(await within(bloque()).findByText(G04, undefined, ESPERA)).toBeInTheDocument()
    expect(within(bloque()).queryByRole("listitem")).toBeNull()
  })
})

describe("VIVO-1G03 · el botón y la ruta de cada fila", () => {
  it.each([
    [
      "estudiante",
      "Clase en vivo 1",
      "Entrar a Clase en vivo 1",
      `/api/clases/${CLASE_ID}/sesiones-en-vivo/${idSesion(1)}/entrada`,
    ],
    [
      "maestro",
      "Clase en vivo 1",
      "Iniciar Clase en vivo 1",
      `/api/clases/${CLASE_ID}/sesiones-en-vivo/${idSesion(1)}/entrada`,
    ],
    ["estudiante", "Sala 2", "Entrar a Sala 2", `/api/envivo/salas/${idSala(2)}/entrada`],
    ["maestro", "Sala 2", "Entrar a Sala 2", `/api/envivo/salas/${idSala(2)}/entrada`],
  ] as const)(
    "VIVO-1G03 (%s, %s): «%s» pide %s; la pestaña recibe el enlace con opener en null y el enlace nunca va al DOM",
    async (rol, titulo, boton, ruta) => {
      const { fetchMock } = crearServidor(rol)
      await montar([INICIO[rol]])
      await esperarBloque()
      const control = within(filaDe(titulo)).getByRole("button", { name: boton })
      expect(control).toHaveAttribute("data-variant", "outline")
      fireEvent.click(control)
      await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA))
      expect(entradasPedidas(fetchMock)).toEqual([ruta])
      expect(pestana.opener).toBeNull()
      expect(document.body.innerHTML).not.toContain("FIRMA-SECRETA")
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )
})

describe("VIVO-1G04 · los errores de la entrada por tipo", () => {
  const CASOS = [
    ["clase", "CLASE_EN_VIVO_NO_INICIADA", 409, T30],
    ["clase", "SALA_LLENA", 409, "La clase en vivo está llena. Avisa a tu maestro."],
    ["clase", "SESION_NO_ENCONTRADA", 404, "Esa clase en vivo ya no existe."],
    ["clase", "CLASE_ARCHIVADA", 409, "Esta clase está archivada: solo se puede consultar."],
    ["clase", "SIN_ACCESO_A_LA_CLASE", 403, "No tienes acceso a esta clase."],
    [
      "clase",
      "ENVIVO_NO_DISPONIBLE",
      503,
      "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos.",
    ],
    ["clase", "ERROR_INTERNO", 500, T29],
    [
      "sala",
      "CLASE_EN_VIVO_NO_INICIADA",
      409,
      "La administración todavía no inicia esta sala. Inténtalo en unos minutos.",
    ],
    ["sala", "SALA_LLENA", 409, "La sala está llena. Avisa a administración."],
    ["sala", "SESION_NO_ENCONTRADA", 404, "Esa sala ya no existe."],
    ["sala", "SIN_ACCESO_A_LA_SALA", 403, "No tienes acceso a esta sala."],
    [
      "sala",
      "ENVIVO_NO_DISPONIBLE",
      503,
      "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos.",
    ],
  ] as const

  it.each(CASOS)(
    "VIVO-1G04 (%s, %s): un solo aviso con su texto, aunque el servidor mande otro; la pestaña cerrada",
    async (tipo, codigo, estadoHttp, texto) => {
      const { estado } = crearServidor("estudiante")
      estado.falla = fallaLaEntrada(() => errorJson(estadoHttp, codigo, "Texto del servidor"))
      await montar([INICIO.estudiante])
      await esperarBloque()
      const titulo = tipo === "clase" ? "Clase en vivo 1" : "Sala 2"
      fireEvent.click(within(filaDe(titulo)).getByRole("button", { name: `Entrar a ${titulo}` }))
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
      expect(aviso.error).toHaveBeenCalledWith(texto)
      expect(pestana.close).toHaveBeenCalledTimes(1)
      await reposar()
      expect(aviso.error).toHaveBeenCalledTimes(1)
    },
  )

  it("VIVO-1G04 (red): la red caída da T-29 y la pestaña se cierra", async () => {
    const { estado } = crearServidor("estudiante")
    estado.falla = fallaLaEntrada(sinRed)
    await montar([INICIO.estudiante])
    await esperarBloque()
    fireEvent.click(within(filaDe("Sala 2")).getByRole("button", { name: "Entrar a Sala 2" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(T29))
    expect(pestana.close).toHaveBeenCalledTimes(1)
  })

  it.each([
    ["ACCESO_RESTRINGIDO", "/acceso-restringido"],
    ["CAMBIO_DE_CONTRASENA_REQUERIDO", "/cambiar-contrasena"],
  ] as const)(
    "VIVO-1G04 (redirige, %s): sin aviso, la pestaña se cierra e irA lleva a %s",
    async (codigo, destino) => {
      const { estado } = crearServidor("estudiante")
      estado.falla = fallaLaEntrada(() => errorJson(403, codigo, "x"))
      await montar([INICIO.estudiante])
      await esperarBloque()
      fireEvent.click(
        within(filaDe("Clase en vivo 1")).getByRole("button", { name: "Entrar a Clase en vivo 1" }),
      )
      await waitFor(() => expect(irA).toHaveBeenCalledWith(destino))
      await waitFor(() => expect(pestana.close).toHaveBeenCalledTimes(1))
      await reposar()
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )
})

describe("VIVO-1G05 · la entrada que dice que la fila ya no está", () => {
  it.each([
    ["SESION_NO_ENCONTRADA", 404, "Clase en vivo 1"],
    ["CLASE_ARCHIVADA", 409, "Clase en vivo 1"],
    ["SIN_ACCESO_A_LA_CLASE", 403, "Clase en vivo 1"],
    ["SIN_ACCESO_A_LA_SALA", 403, "Sala 2"],
  ] as const)(
    "VIVO-1G05 (%s): «Próximas» se pide otra vez, la fila sale y el foco va a la section del bloque",
    async (codigo, estadoHttp, titulo) => {
      const { estado, fetchMock } = crearServidor("estudiante")
      await montar([INICIO.estudiante])
      await esperarBloque()
      const antes = proximasPedidas(fetchMock).length
      estado.falla = fallaLaEntrada(() => {
        estado.proximas = estado.proximas.filter((p) => p.titulo !== titulo)
        return errorJson(estadoHttp, codigo, "x")
      })
      const boton = within(filaDe(titulo)).getByRole("button", { name: `Entrar a ${titulo}` })
      boton.focus()
      fireEvent.click(boton)
      await waitFor(() => expect(within(bloque()).queryByText(titulo)).toBeNull(), ESPERA)
      expect(proximasPedidas(fetchMock).length).toBe(antes + 1)
      await waitFor(() => expect(document.activeElement).toBe(bloque()))
    },
  )

  it("VIVO-1G05 (la última): con la última fila, G-04 y el foco en la section", async () => {
    const { estado } = crearServidor("estudiante")
    estado.proximas = [deClase(1, enDias(1))]
    await montar([INICIO.estudiante])
    await esperarBloque()
    estado.falla = fallaLaEntrada(() => {
      estado.proximas = []
      return errorJson(404, "SESION_NO_ENCONTRADA", "x")
    })
    const boton = within(filaDe("Clase en vivo 1")).getByRole("button", {
      name: "Entrar a Clase en vivo 1",
    })
    boton.focus()
    fireEvent.click(boton)
    expect(await within(bloque()).findByText(G04, undefined, ESPERA)).toBeInTheDocument()
    await waitFor(() => expect(document.activeElement).toBe(bloque()))
  })
})

describe("VIVO-1G06 · «Iniciar» con éxito deja vieja la lista de la clase", () => {
  it("VIVO-1G06: al abrir «Clases en vivo» de la clase antes de 30 s, sus listas se piden otra vez", async () => {
    const { fetchMock } = crearServidor("maestro")
    const { router } = await montar([`${BASES.maestro}/${CLASE_ID}/en-vivo`])
    await screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)
    await reposar()
    await act(() => router.navigate(INICIO.maestro))
    await esperarBloque()
    const antes = pedidasDe(fetchMock, "GET", `/api/clases/${CLASE_ID}/sesiones-en-vivo`).length
    fireEvent.click(
      within(filaDe("Clase en vivo 1")).getByRole("button", { name: "Iniciar Clase en vivo 1" }),
    )
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledTimes(1))
    await act(() => router.navigate(`${BASES.maestro}/${CLASE_ID}/en-vivo`))
    await screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)
    await waitFor(() =>
      expect(
        pedidasDe(fetchMock, "GET", `/api/clases/${CLASE_ID}/sesiones-en-vivo`).length,
      ).toBeGreaterThanOrEqual(antes + 2),
    )
  })

  it("VIVO-1G06 (control): «Entrar» del alumno no la deja vieja", async () => {
    const { fetchMock } = crearServidor("estudiante")
    const { router } = await montar([`${BASES.estudiante}/${CLASE_ID}/en-vivo`])
    await screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)
    await reposar()
    await act(() => router.navigate(INICIO.estudiante))
    await esperarBloque()
    const antes = pedidasDe(fetchMock, "GET", `/api/clases/${CLASE_ID}/sesiones-en-vivo`).length
    fireEvent.click(
      within(filaDe("Clase en vivo 1")).getByRole("button", { name: "Entrar a Clase en vivo 1" }),
    )
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledTimes(1))
    await act(() => router.navigate(`${BASES.estudiante}/${CLASE_ID}/en-vivo`))
    await screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)
    await reposar()
    expect(pedidasDe(fetchMock, "GET", `/api/clases/${CLASE_ID}/sesiones-en-vivo`).length).toBe(
      antes,
    )
  })
})

describe("VIVO-1G07 · doble clic en «Entrar»", () => {
  it("VIVO-1G07: dos clics mandan una entrada; con el bloque montado de nuevo mientras vuela, tampoco sale otra", async () => {
    const { estado, fetchMock } = crearServidor("estudiante")
    const retencion = retenida()
    estado.falla = fallaLaEntrada(() => retencion.promesa)
    const { router } = await montar([INICIO.estudiante])
    await esperarBloque()
    const boton = within(filaDe("Sala 2")).getByRole("button", { name: "Entrar a Sala 2" })
    fireEvent.click(boton)
    fireEvent.click(boton)
    await waitFor(() => expect(entradasPedidas(fetchMock)).toHaveLength(1))
    expect(abrir).toHaveBeenCalledTimes(1)

    await act(() => router.navigate(`${BASES.estudiante}/${CLASE_ID}`))
    await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
    await act(() => router.navigate(INICIO.estudiante))
    await esperarBloque()
    const otro = within(filaDe("Sala 2")).getByRole("button", { name: "Entrar a Sala 2" })
    await waitFor(() => expect(otro).toHaveAttribute("aria-busy", "true"))
    fireEvent.click(otro)
    await reposar()
    expect(entradasPedidas(fetchMock)).toHaveLength(1)
    expect(abrir).toHaveBeenCalledTimes(1)
    retencion.soltar(respuestaJson(200, { url: URL_DEL_AULA }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledTimes(1))
  })
})

describe("VIVO-1G08 · la entrada con la vista desmontada", () => {
  it.each(["éxito", "error"] as const)(
    "VIVO-1G08 (%s): se navega a la clase con la entrada en vuelo; la pestaña recibe el enlace o, si falla, se cierra con un aviso",
    async (desenlace) => {
      const { estado } = crearServidor("estudiante")
      const retencion = retenida()
      estado.falla = fallaLaEntrada(() => retencion.promesa)
      const { router } = await montar([INICIO.estudiante])
      await esperarBloque()
      fireEvent.click(
        within(filaDe("Clase en vivo 1")).getByRole("button", { name: "Entrar a Clase en vivo 1" }),
      )
      await act(() => router.navigate(`${BASES.estudiante}/${CLASE_ID}`))
      await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
      retencion.soltar(
        desenlace === "éxito"
          ? respuestaJson(200, { url: URL_DEL_AULA })
          : errorJson(409, "CLASE_EN_VIVO_NO_INICIADA", "x"),
      )
      await reposar(300)
      if (desenlace === "éxito") {
        expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA)
        expect(aviso.error).not.toHaveBeenCalled()
      } else {
        expect(pestana.close).toHaveBeenCalledTimes(1)
        expect(aviso.error.mock.calls).toEqual([[T30]])
      }
      expect(router.state.location.pathname).toBe(`${BASES.estudiante}/${CLASE_ID}`)
    },
  )
})

describe("VIVO-1G09 · unirse a una clase", () => {
  it("VIVO-1G09: con éxito, «Próximas» se pide otra vez (una petición)", async () => {
    const { fetchMock } = crearServidor("estudiante")
    await montar([INICIO.estudiante])
    await esperarBloque()
    await reposar()
    const antes = proximasPedidas(fetchMock).length
    fireEvent.change(screen.getByLabelText("Código de la clase"), { target: { value: "ABCDEFG" } })
    fireEvent.click(screen.getByRole("button", { name: "Unirme a la clase" }))
    await waitFor(() => expect(proximasPedidas(fetchMock).length).toBe(antes + 1))
    await reposar(300)
    expect(proximasPedidas(fetchMock).length).toBe(antes + 1)
  })
})

describe("VIVO-1G13 · el alumno restringido", () => {
  it("VIVO-1G13: 403 ACCESO_RESTRINGIDO en «Próximas»: sin G-03 ni aviso; apiClient lo lleva al acceso restringido", async () => {
    const { estado } = crearServidor("estudiante")
    estado.falla = ({ url }) =>
      url.pathname === "/api/envivo/proximas"
        ? errorJson(403, "ACCESO_RESTRINGIDO", "Tu acceso está restringido.")
        : null
    await montar([INICIO.estudiante])
    await waitFor(() => expect(irA).toHaveBeenCalledWith("/acceso-restringido"), ESPERA)
    await reposar()
    expect(screen.queryByText(G03)).toBeNull()
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("VIVO-1G13 (T-40) · una recarga con filas que responde un código que redirige", () => {
  it.each([
    ["ACCESO_RESTRINGIDO", "/acceso-restringido"],
    ["CAMBIO_DE_CONTRASENA_REQUERIDO", "/cambiar-contrasena"],
  ] as const)(
    "VIVO-1G13 (b, %s): las filas siguen, sin G-03 ni G-04 ni aviso, y el foco se queda en el botón de la fila",
    async (codigo, destino) => {
      const { estado } = crearServidor("estudiante")
      const cliente = nuevoCliente()
      await montar([INICIO.estudiante], cliente)
      await esperarBloque()
      const boton = within(filaDe("Sala 2")).getByRole("button", { name: "Entrar a Sala 2" })
      boton.focus()
      estado.falla = ({ url }) =>
        url.pathname === "/api/envivo/proximas" ? errorJson(403, codigo, "x") : null
      await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "proximas"] }))
      await waitFor(() => expect(irA).toHaveBeenCalledWith(destino), ESPERA)
      await reposar(300)
      expect(filaDe("Sala 2")).toBeInTheDocument()
      expect(screen.queryByText(G03)).toBeNull()
      expect(screen.queryByText(G04)).toBeNull()
      expect(document.activeElement).toBe(boton)
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )
})

describe("VIVO-1G14 · el administrador", () => {
  it("VIVO-1G14: en /admin no se monta el bloque y nada pide /api/envivo/proximas", async () => {
    const { fetchMock } = crearServidor("admin")
    await montar([INICIO.admin])
    await screen.findByRole("heading", { level: 1 }, ESPERA)
    await reposar(300)
    expect(screen.queryByRole("heading", { name: "Próximas clases en vivo" })).toBeNull()
    expect(proximasPedidas(fetchMock)).toHaveLength(0)
  })
})
