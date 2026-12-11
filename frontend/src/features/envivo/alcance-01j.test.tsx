// ENVIVO-01jb (§E10.9, §E10.11): editar y cancelar con alcance en la página «Clases en vivo», con el router
// real (`rutas`) y el QueryClient de app/providers.tsx: la etiqueta «Se repite …» (VIVO-1JB-12), dónde
// aparece el alcance y la zona de la serie (13), cambiar la cola (14), SERIE_MODIFICADA (15), los demás
// errores (16), cancelar con alcance (17), cambiar de alcance (18), la vista desmontada o en solo lectura
// (19) y los VALIDACION fuera de contrato de «Esta y las siguientes» y de la confirmación (10). Date fijo
// (N-38); la zona, la real del proceso.
import { expandirSerie, fechaLocal } from "@campus/shared"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { ApiError } from "@/services/apiClient"
import { claveSesiones } from "@/services/envivoService"
import { irA } from "@/services/navegacion"

import {
  GENERICOS_DE_SERIES,
  GENERICOS_DE_SERIES_SIN_PROMESA,
  TEXTOS_EN_VIVO,
  TEXTOS_SERIES,
  TRADUCCION_DE_ERRORES_EN_VIVO,
} from "./data"
import {
  fechaDeFinVisible,
  mensajeDeErrorDeSerie,
  mensajeDeErrorEnVivo,
  nombreDeLaZona,
  textoDeLaRepeticion,
  zonaDelNavegador,
} from "./lib"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

// ---------- El servidor doble de «Clases en vivo» con las series (rutas 1 a 5 de 01b y 22 a 24 de 01ja) ----------

type Rol = "estudiante" | "maestro" | "admin"
type Momento = "proximas" | "pasadas"

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
const BASES: Record<Rol, string> = {
  estudiante: "/estudiante/clases",
  maestro: "/maestro/clases",
  admin: "/admin/clases",
}
const MAESTRO = { id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }
const ESPERA = { timeout: 5000 }
// Lunes 7 de diciembre de 2026, 10:00 en la hora local (reloj fijo, que avanza con el tiempo real).
const AHORA = new Date(2026, 11, 7, 10, 0)
const ARCHIVADA_EN = "2026-11-20T15:00:00.000Z"

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const errorJson = (estado: number, codigo: string, mensaje = "Texto del servidor") =>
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
  serieId?: string | undefined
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
const S_SIN_ZONA = idSerie(2)
const S_SIN_VERSION = idSerie(3)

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
    archivada: false,
    // Una serie de America/Mexico_City los lunes a las 00:30 (06:30 UTC), del 14 al 28 de diciembre.
    proximas: [
      sesion(1, enDias(0)),
      sesion(2, enDias(1)),
      sesion(14, "2026-12-14T06:30:00.000Z", { titulo: "Álgebra 14", serieId: S1 }),
      sesion(21, "2026-12-21T06:30:00.000Z", { titulo: "Álgebra 21", serieId: S1 }),
      sesion(28, "2026-12-28T06:30:00.000Z", { titulo: "Álgebra 28", serieId: S1 }),
      sesion(9, new Date(2027, 0, 4, 18, 0).toISOString()),
      sesion(41, new Date(2027, 0, 11, 18, 0).toISOString(), {
        titulo: "Física sin zona",
        serieId: S_SIN_ZONA,
      }),
      sesion(42, new Date(2027, 0, 18, 18, 0).toISOString(), {
        titulo: "Física sin versión",
        serieId: S_SIN_VERSION,
      }),
    ],
    pasadas: [
      sesion(30, "2026-11-30T06:30:00.000Z", { titulo: "Álgebra 30", serieId: S1, abierta: true }),
      sesion(23, "2026-11-23T06:30:00.000Z", { titulo: "Álgebra 23", serieId: S1 }),
      sesion(3, enDias(-1), { abierta: true }),
    ],
    series: {
      [S1]: { id: S1, dias: [1], hasta: "2026-12-28", zona: "America/Mexico_City", version: 0 },
      [S_SIN_ZONA]: { id: S_SIN_ZONA, dias: [1], hasta: "2027-01-11", version: 0 },
      [S_SIN_VERSION]: {
        id: S_SIN_VERSION,
        dias: [1],
        hasta: "2027-01-18",
        zona: "America/Mexico_City",
      },
    } as Record<string, SerieDoble>,
    falla: (() => null) as (llamada: Llamada) => Response | Promise<Response> | null,
    inesperadas: [] as string[],
    siguiente: 100,
  }
  const vista = (s: SesionDoble) => {
    const serie = s.serieId === undefined ? undefined : estado.series[s.serieId]
    const deLaSerie =
      serie === undefined
        ? {}
        : {
            serie:
              rol === "estudiante"
                ? { id: serie.id, dias: serie.dias, hasta: serie.hasta }
                : { ...serie },
          }
    if (rol === "estudiante") {
      return {
        id: s.id,
        titulo: s.titulo,
        inicio: s.inicio,
        duracionMinutos: s.duracionMinutos,
        abierta: s.abierta,
        puedeGestionar: false,
        puedeIniciar: false,
        ...deLaSerie,
      }
    }
    return {
      id: s.id,
      titulo: s.titulo,
      inicio: s.inicio,
      duracionMinutos: s.duracionMinutos,
      abierta: s.abierta,
      version: s.version,
      puedeGestionar: !s.abierta,
      puedeIniciar: true,
      ...deLaSerie,
    }
  }
  const buscar = (id: string) => {
    for (const momento of ["proximas", "pasadas"] as const) {
      const fila = estado[momento].find((s) => s.id === id)
      if (fila !== undefined) return { fila, momento }
    }
    return null
  }
  const colaDe = (ancla: SesionDoble) =>
    estado.proximas.filter((fila) => fila.serieId === ancla.serieId && fila.inicio >= ancla.inicio)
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
    const base = `/api/clases/${CLASE_ID}`
    if (url.pathname === base && metodo === "GET") {
      return respuestaJson(200, {
        clase: {
          id: CLASE_ID,
          nombre: "Historia",
          descripcion: null,
          maestro: MAESTRO,
          maestros: [MAESTRO],
          archivadaEn: estado.archivada ? ARCHIVADA_EN : null,
        },
      })
    }
    if (url.pathname === `${base}/codigo`) return respuestaJson(200, { codigo: "ABCDEFG" })
    if (url.pathname === `${base}/publicaciones` && metodo === "GET") {
      return respuestaJson(200, { publicaciones: [], siguienteCursor: null })
    }
    if (url.pathname === `${base}/sesiones-en-vivo` && metodo === "GET") {
      const momento = url.searchParams.get("momento") as Momento
      const filas = estado[momento]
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
      for (const instante of inicios) {
        estado.siguiente += 1
        estado.proximas.push(
          sesion(estado.siguiente, instante.toISOString(), { titulo: datos.titulo, serieId }),
        )
      }
      ordenar(estado.proximas, "proximas")
      return respuestaJson(201, { sesionesProgramadas: inicios.length })
    }
    const deLaSesion = /^\/sesiones-en-vivo\/([^/]+)(\/siguientes)?$/.exec(
      url.pathname.slice(base.length),
    )
    if (deLaSesion !== null) {
      const encontrada = buscar(deLaSesion[1] ?? "")
      if (encontrada === null) return errorJson(404, "SESION_NO_ENCONTRADA")
      const { fila, momento } = encontrada
      const serie = fila.serieId === undefined ? undefined : estado.series[fila.serieId]
      if (deLaSesion[2] === "/siguientes") {
        if (serie === undefined) return errorJson(409, "SESION_SIN_SERIE")
        if (fila.abierta) return errorJson(409, "SESION_YA_INICIADA")
        if (momento === "pasadas") return errorJson(409, "SESION_TERMINADA")
        const cola = colaDe(fila)
        const candidatas = cola.filter((s) => !s.abierta)
        const conservadas = cola.length - candidatas.length
        if (metodo === "DELETE") {
          estado.proximas = estado.proximas.filter((s) => !candidatas.includes(s))
          return respuestaJson(200, {
            sesionesCanceladas: candidatas.length,
            sesionesConservadas: conservadas,
          })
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
        estado.proximas = estado.proximas.filter((s) => !candidatas.includes(s))
        for (const instante of inicios) {
          estado.siguiente += 1
          estado.proximas.push(
            sesion(estado.siguiente, instante.toISOString(), {
              titulo: datos.titulo,
              duracionMinutos: datos.duracionMinutos,
              serieId: serie.id,
            }),
          )
        }
        ordenar(estado.proximas, "proximas")
        serie.dias = datos.dias
        serie.hasta = datos.hasta
        serie.version = (serie.version ?? 0) + 1
        return respuestaJson(200, {
          sesionesProgramadas: inicios.length,
          sesionesConservadas: conservadas,
        })
      }
      if (fila.abierta) return errorJson(409, "SESION_YA_INICIADA")
      if (metodo === "DELETE") {
        estado[momento] = estado[momento].filter((s) => s.id !== fila.id)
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
        ordenar(estado[momento], momento)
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
const siguientesPedidas = (fetchMock: FetchMock, metodo: "PUT" | "DELETE") =>
  llamadasDe(fetchMock, metodo, "/siguientes")
const deUnaSola = (fetchMock: FetchMock, metodo: "PUT" | "DELETE", id: string) =>
  llamadasDe(fetchMock, metodo, `/sesiones-en-vivo/${id}`)
const pedidasDelDetalle = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "GET", `/api/clases/${CLASE_ID}`)

const EN_VIVO = (rol: Rol) => `${BASES[rol]}/${CLASE_ID}/en-vivo`
const AVISOS = (rol: Rol) => `${BASES[rol]}/${CLASE_ID}`

const nuevoCliente = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
  })

const reposar = (ms = 150) => act(() => new Promise((resolver) => setTimeout(resolver, ms)))

const montar = async (rol: Rol, servidor: Servidor = crearServidor(rol), cliente?: QueryClient) => {
  const { rutas } = await import("@/app/router")
  const router = createMemoryRouter(rutas, { initialEntries: [EN_VIVO(rol)] })
  const arbol = <RouterProvider router={router} />
  render(
    cliente === undefined ? (
      <Providers>{arbol}</Providers>
    ) : (
      <QueryClientProvider client={cliente}>{arbol}</QueryClientProvider>
    ),
  )
  await screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)
  await screen.findByRole("heading", { level: 4, name: "Álgebra 21" }, ESPERA)
  await screen.findByRole("heading", { level: 4, name: "Álgebra 23" }, ESPERA)
  return { ...servidor, router }
}

const listaDe = (nombre: "Próximas" | "Anteriores") => {
  const seccion = screen.getByRole("heading", { level: 3, name: nombre }).closest("section")
  if (seccion === null) throw new Error(`Precondición: la lista «${nombre}»`)
  return seccion
}

const filaDe = async (titulo: string) => {
  const encabezado = await screen.findByRole("heading", { level: 4, name: titulo }, ESPERA)
  const fila = encabezado.closest("li")
  if (fila === null) throw new Error(`Precondición: la fila «${titulo}»`)
  return fila
}
const filaPorId = (id: string) => {
  const fila = document.querySelector<HTMLElement>(`[data-sesion-id="${id}"]`)
  if (fila === null) throw new Error(`Precondición: la fila ${id}`)
  return fila
}

const formularioDeLaFila = (fila: HTMLElement) => {
  const formulario = fila.querySelector("form")
  if (formulario === null) throw new Error("Precondición: el formulario de edición de la fila")
  return formulario
}

const abrirEdicion = async (titulo: string) => {
  const fila = await filaDe(titulo)
  fireEvent.click(within(fila).getByRole("button", { name: `Editar ${titulo}` }))
  return { fila, formulario: formularioDeLaFila(fila) }
}

const abrirConfirmacion = async (titulo: string) => {
  const fila = await filaDe(titulo)
  fireEvent.click(within(fila).getByRole("button", { name: `Cancelar clase ${titulo}` }))
  await waitFor(() =>
    expect(document.activeElement).toBe(within(fila).getByRole("button", { name: "No cancelar" })),
  )
  return fila
}

const radio = (contenedor: HTMLElement, nombre: "Solo esta" | "Esta y las siguientes") =>
  within(contenedor).getByRole("radio", { name: nombre }) as HTMLInputElement
const elegirAlcance = (contenedor: HTMLElement, nombre: "Solo esta" | "Esta y las siguientes") => {
  const control = radio(contenedor, nombre)
  control.focus()
  fireEvent.click(control)
  return control
}

const campo = (formulario: HTMLElement, etiqueta: string) =>
  within(formulario).getByLabelText(etiqueta) as HTMLInputElement | HTMLSelectElement
const casilla = (formulario: HTMLElement, dia: string) =>
  within(formulario).getByRole("checkbox", { name: dia }) as HTMLInputElement
const cambiar = (formulario: HTMLElement, etiqueta: string, valor: string) => {
  fireEvent.change(campo(formulario, etiqueta), { target: { value: valor } })
}
const botonGuardar = (formulario: HTMLElement) =>
  within(formulario).getByRole("button", { name: "Guardar cambios" })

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

// «Esta y las siguientes» desde «Álgebra 21», a martes y jueves a las 19:00 hasta el 8 de enero.
const abrirLaCola = async (titulo = "Álgebra 21") => {
  const abierta = await abrirEdicion(titulo)
  elegirAlcance(abierta.formulario, "Esta y las siguientes")
  return abierta
}
const cambiarLaCola = (formulario: HTMLElement) => {
  fireEvent.click(casilla(formulario, "Lunes"))
  fireEvent.click(casilla(formulario, "Martes"))
  fireEvent.click(casilla(formulario, "Jueves"))
  cambiar(formulario, "Hora", "19:00")
  cambiar(formulario, "Fecha de fin", "2027-01-08")
}

const avisosDeError = () => aviso.error.mock.calls.map(([texto]) => texto as unknown)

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

const RE20 = TEXTOS_SERIES.serieModificada
const RE25 = GENERICOS_DE_SERIES.guardar
const RE26 = GENERICOS_DE_SERIES.cancelar
const T01 = "Escribe el título de la clase en vivo"
const T39 = TEXTOS_EN_VIVO.recargaTrasConflictoFallida
const T37 = TRADUCCION_DE_ERRORES_EN_VIVO.textosPorCampo.claseId ?? "Precondición: T-37"
const textoDe = (codigo: string, accion: "guardar" | "cancelar", estadoHttp = 409) =>
  mensajeDeErrorDeSerie(new ApiError(codigo, "x", estadoHttp), accion)
