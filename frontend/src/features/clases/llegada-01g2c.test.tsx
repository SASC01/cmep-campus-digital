// ENVIVO-01g2c (§E-01g2c.2, §E-01g2c.R, §E-01g2c.6): la llegada con «Ir a Recursos» sostiene
// «Grabaciones» arriba hasta que la persona actúa, con el router real (`rutas`) y un QueryClient con las
// opciones de app/providers.tsx. jsdom no calcula la disposición ni desplaza: estas pruebas fijan qué se
// llama, cuándo, cuántas veces y cuándo se deja de llamar, con un espía en scrollIntoView y en focus, un
// ResizeObserver falso (que avisa una vez al empezar a observar, como el real) y un
// requestAnimationFrame falso. Que la página quede de verdad en su sitio lo mira la comprobación humana.
// El servidor doble es el de grabaciones-01g2.test.tsx.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { StrictMode } from "react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
const navegacion = vi.hoisted(() => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))
vi.mock("@/services/navegacion", () => navegacion)

import { ESTADO_HACIA_GRABACIONES } from "@/lib/ruta-de-clase"
import { claveClaseDetalle } from "@/services/clasesService"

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

const retenida = () => {
  let soltar: (respuesta: Response | Promise<Response>) => void = () => undefined
  const promesa = new Promise<Response>((resolver) => {
    soltar = resolver
  })
  return { promesa, soltar: (respuesta: Response | Promise<Response>) => soltar(respuesta) }
}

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

const claseDoble = () => ({
  id: CLASE_ID,
  nombre: "Historia",
  descripcion: null,
  maestro: MAESTRO,
  maestros: [MAESTRO],
  archivadaEn: null,
})

// ---------- Los dobles de la disposición (jsdom no calcula ni desplaza) ----------

const EN_VIVO = (rol: Rol, claseId = CLASE_ID) => `${BASES[rol]}/${claseId}/en-vivo`
const AVISOS = (rol: Rol, claseId = CLASE_ID) => `${BASES[rol]}/${claseId}`
const sinSesiones = ({ url }: Llamada) =>
  url.pathname.endsWith("/sesiones-en-vivo")
    ? respuestaJson(200, { sesiones: [], siguienteCursor: null, siguienteCursorInicio: null })
    : null
const seccion = (nombre: string) =>
  within(screen.getByRole("list", { name: "Secciones de la clase" })).getByRole("link", {
    name: nombre,
  })
const elH2 = () => screen.getByRole("heading", { level: 2, name: "Grabaciones" })
const esElH2 = (elemento: unknown) =>
  elemento instanceof HTMLHeadingElement && elemento.textContent === "Grabaciones"

// El ResizeObserver falso: como el real, avisa una vez al empezar a observar (N-05). `avisar()` es un
// cambio de altura de la página.
const observadores = new Set<{ llamar: () => void; conectado: boolean }>()
class ResizeObserverFalso {
  private readonly registro: { llamar: () => void; conectado: boolean }
  constructor(llamar: () => void) {
    this.registro = { llamar, conectado: false }
  }
  observe() {
    this.registro.conectado = true
    observadores.add(this.registro)
    this.registro.llamar()
  }
  unobserve() {
    this.disconnect()
  }
  disconnect() {
    this.registro.conectado = false
    observadores.delete(this.registro)
  }
}
const avisar = () => {
  act(() => {
    for (const registro of [...observadores]) if (registro.conectado) registro.llamar()
  })
}

// El requestAnimationFrame falso: `avanzarCuadro()` corre lo pendiente.
let cuadros = new Map<number, FrameRequestCallback>()
let siguienteCuadro = 1
const avanzarCuadro = () => {
  act(() => {
    const pendientes = [...cuadros.values()]
    cuadros = new Map()
    for (const cuadro of pendientes) cuadro(0)
  })
}

const desplazamientos = vi.fn<(this: Element, opciones?: ScrollIntoViewOptions | boolean) => void>()
const alH2 = () => desplazamientos.mock.contexts.filter(esElH2).length
const conDobles = () => {
  observadores.clear()
  cuadros = new Map()
  vi.stubGlobal("ResizeObserver", ResizeObserverFalso)
  vi.stubGlobal("requestAnimationFrame", (llamar: FrameRequestCallback) => {
    const id = siguienteCuadro
    siguienteCuadro += 1
    cuadros.set(id, llamar)
    return id
  })
  vi.stubGlobal("cancelAnimationFrame", (id: number) => {
    cuadros.delete(id)
  })
}

