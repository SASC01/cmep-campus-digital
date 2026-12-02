// Ataque de ENVIVO-01g2b, ronda 1 (tester): las correcciones de la comprobación humana de 01g2. La
// llegada con «Ir a Recursos» mientras carga lo de arriba y con la clase en error; la fila que sale
// estando en pantalla completa (sin vecina, al saltar de clase y con la petición pendiente); el clic
// contra el rechazo (lanza en el mismo turno, otra fila entra antes del rechazo, doble clic y la
// pantalla completa que pide el propio iframe); la memoria de llegadas (atrás y adelante varias veces,
// otra clase con el estado, estados raros) y el orden de tabulación con los nombres accesibles. Con el
// router real (`rutas`) y un QueryClient con las opciones de app/providers.tsx; el servidor doble es
// una copia del de caminos-01g2b.test.tsx (que no se toca) y la pantalla completa se simula como en
// reproductor-01g2b.test.tsx: jsdom no la tiene. Ningún dato del proveedor: las URL son de dominios de
// prueba. Lo que exige un navegador real (el alto a 360 px, la pantalla completa real, iPad, iPhone y
// el anclaje de desplazamiento de Safari) queda para la comprobación humana.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
const navegacion = vi.hoisted(() => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))
vi.mock("@/services/navegacion", () => navegacion)

import { ESTADO_HACIA_GRABACIONES } from "@/lib/ruta-de-clase"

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
const API = (claseId: string) => `/api/clases/${claseId}`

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

type FetchMock = ReturnType<typeof crearServidor>["fetchMock"]

const llamadasDe = (fetchMock: FetchMock, metodo: string, pathname: string) =>
  fetchMock.mock.calls
    .filter(([, init]) => (init?.method ?? "GET") === metodo)
    .map(([entrada, init]) => ({
      url: new URL(String(entrada), "http://x"),
      cuerpo: init?.body,
    }))
    .filter(({ url }) => url.pathname === pathname)

const listasPedidas = (fetchMock: FetchMock, claseId = CLASE_ID) =>
  llamadasDe(fetchMock, "GET", `${API(claseId)}/grabaciones`).map(({ url }) => url)

// El QueryClient con las opciones de app/providers.tsx.
const nuevoCliente = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
  })

