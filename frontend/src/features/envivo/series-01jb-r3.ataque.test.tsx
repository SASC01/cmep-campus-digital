// Ataques del Tester, ENVIVO-01jb ronda 3 (ATQ-1JB-26 en adelante): la corrección de T-58 con el remedio
// de §E10.W (W.3, W.4, W.14), con los once puntos de la verificación del manager (revision.md, «Para la
// ronda 3 del tester»). El arnés es el de la ronda 2 (servidor doble, respuesta por llamada, recarga
// retenible). Con el router real (`rutas`) y la configuración de app/providers.tsx. Date fijo (lunes 7 de
// diciembre de 2026, 10:00 locales, devuelto en afterEach, antes de cleanup). Sin clases de estilo: roles,
// nombres accesibles y textos.
import { expandirSerie, fechaLocal } from "@campus/shared"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { StrictMode } from "react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"

import { GENERICOS_DE_SERIES, GENERICOS_POR_ACCION, TEXTOS_EN_VIVO, TEXTOS_SERIES } from "./data"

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
const T39 = TEXTOS_EN_VIVO.recargaTrasConflictoFallida

// Retiene la siguiente primera página de «Próximas» una vez armada; al soltarla, la responde con el estado
// del servidor de ese momento (el mismo de la ronda 2).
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

const sinBucles = (espia: { mock: { calls: unknown[][] } }) => {
  const texto = espia.mock.calls.map((llamada) => llamada.map(String).join(" ")).join("\n")
  expect(texto).not.toMatch(/Too many re-renders|Maximum update depth/)
}

// Un clic real: el botón toma el foco antes del clic.
const pulsar = (boton: HTMLElement) => {
  boton.focus()
  fireEvent.click(boton)
}

const RED_CAIDA = () => Promise.reject(new TypeError("Failed to fetch"))
const ID21 = idSesion(21)

type Montado = Awaited<ReturnType<typeof montar>>
type Orden = "A" | "B" | "mismo tic"

// «Esta y las siguientes» con «Mi cola» y su PUT retenido; el foco, en «Guardar cambios» (un clic real).
const colaEnVuelo = async (
  { estado, fetchMock, responder }: Montado,
  mas: (llamada: Llamada) => Response | Promise<Response> | null = () => null,
) => {
  const put = retenida()
  const recarga = conRecargaRetenible(estado, responder, (llamada) =>
    esPutDeLaCola(llamada) ? put.promesa : mas(llamada),
  )
  const { fila, formulario } = abrirLaCola()
  cambiar(formulario, "Título", "Mi cola")
  pulsar(botonGuardar(formulario))
  await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1), ESPERA)
  return { fila, formulario, put, recarga }
}

type EnVuelo = Awaited<ReturnType<typeof colaEnVuelo>>

const fueraDeEspera = (formulario: HTMLElement) =>
  waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"), ESPERA)

// La respuesta del PUT de la cola y la recarga que quita la serie, en el orden pedido (W.14.3):
// A, la respuesta se pinta antes; B, la recarga quita la serie antes; «mismo tic», las dos soltadas en
// un bloque síncrono (en jsdom, la respuesta entra primero por microtareas).
const soltarEnOrden = async (
  orden: Orden,
  estado: Estado,
  { fila, formulario, put, recarga }: EnVuelo,
  respuesta: () => Response | Promise<Response>,
  perdida: Perdida = "sin zona",
) => {
  if (orden === "A") {
    put.soltar(respuesta())
    await fueraDeEspera(formulario)
    await reposar()
    const restaurar = perderLaSerie(estado, perdida)
    await recargarAlVolverLaConexion()
    await sinRadios(fila)
    await reposar(300)
    return restaurar
  }
  if (orden === "B") {
    const restaurar = perderLaSerie(estado, perdida)
    await recargarAlVolverLaConexion()
    await sinRadios(fila)
    put.soltar(respuesta())
    await fueraDeEspera(formulario)
    await reposar(300)
    return restaurar
  }
  recarga.armar()
  const restaurar = perderLaSerie(estado, perdida)
  await recargarAlVolverLaConexion()
  await waitFor(() => expect(recarga.retenida()).toBe(true), ESPERA)
  expect(within(fila).queryAllByRole("radio")).toHaveLength(2)
  recarga.soltar()
  put.soltar(respuesta())
  await sinRadios(fila)
  await fueraDeEspera(formulario)
  await reposar(300)
  return restaurar
}

const enSoloEsta = (formulario: HTMLElement) => {
  expect(within(formulario).getByLabelText("Fecha y hora")).toBeInTheDocument()
  expect(within(formulario).queryByRole("radio")).toBeNull()
}

const elFocoNoEnBody = (formulario: HTMLElement) => {
  expect(document.activeElement, "El foco quedó en <body>").not.toBe(document.body)
  expect(formulario.contains(document.activeElement), elFocoEn(formulario)).toBe(true)
}

const avisosDeError = () => aviso.error.mock.calls.map(([texto]) => String(texto))

// ---------- Punto 1: el mismo tic con un campo que solo pinta «Esta y las siguientes» ----------

describe("ATQ-1JB-26 · La respuesta y la recarga que quita la serie en el mismo bloque, con un campo de la serie", () => {
  it.each([
    ["duracionMinutos", "duracionMinutos: Elige una duración válida", "Elige una duración válida"],
    ["dias", "dias: Elige al menos un día", "Elige al menos un día"],
    ["hora", "hora: Escribe una hora válida", "Escribe una hora válida"],
    [
      "hasta",
      "hasta: La serie puede durar hasta 6 meses desde esta clase",
      "La serie puede durar hasta 6 meses desde esta clase",
    ],
  ] as const)(
    "ATQ-1JB-26 (%s): un solo mensaje, el texto sin la ruta, lo escrito, «Solo esta», cero avisos y el foco dentro del formulario, nunca en <body>",
    async (campoDelError, mensaje, esperado) => {
      const montado = await montar()
      const enVuelo = await colaEnVuelo(montado)
      await soltarEnOrden("mismo tic", montado.estado, enVuelo, () =>
        errorJson(400, "VALIDACION", mensaje),
      )
      const { formulario } = enVuelo
      enSoloEsta(formulario)
      expect(campo(formulario, "Título").value).toBe("Mi cola")
      expect(unSoloMensaje(formulario)).toBe(esperado)
      if (campoDelError === "duracionMinutos") {
        expect(campo(formulario, "Duración")).toHaveAttribute("aria-invalid", "true")
      }
      expect(avisosDeError()).toEqual([])
      elFocoNoEnBody(formulario)
    },
  )
})

