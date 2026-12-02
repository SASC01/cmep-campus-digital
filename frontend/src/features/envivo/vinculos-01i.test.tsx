// ENVIVO-01i (§E-01i.1 a §E-01i.5): «Clases vinculadas» de «En vivo» del administrador, con el router
// real (`rutas`) y el QueryClient de app/providers.tsx: la vista (VIVO-1I09), vincular (1I10) y sus
// errores (1I11), los VALIDACION fuera de contrato (1I12), las clases para vincular (1I13), quitar
// (1I14) y la confirmación de cambiar de origen (1I22, M-01 y DH-53 (a)).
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

const seccionDe = (nombre: string) => {
  const encabezado = screen.getByRole("heading", { level: 2, name: nombre })
  const seccion = encabezado.closest("section")
  if (seccion === null) throw new Error(`Precondición: la sección «${nombre}»`)
  return seccion
}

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

const CODIGOS_QUE_REDIRIGEN = [
  [403, "ACCESO_RESTRINGIDO"],
  [403, "CAMBIO_DE_CONTRASENA_REQUERIDO"],
  [401, "NO_AUTENTICADO"],
] as const

// Que los avisos de error no se usen en una prueba que no los espera.
const sinAvisos = () => {
  expect(aviso.error).not.toHaveBeenCalled()
  expect(aviso.success).not.toHaveBeenCalled()
}

const EI25 = "No pudimos vincular la clase. Inténtalo de nuevo."
const EI26 = "Clase vinculada."
const EI28_VACIO = "Aún no hay clases vinculadas."
const EI28_CARGANDO = "Cargando las clases vinculadas…"
const EI29 = "No pudimos cargar las clases vinculadas. Revisa tu conexión e inténtalo de nuevo."
const EI31_EXITO = "Vínculo quitado."
const EI31 = "No pudimos quitar el vínculo. Inténtalo de nuevo."
const EI32 = "Cargando las clases…"
const S19 = "No pudimos cargar las clases. Revisa tu conexión e inténtalo de nuevo."
const VC01 = "Una clase no puede recibir de sí misma. Elige otra clase de origen."
const VC02 = "Esta clase no recibe de ninguna clase de origen."
const EN_CADENA = "Esa clase ya recibe de otra clase: no puede ser clase de origen."

const campoClase = () => screen.getByRole("combobox", { name: "Clase que recibe" })
const campoOrigen = () => screen.getByRole("combobox", { name: "Clase de origen" })
const botonVincular = () => screen.getByRole("button", { name: "Vincular" })

const esperarFormulario = () => screen.findByRole("combobox", { name: "Clase que recibe" }, ESPERA)

const elegir = (claseN: number | "", origenN: number | "") => {
  fireEvent.change(campoClase(), { target: { value: claseN === "" ? "" : idClase(claseN) } })
  fireEvent.change(campoOrigen(), { target: { value: origenN === "" ? "" : idClase(origenN) } })
}

const vincularEnvio = () => {
  const formulario = botonVincular().closest("form")
  if (formulario === null) throw new Error("Precondición: el formulario")
  return formulario
}

const pedidosDeVincular = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "PUT", /^\/api\/admin\/clases\/[^/]+\/vinculo$/)

const quitadosDe = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "DELETE", /^\/api\/admin\/clases\/[^/]+\/vinculo$/)

const quitarDe = (fila: HTMLElement) =>
  within(fila).getByRole("button", { name: /^Quitar vínculo/ })

const filasDeVinculos = () =>
  within(seccionDe("Clases vinculadas"))
    .getAllByRole("row")
    .slice(1)
    .map((fila) =>
      within(fila)
        .getAllByRole("cell")
        .slice(0, 2)
        .map((celda) => celda.textContent),
    )

const opcionesDe = (campo: HTMLElement) =>
  within(campo)
    .getAllByRole("option")
    .map((opcion) => opcion.textContent)

