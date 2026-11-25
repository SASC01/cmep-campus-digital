// ENVIVO-01f (§E6.B.4, §E6.B.5): las filas de la página «Clases en vivo» con el router real (`rutas`) y el
// QueryClient de app/providers.tsx: los conflictos al guardar y al cancelar (VIVO-1F11 y 1F12), cancelar
// con su foco (1F13), la clase archivada (1F14), el doble clic en «Sí, cancelar clase» e «Iniciar»
// (1F15), la vista desmontada (1F16) y la unión de páginas al programar (1F19).
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

// ---------- El servidor doble de «Clases en vivo» (rutas 1 a 5 de 01b) y del marco de la clase ----------

type Rol = "estudiante" | "maestro" | "admin"
type Momento = "proximas" | "pasadas"

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const OTRA_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d02"
const BASES: Record<Rol, string> = {
  estudiante: "/estudiante/clases",
  maestro: "/maestro/clases",
  admin: "/admin/clases",
}
const MAESTRO = { id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }
const URL_DEL_AULA = "https://aula.ejemplo.mx/bigbluebutton/api/join?checksum=FIRMA-SECRETA-01F"
const ESPERA = { timeout: 5000 }
// Martes 1 de diciembre de 2026, 10:00 en la hora local (reloj fijo, que avanza con el tiempo real).
const AHORA = new Date(2026, 11, 1, 10, 0)
const ARCHIVADA_EN = "2026-11-20T15:00:00.000Z"

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const errorJson = (estado: number, codigo: string, mensaje: string) =>
  respuestaJson(estado, { error: { codigo, mensaje } })
const sinRed = () => Promise.reject(new TypeError("Failed to fetch"))

// Retiene una respuesta hasta que la prueba la suelta.
const retenida = () => {
  let soltar: (respuesta: Response | Promise<Response>) => void = () => undefined
  const promesa = new Promise<Response>((resolver) => {
    soltar = resolver
  })
  return { promesa, soltar: (respuesta: Response | Promise<Response>) => soltar(respuesta) }
}

interface SesionDoble {
  id: string
  titulo: string
  inicio: string
  duracionMinutos: number
  abierta: boolean
  version: number
}

const idSesion = (n: number) => `5a5b3c4d-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`
const hoyALas = (hora: number, minuto = 0) => new Date(2026, 11, 1, hora, minuto).toISOString()
const enDias = (dias: number, hora = 18) => new Date(2026, 11, 1 + dias, hora, 0).toISOString()
const sesion = (n: number, inicio: string, extra: Partial<SesionDoble> = {}): SesionDoble => ({
  id: idSesion(n),
  titulo: `Clase ${String(n)}`,
  inicio,
  duracionMinutos: 60,
  abierta: false,
  version: 0,
  ...extra,
})

interface DeLaClase {
  nombre: string
  archivada: boolean
  proximas: SesionDoble[]
  pasadas: SesionDoble[]
}

interface Llamada {
  metodo: string
  url: URL
  cuerpo: unknown
}

const ordenar = (filas: SesionDoble[], momento: Momento) =>
  filas.sort((a, b) =>
    momento === "proximas" ? a.inicio.localeCompare(b.inicio) : b.inicio.localeCompare(a.inicio),
  )

