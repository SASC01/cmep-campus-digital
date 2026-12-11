// ENVIVO-01jb (§E10.9, §E10.11): programar una serie de clases en vivo en la página «Clases en vivo», con
// el router real (`rutas`) y el QueryClient de app/providers.tsx: «Repetir» y sus campos (VIVO-1JB-06), la
// línea del conteo y el número en el botón (07), «Programar» con su cuerpo, su aviso y el doble clic (08),
// los errores por campo (09), los VALIDACION fuera de contrato (10) y la red o el servidor (11). Date
// fijo (N-38) en un instante lejos de la medianoche; la zona, la real del proceso.
import { expandirSerie, fechaLocal } from "@campus/shared"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"

import { GENERICOS_DE_SERIES, TEXTOS_SERIES, TRADUCCION_DE_ERRORES_EN_VIVO } from "./data"
import { fechaDeFinVisible, zonaDelNavegador } from "./lib"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

// ---------- El servidor doble de «Clases en vivo» con las series (rutas 1 a 5 de 01b y 22 de 01ja) ----------

type Momento = "proximas" | "pasadas"

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const MAESTRO = { id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }
const ESPERA = { timeout: 5000 }
// Lunes 7 de diciembre de 2026, 10:00 en la hora local (reloj fijo, que avanza con el tiempo real).
const AHORA = new Date(2026, 11, 7, 10, 0)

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

interface SerieDoble {
  id: string
  dias: number[]
  hasta: string
  zona: string
  version: number
}

interface SesionDoble {
  id: string
  titulo: string
  inicio: string
  duracionMinutos: number
  abierta: boolean
  version: number
  serieId?: string
}

const idSesion = (n: number) => `5a5b3c4d-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`
const idSerie = (n: number) => `6a6b3c4d-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`
const enDias = (dias: number, hora = 18) => new Date(2026, 11, 7 + dias, hora, 0).toISOString()
const sesion = (n: number, inicio: string, extra: Partial<SesionDoble> = {}): SesionDoble => ({
  id: idSesion(n),
  titulo: `Clase ${String(n)}`,
  inicio,
  duracionMinutos: 60,
  abierta: false,
  version: 0,
  ...extra,
})

interface Llamada {
  metodo: string
  url: URL
  cuerpo: unknown
}

const crearServidor = () => {
  const estado = {
    proximas: [sesion(1, enDias(0)), sesion(2, enDias(1))],
    pasadas: [sesion(3, enDias(-1), { abierta: true })],
    series: {} as Record<string, SerieDoble>,
    falla: (() => null) as (llamada: Llamada) => Response | Promise<Response> | null,
    inesperadas: [] as string[],
    siguiente: 100,
  }
  const vista = (s: SesionDoble) => {
    const serie = s.serieId === undefined ? undefined : estado.series[s.serieId]
    return {
      id: s.id,
      titulo: s.titulo,
      inicio: s.inicio,
      duracionMinutos: s.duracionMinutos,
      abierta: s.abierta,
      version: s.version,
      puedeGestionar: !s.abierta,
      puedeIniciar: true,
      ...(serie === undefined ? {} : { serie }),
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
        nombre: "Ana López",
        email: "ana@ejemplo.mx",
        rol: "maestro",
        debeCambiarContrasena: false,
        accesoRestringido: false,
      })
    }
    const propia = estado.falla({ metodo, url, cuerpo })
    if (propia !== null) return propia
    if (url.pathname === "/api/clases/impartidas" || url.pathname === "/api/clases/inscritas") {
      return respuestaJson(200, { clases: [], total: 0, siguienteCursor: null })
    }
    const base = `/api/clases/${CLASE_ID}`
    if (url.pathname === base && metodo === "GET") {
      return respuestaJson(200, {
        clase: {
          id: CLASE_ID,
          nombre: "Historia",
          descripcion: null,
          maestro: MAESTRO,
          maestros: [MAESTRO],
          archivadaEn: null,
        },
      })
    }
    if (url.pathname === `${base}/codigo`) return respuestaJson(200, { codigo: "ABCDEFG" })
    if (url.pathname === `${base}/publicaciones` && metodo === "GET") {
      return respuestaJson(200, { publicaciones: [], siguienteCursor: null })
    }
    if (url.pathname === `${base}/sesiones-en-vivo` && metodo === "GET") {
      const momento = url.searchParams.get("momento") as Momento
      return respuestaJson(200, {
        sesiones: estado[momento].map(vista),
        siguienteCursor: null,
        siguienteCursorInicio: null,
      })
    }
    if (url.pathname === `${base}/series-en-vivo` && metodo === "POST") {
      const datos = cuerpo as {
        titulo: string
        duracionMinutos: number
        dias: number[]
        hora: string
        desde: string
        hasta: string
        zona: string
      }
      const inicios = expandirSerie({ ...datos, fechasOcupadas: new Set<string>() })
      estado.siguiente += 1
      const serieId = idSerie(estado.siguiente)
      estado.series[serieId] = {
        id: serieId,
        dias: datos.dias,
        hasta: datos.hasta,
        zona: datos.zona,
        version: 0,
      }
      for (const inicio of inicios) {
        estado.siguiente += 1
        estado.proximas.push(
          sesion(estado.siguiente, inicio.toISOString(), {
            titulo: datos.titulo,
            duracionMinutos: datos.duracionMinutos,
            serieId,
          }),
        )
      }
      estado.proximas.sort((a, b) => a.inicio.localeCompare(b.inicio))
      return respuestaJson(201, { sesionesProgramadas: inicios.length })
    }
    if (url.pathname === `${base}/sesiones-en-vivo` && metodo === "POST") {
      estado.siguiente += 1
      const datos = cuerpo as { titulo: string; inicio: string | null; duracionMinutos: number }
      const nueva = sesion(estado.siguiente, datos.inicio ?? new Date().toISOString(), {
        titulo: datos.titulo,
        duracionMinutos: datos.duracionMinutos,
      })
      estado.proximas.push(nueva)
      return respuestaJson(201, { sesion: vista(nueva) })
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

const listasPedidas = (fetchMock: FetchMock, momento: Momento) =>
  llamadasDe(fetchMock, "GET", `/api/clases/${CLASE_ID}/sesiones-en-vivo`).filter(
    ({ url }) => url.searchParams.get("momento") === momento,
  )
const seriesProgramadas = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "POST", `/api/clases/${CLASE_ID}/series-en-vivo`)
const unaProgramada = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "POST", `/api/clases/${CLASE_ID}/sesiones-en-vivo`)

