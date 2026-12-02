// ENVIVO-01i (§E-01i.1 a §E-01i.5): «Grabaciones» de «En vivo» del administrador, con el router real
// (`rutas`) y el QueryClient de app/providers.tsx: el control y la ruta de diseño (VIVO-1I01), los
// estados y las filas (1I02), el filtro en la URL (1I03), «Ver más» y las recargas (1I04), el diálogo de
// borrar (1I05 a 1I07) y la vista desmontada, la lápida y la guarda por rol (1I08). Reloj fijo.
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

const EI08 = "Aún no hay grabaciones."
const EI08_ANTIGUAS = "No hay grabaciones de más de un año."
const EI09 = "Cargando las grabaciones…"
const EI11 = "No pudimos cargar las grabaciones. Revisa tu conexión e inténtalo de nuevo."
const EI12 = "No pudimos actualizar las grabaciones. Mostramos la última versión que tenemos."
const EI13 =
  "Las grabaciones cambiaron mientras las veías. Vuelve a abrir Grabaciones para verlas completas."
const EI16_FIJA = "No se puede deshacer. En el proveedor de clases en vivo sigue guardada."
const EI18 = "Grabación borrada."
const EI19 = "No pudimos borrar la grabación. Inténtalo de nuevo."
const NO_EXISTE = "Esa grabación ya no existe."

const esperarGrabaciones = () => filaDe("Grabación 1")

// Con el diálogo abierto, Radix oculta el resto a la accesibilidad: la fila se busca en el DOM.
const filaEnElDom = (n: number) => document.querySelector(`[data-sesion-id="${idGrabacion(n)}"]`)

const borrarDe = (fila: HTMLElement) => within(fila).getByRole("button", { name: /^Borrar/ })

const abrirDialogo = async (titulo: string) => {
  const fila = await filaDe(titulo)
  fireEvent.click(borrarDe(fila))
  return screen.findByRole("dialog", { name: `Borrar la grabación «${titulo}»` }, ESPERA)
}

const siBorrar = (dialogo: HTMLElement) =>
  within(dialogo).getByRole("button", { name: "Sí, borrar grabación" })

const borradosDe = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "DELETE", /^\/api\/admin\/grabaciones\//)

const listasDe = (fetchMock: FetchMock, antiguedad = "todas") =>
  llamadasDe(fetchMock, "GET", "/api/admin/grabaciones").filter(
    ({ url }) => url.searchParams.get("antiguedad") === antiguedad,
  )

