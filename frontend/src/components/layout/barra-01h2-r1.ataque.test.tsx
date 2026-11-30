// Tester, ENVIVO-01h2, ronda 1. Ataque a la barra inferior del administrador (§E9.1, M-01): una
// navegación completa, atrás y adelante, una carga directa, una ruta sin destino activo, y alumno y
// maestro intactos. jsdom no mide: las medidas se fijan como en barra-inferior-01h2.test.tsx, de cuyo
// arnés esto es una copia.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { establecerToken, limpiarToken } from "@/services/tokenAcceso"

import { ContenedorRol } from "./contenedor-rol"

type Rol = "estudiante" | "maestro" | "admin"

const RAIZ: Record<Rol, string> = {
  estudiante: "/estudiante",
  maestro: "/maestro",
  admin: "/admin",
}

const CLASE_DE_LA_LISTA_DE_HOY = "flex gap-3 md:flex-col"

// La lista de destinos: 310 px por dentro; su contenido, siete enlaces de 72 px cada 84 px (576 px).
const medidas = { lista: 310, contenido: 576 }

const esLaListaDeDestinos = (elemento: HTMLElement) =>
  elemento.tagName === "UL" && elemento.parentElement?.tagName === "NAV"

const indiceDelDestino = (elemento: HTMLElement): number => {
  if (elemento.tagName !== "A") return -1
  const fila = elemento.parentElement
  const lista = fila?.parentElement
  if (fila === null || lista === null || lista === undefined) return -1
  if (!esLaListaDeDestinos(lista)) return -1
  return Array.from(lista.children).indexOf(fila)
}

beforeEach(() => {
  establecerToken("token-de-prueba")
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>(() =>
      Promise.resolve(
        new Response(JSON.stringify({ clases: [], total: 0, siguienteCursor: null }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    ),
  )
  medidas.lista = 310
  medidas.contenido = 576
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return esLaListaDeDestinos(this) ? medidas.lista : 0
  })
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return esLaListaDeDestinos(this) ? medidas.contenido : 0
  })
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    const i = indiceDelDestino(this)
    return i < 0 ? 0 : i * 84
  })
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return indiceDelDestino(this) < 0 ? 0 : 72
  })
})

afterEach(() => {
  cleanup()
  limpiarToken()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const montar = (rol: Rol, ruta: string) => {
  const router = createMemoryRouter(
    [
      {
        path: RAIZ[rol],
        element: (
          <ContenedorRol
            rol={rol}
            nombre="Ana Torres"
            etiquetaRol="Rol"
            onCerrarSesion={vi.fn()}
            cerrando={false}
          />
        ),
        children: [
          { index: true, element: <p>Contenido</p> },
          { path: "*", element: <p>Contenido</p> },
        ],
      },
    ],
    { initialEntries: [ruta] },
  )
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return router
}

const laBarra = () => screen.getByRole("navigation", { name: "Navegación principal" })
const laLista = () => {
  const lista = within(laBarra()).getAllByRole("list")[0]
  if (lista === undefined) throw new Error("Precondición: la lista de destinos")
  return lista
}
const losDestinos = () => within(laLista()).getAllByRole("link")

// ---------- Tester, ENVIVO-01h2, ronda 1 ----------

const elDestino = (nombre: string) => within(laLista()).getByRole("link", { name: nombre })
const cerrarSesion = () => screen.getByRole("button", { name: "Cerrar sesión" })

describe("ATQ-1H2-01 · la barra del administrador a lo largo de una navegación", () => {
  // Medidas de §E9.1: la lista mide 310 por dentro y 576 de contenido; cada destino, 72 cada 84.
  // Movimientos va de 420 a 492, En vivo de 504 a 576, Inicio de 0 a 72.
  it("ATQ-1H2-01: cada paso deja el activo a la vista sin mover la página, la nav ni el foco", async () => {
    const desplazarPagina = vi.fn()
    vi.stubGlobal("scrollTo", desplazarPagina)
    const router = montar("admin", "/admin")
    await waitFor(() => expect(elDestino("Inicio")).toHaveAttribute("aria-current", "page"))
    expect(laLista().scrollLeft).toBe(0)
    cerrarSesion().focus()
    const conElFoco = document.activeElement

    await act(() => router.navigate("/admin/movimientos"))
    await waitFor(() => expect(laLista().scrollLeft).toBe(182))

    await act(() => router.navigate("/admin/en-vivo/salas/nueva"))
    await waitFor(() => expect(laLista().scrollLeft).toBe(266))
    expect(elDestino("En vivo")).toHaveAttribute("aria-current", "page")

    // Atrás: «Movimientos» ya está entero a la vista con 266; no se toca.
    await act(() => router.navigate(-1))
    await waitFor(() => expect(elDestino("Movimientos")).toHaveAttribute("aria-current", "page"))
    expect(laLista().scrollLeft).toBe(266)

    await act(() => router.navigate(-1))
    await waitFor(() => expect(laLista().scrollLeft).toBe(0))

    // Adelante: «Movimientos» desde 0 pide 492 − 310 = 182.
    await act(() => router.navigate(1))
    await waitFor(() => expect(laLista().scrollLeft).toBe(182))

    expect(desplazarPagina).not.toHaveBeenCalled()
    expect(laBarra().scrollLeft).toBe(0)
    expect(document.activeElement).toBe(conElFoco)
  })

  it("ATQ-1H2-01 (carga directa en una subruta): «En vivo» activo y a la vista", async () => {
    montar("admin", "/admin/en-vivo/salas/6a6b3c4d-1c1f-4b8e-9a1e-000000000001")
    await waitFor(() => expect(laLista().scrollLeft).toBe(266))
    expect(elDestino("En vivo")).toHaveAttribute("aria-current", "page")
  })
})

describe("ATQ-1H2-02 · una ruta del administrador sin destino activo", () => {
  it("ATQ-1H2-02: ningún destino activo; el scrollLeft se queda donde estaba y nada falla", async () => {
    const router = montar("admin", "/admin/en-vivo")
    await waitFor(() => expect(laLista().scrollLeft).toBe(266))
    await act(() => router.navigate("/admin/una-ruta-sin-destino"))
    await waitFor(() =>
      expect(
        losDestinos().filter((enlace) => enlace.getAttribute("aria-current") === "page"),
      ).toHaveLength(0),
    )
    expect(laLista().scrollLeft).toBe(266)
    expect(screen.getByText("Contenido")).toBeInTheDocument()
  })
})

describe("ATQ-1H2-03 · alumno y maestro: la lista no se desplaza aunque cambie la ruta", () => {
  it.each(["estudiante", "maestro"] as const)(
    "ATQ-1H2-03 (%s): con un destino que cabe, ningún cambio de ruta toca el scrollLeft",
    async (rol) => {
      medidas.contenido = 72
      medidas.lista = 72
      const router = montar(rol, RAIZ[rol])
      await waitFor(() => expect(losDestinos()).toHaveLength(1))
      laLista().scrollLeft = 5
      await act(() => router.navigate(`${RAIZ[rol]}/clases/2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01`))
      await act(() => router.navigate(RAIZ[rol]))
      expect(laLista().scrollLeft).toBe(5)
      expect(laLista().className).toBe(CLASE_DE_LA_LISTA_DE_HOY)
    },
  )
})