const espiarFoco = () => vi.spyOn(HTMLElement.prototype, "focus")
let enfoques: ReturnType<typeof espiarFoco>
const focosAlH2 = () => enfoques.mock.contexts.filter(esElH2).length

beforeEach(() => {
  desplazamientos.mockClear()
  Element.prototype.scrollIntoView = desplazamientos
  enfoques = espiarFoco()
})

afterEach(() => {
  enfoques.mockRestore()
  observadores.clear()
})

const retenerArriba = (estado: Estado) => {
  const temas = { aprendizaje: retenida(), docente: retenida() }
  const recursos = retenida()
  estado.conRecursos = true
  estado.falla = (llamada) => {
    const sesiones = sinSesiones(llamada)
    if (sesiones !== null) return sesiones
    const { url } = llamada
    if (url.pathname.endsWith("/temas")) {
      const seccion = url.searchParams.get("seccion")
      if (seccion === "aprendizaje") return temas.aprendizaje.promesa
      if (seccion === "docente") return temas.docente.promesa
    }
    if (url.pathname.endsWith("/recursos")) return recursos.promesa
    return null
  }
  return { temas, recursos }
}

const llegar = async () => {
  const enlace = await screen.findByRole("link", { name: "Ir a Recursos" }, ESPERA)
  fireEvent.click(enlace)
  await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
}

const fuentes = import.meta.glob<string>(
  ["/src/features/clases/components/bloque-de-grabaciones.tsx", "/src/features/clases/hooks.ts"],
  { query: "?raw", import: "default", eager: true },
)

describe("VIVO-1G2C-01 · el inicio de la llegada", () => {
  it("VIVO-1G2C-01: un focus con preventScroll sobre el h2; scrollIntoView con block start al empezar, con el primer aviso del observador y en el cuadro siguiente", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    retenerArriba(estado)
    await montar([EN_VIVO("maestro")])
    await llegar()
    expect(focosAlH2()).toBe(1)
    const llamada = enfoques.mock.calls[enfoques.mock.contexts.findIndex(esElH2)]
    expect(llamada?.[0]).toEqual({ preventScroll: true })
    expect(alH2()).toBe(2)
    avanzarCuadro()
    expect(alH2()).toBe(3)
    const delH2 = desplazamientos.mock.calls.filter((_c, i) =>
      esElH2(desplazamientos.mock.contexts[i]),
    )
    for (const [opciones] of delH2) expect(opciones).toEqual({ block: "start" })
    expect(focosAlH2()).toBe(1)
  })
})

describe("VIVO-1G2C-02 · la cascada de Recursos (M-01)", () => {
  it("VIVO-1G2C-02: con los temas primero y los recursos después, cada crecimiento vuelve a llevar el título arriba, también después de los recursos, sin otro focus", async () => {
    conDobles()
    const { estado, fetchMock } = crearServidor("maestro")
    const { temas, recursos } = retenerArriba(estado)
    await montar([EN_VIVO("maestro")])
    await llegar()
    avanzarCuadro()
    const inicio = alH2()
    const temasDe = (seccion: string) =>
      respuestaJson(200, { temas: [], sinTema: seccion === "aprendizaje" ? 1 : 0 })
    temas.aprendizaje.soltar(temasDe("aprendizaje"))
    temas.docente.soltar(temasDe("docente"))
    await waitFor(
      () =>
        expect(
          fetchMock.mock.calls.some(([entrada]) => String(entrada).includes("/recursos?")),
        ).toBe(true),
      ESPERA,
    )
    avisar()
    expect(alH2()).toBe(inicio + 1)
    recursos.soltar(
      respuestaJson(200, {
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
      }),
    )
    await screen.findByText("Lectura 1", undefined, ESPERA)
    avisar()
    expect(alH2()).toBe(inicio + 2)
    expect(focosAlH2()).toBe(1)
  })
})

describe("VIVO-1G2C-03 · crecer sin consulta (M-01)", () => {
  it("VIVO-1G2C-03: con todo cargado, un cambio de altura (una imagen, una fuente) vuelve a llevar el título arriba", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    await montar([EN_VIVO("maestro")])
    await llegar()
    await filaLista("Grabación 1")
    avanzarCuadro()
    await reposar()
    const antes = alH2()
    avisar()
    expect(alH2()).toBe(antes + 1)
  })
})