describe("VIVO-1I01 · el control y la ruta de diseño de «En vivo»", () => {
  it.each([
    [EN_VIVO, "Salas"],
    [GRABACIONES, "Grabaciones"],
    [VINCULOS, "Clases vinculadas"],
    ["/ADMIN/EN-VIVO/GRABACIONES", "Grabaciones"],
    ["/admin/en-vivo/vinculos/", "Clases vinculadas"],
  ])(
    "VIVO-1I01 (a, %s): el h1, la lista «Secciones de En vivo» con sus tres enlaces, la opción activa, «En vivo» de la barra y «Nueva sala» solo en Salas",
    async (ruta, activa) => {
      crearServidor()
      await montar([ruta])
      await screen.findByRole("heading", { level: 1, name: "En vivo" }, ESPERA)
      const enlaces = within(control()).getAllByRole("link")
      expect(enlaces.map((enlace) => enlace.textContent)).toEqual([
        "Salas",
        "Grabaciones",
        "Clases vinculadas",
      ])
      expect(enlaces.map((enlace) => enlace.getAttribute("href"))).toEqual([
        EN_VIVO,
        GRABACIONES,
        VINCULOS,
      ])
      expect(
        enlaces
          .filter((enlace) => enlace.getAttribute("aria-current") === "page")
          .map((enlace) => enlace.textContent),
      ).toEqual([activa])
      const nav = screen.getByRole("navigation", { name: "Navegación principal" })
      expect(within(nav).getByRole("link", { name: "En vivo" })).toHaveAttribute(
        "aria-current",
        "page",
      )
      const nuevas = screen.queryAllByRole("link", { name: "Nueva sala" })
      expect(nuevas).toHaveLength(activa === "Salas" ? 1 : 0)
    },
  )

  it("VIVO-1I01 (b): con el teclado, al pasar a «Grabaciones» y a «Clases vinculadas» el foco sigue en el enlace pulsado y el h1 es el mismo elemento", async () => {
    crearServidor()
    await montar([EN_VIVO])
    const h1 = await screen.findByRole("heading", { level: 1, name: "En vivo" }, ESPERA)
    for (const nombre of ["Grabaciones", "Clases vinculadas"]) {
      const enlace = within(control()).getByRole("link", { name: nombre })
      enlace.focus()
      fireEvent.click(enlace)
      await waitFor(() => expect(enlace).toHaveAttribute("aria-current", "page"), ESPERA)
      await reposar()
      expect(document.activeElement).toBe(enlace)
      expect(document.activeElement).not.toBe(document.body)
      expect(screen.getByRole("heading", { level: 1, name: "En vivo" })).toBe(h1)
    }
  })

  it("VIVO-1I01 (c): los controles y encabezados viven en el contexto opaco y denso (también el diálogo) y los nombres ocultos de las celdas, dentro de un ancestro posicionado", async () => {
    crearServidor()
    await montar([GRABACIONES])
    const fila = await esperarGrabaciones()
    const controles = [
      ...screen.getAllByRole("link"),
      ...screen.getAllByRole("button"),
      ...screen.getAllByRole("heading"),
      screen.getByRole("combobox", { name: "Mostrar" }),
    ]
    for (const elemento of controles) {
      expect(elemento.closest('[data-material="opaco"]'), elemento.textContent).not.toBeNull()
    }
    for (const oculto of fila.querySelectorAll(".sr-only")) {
      expect(oculto.parentElement?.closest(".relative")).not.toBeNull()
    }
    const dialogo = await abrirDialogo("Grabación 1")
    expect(dialogo).toHaveAttribute("data-material", "opaco")
    expect(dialogo).toHaveAttribute("data-densidad", "densa")
  })

  it("VIVO-1I01 (d): al volver de crear o guardar una sala, el foco va al h1 del diseño", async () => {
    crearServidor()
    const { router } = await montar(["/admin/en-vivo/salas/nueva"])
    await screen.findByRole("heading", { level: 1, name: "Nueva sala" }, ESPERA)
    await act(() => router.navigate(EN_VIVO, { state: { enfocarTitulo: true } }))
    const h1 = await screen.findByRole("heading", { level: 1, name: "En vivo" }, ESPERA)
    await waitFor(() => expect(document.activeElement).toBe(h1), ESPERA)
  })
})

describe("VIVO-1I02 · los estados y las filas de «Grabaciones»", () => {
  it("VIVO-1I02 (a): la primera carga fallida dice EI-11 en la tabla, sin aviso", async () => {
    const { estado } = crearServidor()
    estado.falla = ({ url }) =>
      url.pathname === "/api/admin/grabaciones" ? errorJson(500, "ERROR_INTERNO", "x") : null
    await montar([GRABACIONES])
    await screen.findByText(EI11, {}, ESPERA)
    expect(screen.queryByRole("table")).toBeNull()
    sinAvisos()
  })

  it("VIVO-1I02 (b): cargando y los dos vacíos", async () => {
    const { estado } = crearServidor()
    const espera = retenida()
    estado.falla = ({ url }) => (url.pathname === "/api/admin/grabaciones" ? espera.promesa : null)
    const { vista } = await montar([GRABACIONES])
    await screen.findByText(EI09, {}, ESPERA)
    estado.falla = () => null
    estado.grabaciones = []
    espera.soltar(
      respuestaJson(200, {
        grabaciones: [],
        siguienteCursor: null,
        siguienteCursorGrabadaEn: null,
      }),
    )
    await screen.findByText(EI08, {}, ESPERA)
    vista.unmount()
    await montar([`${GRABACIONES}?antiguedad=mas-de-un-ano`])
    await screen.findByText(EI08_ANTIGUAS, {}, ESPERA)
  })

  it("VIVO-1I02 (c): las columnas, la fecha larga con año y hora en 24 h, la duración redondeada y «Se ve en» con una, dos y tres clases y sin clases", async () => {
    const { estado } = crearServidor()
    estado.grabaciones = [
      grabacion(1, { duracionSegundos: 89, claseIds: [idClase(1)] }),
      grabacion(2, { duracionSegundos: 30, claseIds: [idClase(1), idClase(2)] }),
      grabacion(3, { duracionSegundos: null, claseIds: [idClase(1), idClase(3), idClase(2)] }),
      grabacion(4, { duracionSegundos: 0, claseIds: [], origen: "sala" }),
      grabacion(5, { duracionSegundos: 1500, claseIds: [], origen: "sin-sesion" }),
      grabacion(6, { duracionSegundos: 3600, claseIds: [], origen: "clase" }),
    ]
    await montar([GRABACIONES])
    await esperarGrabaciones()
    expect(screen.getAllByRole("columnheader").map((celda) => celda.textContent)).toEqual([
      "Grabación",
      "Grabada el",
      "Duración",
      "Se ve en",
      "Acciones",
    ])
    const celdas = (titulo: string) =>
      within(buscarFila(titulo) ?? document.body)
        .getAllByRole("cell")
        .map((celda) => celda.textContent)
    const primera = celdas("Grabación 1")
    expect(primera[1]).toMatch(/1 de diciembre de 2026/)
    expect(primera[1]).toMatch(/09:00/)
    expect(primera.slice(2, 4)).toEqual(["1 minuto", "Historia A"])
    expect(celdas("Grabación 2").slice(2, 4)).toEqual(["1 minuto", "Historia A y Cívica"])
    expect(celdas("Grabación 3").slice(2, 4)).toEqual([
      "Sin dato",
      "Historia A, Historia B y Cívica",
    ])
    expect(celdas("Grabación 4").slice(2, 4)).toEqual(["1 minuto", "Ninguna clase: es de una sala"])
    expect(celdas("Grabación 5").slice(2, 4)).toEqual([
      "25 minutos",
      "Ninguna clase: su clase se borró",
    ])
    expect(celdas("Grabación 6").slice(2, 4)).toEqual(["1 hora", "Ninguna clase"])
  })
})

