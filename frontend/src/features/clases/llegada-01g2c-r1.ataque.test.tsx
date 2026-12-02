// Ataque de ENVIVO-01g2c, ronda 1 (tester): la llegada que sostiene «Grabaciones» arriba y la guarda de
// «Ver en pantalla completa» que se suelta con los eventos de su iframe. Cada fin por separado, con la
// cuenta de escuchas, observador y cuadros que quedan vivos; el focusout sin relatedTarget (cambiar de
// pestaña, el foco a <body>, un clic en una zona no enfocable); atrás y adelante varias veces con
// remontajes antes y después de actuar; F7 (destino.isConnected); y la guarda con dos filas, en los
// cuatro órdenes, con el orden de la especificación y con la salida. Con el router real (`rutas`) y un
// QueryClient con las opciones de app/providers.tsx. El servidor doble y los dobles de disposición
// (ResizeObserver y requestAnimationFrame falsos, espías de scrollIntoView y focus) son una copia de los
// de llegada-01g2c.test.tsx, que no se toca. jsdom no calcula disposición ni desplaza: estos casos fijan
// qué se llama, cuándo, cuántas veces y cuándo se deja de llamar, y qué escuchas quedan; dónde queda de
// verdad la página lo mira la comprobación humana. Ningún dato del proveedor: dominios de prueba.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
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
const sinSesiones = ({ url }: Llamada) =>
  url.pathname.endsWith("/sesiones-en-vivo")
    ? respuestaJson(200, { sesiones: [], siguienteCursor: null, siguienteCursorInicio: null })
    : null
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

const llegar = async () => {
  const enlace = await screen.findByRole("link", { name: "Ir a Recursos" }, ESPERA)
  fireEvent.click(enlace)
  await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
}

// ---------- Las escuchas vivas (para ver que al terminar no queda ninguna) ----------

interface Registro {
  objetivo: unknown
  tipo: string
  funcion: unknown
  captura: boolean
  opciones: unknown
}

const conCaptura = (opciones: unknown): boolean => {
  if (typeof opciones === "boolean") return opciones
  if (typeof opciones !== "object" || opciones === null || !("capture" in opciones)) return false
  return opciones.capture === true
}

// Espías de window y de EventTarget (jsdom no pasa las de window por EventTarget.prototype): por
// objetivo, tipo, función y captura, lo que se agrega y lo que se quita.
const espiarEscuchas = () => {
  const deWindow = {
    agregadas: vi.spyOn(window, "addEventListener"),
    quitadas: vi.spyOn(window, "removeEventListener"),
  }
  const deElementos = {
    agregadas: vi.spyOn(EventTarget.prototype, "addEventListener"),
    quitadas: vi.spyOn(EventTarget.prototype, "removeEventListener"),
  }
  type Espia = typeof deElementos.agregadas
  const registros = (espia: Espia, objetivoFijo?: unknown): Registro[] =>
    espia.mock.calls.map(([tipo, funcion, opciones], i) => ({
      objetivo: objetivoFijo ?? espia.mock.contexts[i],
      tipo,
      funcion,
      captura: conCaptura(opciones),
      opciones,
    }))
  const todas = (clave: "agregadas" | "quitadas") => [
    ...registros(deWindow[clave] as unknown as Espia, window),
    ...registros(deElementos[clave]).filter((r) => r.objetivo !== window),
  ]
  const vivas = (tipos: readonly string[], objetivo: unknown) => {
    const restantes = todas("agregadas").filter(
      (r) => tipos.includes(r.tipo) && r.objetivo === objetivo,
    )
    for (const quitada of todas("quitadas")) {
      const k = restantes.findIndex(
        (r) =>
          r.objetivo === quitada.objetivo &&
          r.tipo === quitada.tipo &&
          r.funcion === quitada.funcion &&
          r.captura === quitada.captura,
      )
      if (k !== -1) restantes.splice(k, 1)
    }
    return restantes
  }
  return {
    vivas,
    restaurar: () => {
      deWindow.agregadas.mockRestore()
      deWindow.quitadas.mockRestore()
      deElementos.agregadas.mockRestore()
      deElementos.quitadas.mockRestore()
    },
  }
}

