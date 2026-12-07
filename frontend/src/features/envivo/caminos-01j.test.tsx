// ENVIVO-01jb (§E10.11, VIVO-1JB-20): las frases de recuperación de las series en la página «Clases en
// vivo», por cada camino con que la persona puede cumplirlas, con el router real (`rutas`) y el
// QueryClient de app/providers.tsx (staleTime de 30 s y un reintento): RE-25 al programar una serie y al
// guardar «Esta y las siguientes», RE-26 al cancelarla, RE-20 (SERIE_MODIFICADA), T-39 tras ella, y T-18
// con dos páginas. Date fijo (N-38); la zona, la real del proceso.
import { expandirSerie, fechaLocal } from "@campus/shared"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"

import { GENERICOS_DE_SERIES, TEXTOS_EN_VIVO, TEXTOS_SERIES } from "./data"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

// ---------- El servidor doble de dos clases, con las series (rutas 1 a 5 de 01b y 22 a 24 de 01ja) ----------

type Momento = "proximas" | "pasadas"

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const OTRA_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d02"
const MAESTRO = { id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }
const ESPERA = { timeout: 5000 }
// Lunes 7 de diciembre de 2026, 10:00 en la hora local (reloj fijo, que avanza con el tiempo real).
const AHORA = new Date(2026, 11, 7, 10, 0)

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const errorJson = (estado: number, codigo: string, mensaje = "Texto del servidor") =>
  respuestaJson(estado, { error: { codigo, mensaje } })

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

