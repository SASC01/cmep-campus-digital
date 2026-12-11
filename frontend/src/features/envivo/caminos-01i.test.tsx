// ENVIVO-01i (§E-01i.2, §E-01i.3 y §E-01i.5): los caminos de «Grabaciones» y «Clases vinculadas»,
// con el router real (`rutas`) y el QueryClient de app/providers.tsx: las frases de recuperación, un
// caso por camino (VIVO-1I15), la vista montada de nuevo con su recarga en vuelo (1I16) y lo que marcan
// features/clases (1I17, que vive en features/clases/borrar-clase-01i.test.tsx: este módulo no importa
// los ganchos de otro, regla 9).
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

// ---------- El servidor doble de 01i (rutas 15, 17 y 19 a 21 de 01d y 01e, y ADMIN-01) ----------

type Rol = "estudiante" | "maestro" | "admin"
type Origen = "clase" | "sala" | "sin-sesion"

const ESPERA = { timeout: 5000 }
// Martes 1 de diciembre de 2026, 10:00 en la hora local (reloj fijo, que avanza con el tiempo real).
const AHORA = new Date(2026, 11, 1, 10, 0)
const EN_VIVO = "/admin/en-vivo"
const GRABACIONES = "/admin/en-vivo/grabaciones"
const VINCULOS = "/admin/en-vivo/vinculos"
const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const errorJson = (estado: number, codigo: string, mensaje: string) =>
  respuestaJson(estado, { error: { codigo, mensaje } })
const sinRed = () => Promise.reject(new TypeError("Failed to fetch"))
const sinCuerpo = () => new Response(null, { status: 204 })

const retenida = () => {
  let soltar: (respuesta: Response | Promise<Response>) => void = () => undefined
  const promesa = new Promise<Response>((resolver) => {
    soltar = resolver
  })
  return { promesa, soltar: (respuesta: Response | Promise<Response>) => soltar(respuesta) }
}

const uuid = (prefijo: string, n: number) =>
  `${prefijo}-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`
const idGrabacion = (n: number) => uuid("7a7b3c4d", n)
const idClase = (n: number) => uuid("2a2b3c4d", n)

interface ClaseDoble {
  id: string
  nombre: string
  archivada: boolean
}
interface GrabacionDoble {
  id: string
  titulo: string
  grabadaEn: string
  duracionSegundos: number | null
  claseIds: string[]
  origen: Origen
  antigua: boolean
}
interface VinculoDoble {
  claseId: string
  origenId: string
}
interface Llamada {
  metodo: string
  url: URL
  cuerpo: unknown
}

// La grabación n, grabada n horas antes de AHORA (la 1 es la más reciente).
const grabacion = (n: number, extra: Partial<GrabacionDoble> = {}): GrabacionDoble => ({
  id: idGrabacion(n),
  titulo: `Grabación ${String(n)}`,
  grabadaEn: new Date(AHORA.getTime() - n * 3_600_000).toISOString(),
  duracionSegundos: 3600,
  claseIds: [idClase(1)],
  origen: "clase",
  antigua: false,
  ...extra,
})

const clase = (n: number, nombre: string, archivada = false): ClaseDoble => ({
  id: idClase(n),
  nombre,
  archivada,
})