const EN_VIVO = `/maestro/clases/${CLASE_ID}/en-vivo`

const reposar = (ms = 150) => act(() => new Promise((resolver) => setTimeout(resolver, ms)))

const montar = async () => {
  const servidor = crearServidor()
  const { rutas } = await import("@/app/router")
  const router = createMemoryRouter(rutas, { initialEntries: [EN_VIVO] })
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  )
  await screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)
  await screen.findByRole("heading", { level: 4, name: "Clase 1" }, ESPERA)
  return { ...servidor, router }
}

const formularioDeProgramar = () => {
  const formulario = screen
    .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
    .closest("form")
  if (formulario === null) throw new Error("Precondición: el formulario de programar")
  return formulario
}

const campo = (formulario: HTMLElement, etiqueta: string) =>
  within(formulario).getByLabelText(etiqueta) as HTMLInputElement | HTMLSelectElement
const quizaCampo = (formulario: HTMLElement, etiqueta: string) =>
  within(formulario).queryByLabelText(etiqueta)
const casilla = (formulario: HTMLElement, dia: string) =>
  within(formulario).getByRole("checkbox", { name: dia }) as HTMLInputElement
const cambiar = (formulario: HTMLElement, etiqueta: string, valor: string) => {
  fireEvent.change(campo(formulario, etiqueta), { target: { value: valor } })
}
const elegirRepeticion = (formulario: HTMLElement, valor: "no" | "semana" | "dia") => {
  cambiar(formulario, "Repetir", valor)
}
const marcar = (formulario: HTMLElement, dias: readonly string[]) => {
  for (const dia of dias) fireEvent.click(casilla(formulario, dia))
}
const lineaDelConteo = (formulario: HTMLElement) => {
  const linea = formulario.querySelector<HTMLElement>('[aria-live="polite"]')
  if (linea === null) throw new Error("Precondición: la línea del conteo con aria-live")
  return linea
}
const botonEnviar = (formulario: HTMLElement) => {
  const boton = formulario.querySelector<HTMLButtonElement>('button[type="submit"]')
  if (boton === null) throw new Error("Precondición: el botón de envío")
  return boton
}

// Los mensajes a la vista en un formulario: los MensajeError (role="alert") y los ErrorDeCampo.
const mensajesDe = (formulario: HTMLElement) => ({
  generales: within(formulario)
    .queryAllByRole("alert")
    .map((alerta) => alerta.textContent.replace(/^Error/, "")),
  deCampo: Array.from(formulario.querySelectorAll<HTMLElement>('[id$="-error"]')).map(
    (elemento) => ({ campo: elemento.id, texto: elemento.textContent }),
  ),
})
const idDelErrorDe = (control: Element) => {
  const describe = control.getAttribute("aria-describedby") ?? ""
  return describe.split(" ").find((id) => id.endsWith("-error")) ?? null
}
const fieldsetDeDias = (formulario: HTMLElement) =>
  within(formulario).getByRole("group", { name: "Días" })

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
  abrir = vi.fn(() => null)
  vi.stubGlobal("open", abrir)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

const T01 = "Escribe el título de la clase en vivo"
const RE25 = GENERICOS_DE_SERIES.guardar
const HOY = () => fechaLocal(new Date(), zonaDelNavegador())

// Lunes, miércoles y viernes a las 18:00, del lunes 7 al viernes 18 de diciembre: 6 clases.
const llenarSerieDeSeis = (formulario: HTMLElement) => {
  cambiar(formulario, "Título", "  Repaso final ")
  cambiar(formulario, "Duración", "90")
  elegirRepeticion(formulario, "semana")
  marcar(formulario, ["Lunes", "Miércoles", "Viernes"])
  cambiar(formulario, "Hora", "18:00")
  cambiar(formulario, "Fecha de fin", "2026-12-18")
}

const conteoEsperado = (dias: number[], hora: string, desde: string, hasta: string) => {
  const zona = zonaDelNavegador()
  const inicios = expandirSerie({ dias, hora, desde, hasta, zona, fechasOcupadas: new Set() })
  const primera = inicios.at(0)
  const ultima = inicios.at(-1)
  if (primera === undefined || ultima === undefined) throw new Error("Precondición: inicios")
  return {
    total: inicios.length,
    texto: TEXTOS_SERIES.conteoAlProgramar(
      inicios.length,
      fechaDeFinVisible(fechaLocal(primera, zona)),
      fechaDeFinVisible(fechaLocal(ultima, zona)),
    ),
  }
}

