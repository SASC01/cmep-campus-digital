// ENVIVO-01g2 (§E-01g2.2, §E-01g2.6): los caminos de Recursos con el router real (`rutas`) y un
// QueryClient con las opciones de app/providers.tsx: las cuatro combinaciones de fallo de una recarga
// (VIVO-1G2-13), las frases de recuperación por cada camino (VIVO-1G2-14) y la nota de «Clases en vivo»
// (VIVO-1G2-15). El servidor doble es el de grabaciones-01g2.test.tsx.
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
const sinRed = () => Promise.reject(new TypeError("Failed to fetch"))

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
const GR05 =
  "Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas."
const SIN_ACCESO = "No tienes acceso a esta clase."
const RECARGA_FALLIDA = "No pudimos actualizar Recursos. Mostramos la última versión que tenemos."
const ID_DEL_AVISO = "recarga-fallida-de-recursos"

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
const reproduccionesPedidas = (fetchMock: FetchMock, id: string) =>
  llamadasDe(fetchMock, "POST", `${API(CLASE_ID)}/grabaciones/${id}/reproduccion`)
const iframeDe = (titulo: string) => laFila(titulo).querySelector("iframe")
const GR12 = "Si el reproductor no carga, ábrelo en otra pestaña."
const GR14 = "No pudimos abrir la grabación. Inténtalo de nuevo."
const GR15 = "No pudimos abrir la grabación en este momento. Inténtalo de nuevo en unos minutos."
const ARCHIVOS = "Los archivos no están disponibles en este momento. Inténtalo más tarde."
const GR17 = "Las grabaciones de esta clase están en Recursos."
const sinSesiones = ({ url }: Llamada) =>
  url.pathname.endsWith("/sesiones-en-vivo")
    ? respuestaJson(200, { sesiones: [], siguienteCursor: null, siguienteCursorInicio: null })
    : null

describe("VIVO-1G2-13 · las cuatro combinaciones de fallo de la recarga de Recursos", () => {
  it.each([
    ["falla un bloque de recursos", true, false, 1],
    ["fallan las grabaciones", false, true, 1],
    ["fallan los dos", true, true, 1],
    ["ninguno", false, false, 0],
  ] as const)(
    "VIVO-1G2-13 (%s): con filas a la vista en los bloques y en las grabaciones, avisos a la vista: %s",
    async (_n, fallaRecursos, fallanGrabaciones, avisos) => {
      const { estado } = crearServidor("maestro")
      estado.conRecursos = true
      const { cliente } = await montar([RECURSOS("maestro")])
      await filaLista("Grabación 1")
      await screen.findByText("Lectura 1", undefined, ESPERA)
      estado.falla = ({ url }) => {
        if (fallaRecursos && url.pathname.endsWith("/temas")) {
          return errorJson(500, "ERROR_INTERNO", "x")
        }
        if (fallanGrabaciones && url.pathname.endsWith("/grabaciones")) return sinRed()
        return null
      }
      await act(() => cliente.invalidateQueries().catch(() => undefined))
      await reposar(1500)
      const ids = new Set(aviso.error.mock.calls.map(([, opciones]) => JSON.stringify(opciones)))
      if (avisos === 0) {
        expect(aviso.error).not.toHaveBeenCalled()
      } else {
        expect(aviso.error).toHaveBeenCalledWith(RECARGA_FALLIDA, { id: ID_DEL_AVISO })
        expect([...ids]).toEqual([JSON.stringify({ id: ID_DEL_AVISO })])
      }
      expect(titulosDeLasFilas()).toEqual(["Grabación 1", "Grabación 2", "Grabación 3"])
      expect(screen.getByText("Lectura 1")).toBeInTheDocument()
    },
  )
})