describe("VIVO-1I09 · la vista «Clases vinculadas»", () => {
  it("VIVO-1I09 (a): los dos h2, la nota, los campos con «Elige una clase» primero y las clases por nombre (una petición al montar)", async () => {
    const { fetchMock } = crearServidor()
    await montar([VINCULOS])
    await esperarFormulario()
    expect(
      screen.getByRole("heading", { level: 2, name: "Vincular una clase" }),
    ).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 2, name: "Clases vinculadas" })).toBeInTheDocument()
    expect(
      screen.getByText(
        "La clase que recibe muestra las grabaciones de su clase de origen, las que ya tiene y las nuevas, y los recursos de aprendizaje que se publiquen desde ahora.",
      ),
    ).toBeInTheDocument()
    const esperadas = [
      "Elige una clase",
      "Biología A",
      "Biología B",
      "Biología C",
      "Cívica",
      "Historia A",
      "Historia B",
    ]
    expect(opcionesDe(campoClase())).toEqual(esperadas)
    expect(opcionesDe(campoOrigen())).toEqual(esperadas)
    const pedidas = llamadasDe(fetchMock, "GET", "/api/admin/clases")
    expect(pedidas).toHaveLength(1)
    expect(pedidas[0]?.url.search).toBe("?estado=activas&limite=100")
  })

  it("VIVO-1I09 (b): con más de 100 clases, «Cargar más clases» las reacomoda por nombre y conserva lo elegido", async () => {
    const { estado } = crearServidor()
    estado.clases = [
      ...Array.from({ length: 100 }, (_, i) => clase(100 + i, `Grupo ${String(100 + i)}`)),
      clase(1, "Álgebra"),
    ]
    await montar([VINCULOS])
    await esperarFormulario()
    fireEvent.change(campoClase(), { target: { value: idClase(150) } })
    expect(opcionesDe(campoClase())).not.toContain("Álgebra")
    fireEvent.click(screen.getByRole("button", { name: "Cargar más clases" }))
    await waitFor(() => expect(opcionesDe(campoClase())[1]).toBe("Álgebra"), ESPERA)
    expect(campoClase()).toHaveValue(idClase(150))
  })

  it("VIVO-1I09 (c): la tabla, la insignia «Archivada» con texto y el orden sin acentos ni mayúsculas; a igualdad, por el origen", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.clases = [
      clase(1, "Cívica B"),
      clase(2, "biología 2"),
      clase(3, "Álgebra B", true),
      clase(4, "Cívica A"),
      clase(5, "Biología 1"),
      clase(6, "Álgebra A"),
      clase(7, "Cívica B"),
      clase(8, "Zoología"),
    ]
    estado.vinculos = [
      { claseId: idClase(1), origenId: idClase(8) },
      { claseId: idClase(2), origenId: idClase(5) },
      { claseId: idClase(3), origenId: idClase(6) },
      { claseId: idClase(7), origenId: idClase(4) },
    ]
    await montar([VINCULOS])
    await filaDe("Álgebra BArchivada")
    expect(
      within(seccionDe("Clases vinculadas"))
        .getAllByRole("columnheader")
        .map((celda) => celda.textContent),
    ).toEqual(["Clase que recibe", "Clase de origen", "Acciones"])
    expect(filasDeVinculos()).toEqual([
      ["Álgebra BArchivada", "Álgebra A"],
      ["biología 2", "Biología 1"],
      ["Cívica B", "Cívica A"],
      ["Cívica B", "Zoología"],
    ])
    const pedidas = llamadasDe(fetchMock, "GET", "/api/admin/vinculos")
    expect(pedidas[0]?.url.search).toBe("?limite=100")
  })

  it("VIVO-1I09 (d): vacío, cargando y error de la tabla", async () => {
    const { estado } = crearServidor()
    const espera = retenida()
    estado.falla = ({ url }) => (url.pathname === "/api/admin/vinculos" ? espera.promesa : null)
    const { vista } = await montar([VINCULOS])
    await screen.findByText(EI28_CARGANDO, {}, ESPERA)
    espera.soltar(respuestaJson(200, { vinculos: [], siguienteCursor: null }))
    await screen.findByText(EI28_VACIO, {}, ESPERA)
    vista.unmount()
    estado.falla = ({ url }) =>
      url.pathname === "/api/admin/vinculos" ? errorJson(500, "ERROR_INTERNO", "x") : null
    await montar([VINCULOS])
    await screen.findByText(EI29, {}, ESPERA)
    sinAvisos()
  })

  it("VIVO-1I09 (e): «Ver más clases vinculadas» con cursor y limite=100", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.clases = Array.from({ length: 102 }, (_, i) =>
      clase(i + 1, `Grupo ${String(i + 1).padStart(3, "0")}`),
    )
    estado.vinculos = Array.from({ length: 101 }, (_, i) => ({
      claseId: idClase(i + 1),
      origenId: idClase(102),
    }))
    await montar([VINCULOS])
    await filaDe("Grupo 001")
    expect(buscarFila("Grupo 101")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Ver más clases vinculadas" }))
    await filaDe("Grupo 101")
    const segunda = llamadasDe(fetchMock, "GET", "/api/admin/vinculos").at(-1)
    expect(segunda?.url.searchParams.get("cursor")).toBe(idClase(100))
    expect(segunda?.url.searchParams.get("limite")).toBe("100")
  })

  it.each([
    ["falla la de los vínculos", true, false],
    ["falla la de las clases", false, true],
    ["fallan las dos", true, true],
    ["no falla ninguna", false, false],
  ])(
    "VIVO-1I09 (f, %s): las dos primeras cargas son independientes y ninguna avisa",
    async (_caso, fallaVinculos, fallaClases) => {
      const { estado } = crearServidor()
      estado.falla = ({ url }) => {
        if (fallaVinculos && url.pathname === "/api/admin/vinculos") return sinRed()
        if (fallaClases && url.pathname === "/api/admin/clases") return sinRed()
        return null
      }
      await montar([VINCULOS])
      if (fallaVinculos) await screen.findByText(EI29, {}, ESPERA)
      else await screen.findByText(EI28_VACIO, {}, ESPERA)
      if (fallaClases) {
        await screen.findByText(S19, {}, ESPERA)
        expect(screen.queryByRole("button", { name: "Vincular" })).toBeNull()
      } else {
        await esperarFormulario()
      }
      await reposar(300)
      sinAvisos()
    },
  )
})

describe("VIVO-1I09 (g) · T-49: el aviso de recarga de las dos lecturas, en cualquier orden de llegada", () => {
  const RECARGA_DE_LA_TABLA =
    "No pudimos actualizar las clases vinculadas. Mostramos la última versión que tenemos."

  // Una compuerta por lectura: su recarga falla (sin red) cuando la prueba la abre.
  const compuerta = () => {
    let abrir: () => void = () => undefined
    const abierta = new Promise<void>((resolver) => {
      abrir = resolver
    })
    return { abrir: () => abrir(), abierta }
  }

  it.each([
    ["ninguna", [], [], []],
    ["solo la tabla", [["vinculos"]], [1], [RECARGA_DE_LA_TABLA]],
    ["solo las clases", [["clases"]], [1], [S19]],
    [
      "las dos, primero la tabla",
      [["vinculos"], ["clases"]],
      [1, 2],
      [RECARGA_DE_LA_TABLA, RECARGA_DE_LA_TABLA],
    ],
    ["las dos, primero las clases", [["clases"], ["vinculos"]], [1, 2], [S19, RECARGA_DE_LA_TABLA]],
  ] as const)(
    "VIVO-1I09 (g, %s): un aviso por fallo, siempre con el mismo id, y a la vista EI-29 si falló la tabla",
    async (_caso, tandas, avisosTrasCadaTanda, textos) => {
      const { estado } = crearServidor()
      estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
      const cliente = nuevoCliente()
      await montar([VINCULOS], cliente)
      await filaDe("Biología B")
      await esperarFormulario()
      const compuertas = { vinculos: compuerta(), clases: compuerta() }
      const rutas = { vinculos: "/api/admin/vinculos", clases: "/api/admin/clases" } as const
      const fallan = tandas.flat()
      estado.falla = ({ metodo, url }) => {
        if (metodo !== "GET") return null
        for (const nombre of fallan) {
          if (url.pathname === rutas[nombre]) return compuertas[nombre].abierta.then(sinRed)
        }
        return null
      }
      await act(async () => {
        void cliente.invalidateQueries({ queryKey: ["envivo", "vinculos"] })
        void cliente.invalidateQueries({ queryKey: ["envivo", "vinculables"] })
        await Promise.resolve()
      })
      for (const [indice, tanda] of tandas.entries()) {
        for (const nombre of tanda) compuertas[nombre].abrir()
        await waitFor(
          () => expect(aviso.error).toHaveBeenCalledTimes(avisosTrasCadaTanda[indice] ?? -1),
          ESPERA,
        )
        await reposar()
      }
      await reposar(300)
      expect(aviso.error.mock.calls.map((llamada) => llamada[0])).toEqual(textos)
      for (const llamada of aviso.error.mock.calls) {
        expect(llamada[1]).toEqual({ id: "envivo-vinculos-recarga" })
      }
      expect(buscarFila("Biología B")).not.toBeNull()
    },
  )
})