const montar = async (
  entradas: (string | { pathname: string; state: unknown })[],
  cliente = nuevoCliente(),
) => {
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

const GR02 = "Aún no hay grabaciones de esta clase."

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

const EN_VIVO = (rol: Rol, claseId = CLASE_ID) => `${BASES[rol]}/${claseId}/en-vivo`
const sinSesiones = ({ url }: Llamada) =>
  url.pathname.endsWith("/sesiones-en-vivo")
    ? respuestaJson(200, { sesiones: [], siguienteCursor: null, siguienteCursorInicio: null })
    : null
const elH2 = () => screen.getByRole("heading", { level: 2, name: "Grabaciones" })
const irARecursos = async () => {
  const enlace = await screen.findByRole("link", { name: "Ir a Recursos" }, ESPERA)
  fireEvent.click(enlace)
  await screen.findByRole("heading", { level: 2, name: "Grabaciones" }, ESPERA)
}
const recursosPedidos = (fetchMock: FetchMock) =>
  fetchMock.mock.calls
    .map(([entrada]) => new URL(String(entrada), "http://x").pathname)
    .filter((ruta) => ruta.endsWith("/recursos") || ruta.endsWith("/temas")).length

// ---------- La pantalla completa simulada (jsdom no la tiene; como reproductor-01g2b.test.tsx) ----------

const GR19 = "Ver en pantalla completa"
const GR20 = "No pudimos mostrar la grabación en pantalla completa. Ábrela en otra pestaña."

const pantalla = {
  elemento: null as Element | null,
  pedir: vi.fn<(this: Element) => Promise<void>>(),
}

const simularPantallaCompleta = (pedir?: (this: Element) => Promise<void>) => {
  Object.defineProperty(document, "fullscreenEnabled", { value: true, configurable: true })
  Object.defineProperty(document, "fullscreenElement", {
    configurable: true,
    get: () => pantalla.elemento,
  })
  pantalla.pedir = vi.fn<(this: Element) => Promise<void>>(pedir ?? (() => Promise.resolve()))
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
const titulosDeLasFilas = () =>
  within(elBloque())
    .queryAllByRole("heading", { level: 3 })
    .map((encabezado) => encabezado.textContent)
const perderElFoco = () => {
  ;(document.activeElement as HTMLElement | null)?.blur()
}

// ---------- Los ataques ----------

describe("ATQ-1G2B-01 y 02 · la llegada mientras carga lo de arriba, y con la clase en error", () => {
  it("ATQ-1G2B-01: con los recursos y los temas retenidos, la llegada enfoca el h2; cuando llegan (con una fila de recurso encima), ningún gancho de Recursos le quita el foco", async () => {
    const { estado, fetchMock } = crearServidor("maestro")
    estado.conRecursos = true
    let soltar: () => void = () => undefined
    const compuerta = new Promise<void>((resolver) => {
      soltar = resolver
    })
    let abierta = false
    estado.falla = (llamada) => {
      const sesiones = sinSesiones(llamada)
      if (sesiones !== null) return sesiones
      const ruta = llamada.url.pathname
      if (abierta || llamada.metodo !== "GET") return null
      if (!ruta.endsWith("/recursos") && !ruta.endsWith("/temas")) return null
      return compuerta.then(() => fetchMock(llamada.url.toString(), { method: "GET" }))
    }
    await montar([EN_VIVO("maestro")])
    await irARecursos()
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    const h2 = elH2()
    const salidas = vi.fn()
    h2.addEventListener("blur", salidas)
    abierta = true
    soltar()
    await screen.findByRole("heading", { name: "Lectura 1" }, ESPERA)
    await reposar(300)
    expect(salidas).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(h2)
  })

  it("ATQ-1G2B-02: con la clase en error, el bloque no se monta y nadie enfoca el h2; volver con «atrás» a la entrada, ya con la clase bien, es una llegada nueva y lleva al h2", async () => {
    const { estado } = crearServidor("maestro")
    let claseFalla = true
    estado.falla = (llamada) => {
      const sesiones = sinSesiones(llamada)
      if (sesiones !== null) return sesiones
      if (claseFalla && llamada.url.pathname === API(CLASE_ID) && llamada.metodo === "GET") {
        return errorJson(500, "ERROR_INTERNO", "x")
      }
      return null
    }
    const { router } = await montar([
      `${BASES.maestro}`,
      { pathname: RECURSOS("maestro"), state: ESTADO_HACIA_GRABACIONES },
    ])
    await waitFor(
      () => expect(screen.queryByRole("heading", { level: 2, name: "Grabaciones" })).toBeNull(),
      ESPERA,
    )
    await reposar(600)
    expect(screen.queryByRole("heading", { level: 2, name: "Grabaciones" })).toBeNull()
    await act(() => router.navigate(-1))
    claseFalla = false
    await act(() => router.navigate(1))
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    expect(router.state.location.state).toEqual(ESTADO_HACIA_GRABACIONES)
  })
})

describe("ATQ-1G2B-03 a 05 · la fila que sale estando en pantalla completa (N-01 del manager)", () => {
  it("ATQ-1G2B-03: la única fila sale de la lista estando en pantalla completa, con el foco en su iframe: el foco va al h2, nunca a <body>; la salida después no lo mueve", async () => {
    simularPantallaCompleta()
    const { estado } = crearServidor("maestro")
    estado.grabaciones[CLASE_ID] = [grabacion(1)]
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    const iframe = iframeDe("Grabación 1")
    cambioDePantallaCompleta(iframe)
    // Como en un navegador (VIVO-1G2-12, iframe): el foco entra al iframe y la ventana lo pierde.
    iframe.focus()
    window.dispatchEvent(new Event("blur"))
    estado.grabaciones[CLASE_ID] = []
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones"] }))
    await within(elBloque()).findByText(GR02, undefined, ESPERA)
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    cambioDePantallaCompleta(null)
    expect(document.activeElement).toBe(elH2())
    window.dispatchEvent(new Event("focus"))
  })

  it("ATQ-1G2B-04: en pantalla completa, saltar a Recursos de otra clase: nada falla, el foco nunca queda en un nodo desconectado y la salida no enfoca el botón de la fila que se fue", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    const { router } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    const boton = botonPantallaCompleta("Grabación 1")
    const enfoques = vi.fn()
    boton.addEventListener("focus", enfoques)
    const iframe = iframeDe("Grabación 1")
    cambioDePantallaCompleta(iframe)
    iframe.focus()
    window.dispatchEvent(new Event("blur"))
    await act(() => router.navigate(RECURSOS("maestro", OTRA_CLASE_ID)))
    await filaLista("Grabación 11")
    expect(() => cambioDePantallaCompleta(null)).not.toThrow()
    expect(enfoques).not.toHaveBeenCalled()
    expect(document.activeElement?.isConnected).toBe(true)
    window.dispatchEvent(new Event("focus"))
  })

  it("ATQ-1G2B-05: la fila sale con la petición de pantalla completa pendiente; el rechazo que llega después no avisa; la otra fila sigue pidiendo", async () => {
    let rechazar: (motivo: unknown) => void = () => undefined
    simularPantallaCompleta(
      () =>
        new Promise<void>((_resolver, rechazo) => {
          rechazar = rechazo
        }),
    )
    const { estado } = crearServidor("maestro")
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    await abrir("Grabación 2")
    fireEvent.click(botonPantallaCompleta("Grabación 2"))
    expect(pantalla.pedir).toHaveBeenCalledTimes(1)
    estado.grabaciones[CLASE_ID] = (estado.grabaciones[CLASE_ID] ?? []).filter(
      (fila) => fila.id !== idGrabacion(2),
    )
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones"] }))
    await waitFor(() => expect(titulosDeLasFilas()).toEqual(["Grabación 1", "Grabación 3"]), ESPERA)
    await act(async () => {
      rechazar(new Error("rechazada"))
      await Promise.resolve()
    })
    await reposar()
    expect(aviso.error).not.toHaveBeenCalled()
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    expect(pantalla.pedir).toHaveBeenCalledTimes(2)
  })
})

describe("ATQ-1G2B-06 a 09 · el clic contra el rechazo", () => {
  it("ATQ-1G2B-06: requestFullscreen lanza en el mismo turno: un solo aviso GR-20, el foco sigue en el botón y otro clic vuelve a llamar", async () => {
    simularPantallaCompleta(() => {
      throw new TypeError("sin permiso")
    })
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    const boton = botonPantallaCompleta("Grabación 1")
    boton.focus()
    fireEvent.click(boton)
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    expect(aviso.error).toHaveBeenCalledWith(GR20)
    expect(document.activeElement).toBe(boton)
    fireEvent.click(boton)
    expect(pantalla.pedir).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(2))
  })

  it("ATQ-1G2B-07: la fila 1 pide y queda pendiente; la fila 2 entra (su propio iframe); el rechazo de la 1 da un solo aviso; al salir con el foco perdido, va al botón de la 2 y nunca al de la 1", async () => {
    let rechazar: (motivo: unknown) => void = () => undefined
    simularPantallaCompleta(
      () =>
        new Promise<void>((_resolver, rechazo) => {
          rechazar = rechazo
        }),
    )
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    await abrir("Grabación 2")
    const enfoques = vi.fn()
    botonPantallaCompleta("Grabación 1").addEventListener("focus", enfoques)
    fireEvent.click(botonPantallaCompleta("Grabación 1"))
    cambioDePantallaCompleta(iframeDe("Grabación 2"))
    await act(async () => {
      rechazar(new Error("otra pantalla completa"))
      await Promise.resolve()
    })
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    perderElFoco()
    cambioDePantallaCompleta(null)
    expect(document.activeElement).toBe(botonPantallaCompleta("Grabación 2"))
    expect(enfoques).not.toHaveBeenCalled()
  })

  it("ATQ-1G2B-08: doble clic con la promesa pendiente y después el rechazo: una llamada, un aviso, y la guarda queda suelta (un tercer clic llama)", async () => {
    let rechazar: (motivo: unknown) => void = () => undefined
    simularPantallaCompleta(
      () =>
        new Promise<void>((_resolver, rechazo) => {
          rechazar = rechazo
        }),
    )
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    const boton = botonPantallaCompleta("Grabación 1")
    fireEvent.click(boton)
    fireEvent.click(boton)
    expect(pantalla.pedir).toHaveBeenCalledTimes(1)
    await act(async () => {
      rechazar(new Error("rechazada"))
      await Promise.resolve()
    })
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    await reposar()
    expect(aviso.error).toHaveBeenCalledTimes(1)
    fireEvent.click(boton)
    expect(pantalla.pedir).toHaveBeenCalledTimes(2)
  })

  it("ATQ-1G2B-09: el iframe entra en pantalla completa sin nuestro botón (lo pide su contenido): al salir con el foco perdido, el foco va a su botón; la otra fila abierta no se mueve", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    await abrir("Grabación 2")
    const enfoques = vi.fn()
    botonPantallaCompleta("Grabación 1").addEventListener("focus", enfoques)
    cambioDePantallaCompleta(iframeDe("Grabación 2"))
    expect(pantalla.pedir).not.toHaveBeenCalled()
    perderElFoco()
    cambioDePantallaCompleta(null)
    expect(document.activeElement).toBe(botonPantallaCompleta("Grabación 2"))
    expect(enfoques).not.toHaveBeenCalled()
  })
})