// Los caminos de una frase del bloque (a: pulsar «Recursos» estando ahí; b: ir a «Avisos» y regresar
// antes de 30 s; c: «Recursos» de otra clase y volver; d: atrás y adelante del historial).
type Camino = "a" | "b" | "c" | "d"
const CAMINOS: readonly Camino[] = ["a", "b", "c", "d"]
const recorrer = async (camino: Camino, router: Awaited<ReturnType<typeof montar>>["router"]) => {
  if (camino === "a") {
    fireEvent.click(seccion("Recursos"))
    return
  }
  if (camino === "b") {
    await act(() => router.navigate(`${BASES.maestro}/${CLASE_ID}`))
    await screen.findByRole("list", { name: "Secciones de la clase" }, ESPERA)
    await act(() => router.navigate(RECURSOS("maestro")))
    return
  }
  if (camino === "c") {
    await act(() => router.navigate(RECURSOS("maestro", OTRA_CLASE_ID)))
    await filaLista("Grabación 11")
    await act(() => router.navigate(RECURSOS("maestro")))
    return
  }
  await act(() => router.navigate(`${BASES.maestro}/${CLASE_ID}`))
  await screen.findByRole("list", { name: "Secciones de la clase" }, ESPERA)
  await act(() => router.navigate(-1))
  await act(() => router.navigate(1))
  await act(() => router.navigate(-1))
}

describe("VIVO-1G2-14 · las frases de recuperación, un caso por camino", () => {
  it.each(
    CAMINOS.flatMap(
      (camino) =>
        [
          ["GR-04", camino, GR04, () => errorJson(500, "ERROR_INTERNO", "x")],
          ["sinAcceso", camino, SIN_ACCESO, () => errorJson(403, "SIN_ACCESO_A_LA_CLASE", "x")],
        ] as const,
    ),
  )(
    "VIVO-1G2-14 (%s, camino %s): la lista se vuelve a pedir y el texto desaparece",
    async (_n, camino, texto, falla) => {
      const { estado, fetchMock } = crearServidor("maestro")
      estado.falla = ({ url }) => (url.pathname === `${API(CLASE_ID)}/grabaciones` ? falla() : null)
      const { router } = await montar([RECURSOS("maestro")])
      expect(
        await within(await bloqueListo()).findByText(texto, undefined, ESPERA),
      ).toBeInTheDocument()
      estado.falla = () => null
      const antes = listasPedidas(fetchMock).length
      await recorrer(camino, router)
      await filaLista("Grabación 1")
      expect(within(elBloque()).queryByText(texto)).toBeNull()
      expect(listasPedidas(fetchMock).length).toBeGreaterThan(antes)
    },
  )

  it.each(CAMINOS)(
    "VIVO-1G2-14 (GR-05, camino %s): la lista vuelve desde la primera página y «Ver más» reaparece",
    async (camino) => {
      const { estado, fetchMock } = crearServidor("maestro")
      estado.grabaciones[CLASE_ID] = Array.from({ length: 25 }, (_, i) => grabacion(i + 1))
      const { router } = await montar([RECURSOS("maestro")])
      await filaLista("Grabación 20")
      estado.grabaciones[CLASE_ID] = (estado.grabaciones[CLASE_ID] ?? []).filter(
        (fila) => fila.id !== idGrabacion(20),
      )
      fireEvent.click(within(elBloque()).getByRole("button", { name: "Ver más grabaciones" }))
      expect(await within(elBloque()).findByText(GR05, undefined, ESPERA)).toBeInTheDocument()
      const antes = listasPedidas(fetchMock).length
      await recorrer(camino, router)
      await filaLista("Grabación 21")
      expect(within(elBloque()).queryByText(GR05)).toBeNull()
      const nuevas = listasPedidas(fetchMock).slice(antes)
      expect(nuevas.length).toBeGreaterThan(0)
      expect(nuevas[0]?.searchParams.has("cursor")).toBe(false)
      expect(
        within(elBloque()).getByRole("button", { name: "Ver más grabaciones" }),
      ).toBeInTheDocument()
    },
  )

  it.each(
    (["a", "b"] as const).flatMap(
      (camino) =>
        [
          ["GR-14", camino, GR14, () => errorJson(500, "ERROR_INTERNO", "x")],
          ["GR-15", camino, GR15, () => errorJson(503, "ENVIVO_NO_DISPONIBLE", "x")],
          ["archivos", camino, ARCHIVOS, () => errorJson(503, "ALMACEN_NO_CONFIGURADO", "x")],
        ] as const,
    ),
  )(
    "VIVO-1G2-14 (%s, camino %s): «Ver grabación» otra vez hace otro POST y abre el reproductor",
    async (_n, camino, texto, falla) => {
      const { estado, fetchMock } = crearServidor("maestro")
      const { router } = await montar([RECURSOS("maestro")])
      await filaLista("Grabación 1")
      estado.falla = ({ metodo }) => (metodo === "POST" ? falla() : null)
      fireEvent.click(botonDe("Grabación 1"))
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(texto), ESPERA)
      await waitFor(
        () => expect(botonDe("Grabación 1")).not.toHaveAttribute("aria-busy", "true"),
        ESPERA,
      )
      estado.falla = () => null
      if (camino === "b") {
        await act(() => router.navigate(`${BASES.maestro}/${CLASE_ID}`))
        await screen.findByRole("list", { name: "Secciones de la clase" }, ESPERA)
        await act(() => router.navigate(RECURSOS("maestro")))
        await filaLista("Grabación 1")
      }
      fireEvent.click(botonDe("Grabación 1"))
      await waitFor(() => expect(iframeDe("Grabación 1")).not.toBeNull(), ESPERA)
      expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(2)
    },
  )

  it("VIVO-1G2-14 (GR-14, camino c, rama video): tras el cierre por el doble fallo, «Ver grabación» otra vez hace otro POST", async () => {
    HTMLMediaElement.prototype.play = vi.fn(() => Promise.resolve())
    HTMLMediaElement.prototype.pause = vi.fn()
    const { estado, fetchMock } = crearServidor("maestro")
    estado.tipo = "video"
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    fireEvent.click(botonDe("Grabación 1"))
    await waitFor(() => expect(laFila("Grabación 1").querySelector("video")).not.toBeNull(), ESPERA)
    fireEvent.error(laFila("Grabación 1").querySelector("video") as HTMLVideoElement)
    await waitFor(() => expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(2))
    await waitFor(() =>
      expect(laFila("Grabación 1").querySelector("video")?.getAttribute("src")).toMatch(/n=2$/),
    )
    fireEvent.error(laFila("Grabación 1").querySelector("video") as HTMLVideoElement)
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(GR14), ESPERA)
    expect(laFila("Grabación 1").querySelector("video")).toBeNull()
    fireEvent.click(botonDe("Grabación 1"))
    await waitFor(() => expect(laFila("Grabación 1").querySelector("video")).not.toBeNull(), ESPERA)
    expect(reproduccionesPedidas(fetchMock, idGrabacion(1))).toHaveLength(3)
  })

  it("VIVO-1G2-14 (GR-12): el enlace está a la vista con el reproductor, con la URL de la ruta 14, target=_blank y rel=noopener noreferrer", async () => {
    crearServidor("maestro")
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    fireEvent.click(botonDe("Grabación 1"))
    await waitFor(() => expect(iframeDe("Grabación 1")).not.toBeNull(), ESPERA)
    const fila = laFila("Grabación 1")
    expect(within(fila).getByText(GR12)).toBeInTheDocument()
    const enlace = within(fila).getByRole("link", { name: /^Abrir en otra pestaña/ })
    expect(enlace).toHaveAttribute("href", urlDelReproductor(idGrabacion(1), 1))
    expect(enlace).toHaveAttribute("target", "_blank")
    expect(enlace).toHaveAttribute("rel", "noopener noreferrer")
  })
})

