// Ataques del Tester, ENVIVO-01jb ronda 2 (ATQ-1JB-15 en adelante): la corrección de T-55, T-56, T-57 y
// O-14 (plan §E10.U; revision.md, «Lo que deben vigilar» y §6 de la verificación de la corrección). Con el
// router real (`rutas`) y la configuración de app/providers.tsx. Date fijo (lunes 7 de diciembre de 2026,
// 10:00 locales, devuelto en afterEach, antes de cleanup). Sin clases de estilo: roles, nombres accesibles
// y textos.
import { expandirSerie, fechaLocal } from "@campus/shared"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"

import { GENERICOS_DE_SERIES, TEXTOS_EN_VIVO, TEXTOS_SERIES } from "./data"
import { destinoEnLaVista } from "./lib"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

// ---------- El servidor doble (el de la ronda 1, con «Programar» de una sola y la respuesta por llamada) ----------

type Momento = "proximas" | "pasadas"

const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"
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
  serieId?: string | undefined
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

const esPrimeraDeProximas = ({ metodo, url }: Llamada) =>
  metodo === "GET" &&
  url.pathname === `/api/clases/${CLASE_ID}/sesiones-en-vivo` &&
  url.searchParams.get("momento") === "proximas" &&
  !url.searchParams.has("cursor")
const esPutDeLaCola = ({ metodo, url }: Llamada) =>
  metodo === "PUT" && url.pathname.endsWith("/siguientes")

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
    } as Record<string, DeLaClase>,
    series: {
      [S1]: { id: S1, dias: [1], hasta: "2026-12-28", zona: MX, version: 0 },
    } as Record<string, SerieDoble>,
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
      ...(serie === undefined ? {} : { serie: { ...serie } }),
    }
  }
  // Lo que responde el servidor a una llamada, leído en el momento en que se llama (una respuesta retenida
  // se arma al soltarla, con el estado de ese momento).
  const responder = (llamada: Llamada): Response => {
    const { metodo, url, cuerpo } = llamada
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
      const pagina = filas.slice(0, limite)
      const ultima = pagina.at(-1)
      const hay = filas.length > limite && ultima !== undefined
      return respuestaJson(200, {
        sesiones: pagina.map(vista),
        siguienteCursor: hay ? ultima.id : null,
        siguienteCursorInicio: hay ? ultima.inicio : null,
      })
    }
    if (estado.archivada && metodo !== "GET") return errorJson(409, "CLASE_ARCHIVADA")
    // «Programar» o «Iniciar ahora» de una sola clase en vivo (ruta 2).
    if (resto === "/sesiones-en-vivo" && metodo === "POST") {
      const datos = cuerpo as { titulo: string; duracionMinutos: number; inicio: string | null }
      estado.siguiente += 1
      const nueva = sesion(estado.siguiente, datos.inicio ?? new Date().toISOString(), {
        titulo: datos.titulo,
        duracionMinutos: datos.duracionMinutos,
      })
      clase.proximas.push(nueva)
      ordenar(clase.proximas)
      return respuestaJson(201, { sesion: vista(nueva) })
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
      return respuestaJson(201, { sesionesProgramadas: inicios.length })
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
        if (metodo === "DELETE") {
          clase.proximas = clase.proximas.filter((s) => !cola.includes(s))
          return respuestaJson(200, { sesionesCanceladas: cola.length, sesionesConservadas: 0 })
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
        return respuestaJson(200, { sesionesProgramadas: inicios.length, sesionesConservadas: 0 })
      }
      if (fila.abierta) return errorJson(409, "SESION_YA_INICIADA")
      if (metodo === "DELETE") {
        clase.proximas = clase.proximas.filter((s) => s.id !== fila.id)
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
  }
  const fetchMock = vi.fn<typeof fetch>(async (entrada, init) => {
    await Promise.resolve()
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
    const llamada = { metodo, url, cuerpo }
    const propia = estado.falla(llamada)
    if (propia !== null) return propia
    return responder(llamada)
  })
  vi.stubGlobal("fetch", fetchMock)
  return { estado, fetchMock, responder }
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
const sesionDe = (estado: Estado, n: number) => {
  const fila = claseDe(estado).proximas.find((s) => s.id === idSesion(n))
  if (fila === undefined) throw new Error(`Precondición: la sesión ${String(n)}`)
  return fila
}

const llamadasDe = (fetchMock: FetchMock, metodo: string, final: string) =>
  fetchMock.mock.calls
    .filter(([, init]) => (init?.method ?? "GET") === metodo)
    .map(([entrada, init]) => ({
      url: new URL(String(entrada), "http://x"),
      cuerpo: typeof init?.body === "string" ? (JSON.parse(init.body) as unknown) : undefined,
    }))
    .filter(({ url }) => url.pathname.endsWith(final))

const seriesPedidas = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "POST", `/api/clases/${CLASE_ID}/series-en-vivo`)
const unaProgramada = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "POST", `/api/clases/${CLASE_ID}/sesiones-en-vivo`)
const siguientesPedidas = (fetchMock: FetchMock, metodo: "PUT" | "DELETE") =>
  llamadasDe(fetchMock, metodo, "/siguientes")
const deUnaSola = (fetchMock: FetchMock, metodo: "PUT" | "DELETE", id: string) =>
  llamadasDe(fetchMock, metodo, `/sesiones-en-vivo/${id}`)

const EN_VIVO = `/maestro/clases/${CLASE_ID}/en-vivo`
const AVISOS = `/maestro/clases/${CLASE_ID}`

const reposar = (ms = 150) => act(() => new Promise((resolver) => setTimeout(resolver, ms)))

