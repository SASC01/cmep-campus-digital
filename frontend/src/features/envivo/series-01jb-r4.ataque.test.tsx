// Ataques del Tester, ENVIVO-01jb ronda 4 (ATQ-1JB-42 en adelante): la corrección de T-59 (plan §E10.X) y
// sus vecinos, con los siete puntos de la verificación del manager (revision.md, «Para la ronda 4 del
// tester»). El arnés es el de las rondas 2 y 3 (servidor doble, respuesta por llamada, recarga retenible).
// Con el router real (`rutas`) y la configuración de app/providers.tsx. Date fijo (lunes 7 de diciembre de
// 2026, 10:00 locales, devuelto en afterEach, antes de cleanup). Sin clases de estilo: roles, nombres
// accesibles y textos.
import { expandirSerie, fechaLocal } from "@campus/shared"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { ApiError } from "@/services/apiClient"
import { irA } from "@/services/navegacion"

import { TEXTOS_EN_VIVO } from "./data"
import { mensajeDeErrorEnVivo } from "./lib"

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

const campo = (contenedor: HTMLElement, etiqueta: string) =>
  within(contenedor).getByLabelText(etiqueta) as HTMLInputElement | HTMLSelectElement
const cambiar = (contenedor: HTMLElement, etiqueta: string, valor: string) => {
  fireEvent.change(campo(contenedor, etiqueta), { target: { value: valor } })
}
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

// Las cuatro formas de perder la serie gestionable (N-46), sobre la serie y el ancla del servidor.
type Perdida = "sin zona" | "sin version" | "sin serie" | "zona desconocida"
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

// Un clic real: el botón toma el foco antes del clic.
const pulsar = (boton: HTMLElement) => {
  boton.focus()
  fireEvent.click(boton)
}

const ID21 = idSesion(21)

const fueraDeEspera = (formulario: HTMLElement) =>
  waitFor(() => expect(botonEnviar(formulario)).not.toHaveAttribute("aria-busy"), ESPERA)

const enSoloEsta = (formulario: HTMLElement) => {
  expect(within(formulario).getByLabelText("Fecha y hora")).toBeInTheDocument()
  expect(within(formulario).queryByRole("radio")).toBeNull()
}

const avisosDeError = () => aviso.error.mock.calls.map(([texto]) => String(texto))

const T34 = "Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar."
const OTRA = "Álgebra de otra persona"

const esPutDeHoy = ({ metodo, url }: Llamada) =>
  metodo === "PUT" && url.pathname.endsWith(`/sesiones-en-vivo/${ID21}`)

const tras = async (respuesta: () => Response | Promise<Response>, microtareas: number) => {
  for (let i = 0; i < microtareas; i += 1) await Promise.resolve()
  return respuesta()
}

// T-59, P0 (§E10.X, X.3): «Solo esta», «Mi título» y «Guardar cambios» con el PUT de la ruta 3 retenido; la
// persona elige «Esta y las siguientes» y la fila pasa en el servidor a «Álgebra de otra persona» (versión 1).
// La primera página de «Próximas», una vez armada, queda retenida y se suelta con la respuesta que se pida.
const t59EnVuelo = async (
  mas: (llamada: Llamada) => Response | Promise<Response> | null = () => null,
) => {
  const montado = await montar()
  const { estado, fetchMock, responder } = montado
  const put = retenida()
  const lista = { armada: false, llamada: null as Llamada | null, retencion: retenida() }
  estado.falla = (llamada) => {
    if (lista.armada && esPrimeraDeProximas(llamada)) {
      lista.armada = false
      lista.llamada = llamada
      return lista.retencion.promesa
    }
    if (esPutDeHoy(llamada) && deUnaSola(fetchMock, "PUT", ID21).length === 1) return put.promesa
    return mas(llamada)
  }
  const { fila, formulario } = abrirEdicion()
  cambiar(formulario, "Título", "Mi título")
  pulsar(botonGuardar(formulario))
  await waitFor(() => expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1), ESPERA)
  elegirAlcance(formulario, "Esta y las siguientes")
  const ancla = sesionDe(estado, 21)
  ancla.titulo = OTRA
  ancla.version = 1
  const armarLaLista = () => {
    lista.armada = true
    lista.retencion = retenida()
    lista.llamada = null
  }
  const soltarLaLista = (microtareas = 0) => {
    const llamada = lista.llamada
    if (llamada === null) throw new Error("Precondición: la lista retenida")
    lista.retencion.soltar(tras(() => responder(llamada), microtareas))
  }
  return { ...montado, fila, formulario, put, armarLaLista, soltarLaLista, lista }
}

