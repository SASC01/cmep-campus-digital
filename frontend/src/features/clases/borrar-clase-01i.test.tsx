// ENVIVO-01i (§E-01i.1, §E-01i.2 y §E-01i.5): las grabaciones en el aviso de «Borrar definitivamente»
// una clase (VIVO-1I19 y VIVO-1I20) y lo que marcan de en vivo los ganchos de gestión de las clases
// (VIVO-1I17; vive aquí porque features/envivo no importa los ganchos de este módulo, regla 9).
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query"
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { DialogoBorrarClase } from "./components/dialogo-borrar-clase"
import {
  useArchivarClase,
  useBorrarClase,
  useCrearClase,
  useDuplicarClase,
  useEditarClase,
  useRestaurarClase,
} from "./hooks"
import { consecuenciaDeLasGrabaciones, consecuenciaDelBorrado } from "./lib"
import type { ClaseAdmin, ConteoDeBorradoRespuesta } from "./types"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

const ESPERA = { timeout: 5000 }
const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-000000000001"
const MAESTRO = { id: "3a3b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d09", nombre: "Luis Pérez" }
const CLASE: ClaseAdmin = {
  id: CLASE_ID,
  nombre: "Historia A",
  maestros: [MAESTRO],
  alumnos: 3,
  creadoEn: "2026-01-01T00:00:00.000Z",
  archivadaEn: "2026-11-01T00:00:00.000Z",
}

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const sinCuerpo = () => new Response(null, { status: 204 })

const retenida = () => {
  let soltar: (respuesta: Response) => void = () => undefined
  const promesa = new Promise<Response>((resolver) => {
    soltar = resolver
  })
  return { promesa, soltar: (respuesta: Response) => soltar(respuesta) }
}

const conteo = (seBorran: number, seConservan: number): ConteoDeBorradoRespuesta => ({
  alumnos: 2,
  actividades: 1,
  entregas: 0,
  calificaciones: 3,
  archivos: 1,
  grabacionesQueSeBorran: seBorran,
  grabacionesQueSeConservan: seConservan,
})

const nuevoCliente = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
  })

