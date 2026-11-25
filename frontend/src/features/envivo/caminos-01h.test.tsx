// ENVIVO-01h (§E8.5): las frases de recuperación de las salas por cada camino (VIVO-1H17) y la lista
// conservada con la vista montada de nuevo (VIVO-1H18), con el router real y el QueryClient de
// app/providers.tsx.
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

const S10 = "No pudimos cargar las salas. Revisa tu conexión e inténtalo de nuevo."

const S12 = "Las salas cambiaron mientras las veías. Vuelve a abrir En vivo para verlas completas."

const S25 = "No pudimos guardar la sala. Inténtalo de nuevo."

const S27 = "Otra persona cambió esta sala. Revisa los datos y vuelve a guardar."

const S28 = "No pudimos cargar la sala actual. Revisa tu conexión e inténtalo de nuevo."

const S19 = "No pudimos cargar las clases. Revisa tu conexión e inténtalo de nuevo."
const S20 = "No pudimos buscar. Revisa tu conexión e inténtalo de nuevo."
const S26 = "No pudimos borrar la sala. Inténtalo de nuevo."
const S30 = "No pudimos cargar la sala. Revisa tu conexión e inténtalo de nuevo."
const T29 = "No pudimos abrir el aula. Inténtalo de nuevo."
const T32 =
  "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos."

type Camino = "pulsar" | "movimientos" | "historial"
const CAMINOS: readonly Camino[] = ["pulsar", "movimientos", "historial"]

const enlaceEnVivo = () =>
  within(screen.getByRole("navigation", { name: "Navegación principal" })).getByRole("link", {
    name: "En vivo",
  })

// Los caminos que vuelven a «En vivo» (§E8.5, frase 1): pulsar «En vivo» estando ahí, ir a
// «Movimientos» y volver antes de 30 s, y atrás y adelante (la vista empieza con «Movimientos» detrás).
const recorrer = async (camino: Camino, router: ReturnType<typeof createMemoryRouter>) => {
  if (camino === "pulsar") {
    fireEvent.click(enlaceEnVivo())
    return
  }
  if (camino === "movimientos") {
    await act(() => router.navigate("/admin/movimientos"))
    await reposar()
    await act(() => router.navigate(EN_VIVO))
    await esperarLaVista()
    return
  }
  await act(() => router.navigate(-1))
  await waitFor(() => expect(router.state.location.pathname).toBe("/admin/movimientos"))
  await act(() => router.navigate(1))
  await esperarLaVista()
}

const primerasPaginas = (fetchMock: FetchMock, momento: Momento) =>
  listasPedidas(fetchMock, momento).filter(({ url }) => url.searchParams.get("cursor") === null)

const esLaPrimeraPagina = (llamada: Llamada, momento: Momento) =>
  llamada.metodo === "GET" &&
  llamada.url.pathname === "/api/admin/salas" &&
  llamada.url.searchParams.get("momento") === momento &&
  llamada.url.searchParams.get("cursor") === null

const vistaDeSala = (s: SalaDoble) => ({
  id: s.id,
  titulo: s.titulo,
  inicio: s.inicio,
  duracionMinutos: s.duracionMinutos,
  abierta: s.abierta,
  puedeGestionar: !s.abierta,
  puedeIniciar: true,
  version: s.version,
  invitados: { clases: [{ id: idClase(1), nombre: "Clase 1" }], personas: [] },
})