describe("VIVO-1I03 · el filtro «Mostrar» en la URL", () => {
  it("VIVO-1I03 (a): elegir «Las de más de un año» lo escribe y lo pide; «Todas» lo quita; atrás vuelve a «Todas» sin pedir otra vez lo fresco", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.grabaciones = [grabacion(1), grabacion(2, { antigua: true })]
    const { router } = await montar([GRABACIONES])
    await esperarGrabaciones()
    const filtro = screen.getByRole("combobox", { name: "Mostrar" })
    expect(filtro).toHaveValue("todas")
    fireEvent.change(filtro, { target: { value: "mas-de-un-ano" } })
    await waitFor(
      () => expect(router.state.location.search).toBe("?antiguedad=mas-de-un-ano"),
      ESPERA,
    )
    await waitFor(() => expect(buscarFila("Grabación 1")).toBeNull(), ESPERA)
    const pedida = listasDe(fetchMock, "mas-de-un-ano")
    expect(pedida).toHaveLength(1)
    expect(pedida[0]?.url.search).toBe("?antiguedad=mas-de-un-ano&limite=20")
    fireEvent.change(screen.getByRole("combobox", { name: "Mostrar" }), {
      target: { value: "todas" },
    })
    await waitFor(() => expect(router.state.location.search).toBe(""), ESPERA)
    await act(() => router.navigate(-1))
    await waitFor(
      () => expect(screen.getByRole("combobox", { name: "Mostrar" })).toHaveValue("mas-de-un-ano"),
      ESPERA,
    )
    await act(() => router.navigate(-1))
    await waitFor(
      () => expect(screen.getByRole("combobox", { name: "Mostrar" })).toHaveValue("todas"),
      ESPERA,
    )
    await esperarGrabaciones()
    await reposar()
    expect(listasDe(fetchMock, "todas")).toHaveLength(1)
    expect(listasDe(fetchMock, "mas-de-un-ano")).toHaveLength(1)
  })

  it("VIVO-1I03 (b): un valor desconocido en la URL muestra «Todas» sin escribir nada", async () => {
    const { fetchMock } = crearServidor()
    const { router } = await montar([`${GRABACIONES}?antiguedad=raro`])
    await esperarGrabaciones()
    expect(screen.getByRole("combobox", { name: "Mostrar" })).toHaveValue("todas")
    expect(router.state.location.search).toBe("?antiguedad=raro")
    expect(listasDe(fetchMock, "todas")).toHaveLength(1)
  })
})

