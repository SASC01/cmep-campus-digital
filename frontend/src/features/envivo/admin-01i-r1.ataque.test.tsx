// Ataque de ENVIVO-01i, ronda 1 (tester): «Clases vinculadas» y «Grabaciones» de «En vivo» del
// administrador. M6 (con la confirmación de cambiar de origen abierta, un envío del formulario no manda el
// PUT aunque la lista de vínculos cambie después: de «desconocido» a «ninguno», o de «otro» a «mismo»);
// las cuatro combinaciones de fallo de la recarga con las dos lecturas conservadas y un solo aviso; el
// aviso de grabaciones al cambiar de filtro con un fallo ya visto; las marcas de «Vincular» y de «Quitar
// vínculo»; y el doble envío de «Sí, cambiar de origen» con la tabla recargándose. Con el router real
// (`rutas`) y la configuración de app/providers.tsx. El servidor doble es una copia del de
// vinculos-01i.test.tsx (que no se toca); ningún dato del proveedor.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"
import {
  CLAVE_CLASES_PARA_VINCULAR,
  CLAVE_PREFIJO_DE_GRABACIONES,
  CLAVE_PREFIJO_DE_GRABACIONES_ADMIN,
  CLAVE_VINCULOS,
} from "@/services/envivoService"

import { TEXTOS_GRABACIONES_ADMIN, TEXTOS_VINCULOS } from "./data"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

// ---------- El servidor doble de 01i (rutas 15, 17 y 19 a 21 de 01d y 01e, y ADMIN-01) ----------

type Rol = "estudiante" | "maestro" | "admin"
type Origen = "clase" | "sala" | "sin-sesion"

const ESPERA = { timeout: 5000 }
// Martes 1 de diciembre de 2026, 10:00 en la hora local (reloj fijo, que avanza con el tiempo real).
const AHORA = new Date(2026, 11, 1, 10, 0)
const VINCULOS = "/admin/en-vivo/vinculos"
const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const errorJson = (estado: number, codigo: string, mensaje: string) =>
  respuestaJson(estado, { error: { codigo, mensaje } })
const sinRed = () => Promise.reject(new TypeError("Failed to fetch"))
const sinCuerpo = () => new Response(null, { status: 204 })

const retenida = () => {
  let soltar: (respuesta: Response | Promise<Response>) => void = () => undefined
  const promesa = new Promise<Response>((resolver) => {
    soltar = resolver
  })
  return { promesa, soltar: (respuesta: Response | Promise<Response>) => soltar(respuesta) }
}

const uuid = (prefijo: string, n: number) =>
  `${prefijo}-1c1f-4b8e-9a1e-${String(n).padStart(12, "0")}`
const idGrabacion = (n: number) => uuid("7a7b3c4d", n)
const idClase = (n: number) => uuid("2a2b3c4d", n)

interface ClaseDoble {
  id: string
  nombre: string
  archivada: boolean
}
interface GrabacionDoble {
  id: string
  titulo: string
  grabadaEn: string
  duracionSegundos: number | null
  claseIds: string[]
  origen: Origen
  antigua: boolean
}
interface VinculoDoble {
  claseId: string
  origenId: string
}
interface Llamada {
  metodo: string
  url: URL
  cuerpo: unknown
}

// La grabación n, grabada n horas antes de AHORA (la 1 es la más reciente).
const grabacion = (n: number, extra: Partial<GrabacionDoble> = {}): GrabacionDoble => ({
  id: idGrabacion(n),
  titulo: `Grabación ${String(n)}`,
  grabadaEn: new Date(AHORA.getTime() - n * 3_600_000).toISOString(),
  duracionSegundos: 3600,
  claseIds: [idClase(1)],
  origen: "clase",
  antigua: false,
  ...extra,
})

const clase = (n: number, nombre: string, archivada = false): ClaseDoble => ({
  id: idClase(n),
  nombre,
  archivada,
})

