// Ataques del Tester, ENVIVO-01jb ronda 1 (ATQ-1JB-01 a 14): la pantalla de las series de clases en vivo
// en la página «Clases en vivo», con el router real (`rutas`) y la configuración de app/providers.tsx.
// Primero los seis puntos del manager (revision.md, §9 de la verificación de 01jb); después O-12, O-09 y
// lo de §E10.12. Date fijo (lunes 7 de diciembre de 2026, 10:00 locales, devuelto en afterEach, antes de
// cleanup); la zona, la real del proceso. Sin clases de estilo: roles, nombres accesibles y textos.
import { expandirSerie, fechaLocal } from "@campus/shared"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"

import { GENERICOS_DE_SERIES, TEXTOS_EN_VIVO, TEXTOS_SERIES } from "./data"
import { fechaDeFinVisible, zonaDelNavegador } from "./lib"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

// ---------- El servidor doble: dos clases, la serie, y las rutas 1 a 5 de 01b y 22 a 24 de 01ja ----------

type Momento = "proximas" | "pasadas"

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const OTRA_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d02"
const MAESTRO = { id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }
const ESPERA = { timeout: 5000 }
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
  zona?: string
  version?: number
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
const MX = "America/Mexico_City"

interface Llamada {
  metodo: string
  url: URL
  cuerpo: unknown
}

const ordenar = (filas: SesionDoble[]) => filas.sort((a, b) => a.inicio.localeCompare(b.inicio))