describe("VIVO-1I04 · «Ver más grabaciones» y las recargas", () => {
  const veinticinco = () => Array.from({ length: 25 }, (_, i) => grabacion(i + 1))

  it("VIVO-1I04 (a): la página siguiente lleva cursor y cursorGrabadaEn; una fila repetida aparece una vez", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.grabaciones = veinticinco()
    estado.repetirEnLaSiguiente = true
    await montar([GRABACIONES])
    await esperarGrabaciones()
    fireEvent.click(screen.getByRole("button", { name: "Ver más grabaciones" }))
    await filaDe("Grabación 25")
    const segunda = listasDe(fetchMock).at(-1)
    const ultima = estado.grabaciones[19]
    expect(segunda?.url.searchParams.get("cursor")).toBe(ultima?.id)
    expect(segunda?.url.searchParams.get("cursorGrabadaEn")).toBe(ultima?.grabadaEn)
    expect(
      screen
        .getAllByRole("row")
        .filter((fila) => fila.querySelector("td")?.firstChild?.textContent === "Grabación 1"),
    ).toHaveLength(1)
    expect(screen.queryByRole("button", { name: "Ver más grabaciones" })).toBeNull()
  })

  it("VIVO-1I04 (b): sin uno de los dos cursores no hay «Ver más»", async () => {
    const { estado } = crearServidor()
    estado.grabaciones = veinticinco()
    estado.sinCursorGrabadaEn = true
    await montar([GRABACIONES])
    await esperarGrabaciones()
    expect(screen.queryByRole("button", { name: "Ver más grabaciones" })).toBeNull()
  })

  it.each([
    ["la red", sinRed],
    ["un 500", () => errorJson(500, "ERROR_INTERNO", "Algo falló en el servidor.")],
  ])(
    "VIVO-1I04 (c, %s): la recarga y «Ver más» fallidos conservan las filas y avisan una vez EI-12 con su id",
    async (_caso, falla) => {
      const { estado } = crearServidor()
      estado.grabaciones = veinticinco()
      const cliente = nuevoCliente()
      await montar([GRABACIONES], cliente)
      await esperarGrabaciones()
      estado.falla = ({ url }) => (url.pathname === "/api/admin/grabaciones" ? falla() : null)
      await act(() =>
        cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones", "admin", "todas"] }),
      )
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
      expect(aviso.error).toHaveBeenCalledWith(EI12, { id: "envivo-grabaciones-recarga" })
      expect(buscarFila("Grabación 1")).not.toBeNull()
      fireEvent.click(screen.getByRole("button", { name: "Ver más grabaciones" }))
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(2), ESPERA)
      expect(aviso.error).toHaveBeenLastCalledWith(EI12, { id: "envivo-grabaciones-recarga" })
      await reposar(300)
      expect(aviso.error).toHaveBeenCalledTimes(2)
      expect(buscarFila("Grabación 1")).not.toBeNull()
      expect(screen.getByRole("button", { name: "Ver más grabaciones" })).toBeInTheDocument()
    },
  )

  it.each(["cursor", "cursorGrabadaEn"])(
    "VIVO-1I04 (d, %s): un VALIDACION de un cursor dice EI-13, sin «Ver más» ni aviso",
    async (campo) => {
      const { estado } = crearServidor()
      estado.grabaciones = veinticinco()
      await montar([GRABACIONES])
      await esperarGrabaciones()
      estado.falla = ({ url }) =>
        url.searchParams.has("cursor")
          ? errorJson(400, "VALIDACION", `${campo}: no es válido`)
          : null
      fireEvent.click(screen.getByRole("button", { name: "Ver más grabaciones" }))
      await screen.findByText(EI13, {}, ESPERA)
      expect(screen.queryByRole("button", { name: "Ver más grabaciones" })).toBeNull()
      expect(screen.queryByRole("table")).toBeNull()
      sinAvisos()
    },
  )

  it("VIVO-1I04 (e): un 403 en la recarga reemplaza la tabla por su error", async () => {
    const { estado } = crearServidor()
    const cliente = nuevoCliente()
    await montar([GRABACIONES], cliente)
    await esperarGrabaciones()
    estado.falla = ({ url }) =>
      url.pathname === "/api/admin/grabaciones"
        ? errorJson(403, "ROL_NO_PERMITIDO", "Texto del servidor")
        : null
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones", "admin"] }))
    await screen.findByText("No tienes permiso para hacer esto.", {}, ESPERA)
    expect(screen.queryByRole("table")).toBeNull()
    expect(screen.queryByText("Texto del servidor")).toBeNull()
  })
})

