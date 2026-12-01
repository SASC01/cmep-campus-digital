// ENVIVO-01g2 (§E-01g2.1, §E-01g2.2, §E-01g2.6): «Ver grabación» con el router real (`rutas`) y un
// QueryClient con las opciones de app/providers.tsx: el reproductor del proveedor (VIVO-1G2-04), la URL
// que no se guarda (05), dos abiertas (06), las guardas (07), los errores (08 y 09), la vista desmontada
// y el salto de clase (10), la rama video (11) y el foco cuando una fila sale (12). El servidor doble es
// el de grabaciones-01g2.test.tsx; la URL del reproductor es de un dominio reservado (.prueba).
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { claveClaseDetalle } from "@/services/clasesService"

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
const sinRed = () => Promise.reject(new TypeError("Failed to fetch"))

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

const GR02 = "Aún no hay grabaciones de esta clase."
const SIN_ACCESO = "No tienes acceso a esta clase."
const ARCHIVADA = "Esta clase está archivada: solo se puede consultar."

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

const seccion = (nombre: string) =>
  within(screen.getByRole("list", { name: "Secciones de la clase" })).getByRole("link", {
    name: nombre,
  })
const reproduccionesPedidas = (fetchMock: FetchMock, id: string, claseId = CLASE_ID) =>
  llamadasDe(fetchMock, "POST", `${API(claseId)}/grabaciones/${id}/reproduccion`)
const iframeDe = (titulo: string) => laFila(titulo).querySelector("iframe")
const videoDe = (titulo: string) => laFila(titulo).querySelector("video")
const abrir = async (titulo: string) => {
  const boton = botonDe(titulo)
  boton.focus()
  fireEvent.click(boton)
  await waitFor(() => expect(botonDe(titulo)).toHaveAttribute("aria-expanded", "true"), ESPERA)
}
// Ningún atributo de ningún elemento del documento lleva la URL.
const elementosConLaUrl = (url: string) =>
  Array.from(document.querySelectorAll("*")).filter((elemento) =>
    Array.from(elemento.attributes).some((atributo) => atributo.value.includes(url)),
  )
const D01 = "No pudimos abrir esta grabación: el proveedor ya no la tiene."
const GR12 = "Si el reproductor no carga, ábrelo en otra pestaña."
const GR14 = "No pudimos abrir la grabación. Inténtalo de nuevo."
const GR15 = "No pudimos abrir la grabación en este momento. Inténtalo de nuevo en unos minutos."
const ARCHIVOS = "Los archivos no están disponibles en este momento. Inténtalo más tarde."
const NO_EXISTE = "Esa grabación ya no existe."

describe("VIVO-1G2-04 · «Ver grabación» con el reproductor del proveedor", () => {
  it("VIVO-1G2-04: un POST sin cuerpo; el iframe con su URL y sus atributos; GR-12 y el enlace a la vista; ocultar quita todo sin pedir nada; volver a abrir hace otro POST", async () => {
    const { fetchMock } = crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    const pedidas = reproduccionesPedidas(fetchMock, idGrabacion(1))
    expect(pedidas).toHaveLength(1)
    expect(pedidas[0]?.cuerpo).toBeUndefined()
    const url = urlDelReproductor(idGrabacion(1), 1)
    const iframe = iframeDe("Grabación 1")
    expect(iframe?.getAttribute("src")).toBe(url)
    expect(iframe?.getAttribute("title")).toBe("Reproductor de Grabación 1")
    expect(iframe?.getAttribute("sandbox")).toBe("allow-scripts allow-same-origin")
    expect(iframe?.getAttribute("allow")).toBe("fullscreen")
    expect(iframe?.hasAttribute("allowfullscreen")).toBe(true)
    expect(iframe?.getAttribute("referrerpolicy")).toBe("no-referrer")
    expect(iframe?.getAttribute("loading")).toBe("lazy")
    const fila = laFila("Grabación 1")
    expect(within(fila).getByText(GR12)).toBeInTheDocument()
    const enlace = within(fila).getByRole("link", { name: /^Abrir en otra pestaña/ })
    expect(enlace).toHaveAttribute("href", url)
    expect(enlace).toHaveAttribute("target", "_blank")
    expect(enlace).toHaveAttribute("rel", "noopener noreferrer")
    const boton = botonDe("Grabación 1")
    expect(boton).toHaveAccessibleName("Ocultar grabación Grabación 1")
    expect(boton).toHaveAttribute("aria-expanded", "true")
    expect(boton.getAttribute("aria-controls")).toBe(iframe?.closest("[id]")?.id)
    expect(document.activeElement).toBe(boton)
    fireEvent.click(boton)
    await waitFor(() => expect(iframeDe("Grabación 1")).toBeNull())
    expect(within(laFila("Grabación 1")).queryByRole("link")).toBeNull()
    expect(elementosConLaUrl(url)).toEqual([])
    expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(1)
    expect(document.activeElement).toBe(botonDe("Grabación 1"))
    expect(botonDe("Grabación 1")).toHaveAttribute("aria-expanded", "false")
    await abrir("Grabación 1")
    expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(2)
    expect(iframeDe("Grabación 1")?.getAttribute("src")).toBe(urlDelReproductor(idGrabacion(1), 2))
  })
})

