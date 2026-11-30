// ENVIVO-01f (§E6.B.2, §E6.B.5, §E6.B.6): el formulario de la página «Clases en vivo» con el router real
// (`rutas`) y el QueryClient de app/providers.tsx: programar (VIVO-1F07), «Iniciar ahora» (1F08), editar
// (1F09), el conflicto de versión y su recarga fallida (1F10), el doble clic (1F15: «Programar», «Iniciar
// ahora» y «Guardar cambios») y los VALIDACION fuera de contrato (1F22).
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

const listaDe = (nombre: "Próximas" | "Anteriores") => {
  const encabezado = screen.getByRole("heading", { level: 3, name: nombre })
  const seccion = encabezado.closest("section")
  if (seccion === null) throw new Error(`Precondición: la lista «${nombre}»`)
  return seccion
}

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

const T01 = "Escribe el título de la clase en vivo"
const T02 = "Elige la fecha y la hora"
const T03 = "La fecha y hora deben ser futuras."
const T27 = "No pudimos guardar la clase en vivo. Inténtalo de nuevo."
const T29 = "No pudimos abrir el aula. Inténtalo de nuevo."
const T34 = "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar."
const T39 = "No pudimos cargar la clase en vivo actual. Revisa tu conexión e inténtalo de nuevo."

const formularioDeProgramar = () => {
  const formulario = screen
    .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
    .closest("form")
  if (formulario === null) throw new Error("Precondición: el formulario de programar")
  return formulario
}

const formularioDeLaFila = (fila: HTMLElement) => {
  const formulario = fila.querySelector("form")
  if (formulario === null) throw new Error("Precondición: el formulario de edición de la fila")
  return formulario
}

const campo = (formulario: HTMLElement, etiqueta: string) =>
  within(formulario).getByLabelText(etiqueta) as HTMLInputElement | HTMLSelectElement

const escribir = (
  formulario: HTMLElement,
  valores: { titulo?: string; fechaHora?: string; duracion?: string },
) => {
  if (valores.titulo !== undefined) {
    fireEvent.change(campo(formulario, "Título"), { target: { value: valores.titulo } })
  }
  if (valores.fechaHora !== undefined) {
    fireEvent.change(campo(formulario, "Fecha y hora"), { target: { value: valores.fechaHora } })
  }
  if (valores.duracion !== undefined) {
    fireEvent.change(campo(formulario, "Duración"), { target: { value: valores.duracion } })
  }
}

// Los mensajes a la vista en un formulario: los MensajeError (role="alert") y los ErrorDeCampo.
const mensajesDe = (formulario: HTMLElement) => ({
  generales: within(formulario)
    .queryAllByRole("alert")
    .map((alerta) => alerta.textContent.replace(/^Error/, "")),
  deCampo: Array.from(formulario.querySelectorAll<HTMLElement>('[id$="-error"]')).map(
    (elemento) => ({
      campo: elemento.id,
      texto: elemento.textContent,
    }),
  ),
})

const campoDelError = (formulario: HTMLElement, etiqueta: string) =>
  campo(formulario, etiqueta).getAttribute("aria-describedby")

const montarMaestro = async (cliente?: QueryClient) => {
  const servidor = crearServidor("maestro")
  const montaje = await montar([EN_VIVO("maestro")], cliente)
  await esperarPagina()
  await filaDe("Clase 1")
  await filaDe("Clase 3")
  return { ...servidor, ...montaje }
}

const FUTURA = "2026-12-03T17:30"
const FUTURA_ISO = new Date(2026, 11, 3, 17, 30).toISOString()

const programadas = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "POST", `/api/clases/${CLASE_ID}/sesiones-en-vivo`)
const entradas = (fetchMock: FetchMock) => llamadasDe(fetchMock, "POST", "/entrada")
const editadas = (fetchMock: FetchMock) =>
  fetchMock.mock.calls.filter(([, init]) => init?.method === "PUT")

