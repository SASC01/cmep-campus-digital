// Ataque del Tester (ENVIVO-01f, ronda 3): el aviso de una respuesta tardía decidido al llegar (la caché
// del detalle de la clase) y T-14 con fallosDeLaListaRef. El arnés es una copia del de la ronda 2
// (envivo-01f-r2.ataque.test.tsx), que copia el de la ronda 1 y el de caminos-01f.test.tsx.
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
// Ayudas de la ronda 2 (archivar y restaurar por el servidor doble y la caché, y los avisos dados).
// ---------------------------------------------------------------------------------------------------

const T28 = "No pudimos cancelar la clase en vivo. Inténtalo de nuevo."
const SIN_PROMESA_GUARDAR = "No pudimos guardar la clase en vivo."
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
// Ataque del Tester, ENVIVO-01f ronda 3: el aviso decidido al llegar la respuesta (la caché del detalle
// de la clase), fallosDeLaListaRef (T-14) y sus vecinos.
// ---------------------------------------------------------------------------------------------------

const SIN_PROMESA_CANCELAR = "No pudimos cancelar la clase en vivo."
const T30 = "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos."
const T32 =
  "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos."
const T37 = "No tienes acceso a esta clase."

// El detalle de la clase en la caché, con la fecha de archivado puesta o quitada, sin pasar por React.
const ponerArchivadaEnLaCache = (cliente: QueryClient, archivada: boolean) => {
  const actual = cliente.getQueryData<{ clase: Record<string, unknown> }>(["clases", CLASE_ID])
  if (actual === undefined) throw new Error("Precondición: el detalle de la clase en la caché")
  cliente.setQueryData(["clases", CLASE_ID], {
    clase: { ...actual.clase, archivadaEn: archivada ? ARCHIVADA_EN : null },
  })
}