const EVENTOS = ["pointerdown", "wheel", "touchstart", "keydown"] as const

// ---------- Los ataques de la llegada ----------

describe("ATQ-1G2C-01 · cada fin por separado, sin escuchas, observador ni cuadros vivos", () => {
  it.each([...EVENTOS, "foco a otro control"] as const)(
    "ATQ-1G2C-01 (%s): termina la llegada; después no queda ninguna escucha de window ni focusout del h2, el observador está desconectado, no hay cuadros pendientes y un cambio de altura ya no desplaza",
    async (fin) => {
      conDobles()
      const { estado } = crearServidor("maestro")
      estado.falla = sinSesiones
      await montar([EN_VIVO("maestro")])
      const escuchas = espiarEscuchas()
      try {
        await llegar()
        await filaLista("Grabación 1")
        const h2 = elH2()
        expect(escuchas.vivas(EVENTOS, window).length).toBe(4)
        expect(escuchas.vivas(["focusout"], h2).length).toBe(1)
        for (const registro of escuchas.vivas(EVENTOS, window)) {
          expect(registro.opciones).toEqual({ capture: true, passive: true })
        }
        // La página tiene otros observadores (las secciones); el de la llegada es uno de ellos.
        const observadoresAntes = observadores.size
        expect(observadoresAntes).toBeGreaterThanOrEqual(1)
        if (fin === "foco a otro control") {
          act(() => {
            botonDe("Grabación 1").focus()
          })
          // Sin relatedTarget, la comprobación del foco va en el cuadro siguiente.
          avanzarCuadro()
        } else {
          act(() => {
            window.dispatchEvent(new Event(fin))
          })
        }
        expect(escuchas.vivas(EVENTOS, window)).toEqual([])
        expect(escuchas.vivas(["focusout"], h2)).toEqual([])
        expect(observadores.size).toBe(observadoresAntes - 1)
        expect(cuadros.size).toBe(0)
        const antes = alH2()
        avisar()
        avanzarCuadro()
        expect(alH2()).toBe(antes)
        expect(focosAlH2()).toBe(1)
      } finally {
        escuchas.restaurar()
      }
    },
  )
})

describe("ATQ-1G2C-02 · el focusout con relatedTarget nulo", () => {
  it("ATQ-1G2C-02 (a): cambiar de pestaña (focusout sin relatedTarget, el activeElement sigue en el h2, y blur de window) no termina la llegada", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    await montar([EN_VIVO("maestro")])
    await llegar()
    await filaLista("Grabación 1")
    avanzarCuadro()
    act(() => {
      elH2().dispatchEvent(new FocusEvent("focusout", { relatedTarget: null, bubbles: true }))
      window.dispatchEvent(new Event("blur"))
    })
    avanzarCuadro()
    expect(document.activeElement).toBe(elH2())
    const antes = alH2()
    avisar()
    expect(alH2()).toBe(antes + 1)
    act(() => {
      window.dispatchEvent(new Event("focus"))
    })
  })

  it("ATQ-1G2C-02 (b): el foco cae a <body> (un blur del h2) no termina la llegada: <body> no es otro control", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    await montar([EN_VIVO("maestro")])
    await llegar()
    await filaLista("Grabación 1")
    avanzarCuadro()
    act(() => {
      elH2().blur()
    })
    avanzarCuadro()
    expect(document.activeElement).toBe(document.body)
    const antes = alH2()
    avisar()
    expect(alH2()).toBe(antes + 1)
  })

  it("ATQ-1G2C-02 (c): un clic en una zona no enfocable termina por el pointerdown, aunque el foco caiga a <body>", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    await montar([EN_VIVO("maestro")])
    await llegar()
    await filaLista("Grabación 1")
    avanzarCuadro()
    act(() => {
      fireEvent.pointerDown(document.body)
      elH2().blur()
    })
    avanzarCuadro()
    const antes = alH2()
    avisar()
    expect(alH2()).toBe(antes)
  })
})