// ---------- Punto 2 y estado vecino 8: la serie que se va y vuelve con la bandera encendida ----------

describe("ATQ-1JB-27 · La serie que se va y vuelve (estado vecino 8), con RE-25 a la vista o un 409 que llega después", () => {
  it("ATQ-1JB-27 (a, RE-25): RE-25 se queda en «Solo esta» al volver la serie y al cambiar su versión, sin conflicto fantasma; «Guardar cambios» manda la ruta 3 con «Mi cola» y la versión de la apertura", async () => {
    const montado = await montar()
    const { estado, fetchMock } = montado
    const enVuelo = await colaEnVuelo(montado)
    const { fila, formulario } = enVuelo
    const restaurar = await soltarEnOrden("A", estado, enVuelo, () =>
      errorJson(500, "ERROR_INTERNO"),
    )
    expect(unSoloMensaje(formulario)).toBe(RE25)
    expect(document.activeElement).toBe(botonGuardar(formulario))

    restaurar()
    await recargarAlVolverLaConexion()
    await conRadios(formulario)
    await reposar(300)
    expect(radio(formulario, "Solo esta").checked).toBe(true)
    expect(unSoloMensaje(formulario)).toBe(RE25)
    expect(campo(formulario, "Título").value).toBe("Mi cola")
    expect(document.activeElement).toBe(botonGuardar(formulario))

    // Otra persona cambia la serie: ningún conflicto pendiente, así que nada se reemplaza.
    serieDe(estado).version = 3
    await recargarAlVolverLaConexion()
    await reposar(300)
    expect(campo(formulario, "Título").value).toBe("Mi cola")
    expect(unSoloMensaje(formulario)).toBe(RE25)
    expect(document.activeElement).toBe(botonGuardar(formulario))

    pulsar(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1), ESPERA)
    expect(deUnaSola(fetchMock, "PUT", ID21)[0]?.cuerpo).toMatchObject({
      titulo: "Mi cola",
      version: 0,
    })
    await waitFor(() => expect(fila.querySelector("form")).toBeNull(), ESPERA)
    expect(aviso.success.mock.calls).toEqual([[TEXTOS_EN_VIVO.guardados]])
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
    expect(avisosDeError()).toEqual([])
  })

  it("ATQ-1JB-27 (b, SERIE_MODIFICADA): la serie se va y vuelve con el PUT en vuelo; el 409 que llega después va a M-16 con la serie viva: «Álgebra 21», RE-20, «Solo esta» y el foco en «Título»; «Guardar cambios» manda la ruta 3 con la versión viva", async () => {
    const montado = await montar()
    const { estado, fetchMock } = montado
    const enVuelo = await colaEnVuelo(montado)
    const { fila, formulario, put } = enVuelo
    const restaurar = perderLaSerie(estado, "sin zona")
    await recargarAlVolverLaConexion()
    await sinRadios(fila)
    restaurar()
    await recargarAlVolverLaConexion()
    await conRadios(formulario)
    expect(radio(formulario, "Solo esta").checked).toBe(true)
    expect(cuantosMensajes(formulario)).toBe(0)

    serieDe(estado).version = 1
    put.soltar(errorJson(409, "SERIE_MODIFICADA"))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra 21"), ESPERA)
    await fueraDeEspera(formulario)
    await reposar(300)
    expect(radio(formulario, "Solo esta").checked).toBe(true)
    expect(unSoloMensaje(formulario)).toBe(RE20)
    expect(document.activeElement, elFocoEn(campo(formulario, "Título"))).toBe(
      campo(formulario, "Título"),
    )
    expect(avisosDeError()).toEqual([])

    pulsar(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1), ESPERA)
    expect(deUnaSola(fetchMock, "PUT", ID21)[0]?.cuerpo).toMatchObject({
      titulo: "Álgebra 21",
      version: 0,
    })
    await waitFor(() => expect(fila.querySelector("form")).toBeNull(), ESPERA)
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
    expect(avisosDeError()).toEqual([])
  })

  it("ATQ-1JB-27 (c, SERIE_MODIFICADA y después la cola): tras M-16 con la serie viva, «Esta y las siguientes» toma la versión viva y el PUT de la cola la manda (1), nunca la vieja", async () => {
    const montado = await montar()
    const { estado, fetchMock } = montado
    const enVuelo = await colaEnVuelo(montado)
    const { fila, formulario, put } = enVuelo
    const restaurar = perderLaSerie(estado, "sin zona")
    await recargarAlVolverLaConexion()
    await sinRadios(fila)
    restaurar()
    await recargarAlVolverLaConexion()
    await conRadios(formulario)
    serieDe(estado).version = 1
    put.soltar(errorJson(409, "SERIE_MODIFICADA"))
    await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra 21"), ESPERA)
    await fueraDeEspera(formulario)
    await reposar(300)
    // La serie ya no pasa por el PUT retenido: responde el servidor doble.
    estado.falla = () => null
    elegirAlcance(formulario, "Esta y las siguientes")
    expect(cuantosMensajes(formulario)).toBe(0)
    pulsar(botonGuardar(formulario))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(2), ESPERA)
    expect(siguientesPedidas(fetchMock, "PUT")[1]?.cuerpo).toMatchObject({ version: 1 })
    await waitFor(() => expect(aviso.success).toHaveBeenCalledTimes(1), ESPERA)
    expect(avisosDeError()).toEqual([])
  })
})

// ---------- Punto 3: M-21, los dos caminos repetidos ----------

