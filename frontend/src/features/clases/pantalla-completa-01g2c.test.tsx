// ENVIVO-01g2c (§E-01g2c.3 (a1), DH-48 (a), N-03): la guarda de «Ver en pantalla completa» se suelta
// también con los eventos del navegador de su propio iframe (fullscreenerror con ese target, o
// fullscreenchange con ese fullscreenElement), sin temporizador y sin un segundo aviso. jsdom no tiene la
// API de pantalla completa: se simula como en reproductor-01g2b.test.tsx. El servidor doble es el de
// grabaciones-01g2.test.tsx.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
const navegacion = vi.hoisted(() => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))
vi.mock("@/services/navegacion", () => navegacion)

// ---------- El servidor doble (rutas 13 y 14, y lo que pide el marco de Recursos) ----------

type Rol = "estudiante" | "maestro" | "admin"

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const OTRA_CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d02"
const MAESTRO = { id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }
const FIRMA_ADMIN = {
  id: "1a1b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01",
  nombre: "Dirección",
  administracion: true,
}
const BASES: Record<Rol, string> = {
  estudiante: "/estudiante/clases",
  maestro: "/maestro/clases",
  admin: "/admin/clases",
}
const ESPERA = { timeout: 5000 }
const RECURSOS = (rol: Rol, claseId = CLASE_ID) => `${BASES[rol]}/${claseId}/recursos`

const idGrabacion = (n: number) => `5a5b3c4d-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`
// De la más reciente a la más antigua: la n tiene n horas menos que la primera.
const grabadaEn = (n: number) => new Date(Date.UTC(2026, 10, 30, 18) - n * 3_600_000).toISOString()

interface GrabacionDoble {
  id: string
  titulo: string
  grabadaEn: string
  duracionSegundos: number | null
}

const grabacion = (n: number, extra: Partial<GrabacionDoble> = {}): GrabacionDoble => ({
  id: idGrabacion(n),
  titulo: `Grabación ${String(n)}`,
  grabadaEn: grabadaEn(n),
  duracionSegundos: 3660,
  ...extra,
})

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const errorJson = (estado: number, codigo: string, mensaje: string) =>
  respuestaJson(estado, { error: { codigo, mensaje } })

interface Llamada {
  metodo: string
  url: URL
}

interface Estado {
  grabaciones: Record<string, GrabacionDoble[]>
  archivada: boolean
  // Con una fila en el bloque de aprendizaje (sin tema).
  conRecursos: boolean
  tipo: "reproductor" | "video"
  urls: number
  falla: (llamada: Llamada) => Response | Promise<Response> | null
  inesperadas: string[]
}

const urlDelReproductor = (id: string, n: number) =>
  `https://reproductor.prueba/grabaciones/${id}?n=${String(n)}`

