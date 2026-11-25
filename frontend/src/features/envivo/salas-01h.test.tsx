// ENVIVO-01h (§E8.1, §E8.4, §E8.7): «En vivo» del administrador, con el router real (`rutas`) y el
// QueryClient de app/providers.tsx: el destino (VIVO-1H01), la vista (1H02), las listas (1H03 a 1H05),
// borrar (1H06), «Iniciar» (1H07), el doble clic de la lista (1H16), la vista desmontada (1H19) y la
// guarda por rol (1H22).
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

// ---------- El servidor doble de las salas del administrador (rutas 6 a 11 de 01c y ADMIN-01) ----------

type Rol = "estudiante" | "maestro" | "admin"
type Momento = "proximas" | "pasadas"

const URL_DEL_AULA = "https://aula.ejemplo.mx/bigbluebutton/api/join?checksum=FIRMA-SECRETA-01H"
const ESPERA = { timeout: 5000 }
// Martes 1 de diciembre de 2026, 10:00 en la hora local (reloj fijo, que avanza con el tiempo real).
const AHORA = new Date(2026, 11, 1, 10, 0)
const EN_VIVO = "/admin/en-vivo"
const NUEVA = "/admin/en-vivo/salas/nueva"
const EDITAR = (salaId: string) => `/admin/en-vivo/salas/${salaId}`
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

const uuid = (prefijo: string, n: number) =>
  `${prefijo}-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`
const idSala = (n: number) => uuid("6a6b3c4d", n)
const idClase = (n: number) => uuid("2a2b3c4d", n)
const idPersona = (n: number) => uuid("4a4b3c4d", n)
const enDias = (dias: number, hora = 18, minuto = 0) =>
  new Date(2026, 11, 1 + dias, hora, minuto).toISOString()

interface ClaseDoble {
  id: string
  nombre: string
}
interface PersonaDoble {
  id: string
  nombre: string
  rol: Rol
  activo: boolean
}
interface SalaDoble {
  id: string
  titulo: string
  inicio: string
  duracionMinutos: number
  abierta: boolean
  version: number
  claseIds: string[]
  usuarioIds: string[]
}

const sala = (n: number, inicio: string, extra: Partial<SalaDoble> = {}): SalaDoble => ({
  id: idSala(n),
  titulo: `Sala ${String(n)}`,
  inicio,
  duracionMinutos: 60,
  abierta: false,
  version: 0,
  claseIds: [idClase(1)],
  usuarioIds: [],
  ...extra,
})

interface Llamada {
  metodo: string
  url: URL
  cuerpo: unknown
}

const ordenar = (filas: SalaDoble[], momento: Momento) =>
  filas.sort((a, b) =>
    momento === "proximas" ? a.inicio.localeCompare(b.inicio) : b.inicio.localeCompare(a.inicio),
  )