const esperarPagina = () =>
  screen.findByRole("heading", { level: 2, name: "Clases en vivo" }, ESPERA)

const montar = async (preparar?: (estado: Estado) => void) => {
  const servidor = crearServidor()
  preparar?.(servidor.estado)
  const { rutas } = await import("@/app/router")
  const router = createMemoryRouter(rutas, { initialEntries: [AVISOS, EN_VIVO] })
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  )
  await esperarPagina()
  await screen.findByRole("heading", { level: 4, name: "Álgebra 21" }, ESPERA)
  return { ...servidor, router }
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
const botonGuardar = (formulario: HTMLElement) =>
  within(formulario).getByRole("button", { name: "Guardar cambios" })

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
const unSoloMensaje = (formulario: HTMLElement) => {
  const { generales, deCampo } = mensajesDe(formulario)
  expect(
    cuantosMensajes(formulario),
    `Se esperaba un solo mensaje; se ven ${JSON.stringify({ generales, deCampo })}`,
  ).toBe(1)
  const texto = [...generales, ...deCampo.map((m) => m.texto)][0] ?? ""
  expect(texto, "El mensaje no tiene ninguna letra").toMatch(/\p{L}/u)
  expect(texto).not.toMatch(/^[a-zA-Z.0-9]+:/)
  return texto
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

// Las cuatro formas de perder la serie gestionable (N-46), sobre la serie y el ancla del servidor.
type Perdida = "sin zona" | "sin version" | "sin serie" | "zona desconocida"
const PERDIDAS: readonly Perdida[] = ["sin zona", "sin version", "sin serie", "zona desconocida"]
const perderLaSerie = (estado: Estado, perdida: Perdida) => {
  const serie = serieDe(estado)
  const ancla = sesionDe(estado, 21)
  const copia = { ...serie }
  if (perdida === "sin zona") delete serie.zona
  if (perdida === "sin version") delete serie.version
  if (perdida === "sin serie") ancla.serieId = undefined
  if (perdida === "zona desconocida") serie.zona = "Marte/Olimpo"
  return () => {
    Object.assign(serie, copia)
    ancla.serieId = S1
  }
}

const sinRadios = (contenedor: HTMLElement) =>
  waitFor(() => expect(within(contenedor).queryByRole("radio")).toBeNull(), ESPERA)
const conRadios = (contenedor: HTMLElement) =>
  waitFor(() => expect(within(contenedor).queryAllByRole("radio")).toHaveLength(2), ESPERA)
const elFocoEn = (elemento: Element) => {
  const activo = document.activeElement
  return `${activo?.tagName ?? "nada"} «${activo?.textContent ?? ""}» (se esperaba ${elemento.tagName})`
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
  vi.restoreAllMocks()
})

const RE20 = TEXTOS_SERIES.serieModificada
const RE25 = GENERICOS_DE_SERIES.guardar
const T34 = "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar."
const T39 = TEXTOS_EN_VIVO.recargaTrasConflictoFallida

// ---------- Punto 2: T-39 a la vista y la recarga siguiente sin la serie gestionable ----------

describe("ATQ-1JB-15 · T-39 a la vista y la recarga en segundo plano trae la fila sin serie gestionable", () => {
  it.each(PERDIDAS)(
    "ATQ-1JB-15 (%s): T-39 se quita y no queda ningún mensaje; los valores vivos, el foco en «Título» y, cuando la serie vuelve, «Solo esta» y el PUT de la ruta 3 con la versión viva",
    async (perdida) => {
      const { estado, fetchMock } = await montar()
      const { fila, formulario } = abrirLaCola()
      cambiar(formulario, "Título", "Mi cola")
      let listaCaida = false
      estado.falla = (llamada) => {
        if (esPutDeLaCola(llamada)) {
          serieDe(estado).version = 1
          listaCaida = true
          return errorJson(409, "SERIE_MODIFICADA")
        }
        if (listaCaida && esPrimeraDeProximas(llamada)) return errorJson(500, "ERROR_INTERNO")
        return null
      }
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T39]), ESPERA)
      expect(radio(formulario, "Esta y las siguientes").checked).toBe(true)
      listaCaida = false
      const restaurar = perderLaSerie(estado, perdida)
      const ancla = sesionDe(estado, 21)
      ancla.titulo = "Álgebra viva"
      ancla.version = 2
      const puts = siguientesPedidas(fetchMock, "PUT").length
      await recargarAlVolverLaConexion()
      await sinRadios(fila)
      await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra viva"), ESPERA)
      await waitFor(() =>
        expect(document.activeElement, elFocoEn(campo(formulario, "Título"))).toBe(
          campo(formulario, "Título"),
        ),
      )
      await reposar()
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
      expect(within(formulario).getByLabelText("Fecha y hora")).toBeInTheDocument()
      expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(puts)
      // El único aviso es el de la recarga fallida de la lista (T-17), de antes de esta recarga.
      expect(aviso.error.mock.calls.map(([texto]) => texto as unknown)).toEqual([
        TEXTOS_EN_VIVO.recargaFallida,
      ])

      restaurar()
      await recargarAlVolverLaConexion()
      await conRadios(formulario)
      expect(radio(formulario, "Solo esta").checked).toBe(true)
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
      expect(deUnaSola(fetchMock, "PUT", idSesion(21))[0]?.cuerpo).toMatchObject({
        titulo: "Álgebra viva",
        version: 2,
      })
      await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(TEXTOS_EN_VIVO.guardados))
    },
  )
})

// ---------- Punto 3: «Iniciar ahora» con «Repetir» cambiado mientras vuela (M-15) ----------