describe("ATQ-1G2C-03 · atrás y adelante varias veces, y los remontajes", () => {
  it("ATQ-1G2C-03: cada vuelta con adelante es una llegada nueva (un focus más y el sostén vivo); un remontaje antes de actuar retoma sin enfocar; uno después de actuar no retoma", async () => {
    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { router, cliente } = await montar([EN_VIVO("maestro")])
    await llegar()
    await filaLista("Grabación 1")
    expect(focosAlH2()).toBe(1)
    act(() => {
      window.dispatchEvent(new Event("pointerdown"))
    })
    for (let vuelta = 1; vuelta <= 3; vuelta += 1) {
      await act(() => router.navigate(-1))
      await screen.findByRole("link", { name: "Ir a Recursos" }, ESPERA)
      await act(() => router.navigate(1))
      await filaLista("Grabación 1")
      await waitFor(() => expect(focosAlH2()).toBe(1 + vuelta), ESPERA)
      avanzarCuadro()
      const antes = alH2()
      avisar()
      expect(alH2(), `vuelta ${String(vuelta)}`).toBe(antes + 1)
    }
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
      avanzarCuadro()
    }
    await remontar()
    let antes = alH2()
    avisar()
    expect(alH2(), "remontaje antes de actuar").toBe(antes + 1)
    expect(focosAlH2()).toBe(4)
    act(() => {
      window.dispatchEvent(new Event("keydown"))
    })
    await remontar()
    antes = alH2()
    avisar()
    expect(alH2(), "remontaje después de actuar").toBe(antes)
    expect(focosAlH2()).toBe(4)
    expect(router.state.location.state).toEqual(ESTADO_HACIA_GRABACIONES)
  })
})

describe("ATQ-1G2C-04 · F7: la línea destino.isConnected", () => {
  it("ATQ-1G2C-04: jsdom hace la corrección del foco (un enfocado que sale del documento deja el foco en <body>); solo un activeElement desconectado forzado llega a la línea, y entonces la llegada no termina", async () => {
    const suelto = document.createElement("button")
    document.body.appendChild(suelto)
    suelto.focus()
    suelto.remove()
    expect(document.activeElement).toBe(document.body)

    conDobles()
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    await montar([EN_VIVO("maestro")])
    await llegar()
    await filaLista("Grabación 1")
    avanzarCuadro()
    const desconectado = document.createElement("button")
    Object.defineProperty(document, "activeElement", {
      configurable: true,
      get: () => desconectado,
    })
    try {
      act(() => {
        elH2().dispatchEvent(new FocusEvent("focusout", { relatedTarget: null, bubbles: true }))
      })
      avanzarCuadro()
    } finally {
      Reflect.deleteProperty(document, "activeElement")
    }
    const antes = alH2()
    avisar()
    expect(alH2()).toBe(antes + 1)
  })
})

// ---------- La guarda de la pantalla completa ----------

const pantalla = {
  elemento: null as Element | null,
  pedidas: [] as { este: Element; resolver: () => void; rechazar: (motivo: unknown) => void }[],
  pedir: vi.fn<(this: Element) => Promise<void>>(),
}

const simularPantallaCompleta = () => {
  pantalla.pedidas = []
  Object.defineProperty(document, "fullscreenEnabled", { value: true, configurable: true })
  Object.defineProperty(document, "fullscreenElement", {
    configurable: true,
    get: () => pantalla.elemento,
  })
  pantalla.pedir = vi.fn<(this: Element) => Promise<void>>(function (this: Element) {
    return new Promise<void>((resolver, rechazar) => {
      pantalla.pedidas.push({ este: this, resolver, rechazar })
    })
  })
  Object.defineProperty(Element.prototype, "requestFullscreen", {
    configurable: true,
    writable: true,
    value: pantalla.pedir,
  })
}