describe("VIVO-1H17 · frase 1: S-10 y S-12 en las listas", () => {
  it.each(CAMINOS)(
    "VIVO-1H17 (S-10, %s): vuelve a pedir la lista y S-10 desaparece",
    async (camino) => {
      const { estado, fetchMock } = crearServidor()
      estado.falla = (llamada) =>
        esLaPrimeraPagina(llamada, "proximas") ? errorJson(500, "ERROR_INTERNO", "x") : null
      const { router } = await montar(["/admin/movimientos", EN_VIVO])
      await esperarLaVista()
      expect(
        await within(listaDe("Próximas salas")).findByText(S10, undefined, ESPERA),
      ).toBeInTheDocument()
      estado.falla = () => null
      const antes = primerasPaginas(fetchMock, "proximas").length
      await recorrer(camino, router)
      expect(await filaDe("Sala 1")).toBeInTheDocument()
      expect(within(listaDe("Próximas salas")).queryByText(S10)).toBeNull()
      expect(primerasPaginas(fetchMock, "proximas").length).toBeGreaterThan(antes)
    },
  )

  it.each(CAMINOS)(
    "VIVO-1H17 (S-12, %s): pide la primera página sin cursor y S-12 desaparece",
    async (camino) => {
      const { estado, fetchMock } = crearServidor()
      estado.salas.proximas = Array.from({ length: 22 }, (_, i) => sala(200 + i, enDias(i + 1, 9)))
      const { router } = await montar(["/admin/movimientos", EN_VIVO])
      await esperarLaVista()
      const verMas = await within(listaDe("Próximas salas")).findByRole(
        "button",
        { name: "Ver más salas próximas" },
        ESPERA,
      )
      estado.salas.proximas.splice(19, 1)
      fireEvent.click(verMas)
      expect(
        await within(listaDe("Próximas salas")).findByText(S12, undefined, ESPERA),
      ).toBeInTheDocument()
      const antes = primerasPaginas(fetchMock, "proximas").length
      await recorrer(camino, router)
      await waitFor(
        () => expect(within(listaDe("Próximas salas")).queryByText(S12)).toBeNull(),
        ESPERA,
      )
      expect(primerasPaginas(fetchMock, "proximas").length).toBeGreaterThan(antes)
    },
  )
})