interface DeLaClase {
  nombre: string
  proximas: SesionDoble[]
  pasadas: SesionDoble[]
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

const S1 = idSerie(1)

interface Llamada {
  metodo: string
  url: URL
  cuerpo: unknown
}

const ordenar = (filas: SesionDoble[]) => filas.sort((a, b) => a.inicio.localeCompare(b.inicio))

const crearServidor = () => {
  const estado = {
    clases: {
      // Una serie de America/Mexico_City los lunes a las 00:30 (06:30 UTC), del 14 al 28 de diciembre.
      [CLASE_ID]: {
        nombre: "Historia",
        proximas: [
          sesion(1, enDias(0)),
          sesion(14, "2026-12-14T06:30:00.000Z", { titulo: "Álgebra 14", serieId: S1 }),
          sesion(21, "2026-12-21T06:30:00.000Z", { titulo: "Álgebra 21", serieId: S1 }),
          sesion(28, "2026-12-28T06:30:00.000Z", { titulo: "Álgebra 28", serieId: S1 }),
          sesion(9, new Date(2027, 0, 4, 18, 0).toISOString()),
        ],
        pasadas: [sesion(3, enDias(-1), { abierta: true })],
      },
      [OTRA_ID]: {
        nombre: "Química",
        proximas: [sesion(11, enDias(2), { titulo: "Química en vivo" })],
        pasadas: [],
      },
    } as Record<string, DeLaClase>,
    series: {
      [S1]: { id: S1, dias: [1], hasta: "2026-12-28", zona: "America/Mexico_City", version: 0 },
    } as Record<string, SerieDoble>,
    falla: (() => null) as (llamada: Llamada) => Response | Promise<Response> | null,
    // La próxima escritura de una serie se hace en el servidor y su respuesta se pierde (un 500).
    perderLaRespuesta: false,
    siguiente: 100,
  }
  const vista = (s: SesionDoble) => {
    const serie = s.serieId === undefined ? undefined : estado.series[s.serieId]
    return {
      ...s,
      serieId: undefined,
      puedeGestionar: !s.abierta,
      puedeIniciar: true,
      ...(serie === undefined ? {} : { serie: { ...serie } }),
    }
  }
  const respuestaPerdida = (cuerpo: unknown, estadoHttp: number) => {
    if (!estado.perderLaRespuesta) return respuestaJson(estadoHttp, cuerpo)
    estado.perderLaRespuesta = false
    return errorJson(500, "ERROR_INTERNO")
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
    const deLaClase = /^\/api\/clases\/([^/]+)(\/.*)?$/.exec(url.pathname)
    const claseId = deLaClase?.[1] ?? ""
    const clase = estado.clases[claseId]
    if (deLaClase === null || clase === undefined) return errorJson(500, "ERROR_INTERNO")
    const resto = deLaClase[2] ?? ""
    if (resto === "" && metodo === "GET") {
      return respuestaJson(200, {
        clase: {
          id: claseId,
          nombre: clase.nombre,
          descripcion: null,
          maestro: MAESTRO,
          maestros: [MAESTRO],
          archivadaEn: null,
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
      const ultima = pagina.at(-1)
      const hay = filas.length > inicio + limite && ultima !== undefined
      return respuestaJson(200, {
        sesiones: pagina.map(vista),
        siguienteCursor: hay ? ultima.id : null,
        siguienteCursorInicio: hay ? ultima.inicio : null,
      })
    }
    if (resto === "/series-en-vivo" && metodo === "POST") {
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
      for (const instante of inicios) {
        estado.siguiente += 1
        clase.proximas.push(
          sesion(estado.siguiente, instante.toISOString(), { titulo: datos.titulo, serieId }),
        )
      }
      ordenar(clase.proximas)
      return respuestaPerdida({ sesionesProgramadas: inicios.length }, 201)
    }
    const deLaSesion = /^\/sesiones-en-vivo\/([^/]+)\/siguientes$/.exec(resto)
    if (deLaSesion !== null) {
      const ancla = clase.proximas.find((s) => s.id === deLaSesion[1])
      if (ancla === undefined) return errorJson(404, "SESION_NO_ENCONTRADA")
      const serie = ancla.serieId === undefined ? undefined : estado.series[ancla.serieId]
      if (serie === undefined) return errorJson(409, "SESION_SIN_SERIE")
      const cola = clase.proximas.filter(
        (s) => s.serieId === ancla.serieId && s.inicio >= ancla.inicio && !s.abierta,
      )
      if (metodo === "DELETE") {
        clase.proximas = clase.proximas.filter((s) => !cola.includes(s))
        return respuestaPerdida({ sesionesCanceladas: cola.length, sesionesConservadas: 0 }, 200)
      }
      const datos = cuerpo as {
        titulo: string
        duracionMinutos: number
        dias: number[]
        hora: string
        hasta: string
        version: number
      }
      if (datos.version !== serie.version) return errorJson(409, "SERIE_MODIFICADA")
      const inicios = expandirSerie({
        dias: datos.dias,
        hora: datos.hora,
        desde: fechaLocal(new Date(ancla.inicio), serie.zona),
        hasta: datos.hasta,
        zona: serie.zona,
        fechasOcupadas: new Set<string>(),
      })
      clase.proximas = clase.proximas.filter((s) => !cola.includes(s))
      for (const instante of inicios) {
        estado.siguiente += 1
        clase.proximas.push(
          sesion(estado.siguiente, instante.toISOString(), {
            titulo: datos.titulo,
            serieId: serie.id,
          }),
        )
      }
      ordenar(clase.proximas)
      serie.dias = datos.dias
      serie.hasta = datos.hasta
      serie.version += 1
      return respuestaPerdida({ sesionesProgramadas: inicios.length, sesionesConservadas: 0 }, 200)
    }
    return errorJson(500, "ERROR_INTERNO", "no esperada")
  })
  vi.stubGlobal("fetch", fetchMock)
  return { estado, fetchMock }
}

type Servidor = ReturnType<typeof crearServidor>
type FetchMock = Servidor["fetchMock"]
type Estado = Servidor["estado"]

const claseDe = (estado: Estado) => {
  const clase = estado.clases[CLASE_ID]
  if (clase === undefined) throw new Error("Precondición: la clase")
  return clase
}

const llamadasDe = (fetchMock: FetchMock, metodo: string, final: string) =>
  fetchMock.mock.calls
    .filter(([, init]) => (init?.method ?? "GET") === metodo)
    .map(([entrada, init]) => ({
      url: new URL(String(entrada), "http://x"),
      cuerpo: typeof init?.body === "string" ? (JSON.parse(init.body) as unknown) : undefined,
    }))
    .filter(({ url }) => url.pathname.endsWith(final))

const primerasDeProximas = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "GET", `/api/clases/${CLASE_ID}/sesiones-en-vivo`).filter(
    ({ url }) => url.searchParams.get("momento") === "proximas" && !url.searchParams.has("cursor"),
  )
const seriesPedidas = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "POST", `/api/clases/${CLASE_ID}/series-en-vivo`)
const siguientesPedidas = (fetchMock: FetchMock, metodo: "PUT" | "DELETE") =>
  llamadasDe(fetchMock, metodo, "/siguientes")

const EN_VIVO = (claseId = CLASE_ID) => `/maestro/clases/${claseId}/en-vivo`
const AVISOS = `/maestro/clases/${CLASE_ID}`

const reposar = (ms = 150) => act(() => new Promise((resolver) => setTimeout(resolver, ms)))

const esperarPagina = () =>
  screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)