describe("ATQ-1JB-28 · M-21: el camino 2 dos veces seguidas y el camino 1 con un cambio de alcance en medio", () => {
  it("ATQ-1JB-28 (a, camino 2 dos veces): cada vuelta deja RE-20 y lo escrito después; ningún reemplazo de más, ningún PUT de más, y el conflicto resuelto no vuelve con otra versión de la serie", async () => {
    const { estado, fetchMock } = await montar()
    estado.falla = (llamada) => {
      if (!esPutDeLaCola(llamada)) return null
      const serie = serieDe(estado)
      serie.version = (serie.version ?? 0) + 1
      return errorJson(409, "SERIE_MODIFICADA")
    }
    const { fila, formulario } = abrirLaCola()
    for (const vuelta of [1, 2]) {
      if (vuelta === 2) elegirAlcance(formulario, "Esta y las siguientes")
      cambiar(formulario, "Título", `Mi cola ${String(vuelta)}`)
      pulsar(botonGuardar(formulario))
      await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra 21"), ESPERA)
      await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE20]), ESPERA)
      expect(radio(formulario, "Esta y las siguientes").checked).toBe(true)
      cambiar(formulario, "Título", `Mi cambio ${String(vuelta)}`)

      const restaurar = perderLaSerie(estado, "sin zona")
      await recargarAlVolverLaConexion()
      await sinRadios(fila)
      await reposar(300)
      enSoloEsta(formulario)
      expect(campo(formulario, "Título").value).toBe(`Mi cambio ${String(vuelta)}`)
      expect(unSoloMensaje(formulario)).toBe(RE20)
      expect(document.activeElement, elFocoEn(campo(formulario, "Título"))).toBe(
        campo(formulario, "Título"),
      )
      expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(vuelta)

      restaurar()
      serieDe(estado).version = (serieDe(estado).version ?? 0) + 5
      await recargarAlVolverLaConexion()
      await conRadios(formulario)
      await reposar(300)
      expect(radio(formulario, "Solo esta").checked).toBe(true)
      expect(campo(formulario, "Título").value).toBe(`Mi cambio ${String(vuelta)}`)
      expect(unSoloMensaje(formulario)).toBe(RE20)
    }
    expect(avisosDeError()).toEqual([])
    estado.falla = () => null
    pulsar(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1), ESPERA)
    expect(deUnaSola(fetchMock, "PUT", ID21)[0]?.cuerpo).toMatchObject({
      titulo: "Mi cambio 2",
      version: 0,
    })
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(2)
  })

  it("ATQ-1JB-28 (b, camino 1 con el alcance en medio): RE-25 a la vista, la persona pasa por «Solo esta» y vuelve; la recarga del 409 llega con otra versión y después se pierde la serie: ningún RE-25 vuelve, ni en el formulario ni en los avisos", async () => {
    const { estado, fetchMock, responder } = await montar()
    const segunda = retenida()
    let puts = 0
    const recarga = conRecargaRetenible(estado, responder, (llamada) => {
      if (!esPutDeLaCola(llamada)) return null
      puts += 1
      if (puts > 1) return segunda.promesa
      serieDe(estado).version = 1
      recarga.armar()
      return errorJson(409, "SERIE_MODIFICADA")
    })
    const { fila, formulario } = abrirLaCola()
    cambiar(formulario, "Título", "Mi cola")
    pulsar(botonGuardar(formulario))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE20]), ESPERA)
    await waitFor(() => expect(recarga.retenida()).toBe(true), ESPERA)
    pulsar(botonGuardar(formulario))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(2), ESPERA)
    segunda.soltar(RED_CAIDA())
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE25]), ESPERA)

    elegirAlcance(formulario, "Solo esta")
    expect(cuantosMensajes(formulario)).toBe(0)
    elegirAlcance(formulario, "Esta y las siguientes")
    expect(cuantosMensajes(formulario)).toBe(0)

    recarga.soltar()
    await reposar(300)
    expect(cuantosMensajes(formulario)).toBe(0)
    expect(campo(formulario, "Título").value).toBe("Mi cola")

    perderLaSerie(estado, "sin zona")
    await recargarAlVolverLaConexion()
    await sinRadios(fila)
    await reposar(300)
    enSoloEsta(formulario)
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
    expect(avisosDeError()).not.toContain(RE25)
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(2)
  })
})

// ---------- Punto 4: el error de campo que deja M-16, con una T-56 posterior (W.14.2) ----------

describe("ATQ-1JB-29 · El error que M-16 deja a la vista y una T-56 posterior", () => {
  it.each([
    ["titulo", () => errorJson(400, "VALIDACION", "titulo: Escribe un título más corto"), null],
    ["dias", () => errorJson(400, "VALIDACION", "dias: Elige al menos un día"), null],
    ["500", () => errorJson(500, "ERROR_INTERNO"), RE25],
  ] as const)(
    "ATQ-1JB-29 (%s): tras el reenvío con el conflicto pendiente y M-16 con la serie viva, la pérdida de la serie no deja ningún ErrorDeCampo huérfano; el texto general, si lo había, se queda",
    async (_caso, segundaRespuesta, generalQueQueda) => {
      const { estado, fetchMock, responder } = await montar()
      let puts = 0
      const recarga = conRecargaRetenible(estado, responder, (llamada) => {
        if (!esPutDeLaCola(llamada)) return null
        puts += 1
        if (puts > 1) return segundaRespuesta()
        serieDe(estado).version = 1
        recarga.armar()
        return errorJson(409, "SERIE_MODIFICADA")
      })
      const { fila, formulario } = abrirLaCola()
      cambiar(formulario, "Título", "Mi cola")
      pulsar(botonGuardar(formulario))
      await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE20]), ESPERA)
      await waitFor(() => expect(recarga.retenida()).toBe(true), ESPERA)
      pulsar(botonGuardar(formulario))
      await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(2), ESPERA)
      await fueraDeEspera(formulario)
      await reposar()
      expect(cuantosMensajes(formulario)).toBe(1)

      recarga.soltar()
      await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra 21"), ESPERA)
      await reposar(300)
      expect(
        cuantosMensajes(formulario),
        "Precondición: M-16 con la serie viva deja a la vista lo del reenvío",
      ).toBe(1)

      perderLaSerie(estado, "sin zona")
      await recargarAlVolverLaConexion()
      await sinRadios(fila)
      await reposar(300)
      enSoloEsta(formulario)
      expect(campo(formulario, "Título").value).toBe("Álgebra 21")
      expect(mensajesDe(formulario).deCampo).toEqual([])
      expect(campo(formulario, "Título")).not.toHaveAttribute("aria-invalid", "true")
      expect(mensajesDe(formulario).generales).toEqual(
        generalQueQueda === null ? [] : [generalQueQueda],
      )
      expect(avisosDeError()).toEqual([])
      expect(document.activeElement).not.toBe(document.body)
      expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(2)
    },
  )
})

