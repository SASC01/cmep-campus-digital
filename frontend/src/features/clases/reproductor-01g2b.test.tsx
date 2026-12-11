// ENVIVO-01g2b (§E-01g2b.1, §E-01g2b.2, §E-01g2b.8): el reproductor del proveedor tras la comprobación
// humana de 01g2, con el router real (`rutas`) y un QueryClient con las opciones de app/providers.tsx: la
// nota y el enlace antes del reproductor y su alto en angosto (VIVO-1G2B-01), y «Ver en pantalla
// completa»: cuándo aparece (02), el clic (03), el rechazo (04) y la salida (05). jsdom no tiene la API
// de pantalla completa: se simula y cada caso la restaura. El servidor doble es el de
// grabaciones-01g2.test.tsx; las URL son de dominios reservados (.prueba).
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
const titulosDeLasFilas = () =>
  within(elBloque())
    .queryAllByRole("heading", { level: 3 })
    .map((encabezado) => encabezado.textContent)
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

const GR12 = "Si el reproductor no carga, ábrelo en otra pestaña."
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
const sigue = (antes: Node, despues: Node) =>
  (antes.compareDocumentPosition(despues) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0

const fuentes = import.meta.glob<string>(
  "/src/features/clases/components/reproductor-de-grabacion.tsx",
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
)

describe("VIVO-1G2B-01 · A1: la nota y el enlace antes del reproductor; el alto en angosto", () => {
  it("VIVO-1G2B-01 (a): la nota GR-12, «Abrir en otra pestaña» y el botón van antes del iframe; aria-controls sigue nombrando el div exterior", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    const fila = laFila("Grabación 1")
    const nota = within(fila).getByText(GR12)
    const enlace = within(fila).getByRole("link", { name: /^Abrir en otra pestaña/ })
    const boton = botonPantallaCompleta("Grabación 1")
    const iframe = iframeDe("Grabación 1")
    expect(sigue(nota, enlace)).toBe(true)
    expect(sigue(enlace, boton)).toBe(true)
    expect(sigue(boton, iframe)).toBe(true)
    const exterior = iframe.closest("[id]")
    expect(exterior).not.toBeNull()
    expect(botonDe("Grabación 1").getAttribute("aria-controls")).toBe(exterior?.id)
    expect(exterior?.contains(nota)).toBe(true)
  })

  it("VIVO-1G2B-01 (b): la rama video no tiene nota, enlace ni botón", async () => {
    simularPantallaCompleta()
    const { estado } = crearServidor("maestro")
    estado.tipo = "video"
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    fireEvent.click(botonDe("Grabación 1"))
    await waitFor(() => expect(laFila("Grabación 1").querySelector("video")).not.toBeNull(), ESPERA)
    const fila = laFila("Grabación 1")
    expect(within(fila).queryByText(GR12)).toBeNull()
    expect(within(fila).queryByRole("link")).toBeNull()
    expect(within(fila).queryByRole("button", { name: new RegExp(`^${GR19}`) })).toBeNull()
  })

  it("VIVO-1G2B-01 (c, estática): el contenedor del iframe lleva aspect-video y, bajo 640 px, h-105 sin pasar del alto visible; el video sigue en 16:9", () => {
    const fuente = fuentes["/src/features/clases/components/reproductor-de-grabacion.tsx"] ?? ""
    expect(fuente).not.toBe("")
    const clases = [...fuente.matchAll(/className="([^"]*)"/g)].map((c) => c[1] ?? "")
    const delIframe = clases.filter((c) => c.includes("overflow-hidden"))
    expect(delIframe).toHaveLength(1)
    for (const clase of [
      "aspect-video",
      "max-sm:aspect-auto",
      "max-sm:h-105",
      "max-sm:max-h-svh",
    ]) {
      expect(delIframe[0]?.split(" ")).toContain(clase)
    }
    const delVideo = clases.filter(
      (c) => c.includes("aspect-video") && !c.includes("overflow-hidden"),
    )
    expect(delVideo).toHaveLength(1)
    expect(delVideo[0]).not.toMatch(/max-sm:/)
  })
})