describe("VIVO-1I09 (h) · T-49: la tabla que se recupera ya no tapa a S-19", () => {
  it("VIVO-1I09 (h): falla la tabla (EI-29), se recupera y después fallan las clases: el aviso es S-19", async () => {
    const { estado } = crearServidor()
    estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
    const cliente = nuevoCliente()
    await montar([VINCULOS], cliente)
    await filaDe("Biología B")
    await esperarFormulario()
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" && url.pathname === "/api/admin/vinculos" ? sinRed() : null
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "vinculos"] }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
    estado.falla = () => null
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "vinculos"] }))
    await waitFor(
      () => expect(cliente.getQueryState(["envivo", "vinculos"])?.status).toBe("success"),
      ESPERA,
    )
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" && url.pathname === "/api/admin/clases" ? sinRed() : null
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "vinculables"] }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(2), ESPERA)
    expect(aviso.error.mock.calls.map((llamada) => llamada[0])).toEqual([
      "No pudimos actualizar las clases vinculadas. Mostramos la última versión que tenemos.",
      S19,
    ])
  })
})

describe("VIVO-1I22 (f) · la confirmación abierta cuando cambia lo que se sabe del origen (M6)", () => {
  const EI34_C =
    "Biología B recibe hoy de Biología A. Si la vinculas a Biología C, dejará de recibir lo nuevo de Biología A y conservará lo que ya recibió."
  const EI35_C =
    "No pudimos revisar si Biología B ya recibe de otra clase. Si recibe, al vincularla a Biología C dejará de recibir lo nuevo de su clase de origen actual y conservará lo que ya recibió."

  it("VIVO-1I22 (f, desconocido que pasa a ninguno): con EI-35 abierta llega la tabla sin la clase; un envío del formulario no manda nada", async () => {
    const { estado, fetchMock } = crearServidor()
    const espera = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" && url.pathname === "/api/admin/vinculos" ? espera.promesa : null
    await montar([VINCULOS])
    await esperarFormulario()
    elegir(5, 6)
    fireEvent.click(botonVincular())
    await screen.findByText(EI35_C, {}, ESPERA)
    estado.falla = () => null
    espera.soltar(respuestaJson(200, { vinculos: [], siguienteCursor: null }))
    await screen.findByText("Aún no hay clases vinculadas.", {}, ESPERA)
    fireEvent.submit(campoClase().closest("form") ?? document.body)
    await reposar(300)
    expect(pedidosDeVincular(fetchMock)).toHaveLength(0)
    expect(screen.getByText(EI35_C)).toBeInTheDocument()
  })

  it("VIVO-1I22 (f, otro que pasa a mismo): con EI-34 abierta, una recarga deja el vínculo con el origen elegido; un envío del formulario no manda nada", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
    const cliente = nuevoCliente()
    await montar([VINCULOS], cliente)
    await filaDe("Biología B")
    elegir(5, 6)
    fireEvent.click(botonVincular())
    await screen.findByText(EI34_C, {}, ESPERA)
    estado.vinculos = [{ claseId: idClase(5), origenId: idClase(6) }]
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "vinculos"] }))
    await waitFor(
      () =>
        expect(within(seccionDe("Clases vinculadas")).getByText("Biología C")).toBeInTheDocument(),
      ESPERA,
    )
    fireEvent.submit(campoClase().closest("form") ?? document.body)
    await reposar(300)
    expect(pedidosDeVincular(fetchMock)).toHaveLength(0)
    expect(screen.getByText(EI34_C)).toBeInTheDocument()
  })
})

describe("VIVO-1I10 · vincular", () => {
  it("VIVO-1I10 (a): la validación local, sin petición y con el foco en el primer campo con error", async () => {
    const { fetchMock } = crearServidor()
    await montar([VINCULOS])
    await esperarFormulario()
    fireEvent.click(botonVincular())
    await screen.findByText("Elige la clase que recibe", {}, ESPERA)
    expect(screen.getByText("Elige la clase de origen")).toBeInTheDocument()
    expect(document.activeElement).toBe(campoClase())
    elegir(1, "")
    fireEvent.click(botonVincular())
    await screen.findByText("Elige la clase de origen", {}, ESPERA)
    expect(screen.queryByText("Elige la clase que recibe")).toBeNull()
    expect(document.activeElement).toBe(campoOrigen())
    elegir(1, 1)
    fireEvent.click(botonVincular())
    await screen.findByText(VC01, {}, ESPERA)
    expect(document.activeElement).toBe(campoOrigen())
    expect(pedidosDeVincular(fetchMock)).toHaveLength(0)
  })

  it("VIVO-1I10 (b): con éxito, el PUT con { origenId }, EI-26, los campos a «Elige una clase», el foco en «Vincular», la tabla se pide otra vez y las grabaciones quedan inválidas", async () => {
    const { fetchMock } = crearServidor()
    const cliente = nuevoCliente()
    const claveDeClase = ["envivo", "grabaciones", "clase", idClase(5)]
    const claveAdmin = ["envivo", "grabaciones", "admin", "todas"]
    cliente.setQueryData(claveDeClase, { pages: [], pageParams: [] })
    cliente.setQueryData(claveAdmin, { pages: [], pageParams: [] })
    await montar([VINCULOS], cliente)
    await esperarFormulario()
    const tablasAntes = llamadasDe(fetchMock, "GET", "/api/admin/vinculos").length
    elegir(5, 4)
    botonVincular().focus()
    fireEvent.click(botonVincular())
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI26), ESPERA)
    const pedido = pedidosDeVincular(fetchMock)
    expect(pedido).toHaveLength(1)
    expect(pedido[0]?.url.pathname).toBe(`/api/admin/clases/${idClase(5)}/vinculo`)
    expect(pedido[0]?.cuerpo).toEqual({ origenId: idClase(4) })
    await waitFor(() => expect(campoClase()).toHaveValue(""), ESPERA)
    expect(campoOrigen()).toHaveValue("")
    expect(document.activeElement).toBe(botonVincular())
    await filaDe("Biología B")
    expect(llamadasDe(fetchMock, "GET", "/api/admin/vinculos").length).toBeGreaterThan(tablasAntes)
    expect(cliente.getQueryState(claveDeClase)?.isInvalidated).toBe(true)
    expect(cliente.getQueryState(claveAdmin)?.isInvalidated).toBe(true)
  })

  it("VIVO-1I10 (c): dos envíos con fireEvent.submit, una petición", async () => {
    const { estado, fetchMock } = crearServidor()
    const espera = retenida()
    estado.falla = ({ metodo }) => (metodo === "PUT" ? espera.promesa : null)
    await montar([VINCULOS])
    await esperarFormulario()
    elegir(5, 4)
    fireEvent.submit(vincularEnvio())
    fireEvent.submit(vincularEnvio())
    await reposar()
    expect(pedidosDeVincular(fetchMock)).toHaveLength(1)
    estado.falla = () => null
    espera.soltar(
      respuestaJson(200, {
        vinculo: {
          clase: { id: idClase(5), nombre: "Biología B", archivada: false },
          origen: { id: idClase(4), nombre: "Biología A", archivada: false },
          creadoEn: "2026-11-01T00:00:00.000Z",
        },
      }),
    )
    await waitFor(() => expect(aviso.success).toHaveBeenCalledTimes(1), ESPERA)
    expect(pedidosDeVincular(fetchMock)).toHaveLength(1)
  })
})