describe("VIVO-1JB-06 · «Repetir» cambia los campos", () => {
  it("VIVO-1JB-06: cada modo pinta sus campos; «Iniciar ahora» solo con «No se repite»; «Título» y «Duración» se conservan; «Fecha de inicio» toma hoy", async () => {
    await montar()
    const formulario = formularioDeProgramar()
    expect((campo(formulario, "Repetir") as HTMLSelectElement).value).toBe("no")
    expect(campo(formulario, "Fecha y hora")).toBeInTheDocument()
    expect(within(formulario).getByRole("button", { name: "Iniciar ahora" })).toBeInTheDocument()
    expect(within(formulario).queryByRole("group", { name: "Días" })).toBeNull()
    cambiar(formulario, "Título", "Lo que escribí")
    cambiar(formulario, "Duración", "90")

    elegirRepeticion(formulario, "semana")
    expect(fieldsetDeDias(formulario)).toBeInTheDocument()
    expect(within(fieldsetDeDias(formulario)).getAllByRole("checkbox")).toHaveLength(7)
    expect(campo(formulario, "Hora")).toHaveAttribute("type", "time")
    expect(campo(formulario, "Fecha de inicio").value).toBe(HOY())
    expect(campo(formulario, "Fecha de inicio").value).toBe("2026-12-07")
    expect(campo(formulario, "Fecha de fin")).toHaveAttribute("type", "date")
    expect(quizaCampo(formulario, "Fecha y hora")).toBeNull()
    expect(within(formulario).queryByRole("button", { name: "Iniciar ahora" })).toBeNull()
    expect(campo(formulario, "Título").value).toBe("Lo que escribí")
    expect(campo(formulario, "Duración").value).toBe("90")

    elegirRepeticion(formulario, "dia")
    expect(within(formulario).queryByRole("group", { name: "Días" })).toBeNull()
    expect(campo(formulario, "Hora")).toBeInTheDocument()
    expect(campo(formulario, "Fecha de inicio").value).toBe("2026-12-07")
    expect(campo(formulario, "Fecha de fin")).toBeInTheDocument()
    expect(within(formulario).queryByRole("button", { name: "Iniciar ahora" })).toBeNull()

    elegirRepeticion(formulario, "no")
    expect(campo(formulario, "Fecha y hora")).toBeInTheDocument()
    expect(quizaCampo(formulario, "Hora")).toBeNull()
    expect(within(formulario).getByRole("button", { name: "Iniciar ahora" })).toBeInTheDocument()
    expect(campo(formulario, "Título").value).toBe("Lo que escribí")
    expect(campo(formulario, "Duración").value).toBe("90")
  })
})

describe("VIVO-1JB-07 · La línea del conteo y el botón", () => {
  it("VIVO-1JB-07 (a): con datos válidos, la línea coincide con expandirSerie y tiene aria-live; el botón dice «Programar 6 clases en vivo» sin aria-label; con un error, la línea se vacía y el botón dice «Programar»", async () => {
    await montar()
    const formulario = formularioDeProgramar()
    elegirRepeticion(formulario, "semana")
    const linea = lineaDelConteo(formulario)
    expect(linea).toHaveAttribute("aria-live", "polite")
    expect(linea.textContent).toBe("")
    expect(within(formulario).getByRole("button", { name: "Programar" })).toBe(
      botonEnviar(formulario),
    )
    llenarSerieDeSeis(formulario)
    const esperado = conteoEsperado([1, 3, 5], "18:00", "2026-12-07", "2026-12-18")
    expect(esperado.total).toBe(6)
    expect(linea.textContent).toBe(esperado.texto)
    const boton = within(formulario).getByRole("button", { name: "Programar 6 clases en vivo" })
    expect(boton).toBe(botonEnviar(formulario))
    expect(boton).not.toHaveAttribute("aria-label")

    cambiar(formulario, "Fecha de fin", "2026-12-01")
    expect(lineaDelConteo(formulario).textContent).toBe("")
    expect(within(formulario).getByRole("button", { name: "Programar" })).toBe(boton)
    cambiar(formulario, "Fecha de fin", "")
    expect(within(formulario).getByRole("button", { name: "Programar" })).toBe(boton)
  })

  it("VIVO-1JB-07 (b): con una sola clase, el texto de una y «Programar 1 clase en vivo»; al volver a «No se repite», «Programar»", async () => {
    await montar()
    const formulario = formularioDeProgramar()
    cambiar(formulario, "Título", "Repaso")
    elegirRepeticion(formulario, "semana")
    marcar(formulario, ["Lunes"])
    cambiar(formulario, "Hora", "18:00")
    cambiar(formulario, "Fecha de fin", "2026-12-07")
    const esperado = conteoEsperado([1], "18:00", "2026-12-07", "2026-12-07")
    expect(esperado.total).toBe(1)
    expect(lineaDelConteo(formulario).textContent).toBe(esperado.texto)
    expect(lineaDelConteo(formulario).textContent).toMatch(/^Se programará 1 clase en vivo: el /)
    const boton = within(formulario).getByRole("button", { name: "Programar 1 clase en vivo" })
    elegirRepeticion(formulario, "no")
    expect(within(formulario).getByRole("button", { name: "Programar" })).toBe(boton)
  })

  it("VIVO-1JB-07 (c): con «Cada día», de lunes a viernes de una semana, 5 clases", async () => {
    await montar()
    const formulario = formularioDeProgramar()
    cambiar(formulario, "Título", "Repaso")
    elegirRepeticion(formulario, "dia")
    cambiar(formulario, "Hora", "18:00")
    cambiar(formulario, "Fecha de fin", "2026-12-13")
    const esperado = conteoEsperado([1, 2, 3, 4, 5], "18:00", "2026-12-07", "2026-12-13")
    expect(lineaDelConteo(formulario).textContent).toBe(esperado.texto)
    expect(
      within(formulario).getByRole("button", { name: "Programar 5 clases en vivo" }),
    ).toBeInTheDocument()
  })
})

