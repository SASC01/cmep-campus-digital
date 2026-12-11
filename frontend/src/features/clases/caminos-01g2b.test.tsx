// ENVIVO-01g2b (§E-01g2b.3, §E-01g2b.4, §E-01g2b.8): «Ir a Recursos» lleva a «Grabaciones», con el router
// real (`rutas`) y un QueryClient con las opciones de app/providers.tsx: el estado compartido
// (VIVO-1G2B-06), la llegada (07), atrás, adelante y recargar (08), sin estado (09), sin robar el foco
// (10) y el estado que nunca se limpia (11). El servidor doble es el de grabaciones-01g2.test.tsx.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { StrictMode, useRef, useState } from "react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
const navegacion = vi.hoisted(() => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))
vi.mock("@/services/navegacion", () => navegacion)

import { ESTADO_HACIA_GRABACIONES, vaHaciaGrabaciones } from "@/lib/ruta-de-clase"
import { claveClaseDetalle } from "@/services/clasesService"

import { useIrAGrabacionesAlLlegar } from "./hooks"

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
const botonDe = (titulo: string) =>
  within(laFila(titulo)).getByRole("button", { name: /^(Ver|Ocultar) grabación/ })

const GR02 = "Aún no hay grabaciones de esta clase."
const GR03 = "Cargando las grabaciones…"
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
const irARecursos = async () => {
  const enlace = await screen.findByRole("link", { name: "Ir a Recursos" }, ESPERA)
  fireEvent.click(enlace)
  await screen.findByRole("heading", { level: 2, name: "Grabaciones" }, ESPERA)
}
const recursosPedidos = (fetchMock: FetchMock) =>
  fetchMock.mock.calls
    .map(([entrada]) => new URL(String(entrada), "http://x").pathname)
    .filter((ruta) => ruta.endsWith("/recursos") || ruta.endsWith("/temas")).length

describe("VIVO-1G2B-06 · C1: el estado que lleva a «Grabaciones»", () => {
  it("VIVO-1G2B-06: vaHaciaGrabaciones solo es cierta para un objeto con seccion «grabaciones»; ESTADO_HACIA_GRABACIONES es { seccion: «grabaciones» }", () => {
    expect(ESTADO_HACIA_GRABACIONES).toEqual({ seccion: "grabaciones" })
    for (const estado of [null, undefined, {}, { seccion: "otra" }, "grabaciones", 3]) {
      expect(vaHaciaGrabaciones(estado), JSON.stringify(estado)).toBe(false)
    }
    expect(vaHaciaGrabaciones(ESTADO_HACIA_GRABACIONES)).toBe(true)
    expect(vaHaciaGrabaciones({ seccion: "grabaciones", otra: 1 })).toBe(true)
  })
})

describe("VIVO-1G2B-07 · C1: la llegada con «Ir a Recursos»", () => {
  it.each([
    ["estudiante", false],
    ["maestro", false],
    ["admin", false],
    ["maestro", true],
    ["admin", true],
  ] as const)(
    "VIVO-1G2B-07 (%s, archivada: %s): el foco va al h2 «Grabaciones»; el href no cambia y el estado de la navegación es ESTADO_HACIA_GRABACIONES",
    async (rol, archivada) => {
      const { estado } = crearServidor(rol)
      estado.archivada = archivada
      estado.falla = sinSesiones
      const { router } = await montar([EN_VIVO(rol)])
      const enlace = await screen.findByRole("link", { name: "Ir a Recursos" }, ESPERA)
      expect(enlace).toHaveAttribute("href", RECURSOS(rol))
      fireEvent.click(enlace)
      await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
      expect(router.state.location.state).toEqual(ESTADO_HACIA_GRABACIONES)
    },
  )

  it.each([
    ["cargando", "cargando"],
    ["con datos", "datos"],
    ["vacía", "vacia"],
    ["en error", "error"],
  ] as const)("VIVO-1G2B-07 (la lista %s): el foco va al h2 «Grabaciones»", async (_n, caso) => {
    const { estado } = crearServidor("maestro")
    const pendiente = retenida()
    if (caso === "vacia") estado.grabaciones[CLASE_ID] = []
    estado.falla = (llamada) => {
      const sesiones = sinSesiones(llamada)
      if (sesiones !== null) return sesiones
      if (!llamada.url.pathname.endsWith("/grabaciones")) return null
      if (caso === "cargando") return pendiente.promesa
      if (caso === "error") return errorJson(500, "ERROR_INTERNO", "x")
      return null
    }
    await montar([EN_VIVO("maestro")])
    await irARecursos()
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    if (caso === "cargando") expect(within(elBloque()).getByText(GR03)).toBeInTheDocument()
    if (caso === "datos") await filaLista("Grabación 1")
    if (caso === "vacia") await within(elBloque()).findByText(GR02, undefined, ESPERA)
    if (caso === "error") await within(elBloque()).findByText(GR04, undefined, ESPERA)
    expect(document.activeElement).toBe(elH2())
    expect(aviso.error).not.toHaveBeenCalled()
    pendiente.soltar(
      respuestaJson(200, {
        grabaciones: [],
        siguienteCursor: null,
        siguienteCursorGrabadaEn: null,
      }),
    )
  })
})