describe("ATQ-1JB-16 · «Iniciar ahora» y «Repetir» cambiado con el POST en vuelo", () => {
  const URL_DEL_AULA = "https://aula.ejemplo.mx/firmada"
  let pestana: {
    opener: unknown
    location: { replace: ReturnType<typeof vi.fn> }
    close: ReturnType<typeof vi.fn>
  }

  beforeEach(() => {
    pestana = { opener: { soyLaPlataforma: true }, location: { replace: vi.fn() }, close: vi.fn() }
    vi.stubGlobal(
      "open",
      vi.fn(() => pestana),
    )
  })

  // «Iniciar ahora» desde «No se repite» con el POST retenido; mientras vuela, «Cada semana» con lo
  // escrito de una serie (Lunes, 18:00 y la fecha de fin).
  const iniciarYEscribirLaSerie = async (
    modo: "semana" | "dia",
    entrada: () => Response | Promise<Response>,
  ) => {
    const servidor = await montar()
    const { estado, fetchMock } = servidor
    const formulario = formularioDeProgramar()
    cambiar(formulario, "Título", "Ahora mismo")
    const retencion = retenida()
    estado.falla = ({ metodo, url }) => {
      if (metodo === "POST" && url.pathname === `/api/clases/${CLASE_ID}/sesiones-en-vivo`) {
        return retencion.promesa
      }
      if (metodo === "POST" && url.pathname.endsWith("/entrada")) return entrada()
      return null
    }
    fireEvent.click(within(formulario).getByRole("button", { name: "Iniciar ahora" }))
    await waitFor(() => expect(unaProgramada(fetchMock)).toHaveLength(1))
    cambiar(formulario, "Repetir", modo)
    if (modo === "semana") fireEvent.click(casilla(formulario, "Lunes"))
    cambiar(formulario, "Hora", "18:00")
    cambiar(formulario, "Fecha de fin", "2026-12-18")
    return { ...servidor, formulario, retencion }
  }

  it.each(["semana", "dia"] as const)(
    "ATQ-1JB-16 (a, %s): la sesión se crea y la entrada falla: la serie vuelve a sus valores iniciales, un solo aviso (el de la entrada), la pestaña se cierra y ningún mensaje en el formulario",
    async (modo) => {
      const { formulario, retencion, responder } = await iniciarYEscribirLaSerie(modo, () =>
        errorJson(500, "ERROR_INTERNO"),
      )
      retencion.soltar(
        responder({
          metodo: "POST",
          url: new URL(`http://x/api/clases/${CLASE_ID}/sesiones-en-vivo`),
          cuerpo: { titulo: "Ahora mismo", duracionMinutos: 60, inicio: null },
        }),
      )
      await waitFor(() => expect(pestana.close).toHaveBeenCalledTimes(1), ESPERA)
      await reposar(300)
      expect(aviso.error).toHaveBeenCalledTimes(1)
      expect(String(aviso.error.mock.calls[0]?.[0] ?? "")).toMatch(/\p{L}/u)
      expect(pestana.location.replace).not.toHaveBeenCalled()
      expect(campo(formulario, "Repetir").value).toBe("no")
      expect(campo(formulario, "Título").value).toBe("")
      expect(within(formulario).queryByLabelText("Hora")).toBeNull()
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
      expect(within(formulario).getByRole("button", { name: "Iniciar ahora" })).not.toHaveAttribute(
        "aria-busy",
      )
      cambiar(formulario, "Repetir", "semana")
      expect(casilla(formulario, "Lunes").checked).toBe(false)
      expect(campo(formulario, "Hora").value).toBe("")
      expect(campo(formulario, "Fecha de fin").value).toBe("")
    },
  )

  it.each([
    ["500", () => errorJson(500, "ERROR_INTERNO")],
    ["red", () => Promise.reject(new TypeError("Failed to fetch"))],
    [
      "VALIDACION de duracionMinutos",
      () => errorJson(400, "VALIDACION", "duracionMinutos: No es válida"),
    ],
  ] as const)(
    "ATQ-1JB-16 (b, %s): el POST falla con «Cada semana» a la vista: la pestaña se cierra, un solo mensaje legible en el formulario, ningún aviso, y lo escrito de la serie se conserva",
    async (_caso, respuesta) => {
      const { formulario, retencion } = await iniciarYEscribirLaSerie("semana", () =>
        respuestaJson(200, { url: URL_DEL_AULA }),
      )
      retencion.soltar(respuesta())
      await waitFor(() => expect(pestana.close).toHaveBeenCalledTimes(1), ESPERA)
      await reposar(300)
      unSoloMensaje(formulario)
      expect(aviso.error).not.toHaveBeenCalled()
      expect(pestana.location.replace).not.toHaveBeenCalled()
      expect(campo(formulario, "Repetir").value).toBe("semana")
      expect(casilla(formulario, "Lunes").checked).toBe(true)
      expect(campo(formulario, "Título").value).toBe("Ahora mismo")
    },
  )

  it("ATQ-1JB-16 (c): el POST responde ACCESO_RESTRINGIDO con «Cada semana» a la vista: la pestaña se cierra, ningún aviso ni mensaje; apiClient redirige", async () => {
    const { formulario, retencion } = await iniciarYEscribirLaSerie("semana", () =>
      respuestaJson(200, { url: URL_DEL_AULA }),
    )
    retencion.soltar(errorJson(403, "ACCESO_RESTRINGIDO"))
    await waitFor(() => expect(vi.mocked(irA)).toHaveBeenCalled(), ESPERA)
    await reposar(300)
    expect(pestana.close).toHaveBeenCalledTimes(1)
    expect(aviso.error).not.toHaveBeenCalled()
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
  })
})

// ---------- Punto 4: «Cada día» → «Cada semana» con un error de «dias» ----------