const crearServidor = (rol: Rol = "admin") => {
  const estado = {
    salas: {
      proximas: [
        sala(1, enDias(0), { usuarioIds: [idPersona(1)] }),
        sala(2, enDias(1), { claseIds: [idClase(1), idClase(2)], usuarioIds: [] }),
      ],
      pasadas: [sala(3, enDias(-1), { abierta: true }), sala(4, enDias(-2))],
    } as Record<Momento, SalaDoble[]>,
    clases: Array.from({ length: 3 }, (_, i): ClaseDoble => ({
      id: idClase(i + 1),
      nombre: `Clase ${String(i + 1)}`,
    })),
    personas: [
      { id: idPersona(1), nombre: "Ana López", rol: "estudiante", activo: true },
      { id: idPersona(2), nombre: "Anabel Ruiz", rol: "maestro", activo: true },
      { id: idPersona(3), nombre: "Anastasia Baja", rol: "estudiante", activo: false },
      { id: idPersona(4), nombre: "Anacleto Admin", rol: "admin", activo: true },
    ] as PersonaDoble[],
    falla: (() => null) as (llamada: Llamada) => Response | Promise<Response> | null,
    repetirEnLaSiguiente: false,
    inesperadas: [] as string[],
    siguiente: 100,
  }
  const vista = (s: SalaDoble) => ({
    id: s.id,
    titulo: s.titulo,
    inicio: s.inicio,
    duracionMinutos: s.duracionMinutos,
    abierta: s.abierta,
    puedeGestionar: !s.abierta,
    puedeIniciar: true,
    version: s.version,
    invitados: {
      clases: s.claseIds.map((id) => ({
        id,
        nombre: estado.clases.find((c) => c.id === id)?.nombre ?? "Clase archivada",
      })),
      personas: s.usuarioIds.map((id) => {
        const persona = estado.personas.find((p) => p.id === id)
        return {
          id,
          nombre: persona?.nombre ?? "Persona",
          rol: persona?.rol === "maestro" ? "maestro" : "estudiante",
        }
      }),
    },
  })
  const buscar = (id: string) => {
    for (const momento of ["proximas", "pasadas"] as const) {
      const fila = estado.salas[momento].find((s) => s.id === id)
      if (fila !== undefined) return { fila, momento }
    }
    return null
  }
  const filaDeUsuario = (p: PersonaDoble) => ({
    id: p.id,
    nombre: p.nombre,
    email: `${p.id.slice(0, 4)}@ejemplo.mx`,
    rol: p.rol,
    activo: p.activo,
    creadoEn: "2026-01-01T00:00:00.000Z",
    ...(p.rol === "estudiante"
      ? {
          estadoPago: "al_corriente",
          fechaEstadoPago: null,
          accesoRestringido: false,
          motivoRestriccion: null,
          fechaRestriccion: null,
        }
      : {}),
  })
  const noEncontrada = () => errorJson(404, "SESION_NO_ENCONTRADA", "Esa sala ya no existe.")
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
    if (url.pathname === "/api/admin/resumen") {
      return respuestaJson(200, { alumnos: 1, maestros: 1, clasesActivas: 3 })
    }
    if (url.pathname === "/api/admin/movimientos-inscripcion") {
      return respuestaJson(200, { movimientos: [], siguienteCursor: null })
    }
    if (url.pathname === "/api/admin/salas" && metodo === "GET") {
      const momento = url.searchParams.get("momento") as Momento
      const filas = estado.salas[momento]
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
        salas: [...repetida, ...pagina].map(vista),
        siguienteCursor: hay ? ultima.id : null,
        siguienteCursorInicio: hay ? ultima.inicio : null,
      })
    }
    if (url.pathname === "/api/admin/salas" && metodo === "POST") {
      const datos = cuerpo as {
        titulo: string
        inicio: string | null
        duracionMinutos: number
        invitados: { claseIds: string[]; usuarioIds: string[] }
      }
      estado.siguiente += 1
      const nueva = sala(estado.siguiente, datos.inicio ?? new Date().toISOString(), {
        titulo: datos.titulo,
        duracionMinutos: datos.duracionMinutos,
        claseIds: datos.invitados.claseIds,
        usuarioIds: datos.invitados.usuarioIds,
      })
      estado.salas.proximas.push(nueva)
      ordenar(estado.salas.proximas, "proximas")
      return respuestaJson(201, { sala: vista(nueva) })
    }
    const deLaSala = /^\/api\/admin\/salas\/([^/]+)$/.exec(url.pathname)
    if (deLaSala !== null) {
      const encontrada = buscar((deLaSala[1] ?? "").toLowerCase())
      if (encontrada === null) return noEncontrada()
      const { fila, momento } = encontrada
      if (metodo === "GET") return respuestaJson(200, { sala: vista(fila) })
      if (fila.abierta) {
        return errorJson(
          409,
          "SESION_YA_INICIADA",
          "Esta sala ya se abrió: no se puede cambiar ni borrar.",
        )
      }
      if (metodo === "DELETE") {
        estado.salas[momento] = estado.salas[momento].filter((s) => s.id !== fila.id)
        return new Response(null, { status: 204 })
      }
      if (metodo === "PUT") {
        const datos = cuerpo as {
          titulo: string
          inicio: string
          duracionMinutos: number
          version: number
          invitados: { claseIds: string[]; usuarioIds: string[] }
        }
        if (datos.version !== fila.version) {
          return errorJson(
            409,
            "SESION_MODIFICADA",
            "Otra persona cambió esta sala. Revisa los datos y vuelve a guardar.",
          )
        }
        fila.titulo = datos.titulo
        fila.inicio = datos.inicio
        fila.duracionMinutos = datos.duracionMinutos
        fila.claseIds = datos.invitados.claseIds
        fila.usuarioIds = datos.invitados.usuarioIds
        fila.version += 1
        ordenar(estado.salas[momento], momento)
        return respuestaJson(200, { sala: vista(fila) })
      }
    }
    const entradaDeSala = /^\/api\/envivo\/salas\/([^/]+)\/entrada$/.exec(url.pathname)
    if (entradaDeSala !== null && metodo === "POST") {
      const encontrada = buscar(entradaDeSala[1] ?? "")
      if (encontrada === null) return noEncontrada()
      encontrada.fila.abierta = true
      return respuestaJson(200, { url: URL_DEL_AULA })
    }
    if (url.pathname === "/api/admin/clases" && metodo === "GET") {
      const limite = Number(url.searchParams.get("limite") ?? "20")
      const cursor = url.searchParams.get("cursor")
      const inicio = cursor === null ? 0 : estado.clases.findIndex((c) => c.id === cursor) + 1
      const pagina = estado.clases.slice(inicio, inicio + limite)
      const hay = estado.clases.length > inicio + limite
      return respuestaJson(200, {
        clases: pagina.map((c) => ({
          id: c.id,
          nombre: c.nombre,
          maestros: [{ id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }],
          alumnos: 3,
          creadoEn: "2026-01-01T00:00:00.000Z",
          archivadaEn: null,
        })),
        total: estado.clases.length,
        siguienteCursor: hay ? (pagina.at(-1)?.id ?? null) : null,
      })
    }
    if (url.pathname === "/api/admin/usuarios" && metodo === "GET") {
      const q = (url.searchParams.get("q") ?? "").toLowerCase()
      const limite = Number(url.searchParams.get("limite") ?? "50")
      const filas = estado.personas.filter((p) => p.nombre.toLowerCase().includes(q))
      const pagina = filas.slice(0, limite)
      const hay = filas.length > limite
      return respuestaJson(200, {
        usuarios: pagina.map(filaDeUsuario),
        siguienteCursor: hay ? (pagina.at(-1)?.id ?? null) : null,
        siguienteCursorNombre: hay ? (pagina.at(-1)?.nombre ?? null) : null,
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

const listasPedidas = (fetchMock: FetchMock, momento: Momento) =>
  llamadasDe(fetchMock, "GET", "/api/admin/salas").filter(
    ({ url }) => url.searchParams.get("momento") === momento,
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

const esperarLaVista = () => screen.findByRole("heading", { level: 1, name: "En vivo" }, ESPERA)

const listaDe = (nombre: "Próximas salas" | "Salas anteriores") => {
  const encabezado = screen.getByRole("heading", { level: 2, name: nombre })
  const seccion = encabezado.closest("section")
  if (seccion === null) throw new Error(`Precondición: la lista «${nombre}»`)
  return seccion
}

// La fila de una sala: la que lleva su título en la primera celda.
const buscarFila = (titulo: string) =>
  screen.queryAllByRole("row").find((fila) => fila.querySelector("td")?.textContent === titulo) ??
  null

const filaDe = async (titulo: string) => {
  let fila: HTMLElement | null = null
  await waitFor(() => {
    fila = buscarFila(titulo)
    expect(fila, `Precondición: la fila «${titulo}»`).not.toBeNull()
  }, ESPERA)
  if (fila === null) throw new Error(`Precondición: la fila «${titulo}»`)
  return fila as HTMLElement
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

const S10 = "No pudimos cargar las salas. Revisa tu conexión e inténtalo de nuevo."

const S11 = "No pudimos actualizar las salas. Mostramos la última versión que tenemos."

const S12 = "Las salas cambiaron mientras las veías. Vuelve a abrir En vivo para verlas completas."

const S29 = "Esta sala ya se abrió: no se puede cambiar ni borrar."

const G08 = "Esa sala ya no existe."

const T29 = "No pudimos abrir el aula. Inténtalo de nuevo."
const T32 =
  "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos."

const nav = () => screen.getByRole("navigation", { name: "Navegación principal" })
const activos = () =>
  within(nav())
    .queryAllByRole("link")
    .filter((enlace) => enlace.getAttribute("aria-current") === "page")
    .map((enlace) => enlace.textContent)

describe("VIVO-1H01 · el destino «En vivo» del administrador", () => {
  it.each([[EN_VIVO], ["/admin/en-vivo/"], ["/ADMIN/EN-VIVO"], [NUEVA], [EDITAR(idSala(1))]])(
    "VIVO-1H01 (a, %s): «En vivo» es el último destino de la barra del admin y es el único activo",
    async (ruta) => {
      crearServidor()
      await montar([ruta])
      await screen.findByRole("heading", { level: 1 }, ESPERA)
      const textos = within(nav())
        .getAllByRole("link")
        .map((enlace) => enlace.textContent)
      expect(textos.at(-1)).toBe("En vivo")
      expect(within(nav()).getByRole("link", { name: "En vivo" })).toHaveAttribute("href", EN_VIVO)
      expect(activos()).toEqual(["En vivo"])
    },
  )

  it("VIVO-1H01 (b): los accesos del inicio del admin suman «En vivo»; el estudiante y el maestro no lo tienen", async () => {
    crearServidor()
    const { vista } = await montar(["/admin"])
    await screen.findByRole("heading", { level: 1, name: "Inicio" }, ESPERA)
    const enlaces = screen.getAllByRole("link", { name: "En vivo" })
    expect(enlaces.length).toBeGreaterThanOrEqual(2)
    for (const enlace of enlaces) expect(enlace).toHaveAttribute("href", EN_VIVO)
    vista.unmount()
    for (const rol of ["estudiante", "maestro"] as const) {
      crearServidor(rol)
      const otro = await montar([`/${rol}`])
      await screen.findByRole("heading", { level: 2, name: "Mis clases" }, ESPERA)
      expect(within(nav()).queryByRole("link", { name: "En vivo" })).toBeNull()
      otro.vista.unmount()
    }
  })
})

describe("VIVO-1H02 · la vista «En vivo»", () => {
  it("VIVO-1H02: h1, «Nueva sala» como única acción principal, las dos tablas con sus columnas, todo en el contexto opaco y denso, y los nombres ocultos dentro de un ancestro posicionado", async () => {
    crearServidor()
    await montar([EN_VIVO])
    await esperarLaVista()
    await filaDe("Sala 1")
    await filaDe("Sala 4")
    expect(screen.getByRole("link", { name: "Nueva sala" })).toHaveAttribute("href", NUEVA)
    expect(document.querySelectorAll('[data-variant="primary"]')).toHaveLength(0)
    for (const nombre of ["Próximas salas", "Salas anteriores"] as const) {
      const tabla = within(listaDe(nombre)).getByRole("table")
      expect(
        within(tabla)
          .getAllByRole("columnheader")
          .map((c) => c.textContent),
      ).toEqual(["Sala", "Inicio", "Duración", "Invitados", "Acciones"])
    }
    const controles = [
      ...screen.getAllByRole("button"),
      ...screen.getAllByRole("link"),
      ...screen.getAllByRole("heading"),
    ]
    for (const control of controles) {
      expect(control.closest('[data-material="opaco"]'), control.textContent).not.toBeNull()
      expect(control.closest('[data-densidad="densa"]'), control.textContent).not.toBeNull()
    }
    for (const oculto of Array.from(document.querySelectorAll("td .sr-only"))) {
      expect(oculto.closest("div.relative, [class~='relative']")).not.toBeNull()
    }
    expect(document.querySelectorAll("td .sr-only").length).toBeGreaterThan(0)
  })
})

describe("VIVO-1H03 · los estados de cada lista", () => {
  it("VIVO-1H03 (a): cargando dice S-08; vacío, S-07 en cada lista", async () => {
    const { estado } = crearServidor()
    estado.salas = { proximas: [], pasadas: [] }
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" && url.pathname === "/api/admin/salas" ? retencion.promesa : null
    await montar([EN_VIVO])
    await esperarLaVista()
    await waitFor(() =>
      expect(
        within(listaDe("Próximas salas")).getByText("Cargando las salas…"),
      ).toBeInTheDocument(),
    )
    expect(within(listaDe("Salas anteriores")).getByText("Cargando las salas…")).toBeInTheDocument()
    estado.falla = () => null
    retencion.soltar(
      respuestaJson(200, { salas: [], siguienteCursor: null, siguienteCursorInicio: null }),
    )
    expect(
      await within(listaDe("Próximas salas")).findByText(
        "No hay salas programadas.",
        undefined,
        ESPERA,
      ),
    ).toBeInTheDocument()
    expect(
      await within(listaDe("Salas anteriores")).findByText(
        "Aún no hay salas anteriores.",
        undefined,
        ESPERA,
      ),
    ).toBeInTheDocument()
  })

  it.each([
    ["falla «Próximas salas»", ["proximas"]],
    ["falla «Salas anteriores»", ["pasadas"]],
    ["fallan las dos", ["proximas", "pasadas"]],
    ["no falla ninguna", []],
  ] as const)(
    "VIVO-1H03 (b): %s: cada lista con S-10 o sus filas, sin aviso",
    async (_n, fallan) => {
      const { estado } = crearServidor()
      estado.falla = ({ metodo, url }) =>
        metodo === "GET" &&
        url.pathname === "/api/admin/salas" &&
        (fallan as readonly string[]).includes(url.searchParams.get("momento") ?? "")
          ? errorJson(500, "ERROR_INTERNO", "Detalle")
          : null
      await montar([EN_VIVO])
      await esperarLaVista()
      for (const [nombre, momento, titulo] of [
        ["Próximas salas", "proximas", "Sala 1"],
        ["Salas anteriores", "pasadas", "Sala 3"],
      ] as const) {
        if ((fallan as readonly string[]).includes(momento)) {
          expect(
            await within(listaDe(nombre)).findByText(S10, undefined, ESPERA),
          ).toBeInTheDocument()
          continue
        }
        expect(await filaDe(titulo)).toBeInTheDocument()
        expect(within(listaDe(nombre)).queryByText(S10)).toBeNull()
      }
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )
})

describe("VIVO-1H04 · las filas", () => {
  it("VIVO-1H04 (a): título, inicio en 24 h, duración y el conteo de invitados", async () => {
    const { estado } = crearServidor()
    estado.salas.proximas.push(
      sala(5, enDias(3), { claseIds: [], usuarioIds: [idPersona(1), idPersona(2)] }),
      sala(6, enDias(4), {
        claseIds: [idClase(1)],
        usuarioIds: [idPersona(1)],
        duracionMinutos: 90,
      }),
    )
    await montar([EN_VIVO])
    await esperarLaVista()
    const celdas = async (titulo: string) =>
      Array.from((await filaDe(titulo)).querySelectorAll("td")).map((c) => c.textContent)
    expect((await celdas("Sala 1")).slice(0, 4)).toEqual([
      "Sala 1",
      "martes 1 de diciembre de 2026, 18:00",
      "1 hora",
      "1 clase y 1 persona",
    ])
    expect((await celdas("Sala 2"))[3]).toBe("2 clases")
    expect((await celdas("Sala 5"))[3]).toBe("2 personas")
    expect((await celdas("Sala 6")).slice(2, 4)).toEqual([
      "1 hora 30 minutos",
      "1 clase y 1 persona",
    ])
  })

  it("VIVO-1H04 (b): en «Próximas», «Iniciar», «Editar» y «Borrar sala»; una abierta, solo «Iniciar»; en «Anteriores», sin «Iniciar», y una nunca abierta, solo «Borrar sala»", async () => {
    const { estado } = crearServidor()
    estado.salas.proximas.push(sala(7, enDias(5), { abierta: true }))
    await montar([EN_VIVO])
    await esperarLaVista()
    const fila1 = await filaDe("Sala 1")
    expect(within(fila1).getByRole("button", { name: "Iniciar Sala 1" })).toHaveAttribute(
      "data-variant",
      "outline",
    )
    expect(within(fila1).getByRole("link", { name: "Editar Sala 1" })).toHaveAttribute(
      "href",
      EDITAR(idSala(1)),
    )
    expect(within(fila1).getByRole("button", { name: "Borrar sala Sala 1" })).toBeInTheDocument()
    const abierta = await filaDe("Sala 7")
    expect(
      within(abierta)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual(["Iniciar Sala 7"])
    expect(within(abierta).queryByRole("link")).toBeNull()
    const anteriorAbierta = await filaDe("Sala 3")
    expect(within(anteriorAbierta).queryAllByRole("button")).toEqual([])
    const anterior = await filaDe("Sala 4")
    expect(
      within(anterior)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual(["Borrar sala Sala 4"])
    expect(within(anterior).queryByRole("link")).toBeNull()
  })
})

describe("VIVO-1H05 · «Ver más», recargas y uniones", () => {
  const conVeintidos = () => {
    const servidor = crearServidor()
    servidor.estado.salas.proximas = Array.from({ length: 22 }, (_, i) =>
      sala(200 + i, enDias(i + 1, 9)),
    )
    servidor.estado.salas.pasadas = Array.from({ length: 22 }, (_, i) =>
      sala(300 + i, enDias(-(i + 1), 9)),
    )
    return servidor
  }

  it.each([
    ["Próximas salas", "proximas", "Ver más salas próximas"],
    ["Salas anteriores", "pasadas", "Ver más salas anteriores"],
  ] as const)(
    "VIVO-1H05 (a, %s): pide con cursor y cursorInicio de la última fila",
    async (nombre, momento, boton) => {
      const { estado, fetchMock } = conVeintidos()
      await montar([EN_VIVO])
      await esperarLaVista()
      fireEvent.click(await within(listaDe(nombre)).findByRole("button", { name: boton }, ESPERA))
      const vigesima = estado.salas[momento][19]
      await waitFor(() =>
        expect(listasPedidas(fetchMock, momento).at(-1)?.url.searchParams.get("cursor")).toBe(
          vigesima?.id,
        ),
      )
      expect(listasPedidas(fetchMock, momento).at(-1)?.url.searchParams.get("cursorInicio")).toBe(
        vigesima?.inicio,
      )
      await waitFor(() => expect(within(listaDe(nombre)).getAllByRole("row")).toHaveLength(23))
    },
  )

  it("VIVO-1H05 (b): «Ver más» con la red caída conserva, un aviso S-11 y el botón a la vista; el cursor vencido da S-12; un 403 da el error", async () => {
    const { estado } = conVeintidos()
    await montar([EN_VIVO])
    await esperarLaVista()
    const verMas = await within(listaDe("Próximas salas")).findByRole(
      "button",
      { name: "Ver más salas próximas" },
      ESPERA,
    )
    estado.falla = ({ url }) => (url.searchParams.get("cursor") !== null ? sinRed() : null)
    fireEvent.click(verMas)
    await waitFor(
      () => expect(aviso.error).toHaveBeenCalledWith(S11, { id: "envivo-salas-recarga" }),
      ESPERA,
    )
    expect(within(listaDe("Próximas salas")).getAllByRole("row")).toHaveLength(21)
    expect(
      within(listaDe("Próximas salas")).getByRole("button", { name: "Ver más salas próximas" }),
    ).toBeInTheDocument()

    estado.falla = () => null
    estado.salas.pasadas.splice(19, 1)
    fireEvent.click(
      within(listaDe("Salas anteriores")).getByRole("button", { name: "Ver más salas anteriores" }),
    )
    expect(
      await within(listaDe("Salas anteriores")).findByText(S12, undefined, ESPERA),
    ).toBeInTheDocument()
    expect(within(listaDe("Salas anteriores")).queryByRole("table")).toBeNull()
  })

  it("VIVO-1H05 (c): una recarga con datos que falla por red conserva y avisa una vez; con un 403, la lista se reemplaza", async () => {
    const { estado } = crearServidor()
    const cliente = nuevoCliente()
    await montar([EN_VIVO], cliente)
    await esperarLaVista()
    await filaDe("Sala 1")
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" &&
      url.pathname === "/api/admin/salas" &&
      url.searchParams.get("momento") === "proximas"
        ? sinRed()
        : null
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "salas"] }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
    expect(aviso.error).toHaveBeenCalledWith(S11, { id: "envivo-salas-recarga" })
    expect(await filaDe("Sala 1")).toBeInTheDocument()
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" &&
      url.pathname === "/api/admin/salas" &&
      url.searchParams.get("momento") === "proximas"
        ? errorJson(403, "ROL_NO_PERMITIDO", "x")
        : null
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "salas"] }))
    expect(
      await within(listaDe("Próximas salas")).findByText(
        "No tienes permiso para hacer esto.",
        undefined,
        ESPERA,
      ),
    ).toBeInTheDocument()
    expect(aviso.error).toHaveBeenCalledTimes(1)
  })

  it("VIVO-1H05 (d): una sala repetida entre páginas aparece una vez; con páginas pendientes, una sala nueva aparece una sola vez", async () => {
    const { estado } = conVeintidos()
    estado.repetirEnLaSiguiente = true
    const cliente = nuevoCliente()
    await montar([EN_VIVO], cliente)
    await esperarLaVista()
    fireEvent.click(
      await within(listaDe("Próximas salas")).findByRole(
        "button",
        { name: "Ver más salas próximas" },
        ESPERA,
      ),
    )
    await filaDe("Sala 221")
    expect(within(listaDe("Próximas salas")).getAllByRole("row")).toHaveLength(23)
    estado.salas.proximas.push(sala(999, enDias(1, 10), { titulo: "La nueva" }))
    estado.salas.proximas.sort((a, b) => a.inicio.localeCompare(b.inicio))
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "salas"] }))
    await filaDe("La nueva")
    const titulos = within(listaDe("Próximas salas"))
      .getAllByRole("row")
      .slice(1)
      .map((fila) => fila.querySelector("td")?.textContent)
    expect(titulos.filter((t) => t === "La nueva")).toHaveLength(1)
    expect(new Set(titulos).size).toBe(titulos.length)
  })
})

