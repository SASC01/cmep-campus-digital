// ENVIVO-01f (§E6.B.2, §E6.B.5, §E6.B.9): la página «Clases en vivo» con el router real (`rutas`) y el
// QueryClient de app/providers.tsx: la ruta y el enlace del encabezado (VIVO-1F01), los estados de las
// listas (1F02), lo que ve cada perspectiva (1F03 y 1F04), la clase archivada (1F05), la insignia (1F06),
// la recarga fallida con datos (1F17), «Ver más» (1F18), lo abierto es de la clase (1F25) y el contexto
// opaco del administrador (1F26).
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

const enlaceEnVivo = () => screen.getByRole("link", { name: "Clases en vivo" })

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

const T16 = "No pudimos cargar las clases en vivo. Revisa tu conexión e inténtalo de nuevo."
const T17 = "No pudimos actualizar las clases en vivo. Mostramos la última versión que tenemos."
const T18 =
  "Las clases en vivo cambiaron mientras las veías. Vuelve a abrir Clases en vivo para verlas completas."
const ID_AVISO = "envivo-recarga"

const ROLES: readonly Rol[] = ["estudiante", "maestro", "admin"]
const GESTORES: readonly Rol[] = ["maestro", "admin"]

const fallaLaLista =
  (momento: Momento, respuesta: () => Response | Promise<Response>, claseId = CLASE_ID) =>
  ({ metodo, url }: Llamada) =>
    metodo === "GET" &&
    url.pathname === `/api/clases/${claseId}/sesiones-en-vivo` &&
    url.searchParams.get("momento") === momento
      ? respuesta()
      : null

describe("VIVO-1F01 · la ruta, el encabezado y el enlace «Clases en vivo»", () => {
  it.each(ROLES)(
    "VIVO-1F01 (a, %s): la ruta en-vivo monta la página bajo ClaseLayout, con el h1 de la clase y el h2; ninguna sección lleva aria-current",
    async (rol) => {
      crearServidor(rol)
      await montar([EN_VIVO(rol)])
      await esperarPagina()
      expect(screen.getByRole("heading", { level: 1, name: "Historia" })).toBeInTheDocument()
      const secciones = screen.getByRole("list", { name: "Secciones de la clase" })
      expect(within(secciones).getAllByRole("link").length).toBeGreaterThan(3)
      expect(secciones.querySelector("[aria-current]")).toBeNull()
      expect(enlaceEnVivo()).toHaveAttribute("href", EN_VIVO(rol))
      expect(enlaceEnVivo()).not.toHaveAttribute("aria-current")
    },
  )

  it.each(ROLES)(
    "VIVO-1F01 (b, %s): pulsar «Clases en vivo» desde «Avisos» navega y solo pide las dos listas",
    async (rol) => {
      const { fetchMock } = crearServidor(rol)
      const { router } = await montar([AVISOS(rol)])
      await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
      await reposar()
      const antes = fetchMock.mock.calls.length

      fireEvent.click(enlaceEnVivo())

      await esperarPagina()
      await screen.findByRole("heading", { level: 4, name: "Clase 1" }, ESPERA)
      await reposar()
      expect(router.state.location.pathname).toBe(EN_VIVO(rol))
      const despues = fetchMock.mock.calls
        .slice(antes)
        .map(([entrada]) => new URL(String(entrada), "http://x"))
      expect(
        despues.map((url) => `${url.pathname}?${url.searchParams.get("momento") ?? ""}`).sort(),
      ).toEqual([
        `/api/clases/${CLASE_ID}/sesiones-en-vivo?pasadas`,
        `/api/clases/${CLASE_ID}/sesiones-en-vivo?proximas`,
      ])
    },
  )

  it.each(GESTORES)(
    "VIVO-1F01 (c, %s): en una clase archivada el enlace «Clases en vivo» sigue en el encabezado",
    async (rol) => {
      const { estado } = crearServidor(rol)
      const clase = estado.clases[CLASE_ID]
      if (clase === undefined) throw new Error("Precondición: la clase")
      clase.archivada = true
      await montar([AVISOS(rol)])
      await screen.findByRole("heading", { level: 1, name: "Historia" }, ESPERA)
      await screen.findByText(/Clase archivada el/, undefined, ESPERA)
      expect(enlaceEnVivo()).toHaveAttribute("href", EN_VIVO(rol))
    },
  )
})