const crearServidor = (rol: Rol) => {
  const estado = {
    clases: {
      [CLASE_ID]: {
        nombre: "Historia",
        archivada: false,
        proximas: [sesion(1, hoyALas(18)), sesion(2, enDias(1))],
        pasadas: [sesion(3, enDias(-1), { abierta: true }), sesion(4, enDias(-2))],
      },
      [OTRA_ID]: {
        nombre: "Química",
        archivada: false,
        proximas: [sesion(11, enDias(2), { titulo: "Química en vivo" })],
        pasadas: [],
      },
    } as Record<string, DeLaClase>,
    // Respuesta propia para una petición (null: la de siempre).
    falla: (() => null) as (llamada: Llamada) => Response | Promise<Response> | null,
    // Filas que el servidor repite al inicio de la página siguiente (para la unión sin repetidas).
    repetirEnLaSiguiente: false,
    inesperadas: [] as string[],
    siguiente: 100,
  }
  const vista = (s: SesionDoble) =>
    rol === "estudiante"
      ? {
          id: s.id,
          titulo: s.titulo,
          inicio: s.inicio,
          duracionMinutos: s.duracionMinutos,
          abierta: s.abierta,
          puedeGestionar: false,
          puedeIniciar: false,
        }
      : { ...s, puedeGestionar: !s.abierta, puedeIniciar: true }
  const buscar = (clase: DeLaClase, id: string) => {
    for (const momento of ["proximas", "pasadas"] as const) {
      const fila = clase[momento].find((s) => s.id === id)
      if (fila !== undefined) return { fila, momento }
    }
    return null
  }
  const noEncontrada = () =>
    errorJson(404, "SESION_NO_ENCONTRADA", "Esa clase en vivo ya no existe.")
  const fetchMock = vi.fn<typeof fetch>(async (entrada, init) => {
    const url = new URL(String(entrada), "http://x")
    const metodo = init?.method ?? "GET"
    const cuerpo = typeof init?.body === "string" ? (JSON.parse(init.body) as unknown) : undefined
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
    const propia = estado.falla({ metodo, url, cuerpo })
    if (propia !== null) return propia
    if (url.pathname === "/api/clases/inscritas" || url.pathname === "/api/clases/impartidas") {
      return respuestaJson(200, { clases: [], total: 0, siguienteCursor: null })
    }
    const deLaClase = /^\/api\/clases\/([^/]+)(\/.*)?$/.exec(url.pathname)
    const clase = deLaClase === null ? undefined : estado.clases[deLaClase[1] ?? ""]
    if (deLaClase === null || clase === undefined) {
      estado.inesperadas.push(`${metodo} ${url.pathname}${url.search}`)
      return errorJson(500, "ERROR_INTERNO", "no esperada")
    }
    const claseId = deLaClase[1] ?? ""
    const resto = deLaClase[2] ?? ""
    if (resto === "" && metodo === "GET") {
      return respuestaJson(200, {
        clase: {
          id: claseId,
          nombre: clase.nombre,
          descripcion: null,
          maestro: MAESTRO,
          maestros: [MAESTRO],
          archivadaEn: clase.archivada ? ARCHIVADA_EN : null,
        },
      })
    }
    if (resto === "/codigo") return respuestaJson(200, { codigo: "ABCDEFG" })
    if (resto === "/publicaciones" && metodo === "GET") {
      return respuestaJson(200, { publicaciones: [], siguienteCursor: null })
    }
    if (resto === "/sesiones-en-vivo" && metodo === "GET") {
      const momento = url.searchParams.get("momento") as Momento
      const filas = clase[momento]
      const limite = Number(url.searchParams.get("limite") ?? "20")
      const cursor = url.searchParams.get("cursor")
      let inicio = 0
      if (cursor !== null) {
        const indice = filas.findIndex((fila) => fila.id === cursor)
        if (indice === -1) return errorJson(400, "VALIDACION", "cursor: no es válido")
        inicio = indice + 1
      }
      const pagina = filas.slice(inicio, inicio + limite)
      const repetida = cursor !== null && estado.repetirEnLaSiguiente ? filas.slice(0, 1) : []
      const ultima = pagina.at(-1)
      const hay = filas.length > inicio + limite && ultima !== undefined
      return respuestaJson(200, {
        sesiones: [...repetida, ...pagina].map(vista),
        siguienteCursor: hay ? ultima.id : null,
        siguienteCursorInicio: hay ? ultima.inicio : null,
      })
    }
    if (resto === "/sesiones-en-vivo" && metodo === "POST") {
      if (clase.archivada) {
        return errorJson(
          409,
          "CLASE_ARCHIVADA",
          "Esta clase está archivada: solo se puede consultar.",
        )
      }
      const datos = cuerpo as { titulo: string; inicio: string | null; duracionMinutos: number }
      estado.siguiente += 1
      const nueva = sesion(estado.siguiente, datos.inicio ?? new Date().toISOString(), {
        titulo: datos.titulo,
        duracionMinutos: datos.duracionMinutos,
      })
      clase.proximas.push(nueva)
      ordenar(clase.proximas, "proximas")
      return respuestaJson(201, { sesion: vista(nueva) })
    }
    const deLaSesion = /^\/sesiones-en-vivo\/([^/]+)(\/entrada)?$/.exec(resto)
    if (deLaSesion !== null) {
      const encontrada = buscar(clase, deLaSesion[1] ?? "")
      if (encontrada === null) return noEncontrada()
      const { fila, momento } = encontrada
      if (deLaSesion[2] === "/entrada" && metodo === "POST") {
        if (rol === "estudiante" && !fila.abierta) {
          return errorJson(
            409,
            "CLASE_EN_VIVO_NO_INICIADA",
            "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.",
          )
        }
        if (rol !== "estudiante") fila.abierta = true
        return respuestaJson(200, { url: URL_DEL_AULA })
      }
      if (fila.abierta) {
        return errorJson(
          409,
          "SESION_YA_INICIADA",
          "Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.",
        )
      }
      if (metodo === "DELETE") {
        clase[momento] = clase[momento].filter((s) => s.id !== fila.id)
        return new Response(null, { status: 204 })
      }
      if (metodo === "PUT") {
        const datos = cuerpo as {
          titulo: string
          inicio: string
          duracionMinutos: number
          version: number
        }
        if (datos.version !== fila.version) {
          return errorJson(
            409,
            "SESION_MODIFICADA",
            "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.",
          )
        }
        fila.titulo = datos.titulo
        fila.inicio = datos.inicio
        fila.duracionMinutos = datos.duracionMinutos
        fila.version += 1
        ordenar(clase[momento], momento)
        return respuestaJson(200, { sesion: vista(fila) })
      }
    }
    estado.inesperadas.push(`${metodo} ${url.pathname}${url.search}`)
    return errorJson(500, "ERROR_INTERNO", "no esperada")
  })
  vi.stubGlobal("fetch", fetchMock)
  return { estado, fetchMock }
}

type FetchMock = ReturnType<typeof crearServidor>["fetchMock"]

const llamadasDe = (fetchMock: FetchMock, metodo: string, final: string) =>
  fetchMock.mock.calls
    .filter(([, init]) => (init?.method ?? "GET") === metodo)
    .map(([entrada, init]) => ({
      url: new URL(String(entrada), "http://x"),
      cuerpo: typeof init?.body === "string" ? (JSON.parse(init.body) as unknown) : undefined,
    }))
    .filter(({ url }) => url.pathname.endsWith(final))

const listasPedidas = (fetchMock: FetchMock, momento: Momento, claseId = CLASE_ID) =>
  llamadasDe(fetchMock, "GET", `/api/clases/${claseId}/sesiones-en-vivo`).filter(
    ({ url }) => url.searchParams.get("momento") === momento,
  )

const nuevoCliente = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
  })

const EN_VIVO = (rol: Rol, claseId = CLASE_ID) => `${BASES[rol]}/${claseId}/en-vivo`
const AVISOS = (rol: Rol, claseId = CLASE_ID) => `${BASES[rol]}/${claseId}`

const montar = async (entradas: string[], cliente?: QueryClient) => {
  const { rutas } = await import("@/app/router")
  const router = createMemoryRouter(rutas, { initialEntries: entradas })
  const arbol = <RouterProvider router={router} />
  const vista = render(
    cliente === undefined ? (
      <Providers>{arbol}</Providers>
    ) : (
      <QueryClientProvider client={cliente}>{arbol}</QueryClientProvider>
    ),
  )
  return { router, vista }
}

const reposar = (ms = 150) => act(() => new Promise((resolver) => setTimeout(resolver, ms)))

const esperarPagina = () =>
  screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)

const listaDe = (nombre: "Próximas" | "Anteriores") => {
  const encabezado = screen.getByRole("heading", { level: 3, name: nombre })
  const seccion = encabezado.closest("section")
  if (seccion === null) throw new Error(`Precondición: la lista «${nombre}»`)
  return seccion
}

const filaDe = async (titulo: string) => {
  const encabezado = await screen.findByRole("heading", { level: 4, name: titulo }, ESPERA)
  const fila = encabezado.closest("li")
  if (fila === null) throw new Error(`Precondición: la fila «${titulo}»`)
  return fila
}