// La página empieza con «Avisos» detrás en el historial, para el camino (h2).
const montar = async (preparar?: (estado: Estado) => void) => {
  const servidor = crearServidor()
  preparar?.(servidor.estado)
  const { rutas } = await import("@/app/router")
  const router = createMemoryRouter(rutas, { initialEntries: [AVISOS, EN_VIVO()] })
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  )
  await esperarPagina()
  await screen.findByRole("heading", { level: 4, name: "Álgebra 21" }, ESPERA)
  return { ...servidor, router }
}

type Router = Awaited<ReturnType<typeof montar>>["router"]
type Camino = "avisos" | "otra-clase" | "h1" | "h2"
const CAMINOS: readonly Camino[] = ["avisos", "otra-clase", "h1", "h2"]

const enlaceEnVivo = () => screen.getByRole("link", { name: "Clases en vivo" })
const enlaceAvisos = () =>
  within(screen.getByRole("list", { name: "Secciones de la clase" })).getByRole("link", {
    name: "Avisos",
  })

// Los caminos que salen de la página y vuelven antes de los 30 s: «Avisos» y de regreso, «Clases en
// vivo» de otra clase y de regreso, (h1) «Avisos» con su enlace y atrás, y (h2) atrás y adelante.
const recorrer = async (camino: Camino, router: Router) => {
  if (camino === "avisos") {
    await act(() => router.navigate(AVISOS))
    await screen.findByRole("list", { name: "Secciones de la clase" }, ESPERA)
    await waitFor(() =>
      expect(screen.queryByRole("heading", { level: 2, name: "Clases en vivo" })).toBeNull(),
    )
    await act(() => router.navigate(EN_VIVO()))
    await esperarPagina()
    return
  }
  if (camino === "otra-clase") {
    await act(() => router.navigate(EN_VIVO(OTRA_ID)))
    await screen.findByRole("heading", { level: 4, name: "Química en vivo" }, ESPERA)
    await act(() => router.navigate(EN_VIVO()))
    await esperarPagina()
    return
  }
  if (camino === "h1") {
    fireEvent.click(enlaceAvisos())
    await waitFor(() => expect(router.state.location.pathname).toBe(AVISOS))
    await act(() => router.navigate(-1))
    await waitFor(() => expect(router.state.location.pathname).toBe(EN_VIVO()))
    await esperarPagina()
    return
  }
  await act(() => router.navigate(-1))
  await waitFor(() => expect(router.state.location.pathname).toBe(AVISOS))
  await act(() => router.navigate(1))
  await waitFor(() => expect(router.state.location.pathname).toBe(EN_VIVO()))
  await esperarPagina()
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
const cambiar = (formulario: HTMLElement, etiqueta: string, valor: string) => {
  fireEvent.change(campo(formulario, etiqueta), { target: { value: valor } })
}
const casilla = (formulario: HTMLElement, dia: string) =>
  within(formulario).getByRole("checkbox", { name: dia }) as HTMLInputElement
const filaPorId = (id: string) => document.querySelector<HTMLElement>(`[data-sesion-id="${id}"]`)
const laFila = (id: string) => {
  const fila = filaPorId(id)
  if (fila === null) throw new Error(`Precondición: la fila ${id}`)
  return fila
}
const mensajesGenerales = (contenedor: HTMLElement) =>
  within(contenedor)
    .queryAllByRole("alert")
    .map((alerta) => alerta.textContent.replace(/^Error/, ""))

// Lunes a las 18:00 del 7 al 14 de diciembre: 2 clases.
const llenarSerie = (formulario: HTMLElement) => {
  cambiar(formulario, "Título", "Serie nueva")
  cambiar(formulario, "Repetir", "semana")
  fireEvent.click(casilla(formulario, "Lunes"))
  cambiar(formulario, "Hora", "18:00")
  cambiar(formulario, "Fecha de fin", "2026-12-14")
}

const abrirLaCola = (titulo = "Álgebra 21") => {
  const fila = laFila(idSesion(21))
  fireEvent.click(within(fila).getByRole("button", { name: `Editar ${titulo}` }))
  const formulario = fila.querySelector("form")
  if (formulario === null) throw new Error("Precondición: el formulario de la fila")
  const radio = within(formulario).getByRole("radio", { name: "Esta y las siguientes" })
  radio.focus()
  fireEvent.click(radio)
  return formulario
}

const abrirLaCancelacionDeLaCola = () => {
  const fila = laFila(idSesion(21))
  fireEvent.click(within(fila).getByRole("button", { name: "Cancelar clase Álgebra 21" }))
  fireEvent.click(within(fila).getByRole("radio", { name: "Esta y las siguientes" }))
  return within(fila).getByRole("button", { name: "Sí, cancelar clases" })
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
  vi.stubGlobal(
    "open",
    vi.fn(() => null),
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

const RE20 = TEXTOS_SERIES.serieModificada
const RE25 = GENERICOS_DE_SERIES.guardar
const RE26 = GENERICOS_DE_SERIES.cancelar
const T39 = TEXTOS_EN_VIVO.recargaTrasConflictoFallida

describe("VIVO-1JB-20 (1) · RE-25 al programar una serie", () => {
  it("VIVO-1JB-20 (1a): repetir «Programar» manda otro POST y, con éxito, RE-25 desaparece", async () => {
    const { estado, fetchMock } = await montar()
    let falla = true
    estado.falla = ({ metodo, url }) =>
      falla && metodo === "POST" && url.pathname.endsWith("/series-en-vivo")
        ? errorJson(500, "ERROR_INTERNO")
        : null
    const formulario = formularioDeProgramar()
    llenarSerie(formulario)
    const boton = within(formulario).getByRole("button", { name: "Programar 2 clases en vivo" })
    fireEvent.click(boton)
    await waitFor(() => expect(mensajesGenerales(formulario)).toEqual([RE25]))
    falla = false
    fireEvent.click(boton)
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(TEXTOS_SERIES.programadas(2)))
    expect(seriesPedidas(fetchMock)).toHaveLength(2)
    expect(mensajesGenerales(formulario)).toEqual([])
  })

  it("VIVO-1JB-20 (1, pulsar): el texto no nombra una sección; pulsar «Clases en vivo» estando en la página no lo quita (sigue hasta el siguiente envío)", async () => {
    const { estado } = await montar()
    estado.perderLaRespuesta = true
    const formulario = formularioDeProgramar()
    llenarSerie(formulario)
    fireEvent.click(within(formulario).getByRole("button", { name: "Programar 2 clases en vivo" }))
    await waitFor(() => expect(mensajesGenerales(formulario)).toEqual([RE25]))
    fireEvent.click(enlaceEnVivo())
    await reposar(300)
    expect(mensajesGenerales(formularioDeProgramar())).toEqual([RE25])
    expect(campo(formularioDeProgramar(), "Título").value).toBe("Serie nueva")
  })

  it.each(CAMINOS)(
    "VIVO-1JB-20 (1, %s): el formulario vuelve vacío y sin RE-25, y «Próximas», pedida otra vez tras el fallo, muestra la serie que sí se creó",
    async (camino) => {
      const { estado, fetchMock, router } = await montar()
      estado.perderLaRespuesta = true
      const formulario = formularioDeProgramar()
      llenarSerie(formulario)
      const antes = primerasDeProximas(fetchMock).length
      fireEvent.click(
        within(formulario).getByRole("button", { name: "Programar 2 clases en vivo" }),
      )
      await waitFor(() => expect(mensajesGenerales(formulario)).toEqual([RE25]))
      await waitFor(() => expect(primerasDeProximas(fetchMock).length).toBe(antes + 1))
      await recorrer(camino, router)
      const otro = formularioDeProgramar()
      expect(mensajesGenerales(otro)).toEqual([])
      expect(campo(otro, "Título").value).toBe("")
      expect(campo(otro, "Repetir").value).toBe("no")
      await waitFor(() =>
        expect(screen.getAllByRole("heading", { level: 4, name: "Serie nueva" })).toHaveLength(2),
      )
      expect(screen.queryByText(RE25)).toBeNull()
    },
  )
})

describe("VIVO-1JB-20 (2) · RE-25 al guardar «Esta y las siguientes»", () => {
  it("VIVO-1JB-20 (2a): repetir «Guardar cambios» manda otro PUT", async () => {
    const { estado, fetchMock } = await montar()
    let falla = true
    estado.falla = ({ metodo, url }) =>
      falla && metodo === "PUT" && url.pathname.endsWith("/siguientes")
        ? errorJson(500, "ERROR_INTERNO")
        : null
    const formulario = abrirLaCola()
    const boton = within(formulario).getByRole("button", { name: "Guardar cambios" })
    fireEvent.click(boton)
    await waitFor(() => expect(mensajesGenerales(formulario)).toEqual([RE25]))
    falla = false
    fireEvent.click(boton)
    await waitFor(() =>
      expect(aviso.success).toHaveBeenCalledWith("Cambios guardados en 2 clases en vivo."),
    )
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(2)
    await waitFor(() => expect(filaPorId(idSesion(21))).toBeNull())
  })

  it("VIVO-1JB-20 (2c): con la cola sí guardada y la respuesta perdida, la recarga quita la fila del ancla (con su formulario) y no hace falta repetir", async () => {
    const { estado, fetchMock } = await montar()
    estado.perderLaRespuesta = true
    const formulario = abrirLaCola()
    const antes = primerasDeProximas(fetchMock).length
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(primerasDeProximas(fetchMock).length).toBe(antes + 1))
    await waitFor(() => expect(filaPorId(idSesion(21))).toBeNull())
    expect(screen.getAllByRole("heading", { level: 4, name: "Álgebra 21" })).toHaveLength(2)
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
    expect(screen.queryByText(RE25)).toBeNull()
  })

  it.each(CAMINOS)(
    "VIVO-1JB-20 (2, %s): la lista se pidió otra vez tras el fallo y, al volver, el formulario no está",
    async (camino) => {
      const { estado, fetchMock, router } = await montar()
      estado.falla = ({ metodo, url }) =>
        metodo === "PUT" && url.pathname.endsWith("/siguientes")
          ? errorJson(500, "ERROR_INTERNO")
          : null
      const formulario = abrirLaCola()
      const antes = primerasDeProximas(fetchMock).length
      fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      await waitFor(() => expect(mensajesGenerales(formulario)).toEqual([RE25]))
      await waitFor(() => expect(primerasDeProximas(fetchMock).length).toBe(antes + 1))
      await recorrer(camino, router)
      await waitFor(() => expect(filaPorId(idSesion(21))).not.toBeNull())
      expect(laFila(idSesion(21)).querySelector("form")).toBeNull()
      expect(screen.queryByText(RE25)).toBeNull()
    },
  )

  it.each(CAMINOS)(
    "VIVO-1JB-20 (2, %s, la cola sí se guardó): al volver, la fila del ancla ya no está",
    async (camino) => {
      const { estado, router } = await montar()
      estado.perderLaRespuesta = true
      const formulario = abrirLaCola()
      fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      await waitFor(() => expect(filaPorId(idSesion(21))).toBeNull())
      await recorrer(camino, router)
      await screen.findAllByRole("heading", { level: 4, name: "Álgebra 21" }, ESPERA)
      expect(filaPorId(idSesion(21))).toBeNull()
      expect(screen.queryByText(RE25)).toBeNull()
    },
  )
})

describe("VIVO-1JB-20 (3) · RE-26 al cancelar «Esta y las siguientes»", () => {
  it("VIVO-1JB-20 (3a): repetir «Sí, cancelar clases» manda otro DELETE", async () => {
    const { estado, fetchMock } = await montar()
    let falla = true
    estado.falla = ({ metodo, url }) =>
      falla && metodo === "DELETE" && url.pathname.endsWith("/siguientes")
        ? errorJson(500, "ERROR_INTERNO")
        : null
    const boton = abrirLaCancelacionDeLaCola()
    fireEvent.click(boton)
    await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(RE26))
    await waitFor(() => expect(boton).not.toHaveAttribute("aria-busy"))
    falla = false
    fireEvent.click(boton)
    await waitFor(() =>
      expect(aviso.success).toHaveBeenCalledWith("Se cancelaron 2 clases en vivo."),
    )
    expect(siguientesPedidas(fetchMock, "DELETE")).toHaveLength(2)
  })

  it.each(CAMINOS)(
    "VIVO-1JB-20 (3, %s): la lista se pidió otra vez tras el fallo y, al volver, la confirmación no está",
    async (camino) => {
      const { estado, fetchMock, router } = await montar()
      estado.falla = ({ metodo, url }) =>
        metodo === "DELETE" && url.pathname.endsWith("/siguientes")
          ? errorJson(500, "ERROR_INTERNO")
          : null
      const boton = abrirLaCancelacionDeLaCola()
      const antes = primerasDeProximas(fetchMock).length
      fireEvent.click(boton)
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(RE26))
      await waitFor(() => expect(primerasDeProximas(fetchMock).length).toBe(antes + 1))
      await recorrer(camino, router)
      await waitFor(() => expect(filaPorId(idSesion(21))).not.toBeNull())
      expect(
        within(laFila(idSesion(21))).queryByRole("button", { name: "Sí, cancelar clases" }),
      ).toBeNull()
      expect(within(laFila(idSesion(21))).queryByRole("radio")).toBeNull()
    },
  )

  it.each(CAMINOS)(
    "VIVO-1JB-20 (3, %s, la cola sí se canceló): la recarga quita la fila del ancla y, al volver, sigue sin estar",
    async (camino) => {
      const { estado, router } = await montar()
      estado.perderLaRespuesta = true
      fireEvent.click(abrirLaCancelacionDeLaCola())
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(RE26))
      await waitFor(() => expect(filaPorId(idSesion(21))).toBeNull())
      await recorrer(camino, router)
      await screen.findByRole("heading", { level: 4, name: "Álgebra 14" }, ESPERA)
      expect(filaPorId(idSesion(21))).toBeNull()
      expect(filaPorId(idSesion(28))).toBeNull()
    },
  )
})

