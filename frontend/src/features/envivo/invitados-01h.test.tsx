// ENVIVO-01h (§E8.1): el selector de invitados de una sala: las clases (VIVO-1H14), las personas
// (1H15) y el doble clic en «Buscar» y «Cargar más clases» (1H16).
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
type Estado = ReturnType<typeof crearServidor>["estado"]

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

// La fila de una sala: la que lleva su título en la primera celda.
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

const S19 = "No pudimos cargar las clases. Revisa tu conexión e inténtalo de nuevo."
const S20 = "No pudimos buscar. Revisa tu conexión e inténtalo de nuevo."

const casilla = async (contenedor: HTMLElement, nombre: string) =>
  (await within(contenedor).findByRole("checkbox", { name: nombre }, ESPERA)) as HTMLInputElement

const pedidasDeClases = (fetchMock: FetchMock) => llamadasDe(fetchMock, "GET", "/api/admin/clases")
const busquedas = (fetchMock: FetchMock) => llamadasDe(fetchMock, "GET", "/api/admin/usuarios")

const seccion = (nombre: "Clases" | "Personas") => {
  const encabezado = screen.getByRole("heading", { level: 3, name: nombre })
  const contenedor = encabezado.closest("section")
  if (contenedor === null) throw new Error(`Precondición: la sección «${nombre}»`)
  return contenedor
}

const buscar = (termino: string) => {
  fireEvent.change(screen.getByLabelText("Buscar persona por nombre o correo"), {
    target: { value: termino },
  })
  fireEvent.click(within(seccion("Personas")).getByRole("button", { name: "Buscar" }))
}

const conVeintidosClases = (estado: Estado) => {
  estado.clases = Array.from({ length: 22 }, (_, i) => ({
    id: idClase(i + 1),
    nombre: `Clase ${String(i + 1)}`,
  }))
}