const crearServidor = (rol: Rol) => {
  const estado: Estado = {
    grabaciones: {
      [CLASE_ID]: [grabacion(1), grabacion(2, { duracionSegundos: null }), grabacion(3)],
      [OTRA_CLASE_ID]: [grabacion(11)],
    },
    archivada: false,
    conRecursos: false,
    tipo: "reproductor",
    urls: 0,
    falla: () => null,
    inesperadas: [],
  }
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
    const propia = estado.falla({ metodo, url })
    if (propia !== null) return propia
    if (url.pathname === "/api/clases/inscritas" || url.pathname === "/api/clases/impartidas") {
      return respuestaJson(200, { clases: [], total: 0, siguienteCursor: null })
    }
    const deClase = /^\/api\/clases\/([^/]+)(\/.*)?$/.exec(url.pathname)
    const claseId = deClase?.[1] ?? ""
    const resto = deClase?.[2] ?? ""
    if (deClase !== null && resto === "") {
      return respuestaJson(200, {
        clase: {
          id: claseId,
          nombre: claseId === CLASE_ID ? "Historia" : "Geografía",
          descripcion: null,
          maestro: MAESTRO,
          maestros: [MAESTRO],
          archivadaEn: estado.archivada ? "2026-11-01T00:00:00.000Z" : null,
        },
      })
    }
    if (resto === "/codigo") return respuestaJson(200, { codigo: "ABCDEFG" })
    if (resto === "/publicaciones" && metodo === "GET") {
      return respuestaJson(200, { publicaciones: [], siguienteCursor: null })
    }
    if (resto === "/temas" && metodo === "GET") {
      const seccion = url.searchParams.get("seccion")
      return respuestaJson(200, {
        temas: [],
        sinTema: estado.conRecursos && seccion === "aprendizaje" ? 1 : 0,
      })
    }
    if (resto === "/recursos" && metodo === "GET") {
      return respuestaJson(200, {
        recursos: [
          {
            id: "6a6b3c4d-1c1f-4b8e-9a1e-000000000001",
            titulo: "Lectura 1",
            texto: "",
            autor: FIRMA_ADMIN,
            creadoEn: "2026-10-01T15:30:00.000Z",
            bloque: "aprendizaje",
            adjuntos: [],
            comentarios: 0,
            puedeEditar: false,
            puedeBorrar: false,
            puedeMover: false,
          },
        ],
        siguienteCursor: null,
      })
    }
    if (resto === "/grabaciones" && metodo === "GET") {
      const filas = estado.grabaciones[claseId] ?? []
      const limite = Number(url.searchParams.get("limite") ?? "20")
      const cursor = url.searchParams.get("cursor")
      let inicio = 0
      if (cursor !== null) {
        const indice = filas.findIndex((fila) => fila.id === cursor)
        if (indice === -1) return errorJson(400, "VALIDACION", "cursor: no es válido")
        if (filas[indice]?.grabadaEn !== url.searchParams.get("cursorGrabadaEn")) {
          return errorJson(400, "VALIDACION", "cursorGrabadaEn: no es válido")
        }
        inicio = indice + 1
      }
      const pagina = filas.slice(inicio, inicio + limite)
      const ultima = filas.length > inicio + limite ? pagina.at(-1) : undefined
      return respuestaJson(200, {
        grabaciones: pagina.map((fila) => ({ ...fila, provisional: true, descargable: false })),
        siguienteCursor: ultima?.id ?? null,
        siguienteCursorGrabadaEn: ultima?.grabadaEn ?? null,
      })
    }
    const deReproduccion = /^\/grabaciones\/([^/]+)\/reproduccion$/.exec(resto)
    if (deReproduccion !== null && metodo === "POST") {
      const id = deReproduccion[1] ?? ""
      if (!(estado.grabaciones[claseId] ?? []).some((fila) => fila.id === id)) {
        return errorJson(404, "GRABACION_NO_ENCONTRADA", "Esa grabación ya no existe.")
      }
      estado.urls += 1
      if (estado.tipo === "video") {
        return respuestaJson(200, {
          reproduccion: {
            tipo: "video",
            url: `https://almacen.prueba/grabaciones/${id}.mp4?n=${String(estado.urls)}`,
            expiraEn: "2026-12-01T18:05:00.000Z",
          },
        })
      }
      return respuestaJson(200, {
        reproduccion: { tipo: "reproductor", url: urlDelReproductor(id, estado.urls) },
      })
    }
    estado.inesperadas.push(`${metodo} ${url.pathname}${url.search}`)
    return errorJson(500, "ERROR_INTERNO", "no esperada")
  })
  vi.stubGlobal("fetch", fetchMock)
  return { estado, fetchMock }
}

// El QueryClient con las opciones de app/providers.tsx.
const nuevoCliente = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
  })

const montar = async (entradas: string[], cliente = nuevoCliente()) => {
  const { rutas } = await import("@/app/router")
  const router = createMemoryRouter(rutas, { initialEntries: entradas })
  render(
    <QueryClientProvider client={cliente}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { router, cliente }
}

const reposar = (ms = 150) => act(() => new Promise((resolver) => setTimeout(resolver, ms)))

const elBloque = () => {
  const encabezado = screen.getByRole("heading", { level: 2, name: "Grabaciones" })
  const seccion = encabezado.closest("section")
  if (seccion === null) throw new Error("Precondición: el bloque «Grabaciones»")
  return seccion
}
const bloqueListo = async () => {
  await screen.findByRole("heading", { level: 2, name: "Grabaciones" }, ESPERA)
  return elBloque()
}
const laFila = (titulo: string) => {
  const encabezado = within(elBloque()).getByRole("heading", { level: 3, name: titulo })
  const fila = encabezado.closest("li")
  if (fila === null) throw new Error(`Precondición: la fila «${titulo}»`)
  return fila
}
const filaLista = async (titulo: string) => {
  await within(await bloqueListo()).findByRole("heading", { level: 3, name: titulo }, ESPERA)
  return laFila(titulo)
}
const botonDe = (titulo: string) =>
  within(laFila(titulo)).getByRole("button", { name: /^(Ver|Ocultar) grabación/ })

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
})