describe("VIVO-1G2-05 · la URL no se guarda", () => {
  it("VIVO-1G2-05: sin mutaciones en la caché, la URL fuera de la caché de consultas y del almacenamiento, y en ningún aviso, title ni aria-*", async () => {
    crearServidor("maestro")
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    const url = urlDelReproductor(idGrabacion(1), 1)
    await waitFor(() =>
      expect(
        cliente.getMutationCache().findAll({ mutationKey: ["envivo", "reproduccion"] }),
      ).toHaveLength(0),
    )
    const datos = JSON.stringify(
      cliente
        .getQueryCache()
        .getAll()
        .map((consulta) => consulta.state.data),
    )
    expect(datos).not.toContain(url)
    expect(datos).not.toContain("reproductor.prueba")
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
    expect(
      JSON.stringify([aviso.mock.calls, aviso.error.mock.calls, aviso.success.mock.calls]),
    ).not.toContain("reproductor.prueba")
    const conLaUrlEnUnNombre = Array.from(document.querySelectorAll("*")).filter((elemento) =>
      Array.from(elemento.attributes).some(
        (atributo) =>
          (atributo.name === "title" || atributo.name.startsWith("aria-")) &&
          atributo.value.includes("reproductor.prueba"),
      ),
    )
    expect(conLaUrlEnUnNombre).toEqual([])
  })
})

describe("VIVO-1G2-06 · dos grabaciones abiertas a la vez", () => {
  it("VIVO-1G2-06: abrir la segunda no cierra la primera; con las dos en vuelo y respuestas cruzadas, cada una llega a su fila; cada una se oculta sola", async () => {
    const { estado } = crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    const pendientes = new Map<string, ReturnType<typeof retenida>>()
    estado.falla = ({ metodo, url }) => {
      if (metodo !== "POST") return null
      const pendiente = retenida()
      pendientes.set(url.pathname, pendiente)
      return pendiente.promesa
    }
    fireEvent.click(botonDe("Grabación 1"))
    fireEvent.click(botonDe("Grabación 3"))
    await waitFor(() => expect(pendientes.size).toBe(2))
    const ruta = (id: string) => `${API(CLASE_ID)}/grabaciones/${id}/reproduccion`
    pendientes.get(ruta(idGrabacion(3)))?.soltar(
      respuestaJson(200, {
        reproduccion: { tipo: "reproductor", url: urlDelReproductor(idGrabacion(3), 30) },
      }),
    )
    await waitFor(() => expect(iframeDe("Grabación 3")).not.toBeNull(), ESPERA)
    expect(iframeDe("Grabación 1")).toBeNull()
    pendientes.get(ruta(idGrabacion(1)))?.soltar(
      respuestaJson(200, {
        reproduccion: { tipo: "reproductor", url: urlDelReproductor(idGrabacion(1), 10) },
      }),
    )
    await waitFor(() => expect(iframeDe("Grabación 1")).not.toBeNull(), ESPERA)
    expect(iframeDe("Grabación 1")?.getAttribute("src")).toBe(urlDelReproductor(idGrabacion(1), 10))
    expect(iframeDe("Grabación 3")?.getAttribute("src")).toBe(urlDelReproductor(idGrabacion(3), 30))
    expect(elBloque().querySelectorAll("iframe")).toHaveLength(2)
    fireEvent.click(botonDe("Grabación 1"))
    await waitFor(() => expect(iframeDe("Grabación 1")).toBeNull())
    expect(iframeDe("Grabación 3")).not.toBeNull()
    fireEvent.click(botonDe("Grabación 3"))
    await waitFor(() => expect(iframeDe("Grabación 3")).toBeNull())
  })
})