const ETIQUETA_S1 = () => textoDeLaRepeticion({ id: S1, dias: [1], hasta: "2026-12-28" })

describe("VIVO-1JB-12 · La etiqueta «Se repite …»", () => {
  it.each(["estudiante", "maestro", "admin"] as const)(
    "VIVO-1JB-12 (%s): RE-19 en las dos listas para una sesión de una serie, y nada para una suelta",
    async (rol) => {
      await montar(rol)
      const etiqueta = ETIQUETA_S1()
      expect(etiqueta).toBe(`Se repite los lunes hasta el ${fechaDeFinVisible("2026-12-28")}`)
      for (const titulo of ["Álgebra 14", "Álgebra 21", "Álgebra 28"]) {
        expect(within(await filaDe(titulo)).getByText(etiqueta)).toBeInTheDocument()
      }
      expect(within(listaDe("Próximas")).getAllByText(etiqueta)).toHaveLength(3)
      expect(within(listaDe("Anteriores")).getAllByText(etiqueta)).toHaveLength(2)
      for (const titulo of ["Clase 1", "Clase 2", "Clase 3"]) {
        expect(within(await filaDe(titulo)).queryByText(/^Se repite/)).toBeNull()
      }
    },
  )
})

describe("VIVO-1JB-13 · Dónde aparece el alcance", () => {
  it("VIVO-1JB-13 (a): el maestro lo ve en «Próximas» al editar y al cancelar una sesión de una serie; no en una suelta ni en «Anteriores»", async () => {
    await montar("maestro")
    const { formulario } = await abrirEdicion("Álgebra 21")
    expect(within(formulario).getByRole("group", { name: "¿Qué clases cambian?" })).toBeVisible()
    expect(radio(formulario, "Solo esta").checked).toBe(true)
    expect(radio(formulario, "Esta y las siguientes").checked).toBe(false)
    fireEvent.click(within(formulario).getByRole("button", { name: "Cancelar" }))

    const suelta = await abrirEdicion("Clase 2")
    expect(within(suelta.formulario).queryByRole("radio")).toBeNull()
    fireEvent.click(within(suelta.formulario).getByRole("button", { name: "Cancelar" }))

    const fila = await abrirConfirmacion("Álgebra 21")
    expect(within(fila).getByRole("group", { name: "¿Qué clases se cancelan?" })).toBeVisible()
    expect(radio(fila, "Solo esta").checked).toBe(true)
    fireEvent.click(within(fila).getByRole("button", { name: "No cancelar" }))

    const anterior = await abrirConfirmacion("Álgebra 23")
    expect(within(anterior).queryByRole("radio")).toBeNull()
    expect(within(anterior).getByRole("button", { name: "Sí, cancelar clase" })).toBeVisible()
    expect(
      within(await filaDe("Álgebra 23")).queryByRole("button", { name: "Editar Álgebra 23" }),
    ).toBeNull()
  })

  it("VIVO-1JB-13 (b): el alumno no tiene «Editar» ni «Cancelar clase»; en la clase archivada, nadie", async () => {
    await montar("estudiante")
    expect(within(listaDe("Próximas")).queryAllByRole("button", { name: /^Editar/ })).toEqual([])
    expect(within(listaDe("Próximas")).queryAllByRole("radio")).toEqual([])
    cleanup()
    const servidor = crearServidor("maestro")
    servidor.estado.archivada = true
    await montar("maestro", servidor)
    await waitFor(() => expect(within(listaDe("Próximas")).queryAllByRole("button")).toEqual([]))
  })

  it.each([
    ["sin zona", "Física sin zona", 41],
    ["sin versión", "Física sin versión", 42],
  ] as const)(
    "VIVO-1JB-13 (c, N-46): una fila con serie %s no ofrece el alcance: editar es la ruta 3 y cancelar la 4, sin …/siguientes",
    async (_nombre, titulo, n) => {
      const { fetchMock } = await montar("maestro")
      const { formulario } = await abrirEdicion(titulo)
      expect(within(formulario).queryByRole("radio")).toBeNull()
      cambiar(formulario, "Título", `${titulo} bis`)
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(TEXTOS_EN_VIVO.guardados))
      expect(deUnaSola(fetchMock, "PUT", idSesion(n))).toHaveLength(1)
      const fila = await abrirConfirmacion(`${titulo} bis`)
      expect(within(fila).queryByRole("radio")).toBeNull()
      fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
      await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(TEXTOS_EN_VIVO.cancelada))
      expect(deUnaSola(fetchMock, "DELETE", idSesion(n))).toHaveLength(1)
      expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
      expect(siguientesPedidas(fetchMock, "DELETE")).toHaveLength(0)
    },
  )

  it("VIVO-1JB-13 (d): «Solo esta» es el PUT de la ruta 3; «Esta y las siguientes», el PUT …/siguientes con el cuerpo exacto (la versión de la serie, sin zona), y el botón sigue siendo «Guardar cambios»", async () => {
    const { fetchMock } = await montar("maestro")
    const una = await abrirEdicion("Álgebra 14")
    cambiar(una.formulario, "Título", "Álgebra catorce")
    fireEvent.click(botonGuardar(una.formulario))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(TEXTOS_EN_VIVO.guardados))
    expect(deUnaSola(fetchMock, "PUT", idSesion(14))).toHaveLength(1)
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)

    const { formulario } = await abrirLaCola()
    expect(campo(formulario, "Hora").value).toBe("00:30")
    expect(casilla(formulario, "Lunes").checked).toBe(true)
    expect(campo(formulario, "Fecha de fin").value).toBe("2026-12-28")
    expect(within(formulario).queryByLabelText("Fecha de inicio")).toBeNull()
    expect(
      within(formulario).getByText(`Desde el ${fechaDeFinVisible("2026-12-21")}`),
    ).toBeInTheDocument()
    cambiarLaCola(formulario)
    expect(botonGuardar(formulario)).toBeInTheDocument()
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
    const [pedida] = siguientesPedidas(fetchMock, "PUT")
    expect(pedida?.url.pathname).toBe(
      `/api/clases/${CLASE_ID}/sesiones-en-vivo/${idSesion(21)}/siguientes`,
    )
    expect(pedida?.cuerpo).toEqual({
      titulo: "Álgebra 21",
      duracionMinutos: 60,
      dias: [2, 4],
      hora: "19:00",
      hasta: "2027-01-08",
      version: 0,
    })
  })

  it("VIVO-1JB-13 (e): la zona de la serie (America/Mexico_City, lunes 00:30): «Hora» 00:30 y «Lunes» marcado; RE-30 si y solo si la zona del proceso es otra", async () => {
    await montar("maestro")
    const { formulario } = await abrirLaCola()
    expect(campo(formulario, "Hora").value).toBe("00:30")
    expect(casilla(formulario, "Lunes").checked).toBe(true)
    const re30 = TEXTOS_SERIES.zonaDeLaSerie(nombreDeLaZona("America/Mexico_City"))
    const resuelta = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Mexico_City",
    }).resolvedOptions().timeZone
    const esLaDelProceso = resuelta === zonaDelNavegador()
    if (esLaDelProceso) expect(within(formulario).queryByText(re30)).toBeNull()
    if (!esLaDelProceso) expect(within(formulario).getByText(re30)).toBeInTheDocument()
  })

  it("VIVO-1JB-13 (f): con una zona elegida distinta de la del proceso, RE-30 siempre está; con la del proceso, y con ella en minúsculas, no está (O-09)", async () => {
    const delProceso = zonaDelNavegador()
    const ajena = delProceso === "Pacific/Kiritimati" ? "America/Mexico_City" : "Pacific/Kiritimati"
    const enMinusculas = delProceso.toLowerCase()
    const resuelta = new Intl.DateTimeFormat("en-US", { timeZone: enMinusculas }).resolvedOptions()
      .timeZone
    expect(resuelta, "Precondición: la forma en minúsculas resuelve a la zona del proceso").toBe(
      delProceso,
    )
    const servidor = crearServidor("maestro")
    const casos = [
      { n: 61, titulo: "Serie ajena", zona: ajena },
      { n: 62, titulo: "Serie del proceso", zona: delProceso },
      { n: 63, titulo: "Serie en minúsculas", zona: enMinusculas },
    ]
    for (const caso of casos) {
      servidor.estado.series[idSerie(caso.n)] = {
        id: idSerie(caso.n),
        dias: [1, 2, 3, 4, 5, 6, 7],
        hasta: "2027-02-26",
        zona: caso.zona,
        version: 0,
      }
      servidor.estado.proximas.push(
        sesion(caso.n, new Date(2027, 1, caso.n - 40, 12, 0).toISOString(), {
          titulo: caso.titulo,
          serieId: idSerie(caso.n),
        }),
      )
    }
    ordenar(servidor.estado.proximas, "proximas")
    await montar("maestro", servidor)
    const conAviso = await abrirLaCola("Serie ajena")
    expect(
      within(conAviso.formulario).getByText(TEXTOS_SERIES.zonaDeLaSerie(nombreDeLaZona(ajena))),
    ).toBeInTheDocument()
    expect(campo(conAviso.formulario, "Hora").getAttribute("aria-describedby")).toMatch(/-zona$/)
    fireEvent.click(within(conAviso.formulario).getByRole("button", { name: "Cancelar" }))
    for (const titulo of ["Serie del proceso", "Serie en minúsculas"]) {
      const { formulario } = await abrirLaCola(titulo)
      expect(
        within(formulario).queryByText(/^Los días y la hora son de la zona horaria/),
      ).toBeNull()
      fireEvent.click(within(formulario).getByRole("button", { name: "Cancelar" }))
    }
  })
})

describe("VIVO-1JB-14 · Cambiar la cola con éxito", () => {
  it("VIVO-1JB-14 (a): RE-23; la cola cargada sale en el acto, el foco va a «Editar» de la vecina y las filas nuevas llegan con la recarga sin moverlo", async () => {
    const { estado, fetchMock } = await montar("maestro")
    const { formulario } = await abrirLaCola()
    cambiarLaCola(formulario)
    const recarga = retenida()
    let retener = false
    estado.falla = ({ metodo, url }) =>
      retener && metodo === "GET" && url.searchParams.get("momento") === "proximas"
        ? recarga.promesa
        : null
    const antes = listasPedidas(fetchMock, "proximas").length
    retener = true
    const boton = botonGuardar(formulario)
    boton.focus()
    fireEvent.click(boton)
    await waitFor(() =>
      expect(aviso.success).toHaveBeenCalledWith("Cambios guardados en 6 clases en vivo."),
    )
    await waitFor(() =>
      expect(screen.queryByRole("heading", { level: 4, name: "Álgebra 21" })).toBeNull(),
    )
    expect(screen.queryByRole("heading", { level: 4, name: "Álgebra 28" })).toBeNull()
    expect(await filaDe("Álgebra 14")).toBeInTheDocument()
    const vecina = within(await filaDe("Clase 9")).getByRole("button", { name: "Editar Clase 9" })
    await waitFor(() => expect(document.activeElement).toBe(vecina))
    await waitFor(() => expect(listasPedidas(fetchMock, "proximas")).toHaveLength(antes + 1))
    retener = false
    recarga.soltar(listaActual(fetchMock))
    await waitFor(() =>
      expect(screen.getAllByRole("heading", { level: 4, name: "Álgebra 21" })).toHaveLength(6),
    )
    await reposar()
    expect(document.activeElement).toBe(vecina)
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it.each([
    [0, "Cambios guardados en 3 clases en vivo."],
    [
      1,
      "Cambios guardados en 3 clases en vivo. 1 ya se había abierto o ya había terminado y no cambió.",
    ],
    [
      2,
      "Cambios guardados en 3 clases en vivo. 2 ya se habían abierto o ya habían terminado y no cambiaron.",
    ],
  ])("VIVO-1JB-14 (b): con %i conservadas, RE-23 dice «%s»", async (conservadas, texto) => {
    const { estado } = await montar("maestro")
    estado.falla = ({ metodo, url }) =>
      metodo === "PUT" && url.pathname.endsWith("/siguientes")
        ? respuestaJson(200, { sesionesProgramadas: 3, sesionesConservadas: conservadas })
        : null
    const { formulario } = await abrirLaCola()
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(texto))
    expect(aviso.success).toHaveBeenCalledTimes(1)
  })

  it("VIVO-1JB-14 (c): si no queda ninguna fila, el foco va al h3 «Próximas»", async () => {
    const servidor = crearServidor("maestro")
    servidor.estado.proximas = servidor.estado.proximas.filter((s) => s.serieId === S1)
    const { estado, fetchMock } = await montar("maestro", servidor)
    const recarga = retenida()
    const { formulario } = await abrirLaCola("Álgebra 14")
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" && url.searchParams.get("momento") === "proximas" ? recarga.promesa : null
    const boton = botonGuardar(formulario)
    boton.focus()
    fireEvent.click(boton)
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("heading", { level: 3, name: "Próximas" }),
      ),
    )
    estado.falla = () => null
    recarga.soltar(listaActual(fetchMock))
    await screen.findAllByRole("heading", { level: 4, name: "Álgebra 14" }, ESPERA)
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 3, name: "Próximas" }))
  })

  it("VIVO-1JB-14 (d): con dos páginas cargadas y otra por pedir, «Ver más» espera a la recarga (enEspera) y la recarga no da T-18", async () => {
    const servidor = crearServidor("maestro")
    for (let n = 0; n < 40; n += 1) {
      servidor.estado.proximas.push(
        sesion(200 + n, new Date(2027, 1, 1 + n, 18, 0).toISOString(), {
          titulo: `Relleno ${String(n)}`,
        }),
      )
    }
    servidor.estado.proximas.push(
      sesion(250, new Date(2027, 3, 1, 18, 0).toISOString(), { titulo: "La última" }),
    )
    ordenar(servidor.estado.proximas, "proximas")
    const { estado, fetchMock } = await montar("maestro", servidor)
    const verMas = within(listaDe("Próximas")).getByRole("button", {
      name: "Ver más clases próximas",
    })
    fireEvent.click(verMas)
    await filaDe("Relleno 31")
    expect(screen.queryByRole("heading", { level: 4, name: "La última" })).toBeNull()
    const { formulario } = await abrirLaCola()
    cambiarLaCola(formulario)
    const recarga = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "GET" &&
      url.searchParams.get("momento") === "proximas" &&
      url.searchParams.get("cursor") === null
        ? recarga.promesa
        : null
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(aviso.success).toHaveBeenCalled())
    const enRecarga = within(listaDe("Próximas")).getByRole("button", {
      name: "Ver más clases próximas",
    })
    await waitFor(() => expect(enRecarga).toHaveAttribute("aria-busy", "true"))
    const pedidasConCursor = listasPedidas(fetchMock, "proximas").filter(
      ({ url }) => url.searchParams.get("cursor") !== null,
    ).length
    fireEvent.click(enRecarga)
    await reposar()
    expect(
      listasPedidas(fetchMock, "proximas").filter(
        ({ url }) => url.searchParams.get("cursor") !== null,
      ),
    ).toHaveLength(pedidasConCursor)
    estado.falla = () => null
    recarga.soltar(listaActual(fetchMock))
    await waitFor(() =>
      expect(screen.getAllByRole("heading", { level: 4, name: "Álgebra 21" })).toHaveLength(6),
    )
    await filaDe("Relleno 27")
    await reposar()
    expect(screen.queryByText(TEXTOS_EN_VIVO.cursorVencido)).toBeNull()
    expect(enRecarga).not.toHaveAttribute("aria-busy")
    const conCursor = listasPedidas(fetchMock, "proximas").filter(
      ({ url }) => url.searchParams.get("cursor") !== null,
    )
    expect(conCursor.length).toBeGreaterThanOrEqual(2)
  })
})