const r409 = () => errorJson(409, "SESION_MODIFICADA")

// La persona lleva el foco a «Cancelar», que sigue en las dos vistas.
const focoEnCancelar = (formulario: HTMLElement) => {
  const cancelar = within(formulario).getByRole("button", { name: TEXTOS_EN_VIVO.cancelar })
  cancelar.focus()
  expect(document.activeElement).toBe(cancelar)
  return cancelar
}

type EnVueloT59 = Awaited<ReturnType<typeof t59EnVuelo>>

// La recarga que quita la serie (armada y retenida) y la respuesta del PUT de la ruta 3. A: la respuesta y
// su mensaje antes; B: la recarga y los radios fuera antes; C: la lista soltada y, una macrotarea después,
// la respuesta. En este arnés, esa liberación a veces entra en el mismo render (el orden C, que distingue la
// mutación JB4-D) y a veces da A: el orden entre el lote de notifyManager y el Scheduler no es un contrato.
const t59Llegan = async (
  e: EnVueloT59,
  orden: "A" | "B" | "C",
  respuesta: () => Response | Promise<Response>,
  esperarLaRespuesta: () => Promise<void> = () =>
    waitFor(() => expect(cuantosMensajes(e.formulario)).toBe(1), ESPERA),
) => {
  if (orden === "A") {
    e.put.soltar(respuesta())
    await fueraDeEspera(e.formulario)
    await esperarLaRespuesta()
    await reposar(300)
  }
  e.armarLaLista()
  const restaurar = perderLaSerie(e.estado, "sin zona")
  await recargarAlVolverLaConexion()
  await waitFor(() => expect(e.lista.llamada).not.toBeNull(), ESPERA)
  if (orden === "C") {
    e.soltarLaLista()
    setTimeout(() => e.put.soltar(respuesta()), 0)
  }
  if (orden !== "C") e.soltarLaLista()
  await sinRadios(e.fila)
  if (orden === "B") e.put.soltar(respuesta())
  await fueraDeEspera(e.formulario)
  await reposar(500)
  return restaurar
}

// La rama B/C de X.3: los valores vivos, un T-34 y el foco en «Título»; «Guardar cambios» manda la versión 1.
const ramaBC = async (e: EnVueloT59) => {
  const { formulario, fetchMock } = e
  enSoloEsta(formulario)
  expect(campo(formulario, "Título").value).toBe(OTRA)
  expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
  expect(document.activeElement, elFocoEn(campo(formulario, "Título"))).toBe(
    campo(formulario, "Título"),
  )
  expect(avisosDeError()).toEqual([])
  expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1)
  pulsar(botonGuardar(formulario))
  await waitFor(() => expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(2), ESPERA)
  expect(deUnaSola(fetchMock, "PUT", ID21)[1]?.cuerpo).toMatchObject({ titulo: OTRA, version: 1 })
  await waitFor(
    () => expect(aviso.success.mock.calls).toEqual([[TEXTOS_EN_VIVO.guardados]]),
    ESPERA,
  )
  expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
}