describe("VIVO-1G2-15 · «Clases en vivo» dice dónde están las grabaciones", () => {
  it.each([
    ["estudiante", false],
    ["maestro", false],
    ["admin", false],
    ["maestro", true],
    ["admin", true],
  ] as const)(
    "VIVO-1G2-15 (%s, archivada: %s): GR-17 y el enlace GR-18 a Recursos de la misma perspectiva, donde está el h2 «Grabaciones»",
    async (rol, archivada) => {
      const { estado } = crearServidor(rol)
      estado.archivada = archivada
      estado.falla = sinSesiones
      await montar([`${BASES[rol]}/${CLASE_ID}/en-vivo`])
      expect(await screen.findByText(GR17, undefined, ESPERA)).toBeInTheDocument()
      const enlace = screen.getByRole("link", { name: "Ir a Recursos" })
      expect(enlace).toHaveAttribute("href", RECURSOS(rol))
      expect(enlace).not.toHaveAttribute("target")
      if (rol === "admin") {
        expect(enlace.closest('[data-material="opaco"]')).not.toBeNull()
        expect(enlace.closest('[data-densidad="densa"]')).not.toBeNull()
      }
      fireEvent.click(enlace)
      expect(
        await screen.findByRole("heading", { level: 2, name: "Grabaciones" }, ESPERA),
      ).toBeInTheDocument()
    },
  )
})