describe("VIVO-1I11 · los errores de vincular", () => {
  it.each([
    ["VINCULO_A_SI_MISMA", 409, "Clase de origen", VC01],
    [
      "CLASE_DE_ORIGEN_NO_ENCONTRADA",
      404,
      "Clase de origen",
      "No encontramos esa clase de origen.",
    ],
    ["CLASE_DE_ORIGEN_ARCHIVADA", 409, "Clase de origen", "La clase de origen está archivada."],
    [
      "CLASE_ARCHIVADA",
      409,
      "Clase que recibe",
      "Esa clase está archivada. Elige una clase activa.",
    ],
    ["SIN_ACCESO_A_LA_CLASE", 403, "Clase que recibe", "Esa clase ya no existe."],
  ] as const)(
    "VIVO-1I11 (a, %s, %i): el texto fijo bajo «%s», aunque el servidor mande otro; lo elegido se conserva y el foco va al campo",
    async (codigo, codigoHttp, campo, texto) => {
      const { estado, fetchMock } = crearServidor()
      estado.falla = ({ metodo }) =>
        metodo === "PUT" ? errorJson(codigoHttp, codigo, "Texto del servidor") : null
      await montar([VINCULOS])
      await esperarFormulario()
      const clasesAntes = llamadasDe(fetchMock, "GET", "/api/admin/clases").length
      elegir(5, 4)
      fireEvent.click(botonVincular())
      await screen.findByText(texto, {}, ESPERA)
      const elCampo = screen.getByRole("combobox", { name: campo })
      expect(elCampo).toHaveAttribute("aria-invalid", "true")
      expect(document.activeElement).toBe(elCampo)
      expect(screen.queryByRole("alert")).toBeNull()
      expect(screen.queryByText("Texto del servidor")).toBeNull()
      expect(campoClase()).toHaveValue(idClase(5))
      expect(campoOrigen()).toHaveValue(idClase(4))
      // §E-01i.2: los códigos de la clase o del origen renuevan las opciones; VINCULO_A_SI_MISMA, no.
      if (codigo === "VINCULO_A_SI_MISMA") {
        await reposar(300)
        expect(llamadasDe(fetchMock, "GET", "/api/admin/clases")).toHaveLength(clasesAntes)
      } else {
        await waitFor(
          () =>
            expect(llamadasDe(fetchMock, "GET", "/api/admin/clases").length).toBeGreaterThan(
              clasesAntes,
            ),
          ESPERA,
        )
      }
      sinAvisos()
    },
  )

  // Un mensaje vacío no pasa el formato de error de apiClient: llega sin código y da el genérico EI-25,
  // sin la recarga de la tabla (que es de VINCULO_EN_CADENA).
  it.each([
    ["el primer texto", EN_CADENA, true],
    ["el segundo texto", "Esta clase ya es clase de origen de otra: no puede recibir.", true],
    ["un mensaje vacío", "", false],
  ])(
    "VIVO-1I11 (b, VINCULO_EN_CADENA con %s): un MensajeError sobre «Vincular» y, con su código, la tabla se pide otra vez",
    async (_caso, mensaje, renueva) => {
      const { estado, fetchMock } = crearServidor()
      estado.falla = ({ metodo }) =>
        metodo === "PUT" ? errorJson(409, "VINCULO_EN_CADENA", mensaje) : null
      await montar([VINCULOS])
      await esperarFormulario()
      await screen.findByText(EI28_VACIO, {}, ESPERA)
      const tablasAntes = llamadasDe(fetchMock, "GET", "/api/admin/vinculos").length
      elegir(5, 4)
      fireEvent.click(botonVincular())
      const alerta = await screen.findByRole("alert", {}, ESPERA)
      expect(alerta).toHaveTextContent(mensaje === "" ? EI25 : mensaje)
      await reposar(300)
      const tablasDespues = llamadasDe(fetchMock, "GET", "/api/admin/vinculos").length
      expect(tablasDespues > tablasAntes).toBe(renueva)
      sinAvisos()
    },
  )

  it("VIVO-1I11 (c): la opción que ya no está en la lista renovada vuelve a «Elige una clase» y su error se queda", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.falla = ({ metodo }) => {
      if (metodo !== "PUT") return null
      estado.clases = estado.clases.filter((c) => c.id !== idClase(4))
      return errorJson(404, "CLASE_DE_ORIGEN_NO_ENCONTRADA", "x")
    }
    await montar([VINCULOS])
    await esperarFormulario()
    elegir(5, 4)
    fireEvent.click(botonVincular())
    await screen.findByText("No encontramos esa clase de origen.", {}, ESPERA)
    await waitFor(() => expect(campoOrigen()).toHaveValue(""), ESPERA)
    expect(screen.getByText("No encontramos esa clase de origen.")).toBeInTheDocument()
    expect(campoClase()).toHaveValue(idClase(5))
    // Lo que se envía es lo que se ve: el origen que salió de la lista ya no está elegido.
    fireEvent.click(botonVincular())
    await screen.findByText("Elige la clase de origen", {}, ESPERA)
    expect(pedidosDeVincular(fetchMock)).toHaveLength(1)
  })

  it.each([
    ["la red", sinRed],
    ["un 500", () => errorJson(500, "ERROR_INTERNO", "Texto del servidor")],
  ])(
    "VIVO-1I11 (d, %s): EI-25 en el MensajeError, lo elegido se conserva y el botón sale de la espera",
    async (_caso, falla) => {
      const { estado } = crearServidor()
      estado.falla = ({ metodo }) => (metodo === "PUT" ? falla() : null)
      await montar([VINCULOS])
      await esperarFormulario()
      elegir(5, 4)
      fireEvent.click(botonVincular())
      expect(await screen.findByRole("alert", {}, ESPERA)).toHaveTextContent(EI25)
      expect(campoClase()).toHaveValue(idClase(5))
      expect(campoOrigen()).toHaveValue(idClase(4))
      expect(botonVincular()).not.toHaveAttribute("aria-busy", "true")
      sinAvisos()
    },
  )

  it.each(CODIGOS_QUE_REDIRIGEN)(
    "VIVO-1I11 (e, %s %s): lo que redirige no avisa ni se pinta",
    async (codigoHttp, codigo) => {
      const { estado } = crearServidor()
      estado.falla = ({ metodo }) =>
        metodo === "PUT" ? errorJson(codigoHttp, codigo, "Texto del servidor") : null
      await montar([VINCULOS])
      await esperarFormulario()
      elegir(5, 4)
      fireEvent.click(botonVincular())
      await waitFor(() => expect(botonVincular()).not.toHaveAttribute("aria-busy", "true"), ESPERA)
      await reposar(300)
      sinAvisos()
      expect(screen.queryByRole("alert")).toBeNull()
    },
  )

  it.each([
    ["el éxito", null, "success", EI26],
    ["un error", "falla", "error", EI25],
  ] as const)(
    "VIVO-1I11 (f, %s con la vista desmontada): un aviso y nada navega",
    async (_caso, falla, tipo, texto) => {
      const { estado } = crearServidor()
      const espera = retenida()
      estado.falla = ({ metodo }) => (metodo === "PUT" ? espera.promesa : null)
      const { router } = await montar([VINCULOS])
      await esperarFormulario()
      elegir(5, 4)
      fireEvent.click(botonVincular())
      await waitFor(() => expect(botonVincular()).toHaveAttribute("aria-busy", "true"), ESPERA)
      await act(() => router.navigate(EN_VIVO))
      await waitFor(() => expect(screen.queryByRole("combobox")).toBeNull(), ESPERA)
      estado.falla = () => null
      espera.soltar(
        falla === null
          ? respuestaJson(200, {
              vinculo: {
                clase: { id: idClase(5), nombre: "Biología B", archivada: false },
                origen: { id: idClase(4), nombre: "Biología A", archivada: false },
                creadoEn: "2026-11-01T00:00:00.000Z",
              },
            })
          : errorJson(500, "ERROR_INTERNO", "x"),
      )
      await waitFor(() => expect(aviso[tipo]).toHaveBeenCalledWith(texto), ESPERA)
      await reposar(300)
      expect(aviso.success.mock.calls.length + aviso.error.mock.calls.length).toBe(1)
      expect(router.state.location.pathname).toBe(EN_VIVO)
    },
  )
})