describe("VIVO-1JB-08 · «Programar» una serie", () => {
  it("VIVO-1JB-08 (a): un POST con el cuerpo exacto y la zona del navegador; RE-22, los valores iniciales y un GET de «Próximas»", async () => {
    const { fetchMock } = await montar()
    const formulario = formularioDeProgramar()
    llenarSerieDeSeis(formulario)
    const antes = listasPedidas(fetchMock, "proximas").length
    const boton = within(formulario).getByRole("button", { name: "Programar 6 clases en vivo" })
    boton.focus()
    fireEvent.click(boton)
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(TEXTOS_SERIES.programadas(6)))
    expect(aviso.success).toHaveBeenCalledWith("Se programaron 6 clases en vivo.")
    expect(seriesProgramadas(fetchMock).map(({ cuerpo }) => cuerpo)).toEqual([
      {
        titulo: "Repaso final",
        duracionMinutos: 90,
        dias: [1, 3, 5],
        hora: "18:00",
        desde: "2026-12-07",
        hasta: "2026-12-18",
        zona: zonaDelNavegador(),
      },
    ])
    await waitFor(() => expect(listasPedidas(fetchMock, "proximas")).toHaveLength(antes + 1))
    await waitFor(() =>
      expect(screen.getAllByRole("heading", { level: 4, name: "Repaso final" })).toHaveLength(6),
    )
    expect(campo(formulario, "Repetir").value).toBe("no")
    expect(campo(formulario, "Título").value).toBe("")
    expect(campo(formulario, "Duración").value).toBe("60")
    expect(campo(formulario, "Fecha y hora").value).toBe("")
    expect(document.activeElement).toBe(botonEnviar(formulario))
    expect(screen.getAllByText(/^Se repite los lunes, miércoles y viernes hasta el /)).toHaveLength(
      6,
    )
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1JB-08 (b): dos envíos seguidos mandan un solo POST", async () => {
    const { estado, fetchMock } = await montar()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/series-en-vivo") ? retencion.promesa : null
    const formulario = formularioDeProgramar()
    llenarSerieDeSeis(formulario)
    fireEvent.submit(formulario)
    fireEvent.submit(formulario)
    await waitFor(() => expect(seriesProgramadas(fetchMock)).toHaveLength(1))
    await waitFor(() => expect(botonEnviar(formulario)).toHaveAttribute("aria-busy", "true"))
    await reposar()
    expect(seriesProgramadas(fetchMock)).toHaveLength(1)
    retencion.soltar(respuestaJson(201, { sesionesProgramadas: 6 }))
    await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
  })

  it("VIVO-1JB-08 (c): con el POST de la serie en vuelo, cambiar a «No se repite» y pulsar «Programar» no manda ninguna petición más (las dos claves)", async () => {
    const { estado, fetchMock } = await montar()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/series-en-vivo") ? retencion.promesa : null
    const formulario = formularioDeProgramar()
    llenarSerieDeSeis(formulario)
    fireEvent.submit(formulario)
    await waitFor(() => expect(seriesProgramadas(fetchMock)).toHaveLength(1))
    elegirRepeticion(formulario, "no")
    cambiar(formulario, "Fecha y hora", "2026-12-09T17:30")
    const programar = within(formulario).getByRole("button", { name: "Programar" })
    await waitFor(() => expect(programar).toHaveAttribute("aria-busy", "true"))
    fireEvent.submit(formulario)
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    elegirRepeticion(formulario, "dia")
    fireEvent.submit(formulario)
    await reposar()
    expect(seriesProgramadas(fetchMock)).toHaveLength(1)
    expect(unaProgramada(fetchMock)).toHaveLength(0)
    retencion.soltar(respuestaJson(201, { sesionesProgramadas: 6 }))
    await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
  })

  it("VIVO-1JB-08 (d): con el POST de la serie en vuelo y el formulario montado de nuevo, «Programar» con «No se repite» e «Iniciar ahora» no mandan nada (la clave de la serie, leída de la caché)", async () => {
    const { estado, fetchMock, router } = await montar()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/series-en-vivo") ? retencion.promesa : null
    llenarSerieDeSeis(formularioDeProgramar())
    fireEvent.submit(formularioDeProgramar())
    await waitFor(() => expect(seriesProgramadas(fetchMock)).toHaveLength(1))

    await act(() => router.navigate(`/maestro/clases/${CLASE_ID}`))
    await act(() => router.navigate(EN_VIVO))
    await screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)
    const otro = formularioDeProgramar()
    cambiar(otro, "Título", "Una sola")
    cambiar(otro, "Fecha y hora", "2026-12-09T17:30")
    const programar = within(otro).getByRole("button", { name: "Programar" })
    await waitFor(() => expect(programar).toHaveAttribute("aria-busy", "true"))
    fireEvent.submit(otro)
    fireEvent.click(within(otro).getByRole("button", { name: "Iniciar ahora" }))
    await reposar()
    expect(seriesProgramadas(fetchMock)).toHaveLength(1)
    expect(unaProgramada(fetchMock)).toHaveLength(0)
    expect(abrir).not.toHaveBeenCalled()
    retencion.soltar(respuestaJson(201, { sesionesProgramadas: 6 }))
    await waitFor(() => expect(programar).not.toHaveAttribute("aria-busy"))
  })
})