describe("VIVO-1JB-14 · Doble envío de «Esta y las siguientes»", () => {
  it("VIVO-1JB-14 (e): dos envíos seguidos de «Guardar cambios» con «Esta y las siguientes» mandan un solo PUT …/siguientes", async () => {
    const { estado, fetchMock } = await montar("maestro")
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "PUT" && url.pathname.endsWith("/siguientes") ? retencion.promesa : null
    const { formulario } = await abrirLaCola()
    const boton = botonGuardar(formulario)
    fireEvent.submit(formulario)
    fireEvent.submit(formulario)
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
    await waitFor(() => expect(boton).toHaveAttribute("aria-busy", "true"))
    fireEvent.submit(formulario)
    await reposar()
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
    retencion.soltar(errorJson(500, "ERROR_INTERNO"))
    await waitFor(() => expect(boton).not.toHaveAttribute("aria-busy"))
  })
})

// La primera página de «Próximas» con el estado del servidor en el momento de soltarla (la pide el
// doble mismo, sin pasar por la retención: quien la llama ya quitó la falla).
const listaActual = (fetchMock: FetchMock): Promise<Response> =>
  fetchMock(`/api/clases/${CLASE_ID}/sesiones-en-vivo?momento=proximas&limite=20`)

describe("VIVO-1JB-15 · SERIE_MODIFICADA", () => {
  it("VIVO-1JB-15 (a): RE-20 y un GET de la lista; con la serie en otra versión, los valores nuevos y el foco en «Título»", async () => {
    const { estado, fetchMock } = await montar("maestro")
    const { fila, formulario } = await abrirLaCola()
    cambiarLaCola(formulario)
    estado.falla = ({ metodo, url }) => {
      if (metodo !== "PUT" || !url.pathname.endsWith("/siguientes")) return null
      const serie = estado.series[S1]
      const ancla = estado.proximas.find((s) => s.id === idSesion(21))
      if (serie === undefined || ancla === undefined) throw new Error("Precondición: la serie")
      serie.version = 1
      serie.hasta = "2027-01-04"
      ancla.titulo = "Álgebra nueva"
      return errorJson(409, "SERIE_MODIFICADA")
    }
    const antes = listasPedidas(fetchMock, "proximas").length
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE20]))
    await waitFor(() => expect(listasPedidas(fetchMock, "proximas")).toHaveLength(antes + 1))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra nueva"))
    expect(campo(formulario, "Fecha de fin").value).toBe("2027-01-04")
    expect(campo(formulario, "Hora").value).toBe("00:30")
    expect(casilla(formulario, "Lunes").checked).toBe(true)
    expect(casilla(formulario, "Martes").checked).toBe(false)
    await waitFor(() => expect(document.activeElement).toBe(campo(formulario, "Título")))
    expect(filaPorId(idSesion(21))).toBe(fila)
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1JB-15 (b): con la recarga fallida, T-39; «Guardar cambios» pide la lista sin PUT", async () => {
    const { estado, fetchMock } = await montar("maestro")
    const { formulario } = await abrirLaCola()
    let listaCaida = false
    estado.falla = ({ metodo, url }) => {
      if (metodo === "PUT" && url.pathname.endsWith("/siguientes")) {
        listaCaida = true
        return errorJson(409, "SERIE_MODIFICADA")
      }
      if (listaCaida && metodo === "GET" && url.searchParams.get("momento") === "proximas") {
        return errorJson(500, "ERROR_INTERNO")
      }
      return null
    }
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T39]), ESPERA)
    const puts = siguientesPedidas(fetchMock, "PUT").length
    const listas = listasPedidas(fetchMock, "proximas").length
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(listasPedidas(fetchMock, "proximas").length).toBeGreaterThan(listas))
    await reposar()
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(puts)
  })
})

interface CasoDeError {
  codigo: string
  estadoHttp: number
  // Lo que hace el servidor al responder (la fila ya no está, ya se abrió, ya no es de una serie…).
  efecto: (estado: Estado) => void
  // A qué va el foco: «Iniciar» de la misma fila, el mismo control de la vecina o el h1.
  foco: "iniciar" | "vecina" | "h1"
}

const sacarElAncla = (estado: Estado) => {
  estado.proximas = estado.proximas.filter((s) => s.id !== idSesion(21))
}
const CASOS_DE_ERROR: readonly CasoDeError[] = [
  {
    codigo: "SESION_YA_INICIADA",
    estadoHttp: 409,
    efecto: (estado) => {
      const ancla = estado.proximas.find((s) => s.id === idSesion(21))
      if (ancla !== undefined) ancla.abierta = true
    },
    foco: "iniciar",
  },
  { codigo: "SESION_NO_ENCONTRADA", estadoHttp: 404, efecto: sacarElAncla, foco: "vecina" },
  {
    codigo: "SESION_SIN_SERIE",
    estadoHttp: 409,
    efecto: (estado) => {
      const ancla = estado.proximas.find((s) => s.id === idSesion(21))
      if (ancla !== undefined) ancla.serieId = undefined
    },
    foco: "iniciar",
  },
  { codigo: "SESION_TERMINADA", estadoHttp: 409, efecto: sacarElAncla, foco: "vecina" },
  {
    codigo: "CLASE_ARCHIVADA",
    estadoHttp: 409,
    efecto: (estado) => {
      estado.archivada = true
    },
    foco: "h1",
  },
]

const casosPorAccion = CASOS_DE_ERROR.flatMap((caso) =>
  (["guardar", "cancelar"] as const).map((accion) => ({ ...caso, accion })),
)

describe("VIVO-1JB-16 · Los demás errores al guardar y al cancelar la cola", () => {
  it.each(casosPorAccion)(
    "VIVO-1JB-16 ($codigo, $accion): un aviso con su texto, su destino y su foco",
    async (caso) => {
      const { estado, fetchMock } = await montar("maestro")
      const metodo = caso.accion === "guardar" ? "PUT" : "DELETE"
      estado.falla = (llamada) => {
        if (llamada.metodo !== metodo || !llamada.url.pathname.endsWith("/siguientes")) return null
        caso.efecto(estado)
        return errorJson(caso.estadoHttp, caso.codigo)
      }
      const detalle = pedidasDelDetalle(fetchMock).length
      if (caso.accion === "guardar") {
        const { formulario } = await abrirLaCola()
        const boton = botonGuardar(formulario)
        boton.focus()
        fireEvent.click(boton)
      }
      if (caso.accion === "cancelar") {
        const fila = await abrirConfirmacion("Álgebra 21")
        elegirAlcance(fila, "Esta y las siguientes")
        const boton = within(fila).getByRole("button", { name: "Sí, cancelar clases" })
        boton.focus()
        fireEvent.click(boton)
      }
      const texto = textoDe(caso.codigo, caso.accion, caso.estadoHttp)
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(texto))
      if (caso.codigo === "SESION_TERMINADA") expect(texto).toBe(TEXTOS_SERIES.terminada)
      if (caso.codigo === "SESION_SIN_SERIE") expect(texto).toBe(TEXTOS_SERIES.sinSerie)
      if (caso.foco === "iniciar") {
        await waitFor(() =>
          expect(document.activeElement).toBe(
            within(filaPorId(idSesion(21))).getByRole("button", { name: "Iniciar Álgebra 21" }),
          ),
        )
        expect(filaPorId(idSesion(21)).querySelector("form")).toBeNull()
        expect(within(filaPorId(idSesion(21))).queryByRole("radio")).toBeNull()
      }
      if (caso.foco === "vecina") {
        const control = caso.accion === "guardar" ? "Editar" : "Cancelar clase"
        await waitFor(() =>
          expect(document.activeElement).toBe(
            within(filaPorId(idSesion(28))).getByRole("button", {
              name: `${control} Álgebra 28`,
            }),
          ),
        )
        expect(document.querySelector(`[data-sesion-id="${idSesion(21)}"]`)).toBeNull()
      }
      if (caso.foco === "h1") {
        await waitFor(() =>
          expect(document.activeElement).toBe(
            screen.getByRole("heading", { level: 1, name: "Historia" }),
          ),
        )
        expect(within(listaDe("Próximas")).queryAllByRole("button")).toEqual([])
        expect(pedidasDelDetalle(fetchMock).length).toBe(detalle + 1)
      }
      await reposar(300)
      expect(aviso.error).toHaveBeenCalledTimes(1)
      if (caso.codigo === "SESION_SIN_SERIE") {
        await waitFor(() =>
          expect(within(filaPorId(idSesion(21))).queryByText(/^Se repite/)).toBeNull(),
        )
      }
    },
  )
})

describe("VIVO-1JB-17 · Cancelar con alcance", () => {
  it("VIVO-1JB-17 (a): el texto y el botón cambian con el alcance; el foco empieza en «No cancelar» y se queda en el radio", async () => {
    await montar("maestro")
    const fila = await abrirConfirmacion("Álgebra 21")
    expect(within(fila).getByText(TEXTOS_EN_VIVO.confirmacion)).toBeInTheDocument()
    expect(within(fila).getByRole("button", { name: "Sí, cancelar clase" })).toBeInTheDocument()
    const siguientes = elegirAlcance(fila, "Esta y las siguientes")
    await reposar()
    expect(document.activeElement).toBe(siguientes)
    expect(within(fila).getByText(TEXTOS_SERIES.confirmacionDeLaCola)).toBeInTheDocument()
    expect(within(fila).queryByText(TEXTOS_EN_VIVO.confirmacion)).toBeNull()
    expect(within(fila).getByRole("button", { name: "Sí, cancelar clases" })).toBeInTheDocument()
    expect(within(fila).queryByRole("button", { name: "Sí, cancelar clase" })).toBeNull()
    const soloEsta = elegirAlcance(fila, "Solo esta")
    await reposar()
    expect(document.activeElement).toBe(soloEsta)
    expect(within(fila).getByRole("button", { name: "Sí, cancelar clase" })).toBeInTheDocument()
    elegirAlcance(fila, "Esta y las siguientes")
    fireEvent.click(within(fila).getByRole("button", { name: "No cancelar" }))
    const otraVez = await abrirConfirmacion("Álgebra 21")
    expect(radio(otraVez, "Solo esta").checked).toBe(true)
  })

  it("VIVO-1JB-17 (b): el DELETE …/siguientes va sin consulta; con éxito, RE-24, la cola sale y el foco va a «Cancelar clase» de la vecina", async () => {
    const { fetchMock } = await montar("maestro")
    const fila = await abrirConfirmacion("Álgebra 21")
    elegirAlcance(fila, "Esta y las siguientes")
    const boton = within(fila).getByRole("button", { name: "Sí, cancelar clases" })
    boton.focus()
    fireEvent.click(boton)
    await waitFor(() =>
      expect(aviso.success).toHaveBeenCalledWith("Se cancelaron 2 clases en vivo."),
    )
    const [pedida] = siguientesPedidas(fetchMock, "DELETE")
    expect(pedida?.url.pathname).toBe(
      `/api/clases/${CLASE_ID}/sesiones-en-vivo/${idSesion(21)}/siguientes`,
    )
    expect(pedida?.url.search).toBe("")
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(filaPorId(idSesion(9))).getByRole("button", { name: "Cancelar clase Clase 9" }),
      ),
    )
    expect(screen.queryByRole("heading", { level: 4, name: "Álgebra 21" })).toBeNull()
    expect(screen.queryByRole("heading", { level: 4, name: "Álgebra 28" })).toBeNull()
    expect(await filaDe("Álgebra 14")).toBeInTheDocument()
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it.each([
    ["sin red", () => sinRed()],
    ["un 500", () => Promise.resolve(errorJson(500, "ERROR_INTERNO"))],
  ])(
    "VIVO-1JB-17 (c, %s): RE-26, la confirmación sigue y las listas se piden otra vez",
    async (_nombre, respuesta) => {
      const { estado, fetchMock } = await montar("maestro")
      estado.falla = ({ metodo, url }) =>
        metodo === "DELETE" && url.pathname.endsWith("/siguientes") ? respuesta() : null
      const fila = await abrirConfirmacion("Álgebra 21")
      elegirAlcance(fila, "Esta y las siguientes")
      const antes = {
        proximas: listasPedidas(fetchMock, "proximas").length,
        pasadas: listasPedidas(fetchMock, "pasadas").length,
      }
      const boton = within(fila).getByRole("button", { name: "Sí, cancelar clases" })
      fireEvent.click(boton)
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(RE26))
      await waitFor(() =>
        expect(listasPedidas(fetchMock, "proximas")).toHaveLength(antes.proximas + 1),
      )
      expect(listasPedidas(fetchMock, "pasadas")).toHaveLength(antes.pasadas + 1)
      await reposar()
      expect(
        within(filaPorId(idSesion(21))).getByRole("button", { name: "Sí, cancelar clases" }),
      ).toBe(boton)
      expect(boton).not.toHaveAttribute("aria-busy")
      expect(radio(fila, "Esta y las siguientes").checked).toBe(true)
      expect(aviso.error).toHaveBeenCalledTimes(1)
    },
  )

  it("VIVO-1JB-17 (d): dos clics seguidos en «Sí, cancelar clases» mandan un solo DELETE", async () => {
    const { estado, fetchMock } = await montar("maestro")
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "DELETE" && url.pathname.endsWith("/siguientes") ? retencion.promesa : null
    const fila = await abrirConfirmacion("Álgebra 21")
    elegirAlcance(fila, "Esta y las siguientes")
    const boton = within(fila).getByRole("button", { name: "Sí, cancelar clases" })
    fireEvent.click(boton)
    fireEvent.click(boton)
    await waitFor(() => expect(siguientesPedidas(fetchMock, "DELETE")).toHaveLength(1))
    await waitFor(() => expect(boton).toHaveAttribute("aria-busy", "true"))
    fireEvent.click(boton)
    await reposar()
    expect(siguientesPedidas(fetchMock, "DELETE")).toHaveLength(1)
    retencion.soltar(errorJson(500, "ERROR_INTERNO"))
    await waitFor(() => expect(boton).not.toHaveAttribute("aria-busy"))
  })
})