describe("VIVO-1I12 · VALIDACION fuera de contrato de «Vincular»", () => {
  it.each([
    ["(i) un campo que no pinta: cuerpo", "cuerpo: No es válido", "alerta", "No es válido"],
    ["(i) un campo que no pinta: version", "version: No es válido", "alerta", "No es válido"],
    ["(ii) un mensaje vacío", "", "alerta", EI25],
    ["(ii) un mensaje de solo espacios", "   ", "alerta", EI25],
    [
      "(ii) el prefijo de origenId sin texto",
      "origenId: ",
      "origen",
      "No encontramos esa clase de origen.",
    ],
    [
      "(iii) un prefijo con ruta",
      "origenId.0: Elige una clase válida",
      "alerta",
      "Elige una clase válida",
    ],
    ["(iv) un campo de otro formulario", "antiguedad: No es válido", "alerta", "No es válido"],
  ] as const)(
    "VIVO-1I12 %s: un solo mensaje legible, lo elegido se conserva y el botón sale de la espera",
    async (_caso, mensaje, lugar, esperado) => {
      const { estado } = crearServidor()
      estado.falla = ({ metodo }) =>
        metodo === "PUT" ? errorJson(400, "VALIDACION", mensaje) : null
      await montar([VINCULOS])
      await esperarFormulario()
      elegir(5, 4)
      fireEvent.click(botonVincular())
      await screen.findByText(esperado, {}, ESPERA)
      const alertas = screen.queryAllByRole("alert")
      const invalidos = screen
        .getAllByRole("combobox")
        .filter((campo) => campo.getAttribute("aria-invalid") === "true")
      if (lugar === "alerta") {
        expect(alertas).toHaveLength(1)
        expect(alertas[0]).toHaveTextContent(esperado)
        expect(alertas[0]?.textContent).not.toMatch(/origenId|cuerpo|version|antiguedad/)
        expect(invalidos).toHaveLength(0)
      } else {
        expect(alertas).toHaveLength(0)
        expect(invalidos).toEqual([campoOrigen()])
      }
      expect(campoClase()).toHaveValue(idClase(5))
      expect(campoOrigen()).toHaveValue(idClase(4))
      expect(botonVincular()).not.toHaveAttribute("aria-busy", "true")
      sinAvisos()
    },
  )

  it.each([
    ["VINCULO_EN_CADENA", () => errorJson(409, "VINCULO_EN_CADENA", EN_CADENA)],
    ["un 500", () => errorJson(500, "ERROR_INTERNO", "x")],
  ])(
    "VIVO-1I12 (v, %s y después la validación local): se lee solo VC-01 bajo «Clase de origen»",
    async (_caso, falla) => {
      const { estado } = crearServidor()
      estado.falla = ({ metodo }) => (metodo === "PUT" ? falla() : null)
      await montar([VINCULOS])
      await esperarFormulario()
      elegir(5, 4)
      fireEvent.click(botonVincular())
      await screen.findByRole("alert", {}, ESPERA)
      elegir(5, 5)
      fireEvent.click(botonVincular())
      await screen.findByText(VC01, {}, ESPERA)
      expect(screen.queryByRole("alert")).toBeNull()
      expect(campoOrigen()).toHaveAttribute("aria-invalid", "true")
    },
  )
})