// ---------- Punto 5: VALIDACION fuera de contrato en la reaplicación tras T-56 ----------

describe("ATQ-1JB-30 · VALIDACION fuera de contrato vuelto a decidir en «Solo esta», en los órdenes A y B", () => {
  const FUERA_DE_CONTRATO = [
    ["sin texto", "", RE25],
    ["«dias:» y espacios", "dias:    ", RE25],
    ["prefijo con ruta", "dias.0: Elige un día válido", "Elige un día válido"],
    ["campo que no pinta ninguna vista", "zona: La zona no es válida", "La zona no es válida"],
  ] as const
  const CASOS = (["A", "B"] as const).flatMap((orden) =>
    FUERA_DE_CONTRATO.map(([caso, mensaje, esperado]) => [orden, caso, mensaje, esperado] as const),
  )

  it.each(CASOS)(
    "ATQ-1JB-30 (%s, %s): un solo mensaje legible, lo escrito se conserva, «Solo esta» y el botón fuera de la espera",
    async (orden, _caso, mensaje, esperado) => {
      const montado = await montar()
      const enVuelo = await colaEnVuelo(montado)
      await soltarEnOrden(orden, montado.estado, enVuelo, () =>
        errorJson(400, "VALIDACION", mensaje),
      )
      const { formulario } = enVuelo
      enSoloEsta(formulario)
      expect(campo(formulario, "Título").value).toBe("Mi cola")
      expect(unSoloMensaje(formulario)).toBe(esperado)
      expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy")
      expect(avisosDeError()).toEqual([])
      expect(document.activeElement).not.toBe(document.body)
    },
  )
})

// ---------- Punto 6: las cuatro formas de perder la serie en el orden B y en el mismo tic ----------

describe("ATQ-1JB-31 · Las cuatro formas de perder la serie, en el orden B y en el mismo tic", () => {
  const CASOS = (["B", "mismo tic"] as const).flatMap((orden) =>
    PERDIDAS.flatMap((perdida) =>
      (["500", "SERIE_MODIFICADA"] as const).map((clase) => [orden, perdida, clase] as const),
    ),
  )

  it.each(CASOS)(
    "ATQ-1JB-31 (%s, %s, %s): el resultado de W.6, un solo mensaje y cero avisos",
    async (orden, perdida, clase) => {
      const montado = await montar()
      const enVuelo = await colaEnVuelo(montado)
      await soltarEnOrden(
        orden,
        montado.estado,
        enVuelo,
        () =>
          clase === "500" ? errorJson(500, "ERROR_INTERNO") : errorJson(409, "SERIE_MODIFICADA"),
        perdida,
      )
      const { formulario } = enVuelo
      if (clase === "SERIE_MODIFICADA") {
        await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra 21"), ESPERA)
      }
      enSoloEsta(formulario)
      expect(avisosDeError()).toEqual([])
      if (clase === "500") {
        expect(campo(formulario, "Título").value).toBe("Mi cola")
        expect(unSoloMensaje(formulario)).toBe(RE25)
        elFocoNoEnBody(formulario)
        return
      }
      expect(unSoloMensaje(formulario)).toBe(RE20)
      expect(document.activeElement, elFocoEn(campo(formulario, "Título"))).toBe(
        campo(formulario, "Título"),
      )
    },
  )
})

// ---------- Punto 7: «Solo esta» con éxito y una recarga en vuelo ----------

describe("ATQ-1JB-32 · «Solo esta» con éxito en el mismo tic que una recarga", () => {
  it.each(["que quita la serie", "sin cambios", "que quita la fila"] as const)(
    "ATQ-1JB-32 (recarga %s): el formulario se cierra una vez, un solo «Cambios guardados.», ningún aviso de error y el foco nunca en <body>",
    async (recargaQue) => {
      const { estado, fetchMock, responder } = await montar()
      let soltarPut: (() => void) | null = null
      const recarga = conRecargaRetenible(estado, responder, (llamada) => {
        if (llamada.metodo !== "PUT" || !llamada.url.pathname.endsWith(`/sesiones-en-vivo/${ID21}`))
          return null
        return new Promise<Response>((resolver) => {
          soltarPut = () => resolver(responder(llamada))
        })
      })
      const { fila, formulario } = abrirEdicion()
      cambiar(formulario, "Título", "Nuevo título")
      pulsar(botonGuardar(formulario))
      await waitFor(() => expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1), ESPERA)
      recarga.armar()
      if (recargaQue === "que quita la serie") perderLaSerie(estado, "sin zona")
      if (recargaQue === "que quita la fila") {
        claseDe(estado).proximas = claseDe(estado).proximas.filter((s) => s.id !== ID21)
      }
      await recargarAlVolverLaConexion()
      await waitFor(() => expect(recarga.retenida()).toBe(true), ESPERA)
      recarga.soltar()
      if (recargaQue === "que quita la fila") {
        // El PUT llega al servidor antes de que la quitaran: se responde con la fila presente.
        claseDe(estado).proximas.push(
          sesion(21, "2026-12-21T06:30:00.000Z", { titulo: "Álgebra 21", serieId: S1 }),
        )
      }
      const soltar = soltarPut as (() => void) | null
      if (soltar === null) throw new Error("Precondición: el PUT retenido")
      soltar()
      if (recargaQue === "que quita la fila") {
        claseDe(estado).proximas = claseDe(estado).proximas.filter((s) => s.id !== ID21)
      }
      await waitFor(() => expect(aviso.success).toHaveBeenCalled(), ESPERA)
      await reposar(500)
      expect(aviso.success.mock.calls).toEqual([[TEXTOS_EN_VIVO.guardados]])
      expect(avisosDeError()).toEqual([])
      const filaViva = filaPorId(ID21)
      expect(filaViva?.querySelector("form") ?? null).toBeNull()
      expect(fila.isConnected && fila.querySelector("form") !== null).toBe(false)
      expect(document.activeElement, "El foco quedó en <body>").not.toBe(document.body)
      if (filaViva !== null) {
        expect(within(filaViva).getByRole("button", { name: /^Editar / }), elFocoEn(filaViva)).toBe(
          document.activeElement,
        )
      }
    },
  )
})