describe("VIVO-1H17 · frases 2 y 3: S-27 y S-28 en la edición", () => {
  const conConflicto = async (recargaFalla: boolean) => {
    const servidor = crearServidor()
    const montaje = await montar([EN_VIVO, EDITAR(idSala(1))])
    const formulario = await formularioDe("Editar sala")
    const fila = servidor.estado.salas.proximas.find((s) => s.id === idSala(1))
    if (fila === undefined) throw new Error("Precondición: la sala 1")
    fila.titulo = "De otra persona"
    fila.version = 1
    if (recargaFalla) {
      servidor.estado.falla = ({ metodo, url }) =>
        metodo === "GET" && url.pathname === `/api/admin/salas/${idSala(1)}` ? sinRed() : null
    }
    fireEvent.submit(formulario)
    await screen.findByText(recargaFalla ? S28 : S27, undefined, ESPERA)
    return { ...servidor, ...montaje, formulario }
  }

  it("VIVO-1H17 (S-27, volver a guardar): manda la versión nueva y navega", async () => {
    const { formulario, fetchMock, router } = await conConflicto(false)
    await waitFor(() =>
      expect(
        (within(formulario).getByLabelText("Título de la sala") as HTMLInputElement).value,
      ).toBe("De otra persona"),
    )
    fireEvent.submit(formulario)
    await waitFor(() => expect(router.state.location.pathname).toBe(EN_VIVO))
    expect(
      llamadasDe(fetchMock, "PUT", /\/api\/admin\/salas\//).map(
        ({ cuerpo }) => (cuerpo as { version: number }).version,
      ),
    ).toEqual([0, 1])
  })

  it.each(["volver y editar", "historial"] as const)(
    "VIVO-1H17 (S-27, %s): la sala se lee de nuevo y el formulario abre con sus datos, sin S-27",
    async (camino) => {
      const { fetchMock, router } = await conConflicto(false)
      const antes = llamadasDe(fetchMock, "GET", `/api/admin/salas/${idSala(1)}`).length
      if (camino === "volver y editar") {
        fireEvent.click(screen.getByRole("link", { name: "Volver a En vivo" }))
        fireEvent.click(
          within(await filaDe("De otra persona")).getByRole("link", { name: /^Editar/ }),
        )
      } else {
        await act(() => router.navigate(-1))
        await esperarLaVista()
        await act(() => router.navigate(1))
      }
      const otro = await formularioDe("Editar sala")
      await waitFor(() =>
        expect((within(otro).getByLabelText("Título de la sala") as HTMLInputElement).value).toBe(
          "De otra persona",
        ),
      )
      expect(within(otro).queryByText(S27)).toBeNull()
      expect(llamadasDe(fetchMock, "GET", `/api/admin/salas/${idSala(1)}`).length).toBeGreaterThan(
        antes,
      )
    },
  )

  it.each(["repetir Guardar cambios", "volver y editar"] as const)(
    "VIVO-1H17 (S-28, %s): pide la sala (sin PUT) y el formulario trae sus datos, sin S-28",
    async (camino) => {
      const { formulario, fetchMock, estado } = await conConflicto(true)
      estado.falla = () => null
      if (camino === "repetir Guardar cambios") {
        fireEvent.submit(formulario)
        await waitFor(() =>
          expect(
            (within(formulario).getByLabelText("Título de la sala") as HTMLInputElement).value,
          ).toBe("De otra persona"),
        )
        expect(within(formulario).queryByText(S28)).toBeNull()
      } else {
        fireEvent.click(screen.getByRole("link", { name: "Volver a En vivo" }))
        fireEvent.click(
          within(await filaDe("De otra persona")).getByRole("link", { name: /^Editar/ }),
        )
        const otro = await formularioDe("Editar sala")
        await waitFor(() =>
          expect((within(otro).getByLabelText("Título de la sala") as HTMLInputElement).value).toBe(
            "De otra persona",
          ),
        )
      }
      expect(llamadasDe(fetchMock, "PUT", /\/api\/admin\/salas\//)).toHaveLength(1)
    },
  )
})

describe("VIVO-1H17 · frase 4: S-30 al abrir la edición", () => {
  it.each(["volver y editar", "historial", "pulsar En vivo"] as const)(
    "VIVO-1H17 (S-30, %s): la sala se pide otra vez y el formulario aparece",
    async (camino) => {
      const { estado, fetchMock } = crearServidor()
      estado.falla = ({ metodo, url }) =>
        metodo === "GET" && url.pathname === `/api/admin/salas/${idSala(1)}` ? sinRed() : null
      const { router } = await montar([EN_VIVO, EDITAR(idSala(1))])
      expect(await screen.findByText(S30, undefined, ESPERA)).toBeInTheDocument()
      estado.falla = () => null
      const antes = llamadasDe(fetchMock, "GET", `/api/admin/salas/${idSala(1)}`).length
      if (camino === "historial") {
        await act(() => router.navigate(-1))
        await esperarLaVista()
        await act(() => router.navigate(1))
      } else {
        if (camino === "volver y editar")
          fireEvent.click(screen.getByRole("link", { name: "Volver a En vivo" }))
        if (camino === "pulsar En vivo") fireEvent.click(enlaceEnVivo())
        fireEvent.click(within(await filaDe("Sala 1")).getByRole("link", { name: /^Editar/ }))
      }
      const formulario = await formularioDe("Editar sala")
      expect(
        (within(formulario).getByLabelText("Título de la sala") as HTMLInputElement).value,
      ).toBe("Sala 1")
      expect(screen.queryByText(S30)).toBeNull()
      expect(llamadasDe(fetchMock, "GET", `/api/admin/salas/${idSala(1)}`).length).toBeGreaterThan(
        antes,
      )
    },
  )
})

describe("VIVO-1H17 · frases 5 y 6: S-19 y S-20 en los invitados", () => {
  it("VIVO-1H17 (S-19, cerrar y abrir): la lista de clases se pide otra vez", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.falla = ({ url }) => (url.pathname === "/api/admin/clases" ? sinRed() : null)
    const { router } = await montar([EN_VIVO, NUEVA])
    expect(await screen.findByText(S19, undefined, ESPERA)).toBeInTheDocument()
    estado.falla = () => null
    const antes = llamadasDe(fetchMock, "GET", "/api/admin/clases").length
    fireEvent.click(screen.getByRole("link", { name: "Volver a En vivo" }))
    await esperarLaVista()
    await act(() => router.navigate(NUEVA))
    expect(await screen.findByRole("checkbox", { name: "Clase 1" }, ESPERA)).toBeInTheDocument()
    expect(screen.queryByText(S19)).toBeNull()
    expect(llamadasDe(fetchMock, "GET", "/api/admin/clases").length).toBeGreaterThan(antes)
  })

  it.each(["el mismo término", "otro término"] as const)(
    "VIVO-1H17 (S-20, %s): repetir «Buscar» pide otra vez y S-20 desaparece",
    async (camino) => {
      const { estado, fetchMock } = crearServidor()
      await montar([NUEVA])
      await screen.findByRole("checkbox", { name: "Clase 1" }, ESPERA)
      estado.falla = ({ url }) => (url.pathname === "/api/admin/usuarios" ? sinRed() : null)
      const campo = screen.getByLabelText("Buscar persona por nombre o correo")
      fireEvent.change(campo, { target: { value: "ana" } })
      fireEvent.click(screen.getByRole("button", { name: "Buscar" }))
      expect(await screen.findByText(S20, undefined, ESPERA)).toBeInTheDocument()
      estado.falla = () => null
      const antes = llamadasDe(fetchMock, "GET", "/api/admin/usuarios").length
      if (camino === "otro término") fireEvent.change(campo, { target: { value: "anab" } })
      await waitFor(() =>
        expect(screen.getByRole("button", { name: "Buscar" })).not.toHaveAttribute("aria-busy"),
      )
      fireEvent.click(screen.getByRole("button", { name: "Buscar" }))
      expect(await screen.findByText("Anabel Ruiz", undefined, ESPERA)).toBeInTheDocument()
      expect(screen.queryByText(S20)).toBeNull()
      expect(llamadasDe(fetchMock, "GET", "/api/admin/usuarios").length).toBeGreaterThan(antes)
    },
  )
})

describe("VIVO-1H17 · frase 7: S-25, S-26, T-29 y T-32 al repetir", () => {
  it("VIVO-1H17 (S-25): repetir «Crear sala» manda otro POST y, con éxito, navega", async () => {
    const { estado, fetchMock } = crearServidor()
    const { router } = await montar([EN_VIVO, NUEVA])
    const formulario = await formularioDe("Nueva sala")
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname === "/api/admin/salas"
        ? errorJson(500, "ERROR_INTERNO", "x")
        : null
    fireEvent.change(within(formulario).getByLabelText("Título de la sala"), {
      target: { value: "Junta" },
    })
    fireEvent.change(within(formulario).getByLabelText("Fecha y hora"), {
      target: { value: FUTURA },
    })
    fireEvent.click(await within(formulario).findByRole("checkbox", { name: "Clase 1" }, ESPERA))
    fireEvent.submit(formulario)
    expect(await within(formulario).findByText(S25, undefined, ESPERA)).toBeInTheDocument()
    estado.falla = () => null
    fireEvent.submit(formulario)
    await waitFor(() => expect(router.state.location.pathname).toBe(EN_VIVO))
    expect(llamadasDe(fetchMock, "POST", "/api/admin/salas")).toHaveLength(2)
  })

  it("VIVO-1H17 (S-26): repetir «Sí, borrar sala» manda otro DELETE y la fila sale", async () => {
    const { estado, fetchMock } = crearServidor()
    await montar([EN_VIVO])
    await esperarLaVista()
    const fila = await filaDe("Sala 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Borrar sala Sala 2" }))
    estado.falla = ({ metodo }) => (metodo === "DELETE" ? sinRed() : null)
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, borrar sala" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(S26))
    estado.falla = () => null
    await waitFor(() =>
      expect(within(fila).getByRole("button", { name: "Sí, borrar sala" })).not.toHaveAttribute(
        "aria-busy",
      ),
    )
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, borrar sala" }))
    await waitFor(() => expect(buscarFila("Sala 2")).toBeNull())
    expect(llamadasDe(fetchMock, "DELETE", /\/api\/admin\/salas\//)).toHaveLength(2)
  })

  it.each([
    ["T-29", sinRed, T29],
    ["T-32", () => errorJson(503, "ENVIVO_NO_DISPONIBLE", "x"), T32],
  ] as const)(
    "VIVO-1H17 (%s): repetir «Iniciar» manda otra entrada y la pestaña va al aula",
    async (_n, respuesta, texto) => {
      const { estado, fetchMock } = crearServidor()
      await montar([EN_VIVO])
      await esperarLaVista()
      let falla = true
      estado.falla = ({ url }) => (url.pathname.endsWith("/entrada") && falla ? respuesta() : null)
      const fila = await filaDe("Sala 2")
      fireEvent.click(within(fila).getByRole("button", { name: "Iniciar Sala 2" }))
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(texto))
      falla = false
      await waitFor(() =>
        expect(within(fila).getByRole("button", { name: "Iniciar Sala 2" })).not.toHaveAttribute(
          "aria-busy",
        ),
      )
      fireEvent.click(within(fila).getByRole("button", { name: "Iniciar Sala 2" }))
      await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA))
      expect(llamadasDe(fetchMock, "POST", /\/entrada$/)).toHaveLength(2)
    },
  )
})