const crearServidor = (rol: Rol = "admin") => {
  const estado = {
    clases: [
      clase(1, "Historia A"),
      clase(2, "Cívica"),
      clase(3, "Historia B"),
      clase(4, "Biología A"),
      clase(5, "Biología B"),
      clase(6, "Biología C"),
    ],
    grabaciones: [grabacion(1), grabacion(2), grabacion(3)],
    vinculos: [] as VinculoDoble[],
    falla: (() => null) as (llamada: Llamada) => Response | Promise<Response> | null,
    // Si la página siguiente repite la primera fila de la lista (una fila que se movió de página).
    repetirEnLaSiguiente: false,
    sinCursorGrabadaEn: false,
    inesperadas: [] as string[],
  }
  const claseDe = (id: string) => estado.clases.find((c) => c.id === id)
  const vistaDeGrabacion = (g: GrabacionDoble) => ({
    id: g.id,
    titulo: g.titulo,
    grabadaEn: g.grabadaEn,
    duracionSegundos: g.duracionSegundos,
    provisional: true,
    clases: g.claseIds.flatMap((id) => {
      const encontrada = claseDe(id)
      return encontrada === undefined ? [] : [{ id, nombre: encontrada.nombre }]
    }),
    origen: g.origen,
  })
  const vistaDeClase = (c: ClaseDoble) => ({ id: c.id, nombre: c.nombre, archivada: c.archivada })
  const vistaDeVinculo = (v: VinculoDoble) => {
    const recibe = claseDe(v.claseId)
    const origen = claseDe(v.origenId)
    if (recibe === undefined || origen === undefined) throw new Error("Precondición: el vínculo")
    return {
      clase: vistaDeClase(recibe),
      origen: vistaDeClase(origen),
      creadoEn: "2026-11-01T00:00:00.000Z",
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
    if (url.pathname === "/api/admin/salas" && metodo === "GET") {
      return respuestaJson(200, { salas: [], siguienteCursor: null, siguienteCursorInicio: null })
    }
    if (url.pathname === "/api/admin/grabaciones" && metodo === "GET") {
      const antigua = url.searchParams.get("antiguedad") === "mas-de-un-ano"
      const filas = estado.grabaciones.filter((g) => !antigua || g.antigua)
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
        grabaciones: [...repetida, ...pagina].map(vistaDeGrabacion),
        siguienteCursor: hay ? ultima.id : null,
        siguienteCursorGrabadaEn: hay && !estado.sinCursorGrabadaEn ? ultima.grabadaEn : null,
      })
    }
    const deLaGrabacion = /^\/api\/admin\/grabaciones\/([^/]+)$/.exec(url.pathname)
    if (deLaGrabacion !== null && metodo === "DELETE") {
      if (url.searchParams.get("confirmar") !== "borrar") {
        return errorJson(409, "CONFIRMACION_REQUERIDA", "Confirma el borrado de la grabación.")
      }
      const id = deLaGrabacion[1] ?? ""
      if (!estado.grabaciones.some((g) => g.id === id)) {
        return errorJson(404, "GRABACION_NO_ENCONTRADA", "Esa grabación ya no existe.")
      }
      estado.grabaciones = estado.grabaciones.filter((g) => g.id !== id)
      return sinCuerpo()
    }
    if (url.pathname === "/api/admin/vinculos" && metodo === "GET") {
      // El servidor los da en el orden de la clase que recibe (su id), con ese id como cursor.
      const filas = [...estado.vinculos].sort((a, b) => a.claseId.localeCompare(b.claseId))
      const limite = Number(url.searchParams.get("limite") ?? "20")
      const cursor = url.searchParams.get("cursor")
      const inicio = cursor === null ? 0 : filas.findIndex((v) => v.claseId === cursor) + 1
      const pagina = filas.slice(inicio, inicio + limite)
      const hay = filas.length > inicio + limite
      return respuestaJson(200, {
        vinculos: pagina.map(vistaDeVinculo),
        siguienteCursor: hay ? (pagina.at(-1)?.claseId ?? null) : null,
      })
    }
    const delVinculo = /^\/api\/admin\/clases\/([^/]+)\/vinculo$/.exec(url.pathname)
    if (delVinculo !== null) {
      const claseId = delVinculo[1] ?? ""
      if (metodo === "DELETE") {
        if (!estado.vinculos.some((v) => v.claseId === claseId)) {
          return errorJson(
            404,
            "VINCULO_NO_ENCONTRADO",
            "Esta clase no recibe de ninguna clase de origen.",
          )
        }
        estado.vinculos = estado.vinculos.filter((v) => v.claseId !== claseId)
        return sinCuerpo()
      }
      if (metodo === "PUT") {
        const { origenId } = cuerpo as { origenId: string }
        if (origenId === claseId) {
          return errorJson(
            409,
            "VINCULO_A_SI_MISMA",
            "Una clase no puede recibir de sí misma. Elige otra clase de origen.",
          )
        }
        const nuevo = { claseId, origenId }
        estado.vinculos = [...estado.vinculos.filter((v) => v.claseId !== claseId), nuevo]
        return respuestaJson(200, { vinculo: vistaDeVinculo(nuevo) })
      }
    }
    if (url.pathname === "/api/admin/clases" && metodo === "GET") {
      // El servidor las da por fecha de creación (aquí, el orden del arreglo), no por nombre.
      const activas = estado.clases.filter((c) => !c.archivada)
      const limite = Number(url.searchParams.get("limite") ?? "20")
      const cursor = url.searchParams.get("cursor")
      const inicio = cursor === null ? 0 : activas.findIndex((c) => c.id === cursor) + 1
      const pagina = activas.slice(inicio, inicio + limite)
      const hay = activas.length > inicio + limite
      return respuestaJson(200, {
        clases: pagina.map((c) => ({
          id: c.id,
          nombre: c.nombre,
          maestros: [{ id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }],
          alumnos: 3,
          creadoEn: "2026-01-01T00:00:00.000Z",
          archivadaEn: null,
        })),
        total: activas.length,
        siguienteCursor: hay ? (pagina.at(-1)?.id ?? null) : null,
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

// La fila cuyo primer texto de celda es `texto`.
const buscarFila = (texto: string) =>
  screen
    .queryAllByRole("row")
    .find((fila) => fila.querySelector("td")?.firstChild?.textContent === texto) ?? null

const filaDe = async (texto: string) => {
  let fila: HTMLElement | null = null
  await waitFor(() => {
    fila = buscarFila(texto)
    expect(fila, `Precondición: la fila «${texto}»`).not.toBeNull()
  }, ESPERA)
  if (fila === null) throw new Error(`Precondición: la fila «${texto}»`)
  return fila as HTMLElement
}

const seccionDe = (nombre: string) => {
  const encabezado = screen.getByRole("heading", { level: 2, name: nombre })
  const seccion = encabezado.closest("section")
  if (seccion === null) throw new Error(`Precondición: la sección «${nombre}»`)
  return seccion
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
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

// Que los avisos de error no se usen en una prueba que no los espera.

const EI26 = "Clase vinculada."
const EI28_VACIO = "Aún no hay clases vinculadas."
const EI31_EXITO = "Vínculo quitado."

const campoClase = () => screen.getByRole("combobox", { name: "Clase que recibe" })
const campoOrigen = () => screen.getByRole("combobox", { name: "Clase de origen" })
const botonVincular = () => screen.getByRole("button", { name: "Vincular" })

const esperarFormulario = () => screen.findByRole("combobox", { name: "Clase que recibe" }, ESPERA)

const elegir = (claseN: number | "", origenN: number | "") => {
  fireEvent.change(campoClase(), { target: { value: claseN === "" ? "" : idClase(claseN) } })
  fireEvent.change(campoOrigen(), { target: { value: origenN === "" ? "" : idClase(origenN) } })
}

const pedidosDeVincular = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "PUT", /^\/api\/admin\/clases\/[^/]+\/vinculo$/)

const quitarDe = (fila: HTMLElement) =>
  within(fila).getByRole("button", { name: /^Quitar vínculo/ })

const filasDeVinculos = () =>
  within(seccionDe("Clases vinculadas"))
    .getAllByRole("row")
    .slice(1)
    .map((fila) =>
      within(fila)
        .getAllByRole("cell")
        .slice(0, 2)
        .map((celda) => celda.textContent),
    )

// ---------- Los ataques de 01i ----------

const GRABACIONES = "/admin/en-vivo/grabaciones"
const EI08_ANTIGUAS = "No hay grabaciones de más de un año."
const EI34_5_6 = TEXTOS_VINCULOS.cambioDeOrigen("Biología B", "Biología A", "Biología C")
const EI35_5_6 = TEXTOS_VINCULOS.origenDesconocido("Biología B", "Biología C")
const formularioDeVincular = () => {
  const formulario = campoClase().closest("form")
  if (formulario === null) throw new Error("Precondición: el formulario «Vincular»")
  return formulario
}
const enError = (clave: readonly unknown[], cliente: QueryClient) =>
  cliente
    .getQueryCache()
    .findAll({ queryKey: clave })
    .some((consulta) => consulta.state.status === "error")
const mensajesDeError = () => aviso.error.mock.calls.map(([mensaje]) => mensaje)
const idsDeLosAvisos = () =>
  aviso.error.mock.calls.map(([, opciones]) => (opciones as { id?: unknown } | undefined)?.id)

describe("ATQ-1I-01 y 02 · M6: con la confirmación abierta, un envío del formulario no manda el PUT aunque la lista cambie", () => {
  it("ATQ-1I-01: la confirmación se abrió con «desconocido» (vínculos en vuelo) y la lista llega sin vínculo para esa clase: el envío del formulario no manda ningún PUT y la confirmación sigue a la vista", async () => {
    const { estado, fetchMock } = crearServidor()
    const pendiente = retenida()
    let retener = true
    estado.falla = ({ metodo, url }) =>
      retener && metodo === "GET" && url.pathname === "/api/admin/vinculos"
        ? pendiente.promesa
        : null
    await montar([VINCULOS])
    await esperarFormulario()
    elegir(5, 6)
    fireEvent.click(botonVincular())
    await screen.findByText(EI35_5_6, {}, ESPERA)
    retener = false
    pendiente.soltar(respuestaJson(200, { vinculos: [], siguienteCursor: null }))
    await screen.findByText(EI28_VACIO, {}, ESPERA)
    fireEvent.submit(formularioDeVincular())
    await reposar()
    expect(pedidosDeVincular(fetchMock)).toHaveLength(0)
    expect(screen.getByText(EI35_5_6)).toBeInTheDocument()
  })

  it("ATQ-1I-02: la confirmación se abrió con «otro» y una recarga deja el vínculo con el mismo origen elegido: el envío del formulario no manda ningún PUT", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
    const cliente = nuevoCliente()
    await montar([VINCULOS], cliente)
    await filaDe("Biología B")
    await esperarFormulario()
    elegir(5, 6)
    fireEvent.click(botonVincular())
    await screen.findByText(EI34_5_6, {}, ESPERA)
    estado.vinculos = [{ claseId: idClase(5), origenId: idClase(6) }]
    await act(() => cliente.invalidateQueries({ queryKey: CLAVE_VINCULOS }))
    await waitFor(() => expect(filasDeVinculos()).toEqual([["Biología B", "Biología C"]]), ESPERA)
    fireEvent.submit(formularioDeVincular())
    await reposar()
    expect(pedidosDeVincular(fetchMock)).toHaveLength(0)
    expect(screen.getByText(EI34_5_6)).toBeInTheDocument()
  })
})

describe("ATQ-1I-03 · las recargas de «Clases vinculadas» con las dos lecturas conservadas", () => {
  it.each([
    ["solo los vínculos", ["vinculos"]],
    ["solo las clases", ["clases"]],
    ["las dos, primero los vínculos", ["vinculos", "clases"]],
    ["las dos, primero las clases", ["clases", "vinculos"]],
    ["ninguna", []],
  ] as const)(
    "ATQ-1I-03 (%s): un solo aviso a la vista, con EI-29 si fallaron los vínculos y S-19 si solo las clases; lo elegido y la tabla se conservan",
    async (_caso, fallan) => {
      const { estado } = crearServidor()
      estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
      const cliente = nuevoCliente()
      await montar([VINCULOS], cliente)
      await filaDe("Biología B")
      await esperarFormulario()
      elegir(2, 3)
      aviso.error.mockClear()
      const compuerta = () => {
        let abrir: () => void = () => undefined
        const abierta = new Promise<void>((resolver) => {
          abrir = resolver
        })
        return { abrir: () => abrir(), abierta }
      }
      const compuertas = { vinculos: compuerta(), clases: compuerta() }
      const rutas = { vinculos: "/api/admin/vinculos", clases: "/api/admin/clases" } as const
      estado.falla = ({ metodo, url }) => {
        if (metodo !== "GET") return null
        for (const nombre of fallan) {
          if (url.pathname === rutas[nombre]) {
            return compuertas[nombre].abierta.then(() => sinRed())
          }
        }
        return null
      }
      await act(async () => {
        void cliente.invalidateQueries({ queryKey: CLAVE_VINCULOS })
        void cliente.invalidateQueries({ queryKey: CLAVE_CLASES_PARA_VINCULAR })
        await Promise.resolve()
      })
      const claves = { vinculos: CLAVE_VINCULOS, clases: CLAVE_CLASES_PARA_VINCULAR } as const
      for (const nombre of fallan) {
        compuertas[nombre].abrir()
        await waitFor(() => expect(enError(claves[nombre], cliente)).toBe(true), ESPERA)
        await reposar()
      }
      await reposar(300)
      const esperado = (fallan as readonly string[]).includes("vinculos")
        ? TEXTOS_VINCULOS.recargaFallida
        : TEXTOS_VINCULOS.clasesSinCargar
      if (fallan.length === 0) {
        expect(mensajesDeError()).toEqual([])
      } else {
        expect(new Set(idsDeLosAvisos()).size, "un solo aviso a la vista (un id)").toBe(1)
        expect(mensajesDeError().at(-1), JSON.stringify(mensajesDeError())).toBe(esperado)
      }
      expect(filasDeVinculos()).toEqual([["Biología B", "Biología A"]])
      expect((campoClase() as HTMLSelectElement).value).toBe(idClase(2))
    },
  )
})

describe("ATQ-1I-04 · el aviso de grabaciones al cambiar de filtro con un fallo ya visto", () => {
  it("ATQ-1I-04: un fallo de recarga en «Todas» avisa una vez; ir a «más de un año» y volver a «Todas» no vuelve a avisar por el fallo ya visto", async () => {
    const { estado, fetchMock } = crearServidor()
    const cliente = nuevoCliente()
    await montar([GRABACIONES], cliente)
    await filaDe("Grabación 1")
    aviso.error.mockClear()
    let falla = true
    estado.falla = ({ metodo, url }) =>
      falla &&
      metodo === "GET" &&
      url.pathname === "/api/admin/grabaciones" &&
      url.searchParams.get("antiguedad") !== "mas-de-un-ano"
        ? sinRed()
        : null
    await act(() => cliente.invalidateQueries({ queryKey: CLAVE_PREFIJO_DE_GRABACIONES_ADMIN }))
    await waitFor(
      () => expect(mensajesDeError()).toEqual([TEXTOS_GRABACIONES_ADMIN.recargaFallida]),
      ESPERA,
    )
    falla = false
    const filtro = screen.getByRole("combobox", { name: TEXTOS_GRABACIONES_ADMIN.filtro })
    fireEvent.change(filtro, { target: { value: "mas-de-un-ano" } })
    await screen.findByText(EI08_ANTIGUAS, {}, ESPERA)
    const pedidasAntes = llamadasDe(fetchMock, "GET", "/api/admin/grabaciones").length
    fireEvent.change(screen.getByRole("combobox", { name: TEXTOS_GRABACIONES_ADMIN.filtro }), {
      target: { value: "todas" },
    })
    await filaDe("Grabación 1")
    await waitFor(
      () =>
        expect(llamadasDe(fetchMock, "GET", "/api/admin/grabaciones").length).toBeGreaterThan(
          pedidasAntes,
        ),
      ESPERA,
    )
    await reposar(300)
    expect(mensajesDeError()).toEqual([TEXTOS_GRABACIONES_ADMIN.recargaFallida])
  })
})

describe("ATQ-1I-05 · las marcas de «Vincular» y de «Quitar vínculo»", () => {
  const claves = (espia: { mock: { calls: unknown[][] } }) =>
    espia.mock.calls.map(([filtros]) => (filtros as { queryKey?: unknown } | undefined)?.queryKey)
  const tocaGrabaciones = (clave: unknown) =>
    Array.isArray(clave) &&
    clave.length <= CLAVE_PREFIJO_DE_GRABACIONES.length &&
    clave.every((parte, i) => parte === CLAVE_PREFIJO_DE_GRABACIONES[i])

  it("ATQ-1I-05 (a): «Vincular» con éxito marca viejas la tabla y todas las grabaciones (las de cada clase y las del administrador)", async () => {
    crearServidor()
    const cliente = nuevoCliente()
    await montar([VINCULOS], cliente)
    await esperarFormulario()
    const espia = vi.spyOn(cliente, "invalidateQueries")
    try {
      elegir(5, 6)
      fireEvent.click(botonVincular())
      await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI26), ESPERA)
      const marcadas = claves(espia)
      expect(marcadas).toContainEqual(CLAVE_VINCULOS)
      expect(marcadas.some(tocaGrabaciones), JSON.stringify(marcadas)).toBe(true)
    } finally {
      espia.mockRestore()
    }
  })

  it("ATQ-1I-05 (b): «Quitar vínculo» con éxito marca vieja la tabla y no toca las grabaciones (lo recibido se conserva)", async () => {
    const { estado } = crearServidor()
    estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
    const cliente = nuevoCliente()
    await montar([VINCULOS], cliente)
    const fila = await filaDe("Biología B")
    const espia = vi.spyOn(cliente, "invalidateQueries")
    try {
      fireEvent.click(quitarDe(fila))
      fireEvent.click(await screen.findByRole("button", { name: "Sí, quitar vínculo" }, ESPERA))
      await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI31_EXITO), ESPERA)
      const marcadas = claves(espia)
      expect(marcadas).toContainEqual(CLAVE_VINCULOS)
      expect(marcadas.some(tocaGrabaciones), JSON.stringify(marcadas)).toBe(false)
    } finally {
      espia.mockRestore()
    }
  })
})