describe("VIVO-1H14 · las clases invitables", () => {
  it("VIVO-1H14 (a): las clases activas con casillas, «Cargar más clases» pide la siguiente con el cursor; marcar, quitar y volver a marcar", async () => {
    const { estado, fetchMock } = crearServidor()
    conVeintidosClases(estado)
    await montar([NUEVA])
    const clase1 = await casilla(document.body, "Clase 1")
    expect(pedidasDeClases(fetchMock)[0]?.url.searchParams.get("estado")).toBe("activas")
    expect(screen.queryByRole("checkbox", { name: "Clase 21" })).toBeNull()
    fireEvent.click(within(seccion("Clases")).getByRole("button", { name: "Cargar más clases" }))
    expect(await casilla(document.body, "Clase 22")).toBeInTheDocument()
    expect(pedidasDeClases(fetchMock).at(-1)?.url.searchParams.get("cursor")).toBe(idClase(20))
    fireEvent.click(clase1)
    expect(clase1.checked).toBe(true)
    fireEvent.click(clase1)
    expect(clase1.checked).toBe(false)
    fireEvent.click(clase1)
    expect(clase1.checked).toBe(true)
  })

  it("VIVO-1H14 (b): una clase invitada que no está en lo cargado se lista aparte, marcada, y se puede quitar", async () => {
    const { estado } = crearServidor()
    // La sala 2 invita a Clase 1 y a Clase 2, que se archivó: ya no viene en la lista de activas.
    estado.clases = estado.clases.filter((clase) => clase.id !== idClase(2))
    await montar([EDITAR(idSala(2))])
    expect(
      await screen.findByText("Clases invitadas que ya no están en la lista", undefined, ESPERA),
    ).toBeInTheDocument()
    const fuera = await casilla(document.body, "Clase archivada")
    expect(fuera.checked).toBe(true)
    expect((await casilla(document.body, "Clase 1")).checked).toBe(true)
    fireEvent.click(fuera)
    await waitFor(() =>
      expect(screen.queryByRole("checkbox", { name: "Clase archivada" })).toBeNull(),
    )
  })

  it("VIVO-1H14 (c): sin datos, S-19 sin aviso; al cerrar y abrir el formulario se pide otra vez", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.falla = ({ url }) =>
      url.pathname === "/api/admin/clases" ? errorJson(500, "ERROR_INTERNO", "x") : null
    const { router } = await montar([EN_VIVO, NUEVA])
    await screen.findByRole("heading", { level: 3, name: "Clases" }, ESPERA)
    expect(await within(seccion("Clases")).findByText(S19, undefined, ESPERA)).toBeInTheDocument()
    expect(within(seccion("Clases")).queryByRole("alert")).toBeNull()
    expect(aviso.error).not.toHaveBeenCalled()
    estado.falla = () => null
    const antes = pedidasDeClases(fetchMock).length
    fireEvent.click(screen.getByRole("link", { name: "Volver a En vivo" }))
    await esperarLaVista()
    await act(() => router.navigate(NUEVA))
    expect(await casilla(document.body, "Clase 1")).toBeInTheDocument()
    expect(pedidasDeClases(fetchMock).length).toBeGreaterThan(antes)
  })

  it("VIVO-1H14 (d): «Cargar más clases» con la red caída conserva las clases, avisa S-19 y repetirlo pide la página otra vez", async () => {
    const { estado, fetchMock } = crearServidor()
    conVeintidosClases(estado)
    await montar([NUEVA])
    await casilla(document.body, "Clase 1")
    estado.falla = ({ url }) =>
      url.pathname === "/api/admin/clases" && url.searchParams.get("cursor") !== null
        ? sinRed()
        : null
    fireEvent.click(within(seccion("Clases")).getByRole("button", { name: "Cargar más clases" }))
    await waitFor(
      () => expect(aviso.error).toHaveBeenCalledWith(S19, { id: "envivo-clases-invitables" }),
      ESPERA,
    )
    expect(screen.getByRole("checkbox", { name: "Clase 1" })).toBeInTheDocument()
    estado.falla = () => null
    const antes = pedidasDeClases(fetchMock).length
    await waitFor(() =>
      expect(
        within(seccion("Clases")).getByRole("button", { name: "Cargar más clases" }),
      ).not.toHaveAttribute("aria-busy"),
    )
    fireEvent.click(within(seccion("Clases")).getByRole("button", { name: "Cargar más clases" }))
    expect(await casilla(document.body, "Clase 22")).toBeInTheDocument()
    expect(pedidasDeClases(fetchMock).length).toBeGreaterThan(antes)
  })
})

describe("VIVO-1H14 (ronda 1) · las clases invitadas mientras la lista de clases carga o falla", () => {
  it.each(["carga", "falla"] as const)(
    "VIVO-1H14 (e, %s): las clases invitadas se ven marcadas y se pueden quitar, sin decir que ya no están en la lista",
    async (estadoDeLaLista) => {
      const { estado } = crearServidor()
      const retencion = retenida()
      estado.falla = ({ url }) =>
        url.pathname === "/api/admin/clases"
          ? estadoDeLaLista === "carga"
            ? retencion.promesa
            : errorJson(500, "ERROR_INTERNO", "x")
          : null
      await montar([EDITAR(idSala(2))])
      const invitada = await casilla(document.body, "Clase 2")
      expect(invitada.checked).toBe(true)
      if (estadoDeLaLista === "falla") {
        expect(await screen.findByText(S19, undefined, ESPERA)).toBeInTheDocument()
      }
      expect(screen.queryByText("Clases invitadas que ya no están en la lista")).toBeNull()
      fireEvent.click(invitada)
      await waitFor(() => expect(screen.queryByRole("checkbox", { name: "Clase 2" })).toBeNull())
    },
  )
})

