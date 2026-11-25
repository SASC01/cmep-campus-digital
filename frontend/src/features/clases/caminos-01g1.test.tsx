// ENVIVO-01g1 (§E7.3 (3), §E7.5): «Próximas» se renueva tras escribir en «Clases en vivo» (VIVO-1G10) y
// las frases de recuperación del bloque por cada camino (VIVO-1G12), con el router real y el QueryClient
// de app/providers.tsx.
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
const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const errorJson = (estado: number, codigo: string, mensaje: string) =>
  respuestaJson(estado, { error: { codigo, mensaje } })
const sinRed = () => Promise.reject(new TypeError("Failed to fetch"))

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

const T29 = "No pudimos abrir el aula. Inténtalo de nuevo."
const T30 = "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos."
const T32 =
  "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos."
const G06 = "La administración todavía no inicia esta sala. Inténtalo en unos minutos."

const LA_SESION = {
  id: idSesion(1),
  titulo: "Clase en vivo 1",
  inicio: enDias(0),
  duracionMinutos: 60,
  abierta: false,
}

// La lista de «Clases en vivo» de la clase y sus escrituras, para los caminos que pasan por ella.
const conLaPaginaDeLaClase = (rol: Rol) => (llamada: Llamada) => {
  const { metodo, url } = llamada
  const base = `/api/clases/${CLASE_ID}/sesiones-en-vivo`
  const vista =
    rol === "estudiante"
      ? { ...LA_SESION, puedeGestionar: false, puedeIniciar: false }
      : { ...LA_SESION, puedeGestionar: true, puedeIniciar: true, version: 0 }
  if (url.pathname === base && metodo === "GET") {
    const filas = url.searchParams.get("momento") === "proximas" ? [vista] : []
    return respuestaJson(200, {
      sesiones: filas,
      siguienteCursor: null,
      siguienteCursorInicio: null,
    })
  }
  if (url.pathname === base && metodo === "POST") {
    return respuestaJson(201, { sesion: { ...vista, id: idSesion(9), titulo: "Nueva" } })
  }
  if (url.pathname === `${base}/${idSesion(1)}` && metodo === "PUT") {
    return respuestaJson(200, { sesion: { ...vista, version: 1 } })
  }
  if (url.pathname === `${base}/${idSesion(1)}` && metodo === "DELETE") {
    return new Response(null, { status: 204 })
  }
  return null
}

const irAInicioPorLaBarra = () =>
  fireEvent.click(screen.getAllByRole("link", { name: "Inicio" })[0] as HTMLElement)

describe("VIVO-1G10 · una escritura en «Clases en vivo» deja vieja «Próximas»", () => {
  const ACCIONES = [
    {
      nombre: "programar",
      hacer: async () => {
        const formulario = screen
          .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
          .closest("form")
        if (formulario === null) throw new Error("Precondición: el formulario")
        fireEvent.change(within(formulario).getByLabelText("Título"), {
          target: { value: "Nueva" },
        })
        fireEvent.change(within(formulario).getByLabelText("Fecha y hora"), {
          target: { value: "2026-12-03T17:30" },
        })
        fireEvent.click(within(formulario).getByRole("button", { name: "Programar" }))
        await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Clase en vivo programada."))
      },
    },
    {
      nombre: "editar",
      hacer: async () => {
        fireEvent.click(
          await screen.findByRole("button", { name: "Editar Clase en vivo 1" }, ESPERA),
        )
        fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }))
        await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Cambios guardados."))
      },
    },
    {
      nombre: "cancelar",
      hacer: async () => {
        fireEvent.click(
          await screen.findByRole("button", { name: "Cancelar clase Clase en vivo 1" }, ESPERA),
        )
        fireEvent.click(screen.getByRole("button", { name: "Sí, cancelar clase" }))
        await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Clase en vivo cancelada."))
      },
    },
  ] as const

  it.each(ACCIONES)(
    "VIVO-1G10 ($nombre): al volver al inicio antes de 30 s, «Próximas» se pide otra vez",
    async ({ hacer }) => {
      const { estado, fetchMock } = crearServidor("maestro")
      estado.falla = conLaPaginaDeLaClase("maestro")
      const { router } = await montar([INICIO.maestro])
      await esperarBloque()
      await act(() => router.navigate(`${BASES.maestro}/${CLASE_ID}/en-vivo`))
      await screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)
      const antes = proximasPedidas(fetchMock).length
      await hacer()
      await act(() => router.navigate(INICIO.maestro))
      await esperarBloque()
      await waitFor(() => expect(proximasPedidas(fetchMock).length).toBe(antes + 1))
    },
  )
})