const crearServidor = (rol: Rol = "admin") => {
  const estado = {
    clases: [
      clase(1, "Historia A"),
      clase(2, "Cívica"),
      clase(3, "Historia B"),
      clase(4, "Biología A"),
      clase(5, "Biología B"),
      clase(6, "Biología C"),
    ],
    grabaciones: [grabacion(1), grabacion(2), grabacion(3)],
    vinculos: [] as VinculoDoble[],
    falla: (() => null) as (llamada: Llamada) => Response | Promise<Response> | null,
    // Si la página siguiente repite la primera fila de la lista (una fila que se movió de página).
    repetirEnLaSiguiente: false,
    sinCursorGrabadaEn: false,
    inesperadas: [] as string[],
  }
  const claseDe = (id: string) => estado.clases.find((c) => c.id === id)
  const vistaDeGrabacion = (g: GrabacionDoble) => ({
    id: g.id,
    titulo: g.titulo,
    grabadaEn: g.grabadaEn,
    duracionSegundos: g.duracionSegundos,
    provisional: true,
    clases: g.claseIds.flatMap((id) => {
      const encontrada = claseDe(id)
      return encontrada === undefined ? [] : [{ id, nombre: encontrada.nombre }]
    }),
    origen: g.origen,
  })
  const vistaDeClase = (c: ClaseDoble) => ({ id: c.id, nombre: c.nombre, archivada: c.archivada })
  const vistaDeVinculo = (v: VinculoDoble) => {
    const recibe = claseDe(v.claseId)
    const origen = claseDe(v.origenId)
    if (recibe === undefined || origen === undefined) throw new Error("Precondición: el vínculo")
    return {
      clase: vistaDeClase(recibe),
      origen: vistaDeClase(origen),
      creadoEn: "2026-11-01T00:00:00.000Z",
    }
  }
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
        nombre: "Dirección",
        email: "dir@ejemplo.mx",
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
    if (url.pathname === "/api/envivo/proximas") return respuestaJson(200, { proximas: [] })
    if (url.pathname === "/api/admin/salas" && metodo === "GET") {
      return respuestaJson(200, { salas: [], siguienteCursor: null, siguienteCursorInicio: null })
    }
    if (url.pathname === "/api/admin/grabaciones" && metodo === "GET") {
      const antigua = url.searchParams.get("antiguedad") === "mas-de-un-ano"
      const filas = estado.grabaciones.filter((g) => !antigua || g.antigua)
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
        grabaciones: [...repetida, ...pagina].map(vistaDeGrabacion),
        siguienteCursor: hay ? ultima.id : null,
        siguienteCursorGrabadaEn: hay && !estado.sinCursorGrabadaEn ? ultima.grabadaEn : null,
      })
    }
    const deLaGrabacion = /^\/api\/admin\/grabaciones\/([^/]+)$/.exec(url.pathname)
    if (deLaGrabacion !== null && metodo === "DELETE") {
      if (url.searchParams.get("confirmar") !== "borrar") {
        return errorJson(409, "CONFIRMACION_REQUERIDA", "Confirma el borrado de la grabación.")
      }
      const id = deLaGrabacion[1] ?? ""
      if (!estado.grabaciones.some((g) => g.id === id)) {
        return errorJson(404, "GRABACION_NO_ENCONTRADA", "Esa grabación ya no existe.")
      }
      estado.grabaciones = estado.grabaciones.filter((g) => g.id !== id)
      return sinCuerpo()
    }
    if (url.pathname === "/api/admin/vinculos" && metodo === "GET") {
      // El servidor los da en el orden de la clase que recibe (su id), con ese id como cursor.
      const filas = [...estado.vinculos].sort((a, b) => a.claseId.localeCompare(b.claseId))
      const limite = Number(url.searchParams.get("limite") ?? "20")
      const cursor = url.searchParams.get("cursor")
      const inicio = cursor === null ? 0 : filas.findIndex((v) => v.claseId === cursor) + 1
      const pagina = filas.slice(inicio, inicio + limite)
      const hay = filas.length > inicio + limite
      return respuestaJson(200, {
        vinculos: pagina.map(vistaDeVinculo),
        siguienteCursor: hay ? (pagina.at(-1)?.claseId ?? null) : null,
      })
    }
    const delVinculo = /^\/api\/admin\/clases\/([^/]+)\/vinculo$/.exec(url.pathname)
    if (delVinculo !== null) {
      const claseId = delVinculo[1] ?? ""
      if (metodo === "DELETE") {
        if (!estado.vinculos.some((v) => v.claseId === claseId)) {
          return errorJson(
            404,
            "VINCULO_NO_ENCONTRADO",
            "Esta clase no recibe de ninguna clase de origen.",
          )
        }
        estado.vinculos = estado.vinculos.filter((v) => v.claseId !== claseId)
        return sinCuerpo()
      }
      if (metodo === "PUT") {
        const { origenId } = cuerpo as { origenId: string }
        if (origenId === claseId) {
          return errorJson(
            409,
            "VINCULO_A_SI_MISMA",
            "Una clase no puede recibir de sí misma. Elige otra clase de origen.",
          )
        }
        const nuevo = { claseId, origenId }
        estado.vinculos = [...estado.vinculos.filter((v) => v.claseId !== claseId), nuevo]
        return respuestaJson(200, { vinculo: vistaDeVinculo(nuevo) })
      }
    }
    if (url.pathname === "/api/admin/clases" && metodo === "GET") {
      // El servidor las da por fecha de creación (aquí, el orden del arreglo), no por nombre.
      const activas = estado.clases.filter((c) => !c.archivada)
      const limite = Number(url.searchParams.get("limite") ?? "20")
      const cursor = url.searchParams.get("cursor")
      const inicio = cursor === null ? 0 : activas.findIndex((c) => c.id === cursor) + 1
      const pagina = activas.slice(inicio, inicio + limite)
      const hay = activas.length > inicio + limite
      return respuestaJson(200, {
        clases: pagina.map((c) => ({
          id: c.id,
          nombre: c.nombre,
          maestros: [{ id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }],
          alumnos: 3,
          creadoEn: "2026-01-01T00:00:00.000Z",
          archivadaEn: null,
        })),
        total: activas.length,
        siguienteCursor: hay ? (pagina.at(-1)?.id ?? null) : null,
      })
    }
    estado.inesperadas.push(`${metodo} ${url.pathname}${url.search}`)
    return errorJson(500, "ERROR_INTERNO", "no esperada")
  })
  vi.stubGlobal("fetch", fetchMock)
  return { estado, fetchMock }
}