const crearServidor = () => {
  const estado = {
    archivada: false,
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
      [S1]: { id: S1, dias: [1], hasta: "2026-12-28", zona: MX, version: 0 },
    } as Record<string, SerieDoble>,
    falla: (() => null) as (llamada: Llamada) => Response | Promise<Response> | null,
    perderLaRespuesta: false,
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
          archivadaEn: estado.archivada ? "2026-11-20T15:00:00.000Z" : null,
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
    if (estado.archivada && metodo !== "GET") return errorJson(409, "CLASE_ARCHIVADA")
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
    const deLaSesion = /^\/sesiones-en-vivo\/([^/]+)(\/siguientes)?$/.exec(resto)
    if (deLaSesion !== null) {
      const fila =
        clase.proximas.find((s) => s.id === deLaSesion[1]) ??
        clase.pasadas.find((s) => s.id === deLaSesion[1])
      if (fila === undefined) return errorJson(404, "SESION_NO_ENCONTRADA")
      if (deLaSesion[2] === "/siguientes") {
        const serie = fila.serieId === undefined ? undefined : estado.series[fila.serieId]
        if (serie === undefined) return errorJson(409, "SESION_SIN_SERIE")
        if (fila.abierta) return errorJson(409, "SESION_YA_INICIADA")
        const cola = clase.proximas.filter(
          (s) => s.serieId === fila.serieId && s.inicio >= fila.inicio && !s.abierta,
        )
        const conservadas = clase.proximas.filter(
          (s) => s.serieId === fila.serieId && s.inicio >= fila.inicio && s.abierta,
        ).length
        if (metodo === "DELETE") {
          clase.proximas = clase.proximas.filter((s) => !cola.includes(s))
          return respuestaPerdida(
            { sesionesCanceladas: cola.length, sesionesConservadas: conservadas },
            200,
          )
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
        const zona = serie.zona ?? "UTC"
        const inicios = expandirSerie({
          dias: datos.dias,
          hora: datos.hora,
          desde: fechaLocal(new Date(fila.inicio), zona),
          hasta: datos.hasta,
          zona,
          fechasOcupadas: new Set<string>(),
        })
        clase.proximas = clase.proximas.filter((s) => !cola.includes(s))
        for (const instante of inicios) {
          estado.siguiente += 1
          clase.proximas.push(
            sesion(estado.siguiente, instante.toISOString(), {
              titulo: datos.titulo,
              duracionMinutos: datos.duracionMinutos,
              serieId: serie.id,
            }),
          )
        }
        ordenar(clase.proximas)
        serie.dias = datos.dias
        serie.hasta = datos.hasta
        serie.version = (serie.version ?? 0) + 1
        return respuestaPerdida(
          { sesionesProgramadas: inicios.length, sesionesConservadas: conservadas },
          200,
        )
      }
      if (fila.abierta) return errorJson(409, "SESION_YA_INICIADA")
      if (metodo === "DELETE") {
        clase.proximas = clase.proximas.filter((s) => s.id !== fila.id)
        clase.pasadas = clase.pasadas.filter((s) => s.id !== fila.id)
        return new Response(null, { status: 204 })
      }
      if (metodo === "PUT") {
        const datos = cuerpo as {
          titulo: string
          inicio: string
          duracionMinutos: number
          version: number
        }
        if (datos.version !== fila.version) return errorJson(409, "SESION_MODIFICADA")
        fila.titulo = datos.titulo
        fila.inicio = datos.inicio
        fila.duracionMinutos = datos.duracionMinutos
        fila.version += 1
        ordenar(clase.proximas)
        return respuestaJson(200, { sesion: vista(fila) })
      }
    }
    estado.inesperadas.push(`${metodo} ${url.pathname}${url.search}`)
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
const serieDe = (estado: Estado) => {
  const serie = estado.series[S1]
  if (serie === undefined) throw new Error("Precondición: la serie")
  return serie
}

const llamadasDe = (fetchMock: FetchMock, metodo: string, final: string) =>
  fetchMock.mock.calls
    .filter(([, init]) => (init?.method ?? "GET") === metodo)
    .map(([entrada, init]) => ({
      url: new URL(String(entrada), "http://x"),
      cuerpo: typeof init?.body === "string" ? (JSON.parse(init.body) as unknown) : undefined,
      senal: init?.signal ?? null,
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
const deUnaSola = (fetchMock: FetchMock, metodo: "PUT" | "DELETE", id: string) =>
  llamadasDe(fetchMock, metodo, `/sesiones-en-vivo/${id}`)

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

const enlaceAvisos = () =>
  within(screen.getByRole("list", { name: "Secciones de la clase" })).getByRole("link", {
    name: "Avisos",
  })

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

// Una recarga en segundo plano que no mueve el foco: pasan los 30 s de staleTime y vuelve la conexión
// (refetchOnReconnect, el valor por omisión de TanStack Query, que app/providers.tsx no cambia).
const recargarAlVolverLaConexion = async () => {
  vi.setSystemTime(new Date(Date.now() + 31_000))
  act(() => {
    window.dispatchEvent(new Event("offline"))
    window.dispatchEvent(new Event("online"))
  })
  await reposar(300)
}

const formularioDeProgramar = () => {
  const formulario = screen
    .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
    .closest("form")
  if (formulario === null) throw new Error("Precondición: el formulario de programar")
  return formulario
}
const campo = (contenedor: HTMLElement, etiqueta: string) =>
  within(contenedor).getByLabelText(etiqueta) as HTMLInputElement | HTMLSelectElement
const cambiar = (contenedor: HTMLElement, etiqueta: string, valor: string) => {
  fireEvent.change(campo(contenedor, etiqueta), { target: { value: valor } })
}
const casilla = (contenedor: HTMLElement, dia: string) =>
  within(contenedor).getByRole("checkbox", { name: dia }) as HTMLInputElement
const filaPorId = (id: string) => document.querySelector<HTMLElement>(`[data-sesion-id="${id}"]`)
const laFila = (id: string) => {
  const fila = filaPorId(id)
  if (fila === null) throw new Error(`Precondición: la fila ${id}`)
  return fila
}
const formularioDe = (fila: HTMLElement) => {
  const formulario = fila.querySelector("form")
  if (formulario === null) throw new Error("Precondición: el formulario de la fila")
  return formulario
}
const radio = (contenedor: HTMLElement, nombre: "Solo esta" | "Esta y las siguientes") =>
  within(contenedor).getByRole("radio", { name: nombre }) as HTMLInputElement
const elegirAlcance = (contenedor: HTMLElement, nombre: "Solo esta" | "Esta y las siguientes") => {
  const control = radio(contenedor, nombre)
  control.focus()
  fireEvent.click(control)
  return control
}
const botonEnviar = (formulario: HTMLElement) => {
  const boton = formulario.querySelector<HTMLButtonElement>('button[type="submit"]')
  if (boton === null) throw new Error("Precondición: el botón de envío")
  return boton
}
const lineaDelConteo = (formulario: HTMLElement) => {
  const linea = formulario.querySelector<HTMLElement>('[aria-live="polite"]')
  if (linea === null) throw new Error("Precondición: la línea del conteo con aria-live")
  return linea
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
const cuantosMensajes = (formulario: HTMLElement) => {
  const { generales, deCampo } = mensajesDe(formulario)
  return generales.length + deCampo.length
}

// Lunes a las 18:00 del 7 al 14 de diciembre: 2 clases.
const llenarSerie = (formulario: HTMLElement) => {
  cambiar(formulario, "Título", "Serie nueva")
  cambiar(formulario, "Repetir", "semana")
  fireEvent.click(casilla(formulario, "Lunes"))
  cambiar(formulario, "Hora", "18:00")
  cambiar(formulario, "Fecha de fin", "2026-12-14")
}

const abrirEdicion = (id = idSesion(21), titulo = "Álgebra 21") => {
  const fila = laFila(id)
  fireEvent.click(within(fila).getByRole("button", { name: `Editar ${titulo}` }))
  return { fila, formulario: formularioDe(fila) }
}
const abrirLaCola = () => {
  const abierta = abrirEdicion()
  elegirAlcance(abierta.formulario, "Esta y las siguientes")
  return abierta
}
const abrirConfirmacion = async (id = idSesion(21), titulo = "Álgebra 21") => {
  const fila = laFila(id)
  fireEvent.click(within(fila).getByRole("button", { name: `Cancelar clase ${titulo}` }))
  await waitFor(() =>
    expect(document.activeElement).toBe(within(fila).getByRole("button", { name: "No cancelar" })),
  )
  return fila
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
  vi.useRealTimers()
  cleanup()
  vi.unstubAllGlobals()
})

const RE20 = TEXTOS_SERIES.serieModificada
const RE25 = GENERICOS_DE_SERIES.guardar
const RE26 = GENERICOS_DE_SERIES.cancelar
const T34 = "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar."

// ---------- Punto 1 del manager: el error que llega después de cambiar el modo o el alcance ----------

describe("ATQ-1JB-01 · Programar: el error llega después de cambiar «Repetir» con el POST en vuelo", () => {
  it.each([
    ["«Cada semana» → «No se repite»", "no", "dias: Elige al menos un día"],
    ["«Cada semana» → «Cada día»", "dia", "dias: Elige al menos un día"],
    [
      "«Cada semana» → «No se repite», desde",
      "no",
      "desde: La fecha de inicio no puede ser anterior a hoy",
    ],
    [
      "«Cada semana» → «No se repite», hasta",
      "no",
      "hasta: No hay ninguna clase en esos días entre las dos fechas",
    ],
  ] as const)(
    "ATQ-1JB-01 (%s): un VALIDACION de un campo pintado en el modo del envío se lee en el modo que se ve: un solo mensaje legible, lo escrito se conserva y el botón sale de la espera",
    async (_caso, nuevoModo, mensaje) => {
      const { estado, fetchMock } = await montar()
      const retencion = retenida()
      estado.falla = ({ metodo, url }) =>
        metodo === "POST" && url.pathname.endsWith("/series-en-vivo") ? retencion.promesa : null
      const formulario = formularioDeProgramar()
      llenarSerie(formulario)
      fireEvent.submit(formulario)
      await waitFor(() => expect(seriesPedidas(fetchMock)).toHaveLength(1))
      cambiar(formulario, "Repetir", nuevoModo)
      retencion.soltar(errorJson(400, "VALIDACION", mensaje))
      await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
      await reposar()
      expect(campo(formulario, "Título").value).toBe("Serie nueva")
      expect(campo(formulario, "Repetir").value).toBe(nuevoModo)
      const { generales, deCampo } = mensajesDe(formulario)
      expect(
        cuantosMensajes(formulario),
        `Se esperaba un solo mensaje; se ven ${JSON.stringify({ generales, deCampo })}`,
      ).toBe(1)
      for (const texto of [...generales, ...deCampo.map((m) => m.texto)]) {
        expect(texto.trim()).not.toBe("")
      }
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )
})

describe("ATQ-1JB-02 · «Esta y las siguientes»: el error llega después de pasar a «Solo esta» con el PUT en vuelo", () => {
  it.each([
    ["hasta", "hasta: La serie puede durar hasta 6 meses desde esta clase"],
    ["dias", "dias: Elige al menos un día"],
  ] as const)(
    "ATQ-1JB-02 (%s): un VALIDACION de un campo de la cola se lee en «Solo esta»: un solo mensaje legible y lo escrito se conserva",
    async (_campo, mensaje) => {
      const { estado, fetchMock } = await montar()
      const retencion = retenida()
      estado.falla = ({ metodo, url }) =>
        metodo === "PUT" && url.pathname.endsWith("/siguientes") ? retencion.promesa : null
      const { formulario } = abrirLaCola()
      cambiar(formulario, "Título", "Álgebra cambiada")
      fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
      elegirAlcance(formulario, "Solo esta")
      retencion.soltar(errorJson(400, "VALIDACION", mensaje))
      await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
      await reposar()
      expect(radio(formulario, "Solo esta").checked).toBe(true)
      expect(campo(formulario, "Título").value).toBe("Álgebra cambiada")
      const { generales, deCampo } = mensajesDe(formulario)
      expect(
        cuantosMensajes(formulario),
        `Se esperaba un solo mensaje; se ven ${JSON.stringify({ generales, deCampo })}`,
      ).toBe(1)
    },
  )

  it("ATQ-1JB-02 (SERIE_MODIFICADA): con «Solo esta» a la vista, ¿qué queda? (documenta: RE-20, de la serie, en el formulario de una sola)", async () => {
    const { estado, fetchMock } = await montar()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "PUT" && url.pathname.endsWith("/siguientes") ? retencion.promesa : null
    const { formulario } = abrirLaCola()
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
    elegirAlcance(formulario, "Solo esta")
    retencion.soltar(errorJson(409, "SERIE_MODIFICADA"))
    await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
    await reposar()
    expect(radio(formulario, "Solo esta").checked).toBe(true)
    expect(within(formulario).getByLabelText("Fecha y hora")).toBeInTheDocument()
    expect(mensajesDe(formulario).generales).toEqual([RE20])
  })
})

// ---------- Punto 2: la fila pierde la serie gestionable con «Esta y las siguientes» elegido ----------

const quitarLaZona = (estado: Estado) => {
  delete serieDe(estado).zona
}
const devolverLaZona = (estado: Estado) => {
  serieDe(estado).zona = MX
}

describe("ATQ-1JB-03 · La recarga trae la serie sin zona con «Esta y las siguientes» elegido", () => {
  it("ATQ-1JB-03 (a, edición): los radios desaparecen con el foco en uno: el foco queda en la fila (un control o su raíz), nunca en <body> ni fuera de la fila", async () => {
    const { estado } = await montar()
    const { fila, formulario } = abrirLaCola()
    expect(document.activeElement).toBe(radio(formulario, "Esta y las siguientes"))
    quitarLaZona(estado)
    await recargarAlVolverLaConexion()
    await waitFor(() => expect(within(laFila(idSesion(21))).queryByRole("radio")).toBeNull())
    expect(document.activeElement).not.toBe(document.body)
    expect(
      fila.contains(document.activeElement),
      `El foco quedó en ${document.activeElement?.tagName ?? "nada"} «${document.activeElement?.textContent ?? ""}»`,
    ).toBe(true)
  })

  it("ATQ-1JB-03 (b, edición): cuando la serie vuelve, el formulario no regresa solo a «Esta y las siguientes» (el alcance que ya no se veía)", async () => {
    const { estado, fetchMock } = await montar()
    const { formulario } = abrirLaCola()
    quitarLaZona(estado)
    await recargarAlVolverLaConexion()
    await waitFor(() => expect(within(formulario).queryByRole("radio")).toBeNull())
    expect(within(formulario).getByLabelText("Fecha y hora")).toBeInTheDocument()
    devolverLaZona(estado)
    await recargarAlVolverLaConexion()
    await waitFor(() => expect(within(formulario).queryAllByRole("radio")).toHaveLength(2))
    expect(
      radio(formulario, "Esta y las siguientes").checked,
      "«Esta y las siguientes» volvió marcada sin que la persona la eligiera",
    ).toBe(false)
    expect(within(formulario).queryByLabelText("Hora")).toBeNull()
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
  })

  it("ATQ-1JB-03 (c, confirmación): los radios desaparecen con el foco en uno: el foco queda en la fila, nunca en <body> ni fuera de ella", async () => {
    const { estado } = await montar()
    const fila = await abrirConfirmacion()
    elegirAlcance(fila, "Esta y las siguientes")
    expect(within(fila).getByRole("button", { name: "Sí, cancelar clases" })).toBeVisible()
    quitarLaZona(estado)
    await recargarAlVolverLaConexion()
    await waitFor(() => expect(within(laFila(idSesion(21))).queryByRole("radio")).toBeNull())
    expect(document.activeElement).not.toBe(document.body)
    expect(
      fila.contains(document.activeElement),
      `El foco quedó en ${document.activeElement?.tagName ?? "nada"} «${document.activeElement?.textContent ?? ""}»`,
    ).toBe(true)
  })

  it("ATQ-1JB-03 (d, confirmación): cuando la serie vuelve, el botón destructivo no regresa solo a «Sí, cancelar clases»", async () => {
    const { estado, fetchMock } = await montar()
    const fila = await abrirConfirmacion()
    elegirAlcance(fila, "Esta y las siguientes")
    quitarLaZona(estado)
    await recargarAlVolverLaConexion()
    await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
    expect(within(fila).getByRole("button", { name: "Sí, cancelar clase" })).toBeVisible()
    devolverLaZona(estado)
    await recargarAlVolverLaConexion()
    await waitFor(() => expect(within(fila).queryAllByRole("radio")).toHaveLength(2))
    expect(
      within(fila).queryByRole("button", { name: "Sí, cancelar clases" }),
      "El alcance de la cancelación volvió a ser toda la cola sin que la persona lo eligiera",
    ).toBeNull()
    expect(siguientesPedidas(fetchMock, "DELETE")).toHaveLength(0)
  })
})

// ---------- Punto 3: «Solo esta» tras alternar el alcance, con otra versión de la sesión ----------

describe("ATQ-1JB-04 · «Solo esta» tras alternar el alcance después de una recarga con otra versión (documenta O-14)", () => {
  const cambiarLaSesionEnElServidor = (estado: Estado) => {
    const fila = claseDe(estado).proximas.find((s) => s.id === idSesion(21))
    if (fila === undefined) throw new Error("Precondición: la sesión 21")
    fila.titulo = "Álgebra de otra persona"
    fila.inicio = "2026-12-21T07:30:00.000Z"
    fila.version = 1
  }

  it("ATQ-1JB-04 (control): sin alternar, «Guardar cambios» manda la versión de cuando se abrió y el servidor responde SESION_MODIFICADA (T-12)", async () => {
    const { estado, fetchMock } = await montar()
    const { formulario } = abrirEdicion()
    cambiarLaSesionEnElServidor(estado)
    await recargarAlVolverLaConexion()
    await screen.findByRole("heading", { level: 4, name: "Álgebra de otra persona" }, ESPERA)
    expect(campo(formulario, "Título").value).toBe("Álgebra 21")
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
    expect(deUnaSola(fetchMock, "PUT", idSesion(21))[0]?.cuerpo).toMatchObject({ version: 0 })
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T34]))
  })

  // ENVIVO-01jb, C-59 (§E10.U, O-14): «Solo esta» manda la versión de sus valores (T-12), no la de la fila viva.
  it("ATQ-1JB-04: al alternar «Esta y las siguientes» y volver a «Solo esta», el PUT lleva la versión de cuando se abrió (0) con los valores de antes, y el servidor responde SESION_MODIFICADA con T-34 sin pisar el cambio de la otra persona", async () => {
    const { estado, fetchMock } = await montar()
    const { formulario } = abrirEdicion()
    cambiarLaSesionEnElServidor(estado)
    await recargarAlVolverLaConexion()
    await screen.findByRole("heading", { level: 4, name: "Álgebra de otra persona" }, ESPERA)
    expect(campo(formulario, "Título").value).toBe("Álgebra 21")
    elegirAlcance(formulario, "Esta y las siguientes")
    elegirAlcance(formulario, "Solo esta")
    expect(campo(formulario, "Título").value).toBe("Álgebra 21")
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
    expect(deUnaSola(fetchMock, "PUT", idSesion(21))[0]?.cuerpo).toMatchObject({
      titulo: "Álgebra 21",
      inicio: "2026-12-21T06:30:00.000Z",
      version: 0,
    })
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T34]))
    expect(aviso.success).not.toHaveBeenCalled()
    const fila = claseDe(estado).proximas.find((s) => s.id === idSesion(21))
    expect(fila?.titulo).toBe("Álgebra de otra persona")
  })
})