describe("VIVO-1G2-07 · doble clic y la fila montada de nuevo", () => {
  it("VIVO-1G2-07 (a): dos clics seguidos en «Ver grabación» ⇒ un POST", async () => {
    const { fetchMock } = crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    const boton = botonDe("Grabación 1")
    fireEvent.click(boton)
    fireEvent.click(boton)
    await waitFor(() => expect(iframeDe("Grabación 1")).not.toBeNull(), ESPERA)
    await reposar()
    expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(1)
  })

  it("VIVO-1G2-07 (b): con la fila montada de nuevo mientras el POST vuela (ir a «Avisos» y volver), «Ver grabación» está en espera y no pide otra vez hasta que llega", async () => {
    const { estado, fetchMock } = crearServidor("maestro")
    const { router } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    const pendiente = retenida()
    estado.falla = ({ metodo }) => (metodo === "POST" ? pendiente.promesa : null)
    fireEvent.click(botonDe("Grabación 1"))
    await waitFor(() => expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(1))
    await act(() => router.navigate(`${BASES.maestro}/${CLASE_ID}`))
    await act(() => router.navigate(RECURSOS("maestro")))
    await filaLista("Grabación 1")
    await waitFor(() => expect(botonDe("Grabación 1")).toHaveAttribute("aria-busy", "true"))
    fireEvent.click(botonDe("Grabación 1"))
    await reposar()
    expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(1)
    estado.falla = () => null
    pendiente.soltar(
      respuestaJson(200, {
        reproduccion: { tipo: "reproductor", url: urlDelReproductor(idGrabacion(1), 9) },
      }),
    )
    await waitFor(
      () => expect(botonDe("Grabación 1")).not.toHaveAttribute("aria-busy", "true"),
      ESPERA,
    )
    expect(iframeDe("Grabación 1")).toBeNull()
    fireEvent.click(botonDe("Grabación 1"))
    await waitFor(() => expect(iframeDe("Grabación 1")).not.toBeNull(), ESPERA)
    expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(2)
  })
})

describe("VIVO-1G2-08 · los errores de «Ver grabación»", () => {
  it.each([
    ["409 GRABACION_NO_DISPONIBLE", 409, "GRABACION_NO_DISPONIBLE", D01],
    ["503 ENVIVO_NO_DISPONIBLE", 503, "ENVIVO_NO_DISPONIBLE", GR15],
    ["503 ALMACEN_NO_CONFIGURADO", 503, "ALMACEN_NO_CONFIGURADO", ARCHIVOS],
    ["409 CLASE_ARCHIVADA", 409, "CLASE_ARCHIVADA", ARCHIVADA],
    ["403 SIN_ACCESO_A_LA_CLASE", 403, "SIN_ACCESO_A_LA_CLASE", SIN_ACCESO],
    ["500", 500, "ERROR_INTERNO", GR14],
  ] as const)(
    "VIVO-1G2-08 (%s): un aviso con su texto aunque el servidor mande otro, el botón fuera de la espera, sin reproductor, el foco en el botón y la fila se queda",
    async (_n, estadoHttp, codigo, texto) => {
      const { estado, fetchMock } = crearServidor("maestro")
      await montar([RECURSOS("maestro")])
      await filaLista("Grabación 1")
      const antes = listasPedidas(fetchMock).length
      estado.falla = ({ metodo }) =>
        metodo === "POST" ? errorJson(estadoHttp, codigo, "Texto distinto del servidor.") : null
      const boton = botonDe("Grabación 1")
      boton.focus()
      fireEvent.click(boton)
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
      expect(aviso.error).toHaveBeenCalledWith(texto)
      await waitFor(() => expect(botonDe("Grabación 1")).not.toHaveAttribute("aria-busy", "true"))
      expect(iframeDe("Grabación 1")).toBeNull()
      expect(document.activeElement).toBe(botonDe("Grabación 1"))
      await reposar()
      expect(titulosDeLasFilas()).toContain("Grabación 1")
      expect(listasPedidas(fetchMock).length).toBe(antes)
      expect(aviso.error).toHaveBeenCalledTimes(1)
    },
  )

  it("VIVO-1G2-08 (red): GR-14", async () => {
    const { estado } = crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    estado.falla = ({ metodo }) => (metodo === "POST" ? sinRed() : null)
    fireEvent.click(botonDe("Grabación 1"))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(GR14), ESPERA)
    expect(aviso.error).toHaveBeenCalledTimes(1)
    expect(iframeDe("Grabación 1")).toBeNull()
  })

  it.each([
    ["ACCESO_RESTRINGIDO", 403],
    ["CAMBIO_DE_CONTRASENA_REQUERIDO", 403],
    ["NO_AUTENTICADO", 401],
  ] as const)("VIVO-1G2-08 (%s): ningún aviso", async (codigo, estadoHttp) => {
    const { estado } = crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" || url.pathname === "/api/auth/refrescar"
        ? errorJson(estadoHttp, codigo, "x")
        : null
    fireEvent.click(botonDe("Grabación 1"))
    await waitFor(
      () => expect(botonDe("Grabación 1")).not.toHaveAttribute("aria-busy", "true"),
      ESPERA,
    )
    await reposar(300)
    expect(aviso.error).not.toHaveBeenCalled()
    expect(iframeDe("Grabación 1")).toBeNull()
  })
})