describe("VIVO-1G2B-02 · B1: cuándo aparece «Ver en pantalla completa»", () => {
  it("VIVO-1G2B-02 (a): pantallaCompletaDisponible pide fullscreenEnabled verdadero y requestFullscreen función", async () => {
    const { pantallaCompletaDisponible } = await import("./lib")
    const como = (valor: unknown) => valor as Document
    const funcion = () => Promise.resolve()
    expect(
      pantallaCompletaDisponible(como({ documentElement: { requestFullscreen: funcion } })),
    ).toBe(false)
    expect(
      pantallaCompletaDisponible(
        como({ fullscreenEnabled: false, documentElement: { requestFullscreen: funcion } }),
      ),
    ).toBe(false)
    expect(pantallaCompletaDisponible(como({ fullscreenEnabled: true, documentElement: {} }))).toBe(
      false,
    )
    expect(
      pantallaCompletaDisponible(
        como({ fullscreenEnabled: true, documentElement: { requestFullscreen: "no" } }),
      ),
    ).toBe(false)
    expect(
      pantallaCompletaDisponible(
        como({ fullscreenEnabled: true, documentElement: { requestFullscreen: funcion } }),
      ),
    ).toBe(true)
  })

  it("VIVO-1G2B-02 (b): sin la API no hay botón; con ella está, con el título en su nombre, sin disabled ni aria-disabled", async () => {
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    expect(
      within(laFila("Grabación 1")).queryByRole("button", { name: new RegExp(`^${GR19}`) }),
    ).toBeNull()
    cleanup()
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    const boton = botonPantallaCompleta("Grabación 1")
    expect(boton).not.toHaveAttribute("disabled")
    expect(boton).not.toHaveAttribute("aria-disabled")
    expect(boton).not.toHaveAttribute("aria-busy")
  })

  it("VIVO-1G2B-02 (c): sin fullscreenEnabled verdadero, tampoco", async () => {
    simularPantallaCompleta({ habilitada: false })
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    expect(
      within(laFila("Grabación 1")).queryByRole("button", { name: new RegExp(`^${GR19}`) }),
    ).toBeNull()
  })

  it.each(["maestro", "admin"] as const)(
    "VIVO-1G2B-02 (d, %s, clase archivada): el botón aparece igual",
    async (rol) => {
      simularPantallaCompleta()
      const { estado } = crearServidor(rol)
      estado.archivada = true
      await montar([RECURSOS(rol)])
      await filaLista("Grabación 1")
      await abrir("Grabación 1")
      expect(botonPantallaCompleta("Grabación 1")).toBeInTheDocument()
      if (rol === "admin") {
        expect(
          botonPantallaCompleta("Grabación 1").closest('[data-material="opaco"]'),
        ).not.toBeNull()
        expect(
          botonPantallaCompleta("Grabación 1").closest('[data-densidad="densa"]'),
        ).not.toBeNull()
      }
    },
  )
})

describe("VIVO-1G2B-03 · B1: el clic pide la pantalla completa en el mismo turno, una vez", () => {
  it("VIVO-1G2B-03 (a): una llamada, sobre el iframe de esa fila y sin esperar; un segundo clic con la promesa pendiente no llama otra vez", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    pantalla.pedir.mockImplementation(() => new Promise<void>(() => undefined))
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(pantalla.pedir).toHaveBeenCalledTimes(1)
    expect(pantalla.pedir.mock.contexts[0]).toBe(iframeDe("Grabación 1"))
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(pantalla.pedir).toHaveBeenCalledTimes(1)
  })

  it("VIVO-1G2B-03 (b): con document.fullscreenElement puesto (también el iframe de otra fila), no llama", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    await abrir("Grabación 2")
    pantalla.elemento = iframeDe("Grabación 1")
    fireEvent.click(botonPantallaCompleta("Grabación 2"))
    expect(pantalla.pedir).not.toHaveBeenCalled()
    pantalla.elemento = document.body
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(pantalla.pedir).not.toHaveBeenCalled()
  })

  it("VIVO-1G2B-03 (c, N-02): sin document.fullscreenElement definido (undefined), el clic sí llama", async () => {
    simularPantallaCompleta({ conElemento: false })
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    expect(document.fullscreenElement).toBeUndefined()
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(pantalla.pedir).toHaveBeenCalledTimes(1)
  })
})

describe("VIVO-1G2B-04 · B1: el rechazo", () => {
  it("VIVO-1G2B-04 (a): un aviso GR-20, el foco en el botón, el enlace a la vista y repetir vuelve a llamar", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    pantalla.pedir.mockImplementation(() =>
      Promise.reject(new TypeError("Permissions check failed")),
    )
    const boton = botonPantallaCompleta("Grabación 1")
    boton.focus()
    fireEvent.click(boton)
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    expect(aviso.error).toHaveBeenCalledWith(GR20)
    expect(document.activeElement).toBe(boton)
    const enlace = within(laFila("Grabación 1")).getByRole("link", {
      name: /^Abrir en otra pestaña/,
    })
    expect(enlace).toHaveAttribute("href", urlDelReproductor(idGrabacion(1), 1))
    fireEvent.click(boton)
    expect(pantalla.pedir).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(2))
  })

  it("VIVO-1G2B-04 (a, desmontada): desmontar antes del rechazo no da ningún aviso", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    const { router } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    let rechazar: (motivo: unknown) => void = () => undefined
    pantalla.pedir.mockImplementation(
      () =>
        new Promise<void>((_resolver, rechazo) => {
          rechazar = rechazo
        }),
    )
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    await act(() => router.navigate(`${BASES.maestro}/${CLASE_ID}`))
    await act(async () => {
      rechazar(new TypeError("x"))
      await Promise.resolve()
    })
    await reposar()
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1G2B-04 (b, M-01): con dos filas abiertas, el rechazo en la segunda da un solo aviso, el foco sigue en su botón y la primera no cambia", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    await abrir("Grabación 2")
    const primero = botonPantallaCompleta("Grabación 1")
    const enfoques = vi.fn()
    primero.addEventListener("focus", enfoques)
    pantalla.pedir.mockImplementation(() => Promise.reject(new TypeError("x")))
    const segundo = botonPantallaCompleta("Grabación 2")
    segundo.focus()
    fireEvent.click(segundo)
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    await reposar()
    expect(aviso.error).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(segundo)
    expect(enfoques).not.toHaveBeenCalled()
    expect(iframeDe("Grabación 1")).toBeInTheDocument()
  })
})