describe("VIVO-1F07 · Programar", () => {
  it("VIVO-1F07 (a): el cuerpo lleva inicio en UTC ISO 8601 de la hora local; con éxito, las listas activas se piden una vez, T-24, el formulario se vacía y el foco sigue en «Programar»", async () => {
    const { fetchMock } = await montarMaestro()
    const formulario = formularioDeProgramar()
    escribir(formulario, { titulo: "  Repaso final ", fechaHora: FUTURA, duracion: "90" })
    const antes = {
      proximas: listasPedidas(fetchMock, "proximas").length,
      pasadas: listasPedidas(fetchMock, "pasadas").length,
    }
    const programar = within(formulario).getByRole("button", { name: "Programar" })
    programar.focus()
    fireEvent.click(programar)

    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Clase en vivo programada."))
    expect(programadas(fetchMock).map(({ cuerpo }) => cuerpo)).toEqual([
      { titulo: "Repaso final", inicio: FUTURA_ISO, duracionMinutos: 90 },
    ])
    await filaDe("Repaso final")
    await reposar()
    expect(listasPedidas(fetchMock, "proximas")).toHaveLength(antes.proximas + 1)
    expect(listasPedidas(fetchMock, "pasadas")).toHaveLength(antes.pasadas + 1)
    expect(campo(formulario, "Título").value).toBe("")
    expect(campo(formulario, "Fecha y hora").value).toBe("")
    expect(campo(formulario, "Duración").value).toBe("60")
    expect(document.activeElement).toBe(programar)
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it.each([
    ["el título vacío", { titulo: "", fechaHora: FUTURA }, "Título", T01],
    ["el título de solo espacios", { titulo: "    ", fechaHora: FUTURA }, "Título", T01],
    ["el título de invisibles", { titulo: "\u{200B}\u{00A0}", fechaHora: FUTURA }, "Título", T01],
    ["sin fecha", { titulo: "Repaso", fechaHora: "" }, "Fecha y hora", T02],
    ["una fecha pasada", { titulo: "Repaso", fechaHora: "2026-12-01T09:00" }, "Fecha y hora", T03],
  ] as const)(
    "VIVO-1F07 (b): con %s, el error va bajo su campo y no sale ninguna petición",
    async (_nombre, valores, etiqueta, texto) => {
      const { fetchMock } = await montarMaestro()
      const formulario = formularioDeProgramar()
      escribir(formulario, valores)
      fireEvent.click(within(formulario).getByRole("button", { name: "Programar" }))
      await reposar()
      expect(mensajesDe(formulario)).toEqual({
        generales: [],
        deCampo: [{ campo: campoDelError(formulario, etiqueta), texto }],
      })
      expect(programadas(fetchMock)).toHaveLength(0)
    },
  )
})

describe("VIVO-1F08 · «Iniciar ahora»", () => {
  it("VIVO-1F08 (a): la pestaña se abre antes de la primera petición; POST con inicio null, después la entrada; la pestaña recibe el enlace con replace y su opener es null", async () => {
    const { estado, fetchMock } = await montarMaestro()
    const orden: string[] = []
    abrir.mockImplementation(() => {
      orden.push("open")
      return pestana
    })
    estado.falla = ({ metodo, url }) => {
      if (metodo === "POST") orden.push(url.pathname.endsWith("/entrada") ? "entrada" : "programar")
      return null
    }
    const formulario = formularioDeProgramar()
    escribir(formulario, { titulo: "Ahora mismo", duracion: "30" })
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))

    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA))
    expect(orden).toEqual(["open", "programar", "entrada"])
    expect(pestana.opener).toBeNull()
    expect(programadas(fetchMock).map(({ cuerpo }) => cuerpo)).toEqual([
      { titulo: "Ahora mismo", inicio: null, duracionMinutos: 30 },
    ])
    const entrada = entradas(fetchMock)[0]?.url.pathname
    expect(entrada).toMatch(new RegExp(`^/api/clases/${CLASE_ID}/sesiones-en-vivo/[^/]+/entrada$`))
    expect(aviso.error).not.toHaveBeenCalled()
    expect(aviso.success).not.toHaveBeenCalled()
    expect(campo(formulario, "Título").value).toBe("")
    expect(document.body.innerHTML).not.toContain("FIRMA-SECRETA")
  })

  it("VIVO-1F08 (b): sin título no se abre ninguna pestaña ni sale una petición; T-01 bajo «Título»", async () => {
    const { fetchMock } = await montarMaestro()
    const formulario = formularioDeProgramar()
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await reposar()
    expect(abrir).not.toHaveBeenCalled()
    expect(programadas(fetchMock)).toHaveLength(0)
    expect(mensajesDe(formulario)).toEqual({
      generales: [],
      deCampo: [{ campo: campoDelError(formulario, "Título"), texto: T01 }],
    })
  })

  it("VIVO-1F08 (c): si falla el primer paso, la pestaña se cierra, el error va al formulario y no se pide la entrada", async () => {
    const { estado, fetchMock } = await montarMaestro()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/sesiones-en-vivo") ? sinRed() : null
    const formulario = formularioDeProgramar()
    escribir(formulario, { titulo: "Ahora mismo" })
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await waitFor(() => expect(pestana.close).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T27]))
    expect(entradas(fetchMock)).toHaveLength(0)
    expect(campo(formulario, "Título").value).toBe("Ahora mismo")
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1F08 (d): si falla la entrada, la pestaña se cierra, hay un aviso y la clase en vivo aparece en «Próximas»", async () => {
    const { estado } = await montarMaestro()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/entrada")
        ? errorJson(500, "ERROR_INTERNO", "x")
        : null
    const formulario = formularioDeProgramar()
    escribir(formulario, { titulo: "Ahora mismo" })
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
    expect(aviso.error).toHaveBeenCalledWith(T29)
    expect(pestana.close).toHaveBeenCalledTimes(1)
    expect(pestana.location.replace).not.toHaveBeenCalled()
    expect(
      await within(listaDe("Próximas")).findByRole(
        "heading",
        { level: 4, name: "Ahora mismo" },
        ESPERA,
      ),
    ).toBeInTheDocument()
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
  })
})