// ---------- Punto 8 y estado vecino 9: la fila que sale sin vecina con un 500 en vuelo ----------

describe("ATQ-1JB-33 · La fila sale sin vecina con un 500 de la cola en vuelo", () => {
  it.each(["A", "B", "mismo tic"] as const)(
    "ATQ-1JB-33 (%s): el formulario se cierra, el foco va al h3 «Próximas» y el aviso es cero o uno (RE-25)",
    async (orden) => {
      const montado = await montar((estado) => {
        claseDe(estado).proximas = claseDe(estado).proximas.filter((s) => s.id === ID21)
      })
      const { estado } = montado
      const enVuelo = await colaEnVuelo(montado)
      const { formulario, put, recarga } = enVuelo
      const quitarLaFila = () => {
        claseDe(estado).proximas = []
      }
      if (orden === "A") {
        put.soltar(errorJson(500, "ERROR_INTERNO"))
        await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE25]), ESPERA)
        await reposar()
        quitarLaFila()
        await recargarAlVolverLaConexion()
      }
      if (orden === "B") {
        quitarLaFila()
        await recargarAlVolverLaConexion()
        await waitFor(() => expect(filaPorId(ID21)).toBeNull(), ESPERA)
        put.soltar(errorJson(500, "ERROR_INTERNO"))
      }
      if (orden === "mismo tic") {
        recarga.armar()
        quitarLaFila()
        await recargarAlVolverLaConexion()
        await waitFor(() => expect(recarga.retenida()).toBe(true), ESPERA)
        recarga.soltar()
        put.soltar(errorJson(500, "ERROR_INTERNO"))
      }
      await waitFor(() => expect(filaPorId(ID21)).toBeNull(), ESPERA)
      await reposar(500)
      const encabezado = screen.getByRole("heading", { level: 3, name: TEXTOS_EN_VIVO.proximas })
      expect(document.activeElement, elFocoEn(encabezado)).toBe(encabezado)
      const avisos = avisosDeError()
      if (orden === "A") expect(avisos).toEqual([])
      if (orden === "B") expect(avisos).toEqual([RE25])
      expect(avisos.length).toBeLessThanOrEqual(1)
      expect(avisos.every((texto) => texto === RE25)).toBe(true)
    },
  )
})

// ---------- Punto 9: el fallo de la lista en el mismo tic que el 409 (M-19) ----------

describe("ATQ-1JB-34 · La recarga en segundo plano falla en el mismo tic que llega el 409 de la cola", () => {
  it.each(["falla también el reintento", "el reintento trae la serie nueva"] as const)(
    "ATQ-1JB-34 (%s): T-39 nunca dos veces; «Guardar cambios» nunca manda la versión vieja y, tras M-16, manda la viva",
    async (reintento) => {
      const { estado, fetchMock } = await montar()
      const lista = retenida()
      const put = retenida()
      let retener = false
      let listaCaida = false
      estado.falla = (llamada) => {
        if (retener && esPrimeraDeProximas(llamada)) {
          retener = false
          return lista.promesa
        }
        if (esPutDeLaCola(llamada) && siguientesPedidas(fetchMock, "PUT").length === 1) {
          return put.promesa
        }
        if (listaCaida && esPrimeraDeProximas(llamada)) return errorJson(500, "ERROR_INTERNO")
        return null
      }
      const { formulario } = abrirLaCola()
      cambiar(formulario, "Título", "Mi cola")
      pulsar(botonGuardar(formulario))
      await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1), ESPERA)
      retener = true
      await recargarAlVolverLaConexion()
      await waitFor(() => expect(retener).toBe(false), ESPERA)
      serieDe(estado).version = 1
      listaCaida = reintento === "falla también el reintento"
      // El mismo tic: falla la recarga y llega el 409.
      lista.soltar(errorJson(500, "ERROR_INTERNO"))
      put.soltar(errorJson(409, "SERIE_MODIFICADA"))
      await fueraDeEspera(formulario)

      if (reintento === "falla también el reintento") {
        await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T39]), ESPERA)
        await reposar(1500)
        expect(mensajesDe(formulario).generales).toEqual([T39])
        // «Guardar cambios» con T-39 pide la lista y no manda nada.
        listaCaida = false
        pulsar(botonGuardar(formulario))
        await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra 21"), ESPERA)
        expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
      }
      if (reintento === "el reintento trae la serie nueva") {
        await waitFor(() => expect(campo(formulario, "Título").value).toBe("Álgebra 21"), ESPERA)
        await reposar(300)
        expect(unSoloMensaje(formulario)).toBe(RE20)
      }
      await reposar(300)
      expect(radio(formulario, "Esta y las siguientes").checked).toBe(true)
      pulsar(botonGuardar(formulario))
      await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(2), ESPERA)
      expect(siguientesPedidas(fetchMock, "PUT")[1]?.cuerpo).toMatchObject({ version: 1 })
      await waitFor(() => expect(aviso.success).toHaveBeenCalledTimes(1), ESPERA)
      const t39 = avisosDeError().filter((texto) => texto === T39)
      expect(t39).toEqual([])
    },
  )
})

// ---------- Punto 10: StrictMode con la cola abierta y la respuesta en espera ----------

