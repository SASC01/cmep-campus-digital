// Ataque del Tester (ENVIVO-01f, ronda 2): los remedios de T-12 y T-13 con el router real (`rutas`) y la
// configuración de TanStack Query de app/providers.tsx. El arnés es una copia del de la ronda 1
// (envivo-01f-r1.ataque.test.tsx), que a su vez copia el de caminos-01f.test.tsx.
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

const T17 = "No pudimos actualizar las clases en vivo. Mostramos la última versión que tenemos."

const ID_AVISO = "envivo-recarga"

type Estado = ReturnType<typeof crearServidor>["estado"]

const T27 = "No pudimos guardar la clase en vivo. Inténtalo de nuevo."
const T29 = "No pudimos abrir el aula. Inténtalo de nuevo."
const T34 = "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar."
const T39 = "No pudimos cargar la clase en vivo actual. Revisa tu conexión e inténtalo de nuevo."
const FUTURA = "2026-12-03T17:30"

const claseDe = (estado: Estado) => {
  const encontrada = estado.clases[CLASE_ID]
  if (encontrada === undefined) throw new Error("Precondición: la clase")
  return encontrada
}

// La página empieza con «Avisos» detrás en el historial, para el camino de atrás y adelante.
const montarEn = async (rol: Rol, preparar?: (estado: Estado) => void, cliente?: QueryClient) => {
  const servidor = crearServidor(rol)
  preparar?.(servidor.estado)
  const montaje = await montar([AVISOS(rol), EN_VIVO(rol)], cliente)
  await esperarPagina()
  return { ...servidor, ...montaje }
}

const primerasPaginas = (fetchMock: FetchMock, momento: Momento) =>
  listasPedidas(fetchMock, momento).filter(({ url }) => url.searchParams.get("cursor") === null)

const vistaDelMaestro = (s: SesionDoble) => ({
  ...s,
  puedeGestionar: !s.abierta,
  puedeIniciar: true,
})

const paginaJson = (filas: readonly SesionDoble[], limite = 20) => {
  const pagina = filas.slice(0, limite)
  const ultima = pagina.at(-1)
  const hay = filas.length > limite && ultima !== undefined
  return respuestaJson(200, {
    sesiones: pagina.map(vistaDelMaestro),
    siguienteCursor: hay ? ultima.id : null,
    siguienteCursorInicio: hay ? ultima.inicio : null,
  })
}

const esLaPrimeraPagina = (llamada: Llamada, momento: Momento) =>
  llamada.metodo === "GET" &&
  llamada.url.pathname === `/api/clases/${CLASE_ID}/sesiones-en-vivo` &&
  llamada.url.searchParams.get("momento") === momento &&
  llamada.url.searchParams.get("cursor") === null

const formularioDeProgramar = () => {
  const formulario = screen
    .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
    .closest("form")
  if (formulario === null) throw new Error("Precondición: el formulario de programar")
  return formulario
}

const abrirEdicion = async (titulo: string) => {
  const fila = await filaDe(titulo)
  fireEvent.click(within(fila).getByRole("button", { name: `Editar ${titulo}` }))
  const formulario = fila.querySelector("form")
  if (formulario === null) throw new Error("Precondición: el formulario de edición")
  return { fila, formulario }
}

const sesionDelServidor = (estado: Estado, n: number) => {
  const de = claseDe(estado)
  const encontrada = [...de.proximas, ...de.pasadas].find((s) => s.id === idSesion(n))
  if (encontrada === undefined) throw new Error(`Precondición: la clase en vivo ${String(n)}`)
  return encontrada
}

const versionesDelPut = (fetchMock: FetchMock, n: number) =>
  llamadasDe(fetchMock, "PUT", `/sesiones-en-vivo/${idSesion(n)}`).map(
    ({ cuerpo }) => (cuerpo as { version: number }).version,
  )

const esLaEntrada = (llamada: Llamada) =>
  llamada.metodo === "POST" && llamada.url.pathname.endsWith("/entrada")