describe("VIVO-1I04 (f) · la guarda de antigüedad del aviso de grabaciones", () => {
  it("VIVO-1I04 (f): un fallo de recarga en «Todas» avisa una vez; ir a «Las de más de un año» y volver a «Todas» no vuelve a avisar por el fallo ya visto", async () => {
    const { estado } = crearServidor()
    const cliente = nuevoCliente()
    const { router } = await montar([GRABACIONES], cliente)
    await esperarGrabaciones()
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" && url.pathname === "/api/admin/grabaciones" ? sinRed() : null
    await act(() =>
      cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones", "admin", "todas"] }),
    )
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
    estado.falla = () => null
    fireEvent.change(screen.getByRole("combobox", { name: "Mostrar" }), {
      target: { value: "mas-de-un-ano" },
    })
    await waitFor(
      () => expect(router.state.location.search).toBe("?antiguedad=mas-de-un-ano"),
      ESPERA,
    )
    await reposar()
    fireEvent.change(screen.getByRole("combobox", { name: "Mostrar" }), {
      target: { value: "todas" },
    })
    await waitFor(() => expect(router.state.location.search).toBe(""), ESPERA)
    await esperarGrabaciones()
    await reposar(300)
    expect(aviso.error).toHaveBeenCalledTimes(1)
    expect(aviso.error).toHaveBeenCalledWith(EI12, { id: "envivo-grabaciones-recarga" })
  })
})

describe("VIVO-1I05 · borrar una grabación", () => {
  it("VIVO-1I05 (a): el título y el cuerpo en sus tres formas, el foco en «Cancelar»; «Cancelar» y Escape devuelven el foco al «Borrar» de esa fila", async () => {
    const { estado } = crearServidor()
    estado.grabaciones = [
      grabacion(1, { claseIds: [idClase(1), idClase(2)] }),
      grabacion(2, { claseIds: [], origen: "sala" }),
    ]
    await montar([GRABACIONES])
    let dialogo = await abrirDialogo("Grabación 1")
    expect(within(dialogo).getByText("Dejará de verse en Historia A y Cívica.")).toBeInTheDocument()
    expect(within(dialogo).getByText(EI16_FIJA)).toBeInTheDocument()
    await waitFor(
      () =>
        expect(document.activeElement).toBe(
          within(dialogo).getByRole("button", { name: "Cancelar" }),
        ),
      ESPERA,
    )
    fireEvent.click(within(dialogo).getByRole("button", { name: "Cancelar" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), ESPERA)
    await waitFor(
      () =>
        expect(document.activeElement).toBe(borrarDe(buscarFila("Grabación 1") ?? document.body)),
      ESPERA,
    )
    dialogo = await abrirDialogo("Grabación 2")
    expect(within(dialogo).getByText("Ninguna clase la muestra.")).toBeInTheDocument()
    expect(within(dialogo).getByText(EI16_FIJA)).toBeInTheDocument()
    fireEvent.keyDown(dialogo, { key: "Escape" })
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), ESPERA)
    await waitFor(
      () =>
        expect(document.activeElement).toBe(borrarDe(buscarFila("Grabación 2") ?? document.body)),
      ESPERA,
    )
  })

  it("VIVO-1I05 (b): «Sí, borrar grabación» manda un DELETE con confirmar=borrar; dos clics, una petición; en vuelo, «Cancelar» y Escape no cierran", async () => {
    const { estado, fetchMock } = crearServidor()
    const espera = retenida()
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? espera.promesa : null)
    await montar([GRABACIONES])
    const dialogo = await abrirDialogo("Grabación 2")
    fireEvent.click(siBorrar(dialogo))
    fireEvent.click(siBorrar(dialogo))
    await waitFor(() => expect(borradosDe(fetchMock)).toHaveLength(1), ESPERA)
    expect(borradosDe(fetchMock)[0]?.url.pathname).toBe(`/api/admin/grabaciones/${idGrabacion(2)}`)
    expect(borradosDe(fetchMock)[0]?.url.search).toBe("?confirmar=borrar")
    await waitFor(() => expect(siBorrar(dialogo)).toHaveAttribute("aria-busy", "true"), ESPERA)
    fireEvent.click(within(dialogo).getByRole("button", { name: "Cancelar" }))
    fireEvent.keyDown(dialogo, { key: "Escape" })
    await reposar()
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    estado.falla = () => null
    estado.grabaciones = estado.grabaciones.filter((g) => g.id !== idGrabacion(2))
    espera.soltar(sinCuerpo())
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), ESPERA)
    expect(borradosDe(fetchMock)).toHaveLength(1)
  })

  it("VIVO-1I05 (c): con éxito, EI-18, la fila sale en ese render y el foco va al «Borrar» de la vecina, a la vecina anterior y, sin filas, al h2; las listas de grabaciones quedan inválidas y la del administrador se vuelve a pedir", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.grabaciones = [grabacion(1), grabacion(2)]
    const cliente = nuevoCliente()
    const claveDeClase = ["envivo", "grabaciones", "clase", idClase(1)]
    cliente.setQueryData(claveDeClase, { pages: [], pageParams: [] })
    await montar([GRABACIONES], cliente)
    await esperarGrabaciones()
    const pedidasAntes = listasDe(fetchMock).length
    let dialogo = await abrirDialogo("Grabación 1")
    fireEvent.click(siBorrar(dialogo))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI18), ESPERA)
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), ESPERA)
    expect(buscarFila("Grabación 1")).toBeNull()
    await waitFor(
      () =>
        expect(document.activeElement).toBe(borrarDe(buscarFila("Grabación 2") ?? document.body)),
      ESPERA,
    )
    expect(cliente.getQueryState(claveDeClase)?.isInvalidated).toBe(true)
    await waitFor(() => expect(listasDe(fetchMock).length).toBeGreaterThan(pedidasAntes), ESPERA)
    dialogo = await abrirDialogo("Grabación 2")
    fireEvent.click(siBorrar(dialogo))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), ESPERA)
    await waitFor(
      () =>
        expect(document.activeElement).toBe(
          screen.getByRole("heading", { level: 2, name: "Grabaciones" }),
        ),
      ESPERA,
    )
    expect(aviso.success).toHaveBeenCalledTimes(2)
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1I05 (d): borrar la última fila lleva el foco al «Borrar» de la anterior", async () => {
    const { estado } = crearServidor()
    estado.grabaciones = [grabacion(1), grabacion(2)]
    await montar([GRABACIONES])
    const dialogo = await abrirDialogo("Grabación 2")
    fireEvent.click(siBorrar(dialogo))
    await waitFor(() => expect(buscarFila("Grabación 2")).toBeNull(), ESPERA)
    await waitFor(
      () =>
        expect(document.activeElement).toBe(borrarDe(buscarFila("Grabación 1") ?? document.body)),
      ESPERA,
    )
  })
})

