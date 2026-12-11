// Ataque de ENVIVO-01i, ronda 2 (tester): el remedio de T-49 (el aviso compartido de «Clases vinculadas»
// con el texto que sale del estado de las dos lecturas) y sus vecinos: la secuencia larga, «Ver más
// clases vinculadas» fallido con las clases en su fallo y la vista desmontada entre dos fallos; y lo que
// no se atacó en la ronda 1: el 404 con el diálogo de borrar una grabación abierto y su foco, lo que dice
// el diálogo según cuántas clases la muestran y que solo se llame a la API de la plataforma, el doble
// envío de «Sí, borrar grabación», el control «Salas · Grabaciones · Clases vinculadas» (aria-current y el
// foco) con un filtro desconocido en la URL, y «Ver más grabaciones» durante una recarga. Con el router
// real (`rutas`) y la configuración de app/providers.tsx. El servidor doble es una copia del de
// vinculos-01i.test.tsx (que no se toca); ningún dato del proveedor.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { Providers } from "@/app/providers"
import { irA } from "@/services/navegacion"
import {
  CLAVE_CLASES_PARA_VINCULAR,
  CLAVE_PREFIJO_DE_GRABACIONES_ADMIN,
  CLAVE_VINCULOS,
} from "@/services/envivoService"

import { TEXTOS_EN_VIVO_ADMIN, TEXTOS_GRABACIONES_ADMIN, TEXTOS_VINCULOS } from "./data"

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

const esperarFormulario = () => screen.findByRole("combobox", { name: "Clase que recibe" }, ESPERA)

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

// ---------- Los ataques de 01i, ronda 2 ----------

const GRABACIONES = "/admin/en-vivo/grabaciones"
const EI29_RECARGA = TEXTOS_VINCULOS.recargaFallida
const S19_RECARGA = TEXTOS_VINCULOS.clasesSinCargar
const mensajesDeError = () => aviso.error.mock.calls.map(([mensaje]) => mensaje)
const idsDeLosAvisos = () =>
  aviso.error.mock.calls.map(([, opciones]) => (opciones as { id?: unknown } | undefined)?.id)
const enError = (clave: readonly unknown[], cliente: QueryClient) =>
  cliente
    .getQueryCache()
    .findAll({ queryKey: clave })
    .some((consulta) => consulta.state.status === "error")
const recargar = async (cliente: QueryClient, clave: readonly unknown[]) => {
  await act(async () => {
    await cliente.invalidateQueries({ queryKey: clave }).catch(() => undefined)
  })
}
const borrarDe = (fila: HTMLElement) => within(fila).getByRole("button", { name: /^Borrar/ })
const abrirDialogo = async (titulo: string) => {
  const fila = await filaDe(titulo)
  fireEvent.click(borrarDe(fila))
  return screen.findByRole("dialog", { name: `Borrar la grabación «${titulo}»` }, ESPERA)
}
const llamadasDeBorrar = (fetchMock: FetchMock) =>
  llamadasDe(fetchMock, "DELETE", /^\/api\/admin\/grabaciones\/[^/]+$/)