describe("VIVO-1I13 · las clases para vincular", () => {
  it("VIVO-1I13 (a): con más de 100, «Cargar más clases» pide la página siguiente y las opciones crecen", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.clases = Array.from({ length: 101 }, (_, i) =>
      clase(i + 1, `Grupo ${String(i + 1).padStart(3, "0")}`),
    )
    await montar([VINCULOS])
    await esperarFormulario()
    expect(opcionesDe(campoClase())).toHaveLength(101)
    fireEvent.click(screen.getByRole("button", { name: "Cargar más clases" }))
    await waitFor(() => expect(opcionesDe(campoClase())).toHaveLength(102), ESPERA)
    const segunda = llamadasDe(fetchMock, "GET", "/api/admin/clases").at(-1)
    expect(segunda?.url.searchParams.get("cursor")).toBe(idClase(100))
    expect(screen.queryByRole("button", { name: "Cargar más clases" })).toBeNull()
  })

  it("VIVO-1I13 (b): su fallo con opciones a la vista las conserva y avisa una vez S-19", async () => {
    const { estado } = crearServidor()
    estado.clases = Array.from({ length: 101 }, (_, i) =>
      clase(i + 1, `Grupo ${String(i + 1).padStart(3, "0")}`),
    )
    await montar([VINCULOS])
    await esperarFormulario()
    estado.falla = ({ url }) =>
      url.pathname === "/api/admin/clases" && url.searchParams.has("cursor") ? sinRed() : null
    fireEvent.click(screen.getByRole("button", { name: "Cargar más clases" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
    expect(aviso.error).toHaveBeenCalledWith(S19, { id: "envivo-vinculos-recarga" })
    await reposar(300)
    expect(aviso.error).toHaveBeenCalledTimes(1)
    expect(opcionesDe(campoClase())).toHaveLength(101)
  })

  it("VIVO-1I13 (c): mientras cargan, EI-32; sin opciones, S-19 en lugar de los campos y sin «Vincular»", async () => {
    const { estado } = crearServidor()
    const espera = retenida()
    estado.falla = ({ url }) => (url.pathname === "/api/admin/clases" ? espera.promesa : null)
    await montar([VINCULOS])
    await screen.findByText(EI32, {}, ESPERA)
    expect(screen.queryByRole("button", { name: "Vincular" })).toBeNull()
    estado.falla = ({ url }) => (url.pathname === "/api/admin/clases" ? sinRed() : null)
    espera.soltar(sinRed())
    await screen.findByText(S19, {}, ESPERA)
    expect(screen.queryByRole("combobox")).toBeNull()
    expect(screen.queryByRole("button", { name: "Vincular" })).toBeNull()
    sinAvisos()
  })

  it("VIVO-1I13 (d): si la recarga quita los campos con el foco en uno, el foco va al h2 «Vincular una clase»", async () => {
    const { estado } = crearServidor()
    const cliente = nuevoCliente()
    await montar([VINCULOS], cliente)
    await esperarFormulario()
    campoClase().focus()
    estado.falla = ({ url }) =>
      url.pathname === "/api/admin/clases" ? errorJson(403, "ROL_NO_PERMITIDO", "x") : null
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "vinculables"] }))
    await screen.findByText(S19, {}, ESPERA)
    await waitFor(
      () =>
        expect(document.activeElement).toBe(
          screen.getByRole("heading", { level: 2, name: "Vincular una clase" }),
        ),
      ESPERA,
    )
  })
})