const montarEstricto = async () => {
  const servidor = crearServidor()
  const { rutas } = await import("@/app/router")
  const router = createMemoryRouter(rutas, { initialEntries: [AVISOS, EN_VIVO] })
  render(
    <StrictMode>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </StrictMode>,
  )
  await esperarPagina()
  await screen.findByRole("heading", { level: 4, name: "Álgebra 21" }, ESPERA)
  return { ...servidor, router }
}

describe("ATQ-1JB-35 · StrictMode con la cola abierta y la respuesta en espera", () => {
  it("ATQ-1JB-35 (a, VALIDACION de titulo, orden A): una sola aplicación que mueve el foco; la reaplicación de T-56 no lo vuelve a pedir; un solo mensaje y sin ciclo", async () => {
    const espia = vi.spyOn(console, "error")
    const montado = await montarEstricto()
    const enVuelo = await colaEnVuelo(montado)
    const { fila, formulario, put } = enVuelo
    let enfoques = 0
    const titulo = campo(formulario, "Título")
    titulo.addEventListener("focus", () => {
      enfoques += 1
    })
    put.soltar(errorJson(400, "VALIDACION", "titulo: Escribe un título más corto"))
    await waitFor(() => expect(mensajesDe(formulario).deCampo).toHaveLength(1), ESPERA)
    await fueraDeEspera(formulario)
    await reposar(300)
    expect(document.activeElement).toBe(titulo)
    expect(enfoques).toBe(1)
    // La persona lleva el foco a «Cancelar», que sigue en «Solo esta».
    const dondeQuedo = within(formulario).getByRole("button", { name: TEXTOS_EN_VIVO.cancelar })
    dondeQuedo.focus()
    expect(document.activeElement).toBe(dondeQuedo)
    perderLaSerie(montado.estado, "sin zona")
    await recargarAlVolverLaConexion()
    await sinRadios(fila)
    await reposar(300)
    expect(unSoloMensaje(formulario)).toBe("Escribe un título más corto")
    expect(document.activeElement).toBe(dondeQuedo)
    expect(enfoques).toBe(1)
    sinBucles(espia)
  })

  it.each([
    ["500", () => errorJson(500, "ERROR_INTERNO")],
    ["SERIE_MODIFICADA", () => errorJson(409, "SERIE_MODIFICADA")],
  ] as const)(
    "ATQ-1JB-35 (b, mismo tic, %s): el resultado de W.6 una sola vez, sin ciclo",
    async (clase, respuesta) => {
      const espia = vi.spyOn(console, "error")
      const montado = await montarEstricto()
      const enVuelo = await colaEnVuelo(montado)
      await soltarEnOrden("mismo tic", montado.estado, enVuelo, respuesta)
      const { formulario } = enVuelo
      enSoloEsta(formulario)
      if (clase === "500") {
        expect(campo(formulario, "Título").value).toBe("Mi cola")
        expect(unSoloMensaje(formulario)).toBe(RE25)
      }
      if (clase === "SERIE_MODIFICADA") {
        expect(campo(formulario, "Título").value).toBe("Álgebra 21")
        expect(unSoloMensaje(formulario)).toBe(RE20)
        expect(document.activeElement).toBe(campo(formulario, "Título"))
      }
      expect(avisosDeError()).toEqual([])
      sinBucles(espia)
    },
  )
})

// ---------- Punto 11: «Programar» con «Repetir» cambiado mientras la respuesta vuela ----------

describe("ATQ-1JB-36 · «Programar» con «Repetir» cambiado mientras la respuesta vuela", () => {
  const prepararLaSerie = async () => {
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
    pulsar(botonEnviar(formulario))
    await waitFor(() => expect(seriesPedidas(fetchMock)).toHaveLength(1), ESPERA)
    return { formulario, retencion, fetchMock }
  }

  it("ATQ-1JB-36 (a): «No se repite» con el POST en vuelo; la respuesta se ve una vez con la vista nueva; las recargas no la repiten ni la quitan; «Repetir» la descarta y ninguna recarga la devuelve", async () => {
    const { formulario, retencion, fetchMock } = await prepararLaSerie()
    cambiar(formulario, "Repetir", "no")
    retencion.soltar(errorJson(400, "VALIDACION", "dias: Elige al menos un día"))
    await fueraDeEspera(formulario)
    await reposar(300)
    expect(unSoloMensaje(formulario)).toBe("Elige al menos un día")
    await recargarAlVolverLaConexion()
    await recargarAlVolverLaConexion()
    expect(unSoloMensaje(formulario)).toBe("Elige al menos un día")
    cambiar(formulario, "Repetir", "semana")
    expect(cuantosMensajes(formulario)).toBe(0)
    await recargarAlVolverLaConexion()
    expect(cuantosMensajes(formulario)).toBe(0)
    cambiar(formulario, "Repetir", "no")
    await recargarAlVolverLaConexion()
    expect(cuantosMensajes(formulario)).toBe(0)
    expect(seriesPedidas(fetchMock)).toHaveLength(1)
    expect(avisosDeError()).toEqual([])
  })

  it("ATQ-1JB-36 (b): la respuesta se ve en «Cada semana» bajo «Días»; «Repetir» a «No se repite» la descarta y una recarga no la vuelve a pintar", async () => {
    const { formulario, retencion } = await prepararLaSerie()
    retencion.soltar(errorJson(400, "VALIDACION", "dias: Elige al menos un día"))
    await fueraDeEspera(formulario)
    await reposar(300)
    expect(unSoloMensaje(formulario)).toBe("Elige al menos un día")
    expect(mensajesDe(formulario).deCampo).toHaveLength(1)
    cambiar(formulario, "Repetir", "no")
    expect(cuantosMensajes(formulario)).toBe(0)
    await recargarAlVolverLaConexion()
    await recargarAlVolverLaConexion()
    expect(cuantosMensajes(formulario)).toBe(0)
    expect(avisosDeError()).toEqual([])
  })
})

// ---------- Extras: el mensaje conservado nunca se queda pegado ----------