describe("VIVO-1I06 · los errores del borrado", () => {
  it.each([
    ["404 con otro mensaje", () => errorJson(404, "GRABACION_NO_ENCONTRADA", "Otro texto")],
    ["VALIDACION de grabacionId", () => errorJson(400, "VALIDACION", "grabacionId: no es válido")],
  ])(
    "VIVO-1I06 (a, %s): el diálogo se cierra, un aviso «Esa grabación ya no existe.», la fila sale y el foco a la vecina",
    async (_caso, falla) => {
      const { estado, fetchMock } = crearServidor()
      estado.falla = ({ metodo }) => (metodo === "DELETE" ? falla() : null)
      await montar([GRABACIONES])
      const dialogo = await abrirDialogo("Grabación 2")
      const pedidasAntes = listasDe(fetchMock).length
      fireEvent.click(siBorrar(dialogo))
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), ESPERA)
      // §E-01i.2: la lápida marca viejas las listas de grabaciones; la del administrador se pide otra vez.
      await waitFor(() => expect(listasDe(fetchMock).length).toBeGreaterThan(pedidasAntes), ESPERA)
      expect(aviso.error).toHaveBeenCalledTimes(1)
      expect(aviso.error).toHaveBeenCalledWith(NO_EXISTE)
      expect(buscarFila("Grabación 2")).toBeNull()
      await waitFor(
        () =>
          expect(document.activeElement).toBe(borrarDe(buscarFila("Grabación 3") ?? document.body)),
        ESPERA,
      )
      expect(screen.queryByText("Otro texto")).toBeNull()
    },
  )

  it("VIVO-1I06 (b): 409 CONFIRMACION_REQUERIDA se lee dentro y el diálogo sigue", async () => {
    const { estado } = crearServidor()
    estado.falla = ({ metodo }) =>
      metodo === "DELETE" ? errorJson(409, "CONFIRMACION_REQUERIDA", "Otro") : null
    await montar([GRABACIONES])
    const dialogo = await abrirDialogo("Grabación 1")
    fireEvent.click(siBorrar(dialogo))
    await within(dialogo).findByText("Confirma el borrado de la grabación.", {}, ESPERA)
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    sinAvisos()
  })

  it.each([
    ["la red", sinRed],
    ["un 500", () => errorJson(500, "ERROR_INTERNO", "Texto del servidor")],
  ])(
    "VIVO-1I06 (c, %s): EI-19 dentro, el botón sale de la espera y repetirlo manda otra petición que termina bien",
    async (_caso, falla) => {
      const { estado, fetchMock } = crearServidor()
      estado.falla = ({ metodo }) => (metodo === "DELETE" ? falla() : null)
      await montar([GRABACIONES])
      const dialogo = await abrirDialogo("Grabación 1")
      fireEvent.click(siBorrar(dialogo))
      await within(dialogo).findByText(EI19, {}, ESPERA)
      expect(siBorrar(dialogo)).not.toHaveAttribute("aria-busy", "true")
      expect(within(dialogo).getAllByText(EI19)).toHaveLength(1)
      sinAvisos()
      estado.falla = () => null
      fireEvent.click(siBorrar(dialogo))
      await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI18), ESPERA)
      expect(borradosDe(fetchMock)).toHaveLength(2)
    },
  )

  it.each(CODIGOS_QUE_REDIRIGEN)(
    "VIVO-1I06 (d, %s %s): lo que redirige no avisa ni se pinta",
    async (codigoHttp, codigo) => {
      const { estado } = crearServidor()
      estado.falla = ({ metodo }) =>
        metodo === "DELETE" ? errorJson(codigoHttp, codigo, "Texto del servidor") : null
      await montar([GRABACIONES])
      const dialogo = await abrirDialogo("Grabación 1")
      fireEvent.click(siBorrar(dialogo))
      await waitFor(
        () => expect(siBorrar(dialogo)).not.toHaveAttribute("aria-busy", "true"),
        ESPERA,
      )
      await reposar(300)
      sinAvisos()
      expect(within(dialogo).queryByText(EI19)).toBeNull()
      expect(screen.queryByText("Texto del servidor")).toBeNull()
    },
  )

  it("VIVO-1I06 (e): una recarga que quita la fila con el diálogo abierto; al cerrar con «Cancelar», el foco va a la vecina", async () => {
    const { estado } = crearServidor()
    const cliente = nuevoCliente()
    await montar([GRABACIONES], cliente)
    const dialogo = await abrirDialogo("Grabación 2")
    estado.grabaciones = estado.grabaciones.filter((g) => g.id !== idGrabacion(2))
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones", "admin"] }))
    await waitFor(() => expect(filaEnElDom(2)).toBeNull(), ESPERA)
    fireEvent.click(within(dialogo).getByRole("button", { name: "Cancelar" }))
    await waitFor(
      () =>
        expect(document.activeElement).toBe(borrarDe(buscarFila("Grabación 3") ?? document.body)),
      ESPERA,
    )
  })

  it("VIVO-1I06 (f): con filas nuevas arriba antes de que la del diálogo salga, la vecina sale de la última lista que la tenía", async () => {
    const { estado } = crearServidor()
    estado.grabaciones = [grabacion(1), grabacion(2), grabacion(3), grabacion(4)]
    const cliente = nuevoCliente()
    await montar([GRABACIONES], cliente)
    const dialogo = await abrirDialogo("Grabación 2")
    const recargar = () =>
      act(() => cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones", "admin"] }))
    estado.grabaciones = [grabacion(5), grabacion(6), ...estado.grabaciones]
    await recargar()
    await waitFor(() => expect(filaEnElDom(5)).not.toBeNull(), ESPERA)
    estado.grabaciones = estado.grabaciones.filter((g) => g.id !== idGrabacion(2))
    await recargar()
    await waitFor(() => expect(filaEnElDom(2)).toBeNull(), ESPERA)
    fireEvent.click(within(dialogo).getByRole("button", { name: "Cancelar" }))
    await waitFor(
      () =>
        expect(document.activeElement).toBe(borrarDe(buscarFila("Grabación 3") ?? document.body)),
      ESPERA,
    )
  })
})