describe("ATQ-1I-07 a 09 · el aviso compartido de «Clases vinculadas» (la corrección de T-49)", () => {
  it("ATQ-1I-07: la tabla falla, las clases fallan, la tabla se recupera y las clases vuelven a fallar: EI-29, EI-29 y S-19, siempre con el mismo id", async () => {
    const { estado } = crearServidor()
    estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
    const fallan = { vinculos: false, clases: false }
    estado.falla = ({ metodo, url }) => {
      if (metodo !== "GET") return null
      if (fallan.vinculos && url.pathname === "/api/admin/vinculos") return sinRed()
      if (fallan.clases && url.pathname === "/api/admin/clases") return sinRed()
      return null
    }
    const cliente = nuevoCliente()
    await montar([VINCULOS], cliente)
    await filaDe("Biología B")
    await esperarFormulario()
    aviso.error.mockClear()

    fallan.vinculos = true
    await recargar(cliente, CLAVE_VINCULOS)
    await waitFor(() => expect(mensajesDeError()).toEqual([EI29_RECARGA]), ESPERA)

    fallan.clases = true
    await recargar(cliente, CLAVE_CLASES_PARA_VINCULAR)
    await waitFor(() => expect(mensajesDeError()).toHaveLength(2), ESPERA)

    fallan.vinculos = false
    fallan.clases = false
    await recargar(cliente, CLAVE_VINCULOS)
    await waitFor(() => expect(enError(CLAVE_VINCULOS, cliente)).toBe(false), ESPERA)
    await reposar()
    expect(mensajesDeError()).toHaveLength(2)

    fallan.clases = true
    await recargar(cliente, CLAVE_CLASES_PARA_VINCULAR)
    await waitFor(() => expect(mensajesDeError()).toHaveLength(3), ESPERA)
    expect(mensajesDeError()).toEqual([EI29_RECARGA, EI29_RECARGA, S19_RECARGA])
    expect(new Set(idsDeLosAvisos()).size).toBe(1)
    expect(filasDeVinculos()).toEqual([["Biología B", "Biología A"]])
  }, 30_000)

  it("ATQ-1I-08: con las clases ya en su fallo, «Ver más clases vinculadas» fallido avisa EI-29 (la tabla), con el mismo id", async () => {
    const { estado } = crearServidor()
    const receptoras = Array.from({ length: 101 }, (_, i) =>
      clase(100 + i, `Receptora ${String(i).padStart(3, "0")}`),
    )
    estado.clases = [...estado.clases, ...receptoras]
    estado.vinculos = receptoras.map((r) => ({ claseId: r.id, origenId: idClase(1) }))
    const fallan = { clases: false, verMas: false }
    estado.falla = ({ metodo, url }) => {
      if (metodo !== "GET") return null
      if (fallan.clases && url.pathname === "/api/admin/clases") return sinRed()
      if (
        fallan.verMas &&
        url.pathname === "/api/admin/vinculos" &&
        url.searchParams.has("cursor")
      ) {
        return sinRed()
      }
      return null
    }
    const cliente = nuevoCliente()
    await montar([VINCULOS], cliente)
    const verMas = await screen.findByRole(
      "button",
      { name: TEXTOS_VINCULOS.verMas },
      { timeout: 10_000 },
    )
    await esperarFormulario()
    aviso.error.mockClear()

    fallan.clases = true
    await recargar(cliente, CLAVE_CLASES_PARA_VINCULAR)
    await waitFor(() => expect(mensajesDeError()).toEqual([S19_RECARGA]), ESPERA)

    fallan.verMas = true
    fireEvent.click(verMas)
    await waitFor(() => expect(mensajesDeError()).toHaveLength(2), ESPERA)
    expect(mensajesDeError()).toEqual([S19_RECARGA, EI29_RECARGA])
    expect(new Set(idsDeLosAvisos()).size).toBe(1)
  }, 30_000)

  it("ATQ-1I-09: la vista se desmonta (a «Salas») entre el fallo de la tabla y el de las clases: al volver, ningún aviso por el fallo viejo y uno (S-19) por el nuevo", async () => {
    const { estado } = crearServidor()
    estado.vinculos = [{ claseId: idClase(5), origenId: idClase(4) }]
    const fallan = { vinculos: false, clases: false }
    estado.falla = ({ metodo, url }) => {
      if (metodo !== "GET") return null
      if (fallan.vinculos && url.pathname === "/api/admin/vinculos") return sinRed()
      if (fallan.clases && url.pathname === "/api/admin/clases") return sinRed()
      return null
    }
    const cliente = nuevoCliente()
    const { router } = await montar([VINCULOS], cliente)
    await filaDe("Biología B")
    await esperarFormulario()
    aviso.error.mockClear()

    fallan.vinculos = true
    await recargar(cliente, CLAVE_VINCULOS)
    await waitFor(() => expect(mensajesDeError()).toEqual([EI29_RECARGA]), ESPERA)

    await act(() => router.navigate("/admin/en-vivo"))
    await waitFor(() =>
      expect(screen.queryByRole("heading", { level: 2, name: "Clases vinculadas" })).toBeNull(),
    )
    fallan.vinculos = false
    await act(() => router.navigate(VINCULOS))
    await filaDe("Biología B")
    await esperarFormulario()
    await waitFor(() => expect(enError(CLAVE_VINCULOS, cliente)).toBe(false), ESPERA)
    await reposar(300)
    expect(mensajesDeError(), "montar con un fallo ya ocurrido no avisa").toEqual([EI29_RECARGA])

    fallan.clases = true
    await recargar(cliente, CLAVE_CLASES_PARA_VINCULAR)
    await waitFor(() => expect(mensajesDeError()).toHaveLength(2), ESPERA)
    expect(mensajesDeError()).toEqual([EI29_RECARGA, S19_RECARGA])
  }, 30_000)
})

