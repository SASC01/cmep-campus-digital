// ENVIVO-01h (§E8.1, §E8.4, §E8.5): el formulario de una sala con el router real y el QueryClient de
// app/providers.tsx: crear (VIVO-1H08), «Iniciar ahora» (1H09), editar con la versión de la lectura
// (1H10, T-12), el conflicto (1H11, T-14), la edición que no se abre (1H12), los VALIDACION fuera de
// contrato (1H13), el doble envío (1H16), la vista desmontada (1H19) y key={salaId} (1H20).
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
const FUTURA = "2026-12-03T17:30"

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

const formularioDe = async (titulo: "Nueva sala" | "Editar sala") => {
  let formulario: HTMLFormElement | null = null
  await waitFor(() => {
    const encabezado = screen.getByRole("heading", { level: 1, name: titulo })
    formulario = encabezado.closest("[data-slot='card']")?.querySelector("form") ?? null
    expect(formulario, `Precondición: el formulario de «${titulo}»`).not.toBeNull()
  }, ESPERA)
  if (formulario === null) throw new Error(`Precondición: el formulario de «${titulo}»`)
  return formulario as HTMLFormElement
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

const S25 = "No pudimos guardar la sala. Inténtalo de nuevo."

const S27 = "Otra persona cambió esta sala. Revisa los datos y vuelve a guardar."

const S28 = "No pudimos cargar la sala actual. Revisa tu conexión e inténtalo de nuevo."

const S29 = "Esta sala ya se abrió: no se puede cambiar ni borrar."

const G08 = "Esa sala ya no existe."

const SIN_INVITADOS = "Invita al menos a una clase o a una persona"

const campo = (formulario: HTMLElement, etiqueta: string) =>
  within(formulario).getByLabelText(etiqueta) as HTMLInputElement | HTMLSelectElement

const escribir = (
  formulario: HTMLElement,
  valores: { titulo?: string; fechaHora?: string; duracion?: string },
) => {
  if (valores.titulo !== undefined) {
    fireEvent.change(campo(formulario, "Título de la sala"), { target: { value: valores.titulo } })
  }
  if (valores.fechaHora !== undefined) {
    fireEvent.change(campo(formulario, "Fecha y hora"), { target: { value: valores.fechaHora } })
  }
  if (valores.duracion !== undefined) {
    fireEvent.change(campo(formulario, "Duración"), { target: { value: valores.duracion } })
  }
}

const casilla = async (formulario: HTMLElement, nombre: string) =>
  (await within(formulario).findByRole("checkbox", { name: nombre }, ESPERA)) as HTMLInputElement

const mensajesDe = (formulario: HTMLElement) => ({
  generales: within(formulario)
    .queryAllByRole("alert")
    .map((alerta) => alerta.textContent.replace(/^Error/, "")),
  deCampo: Array.from(formulario.querySelectorAll<HTMLElement>('[id$="-error"]')).map(
    (elemento) => elemento.textContent,
  ),
})

const creadas = (fetchMock: FetchMock) => llamadasDe(fetchMock, "POST", "/api/admin/salas")
const editadas = (fetchMock: FetchMock) => llamadasDe(fetchMock, "PUT", /\/api\/admin\/salas\//)
const lecturas = (fetchMock: FetchMock, salaId: string) =>
  llamadasDe(fetchMock, "GET", `/api/admin/salas/${salaId}`)

const nuevaLista = async () => {
  const servidor = crearServidor()
  const montaje = await montar([EN_VIVO, NUEVA])
  const formulario = await formularioDe("Nueva sala")
  return { ...servidor, ...montaje, formulario }
}

const enEdicion = async (salaId = idSala(1), preparar?: (estado: Estado) => void) => {
  const servidor = crearServidor()
  preparar?.(servidor.estado)
  const cliente = nuevoCliente()
  const montaje = await montar([EN_VIVO, EDITAR(salaId)], cliente)
  const formulario = await formularioDe("Editar sala")
  return { ...servidor, ...montaje, cliente, formulario }
}

describe("VIVO-1H08 · crear una sala", () => {
  it("VIVO-1H08 (a): el cuerpo lleva título, inicio en UTC, duración e invitados; con éxito, S-22, navega a En vivo con el foco en el h1 y las listas se piden otra vez", async () => {
    const { formulario, fetchMock, router } = await nuevaLista()
    escribir(formulario, { titulo: " Junta ", fechaHora: FUTURA, duracion: "90" })
    fireEvent.click(await casilla(formulario, "Clase 2"))
    fireEvent.submit(formulario)
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Sala creada."))
    expect(creadas(fetchMock).map(({ cuerpo }) => cuerpo)).toEqual([
      {
        titulo: "Junta",
        inicio: new Date(2026, 11, 3, 17, 30).toISOString(),
        duracionMinutos: 90,
        invitados: { claseIds: [idClase(2)], usuarioIds: [] },
      },
    ])
    await waitFor(() => expect(router.state.location.pathname).toBe(EN_VIVO))
    const h1 = await esperarLaVista()
    await waitFor(() => expect(document.activeElement).toBe(h1))
    await filaDe("Junta")
  })

  it.each([
    ["el título vacío", { titulo: "", fechaHora: FUTURA }, true, "Escribe el título de la sala"],
    [
      "una fecha pasada",
      { titulo: "Junta", fechaHora: "2026-12-01T09:00" },
      true,
      "La fecha y hora deben ser futuras.",
    ],
    ["sin invitados", { titulo: "Junta", fechaHora: FUTURA }, false, SIN_INVITADOS],
  ] as const)(
    "VIVO-1H08 (b): con %s, el error va bajo su campo y no sale ninguna petición",
    async (_nombre, valores, conClase, texto) => {
      const { formulario, fetchMock } = await nuevaLista()
      escribir(formulario, valores)
      if (conClase) fireEvent.click(await casilla(formulario, "Clase 1"))
      fireEvent.submit(formulario)
      await reposar()
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [texto] })
      expect(creadas(fetchMock)).toHaveLength(0)
    },
  )
})