describe("VIVO-1G2-09 · la grabación que ya no existe", () => {
  const sacar = (estado: Estado, n: number) => {
    estado.grabaciones[CLASE_ID] = (estado.grabaciones[CLASE_ID] ?? []).filter(
      (fila) => fila.id !== idGrabacion(n),
    )
  }

  it.each([
    ["404", (): Response | null => null],
    [
      "VALIDACION de grabacionId",
      (): Response | null =>
        errorJson(400, "VALIDACION", "grabacionId: debe ser un identificador válido"),
    ],
  ] as const)(
    "VIVO-1G2-09 (%s): un aviso, la lista se pide una vez más, la fila sale y el foco va al «Ver grabación» de la siguiente",
    async (_n, respuesta) => {
      const { estado, fetchMock } = crearServidor("maestro")
      await montar([RECURSOS("maestro")])
      await filaLista("Grabación 1")
      const antes = listasPedidas(fetchMock).length
      sacar(estado, 2)
      estado.falla = ({ metodo }) => (metodo === "POST" ? respuesta() : null)
      botonDe("Grabación 2").focus()
      fireEvent.click(botonDe("Grabación 2"))
      await waitFor(
        () => expect(titulosDeLasFilas()).toEqual(["Grabación 1", "Grabación 3"]),
        ESPERA,
      )
      expect(aviso.error).toHaveBeenCalledTimes(1)
      expect(aviso.error).toHaveBeenCalledWith(NO_EXISTE)
      await waitFor(() => expect(document.activeElement).toBe(botonDe("Grabación 3")))
      await reposar(300)
      expect(listasPedidas(fetchMock).length).toBe(antes + 1)
    },
  )

  it("VIVO-1G2-09 (la última): el foco va al «Ver grabación» de la anterior", async () => {
    const { estado } = crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 3")
    sacar(estado, 3)
    botonDe("Grabación 3").focus()
    fireEvent.click(botonDe("Grabación 3"))
    await waitFor(() => expect(titulosDeLasFilas()).toEqual(["Grabación 1", "Grabación 2"]), ESPERA)
    await waitFor(() => expect(document.activeElement).toBe(botonDe("Grabación 2")))
  })

  it("VIVO-1G2-09 (la única): el foco va al h2 «Grabaciones», nunca a <body>", async () => {
    const { estado } = crearServidor("maestro")
    estado.grabaciones[CLASE_ID] = [grabacion(1)]
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    sacar(estado, 1)
    botonDe("Grabación 1").focus()
    fireEvent.click(botonDe("Grabación 1"))
    expect(await within(elBloque()).findByText(GR02, undefined, ESPERA)).toBeInTheDocument()
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("heading", { level: 2, name: "Grabaciones" }),
      ),
    )
  })
})