describe("VIVO-1H06 · «Borrar sala»", () => {
  it("VIVO-1H06 (a): la confirmación lleva el foco a «No borrar»; «No borrar» lo devuelve; «Sí, borrar sala» manda DELETE, S-24, la fila sale y el foco va a la vecina o al h2", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.salas.pasadas = [sala(4, enDias(-2))]
    await montar([EN_VIVO])
    await esperarLaVista()
    let fila = await filaDe("Sala 1")
    fireEvent.click(within(fila).getByRole("button", { name: "Borrar sala Sala 1" }))
    expect(
      within(fila).getByText("Nadie podrá entrar a esta sala y saldrá de la lista."),
    ).toBeInTheDocument()
    await waitFor(() =>
      expect(document.activeElement).toBe(within(fila).getByRole("button", { name: "No borrar" })),
    )
    fireEvent.click(within(fila).getByRole("button", { name: "No borrar" }))
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(fila).getByRole("button", { name: "Borrar sala Sala 1" }),
      ),
    )
    fireEvent.click(within(fila).getByRole("button", { name: "Borrar sala Sala 1" }))
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, borrar sala" }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Sala borrada."))
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("button", { name: "Borrar sala Sala 2" }),
      ),
    )
    expect(buscarFila("Sala 1")).toBeNull()
    expect(llamadasDe(fetchMock, "DELETE", `/api/admin/salas/${idSala(1)}`)).toHaveLength(1)

    fila = await filaDe("Sala 4")
    fireEvent.click(within(fila).getByRole("button", { name: "Borrar sala Sala 4" }))
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, borrar sala" }))
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("heading", { level: 2, name: "Salas anteriores" }),
      ),
    )
  })

  it("VIVO-1H06 (b): 409 SESION_YA_INICIADA da S-29, la lista se pide otra vez y el foco va a «Iniciar»", async () => {
    const { estado, fetchMock } = crearServidor()
    await montar([EN_VIVO])
    await esperarLaVista()
    const fila = await filaDe("Sala 1")
    fireEvent.click(within(fila).getByRole("button", { name: "Borrar sala Sala 1" }))
    const fila1 = estado.salas.proximas.find((s) => s.id === idSala(1))
    if (fila1 === undefined) throw new Error("Precondición: la sala 1")
    fila1.abierta = true
    const antes = listasPedidas(fetchMock, "proximas").length
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, borrar sala" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(S29))
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(fila).getByRole("button", { name: "Iniciar Sala 1" }),
      ),
    )
    await waitFor(() => expect(listasPedidas(fetchMock, "proximas").length).toBeGreaterThan(antes))
    await waitFor(() =>
      expect(within(fila).queryByRole("button", { name: /^Borrar sala/ })).toBeNull(),
    )
  })

  it("VIVO-1H06 (c): 404 da G-08 y la fila sale; la red caída da S-26 y la confirmación sigue", async () => {
    const { estado } = crearServidor()
    await montar([EN_VIVO])
    await esperarLaVista()
    let fila = await filaDe("Sala 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Borrar sala Sala 2" }))
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? sinRed() : null)
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, borrar sala" }))
    await waitFor(() =>
      expect(aviso.error).toHaveBeenCalledWith("No pudimos borrar la sala. Inténtalo de nuevo."),
    )
    await waitFor(() =>
      expect(within(fila).getByRole("button", { name: "Sí, borrar sala" })).not.toHaveAttribute(
        "aria-busy",
      ),
    )
    estado.falla = () => null
    estado.salas.proximas = estado.salas.proximas.filter((s) => s.id !== idSala(2))
    fila = await filaDe("Sala 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, borrar sala" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(G08))
    await waitFor(() => expect(buscarFila("Sala 2")).toBeNull())
  })
})