describe("VIVO-1JB-18 · Cambiar de alcance limpia", () => {
  it("VIVO-1JB-18 (a): los errores de campo y el error general", async () => {
    const { estado } = await montar("maestro")
    const { formulario } = await abrirLaCola()
    estado.falla = ({ metodo, url }) =>
      metodo === "PUT" && url.pathname.endsWith("/siguientes")
        ? errorJson(400, "VALIDACION", "hasta: La serie puede durar hasta 6 meses desde esta clase")
        : null
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(mensajesDe(formulario).deCampo).toHaveLength(1))
    elegirAlcance(formulario, "Solo esta")
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
    estado.falla = ({ metodo, url }) =>
      metodo === "PUT" && url.pathname.endsWith("/siguientes")
        ? errorJson(500, "ERROR_INTERNO")
        : null
    elegirAlcance(formulario, "Esta y las siguientes")
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE25]))
    elegirAlcance(formulario, "Solo esta")
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
  })

  it("VIVO-1JB-18 (b): el conflicto y la recarga fallida: con «Solo esta», «Guardar cambios» manda el PUT de la ruta 3 y no pide la lista", async () => {
    const { estado, fetchMock } = await montar("maestro")
    const { formulario } = await abrirLaCola()
    let listaCaida = false
    estado.falla = ({ metodo, url }) => {
      if (metodo === "PUT" && url.pathname.endsWith("/siguientes")) {
        listaCaida = true
        return errorJson(409, "SERIE_MODIFICADA")
      }
      if (listaCaida && metodo === "GET" && url.searchParams.get("momento") === "proximas") {
        return errorJson(500, "ERROR_INTERNO")
      }
      return null
    }
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T39]), ESPERA)
    elegirAlcance(formulario, "Solo esta")
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
    listaCaida = false
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(TEXTOS_EN_VIVO.guardados))
  })
})

interface CasoFuera {
  nombre: string
  disparo: "programar" | "guardar" | "cancelar"
  respuesta: () => Response | Promise<Response>
  soloLectura: boolean
  esperado: readonly string[]
}

const CASOS_FUERA: readonly CasoFuera[] = [
  {
    nombre: "programar, desmontada, sin red",
    disparo: "programar",
    respuesta: sinRed,
    soloLectura: false,
    esperado: [RE25],
  },
  {
    nombre: "guardar, desmontada, SERIE_MODIFICADA",
    disparo: "guardar",
    respuesta: () => errorJson(409, "SERIE_MODIFICADA"),
    soloLectura: false,
    esperado: [RE20],
  },
  {
    nombre: "cancelar, desmontada, 500",
    disparo: "cancelar",
    respuesta: () => errorJson(500, "ERROR_INTERNO"),
    soloLectura: false,
    esperado: [RE26],
  },
  {
    nombre: "programar, solo lectura, 500",
    disparo: "programar",
    respuesta: () => errorJson(500, "ERROR_INTERNO"),
    soloLectura: true,
    esperado: [GENERICOS_DE_SERIES_SIN_PROMESA.guardar],
  },
  {
    nombre: "guardar, solo lectura, SERIE_MODIFICADA",
    disparo: "guardar",
    respuesta: () => errorJson(409, "SERIE_MODIFICADA"),
    soloLectura: true,
    esperado: [],
  },
  {
    nombre: "cancelar, solo lectura, SESION_TERMINADA",
    disparo: "cancelar",
    respuesta: () => errorJson(409, "SESION_TERMINADA"),
    soloLectura: true,
    esperado: [],
  },
  {
    nombre: "cancelar, solo lectura, SESION_YA_INICIADA",
    disparo: "cancelar",
    respuesta: () => errorJson(409, "SESION_YA_INICIADA"),
    soloLectura: true,
    esperado: [textoDe("SESION_YA_INICIADA", "cancelar")],
  },
  {
    nombre: "cancelar, solo lectura, sin red",
    disparo: "cancelar",
    respuesta: sinRed,
    soloLectura: true,
    esperado: [GENERICOS_DE_SERIES_SIN_PROMESA.cancelar],
  },
]

describe("VIVO-1JB-19 · La vista desmontada o en solo lectura al llegar la respuesta", () => {
  it.each(CASOS_FUERA)("VIVO-1JB-19 ($nombre): un solo aviso o ninguno", async (caso) => {
    const cliente = nuevoCliente()
    const { estado, router } = await montar("maestro", undefined, cliente)
    const retencion = retenida()
    estado.falla = ({ metodo, url }) => {
      if (
        caso.disparo === "programar" &&
        metodo === "POST" &&
        url.pathname.endsWith("/series-en-vivo")
      )
        return retencion.promesa
      if (caso.disparo === "guardar" && metodo === "PUT" && url.pathname.endsWith("/siguientes"))
        return retencion.promesa
      if (
        caso.disparo === "cancelar" &&
        metodo === "DELETE" &&
        url.pathname.endsWith("/siguientes")
      )
        return retencion.promesa
      return null
    }
    if (caso.disparo === "programar") {
      const formulario = screen
        .getByRole("heading", { level: 3, name: "Programar clase en vivo" })
        .closest("form")
      if (formulario === null) throw new Error("Precondición: el formulario de programar")
      cambiar(formulario, "Título", "Repaso")
      cambiar(formulario, "Repetir", "semana")
      fireEvent.click(casilla(formulario, "Lunes"))
      cambiar(formulario, "Hora", "18:00")
      cambiar(formulario, "Fecha de fin", "2026-12-18")
      fireEvent.submit(formulario)
    }
    if (caso.disparo === "guardar") {
      const { formulario } = await abrirLaCola()
      fireEvent.click(botonGuardar(formulario))
    }
    if (caso.disparo === "cancelar") {
      const fila = await abrirConfirmacion("Álgebra 21")
      elegirAlcance(fila, "Esta y las siguientes")
      fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clases" }))
    }
    await waitFor(() => expect(cliente.isMutating()).toBe(1), ESPERA)
    if (caso.soloLectura) {
      estado.archivada = true
      await act(() => cliente.invalidateQueries({ queryKey: ["clases", CLASE_ID], exact: true }))
      await waitFor(
        () =>
          expect(
            screen.queryByRole("heading", { level: 3, name: "Programar clase en vivo" }),
          ).toBeNull(),
        ESPERA,
      )
    }
    if (!caso.soloLectura) {
      await act(() => router.navigate(AVISOS("maestro")))
      await waitFor(() =>
        expect(screen.queryByRole("heading", { level: 2, name: "Clases en vivo" })).toBeNull(),
      )
    }
    retencion.soltar(caso.respuesta())
    await waitFor(() => expect(cliente.isMutating()).toBe(0), ESPERA)
    await reposar(300)
    expect(avisosDeError()).toEqual(caso.esperado)
  })
})

describe("VIVO-1JB-10 · VALIDACION fuera de contrato en «Esta y las siguientes» y en la confirmación", () => {
  const CASOS_DEL_FORMULARIO = [
    { nombre: "(i) cuerpo", mensaje: "cuerpo: No es válido", campo: null, texto: "No es válido" },
    {
      nombre: "(i) zona, que la petición ya no lleva",
      mensaje: "zona: La zona horaria no es válida",
      campo: null,
      texto: "La zona horaria no es válida",
    },
    {
      nombre: "(i) claseId",
      mensaje: "claseId: debe ser un identificador válido",
      campo: null,
      texto: T37,
    },
    { nombre: "(ii) vacío", mensaje: "", campo: null, texto: RE25 },
    { nombre: "(ii) solo espacios", mensaje: "   ", campo: null, texto: RE25 },
    { nombre: "(ii) «dias: » con «Días» pintado", mensaje: "dias: ", campo: "Días", texto: RE25 },
    {
      nombre: "(iii) dias.0",
      mensaje: "dias.0: Elige al menos un día",
      campo: null,
      texto: "Elige al menos un día",
    },
    {
      nombre: "(iii) dias.2",
      mensaje: "dias.2: Elige al menos un día",
      campo: null,
      texto: "Elige al menos un día",
    },
    {
      nombre: "(iii) hasta.fecha",
      mensaje: "hasta.fecha: Elige la fecha de fin",
      campo: null,
      texto: "Elige la fecha de fin",
    },
    { nombre: "(iii) x.1.y", mensaje: "x.1.y: Algo", campo: null, texto: "Algo" },
    {
      nombre: "(iv) desde, que este modo no pinta",
      mensaje: "desde: La fecha de inicio no puede ser anterior a hoy",
      campo: null,
      texto: "La fecha de inicio no puede ser anterior a hoy",
    },
    {
      nombre: "(iv) hora, que este modo pinta",
      mensaje: "hora: Elige la hora",
      campo: "Hora",
      texto: "Elige la hora",
    },
  ] as const

  it.each(CASOS_DEL_FORMULARIO)(
    "VIVO-1JB-10 «Esta y las siguientes» $nombre: un solo mensaje legible, lo escrito se conserva y el botón sale de la espera",
    async (caso) => {
      const { estado } = await montar("maestro")
      const { formulario } = await abrirLaCola()
      cambiarLaCola(formulario)
      estado.falla = ({ metodo, url }) =>
        metodo === "PUT" && url.pathname.endsWith("/siguientes")
          ? errorJson(400, "VALIDACION", caso.mensaje)
          : null
      const boton = botonGuardar(formulario)
      fireEvent.click(boton)
      await waitFor(() => {
        const { generales, deCampo } = mensajesDe(formulario)
        expect(generales.length + deCampo.length).toBe(1)
      })
      await reposar()
      const control =
        caso.campo === "Días"
          ? within(formulario).getByRole("group", { name: "Días" })
          : caso.campo === null
            ? null
            : campo(formulario, caso.campo)
      const esperado =
        control === null
          ? { generales: [caso.texto], deCampo: [] }
          : { generales: [], deCampo: [{ campo: idDelErrorDe(control), texto: caso.texto }] }
      expect(mensajesDe(formulario)).toEqual(esperado)
      expect(campo(formulario, "Hora").value).toBe("19:00")
      expect(campo(formulario, "Fecha de fin").value).toBe("2027-01-08")
      expect(casilla(formulario, "Jueves").checked).toBe(true)
      expect(radio(formulario, "Esta y las siguientes").checked).toBe(true)
      expect(boton).not.toHaveAttribute("aria-busy")
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("VIVO-1JB-10 «Esta y las siguientes» (v): «hora: Elige la hora» del servidor y después «Título» vacío dejan solo el error de «Título»", async () => {
    const { estado } = await montar("maestro")
    const { formulario } = await abrirLaCola()
    estado.falla = ({ metodo, url }) =>
      metodo === "PUT" && url.pathname.endsWith("/siguientes")
        ? errorJson(400, "VALIDACION", "hora: Elige la hora")
        : null
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() =>
      expect(mensajesDe(formulario).deCampo).toEqual([
        { campo: idDelErrorDe(campo(formulario, "Hora")), texto: "Elige la hora" },
      ]),
    )
    cambiar(formulario, "Título", "")
    fireEvent.click(botonGuardar(formulario))
    await reposar()
    expect(mensajesDe(formulario)).toEqual({
      generales: [],
      deCampo: [{ campo: idDelErrorDe(campo(formulario, "Título")), texto: T01 }],
    })
  })

  it.each([
    ["(i) zona", "zona: La zona horaria no es válida", "La zona horaria no es válida"],
    ["(i) cuerpo", "cuerpo: No es válido", "No es válido"],
    ["(ii) vacío", "", RE26],
    ["(ii) solo espacios", "   ", RE26],
    ["(ii) «dias: »", "dias: ", RE26],
    ["(iii) dias.0", "dias.0: Elige al menos un día", "Elige al menos un día"],
    ["(iii) x.1.y", "x.1.y: Algo", "Algo"],
  ])(
    "VIVO-1JB-10 confirmación %s: un solo aviso legible, la confirmación sigue y el botón sale de la espera",
    async (_nombre, mensaje, texto) => {
      const { estado } = await montar("maestro")
      estado.falla = ({ metodo, url }) =>
        metodo === "DELETE" && url.pathname.endsWith("/siguientes")
          ? errorJson(400, "VALIDACION", mensaje)
          : null
      const fila = await abrirConfirmacion("Álgebra 21")
      elegirAlcance(fila, "Esta y las siguientes")
      const boton = within(fila).getByRole("button", { name: "Sí, cancelar clases" })
      fireEvent.click(boton)
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(texto))
      await reposar()
      expect(aviso.error).toHaveBeenCalledTimes(1)
      expect(boton).not.toHaveAttribute("aria-busy")
      expect(within(fila).getByRole("button", { name: "Sí, cancelar clases" })).toBe(boton)
    },
  )
})

// ---------- VIVO-1JB-21 (c), (d) y (e): el error que llega después de cambiar el alcance (T-55) ----------

const T34 = mensajeDeErrorEnVivo(new ApiError("SESION_MODIFICADA", "x", 409), "guardar")