// RE-20: el servidor cambió la serie (versión 1, otro título del ancla y otra fecha de fin) y responde
// SERIE_MODIFICADA al PUT con la versión 0.
const cambiarLaSerieEnElServidor = (estado: Estado) => {
  const serie = estado.series[S1]
  const ancla = claseDe(estado).proximas.find((s) => s.id === idSesion(21))
  if (serie === undefined || ancla === undefined) throw new Error("Precondición: la serie")
  serie.version = 1
  serie.hasta = "2027-01-04"
  ancla.titulo = "Álgebra nueva"
}

const conConflicto = async () => {
  const montaje = await montar()
  const { estado, fetchMock } = montaje
  let primero = true
  estado.falla = ({ metodo, url }) => {
    if (!primero || metodo !== "PUT" || !url.pathname.endsWith("/siguientes")) return null
    primero = false
    cambiarLaSerieEnElServidor(estado)
    return errorJson(409, "SERIE_MODIFICADA")
  }
  const formulario = abrirLaCola()
  const antes = primerasDeProximas(fetchMock).length
  fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
  await waitFor(() => expect(mensajesGenerales(formulario)).toEqual([RE20]))
  await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra nueva"))
  expect(primerasDeProximas(fetchMock).length).toBe(antes + 1)
  return { ...montaje, formulario }
}

