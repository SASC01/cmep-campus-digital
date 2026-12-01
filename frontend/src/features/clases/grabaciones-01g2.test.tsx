// ENVIVO-01g2 (§E-01g2.1, §E-01g2.2, §E-01g2.6): «Grabaciones» al final de Recursos, con el router real
// (`rutas`) y un QueryClient con las opciones de app/providers.tsx: la estructura en las tres
// perspectivas (VIVO-1G2-01), sus estados (VIVO-1G2-02), «Ver más grabaciones» (VIVO-1G2-03) y el alumno
// restringido y el contexto del administrador (VIVO-1G2-19). Ninguna llama a la API ni al proveedor: la
// URL del reproductor es de un dominio reservado (.prueba).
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
const GR03 = "Cargando las grabaciones…"
const GR04 = "No pudimos cargar las grabaciones. Revisa tu conexión e inténtalo de nuevo."
const GR05 =
  "Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas."
const SIN_ACCESO = "No tienes acceso a esta clase."
const ARCHIVADA = "Esta clase está archivada: solo se puede consultar."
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

describe("VIVO-1G2-01 · la estructura del bloque", () => {
  it.each(["estudiante", "maestro", "admin"] as const)(
    "VIVO-1G2-01 (%s): después de los dos bloques de Recursos, en el orden del servidor, con el título en h3, la fecha y la duración (omitida sin duración), sin primary nueva",
    async (rol) => {
      crearServidor(rol)
      await montar([RECURSOS(rol)])
      const bloque = await bloqueListo()
      await within(bloque).findByRole("heading", { level: 3, name: "Grabación 1" }, ESPERA)
      const h2 = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)
      const aprendizaje = h2.indexOf("Recursos de aprendizaje")
      const docente = h2.indexOf("Recursos del docente")
      expect(aprendizaje).toBeGreaterThanOrEqual(0)
      expect(docente).toBeGreaterThan(aprendizaje)
      expect(h2.indexOf("Grabaciones")).toBeGreaterThan(docente)
      expect(titulosDeLasFilas()).toEqual(["Grabación 1", "Grabación 2", "Grabación 3"])
      const { textoDeFechaDeLaSesion } = await import("@/components/en-vivo/lib")
      expect(
        within(laFila("Grabación 1")).getByText(
          `Grabada el ${textoDeFechaDeLaSesion(grabadaEn(1))} · 1 hora 1 minuto`,
        ),
      ).toBeInTheDocument()
      expect(
        within(laFila("Grabación 2")).getByText(
          `Grabada el ${textoDeFechaDeLaSesion(grabadaEn(2))}`,
        ),
      ).toBeInTheDocument()
      expect(laFila("Grabación 2").textContent).not.toMatch(/minuto|hora /)
      expect(bloque.querySelector('[data-variant="primary"]')).toBeNull()
      expect(
        within(laFila("Grabación 1")).getByRole("button", { name: "Ver grabación Grabación 1" }),
      ).toBeInTheDocument()
    },
  )

  it.each(["maestro", "admin"] as const)(
    "VIVO-1G2-01 (%s, clase archivada): el bloque se ve igual y «Ver grabación» abre el reproductor",
    async (rol) => {
      const { estado } = crearServidor(rol)
      estado.archivada = true
      await montar([RECURSOS(rol)])
      await filaLista("Grabación 1")
      expect(titulosDeLasFilas()).toEqual(["Grabación 1", "Grabación 2", "Grabación 3"])
      fireEvent.click(botonDe("Grabación 1"))
      const iframe = await waitFor(() => {
        const elemento = laFila("Grabación 1").parentElement?.querySelector("iframe")
        if (elemento === null || elemento === undefined) throw new Error("sin iframe")
        return elemento
      }, ESPERA)
      expect(iframe.getAttribute("src")).toBe(urlDelReproductor(idGrabacion(1), 1))
    },
  )
})