describe("VIVO-1G2C-04 · el fin por la persona", () => {
  it.each(["pointerdown", "wheel", "touchstart", "keydown"] as const)(
    "VIVO-1G2C-04 (%s): termina la llegada; ningún aviso después lleva el título; las escuchas de window van con capture y passive y se quitan",
    async (evento) => {
      conDobles()
      const agregadas = vi.spyOn(window, "addEventListener")
      const quitadas = vi.spyOn(window, "removeEventListener")
      try {
        const { estado } = crearServidor("maestro")
        estado.falla = sinSesiones
        await montar([EN_VIVO("maestro")])
        await llegar()
        avanzarCuadro()
        const registro = agregadas.mock.calls.find(([nombre]) => nombre === evento)
        expect(registro?.[2]).toEqual({ capture: true, passive: true })
        act(() => {
          window.dispatchEvent(new Event(evento))
        })
        expect(quitadas.mock.calls.some(([nombre]) => nombre === evento)).toBe(true)
        const antes = alH2()
        avisar()
        avanzarCuadro()
        expect(alH2()).toBe(antes)
      } finally {
        agregadas.mockRestore()
        quitadas.mockRestore()
      }
    },
  )

  it("VIVO-1G2C-04 (el foco a otro control): termina la llegada", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    await montar([EN_VIVO("maestro")])
    await llegar()
    await filaLista("Grabación 1")
    avanzarCuadro()
    act(() => {
      botonDe("Grabación 1").focus()
    })
    avanzarCuadro()
    const antes = alH2()
    avisar()
    expect(alH2()).toBe(antes)
  })
})

describe("VIVO-1G2C-05 · lo que no termina la llegada", () => {
  it("VIVO-1G2C-05 (a): el h2 que sale del documento (un remontaje que lo quita) no la termina: al volver, el sostén sigue", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { cliente } = await montar([EN_VIVO("maestro")])
    await llegar()
    await filaLista("Grabación 1")
    avanzarCuadro()
    const detalle = retenida()
    estado.falla = (llamada) =>
      llamada.url.pathname === `/api/clases/${CLASE_ID}` ? detalle.promesa : sinSesiones(llamada)
    act(() => {
      void cliente.resetQueries({ queryKey: claveClaseDetalle(CLASE_ID) })
    })
    await waitFor(() =>
      expect(screen.queryByRole("heading", { level: 2, name: "Grabaciones" })).toBeNull(),
    )
    avanzarCuadro()
    estado.falla = sinSesiones
    detalle.soltar(respuestaJson(200, { clase: claseDoble() }))
    await filaLista("Grabación 1")
    avanzarCuadro()
    const antes = alH2()
    avisar()
    expect(alH2()).toBe(antes + 1)
    expect(focosAlH2()).toBe(1)
  })

  it("VIVO-1G2C-05 (b): un scroll sin pointerdown, wheel, touchstart ni keydown no la termina", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    await montar([EN_VIVO("maestro")])
    await llegar()
    avanzarCuadro()
    act(() => {
      window.dispatchEvent(new Event("scroll"))
      document.dispatchEvent(new Event("scroll"))
    })
    const antes = alH2()
    avisar()
    expect(alH2()).toBe(antes + 1)
  })

  it("VIVO-1G2C-05 (c): una consulta de arriba que falla del todo pinta su error en línea; el aviso del observador que sigue lleva el título; ningún aviso de la llegada", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = (llamada) => {
      const sesiones = sinSesiones(llamada)
      if (sesiones !== null) return sesiones
      return llamada.url.pathname.endsWith("/temas") ? errorJson(500, "ERROR_INTERNO", "x") : null
    }
    await montar([EN_VIVO("maestro")])
    await llegar()
    avanzarCuadro()
    await screen.findAllByText(/No pudimos|Algo salió mal/, undefined, ESPERA)
    const antes = alH2()
    avisar()
    expect(alH2()).toBe(antes + 1)
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("VIVO-1G2C-06 · F5, «atrás» y el desmontaje", () => {
  it("VIVO-1G2C-06 (F5): un router nuevo con la entrada y su estado repite el ciclo, con un focus", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { rutas } = await import("@/app/router")
    const router = createMemoryRouter(rutas, {
      initialEntries: [{ pathname: RECURSOS("maestro"), state: ESTADO_HACIA_GRABACIONES }],
    })
    render(
      <QueryClientProvider client={nuevoCliente()}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    )
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    expect(focosAlH2()).toBe(1)
    const inicio = alH2()
    expect(inicio).toBeGreaterThanOrEqual(2)
    avanzarCuadro()
    expect(alH2()).toBe(inicio + 1)
  })

  it("VIVO-1G2C-06 (atrás): desde Avisos, la vuelta repite el ciclo con un focus nuevo", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { router } = await montar([EN_VIVO("maestro")])
    await llegar()
    act(() => {
      window.dispatchEvent(new Event("pointerdown"))
    })
    fireEvent.click(seccion("Avisos"))
    await waitFor(() => expect(router.state.location.pathname).toBe(AVISOS("maestro")))
    const focos = focosAlH2()
    await act(() => router.navigate(-1))
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    expect(focosAlH2()).toBe(focos + 1)
    const antes = alH2()
    avisar()
    expect(alH2()).toBe(antes + 1)
  })

  it("VIVO-1G2C-06 (desmontaje): al ir a otra sección todo se quita; nada se llama después", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { router } = await montar([EN_VIVO("maestro")])
    await llegar()
    await act(() => router.navigate(AVISOS("maestro")))
    await screen.findByRole("list", { name: "Secciones de la clase" }, ESPERA)
    expect(screen.queryByRole("heading", { level: 2, name: "Grabaciones" })).toBeNull()
    expect(cuadros.size).toBe(0)
    const antes = desplazamientos.mock.calls.length
    avisar()
    avanzarCuadro()
    expect(desplazamientos.mock.calls.length).toBe(antes)
  })
})