describe("VIVO-1G2-10 · con la vista desmontada y el salto de clase", () => {
  it("VIVO-1G2-10 (a): «Ver grabación» y se va a «Avisos» antes de la respuesta ⇒ ni aviso ni reproductor", async () => {
    const { estado } = crearServidor("maestro")
    const { router } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    const pendiente = retenida()
    estado.falla = ({ metodo }) => (metodo === "POST" ? pendiente.promesa : null)
    fireEvent.click(botonDe("Grabación 1"))
    await act(() => router.navigate(`${BASES.maestro}/${CLASE_ID}`))
    pendiente.soltar(
      respuestaJson(200, {
        reproduccion: { tipo: "reproductor", url: urlDelReproductor(idGrabacion(1), 5) },
      }),
    )
    await reposar(300)
    expect(aviso.error).not.toHaveBeenCalled()
    expect(document.querySelector("iframe")).toBeNull()
    await act(() => router.navigate(RECURSOS("maestro")))
    await filaLista("Grabación 1")
    expect(iframeDe("Grabación 1")).toBeNull()
  })

  it("VIVO-1G2-10 (b): con un 404 en esas condiciones, ni aviso y la lista queda vieja (al volver se pide)", async () => {
    const { estado, fetchMock } = crearServidor("maestro")
    const { router } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    const pendiente = retenida()
    estado.falla = ({ metodo }) => (metodo === "POST" ? pendiente.promesa : null)
    fireEvent.click(botonDe("Grabación 1"))
    await act(() => router.navigate(`${BASES.maestro}/${CLASE_ID}`))
    estado.grabaciones[CLASE_ID] = [grabacion(2), grabacion(3)]
    pendiente.soltar(errorJson(404, "GRABACION_NO_ENCONTRADA", "x"))
    await reposar(300)
    expect(aviso.error).not.toHaveBeenCalled()
    const antes = listasPedidas(fetchMock).length
    estado.falla = () => null
    await act(() => router.navigate(RECURSOS("maestro")))
    await waitFor(() => expect(titulosDeLasFilas()).toEqual(["Grabación 2", "Grabación 3"]), ESPERA)
    expect(listasPedidas(fetchMock).length).toBeGreaterThan(antes)
  })

  it("VIVO-1G2-10 (c): con un reproductor abierto, saltar a «Recursos» de otra clase y volver ⇒ cerrado; con el foco dentro del bloque al saltar ⇒ al h2 «Grabaciones»", async () => {
    crearServidor("maestro")
    // (i) decidida: se siembra el detalle de la otra clase, para que ClaseLayout no pinte «Cargando» y
    // la vista de Recursos se conserve al saltar (el camino que el bloque atiende).
    const cliente = nuevoCliente()
    cliente.setQueryData(claveClaseDetalle(OTRA_CLASE_ID), {
      clase: {
        id: OTRA_CLASE_ID,
        nombre: "Geografía",
        descripcion: null,
        maestro: MAESTRO,
        maestros: [MAESTRO],
        archivadaEn: null,
      },
    })
    const { router } = await montar([RECURSOS("maestro")], cliente)
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    expect(document.activeElement).toBe(botonDe("Grabación 1"))
    await act(() => router.navigate(RECURSOS("maestro", OTRA_CLASE_ID)))
    await filaLista("Grabación 11")
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("heading", { level: 2, name: "Grabaciones" }),
      ),
    )
    expect(document.querySelector("iframe")).toBeNull()
    await act(() => router.navigate(RECURSOS("maestro")))
    await filaLista("Grabación 1")
    expect(iframeDe("Grabación 1")).toBeNull()
    expect(botonDe("Grabación 1")).toHaveAttribute("aria-expanded", "false")
  })

  it("VIVO-1G2-10 (d, sin sembrar el detalle): al volver, el reproductor está cerrado y no sale ninguna petición de reproducción", async () => {
    const { fetchMock } = crearServidor("maestro")
    const { router } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    const pedidas = reproduccionesPedidas(fetchMock, idGrabacion(1)).length
    await act(() => router.navigate(RECURSOS("maestro", OTRA_CLASE_ID)))
    await filaLista("Grabación 11")
    await act(() => router.navigate(RECURSOS("maestro")))
    await filaLista("Grabación 1")
    await reposar()
    expect(iframeDe("Grabación 1")).toBeNull()
    expect(botonDe("Grabación 1")).toHaveAttribute("aria-expanded", "false")
    expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(pedidas)
    expect(
      llamadasDe(
        fetchMock,
        "POST",
        `${API(OTRA_CLASE_ID)}/grabaciones/${idGrabacion(11)}/reproduccion`,
      ),
    ).toHaveLength(0)
  })
})