// «Esta y las siguientes» con «Título» cambiado, el PUT …/siguientes retenido y, con él en vuelo, «Solo
// esta» elegida; el efecto corre al llegar el PUT (por ejemplo, otra persona cambió la serie).
const enviarLaColaYVerSoloEsta = async (
  respuesta: () => Response | Promise<Response>,
  efecto: (estado: Estado) => void = () => undefined,
) => {
  const servidor = await montar("maestro")
  const { estado, fetchMock } = servidor
  const { fila, formulario } = await abrirLaCola()
  cambiarLaCola(formulario)
  cambiar(formulario, "Título", "Mi título")
  const retencion = retenida()
  estado.falla = ({ metodo, url }) => {
    if (metodo !== "PUT" || !url.pathname.endsWith("/siguientes")) return null
    efecto(estado)
    return retencion.promesa
  }
  fireEvent.click(botonGuardar(formulario))
  await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
  const soloEsta = elegirAlcance(formulario, "Solo esta")
  retencion.soltar(respuesta())
  return { ...servidor, fila, formulario, soloEsta }
}

describe("VIVO-1JB-21 (c) · Enviado con «Esta y las siguientes» y visto con «Solo esta»", () => {
  it.each([
    ["dias", "dias: Elige al menos un día", "Elige al menos un día"],
    ["hasta", "hasta: Elige la fecha de fin", "Elige la fecha de fin"],
  ])(
    "VIVO-1JB-21 (c) %s: el texto sin la ruta en el MensajeError, sin marcar ningún campo ni mover el foco",
    async (_campo, mensaje, texto) => {
      const { formulario, soloEsta } = await enviarLaColaYVerSoloEsta(() =>
        errorJson(400, "VALIDACION", mensaje),
      )
      await waitFor(() =>
        expect(mensajesDe(formulario)).toEqual({ generales: [texto], deCampo: [] }),
      )
      await reposar()
      expect(mensajesDe(formulario)).toEqual({ generales: [texto], deCampo: [] })
      expect(document.activeElement).toBe(soloEsta)
      expect(soloEsta.checked).toBe(true)
      expect(campo(formulario, "Título").value).toBe("Mi título")
      expect(botonGuardar(formulario)).not.toHaveAttribute("aria-busy")
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("VIVO-1JB-21 (c) titulo: el ErrorDeCampo bajo «Título», con el foco en él", async () => {
    const { formulario } = await enviarLaColaYVerSoloEsta(() =>
      errorJson(400, "VALIDACION", "titulo: Escribe un título más corto"),
    )
    const titulo = campo(formulario, "Título")
    await waitFor(() =>
      expect(mensajesDe(formulario)).toEqual({
        generales: [],
        deCampo: [{ campo: idDelErrorDe(titulo), texto: "Escribe un título más corto" }],
      }),
    )
    await waitFor(() => expect(document.activeElement).toBe(titulo))
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1JB-21 (c) SERIE_MODIFICADA: RE-20 en el MensajeError sin conflicto; la recarga con otra versión de la serie no reemplaza nada ni mueve el foco, y «Guardar cambios» manda el PUT de la ruta 3", async () => {
    const { fetchMock, formulario, soloEsta } = await enviarLaColaYVerSoloEsta(
      () => errorJson(409, "SERIE_MODIFICADA"),
      (estado) => {
        const serie = estado.series[S1]
        const ancla = estado.proximas.find((s) => s.id === idSesion(21))
        if (serie === undefined || ancla === undefined) throw new Error("Precondición: la serie")
        serie.version = 1
        ancla.titulo = "Álgebra de otra persona"
      },
    )
    const antes = listasPedidas(fetchMock, "proximas").length
    await waitFor(() => expect(mensajesDe(formulario)).toEqual({ generales: [RE20], deCampo: [] }))
    await waitFor(() => expect(listasPedidas(fetchMock, "proximas").length).toBeGreaterThan(antes))
    await screen.findByRole("heading", { level: 4, name: "Álgebra de otra persona" }, ESPERA)
    await reposar(300)
    expect(mensajesDe(formulario)).toEqual({ generales: [RE20], deCampo: [] })
    expect(campo(formulario, "Título").value).toBe("Mi título")
    expect(document.activeElement).toBe(soloEsta)
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
    expect(deUnaSola(fetchMock, "PUT", idSesion(21))[0]?.cuerpo).toMatchObject({
      titulo: "Mi título",
      version: 0,
    })
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
  })

  it.each([
    ["SESION_YA_INICIADA", 409],
    ["SESION_SIN_SERIE", 409],
    ["SESION_TERMINADA", 409],
    ["SESION_NO_ENCONTRADA", 404],
  ] as const)(
    "VIVO-1JB-21 (c) %s: su aviso de hoy, una sola vez, y ningún MensajeError",
    async (codigo, estadoHttp) => {
      await enviarLaColaYVerSoloEsta(() => errorJson(estadoHttp, codigo))
      const texto = textoDe(codigo, "guardar", estadoHttp)
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(texto))
      await reposar()
      expect(aviso.error).toHaveBeenCalledTimes(1)
      expect(within(listaDe("Próximas")).queryAllByRole("alert")).toEqual([])
    },
  )

  it("VIVO-1JB-21 (c) 500: RE-25 en el MensajeError", async () => {
    const { formulario } = await enviarLaColaYVerSoloEsta(() =>
      errorJson(500, "ERROR_INTERNO", "Algo falló"),
    )
    await waitFor(() => expect(mensajesDe(formulario)).toEqual({ generales: [RE25], deCampo: [] }))
    expect(campo(formulario, "Título").value).toBe("Mi título")
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("VIVO-1JB-21 (d) · Enviado con «Solo esta» y visto con «Esta y las siguientes»", () => {
  const enviarSoloEstaYVerLaCola = async (respuesta: () => Response | Promise<Response>) => {
    const servidor = await montar("maestro")
    const { estado, fetchMock } = servidor
    const { formulario } = await abrirEdicion("Álgebra 21")
    cambiar(formulario, "Título", "Mi título")
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "PUT" && url.pathname.endsWith(`/sesiones-en-vivo/${idSesion(21)}`)
        ? retencion.promesa
        : null
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
    const laCola = elegirAlcance(formulario, "Esta y las siguientes")
    retencion.soltar(respuesta())
    return { ...servidor, formulario, laCola }
  }

  it("VIVO-1JB-21 (d) inicio: el texto sin la ruta en el MensajeError, sin mover el foco", async () => {
    const { formulario, laCola } = await enviarSoloEstaYVerLaCola(() =>
      errorJson(400, "VALIDACION", "inicio: La fecha ya pasó"),
    )
    await waitFor(() =>
      expect(mensajesDe(formulario)).toEqual({ generales: ["La fecha ya pasó"], deCampo: [] }),
    )
    await reposar()
    expect(document.activeElement).toBe(laCola)
    expect(campo(formulario, "Hora").value).toBe("00:30")
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1JB-21 (d) SESION_MODIFICADA: T-34 en el MensajeError sin conflicto, y «Guardar cambios» manda el PUT …/siguientes", async () => {
    const { estado, fetchMock, formulario } = await enviarSoloEstaYVerLaCola(() =>
      errorJson(409, "SESION_MODIFICADA"),
    )
    await waitFor(() => expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] }))
    await reposar(300)
    expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
    expect(campo(formulario, "Título").value).toBe("Mi título")
    estado.falla = () => null
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
    expect(siguientesPedidas(fetchMock, "PUT")[0]?.cuerpo).toMatchObject({ version: 0 })
    expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1)
  })
})

describe("VIVO-1JB-21 (e) · Control en la edición: sin cambiar de alcance, lo de hoy", () => {
  it("VIVO-1JB-21 (e): «dias» con «Esta y las siguientes» enviada y vista va bajo «Días»", async () => {
    const { estado } = await montar("maestro")
    const { formulario } = await abrirLaCola()
    cambiarLaCola(formulario)
    estado.falla = ({ metodo, url }) =>
      metodo === "PUT" && url.pathname.endsWith("/siguientes")
        ? errorJson(400, "VALIDACION", "dias: Elige al menos un día")
        : null
    fireEvent.click(botonGuardar(formulario))
    const dias = within(formulario).getByRole("group", { name: "Días" })
    await waitFor(() =>
      expect(mensajesDe(formulario)).toEqual({
        generales: [],
        deCampo: [{ campo: idDelErrorDe(dias), texto: "Elige al menos un día" }],
      }),
    )
  })
})

// ---------- VIVO-1JB-22: la fila pierde la serie gestionable con el alcance elegido (T-56, T-57, M-16) ----------

type PerdidaDeLaSerie = "sin zona" | "sin version" | "sin serie" | "zona desconocida"
const PERDIDAS: readonly PerdidaDeLaSerie[] = [
  "sin zona",
  "sin version",
  "sin serie",
  "zona desconocida",
]

// Quita a «Álgebra 21» su serie gestionable en el servidor; devuelve cómo restaurarla.
const quitarLaSerie = (estado: Estado, perdida: PerdidaDeLaSerie) => {
  const serie = estado.series[S1]
  const ancla = estado.proximas.find((s) => s.id === idSesion(21))
  if (serie === undefined || ancla === undefined) throw new Error("Precondición: la serie S1")
  const copia = { ...serie }
  if (perdida === "sin zona") delete serie.zona
  if (perdida === "sin version") delete serie.version
  if (perdida === "sin serie") ancla.serieId = undefined
  if (perdida === "zona desconocida") serie.zona = "Zona/Inexistente"
  return () => {
    Object.assign(serie, copia)
    ancla.serieId = S1
  }
}

const recargar = (cliente: QueryClient) =>
  act(() => cliente.invalidateQueries({ queryKey: claveSesiones(CLASE_ID, "proximas") }))

const montarConCliente = async () => {
  const cliente = nuevoCliente()
  const servidor = await montar("maestro", crearServidor("maestro"), cliente)
  return { ...servidor, cliente }
}

describe("VIVO-1JB-22 · La fila pierde la serie gestionable con el alcance elegido", () => {
  it.each(PERDIDAS)(
    "VIVO-1JB-22 (a, %s): en la edición, los radios desaparecen, queda «Fecha y hora», el foco va del radio a «Título»; cuando la serie vuelve, «Solo esta» marcada y el PUT de la ruta 3",
    async (perdida) => {
      const { estado, fetchMock, cliente } = await montarConCliente()
      const { fila, formulario } = await abrirLaCola()
      expect(document.activeElement).toBe(radio(formulario, "Esta y las siguientes"))
      const restaurar = quitarLaSerie(estado, perdida)
      await recargar(cliente)
      await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
      expect(campo(formulario, "Fecha y hora")).toBeInTheDocument()
      expect(within(formulario).queryByLabelText("Hora")).toBeNull()
      await waitFor(() => expect(document.activeElement).toBe(campo(formulario, "Título")))
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
      expect(aviso.error).not.toHaveBeenCalled()

      restaurar()
      await recargar(cliente)
      await waitFor(() => expect(radio(formulario, "Solo esta").checked).toBe(true))
      expect(radio(formulario, "Esta y las siguientes").checked).toBe(false)
      expect(within(formulario).queryByLabelText("Hora")).toBeNull()
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
      expect(deUnaSola(fetchMock, "PUT", idSesion(21))[0]?.cuerpo).toMatchObject({ version: 0 })
      expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
    },
  )

  it("VIVO-1JB-22 (a) con el foco en «Hora»: al desaparecer «Hora», el foco va a «Título»", async () => {
    const { estado, cliente } = await montarConCliente()
    const { formulario } = await abrirLaCola()
    campo(formulario, "Hora").focus()
    quitarLaSerie(estado, "sin zona")
    await recargar(cliente)
    await waitFor(() => expect(within(formulario).queryByLabelText("Hora")).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(campo(formulario, "Título")))
  })

  it("VIVO-1JB-22 (a) con el foco en «Título» o en «Guardar cambios»: el foco no se mueve", async () => {
    const { estado, cliente } = await montarConCliente()
    const { formulario } = await abrirLaCola()
    const guardar = botonGuardar(formulario)
    guardar.focus()
    const restaurar = quitarLaSerie(estado, "sin zona")
    await recargar(cliente)
    await waitFor(() => expect(within(formulario).queryByLabelText("Hora")).toBeNull())
    await reposar()
    expect(document.activeElement).toBe(guardar)
    restaurar()
    await recargar(cliente)
    await waitFor(() => expect(radio(formulario, "Solo esta").checked).toBe(true))
    elegirAlcance(formulario, "Esta y las siguientes")
    const titulo = campo(formulario, "Título")
    titulo.focus()
    quitarLaSerie(estado, "sin version")
    await recargar(cliente)
    await waitFor(() => expect(within(formulario).queryByLabelText("Hora")).toBeNull())
    await reposar()
    expect(document.activeElement).toBe(titulo)
  })

  it.each(PERDIDAS)(
    "VIVO-1JB-22 (b, %s): en la confirmación, queda «Sí, cancelar clase» y el foco va del radio a «No cancelar»; cuando la serie vuelve, el DELETE de la ruta 4",
    async (perdida) => {
      const { estado, fetchMock, cliente } = await montarConCliente()
      const fila = await abrirConfirmacion("Álgebra 21")
      elegirAlcance(fila, "Esta y las siguientes")
      expect(within(fila).getByRole("button", { name: "Sí, cancelar clases" })).toBeInTheDocument()
      const restaurar = quitarLaSerie(estado, perdida)
      await recargar(cliente)
      await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
      expect(within(fila).getByRole("button", { name: "Sí, cancelar clase" })).toBeInTheDocument()
      await waitFor(() =>
        expect(document.activeElement).toBe(
          within(fila).getByRole("button", { name: "No cancelar" }),
        ),
      )
      restaurar()
      await recargar(cliente)
      await waitFor(() => expect(radio(fila, "Solo esta").checked).toBe(true))
      const confirmar = within(fila).getByRole("button", { name: "Sí, cancelar clase" })
      fireEvent.click(confirmar)
      await waitFor(() => expect(deUnaSola(fetchMock, "DELETE", idSesion(21))).toHaveLength(1))
      expect(siguientesPedidas(fetchMock, "DELETE")).toHaveLength(0)
    },
  )

  it("VIVO-1JB-22 (c): con el PUT …/siguientes en vuelo, la fila pierde la serie: un clic en el botón en espera no manda nada y la respuesta se aplica con «Solo esta»", async () => {
    const { estado, fetchMock, cliente } = await montarConCliente()
    const { fila, formulario } = await abrirLaCola()
    cambiarLaCola(formulario)
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "PUT" && url.pathname.endsWith("/siguientes") ? retencion.promesa : null
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
    quitarLaSerie(estado, "sin zona")
    await recargar(cliente)
    await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
    expect(botonGuardar(formulario)).toHaveAttribute("aria-busy", "true")
    fireEvent.click(botonGuardar(formulario))
    await reposar()
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
    expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(0)
    retencion.soltar(errorJson(400, "VALIDACION", "dias: Elige al menos un día"))
    await waitFor(() =>
      expect(mensajesDe(formulario)).toEqual({ generales: ["Elige al menos un día"], deCampo: [] }),
    )
    expect(botonGuardar(formulario)).not.toHaveAttribute("aria-busy")
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1JB-22 (d) control: si la fila sale de la lista, el foco va al mismo control de la vecina", async () => {
    const { estado, cliente } = await montarConCliente()
    await abrirLaCola()
    estado.proximas = estado.proximas.filter((s) => s.id !== idSesion(21))
    await recargar(cliente)
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(filaPorId(idSesion(28))).getByRole("button", { name: "Editar Álgebra 28" }),
      ),
    )
  })

  // Otra persona cambió la serie y la fila: la serie ya no trae zona, y «Álgebra 21» trae otro título,
  // otra duración y la versión 1.
  const cambioDeOtraPersona = (estado: Estado) => {
    const serie = estado.series[S1]
    const ancla = estado.proximas.find((s) => s.id === idSesion(21))
    if (serie === undefined || ancla === undefined) throw new Error("Precondición: la serie S1")
    delete serie.zona
    ancla.titulo = "Álgebra viva"
    ancla.duracionMinutos = 90
    ancla.version = 1
    return () => {
      serie.zona = "America/Mexico_City"
    }
  }

  it("VIVO-1JB-22 (e): con SERIE_MODIFICADA pendiente y la recarga sin zona, los valores de la fila viva, RE-20 se queda, el foco en «Título», «Solo esta» y el PUT de la ruta 3 con su versión", async () => {
    const { estado, fetchMock, cliente } = await montarConCliente()
    const { fila, formulario } = await abrirLaCola()
    cambiarLaCola(formulario)
    let restaurar: () => void = () => undefined
    estado.falla = ({ metodo, url }) => {
      if (metodo !== "PUT" || !url.pathname.endsWith("/siguientes")) return null
      restaurar = cambioDeOtraPersona(estado)
      return errorJson(409, "SERIE_MODIFICADA")
    }
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra viva"), ESPERA)
    expect(campo(formulario, "Duración").value).toBe("90")
    expect(within(fila).queryByRole("radio")).toBeNull()
    expect(within(formulario).queryByLabelText("Hora")).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(campo(formulario, "Título")))
    await reposar()
    expect(mensajesDe(formulario)).toEqual({ generales: [RE20], deCampo: [] })

    restaurar()
    await recargar(cliente)
    await waitFor(() => expect(radio(formulario, "Solo esta").checked).toBe(true))
    expect(mensajesDe(formulario)).toEqual({ generales: [RE20], deCampo: [] })
    estado.falla = () => null
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
    expect(deUnaSola(fetchMock, "PUT", idSesion(21))[0]?.cuerpo).toMatchObject({
      titulo: "Álgebra viva",
      duracionMinutos: 90,
      version: 1,
    })
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
  })

  it("VIVO-1JB-22 (e) con T-39 a la vista: la segunda recarga trae la fila sin zona; T-39 se quita y no queda ningún MensajeError, con los valores vivos, el foco en «Título» y «Solo esta»", async () => {
    const { estado, fetchMock, cliente } = await montarConCliente()
    const { fila, formulario } = await abrirLaCola()
    cambiarLaCola(formulario)
    let listaCaida = false
    estado.falla = ({ metodo, url }) => {
      if (metodo === "PUT" && url.pathname.endsWith("/siguientes")) {
        listaCaida = true
        return errorJson(409, "SERIE_MODIFICADA")
      }
      if (listaCaida && metodo === "GET" && url.searchParams.get("momento") === "proximas") {
        return errorJson(500, "ERROR_INTERNO")
      }
      return null
    }
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T39]), ESPERA)
    listaCaida = false
    const restaurar = cambioDeOtraPersona(estado)
    const puts = siguientesPedidas(fetchMock, "PUT").length
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra viva"), ESPERA)
    expect(within(fila).queryByRole("radio")).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(campo(formulario, "Título")))
    await reposar()
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(puts)

    restaurar()
    await recargar(cliente)
    await waitFor(() => expect(radio(formulario, "Solo esta").checked).toBe(true))
  })
})