describe("VIVO-1H09 · «Iniciar ahora»", () => {
  it("VIVO-1H09 (a): la pestaña se abre antes de la primera petición; POST con inicio null y después la entrada", async () => {
    const { formulario, fetchMock, estado } = await nuevaLista()
    const orden: string[] = []
    abrir.mockImplementation(() => {
      orden.push("open")
      return pestana
    })
    estado.falla = ({ metodo, url }) => {
      if (metodo === "POST") orden.push(url.pathname.endsWith("/entrada") ? "entrada" : "crear")
      return null
    }
    escribir(formulario, { titulo: "Ya" })
    fireEvent.click(await casilla(formulario, "Clase 1"))
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA))
    expect(orden).toEqual(["open", "crear", "entrada"])
    expect(creadas(fetchMock).map(({ cuerpo }) => (cuerpo as { inicio: unknown }).inicio)).toEqual([
      null,
    ])
    expect(pestana.opener).toBeNull()
  })

  it.each([
    ["sin título", false, ""],
    ["sin invitados", true, "Ya"],
  ] as const)("VIVO-1H09 (b): %s, ninguna pestaña ni petición", async (_n, sinClase, titulo) => {
    const { formulario, fetchMock } = await nuevaLista()
    escribir(formulario, { titulo })
    if (!sinClase) fireEvent.click(await casilla(formulario, "Clase 1"))
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await reposar()
    expect(abrir).not.toHaveBeenCalled()
    expect(creadas(fetchMock)).toHaveLength(0)
  })

  it.each([
    ["crear", (l: Llamada) => l.metodo === "POST" && l.url.pathname === "/api/admin/salas"],
    ["la entrada", (l: Llamada) => l.metodo === "POST" && l.url.pathname.endsWith("/entrada")],
  ] as const)("VIVO-1H09 (c): si falla %s, la pestaña se cierra", async (_n, es) => {
    const { formulario, estado } = await nuevaLista()
    estado.falla = (llamada) => (es(llamada) ? sinRed() : null)
    escribir(formulario, { titulo: "Ya" })
    fireEvent.click(await casilla(formulario, "Clase 1"))
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await waitFor(() => expect(pestana.close).toHaveBeenCalledTimes(1))
    expect(pestana.location.replace).not.toHaveBeenCalled()
  })
})