// Desde la rama A: el reenvío manda «Mi título» con la versión 0, recibe el 409 en su vista y M-16
// reemplaza; el siguiente «Guardar cambios» manda la versión 1.
const reenvioDeLaRamaA = async (e: EnVueloT59) => {
  const { formulario, fetchMock } = e
  pulsar(botonGuardar(formulario))
  await waitFor(() => expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(2), ESPERA)
  expect(deUnaSola(fetchMock, "PUT", ID21)[1]?.cuerpo).toMatchObject({
    titulo: "Mi título",
    version: 0,
  })
  await waitFor(() => expect(campo(formulario, "Título").value).toBe(OTRA), ESPERA)
  await reposar(300)
  expect(within(formulario).getByLabelText("Fecha y hora")).toBeInTheDocument()
  expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
  expect(document.activeElement, elFocoEn(campo(formulario, "Título"))).toBe(
    campo(formulario, "Título"),
  )
  pulsar(botonGuardar(formulario))
  await waitFor(() => expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(3), ESPERA)
  expect(deUnaSola(fetchMock, "PUT", ID21)[2]?.cuerpo).toMatchObject({ titulo: OTRA, version: 1 })
  await waitFor(
    () => expect(aviso.success.mock.calls).toEqual([[TEXTOS_EN_VIVO.guardados]]),
    ESPERA,
  )
  expect(siguientesPedidas(fetchMock, "PUT")).toHaveLength(0)
}

// ---------- Punto 1: T-59 en el orden C ----------

describe("ATQ-1JB-42 · T-59 con la liberación que puede dar el orden C (la lista y, una macrotarea después, el 409)", () => {
  it("ATQ-1JB-42: exactamente una de dos ramas completas (X.3 y X.4): A («Mi título», el foco en «Cancelar», el reenvío con la versión 0, el 409 y M-16) o B/C (los valores vivos, el foco en «Título» y el reenvío con la versión 1)", async () => {
    const e = await t59EnVuelo()
    const cancelar = focoEnCancelar(e.formulario)
    await t59Llegan(e, "C", r409)
    const { formulario } = e
    enSoloEsta(formulario)
    expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
    expect(avisosDeError()).toEqual([])
    const titulo = campo(formulario, "Título").value
    const ramaA = titulo === "Mi título" && document.activeElement === cancelar
    const ramaBcVista = titulo === OTRA && document.activeElement === campo(formulario, "Título")
    expect(
      ramaA !== ramaBcVista,
      `Ninguna rama o las dos: «Título» = «${titulo}», ${elFocoEn(cancelar)}`,
    ).toBe(true)
    if (ramaA) {
      await reenvioDeLaRamaA(e)
      return
    }
    await ramaBC(e)
  })
})

// ---------- Punto 2: el orden B completo ----------

describe("ATQ-1JB-43 · T-59 en el orden B, completo", () => {
  it("ATQ-1JB-43: la recarga quita la serie antes del 409: los valores vivos, el foco en «Título», un solo T-34 y el reenvío con la versión 1", async () => {
    const e = await t59EnVuelo()
    focoEnCancelar(e.formulario)
    await t59Llegan(e, "B", r409)
    await waitFor(() => expect(campo(e.formulario, "Título").value).toBe(OTRA), ESPERA)
    await reposar(300)
    await ramaBC(e)
  })
})

// ---------- Punto 3: A, la serie que vuelve y el reenvío, en un mismo caso ----------

describe("ATQ-1JB-44 · T-59 en el orden A, la serie que vuelve y el reenvío", () => {
  it("ATQ-1JB-44: «Mi título», un T-34 y el foco en «Cancelar» al perder y al recuperar la serie; el reenvío manda la versión 0, recibe el 409, M-16 reemplaza y después va la versión 1", async () => {
    const e = await t59EnVuelo()
    const { formulario, fetchMock, estado } = e
    const cancelar = focoEnCancelar(formulario)
    e.put.soltar(r409())
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T34]), ESPERA)
    await screen.findByRole("heading", { level: 4, name: OTRA }, ESPERA)
    await reposar(300)
    expect(radio(formulario, "Esta y las siguientes").checked).toBe(true)
    expect(campo(formulario, "Título").value).toBe("Mi título")

    const restaurar = perderLaSerie(estado, "sin zona")
    await recargarAlVolverLaConexion()
    await sinRadios(e.fila)
    await reposar(300)
    enSoloEsta(formulario)
    expect(campo(formulario, "Título").value).toBe("Mi título")
    expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
    expect(document.activeElement, elFocoEn(cancelar)).toBe(cancelar)

    restaurar()
    await recargarAlVolverLaConexion()
    await conRadios(formulario)
    await reposar(300)
    expect(radio(formulario, "Solo esta").checked).toBe(true)
    expect(campo(formulario, "Título").value).toBe("Mi título")
    expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
    expect(document.activeElement, elFocoEn(cancelar)).toBe(cancelar)
    expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1)
    expect(avisosDeError()).toEqual([])

    await reenvioDeLaRamaA(e)
    expect(avisosDeError()).toEqual([])
  })
})