type FetchMock = ReturnType<typeof crearServidor>["fetchMock"]

const llamadasDe = (fetchMock: FetchMock, metodo: string, pathname: string | RegExp) =>
  fetchMock.mock.calls
    .filter(([, init]) => (init?.method ?? "GET") === metodo)
    .map(([entrada, init]) => ({
      url: new URL(String(entrada), "http://x"),
      cuerpo: typeof init?.body === "string" ? (JSON.parse(init.body) as unknown) : undefined,
    }))
    .filter(({ url }) =>
      typeof pathname === "string" ? url.pathname === pathname : pathname.test(url.pathname),
    )

const nuevoCliente = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
  })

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

// La fila cuyo primer texto de celda es `texto`.
const buscarFila = (texto: string) =>
  screen
    .queryAllByRole("row")
    .find((fila) => fila.querySelector("td")?.firstChild?.textContent === texto) ?? null

const filaDe = async (texto: string) => {
  let fila: HTMLElement | null = null
  await waitFor(() => {
    fila = buscarFila(texto)
    expect(fila, `Precondición: la fila «${texto}»`).not.toBeNull()
  }, ESPERA)
  if (fila === null) throw new Error(`Precondición: la fila «${texto}»`)
  return fila as HTMLElement
}

const control = () => screen.getByRole("list", { name: "Secciones de En vivo" })

beforeAll(async () => {
  await import("@/app/router")
}, 60_000)

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], shouldAdvanceTime: true, now: AHORA })
  aviso.mockClear()
  aviso.success.mockClear()
  aviso.error.mockClear()
  vi.mocked(irA).mockClear()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

// Que los avisos de error no se usen en una prueba que no los espera.
const sinAvisos = () => {
  expect(aviso.error).not.toHaveBeenCalled()
  expect(aviso.success).not.toHaveBeenCalled()
}

const EI11 = "No pudimos cargar las grabaciones. Revisa tu conexión e inténtalo de nuevo."
const EI12 = "No pudimos actualizar las grabaciones. Mostramos la última versión que tenemos."
const EI13 =
  "Las grabaciones cambiaron mientras las veías. Vuelve a abrir Grabaciones para verlas completas."
const EI19 = "No pudimos borrar la grabación. Inténtalo de nuevo."
const EI25 = "No pudimos vincular la clase. Inténtalo de nuevo."
const EI26 = "Clase vinculada."
const EI29 = "No pudimos cargar las clases vinculadas. Revisa tu conexión e inténtalo de nuevo."
const EI29_RECARGA =
  "No pudimos actualizar las clases vinculadas. Mostramos la última versión que tenemos."