describe("VIVO-1F09 · Editar", () => {
  it("VIVO-1F09 (a): abre con los valores de la fila (fecha local) y el foco en «Título»; PUT con la versión; con éxito, T-25, se cierra y el foco va a «Editar» de esa fila", async () => {
    const { fetchMock } = await montarMaestro()
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    const formulario = formularioDeLaFila(fila)
    await waitFor(() => expect(document.activeElement).toBe(campo(formulario, "Título")))
    expect(campo(formulario, "Título").value).toBe("Clase 2")
    expect(campo(formulario, "Fecha y hora").value).toBe("2026-12-02T18:00")
    expect(campo(formulario, "Duración").value).toBe("60")
    escribir(formulario, { titulo: "Clase 2 corregida", duracion: "120" })
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))

    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Cambios guardados."))
    const [, init] = editadas(fetchMock)[0] ?? []
    expect(JSON.parse(String(init?.body))).toEqual({
      titulo: "Clase 2 corregida",
      inicio: new Date(2026, 11, 2, 18, 0).toISOString(),
      duracionMinutos: 120,
      version: 0,
    })
    await waitFor(() => expect(fila.querySelector("form")).toBeNull())
    await waitFor(() =>
      expect(document.activeElement).toBe(within(fila).getByRole("button", { name: /^Editar/ })),
    )
    expect(await filaDe("Clase 2 corregida")).toBe(fila)
  })

  it("VIVO-1F09 (b): «Cancelar» cierra sin pedir nada y devuelve el foco a «Editar»; abrir «Editar» en otra fila cierra la primera", async () => {
    const { fetchMock } = await montarMaestro()
    const antes = fetchMock.mock.calls.length
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    fireEvent.click(within(formularioDeLaFila(fila)).getByRole("button", { name: "Cancelar" }))
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(fila).getByRole("button", { name: "Editar Clase 2" }),
      ),
    )
    expect(fila.querySelector("form")).toBeNull()
    expect(fetchMock.mock.calls.length).toBe(antes)

    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    expect(fila.querySelector("form")).not.toBeNull()
    const otra = await filaDe("Clase 1")
    fireEvent.click(within(otra).getByRole("button", { name: "Editar Clase 1" }))
    expect(fila.querySelector("form")).toBeNull()
    expect(otra.querySelector("form")).not.toBeNull()
  })
})