// ---------- Punto 4: la recarga tras el fallo, todavía en vuelo al salir, en las frases 1 a 3 ----------

const conRecargaRetenida = (estado: Estado, escritura: (llamada: Llamada) => boolean) => {
  const recarga = retenida()
  let retener = false
  estado.falla = (llamada) => {
    if (escritura(llamada)) {
      retener = true
      return null
    }
    if (
      retener &&
      llamada.metodo === "GET" &&
      llamada.url.pathname === `/api/clases/${CLASE_ID}/sesiones-en-vivo` &&
      llamada.url.searchParams.get("momento") === "proximas" &&
      !llamada.url.searchParams.has("cursor")
    ) {
      retener = false
      return recarga.promesa
    }
    return null
  }
  return recarga
}

const vivasDeProximas = (fetchMock: FetchMock) =>
  primerasDeProximas(fetchMock).filter(({ senal }) => senal !== null && !senal.aborted)

describe("ATQ-1JB-05 · Las frases 1 a 3 con la recarga tras el fallo todavía en vuelo al salir", () => {
  it.each(CAMINOS)(
    "ATQ-1JB-05 (1, RE-25 al programar, %s): al volver se ven los datos nuevos, sin RE-25, y nunca dos recargas vivas",
    async (camino) => {
      const { estado, fetchMock, router } = await montar()
      estado.perderLaRespuesta = true
      const recarga = conRecargaRetenida(
        estado,
        ({ metodo, url }) => metodo === "POST" && url.pathname.endsWith("/series-en-vivo"),
      )
      const formulario = formularioDeProgramar()
      llenarSerie(formulario)
      const antes = primerasDeProximas(fetchMock).length
      fireEvent.click(
        within(formulario).getByRole("button", { name: "Programar 2 clases en vivo" }),
      )
      await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE25]))
      await waitFor(() => expect(primerasDeProximas(fetchMock).length).toBe(antes + 1))
      await recorrer(camino, router)
      await waitFor(
        () =>
          expect(screen.getAllByRole("heading", { level: 4, name: "Serie nueva" })).toHaveLength(2),
        ESPERA,
      )
      expect(screen.queryByText(RE25)).toBeNull()
      expect(vivasDeProximas(fetchMock).length).toBeLessThanOrEqual(antes + 1)
      recarga.soltar(errorJson(500, "ERROR_INTERNO"))
      await reposar()
      expect(screen.getAllByRole("heading", { level: 4, name: "Serie nueva" })).toHaveLength(2)
    },
  )

  it.each(CAMINOS)(
    "ATQ-1JB-05 (2, RE-25 al guardar la cola, %s): al volver la fila del ancla ya no está y se ven las nuevas",
    async (camino) => {
      const { estado, fetchMock, router } = await montar()
      estado.perderLaRespuesta = true
      const recarga = conRecargaRetenida(
        estado,
        ({ metodo, url }) => metodo === "PUT" && url.pathname.endsWith("/siguientes"),
      )
      const { formulario } = abrirLaCola()
      const antes = primerasDeProximas(fetchMock).length
      fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE25]))
      await waitFor(() => expect(primerasDeProximas(fetchMock).length).toBe(antes + 1))
      await recorrer(camino, router)
      await waitFor(() => expect(filaPorId(idSesion(21))).toBeNull(), ESPERA)
      expect(screen.getAllByRole("heading", { level: 4, name: "Álgebra 21" })).toHaveLength(2)
      expect(screen.queryByText(RE25)).toBeNull()
      expect(vivasDeProximas(fetchMock).length).toBeLessThanOrEqual(antes + 1)
      recarga.soltar(errorJson(500, "ERROR_INTERNO"))
      await reposar()
      expect(filaPorId(idSesion(21))).toBeNull()
    },
  )

  it.each(CAMINOS)(
    "ATQ-1JB-05 (3, RE-26 al cancelar la cola, %s): al volver las filas de la cola ya no están",
    async (camino) => {
      const { estado, fetchMock, router } = await montar()
      estado.perderLaRespuesta = true
      const recarga = conRecargaRetenida(
        estado,
        ({ metodo, url }) => metodo === "DELETE" && url.pathname.endsWith("/siguientes"),
      )
      const fila = await abrirConfirmacion()
      elegirAlcance(fila, "Esta y las siguientes")
      const antes = primerasDeProximas(fetchMock).length
      fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clases" }))
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(RE26))
      await waitFor(() => expect(primerasDeProximas(fetchMock).length).toBe(antes + 1))
      await recorrer(camino, router)
      await screen.findByRole("heading", { level: 4, name: "Álgebra 14" }, ESPERA)
      await waitFor(() => expect(filaPorId(idSesion(21))).toBeNull(), ESPERA)
      expect(filaPorId(idSesion(28))).toBeNull()
      expect(vivasDeProximas(fetchMock).length).toBeLessThanOrEqual(antes + 1)
      recarga.soltar(errorJson(500, "ERROR_INTERNO"))
      await reposar()
      expect(filaPorId(idSesion(21))).toBeNull()
    },
  )
})