interface Pestana {
  opener: unknown
  location: { replace: ReturnType<typeof vi.fn> }
  close: ReturnType<typeof vi.fn>
}

let pestana: Pestana
let abrir: ReturnType<typeof vi.fn>

beforeAll(async () => {
  await import("@/app/router")
}, 60_000)

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], shouldAdvanceTime: true, now: AHORA })
  aviso.mockClear()
  aviso.success.mockClear()
  aviso.error.mockClear()
  vi.mocked(irA).mockClear()
  pestana = { opener: { soyLaPlataforma: true }, location: { replace: vi.fn() }, close: vi.fn() }
  abrir = vi.fn(() => pestana)
  vi.stubGlobal("open", abrir)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

const T26 = "Clase en vivo cancelada."
const T28 = "No pudimos cancelar la clase en vivo. Inténtalo de nuevo."
const T33 = "Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar."
const T35 = "Esa clase en vivo ya no existe."
const T36 = "Esta clase está archivada: solo se puede consultar."
const FUTURA = "2026-12-03T17:30"

const montarComo = async (
  rol: Rol,
  preparar?: (estado: ReturnType<typeof crearServidor>["estado"]) => void,
  cliente?: QueryClient,
) => {
  const servidor = crearServidor(rol)
  preparar?.(servidor.estado)
  const montaje = await montar([EN_VIVO(rol)], cliente)
  await esperarPagina()
  await screen.findAllByRole("heading", { level: 4 }, ESPERA)
  return { ...servidor, ...montaje }
}

const clase = (estado: ReturnType<typeof crearServidor>["estado"]) => {
  const encontrada = estado.clases[CLASE_ID]
  if (encontrada === undefined) throw new Error("Precondición: la clase")
  return encontrada
}

const sesionDelServidor = (estado: ReturnType<typeof crearServidor>["estado"], n: number) => {
  const de = clase(estado)
  const encontrada = [...de.proximas, ...de.pasadas].find((s) => s.id === idSesion(n))
  if (encontrada === undefined) throw new Error(`Precondición: la clase en vivo ${String(n)}`)
  return encontrada
}

const quitarDelServidor = (estado: ReturnType<typeof crearServidor>["estado"], n: number) => {
  const de = clase(estado)
  de.proximas = de.proximas.filter((s) => s.id !== idSesion(n))
  de.pasadas = de.pasadas.filter((s) => s.id !== idSesion(n))
}

const abrirEdicion = async (titulo: string) => {
  const fila = await filaDe(titulo)
  fireEvent.click(within(fila).getByRole("button", { name: `Editar ${titulo}` }))
  const formulario = fila.querySelector("form")
  if (formulario === null) throw new Error("Precondición: el formulario de edición")
  return { fila, formulario }
}

const abrirConfirmacion = async (titulo: string) => {
  const fila = await filaDe(titulo)
  fireEvent.click(within(fila).getByRole("button", { name: `Cancelar clase ${titulo}` }))
  return fila
}

const pedidasDelDetalle = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "GET", `/api/clases/${CLASE_ID}`).filter(
    ({ url }) => url.pathname === `/api/clases/${CLASE_ID}`,
  )

const borrados = (fetchMock: FetchMock) =>
  fetchMock.mock.calls.filter(([, init]) => init?.method === "DELETE")

const entradasPedidas = (fetchMock: FetchMock) => llamadasDe(fetchMock, "POST", "/entrada")

describe("VIVO-1F11 · 409 SESION_YA_INICIADA al guardar y al cancelar", () => {
  it("VIVO-1F11 (guardar): un aviso T-33, la lista se pide, el formulario se cierra y el foco va a «Iniciar» de la fila", async () => {
    const { estado, fetchMock } = await montarComo("maestro")
    const { fila, formulario } = await abrirEdicion("Clase 2")
    sesionDelServidor(estado, 2).abierta = true
    const antes = listasPedidas(fetchMock, "proximas").length
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    expect(aviso.error).toHaveBeenCalledWith(T33)
    await waitFor(() => expect(fila.querySelector("form")).toBeNull())
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(fila).getByRole("button", { name: "Iniciar Clase 2" }),
      ),
    )
    await waitFor(() => expect(within(fila).queryByRole("button", { name: /^Editar/ })).toBeNull())
    expect(listasPedidas(fetchMock, "proximas").length).toBeGreaterThan(antes)
    expect(document.activeElement).toBe(
      within(fila).getByRole("button", { name: "Iniciar Clase 2" }),
    )
    expect(aviso.error).toHaveBeenCalledTimes(1)
  })

  it("VIVO-1F11 (cancelar): un aviso T-33, la lista se pide, la confirmación se cierra y el foco va a «Iniciar» de la fila", async () => {
    const { estado, fetchMock } = await montarComo("maestro")
    const fila = await abrirConfirmacion("Clase 2")
    sesionDelServidor(estado, 2).abierta = true
    const antes = listasPedidas(fetchMock, "proximas").length
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    expect(aviso.error).toHaveBeenCalledWith(T33)
    await waitFor(() =>
      expect(within(fila).queryByRole("button", { name: "Sí, cancelar clase" })).toBeNull(),
    )
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(fila).getByRole("button", { name: "Iniciar Clase 2" }),
      ),
    )
    await waitFor(() => expect(listasPedidas(fetchMock, "proximas").length).toBeGreaterThan(antes))
    expect(aviso.error).toHaveBeenCalledTimes(1)
  })
})