describe("VIVO-1F10 · 409 SESION_MODIFICADA al guardar", () => {
  it("VIVO-1F10 (a): T-34 en el formulario; la lista se pide una vez; los valores se reemplazan por los nuevos y el foco va a «Título»; volver a guardar manda la versión nueva", async () => {
    const { estado, fetchMock } = await montarMaestro()
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    const formulario = formularioDeLaFila(fila)
    const otra = estado.clases[CLASE_ID]?.proximas.find((s) => s.id === idSesion(2))
    if (otra === undefined) throw new Error("Precondición: la clase en vivo 2")
    otra.titulo = "Clase 2 de otra persona"
    otra.version = 1
    escribir(formulario, { titulo: "Mi versión" })
    const antes = listasPedidas(fetchMock, "proximas").length
    campo(formulario, "Duración").focus()
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))

    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T34]))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Clase 2 de otra persona"))
    expect(document.activeElement).toBe(campo(formulario, "Título"))
    await reposar()
    expect(listasPedidas(fetchMock, "proximas")).toHaveLength(antes + 1)
    expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
    expect(aviso.error).not.toHaveBeenCalled()

    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Cambios guardados."))
    const cuerpos = editadas(fetchMock).map(
      ([, init]) => JSON.parse(String(init?.body)) as { version: number },
    )
    expect(cuerpos.map((cuerpo) => cuerpo.version)).toEqual([0, 1])
    await waitFor(() => expect(fila.querySelector("form")).toBeNull())
  })

  it("VIVO-1F10 (b): si la recarga falla, T-39; «Guardar cambios» pide la lista sin PUT; al llegar, los valores nuevos, sin T-39 y el foco en «Título»", async () => {
    const { estado, fetchMock } = await montarMaestro()
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    const formulario = formularioDeLaFila(fila)
    const otra = estado.clases[CLASE_ID]?.proximas.find((s) => s.id === idSesion(2))
    if (otra === undefined) throw new Error("Precondición: la clase en vivo 2")
    otra.titulo = "Clase 2 de otra persona"
    otra.version = 1
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" && url.pathname.endsWith("/sesiones-en-vivo") ? sinRed() : null
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T39]), ESPERA)
    expect(campo(formulario, "Título").value).toBe("Clase 2")
    expect(editadas(fetchMock)).toHaveLength(1)

    estado.falla = () => null
    const antes = listasPedidas(fetchMock, "proximas").length
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Clase 2 de otra persona"))
    expect(editadas(fetchMock)).toHaveLength(1)
    expect(listasPedidas(fetchMock, "proximas").length).toBeGreaterThan(antes)
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
    expect(document.activeElement).toBe(campo(formulario, "Título"))
  })
})