describe("VIVO-1F02 · los estados de cada lista y las cuatro combinaciones de la primera carga", () => {
  it("VIVO-1F02 (a): cargando dice T-15 en cada lista; vacío, T-13 y T-14", async () => {
    const { estado } = crearServidor("maestro")
    const clase = estado.clases[CLASE_ID]
    if (clase === undefined) throw new Error("Precondición: la clase")
    clase.proximas = []
    clase.pasadas = []
    const retencion = retenida()
    estado.falla = (llamada) =>
      llamada.metodo === "GET" && llamada.url.pathname.endsWith("/sesiones-en-vivo")
        ? retencion.promesa
        : null
    await montar([EN_VIVO("maestro")])
    await esperarPagina()
    await waitFor(() =>
      expect(
        within(listaDe("Próximas")).getByText("Cargando las clases en vivo…"),
      ).toBeInTheDocument(),
    )
    expect(
      within(listaDe("Anteriores")).getByText("Cargando las clases en vivo…"),
    ).toBeInTheDocument()
    estado.falla = () => null
    retencion.soltar(
      respuestaJson(200, { sesiones: [], siguienteCursor: null, siguienteCursorInicio: null }),
    )
    expect(
      await within(listaDe("Próximas")).findByText(
        "No hay clases en vivo programadas.",
        undefined,
        ESPERA,
      ),
    ).toBeInTheDocument()
    expect(
      await within(listaDe("Anteriores")).findByText(
        "Aún no hay clases en vivo anteriores.",
        undefined,
        ESPERA,
      ),
    ).toBeInTheDocument()
  })

  it.each([
    ["falla «Próximas»", ["proximas"]],
    ["falla «Anteriores»", ["pasadas"]],
    ["fallan las dos", ["proximas", "pasadas"]],
    ["no falla ninguna", []],
  ] as const)(
    "VIVO-1F02 (b): %s: cada bloque con su error (T-16) o sus datos, sin aviso",
    async (_nombre, fallan) => {
      const { estado } = crearServidor("maestro")
      estado.falla = ({ metodo, url }) =>
        metodo === "GET" &&
        url.pathname.endsWith("/sesiones-en-vivo") &&
        (fallan as readonly string[]).includes(url.searchParams.get("momento") ?? "")
          ? errorJson(500, "ERROR_INTERNO", "Detalle interno")
          : null
      await montar([EN_VIVO("maestro")])
      await esperarPagina()
      for (const [nombre, momento, titulo] of [
        ["Próximas", "proximas", "Clase 1"],
        ["Anteriores", "pasadas", "Clase 3"],
      ] as const) {
        if ((fallan as readonly string[]).includes(momento)) {
          expect(
            await within(listaDe(nombre)).findByText(T16, undefined, ESPERA),
          ).toBeInTheDocument()
          expect(within(listaDe(nombre)).queryByRole("heading", { level: 4 })).toBeNull()
          continue
        }
        expect(
          await within(listaDe(nombre)).findByRole("heading", { level: 4, name: titulo }, ESPERA),
        ).toBeInTheDocument()
        expect(within(listaDe(nombre)).queryByText(T16)).toBeNull()
      }
      expect(screen.queryByText("Detalle interno")).toBeNull()
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )
})

describe("VIVO-1F03 · el alumno", () => {
  it("VIVO-1F03: sin tarjeta de programar ni nota; «Entrar» en cada fila de «Próximas»; «Anteriores» sin controles; nunca «Editar», «Cancelar clase» ni «Iniciar»; ninguna versión en el DOM", async () => {
    crearServidor("estudiante")
    await montar([EN_VIVO("estudiante")])
    await esperarPagina()
    await filaDe("Clase 1")
    await filaDe("Clase 4")
    expect(screen.queryByRole("heading", { name: "Programar clase en vivo" })).toBeNull()
    expect(screen.queryByText(/Si nadie entra al aula/)).toBeNull()
    for (const titulo of ["Clase 1", "Clase 2"]) {
      const fila = await filaDe(titulo)
      expect(
        within(fila)
          .getAllByRole("button")
          .map((boton) => boton.textContent),
      ).toEqual([`Entrar a ${titulo}`])
    }
    expect(within(listaDe("Anteriores")).queryAllByRole("button")).toEqual([])
    expect(screen.queryByRole("button", { name: /^Editar/ })).toBeNull()
    expect(screen.queryByRole("button", { name: /^Cancelar clase/ })).toBeNull()
    expect(screen.queryByRole("button", { name: /^Iniciar/ })).toBeNull()
    expect(document.body.innerHTML).not.toMatch(/version/i)
  })
})

describe("VIVO-1F04 · el maestro y el administrador", () => {
  it.each(GESTORES)(
    "VIVO-1F04 (%s): «Programar» es la única primary; «Iniciar» outline en «Próximas»; «Editar» solo en «Próximas»; «Cancelar clase» en las dos con puedeGestionar; una abierta, sin los dos; la nota T-10",
    async (rol) => {
      const { estado } = crearServidor(rol)
      estado.clases[CLASE_ID]?.proximas.push(sesion(5, enDias(3), { abierta: true }))
      await montar([EN_VIVO(rol)])
      await esperarPagina()
      await filaDe("Clase 5")
      await filaDe("Clase 4")
      expect(
        screen.getByText(
          "Si nadie entra al aula en unos minutos, se cierra sola. Si pasa, vuelve a pulsar «Iniciar».",
        ),
      ).toBeInTheDocument()
      const primarias = Array.from(document.querySelectorAll('[data-variant="primary"]'))
      expect(primarias.map((boton) => boton.textContent)).toEqual(["Programar"])
      for (const titulo of ["Clase 1", "Clase 2"]) {
        const fila = await filaDe(titulo)
        const iniciar = within(fila).getByRole("button", { name: `Iniciar ${titulo}` })
        expect(iniciar).toHaveAttribute("data-variant", "outline")
        expect(within(fila).getByRole("button", { name: `Editar ${titulo}` })).toBeInTheDocument()
        expect(
          within(fila).getByRole("button", { name: `Cancelar clase ${titulo}` }),
        ).toBeInTheDocument()
      }
      const abierta = await filaDe("Clase 5")
      expect(
        within(abierta)
          .getAllByRole("button")
          .map((boton) => boton.textContent),
      ).toEqual(["Iniciar Clase 5"])
      const nuncaAbierta = await filaDe("Clase 4")
      expect(
        within(nuncaAbierta)
          .getAllByRole("button")
          .map((boton) => boton.textContent),
      ).toEqual(["Cancelar clase Clase 4"])
      const anteriorAbierta = await filaDe("Clase 3")
      expect(within(anteriorAbierta).queryAllByRole("button")).toEqual([])
      expect(within(listaDe("Anteriores")).queryByRole("button", { name: /^Iniciar/ })).toBeNull()
      expect(within(listaDe("Anteriores")).queryByRole("button", { name: /^Editar/ })).toBeNull()
    },
  )
})

describe("VIVO-1F05 · la clase archivada", () => {
  it.each(GESTORES)(
    "VIVO-1F05 (a, %s): las listas se leen; sin tarjeta, nota, «Iniciar», «Editar» ni «Cancelar clase»; nada disabled",
    async (rol) => {
      const { estado } = crearServidor(rol)
      const clase = estado.clases[CLASE_ID]
      if (clase === undefined) throw new Error("Precondición: la clase")
      clase.archivada = true
      await montar([EN_VIVO(rol)])
      await esperarPagina()
      await filaDe("Clase 1")
      await filaDe("Clase 4")
      expect(screen.queryByRole("heading", { name: "Programar clase en vivo" })).toBeNull()
      expect(screen.queryByText(/Si nadie entra al aula/)).toBeNull()
      expect(within(listaDe("Próximas")).queryAllByRole("button")).toEqual([])
      expect(within(listaDe("Anteriores")).queryAllByRole("button")).toEqual([])
      expect(document.querySelectorAll("[disabled]")).toHaveLength(0)
    },
  )

  it("VIVO-1F05 (b): el alumno en …/en-vivo de una archivada termina en su clase anterior con replace, sin pedir las listas", async () => {
    const { estado, fetchMock } = crearServidor("estudiante")
    const clase = estado.clases[CLASE_ID]
    if (clase === undefined) throw new Error("Precondición: la clase")
    clase.archivada = true
    const { router } = await montar([EN_VIVO("estudiante")])
    await waitFor(
      () =>
        expect(router.state.location.pathname).toBe(`/estudiante/clases-anteriores/${CLASE_ID}`),
      ESPERA,
    )
    expect(router.state.historyAction).toBe("REPLACE")
    await reposar()
    expect(listasPedidas(fetchMock, "proximas")).toHaveLength(0)
    expect(listasPedidas(fetchMock, "pasadas")).toHaveLength(0)
  })
})

describe("VIVO-1F06 · la insignia de evento en la página (reloj fijo)", () => {
  it("VIVO-1F06 (vista): «En vivo hoy · 18:00» solo en la fila de hoy de «Próximas»; mañana no, y nunca en «Anteriores»", async () => {
    const { estado } = crearServidor("estudiante")
    estado.clases[CLASE_ID]?.pasadas.unshift(
      sesion(6, hoyALas(8), { titulo: "Clase de hoy temprano" }),
    )
    await montar([EN_VIVO("estudiante")])
    await esperarPagina()
    const hoy = await filaDe("Clase 1")
    expect(within(hoy).getByText("En vivo hoy · 18:00")).toHaveAttribute("data-slot", "badge")
    expect(
      within(hoy).getByText(/^martes 1 de diciembre de 2026, 18:00 · 1 hora$/),
    ).toBeInTheDocument()
    const manana = await filaDe("Clase 2")
    expect(within(manana).queryByText(/En vivo hoy/)).toBeNull()
    await filaDe("Clase de hoy temprano")
    expect(within(listaDe("Anteriores")).queryByText(/En vivo hoy/)).toBeNull()
  })
})

describe("VIVO-1F17 · una recarga con datos que falla", () => {
  const montarConListas = async () => {
    const servidor = crearServidor("maestro")
    const cliente = nuevoCliente()
    const montaje = await montar([EN_VIVO("maestro")], cliente)
    await esperarPagina()
    await filaDe("Clase 1")
    await filaDe("Clase 3")
    return { ...servidor, ...montaje, cliente }
  }

  it("VIVO-1F17 (a): si falla una lista, un solo aviso T-17 con su id y las dos listas se conservan", async () => {
    const { estado, cliente } = await montarConListas()
    estado.falla = fallaLaLista("proximas", sinRed)
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo"] }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
    expect(aviso.error).toHaveBeenCalledWith(T17, { id: ID_AVISO })
    expect(await filaDe("Clase 1")).toBeInTheDocument()
    expect(await filaDe("Clase 3")).toBeInTheDocument()
    expect(screen.queryByText(T16)).toBeNull()
  })

  it("VIVO-1F17 (b): si fallan las dos, todos los avisos llevan el mismo id (se ve uno)", async () => {
    const { estado, cliente } = await montarConListas()
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" && url.pathname.endsWith("/sesiones-en-vivo")
        ? errorJson(503, "ERROR_INTERNO", "x")
        : null
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo"] }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalled(), ESPERA)
    await reposar(1500)
    const llamadas = aviso.error.mock.calls
    expect(llamadas.length).toBeGreaterThanOrEqual(1)
    expect(llamadas.length).toBeLessThanOrEqual(2)
    for (const llamada of llamadas) expect(llamada).toEqual([T17, { id: ID_AVISO }])
    expect(await filaDe("Clase 1")).toBeInTheDocument()
    expect(await filaDe("Clase 3")).toBeInTheDocument()
  })

  it("VIVO-1F17 (c): montar la página con un fallo ya ocurrido no avisa; en A → B → A la memoria empieza de cero", async () => {
    const { estado, cliente, router } = await montarConListas()
    estado.falla = fallaLaLista("proximas", sinRed)
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo"] }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)

    const retencion = retenida()
    estado.falla = fallaLaLista("proximas", () => retencion.promesa)
    await act(() => router.navigate(EN_VIVO("maestro", OTRA_ID)))
    await filaDe("Química en vivo")
    await act(() => router.navigate(EN_VIVO("maestro")))
    await esperarPagina()
    expect(await filaDe("Clase 1")).toBeInTheDocument()
    await reposar()
    expect(aviso.error).toHaveBeenCalledTimes(1)

    retencion.soltar(
      respuestaJson(200, {
        sesiones: [],
        siguienteCursor: null,
        siguienteCursorInicio: null,
      }),
    )
    await reposar()
    expect(aviso.error).toHaveBeenCalledTimes(1)
  })
})

describe("VIVO-1F18 · «Ver más» de cada lista", () => {
  const conVeintidos = (rol: Rol = "maestro") => {
    const servidor = crearServidor(rol)
    const clase = servidor.estado.clases[CLASE_ID]
    if (clase === undefined) throw new Error("Precondición: la clase")
    clase.proximas = Array.from({ length: 22 }, (_, i) => sesion(200 + i, enDias(i + 1, 9)))
    clase.pasadas = Array.from({ length: 22 }, (_, i) => sesion(300 + i, enDias(-(i + 1), 9)))
    return { ...servidor, clase }
  }

  const CASOS = [
    { nombre: "Próximas", momento: "proximas", boton: "Ver más clases próximas", base: 200 },
    { nombre: "Anteriores", momento: "pasadas", boton: "Ver más clases anteriores", base: 300 },
  ] as const

  it.each(CASOS)(
    "VIVO-1F18 (a, $nombre): pide con cursor y cursorInicio de la última fila, en espera mientras vuela, y el foco va a la primera fila nueva",
    async (caso) => {
      const { estado, fetchMock, clase } = conVeintidos()
      await montar([EN_VIVO("maestro")])
      await esperarPagina()
      const verMas = await within(listaDe(caso.nombre)).findByRole(
        "button",
        { name: caso.boton },
        ESPERA,
      )
      const retencion = retenida()
      estado.falla = ({ metodo, url }) =>
        metodo === "GET" && url.searchParams.get("cursor") !== null ? retencion.promesa : null
      verMas.focus()
      fireEvent.click(verMas)
      await waitFor(() => expect(verMas).toHaveAttribute("aria-busy", "true"))
      const pedida = listasPedidas(fetchMock, caso.momento).at(-1)?.url
      const vigesima = clase[caso.momento][19]
      expect(pedida?.searchParams.get("cursor")).toBe(vigesima?.id)
      expect(pedida?.searchParams.get("cursorInicio")).toBe(vigesima?.inicio)
      estado.falla = () => null
      retencion.soltar(
        respuestaJson(200, {
          sesiones: clase[caso.momento].slice(20).map((s) => ({
            ...s,
            puedeGestionar: true,
            puedeIniciar: true,
          })),
          siguienteCursor: null,
          siguienteCursorInicio: null,
        }),
      )
      const nueva = await filaDe(`Clase ${String(caso.base + 20)}`)
      await waitFor(() => expect(document.activeElement).toBe(nueva))
      expect(within(listaDe(caso.nombre)).queryByRole("button", { name: caso.boton })).toBeNull()
    },
  )

  it.each(CASOS)(
    "VIVO-1F18 (b, $nombre): con la red caída, la lista se queda, hay un aviso T-17 y el botón sigue a la vista",
    async (caso) => {
      const { estado } = conVeintidos()
      await montar([EN_VIVO("maestro")])
      await esperarPagina()
      const verMas = await within(listaDe(caso.nombre)).findByRole(
        "button",
        { name: caso.boton },
        ESPERA,
      )
      estado.falla = ({ url }) => (url.searchParams.get("cursor") !== null ? sinRed() : null)
      fireEvent.click(verMas)
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
      expect(aviso.error).toHaveBeenCalledWith(T17, { id: ID_AVISO })
      await waitFor(() =>
        expect(
          within(listaDe(caso.nombre)).getByRole("button", { name: caso.boton }),
        ).not.toHaveAttribute("aria-busy"),
      )
      expect(within(listaDe(caso.nombre)).getAllByRole("heading", { level: 4 })).toHaveLength(20)
      expect(within(listaDe(caso.nombre)).queryByText(T16)).toBeNull()
    },
  )

  it.each(CASOS)(
    "VIVO-1F18 (c, $nombre): con el cursor vencido, T-18 en lugar de la lista y sin «Ver más»",
    async (caso) => {
      const { clase } = conVeintidos()
      await montar([EN_VIVO("maestro")])
      await esperarPagina()
      const verMas = await within(listaDe(caso.nombre)).findByRole(
        "button",
        { name: caso.boton },
        ESPERA,
      )
      clase[caso.momento].splice(19, 1)
      fireEvent.click(verMas)
      expect(
        await within(listaDe(caso.nombre)).findByText(T18, undefined, ESPERA),
      ).toBeInTheDocument()
      expect(within(listaDe(caso.nombre)).queryByRole("heading", { level: 4 })).toBeNull()
      expect(within(listaDe(caso.nombre)).queryByRole("button", { name: caso.boton })).toBeNull()
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it.each([
    ["un 403", 403, "SIN_ACCESO_A_LA_CLASE", "No tienes acceso a esta clase."],
    ["un 404", 404, "CLASE_NO_ENCONTRADA", T16],
  ] as const)(
    "VIVO-1F18 (d): con %s en «Ver más», la lista se reemplaza por su error, sin aviso",
    async (_nombre, codigoHttp, codigo, texto) => {
      const { estado } = conVeintidos()
      await montar([EN_VIVO("maestro")])
      await esperarPagina()
      const verMas = await within(listaDe("Próximas")).findByRole(
        "button",
        { name: "Ver más clases próximas" },
        ESPERA,
      )
      estado.falla = ({ url }) =>
        url.searchParams.get("cursor") !== null ? errorJson(codigoHttp, codigo, "x") : null
      fireEvent.click(verMas)
      expect(
        await within(listaDe("Próximas")).findByText(texto, undefined, ESPERA),
      ).toBeInTheDocument()
      expect(within(listaDe("Próximas")).queryByRole("heading", { level: 4 })).toBeNull()
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("VIVO-1F18 (e): una fila repetida entre páginas aparece una sola vez", async () => {
    const { estado } = conVeintidos()
    estado.repetirEnLaSiguiente = true
    await montar([EN_VIVO("maestro")])
    await esperarPagina()
    fireEvent.click(
      await within(listaDe("Próximas")).findByRole(
        "button",
        { name: "Ver más clases próximas" },
        ESPERA,
      ),
    )
    await filaDe("Clase 221")
    expect(within(listaDe("Próximas")).getAllByRole("heading", { level: 4 })).toHaveLength(22)
    expect(
      within(listaDe("Próximas")).getAllByRole("heading", { level: 4, name: "Clase 200" }),
    ).toHaveLength(1)
  })
})

describe("VIVO-1F25 · lo abierto es de la clase", () => {
  it.each(["edición", "confirmación"] as const)(
    "VIVO-1F25 (%s): abierta en la clase A, ir a «Clases en vivo» de la clase B la cierra; al volver a A sigue cerrada",
    async (abierto) => {
      crearServidor("maestro")
      const { router } = await montar([EN_VIVO("maestro")])
      await esperarPagina()
      const fila = await filaDe("Clase 1")
      if (abierto === "edición") {
        fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 1" }))
        await screen.findByRole("button", { name: "Guardar cambios" })
      } else {
        fireEvent.click(within(fila).getByRole("button", { name: "Cancelar clase Clase 1" }))
        await screen.findByRole("button", { name: "Sí, cancelar clase" })
      }

      await act(() => router.navigate(EN_VIVO("maestro", OTRA_ID)))
      await filaDe("Química en vivo")
      expect(screen.queryByRole("button", { name: "Guardar cambios" })).toBeNull()
      expect(screen.queryByRole("button", { name: "Sí, cancelar clase" })).toBeNull()

      await act(() => router.navigate(-1))
      await filaDe("Clase 1")
      expect(screen.queryByRole("button", { name: "Guardar cambios" })).toBeNull()
      expect(screen.queryByRole("button", { name: "Sí, cancelar clase" })).toBeNull()
      expect(screen.getByRole("button", { name: "Editar Clase 1" })).toBeInTheDocument()
    },
  )
})

describe("VIVO-1F26 · el administrador, en el contexto opaco y denso", () => {
  it("VIVO-1F26: en /admin/clases/:id/en-vivo cada botón, enlace, campo y encabezado está en un único contexto con data-material=opaco y data-densidad=densa", async () => {
    crearServidor("admin")
    await montar([EN_VIVO("admin")])
    await esperarPagina()
    await filaDe("Clase 1")
    await filaDe("Clase 4")
    await reposar()
    const controles = [
      ...screen.getAllByRole("button"),
      ...screen.getAllByRole("link"),
      ...screen.getAllByRole("heading"),
      ...Array.from(document.querySelectorAll<HTMLElement>("input, select")),
    ]
    expect(controles.length).toBeGreaterThan(10)
    for (const control of controles) {
      const nombre = control.textContent || control.getAttribute("id") || control.tagName
      expect(
        control.closest('[data-material="opaco"]'),
        `«${nombre}» fuera del contexto opaco`,
      ).not.toBeNull()
      expect(
        control.closest('[data-densidad="densa"]'),
        `«${nombre}» fuera de la densidad`,
      ).not.toBeNull()
    }
    expect(document.querySelectorAll("[data-material], [data-densidad]")).toHaveLength(1)
  })
})