describe("VIVO-1F12 · 404 SESION_NO_ENCONTRADA al guardar, cancelar, entrar e iniciar", () => {
  it("VIVO-1F12 (guardar): un aviso T-35, la fila sale y el foco va a «Editar» de la vecina", async () => {
    const { estado } = await montarComo("maestro")
    const { formulario } = await abrirEdicion("Clase 2")
    quitarDelServidor(estado, 2)
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(T35))
    await waitFor(() =>
      expect(screen.queryByRole("heading", { level: 4, name: "Clase 2" })).toBeNull(),
    )
    const vecina = await filaDe("Clase 1")
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(vecina).getByRole("button", { name: "Editar Clase 1" }),
      ),
    )
    expect(aviso.error).toHaveBeenCalledTimes(1)
  })

  it("VIVO-1F12 (cancelar): un aviso T-35, la fila sale y el foco va a «Cancelar clase» de la vecina", async () => {
    const { estado } = await montarComo("maestro")
    const fila = await abrirConfirmacion("Clase 1")
    quitarDelServidor(estado, 1)
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(T35))
    const vecina = await filaDe("Clase 2")
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(vecina).getByRole("button", { name: "Cancelar clase Clase 2" }),
      ),
    )
    expect(screen.queryByRole("heading", { level: 4, name: "Clase 1" })).toBeNull()
    expect(aviso.error).toHaveBeenCalledTimes(1)
  })

  it.each([
    ["estudiante", "Entrar a Clase 1", "Entrar a Clase 2"],
    ["maestro", "Iniciar Clase 1", "Iniciar Clase 2"],
  ] as const)(
    "VIVO-1F12 (entrar, %s): un aviso T-35, la pestaña se cierra, la fila sale y el foco va al mismo control de la vecina",
    async (rol, control, vecino) => {
      const { estado } = await montarComo(rol)
      const fila = await filaDe("Clase 1")
      quitarDelServidor(estado, 1)
      const boton = within(fila).getByRole("button", { name: control })
      boton.focus()
      fireEvent.click(boton)
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(T35))
      expect(pestana.close).toHaveBeenCalledTimes(1)
      await waitFor(() =>
        expect(screen.queryByRole("heading", { level: 4, name: "Clase 1" })).toBeNull(),
      )
      await waitFor(() =>
        expect(document.activeElement).toBe(screen.getByRole("button", { name: vecino })),
      )
      expect(aviso.error).toHaveBeenCalledTimes(1)
    },
  )

  it("VIVO-1F12 (sin vecinas): con una sola fila, el foco va al h3 de su lista", async () => {
    const { estado } = await montarComo("maestro", (inicial) => {
      clase(inicial).proximas = [sesion(1, enDias(1))]
    })
    const fila = await abrirConfirmacion("Clase 1")
    quitarDelServidor(estado, 1)
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(T35))
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("heading", { level: 3, name: "Próximas" }),
      ),
    )
  })
})

describe("VIVO-1F13 · Cancelar clase", () => {
  it("VIVO-1F13 (a): la confirmación dice T-23 y lleva el foco a «No cancelar»; «No cancelar» devuelve el foco a «Cancelar clase» sin pedir nada", async () => {
    const { fetchMock } = await montarComo("maestro")
    const fila = await abrirConfirmacion("Clase 2")
    expect(
      within(fila).getByText("Nadie podrá entrar a esta clase en vivo y saldrá de la lista."),
    ).toBeInTheDocument()
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(fila).getByRole("button", { name: "No cancelar" }),
      ),
    )
    expect(within(fila).getByRole("button", { name: "Sí, cancelar clase" })).toHaveAttribute(
      "data-variant",
      "destructive",
    )
    fireEvent.click(within(fila).getByRole("button", { name: "No cancelar" }))
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(fila).getByRole("button", { name: "Cancelar clase Clase 2" }),
      ),
    )
    expect(borrados(fetchMock)).toHaveLength(0)
  })

  it("VIVO-1F13 (b): «Sí, cancelar clase» manda DELETE, avisa T-26, la fila sale y el foco va al «Cancelar clase» de la siguiente; si era la última, al de la anterior; sin vecinas, al h3", async () => {
    const { fetchMock } = await montarComo("maestro", (inicial) => {
      clase(inicial).proximas.push(sesion(5, enDias(3)))
      clase(inicial).pasadas = [sesion(4, enDias(-2))]
    })
    let fila = await abrirConfirmacion("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(T26))
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("button", { name: "Cancelar clase Clase 5" }),
      ),
    )
    expect(screen.queryByRole("heading", { level: 4, name: "Clase 2" })).toBeNull()
    expect(borrados(fetchMock).map(([entrada]) => String(entrada))).toEqual([
      `/api/clases/${CLASE_ID}/sesiones-en-vivo/${idSesion(2)}`,
    ])

    fila = await abrirConfirmacion("Clase 5")
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("button", { name: "Cancelar clase Clase 1" }),
      ),
    )

    fila = await abrirConfirmacion("Clase 4")
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("heading", { level: 3, name: "Anteriores" }),
      ),
    )
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1F13 (c): con la red caída, un aviso T-28 y la confirmación sigue, con el botón fuera de la espera", async () => {
    const { estado } = await montarComo("maestro")
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? sinRed() : null)
    const fila = await abrirConfirmacion("Clase 2")
    const si = within(fila).getByRole("button", { name: "Sí, cancelar clase" })
    fireEvent.click(si)
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    expect(aviso.error).toHaveBeenCalledWith(T28)
    await waitFor(() => expect(si).not.toHaveAttribute("aria-busy"))
    expect(si).toBeInTheDocument()
    expect(within(fila).getByRole("button", { name: "No cancelar" })).toBeInTheDocument()
  })
})