const abrirConfirmacion = async (titulo: string) => {
  const fila = await filaDe(titulo)
  fireEvent.click(within(fila).getByRole("button", { name: `Cancelar clase ${titulo}` }))
  return fila
}

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-H01 · El hueco entre la caché y el render: el detalle de la clase llega archivado en el mismo
// tic que el error de la acción, con el formulario o la confirmación todavía montados. Sale el aviso que
// no pide repetir, nunca el MensajeError del formulario ni el genérico completo.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-H01 · el hueco entre la caché del detalle y el render", () => {
  it("ATQ-VIVO-H01 (Guardar cambios, red caída): el aviso sin promesa y ningún MensajeError en el formulario", async () => {
    const cliente = nuevoCliente()
    const { estado } = await montarEn("maestro", undefined, cliente)
    const { formulario } = await abrirEdicion("Clase 2")
    const retencion = retenida()
    estado.falla = ({ metodo }) => (metodo === "PUT" ? retencion.promesa : null)
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
    claseDe(estado).archivada = true
    ponerArchivadaEnLaCache(cliente, true)
    retencion.soltar(sinRed())
    await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
    await reposar(200)
    expect(avisosDados()).toEqual([SIN_PROMESA_GUARDAR])
    expect(screen.queryByText(T27)).toBeNull()
  })

  it("ATQ-VIVO-H01 (Programar, 500): el aviso sin promesa", async () => {
    const cliente = nuevoCliente()
    const { estado } = await montarEn("maestro", undefined, cliente)
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/sesiones-en-vivo") ? retencion.promesa : null
    const formulario = formularioDeProgramar()
    fireEvent.change(within(formulario).getByLabelText("Título"), { target: { value: "Repaso" } })
    fireEvent.change(within(formulario).getByLabelText("Fecha y hora"), {
      target: { value: FUTURA },
    })
    fireEvent.click(within(formulario).getByRole("button", { name: "Programar" }))
    await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
    claseDe(estado).archivada = true
    ponerArchivadaEnLaCache(cliente, true)
    retencion.soltar(errorJson(500, "ERROR_INTERNO", "x"))
    await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
    await reposar(200)
    expect(avisosDados()).toEqual([SIN_PROMESA_GUARDAR])
    expect(screen.queryByText(T27)).toBeNull()
  })

  it("ATQ-VIVO-H01 (Sí, cancelar clase, red caída): el aviso sin promesa", async () => {
    const cliente = nuevoCliente()
    const { estado } = await montarEn("maestro", undefined, cliente)
    const retencion = retenida()
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? retencion.promesa : null)
    const fila = await abrirConfirmacion("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
    claseDe(estado).archivada = true
    ponerArchivadaEnLaCache(cliente, true)
    retencion.soltar(sinRed())
    await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
    await reposar(200)
    expect(avisosDados()).toEqual([SIN_PROMESA_CANCELAR])
  })
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-H02 · Dos acciones en vuelo («Guardar cambios» en «Próximas» y «Sí, cancelar clase» en
// «Anteriores»): un aviso por acción, el que corresponde al estado de la clase al llegar cada respuesta.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-H02 · dos acciones en vuelo con la clase archivada o restaurada", () => {
  const CASOS = [
    {
      nombre: "archivada al llegar",
      restaurar: false,
      esperado: [SIN_PROMESA_CANCELAR, SIN_PROMESA_GUARDAR],
    },
    { nombre: "restaurada al llegar", restaurar: true, esperado: [T27, T28] },
  ] as const

  it.each(CASOS)(
    "ATQ-VIVO-H02 ($nombre, red caída en las dos): un aviso por acción, el que toca",
    async ({ restaurar, esperado }) => {
      const cliente = nuevoCliente()
      const { estado } = await montarEn("maestro", undefined, cliente)
      const put = retenida()
      const borrado = retenida()
      estado.falla = ({ metodo }) => {
        if (metodo === "PUT") return put.promesa
        if (metodo === "DELETE") return borrado.promesa
        return null
      }
      const { formulario } = await abrirEdicion("Clase 2")
      fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      const anterior = await abrirConfirmacion("Clase 4")
      fireEvent.click(within(anterior).getByRole("button", { name: "Sí, cancelar clase" }))
      await waitFor(() => expect(cliente.isMutating()).toBe(2), ESPERA)

      await archivarLaClase(estado, cliente, true)
      await esperarSoloLectura()
      if (restaurar) {
        await archivarLaClase(estado, cliente, false)
        await esperarClaseActiva()
      }
      put.soltar(sinRed())
      borrado.soltar(sinRed())
      await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
      await reposar(200)
      expect([...avisosDados()].sort()).toEqual([...esperado].sort())
    },
  )
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-H03 · T-14 con dos 409 seguidos y una recarga ajena que falla entre los dos: T-39 solo si falla
// la recarga que pidió un 409; T-34 en cada conflicto; lo escrito se reemplaza al llegar los datos.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-H03 · dos conflictos con una recarga ajena fallida en medio", () => {
  it("ATQ-VIVO-H03 (la recarga del segundo 409 llega bien): nunca T-39; T-34 y los datos de la versión 2", async () => {
    const cliente = nuevoCliente()
    const { estado, fetchMock } = await montarEn("maestro", undefined, cliente)
    const { formulario } = await abrirEdicion("Clase 2")
    const delServidor = sesionDelServidor(estado, 2)
    delServidor.titulo = "Versión 1 de otra persona"
    delServidor.version = 1
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(
      () =>
        expect((within(formulario).getByLabelText("Título") as HTMLInputElement).value).toBe(
          "Versión 1 de otra persona",
        ),
      ESPERA,
    )
    expect(within(formulario).getByText(T34)).toBeInTheDocument()

    estado.falla = (llamada) => (esLaPrimeraPagina(llamada, "proximas") ? sinRed() : null)
    await act(() =>
      cliente.invalidateQueries({ queryKey: ["envivo", "sesiones", CLASE_ID, "proximas"] }),
    )
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(T17, { id: ID_AVISO }), ESPERA)
    await reposar()
    expect(
      within(formulario).queryByText(T39),
      "una recarga ajena no es la del conflicto",
    ).toBeNull()
    estado.falla = () => null

    fireEvent.change(within(formulario).getByLabelText("Título"), {
      target: { value: "Mi segundo intento" },
    })
    delServidor.titulo = "Versión 2 de otra persona"
    delServidor.version = 2
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(
      () =>
        expect((within(formulario).getByLabelText("Título") as HTMLInputElement).value).toBe(
          "Versión 2 de otra persona",
        ),
      ESPERA,
    )
    await reposar()
    expect(within(formulario).getByText(T34)).toBeInTheDocument()
    expect(within(formulario).queryByText(T39)).toBeNull()
    expect(versionesDelPut(fetchMock, 2)).toEqual([0, 1])
  })

  it("ATQ-VIVO-H03 (la recarga del segundo 409 falla): T-39 entonces y solo entonces; lo escrito se conserva", async () => {
    const cliente = nuevoCliente()
    const { estado } = await montarEn("maestro", undefined, cliente)
    const { formulario } = await abrirEdicion("Clase 2")
    const delServidor = sesionDelServidor(estado, 2)
    delServidor.version = 1
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    expect(await within(formulario).findByText(T34, undefined, ESPERA)).toBeInTheDocument()
    await reposar()

    estado.falla = (llamada) => (esLaPrimeraPagina(llamada, "proximas") ? sinRed() : null)
    await act(() =>
      cliente.invalidateQueries({ queryKey: ["envivo", "sesiones", CLASE_ID, "proximas"] }),
    )
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
    await reposar()
    expect(within(formulario).queryByText(T39)).toBeNull()

    fireEvent.change(within(formulario).getByLabelText("Título"), {
      target: { value: "Mi segundo intento" },
    })
    delServidor.version = 2
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    expect(await within(formulario).findByText(T39, undefined, ESPERA)).toBeInTheDocument()
    expect(within(formulario).queryByText(T34)).toBeNull()
    expect((within(formulario).getByLabelText("Título") as HTMLInputElement).value).toBe(
      "Mi segundo intento",
    )
  })
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-H04 · La entrada con la fila desmontada por la solo lectura y la clase restaurada antes de la
// respuesta: con la clase activa, el aviso completo de cada código.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-H04 · la entrada con la clase restaurada antes de la respuesta", () => {
  const CASOS = [
    {
      nombre: "«Iniciar», 503 ENVIVO_NO_DISPONIBLE",
      rol: "maestro",
      boton: "Iniciar Clase 1",
      respuesta: () => errorJson(503, "ENVIVO_NO_DISPONIBLE", "x"),
      esperado: T32,
    },
    {
      nombre: "«Entrar», 409 CLASE_EN_VIVO_NO_INICIADA",
      rol: "estudiante",
      boton: "Entrar a Clase 1",
      respuesta: () => errorJson(409, "CLASE_EN_VIVO_NO_INICIADA", "x"),
      esperado: T30,
    },
    {
      nombre: "«Iniciar», 500",
      rol: "maestro",
      boton: "Iniciar Clase 1",
      respuesta: () => errorJson(500, "ERROR_INTERNO", "x"),
      esperado: T29,
    },
  ] as const

  it.each(CASOS)(
    "ATQ-VIVO-H04 ($nombre): un solo aviso, el completo, y la pestaña cerrada",
    async ({ rol, boton, respuesta, esperado }) => {
      const cliente = nuevoCliente()
      const { estado } = await montarEn(rol, undefined, cliente)
      const retencion = retenida()
      estado.falla = (llamada) => (esLaEntrada(llamada) ? retencion.promesa : null)
      const fila = await filaDe("Clase 1")
      fireEvent.click(within(fila).getByRole("button", { name: boton }))
      await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
      claseDe(estado).archivada = true
      ponerArchivadaEnLaCache(cliente, true)
      await reposar()
      claseDe(estado).archivada = false
      ponerArchivadaEnLaCache(cliente, false)
      await reposar()
      retencion.soltar(respuesta())
      await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
      await reposar(200)
      expect(avisosDados()).toEqual([esperado])
      expect(pestana.close).toHaveBeenCalledTimes(1)
      expect(pestana.location.replace).not.toHaveBeenCalled()
    },
  )
})