describe("VIVO-1G2B-08 · C1: atrás, adelante y recargar", () => {
  it("VIVO-1G2B-08 (a): atrás a «Clases en vivo» y adelante: el foco vuelve al h2", async () => {
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { router } = await montar([EN_VIVO("maestro")])
    await irARecursos()
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    await act(() => router.navigate(-1))
    await screen.findByRole("link", { name: "Ir a Recursos" }, ESPERA)
    await act(() => router.navigate(1))
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
  })

  it("VIVO-1G2B-08 (b): de Recursos a «Avisos» y atrás: el foco vuelve al h2", async () => {
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { router } = await montar([EN_VIVO("maestro")])
    await irARecursos()
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    fireEvent.click(seccion("Avisos"))
    await waitFor(() => expect(router.state.location.pathname).toBe(AVISOS("maestro")))
    await act(() => router.navigate(-1))
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    expect(router.state.location.state).toEqual(ESTADO_HACIA_GRABACIONES)
  })

  it("VIVO-1G2B-08 (c, recargar; N-01): un router nuevo cuyo historial empieza en esa entrada, con su estado, lleva el foco al h2; un remontaje sin navegar no lo vuelve a llevar", async () => {
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { rutas } = await import("@/app/router")
    const router = createMemoryRouter(rutas, {
      initialEntries: [{ pathname: RECURSOS("maestro"), state: ESTADO_HACIA_GRABACIONES }],
    })
    const cliente = nuevoCliente()
    render(
      <QueryClientProvider client={cliente}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    )
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    await filaLista("Grabación 1")
    botonDe("Grabación 1").focus()
    // Un remontaje sin navegar bajo la misma location: sin el detalle de la clase, ClaseLayout pinta
    // «Cargando» y Recursos se monta de nuevo cuando llega. La memoria ya tiene esta llegada.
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
    detalle.soltar(
      respuestaJson(200, {
        clase: {
          id: CLASE_ID,
          nombre: "Historia",
          descripcion: null,
          maestro: MAESTRO,
          maestros: [MAESTRO],
          archivadaEn: null,
        },
      }),
    )
    await filaLista("Grabación 1")
    await reposar()
    expect(document.activeElement).not.toBe(elH2())
  })
})

describe("VIVO-1G2B-09 · C1: sin estado, el foco no va a «Grabaciones»", () => {
  it("VIVO-1G2B-09 (a): pulsar «Recursos» estando ahí con el estado no lleva el foco al h2 y pide lo que pide la política de recarga (nada si todo está fresco)", async () => {
    const { estado, fetchMock } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { router } = await montar([EN_VIVO("maestro")])
    await irARecursos()
    await filaLista("Grabación 1")
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    botonDe("Grabación 1").focus()
    const grabaciones = listasPedidas(fetchMock).length
    const recursos = recursosPedidos(fetchMock)
    fireEvent.click(seccion("Recursos"))
    await waitFor(() => expect(router.state.location.state).toBeNull())
    await reposar(300)
    expect(document.activeElement).not.toBe(elH2())
    expect(listasPedidas(fetchMock)).toHaveLength(grabaciones)
    expect(recursosPedidos(fetchMock)).toBe(recursos)
  })

  it("VIVO-1G2B-09 (b): llegar a Recursos por la barra no mueve el foco al h2", async () => {
    crearServidor("maestro")
    await montar([AVISOS("maestro")])
    await screen.findByRole("list", { name: "Secciones de la clase" }, ESPERA)
    fireEvent.click(seccion("Recursos"))
    await filaLista("Grabación 1")
    await reposar()
    expect(document.activeElement).not.toBe(elH2())
  })

  it("VIVO-1G2B-09 (c): saltar a Recursos de otra clase no mueve el foco al h2", async () => {
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { router } = await montar([EN_VIVO("maestro")])
    await irARecursos()
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    await filaLista("Grabación 1")
    botonDe("Grabación 1").focus()
    await act(() => router.navigate(RECURSOS("maestro", OTRA_CLASE_ID)))
    await filaLista("Grabación 11")
    await reposar()
    expect(document.activeElement).not.toBe(elH2())
  })
})

const TEXTOS_DE_PRUEBA = { encabezado: "Encabezado de prueba", alternar: "Alternar" }

function PruebaDelGancho() {
  const encabezadoRef = useRef<HTMLHeadingElement>(null)
  useIrAGrabacionesAlLlegar(encabezadoRef)
  return (
    <h2 ref={encabezadoRef} tabIndex={-1}>
      {TEXTOS_DE_PRUEBA.encabezado}
    </h2>
  )
}