describe("VIVO-1F14 · 409 CLASE_ARCHIVADA en cada escritura y en la entrada", () => {
  const archivar = (estado: ReturnType<typeof crearServidor>["estado"]) => {
    clase(estado).archivada = true
    return errorJson(409, "CLASE_ARCHIVADA", "Esta clase está archivada: solo se puede consultar.")
  }

  const CASOS = [
    {
      nombre: "programar",
      disparar: async (estado: ReturnType<typeof crearServidor>["estado"]) => {
        estado.falla = ({ metodo, url }) =>
          metodo === "POST" && url.pathname.endsWith("/sesiones-en-vivo") ? archivar(estado) : null
        const formulario = screen
          .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
          .closest("form")
        if (formulario === null) throw new Error("Precondición: el formulario")
        fireEvent.change(within(formulario).getByLabelText("Título"), {
          target: { value: "Repaso" },
        })
        fireEvent.change(within(formulario).getByLabelText("Fecha y hora"), {
          target: { value: FUTURA },
        })
        const boton = within(formulario).getByRole("button", { name: "Programar" })
        boton.focus()
        fireEvent.click(boton)
      },
    },
    {
      nombre: "«Iniciar ahora»",
      disparar: async (estado: ReturnType<typeof crearServidor>["estado"]) => {
        estado.falla = ({ metodo, url }) =>
          metodo === "POST" && url.pathname.endsWith("/sesiones-en-vivo") ? archivar(estado) : null
        const formulario = screen
          .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
          .closest("form")
        if (formulario === null) throw new Error("Precondición: el formulario")
        fireEvent.change(within(formulario).getByLabelText("Título"), {
          target: { value: "Ahora" },
        })
        const boton = within(formulario).getByRole("button", { name: "Iniciar ahora" })
        boton.focus()
        fireEvent.click(boton)
      },
    },
    {
      nombre: "guardar",
      disparar: async (estado: ReturnType<typeof crearServidor>["estado"]) => {
        estado.falla = ({ metodo }) => (metodo === "PUT" ? archivar(estado) : null)
        const { formulario } = await abrirEdicion("Clase 2")
        const boton = within(formulario).getByRole("button", { name: "Guardar cambios" })
        boton.focus()
        fireEvent.click(boton)
      },
    },
    {
      nombre: "cancelar",
      disparar: async (estado: ReturnType<typeof crearServidor>["estado"]) => {
        estado.falla = ({ metodo }) => (metodo === "DELETE" ? archivar(estado) : null)
        const fila = await abrirConfirmacion("Clase 2")
        const boton = within(fila).getByRole("button", { name: "Sí, cancelar clase" })
        boton.focus()
        fireEvent.click(boton)
      },
    },
    {
      nombre: "entrar («Iniciar»)",
      disparar: async (estado: ReturnType<typeof crearServidor>["estado"]) => {
        estado.falla = ({ metodo, url }) =>
          metodo === "POST" && url.pathname.endsWith("/entrada") ? archivar(estado) : null
        const fila = await filaDe("Clase 2")
        const boton = within(fila).getByRole("button", { name: "Iniciar Clase 2" })
        boton.focus()
        fireEvent.click(boton)
      },
    },
  ] as const

  it.each(CASOS)(
    "VIVO-1F14 ($nombre): un aviso T-36, una sola petición del detalle, la página pasa a solo lectura y el foco va al h1; lo que llega después no lo mueve",
    async (caso) => {
      const { estado, fetchMock } = await montarComo("maestro")
      await reposar()
      const antes = pedidasDelDetalle(fetchMock).length
      await caso.disparar(estado)
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(T36))
      await waitFor(() =>
        expect(
          screen.queryByRole("heading", { level: 3, name: "Programar clase en vivo" }),
        ).toBeNull(),
      )
      await waitFor(() =>
        expect(document.activeElement).toBe(
          screen.getByRole("heading", { level: 1, name: "Historia" }),
        ),
      )
      expect(within(listaDe("Próximas")).queryAllByRole("button")).toEqual([])
      await reposar(300)
      expect(pedidasDelDetalle(fetchMock).length).toBe(antes + 1)
      expect(aviso.error).toHaveBeenCalledTimes(1)
      expect(document.activeElement).toBe(
        screen.getByRole("heading", { level: 1, name: "Historia" }),
      )
    },
  )
})