const EI31 = "No pudimos quitar el vínculo. Inténtalo de nuevo."
const S19 = "No pudimos cargar las clases. Revisa tu conexión e inténtalo de nuevo."

const opcionDelControl = (nombre: string) => within(control()).getByRole("link", { name: nombre })

const listasDeGrabaciones = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "GET", "/api/admin/grabaciones")

type Camino = "pulsar" | "otra-opcion" | "historial" | "filtro"

// Recorre el camino con que la persona vuelve a pedir lo que la frase promete. `opcion` es la del
// control de la vista; `otra`, la opción a la que se va y de la que se vuelve.
const recorrer = async (
  camino: Camino,
  router: Awaited<ReturnType<typeof montar>>["router"],
  opcion: string,
  otra: string,
) => {
  if (camino === "pulsar") {
    fireEvent.click(opcionDelControl(opcion))
    return
  }
  if (camino === "otra-opcion") {
    fireEvent.click(opcionDelControl(otra))
    await waitFor(
      () => expect(opcionDelControl(otra)).toHaveAttribute("aria-current", "page"),
      ESPERA,
    )
    await reposar()
    fireEvent.click(opcionDelControl(opcion))
    return
  }
  if (camino === "historial") {
    await act(() => router.navigate(-1))
    await waitFor(
      () => expect(opcionDelControl(opcion)).not.toHaveAttribute("aria-current", "page"),
      ESPERA,
    )
    await reposar()
    await act(() => router.navigate(1))
    return
  }
  const filtro = screen.getByRole("combobox", { name: "Mostrar" })
  fireEvent.change(filtro, { target: { value: "mas-de-un-ano" } })
  await waitFor(
    () => expect(router.state.location.search).toBe("?antiguedad=mas-de-un-ano"),
    ESPERA,
  )
  await reposar()
  fireEvent.change(screen.getByRole("combobox", { name: "Mostrar" }), {
    target: { value: "todas" },
  })
}