// ---------- Punto 5: una zona que el navegador no conoce ----------

describe("ATQ-1JB-06 · La serie con la zona «Marte/Olimpo»", () => {
  it("ATQ-1JB-06: la página no se rompe; la etiqueta RE-19 se ve; la edición y la confirmación no ofrecen el alcance y van por las rutas 3 y 4", async () => {
    const { fetchMock } = await montar((estado) => {
      serieDe(estado).zona = "Marte/Olimpo"
    })
    const etiqueta = `Se repite los lunes hasta el ${fechaDeFinVisible("2026-12-28")}`
    expect(within(laFila(idSesion(21))).getByText(etiqueta)).toBeInTheDocument()
    const { formulario } = abrirEdicion()
    expect(within(formulario).queryByRole("radio")).toBeNull()
    expect(within(formulario).queryByRole("group", { name: "¿Qué clases cambian?" })).toBeNull()
    cambiar(formulario, "Título", "Álgebra de Marte")
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(TEXTOS_EN_VIVO.guardados))
    const fila = await abrirConfirmacion(idSesion(28), "Álgebra 28")
    expect(within(fila).queryByRole("radio")).toBeNull()
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(TEXTOS_EN_VIVO.cancelada))
    expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1)
    expect(deUnaSola(fetchMock, "DELETE", idSesion(28))).toHaveLength(1)
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
    expect(siguientesPedidas(fetchMock, "DELETE")).toHaveLength(0)
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

// ---------- Punto 6: el número del botón frente a la línea del conteo ----------

const numeroDeLaLinea = (texto: string): number | null => {
  if (texto.trim() === "") return null
  const coincidencia = /^Se programar(?:án|á) (\d+) clases? en vivo/.exec(texto)
  if (coincidencia === null) throw new Error(`La línea no tiene la forma de RE-11: «${texto}»`)
  return Number(coincidencia[1])
}
const numeroDelBoton = (texto: string): number | null => {
  if (texto === "Programar") return null
  const coincidencia = /^Programar (\d+) clases? en vivo$/.exec(texto)
  if (coincidencia === null) throw new Error(`El botón no tiene la forma de RE-32: «${texto}»`)
  return Number(coincidencia[1])
}

describe("ATQ-1JB-07 · El número del botón y el de la línea nunca difieren", () => {
  it("ATQ-1JB-07: a cada paso (a medio escribir, al cambiar de modo, con errores y corregidos) el botón dice el mismo número que la línea, o «Programar» sin línea", async () => {
    await montar()
    const formulario = formularioDeProgramar()
    const pasos: [string, () => void][] = [
      ["Repetir: semana sin título", () => cambiar(formulario, "Repetir", "semana")],
      ["Lunes", () => fireEvent.click(casilla(formulario, "Lunes"))],
      ["hora", () => cambiar(formulario, "Hora", "18:00")],
      ["hasta", () => cambiar(formulario, "Fecha de fin", "2026-12-28")],
      ["título", () => cambiar(formulario, "Título", "Repaso")],
      ["título de espacios", () => cambiar(formulario, "Título", "   ")],
      ["título de nuevo", () => cambiar(formulario, "Título", "Repaso")],
      ["Miércoles", () => fireEvent.click(casilla(formulario, "Miércoles"))],
      ["hora que ya pasó hoy", () => cambiar(formulario, "Hora", "09:00")],
      ["hasta = hoy", () => cambiar(formulario, "Fecha de fin", "2026-12-07")],
      ["hasta antes del inicio", () => cambiar(formulario, "Fecha de fin", "2026-12-06")],
      ["hasta a medio escribir", () => cambiar(formulario, "Fecha de fin", "2026-12-")],
      ["hasta de nuevo", () => cambiar(formulario, "Fecha de fin", "2026-12-18")],
      ["Cada día", () => cambiar(formulario, "Repetir", "dia")],
      ["hora a medio escribir", () => cambiar(formulario, "Hora", "1")],
      ["hora de nuevo", () => cambiar(formulario, "Hora", "23:59")],
      ["Cada semana otra vez", () => cambiar(formulario, "Repetir", "semana")],
      ["sin Lunes", () => fireEvent.click(casilla(formulario, "Lunes"))],
      ["sin Miércoles (ningún día)", () => fireEvent.click(casilla(formulario, "Miércoles"))],
      ["Domingo", () => fireEvent.click(casilla(formulario, "Domingo"))],
      ["No se repite", () => cambiar(formulario, "Repetir", "no")],
    ]
    const vistos: string[] = []
    for (const [nombre, paso] of pasos) {
      paso()
      const region = formulario.querySelector<HTMLElement>('[aria-live="polite"]')
      const linea = region === null ? null : numeroDeLaLinea(region.textContent)
      const boton = numeroDelBoton(botonEnviar(formulario).textContent.trim())
      vistos.push(`${nombre}: línea ${String(linea)}, botón ${String(boton)}`)
      expect(boton, `En «${nombre}»`).toBe(linea)
    }
    expect(vistos).toHaveLength(pasos.length)
    expect(botonEnviar(formulario).textContent.trim()).toBe("Programar")
  })
})

// ---------- O-12: la serie guarda un `hasta` anterior al ancla ----------

describe("ATQ-1JB-08 · O-12: «Esta y las siguientes» desde una sesión posterior al `hasta` de la serie", () => {
  it("ATQ-1JB-08: sin línea del conteo; al enviar, un solo ErrorDeCampo en «Fecha de fin» con RE-28 y sin petición; al corregir, el PUT pasa", async () => {
    const { fetchMock } = await montar((estado) => {
      serieDe(estado).hasta = "2026-12-14"
    })
    const etiqueta = `Se repite los lunes hasta el ${fechaDeFinVisible("2026-12-14")}`
    expect(within(laFila(idSesion(21))).getByText(etiqueta)).toBeInTheDocument()
    const { formulario } = abrirLaCola()
    expect(campo(formulario, "Fecha de fin").value).toBe("2026-12-14")
    expect(lineaDelConteo(formulario).textContent.trim()).toBe("")
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await reposar()
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
    const { generales, deCampo } = mensajesDe(formulario)
    expect(generales).toEqual([])
    expect(deCampo).toHaveLength(1)
    expect(deCampo[0]?.texto).toBe("La fecha de fin debe ser igual o posterior a la de esta clase")
    const hasta = campo(formulario, "Fecha de fin")
    expect(hasta.getAttribute("aria-describedby") ?? "").toContain(deCampo[0]?.campo ?? "?")
    await waitFor(() => expect(document.activeElement).toBe(hasta))
    cambiar(formulario, "Fecha de fin", "2026-12-28")
    expect(lineaDelConteo(formulario).textContent).toMatch(/^Quedarán 2 clases en vivo desde esta/)
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
    expect(siguientesPedidas(fetchMock, "PUT")[0]?.cuerpo).toMatchObject({ hasta: "2026-12-28" })
    await waitFor(() =>
      expect(aviso.success).toHaveBeenCalledWith("Cambios guardados en 2 clases en vivo."),
    )
  })
})

// ---------- O-09: la zona guardada sin normalizar ----------

describe("ATQ-1JB-09 · O-09: la zona del navegador escrita de otra forma no pinta RE-30", () => {
  it.each([
    ["en minúsculas", (zona: string) => zona.toLowerCase()],
    ["en mayúsculas", (zona: string) => zona.toUpperCase()],
  ] as const)(
    "ATQ-1JB-09 (%s): se ofrece el alcance, «Esta y las siguientes» abre sin RE-30 y con la hora del ancla",
    async (_forma, escribir) => {
      const delNavegador = zonaDelNavegador()
      const { fetchMock } = await montar((estado) => {
        serieDe(estado).zona = escribir(delNavegador)
      })
      const { formulario } = abrirLaCola()
      expect(
        within(formulario).queryByText(/^Los días y la hora son de la zona horaria/),
      ).toBeNull()
      const hora = new Intl.DateTimeFormat("en-GB", {
        timeZone: delNavegador,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(new Date("2026-12-21T06:30:00.000Z"))
      expect(campo(formulario, "Hora").value).toBe(hora)
      fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
      await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
    },
  )
})

// ---------- §E10.12: doble clic, el control montado de nuevo, la vecina abierta, lo que redirige ----------

describe("ATQ-1JB-10 · Doble clic y el control montado de nuevo", () => {
  it("ATQ-1JB-10 (a): dos clics seguidos en «Guardar cambios» de la cola mandan un solo PUT", async () => {
    const { estado, fetchMock } = await montar()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "PUT" && url.pathname.endsWith("/siguientes") ? retencion.promesa : null
    const { formulario } = abrirLaCola()
    const boton = within(formulario).getByRole("button", { name: "Guardar cambios" })
    fireEvent.click(boton)
    fireEvent.click(boton)
    fireEvent.submit(formulario)
    await reposar()
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
    retencion.soltar(respuestaJson(200, { sesionesProgramadas: 2, sesionesConservadas: 0 }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledTimes(1))
  })

  it("ATQ-1JB-10 (b): dos clics seguidos en «Sí, cancelar clases» mandan un solo DELETE; pasar a «Solo esta» y pulsar el botón en espera no manda el DELETE de una sola", async () => {
    const { estado, fetchMock } = await montar()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "DELETE" && url.pathname.endsWith("/siguientes") ? retencion.promesa : null
    const fila = await abrirConfirmacion()
    elegirAlcance(fila, "Esta y las siguientes")
    const boton = within(fila).getByRole("button", { name: "Sí, cancelar clases" })
    fireEvent.click(boton)
    fireEvent.click(boton)
    elegirAlcance(fila, "Solo esta")
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await reposar()
    expect(siguientesPedidas(fetchMock, "DELETE")).toHaveLength(1)
    expect(deUnaSola(fetchMock, "DELETE", idSesion(21))).toHaveLength(0)
    retencion.soltar(respuestaJson(200, { sesionesCanceladas: 2, sesionesConservadas: 0 }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledTimes(1))
  })

  it("ATQ-1JB-10 (c, documenta O-15): con el PUT de la cola en vuelo, cerrar y volver a abrir «Editar» de la misma fila y guardar la cola manda un segundo PUT, con la misma versión de la serie (el servidor lo rechaza con SERIE_MODIFICADA)", async () => {
    const { estado, fetchMock } = await montar()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "PUT" && url.pathname.endsWith("/siguientes") ? retencion.promesa : null
    const { fila, formulario } = abrirLaCola()
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
    // «Cancelar clase» de otra fila cierra esta edición (una a la vez); se vuelve a abrir.
    fireEvent.click(
      within(laFila(idSesion(28))).getByRole("button", { name: "Cancelar clase Álgebra 28" }),
    )
    await waitFor(() => expect(fila.querySelector("form")).toBeNull())
    fireEvent.click(within(laFila(idSesion(28))).getByRole("button", { name: "No cancelar" }))
    const otra = abrirLaCola()
    fireEvent.click(within(otra.formulario).getByRole("button", { name: "Guardar cambios" }))
    await reposar()
    const pedidas = siguientesPedidas(fetchMock, "PUT")
    expect(pedidas).toHaveLength(2)
    expect(pedidas.map(({ cuerpo }) => (cuerpo as { version: number }).version)).toEqual([0, 0])
    retencion.soltar(respuestaJson(200, { sesionesProgramadas: 2, sesionesConservadas: 0 }))
    await waitFor(() => expect(aviso.success).toHaveBeenCalled())
  })
})

describe("ATQ-1JB-11 · El foco tras la cola con la vecina abierta (sin «Editar»)", () => {
  it("ATQ-1JB-11: tras guardar la cola desde la 21, la vecina (la suelta del 4 de enero, ya abierta) recibe el foco en la fila o en un control suyo, nunca <body>", async () => {
    await montar((estado) => {
      const vecina = claseDe(estado).proximas.find((s) => s.id === idSesion(9))
      if (vecina === undefined) throw new Error("Precondición: la vecina")
      vecina.abierta = true
    })
    const vecina = laFila(idSesion(9))
    expect(within(vecina).queryByRole("button", { name: /^Editar/ })).toBeNull()
    const { formulario } = abrirLaCola()
    // Un solo lunes (el 21), para que la vecina del ancla sea la suelta del 4 de enero.
    cambiar(formulario, "Fecha de fin", "2026-12-21")
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar cambios" }))
    await waitFor(() =>
      expect(aviso.success).toHaveBeenCalledWith("Cambios guardados en 1 clase en vivo."),
    )
    await waitFor(() => expect(filaPorId(idSesion(21))).toBeNull())
    await waitFor(() => expect(document.activeElement).not.toBe(document.body))
    const activo = document.activeElement
    expect(
      activo === laFila(idSesion(9)) || laFila(idSesion(9)).contains(activo),
      `El foco quedó en ${activo?.tagName ?? "nada"} «${activo?.textContent ?? ""}»`,
    ).toBe(true)
  })
})

describe("ATQ-1JB-12 · Los códigos que redirigen no avisan", () => {
  it.each([
    ["programar la serie", "ACCESO_RESTRINGIDO"],
    ["guardar la cola", "ACCESO_RESTRINGIDO"],
    ["cancelar la cola", "ACCESO_RESTRINGIDO"],
    ["programar la serie", "CAMBIO_DE_CONTRASENA_REQUERIDO"],
    ["guardar la cola", "CAMBIO_DE_CONTRASENA_REQUERIDO"],
    ["cancelar la cola", "CAMBIO_DE_CONTRASENA_REQUERIDO"],
  ] as const)(
    "ATQ-1JB-12 (%s, %s): sin aviso ni mensaje en la vista; apiClient redirige",
    async (accion, codigo) => {
      const { estado } = await montar()
      estado.falla = ({ metodo, url }) => {
        const esLaEscritura =
          (accion === "programar la serie" &&
            metodo === "POST" &&
            url.pathname.endsWith("/series-en-vivo")) ||
          (accion === "guardar la cola" &&
            metodo === "PUT" &&
            url.pathname.endsWith("/siguientes")) ||
          (accion === "cancelar la cola" &&
            metodo === "DELETE" &&
            url.pathname.endsWith("/siguientes"))
        return esLaEscritura ? errorJson(403, codigo) : null
      }
      let contenedor: HTMLElement
      if (accion === "programar la serie") {
        contenedor = formularioDeProgramar()
        llenarSerie(contenedor)
        fireEvent.click(
          within(contenedor).getByRole("button", { name: "Programar 2 clases en vivo" }),
        )
      } else if (accion === "guardar la cola") {
        contenedor = abrirLaCola().formulario
        fireEvent.click(within(contenedor).getByRole("button", { name: "Guardar cambios" }))
      } else {
        contenedor = await abrirConfirmacion()
        elegirAlcance(contenedor, "Esta y las siguientes")
        fireEvent.click(within(contenedor).getByRole("button", { name: "Sí, cancelar clases" }))
      }
      await waitFor(() => expect(vi.mocked(irA)).toHaveBeenCalled())
      await reposar()
      expect(aviso.error).not.toHaveBeenCalled()
      expect(within(contenedor).queryAllByRole("alert")).toEqual([])
    },
  )
})

describe("ATQ-1JB-13 · La etiqueta con los siete días", () => {
  it("ATQ-1JB-13: con los siete días en otro orden, «Se repite todos los días hasta el …»", async () => {
    await montar((estado) => {
      serieDe(estado).dias = [7, 6, 5, 4, 3, 2, 1]
      serieDe(estado).hasta = "2026-12-21"
    })
    expect(
      within(laFila(idSesion(21))).getByText(
        `Se repite todos los días hasta el ${fechaDeFinVisible("2026-12-21")}`,
      ),
    ).toBeInTheDocument()
  })
})

describe("ATQ-1JB-14 · VALIDACION fuera de contrato en la confirmación de la cola", () => {
  it.each([
    ["un campo que nadie pinta", "zona: La zona horaria no es válida"],
    ["un mensaje vacío", ""],
    ["solo espacios", "   "],
    ["un prefijo con ruta", "dias.0: Elige al menos un día"],
  ] as const)(
    "ATQ-1JB-14 (%s): un solo aviso legible, la confirmación sigue y el botón sale de la espera",
    async (_caso, mensaje) => {
      const { estado } = await montar()
      estado.falla = ({ metodo, url }) =>
        metodo === "DELETE" && url.pathname.endsWith("/siguientes")
          ? errorJson(400, "VALIDACION", mensaje)
          : null
      const fila = await abrirConfirmacion()
      elegirAlcance(fila, "Esta y las siguientes")
      const boton = within(fila).getByRole("button", { name: "Sí, cancelar clases" })
      fireEvent.click(boton)
      await waitFor(() => expect(aviso.error).toHaveBeenCalledTimes(1))
      await waitFor(() => expect(boton).not.toHaveAttribute("aria-busy"))
      const texto = aviso.error.mock.calls[0]?.[0] as unknown
      expect(typeof texto).toBe("string")
      expect(String(texto).trim()).not.toBe("")
      expect(String(texto)).not.toMatch(/^[a-zA-Z.0-9]+:/)
      expect(within(fila).getByRole("button", { name: "Sí, cancelar clases" })).toBe(boton)
    },
  )
})