describe("VIVO-1F14 (ronda 1, T-13) · una respuesta que llega después de que la clase pasó a solo lectura", () => {
  const PROMESAS = [
    "No pudimos guardar la clase en vivo. Inténtalo de nuevo.",
    "No pudimos cancelar la clase en vivo. Inténtalo de nuevo.",
    "No pudimos abrir el aula. Inténtalo de nuevo.",
    "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.",
    "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos.",
    "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.",
  ]

  const formularioDeArriba = () => {
    const formulario = screen
      .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
      .closest("form")
    if (formulario === null) throw new Error("Precondición: el formulario")
    return formulario
  }

  const CASOS = [
    {
      nombre: "guardar, 409 SESION_MODIFICADA",
      retiene: (l: Llamada) => l.metodo === "PUT",
      respuesta: () => errorJson(409, "SESION_MODIFICADA", "x"),
      esperado: [],
      disparar: async () => {
        const { formulario } = await abrirEdicion("Clase 2")
        fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      },
    },
    {
      nombre: "guardar, red caída",
      retiene: (l: Llamada) => l.metodo === "PUT",
      respuesta: sinRed,
      esperado: ["No pudimos guardar la clase en vivo."],
      disparar: async () => {
        const { formulario } = await abrirEdicion("Clase 2")
        fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      },
    },
    {
      nombre: "cancelar, 500",
      retiene: (l: Llamada) => l.metodo === "DELETE",
      respuesta: () => errorJson(500, "ERROR_INTERNO", "x"),
      esperado: ["No pudimos cancelar la clase en vivo."],
      disparar: async () => {
        const fila = await abrirConfirmacion("Clase 2")
        fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
      },
    },
    {
      nombre: "programar, red caída",
      retiene: (l: Llamada) => l.metodo === "POST" && l.url.pathname.endsWith("/sesiones-en-vivo"),
      respuesta: sinRed,
      esperado: ["No pudimos guardar la clase en vivo."],
      disparar: async () => {
        const formulario = formularioDeArriba()
        fireEvent.change(within(formulario).getByLabelText("Título"), {
          target: { value: "Repaso" },
        })
        fireEvent.change(within(formulario).getByLabelText("Fecha y hora"), {
          target: { value: FUTURA },
        })
        fireEvent.click(within(formulario).getByRole("button", { name: "Programar" }))
      },
    },
    {
      nombre: "«Iniciar ahora», 500 en su primer paso",
      retiene: (l: Llamada) => l.metodo === "POST" && l.url.pathname.endsWith("/sesiones-en-vivo"),
      respuesta: () => errorJson(500, "ERROR_INTERNO", "x"),
      esperado: ["No pudimos guardar la clase en vivo."],
      disparar: async () => {
        const formulario = formularioDeArriba()
        fireEvent.change(within(formulario).getByLabelText("Título"), { target: { value: "Ya" } })
        fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
      },
    },
    {
      nombre: "«Iniciar ahora», ENVIVO_NO_DISPONIBLE en la entrada",
      retiene: (l: Llamada) => l.metodo === "POST" && l.url.pathname.endsWith("/entrada"),
      respuesta: () => errorJson(503, "ENVIVO_NO_DISPONIBLE", "x"),
      esperado: [],
      disparar: async () => {
        const formulario = formularioDeArriba()
        fireEvent.change(within(formulario).getByLabelText("Título"), { target: { value: "Ya" } })
        fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
      },
    },
    {
      nombre: "«Iniciar», ENVIVO_NO_DISPONIBLE",
      retiene: (l: Llamada) => l.metodo === "POST" && l.url.pathname.endsWith("/entrada"),
      respuesta: () => errorJson(503, "ENVIVO_NO_DISPONIBLE", "x"),
      esperado: [],
      disparar: async () => {
        const fila = await filaDe("Clase 2")
        fireEvent.click(within(fila).getByRole("button", { name: "Iniciar Clase 2" }))
      },
    },
    {
      nombre: "«Iniciar», red caída",
      retiene: (l: Llamada) => l.metodo === "POST" && l.url.pathname.endsWith("/entrada"),
      respuesta: sinRed,
      esperado: ["No pudimos abrir el aula."],
      disparar: async () => {
        const fila = await filaDe("Clase 2")
        fireEvent.click(within(fila).getByRole("button", { name: "Iniciar Clase 2" }))
      },
    },
    {
      nombre: "«Iniciar ahora», 500 en la entrada",
      retiene: (l: Llamada) => l.metodo === "POST" && l.url.pathname.endsWith("/entrada"),
      respuesta: () => errorJson(500, "ERROR_INTERNO", "x"),
      esperado: ["No pudimos abrir el aula."],
      disparar: async () => {
        const formulario = formularioDeArriba()
        fireEvent.change(within(formulario).getByLabelText("Título"), { target: { value: "Ya" } })
        fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
      },
    },
  ] as const

  it.each(CASOS)(
    "VIVO-1F14 (tardío, $nombre): sin aviso que pida repetir una acción que la clase archivada ya no ofrece; la red o el servidor dicen solo lo que pasó",
    async (caso) => {
      const cliente = nuevoCliente()
      const { estado } = await montarComo("maestro", undefined, cliente)
      const retencion = retenida()
      estado.falla = (llamada) => (caso.retiene(llamada) ? retencion.promesa : null)
      await caso.disparar()
      await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
      clase(estado).archivada = true
      await act(() => cliente.invalidateQueries({ queryKey: ["clases", CLASE_ID], exact: true }))
      await waitFor(
        () =>
          expect(
            screen.queryByRole("heading", { level: 3, name: "Programar clase en vivo" }),
          ).toBeNull(),
        ESPERA,
      )
      retencion.soltar(caso.respuesta())
      await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
      await reposar(300)
      const avisos = aviso.error.mock.calls.map(([texto]) => texto as unknown)
      for (const promesa of PROMESAS) expect(avisos).not.toContain(promesa)
      expect(avisos).toEqual(caso.esperado)
      expect(within(listaDe("Próximas")).queryAllByRole("button")).toEqual([])
    },
  )

  it.each([
    ["SESION_NO_ENCONTRADA", 404, "Esa clase en vivo ya no existe."],
    [
      "SESION_YA_INICIADA",
      409,
      "Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.",
    ],
  ] as const)(
    "VIVO-1F14 (tardío, guardar, %s): el aviso que no promete nada sí sale, una vez",
    async (codigo, estadoHttp, texto) => {
      const cliente = nuevoCliente()
      const { estado } = await montarComo("maestro", undefined, cliente)
      const retencion = retenida()
      estado.falla = ({ metodo }) => (metodo === "PUT" ? retencion.promesa : null)
      const { formulario } = await abrirEdicion("Clase 2")
      fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
      clase(estado).archivada = true
      await act(() => cliente.invalidateQueries({ queryKey: ["clases", CLASE_ID], exact: true }))
      await waitFor(
        () =>
          expect(
            screen.queryByRole("heading", { level: 3, name: "Programar clase en vivo" }),
          ).toBeNull(),
        ESPERA,
      )
      retencion.soltar(errorJson(estadoHttp, codigo, "x"))
      await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
      await reposar(300)
      expect(aviso.error.mock.calls).toEqual([[texto]])
    },
  )
})