function MontajeDePrueba() {
  const [montado, setMontado] = useState(true)
  return (
    <>
      <button type="button" onClick={() => setMontado((actual) => !actual)}>
        {TEXTOS_DE_PRUEBA.alternar}
      </button>
      {montado && <PruebaDelGancho />}
    </>
  )
}

describe("VIVO-1G2B-10 · C1: la llegada no roba el foco", () => {
  it("VIVO-1G2B-10 (a): después de llegar y pulsar «Ver grabación», una recarga de las grabaciones o de los recursos no devuelve el foco al h2", async () => {
    const { estado } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { cliente } = await montar([EN_VIVO("maestro")])
    await irARecursos()
    await filaLista("Grabación 1")
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    const ver = botonDe("Grabación 1")
    ver.focus()
    fireEvent.click(ver)
    await waitFor(
      () => expect(laFila("Grabación 1").querySelector("iframe")).not.toBeNull(),
      ESPERA,
    )
    await act(() => cliente.invalidateQueries())
    await reposar(300)
    expect(document.activeElement).not.toBe(elH2())
    expect(document.activeElement).toBe(botonDe("Grabación 1"))
  })

  it("VIVO-1G2B-10 (b): un componente que monta dos veces el gancho bajo el mismo location: el segundo montaje no enfoca", async () => {
    const router = createMemoryRouter([{ path: "/prueba", element: <MontajeDePrueba /> }], {
      initialEntries: [{ pathname: "/prueba", state: ESTADO_HACIA_GRABACIONES }],
    })
    render(<RouterProvider router={router} />)
    const encabezado = await screen.findByRole("heading", { name: TEXTOS_DE_PRUEBA.encabezado })
    await waitFor(() => expect(document.activeElement).toBe(encabezado))
    const alternar = screen.getByRole("button", { name: TEXTOS_DE_PRUEBA.alternar })
    alternar.focus()
    fireEvent.click(alternar)
    fireEvent.click(alternar)
    await screen.findByRole("heading", { name: TEXTOS_DE_PRUEBA.encabezado })
    await reposar()
    expect(document.activeElement).toBe(alternar)
  })

  it("VIVO-1G2B-10 (c, N-03): bajo StrictMode, la llegada enfoca el h2 una sola vez; después de mover el foco, la segunda pasada no lo devuelve", async () => {
    const enfoques = vi.spyOn(HTMLElement.prototype, "focus")
    try {
      const router = createMemoryRouter([{ path: "/prueba", element: <MontajeDePrueba /> }], {
        initialEntries: [{ pathname: "/prueba", state: ESTADO_HACIA_GRABACIONES }],
      })
      render(
        <StrictMode>
          <RouterProvider router={router} />
        </StrictMode>,
      )
      const encabezado = await screen.findByRole("heading", { name: TEXTOS_DE_PRUEBA.encabezado })
      await waitFor(() => expect(document.activeElement).toBe(encabezado))
      const delEncabezado = () =>
        enfoques.mock.contexts.filter(
          (contexto) => (contexto as HTMLElement).textContent === TEXTOS_DE_PRUEBA.encabezado,
        ).length
      expect(delEncabezado()).toBe(1)
      const alternar = screen.getByRole("button", { name: TEXTOS_DE_PRUEBA.alternar })
      alternar.focus()
      await reposar()
      expect(document.activeElement).toBe(alternar)
      expect(delEncabezado()).toBe(1)
    } finally {
      enfoques.mockRestore()
    }
  })
})

describe("VIVO-1G2B-11 · C1: el estado nunca se limpia", () => {
  it("VIVO-1G2B-11: después de llegar, la location conserva su key, no hubo una navegación de reemplazo y Recursos no se recargó", async () => {
    const { estado, fetchMock } = crearServidor("maestro")
    estado.falla = sinSesiones
    const { router } = await montar([EN_VIVO("maestro")])
    const navegar = vi.spyOn(router, "navigate")
    await irARecursos()
    await filaLista("Grabación 1")
    await waitFor(() => expect(document.activeElement).toBe(elH2()), ESPERA)
    const llave = router.state.location.key
    const grabaciones = listasPedidas(fetchMock).length
    const recursos = recursosPedidos(fetchMock)
    await reposar(300)
    expect(router.state.location.key).toBe(llave)
    expect(router.state.historyAction).toBe("PUSH")
    expect(
      navegar.mock.calls.filter(
        ([, opciones]) => (opciones as { replace?: boolean } | undefined)?.replace === true,
      ),
    ).toHaveLength(0)
    expect(listasPedidas(fetchMock)).toHaveLength(grabaciones)
    expect(recursosPedidos(fetchMock)).toBe(recursos)
    expect(router.state.location.state).toEqual(ESTADO_HACIA_GRABACIONES)
  })
})