describe("VIVO-1G2-02 · los estados del bloque", () => {
  it("VIVO-1G2-02 (cargando): GR-03 mientras llega la lista", async () => {
    const { estado } = crearServidor("maestro")
    const pendiente = retenida()
    estado.falla = ({ url }) => (url.pathname.endsWith("/grabaciones") ? pendiente.promesa : null)
    await montar([RECURSOS("maestro")])
    const bloque = await bloqueListo()
    expect(await within(bloque).findByText(GR03, undefined, ESPERA)).toBeInTheDocument()
    pendiente.soltar(
      respuestaJson(200, {
        grabaciones: [],
        siguienteCursor: null,
        siguienteCursorGrabadaEn: null,
      }),
    )
    expect(await within(bloque).findByText(GR02, undefined, ESPERA)).toBeInTheDocument()
  })

  it("VIVO-1G2-02 (vacío): GR-02", async () => {
    const { estado } = crearServidor("estudiante")
    estado.grabaciones[CLASE_ID] = []
    await montar([RECURSOS("estudiante")])
    expect(
      await within(await bloqueListo()).findByText(GR02, undefined, ESPERA),
    ).toBeInTheDocument()
  })

  it.each([
    ["500", () => errorJson(500, "ERROR_INTERNO", "Texto del servidor")],
    ["red", () => sinRed()],
  ] as const)(
    "VIVO-1G2-02 (primera carga, %s): GR-04 en el bloque, sin role=alert ni aviso, y el resto de Recursos sigue",
    async (_n, falla) => {
      const { estado } = crearServidor("maestro")
      estado.falla = ({ url }) => (url.pathname.endsWith("/grabaciones") ? falla() : null)
      await montar([RECURSOS("maestro")])
      const bloque = await bloqueListo()
      const nota = await within(bloque).findByText(GR04, undefined, ESPERA)
      expect(nota.closest('[role="alert"]')).toBeNull()
      expect(within(bloque).queryAllByRole("alert")).toHaveLength(0)
      expect(aviso.error).not.toHaveBeenCalled()
      expect(
        screen.getByRole("heading", { level: 2, name: "Recursos de aprendizaje" }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole("heading", { level: 2, name: "Recursos del docente" }),
      ).toBeInTheDocument()
    },
  )

  it.each([
    ["403 SIN_ACCESO_A_LA_CLASE", () => errorJson(403, "SIN_ACCESO_A_LA_CLASE", "Otro texto.")],
    [
      "VALIDACION de claseId",
      () => errorJson(400, "VALIDACION", "claseId: debe ser un identificador válido"),
    ],
  ] as const)(
    "VIVO-1G2-02 (primera carga, %s): «No tienes acceso a esta clase.»",
    async (_n, falla) => {
      const { estado } = crearServidor("maestro")
      estado.falla = ({ url }) => (url.pathname.endsWith("/grabaciones") ? falla() : null)
      await montar([RECURSOS("maestro")])
      expect(
        await within(await bloqueListo()).findByText(SIN_ACCESO, undefined, ESPERA),
      ).toBeInTheDocument()
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("VIVO-1G2-02 (primera carga, 409 CLASE_ARCHIVADA, alumno): el texto de la clase archivada", async () => {
    const { estado } = crearServidor("estudiante")
    estado.falla = ({ url }) =>
      url.pathname.endsWith("/grabaciones") ? errorJson(409, "CLASE_ARCHIVADA", ARCHIVADA) : null
    await montar([RECURSOS("estudiante")])
    expect(
      await within(await bloqueListo()).findByText(ARCHIVADA, undefined, ESPERA),
    ).toBeInTheDocument()
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1G2-02 (primera carga, un código que redirige): ni nota ni aviso", async () => {
    const { estado } = crearServidor("maestro")
    estado.falla = ({ url }) =>
      url.pathname.endsWith("/grabaciones")
        ? errorJson(403, "CAMBIO_DE_CONTRASENA_REQUERIDO", "Cambia tu contraseña.")
        : null
    await montar([RECURSOS("maestro")])
    const bloque = await bloqueListo()
    await waitFor(() => expect(navegacion.irA).toHaveBeenCalled(), ESPERA)
    await reposar()
    expect(within(bloque).queryByText(GR04)).toBeNull()
    expect(within(bloque).queryByText(SIN_ACCESO)).toBeNull()
    expect(within(bloque).queryByText(/Cambia tu contraseña/)).toBeNull()
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1G2-02 (con filas, un código que redirige): las filas siguen, sin aviso ni foco movido", async () => {
    const { estado } = crearServidor("maestro")
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    botonDe("Grabación 2").focus()
    estado.falla = ({ url }) =>
      url.pathname.endsWith("/grabaciones")
        ? errorJson(403, "CAMBIO_DE_CONTRASENA_REQUERIDO", "x")
        : null
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones"] }))
    await waitFor(() => expect(navegacion.irA).toHaveBeenCalled(), ESPERA)
    await reposar()
    expect(titulosDeLasFilas()).toEqual(["Grabación 1", "Grabación 2", "Grabación 3"])
    expect(document.activeElement).toBe(botonDe("Grabación 2"))
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it.each([
    ["red", () => sinRed()],
    ["500", () => errorJson(500, "ERROR_INTERNO", "x")],
  ] as const)(
    "VIVO-1G2-02 (con filas, recarga fallida por %s): las filas siguen y un aviso con el id de Recursos",
    async (_n, falla) => {
      const { estado } = crearServidor("maestro")
      const { cliente } = await montar([RECURSOS("maestro")])
      await filaLista("Grabación 1")
      estado.falla = ({ url }) => (url.pathname.endsWith("/grabaciones") ? falla() : null)
      await act(() =>
        cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones"] }).catch(() => undefined),
      )
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
      expect(aviso.error).toHaveBeenCalledWith(RECARGA_FALLIDA, { id: ID_DEL_AVISO })
      expect(titulosDeLasFilas()).toEqual(["Grabación 1", "Grabación 2", "Grabación 3"])
      expect(within(elBloque()).queryByText(GR04)).toBeNull()
    },
  )

  it("VIVO-1G2-02 (con filas, SIN_ACCESO): la nota en lugar de las filas, sin aviso", async () => {
    const { estado } = crearServidor("maestro")
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    estado.falla = ({ url }) =>
      url.pathname.endsWith("/grabaciones")
        ? errorJson(403, "SIN_ACCESO_A_LA_CLASE", "No tienes acceso a esta clase.")
        : null
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones"] }))
    expect(await within(elBloque()).findByText(SIN_ACCESO, undefined, ESPERA)).toBeInTheDocument()
    expect(titulosDeLasFilas()).toEqual([])
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1G2-02 (con filas, VALIDACION de limite, observación (ii)): GR-04 en lugar de las filas y ningún aviso", async () => {
    const { estado } = crearServidor("maestro")
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 1")
    estado.falla = ({ url }) =>
      url.pathname.endsWith("/grabaciones")
        ? errorJson(400, "VALIDACION", "limite: no es válido")
        : null
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones"] }))
    expect(await within(elBloque()).findByText(GR04, undefined, ESPERA)).toBeInTheDocument()
    expect(titulosDeLasFilas()).toEqual([])
    await reposar(300)
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("VIVO-1G2-03 · «Ver más grabaciones»", () => {
  const veinticinco = (estado: Estado) => {
    estado.grabaciones[CLASE_ID] = Array.from({ length: 25 }, (_, i) => grabacion(i + 1))
  }

  it("VIVO-1G2-03 (a): pide con cursor y cursorGrabadaEn de la última página y limite=20; une las filas y lleva el foco a la primera nueva", async () => {
    const { estado, fetchMock } = crearServidor("maestro")
    veinticinco(estado)
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 20")
    expect(titulosDeLasFilas()).toHaveLength(20)
    const verMas = within(elBloque()).getByRole("button", { name: "Ver más grabaciones" })
    verMas.focus()
    fireEvent.click(verMas)
    await within(elBloque()).findByRole("heading", { level: 3, name: "Grabación 25" }, ESPERA)
    const pedida = listasPedidas(fetchMock).at(-1)
    expect(pedida?.searchParams.get("cursor")).toBe(idGrabacion(20))
    expect(pedida?.searchParams.get("cursorGrabadaEn")).toBe(grabadaEn(20))
    expect(pedida?.searchParams.get("limite")).toBe("20")
    expect(titulosDeLasFilas()).toHaveLength(25)
    await waitFor(() => expect(document.activeElement).toBe(laFila("Grabación 21")))
    expect(within(elBloque()).queryByRole("button", { name: "Ver más grabaciones" })).toBeNull()
  })

  it("VIVO-1G2-03 (b): una fila repetida entre páginas aparece una vez (la primera)", async () => {
    const { estado } = crearServidor("maestro")
    veinticinco(estado)
    const filas = estado.grabaciones[CLASE_ID] ?? []
    estado.falla = ({ url }) => {
      if (!url.pathname.endsWith("/grabaciones") || url.searchParams.get("cursor") === null) {
        return null
      }
      return respuestaJson(200, {
        grabaciones: [filas[19], ...filas.slice(20)].map((fila) => ({
          ...fila,
          titulo: fila?.id === idGrabacion(20) ? "Repetida" : fila?.titulo,
          provisional: true,
          descargable: false,
        })),
        siguienteCursor: null,
        siguienteCursorGrabadaEn: null,
      })
    }
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 20")
    fireEvent.click(within(elBloque()).getByRole("button", { name: "Ver más grabaciones" }))
    await within(elBloque()).findByRole("heading", { level: 3, name: "Grabación 25" }, ESPERA)
    expect(titulosDeLasFilas()).toHaveLength(25)
    expect(titulosDeLasFilas().filter((titulo) => titulo === "Grabación 20")).toHaveLength(1)
    expect(within(elBloque()).queryByText("Repetida")).toBeNull()
  })

  it("VIVO-1G2-03 (c): en espera mientras la lista se recarga; doble clic ⇒ una petición", async () => {
    const { estado, fetchMock } = crearServidor("maestro")
    veinticinco(estado)
    const { cliente } = await montar([RECURSOS("maestro")])
    await filaLista("Grabación 20")
    const pendiente = retenida()
    estado.falla = ({ url }) =>
      url.pathname.endsWith("/grabaciones") && url.searchParams.get("cursor") === null
        ? pendiente.promesa
        : null
    act(() => {
      void cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones"] })
    })
    const verMas = within(elBloque()).getByRole("button", { name: "Ver más grabaciones" })
    await waitFor(() => expect(verMas).toHaveAttribute("aria-busy", "true"))
    estado.falla = () => null
    pendiente.soltar(
      respuestaJson(200, {
        grabaciones: (estado.grabaciones[CLASE_ID] ?? [])
          .slice(0, 20)
          .map((fila) => ({ ...fila, provisional: true, descargable: false })),
        siguienteCursor: idGrabacion(20),
        siguienteCursorGrabadaEn: grabadaEn(20),
      }),
    )
    await waitFor(() => expect(verMas).not.toHaveAttribute("aria-busy", "true"), ESPERA)
    const antes = listasPedidas(fetchMock).filter((url) => url.searchParams.has("cursor")).length
    fireEvent.click(verMas)
    fireEvent.click(verMas)
    await within(elBloque()).findByRole("heading", { level: 3, name: "Grabación 25" }, ESPERA)
    await reposar()
    expect(listasPedidas(fetchMock).filter((url) => url.searchParams.has("cursor"))).toHaveLength(
      antes + 1,
    )
  })

  it("VIVO-1G2-03 (d): un fallo por red: las filas siguen, un aviso y el botón a la vista para repetir", async () => {
    const { estado } = crearServidor("maestro")
    veinticinco(estado)
    await montar([RECURSOS("maestro")])
    await filaLista("Grabación 20")
    estado.falla = ({ url }) =>
      url.pathname.endsWith("/grabaciones") && url.searchParams.has("cursor") ? sinRed() : null
    fireEvent.click(within(elBloque()).getByRole("button", { name: "Ver más grabaciones" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
    expect(aviso.error).toHaveBeenCalledWith(RECARGA_FALLIDA, { id: ID_DEL_AVISO })
    expect(titulosDeLasFilas()).toHaveLength(20)
    const verMas = within(elBloque()).getByRole("button", { name: "Ver más grabaciones" })
    await waitFor(() => expect(verMas).not.toHaveAttribute("aria-busy", "true"), ESPERA)
    estado.falla = () => null
    fireEvent.click(verMas)
    await within(elBloque()).findByRole("heading", { level: 3, name: "Grabación 25" }, ESPERA)
  })

  it.each([
    [
      "cursor",
      (estado: Estado) => {
        estado.grabaciones[CLASE_ID] = (estado.grabaciones[CLASE_ID] ?? []).filter(
          (fila) => fila.id !== idGrabacion(20),
        )
      },
    ],
    [
      "cursorGrabadaEn",
      (estado: Estado) => {
        const fila = (estado.grabaciones[CLASE_ID] ?? []).find((f) => f.id === idGrabacion(20))
        if (fila !== undefined) fila.grabadaEn = "2026-01-01T00:00:00.000Z"
      },
    ],
  ] as const)(
    "VIVO-1G2-03 (e, %s vencido): GR-05 en lugar de la lista, sin «Ver más»",
    async (_n, vencer) => {
      const { estado } = crearServidor("maestro")
      veinticinco(estado)
      await montar([RECURSOS("maestro")])
      await filaLista("Grabación 20")
      vencer(estado)
      fireEvent.click(within(elBloque()).getByRole("button", { name: "Ver más grabaciones" }))
      expect(await within(elBloque()).findByText(GR05, undefined, ESPERA)).toBeInTheDocument()
      expect(titulosDeLasFilas()).toEqual([])
      expect(within(elBloque()).queryByRole("button", { name: "Ver más grabaciones" })).toBeNull()
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )
})

describe("VIVO-1G2-19 · el alumno restringido y el contexto del administrador", () => {
  it("VIVO-1G2-19 (a): 403 ACCESO_RESTRINGIDO en la ruta 13: ni nota ni aviso; apiClient lleva a la pantalla de acceso restringido", async () => {
    const { estado } = crearServidor("estudiante")
    estado.falla = ({ url }) =>
      url.pathname.endsWith("/grabaciones")
        ? errorJson(403, "ACCESO_RESTRINGIDO", "Tu acceso está restringido.")
        : null
    await montar([RECURSOS("estudiante")])
    await waitFor(() => expect(navegacion.irA).toHaveBeenCalledWith("/acceso-restringido"), ESPERA)
    await reposar()
    const bloque = elBloque()
    expect(within(bloque).queryByText(GR04)).toBeNull()
    expect(within(bloque).queryByText(/restringido/)).toBeNull()
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1G2-19 (b): en /admin/clases/:id/recursos cada control y encabezado del bloque (también el iframe y el enlace) queda dentro del contexto opaco y denso", async () => {
    crearServidor("admin")
    await montar([RECURSOS("admin")])
    await filaLista("Grabación 1")
    fireEvent.click(botonDe("Grabación 1"))
    await waitFor(() => expect(elBloque().querySelector("iframe")).not.toBeNull(), ESPERA)
    const bloque = elBloque()
    const elementos = [
      screen.getByRole("heading", { level: 2, name: "Grabaciones" }),
      ...within(bloque).getAllByRole("heading", { level: 3 }),
      ...within(bloque).getAllByRole("button"),
      ...within(bloque).getAllByRole("link"),
      bloque.querySelector("iframe"),
    ]
    expect(elementos.length).toBeGreaterThan(5)
    for (const elemento of elementos) {
      expect(elemento?.closest('[data-material="opaco"]')).not.toBeNull()
      expect(elemento?.closest('[data-densidad="densa"]')).not.toBeNull()
    }
  })
})