describe("VIVO-1JB-23 · «Solo esta» tras alternar el alcance (O-14)", () => {
  it("VIVO-1JB-23: «Solo esta» manda la versión de cuando se abrió (0); SESION_MODIFICADA da T-34 y la recarga reemplaza los valores; «Esta y las siguientes» después lleva la versión viva de la serie", async () => {
    const { estado, fetchMock, cliente } = await montarConCliente()
    const { formulario } = await abrirEdicion("Álgebra 21")
    const serie = estado.series[S1]
    const ancla = estado.proximas.find((s) => s.id === idSesion(21))
    if (serie === undefined || ancla === undefined) throw new Error("Precondición: la serie S1")
    ancla.titulo = "Álgebra de otra persona"
    ancla.version = 1
    serie.version = 3
    await recargar(cliente)
    await screen.findByRole("heading", { level: 4, name: "Álgebra de otra persona" }, ESPERA)
    elegirAlcance(formulario, "Esta y las siguientes")
    elegirAlcance(formulario, "Solo esta")
    cambiar(formulario, "Título", "Mi título")
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] }))
    const enviado = deUnaSola(fetchMock, "PUT", idSesion(21))
    expect(enviado).toHaveLength(1)
    expect(enviado[0]?.cuerpo).toMatchObject({ titulo: "Mi título", version: 0 })
    expect(ancla.titulo).toBe("Álgebra de otra persona")
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra de otra persona"))
    await waitFor(() => expect(document.activeElement).toBe(campo(formulario, "Título")))

    elegirAlcance(formulario, "Esta y las siguientes")
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
    expect(siguientesPedidas(fetchMock, "PUT")[0]?.cuerpo).toMatchObject({ version: 3 })
  })
})

// ---------- VIVO-1JB-24: lo que respondió el servidor y la recarga que quita la serie (T-58, §E10.W) ----------

type Orden = "A" | "B" | "mismo tic"
const ORDENES: readonly Orden[] = ["A", "B", "mismo tic"]

const esPutDeLaCola = (llamada: Llamada) =>
  llamada.metodo === "PUT" && llamada.url.pathname.endsWith("/siguientes")
const esPrimeraDeProximas = (llamada: Llamada) =>
  llamada.metodo === "GET" &&
  llamada.url.pathname.endsWith("/sesiones-en-vivo") &&
  llamada.url.searchParams.get("momento") === "proximas" &&
  !llamada.url.searchParams.has("cursor")

// Una recarga en segundo plano que no mueve el foco: pasan los 30 s de staleTime y vuelve la conexión
// (refetchOnReconnect, que app/providers.tsx no cambia).
const recargarEnSegundoPlano = async () => {
  vi.setSystemTime(new Date(Date.now() + 31_000))
  act(() => {
    window.dispatchEvent(new Event("offline"))
    window.dispatchEvent(new Event("online"))
  })
  await reposar()
}

const cuantosMensajes = (formulario: HTMLElement) => {
  const { generales, deCampo } = mensajesDe(formulario)
  return generales.length + deCampo.length
}

// Otra persona cambió «Álgebra 21»: otro título y la versión 1.
const cambiarLaFilaViva = (estado: Estado) => {
  const ancla = estado.proximas.find((s) => s.id === idSesion(21))
  if (ancla === undefined) throw new Error("Precondición: la fila «Álgebra 21»")
  ancla.titulo = "Álgebra viva"
  ancla.version = 1
}

// «Esta y las siguientes» de «Álgebra 21» con «Título» en «Mi cola» y el foco en «Guardar cambios»; el
// PUT …/siguientes queda retenido y, una vez armada, también la siguiente primera página de «Próximas»,
// que al soltarse responde con el estado del servidor de ese momento.
const enviarLaColaRetenida = async () => {
  const servidor = await montar("maestro")
  const { estado, fetchMock } = servidor
  const put = retenida()
  const control = { armada: false, soltar: null as (() => void) | null }
  estado.falla = (llamada) => {
    if (esPutDeLaCola(llamada)) return put.promesa
    if (!control.armada || !esPrimeraDeProximas(llamada)) return null
    control.armada = false
    const recarga = retenida()
    control.soltar = () => recarga.soltar(listaActual(fetchMock))
    return recarga.promesa
  }
  const { fila, formulario } = await abrirLaCola()
  cambiar(formulario, "Título", "Mi cola")
  const boton = botonGuardar(formulario)
  boton.focus()
  fireEvent.click(boton)
  await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
  const recarga = {
    armar: () => {
      control.armada = true
    },
    retenida: () => control.soltar !== null,
    soltar: () => {
      const soltar = control.soltar
      if (soltar === null) throw new Error("Precondición: la recarga retenida")
      control.soltar = null
      soltar()
    },
  }
  return { ...servidor, fila, formulario, boton, put, recarga }
}
type Escena = Awaited<ReturnType<typeof enviarLaColaRetenida>>

// La respuesta del PUT y la recarga que quita la serie, en el orden pedido. A: la respuesta, su mensaje a
// la vista y después la recarga; B: la recarga, los radios fuera y después la respuesta; el mismo tic: las
// dos retenidas y soltadas en un bloque síncrono, la recarga primero.
const llegan = async (
  escena: Escena,
  orden: Orden,
  respuesta: () => Response | Promise<Response>,
  perder: (estado: Estado) => void = (estado) => {
    quitarLaSerie(estado, "sin zona")
  },
  esperarLaRespuesta: () => Promise<void> = async () => {
    await waitFor(() => expect(cuantosMensajes(escena.formulario)).toBe(1))
  },
) => {
  const { estado, fila, put, recarga } = escena
  if (orden === "A") {
    recarga.armar()
    put.soltar(respuesta())
    await esperarLaRespuesta()
    perder(estado)
    await recargarEnSegundoPlano()
    await waitFor(() => expect(recarga.retenida()).toBe(true))
    recarga.soltar()
  }
  if (orden === "B") {
    perder(estado)
    await recargarEnSegundoPlano()
    // Sin radios: la fila perdió la serie o salió de la lista.
    await waitFor(() =>
      expect(fila.isConnected ? within(fila).queryAllByRole("radio") : []).toEqual([]),
    )
    put.soltar(respuesta())
  }
  if (orden === "mismo tic") {
    recarga.armar()
    perder(estado)
    await recargarEnSegundoPlano()
    await waitFor(() => expect(recarga.retenida()).toBe(true))
    recarga.soltar()
    put.soltar(respuesta())
  }
  await reposar(300)
}

// Lo de W.6 cuando el mensaje queda en el formulario: «Solo esta» con «Fecha y hora», el botón fuera de la
// espera y cero avisos.
const quedaEnSoloEsta = async ({ fila, formulario }: Escena) => {
  await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
  await waitFor(() => expect(botonGuardar(formulario)).not.toHaveAttribute("aria-busy"))
  expect(campo(formulario, "Fecha y hora")).toBeInTheDocument()
  expect(within(formulario).queryByLabelText("Hora")).toBeNull()
  expect(aviso.error).not.toHaveBeenCalled()
}