beforeEach(() => {
  aviso.mockClear()
  aviso.success.mockClear()
  aviso.error.mockClear()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

// El servidor doble del conteo y del borrado; `conteos` da la respuesta de cada petición del conteo.
const servir = (
  conteos: (() => Response | Promise<Response>)[],
  borrado: () => Response | Promise<Response> = sinCuerpo,
) => {
  let pedidos = 0
  const fetchMock = vi.fn<typeof fetch>(async (entrada, init) => {
    const url = new URL(String(entrada), "http://x")
    if (url.pathname.endsWith("/conteo-de-borrado")) {
      const respuesta = conteos[Math.min(pedidos, conteos.length - 1)]
      pedidos += 1
      if (respuesta === undefined) throw new Error("Precondición: un conteo")
      return respuesta()
    }
    if ((init?.method ?? "GET") === "DELETE") return borrado()
    return respuestaJson(200, { clases: [], total: 0, siguienteCursor: null })
  })
  vi.stubGlobal("fetch", fetchMock)
  return fetchMock
}

const montarDialogo = (cliente = nuevoCliente()) => {
  render(
    <QueryClientProvider client={cliente}>
      <DialogoBorrarClase clase={CLASE} onCerrar={vi.fn()} onBorrada={vi.fn()} />
    </QueryClientProvider>,
  )
  return cliente
}

const parrafosDelDialogo = () =>
  [...screen.getByRole("dialog").querySelectorAll("p")].map((parrafo) => parrafo.textContent)

describe("VIVO-1I20 · consecuenciaDeLasGrabaciones (pura)", () => {
  it.each([
    [
      0,
      0,
      "Se borrarán de la plataforma 0 grabaciones que solo muestra esta clase y se conservarán 0 grabaciones que también muestra otra clase.",
    ],
    [
      1,
      0,
      "Se borrará de la plataforma 1 grabación que solo muestra esta clase y se conservarán 0 grabaciones que también muestra otra clase.",
    ],
    [
      0,
      1,
      "Se borrarán de la plataforma 0 grabaciones que solo muestra esta clase y se conservará 1 grabación que también muestra otra clase.",
    ],
    [
      2,
      3,
      "Se borrarán de la plataforma 2 grabaciones que solo muestra esta clase y se conservarán 3 grabaciones que también muestra otra clase.",
    ],
    [
      12_345,
      1_000_000,
      "Se borrarán de la plataforma 12345 grabaciones que solo muestra esta clase y se conservarán 1000000 grabaciones que también muestra otra clase.",
    ],
  ])(
    "VIVO-1I20 (%i y %i): cada mitad con su singular o su plural",
    (seBorran, seConservan, texto) => {
      expect(consecuenciaDeLasGrabaciones(conteo(seBorran, seConservan))).toBe(texto)
    },
  )
})

describe("VIVO-1I19 · la frase de las grabaciones en el aviso de borrar una clase", () => {
  it.each([
    [0, 0],
    [1, 0],
    [0, 1],
    [2, 3],
  ])(
    "VIVO-1I19 (a, %i y %i): EI-33 en su propio párrafo, después de la consecuencia, que no cambia",
    async (seBorran, seConservan) => {
      servir([() => respuestaJson(200, conteo(seBorran, seConservan))])
      montarDialogo()
      const consecuencia = consecuenciaDelBorrado(conteo(seBorran, seConservan))
      await screen.findByText(consecuencia, {}, ESPERA)
      expect(parrafosDelDialogo()).toEqual([
        consecuencia,
        consecuenciaDeLasGrabaciones(conteo(seBorran, seConservan)),
      ])
    },
  )

  it("VIVO-1I19 (b): con el conteo cargando o fallido, ninguna de las dos frases", async () => {
    const espera = retenida()
    servir([() => espera.promesa])
    montarDialogo()
    await screen.findByRole("dialog", {}, ESPERA)
    expect(screen.getByRole("status")).toBeInTheDocument()
    expect(screen.queryByText(/Se perderán/)).toBeNull()
    expect(screen.queryByText(/grabaci/)).toBeNull()
    espera.soltar(respuestaJson(500, { error: { codigo: "ERROR_INTERNO", mensaje: "x" } }))
    await screen.findByText(
      "No pudimos contar lo que se borraría. Cierra y vuelve a intentarlo.",
      {},
      ESPERA,
    )
    expect(screen.queryByText(/Se perderán/)).toBeNull()
    expect(screen.queryByText(/Se borrar/)).toBeNull()
  })

  it("VIVO-1I19 (c): tras «Sí, borrar definitivamente», el conteo congelado congela también la frase aunque el conteo se pida otra vez con otras cifras", async () => {
    const borrado = retenida()
    const fetchMock = servir(
      [() => respuestaJson(200, conteo(2, 3)), () => respuestaJson(200, conteo(7, 8))],
      () => borrado.promesa,
    )
    const cliente = montarDialogo()
    const frase = consecuenciaDeLasGrabaciones(conteo(2, 3))
    await screen.findByText(frase, {}, ESPERA)
    fireEvent.click(screen.getByRole("button", { name: "Sí, borrar definitivamente" }))
    await act(() => cliente.refetchQueries())
    await waitFor(
      () =>
        expect(
          fetchMock.mock.calls.filter(([entrada]) =>
            String(entrada).endsWith("/conteo-de-borrado"),
          ),
        ).toHaveLength(2),
      ESPERA,
    )
    expect(screen.getByText(frase)).toBeInTheDocument()
    expect(screen.queryByText(consecuenciaDeLasGrabaciones(conteo(7, 8)))).toBeNull()
    borrado.soltar(sinCuerpo())
  })
})

describe("VIVO-1I17 · lo que marcan de en vivo los ganchos de gestión de las clases", () => {
  const CLAVE_GRABACIONES = ["envivo", "grabaciones", "admin", "todas"]
  const CLAVE_VINCULOS = ["envivo", "vinculos"]
  const claseRespuesta = {
    clase: {
      id: CLASE_ID,
      nombre: "Historia A",
      descripcion: null,
      maestro: MAESTRO,
      maestros: [MAESTRO],
      archivadaEn: null,
    },
  }

  const preparar = () => {
    const fetchMock = vi.fn<typeof fetch>(async (entrada, init) => {
      const url = new URL(String(entrada), "http://x")
      const metodo = init?.method ?? "GET"
      if (metodo === "DELETE") return sinCuerpo()
      if (metodo === "GET")
        return respuestaJson(200, { clases: [], total: 0, siguienteCursor: null })
      return respuestaJson(url.pathname.endsWith("/clases") ? 201 : 200, claseRespuesta)
    })
    vi.stubGlobal("fetch", fetchMock)
    const cliente = nuevoCliente()
    cliente.setQueryData(CLAVE_GRABACIONES, { pages: [], pageParams: [null] })
    cliente.setQueryData(CLAVE_VINCULOS, { pages: [], pageParams: [null] })
    const envoltorio = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={cliente}>{children}</QueryClientProvider>
    )
    return { cliente, envoltorio }
  }

  const invalidas = (cliente: QueryClient) => [
    cliente.getQueryState(CLAVE_GRABACIONES)?.isInvalidated,
    cliente.getQueryState(CLAVE_VINCULOS)?.isInvalidated,
  ]

  const datosDeLaClase = { nombre: "Historia A", maestroIds: [MAESTRO.id] }

  // Cada gancho de gestión, envuelto para que la prueba lo lance sin conocer sus variables.
  const useArchivar = () => {
    const mutacion = useArchivarClase(CLASE_ID)
    return (): Promise<unknown> => mutacion.mutateAsync()
  }
  const useRestaurar = () => {
    const mutacion = useRestaurarClase(CLASE_ID)
    return (): Promise<unknown> => mutacion.mutateAsync()
  }
  const useBorrar = () => {
    const mutacion = useBorrarClase()
    return (): Promise<unknown> => mutacion.mutateAsync({ id: CLASE_ID })
  }
  const useEditar = () => {
    const mutacion = useEditarClase()
    return (): Promise<unknown> =>
      mutacion.mutateAsync({ claseId: CLASE_ID, datos: datosDeLaClase })
  }
  const useCrear = () => {
    const mutacion = useCrearClase()
    return (): Promise<unknown> => mutacion.mutateAsync(datosDeLaClase)
  }
  const useDuplicar = () => {
    const mutacion = useDuplicarClase()
    return (): Promise<unknown> =>
      mutacion.mutateAsync({ claseId: CLASE_ID, datos: datosDeLaClase })
  }

  it.each([
    ["archivar", useArchivar],
    ["restaurar", useRestaurar],
    ["borrar definitivamente", useBorrar],
    ["editar", useEditar],
  ] as const)(
    "VIVO-1I17 (a, %s): deja inválidas las grabaciones del administrador y los vínculos",
    async (_caso, gancho) => {
      const { cliente, envoltorio } = preparar()
      const { result } = renderHook(gancho, { wrapper: envoltorio })
      expect(invalidas(cliente)).toEqual([false, false])
      await act(async () => {
        await result.current()
      })
      expect(invalidas(cliente)).toEqual([true, true])
    },
  )

  it.each([
    ["crear", useCrear],
    ["duplicar", useDuplicar],
  ] as const)("VIVO-1I17 (b, %s): no marca nada de en vivo", async (_caso, gancho) => {
    const { cliente, envoltorio } = preparar()
    const { result } = renderHook(gancho, { wrapper: envoltorio })
    await act(async () => {
      await result.current()
    })
    expect(invalidas(cliente)).toEqual([false, false])
  })

  it("VIVO-1I17 (c): con la de vínculos activa y retenida, archivar sale de la espera igual y la consulta en vuelo no se cancela", async () => {
    const { envoltorio } = preparar()
    const espera = retenida()
    let senal: AbortSignal | undefined
    const pedir = vi.fn(async ({ signal }: { signal: AbortSignal }) => {
      senal = signal
      await espera.promesa
      return { vinculos: [] }
    })
    const { result } = renderHook(
      () => ({
        vinculos: useQuery({ queryKey: CLAVE_VINCULOS, queryFn: pedir, staleTime: 0 }),
        archivar: useArchivarClase(CLASE_ID),
      }),
      { wrapper: envoltorio },
    )
    await waitFor(() => expect(pedir).toHaveBeenCalledTimes(1), ESPERA)
    await act(async () => {
      await result.current.archivar.mutateAsync()
    })
    await waitFor(() => expect(result.current.archivar.isPending).toBe(false), ESPERA)
    expect(result.current.vinculos.isFetching).toBe(true)
    expect(pedir).toHaveBeenCalledTimes(1)
    expect(senal?.aborted).toBe(false)
    espera.soltar(sinCuerpo())
    await waitFor(() => expect(result.current.vinculos.isFetching).toBe(false), ESPERA)
  })
})