// ---------------------------------------------------------------------------------------------------
// ATQ-VIVO-H05 · La observación del manager: tras un 409 SESION_MODIFICADA, la recarga que pide falla con
// un 403 SIN_ACCESO_A_LA_CLASE (no lo redirige apiClient). Qué ve la persona: la lista se reemplaza por
// T-37 y el formulario ya no está, así que T-39 («Revisa tu conexión…») no llega a verse; el foco no cae
// en <body>.
// ---------------------------------------------------------------------------------------------------
describe("ATQ-VIVO-H05 · 409 seguido de una recarga con 403", () => {
  it("ATQ-VIVO-H05: T-37 en «Próximas», sin formulario ni T-39 a la vista, y el foco fuera de <body>", async () => {
    const { estado } = await montarEn("maestro")
    const { formulario } = await abrirEdicion("Clase 2")
    within(formulario).getByLabelText("Título").focus()
    sesionDelServidor(estado, 2).version = 1
    estado.falla = (llamada) =>
      esLaPrimeraPagina(llamada, "proximas")
        ? errorJson(403, "SIN_ACCESO_A_LA_CLASE", "No tienes acceso a esta clase.")
        : null
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    expect(await screen.findByText(T37, undefined, ESPERA)).toBeInTheDocument()
    await reposar(200)
    expect(formulario.isConnected).toBe(false)
    expect(screen.queryByText(T39)).toBeNull()
    expect(document.activeElement).not.toBe(document.body)
    expect(aviso.error).not.toHaveBeenCalledWith(T39)
  })
})