describe("VIVO-1H10 · editar una sala", () => {
  it("VIVO-1H10 (a): abre con la lectura del servidor (una petición), con sus invitados", async () => {
    const { formulario, fetchMock } = await enEdicion()
    expect(campo(formulario, "Título de la sala").value).toBe("Sala 1")
    expect(campo(formulario, "Fecha y hora").value).toBe("2026-12-01T18:00")
    expect((await casilla(formulario, "Clase 1")).checked).toBe(true)
    expect(within(formulario).getByText("Ana López")).toBeInTheDocument()
    expect(lecturas(fetchMock, idSala(1))).toHaveLength(1)
  })

  it("VIVO-1H10 (b, T-12): el PUT lleva la versión de esa lectura aunque una recarga de la lista traiga otra; con éxito, T-25, navega y el foco va al h1", async () => {
    const { formulario, fetchMock, estado, cliente, router } = await enEdicion()
    escribir(formulario, { titulo: "Mi cambio" })
    const fila = estado.salas.proximas.find((s) => s.id === idSala(1))
    if (fila === undefined) throw new Error("Precondición: la sala 1")
    fila.titulo = "Cambio de otra persona"
    fila.version = 1
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo"] }))
    await reposar(300)
    expect(campo(formulario, "Título de la sala").value).toBe("Mi cambio")
    fireEvent.submit(formulario)
    await waitFor(() => expect(editadas(fetchMock)).toHaveLength(1))
    expect((editadas(fetchMock)[0]?.cuerpo as { version: number }).version).toBe(0)
    expect(await within(formulario).findByText(S27)).toBeInTheDocument()

    fireEvent.submit(formulario)
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Cambios guardados."))
    expect(
      editadas(fetchMock).map(({ cuerpo }) => (cuerpo as { version: number }).version),
    ).toEqual([0, 1])
    await waitFor(() => expect(router.state.location.pathname).toBe(EN_VIVO))
    const h1 = await esperarLaVista()
    await waitFor(() => expect(document.activeElement).toBe(h1))
  })
})

describe("VIVO-1H11 · 409 SESION_MODIFICADA (T-14)", () => {
  it("VIVO-1H11 (a): S-27, una lectura de la sala; al llegar, valores y versión nuevos y el foco en «Título de la sala»", async () => {
    const { formulario, fetchMock, estado } = await enEdicion()
    const fila = estado.salas.proximas.find((s) => s.id === idSala(1))
    if (fila === undefined) throw new Error("Precondición: la sala 1")
    fila.titulo = "De otra persona"
    fila.version = 1
    const antes = lecturas(fetchMock, idSala(1)).length
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" && url.pathname === `/api/admin/salas/${idSala(1)}`
        ? retencion.promesa
        : null
    escribir(formulario, { titulo: "Lo mío" })
    fireEvent.submit(formulario)
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([S27]))
    expect(campo(formulario, "Título de la sala").value).toBe("Lo mío")
    estado.falla = () => null
    retencion.soltar(
      respuestaJson(200, {
        sala: {
          id: idSala(1),
          titulo: "De otra persona",
          inicio: fila.inicio,
          duracionMinutos: 60,
          abierta: false,
          puedeGestionar: true,
          puedeIniciar: true,
          version: 1,
          invitados: { clases: [{ id: idClase(1), nombre: "Clase 1" }], personas: [] },
        },
      }),
    )
    await waitFor(() =>
      expect(campo(formulario, "Título de la sala").value).toBe("De otra persona"),
    )
    expect(document.activeElement).toBe(campo(formulario, "Título de la sala"))
    expect(lecturas(fetchMock, idSala(1)).length).toBe(antes + 1)
    expect(mensajesDe(formulario).generales).toEqual([S27])
    fireEvent.submit(formulario)
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Cambios guardados."))
    expect(
      editadas(fetchMock).map(({ cuerpo }) => (cuerpo as { version: number }).version),
    ).toEqual([0, 1])
  })

  it("VIVO-1H11 (b): si la recarga falla, S-28; «Guardar cambios» pide la sala sin PUT; al llegar, valores nuevos sin S-28", async () => {
    const { formulario, fetchMock, estado } = await enEdicion()
    const fila = estado.salas.proximas.find((s) => s.id === idSala(1))
    if (fila === undefined) throw new Error("Precondición: la sala 1")
    fila.titulo = "De otra persona"
    fila.version = 1
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" && url.pathname === `/api/admin/salas/${idSala(1)}` ? sinRed() : null
    fireEvent.submit(formulario)
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([S28]), ESPERA)
    expect(editadas(fetchMock)).toHaveLength(1)
    estado.falla = () => null
    fireEvent.submit(formulario)
    await waitFor(() =>
      expect(campo(formulario, "Título de la sala").value).toBe("De otra persona"),
    )
    expect(editadas(fetchMock)).toHaveLength(1)
    expect(mensajesDe(formulario).generales).toEqual([])
    expect(document.activeElement).toBe(campo(formulario, "Título de la sala"))
  })
})