describe("ATQ-1JB-37 · RE-25 conservado por T-56 sale por cada camino que lo debe quitar", () => {
  const conRe25EnSoloEsta = async (
    mas?: (llamada: Llamada) => Response | Promise<Response> | null,
  ) => {
    const montado = await montar()
    const enVuelo = await colaEnVuelo(montado, mas)
    const restaurar = await soltarEnOrden("A", montado.estado, enVuelo, () =>
      errorJson(500, "ERROR_INTERNO"),
    )
    expect(unSoloMensaje(enVuelo.formulario)).toBe(RE25)
    return { ...montado, ...enVuelo, restaurar }
  }

  it("ATQ-1JB-37 (envío nuevo): «Guardar cambios» en «Solo esta» quita RE-25 al enviar; con el PUT en vuelo no hay mensaje y su 500 deja solo el suyo", async () => {
    const put3 = retenida()
    const { formulario, fetchMock } = await conRe25EnSoloEsta((llamada) =>
      llamada.metodo === "PUT" && llamada.url.pathname.endsWith(`/sesiones-en-vivo/${ID21}`)
        ? put3.promesa
        : null,
    )
    pulsar(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1), ESPERA)
    expect(cuantosMensajes(formulario)).toBe(0)
    put3.soltar(errorJson(500, "ERROR_INTERNO"))
    await fueraDeEspera(formulario)
    await reposar(300)
    expect(unSoloMensaje(formulario)).toBe(GENERICOS_POR_ACCION.guardar)
  })

  it("ATQ-1JB-37 (alcance): con la serie de vuelta, «Esta y las siguientes» quita RE-25 y una nueva pérdida de la serie no lo devuelve", async () => {
    const { formulario, fila, estado, restaurar } = await conRe25EnSoloEsta()
    restaurar()
    await recargarAlVolverLaConexion()
    await conRadios(formulario)
    elegirAlcance(formulario, "Esta y las siguientes")
    expect(cuantosMensajes(formulario)).toBe(0)
    perderLaSerie(estado, "sin serie")
    await recargarAlVolverLaConexion()
    await sinRadios(fila)
    await reposar(300)
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
  })

  it("ATQ-1JB-37 («Cancelar»): cierra sin aviso y, al volver a abrir «Editar», no hay ningún mensaje", async () => {
    const { formulario, fila } = await conRe25EnSoloEsta()
    pulsar(within(formulario).getByRole("button", { name: TEXTOS_EN_VIVO.cancelar }))
    await waitFor(() => expect(fila.querySelector("form")).toBeNull(), ESPERA)
    const reabierto = abrirEdicion()
    expect(cuantosMensajes(reabierto.formulario)).toBe(0)
    expect(avisosDeError()).toEqual([])
  })

  it("ATQ-1JB-37 (éxito): «Guardar cambios» con éxito cierra y, al volver a abrir «Editar», no hay ningún mensaje", async () => {
    const { formulario, fila, fetchMock } = await conRe25EnSoloEsta()
    pulsar(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1), ESPERA)
    await waitFor(() => expect(fila.querySelector("form")).toBeNull(), ESPERA)
    await reposar(300)
    const reabierto = abrirEdicion(ID21, "Mi cola")
    expect(cuantosMensajes(reabierto.formulario)).toBe(0)
    expect(avisosDeError()).toEqual([])
  })
})

// ---------- Extras: el foco no salta cuando la persona está en otro control ----------

describe("ATQ-1JB-38 · La reaplicación de T-56 no mueve el foco de la persona", () => {
  it.each([
    ["titulo", "«Cancelar» del formulario", "titulo: Escribe un título más corto"],
    ["titulo", "«Título» de «Programar»", "titulo: Escribe un título más corto"],
    ["dias", "«Título» de «Programar»", "dias: Elige al menos un día"],
    ["duracionMinutos", "«Título» de «Programar»", "duracionMinutos: Elige una duración válida"],
  ] as const)(
    "ATQ-1JB-38 (%s, foco en %s): tras la primera aplicación la persona mueve el foco; la recarga que quita la serie no lo mueve",
    async (_campo, destino, mensaje) => {
      const montado = await montar()
      const enVuelo = await colaEnVuelo(montado)
      const { fila, formulario, put } = enVuelo
      put.soltar(errorJson(400, "VALIDACION", mensaje))
      await fueraDeEspera(formulario)
      await reposar(300)
      expect(cuantosMensajes(formulario)).toBe(1)
      const control =
        destino === "«Cancelar» del formulario"
          ? within(formulario).getByRole("button", { name: TEXTOS_EN_VIVO.cancelar })
          : campo(formularioDeProgramar(), "Título")
      control.focus()
      expect(document.activeElement).toBe(control)
      perderLaSerie(montado.estado, "sin zona")
      await recargarAlVolverLaConexion()
      await sinRadios(fila)
      await reposar(300)
      expect(cuantosMensajes(formulario)).toBe(1)
      expect(document.activeElement, elFocoEn(control)).toBe(control)
    },
  )
})

// ---------- Extras: muchas recargas con un mensaje del servidor a la vista ----------

describe("ATQ-1JB-39 · Muchas recargas que quitan y devuelven la serie con RE-25 a la vista", () => {
  it("ATQ-1JB-39: RE-25 se queda una sola vez en cada vuelta, el foco no se mueve, ninguna petición y sin ciclo", async () => {
    const espia = vi.spyOn(console, "error")
    const montado = await montar()
    const { estado, fetchMock } = montado
    const enVuelo = await colaEnVuelo(montado)
    const { fila, formulario } = enVuelo
    const primera = await soltarEnOrden("A", estado, enVuelo, () => errorJson(500, "ERROR_INTERNO"))
    primera()
    for (const perdida of PERDIDAS) {
      await recargarAlVolverLaConexion()
      await conRadios(formulario)
      expect(unSoloMensaje(formulario)).toBe(RE25)
      const restaurar = perderLaSerie(estado, perdida)
      await recargarAlVolverLaConexion()
      await sinRadios(fila)
      await recargarAlVolverLaConexion()
      expect(unSoloMensaje(formulario)).toBe(RE25)
      expect(document.activeElement).toBe(botonGuardar(formulario))
      restaurar()
      serieDe(estado).version = (serieDe(estado).version ?? 0) + 1
    }
    expect(campo(formulario, "Título").value).toBe("Mi cola")
    expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(1)
    expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(0)
    expect(avisosDeError()).toEqual([])
    sinBucles(espia)
  })
})