describe("VIVO-1H18 · la vista montada de nuevo con una lista conservada y su recarga en vuelo", () => {
  type Desenlace = "exito" | "red"
  const casos = CAMINOS.flatMap((camino) =>
    (["exito", "red"] as const).map((desenlace: Desenlace) => ({ camino, desenlace })),
  )

  it.each(casos)(
    "VIVO-1H18 ($camino, $desenlace): la lista sigue sin S-10; al soltar, la nueva o un aviso S-11",
    async ({ camino, desenlace }) => {
      const { estado } = crearServidor()
      const cliente = nuevoCliente()
      const { router } = await montar(["/admin/movimientos", EN_VIVO], cliente)
      await filaDe("Sala 1")
      estado.falla = (llamada) => (esLaPrimeraPagina(llamada, "proximas") ? sinRed() : null)
      await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "salas", "proximas"] }))
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1), ESPERA)
      const retencion = retenida()
      estado.falla = (llamada) =>
        esLaPrimeraPagina(llamada, "proximas") ? retencion.promesa : null
      await recorrer(camino, router)
      await reposar()
      expect(await filaDe("Sala 1")).toBeInTheDocument()
      expect(screen.queryByText(S10)).toBeNull()
      if (desenlace === "exito") {
        const primera = estado.salas.proximas[0]
        if (primera === undefined) throw new Error("Precondición: la primera sala")
        primera.titulo = "Sala 1 renovada"
        estado.falla = () => null
        retencion.soltar(
          respuestaJson(200, {
            salas: estado.salas.proximas.map(vistaDeSala),
            siguienteCursor: null,
            siguienteCursorInicio: null,
          }),
        )
        expect(await filaDe("Sala 1 renovada")).toBeInTheDocument()
        expect(aviso.error).toHaveBeenCalledTimes(1)
        return
      }
      estado.falla = (llamada) => (esLaPrimeraPagina(llamada, "proximas") ? sinRed() : null)
      retencion.soltar(sinRed())
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(2), ESPERA)
      expect(await filaDe("Sala 1")).toBeInTheDocument()
      expect(screen.queryByText(S10)).toBeNull()
    },
  )
})