describe("ATQ-1G2B-10 a 12 · la memoria de las llegadas", () => {
  it("ATQ-1G2B-10: tres vueltas de atrás y adelante: cada vuelta lleva al h2 aunque la persona haya movido el foco; el estado no se limpia, el historial no crece y no se pide nada de más", async () => {
    const { estado, fetchMock } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { router } = await montar([EN_VIVO("maestro")])
    await irARecursos()
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    await filaLista("Grabación 1")
    const recursosAntes = recursosPedidos(fetchMock)
    const listasAntes = listasPedidas(fetchMock).length
    const clave = router.state.location.key
    for (let vuelta = 0; vuelta < 3; vuelta += 1) {
      botonDe("Grabación 1").focus()
      expect(document.activeElement).not.toBe(elH2())
      await act(() => router.navigate(-1))
      await screen.findByRole("link", { name: "Ir a Recursos" }, ESPERA)
      await act(() => router.navigate(1))
      await filaLista("Grabación 1")
      await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    }
    expect(router.state.location.state).toEqual(ESTADO_HACIA_GRABACIONES)
    expect(router.state.location.key).toBe(clave)
    expect(router.state.historyAction).toBe("POP")
    expect(recursosPedidos(fetchMock)).toBe(recursosAntes)
    expect(listasPedidas(fetchMock).length).toBe(listasAntes)
  })

  it("ATQ-1G2B-11: una entrada del historial de Recursos de otra clase con el estado lleva al h2 de esa clase; saltar después a Recursos de esta clase sin estado no vuelve a enfocar el h2", async () => {
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { router } = await montar([
      { pathname: RECURSOS("maestro", OTRA_CLASE_ID), state: ESTADO_HACIA_GRABACIONES },
    ])
    await filaLista("Grabación 11")
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    const enfoques = vi.fn()
    elH2().addEventListener("focus", enfoques)
    botonDe("Grabación 11").focus()
    await act(() => router.navigate(RECURSOS("maestro")))
    await filaLista("Grabación 1")
    await reposar(300)
    expect(enfoques).not.toHaveBeenCalled()
    const h2 = screen.getByRole("heading", { level: 2, name: "Grabaciones" })
    expect(document.activeElement).not.toBe(h2)
  })

  it("ATQ-1G2B-12: un estado con más llaves también lleva al h2; uno con otra sección o con mayúsculas no", async () => {
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { router } = await montar([EN_VIVO("maestro")])
    await screen.findByRole("link", { name: "Ir a Recursos" }, ESPERA)
    await act(() =>
      router.navigate(RECURSOS("maestro"), { state: { seccion: "grabaciones", otra: 1 } }),
    )
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    for (const raro of [{ seccion: "Grabaciones" }, { seccion: "recursos" }, "grabaciones"]) {
      await act(() => router.navigate(EN_VIVO("maestro")))
      await screen.findByRole("link", { name: "Ir a Recursos" }, ESPERA)
      perderElFoco()
      await act(() => router.navigate(RECURSOS("maestro"), { state: raro }))
      await bloqueListo()
      await reposar(200)
      expect(document.activeElement, JSON.stringify(raro)).not.toBe(elH2())
    }
  })
})

