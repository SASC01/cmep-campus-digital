// Tester, ENVIVO-01h, ronda 1. Ataque a «En vivo» del administrador (salas): la edición (T-12 y T-14),
// el selector de invitados, la lista y su confirmación, con el router real (`rutas` de app/router) y la
// configuración del QueryClient de app/providers.tsx. Reloj fijo: martes 1 de diciembre de 2026, 10:00.
// El arnés (servidor doble y ayudas) es una copia del de formulario-sala-01h.test.tsx.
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

const S27 = "Otra persona cambió esta sala. Revisa los datos y vuelve a guardar."

const G08 = "Esa sala ya no existe."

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

const mensajesDe = (formulario: HTMLElement) => ({
  generales: within(formulario)
    .queryAllByRole("alert")
    .map((alerta) => alerta.textContent.replace(/^Error/, "")),
  deCampo: Array.from(formulario.querySelectorAll<HTMLElement>('[id$="-error"]')).map(
    (elemento) => elemento.textContent,
  ),
})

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

// ---------- Tester, ENVIVO-01h, ronda 1 ----------

const S30_FRASE = "No pudimos cargar la sala. Revisa tu conexión e inténtalo de nuevo."

// Lo que la persona puede leer después de un envío: los alert de la página y los avisos.
const mensajesLegibles = () => [
  ...screen
    .queryAllByRole("alert")
    .map((alerta) => alerta.textContent.replace(/^Error/, "").trim())
    .filter((texto) => texto.length > 0),
  ...aviso.error.mock.calls.map(([texto]) => String(texto)),
]

describe("ATQ-1H-01 · «Guardar cambios» con la sala abierta o borrada y la lectura de la sala caída", () => {
  // §E8.4: con SESION_YA_INICIADA o 404, «la vista se reemplaza (S-29 o G-08) cuando llega la recarga».
  // Si esa recarga falla por la red, nada reemplaza la vista y destinoDelErrorDeLaSala da «reemplaza»
  // sin texto: la persona pulsó «Guardar cambios» y no lee nada.
  it.each([
    [
      "SESION_YA_INICIADA",
      (estado: Estado) => {
        const fila = estado.salas.proximas.find((s) => s.id === idSala(1))
        if (fila !== undefined) fila.abierta = true
      },
    ],
    [
      "404",
      (estado: Estado) => {
        estado.salas.proximas = estado.salas.proximas.filter((s) => s.id !== idSala(1))
      },
    ],
  ] as const)(
    "ATQ-1H-01 (%s): la recarga de la sala falla por la red y la persona lee un mensaje",
    async (_nombre, preparar) => {
      const { formulario, fetchMock, estado } = await enEdicion()
      const antes = lecturas(fetchMock, idSala(1)).length
      preparar(estado)
      estado.falla = ({ metodo, url }) =>
        metodo === "GET" && url.pathname === `/api/admin/salas/${idSala(1)}` ? sinRed() : null
      escribir(formulario, { titulo: "Lo mío" })
      fireEvent.submit(formulario)
      await waitFor(() => expect(editadas(fetchMock)).toHaveLength(1), ESPERA)
      await waitFor(
        () => expect(lecturas(fetchMock, idSala(1)).length).toBeGreaterThan(antes),
        ESPERA,
      )
      await reposar(2500)
      const boton = screen.queryByRole("button", { name: "Guardar cambios" })
      if (boton !== null) expect(boton).not.toHaveAttribute("aria-busy", "true")
      expect(mensajesLegibles().length, "ningún mensaje tras «Guardar cambios»").toBeGreaterThan(0)
    },
  )
})

describe("ATQ-1H-02 · la edición con un id que no es un identificador", () => {
  // El servidor valida :salaId (salaIdSchema, «salaId: debe ser un identificador válido») y responde 400
  // VALIDACION. §E8.4 traduce el campo salaId a G-08. S-30 promete que revisar la conexión y reintentar
  // lo resuelve, y con ese id ningún reintento lo hará.
  it("ATQ-1H-02: /admin/en-vivo/salas/no-es-un-id dice G-08, no S-30", async () => {
    const { estado } = crearServidor()
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" && url.pathname === "/api/admin/salas/no-es-un-id"
        ? errorJson(400, "VALIDACION", "salaId: debe ser un identificador válido")
        : null
    await montar([EN_VIVO, EDITAR("no-es-un-id")])
    await screen.findByRole("heading", { level: 1, name: "Editar sala" }, ESPERA)
    await waitFor(() => expect(screen.queryByText("Cargando la sala…")).toBeNull(), ESPERA)
    expect(document.querySelector("form")).toBeNull()
    expect(screen.queryByText(S30_FRASE)).toBeNull()
    expect(screen.getByText(G08)).toBeInTheDocument()
  })
})