describe("VIVO-1JB-24 · La respuesta del servidor y la recarga que quita la serie (§E10.W)", () => {
  const RESPUESTAS_GENERALES = [
    ["500", () => errorJson(500, "ERROR_INTERNO", "Algo falló")],
    ["red caída", sinRed],
  ] as const

  it.each(
    RESPUESTAS_GENERALES.flatMap(([nombre, respuesta]) =>
      PERDIDAS.map((perdida) => [nombre, perdida, respuesta] as const),
    ),
  )(
    "VIVO-1JB-24 (a, A, %s, %s): RE-25 se queda en «Solo esta», con lo escrito y el foco en «Guardar cambios»",
    async (_nombre, perdida, respuesta) => {
      const escena = await enviarLaColaRetenida()
      await llegan(escena, "A", respuesta, (estado) => {
        quitarLaSerie(estado, perdida)
      })
      await quedaEnSoloEsta(escena)
      expect(mensajesDe(escena.formulario)).toEqual({ generales: [RE25], deCampo: [] })
      expect(campo(escena.formulario, "Título").value).toBe("Mi cola")
      expect(document.activeElement).toBe(escena.boton)
    },
  )

  it.each(
    RESPUESTAS_GENERALES.flatMap(([nombre, respuesta]) =>
      (["B", "mismo tic"] as const).map((orden) => [orden, nombre, respuesta] as const),
    ),
  )(
    "VIVO-1JB-24 (a, %s, %s): RE-25 se queda en «Solo esta», con lo escrito",
    async (orden, _nombre, respuesta) => {
      const escena = await enviarLaColaRetenida()
      await llegan(escena, orden, respuesta)
      await quedaEnSoloEsta(escena)
      expect(mensajesDe(escena.formulario)).toEqual({ generales: [RE25], deCampo: [] })
      expect(campo(escena.formulario, "Título").value).toBe("Mi cola")
      if (orden === "B") expect(document.activeElement).toBe(escena.boton)
    },
  )

  it.each(ORDENES)(
    "VIVO-1JB-24 (b, %s, titulo): el ErrorDeCampo bajo «Título» en «Solo esta», un solo mensaje y el foco en «Título»",
    async (orden) => {
      const escena = await enviarLaColaRetenida()
      await llegan(escena, orden, () =>
        errorJson(400, "VALIDACION", "titulo: Escribe un título más corto"),
      )
      await quedaEnSoloEsta(escena)
      const titulo = campo(escena.formulario, "Título")
      expect(mensajesDe(escena.formulario)).toEqual({
        generales: [],
        deCampo: [{ campo: idDelErrorDe(titulo), texto: "Escribe un título más corto" }],
      })
      expect(titulo.value).toBe("Mi cola")
      await waitFor(() => expect(document.activeElement).toBe(titulo))
    },
  )

  it.each(ORDENES)(
    "VIVO-1JB-24 (b, %s, duracionMinutos): el ErrorDeCampo bajo «Duración» en «Solo esta» y un solo mensaje; el foco, en «Título» en A y en «Duración» en B",
    async (orden) => {
      const escena = await enviarLaColaRetenida()
      await llegan(escena, orden, () =>
        errorJson(400, "VALIDACION", "duracionMinutos: Elige la duración"),
      )
      await quedaEnSoloEsta(escena)
      const duracion = campo(escena.formulario, "Duración")
      expect(mensajesDe(escena.formulario)).toEqual({
        generales: [],
        deCampo: [{ campo: idDelErrorDe(duracion), texto: "Elige la duración" }],
      })
      expect(campo(escena.formulario, "Título").value).toBe("Mi cola")
      if (orden === "A") {
        await waitFor(() => expect(document.activeElement).toBe(campo(escena.formulario, "Título")))
      }
      if (orden === "B") await waitFor(() => expect(document.activeElement).toBe(duracion))
    },
  )

  it.each(
    (
      [
        ["dias", "Elige al menos un día"],
        ["hora", "Elige la hora"],
        ["hasta", "Elige la fecha de fin"],
      ] as const
    ).flatMap(([nombre, texto]) => ORDENES.map((orden) => [orden, nombre, texto] as const)),
  )(
    "VIVO-1JB-24 (c, %s, %s): el texto sin la ruta en el MensajeError de «Solo esta», sin marcar ningún campo; el foco, en «Título» en A y donde estaba en B",
    async (orden, nombre, texto) => {
      const escena = await enviarLaColaRetenida()
      await llegan(escena, orden, () => errorJson(400, "VALIDACION", `${nombre}: ${texto}`))
      await quedaEnSoloEsta(escena)
      expect(mensajesDe(escena.formulario)).toEqual({ generales: [texto], deCampo: [] })
      expect(campo(escena.formulario, "Título").value).toBe("Mi cola")
      if (orden === "A") {
        await waitFor(() => expect(document.activeElement).toBe(campo(escena.formulario, "Título")))
      }
      if (orden === "B") expect(document.activeElement).toBe(escena.boton)
    },
  )

  it.each(ORDENES)(
    "VIVO-1JB-24 (d, %s): SERIE_MODIFICADA sigue a M-16: los valores vivos, RE-20, «Fecha y hora» y el foco en «Título»; después, «Guardar cambios» manda la ruta 3 con la versión viva",
    async (orden) => {
      const escena = await enviarLaColaRetenida()
      const { estado, fetchMock, formulario } = escena
      await llegan(
        escena,
        orden,
        () => errorJson(409, "SERIE_MODIFICADA"),
        (estado) => {
          quitarLaSerie(estado, "sin zona")
          cambiarLaFilaViva(estado)
        },
      )
      await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra viva"))
      await quedaEnSoloEsta(escena)
      expect(mensajesDe(formulario)).toEqual({ generales: [RE20], deCampo: [] })
      await waitFor(() => expect(document.activeElement).toBe(campo(formulario, "Título")))
      estado.falla = () => null
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
      expect(deUnaSola(fetchMock, "PUT", idSesion(21))[0]?.cuerpo).toMatchObject({
        titulo: "Álgebra viva",
        version: 1,
      })
      expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
    },
  )

  it.each(
    (["SESION_YA_INICIADA", "SESION_TERMINADA"] as const).flatMap((codigo) =>
      ORDENES.map((orden) => [orden, codigo] as const),
    ),
  )(
    "VIVO-1JB-24 (e, %s, %s): su aviso, una sola vez, y ningún mensaje en el formulario",
    async (orden, codigo) => {
      const escena = await enviarLaColaRetenida()
      await llegan(
        escena,
        orden,
        () => errorJson(409, codigo),
        undefined,
        async () => {
          await waitFor(() => expect(aviso.error).toHaveBeenCalled())
        },
      )
      const texto = textoDe(codigo, "guardar")
      await waitFor(() => expect(aviso.error).toHaveBeenCalledWith(texto))
      await reposar()
      expect(aviso.error).toHaveBeenCalledTimes(1)
      expect(within(listaDe("Próximas")).queryAllByRole("alert")).toEqual([])
    },
  )

  it.each(ORDENES)(
    "VIVO-1JB-24 (e, %s, 403 ACCESO_RESTRINGIDO): nada en la página; el cliente redirige",
    async (orden) => {
      const escena = await enviarLaColaRetenida()
      await llegan(
        escena,
        orden,
        () => errorJson(403, "ACCESO_RESTRINGIDO"),
        undefined,
        async () => {
          await waitFor(() => expect(irA).toHaveBeenCalled())
        },
      )
      await waitFor(() => expect(irA).toHaveBeenCalled())
      expect(aviso.error).not.toHaveBeenCalled()
      expect(within(listaDe("Próximas")).queryAllByRole("alert")).toEqual([])
    },
  )

  it.each(ORDENES)(
    "VIVO-1JB-24 (e, %s, éxito): RE-23 una vez, la cola sale y el foco va a «Editar» de la vecina",
    async (orden) => {
      const escena = await enviarLaColaRetenida()
      await llegan(
        escena,
        orden,
        () => {
          // El servidor ya cambió la cola: «Álgebra 21» y «Álgebra 28» ya no están como eran.
          escena.estado.proximas = escena.estado.proximas.filter(
            (s) => s.id !== idSesion(21) && s.id !== idSesion(28),
          )
          return respuestaJson(200, { sesionesProgramadas: 2, sesionesConservadas: 0 })
        },
        // La serie pierde su zona; la fila puede ya no estar.
        (estado) => {
          const serie = estado.series[S1]
          if (serie === undefined) throw new Error("Precondición: la serie S1")
          delete serie.zona
        },
        async () => {
          await waitFor(() => expect(aviso.success).toHaveBeenCalled())
        },
      )
      await waitFor(() =>
        expect(aviso.success).toHaveBeenCalledWith("Cambios guardados en 2 clases en vivo."),
      )
      await waitFor(() =>
        expect(screen.queryByRole("heading", { level: 4, name: "Álgebra 21" })).toBeNull(),
      )
      const vecina = within(await filaDe("Clase 9")).getByRole("button", { name: "Editar Clase 9" })
      await waitFor(() => expect(document.activeElement).toBe(vecina))
      await reposar()
      expect(aviso.success).toHaveBeenCalledTimes(1)
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("VIVO-1JB-24 (f): RE-25 llevaba tiempo a la vista; una recarga sin cambio y después la que quita la serie: RE-25 sigue, en «Solo esta»", async () => {
    const escena = await enviarLaColaRetenida()
    const { estado, fila, formulario, put } = escena
    put.soltar(errorJson(500, "ERROR_INTERNO"))
    await waitFor(() => expect(mensajesDe(formulario)).toEqual({ generales: [RE25], deCampo: [] }))
    await reposar(300)
    await recargarEnSegundoPlano()
    expect(within(fila).queryAllByRole("radio")).toHaveLength(2)
    expect(mensajesDe(formulario)).toEqual({ generales: [RE25], deCampo: [] })
    quitarLaSerie(estado, "sin zona")
    await recargarEnSegundoPlano()
    await quedaEnSoloEsta(escena)
    await reposar()
    expect(mensajesDe(formulario)).toEqual({ generales: [RE25], deCampo: [] })
    expect(campo(formulario, "Título").value).toBe("Mi cola")
  })

  it("VIVO-1JB-24 (f, foco, titulo): la persona llevó el foco a «Guardar cambios»; la recarga quita la serie y el ErrorDeCampo se queda bajo «Título» sin mover el foco", async () => {
    const escena = await enviarLaColaRetenida()
    const { estado, formulario, put, boton } = escena
    put.soltar(errorJson(400, "VALIDACION", "titulo: Escribe un título más corto"))
    const titulo = campo(formulario, "Título")
    await waitFor(() => expect(idDelErrorDe(titulo)).not.toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(titulo))
    await reposar(300)
    boton.focus()
    quitarLaSerie(estado, "sin zona")
    await recargarEnSegundoPlano()
    await quedaEnSoloEsta(escena)
    await reposar()
    expect(mensajesDe(formulario)).toEqual({
      generales: [],
      deCampo: [{ campo: idDelErrorDe(titulo), texto: "Escribe un título más corto" }],
    })
    expect(document.activeElement).toBe(boton)
  })

  it("VIVO-1JB-24 (f, foco, duracionMinutos): con el foco en «Duración», la recarga quita la serie: el ErrorDeCampo queda bajo la «Duración» nueva y el foco en «Título» (T-57)", async () => {
    const escena = await enviarLaColaRetenida()
    const { estado, formulario, put } = escena
    put.soltar(errorJson(400, "VALIDACION", "duracionMinutos: Elige la duración"))
    const deLaSerie = campo(formulario, "Duración")
    await waitFor(() => expect(idDelErrorDe(deLaSerie)).not.toBeNull())
    await reposar(300)
    deLaSerie.focus()
    expect(document.activeElement).toBe(deLaSerie)
    quitarLaSerie(estado, "sin zona")
    await recargarEnSegundoPlano()
    await quedaEnSoloEsta(escena)
    await reposar()
    const duracion = campo(formulario, "Duración")
    expect(mensajesDe(formulario)).toEqual({
      generales: [],
      deCampo: [{ campo: idDelErrorDe(duracion), texto: "Elige la duración" }],
    })
    expect(document.activeElement).toBe(campo(formulario, "Título"))
  })

  it("VIVO-1JB-24 (g): RE-25 a la vista; la persona pasa a «Solo esta» y vuelve a «Esta y las siguientes»; la recarga que quita la serie no trae ningún mensaje", async () => {
    const escena = await enviarLaColaRetenida()
    const { estado, formulario, put } = escena
    put.soltar(errorJson(500, "ERROR_INTERNO"))
    await waitFor(() => expect(mensajesDe(formulario)).toEqual({ generales: [RE25], deCampo: [] }))
    await reposar(300)
    elegirAlcance(formulario, "Solo esta")
    await waitFor(() => expect(cuantosMensajes(formulario)).toBe(0))
    elegirAlcance(formulario, "Esta y las siguientes")
    expect(cuantosMensajes(formulario)).toBe(0)
    quitarLaSerie(estado, "sin zona")
    await recargarEnSegundoPlano()
    await quedaEnSoloEsta(escena)
    await reposar()
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
  })

  it("VIVO-1JB-24 (h): la persona eligió «Solo esta» con la cola en vuelo; la serie se pierde y llega SERIE_MODIFICADA: RE-20 sin conflicto, «Mi cola» se conserva y una recarga con otra versión no reemplaza nada", async () => {
    const escena = await enviarLaColaRetenida()
    const { estado, fila, formulario, put } = escena
    elegirAlcance(formulario, "Solo esta")
    quitarLaSerie(estado, "sin zona")
    await recargarEnSegundoPlano()
    await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
    put.soltar(errorJson(409, "SERIE_MODIFICADA"))
    await waitFor(() => expect(mensajesDe(formulario)).toEqual({ generales: [RE20], deCampo: [] }))
    await reposar(300)
    expect(campo(formulario, "Título").value).toBe("Mi cola")
    cambiarLaFilaViva(estado)
    await recargarEnSegundoPlano()
    await screen.findByRole("heading", { level: 4, name: "Álgebra viva" }, ESPERA)
    await reposar(300)
    expect(campo(formulario, "Título").value).toBe("Mi cola")
    expect(mensajesDe(formulario)).toEqual({ generales: [RE20], deCampo: [] })
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1JB-24 (i): el error de «Fecha de fin» de la validación local se limpia al perder la serie, sin aviso", async () => {
    const { estado, fetchMock } = await montar("maestro")
    const { fila, formulario } = await abrirLaCola()
    cambiar(formulario, "Fecha de fin", "")
    fireEvent.click(botonGuardar(formulario))
    const hasta = campo(formulario, "Fecha de fin")
    await waitFor(() => expect(idDelErrorDe(hasta)).not.toBeNull())
    expect(cuantosMensajes(formulario)).toBe(1)
    quitarLaSerie(estado, "sin zona")
    await recargarEnSegundoPlano()
    await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
    await reposar()
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it.each(ORDENES)(
    "VIVO-1JB-24 (j, %s): la fila sale con un 500 en vuelo: el formulario se cierra; A sin aviso, B con un solo RE-25, el mismo tic con cero o uno; el foco a «Editar» de la vecina",
    async (orden) => {
      const escena = await enviarLaColaRetenida()
      await llegan(
        escena,
        orden,
        () => errorJson(500, "ERROR_INTERNO"),
        (estado) => {
          estado.proximas = estado.proximas.filter((s) => s.id !== idSesion(21))
        },
      )
      await waitFor(() =>
        expect(document.querySelector(`[data-sesion-id="${idSesion(21)}"]`)).toBeNull(),
      )
      await waitFor(() =>
        expect(document.activeElement).toBe(
          within(filaPorId(idSesion(28))).getByRole("button", { name: "Editar Álgebra 28" }),
        ),
      )
      await reposar()
      expect(within(listaDe("Próximas")).queryAllByRole("alert")).toEqual([])
      if (orden === "A") expect(aviso.error).not.toHaveBeenCalled()
      if (orden === "B") expect(avisosDeError()).toEqual([RE25])
      if (orden === "mismo tic") expect([[], [RE25]]).toContainEqual(avisosDeError())
    },
  )

  it("VIVO-1JB-24 (k): sin ciclo: en (a), orden A, ningún «Too many re-renders» ni «Maximum update depth», y RE-25 a la vista", async () => {
    const consola = vi.spyOn(console, "error")
    try {
      const escena = await enviarLaColaRetenida()
      await llegan(escena, "A", () => errorJson(500, "ERROR_INTERNO"))
      await quedaEnSoloEsta(escena)
      expect(mensajesDe(escena.formulario)).toEqual({ generales: [RE25], deCampo: [] })
      const textos = consola.mock.calls.map((argumentos) => argumentos.map(String).join(" "))
      expect(
        textos.filter((texto) => /Too many re-renders|Maximum update depth/.test(texto)),
      ).toEqual([])
    } finally {
      consola.mockRestore()
    }
  })

  it.each(["A", "B"] as const)(
    "VIVO-1JB-24 (l, %s): el camino 1 de M-21: tras T-39 y M-16, la recarga que quita la serie no devuelve RE-25; el único aviso es T-17 y no hay otro PUT",
    async (orden) => {
      const { estado, fetchMock } = await montar("maestro")
      const segundo = retenida()
      const recarga = retenida()
      const control = { puts: 0, retener: false, listaCaida: false }
      estado.falla = (llamada) => {
        if (esPutDeLaCola(llamada)) {
          control.puts += 1
          if (control.puts > 1) return segundo.promesa
          const serie = estado.series[S1]
          if (serie === undefined) throw new Error("Precondición: la serie S1")
          serie.version = 1
          cambiarLaFilaViva(estado)
          control.retener = true
          return errorJson(409, "SERIE_MODIFICADA")
        }
        if (!esPrimeraDeProximas(llamada)) return null
        if (control.retener) {
          control.retener = false
          return recarga.promesa
        }
        return control.listaCaida ? errorJson(500, "ERROR_INTERNO") : null
      }
      const { fila, formulario } = await abrirLaCola()
      cambiar(formulario, "Título", "Mi cola")
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() =>
        expect(mensajesDe(formulario)).toEqual({ generales: [RE20], deCampo: [] }),
      )
      await waitFor(() => expect(control.retener).toBe(false))
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(2))
      const otraRecarga = retenida()
      if (orden === "A") {
        segundo.soltar(sinRed())
        await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE25]))
        control.listaCaida = true
        recarga.soltar(errorJson(500, "ERROR_INTERNO"))
        await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T39]), ESPERA)
        control.listaCaida = false
      }
      if (orden === "B") {
        control.listaCaida = true
        recarga.soltar(errorJson(500, "ERROR_INTERNO"))
        await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T39]), ESPERA)
        control.listaCaida = false
        // La recarga que pide el fallo de la red queda retenida hasta que la persona pulsa.
        estado.falla = ((anterior) => (llamada: Llamada) => {
          if (control.retener && esPrimeraDeProximas(llamada)) {
            control.retener = false
            return otraRecarga.promesa
          }
          return anterior(llamada)
        })(estado.falla)
        control.retener = true
        segundo.soltar(sinRed())
        await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE25]))
      }
      const puts = siguientesPedidas(fetchMock, "PUT").length
      fireEvent.click(botonGuardar(formulario))
      if (orden === "B") otraRecarga.soltar(listaActual(fetchMock))
      await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra viva"), ESPERA)
      await waitFor(() => expect(cuantosMensajes(formulario)).toBe(0))
      expect(within(fila).queryAllByRole("radio")).toHaveLength(2)
      quitarLaSerie(estado, "sin zona")
      await recargarEnSegundoPlano()
      await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
      await reposar(300)
      expect(campo(formulario, "Fecha y hora")).toBeInTheDocument()
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
      expect(avisosDeError()).not.toContain(RE25)
      expect(avisosDeError()).toEqual([TEXTOS_EN_VIVO.recargaFallida])
      expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(puts)
    },
  )

  it("VIVO-1JB-24 (m): el camino 2 de M-21: tras M-16 con la serie viva, la persona escribe «Mi cambio» y la recarga quita la serie: RE-20 se queda, sin otro reemplazo ni PUT; después, la ruta 3 con «Mi cambio» y la versión viva", async () => {
    const { estado, fetchMock } = await montar("maestro")
    estado.falla = (llamada) => {
      if (!esPutDeLaCola(llamada)) return null
      const serie = estado.series[S1]
      if (serie === undefined) throw new Error("Precondición: la serie S1")
      serie.version = 1
      cambiarLaFilaViva(estado)
      return errorJson(409, "SERIE_MODIFICADA")
    }
    const { fila, formulario } = await abrirLaCola()
    cambiar(formulario, "Título", "Mi cola")
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra viva"), ESPERA)
    const titulo = campo(formulario, "Título")
    await waitFor(() => expect(document.activeElement).toBe(titulo))
    expect(mensajesDe(formulario)).toEqual({ generales: [RE20], deCampo: [] })
    expect(radio(formulario, "Esta y las siguientes").checked).toBe(true)
    cambiar(formulario, "Título", "Mi cambio")
    quitarLaSerie(estado, "sin zona")
    await recargarEnSegundoPlano()
    await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
    await reposar(300)
    expect(campo(formulario, "Fecha y hora")).toBeInTheDocument()
    expect(campo(formulario, "Título").value).toBe("Mi cambio")
    expect(mensajesDe(formulario)).toEqual({ generales: [RE20], deCampo: [] })
    expect(document.activeElement).toBe(campo(formulario, "Título"))
    expect(aviso.error).not.toHaveBeenCalled()
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
    expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(0)
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
    expect(deUnaSola(fetchMock, "PUT", idSesion(21))[0]?.cuerpo).toMatchObject({
      titulo: "Mi cambio",
      version: 1,
    })
  })

  // ---------- (n) T-59 y (o) el aviso que no cierra (§E10.X) ----------

  // «Editar» de «Álgebra 21» en «Solo esta», «Mi título» y «Guardar cambios» con el PUT de la ruta 3
  // retenido (solo el primero); con él en vuelo, la persona elige «Esta y las siguientes» y otra persona
  // deja la fila en «Álgebra de otra persona», versión 1. Una vez armada, la siguiente primera página de
  // «Próximas» también queda retenida.
  const enviarSoloEstaYVerLaCola = async () => {
    const servidor = await montar("maestro")
    const { estado, fetchMock } = servidor
    const put = retenida()
    const control = { puts: 0, armada: false, soltar: null as (() => void) | null }
    estado.falla = (llamada) => {
      if (
        llamada.metodo === "PUT" &&
        llamada.url.pathname.endsWith(`/sesiones-en-vivo/${idSesion(21)}`)
      ) {
        control.puts += 1
        return control.puts === 1 ? put.promesa : null
      }
      if (!control.armada || !esPrimeraDeProximas(llamada)) return null
      control.armada = false
      const recarga = retenida()
      control.soltar = () => recarga.soltar(listaActual(fetchMock))
      return recarga.promesa
    }
    const { fila, formulario } = await abrirEdicion("Álgebra 21")
    cambiar(formulario, "Título", "Mi título")
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
    elegirAlcance(formulario, "Esta y las siguientes")
    const ancla = estado.proximas.find((s) => s.id === idSesion(21))
    if (ancla === undefined) throw new Error("Precondición: la fila «Álgebra 21»")
    ancla.titulo = "Álgebra de otra persona"
    ancla.version = 1
    const cancelar = within(formulario).getByRole("button", { name: TEXTOS_EN_VIVO.cancelar })
    const recarga = {
      armar: () => {
        control.armada = true
      },
      retenida: () => control.soltar !== null,
      soltar: () => {
        const soltar = control.soltar
        if (soltar === null) throw new Error("Precondición: la recarga retenida")
        control.soltar = null
        soltar()
      },
    }
    return { ...servidor, fila, formulario, put, recarga, cancelar }
  }

  const cuerposDeLaRuta3 = (fetchMock: FetchMock) =>
    deUnaSola(fetchMock, "PUT", idSesion(21)).map(({ cuerpo }) => cuerpo)

  // (n, A): el 409, T-34 a la vista en «Esta y las siguientes», la lista con la versión 1, el foco en
  // «Cancelar» y la recarga que quita la serie.
  const t59EnOrdenA = async () => {
    const escena = await enviarSoloEstaYVerLaCola()
    const { estado, fila, formulario, put, cancelar } = escena
    put.soltar(errorJson(409, "SESION_MODIFICADA"))
    await waitFor(() => expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] }))
    await screen.findByRole("heading", { level: 4, name: "Álgebra de otra persona" }, ESPERA)
    await reposar(300)
    expect(radio(formulario, "Esta y las siguientes").checked).toBe(true)
    cancelar.focus()
    const restaurar = quitarLaSerie(estado, "sin zona")
    await recargarEnSegundoPlano()
    await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
    await reposar(300)
    return { ...escena, restaurar }
  }

  // Lo que se ve tras (n, A), con la serie perdida o de vuelta.
  const conservaLoEscrito = ({
    fetchMock,
    formulario,
    cancelar,
  }: Awaited<ReturnType<typeof t59EnOrdenA>>) => {
    expect(campo(formulario, "Fecha y hora")).toBeInTheDocument()
    expect(campo(formulario, "Título").value).toBe("Mi título")
    expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
    expect(document.activeElement).toBe(cancelar)
    expect(aviso.error).not.toHaveBeenCalled()
    expect(cuerposDeLaRuta3(fetchMock)).toHaveLength(1)
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
  }

  // Tras M-16 en «Solo esta»: los valores vivos, un solo T-34 y el foco en «Título»; el siguiente
  // «Guardar cambios» manda la versión 1.
  const reemplazaYMandaLaVersionViva = async ({
    estado,
    fetchMock,
    formulario,
  }: Awaited<ReturnType<typeof enviarSoloEstaYVerLaCola>>) => {
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra de otra persona"))
    await waitFor(() => expect(document.activeElement).toBe(campo(formulario, "Título")))
    await reposar()
    expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
    expect(campo(formulario, "Fecha y hora")).toBeInTheDocument()
    expect(aviso.error).not.toHaveBeenCalled()
    estado.falla = () => null
    const antes = cuerposDeLaRuta3(fetchMock).length
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(cuerposDeLaRuta3(fetchMock)).toHaveLength(antes + 1))
    expect(cuerposDeLaRuta3(fetchMock)[antes]).toMatchObject({ version: 1 })
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
  }

  it("VIVO-1JB-24 (n, A): T-34 de «Solo esta» visto en «Esta y las siguientes»; la recarga quita la serie: «Solo esta», «Mi título», un solo T-34, el foco en «Cancelar», cero avisos y ningún PUT más", async () => {
    const escena = await t59EnOrdenA()
    conservaLoEscrito(escena)
  })

  it("VIVO-1JB-24 (n, A, la serie vuelve): los radios vuelven con «Solo esta» marcada; siguen «Mi título», un solo T-34 y el foco en «Cancelar»", async () => {
    const escena = await t59EnOrdenA()
    escena.restaurar()
    await recargarEnSegundoPlano()
    await waitFor(() => expect(radio(escena.formulario, "Solo esta").checked).toBe(true))
    await reposar(300)
    expect(radio(escena.formulario, "Esta y las siguientes").checked).toBe(false)
    conservaLoEscrito(escena)
  })

  it("VIVO-1JB-24 (n, A, el reenvío): «Guardar cambios» manda «Mi título» con la versión 0 y recibe 409; M-16 deja «Álgebra de otra persona», un solo T-34 y el foco en «Título»; el siguiente manda la versión 1", async () => {
    const escena = await t59EnOrdenA()
    const { fetchMock, formulario } = escena
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(cuerposDeLaRuta3(fetchMock)).toHaveLength(2))
    expect(cuerposDeLaRuta3(fetchMock)[1]).toMatchObject({ titulo: "Mi título", version: 0 })
    await reemplazaYMandaLaVersionViva(escena)
  })

  it("VIVO-1JB-24 (n, B): la recarga quita la serie antes del 409: «Solo esta», «Álgebra de otra persona», un solo T-34, el foco en «Título», cero avisos; después, la versión 1", async () => {
    const escena = await enviarSoloEstaYVerLaCola()
    const { estado, fila, put } = escena
    quitarLaSerie(estado, "sin zona")
    await recargarEnSegundoPlano()
    await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
    put.soltar(errorJson(409, "SESION_MODIFICADA"))
    await reemplazaYMandaLaVersionViva(escena)
  })

  it("VIVO-1JB-24 (n, mismo tic): exactamente una de dos ramas completas: A («Mi título», el foco en «Cancelar», el reenvío con la versión 0 y M-16) o B/C («Álgebra de otra persona», el foco en «Título» y la versión 1)", async () => {
    const escena = await enviarSoloEstaYVerLaCola()
    const { estado, fetchMock, fila, formulario, put, recarga, cancelar } = escena
    cancelar.focus()
    recarga.armar()
    quitarLaSerie(estado, "sin zona")
    await recargarEnSegundoPlano()
    await waitFor(() => expect(recarga.retenida()).toBe(true))
    recarga.soltar()
    put.soltar(errorJson(409, "SESION_MODIFICADA"))
    await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
    await waitFor(() => expect(botonGuardar(formulario)).not.toHaveAttribute("aria-busy"))
    await reposar(300)
    expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
    expect(aviso.error).not.toHaveBeenCalled()
    expect(document.activeElement).not.toBe(document.body)
    expect(formulario.contains(document.activeElement)).toBe(true)
    const titulo = campo(formulario, "Título")
    const ramaA = titulo.value === "Mi título" && document.activeElement === cancelar
    const ramaBC = titulo.value === "Álgebra de otra persona" && document.activeElement === titulo
    const visto = `«Título» = «${titulo.value}», foco en ${document.activeElement?.outerHTML.slice(0, 80) ?? "nada"}, PUT de la ruta 3: ${JSON.stringify(cuerposDeLaRuta3(fetchMock))}`
    expect(ramaA !== ramaBC, `ninguna rama completa (o las dos): ${visto}`).toBe(true)
    if (ramaA) {
      expect(cuerposDeLaRuta3(fetchMock), visto).toHaveLength(1)
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(cuerposDeLaRuta3(fetchMock)).toHaveLength(2))
      expect(cuerposDeLaRuta3(fetchMock)[1], visto).toMatchObject({ version: 0 })
    }
    await reemplazaYMandaLaVersionViva(escena)
  })

  it.each(
    (["SIN_ACCESO_A_LA_CLASE", "ROL_NO_PERMITIDO"] as const).flatMap((codigo) =>
      (["A", "B"] as const).map((orden) => [orden, codigo] as const),
    ),
  )(
    "VIVO-1JB-24 (o, %s, %s): el aviso que no cierra, una sola vez; «Solo esta» sin ningún MensajeError, con lo escrito y el foco quieto; otra recarga no lo repite",
    async (orden, codigo) => {
      const escena = await enviarLaColaRetenida()
      const { fila, formulario, boton } = escena
      const texto = textoDe(codigo, "guardar", 403)
      await llegan(
        escena,
        orden,
        () => errorJson(403, codigo),
        undefined,
        async () => {
          await waitFor(() => expect(aviso.error).toHaveBeenCalled())
        },
      )
      await waitFor(() => expect(within(fila).queryByRole("radio")).toBeNull())
      await waitFor(() => expect(botonGuardar(formulario)).not.toHaveAttribute("aria-busy"))
      expect(avisosDeError()).toEqual([texto])
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
      expect(campo(formulario, "Fecha y hora")).toBeInTheDocument()
      expect(campo(formulario, "Título").value).toBe("Mi cola")
      expect(document.activeElement).toBe(boton)
      await recargarEnSegundoPlano()
      await reposar(300)
      expect(avisosDeError()).toEqual([texto])
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
    },
  )
})