describe("VIVO-1F14 (ronda 2, T-15 y T-16) · el aviso tardío se decide con la clase al llegar la respuesta", () => {
  const SIN_PROMESA = {
    guardar: "No pudimos guardar la clase en vivo.",
    cancelar: "No pudimos cancelar la clase en vivo.",
    entrar: "No pudimos abrir el aula.",
  } as const
  const COMPLETO = {
    guardar: "No pudimos guardar la clase en vivo. Inténtalo de nuevo.",
    cancelar: "No pudimos cancelar la clase en vivo. Inténtalo de nuevo.",
    entrar: "No pudimos abrir el aula. Inténtalo de nuevo.",
  } as const

  const formularioDeArriba = () => {
    const formulario = screen
      .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
      .closest("form")
    if (formulario === null) throw new Error("Precondición: el formulario")
    return formulario
  }

  const tarjetaDeProgramar = () =>
    screen.queryByRole("heading", { level: 3, name: "Programar clase en vivo" })

  const fijarArchivada = async (
    estado: ReturnType<typeof crearServidor>["estado"],
    cliente: QueryClient,
    archivada: boolean,
  ) => {
    clase(estado).archivada = archivada
    await act(() => cliente.invalidateQueries({ queryKey: ["clases", CLASE_ID], exact: true }))
    await waitFor(
      () => expect(cliente.getQueryState(["clases", CLASE_ID])?.fetchStatus).toBe("idle"),
      ESPERA,
    )
  }

  const ACCIONES = [
    {
      nombre: "Guardar cambios",
      accion: "guardar",
      retiene: (l: Llamada) => l.metodo === "PUT",
      disparar: async () => {
        const { formulario } = await abrirEdicion("Clase 2")
        fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      },
    },
    {
      nombre: "Programar",
      accion: "guardar",
      retiene: (l: Llamada) => l.metodo === "POST" && l.url.pathname.endsWith("/sesiones-en-vivo"),
      disparar: async () => {
        const formulario = formularioDeArriba()
        fireEvent.change(within(formulario).getByLabelText("Título"), {
          target: { value: "Repaso" },
        })
        fireEvent.change(within(formulario).getByLabelText("Fecha y hora"), {
          target: { value: FUTURA },
        })
        fireEvent.click(within(formulario).getByRole("button", { name: "Programar" }))
      },
    },
    {
      nombre: "Sí, cancelar clase",
      accion: "cancelar",
      retiene: (l: Llamada) => l.metodo === "DELETE",
      disparar: async () => {
        const fila = await abrirConfirmacion("Clase 2")
        fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
      },
    },
    {
      nombre: "Iniciar",
      accion: "entrar",
      retiene: (l: Llamada) => l.metodo === "POST" && l.url.pathname.endsWith("/entrada"),
      disparar: async () => {
        const fila = await filaDe("Clase 2")
        fireEvent.click(within(fila).getByRole("button", { name: "Iniciar Clase 2" }))
      },
    },
    {
      nombre: "la entrada de «Iniciar ahora»",
      accion: "entrar",
      retiene: (l: Llamada) => l.metodo === "POST" && l.url.pathname.endsWith("/entrada"),
      disparar: async () => {
        const formulario = formularioDeArriba()
        fireEvent.change(within(formulario).getByLabelText("Título"), { target: { value: "Ya" } })
        fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
      },
    },
  ] as const

  it.each(ACCIONES)(
    "VIVO-1F14 (desmontada y archivada, $nombre, red caída): un solo aviso, el que no pide repetir",
    async (caso) => {
      const cliente = nuevoCliente()
      const { estado, router } = await montarComo("maestro", undefined, cliente)
      const retencion = retenida()
      estado.falla = (llamada) => (caso.retiene(llamada) ? retencion.promesa : null)
      await caso.disparar()
      await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
      await act(() => router.navigate(AVISOS("maestro")))
      await waitFor(() =>
        expect(screen.queryByRole("heading", { level: 2, name: "Clases en vivo" })).toBeNull(),
      )
      await fijarArchivada(estado, cliente, true)
      retencion.soltar(sinRed())
      await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
      await reposar(300)
      expect(aviso.error.mock.calls).toEqual([[SIN_PROMESA[caso.accion]]])
    },
  )

  it.each(ACCIONES)(
    "VIVO-1F14 (archivada y restaurada, $nombre, red caída): con la clase activa otra vez, el aviso completo",
    async (caso) => {
      const cliente = nuevoCliente()
      const { estado } = await montarComo("maestro", undefined, cliente)
      const retencion = retenida()
      estado.falla = (llamada) => (caso.retiene(llamada) ? retencion.promesa : null)
      await caso.disparar()
      await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
      await fijarArchivada(estado, cliente, true)
      await waitFor(() => expect(tarjetaDeProgramar()).toBeNull(), ESPERA)
      await fijarArchivada(estado, cliente, false)
      await waitFor(() => expect(tarjetaDeProgramar()).not.toBeNull(), ESPERA)
      retencion.soltar(sinRed())
      await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
      await reposar(300)
      expect(aviso.error.mock.calls).toEqual([[COMPLETO[caso.accion]]])
    },
  )

  it("VIVO-1F14 (archivada y restaurada, Guardar cambios, 409 SESION_MODIFICADA): con la clase activa otra vez, T-34", async () => {
    const cliente = nuevoCliente()
    const { estado } = await montarComo("maestro", undefined, cliente)
    const retencion = retenida()
    estado.falla = ({ metodo }) => (metodo === "PUT" ? retencion.promesa : null)
    const { formulario } = await abrirEdicion("Clase 2")
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
    await fijarArchivada(estado, cliente, true)
    await waitFor(() => expect(tarjetaDeProgramar()).toBeNull(), ESPERA)
    await fijarArchivada(estado, cliente, false)
    await waitFor(() => expect(tarjetaDeProgramar()).not.toBeNull(), ESPERA)
    retencion.soltar(errorJson(409, "SESION_MODIFICADA", "x"))
    await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
    await reposar(300)
    expect(aviso.error.mock.calls).toEqual([
      ["Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar."],
    ])
  })
})

describe("VIVO-1F15 · doble clic en las filas: una petición", () => {
  it("VIVO-1F15 (Sí, cancelar clase): dos clics seguidos mandan un solo DELETE", async () => {
    const { estado, fetchMock } = await montarComo("maestro")
    const retencion = retenida()
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? retencion.promesa : null)
    const fila = await abrirConfirmacion("Clase 2")
    const si = within(fila).getByRole("button", { name: "Sí, cancelar clase" })
    fireEvent.click(si)
    fireEvent.click(si)
    await waitFor(() => expect(borrados(fetchMock)).toHaveLength(1))
    await waitFor(() => expect(si).toHaveAttribute("aria-busy", "true"))
    fireEvent.click(si)
    await reposar()
    expect(borrados(fetchMock)).toHaveLength(1)
    retencion.soltar(new Response(null, { status: 204 }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(T26))
  })

  it("VIVO-1F15 (Iniciar): dos clics seguidos mandan una sola entrada y abren una pestaña; montado de nuevo mientras vuela, no manda otra", async () => {
    const { estado, fetchMock, router } = await montarComo("maestro")
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/entrada") ? retencion.promesa : null
    const fila = await filaDe("Clase 2")
    const iniciar = within(fila).getByRole("button", { name: "Iniciar Clase 2" })
    fireEvent.click(iniciar)
    fireEvent.click(iniciar)
    await waitFor(() => expect(entradasPedidas(fetchMock)).toHaveLength(1))
    expect(abrir).toHaveBeenCalledTimes(1)

    await act(() => router.navigate(AVISOS("maestro")))
    await act(() => router.navigate(EN_VIVO("maestro")))
    const otra = await filaDe("Clase 2")
    const otroIniciar = within(otra).getByRole("button", { name: "Iniciar Clase 2" })
    await waitFor(() => expect(otroIniciar).toHaveAttribute("aria-busy", "true"))
    fireEvent.click(otroIniciar)
    await reposar()
    expect(entradasPedidas(fetchMock)).toHaveLength(1)
    expect(abrir).toHaveBeenCalledTimes(1)
    retencion.soltar(respuestaJson(200, { url: URL_DEL_AULA }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA))
  })
})