describe("VIVO-1F10 (ronda 1, T-12) · una recarga con la edición abierta no cambia la versión que se manda", () => {
  const clienteDeLaApp = () =>
    new QueryClient({
      defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
    })

  it("VIVO-1F10 (c): si una recarga trae la fila con la versión de otra persona, el PUT lleva la versión con que se abrió «Editar», llega T-34 con los datos nuevos y el foco va a «Título»; volver a guardar manda la nueva", async () => {
    const cliente = clienteDeLaApp()
    const { estado, fetchMock } = await montarMaestro(cliente)
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    const formulario = formularioDeLaFila(fila)
    escribir(formulario, { titulo: "Mi cambio" })
    const otra = estado.clases[CLASE_ID]?.proximas.find((s) => s.id === idSesion(2))
    if (otra === undefined) throw new Error("Precondición: la clase en vivo 2")
    otra.titulo = "Cambio de otra persona"
    otra.version = 1
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "sesiones", CLASE_ID] }))
    await reposar()
    expect(campo(formulario, "Título").value, "Precondición: lo escrito sigue").toBe("Mi cambio")

    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T34]))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Cambio de otra persona"))
    expect(document.activeElement).toBe(campo(formulario, "Título"))
    expect(otra.titulo).toBe("Cambio de otra persona")
    expect(aviso.success).not.toHaveBeenCalled()

    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith("Cambios guardados."))
    const versiones = editadas(fetchMock).map(
      ([, init]) => (JSON.parse(String(init?.body)) as { version: number }).version,
    )
    expect(versiones).toEqual([0, 1])
  })

  it("VIVO-1F10 (d): un fallo de la lista con el PUT en vuelo no da T-39 al llegar el 409; T-34 sigue cuando llegan los datos nuevos, y T-39 solo si falla la recarga que pidió el 409", async () => {
    const cliente = clienteDeLaApp()
    const { estado } = await montarMaestro(cliente)
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    const formulario = formularioDeLaFila(fila)
    const put = retenida()
    estado.falla = ({ metodo, url }) => {
      if (metodo === "PUT") return put.promesa
      if (metodo === "GET" && url.pathname.endsWith("/sesiones-en-vivo")) return sinRed()
      return null
    }
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(cliente.isMutating()).toBe(1))
    await act(() =>
      cliente.invalidateQueries({ queryKey: ["envivo", "sesiones", CLASE_ID, "proximas"] }),
    )
    await waitFor(
      () =>
        expect(cliente.getQueryState(["envivo", "sesiones", CLASE_ID, "proximas"])?.status).toBe(
          "error",
        ),
      { timeout: 5000 },
    )
    const otra = estado.clases[CLASE_ID]?.proximas.find((s) => s.id === idSesion(2))
    if (otra === undefined) throw new Error("Precondición: la clase en vivo 2")
    otra.titulo = "Clase 2 de otra persona"
    otra.version = 1
    const lista = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" &&
      url.pathname.endsWith("/sesiones-en-vivo") &&
      url.searchParams.get("momento") === "proximas"
        ? lista.promesa
        : null
    put.soltar(errorJson(409, "SESION_MODIFICADA", "x"))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T34]))
    await reposar(200)
    expect(mensajesDe(formulario).generales).toEqual([T34])

    lista.soltar(sinRed())
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T39]), { timeout: 5000 })
    estado.falla = () => null
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Clase 2 de otra persona"))
  })

  it("VIVO-1F10 (e): con el PUT en vuelo y una lista que falló antes, el 409 da T-34 y, cuando llegan los datos nuevos, T-34 sigue y lo escrito se reemplaza", async () => {
    const cliente = clienteDeLaApp()
    const { estado } = await montarMaestro(cliente)
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    const formulario = formularioDeLaFila(fila)
    escribir(formulario, { titulo: "Lo mío" })
    const put = retenida()
    estado.falla = ({ metodo, url }) => {
      if (metodo === "PUT") return put.promesa
      if (metodo === "GET" && url.pathname.endsWith("/sesiones-en-vivo")) return sinRed()
      return null
    }
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(cliente.isMutating()).toBe(1))
    await act(() =>
      cliente.invalidateQueries({ queryKey: ["envivo", "sesiones", CLASE_ID, "proximas"] }),
    )
    await waitFor(
      () =>
        expect(cliente.getQueryState(["envivo", "sesiones", CLASE_ID, "proximas"])?.status).toBe(
          "error",
        ),
      { timeout: 5000 },
    )
    const otra = estado.clases[CLASE_ID]?.proximas.find((s) => s.id === idSesion(2))
    if (otra === undefined) throw new Error("Precondición: la clase en vivo 2")
    otra.titulo = "Clase 2 de otra persona"
    otra.version = 1
    estado.falla = () => null
    put.soltar(errorJson(409, "SESION_MODIFICADA", "x"))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Clase 2 de otra persona"), {
      timeout: 5000,
    })
    expect(mensajesDe(formulario).generales).toEqual([T34])
  })

  it("VIVO-1F09 (c): si una recarga cambia la duración de la fila mientras se edita, el select conserva la opción de la duración escrita", async () => {
    const cliente = clienteDeLaApp()
    const { estado } = await montarMaestro(cliente)
    const otra = estado.clases[CLASE_ID]?.proximas.find((s) => s.id === idSesion(2))
    if (otra === undefined) throw new Error("Precondición: la clase en vivo 2")
    otra.duracionMinutos = 75
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "sesiones", CLASE_ID] }))
    await reposar()
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    const formulario = formularioDeLaFila(fila)
    expect(campo(formulario, "Duración").value).toBe("75")
    otra.duracionMinutos = 60
    otra.version = 1
    await act(() => cliente.invalidateQueries({ queryKey: ["envivo", "sesiones", CLASE_ID] }))
    await reposar()
    expect(campo(formulario, "Duración").value).toBe("75")
    expect(within(formulario).getByRole("option", { name: "75 minutos" })).toBeInTheDocument()
  })
})