describe("ATQ-1JB-17 · Enviado en «Cada día» y visto en «Cada semana» con un error de «dias» (M-14)", () => {
  it.each([
    ["con texto", "dias: Elige al menos un día", "Elige al menos un día"],
    ["con un prefijo con ruta", "dias.0: Elige al menos un día", null],
    ["sin texto", "dias:", RE25],
    ["solo espacios", "dias:    ", RE25],
  ] as const)(
    "ATQ-1JB-17 (%s): un solo MensajeError legible, ningún ErrorDeCampo, «Días» y sus casillas sin aria-invalid y el foco fuera de las casillas",
    async (_caso, mensaje, esperado) => {
      const { estado, fetchMock } = await montar()
      const retencion = retenida()
      estado.falla = ({ metodo, url }) =>
        metodo === "POST" && url.pathname.endsWith("/series-en-vivo") ? retencion.promesa : null
      const formulario = formularioDeProgramar()
      cambiar(formulario, "Título", "Repaso diario")
      cambiar(formulario, "Repetir", "dia")
      cambiar(formulario, "Hora", "18:00")
      cambiar(formulario, "Fecha de fin", "2026-12-11")
      fireEvent.submit(formulario)
      await waitFor(() => expect(seriesPedidas(fetchMock)).toHaveLength(1))
      const repetir = campo(formulario, "Repetir")
      repetir.focus()
      cambiar(formulario, "Repetir", "semana")
      retencion.soltar(errorJson(400, "VALIDACION", mensaje))
      await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
      await reposar()
      const texto = unSoloMensaje(formulario)
      if (esperado !== null) expect(texto).toBe(esperado)
      expect(mensajesDe(formulario).deCampo).toEqual([])
      const dias = within(formulario).getByRole("group", { name: "Días" })
      expect(dias.getAttribute("aria-invalid")).not.toBe("true")
      for (const caja of within(dias).getAllByRole("checkbox")) {
        expect(caja.getAttribute("aria-invalid")).toBeNull()
        expect(document.activeElement).not.toBe(caja)
      }
      expect(document.activeElement).not.toBe(document.body)
      expect(campo(formulario, "Título").value).toBe("Repaso diario")
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )
})

// ---------- Puntos 5 y 7: el conflicto de la cola pendiente y la recarga sin la serie gestionable ----------

type PerdidaConConflicto = Perdida | "sin zona, con la misma versión de la serie"
const PERDIDAS_CON_CONFLICTO: readonly PerdidaConConflicto[] = [
  ...PERDIDAS,
  "sin zona, con la misma versión de la serie",
]

describe("ATQ-1JB-18 · SERIE_MODIFICADA pendiente y la recarga trae la fila sin serie gestionable (M-16)", () => {
  it.each(PERDIDAS_CON_CONFLICTO)(
    "ATQ-1JB-18 (%s): el reemplazo gana: los valores vivos, RE-20 se queda (un solo mensaje), el foco en «Título», «Fecha y hora»; cuando la serie vuelve, «Solo esta» y el PUT de la ruta 3 con la versión viva",
    async (perdida) => {
      const { estado, fetchMock } = await montar()
      const { fila, formulario } = abrirLaCola()
      cambiar(formulario, "Título", "Mi cola")
      let restaurar: () => void = () => undefined
      estado.falla = (llamada) => {
        if (!esPutDeLaCola(llamada)) return null
        const ancla = sesionDe(estado, 21)
        ancla.titulo = "Álgebra viva"
        ancla.duracionMinutos = 90
        ancla.version = 1
        const misma = perdida === "sin zona, con la misma versión de la serie"
        if (!misma) serieDe(estado).version = 5
        restaurar = perderLaSerie(estado, misma ? "sin zona" : perdida)
        return errorJson(409, "SERIE_MODIFICADA")
      }
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra viva"), ESPERA)
      await sinRadios(fila)
      expect(campo(formulario, "Duración").value).toBe("90")
      expect(within(formulario).getByLabelText("Fecha y hora")).toBeInTheDocument()
      await waitFor(() =>
        expect(document.activeElement, elFocoEn(campo(formulario, "Título"))).toBe(
          campo(formulario, "Título"),
        ),
      )
      await reposar()
      expect(mensajesDe(formulario)).toEqual({ generales: [RE20], deCampo: [] })

      estado.falla = () => null
      restaurar()
      await recargarAlVolverLaConexion()
      await conRadios(formulario)
      expect(radio(formulario, "Solo esta").checked).toBe(true)
      expect(within(formulario).queryByLabelText("Hora")).toBeNull()
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
      expect(deUnaSola(fetchMock, "PUT", idSesion(21))[0]?.cuerpo).toMatchObject({
        titulo: "Álgebra viva",
        duracionMinutos: 90,
        version: 1,
      })
      expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
      await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(TEXTOS_EN_VIVO.guardados))
    },
  )
})