describe("VIVO-1I14 · quitar un vínculo", () => {
  const conTresVinculos = () => {
    const servidor = crearServidor()
    servidor.estado.vinculos = [
      { claseId: idClase(5), origenId: idClase(4) },
      { claseId: idClase(2), origenId: idClase(1) },
      { claseId: idClase(3), origenId: idClase(1) },
    ]
    return servidor
  }

  it("VIVO-1I14 (a): la confirmación en línea con su texto y el foco en «No quitar»; «No quitar» devuelve el foco a «Quitar vínculo»", async () => {
    conTresVinculos()
    await montar([VINCULOS])
    const fila = await filaDe("Cívica")
    fireEvent.click(quitarDe(fila))
    await within(fila).findByText(
      "Cívica conservará lo que ya recibió; lo nuevo de Historia A ya no le llegará.",
      {},
      ESPERA,
    )
    const noQuitar = within(fila).getByRole("button", { name: "No quitar" })
    await waitFor(() => expect(document.activeElement).toBe(noQuitar), ESPERA)
    fireEvent.click(noQuitar)
    await waitFor(() => expect(document.activeElement).toBe(quitarDe(fila)), ESPERA)
  })

  it("VIVO-1I14 (b): «Sí, quitar vínculo» manda el DELETE; dos clics, una petición; con éxito, EI-31, la fila sale y el foco al «Quitar vínculo» de la vecina, a la anterior y al h2", async () => {
    const { estado, fetchMock } = conTresVinculos()
    await montar([VINCULOS])
    let fila = await filaDe("Biología B")
    fireEvent.click(quitarDe(fila))
    let si = await within(fila).findByRole("button", { name: "Sí, quitar vínculo" }, ESPERA)
    fireEvent.click(si)
    fireEvent.click(si)
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI31_EXITO), ESPERA)
    expect(quitadosDe(fetchMock)).toHaveLength(1)
    expect(quitadosDe(fetchMock)[0]?.url.pathname).toBe(`/api/admin/clases/${idClase(5)}/vinculo`)
    await waitFor(() => expect(buscarFila("Biología B")).toBeNull(), ESPERA)
    await waitFor(
      () => expect(document.activeElement).toBe(quitarDe(buscarFila("Cívica") ?? document.body)),
      ESPERA,
    )
    fila = await filaDe("Historia B")
    fireEvent.click(quitarDe(fila))
    si = await within(fila).findByRole("button", { name: "Sí, quitar vínculo" }, ESPERA)
    fireEvent.click(si)
    await waitFor(() => expect(buscarFila("Historia B")).toBeNull(), ESPERA)
    await waitFor(
      () => expect(document.activeElement).toBe(quitarDe(buscarFila("Cívica") ?? document.body)),
      ESPERA,
    )
    fila = await filaDe("Cívica")
    fireEvent.click(quitarDe(fila))
    si = await within(fila).findByRole("button", { name: "Sí, quitar vínculo" }, ESPERA)
    fireEvent.click(si)
    await waitFor(
      () =>
        expect(document.activeElement).toBe(
          screen.getByRole("heading", { level: 2, name: "Clases vinculadas" }),
        ),
      ESPERA,
    )
    expect(estado.vinculos).toHaveLength(0)
  })

  it.each([
    ["VC-02", () => errorJson(404, "VINCULO_NO_ENCONTRADO", "x"), VC02],
    [
      "SIN_ACCESO_A_LA_CLASE",
      () => errorJson(403, "SIN_ACCESO_A_LA_CLASE", "x"),
      "Esa clase ya no existe.",
    ],
    [
      "VALIDACION de claseId",
      () => errorJson(400, "VALIDACION", "claseId: no es válido"),
      "Esa clase ya no existe.",
    ],
  ])("VIVO-1I14 (c, %s): un aviso y la fila sale", async (_caso, falla, texto) => {
    const { estado } = conTresVinculos()
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? falla() : null)
    await montar([VINCULOS])
    const fila = await filaDe("Cívica")
    fireEvent.click(quitarDe(fila))
    fireEvent.click(await within(fila).findByRole("button", { name: "Sí, quitar vínculo" }, ESPERA))
    await waitFor(() => expect(buscarFila("Cívica")).toBeNull(), ESPERA)
    expect(aviso.error).toHaveBeenCalledTimes(1)
    expect(aviso.error).toHaveBeenCalledWith(texto)
  })

  it.each([
    ["la red", sinRed, EI31],
    ["(ii) un VALIDACION vacío", () => errorJson(400, "VALIDACION", ""), EI31],
    ["(iii) un VALIDACION con ruta", () => errorJson(400, "VALIDACION", "claseId.0: x"), "x"],
  ])("VIVO-1I14 (d, %s): un aviso legible y la confirmación sigue", async (_caso, falla, texto) => {
    const { estado } = conTresVinculos()
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? falla() : null)
    await montar([VINCULOS])
    const fila = await filaDe("Cívica")
    fireEvent.click(quitarDe(fila))
    const si = await within(fila).findByRole("button", { name: "Sí, quitar vínculo" }, ESPERA)
    fireEvent.click(si)
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(texto), ESPERA)
    expect(aviso.error).toHaveBeenCalledTimes(1)
    expect(si).toBeInTheDocument()
    expect(si).not.toHaveAttribute("aria-busy", "true")
  })

  it("VIVO-1I14 (e): con la vista desmontada, un aviso", async () => {
    const { estado } = conTresVinculos()
    const espera = retenida()
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? espera.promesa : null)
    const { router } = await montar([VINCULOS])
    const fila = await filaDe("Cívica")
    fireEvent.click(quitarDe(fila))
    fireEvent.click(await within(fila).findByRole("button", { name: "Sí, quitar vínculo" }, ESPERA))
    await act(() => router.navigate(EN_VIVO))
    await waitFor(() => expect(buscarFila("Cívica")).toBeNull(), ESPERA)
    espera.soltar(sinCuerpo())
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI31_EXITO), ESPERA)
    await reposar(300)
    expect(aviso.success).toHaveBeenCalledTimes(1)
    expect(router.state.location.pathname).toBe(EN_VIVO)
  })

  it("VIVO-1I14 (g): con «Sí, quitar vínculo» en vuelo, «No quitar» no responde", async () => {
    const { estado } = conTresVinculos()
    const espera = retenida()
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? espera.promesa : null)
    await montar([VINCULOS])
    const fila = await filaDe("Cívica")
    fireEvent.click(quitarDe(fila))
    const si = await within(fila).findByRole("button", { name: "Sí, quitar vínculo" }, ESPERA)
    fireEvent.click(si)
    await waitFor(() => expect(si).toHaveAttribute("aria-busy", "true"), ESPERA)
    fireEvent.click(within(fila).getByRole("button", { name: "No quitar" }))
    await reposar()
    expect(si).toBeInTheDocument()
    estado.falla = () => null
    espera.soltar(sinCuerpo())
    await waitFor(() => expect(buscarFila("Cívica")).toBeNull(), ESPERA)
  })

  it("VIVO-1I14 (f): una vinculada archivada también se quita", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.clases = [
      ...estado.clases.filter((c) => c.id !== idClase(5)),
      clase(5, "Biología B", true),
    ]
    estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
    await montar([VINCULOS])
    const fila = await filaDe("Biología BArchivada")
    fireEvent.click(quitarDe(fila))
    fireEvent.click(await within(fila).findByRole("button", { name: "Sí, quitar vínculo" }, ESPERA))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI31_EXITO), ESPERA)
    expect(quitadosDe(fetchMock)).toHaveLength(1)
  })
})