describe("VIVO-1H12 · la edición que no se puede abrir", () => {
  it.each([
    [
      "abierta",
      (estado: Estado) => {
        const fila = estado.salas.proximas.find((s) => s.id === idSala(1))
        if (fila !== undefined) fila.abierta = true
      },
      S29,
    ],
    [
      "404",
      (estado: Estado) => {
        estado.salas.proximas = estado.salas.proximas.filter((s) => s.id !== idSala(1))
      },
      G08,
    ],
    [
      "error de carga",
      (estado: Estado) => {
        estado.falla = ({ metodo, url }) =>
          metodo === "GET" && url.pathname === `/api/admin/salas/${idSala(1)}` ? sinRed() : null
      },
      "No pudimos cargar la sala. Revisa tu conexión e inténtalo de nuevo.",
    ],
  ] as const)(
    "VIVO-1H12 (%s): sin formulario, con su texto y «Volver a En vivo»",
    async (_n, preparar, texto) => {
      const servidor = crearServidor()
      preparar(servidor.estado)
      await montar([EN_VIVO, EDITAR(idSala(1))])
      await screen.findByRole("heading", { level: 1, name: "Editar sala" }, ESPERA)
      expect(await screen.findByText(texto, undefined, ESPERA)).toBeInTheDocument()
      expect(document.querySelector("form")).toBeNull()
      expect(screen.getByRole("link", { name: "Volver a En vivo" })).toHaveAttribute(
        "href",
        EN_VIVO,
      )
    },
  )

  it("VIVO-1H12 (foco): si la sala se abre mientras se edita y el formulario desaparece, el foco va a la raíz de la vista", async () => {
    const { formulario, estado, cliente } = await enEdicion()
    campo(formulario, "Título de la sala").focus()
    const fila = estado.salas.proximas.find((s) => s.id === idSala(1))
    if (fila === undefined) throw new Error("Precondición: la sala 1")
    fila.abierta = true
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "sala"] }))
    expect(await screen.findByText(S29, undefined, ESPERA)).toBeInTheDocument()
    await waitFor(() => expect(document.activeElement).not.toBe(document.body))
    expect(document.activeElement?.getAttribute("tabindex")).toBe("-1")
  })
})