describe("VIVO-1JB-20 (4) · RE-20, SERIE_MODIFICADA", () => {
  it("VIVO-1JB-20 (4a): volver a guardar tras la recarga manda el PUT con la versión nueva y el formulario sale con la cola", async () => {
    const { fetchMock, formulario } = await conConflicto()
    expect(campo(formulario, "Fecha de fin").value).toBe("2027-01-04")
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(2))
    expect(siguientesPedidas(fetchMock, "PUT").at(-1)?.cuerpo).toMatchObject({
      titulo: "Álgebra nueva",
      hasta: "2027-01-04",
      version: 1,
    })
    await waitFor(() =>
      expect(aviso.success).toHaveBeenCalledWith("Cambios guardados en 3 clases en vivo."),
    )
    await waitFor(() => expect(filaPorId(idSesion(21))).toBeNull())
    expect(screen.queryByText(RE20)).toBeNull()
  })

  it("VIVO-1JB-20 (4b): «Cancelar» y volver a abrir «Editar» con «Esta y las siguientes» trae los datos de la recarga, sin RE-20", async () => {
    const { formulario } = await conConflicto()
    fireEvent.click(within(formulario).getByRole("button", { name: "Cancelar" }))
    const otro = abrirLaCola("Álgebra nueva")
    expect(campo(otro, "Título").value).toBe("Álgebra nueva")
    expect(campo(otro, "Fecha de fin").value).toBe("2027-01-04")
    expect(mensajesGenerales(otro)).toEqual([])
  })

  it("VIVO-1JB-20 (4d): pulsar «Clases en vivo» estando en la página no vuelve a pedir la lista fresca, y el formulario sigue con RE-20", async () => {
    const { fetchMock, formulario } = await conConflicto()
    await reposar()
    const antes = primerasDeProximas(fetchMock).length
    fireEvent.click(enlaceEnVivo())
    await reposar(300)
    expect(primerasDeProximas(fetchMock)).toHaveLength(antes)
    expect(laFila(idSesion(21)).querySelector("form")).toBe(formulario)
    expect(mensajesGenerales(formulario)).toEqual([RE20])
  })

  it.each(CAMINOS)(
    "VIVO-1JB-20 (4, %s): al volver, el formulario ya no está y la lista muestra los datos de la recarga, de la caché, sin otro GET",
    async (camino) => {
      const { fetchMock, router } = await conConflicto()
      await reposar()
      const antes = primerasDeProximas(fetchMock).length
      await recorrer(camino, router)
      await screen.findByRole("heading", { level: 4, name: "Álgebra nueva" }, ESPERA)
      expect(laFila(idSesion(21)).querySelector("form")).toBeNull()
      expect(screen.queryByText(RE20)).toBeNull()
      await reposar(300)
      expect(primerasDeProximas(fetchMock)).toHaveLength(antes)
    },
  )

  it("VIVO-1JB-20 (4, h1, la recarga en vuelo): salir aborta la recarga en vuelo (su señal) y el regreso pide una sola; nunca dos vivas a la vez, y se ven los datos nuevos", async () => {
    const { estado, fetchMock, router } = await montar()
    const recarga = retenida()
    let retener = false
    estado.falla = ({ metodo, url }) => {
      if (metodo === "PUT" && url.pathname.endsWith("/siguientes")) {
        cambiarLaSerieEnElServidor(estado)
        retener = true
        return errorJson(409, "SERIE_MODIFICADA")
      }
      if (retener && metodo === "GET" && url.searchParams.get("momento") === "proximas") {
        retener = false
        return recarga.promesa
      }
      return null
    }
    const formulario = abrirLaCola()
    const antes = primerasDeProximas(fetchMock).length
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(mensajesGenerales(formulario)).toEqual([RE20]))
    await waitFor(() => expect(primerasDeProximas(fetchMock).length).toBe(antes + 1))
    const senales = () =>
      fetchMock.mock.calls
        .filter(([entrada, init]) => {
          const url = new URL(String(entrada), "http://x")
          return (
            (init?.method ?? "GET") === "GET" &&
            url.pathname.endsWith(`/api/clases/${CLASE_ID}/sesiones-en-vivo`) &&
            url.searchParams.get("momento") === "proximas" &&
            !url.searchParams.has("cursor")
          )
        })
        .map(([, init]) => init?.signal)
    const enVuelo = senales().at(-1)
    if (enVuelo === undefined || enVuelo === null) throw new Error("Precondición: la señal")
    expect(enVuelo.aborted).toBe(false)
    await recorrer("h1", router)
    await screen.findByRole("heading", { level: 4, name: "Álgebra nueva" }, ESPERA)
    await reposar(300)
    expect(enVuelo.aborted).toBe(true)
    expect(primerasDeProximas(fetchMock)).toHaveLength(antes + 2)
    expect(senales().filter((senal) => senal?.aborted === false)).toHaveLength(antes + 1)
    expect(laFila(idSesion(21)).querySelector("form")).toBeNull()
    expect(screen.queryByText(RE20)).toBeNull()
    recarga.soltar(errorJson(500, "ERROR_INTERNO"))
    await reposar()
    expect(screen.getByRole("heading", { level: 4, name: "Álgebra nueva" })).toBeInTheDocument()
  })
})