afterEach(() => {
  Reflect.deleteProperty(document, "fullscreenEnabled")
  Reflect.deleteProperty(document, "fullscreenElement")
  Reflect.deleteProperty(Element.prototype, "requestFullscreen")
  pantalla.elemento = null
})

const GR19 = "Ver en pantalla completa"
const GR20 = "No pudimos mostrar la grabación en pantalla completa. Ábrela en otra pestaña."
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
const llamadasSobre = (titulo: string) =>
  pantalla.pedir.mock.contexts.filter((este) => este === iframeDe(titulo)).length
const errorDe = (titulo: string) => {
  act(() => {
    iframeDe(titulo).dispatchEvent(new Event("fullscreenerror", { bubbles: true }))
  })
}
const entraYSale = (titulo: string) => {
  pantalla.elemento = iframeDe(titulo)
  act(() => {
    document.dispatchEvent(new Event("fullscreenchange"))
  })
  pantalla.elemento = null
  act(() => {
    document.dispatchEvent(new Event("fullscreenchange"))
  })
}
const dosFilasAbiertas = async () => {
  simularPantallaCompleta()
  crearServidor("maestro")
  await montar([RECURSOS("maestro")])
  await filaLista("Grabación 1")
  await abrir("Grabación 1")
  await abrir("Grabación 2")
}

describe("ATQ-1G2C-05 a 07 · la guarda de «Ver en pantalla completa» y los eventos", () => {
  it("ATQ-1G2C-05: el orden de la especificación (la promesa se rechaza y después llega fullscreenerror): un solo aviso, el evento no avisa y otro clic vuelve a pedir", async () => {
    await dosFilasAbiertas()
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(llamadasSobre("Grabación 1")).toBe(1)
    await act(async () => {
      pantalla.pedidas[0]?.rechazar(new TypeError("sin permiso"))
      await Promise.resolve()
    })
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    errorDe("Grabación 1")
    await reposar()
    expect(aviso.error).toHaveBeenCalledTimes(1)
    expect(aviso.error).toHaveBeenCalledWith(GR20)
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(llamadasSobre("Grabación 1")).toBe(2)
  })

  it.each([
    ["fullscreenerror", "la 1 primero", ["Grabación 1", "Grabación 2"]],
    ["fullscreenerror", "la 2 primero", ["Grabación 2", "Grabación 1"]],
    ["fullscreenchange", "la 1 primero", ["Grabación 1", "Grabación 2"]],
    ["fullscreenchange", "la 2 primero", ["Grabación 2", "Grabación 1"]],
  ] as const)(
    "ATQ-1G2C-06 (%s, %s): con las dos pendientes, el evento de una suelta solo su guarda; la otra sigue tomada hasta su propio evento",
    async (evento, _orden, [primera, segunda]) => {
      await dosFilasAbiertas()
      fireEvent.click(botonPantallaCompleta(primera))
      fireEvent.click(botonPantallaCompleta(segunda))
      expect(llamadasSobre(primera)).toBe(1)
      expect(llamadasSobre(segunda)).toBe(1)
      const suelta = (titulo: string) => {
        if (evento === "fullscreenerror") errorDe(titulo)
        else entraYSale(titulo)
      }
      suelta(segunda)
      fireEvent.click(botonPantallaCompleta(primera))
      expect(llamadasSobre(primera), "la otra fila sigue tomada").toBe(1)
      fireEvent.click(botonPantallaCompleta(segunda))
      expect(llamadasSobre(segunda), "su propio evento la soltó").toBe(2)
      suelta(primera)
      fireEvent.click(botonPantallaCompleta(primera))
      expect(llamadasSobre(primera)).toBe(2)
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("ATQ-1G2C-07: un fullscreenchange de salida (nada en pantalla completa) sin haber entrado no suelta la guarda pendiente", async () => {
    await dosFilasAbiertas()
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    pantalla.elemento = null
    act(() => {
      document.dispatchEvent(new Event("fullscreenchange"))
    })
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(llamadasSobre("Grabación 1")).toBe(1)
    expect(aviso.error).not.toHaveBeenCalled()
  })
})