describe("VIVO-1G12 · frase 1: G-03, «Revisa tu conexión e inténtalo de nuevo.»", () => {
  const CAMINOS = ["pulsar «Inicio»", "ir a una clase y volver", "atrás y adelante"] as const

  it.each(CAMINOS)(
    "VIVO-1G12 (G-03, %s): vuelve a pedir «Próximas» y el texto desaparece",
    async (camino) => {
      const { estado, fetchMock } = crearServidor("estudiante")
      estado.falla = ({ url }) =>
        url.pathname === "/api/envivo/proximas" ? errorJson(500, "ERROR_INTERNO", "x") : null
      const entradas =
        camino === "atrás y adelante"
          ? [`${BASES.estudiante}/${CLASE_ID}`, INICIO.estudiante]
          : [INICIO.estudiante]
      const { router } = await montar(entradas)
      await esperarBloque()
      expect(await within(bloque()).findByText(G03, undefined, ESPERA)).toBeInTheDocument()
      estado.falla = () => null
      const antes = proximasPedidas(fetchMock).length

      if (camino === "pulsar «Inicio»") irAInicioPorLaBarra()
      if (camino === "ir a una clase y volver") {
        await act(() => router.navigate(`${BASES.estudiante}/${CLASE_ID}`))
        await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
        await act(() => router.navigate(INICIO.estudiante))
      }
      if (camino === "atrás y adelante") {
        await act(() => router.navigate(-1))
        await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
        await act(() => router.navigate(1))
      }

      await waitFor(() => expect(within(bloque()).queryByText(G03)).toBeNull(), ESPERA)
      expect(within(bloque()).getAllByRole("listitem").length).toBeGreaterThan(0)
      expect(proximasPedidas(fetchMock).length).toBeGreaterThan(antes)
    },
  )
})

describe("VIVO-1G12 · frase 2: T-30, T-32, T-29 y G-06, «Inténtalo…»", () => {
  const ERRORES = [
    {
      texto: T30,
      fila: "Clase en vivo 1",
      respuesta: () => errorJson(409, "CLASE_EN_VIVO_NO_INICIADA", "x"),
    },
    {
      texto: T32,
      fila: "Clase en vivo 1",
      respuesta: () => errorJson(503, "ENVIVO_NO_DISPONIBLE", "x"),
    },
    { texto: T29, fila: "Clase en vivo 1", respuesta: sinRed },
    {
      texto: G06,
      fila: "Sala 2",
      respuesta: () => errorJson(409, "CLASE_EN_VIVO_NO_INICIADA", "x"),
    },
  ] as const
  const CAMINOS = [
    "la misma fila",
    "desde «Clases en vivo» de la clase",
    "otra sección y vuelta",
  ] as const
  const casos = ERRORES.flatMap((error) =>
    CAMINOS.filter(
      (camino) => error.fila !== "Sala 2" || camino !== "desde «Clases en vivo» de la clase",
    ).map((camino) => ({ ...error, camino })),
  )

  it.each(casos)(
    "VIVO-1G12 ($texto, $camino): otra entrada (nunca una guardada) lleva la pestaña al aula, sin aviso",
    async (caso) => {
      const { estado, fetchMock } = crearServidor("estudiante")
      const pagina = conLaPaginaDeLaClase("estudiante")
      let falla = true
      estado.falla = (llamada) => {
        if (llamada.metodo === "POST" && llamada.url.pathname.endsWith("/entrada") && falla) {
          return caso.respuesta()
        }
        return pagina(llamada)
      }
      const { router } = await montar([INICIO.estudiante])
      await esperarBloque()
      fireEvent.click(
        within(filaDe(caso.fila)).getByRole("button", { name: `Entrar a ${caso.fila}` }),
      )
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(caso.texto))
      falla = false
      await waitFor(() =>
        expect(
          within(filaDe(caso.fila)).getByRole("button", { name: `Entrar a ${caso.fila}` }),
        ).not.toHaveAttribute("aria-busy"),
      )

      if (caso.camino === "desde «Clases en vivo» de la clase") {
        await act(() => router.navigate(`${BASES.estudiante}/${CLASE_ID}/en-vivo`))
        fireEvent.click(
          await screen.findByRole("button", { name: `Entrar a ${caso.fila}` }, ESPERA),
        )
      } else {
        if (caso.camino === "otra sección y vuelta") {
          await act(() => router.navigate(`${BASES.estudiante}/${CLASE_ID}`))
          await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
          await act(() => router.navigate(INICIO.estudiante))
          await esperarBloque()
        }
        fireEvent.click(
          within(filaDe(caso.fila)).getByRole("button", { name: `Entrar a ${caso.fila}` }),
        )
      }

      await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA))
      expect(entradasPedidas(fetchMock)).toHaveLength(2)
      expect(aviso.error).toHaveBeenCalledTimes(1)
    },
  )
})

describe("VIVO-1G12 · frase 3: T-31 y G-07 piden una acción fuera de la interfaz", () => {
  it.each([
    ["Clase en vivo 1", "La clase en vivo está llena. Avisa a tu maestro."],
    ["Sala 2", "La sala está llena. Avisa a administración."],
  ] as const)("VIVO-1G12 (SALA_LLENA, %s): el aviso dice «%s» tal cual", async (fila, texto) => {
    const { estado } = crearServidor("estudiante")
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/entrada")
        ? errorJson(409, "SALA_LLENA", "otro")
        : null
    await montar([INICIO.estudiante])
    await esperarBloque()
    fireEvent.click(within(filaDe(fila)).getByRole("button", { name: `Entrar a ${fila}` }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    expect(aviso.error).toHaveBeenCalledWith(texto)
  })
})