describe("VIVO-1I07 · VALIDACION fuera de contrato del diálogo", () => {
  it.each([
    ["(i) un campo que el diálogo no pinta", "confirmar: No es válido", "No es válido"],
    ["(ii) un mensaje vacío", "", EI19],
    ["(ii) un mensaje de solo espacios", "   ", EI19],
    ["(iii) un prefijo con ruta", "grabacionId.0: x", "x"],
    ["(iv) un campo de otro formulario", "origenId: No es válido", "No es válido"],
  ])(
    "VIVO-1I07 %s: un solo mensaje dentro, legible; el diálogo sigue",
    async (_caso, mensaje, esperado) => {
      const { estado } = crearServidor()
      estado.falla = ({ metodo }) =>
        metodo === "DELETE" ? errorJson(400, "VALIDACION", mensaje) : null
      await montar([GRABACIONES])
      const dialogo = await abrirDialogo("Grabación 1")
      fireEvent.click(siBorrar(dialogo))
      await waitFor(() => expect(within(dialogo).getAllByRole("alert")).toHaveLength(1), ESPERA)
      expect(within(dialogo).getByRole("alert")).toHaveTextContent(esperado)
      expect(within(dialogo).getByRole("alert").textContent).not.toMatch(
        /grabacionId|origenId|confirmar/,
      )
      expect(siBorrar(dialogo)).not.toHaveAttribute("aria-busy", "true")
      sinAvisos()
    },
  )

  it("VIVO-1I07 (v): un 500 y después un 404: un solo mensaje, el aviso del 404, con el diálogo cerrado", async () => {
    const { estado } = crearServidor()
    estado.falla = ({ metodo }) =>
      metodo === "DELETE" ? errorJson(500, "ERROR_INTERNO", "x") : null
    await montar([GRABACIONES])
    const dialogo = await abrirDialogo("Grabación 1")
    fireEvent.click(siBorrar(dialogo))
    await within(dialogo).findByText(EI19, {}, ESPERA)
    estado.falla = ({ metodo }) =>
      metodo === "DELETE" ? errorJson(404, "GRABACION_NO_ENCONTRADA", "x") : null
    fireEvent.click(siBorrar(dialogo))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), ESPERA)
    expect(aviso.error).toHaveBeenCalledTimes(1)
    expect(aviso.error).toHaveBeenCalledWith(NO_EXISTE)
    expect(screen.queryByText(EI19)).toBeNull()
  })
})