describe("ATQ-1JB-19 · El éxito de la cola cuando el ancla ya perdió la serie", () => {
  it.each(["sin zona", "sin serie"] as const)(
    "ATQ-1JB-19 (%s): con el PUT …/siguientes en vuelo la fila pierde la serie; el 200 da RE-23 una vez, el ancla y su cola salen, el foco va a la vecina y no sale ningún PUT de la ruta 3",
    async (perdida) => {
      const { estado, fetchMock } = await montar()
      const { fila, formulario } = abrirLaCola()
      const retencion = retenida()
      estado.falla = (llamada) => (esPutDeLaCola(llamada) ? retencion.promesa : null)
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
      perderLaSerie(estado, perdida)
      await recargarAlVolverLaConexion()
      await sinRadios(fila)
      expect(botonGuardar(formulario)).toHaveAttribute("aria-busy", "true")
      // El servidor guarda la cola (la del ancla y la siguiente) y responde.
      const clase = claseDe(estado)
      clase.proximas = clase.proximas.filter((s) => s.id !== idSesion(21) && s.id !== idSesion(28))
      retencion.soltar(respuestaJson(200, { sesionesProgramadas: 2, sesionesConservadas: 0 }))
      await waitFor(() => expect(aviso.success).toHaveBeenCalledTimes(1), ESPERA)
      expect(aviso.success).toHaveBeenCalledWith(TEXTOS_SERIES.guardadas(2))
      await waitFor(() => expect(filaPorId(idSesion(21))).toBeNull(), ESPERA)
      await waitFor(() => expect(document.activeElement).not.toBe(document.body))
      const activo = document.activeElement
      const vecina = laFila(idSesion(9))
      expect(
        activo === vecina || vecina.contains(activo),
        `El foco quedó en ${activo?.tagName ?? "nada"} «${activo?.textContent ?? ""}»`,
      ).toBe(true)
      await reposar()
      expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(0)
      expect(aviso.error).not.toHaveBeenCalled()
      expect(estado.inesperadas).toEqual([])
    },
  )
})

describe("ATQ-1JB-20 · La serie se va y vuelve dos veces con lo abierto", () => {
  it("ATQ-1JB-20 (a, confirmación): cada vez que se va, «Sí, cancelar clase» y el foco en «No cancelar»; cada vez que vuelve, «Solo esta»; al final, el DELETE de la ruta 4", async () => {
    const { estado, fetchMock } = await montar()
    const fila = await abrirConfirmacion()
    for (const perdida of ["sin zona", "zona desconocida"] as const) {
      elegirAlcance(fila, "Esta y las siguientes")
      expect(within(fila).getByRole("button", { name: "Sí, cancelar clases" })).toBeVisible()
      const restaurar = perderLaSerie(estado, perdida)
      await recargarAlVolverLaConexion()
      await sinRadios(fila)
      expect(within(fila).getByRole("button", { name: "Sí, cancelar clase" })).toBeVisible()
      await waitFor(() =>
        expect(document.activeElement).toBe(
          within(fila).getByRole("button", { name: "No cancelar" }),
        ),
      )
      restaurar()
      await recargarAlVolverLaConexion()
      await conRadios(fila)
      expect(radio(fila, "Solo esta").checked).toBe(true)
      expect(within(fila).queryByRole("button", { name: "Sí, cancelar clases" })).toBeNull()
    }
    fireEvent.click(within(fila).getByRole("button", { name: "Sí, cancelar clase" }))
    await waitFor(() => expect(deUnaSola(fetchMock, "DELETE", idSesion(21))).toHaveLength(1))
    expect(siguientesPedidas(fetchMock, "DELETE")).toHaveLength(0)
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(TEXTOS_EN_VIVO.cancelada))
  })

  it("ATQ-1JB-20 (b, edición): cada vez que se va, «Fecha y hora» y el foco en «Título»; cada vez que vuelve, «Solo esta»; al final, el PUT de la ruta 3 con la versión de la apertura", async () => {
    const { estado, fetchMock } = await montar()
    const { fila, formulario } = abrirEdicion()
    for (const perdida of ["sin version", "sin serie"] as const) {
      elegirAlcance(formulario, "Esta y las siguientes")
      const restaurar = perderLaSerie(estado, perdida)
      await recargarAlVolverLaConexion()
      await sinRadios(fila)
      expect(within(formulario).getByLabelText("Fecha y hora")).toBeInTheDocument()
      await waitFor(() => expect(document.activeElement).toBe(campo(formulario, "Título")))
      restaurar()
      await recargarAlVolverLaConexion()
      await conRadios(formulario)
      expect(radio(formulario, "Solo esta").checked).toBe(true)
      expect(within(formulario).queryByLabelText("Hora")).toBeNull()
    }
    cambiar(formulario, "Título", "Álgebra cambiada")
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
    expect(deUnaSola(fetchMock, "PUT", idSesion(21))[0]?.cuerpo).toMatchObject({
      titulo: "Álgebra cambiada",
      version: 0,
    })
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
  })
})

// ---------- Punto 6: el cambio de vista y la respuesta en el mismo tic ----------

// Retiene la siguiente primera página de «Próximas» una vez armada; al soltarla, la responde con el estado
// del servidor de ese momento.
const conRecargaRetenible = (
  estado: Estado,
  responder: Servidor["responder"],
  otra: (llamada: Llamada) => Response | Promise<Response> | null,
) => {
  const control = { retener: false, soltar: null as (() => void) | null }
  estado.falla = (llamada) => {
    if (control.retener && esPrimeraDeProximas(llamada)) {
      control.retener = false
      return new Promise<Response>((resolver) => {
        control.soltar = () => resolver(responder(llamada))
      })
    }
    return otra(llamada)
  }
  return {
    armar: () => {
      control.retener = true
    },
    retenida: () => control.soltar !== null,
    soltar: () => {
      if (control.soltar === null) throw new Error("Precondición: la recarga retenida")
      control.soltar()
    },
  }
}