describe("ATQ-1I-10 y 11 · el diálogo de borrar una grabación", () => {
  it("ATQ-1I-10: la grabación ya no existía (404) con el diálogo abierto: un solo aviso «Esa grabación ya no existe.», la fila sale y el foco va al «Borrar» de una fila que sigue, nunca a <body>", async () => {
    const { estado, fetchMock } = crearServidor()
    await montar([GRABACIONES])
    const dialogo = await abrirDialogo("Grabación 2")
    estado.grabaciones = estado.grabaciones.filter((g) => g.id !== idGrabacion(2))
    fireEvent.click(within(dialogo).getByRole("button", { name: "Sí, borrar grabación" }))
    await waitFor(
      () => expect(aviso.error).toHaveBeenCalledWith(TEXTOS_GRABACIONES_ADMIN.noExiste),
      ESPERA,
    )
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), ESPERA)
    await waitFor(() => expect(buscarFila("Grabación 2")).toBeNull(), ESPERA)
    await waitFor(() => {
      const activo = document.activeElement
      expect(activo).not.toBe(document.body)
      expect(activo?.isConnected).toBe(true)
      expect(activo?.textContent ?? "").toMatch(/^Borrar Grabación (1|3)$/)
    }, ESPERA)
    expect(aviso.error).toHaveBeenCalledTimes(1)
    expect(llamadasDeBorrar(fetchMock)).toHaveLength(1)
  })

  it("ATQ-1I-11: lo que dice el diálogo según cuántas clases la muestran (ninguna, una, dos), y borrar solo llama a la API de la plataforma con confirmar=borrar, una vez aunque se pulse dos veces", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.grabaciones = [
      grabacion(1, { claseIds: [], origen: "sala" }),
      grabacion(2, { claseIds: [idClase(1)] }),
      grabacion(3, { claseIds: [idClase(1), idClase(3)] }),
    ]
    await montar([GRABACIONES])
    const lista = new Intl.ListFormat("es", { type: "conjunction" })
    const casos = [
      ["Grabación 1", TEXTOS_GRABACIONES_ADMIN.ningunaClaseLaMuestra],
      ["Grabación 2", TEXTOS_GRABACIONES_ADMIN.dejaraDeVerseEn("Historia A")],
      [
        "Grabación 3",
        TEXTOS_GRABACIONES_ADMIN.dejaraDeVerseEn(lista.format(["Historia A", "Historia B"])),
      ],
    ] as const
    for (const [titulo, donde] of casos) {
      const dialogo = await abrirDialogo(titulo)
      expect(within(dialogo).getByText(donde)).toBeInTheDocument()
      expect(
        within(dialogo).getByText(TEXTOS_GRABACIONES_ADMIN.noSePuedeDeshacer),
      ).toBeInTheDocument()
      fireEvent.click(within(dialogo).getByRole("button", { name: "Cancelar" }))
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), ESPERA)
    }
    const dialogo = await abrirDialogo("Grabación 3")
    const si = within(dialogo).getByRole("button", { name: "Sí, borrar grabación" })
    fireEvent.click(si)
    fireEvent.click(si)
    await waitFor(
      () => expect(aviso.success).toHaveBeenCalledWith(TEXTOS_GRABACIONES_ADMIN.borrada),
      ESPERA,
    )
    const borrados = llamadasDeBorrar(fetchMock)
    expect(borrados).toHaveLength(1)
    expect(borrados[0]?.url.pathname).toBe(`/api/admin/grabaciones/${idGrabacion(3)}`)
    expect(borrados[0]?.url.searchParams.get("confirmar")).toBe("borrar")
    const externas = fetchMock.mock.calls
      .map(([entrada]) => new URL(String(entrada), "http://x"))
      .filter((url) => url.host !== "x" || !url.pathname.startsWith("/api/"))
    expect(externas.map(String)).toEqual([])
  })
})