describe("VIVO-1H07 · «Iniciar» una sala", () => {
  it("VIVO-1H07 (a): POST a la entrada de la sala, la pestaña abierta en el clic con opener nulo y el enlace por replace; las listas se piden otra vez y la fila pierde «Editar» y «Borrar sala» con el foco en «Iniciar»", async () => {
    const { fetchMock } = crearServidor()
    await montar([EN_VIVO])
    await esperarLaVista()
    const fila = await filaDe("Sala 1")
    const iniciar = within(fila).getByRole("button", { name: "Iniciar Sala 1" })
    iniciar.focus()
    const antes = listasPedidas(fetchMock, "proximas").length
    fireEvent.click(iniciar)
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA))
    expect(llamadasDe(fetchMock, "POST", `/api/envivo/salas/${idSala(1)}/entrada`)).toHaveLength(1)
    expect(pestana.opener).toBeNull()
    await waitFor(() => expect(listasPedidas(fetchMock, "proximas").length).toBeGreaterThan(antes))
    await waitFor(() => expect(within(fila).queryByRole("link", { name: /^Editar/ })).toBeNull())
    expect(within(fila).queryByRole("button", { name: /^Borrar sala/ })).toBeNull()
    expect(document.activeElement).toBe(
      within(fila).getByRole("button", { name: "Iniciar Sala 1" }),
    )
    expect(document.body.innerHTML).not.toContain("FIRMA-SECRETA")
  })

  it("VIVO-1H07 (b): 404 da G-08 y la fila sale; ENVIVO_NO_DISPONIBLE da T-32; la red, T-29; los que redirigen, sin aviso", async () => {
    const { estado } = crearServidor()
    await montar([EN_VIVO])
    await esperarLaVista()
    const casos = [
      [() => errorJson(503, "ENVIVO_NO_DISPONIBLE", "x"), T32],
      [sinRed, T29],
    ] as const
    for (const [respuesta, texto] of casos) {
      aviso.error.mockClear()
      pestana.close.mockClear()
      estado.falla = ({ url }) => (url.pathname.endsWith("/entrada") ? respuesta() : null)
      const fila = await filaDe("Sala 2")
      fireEvent.click(within(fila).getByRole("button", { name: "Iniciar Sala 2" }))
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(texto))
      expect(pestana.close).toHaveBeenCalledTimes(1)
      await waitFor(() =>
        expect(within(fila).getByRole("button", { name: "Iniciar Sala 2" })).not.toHaveAttribute(
          "aria-busy",
        ),
      )
    }
    aviso.error.mockClear()
    estado.falla = ({ url }) =>
      url.pathname.endsWith("/entrada") ? errorJson(403, "ACCESO_RESTRINGIDO", "x") : null
    fireEvent.click(within(await filaDe("Sala 2")).getByRole("button", { name: "Iniciar Sala 2" }))
    await waitFor(() => expect(irA).toHaveBeenCalledWith("/acceso-restringido"))
    await reposar()
    expect(aviso.error).not.toHaveBeenCalled()

    estado.falla = () => null
    estado.salas.proximas = estado.salas.proximas.filter((s) => s.id !== idSala(2))
    fireEvent.click(within(await filaDe("Sala 2")).getByRole("button", { name: "Iniciar Sala 2" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(G08))
    await waitFor(() => expect(buscarFila("Sala 2")).toBeNull())
  })

  it("VIVO-1H07 (c): con la ventana bloqueada, la misma pestaña va al aula", async () => {
    crearServidor()
    abrir.mockImplementation(() => null)
    const asignar = vi.fn()
    vi.stubGlobal("location", { ...window.location, assign: asignar })
    await montar([EN_VIVO])
    await esperarLaVista()
    fireEvent.click(within(await filaDe("Sala 1")).getByRole("button", { name: "Iniciar Sala 1" }))
    await waitFor(() => expect(asignar).toHaveBeenCalledWith(URL_DEL_AULA))
  })
})