describe("VIVO-1H15 · las personas invitables", () => {
  it("VIVO-1H15 (a): con menos de 3 letras, S-21 sin petición; con 3, GET /api/admin/usuarios?q=…&limite=20; solo cuentas activas de alumno o maestro", async () => {
    const { fetchMock } = crearServidor()
    await montar([NUEVA])
    await casilla(document.body, "Clase 1")
    buscar("an")
    expect(
      await within(seccion("Personas")).findByText("Escribe al menos 3 letras"),
    ).toBeInTheDocument()
    expect(busquedas(fetchMock)).toHaveLength(0)
    buscar("ana")
    await within(seccion("Personas")).findByText("Anabel Ruiz", undefined, ESPERA)
    const pedida = busquedas(fetchMock)[0]?.url
    expect(pedida?.searchParams.get("q")).toBe("ana")
    expect(pedida?.searchParams.get("limite")).toBe("20")
    expect(within(seccion("Personas")).getByText("Ana López")).toBeInTheDocument()
    expect(within(seccion("Personas")).queryByText("Anastasia Baja")).toBeNull()
    expect(within(seccion("Personas")).queryByText("Anacleto Admin")).toBeNull()
    expect(within(seccion("Personas")).getByText("Maestro")).toBeInTheDocument()
  })

  it("VIVO-1H15 (b): «Invitar» la suma y el foco va a «Invitada»; «Quitar» la saca con el foco en el «Quitar» vecino o en el h3", async () => {
    crearServidor()
    await montar([NUEVA])
    await casilla(document.body, "Clase 1")
    buscar("ana")
    const invitarAna = await within(seccion("Personas")).findByRole(
      "button",
      { name: "Invitar a Ana López" },
      ESPERA,
    )
    fireEvent.click(invitarAna)
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Invitada"))
    fireEvent.click(
      within(seccion("Personas")).getByRole("button", { name: "Invitar a Anabel Ruiz" }),
    )
    const quitarAna = within(seccion("Personas")).getByRole("button", {
      name: "Quitar a Ana López",
    })
    fireEvent.click(quitarAna)
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(seccion("Personas")).getByRole("button", { name: "Quitar a Anabel Ruiz" }),
      ),
    )
    fireEvent.click(
      within(seccion("Personas")).getByRole("button", { name: "Quitar a Anabel Ruiz" }),
    )
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("heading", { level: 3, name: "Personas" }),
      ),
    )
  })

  it("VIVO-1H15 (c): S-23 con más resultados y sin resultados", async () => {
    const { estado } = crearServidor()
    estado.personas = Array.from({ length: 25 }, (_, i) => ({
      id: idPersona(i + 10),
      nombre: `Anita ${String(i)}`,
      rol: "estudiante" as const,
      activo: true,
    }))
    await montar([NUEVA])
    await casilla(document.body, "Clase 1")
    buscar("anita")
    expect(
      await within(seccion("Personas")).findByText(
        "Hay más resultados: escribe más letras para encontrar a la persona.",
        undefined,
        ESPERA,
      ),
    ).toBeInTheDocument()
    buscar("zzz")
    expect(
      await within(seccion("Personas")).findByText(
        "No encontramos a nadie con esa búsqueda.",
        undefined,
        ESPERA,
      ),
    ).toBeInTheDocument()
  })

  it("VIVO-1H15 (d): la búsqueda fallida dice S-20 y repetir «Buscar» pide otra vez", async () => {
    const { estado, fetchMock } = crearServidor()
    await montar([NUEVA])
    await casilla(document.body, "Clase 1")
    estado.falla = ({ url }) =>
      url.pathname === "/api/admin/usuarios" ? errorJson(500, "ERROR_INTERNO", "x") : null
    buscar("ana")
    expect(await within(seccion("Personas")).findByText(S20, undefined, ESPERA)).toBeInTheDocument()
    expect(aviso.error).not.toHaveBeenCalled()
    estado.falla = () => null
    const antes = busquedas(fetchMock).length
    await waitFor(() =>
      expect(
        within(seccion("Personas")).getByRole("button", { name: "Buscar" }),
      ).not.toHaveAttribute("aria-busy"),
    )
    fireEvent.click(within(seccion("Personas")).getByRole("button", { name: "Buscar" }))
    expect(
      await within(seccion("Personas")).findByText("Ana López", undefined, ESPERA),
    ).toBeInTheDocument()
    expect(busquedas(fetchMock).length).toBeGreaterThan(antes)
    expect(within(seccion("Personas")).queryByText(S20)).toBeNull()
  })

  it("VIVO-1H15 (e): Enter en el buscador busca y no envía el formulario de la sala", async () => {
    const { fetchMock } = crearServidor()
    await montar([NUEVA])
    await casilla(document.body, "Clase 1")
    const campo = screen.getByLabelText("Buscar persona por nombre o correo")
    fireEvent.change(campo, { target: { value: "ana" } })
    fireEvent.keyDown(campo, { key: "Enter" })
    await within(seccion("Personas")).findByText("Ana López", undefined, ESPERA)
    expect(llamadasDe(fetchMock, "POST", "/api/admin/salas")).toHaveLength(0)
    expect(screen.queryByText("Escribe el título de la sala")).toBeNull()
  })
})