describe("VIVO-1I22 · cambiar de origen (M-01, DH-53 (a))", () => {
  const conBiologia = () => {
    const servidor = crearServidor()
    servidor.estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
    return servidor
  }
  const EI34 =
    "Biología B recibe hoy de Biología A. Si la vinculas a Biología C, dejará de recibir lo nuevo de Biología A y conservará lo que ya recibió."
  const EI35 =
    "No pudimos revisar si Biología B ya recibe de otra clase. Si recibe, al vincularla a Biología C dejará de recibir lo nuevo de su clase de origen actual y conservará lo que ya recibió."

  it("VIVO-1I22 (a): ningún PUT; EI-34 con los tres nombres y el foco en «No cambiar»; «No cambiar» cierra y vuelve a «Vincular»; Enter no envía; cambiar un campo la cierra", async () => {
    const { fetchMock } = conBiologia()
    await montar([VINCULOS])
    await filaDe("Biología B")
    await esperarFormulario()
    elegir(5, 6)
    fireEvent.click(botonVincular())
    await screen.findByText(EI34, {}, ESPERA)
    const noCambiar = screen.getByRole("button", { name: "No cambiar" })
    await waitFor(() => expect(document.activeElement).toBe(noCambiar), ESPERA)
    expect(pedidosDeVincular(fetchMock)).toHaveLength(0)
    fireEvent.submit(campoClase().closest("form") ?? document.body)
    await reposar()
    expect(pedidosDeVincular(fetchMock)).toHaveLength(0)
    fireEvent.click(noCambiar)
    await waitFor(() => expect(screen.queryByText(EI34)).toBeNull(), ESPERA)
    await waitFor(() => expect(document.activeElement).toBe(botonVincular()), ESPERA)
    fireEvent.click(botonVincular())
    await screen.findByText(EI34, {}, ESPERA)
    fireEvent.change(campoOrigen(), { target: { value: idClase(1) } })
    await waitFor(() => expect(screen.queryByText(EI34)).toBeNull(), ESPERA)
    expect(pedidosDeVincular(fetchMock)).toHaveLength(0)
  })

  it("VIVO-1I22 (b): «Sí, cambiar de origen» manda un PUT con el nuevo origen; dos clics, una petición; en vuelo, «No cambiar» no responde; con éxito, EI-26 y la confirmación se cierra", async () => {
    const { estado, fetchMock } = conBiologia()
    const espera = retenida()
    estado.falla = ({ metodo }) => (metodo === "PUT" ? espera.promesa : null)
    await montar([VINCULOS])
    await filaDe("Biología B")
    elegir(5, 6)
    fireEvent.click(botonVincular())
    const si = await screen.findByRole("button", { name: "Sí, cambiar de origen" }, ESPERA)
    fireEvent.click(si)
    fireEvent.click(si)
    await waitFor(() => expect(si).toHaveAttribute("aria-busy", "true"), ESPERA)
    fireEvent.click(screen.getByRole("button", { name: "No cambiar" }))
    await reposar()
    expect(screen.getByText(EI34)).toBeInTheDocument()
    expect(pedidosDeVincular(fetchMock)).toHaveLength(1)
    expect(pedidosDeVincular(fetchMock)[0]?.cuerpo).toEqual({ origenId: idClase(6) })
    estado.falla = () => null
    espera.soltar(
      respuestaJson(200, {
        vinculo: {
          clase: { id: idClase(5), nombre: "Biología B", archivada: false },
          origen: { id: idClase(6), nombre: "Biología C", archivada: false },
          creadoEn: "2026-11-01T00:00:00.000Z",
        },
      }),
    )
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI26), ESPERA)
    await waitFor(() => expect(screen.queryByText(EI34)).toBeNull(), ESPERA)
    expect(pedidosDeVincular(fetchMock)).toHaveLength(1)
  })

  it("VIVO-1I22 (c): con un 500, la confirmación se cierra y EI-25 en el MensajeError", async () => {
    const { estado } = conBiologia()
    estado.falla = ({ metodo }) => (metodo === "PUT" ? errorJson(500, "ERROR_INTERNO", "x") : null)
    await montar([VINCULOS])
    await filaDe("Biología B")
    elegir(5, 6)
    fireEvent.click(botonVincular())
    fireEvent.click(await screen.findByRole("button", { name: "Sí, cambiar de origen" }, ESPERA))
    expect(await screen.findByRole("alert", {}, ESPERA)).toHaveTextContent(EI25)
    expect(screen.queryByText(EI34)).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(botonVincular()), ESPERA)
  })

  it.each([
    ["con la clase fuera de lo cargado y «Ver más» pendiente", "pendiente"],
    ["con la lista de vínculos en error", "error"],
    ["con la lista de vínculos cargando", "cargando"],
  ] as const)(
    "VIVO-1I22 (d, origen desconocido %s): EI-35 con «Sí, vincular» y «No vincular», y el mismo resultado",
    async (_caso, forma) => {
      const { estado, fetchMock } = crearServidor()
      if (forma === "pendiente") {
        estado.clases = [
          ...estado.clases,
          ...Array.from({ length: 101 }, (_, i) => clase(10 + i, `Grupo ${String(10 + i)}`)),
        ]
        estado.vinculos = Array.from({ length: 101 }, (_, i) => ({
          claseId: idClase(10 + i),
          origenId: idClase(1),
        }))
      }
      const espera = retenida()
      estado.falla = ({ url, metodo }) => {
        if (metodo !== "GET" || url.pathname !== "/api/admin/vinculos") return null
        if (forma === "error") return sinRed()
        if (forma === "cargando") return espera.promesa
        return null
      }
      await montar([VINCULOS])
      await esperarFormulario()
      if (forma === "error") await screen.findByText(EI29, {}, ESPERA)
      if (forma === "pendiente") {
        await screen.findByRole("button", { name: "Ver más clases vinculadas" }, ESPERA)
      }
      elegir(5, 6)
      fireEvent.click(botonVincular())
      await screen.findByText(EI35, {}, ESPERA)
      const noVincular = screen.getByRole("button", { name: "No vincular" })
      await waitFor(() => expect(document.activeElement).toBe(noVincular), ESPERA)
      expect(pedidosDeVincular(fetchMock)).toHaveLength(0)
      fireEvent.click(screen.getByRole("button", { name: "Sí, vincular" }))
      await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI26), ESPERA)
      expect(pedidosDeVincular(fetchMock)).toHaveLength(1)
      espera.soltar(respuestaJson(200, { vinculos: [], siguienteCursor: null }))
    },
  )

  it.each([
    ["ninguno: la clase fuera de una lista completa", 3, 1],
    ["mismo: ya recibe del origen elegido", 5, 4],
  ])("VIVO-1I22 (e, %s): un PUT directo, sin confirmación", async (_caso, claseN, origenN) => {
    const { fetchMock } = conBiologia()
    await montar([VINCULOS])
    await filaDe("Biología B")
    elegir(claseN, origenN)
    fireEvent.click(botonVincular())
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI26), ESPERA)
    expect(pedidosDeVincular(fetchMock)).toHaveLength(1)
    expect(screen.queryByText(EI34)).toBeNull()
  })
})