describe("VIVO-1H16 (lista) · doble clic en «Sí, borrar sala» e «Iniciar»", () => {
  it("VIVO-1H16 (Sí, borrar sala): dos clics mandan un solo DELETE", async () => {
    const { estado, fetchMock } = crearServidor()
    const retencion = retenida()
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? retencion.promesa : null)
    await montar([EN_VIVO])
    await esperarLaVista()
    const fila = await filaDe("Sala 1")
    fireEvent.click(within(fila).getByRole("button", { name: "Borrar sala Sala 1" }))
    const si = within(fila).getByRole("button", { name: "Sí, borrar sala" })
    fireEvent.click(si)
    fireEvent.click(si)
    await waitFor(() =>
      expect(llamadasDe(fetchMock, "DELETE", /\/api\/admin\/salas\//)).toHaveLength(1),
    )
    await reposar()
    expect(llamadasDe(fetchMock, "DELETE", /\/api\/admin\/salas\//)).toHaveLength(1)
    retencion.soltar(new Response(null, { status: 204 }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Sala borrada."))
  })

  it("VIVO-1H16 (Iniciar): dos clics mandan una entrada; con la vista montada de nuevo mientras vuela, tampoco", async () => {
    const { estado, fetchMock } = crearServidor()
    const retencion = retenida()
    estado.falla = ({ url }) => (url.pathname.endsWith("/entrada") ? retencion.promesa : null)
    const { router } = await montar([EN_VIVO])
    await esperarLaVista()
    const iniciar = within(await filaDe("Sala 1")).getByRole("button", { name: "Iniciar Sala 1" })
    fireEvent.click(iniciar)
    fireEvent.click(iniciar)
    await waitFor(() => expect(llamadasDe(fetchMock, "POST", /\/entrada$/)).toHaveLength(1))
    await act(() => router.navigate("/admin/movimientos"))
    await act(() => router.navigate(EN_VIVO))
    const otro = within(await filaDe("Sala 1")).getByRole("button", { name: "Iniciar Sala 1" })
    await waitFor(() => expect(otro).toHaveAttribute("aria-busy", "true"))
    fireEvent.click(otro)
    await reposar()
    expect(llamadasDe(fetchMock, "POST", /\/entrada$/)).toHaveLength(1)
    expect(abrir).toHaveBeenCalledTimes(1)
    retencion.soltar(respuestaJson(200, { url: URL_DEL_AULA }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledTimes(1))
  })
})

describe("VIVO-1H19 · con la vista desmontada (se navega a «Movimientos» con la petición en vuelo)", () => {
  it.each(["éxito", "error"] as const)(
    "VIVO-1H19 (borrar, %s): un solo aviso y no navega",
    async (desenlace) => {
      const { estado } = crearServidor()
      const retencion = retenida()
      estado.falla = ({ metodo }) => (metodo === "DELETE" ? retencion.promesa : null)
      const { router } = await montar([EN_VIVO])
      await esperarLaVista()
      const fila = await filaDe("Sala 1")
      fireEvent.click(within(fila).getByRole("button", { name: "Borrar sala Sala 1" }))
      fireEvent.click(within(fila).getByRole("button", { name: "Sí, borrar sala" }))
      await act(() => router.navigate("/admin/movimientos"))
      retencion.soltar(
        desenlace === "éxito"
          ? new Response(null, { status: 204 })
          : errorJson(500, "ERROR_INTERNO", "x"),
      )
      await reposar(300)
      if (desenlace === "éxito") expect(aviso.success.mock.calls).toEqual([["Sala borrada."]])
      else
        expect(aviso.error.mock.calls).toEqual([["No pudimos borrar la sala. Inténtalo de nuevo."]])
      expect(router.state.location.pathname).toBe("/admin/movimientos")
    },
  )

  it.each(["éxito", "error"] as const)(
    "VIVO-1H19 (Iniciar, %s): la pestaña recibe el enlace o se cierra con un aviso",
    async (desenlace) => {
      const { estado } = crearServidor()
      const retencion = retenida()
      estado.falla = ({ url }) => (url.pathname.endsWith("/entrada") ? retencion.promesa : null)
      const { router } = await montar([EN_VIVO])
      await esperarLaVista()
      fireEvent.click(
        within(await filaDe("Sala 1")).getByRole("button", { name: "Iniciar Sala 1" }),
      )
      await act(() => router.navigate("/admin/movimientos"))
      retencion.soltar(desenlace === "éxito" ? respuestaJson(200, { url: URL_DEL_AULA }) : sinRed())
      await reposar(300)
      if (desenlace === "éxito") {
        expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA)
        expect(aviso.error).not.toHaveBeenCalled()
      } else {
        expect(pestana.close).toHaveBeenCalledTimes(1)
        expect(aviso.error.mock.calls).toEqual([[T29]])
      }
      expect(router.state.location.pathname).toBe("/admin/movimientos")
    },
  )

  it("VIVO-1H19 (recarga): una recarga fallida con la vista desmontada no avisa", async () => {
    const { estado } = crearServidor()
    const cliente = nuevoCliente()
    const { router } = await montar([EN_VIVO], cliente)
    await esperarLaVista()
    await act(() => router.navigate("/admin/movimientos"))
    estado.falla = ({ url }) => (url.pathname === "/api/admin/salas" ? sinRed() : null)
    await act(() => cliente.refetchQueries({ queryKey: ["envivo", "salas"], type: "all" }))
    await reposar(1500)
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("VIVO-1H22 · el estudiante y el maestro en /admin/en-vivo", () => {
  it.each(["estudiante", "maestro"] as const)(
    "VIVO-1H22 (%s): termina donde manda la guarda por rol, sin pedir /api/admin/salas",
    async (rol) => {
      const { fetchMock } = crearServidor(rol)
      const { router } = await montar([EN_VIVO])
      await waitFor(() => expect(router.state.location.pathname).not.toBe(EN_VIVO), ESPERA)
      await reposar(300)
      expect(llamadasDe(fetchMock, "GET", "/api/admin/salas")).toHaveLength(0)
    },
  )
})