describe("ATQ-1I-12 · el control «Salas · Grabaciones · Clases vinculadas» y el filtro en la URL", () => {
  it("ATQ-1I-12: con ?antiguedad= desconocido muestra «Todas» sin escribir la URL; aria-current solo en la opción activa; al cambiar de opción el foco se queda en el enlace pulsado", async () => {
    const { fetchMock } = crearServidor()
    const { router } = await montar([`${GRABACIONES}?antiguedad=de-hace-mil-anos`])
    await filaDe("Grabación 1")
    const filtro = screen.getByRole("combobox", { name: TEXTOS_GRABACIONES_ADMIN.filtro })
    expect((filtro as HTMLSelectElement).value).toBe("todas")
    expect(router.state.location.search).toBe("?antiguedad=de-hace-mil-anos")
    const pedidas = llamadasDe(fetchMock, "GET", "/api/admin/grabaciones")
    expect(
      pedidas.every(({ url }) => url.searchParams.get("antiguedad") !== "de-hace-mil-anos"),
    ).toBe(true)
    const control = screen.getByRole("list", { name: TEXTOS_EN_VIVO_ADMIN.secciones })
    const opcion = (nombre: string) => within(control).getByRole("link", { name: nombre })
    const activas = () =>
      within(control)
        .getAllByRole("link")
        .filter((enlace) => enlace.getAttribute("aria-current") === "page")
        .map((enlace) => enlace.textContent)
    expect(activas()).toEqual([TEXTOS_EN_VIVO_ADMIN.grabaciones])
    const vinculos = opcion(TEXTOS_EN_VIVO_ADMIN.vinculos)
    vinculos.focus()
    fireEvent.click(vinculos)
    await esperarFormulario()
    expect(activas()).toEqual([TEXTOS_EN_VIVO_ADMIN.vinculos])
    expect(document.activeElement).toBe(vinculos)
  })
})

describe("ATQ-1I-13 · «Ver más grabaciones» durante una recarga", () => {
  it("ATQ-1I-13: con la lista recargándose, pulsar «Ver más grabaciones» no pide la página siguiente sobre datos que se están reemplazando", async () => {
    const { estado, fetchMock } = crearServidor()
    estado.grabaciones = Array.from({ length: 25 }, (_, i) => grabacion(i + 1))
    const cliente = nuevoCliente()
    await montar([GRABACIONES], cliente)
    await filaDe("Grabación 1")
    const verMas = await screen.findByRole(
      "button",
      { name: TEXTOS_GRABACIONES_ADMIN.verMas },
      ESPERA,
    )
    const pendiente = retenida()
    let retener = true
    estado.falla = ({ metodo, url }) =>
      retener && metodo === "GET" && url.pathname === "/api/admin/grabaciones"
        ? pendiente.promesa
        : null
    act(() => {
      void cliente.invalidateQueries({ queryKey: CLAVE_PREFIJO_DE_GRABACIONES_ADMIN })
    })
    await waitFor(() => expect(verMas).toHaveAttribute("aria-busy", "true"), ESPERA)
    const antes = llamadasDe(fetchMock, "GET", "/api/admin/grabaciones").length
    fireEvent.click(verMas)
    fireEvent.click(verMas)
    await reposar()
    const conCursor = llamadasDe(fetchMock, "GET", "/api/admin/grabaciones")
      .slice(antes)
      .filter(({ url }) => url.searchParams.has("cursor"))
    expect(conCursor).toHaveLength(0)
    retener = false
    pendiente.soltar(fetchMock("/api/admin/grabaciones?limite=20", { method: "GET" }))
    await reposar(300)
  })
})