describe("VIVO-1H12 (T-42) · «Guardar cambios» con la sala abierta o borrada, por cada recarga", () => {
  const MOTIVOS = [
    [
      "SESION_YA_INICIADA",
      (estado: Estado) => {
        const fila = estado.salas.proximas.find((s) => s.id === idSala(1))
        if (fila !== undefined) fila.abierta = true
      },
      S29,
    ],
    [
      "404",
      (estado: Estado) => {
        estado.salas.proximas = estado.salas.proximas.filter((s) => s.id !== idSala(1))
      },
      G08,
    ],
  ] as const
  const RECARGAS = [
    ["red", () => sinRed()],
    ["500", () => errorJson(500, "ERROR_INTERNO", "x")],
    ["otro código", () => errorJson(400, "VALIDACION", "limite: debe ser un número")],
  ] as const

  it.each(MOTIVOS)(
    "VIVO-1H12 (T-42, %s, recarga correcta): la vista se reemplaza por su texto, una sola vez y sin aviso",
    async (_n, preparar, texto) => {
      const { formulario, fetchMock, estado } = await enEdicion()
      preparar(estado)
      escribir(formulario, { titulo: "Lo mío" })
      fireEvent.submit(formulario)
      await waitFor(() => expect(document.querySelector("form")).toBeNull(), ESPERA)
      expect(screen.getAllByText(texto)).toHaveLength(1)
      expect(editadas(fetchMock)).toHaveLength(1)
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  for (const [motivo, preparar, texto] of MOTIVOS) {
    it.each(RECARGAS)(
      `VIVO-1H12 (T-42, ${motivo}, recarga fallida por %s): el formulario se queda con su texto, una sola vez, lo escrito y el botón fuera de espera`,
      async (_n, falla) => {
        const { formulario, fetchMock, estado } = await enEdicion()
        const antes = lecturas(fetchMock, idSala(1)).length
        preparar(estado)
        estado.falla = ({ metodo, url }) =>
          metodo === "GET" && url.pathname === `/api/admin/salas/${idSala(1)}` ? falla() : null
        escribir(formulario, { titulo: "Lo mío" })
        fireEvent.submit(formulario)
        await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([texto]), ESPERA)
        await waitFor(
          () => expect(lecturas(fetchMock, idSala(1)).length).toBeGreaterThan(antes),
          ESPERA,
        )
        await reposar(400)
        expect(mensajesDe(formulario)).toEqual({ generales: [texto], deCampo: [] })
        expect(campo(formulario, "Título de la sala").value).toBe("Lo mío")
        expect(screen.getByRole("button", { name: "Guardar cambios" })).not.toHaveAttribute(
          "aria-busy",
          "true",
        )
        expect(aviso.error).not.toHaveBeenCalled()
      },
    )
  }
})

describe("VIVO-1H13 · VALIDACION fuera de contrato", () => {
  type Modo = "crear" | "iniciar" | "editar"
  const CASOS = [
    {
      nombre: "(i) cuerpo",
      mensaje: "cuerpo: No es válido",
      texto: "No es válido",
      deCampo: false,
      modos: ["crear", "iniciar", "editar"],
    },
    {
      nombre: "(i) claseId",
      mensaje: "claseId: debe ser un identificador válido",
      texto: "debe ser un identificador válido",
      deCampo: false,
      modos: ["crear", "iniciar", "editar"],
    },
    {
      nombre: "(ii) vacío",
      mensaje: "",
      texto: S25,
      deCampo: false,
      modos: ["crear", "iniciar", "editar"],
    },
    {
      nombre: "(ii) espacios",
      mensaje: "   ",
      texto: S25,
      deCampo: false,
      modos: ["crear", "iniciar", "editar"],
    },
    {
      nombre: "(ii) titulo vacío",
      mensaje: "titulo: ",
      texto: S25,
      deCampo: true,
      modos: ["crear", "iniciar", "editar"],
    },
    {
      nombre: "(iii) claseIds.0",
      mensaje: "invitados.claseIds.0: Elige una clase válida",
      texto: "Elige una clase válida",
      deCampo: false,
      modos: ["crear", "iniciar", "editar"],
    },
    {
      nombre: "(iii) usuarioIds.3",
      mensaje: "invitados.usuarioIds.3: Elige una persona válida",
      texto: "Elige una persona válida",
      deCampo: false,
      modos: ["crear", "iniciar", "editar"],
    },
    {
      nombre: "(iv) version",
      mensaje: "version: La versión de la clase en vivo no es válida",
      texto: "La versión de la clase en vivo no es válida",
      deCampo: false,
      modos: ["crear", "iniciar"],
    },
    {
      nombre: "(iv) el 400 general",
      mensaje: "Hay una clase o una persona que ya no se puede invitar.",
      texto: "Hay una clase o una persona que ya no se puede invitar.",
      deCampo: false,
      modos: ["editar"],
    },
  ] as const

  const preparar = async (modo: Modo) => {
    if (modo === "editar") {
      const servidor = await enEdicion()
      escribir(servidor.formulario, { titulo: "Lo que escribí" })
      return {
        ...servidor,
        enviar: () => fireEvent.submit(servidor.formulario),
        boton: "Guardar cambios",
      }
    }
    const servidor = await nuevaLista()
    escribir(servidor.formulario, { titulo: "Lo que escribí", fechaHora: FUTURA })
    fireEvent.click(await casilla(servidor.formulario, "Clase 1"))
    const boton = modo === "crear" ? "Crear sala" : "Iniciar ahora"
    const enviar = () =>
      modo === "crear"
        ? fireEvent.submit(servidor.formulario)
        : fireEvent.click(within(servidor.formulario).getByRole("button", { name: boton }))
    return { ...servidor, enviar, boton }
  }

  it.each(CASOS.flatMap((caso) => caso.modos.map((modo) => ({ ...caso, modo }))))(
    "VIVO-1H13 $nombre ($modo): un solo mensaje legible, lo escrito y los invitados se conservan, el botón sale de la espera",
    async (caso) => {
      const { formulario, estado, enviar, boton } = await preparar(caso.modo)
      estado.falla = ({ metodo, url }) =>
        (metodo === "POST" && url.pathname === "/api/admin/salas") || metodo === "PUT"
          ? errorJson(400, "VALIDACION", caso.mensaje)
          : null
      enviar()
      await waitFor(() => {
        const { generales, deCampo } = mensajesDe(formulario)
        expect(generales.length + deCampo.length).toBe(1)
      })
      await reposar()
      expect(mensajesDe(formulario)).toEqual(
        caso.deCampo
          ? { generales: [], deCampo: [caso.texto] }
          : { generales: [caso.texto], deCampo: [] },
      )
      expect(campo(formulario, "Título de la sala").value).toBe("Lo que escribí")
      expect((await casilla(formulario, "Clase 1")).checked).toBe(true)
      expect(within(formulario).getByRole("button", { name: boton })).not.toHaveAttribute(
        "aria-busy",
      )
    },
  )

  it.each(["crear", "editar"] as const)(
    "VIVO-1H13 (v, %s): un rechazo del servidor seguido de quitar todos los invitados deja solo «Invita al menos a una clase o a una persona»",
    async (modo) => {
      const { formulario, estado, enviar } = await preparar(modo)
      estado.falla = ({ metodo, url }) =>
        (metodo === "POST" && url.pathname === "/api/admin/salas") || metodo === "PUT"
          ? errorJson(400, "VALIDACION", "Hay una clase o una persona que ya no se puede invitar.")
          : null
      enviar()
      await waitFor(() => expect(mensajesDe(formulario).generales).toHaveLength(1))
      fireEvent.click(await casilla(formulario, "Clase 1"))
      for (const quitar of within(formulario).queryAllByRole("button", { name: /^Quitar/ })) {
        fireEvent.click(quitar)
      }
      enviar()
      await reposar()
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [SIN_INVITADOS] })
    },
  )
})