// T-39: el servidor cambió la serie, pero la recarga que pidió el 409 falla (y su reintento).
const conRecargaFallida = async () => {
  const montaje = await montar()
  const { estado } = montaje
  let listaCaida = false
  estado.falla = ({ metodo, url }) => {
    if (!listaCaida && metodo === "PUT" && url.pathname.endsWith("/siguientes")) {
      listaCaida = true
      cambiarLaSerieEnElServidor(estado)
      return errorJson(409, "SERIE_MODIFICADA")
    }
    if (listaCaida && metodo === "GET" && url.searchParams.get("momento") === "proximas") {
      return errorJson(500, "ERROR_INTERNO")
    }
    return null
  }
  const formulario = abrirLaCola()
  fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
  await waitFor(() => expect(mensajesGenerales(formulario)).toEqual([T39]), ESPERA)
  const levantarLaLista = () => {
    listaCaida = false
    estado.falla = () => null
  }
  return { ...montaje, formulario, levantarLaLista }
}

describe("VIVO-1JB-20 (5) · T-39 tras SERIE_MODIFICADA", () => {
  it("VIVO-1JB-20 (5a): repetir «Guardar cambios» pide la lista, no el PUT; al llegar, valores nuevos y sin T-39", async () => {
    const { fetchMock, formulario, levantarLaLista } = await conRecargaFallida()
    const puts = siguientesPedidas(fetchMock, "PUT").length
    const antes = primerasDeProximas(fetchMock).length
    levantarLaLista()
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(primerasDeProximas(fetchMock).length).toBe(antes + 1))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra nueva"))
    expect(mensajesGenerales(formulario)).toEqual([])
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(puts)
  })

  it("VIVO-1JB-20 (5b): pulsar «Clases en vivo» estando en la página vuelve a pedir la lista en error; al llegar, valores nuevos y sin T-39", async () => {
    const { fetchMock, formulario, levantarLaLista } = await conRecargaFallida()
    const antes = primerasDeProximas(fetchMock).length
    levantarLaLista()
    fireEvent.click(enlaceEnVivo())
    await waitFor(() => expect(primerasDeProximas(fetchMock).length).toBe(antes + 1))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra nueva"))
    expect(mensajesGenerales(formulario)).toEqual([])
  })

  it.each(CAMINOS)(
    "VIVO-1JB-20 (5, %s): al volver, la lista en error se pide otra vez y, al llegar, no hay T-39 ni formulario",
    async (camino) => {
      const { fetchMock, router, levantarLaLista } = await conRecargaFallida()
      levantarLaLista()
      const antes = primerasDeProximas(fetchMock).length
      await recorrer(camino, router)
      await waitFor(() => expect(primerasDeProximas(fetchMock).length).toBeGreaterThan(antes))
      await screen.findByRole("heading", { level: 4, name: "Álgebra nueva" }, ESPERA)
      expect(laFila(idSesion(21)).querySelector("form")).toBeNull()
      expect(screen.queryByText(T39)).toBeNull()
    },
  )
})