describe("VIVO-1F15 · doble clic en el formulario: una petición", () => {
  it("VIVO-1F15 (Programar): dos clics seguidos mandan un solo POST; con el formulario montado de nuevo mientras vuela, «Programar» no manda otro", async () => {
    const { estado, fetchMock, router } = await montarMaestro()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/sesiones-en-vivo") ? retencion.promesa : null
    const formulario = formularioDeProgramar()
    escribir(formulario, { titulo: "Repaso", fechaHora: FUTURA })
    const programar = within(formulario).getByRole("button", { name: "Programar" })
    // jsdom manda un solo submit por dos clics seguidos en el botón; dos envíos del formulario son el
    // doble clic que llega al manejador.
    fireEvent.submit(formulario)
    fireEvent.submit(formulario)
    await waitFor(() => expect(programadas(fetchMock)).toHaveLength(1))
    await waitFor(() => expect(programar).toHaveAttribute("aria-busy", "true"))

    await act(() => router.navigate(AVISOS("maestro")))
    await act(() => router.navigate(EN_VIVO("maestro")))
    await esperarPagina()
    const otro = formularioDeProgramar()
    escribir(otro, { titulo: "Repaso", fechaHora: FUTURA })
    const programarOtro = within(otro).getByRole("button", { name: "Programar" })
    await waitFor(() => expect(programarOtro).toHaveAttribute("aria-busy", "true"))
    fireEvent.submit(otro)
    fireEvent.click(within(otro).getByRole("button", { name: "Iniciar ahora" }))
    await reposar()
    expect(programadas(fetchMock)).toHaveLength(1)
    expect(abrir).not.toHaveBeenCalled()
    estado.falla = () => null
    retencion.soltar(
      respuestaJson(201, {
        sesion: { ...sesion(500, enDias(2)), puedeGestionar: true, puedeIniciar: true },
      }),
    )
    await waitFor(() => expect(programarOtro).not.toHaveAttribute("aria-busy"))
  })

  it("VIVO-1F15 (Iniciar ahora): dos clics seguidos mandan un solo POST y abren una sola pestaña; montado de nuevo mientras vuela, no manda otro", async () => {
    const { estado, fetchMock, router } = await montarMaestro()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/sesiones-en-vivo") ? retencion.promesa : null
    const formulario = formularioDeProgramar()
    escribir(formulario, { titulo: "Ahora mismo" })
    const iniciar = within(formulario).getByRole("button", { name: "Iniciar ahora" })
    fireEvent.click(iniciar)
    fireEvent.click(iniciar)
    await waitFor(() => expect(programadas(fetchMock)).toHaveLength(1))
    expect(abrir).toHaveBeenCalledTimes(1)

    await act(() => router.navigate(AVISOS("maestro")))
    await act(() => router.navigate(EN_VIVO("maestro")))
    await esperarPagina()
    const otro = formularioDeProgramar()
    escribir(otro, { titulo: "Ahora mismo" })
    fireEvent.click(within(otro).getByRole("button", { name: "Iniciar ahora" }))
    await reposar()
    expect(programadas(fetchMock)).toHaveLength(1)
    expect(abrir).toHaveBeenCalledTimes(1)
    estado.falla = () => null
    retencion.soltar(
      respuestaJson(201, {
        sesion: {
          ...sesion(501, new Date().toISOString()),
          puedeGestionar: true,
          puedeIniciar: true,
        },
      }),
    )
    await waitFor(() => expect(entradas(fetchMock)).toHaveLength(1))
  })

  it("VIVO-1F15 (Guardar cambios): dos clics seguidos mandan un solo PUT", async () => {
    const { estado, fetchMock } = await montarMaestro()
    const retencion = retenida()
    estado.falla = ({ metodo }) => (metodo === "PUT" ? retencion.promesa : null)
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    const formulario = formularioDeLaFila(fila)
    const guardar = within(formulario).getByRole("button", { name: "Guardar cambios" })
    fireEvent.submit(formulario)
    fireEvent.submit(formulario)
    await waitFor(() => expect(editadas(fetchMock)).toHaveLength(1))
    await waitFor(() => expect(guardar).toHaveAttribute("aria-busy", "true"))
    fireEvent.click(guardar)
    await reposar()
    expect(editadas(fetchMock)).toHaveLength(1)
    retencion.soltar(errorJson(500, "ERROR_INTERNO", "x"))
    await waitFor(() => expect(guardar).not.toHaveAttribute("aria-busy"))
  })
})