describe("ATQ-1G2B-13 · el orden de tabulación y los nombres accesibles", () => {
  it("ATQ-1G2B-13: dentro de la fila abierta, en el orden del DOM: «Ocultar grabación», «Abrir en otra pestaña», «Ver en pantalla completa» y el reproductor, cada uno con el título; aria-controls nombra el div que los contiene", async () => {
    simularPantallaCompleta()
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    const fila = laFila("Grabación 1")
    const enfocables = [...fila.querySelectorAll<HTMLElement>("button, a[href], iframe")].filter(
      (elemento) => elemento.getAttribute("tabindex") !== "-1",
    )
    const nombres = enfocables.map((elemento) =>
      elemento.tagName === "IFRAME"
        ? `iframe: ${elemento.getAttribute("title") ?? ""}`
        : (elemento.textContent ?? "").replace(/\s+/gu, " ").trim(),
    )
    expect(nombres).toEqual([
      "Ocultar grabación Grabación 1",
      "Abrir en otra pestaña Grabación 1",
      "Ver en pantalla completa Grabación 1",
      `iframe: ${iframeDe("Grabación 1").getAttribute("title") ?? ""}`,
    ])
    const ocultar = within(fila).getByRole("button", { name: "Ocultar grabación Grabación 1" })
    const controlado = document.getElementById(ocultar.getAttribute("aria-controls") ?? "")
    expect(controlado).not.toBeNull()
    for (const elemento of enfocables.slice(1)) expect(controlado?.contains(elemento)).toBe(true)
    expect(iframeDe("Grabación 1").closest("[id]")).toBe(controlado)
  })
})