beforeEach(() => {
  aviso.mockClear()
  aviso.success.mockClear()
  aviso.error.mockClear()
  navegacion.irA.mockClear()
  localStorage.clear()
  sessionStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

// ---------- Fin del servidor doble ----------

// ---------- La API de pantalla completa, simulada (jsdom no la tiene) ----------

const GR19 = "Ver en pantalla completa"
const GR20 = "No pudimos mostrar la grabación en pantalla completa. Ábrela en otra pestaña."

const pantalla = {
  // El elemento en pantalla completa; undefined: la propiedad no está definida (como en jsdom).
  elemento: null as Element | null,
  pedir: vi.fn<(this: Element) => Promise<void>>(),
}

const simularPantallaCompleta = (
  opciones: { habilitada?: boolean; conElemento?: boolean } = {},
) => {
  const { habilitada = true, conElemento = true } = opciones
  Object.defineProperty(document, "fullscreenEnabled", { value: habilitada, configurable: true })
  if (conElemento) {
    Object.defineProperty(document, "fullscreenElement", {
      configurable: true,
      get: () => pantalla.elemento,
    })
  }
  pantalla.pedir = vi.fn<(this: Element) => Promise<void>>(() => Promise.resolve())
  Object.defineProperty(Element.prototype, "requestFullscreen", {
    configurable: true,
    writable: true,
    value: pantalla.pedir,
  })
}

const quitarPantallaCompleta = () => {
  Reflect.deleteProperty(document, "fullscreenEnabled")
  Reflect.deleteProperty(document, "fullscreenElement")
  Reflect.deleteProperty(Element.prototype, "requestFullscreen")
  pantalla.elemento = null
}

const cambioDePantallaCompleta = (elemento: Element | null) => {
  pantalla.elemento = elemento
  act(() => {
    document.dispatchEvent(new Event("fullscreenchange"))
  })
}

afterEach(() => {
  quitarPantallaCompleta()
})

const iframeDe = (titulo: string) => {
  const iframe = laFila(titulo).querySelector("iframe")
  if (iframe === null) throw new Error(`Precondición: el iframe de «${titulo}»`)
  return iframe
}
const botonPantallaCompleta = (titulo: string) =>
  within(laFila(titulo)).getByRole("button", { name: `${GR19} ${titulo}` })
const abrir = async (titulo: string) => {
  fireEvent.click(botonDe(titulo))
  await waitFor(() => expect(laFila(titulo).querySelector("iframe")).not.toBeNull(), ESPERA)
}

const pendienteParaSiempre = () => new Promise<void>(() => undefined)

describe("VIVO-1G2C-09 · la guarda se suelta con los eventos de su iframe (DH-48 a, N-03)", () => {
  it("VIVO-1G2C-09 (fullscreenerror): con la petición pendiente para siempre, un fullscreenerror con target en su iframe suelta la guarda; el evento no avisa", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    pantalla.pedir.mockImplementation(pendienteParaSiempre)
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(pantalla.pedir).toHaveBeenCalledTimes(1)
    act(() => {
      iframeDe("Grabación 1").dispatchEvent(new Event("fullscreenerror", { bubbles: true }))
    })
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(pantalla.pedir).toHaveBeenCalledTimes(2)
    await reposar()
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1G2C-09 (fullscreenchange): un fullscreenchange con su iframe como fullscreenElement suelta la guarda", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    pantalla.pedir.mockImplementation(pendienteParaSiempre)
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    cambioDePantallaCompleta(iframeDe("Grabación 1"))
    // Sale sin evento: la otra guarda (algo en pantalla completa) ya no frena.
    pantalla.elemento = null
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(pantalla.pedir).toHaveBeenCalledTimes(2)
    await reposar()
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1G2C-09 (sin evento, R-42): sin respuesta ni evento, la guarda sigue tomada", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    pantalla.pedir.mockImplementation(pendienteParaSiempre)
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    await reposar()
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(pantalla.pedir).toHaveBeenCalledTimes(1)
  })
})

describe("VIVO-1G2C-10 · dos filas: el evento de una no suelta la guarda de la otra (N-03)", () => {
  it("VIVO-1G2C-10: un fullscreenerror del iframe de B no suelta la guarda de A; al rechazar las dos, un GR-20 por fila", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    await abrir("Grabación 2")
    const rechazos: ((motivo: unknown) => void)[] = []
    pantalla.pedir.mockImplementation(
      () =>
        new Promise<void>((_resolver, rechazo) => {
          rechazos.push(rechazo)
        }),
    )
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    fireEvent.click(botonPantallaCompleta("Grabación 2"))
    expect(pantalla.pedir).toHaveBeenCalledTimes(2)
    act(() => {
      iframeDe("Grabación 2").dispatchEvent(new Event("fullscreenerror", { bubbles: true }))
    })
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(pantalla.pedir).toHaveBeenCalledTimes(2)
    await act(async () => {
      for (const rechazar of rechazos) rechazar(new TypeError("x"))
      await Promise.resolve()
    })
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(2))
    await reposar()
    expect(aviso.error).toHaveBeenCalledTimes(2)
    expect(aviso.error.mock.calls.every(([texto]) => texto === GR20)).toBe(true)
  })
})