// ---------------------------------------------------------------------------------------------------
// Ataque del Tester, ENVIVO-01f ronda 2: los remedios de T-12 (versionEditada) y T-13 (la generación de
// solo lectura y el aviso sin promesa de la decisión del humano), y sus vecinos.
// ---------------------------------------------------------------------------------------------------

const T28 = "No pudimos cancelar la clase en vivo. Inténtalo de nuevo."
const SIN_PROMESA_GUARDAR = "No pudimos guardar la clase en vivo."
const SIN_PROMESA_ENTRAR = "No pudimos abrir el aula."

const archivarLaClase = async (estado: Estado, cliente: QueryClient, archivada: boolean) => {
  claseDe(estado).archivada = archivada
  await act(() => cliente.invalidateQueries({ queryKey: ["clases", CLASE_ID], exact: true }))
}

const esperarSoloLectura = () =>
  waitFor(
    () =>
      expect(
        screen.queryByRole("heading", { level: 3, name: "Programar clase en vivo" }),
      ).toBeNull(),
    ESPERA,
  )

const esperarClaseActiva = () =>
  screen.findByRole("heading", { level: 3, name: "Programar clase en vivo" }, ESPERA)

const avisosDados = () =>
  [...aviso.error.mock.calls, ...aviso.success.mock.calls].map(([texto]) => texto as unknown)

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-G01 · T-12 con otros disparadores de la recarga: pulsar «Clases en vivo» con la lista vieja
// y cancelar otra fila. El PUT lleva la versión con que se abrió «Editar».
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-G01 · la versión de «Editar» con más disparadores de recarga", () => {
  const DISPARADORES = [
    {
      nombre: "pulsar «Clases en vivo» con la lista vieja",
      disparar: async () => {
        vi.setSystemTime(new Date(Date.now() + 31_000))
        fireEvent.click(enlaceEnVivo())
        await Promise.resolve()
      },
    },
    {
      // Una fila de «Anteriores»: abrir la confirmación en la misma lista cerraría la edición (una a la vez).
      nombre: "cancelar una fila de «Anteriores»",
      disparar: async () => {
        const otra = await filaDe("Clase 4")
        fireEvent.click(within(otra).getByRole("button", { name: "Cancelar clase Clase 4" }))
        fireEvent.click(within(otra).getByRole("button", { name: "Sí, cancelar clase" }))
        await waitFor(() => expect(aviso.success).toHaveBeenCalledTimes(1), ESPERA)
      },
    },
  ] as const

  it.each(DISPARADORES)(
    "ATQ-VIVO-G01 ($nombre): el PUT lleva la versión con que se abrió la edición y llega T-34",
    async ({ disparar }) => {
      const { estado, fetchMock } = await montarEn("maestro")
      const { fila } = await abrirEdicion("Clase 2")
      const delServidor = sesionDelServidor(estado, 2)
      delServidor.titulo = "Clase 2"
      delServidor.version = 1
      delServidor.duracionMinutos = 90
      const antes = primerasPaginas(fetchMock, "proximas").length
      await disparar()
      await waitFor(
        () => expect(primerasPaginas(fetchMock, "proximas").length).toBeGreaterThan(antes),
        ESPERA,
      )
      await reposar()
      const formulario = fila.querySelector("form")
      if (formulario === null) throw new Error("Precondición: la edición sigue abierta")
      fireEvent.change(within(formulario).getByLabelText("Título"), {
        target: { value: "Mi cambio" },
      })
      fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      expect(await within(formulario).findByText(T34, undefined, ESPERA)).toBeInTheDocument()
      expect(versionesDelPut(fetchMock, 2)).toEqual([0])
      expect(delServidor.titulo).toBe("Clase 2")
    },
  )
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-G02 · Dos 409 seguidos: tras el primero, versionEditada toma la versión 1; si otra persona la
// vuelve a cambiar, el segundo PUT recibe otro 409 y la edición toma la versión 2; el tercero guarda.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-G02 · dos conflictos seguidos", () => {
  it("ATQ-VIVO-G02: las versiones del PUT son 0, 1 y 2; el último guarda y no pisa nada", async () => {
    const { estado, fetchMock } = await montarEn("maestro")
    const { fila, formulario } = await abrirEdicion("Clase 2")
    const delServidor = sesionDelServidor(estado, 2)
    delServidor.titulo = "Primera de otra persona"
    delServidor.version = 1
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(
      () =>
        expect((within(formulario).getByLabelText("Título") as HTMLInputElement).value).toBe(
          "Primera de otra persona",
        ),
      ESPERA,
    )
    delServidor.titulo = "Segunda de otra persona"
    delServidor.version = 2
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(
      () =>
        expect((within(formulario).getByLabelText("Título") as HTMLInputElement).value).toBe(
          "Segunda de otra persona",
        ),
      ESPERA,
    )
    fireEvent.change(within(formulario).getByLabelText("Título"), {
      target: { value: "La mía, al final" },
    })
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(fila.querySelector("form")).toBeNull(), ESPERA)
    expect(versionesDelPut(fetchMock, 2)).toEqual([0, 1, 2])
    expect(delServidor.titulo).toBe("La mía, al final")
  })
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-G03 · Cerrar sin guardar y volver a abrir después de una recarga con el cambio ajeno: la
// edición nueva toma la versión nueva y guarda sin un 409 innecesario.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-G03 · volver a abrir «Editar» tras un cambio ajeno", () => {
  it("ATQ-VIVO-G03: abre con los datos y la versión nuevos; el PUT lleva la 1 y guarda", async () => {
    const { estado, fetchMock } = await montarEn("maestro")
    const primera = await abrirEdicion("Clase 2")
    fireEvent.click(within(primera.formulario).getByRole("button", { name: "Cancelar" }))
    const delServidor = sesionDelServidor(estado, 2)
    delServidor.titulo = "Clase 2 de otra persona"
    delServidor.version = 1
    fireEvent.click(enlaceEnVivo())
    vi.setSystemTime(new Date(Date.now() + 31_000))
    fireEvent.click(enlaceEnVivo())
    const { fila, formulario } = await abrirEdicion("Clase 2 de otra persona")
    expect((within(formulario).getByLabelText("Título") as HTMLInputElement).value).toBe(
      "Clase 2 de otra persona",
    )
    fireEvent.change(within(formulario).getByLabelText("Título"), {
      target: { value: "Mía sobre la nueva" },
    })
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(fila.querySelector("form")).toBeNull(), ESPERA)
    expect(versionesDelPut(fetchMock, 2)).toEqual([1])
    expect(screen.queryByText(T34)).toBeNull()
  })
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-G04 · El 409 SESION_MODIFICADA llega después de que otra recarga de la lista falló con el PUT
// en vuelo. La recarga que pide el 409 todavía no falla: el formulario debe decir T-34, no T-39, y T-34
// sigue a la vista cuando llegan los datos nuevos (§E6.B.5: «T-34 sigue a la vista hasta el siguiente
// envío»).
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-G04 · un fallo de la lista con el PUT en vuelo", () => {
  it("ATQ-VIVO-G04: T-34 y no T-39; al llegar los datos nuevos, T-34 sigue y lo escrito se reemplaza", async () => {
    const cliente = nuevoCliente()
    const { estado, fetchMock } = await montarEn("maestro", undefined, cliente)
    const { formulario } = await abrirEdicion("Clase 2")
    const put = retenida()
    estado.falla = (llamada) => {
      if (llamada.metodo === "PUT") return put.promesa
      if (esLaPrimeraPagina(llamada, "proximas")) return sinRed()
      return null
    }
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(versionesDelPut(fetchMock, 2)).toHaveLength(1), ESPERA)
    await act(() =>
      cliente.invalidateQueries({ queryKey: ["envivo", "sesiones", CLASE_ID, "proximas"] }),
    )
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(T17, { id: ID_AVISO }), ESPERA)

    const delServidor = sesionDelServidor(estado, 2)
    delServidor.titulo = "Clase 2 de otra persona"
    delServidor.version = 1
    const lista = retenida()
    estado.falla = (llamada) => (esLaPrimeraPagina(llamada, "proximas") ? lista.promesa : null)
    put.soltar(errorJson(409, "SESION_MODIFICADA", "Otra persona cambió."))
    await reposar(200)
    expect(within(formulario).queryByText(T39), "la recarga del 409 todavía no falla").toBeNull()
    expect(within(formulario).getByText(T34)).toBeInTheDocument()

    estado.falla = () => null
    lista.soltar(paginaJson(claseDe(estado).proximas))
    await waitFor(
      () =>
        expect((within(formulario).getByLabelText("Título") as HTMLInputElement).value).toBe(
          "Clase 2 de otra persona",
        ),
      ESPERA,
    )
    expect(within(formulario).getByText(T34)).toBeInTheDocument()
  })
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-G05 · La clase se archiva **durante** el vuelo con la página desmontada (la persona se fue a
// «Avisos»). Al llegar un fallo de la red, el aviso no pide repetir: la clase ya es de solo lectura
// (decisión del humano, "Aviso sin pedir repetir"; T-13).
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-G05 · archivada con la página desmontada", () => {
  const ACCIONES = [
    {
      nombre: "Guardar cambios",
      esperado: SIN_PROMESA_GUARDAR,
      es: (llamada: Llamada) => llamada.metodo === "PUT",
      disparar: async () => {
        const { formulario } = await abrirEdicion("Clase 2")
        fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      },
    },
    {
      nombre: "Programar",
      esperado: SIN_PROMESA_GUARDAR,
      es: (llamada: Llamada) =>
        llamada.metodo === "POST" && llamada.url.pathname.endsWith("/sesiones-en-vivo"),
      disparar: async () => {
        const formulario = formularioDeProgramar()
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
      nombre: "Iniciar",
      esperado: SIN_PROMESA_ENTRAR,
      es: esLaEntrada,
      disparar: async () => {
        const fila = await filaDe("Clase 1")
        fireEvent.click(within(fila).getByRole("button", { name: "Iniciar Clase 1" }))
      },
    },
  ] as const

  it.each(ACCIONES)(
    "ATQ-VIVO-G05 ($nombre, red caída): un solo aviso, sin pedir repetir",
    async ({ esperado, es, disparar }) => {
      const cliente = nuevoCliente()
      const { estado, router } = await montarEn("maestro", undefined, cliente)
      const retencion = retenida()
      estado.falla = (llamada) => (es(llamada) ? retencion.promesa : null)
      await disparar()
      await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
      await act(() => router.navigate(AVISOS("maestro")))
      await screen.findByRole("list", { name: "Secciones de la clase" }, ESPERA)
      await archivarLaClase(estado, cliente, true)
      await reposar(300)
      retencion.soltar(sinRed())
      await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
      await reposar(200)
      expect(avisosDados()).toEqual([esperado])
    },
  )
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-G06 · La clase se archiva y se restaura **durante** el vuelo: al llegar la respuesta, la clase
// está activa, así que el aviso es el completo (la acción se puede repetir), nunca el sin promesa, y un
// conflicto no calla (sin aviso, la persona no sabe que su cambio no se guardó).
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-G06 · archivada y restaurada con la respuesta en vuelo", () => {
  const DESENLACES = [
    { nombre: "red caída", respuesta: () => sinRed(), esperado: T27 },
    {
      nombre: "409 SESION_MODIFICADA",
      respuesta: () => errorJson(409, "SESION_MODIFICADA", "Otra persona cambió."),
      esperado: T34,
    },
  ] as const

  it.each(DESENLACES)(
    "ATQ-VIVO-G06 (Guardar cambios, $nombre): con la clase activa otra vez, un aviso completo",
    async ({ respuesta, esperado }) => {
      const cliente = nuevoCliente()
      const { estado } = await montarEn("maestro", undefined, cliente)
      const { formulario } = await abrirEdicion("Clase 2")
      const retencion = retenida()
      estado.falla = ({ metodo }) => (metodo === "PUT" ? retencion.promesa : null)
      fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
      await archivarLaClase(estado, cliente, true)
      await esperarSoloLectura()
      await archivarLaClase(estado, cliente, false)
      await esperarClaseActiva()
      estado.falla = () => null
      retencion.soltar(respuesta())
      await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
      await reposar(200)
      expect(avisosDados()).toEqual([esperado])
    },
  )
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-G07 · Con la clase activa y la página montada, el aviso sin promesa nunca sale: cada acción
// con la red caída da su genérico completo.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-G07 · con la clase activa, los genéricos completos", () => {
  it("ATQ-VIVO-G07 (Sí, cancelar clase): T-28", async () => {
    const { estado } = await montarEn("maestro")
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? sinRed() : null)
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Cancelar clase Clase 2" }))
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
    expect(avisosDados()).toEqual([T28])
  })

  it("ATQ-VIVO-G07 (Iniciar): T-29", async () => {
    const { estado } = await montarEn("maestro")
    estado.falla = (llamada) => (esLaEntrada(llamada) ? sinRed() : null)
    const fila = await filaDe("Clase 1")
    fireEvent.click(within(fila).getByRole("button", { name: "Iniciar Clase 1" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
    expect(avisosDados()).toEqual([T29])
  })

  it("ATQ-VIVO-G07 (Guardar cambios): T-27 en el formulario, sin aviso", async () => {
    const { estado } = await montarEn("maestro")
    estado.falla = ({ metodo }) => (metodo === "PUT" ? sinRed() : null)
    const { formulario } = await abrirEdicion("Clase 2")
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    expect(await within(formulario).findByText(T27, undefined, ESPERA)).toBeInTheDocument()
    expect(avisosDados()).toEqual([])
  })

  it("ATQ-VIVO-G07 (Iniciar ahora, la entrada): T-29", async () => {
    const { estado } = await montarEn("maestro")
    estado.falla = (llamada) => (esLaEntrada(llamada) ? errorJson(500, "ERROR_INTERNO", "x") : null)
    const formulario = formularioDeProgramar()
    fireEvent.change(within(formulario).getByLabelText("Título"), {
      target: { value: "Ahora mismo" },
    })
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
    expect(avisosDados()).toEqual([T29])
  })
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-G08 · Con «Editar» abierto, una recarga trae la fila en otro estado (pasó a «Anteriores», otra
// persona la abrió o la canceló): el formulario se cierra sin aviso y el foco no cae en <body>.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-G08 · la fila cambia de estado con la edición abierta", () => {
  const CAMBIOS = [
    {
      nombre: "pasó a «Anteriores»",
      cambiar: (estado: Estado) => {
        const de = claseDe(estado)
        const fila = sesionDelServidor(estado, 2)
        de.proximas = de.proximas.filter((s) => s.id !== fila.id)
        de.pasadas = [fila, ...de.pasadas]
      },
    },
    {
      nombre: "otra persona la abrió",
      cambiar: (estado: Estado) => {
        sesionDelServidor(estado, 2).abierta = true
      },
    },
    {
      nombre: "otra persona la canceló",
      cambiar: (estado: Estado) => {
        const de = claseDe(estado)
        de.proximas = de.proximas.filter((s) => s.id !== idSesion(2))
      },
    },
  ] as const

  it.each(CAMBIOS)(
    "ATQ-VIVO-G08 ($nombre): el formulario se cierra sin aviso y el foco no queda en <body>",
    async ({ cambiar }) => {
      const cliente = nuevoCliente()
      const { estado, fetchMock } = await montarEn("maestro", undefined, cliente)
      const { formulario } = await abrirEdicion("Clase 2")
      within(formulario).getByLabelText("Título").focus()
      cambiar(estado)
      await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "sesiones", CLASE_ID] }))
      await waitFor(() => expect(formulario.isConnected).toBe(false), ESPERA)
      await reposar(200)
      expect(document.activeElement).not.toBe(document.body)
      expect(avisosDados()).toEqual([])
      expect(versionesDelPut(fetchMock, 2)).toEqual([])
    },
  )
})