describe("VIVO-1H15 (PARADA resuelta) · el término largo o con el carácter nulo no se manda", () => {
  // Decisión del humano («Igual que en usuarios»): el buscador revisa antes de pedir, con el criterio del
  // servidor (estadoDeTerminoDeBusqueda de shared/); el largo marca el campo y el nulo no se manda.
  const MUY_LARGO = "La búsqueda no puede tener más de 120 caracteres"
  const S21 = "Escribe al menos 3 letras"
  const SIN_RESULTADOS = "No encontramos a nadie con esa búsqueda."
  const NULO = String.fromCharCode(0)
  const campoBuscar = () =>
    screen.getByLabelText<HTMLInputElement>("Buscar persona por nombre o correo")
  const mensajes = () =>
    [S20, S21, MUY_LARGO, SIN_RESULTADOS].filter(
      (texto) => within(seccion("Personas")).queryAllByText(texto).length > 0,
    )

  it.each([
    ["más de 120 normalizadas", "a".repeat(121)],
    ["más de 1000 crudas", `ana${" ".repeat(1000)}`],
  ])(
    "VIVO-1H15 (f, %s): «Buscar» y Enter marcan el campo con el tope y no piden nada",
    async (_n, termino) => {
      const { fetchMock } = crearServidor()
      await montar([NUEVA])
      await casilla(document.body, "Clase 1")
      buscar(termino)
      const error = await within(seccion("Personas")).findByText(MUY_LARGO)
      expect(campoBuscar()).toHaveAttribute("aria-invalid", "true")
      expect(campoBuscar().getAttribute("aria-describedby")).toBe(error.closest("p")?.id)
      fireEvent.keyDown(campoBuscar(), { key: "Enter" })
      await reposar()
      expect(busquedas(fetchMock)).toHaveLength(0)
      expect(mensajes()).toEqual([MUY_LARGO])
      expect(campoBuscar().value).toBe(termino)
    },
  )

  it("VIVO-1H15 (g): justo 120 letras se piden", async () => {
    const { fetchMock } = crearServidor()
    await montar([NUEVA])
    await casilla(document.body, "Clase 1")
    buscar("a".repeat(120))
    await waitFor(() => expect(busquedas(fetchMock)).toHaveLength(1), ESPERA)
    expect(busquedas(fetchMock)[0]?.url.searchParams.get("q")).toBe("a".repeat(120))
    expect(within(seccion("Personas")).queryByText(MUY_LARGO)).toBeNull()
  })

  it("VIVO-1H15 (h): con el carácter nulo no se pide nada y se ve que no hay nadie", async () => {
    const { fetchMock } = crearServidor()
    await montar([NUEVA])
    await casilla(document.body, "Clase 1")
    buscar(`ana${NULO}`)
    expect(await within(seccion("Personas")).findByText(SIN_RESULTADOS)).toBeInTheDocument()
    await reposar()
    expect(busquedas(fetchMock)).toHaveLength(0)
    expect(mensajes()).toEqual([SIN_RESULTADOS])
    buscar("ana")
    await within(seccion("Personas")).findByText("Ana López", undefined, ESPERA)
    expect(busquedas(fetchMock)).toHaveLength(1)
  })

  it("VIVO-1H15 (i): el tope desaparece al corregir el término, sin volver a buscar", async () => {
    const { fetchMock } = crearServidor()
    await montar([NUEVA])
    await casilla(document.body, "Clase 1")
    buscar("a".repeat(121))
    await within(seccion("Personas")).findByText(MUY_LARGO)
    fireEvent.change(campoBuscar(), { target: { value: "a".repeat(120) } })
    expect(within(seccion("Personas")).queryByText(MUY_LARGO)).toBeNull()
    expect(campoBuscar()).not.toHaveAttribute("aria-invalid")
    expect(busquedas(fetchMock)).toHaveLength(0)
  })

  it.each([
    ["largo", "a".repeat(121), MUY_LARGO],
    ["corto", "an", S21],
  ])(
    "VIVO-1H15 (j, %s): tras un rechazo del servidor, el envío que la revisión local rechaza deja un solo mensaje, el suyo",
    async (_n, termino, texto) => {
      const { estado, fetchMock } = crearServidor()
      await montar([NUEVA])
      await casilla(document.body, "Clase 1")
      estado.falla = ({ url }) =>
        url.pathname === "/api/admin/usuarios"
          ? errorJson(400, "VALIDACION", "q: no es válido")
          : null
      buscar("ana")
      expect(
        await within(seccion("Personas")).findByText(S20, undefined, ESPERA),
      ).toBeInTheDocument()
      await waitFor(() =>
        expect(
          within(seccion("Personas")).getByRole("button", { name: "Buscar" }),
        ).not.toHaveAttribute("aria-busy"),
      )
      const antes = busquedas(fetchMock).length
      buscar(termino)
      expect(await within(seccion("Personas")).findByText(texto)).toBeInTheDocument()
      expect(mensajes()).toEqual([texto])
      expect(busquedas(fetchMock)).toHaveLength(antes)
    },
  )
})