describe("ATQ-1H-03 · dos 409 SESION_MODIFICADA seguidos", () => {
  it("ATQ-1H-03: cada recarga trae la versión nueva, el foco vuelve al título y el tercer envío guarda", async () => {
    const { formulario, fetchMock, estado } = await enEdicion()
    const fila = estado.salas.proximas.find((s) => s.id === idSala(1))
    if (fila === undefined) throw new Error("Precondición: la sala 1")
    fila.titulo = "Cambio A"
    fila.version = 1
    fireEvent.submit(formulario)
    await waitFor(() => expect(campo(formulario, "Título de la sala").value).toBe("Cambio A"))
    expect(document.activeElement).toBe(campo(formulario, "Título de la sala"))
    expect(mensajesDe(formulario).generales).toEqual([S27])
    fila.titulo = "Cambio B"
    fila.version = 2
    fireEvent.submit(formulario)
    await waitFor(() => expect(campo(formulario, "Título de la sala").value).toBe("Cambio B"))
    expect(document.activeElement).toBe(campo(formulario, "Título de la sala"))
    expect(mensajesDe(formulario).generales).toEqual([S27])
    escribir(formulario, { titulo: "Final" })
    fireEvent.submit(formulario)
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Cambios guardados."))
    expect(
      editadas(fetchMock).map(({ cuerpo }) => (cuerpo as { version: number }).version),
    ).toEqual([0, 1, 2])
    expect(fila.titulo).toBe("Final")
  })
})

describe("ATQ-1H-04 · la edición con el id en mayúsculas", () => {
  it("ATQ-1H-04: lee y guarda en la ruta con el id en minúsculas", async () => {
    const { fetchMock } = crearServidor()
    await montar([EN_VIVO, EDITAR(idSala(1).toUpperCase())])
    const formulario = await formularioDe("Editar sala")
    expect(campo(formulario, "Título de la sala").value).toBe("Sala 1")
    fireEvent.submit(formulario)
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Cambios guardados."))
    expect(editadas(fetchMock).map(({ url }) => url.pathname)).toEqual([
      `/api/admin/salas/${idSala(1)}`,
    ])
    const lecturasDeLaSala = llamadasDe(fetchMock, "GET", /^\/api\/admin\/salas\/[^/]+$/)
    expect(lecturasDeLaSala.length).toBeGreaterThan(0)
    for (const { url } of lecturasDeLaSala) {
      expect(url.pathname).toBe(`/api/admin/salas/${idSala(1)}`)
    }
  })
})

describe("ATQ-1H-05 · la búsqueda de personas que vuela mientras cambia el término", () => {
  it("ATQ-1H-05: la respuesta tardía del término anterior no reemplaza los resultados del nuevo", async () => {
    const { estado, formulario } = await nuevaLista()
    const retencion = retenida()
    estado.falla = ({ url }) =>
      url.pathname === "/api/admin/usuarios" && url.searchParams.get("q") === "Ana"
        ? retencion.promesa
        : null
    const buscador = within(formulario).getByLabelText("Buscar persona por nombre o correo")
    fireEvent.change(buscador, { target: { value: "Ana" } })
    fireEvent.click(within(formulario).getByRole("button", { name: "Buscar" }))
    // «Buscar» está en espera mientras vuela la primera búsqueda; Enter en el campo sí busca.
    fireEvent.change(buscador, { target: { value: "Anab" } })
    fireEvent.keyDown(buscador, { key: "Enter" })
    expect(
      await within(formulario).findByRole("button", { name: "Invitar a Anabel Ruiz" }, ESPERA),
    ).toBeInTheDocument()
    retencion.soltar(
      respuestaJson(200, {
        usuarios: [
          {
            id: idPersona(1),
            nombre: "Ana López",
            email: "ana@ejemplo.mx",
            rol: "estudiante",
            activo: true,
            creadoEn: "2026-01-01T00:00:00.000Z",
            estadoPago: "al_corriente",
            fechaEstadoPago: null,
            accesoRestringido: false,
            motivoRestriccion: null,
            fechaRestriccion: null,
          },
        ],
        siguienteCursor: null,
        siguienteCursorNombre: null,
      }),
    )
    await reposar(300)
    expect(within(formulario).queryByRole("button", { name: "Invitar a Ana López" })).toBeNull()
    expect(
      within(formulario).getByRole("button", { name: "Invitar a Anabel Ruiz" }),
    ).toBeInTheDocument()
  })
})