describe("VIVO-1I15 · las frases de recuperación, un caso por camino", () => {
  const veinticinco = () => Array.from({ length: 25 }, (_, i) => grabacion(i + 1))

  it.each([
    ["pulsar «Grabaciones» estando en ella", "pulsar"],
    ["ir a «Salas» y volver", "otra-opcion"],
    ["atrás y adelante del historial", "historial"],
    ["cambiar el filtro y volver", "filtro"],
  ] as const)(
    "VIVO-1I15 (1, EI-11, %s): vuelve a pedir la lista y la frase desaparece",
    async (_caso, camino) => {
      const { estado, fetchMock } = crearServidor()
      estado.falla = ({ url }) =>
        url.pathname === "/api/admin/grabaciones" ? errorJson(500, "ERROR_INTERNO", "x") : null
      const { router } = await montar([EN_VIVO, GRABACIONES])
      await screen.findByText(EI11, {}, ESPERA)
      const antes = listasDeGrabaciones(fetchMock).length
      estado.falla = () => null
      await recorrer(camino, router, "Grabaciones", "Salas")
      await filaDe("Grabación 1")
      expect(screen.queryByText(EI11)).toBeNull()
      expect(listasDeGrabaciones(fetchMock).length).toBeGreaterThan(antes)
    },
  )

  it.each([
    ["pulsar «Grabaciones» estando en ella", "pulsar"],
    ["ir a «Clases vinculadas» y volver", "otra-opcion"],
    ["atrás y adelante del historial", "historial"],
    ["cambiar el filtro y volver", "filtro"],
  ] as const)(
    "VIVO-1I15 (1, EI-13, %s): vuelve a pedir la lista y la frase desaparece",
    async (_caso, camino) => {
      const { estado } = crearServidor()
      estado.grabaciones = veinticinco()
      const { router } = await montar([EN_VIVO, GRABACIONES])
      await filaDe("Grabación 1")
      estado.falla = ({ url }) =>
        url.searchParams.has("cursor") ? errorJson(400, "VALIDACION", "cursor: no es válido") : null
      fireEvent.click(screen.getByRole("button", { name: "Ver más grabaciones" }))
      await screen.findByText(EI13, {}, ESPERA)
      estado.falla = () => null
      await recorrer(camino, router, "Grabaciones", "Clases vinculadas")
      await filaDe("Grabación 1")
      expect(screen.queryByText(EI13)).toBeNull()
      expect(screen.getByRole("button", { name: "Ver más grabaciones" })).toBeInTheDocument()
    },
  )

  it.each([
    ["pulsar «Clases vinculadas» estando en ella", "pulsar"],
    ["ir a «Grabaciones» y volver", "otra-opcion"],
    ["atrás y adelante del historial", "historial"],
  ] as const)(
    "VIVO-1I15 (2, EI-29, %s): vuelve a pedir la tabla y la frase desaparece",
    async (_caso, camino) => {
      const { estado } = crearServidor()
      estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
      estado.falla = ({ url }) =>
        url.pathname === "/api/admin/vinculos" ? errorJson(500, "ERROR_INTERNO", "x") : null
      const { router } = await montar([EN_VIVO, VINCULOS])
      await screen.findByText(EI29, {}, ESPERA)
      estado.falla = () => null
      await recorrer(camino, router, "Clases vinculadas", "Grabaciones")
      await filaDe("Biología B")
      expect(screen.queryByText(EI29)).toBeNull()
    },
  )

  it("VIVO-1I15 (3a, S-19 con opciones): «Cargar más clases» repite la página y las opciones crecen", async () => {
    const { estado } = crearServidor()
    estado.clases = Array.from({ length: 101 }, (_, i) =>
      clase(i + 1, `Grupo ${String(i + 1).padStart(3, "0")}`),
    )
    await montar([VINCULOS])
    await screen.findByRole("combobox", { name: "Clase que recibe" }, ESPERA)
    estado.falla = ({ url }) =>
      url.pathname === "/api/admin/clases" && url.searchParams.has("cursor") ? sinRed() : null
    fireEvent.click(screen.getByRole("button", { name: "Cargar más clases" }))
    await waitFor(
      () => expect(aviso.error).toHaveBeenCalledWith(S19, { id: "envivo-vinculos-recarga" }),
      ESPERA,
    )
    estado.falla = () => null
    fireEvent.click(screen.getByRole("button", { name: "Cargar más clases" }))
    await waitFor(
      () =>
        expect(
          within(screen.getByRole("combobox", { name: "Clase que recibe" })).getAllByRole("option"),
        ).toHaveLength(102),
      ESPERA,
    )
  })

  it.each([
    ["pulsar «Clases vinculadas» estando en ella", "pulsar"],
    ["ir a «Salas» y volver", "otra-opcion"],
    ["atrás y adelante del historial", "historial"],
  ] as const)(
    "VIVO-1I15 (3, S-19 sin opciones, %s): vuelve a pedir las clases y los campos vuelven",
    async (_caso, camino) => {
      const { estado } = crearServidor()
      estado.falla = ({ url }) =>
        url.pathname === "/api/admin/clases" ? errorJson(500, "ERROR_INTERNO", "x") : null
      const { router } = await montar([EN_VIVO, VINCULOS])
      await screen.findByText(S19, {}, ESPERA)
      estado.falla = () => null
      await recorrer(camino, router, "Clases vinculadas", "Salas")
      await screen.findByRole("combobox", { name: "Clase que recibe" }, ESPERA)
      expect(screen.queryByText(S19)).toBeNull()
    },
  )

  it("VIVO-1I15 (4a, EI-19): repetir «Sí, borrar grabación» manda la petición otra vez y termina bien", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? sinRed() : null)
    await montar([GRABACIONES])
    fireEvent.click(within(await filaDe("Grabación 1")).getByRole("button", { name: /^Borrar/ }))
    const dialogo = await screen.findByRole("dialog", {}, ESPERA)
    fireEvent.click(within(dialogo).getByRole("button", { name: "Sí, borrar grabación" }))
    await within(dialogo).findByText(EI19, {}, ESPERA)
    estado.falla = () => null
    fireEvent.click(within(dialogo).getByRole("button", { name: "Sí, borrar grabación" }))
    await waitFor(() => expect(buscarFila("Grabación 1")).toBeNull(), ESPERA)
    expect(llamadasDe(fetchMock, "DELETE", /^\/api\/admin\/grabaciones\//)).toHaveLength(2)
  })

  it("VIVO-1I15 (4b, EI-19): cerrar, volver a abrir «Borrar» y confirmar; el diálogo empieza sin el error", async () => {
    const { estado } = crearServidor()
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? sinRed() : null)
    await montar([GRABACIONES])
    const abrir = async () => {
      fireEvent.click(within(await filaDe("Grabación 1")).getByRole("button", { name: /^Borrar/ }))
      return screen.findByRole("dialog", {}, ESPERA)
    }
    let dialogo = await abrir()
    fireEvent.click(within(dialogo).getByRole("button", { name: "Sí, borrar grabación" }))
    await within(dialogo).findByText(EI19, {}, ESPERA)
    fireEvent.click(within(dialogo).getByRole("button", { name: "Cancelar" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), ESPERA)
    estado.falla = () => null
    dialogo = await abrir()
    expect(within(dialogo).queryByText(EI19)).toBeNull()
    fireEvent.click(within(dialogo).getByRole("button", { name: "Sí, borrar grabación" }))
    await waitFor(() => expect(buscarFila("Grabación 1")).toBeNull(), ESPERA)
  })

  it("VIVO-1I15 (4a, EI-25): repetir «Vincular» manda la petición otra vez y termina bien", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.falla = ({ metodo }) => (metodo === "PUT" ? sinRed() : null)
    await montar([VINCULOS])
    const clase5 = await screen.findByRole("combobox", { name: "Clase que recibe" }, ESPERA)
    fireEvent.change(clase5, { target: { value: idClase(5) } })
    fireEvent.change(screen.getByRole("combobox", { name: "Clase de origen" }), {
      target: { value: idClase(4) },
    })
    fireEvent.click(screen.getByRole("button", { name: "Vincular" }))
    await screen.findByText(EI25, {}, ESPERA)
    estado.falla = () => null
    fireEvent.click(screen.getByRole("button", { name: "Vincular" }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI26), ESPERA)
    expect(screen.queryByText(EI25)).toBeNull()
    expect(llamadasDe(fetchMock, "PUT", /\/vinculo$/)).toHaveLength(2)
  })

  it.each([
    ["(4a) repetir «Sí, quitar vínculo»", false],
    ["(4b) «No quitar» y volver a pedir la confirmación", true],
  ])(
    "VIVO-1I15 (EI-31, %s): manda la petición otra vez y termina bien",
    async (_caso, volverAPedir) => {
      const { estado, fetchMock } = crearServidor()
      estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
      estado.falla = ({ metodo }) => (metodo === "DELETE" ? sinRed() : null)
      await montar([VINCULOS])
      const fila = await filaDe("Biología B")
      fireEvent.click(within(fila).getByRole("button", { name: /^Quitar vínculo/ }))
      fireEvent.click(
        await within(fila).findByRole("button", { name: "Sí, quitar vínculo" }, ESPERA),
      )
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(EI31), ESPERA)
      estado.falla = () => null
      if (volverAPedir) {
        fireEvent.click(within(fila).getByRole("button", { name: "No quitar" }))
        fireEvent.click(
          await within(fila).findByRole("button", { name: /^Quitar vínculo/ }, ESPERA),
        )
      }
      fireEvent.click(
        await within(fila).findByRole("button", { name: "Sí, quitar vínculo" }, ESPERA),
      )
      await waitFor(() => expect(buscarFila("Biología B")).toBeNull(), ESPERA)
      expect(llamadasDe(fetchMock, "DELETE", /\/vinculo$/)).toHaveLength(2)
    },
  )

  it("VIVO-1I15 (VC-01 y EI-24): elegir otra opción y «Vincular» manda la petición", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.falla = ({ metodo, cuerpo }) =>
      metodo === "PUT" && (cuerpo as { origenId: string }).origenId === idClase(4)
        ? errorJson(409, "CLASE_DE_ORIGEN_ARCHIVADA", "x")
        : null
    await montar([VINCULOS])
    const campo = await screen.findByRole("combobox", { name: "Clase que recibe" }, ESPERA)
    fireEvent.change(campo, { target: { value: idClase(5) } })
    fireEvent.change(screen.getByRole("combobox", { name: "Clase de origen" }), {
      target: { value: idClase(4) },
    })
    fireEvent.click(screen.getByRole("button", { name: "Vincular" }))
    await screen.findByText("La clase de origen está archivada.", {}, ESPERA)
    fireEvent.change(screen.getByRole("combobox", { name: "Clase de origen" }), {
      target: { value: idClase(6) },
    })
    fireEvent.click(screen.getByRole("button", { name: "Vincular" }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI26), ESPERA)
    expect(llamadasDe(fetchMock, "PUT", /\/vinculo$/)).toHaveLength(2)
  })
})