describe("VIVO-1JB-20 (6) · T-18 tras cambiar o cancelar la cola con dos páginas", () => {
  const conDosPaginas = (estado: Estado) => {
    const clase = claseDe(estado)
    for (let n = 0; n < 40; n += 1) {
      clase.proximas.push(
        sesion(200 + n, new Date(2027, 1, 1 + n, 18, 0).toISOString(), {
          titulo: `Relleno ${String(n)}`,
        }),
      )
    }
    ordenar(clase.proximas)
  }

  it.each(["cambiar", "cancelar"] as const)(
    "VIVO-1JB-20 (6, %s): la recarga pide la segunda página con el cursor de la primera recién llegada y no da T-18",
    async (accion) => {
      const { fetchMock } = await montar(conDosPaginas)
      fireEvent.click(screen.getByRole("button", { name: "Ver más clases próximas" }))
      await screen.findByRole("heading", { level: 4, name: "Relleno 34" }, ESPERA)
      const antes = llamadasDe(fetchMock, "GET", "/sesiones-en-vivo").length
      if (accion === "cambiar") {
        const formulario = abrirLaCola()
        fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
        await waitFor(() => expect(aviso.success).toHaveBeenCalled())
      }
      if (accion === "cancelar") {
        fireEvent.click(abrirLaCancelacionDeLaCola())
        await waitFor(() => expect(aviso.success).toHaveBeenCalled())
      }
      await waitFor(() =>
        expect(
          llamadasDe(fetchMock, "GET", "/sesiones-en-vivo")
            .slice(antes)
            .filter(({ url }) => url.searchParams.get("cursor") !== null),
        ).not.toHaveLength(0),
      )
      await reposar(300)
      expect(screen.queryByText(TEXTOS_EN_VIVO.cursorVencido)).toBeNull()
      expect(screen.getByRole("button", { name: "Ver más clases próximas" })).toBeInTheDocument()
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )
})
