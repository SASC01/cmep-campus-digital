// Tester, ENVIVO-01g2, ronda 1. Ataque a «Grabaciones» de Recursos (§E-01g2.1 y .2): la URL de la
// reproducción en el DOM, las cachés, el almacenamiento y los avisos; un 404 con otra fila abierta; los
// códigos que redirigen en «Ver grabación»; y la regla nueva de VIVO-1F27 (b). El arnés es una copia
// del de grabaciones-01g2.test.tsx: router real, QueryClient de app/providers.tsx y dominios .prueba.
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

const GR04 = "No pudimos cargar las grabaciones. Revisa tu conexión e inténtalo de nuevo."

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

// ---------- Tester, ENVIVO-01g2, ronda 1 ----------

const ORIGEN_DEL_REPRODUCTOR = "reproductor.prueba"
const YA_NO_EXISTE = "Esa grabación ya no existe."

describe("ATQ-1G2-01 · la URL de la reproducción no queda en ningún lado", () => {
  it("ATQ-1G2-01: abierta, solo en el src del iframe y el href del enlace; tras «Ocultar», en ninguna parte del DOM, de las cachés, del almacenamiento ni de los avisos", async () => {
    crearServidor("estudiante")
    const { cliente } = await montar([RECURSOS("estudiante")])
    await filaLista("Grabación 1")
    fireEvent.click(botonDe("Grabación 1"))
    const fila = laFila("Grabación 1")
    const iframe = await waitFor(() => {
      const encontrado = fila.querySelector("iframe")
      if (encontrado === null) throw new Error("Precondición: el iframe")
      return encontrado
    }, ESPERA)
    const url = iframe.getAttribute("src") ?? ""
    expect(url).toContain(ORIGEN_DEL_REPRODUCTOR)
    // Abierta: la URL solo en src y href, nunca en un title ni en un aria-*.
    const conLaUrl = Array.from(document.body.querySelectorAll("*")).flatMap((elemento) =>
      Array.from(elemento.attributes)
        .filter((atributo) => atributo.value.includes(url))
        .map((atributo) => `${elemento.tagName}.${atributo.name}`),
    )
    expect(conLaUrl.sort()).toEqual(["A.href", "IFRAME.src"])
    await reposar(300)
    expect(
      JSON.stringify(
        cliente
          .getMutationCache()
          .getAll()
          .map((m) => m.state),
      ),
    ).not.toContain(ORIGEN_DEL_REPRODUCTOR)
    expect(
      JSON.stringify(
        cliente
          .getQueryCache()
          .getAll()
          .map((q) => q.state.data),
      ),
    ).not.toContain(ORIGEN_DEL_REPRODUCTOR)

    botonDe("Grabación 1").focus()
    fireEvent.click(botonDe("Grabación 1"))
    await waitFor(() => expect(fila.querySelector("iframe")).toBeNull())
    expect(document.body.innerHTML).not.toContain(ORIGEN_DEL_REPRODUCTOR)
    expect(document.activeElement).toBe(botonDe("Grabación 1"))
    expect(
      JSON.stringify(
        cliente
          .getMutationCache()
          .getAll()
          .map((m) => m.state),
      ),
    ).not.toContain(ORIGEN_DEL_REPRODUCTOR)
    expect(JSON.stringify({ ...localStorage })).not.toContain(ORIGEN_DEL_REPRODUCTOR)
    expect(JSON.stringify({ ...sessionStorage })).not.toContain(ORIGEN_DEL_REPRODUCTOR)
    expect(
      JSON.stringify([aviso.mock.calls, aviso.error.mock.calls, aviso.success.mock.calls]),
    ).not.toContain(ORIGEN_DEL_REPRODUCTOR)
  })
})

describe("ATQ-1G2-02 · un 404 en una fila mientras otra tiene su reproductor abierto", () => {
  it("ATQ-1G2-02: un solo aviso; la fila sale y el foco va al «Ver grabación» de la vecina; la abierta sigue con la misma URL y no pide otra", async () => {
    const { estado, fetchMock } = crearServidor("estudiante")
    await montar([RECURSOS("estudiante")])
    await filaLista("Grabación 1")
    fireEvent.click(botonDe("Grabación 1"))
    const iframeDeLaPrimera = await waitFor(() => {
      const encontrado = laFila("Grabación 1").querySelector("iframe")
      if (encontrado === null) throw new Error("Precondición: el iframe de la primera")
      return encontrado
    }, ESPERA)
    const urlDeLaPrimera = iframeDeLaPrimera.getAttribute("src")
    const postsAntes = fetchMock.mock.calls.filter(([, init]) => init?.method === "POST").length
    // La segunda se borró en el servidor.
    estado.grabaciones[CLASE_ID] = (estado.grabaciones[CLASE_ID] ?? []).filter(
      (fila) => fila.id !== idGrabacion(2),
    )
    const listasAntes = listasPedidas(fetchMock).length
    const boton = botonDe("Grabación 2")
    boton.focus()
    fireEvent.click(boton)
    await waitFor(() => expect(titulosDeLasFilas()).toEqual(["Grabación 1", "Grabación 3"]), ESPERA)
    expect(aviso.error.mock.calls).toEqual([[YA_NO_EXISTE]])
    expect(listasPedidas(fetchMock).length).toBe(listasAntes + 1)
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(laFila("Grabación 3")).getByRole("button", { name: "Ver grabación Grabación 3" }),
      ),
    )
    expect(laFila("Grabación 1").querySelector("iframe")?.getAttribute("src")).toBe(urlDeLaPrimera)
    expect(fetchMock.mock.calls.filter(([, init]) => init?.method === "POST").length).toBe(
      postsAntes + 1,
    )
  })
})

describe("ATQ-1G2-03 · los códigos que redirigen en «Ver grabación»", () => {
  it.each([
    ["ACCESO_RESTRINGIDO", 403, "/acceso-restringido"],
    ["CAMBIO_DE_CONTRASENA_REQUERIDO", 403, "/cambiar-contrasena"],
  ] as const)(
    "ATQ-1G2-03 (%s): sin aviso, sin reproductor y el botón sale de la espera",
    async (codigo, estadoHttp, destino) => {
      const { estado } = crearServidor("maestro")
      await montar([RECURSOS("maestro")])
      await filaLista("Grabación 1")
      estado.falla = ({ metodo, url }) =>
        metodo === "POST" && url.pathname.endsWith("/reproduccion")
          ? errorJson(estadoHttp, codigo, "x")
          : null
      fireEvent.click(botonDe("Grabación 1"))
      await waitFor(() => expect(navegacion.irA).toHaveBeenCalledWith(destino), ESPERA)
      await reposar(300)
      expect(aviso.error).not.toHaveBeenCalled()
      expect(laFila("Grabación 1").querySelector("iframe")).toBeNull()
      expect(botonDe("Grabación 1")).not.toHaveAttribute("aria-busy", "true")
      expect(within(elBloque()).queryByText(GR04)).toBeNull()
    },
  )
})