describe("VIVO-1I16 · la vista montada de nuevo con la lista conservada y su recarga en vuelo", () => {
  it.each([
    ["Grabaciones", GRABACIONES, "/api/admin/grabaciones", "Grabación 1", EI11, EI12],
    ["Clases vinculadas", VINCULOS, "/api/admin/vinculos", "Biología B", EI29, EI29_RECARGA],
  ])(
    "VIVO-1I16 (%s): la lista sigue sin la frase de carga; al soltarla con éxito, la nueva; con otro fallo de red, se queda y un aviso",
    async (opcion, ruta, pathname, primera, frase, recarga) => {
      for (const desenlace of ["exito", "red"] as const) {
        const { estado } = crearServidor()
        estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
        const cliente = nuevoCliente()
        const { vista } = await montar([ruta], cliente)
        await filaDe(primera)
        fireEvent.click(opcionDelControl("Salas"))
        await waitFor(
          () => expect(opcionDelControl("Salas")).toHaveAttribute("aria-current", "page"),
          ESPERA,
        )
        await act(() => cliente.invalidateQueries({ queryKey: ["envivo"], refetchType: "none" }))
        const espera = retenida()
        estado.falla = ({ url, metodo }) =>
          metodo === "GET" && url.pathname === pathname ? espera.promesa : null
        fireEvent.click(opcionDelControl(opcion))
        await filaDe(primera)
        await reposar()
        expect(screen.queryByText(frase)).toBeNull()
        if (desenlace === "exito") {
          estado.falla = () => null
          estado.grabaciones = [grabacion(9, { titulo: "Grabación nueva" }), ...estado.grabaciones]
          estado.vinculos = [...estado.vinculos, { claseId: idClase(1), origenId: idClase(2) }]
          espera.soltar(
            pathname === "/api/admin/grabaciones"
              ? respuestaJson(200, {
                  grabaciones: [
                    {
                      id: idGrabacion(9),
                      titulo: "Grabación nueva",
                      grabadaEn: new Date(AHORA.getTime() - 1_000).toISOString(),
                      duracionSegundos: 60,
                      provisional: true,
                      clases: [],
                      origen: "sala",
                    },
                  ],
                  siguienteCursor: null,
                  siguienteCursorGrabadaEn: null,
                })
              : respuestaJson(200, {
                  vinculos: [
                    {
                      clase: { id: idClase(1), nombre: "Historia A", archivada: false },
                      origen: { id: idClase(2), nombre: "Cívica", archivada: false },
                      creadoEn: "2026-11-01T00:00:00.000Z",
                    },
                  ],
                  siguienteCursor: null,
                }),
          )
          await waitFor(() => expect(buscarFila(primera)).toBeNull(), ESPERA)
          expect(
            buscarFila(pathname === "/api/admin/grabaciones" ? "Grabación nueva" : "Historia A"),
          ).not.toBeNull()
          sinAvisos()
        } else {
          estado.falla = ({ url, metodo }) =>
            metodo === "GET" && url.pathname === pathname ? sinRed() : null
          espera.soltar(sinRed())
          await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
          expect(aviso.error.mock.calls[0]?.[0]).toBe(recarga)
          expect(buscarFila(primera)).not.toBeNull()
          expect(screen.queryByText(frase)).toBeNull()
        }
        vista.unmount()
        aviso.error.mockClear()
        aviso.success.mockClear()
      }
    },
  )
})