describe("ATQ-1JB-21 · El cambio de vista y la respuesta en el mismo tic", () => {
  it("ATQ-1JB-21 (a): la respuesta se suelta y, sin esperar nada, «Repetir» pasa a «No se repite»: «dias» va al MensajeError", async () => {
    const { estado, fetchMock } = await montar()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname.endsWith("/series-en-vivo") ? retencion.promesa : null
    const formulario = formularioDeProgramar()
    cambiar(formulario, "Título", "Serie nueva")
    cambiar(formulario, "Repetir", "semana")
    fireEvent.click(casilla(formulario, "Lunes"))
    cambiar(formulario, "Hora", "18:00")
    cambiar(formulario, "Fecha de fin", "2026-12-14")
    fireEvent.submit(formulario)
    await waitFor(() => expect(seriesPedidas(fetchMock)).toHaveLength(1))
    retencion.soltar(errorJson(400, "VALIDACION", "dias: Elige al menos un día"))
    cambiar(formulario, "Repetir", "no")
    await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
    await reposar()
    expect(unSoloMensaje(formulario)).toBe("Elige al menos un día")
    expect(campo(formulario, "Repetir").value).toBe("no")
  })

  it("ATQ-1JB-21 (b): la respuesta se suelta y, sin esperar nada, se elige «Solo esta»: «hasta» va al MensajeError", async () => {
    const { estado, fetchMock } = await montar()
    const retencion = retenida()
    estado.falla = (llamada) => (esPutDeLaCola(llamada) ? retencion.promesa : null)
    const { formulario } = abrirLaCola()
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
    retencion.soltar(
      errorJson(400, "VALIDACION", "hasta: La serie puede durar hasta 6 meses desde esta clase"),
    )
    elegirAlcance(formulario, "Solo esta")
    await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
    await reposar()
    expect(unSoloMensaje(formulario)).toBe("La serie puede durar hasta 6 meses desde esta clase")
    expect(radio(formulario, "Solo esta").checked).toBe(true)
  })

  it("ATQ-1JB-21 (a2): «Programar» una sola; la respuesta se suelta y, sin esperar nada, «Repetir» pasa a «Cada semana»: «inicio» va al MensajeError", async () => {
    const { estado, fetchMock } = await montar()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "POST" && url.pathname === `/api/clases/${CLASE_ID}/sesiones-en-vivo`
        ? retencion.promesa
        : null
    const formulario = formularioDeProgramar()
    cambiar(formulario, "Título", "Una sola")
    cambiar(formulario, "Fecha y hora", "2026-12-10T18:00")
    fireEvent.submit(formulario)
    await waitFor(() => expect(unaProgramada(fetchMock)).toHaveLength(1))
    retencion.soltar(errorJson(400, "VALIDACION", "inicio: La fecha ya pasó"))
    cambiar(formulario, "Repetir", "semana")
    await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
    await reposar()
    expect(unSoloMensaje(formulario)).toBe("La fecha ya pasó")
    expect(campo(formulario, "Repetir").value).toBe("semana")
  })

  it("ATQ-1JB-21 (b2): «Guardar cambios» de «Solo esta»; la respuesta se suelta y, sin esperar nada, se elige «Esta y las siguientes»: «inicio» va al MensajeError", async () => {
    const { estado, fetchMock } = await montar()
    const retencion = retenida()
    estado.falla = ({ metodo, url }) =>
      metodo === "PUT" && url.pathname.endsWith(`/sesiones-en-vivo/${idSesion(21)}`)
        ? retencion.promesa
        : null
    const { formulario } = abrirEdicion()
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
    retencion.soltar(errorJson(400, "VALIDACION", "inicio: La fecha ya pasó"))
    elegirAlcance(formulario, "Esta y las siguientes")
    await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
    await reposar()
    expect(unSoloMensaje(formulario)).toBe("La fecha ya pasó")
    expect(radio(formulario, "Esta y las siguientes").checked).toBe(true)
  })

  it.each([
    ["500", () => errorJson(500, "ERROR_INTERNO"), RE25],
    [
      "VALIDACION de dias",
      () => errorJson(400, "VALIDACION", "dias: Elige al menos un día"),
      "Elige al menos un día",
    ],
    [
      "VALIDACION de titulo",
      () => errorJson(400, "VALIDACION", "titulo: Escribe un título más corto"),
      "Escribe un título más corto",
    ],
  ] as const)(
    "ATQ-1JB-21 (c, %s): la recarga que trae la fila sin zona y la respuesta del PUT …/siguientes llegan en el mismo tic: la respuesta sigue la tabla en «Solo esta» (un solo mensaje)",
    async (_caso, respuesta, esperado) => {
      const { estado, fetchMock, responder } = await montar()
      const put = retenida()
      const recarga = conRecargaRetenible(estado, responder, (llamada) =>
        esPutDeLaCola(llamada) ? put.promesa : null,
      )
      const { fila, formulario } = abrirLaCola()
      cambiar(formulario, "Título", "Mi cola")
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
      recarga.armar()
      perderLaSerie(estado, "sin zona")
      await recargarAlVolverLaConexion()
      await waitFor(() => expect(recarga.retenida()).toBe(true))
      expect(within(fila).queryAllByRole("radio")).toHaveLength(2)
      // El mismo tic: llega la recarga y, sin esperar un render, la respuesta del PUT.
      recarga.soltar()
      put.soltar(respuesta())
      await sinRadios(fila)
      await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
      await reposar(300)
      expect(within(formulario).getByLabelText("Fecha y hora")).toBeInTheDocument()
      expect(campo(formulario, "Título").value).toBe("Mi cola")
      expect(unSoloMensaje(formulario)).toBe(esperado)
    },
  )

  it("ATQ-1JB-21 (c, control): con un render entre la recarga y la respuesta, el 500 deja RE-25 en «Solo esta»", async () => {
    const { estado, fetchMock, responder } = await montar()
    const put = retenida()
    const recarga = conRecargaRetenible(estado, responder, (llamada) =>
      esPutDeLaCola(llamada) ? put.promesa : null,
    )
    const { fila, formulario } = abrirLaCola()
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
    recarga.armar()
    perderLaSerie(estado, "sin zona")
    await recargarAlVolverLaConexion()
    await waitFor(() => expect(recarga.retenida()).toBe(true))
    recarga.soltar()
    await sinRadios(fila)
    put.soltar(errorJson(500, "ERROR_INTERNO"))
    await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
    await reposar(300)
    expect(unSoloMensaje(formulario)).toBe(RE25)
  })

  // ENVIVO-01jb, C-61 (§E10.W, PARADA-4): el 409 de la cola con el alcance quitado por la recarga sigue a M-16 en los dos órdenes; deshace C-60.
  it("ATQ-1JB-21 (c, SERIE_MODIFICADA): en el mismo tic, el conflicto de la cola sigue a M-16 (W.3 (c)): RE-20, los valores vivos, «Fecha y hora» y el foco en «Título»", async () => {
    const { estado, fetchMock, responder } = await montar()
    const put = retenida()
    const recarga = conRecargaRetenible(estado, responder, (llamada) =>
      esPutDeLaCola(llamada) ? put.promesa : null,
    )
    const { fila, formulario } = abrirLaCola()
    cambiar(formulario, "Título", "Mi cola")
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
    recarga.armar()
    perderLaSerie(estado, "sin zona")
    await recargarAlVolverLaConexion()
    await waitFor(() => expect(recarga.retenida()).toBe(true))
    recarga.soltar()
    put.soltar(errorJson(409, "SERIE_MODIFICADA"))
    await sinRadios(fila)
    await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
    await reposar(300)
    expect(campo(formulario, "Título").value).toBe("Álgebra 21")
    expect(within(formulario).getByLabelText("Fecha y hora")).toBeInTheDocument()
    expect(unSoloMensaje(formulario)).toBe(RE20)
    expect(document.activeElement).toBe(campo(formulario, "Título"))
  })
})