describe("VIVO-1I08 · la vista desmontada, la lápida de otra pestaña y la guarda por rol", () => {
  it.each([
    ["el éxito", () => sinCuerpo(), "success", EI18],
    ["un error", () => errorJson(500, "ERROR_INTERNO", "x"), "error", EI19],
  ] as const)(
    "VIVO-1I08 (a, %s): con el DELETE retenido se navega a «Salas»; al soltarlo, un aviso y nada navega",
    async (_caso, respuesta, tipo, texto) => {
      const { estado } = crearServidor()
      const espera = retenida()
      estado.falla = ({ metodo }) => (metodo === "DELETE" ? espera.promesa : null)
      const { router } = await montar([GRABACIONES])
      const dialogo = await abrirDialogo("Grabación 1")
      fireEvent.click(siBorrar(dialogo))
      await waitFor(() => expect(siBorrar(dialogo)).toHaveAttribute("aria-busy", "true"), ESPERA)
      await act(() => router.navigate(EN_VIVO))
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), ESPERA)
      espera.soltar(respuesta())
      await waitFor(() => expect(aviso[tipo]).toHaveBeenCalledTimes(1), ESPERA)
      expect(aviso[tipo]).toHaveBeenCalledWith(texto)
      await reposar(300)
      expect(aviso.success.mock.calls.length + aviso.error.mock.calls.length).toBe(1)
      expect(router.state.location.pathname).toBe(EN_VIVO)
    },
  )

  it("VIVO-1I08 (b): una recarga que quita la fila con el foco en su «Borrar» lleva el foco a la vecina", async () => {
    const { estado } = crearServidor()
    const cliente = nuevoCliente()
    await montar([GRABACIONES], cliente)
    const fila = await filaDe("Grabación 2")
    borrarDe(fila).focus()
    estado.grabaciones = estado.grabaciones.filter((g) => g.id !== idGrabacion(2))
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "grabaciones", "admin"] }))
    await waitFor(() => expect(buscarFila("Grabación 2")).toBeNull(), ESPERA)
    await waitFor(
      () =>
        expect(document.activeElement).toBe(borrarDe(buscarFila("Grabación 3") ?? document.body)),
      ESPERA,
    )
  })

  it.each(["estudiante", "maestro"] as const)(
    "VIVO-1I08 (c, %s): en /admin/en-vivo/grabaciones termina donde manda la guarda por rol, sin pedir /api/admin/grabaciones",
    async (rol) => {
      const { fetchMock } = crearServidor(rol)
      const { router } = await montar([GRABACIONES])
      await waitFor(() => expect(router.state.location.pathname).not.toBe(GRABACIONES), ESPERA)
      await reposar(300)
      expect(llamadasDe(fetchMock, "GET", "/api/admin/grabaciones")).toHaveLength(0)
    },
  )
})