type Modo = "programar" | "iniciar" | "editar"

interface CasoFueraDeContrato {
  nombre: string
  mensaje: string
  campo: "Título" | "Fecha y hora" | "Duración" | null
  texto: string
  modos: readonly Modo[]
}

const TODOS: readonly Modo[] = ["programar", "iniciar", "editar"]

const CASOS_FUERA_DE_CONTRATO: readonly CasoFueraDeContrato[] = [
  {
    nombre: "(i) un campo que no se pinta",
    mensaje: "cuerpo: No es válido",
    campo: null,
    texto: "No es válido",
    modos: TODOS,
  },
  {
    nombre: "(i) claseId",
    mensaje: "claseId: debe ser un identificador válido",
    campo: null,
    texto: "No tienes acceso a esta clase.",
    modos: TODOS,
  },
  {
    nombre: "(ii) mensaje de solo espacios",
    mensaje: "   ",
    campo: null,
    texto: T27,
    modos: TODOS,
  },
  { nombre: "(ii) mensaje vacío", mensaje: "", campo: null, texto: T27, modos: TODOS },
  {
    nombre: "(ii) un campo pintado sin texto",
    mensaje: "titulo: ",
    campo: "Título",
    texto: T27,
    modos: TODOS,
  },
  {
    nombre: "(iii) titulo.0",
    mensaje: "titulo.0: Escribe el título de la clase en vivo",
    campo: null,
    texto: T01,
    modos: TODOS,
  },
  {
    nombre: "(iii) inicio.fecha",
    mensaje: "inicio.fecha: Elige la fecha y la hora",
    campo: null,
    texto: T02,
    modos: TODOS,
  },
  { nombre: "(iii) x.1.y", mensaje: "x.1.y: Algo", campo: null, texto: "Algo", modos: TODOS },
  {
    nombre: "(iv) version en programar",
    mensaje: "version: La versión de la clase en vivo no es válida",
    campo: null,
    texto: "La versión de la clase en vivo no es válida",
    modos: ["programar", "iniciar"],
  },
  {
    nombre: "(iv) inicio futuro al guardar",
    mensaje: "inicio: La fecha y hora deben ser futuras.",
    campo: "Fecha y hora",
    texto: T03,
    modos: ["editar"],
  },
]