// ---------- Punto 8: el conflicto registrado y «Solo esta» antes de la recarga ----------

describe("ATQ-1JB-22 · SERIE_MODIFICADA registrado y «Solo esta» antes de que llegue la recarga", () => {
  it("ATQ-1JB-22: la recarga con otra versión no reemplaza nada ni mueve el foco; «Guardar cambios» manda la versión de la apertura y sale T-34 (O-14)", async () => {
    const { estado, fetchMock, responder } = await montar()
    const recarga = conRecargaRetenible(estado, responder, (llamada) => {
      if (!esPutDeLaCola(llamada)) return null
      serieDe(estado).version = 4
      const ancla = sesionDe(estado, 21)
      ancla.titulo = "Álgebra de otra persona"
      ancla.version = 1
      recarga.armar()
      return errorJson(409, "SERIE_MODIFICADA")
    })
    const { formulario } = abrirLaCola()
    cambiar(formulario, "Título", "Mi cola")
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE20]))
    await waitFor(() => expect(recarga.retenida()).toBe(true))
    const soloEsta = elegirAlcance(formulario, "Solo esta")
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
    recarga.soltar()
    await screen.findByRole("heading", { level: 4, name: "Álgebra de otra persona" }, ESPERA)
    await reposar(300)
    expect(campo(formulario, "Título").value).toBe("Mi cola")
    expect(document.activeElement).toBe(soloEsta)
    expect(radio(formulario, "Solo esta").checked).toBe(true)
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })

    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(1))
    expect(deUnaSola(fetchMock, "PUT", idSesion(21))[0]?.cuerpo).toMatchObject({
      titulo: "Mi cola",
      version: 0,
    })
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T34]))
    expect(sesionDe(estado, 21).titulo).toBe("Álgebra de otra persona")
    expect(aviso.success).not.toHaveBeenCalled()
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
  })
})

// ---------- Punto 9: el foco en un campo de la serie cuando se pierde la serie ----------

describe("ATQ-1JB-23 · El foco en un control de la serie que desaparece o se monta de nuevo", () => {
  it.each(["Duración", "Lunes", "Fecha de fin"] as const)(
    "ATQ-1JB-23 (edición, foco en «%s»): al perderse la serie, el foco va a «Título», nunca a <body>",
    async (control) => {
      const { estado } = await montar()
      const { fila, formulario } = abrirLaCola()
      const elemento =
        control === "Lunes" ? casilla(formulario, "Lunes") : campo(formulario, control)
      elemento.focus()
      expect(document.activeElement).toBe(elemento)
      perderLaSerie(estado, "sin zona")
      await recargarAlVolverLaConexion()
      await sinRadios(fila)
      await waitFor(() =>
        expect(document.activeElement, elFocoEn(campo(formulario, "Título"))).toBe(
          campo(formulario, "Título"),
        ),
      )
    },
  )

  it("ATQ-1JB-23 (confirmación, foco en «Sí, cancelar clases»): al perderse la serie, el foco se queda en el mismo botón, que ahora dice «Sí, cancelar clase»", async () => {
    const { estado } = await montar()
    const fila = await abrirConfirmacion()
    elegirAlcance(fila, "Esta y las siguientes")
    const destructivo = within(fila).getByRole("button", { name: "Sí, cancelar clases" })
    destructivo.focus()
    perderLaSerie(estado, "sin zona")
    await recargarAlVolverLaConexion()
    await sinRadios(fila)
    await reposar()
    expect(document.activeElement).toBe(destructivo)
    expect(destructivo).toHaveAccessibleName("Sí, cancelar clase")
  })
})

// ---------- Punto 10: muchas recargas que quitan y devuelven la serie con un error a la vista ----------