describe("VIVO-1G2B-05 · B1: la salida de la pantalla completa (M-01)", () => {
  it("VIVO-1G2B-05 (a): con el foco perdido, al salir va a su botón; con el foco en el iframe no se mueve; desmontada, nada", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    const { router } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    const iframe = iframeDe("Grabación 1")
    cambioDePantallaCompleta(iframe)
    ;(document.activeElement as HTMLElement | null)?.blur()
    expect(document.activeElement).toBe(document.body)
    cambioDePantallaCompleta(null)
    expect(document.activeElement).toBe(botonPantallaCompleta("Grabación 1"))
    cambioDePantallaCompleta(iframe)
    iframe.focus()
    cambioDePantallaCompleta(null)
    expect(document.activeElement).toBe(iframe)
    cambioDePantallaCompleta(iframe)
    await act(() => router.navigate(`${BASES.maestro}/${CLASE_ID}`))
    ;(document.activeElement as HTMLElement | null)?.blur()
    expect(() => cambioDePantallaCompleta(null)).not.toThrow()
    expect(document.activeElement).toBe(document.body)
  })

  it.each([
    ["primero la 1 y después la 2", ["Grabación 1", "Grabación 2"]],
    ["primero la 2 y después la 1", ["Grabación 2", "Grabación 1"]],
  ] as const)(
    "VIVO-1G2B-05 (b, %s): solo el reproductor que entró lleva el foco a su botón; el otro nunca lo recibe; sin entrada, nadie lo mueve",
    async (_orden, [primera, segunda]) => {
      simularPantallaCompleta()
      crearServidor("maestro")
      await montar([RECURSOS("maestro")])
      await filaLista("Grabación 1")
      await abrir(primera)
      await abrir(segunda)
      for (const [entra, otra] of [
        [segunda, primera],
        [primera, segunda],
      ] as const) {
        const enfoques = vi.fn()
        const botonDeLaOtra = botonPantallaCompleta(otra)
        botonDeLaOtra.addEventListener("focus", enfoques)
        cambioDePantallaCompleta(iframeDe(entra))
        ;(document.activeElement as HTMLElement | null)?.blur()
        cambioDePantallaCompleta(null)
        expect(document.activeElement).toBe(botonPantallaCompleta(entra))
        expect(enfoques).not.toHaveBeenCalled()
        botonDeLaOtra.removeEventListener("focus", enfoques)
      }
      ;(document.activeElement as HTMLElement | null)?.blur()
      cambioDePantallaCompleta(null)
      expect(document.activeElement).toBe(document.body)
    },
  )

  it("VIVO-1G2B-05 (c): si la fila sale de la lista estando en pantalla completa, con otra abierta, el foco va al «Ver grabación» de la vecina; el botón de la otra abierta no lo recibe", async () => {
    simularPantallaCompleta()
    const { estado } = crearServidor("maestro")
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    await abrir("Grabación 2")
    const enfoques = vi.fn()
    botonPantallaCompleta("Grabación 1").addEventListener("focus", enfoques)
    botonDe("Grabación 1").addEventListener("focus", enfoques)
    cambioDePantallaCompleta(iframeDe("Grabación 2"))
    botonPantallaCompleta("Grabación 2").focus()
    estado.grabaciones[CLASE_ID] = (estado.grabaciones[CLASE_ID] ?? []).filter(
      (fila) => fila.id !== idGrabacion(2),
    )
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones"] }))
    await waitFor(() => expect(titulosDeLasFilas()).toEqual(["Grabación 1", "Grabación 3"]), ESPERA)
    cambioDePantallaCompleta(null)
    await waitFor(() => expect(document.activeElement).toBe(botonDe("Grabación 3")))
    expect(enfoques).not.toHaveBeenCalled()
  })

  it("VIVO-1G2B-05 (d): la pantalla completa de otro elemento no hace que ningún reproductor mueva el foco", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    await abrir("Grabación 2")
    const otro = document.createElement("div")
    document.body.appendChild(otro)
    cambioDePantallaCompleta(otro)
    ;(document.activeElement as HTMLElement | null)?.blur()
    cambioDePantallaCompleta(null)
    expect(document.activeElement).toBe(document.body)
    otro.remove()
  })
})