const prepararModo = async (modo: Modo) => {
  const servidor = await montarMaestro()
  if (modo === "editar") {
    const fila = await filaDe("Clase 2")
    fireEvent.click(within(fila).getByRole("button", { name: "Editar Clase 2" }))
    const formulario = formularioDeLaFila(fila)
    escribir(formulario, { titulo: "Lo que escribí" })
    return { ...servidor, formulario, boton: "Guardar cambios" }
  }
  const formulario = formularioDeProgramar()
  escribir(formulario, { titulo: "Lo que escribí", fechaHora: FUTURA })
  return { ...servidor, formulario, boton: modo === "programar" ? "Programar" : "Iniciar ahora" }
}

const casosPorModo = CASOS_FUERA_DE_CONTRATO.flatMap((caso) =>
  caso.modos.map((modo) => ({ ...caso, modo })),
)

describe("VIVO-1F22 · VALIDACION fuera de contrato en programar, «Iniciar ahora» y editar", () => {
  it.each(casosPorModo)(
    "VIVO-1F22 $nombre ($modo): un solo mensaje legible, lo escrito se conserva y el botón sale de la espera",
    async (caso) => {
      const { estado, formulario, boton } = await prepararModo(caso.modo)
      estado.falla = ({ metodo, url }) =>
        (metodo === "POST" && url.pathname.endsWith("/sesiones-en-vivo")) || metodo === "PUT"
          ? errorJson(400, "VALIDACION", caso.mensaje)
          : null
      const control = within(formulario).getByRole("button", { name: boton })
      fireEvent.click(control)
      await waitFor(() => {
        const { generales, deCampo } = mensajesDe(formulario)
        expect(generales.length + deCampo.length).toBe(1)
      })
      await reposar()
      const esperado =
        caso.campo === null
          ? { generales: [caso.texto], deCampo: [] }
          : {
              generales: [],
              deCampo: [{ campo: campoDelError(formulario, caso.campo), texto: caso.texto }],
            }
      expect(mensajesDe(formulario)).toEqual(esperado)
      expect(campo(formulario, "Título").value).toBe("Lo que escribí")
      expect(control).not.toHaveAttribute("aria-busy")
      expect(aviso.error).not.toHaveBeenCalled()
      if (caso.modo === "iniciar") expect(pestana.close).toHaveBeenCalledTimes(1)
    },
  )

  it.each(TODOS)(
    "VIVO-1F22 (v, %s): un rechazo del servidor seguido de un envío que la validación local rechaza deja solo T-01 bajo «Título»",
    async (modo) => {
      const { estado, formulario, boton } = await prepararModo(modo)
      estado.falla = ({ metodo, url }) =>
        (metodo === "POST" && url.pathname.endsWith("/sesiones-en-vivo")) || metodo === "PUT"
          ? errorJson(
              400,
              "VALIDACION",
              "duracionMinutos: La duración debe ser de 15 a 300 minutos",
            )
          : null
      fireEvent.click(within(formulario).getByRole("button", { name: boton }))
      await waitFor(() =>
        expect(mensajesDe(formulario).deCampo).toEqual([
          {
            campo: campoDelError(formulario, "Duración"),
            texto: "La duración debe ser de 15 a 300 minutos",
          },
        ]),
      )
      escribir(formulario, { titulo: "" })
      fireEvent.click(within(formulario).getByRole("button", { name: boton }))
      await reposar()
      expect(mensajesDe(formulario)).toEqual({
        generales: [],
        deCampo: [{ campo: campoDelError(formulario, "Título"), texto: T01 }],
      })
    },
  )
})