// ---------- Punto 4: un cambio de alcance de la persona después de T-59 en A ----------

describe("ATQ-1JB-45 · La persona cambia el alcance después de T-59 en el orden A", () => {
  it.each([
    "«Esta y las siguientes» y de vuelta «Solo esta»",
    "«Esta y las siguientes» y la serie se pierde otra vez",
  ] as const)(
    "ATQ-1JB-45 (%s): T-34 se limpia y no vuelve solo; «Mi título» y la versión 0 se quedan, y el siguiente «Guardar cambios» da el 409 en su vista y M-16",
    async (camino) => {
      const e = await t59EnVuelo()
      const { formulario, estado, fetchMock } = e
      focoEnCancelar(formulario)
      const restaurar = await t59Llegan(e, "A", r409)
      enSoloEsta(formulario)
      expect(campo(formulario, "Título").value).toBe("Mi título")
      expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
      restaurar()
      await recargarAlVolverLaConexion()
      await conRadios(formulario)
      await reposar(300)

      elegirAlcance(formulario, "Esta y las siguientes")
      expect(cuantosMensajes(formulario)).toBe(0)
      if (camino === "«Esta y las siguientes» y de vuelta «Solo esta»") {
        elegirAlcance(formulario, "Solo esta")
        expect(cuantosMensajes(formulario)).toBe(0)
      }
      if (camino === "«Esta y las siguientes» y la serie se pierde otra vez") {
        perderLaSerie(estado, "sin serie")
        await recargarAlVolverLaConexion()
        await sinRadios(e.fila)
      }
      await recargarAlVolverLaConexion()
      await reposar(300)
      expect(within(formulario).getByLabelText("Fecha y hora")).toBeInTheDocument()
      expect(campo(formulario, "Título").value).toBe("Mi título")
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
      expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1)
      expect(avisosDeError()).toEqual([])
      await reenvioDeLaRamaA(e)
    },
  )
})

// ---------- Punto 5: control, T-59 con un VALIDACION en lugar del 409 ----------

describe("ATQ-1JB-46 · Control: el mismo camino con un VALIDACION de la ruta 3 sigue §E10.W", () => {
  const CASOS = [
    ["A", "inicio", "inicio: La fecha ya pasó", "La fecha ya pasó", "Fecha y hora"],
    ["A", "titulo", "titulo: Escribe un título más corto", "Escribe un título más corto", "Título"],
    ["B", "inicio", "inicio: La fecha ya pasó", "La fecha ya pasó", "Fecha y hora"],
    ["C", "inicio", "inicio: La fecha ya pasó", "La fecha ya pasó", "Fecha y hora"],
  ] as const
  it.each(CASOS)(
    "ATQ-1JB-46 (%s, %s): un solo ErrorDeCampo bajo su campo en «Solo esta», «Mi título», cero avisos; en A el foco no se mueve, en B la primera aplicación lo lleva al campo y en la liberación C, una de las dos",
    async (orden, _campo, mensaje, esperado, etiqueta) => {
      const e = await t59EnVuelo()
      const { formulario } = e
      const cancelar = focoEnCancelar(formulario)
      // En A, la primera aplicación puede llevar el foco al campo; la persona lo devuelve a «Cancelar».
      await t59Llegan(
        e,
        orden,
        () => errorJson(400, "VALIDACION", mensaje),
        async () => {
          await waitFor(() => expect(cuantosMensajes(formulario)).toBe(1), ESPERA)
          cancelar.focus()
        },
      )
      enSoloEsta(formulario)
      expect(campo(formulario, "Título").value).toBe("Mi título")
      expect(unSoloMensaje(formulario)).toBe(esperado)
      expect(mensajesDe(formulario).deCampo).toHaveLength(1)
      expect(campo(formulario, etiqueta)).toHaveAttribute("aria-invalid", "true")
      expect(avisosDeError()).toEqual([])
      // La liberación «C» puede dar A o C (ver t59Llegan): el foco, en «Cancelar» (A) o en el campo (C).
      const permitidos =
        orden === "C"
          ? [cancelar, campo(formulario, etiqueta)]
          : orden === "A"
            ? [cancelar]
            : [campo(formulario, etiqueta)]
      expect(permitidos, elFocoEn(campo(formulario, etiqueta))).toContain(document.activeElement)
    },
  )
})