// ---------- Extras: un conflicto mostrado sin registrar, devuelto por T-56 ----------

const T34 = "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar."

describe("ATQ-1JB-40 · SESION_MODIFICADA de «Solo esta» mostrado en «Esta y las siguientes» sin registrar, y después la recarga quita la serie", () => {
  it("ATQ-1JB-40 (A): T-34 se queda con lo escrito; nada se reemplaza solo ni se mueve el foco (§E10.9 «nada se reemplaza solo»; W.4 «T-56 no puede devolver un conflicto»; W.14.4 (2))", async () => {
    const { estado, fetchMock, responder } = await montar()
    const put = retenida()
    conRecargaRetenible(estado, responder, (llamada) =>
      llamada.metodo === "PUT" && llamada.url.pathname.endsWith(`/sesiones-en-vivo/${ID21}`)
        ? put.promesa
        : null,
    )
    const { fila, formulario } = abrirEdicion()
    cambiar(formulario, "Título", "Mi título")
    pulsar(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1), ESPERA)
    // Con el PUT de «Solo esta» en vuelo, la persona elige «Esta y las siguientes».
    elegirAlcance(formulario, "Esta y las siguientes")
    const ancla = sesionDe(estado, 21)
    ancla.titulo = "Álgebra de otra persona"
    ancla.version = 1
    put.soltar(errorJson(409, "SESION_MODIFICADA"))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T34]), ESPERA)
    // La lista se renueva por el código que renueva: la fila trae la versión nueva.
    await screen.findByRole("heading", { level: 4, name: "Álgebra de otra persona" }, ESPERA)
    await reposar(300)
    expect(radio(formulario, "Esta y las siguientes").checked).toBe(true)
    expect(campo(formulario, "Título").value).toBe("Mi título")
    expect(unSoloMensaje(formulario)).toBe(T34)

    // La persona lleva el foco a «Cancelar» (sigue en «Solo esta») y una recarga quita la serie.
    const cancelar = within(formulario).getByRole("button", { name: TEXTOS_EN_VIVO.cancelar })
    cancelar.focus()
    perderLaSerie(estado, "sin zona")
    await recargarAlVolverLaConexion()
    await sinRadios(fila)
    await reposar(300)
    enSoloEsta(formulario)
    expect.soft(campo(formulario, "Título").value, "M-16 reemplazó lo escrito").toBe("Mi título")
    expect.soft(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
    expect.soft(document.activeElement, elFocoEn(cancelar)).toBe(cancelar)
    expect(avisosDeError()).toEqual([])
  })
})

describe("ATQ-1JB-40 (B) · El mismo envío con la recarga que quita la serie antes de la respuesta (documenta el orden B)", () => {
  it("ATQ-1JB-40 (B, documenta): la respuesta llega ya en «Solo esta», su vista: un solo T-34, sin avisos y el foco dentro del formulario", async () => {
    const { estado, fetchMock, responder } = await montar()
    const put = retenida()
    conRecargaRetenible(estado, responder, (llamada) =>
      llamada.metodo === "PUT" && llamada.url.pathname.endsWith(`/sesiones-en-vivo/${ID21}`)
        ? put.promesa
        : null,
    )
    const { fila, formulario } = abrirEdicion()
    cambiar(formulario, "Título", "Mi título")
    pulsar(botonGuardar(formulario))
    await waitFor(() => expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1), ESPERA)
    elegirAlcance(formulario, "Esta y las siguientes")
    const cancelar = within(formulario).getByRole("button", { name: TEXTOS_EN_VIVO.cancelar })
    cancelar.focus()
    perderLaSerie(estado, "sin zona")
    await recargarAlVolverLaConexion()
    await sinRadios(fila)
    const ancla = sesionDe(estado, 21)
    ancla.titulo = "Álgebra de otra persona"
    ancla.version = 1
    put.soltar(errorJson(409, "SESION_MODIFICADA"))
    await fueraDeEspera(formulario)
    await screen.findByRole("heading", { level: 4, name: "Álgebra de otra persona" }, ESPERA)
    await reposar(300)
    enSoloEsta(formulario)
    // Solo lo que no depende de la decisión sobre T-59: un solo T-34, sin avisos y el foco en el formulario.
    expect(unSoloMensaje(formulario)).toBe(T34)
    elFocoNoEnBody(formulario)
    expect(avisosDeError()).toEqual([])
  })
})

// ---------- Extras: el envío nuevo con la serie perdida mientras vuela ----------

describe("ATQ-1JB-41 · Un envío nuevo de la cola y la recarga que quita la serie mientras vuela", () => {
  it("ATQ-1JB-41: la respuesta anterior (RE-25) no vuelve con el PUT en vuelo; al llegar, solo el mensaje del envío nuevo", async () => {
    const { estado, fetchMock, responder } = await montar()
    const segunda = retenida()
    let puts = 0
    conRecargaRetenible(estado, responder, (llamada) => {
      if (!esPutDeLaCola(llamada)) return null
      puts += 1
      return puts === 1 ? errorJson(500, "ERROR_INTERNO") : segunda.promesa
    })
    const { fila, formulario } = abrirLaCola()
    cambiar(formulario, "Título", "Mi cola")
    pulsar(botonGuardar(formulario))
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([RE25]), ESPERA)
    pulsar(botonGuardar(formulario))
    await waitFor(() => expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(2), ESPERA)
    expect(cuantosMensajes(formulario)).toBe(0)
    perderLaSerie(estado, "sin zona")
    await recargarAlVolverLaConexion()
    await sinRadios(fila)
    await reposar(300)
    expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
    segunda.soltar(errorJson(400, "VALIDACION", "titulo: Escribe un título más corto"))
    await fueraDeEspera(formulario)
    await reposar(300)
    expect(unSoloMensaje(formulario)).toBe("Escribe un título más corto")
    expect(avisosDeError()).toEqual([])
  })
})