describe("VIVO-1G2-11 · la rama video (DH-33 a) y su renovación", () => {
  const medios = { play: vi.fn<() => Promise<void>>(), pause: vi.fn() }
  const fijar = (video: HTMLVideoElement, segundo: number, pausado: boolean) => {
    let actual = segundo
    Object.defineProperty(video, "currentTime", {
      configurable: true,
      get: () => actual,
      set: (valor: number) => {
        actual = valor
      },
    })
    Object.defineProperty(video, "paused", { configurable: true, get: () => pausado })
  }
  const video = (titulo: string) => {
    const elemento = videoDe(titulo)
    if (elemento === null) throw new Error("Precondición: el video")
    return elemento
  }

  beforeEach(() => {
    medios.play = vi.fn(() => Promise.resolve())
    medios.pause = vi.fn()
    HTMLMediaElement.prototype.play = medios.play
    HTMLMediaElement.prototype.pause = medios.pause
  })

  const abrirVideo = async () => {
    const servidor = crearServidor("maestro")
    servidor.estado.tipo = "video"
    const montaje = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    return { ...servidor, ...montaje }
  }

  it("VIVO-1G2-11 (a): <video controls preload=metadata> con su src y aria-label GR-16, sin GR-12 ni enlace", async () => {
    await abrirVideo()
    const elemento = video("Grabación 1")
    expect(elemento.hasAttribute("controls")).toBe(true)
    expect(elemento.getAttribute("preload")).toBe("metadata")
    expect(elemento.getAttribute("src")).toMatch(/^https:\/\/almacen\.prueba\/grabaciones\//)
    expect(elemento).toHaveAttribute("aria-label", "Grabación de Grabación 1")
    expect(within(laFila("Grabación 1")).queryByText(GR12)).toBeNull()
    expect(within(laFila("Grabación 1")).queryByRole("link")).toBeNull()
    expect(iframeDe("Grabación 1")).toBeNull()
  })

  it("VIVO-1G2-11 (b): error a los 42 s mientras se reproducía ⇒ otro POST, la URL nueva, currentTime en 42 y play()", async () => {
    const { fetchMock } = await abrirVideo()
    fijar(video("Grabación 1"), 42, false)
    fireEvent.error(video("Grabación 1"))
    await waitFor(() => expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(2))
    await waitFor(() => expect(video("Grabación 1").getAttribute("src")).toMatch(/n=2$/), ESPERA)
    fijar(video("Grabación 1"), 0, true)
    fireEvent.loadedMetadata(video("Grabación 1"))
    expect(video("Grabación 1").currentTime).toBe(42)
    expect(medios.play).toHaveBeenCalledTimes(1)
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1G2-11 (c): en pausa ⇒ el mismo segundo sin play()", async () => {
    const { fetchMock } = await abrirVideo()
    fijar(video("Grabación 1"), 42, true)
    fireEvent.error(video("Grabación 1"))
    await waitFor(() => expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(2))
    await waitFor(() => expect(video("Grabación 1").getAttribute("src")).toMatch(/n=2$/), ESPERA)
    fijar(video("Grabación 1"), 0, true)
    fireEvent.loadedMetadata(video("Grabación 1"))
    expect(video("Grabación 1").currentTime).toBe(42)
    expect(medios.play).not.toHaveBeenCalled()
  })

  it("VIVO-1G2-11 (d): play() rechazado ⇒ queda en pausa, sin aviso", async () => {
    const { fetchMock } = await abrirVideo()
    medios.play = vi.fn(() => Promise.reject(new Error("NotAllowedError")))
    HTMLMediaElement.prototype.play = medios.play
    fijar(video("Grabación 1"), 42, false)
    fireEvent.error(video("Grabación 1"))
    await waitFor(() => expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(2))
    await waitFor(() => expect(video("Grabación 1").getAttribute("src")).toMatch(/n=2$/), ESPERA)
    fireEvent.loadedMetadata(video("Grabación 1"))
    await reposar()
    expect(medios.play).toHaveBeenCalledTimes(1)
    expect(aviso.error).not.toHaveBeenCalled()
    expect(video("Grabación 1")).toBeInTheDocument()
  })

  it("VIVO-1G2-11 (e): un segundo error antes de playing ⇒ GR-14, el reproductor cerrado, «Ver grabación» y el foco en el botón", async () => {
    const { fetchMock } = await abrirVideo()
    fijar(video("Grabación 1"), 42, false)
    fireEvent.error(video("Grabación 1"))
    await waitFor(() => expect(video("Grabación 1").getAttribute("src")).toMatch(/n=2$/), ESPERA)
    video("Grabación 1").setAttribute("tabindex", "0")
    video("Grabación 1").focus()
    fireEvent.error(video("Grabación 1"))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(GR14), ESPERA)
    expect(aviso.error).toHaveBeenCalledTimes(1)
    expect(videoDe("Grabación 1")).toBeNull()
    expect(botonDe("Grabación 1")).toHaveAccessibleName("Ver grabación Grabación 1")
    await waitFor(() => expect(document.activeElement).toBe(botonDe("Grabación 1")))
    expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(2)
  })

  it("VIVO-1G2-11 (f): un error después de playing ⇒ se renueva otra vez (no es seguido)", async () => {
    const { fetchMock } = await abrirVideo()
    fijar(video("Grabación 1"), 42, false)
    fireEvent.error(video("Grabación 1"))
    await waitFor(() => expect(video("Grabación 1").getAttribute("src")).toMatch(/n=2$/), ESPERA)
    fireEvent.playing(video("Grabación 1"))
    fijar(video("Grabación 1"), 80, false)
    fireEvent.error(video("Grabación 1"))
    await waitFor(() => expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(3))
    await waitFor(() => expect(video("Grabación 1").getAttribute("src")).toMatch(/n=3$/), ESPERA)
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1G2-11 (g): la renovación que responde tipo reproductor ⇒ el iframe", async () => {
    const { estado } = await abrirVideo()
    estado.tipo = "reproductor"
    fijar(video("Grabación 1"), 42, false)
    fireEvent.error(video("Grabación 1"))
    await waitFor(() => expect(iframeDe("Grabación 1")).not.toBeNull(), ESPERA)
    expect(videoDe("Grabación 1")).toBeNull()
    expect(within(laFila("Grabación 1")).getByText(GR12)).toBeInTheDocument()
  })

  it("VIVO-1G2-11 (h): la renovación con 404 ⇒ el aviso, el reproductor cerrado y la fila fuera", async () => {
    const { estado } = await abrirVideo()
    estado.grabaciones[CLASE_ID] = [grabacion(2), grabacion(3)]
    fireEvent.error(video("Grabación 1"))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(NO_EXISTE), ESPERA)
    await waitFor(() => expect(titulosDeLasFilas()).toEqual(["Grabación 2", "Grabación 3"]), ESPERA)
    expect(document.querySelector("video")).toBeNull()
    expect(aviso.error).toHaveBeenCalledTimes(1)
  })

  it("VIVO-1G2-11 (j): dos errores seguidos con la renovación en vuelo ⇒ una sola renovación (la misma guarda)", async () => {
    const { estado, fetchMock } = await abrirVideo()
    const pendiente = retenida()
    estado.falla = ({ metodo }) => (metodo === "POST" ? pendiente.promesa : null)
    fijar(video("Grabación 1"), 42, false)
    fireEvent.error(video("Grabación 1"))
    fireEvent.error(video("Grabación 1"))
    await reposar()
    expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(2)
    estado.falla = () => null
    pendiente.soltar(
      respuestaJson(200, {
        reproduccion: {
          tipo: "video",
          url: "https://almacen.prueba/grabaciones/renovada.mp4",
          expiraEn: "2026-12-01T18:10:00.000Z",
        },
      }),
    )
    await waitFor(() =>
      expect(video("Grabación 1").getAttribute("src")).toBe(
        "https://almacen.prueba/grabaciones/renovada.mp4",
      ),
    )
    expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(2)
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1G2-11 (i): con la fila desmontada, ninguna renovación", async () => {
    const { fetchMock, router } = await abrirVideo()
    const elemento = video("Grabación 1")
    await act(() => router.navigate(`${BASES.maestro}/${CLASE_ID}`))
    fireEvent.error(elemento)
    await reposar(300)
    expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(1)
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("VIVO-1G2-12 · el foco cuando una fila sale por una recarga", () => {
  const recargarSin = async (estado: Estado, cliente: QueryClient, n: number) => {
    estado.grabaciones[CLASE_ID] = (estado.grabaciones[CLASE_ID] ?? []).filter(
      (fila) => fila.id !== idGrabacion(n),
    )
    await act(() =>
      cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones"], refetchType: "none" }),
    )
    fireEvent.click(seccion("Recursos"))
  }

  it("VIVO-1G2-12 (botón): el foco va al «Ver grabación» de la vecina", async () => {
    const { estado } = crearServidor("maestro")
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 2")
    botonDe("Grabación 2").focus()
    await recargarSin(estado, cliente, 2)
    await waitFor(() => expect(titulosDeLasFilas()).toEqual(["Grabación 1", "Grabación 3"]), ESPERA)
    await waitFor(() => expect(document.activeElement).toBe(botonDe("Grabación 3")))
  })

  it("VIVO-1G2-12 (enlace): con el foco en «Abrir en otra pestaña», al «Ver grabación» de la vecina", async () => {
    const { estado } = crearServidor("maestro")
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 3")
    await abrir("Grabación 3")
    within(laFila("Grabación 3")).getByRole("link").focus()
    await recargarSin(estado, cliente, 3)
    await waitFor(() => expect(titulosDeLasFilas()).toEqual(["Grabación 1", "Grabación 2"]), ESPERA)
    await waitFor(() => expect(document.activeElement).toBe(botonDe("Grabación 2")))
  })

  it("VIVO-1G2-12 (iframe): con el foco en el iframe (y blur de window), al «Ver grabación» de la vecina", async () => {
    const { estado } = crearServidor("maestro")
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    iframeDe("Grabación 1")?.focus()
    window.dispatchEvent(new Event("blur"))
    await recargarSin(estado, cliente, 1)
    await waitFor(() => expect(titulosDeLasFilas()).toEqual(["Grabación 2", "Grabación 3"]), ESPERA)
    await waitFor(() => expect(document.activeElement).toBe(botonDe("Grabación 2")))
    window.dispatchEvent(new Event("focus"))
  })

  it("VIVO-1G2-12 (iframe sin focusin): el foco entra al iframe sin focusin en la página (otro origen) y la ventana pierde el foco; al salir la fila, al «Ver grabación» de la vecina", async () => {
    const { estado } = crearServidor("maestro")
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    await abrir("Grabación 1")
    botonDe("Grabación 1").blur()
    await reposar()
    const iframe = iframeDe("Grabación 1")
    Object.defineProperty(document, "activeElement", { configurable: true, get: () => iframe })
    try {
      window.dispatchEvent(new Event("blur"))
    } finally {
      Reflect.deleteProperty(document, "activeElement")
    }
    await recargarSin(estado, cliente, 1)
    await waitFor(() => expect(titulosDeLasFilas()).toEqual(["Grabación 2", "Grabación 3"]), ESPERA)
    await waitFor(() => expect(document.activeElement).toBe(botonDe("Grabación 2")))
    window.dispatchEvent(new Event("focus"))
  })

  it("VIVO-1G2-12 (la única): sin vecinas, al h2", async () => {
    const { estado } = crearServidor("maestro")
    estado.grabaciones[CLASE_ID] = [grabacion(1)]
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    botonDe("Grabación 1").focus()
    await recargarSin(estado, cliente, 1)
    expect(await within(elBloque()).findByText(GR02, undefined, ESPERA)).toBeInTheDocument()
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("heading", { level: 2, name: "Grabaciones" }),
      ),
    )
  })

  it("VIVO-1G2-12 (nota): el bloque reemplazado por la nota con el foco dentro ⇒ al h2", async () => {
    const { estado } = crearServidor("maestro")
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    botonDe("Grabación 2").focus()
    estado.falla = ({ url }) =>
      url.pathname.endsWith("/grabaciones")
        ? errorJson(403, "SIN_ACCESO_A_LA_CLASE", "No tienes acceso a esta clase.")
        : null
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones"] }))
    expect(await within(elBloque()).findByText(SIN_ACCESO, undefined, ESPERA)).toBeInTheDocument()
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("heading", { level: 2, name: "Grabaciones" }),
      ),
    )
  })
})