describe("VIVO-1H16 (formulario) · doble envío", () => {
  it("VIVO-1H16 (Crear sala): dos envíos mandan un POST; con el formulario montado de nuevo mientras vuela, tampoco sale otro", async () => {
    const { formulario, fetchMock, estado, router } = await nuevaLista()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname === "/api/admin/salas" ? retencion.promesa : null
    escribir(formulario, { titulo: "Junta", fechaHora: FUTURA })
    fireEvent.click(await casilla(formulario, "Clase 1"))
    fireEvent.submit(formulario)
    fireEvent.submit(formulario)
    await waitFor(() => expect(creadas(fetchMock)).toHaveLength(1))
    await act(() => router.navigate("/admin/movimientos"))
    await act(() => router.navigate(NUEVA))
    const otro = await formularioDe("Nueva sala")
    escribir(otro, { titulo: "Junta", fechaHora: FUTURA })
    fireEvent.click(await casilla(otro, "Clase 1"))
    fireEvent.submit(otro)
    fireEvent.click(within(otro).getByRole("button", { name: "Iniciar ahora" }))
    await reposar()
    expect(creadas(fetchMock)).toHaveLength(1)
    expect(abrir).not.toHaveBeenCalled()
    estado.falla = () => null
    retencion.soltar(respuestaJson(500, { error: { codigo: "ERROR_INTERNO", mensaje: "x" } }))
  })

  it("VIVO-1H16 (Iniciar ahora): dos clics mandan un POST y abren una pestaña", async () => {
    const { formulario, fetchMock, estado } = await nuevaLista()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname === "/api/admin/salas" ? retencion.promesa : null
    escribir(formulario, { titulo: "Ya" })
    fireEvent.click(await casilla(formulario, "Clase 1"))
    const boton = within(formulario).getByRole("button", { name: "Iniciar ahora" })
    fireEvent.click(boton)
    fireEvent.click(boton)
    await waitFor(() => expect(creadas(fetchMock)).toHaveLength(1))
    await reposar()
    expect(creadas(fetchMock)).toHaveLength(1)
    expect(abrir).toHaveBeenCalledTimes(1)
    retencion.soltar(errorJson(500, "ERROR_INTERNO", "x"))
    await waitFor(() => expect(pestana.close).toHaveBeenCalledTimes(1))
  })

  it("VIVO-1H16 (Guardar cambios): dos envíos mandan un PUT", async () => {
    const { formulario, fetchMock, estado } = await enEdicion()
    const retencion = retenida()
    estado.falla = ({ metodo }) => (metodo === "PUT" ? retencion.promesa : null)
    fireEvent.submit(formulario)
    fireEvent.submit(formulario)
    await waitFor(() => expect(editadas(fetchMock)).toHaveLength(1))
    await reposar()
    expect(editadas(fetchMock)).toHaveLength(1)
    retencion.soltar(errorJson(500, "ERROR_INTERNO", "x"))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([S25]))
  })
})