// ---------- Punto 6: el aviso que no cierra en el camino de T-59 ----------

describe("ATQ-1JB-47 · El aviso que no cierra, enviado en «Solo esta» y visto en «Esta y las siguientes»", () => {
  it.each([
    ["A", "SIN_ACCESO_A_LA_CLASE"],
    ["B", "SIN_ACCESO_A_LA_CLASE"],
    ["A", "ROL_NO_PERMITIDO"],
    ["C", "ROL_NO_PERMITIDO"],
  ] as const)(
    "ATQ-1JB-47 (%s, %s): un solo aviso, ningún mensaje en el formulario ni guardado; tras otra recarga, el aviso sigue siendo uno y el reenvío va con la versión 0",
    async (orden, codigo) => {
      const e = await t59EnVuelo()
      const { formulario, fetchMock } = e
      const cancelar = focoEnCancelar(formulario)
      const esperado = mensajeDeErrorEnVivo(
        new ApiError(codigo, "Texto del servidor", 403),
        "guardar",
      )
      await t59Llegan(
        e,
        orden,
        () => errorJson(403, codigo),
        () => waitFor(() => expect(aviso.error).toHaveBeenCalled(), ESPERA),
      )
      enSoloEsta(formulario)
      expect(avisosDeError()).toEqual([esperado])
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
      expect(campo(formulario, "Título").value).toBe("Mi título")
      expect(document.activeElement, elFocoEn(cancelar)).toBe(cancelar)
      await recargarAlVolverLaConexion()
      await recargarAlVolverLaConexion()
      expect(avisosDeError()).toEqual([esperado])
      expect(mensajesDe(formulario)).toEqual({ generales: [], deCampo: [] })
      expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1)
      await reenvioDeLaRamaA(e)
    },
  )
})

// ---------- Punto 7: el 409 de T-59 con la renovación de la lista fallida y la serie perdida después ----------

describe("ATQ-1JB-48 · T-59 con la renovación de la lista fallida y después la pérdida de la serie", () => {
  it("ATQ-1JB-48: un solo T-34, ninguna T-39, nada reemplazado, el foco quieto; un solo aviso de la lista; el reenvío va con la versión 0 y M-16", async () => {
    let listaCaida = false
    const e = await t59EnVuelo((llamada) =>
      listaCaida && esPrimeraDeProximas(llamada) ? errorJson(500, "ERROR_INTERNO") : null,
    )
    const { formulario, estado, fetchMock } = e
    const cancelar = focoEnCancelar(formulario)
    listaCaida = true
    e.put.soltar(r409())
    await waitFor(() => expect(mensajesDe(formulario).generales).toEqual([T34]), ESPERA)
    await waitFor(() => expect(avisosDeError()).toEqual([TEXTOS_EN_VIVO.recargaFallida]), ESPERA)
    await reposar(300)
    expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
    expect(campo(formulario, "Título").value).toBe("Mi título")

    listaCaida = false
    perderLaSerie(estado, "sin zona")
    await recargarAlVolverLaConexion()
    await sinRadios(e.fila)
    await reposar(300)
    enSoloEsta(formulario)
    expect(campo(formulario, "Título").value).toBe("Mi título")
    expect(mensajesDe(formulario)).toEqual({ generales: [T34], deCampo: [] })
    expect(document.activeElement, elFocoEn(cancelar)).toBe(cancelar)
    expect(avisosDeError()).toEqual([TEXTOS_EN_VIVO.recargaFallida])
    expect(deUnaSola(fetchMock, "PUT", ID21)).toHaveLength(1)
    aviso.error.mockClear()
    await reenvioDeLaRamaA(e)
    expect(avisosDeError()).toEqual([])
  })
})