describe("VIVO-1JB-09 · Los errores por campo", () => {
  it("VIVO-1JB-09 (a): la validación local pone cada error bajo su campo y lleva el foco al primero («Título»); sin ninguna petición", async () => {
    const { fetchMock } = await montar()
    const formulario = formularioDeProgramar()
    elegirRepeticion(formulario, "semana")
    cambiar(formulario, "Fecha de inicio", "")
    fireEvent.click(botonEnviar(formulario))
    await reposar()
    const { generales, deCampo } = mensajesDe(formulario)
    expect(generales).toEqual([])
    expect(deCampo).toEqual([
      { campo: idDelErrorDe(campo(formulario, "Título")), texto: T01 },
      { campo: idDelErrorDe(fieldsetDeDias(formulario)), texto: "Elige al menos un día" },
      { campo: idDelErrorDe(campo(formulario, "Hora")), texto: "Elige la hora" },
      {
        campo: idDelErrorDe(campo(formulario, "Fecha de inicio")),
        texto: "Elige la fecha de inicio",
      },
      { campo: idDelErrorDe(campo(formulario, "Fecha de fin")), texto: "Elige la fecha de fin" },
    ])
    expect(document.activeElement).toBe(campo(formulario, "Título"))
    expect(seriesProgramadas(fetchMock)).toHaveLength(0)
  })

  it("VIVO-1JB-09 (b): con el título escrito, el foco va a la primera casilla de «Días»; con los días, a «Hora»", async () => {
    await montar()
    const formulario = formularioDeProgramar()
    cambiar(formulario, "Título", "Repaso")
    elegirRepeticion(formulario, "semana")
    fireEvent.click(botonEnviar(formulario))
    await waitFor(() => expect(document.activeElement).toBe(casilla(formulario, "Lunes")))
    marcar(formulario, ["Martes"])
    fireEvent.click(botonEnviar(formulario))
    await waitFor(() => expect(document.activeElement).toBe(campo(formulario, "Hora")))
    expect(mensajesDe(formulario).deCampo.map(({ texto }) => texto)).toEqual([
      "Elige la hora",
      "Elige la fecha de fin",
    ])
  })

  it("VIVO-1JB-09 (c): un VALIDACION del servidor de un campo pintado va bajo ese campo, con el foco en él", async () => {
    const { estado } = await montar()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/series-en-vivo")
        ? errorJson(
            400,
            "VALIDACION",
            "hasta: No hay ninguna clase en esos días entre las dos fechas",
          )
        : null
    const formulario = formularioDeProgramar()
    llenarSerieDeSeis(formulario)
    fireEvent.click(botonEnviar(formulario))
    await waitFor(() =>
      expect(mensajesDe(formulario)).toEqual({
        generales: [],
        deCampo: [
          {
            campo: idDelErrorDe(campo(formulario, "Fecha de fin")),
            texto: "No hay ninguna clase en esos días entre las dos fechas",
          },
        ],
      }),
    )
    await waitFor(() => expect(document.activeElement).toBe(campo(formulario, "Fecha de fin")))
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

type ModoQueSeRepite = "semana" | "dia"
type CampoPintado = "Título" | "Días" | "Hora" | "Fecha de inicio" | "Fecha de fin"

interface CasoFueraDeContrato {
  nombre: string
  mensaje: string
  campo: CampoPintado | null
  texto: string
  modos: readonly ModoQueSeRepite[]
}

const LOS_DOS: readonly ModoQueSeRepite[] = ["semana", "dia"]
const T37 = TRADUCCION_DE_ERRORES_EN_VIVO.textosPorCampo.claseId ?? "Precondición: T-37"

const CASOS_FUERA_DE_CONTRATO: readonly CasoFueraDeContrato[] = [
  {
    nombre: "(i) cuerpo",
    mensaje: "cuerpo: No es válido",
    campo: null,
    texto: "No es válido",
    modos: LOS_DOS,
  },
  {
    nombre: "(i) zona",
    mensaje: "zona: La zona horaria no es válida",
    campo: null,
    texto: "La zona horaria no es válida",
    modos: LOS_DOS,
  },
  {
    nombre: "(i) claseId",
    mensaje: "claseId: debe ser un identificador válido",
    campo: null,
    texto: T37,
    modos: LOS_DOS,
  },
  { nombre: "(ii) mensaje vacío", mensaje: "", campo: null, texto: RE25, modos: LOS_DOS },
  { nombre: "(ii) solo espacios", mensaje: "   ", campo: null, texto: RE25, modos: LOS_DOS },
  {
    nombre: "(ii) «dias: » con «Días» pintado",
    mensaje: "dias: ",
    campo: "Días",
    texto: RE25,
    modos: ["semana"],
  },
  {
    nombre: "(ii) «hora: » con «Hora» pintado",
    mensaje: "hora: ",
    campo: "Hora",
    texto: RE25,
    modos: LOS_DOS,
  },
  {
    nombre: "(ii) y (iv) «dias: » sin «Días»",
    mensaje: "dias: ",
    campo: null,
    texto: RE25,
    modos: ["dia"],
  },
  {
    nombre: "(iii) dias.0",
    mensaje: "dias.0: Elige al menos un día",
    campo: null,
    texto: "Elige al menos un día",
    modos: LOS_DOS,
  },
  {
    nombre: "(iii) dias.2",
    mensaje: "dias.2: Elige al menos un día",
    campo: null,
    texto: "Elige al menos un día",
    modos: LOS_DOS,
  },
  {
    nombre: "(iii) hasta.fecha",
    mensaje: "hasta.fecha: Elige la fecha de fin",
    campo: null,
    texto: "Elige la fecha de fin",
    modos: LOS_DOS,
  },
  { nombre: "(iii) x.1.y", mensaje: "x.1.y: Algo", campo: null, texto: "Algo", modos: LOS_DOS },
  {
    nombre: "(iv) dias en «Cada día»",
    mensaje: "dias: Elige al menos un día",
    campo: null,
    texto: "Elige al menos un día",
    modos: ["dia"],
  },
  {
    nombre: "(iv) version en «Cada semana» y «Cada día»",
    mensaje: "version: La versión de la serie no es válida",
    campo: null,
    texto: "La versión de la serie no es válida",
    modos: LOS_DOS,
  },
]

const prepararModo = async (modo: ModoQueSeRepite) => {
  const servidor = await montar()
  const formulario = formularioDeProgramar()
  cambiar(formulario, "Título", "Lo que escribí")
  elegirRepeticion(formulario, modo)
  if (modo === "semana") marcar(formulario, ["Lunes", "Miércoles", "Viernes"])
  cambiar(formulario, "Hora", "18:00")
  cambiar(formulario, "Fecha de fin", "2026-12-18")
  const nombre = modo === "semana" ? "Programar 6 clases en vivo" : "Programar 10 clases en vivo"
  const boton = within(formulario).getByRole("button", { name: nombre })
  return { ...servidor, formulario, boton }
}

const controlDe = (formulario: HTMLElement, nombre: CampoPintado) =>
  nombre === "Días" ? fieldsetDeDias(formulario) : campo(formulario, nombre)

const casosPorModo = CASOS_FUERA_DE_CONTRATO.flatMap((caso) =>
  caso.modos.map((modo) => ({ ...caso, modo })),
)

describe("VIVO-1JB-10 · VALIDACION fuera de contrato al programar una serie", () => {
  it.each(casosPorModo)(
    "VIVO-1JB-10 $nombre ($modo): un solo mensaje legible, lo escrito se conserva y el botón sale de la espera",
    async (caso) => {
      const { estado, formulario, boton } = await prepararModo(caso.modo)
      estado.falla = ({ metodo, url }) =>
        metodo === "POST" && url.pathname.endsWith("/series-en-vivo")
          ? errorJson(400, "VALIDACION", caso.mensaje)
          : null
      fireEvent.click(boton)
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
              deCampo: [
                { campo: idDelErrorDe(controlDe(formulario, caso.campo)), texto: caso.texto },
              ],
            }
      expect(mensajesDe(formulario)).toEqual(esperado)
      expect(campo(formulario, "Título").value).toBe("Lo que escribí")
      expect(campo(formulario, "Hora").value).toBe("18:00")
      expect(campo(formulario, "Fecha de fin").value).toBe("2026-12-18")
      expect(campo(formulario, "Repetir").value).toBe(caso.modo)
      if (caso.modo === "semana") expect(casilla(formulario, "Miércoles").checked).toBe(true)
      expect(boton).not.toHaveAttribute("aria-busy")
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("VIVO-1JB-10 (iv) en «No se repite»: «dias: …» y «hora: …» van al MensajeError, nunca a un ErrorDeCampo fantasma", async () => {
    const { estado } = await montar()
    const formulario = formularioDeProgramar()
    cambiar(formulario, "Título", "Lo que escribí")
    cambiar(formulario, "Fecha y hora", "2026-12-09T17:30")
    for (const [mensaje, texto] of [
      ["dias: Elige al menos un día", "Elige al menos un día"],
      ["hora: Elige la hora", "Elige la hora"],
    ] as const) {
      estado.falla = ({ metodo, url }) =>
        metodo === "POST" && url.pathname.endsWith("/sesiones-en-vivo")
          ? errorJson(400, "VALIDACION", mensaje)
          : null
      fireEvent.click(within(formulario).getByRole("button", { name: "Programar" }))
      await waitFor(() =>
        expect(mensajesDe(formulario)).toEqual({ generales: [texto], deCampo: [] }),
      )
      expect(campo(formulario, "Título").value).toBe("Lo que escribí")
    }
  })

  it.each(LOS_DOS)(
    "VIVO-1JB-10 (v, %s): «hora: Elige la hora» del servidor y después «Título» vacío dejan solo el error de «Título»",
    async (modo) => {
      const { estado, formulario, boton } = await prepararModo(modo)
      estado.falla = ({ metodo, url }) =>
        metodo === "POST" && url.pathname.endsWith("/series-en-vivo")
          ? errorJson(400, "VALIDACION", "hora: Elige la hora")
          : null
      fireEvent.click(boton)
      await waitFor(() =>
        expect(mensajesDe(formulario).deCampo).toEqual([
          { campo: idDelErrorDe(campo(formulario, "Hora")), texto: "Elige la hora" },
        ]),
      )
      cambiar(formulario, "Título", "")
      fireEvent.click(boton)
      await reposar()
      expect(mensajesDe(formulario)).toEqual({
        generales: [],
        deCampo: [{ campo: idDelErrorDe(campo(formulario, "Título")), texto: T01 }],
      })
    },
  )
})

describe("VIVO-1JB-11 · La red o el servidor al programar una serie", () => {
  it.each([
    ["sin red", () => sinRed()],
    ["un 500", () => Promise.resolve(errorJson(500, "ERROR_INTERNO", "Algo falló"))],
  ])(
    "VIVO-1JB-11 (%s): RE-25 en el formulario, lo escrito se conserva, el botón sale de la espera y las listas se piden otra vez",
    async (_nombre, respuesta) => {
      const { estado, fetchMock } = await montar()
      estado.falla = ({ metodo, url }) =>
        metodo === "POST" && url.pathname.endsWith("/series-en-vivo") ? respuesta() : null
      const formulario = formularioDeProgramar()
      llenarSerieDeSeis(formulario)
      const antes = {
        proximas: listasPedidas(fetchMock, "proximas").length,
        pasadas: listasPedidas(fetchMock, "pasadas").length,
      }
      const boton = within(formulario).getByRole("button", { name: "Programar 6 clases en vivo" })
      fireEvent.click(boton)
      await waitFor(() =>
        expect(mensajesDe(formulario)).toEqual({ generales: [RE25], deCampo: [] }),
      )
      expect(RE25).toBe("No pudimos guardar las clases en vivo. Inténtalo de nuevo.")
      await waitFor(() =>
        expect(listasPedidas(fetchMock, "proximas")).toHaveLength(antes.proximas + 1),
      )
      await reposar()
      expect(listasPedidas(fetchMock, "proximas")).toHaveLength(antes.proximas + 1)
      expect(listasPedidas(fetchMock, "pasadas")).toHaveLength(antes.pasadas + 1)
      expect(campo(formulario, "Título").value).toBe("  Repaso final ")
      expect(campo(formulario, "Hora").value).toBe("18:00")
      expect(casilla(formulario, "Viernes").checked).toBe(true)
      expect(boton).not.toHaveAttribute("aria-busy")
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )
})

// ---------- VIVO-1JB-21: el error que llega después de cambiar «Repetir» (T-55, M-14 y M-15) ----------

type VistaAlProgramar = "no" | ModoQueSeRepite

// Envía en `enviada` con el POST retenido, cambia «Repetir» a `vista` con la petición en vuelo y suelta
// la respuesta.
const enviarYCambiarDeVista = async (
  enviada: ModoQueSeRepite,
  vista: VistaAlProgramar,
  respuesta: () => Response | Promise<Response>,
) => {
  const preparado = await prepararModo(enviada)
  const { estado, fetchMock, formulario, boton } = preparado
  const retencion = retenida()
  estado.falla = ({ metodo, url }) =>
    metodo === "POST" && url.pathname.endsWith("/series-en-vivo") ? retencion.promesa : null
  fireEvent.click(boton)
  await waitFor(() => expect(seriesProgramadas(fetchMock)).toHaveLength(1))
  elegirRepeticion(formulario, vista)
  await waitFor(() => expect(botonEnviar(formulario)).toHaveAttribute("aria-busy", "true"))
  const repetir = campo(formulario, "Repetir")
  repetir.focus()
  retencion.soltar(respuesta())
  await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
  await reposar()
  return { ...preparado, repetir }
}

const CASOS_DE_LA_VISTA_AL_PROGRAMAR: readonly {
  nombre: string
  enviada: ModoQueSeRepite
  vista: VistaAlProgramar
  mensaje: string
  texto: string
  campo: "Título" | "Duración" | null
}[] = [
  {
    nombre: "(a) dias",
    enviada: "semana",
    vista: "no",
    mensaje: "dias: Elige al menos un día",
    texto: "Elige al menos un día",
    campo: null,
  },
  {
    nombre: "(a) hora",
    enviada: "semana",
    vista: "no",
    mensaje: "hora: Elige la hora",
    texto: "Elige la hora",
    campo: null,
  },
  {
    nombre: "(a) desde",
    enviada: "semana",
    vista: "no",
    mensaje: "desde: La fecha de inicio no puede ser anterior a hoy",
    texto: "La fecha de inicio no puede ser anterior a hoy",
    campo: null,
  },
  {
    nombre: "(a) hasta",
    enviada: "semana",
    vista: "no",
    mensaje: "hasta: Elige la fecha de fin",
    texto: "Elige la fecha de fin",
    campo: null,
  },
  {
    nombre: "(a) titulo",
    enviada: "semana",
    vista: "no",
    mensaje: "titulo: Escribe un título más corto",
    texto: "Escribe un título más corto",
    campo: "Título",
  },
  {
    nombre: "(a) duracionMinutos",
    enviada: "semana",
    vista: "no",
    mensaje: "duracionMinutos: Elige una duración válida",
    texto: "Elige una duración válida",
    campo: "Duración",
  },
  {
    nombre: "(a) dias en «Cada día»",
    enviada: "semana",
    vista: "dia",
    mensaje: "dias: Elige al menos un día",
    texto: "Elige al menos un día",
    campo: null,
  },
  {
    nombre: "(a) titulo en «Cada día»",
    enviada: "semana",
    vista: "dia",
    mensaje: "titulo: Escribe un título más corto",
    texto: "Escribe un título más corto",
    campo: "Título",
  },
  {
    nombre: "(a2) dias",
    enviada: "dia",
    vista: "semana",
    mensaje: "dias: Elige al menos un día",
    texto: "Elige al menos un día",
    campo: null,
  },
  {
    nombre: "(a2) titulo",
    enviada: "dia",
    vista: "semana",
    mensaje: "titulo: Escribe un título más corto",
    texto: "Escribe un título más corto",
    campo: "Título",
  },
]

describe("VIVO-1JB-21 · El error que llega después de cambiar «Repetir» (T-55)", () => {
  it.each(CASOS_DE_LA_VISTA_AL_PROGRAMAR)(
    "VIVO-1JB-21 $nombre: enviado en «$enviada» y visto en «$vista», un solo mensaje donde la vista lo pinta, lo escrito se conserva y el botón sale de la espera",
    async (caso) => {
      const { formulario, repetir } = await enviarYCambiarDeVista(caso.enviada, caso.vista, () =>
        errorJson(400, "VALIDACION", caso.mensaje),
      )
      expect(campo(formulario, "Repetir").value).toBe(caso.vista)
      if (caso.campo === null) {
        expect(mensajesDe(formulario)).toEqual({ generales: [caso.texto], deCampo: [] })
        expect(document.activeElement).toBe(repetir)
      } else {
        const control = campo(formulario, caso.campo)
        expect(mensajesDe(formulario)).toEqual({
          generales: [],
          deCampo: [{ campo: idDelErrorDe(control), texto: caso.texto }],
        })
        expect(document.activeElement).toBe(control)
      }
      if (caso.vista === "semana") {
        for (const dia of within(fieldsetDeDias(formulario)).getAllByRole("checkbox")) {
          expect(dia).not.toHaveAttribute("aria-invalid", "true")
        }
        expect(fieldsetDeDias(formulario)).not.toHaveAttribute("aria-invalid", "true")
      }
      expect(campo(formulario, "Título").value).toBe("Lo que escribí")
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("VIVO-1JB-21 (a) 500: enviado en «Cada semana» y visto en «No se repite», RE-25 en el formulario", async () => {
    const { formulario } = await enviarYCambiarDeVista("semana", "no", () =>
      errorJson(500, "ERROR_INTERNO", "Algo falló"),
    )
    expect(mensajesDe(formulario)).toEqual({ generales: [RE25], deCampo: [] })
    expect(campo(formulario, "Título").value).toBe("Lo que escribí")
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1JB-21 (e) control al programar: sin cambiar de vista, «dias» en «Cada semana» va bajo «Días» como hoy", async () => {
    const { formulario } = await enviarYCambiarDeVista("semana", "semana", () =>
      errorJson(400, "VALIDACION", "dias: Elige al menos un día"),
    )
    expect(mensajesDe(formulario)).toEqual({
      generales: [],
      deCampo: [
        { campo: idDelErrorDe(fieldsetDeDias(formulario)), texto: "Elige al menos un día" },
      ],
    })
  })

  it("VIVO-1JB-21 (b): enviado en «No se repite» y visto en «Cada semana», «inicio» va al MensajeError sin la ruta", async () => {
    const { estado, fetchMock } = await montar()
    const formulario = formularioDeProgramar()
    cambiar(formulario, "Título", "Lo que escribí")
    cambiar(formulario, "Fecha y hora", "2026-12-09T17:30")
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/sesiones-en-vivo") ? retencion.promesa : null
    fireEvent.click(within(formulario).getByRole("button", { name: "Programar" }))
    await waitFor(() => expect(unaProgramada(fetchMock)).toHaveLength(1))
    elegirRepeticion(formulario, "semana")
    retencion.soltar(errorJson(400, "VALIDACION", "inicio: La fecha ya pasó"))
    await waitFor(() =>
      expect(mensajesDe(formulario)).toEqual({ generales: ["La fecha ya pasó"], deCampo: [] }),
    )
    await reposar()
    expect(mensajesDe(formulario)).toEqual({ generales: ["La fecha ya pasó"], deCampo: [] })
    expect(campo(formulario, "Repetir").value).toBe("semana")
    expect(campo(formulario, "Título").value).toBe("Lo que escribí")
    expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy")
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("VIVO-1JB-21 (b2) · «Iniciar ahora» y «Repetir» (M-15)", () => {
  const URL_DEL_AULA = "https://aula.ejemplo.mx/firmada"
  let pestana: {
    opener: unknown
    location: { replace: ReturnType<typeof vi.fn> }
    close: ReturnType<typeof vi.fn>
  }

  beforeEach(() => {
    pestana = { opener: { soyLaPlataforma: true }, location: { replace: vi.fn() }, close: vi.fn() }
    abrir = vi.fn(() => pestana)
    vi.stubGlobal("open", abrir)
  })

  const iniciarYCambiar = async (respuesta: () => Response | Promise<Response>) => {
    const servidor = await montar()
    const { estado, fetchMock } = servidor
    const formulario = formularioDeProgramar()
    cambiar(formulario, "Título", "Lo que escribí")
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/sesiones-en-vivo") ? retencion.promesa : null
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await waitFor(() => expect(unaProgramada(fetchMock)).toHaveLength(1))
    elegirRepeticion(formulario, "semana")
    retencion.soltar(respuesta())
    await reposar(300)
    return { ...servidor, formulario }
  }

  it("VIVO-1JB-21 (b2) inicio: «inicio» va al MensajeError sin ErrorDeCampo, la pestaña se cierra y ningún aviso", async () => {
    const { formulario } = await iniciarYCambiar(() =>
      errorJson(400, "VALIDACION", "inicio: La fecha ya pasó"),
    )
    expect(mensajesDe(formulario)).toEqual({ generales: ["La fecha ya pasó"], deCampo: [] })
    expect(pestana.close).toHaveBeenCalledTimes(1)
    expect(aviso.error).not.toHaveBeenCalled()
    expect(aviso).not.toHaveBeenCalled()
    expect(campo(formulario, "Repetir").value).toBe("semana")
    expect(campo(formulario, "Título").value).toBe("Lo que escribí")
  })

  it("VIVO-1JB-21 (b2) titulo: «titulo» va bajo «Título», con el foco en él, y la pestaña se cierra", async () => {
    const { formulario } = await iniciarYCambiar(() =>
      errorJson(400, "VALIDACION", "titulo: Escribe un título más corto"),
    )
    const titulo = campo(formulario, "Título")
    expect(mensajesDe(formulario)).toEqual({
      generales: [],
      deCampo: [{ campo: idDelErrorDe(titulo), texto: "Escribe un título más corto" }],
    })
    expect(document.activeElement).toBe(titulo)
    expect(pestana.close).toHaveBeenCalledTimes(1)
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1JB-21 (b2) con éxito: lo escrito en «Cada semana» no vuelve; al crearse la sesión, la serie está en sus valores iniciales", async () => {
    const { estado, fetchMock } = await montar()
    const formulario = formularioDeProgramar()
    cambiar(formulario, "Título", "Ahora mismo")
    elegirRepeticion(formulario, "semana")
    marcar(formulario, ["Lunes", "Miércoles"])
    cambiar(formulario, "Hora", "18:00")
    cambiar(formulario, "Fecha de fin", "2026-12-18")
    elegirRepeticion(formulario, "no")
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/entrada")
        ? respuestaJson(200, { url: URL_DEL_AULA })
        : null
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await waitFor(() => expect(pestana.location.replace).toHaveBeenCalledWith(URL_DEL_AULA))
    expect(unaProgramada(fetchMock)).toHaveLength(1)
    await reposar()
    elegirRepeticion(formulario, "semana")
    expect(casilla(formulario, "Lunes").checked).toBe(false)
    expect(casilla(formulario, "Miércoles").checked).toBe(false)
    expect(campo(formulario, "Hora").value).toBe("")
    expect(campo(formulario, "Fecha de fin").value).toBe("")
    expect(campo(formulario, "Fecha de inicio").value).toBe(HOY())
    expect(campo(formulario, "Título").value).toBe("")
    expect(pestana.close).not.toHaveBeenCalled()
    expect(aviso.error).not.toHaveBeenCalled()
  })
})