describe("ATQ-1I-06 · dobles envíos con la lista recargándose", () => {
  it("ATQ-1I-06: «Sí, cambiar de origen» dos veces mientras la tabla se vuelve a pedir: un solo PUT, con el origen elegido", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
    const cliente = nuevoCliente()
    await montar([VINCULOS], cliente)
    await filaDe("Biología B")
    await esperarFormulario()
    elegir(5, 6)
    fireEvent.click(botonVincular())
    await screen.findByText(EI34_5_6, {}, ESPERA)
    const pendiente = retenida()
    let retener = true
    estado.falla = ({ metodo, url }) =>
      retener && metodo === "GET" && url.pathname === "/api/admin/vinculos"
        ? pendiente.promesa
        : null
    act(() => {
      void cliente.invalidateQueries({ queryKey: CLAVE_VINCULOS })
    })
    const si = screen.getByRole("button", { name: TEXTOS_VINCULOS.siCambiar })
    fireEvent.click(si)
    fireEvent.click(si)
    await waitFor(() => expect(aviso.success).toHaveBeenCalledWith(EI26), ESPERA)
    retener = false
    pendiente.soltar(
      respuestaJson(200, {
        vinculos: [
          {
            clase: { id: idClase(5), nombre: "Biología B", archivada: false },
            origen: { id: idClase(4), nombre: "Biología A", archivada: false },
            creadoEn: "2026-11-01T00:00:00.000Z",
          },
        ],
        siguienteCursor: null,
      }),
    )
    await reposar(300)
    const pedidos = pedidosDeVincular(fetchMock)
    expect(pedidos).toHaveLength(1)
    expect(pedidos[0]?.cuerpo).toEqual({ origenId: idClase(6) })
  })
})