describe("VIVO-1G2C-07 · StrictMode y remontajes (M-02)", () => {
  it("VIVO-1G2C-07 (a): bajo StrictMode, un solo focus, y después de la segunda pasada un aviso del observador sí lleva el título", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { rutas } = await import("@/app/router")
    const router = createMemoryRouter(rutas, {
      initialEntries: [{ pathname: RECURSOS("maestro"), state: ESTADO_HACIA_GRABACIONES }],
    })
    render(
      <StrictMode>
        <QueryClientProvider client={nuevoCliente()}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </StrictMode>,
    )
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    await filaLista("Grabación 1")
    expect(focosAlH2()).toBe(1)
    const antes = alH2()
    avisar()
    expect(alH2()).toBe(antes + 1)
  })

  it("VIVO-1G2C-07 (b): un remontaje del bloque antes de que la persona actúe retoma el sostén sin otro focus; uno después no retoma nada", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { cliente } = await montar([EN_VIVO("maestro")])
    await llegar()
    await filaLista("Grabación 1")
    const remontar = async () => {
      const detalle = retenida()
      estado.falla = (llamada) =>
        llamada.url.pathname === `/api/clases/${CLASE_ID}` ? detalle.promesa : sinSesiones(llamada)
      act(() => {
        void cliente.resetQueries({ queryKey: claveClaseDetalle(CLASE_ID) })
      })
      await waitFor(() =>
        expect(screen.queryByRole("heading", { level: 2, name: "Grabaciones" })).toBeNull(),
      )
      estado.falla = sinSesiones
      detalle.soltar(respuestaJson(200, { clase: claseDoble() }))
      await filaLista("Grabación 1")
    }
    await remontar()
    expect(focosAlH2()).toBe(1)
    let antes = alH2()
    avisar()
    expect(alH2()).toBe(antes + 1)
    act(() => {
      window.dispatchEvent(new Event("keydown"))
    })
    await remontar()
    avanzarCuadro()
    antes = alH2()
    avisar()
    expect(alH2()).toBe(antes)
    expect(focosAlH2()).toBe(1)
  })
})

describe("VIVO-1G2C-08 · los resguardos y lo estático", () => {
  it("VIVO-1G2C-08 (a): sin ResizeObserver ni requestAnimationFrame no falla nada y el foco va al h2", async () => {
    vi.stubGlobal("ResizeObserver", undefined)
    vi.stubGlobal("requestAnimationFrame", undefined)
    vi.stubGlobal("cancelAnimationFrame", undefined)
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    await montar([EN_VIVO("maestro")])
    await llegar()
    expect(focosAlH2()).toBe(1)
    expect(alH2()).toBe(1)
  })

  it("VIVO-1G2C-08 (b, estática): el h2 del bloque lleva scroll-mt-5, y hooks.ts no anima el desplazamiento", () => {
    const bloque = fuentes["/src/features/clases/components/bloque-de-grabaciones.tsx"] ?? ""
    const ganchos = fuentes["/src/features/clases/hooks.ts"] ?? ""
    expect(bloque).not.toBe("")
    expect(ganchos).not.toBe("")
    expect(bloque).toMatch(/<h2[^>]*className="[^"]*\bscroll-mt-5\b/)
    expect(ganchos).not.toMatch(/behavior:\s*"smooth"/)
  })
})