describe("VIVO-1F16 · con la vista desmontada (se navega a «Avisos» con la petición en vuelo)", () => {
  const CASOS = [
    {
      nombre: "guardar",
      metodo: "PUT",
      exito: () =>
        respuestaJson(200, {
          sesion: { ...sesion(2, enDias(1)), version: 1, puedeGestionar: true, puedeIniciar: true },
        }),
      avisoDeExito: "Cambios guardados.",
      avisoDeError: "No pudimos guardar la clase en vivo. Inténtalo de nuevo.",
      disparar: async () => {
        const { formulario } = await abrirEdicion("Clase 2")
        fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      },
    },
    {
      nombre: "programar",
      metodo: "POST",
      exito: () =>
        respuestaJson(201, {
          sesion: { ...sesion(400, enDias(3)), puedeGestionar: true, puedeIniciar: true },
        }),
      avisoDeExito: "Clase en vivo programada.",
      avisoDeError: "No pudimos guardar la clase en vivo. Inténtalo de nuevo.",
      disparar: async () => {
        const formulario = screen
          .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
          .closest("form")
        if (formulario === null) throw new Error("Precondición: el formulario")
        fireEvent.change(within(formulario).getByLabelText("Título"), {
          target: { value: "Repaso" },
        })
        fireEvent.change(within(formulario).getByLabelText("Fecha y hora"), {
          target: { value: FUTURA },
        })
        fireEvent.click(within(formulario).getByRole("button", { name: "Programar" }))
      },
    },
    {
      nombre: "cancelar",
      metodo: "DELETE",
      exito: () => new Response(null, { status: 204 }),
      avisoDeExito: T26,
      avisoDeError: T28,
      disparar: async () => {
        const fila = await abrirConfirmacion("Clase 2")
        fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
      },
    },
  ] as const

  it.each(
    CASOS.flatMap((caso) => [
      { ...caso, desenlace: "éxito" as const },
      { ...caso, desenlace: "error" as const },
    ]),
  )("VIVO-1F16 ($nombre, $desenlace): un solo aviso y no navega ni mueve el foco", async (caso) => {
    const { estado, fetchMock, router } = await montarComo("maestro")
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === caso.metodo && !url.pathname.endsWith("/entrada") ? retencion.promesa : null
    await caso.disparar()
    await waitFor(() =>
      expect(fetchMock.mock.calls.filter(([, init]) => init?.method === caso.metodo)).toHaveLength(
        1,
      ),
    )
    await act(() => router.navigate(AVISOS("maestro")))
    await waitFor(() =>
      expect(screen.queryByRole("heading", { level: 2, name: "Clases en vivo" })).toBeNull(),
    )
    const foco = document.activeElement
    retencion.soltar(
      caso.desenlace === "éxito" ? caso.exito() : errorJson(500, "ERROR_INTERNO", "Detalle"),
    )
    await reposar(300)
    if (caso.desenlace === "éxito") {
      expect(aviso.success.mock.calls).toEqual([[caso.avisoDeExito]])
      expect(aviso.error).not.toHaveBeenCalled()
    } else {
      expect(aviso.error.mock.calls).toEqual([[caso.avisoDeError]])
      expect(aviso.success).not.toHaveBeenCalled()
    }
    expect(router.state.location.pathname).toBe(AVISOS("maestro"))
    expect(document.activeElement).toBe(foco)
  })

  it("VIVO-1F16 (recarga): una recarga fallida con la vista desmontada no avisa; al volver, cada lista vieja se pide una vez", async () => {
    const cliente = nuevoCliente()
    const { estado, fetchMock, router } = await montarComo("maestro", undefined, cliente)
    await act(() => router.navigate(AVISOS("maestro")))
    await waitFor(() =>
      expect(screen.queryByRole("heading", { level: 2, name: "Clases en vivo" })).toBeNull(),
    )
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" && url.pathname.endsWith("/sesiones-en-vivo") ? sinRed() : null
    await act(() => cliente.refetchQueries({ queryKey: ["envivo"], type: "all" }))
    await reposar(1500)
    expect(aviso.error).not.toHaveBeenCalled()

    estado.falla = () => null
    const antes = {
      proximas: listasPedidas(fetchMock, "proximas").length,
      pasadas: listasPedidas(fetchMock, "pasadas").length,
    }
    await act(() => router.navigate(EN_VIVO("maestro")))
    await filaDe("Clase 1")
    await reposar()
    expect(listasPedidas(fetchMock, "proximas")).toHaveLength(antes.proximas + 1)
    expect(listasPedidas(fetchMock, "pasadas")).toHaveLength(antes.pasadas + 1)
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("VIVO-1F19 · programar con dos páginas de «Próximas» cargadas", () => {
  it("VIVO-1F19: la recarga pide las dos páginas y la nueva aparece una sola vez, en su lugar", async () => {
    const { fetchMock } = await montarComo("maestro", (inicial) => {
      clase(inicial).proximas = Array.from({ length: 22 }, (_, i) =>
        sesion(200 + i, enDias(i + 1, 9)),
      )
    })
    fireEvent.click(
      await within(listaDe("Próximas")).findByRole(
        "button",
        { name: "Ver más clases próximas" },
        ESPERA,
      ),
    )
    await filaDe("Clase 221")
    const conCursorAntes = listasPedidas(fetchMock, "proximas").filter(
      ({ url }) => url.searchParams.get("cursor") !== null,
    ).length

    const formulario = screen
      .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
      .closest("form")
    if (formulario === null) throw new Error("Precondición: el formulario")
    fireEvent.change(within(formulario).getByLabelText("Título"), { target: { value: "La nueva" } })
    fireEvent.change(within(formulario).getByLabelText("Fecha y hora"), {
      target: { value: "2026-12-03T12:00" },
    })
    fireEvent.click(within(formulario).getByRole("button", { name: "Programar" }))

    await filaDe("La nueva")
    await reposar()
    const conCursorDespues = listasPedidas(fetchMock, "proximas").filter(
      ({ url }) => url.searchParams.get("cursor") !== null,
    ).length
    expect(conCursorDespues).toBe(conCursorAntes + 1)
    const titulos = within(listaDe("Próximas"))
      .getAllByRole("heading", { level: 4 })
      .map((h) => h.textContent)
    expect(titulos).toHaveLength(23)
    expect(titulos.filter((t) => t === "La nueva")).toHaveLength(1)
    expect(titulos.indexOf("La nueva")).toBe(2)
    expect(new Set(titulos).size).toBe(23)
  })
})