const sinBucles = (espia: { mock: { calls: unknown[][] } }) => {
  const texto = espia.mock.calls.map((llamada) => llamada.map(String).join(" ")).join("\n")
  expect(texto).not.toMatch(/Too many re-renders|Maximum update depth/)
}

describe("ATQ-1JB-24 · Recargas seguidas que quitan y devuelven la serie con un error de campo a la vista", () => {
  it("ATQ-1JB-24 (a, «Solo esta» con el error de «Título»): el error se queda en cada vuelta, «Solo esta» sigue marcada y el render no se cicla", async () => {
    const espia = vi.spyOn(console, "error")
    const { estado, fetchMock } = await montar()
    const { fila, formulario } = abrirEdicion()
    cambiar(formulario, "Título", "   ")
    fireEvent.click(botonGuardar(formulario))
    await waitFor(() => expect(mensajesDe(formulario).deCampo).toHaveLength(1))
    const antes = mensajesDe(formulario)
    for (const perdida of PERDIDAS) {
      const restaurar = perderLaSerie(estado, perdida)
      await recargarAlVolverLaConexion()
      await sinRadios(fila)
      await recargarAlVolverLaConexion()
      expect(mensajesDe(formulario)).toEqual(antes)
      restaurar()
      await recargarAlVolverLaConexion()
      await conRadios(formulario)
      expect(radio(formulario, "Solo esta").checked).toBe(true)
      expect(mensajesDe(formulario)).toEqual(antes)
    }
    expect(deUnaSola(fetchMock, "PUT", idSesion(21))).toHaveLength(0)
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
    sinBucles(espia)
  })

  it("ATQ-1JB-24 (b, «Esta y las siguientes» con el error de «Fecha de fin»): cada pérdida lo limpia sin aviso y vuelve a «Solo esta»; tres vueltas sin ciclo ni petición", async () => {
    const espia = vi.spyOn(console, "error")
    const { estado, fetchMock } = await montar()
    const { fila, formulario } = abrirEdicion()
    for (const perdida of ["sin zona", "sin serie", "zona desconocida"] as const) {
      elegirAlcance(formulario, "Esta y las siguientes")
      cambiar(formulario, "Fecha de fin", "2026-12-14")
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(mensajesDe(formulario).deCampo).toHaveLength(1))
      const restaurar = perderLaSerie(estado, perdida)
      await recargarAlVolverLaConexion()
      await sinRadios(fila)
      await reposar()
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
      expect(document.activeElement).not.toBe(document.body)
      restaurar()
      await recargarAlVolverLaConexion()
      await conRadios(formulario)
      expect(radio(formulario, "Solo esta").checked).toBe(true)
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
    }
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
    expect(aviso.error).not.toHaveBeenCalled()
    sinBucles(espia)
  })
})

// ---------- Punto 11: un error sin texto nunca da un MensajeError vacío ----------

describe("ATQ-1JB-25 · Un VALIDACION sin texto visible, con la vista cambiada", () => {
  const SIN_TEXTO = [
    ["«dias:»", "dias:"],
    ["«dias:» y espacios", "dias:    "],
    ["«dias:» y un carácter invisible", "dias:​​"],
    ["sin campo ni texto", ""],
  ] as const

  it.each(SIN_TEXTO)(
    "ATQ-1JB-25 (programar, %s): enviado en «Cada semana» y visto en «No se repite», un solo mensaje con letras (el genérico), nunca uno vacío",
    async (_caso, mensaje) => {
      const { estado, fetchMock } = await montar()
      const retencion = retenida()
      estado.falla = ({ metodo, url }) =>
        metodo === "POST" && url.pathname.endsWith("/series-en-vivo") ? retencion.promesa : null
      const formulario = formularioDeProgramar()
      cambiar(formulario, "Título", "Serie nueva")
      cambiar(formulario, "Repetir", "semana")
      fireEvent.click(casilla(formulario, "Lunes"))
      cambiar(formulario, "Hora", "18:00")
      cambiar(formulario, "Fecha de fin", "2026-12-14")
      fireEvent.submit(formulario)
      await waitFor(() => expect(seriesPedidas(fetchMock)).toHaveLength(1))
      cambiar(formulario, "Repetir", "no")
      retencion.soltar(errorJson(400, "VALIDACION", mensaje))
      await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
      await reposar()
      expect(unSoloMensaje(formulario)).toBe(RE25)
    },
  )

  it.each(SIN_TEXTO)(
    "ATQ-1JB-25 (cola, %s): enviado en «Esta y las siguientes» y visto en «Solo esta», un solo mensaje con letras (el genérico), nunca uno vacío",
    async (_caso, mensaje) => {
      const { estado, fetchMock } = await montar()
      const retencion = retenida()
      estado.falla = (llamada) => (esPutDeLaCola(llamada) ? retencion.promesa : null)
      const { formulario } = abrirLaCola()
      fireEvent.click(botonGuardar(formulario))
      await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1))
      elegirAlcance(formulario, "Solo esta")
      retencion.soltar(errorJson(400, "VALIDACION", mensaje))
      await waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"))
      await reposar()
      expect(unSoloMensaje(formulario)).toBe(RE25)
    },
  )

  it("ATQ-1JB-25 (lib, documenta O-17): destinoEnLaVista con un campo fuera de la vista y sin texto da un «general» vacío; hoy ningún destino real lo produce", () => {
    expect(
      destinoEnLaVista({ tipo: "campos", errores: { dias: undefined } }, "semana", "programar"),
    ).toEqual({ tipo: "general", texto: "" })
    expect(
      destinoEnLaVista({ tipo: "campos", errores: { dias: "" } }, "siguientes", "editar"),
    ).toEqual({
      tipo: "general",
      texto: "",
    })
  })
})