describe("ATQ-1H-06 · la confirmación de borrar abierta cuando una recarga trae la sala ya abierta", () => {
  it("ATQ-1H-06: la confirmación desaparece y el foco va a «Iniciar» de esa fila, nunca a <body>", async () => {
    const { estado } = crearServidor()
    const cliente = nuevoCliente()
    await montar([EN_VIVO], cliente)
    await esperarLaVista()
    const fila = await filaDe("Sala 1")
    fireEvent.click(within(fila).getByRole("button", { name: "Borrar sala Sala 1" }))
    await waitFor(() =>
      expect(document.activeElement).toBe(within(fila).getByRole("button", { name: "No borrar" })),
    )
    const sala1 = estado.salas.proximas.find((s) => s.id === idSala(1))
    if (sala1 === undefined) throw new Error("Precondición: la sala 1")
    sala1.abierta = true
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "salas"] }))
    await waitFor(
      () => expect(within(fila).queryByRole("button", { name: "No borrar" })).toBeNull(),
      ESPERA,
    )
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(fila).getByRole("button", { name: "Iniciar Sala 1" }),
      ),
    )
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("ATQ-1H-07 · Enter repetido en el buscador con la búsqueda en vuelo", () => {
  it("ATQ-1H-07: tres Enter con el mismo término mandan una sola petición", async () => {
    const { estado, fetchMock, formulario } = await nuevaLista()
    const retencion = retenida()
    estado.falla = ({ url }) => (url.pathname === "/api/admin/usuarios" ? retencion.promesa : null)
    const buscador = within(formulario).getByLabelText("Buscar persona por nombre o correo")
    fireEvent.change(buscador, { target: { value: "Ana" } })
    fireEvent.keyDown(buscador, { key: "Enter" })
    fireEvent.keyDown(buscador, { key: "Enter" })
    fireEvent.keyDown(buscador, { key: "Enter" })
    await reposar(300)
    expect(llamadasDe(fetchMock, "GET", "/api/admin/usuarios")).toHaveLength(1)
    retencion.soltar(
      respuestaJson(200, { usuarios: [], siguienteCursor: null, siguienteCursorNombre: null }),
    )
    expect(
      await within(formulario).findByText(
        "No encontramos a nadie con esa búsqueda.",
        undefined,
        ESPERA,
      ),
    ).toBeInTheDocument()
    expect(llamadasDe(fetchMock, "GET", "/api/admin/usuarios")).toHaveLength(1)
  })
})

describe("ATQ-1H-08 · repetir la búsqueda ya respondida con Enter, dos veces seguidas", () => {
  // Enter llama al manejador sin pasar por el botón, así que enEspera no lo detiene: aquí solo
  // refetch({ cancelRefetch: false }) evita cancelar la petición en vuelo y mandar otra.
  it("ATQ-1H-08: con resultados a la vista, dos Enter con el mismo término mandan una sola petición más", async () => {
    const { estado, fetchMock, formulario } = await nuevaLista()
    const buscador = within(formulario).getByLabelText("Buscar persona por nombre o correo")
    fireEvent.change(buscador, { target: { value: "Ana" } })
    fireEvent.keyDown(buscador, { key: "Enter" })
    expect(
      await within(formulario).findByRole("button", { name: "Invitar a Ana López" }, ESPERA),
    ).toBeInTheDocument()
    const antes = llamadasDe(fetchMock, "GET", "/api/admin/usuarios").length
    const retencion = retenida()
    estado.falla = ({ url }) => (url.pathname === "/api/admin/usuarios" ? retencion.promesa : null)
    fireEvent.keyDown(buscador, { key: "Enter" })
    fireEvent.keyDown(buscador, { key: "Enter" })
    await reposar(300)
    expect(llamadasDe(fetchMock, "GET", "/api/admin/usuarios")).toHaveLength(antes + 1)
    estado.falla = () => null
    retencion.soltar(
      respuestaJson(200, { usuarios: [], siguienteCursor: null, siguienteCursorNombre: null }),
    )
    await reposar(300)
    expect(llamadasDe(fetchMock, "GET", "/api/admin/usuarios")).toHaveLength(antes + 1)
  })
})