describe("VIVO-1H16 (invitados) · doble clic en «Buscar» y «Cargar más clases»", () => {
  it("VIVO-1H16 (Buscar): dos clics, una petición", async () => {
    const { estado, fetchMock } = crearServidor()
    const retencion = retenida()
    await montar([NUEVA])
    await casilla(document.body, "Clase 1")
    estado.falla = ({ url }) => (url.pathname === "/api/admin/usuarios" ? retencion.promesa : null)
    fireEvent.change(screen.getByLabelText("Buscar persona por nombre o correo"), {
      target: { value: "ana" },
    })
    const boton = within(seccion("Personas")).getByRole("button", { name: "Buscar" })
    fireEvent.click(boton)
    fireEvent.click(boton)
    await waitFor(() => expect(busquedas(fetchMock)).toHaveLength(1))
    fireEvent.click(boton)
    await reposar()
    expect(busquedas(fetchMock)).toHaveLength(1)
    retencion.soltar(
      respuestaJson(200, { usuarios: [], siguienteCursor: null, siguienteCursorNombre: null }),
    )
  })

  it("VIVO-1H16 (Cargar más clases): dos clics, una petición", async () => {
    const { estado, fetchMock } = crearServidor()
    conVeintidosClases(estado)
    await montar([NUEVA])
    await casilla(document.body, "Clase 1")
    const retencion = retenida()
    estado.falla = ({ url }) =>
      url.pathname === "/api/admin/clases" && url.searchParams.get("cursor") !== null
        ? retencion.promesa
        : null
    const boton = within(seccion("Clases")).getByRole("button", { name: "Cargar más clases" })
    fireEvent.click(boton)
    fireEvent.click(boton)
    await reposar()
    expect(
      pedidasDeClases(fetchMock).filter(({ url }) => url.searchParams.get("cursor") !== null),
    ).toHaveLength(1)
    retencion.soltar(respuestaJson(200, { clases: [], total: 22, siguienteCursor: null }))
  })
})