describe("VIVO-1H19 (formulario) · crear y guardar con la vista desmontada", () => {
  it.each(["crear", "guardar"] as const)(
    "VIVO-1H19 (%s): un aviso (error) y no navega",
    async (accion) => {
      const servidor = accion === "crear" ? await nuevaLista() : await enEdicion()
      const retencion = retenida()
      servidor.estado.falla = ({ metodo, url }) =>
        (metodo === "POST" && url.pathname === "/api/admin/salas") || metodo === "PUT"
          ? retencion.promesa
          : null
      if (accion === "crear") {
        escribir(servidor.formulario, { titulo: "Junta", fechaHora: FUTURA })
        fireEvent.click(await casilla(servidor.formulario, "Clase 1"))
      }
      fireEvent.submit(servidor.formulario)
      await waitFor(() =>
        expect(
          accion === "crear" ? creadas(servidor.fetchMock) : editadas(servidor.fetchMock),
        ).toHaveLength(1),
      )
      await act(() => servidor.router.navigate("/admin/movimientos"))
      retencion.soltar(errorJson(500, "ERROR_INTERNO", "x"))
      await reposar(300)
      expect(aviso.error.mock.calls).toEqual([[S25]])
      expect(servidor.router.state.location.pathname).toBe("/admin/movimientos")
    },
  )

  it("VIVO-1H19 (crear, éxito): S-22 y no navega", async () => {
    const { formulario, estado, router } = await nuevaLista()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname === "/api/admin/salas" ? retencion.promesa : null
    escribir(formulario, { titulo: "Junta", fechaHora: FUTURA })
    fireEvent.click(await casilla(formulario, "Clase 1"))
    fireEvent.submit(formulario)
    await act(() => router.navigate("/admin/movimientos"))
    estado.falla = () => null
    retencion.soltar(
      respuestaJson(201, {
        sala: {
          id: idSala(77),
          titulo: "Junta",
          inicio: enDias(2),
          duracionMinutos: 60,
          abierta: false,
          puedeGestionar: true,
          puedeIniciar: true,
          version: 0,
          invitados: { clases: [{ id: idClase(1), nombre: "Clase 1" }], personas: [] },
        },
      }),
    )
    await reposar(300)
    expect(aviso.success.mock.calls).toEqual([["Sala creada."]])
    expect(router.state.location.pathname).toBe("/admin/movimientos")
  })
})

describe("VIVO-1H20 · key={salaId}", () => {
  it("VIVO-1H20: de la edición de la sala A a la de B por la URL, el formulario se monta con la lectura de B, sin valores de A", async () => {
    const { formulario, router } = await enEdicion(idSala(1))
    escribir(formulario, { titulo: "Escrito en A" })
    await act(() => router.navigate(EDITAR(idSala(2))))
    await waitFor(() =>
      expect((screen.getByLabelText("Título de la sala") as HTMLInputElement).value).toBe("Sala 2"),
    )
    expect(screen.queryByDisplayValue("Escrito en A")).toBeNull()
    expect((await casilla(document.body, "Clase 2")).checked).toBe(true)
  })
})
