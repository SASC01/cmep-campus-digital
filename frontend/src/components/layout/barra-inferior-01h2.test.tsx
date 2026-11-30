// ENVIVO-01h2 (§E9.1, A1 y M-01): la barra inferior del administrador desplaza su lista de destinos en
// horizontal y deja entero a la vista el destino activo; la del alumno y la del maestro no cambian.
// jsdom no mide: las medidas de la lista y de sus enlaces se fijan (las de §E9.1, después del remedio).
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { desplazamientoParaVer as deClases } from "@/features/clases/lib"
import { desplazamientoParaVer as deLib } from "@/lib/desplazamiento-horizontal"
import { establecerToken, limpiarToken } from "@/services/tokenAcceso"

import { ContenedorRol } from "./contenedor-rol"

type Rol = "estudiante" | "maestro" | "admin"

const RAIZ: Record<Rol, string> = {
  estudiante: "/estudiante",
  maestro: "/maestro",
  admin: "/admin",
}

// La clase de la nav de hoy (barra-navegacion.tsx), literal: no cambia en ningún rol (M-01).
const CLASE_DE_LA_NAV =
  "vidrio fixed inset-x-4 bottom-4 z-10 flex h-16 items-center justify-center gap-3 rounded-panel px-2 md:sticky md:inset-x-auto md:top-6 md:bottom-auto md:h-[calc(100svh-3rem)] md:w-24 md:flex-col md:justify-start md:px-3 md:pt-5"
const CLASE_DE_LA_LISTA_DE_HOY = "flex gap-3 md:flex-col"
const ANILLO_POR_DENTRO = "focus-visible:-outline-offset-2"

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

describe("VIVO-1H2-01 · el destino activo a la vista en la barra del administrador", () => {
  it("VIVO-1H2-01: en «En vivo» la lista queda en 266; al pasar a «Usuarios», en 84; la página y la nav no se desplazan", async () => {
    const desplazarPagina = vi.fn()
    vi.stubGlobal("scrollTo", desplazarPagina)
    const router = montar("admin", "/admin/en-vivo")
    const lista = laLista()
    expect(losDestinos()).toHaveLength(7)
    await waitFor(() => expect(lista.scrollLeft).toBe(266))
    const enVivo = within(lista).getByRole("link", { name: "En vivo" })
    expect(enVivo).toHaveAttribute("aria-current", "page")
    expect(enVivo.offsetLeft).toBeGreaterThanOrEqual(lista.scrollLeft)
    expect(enVivo.offsetLeft + enVivo.offsetWidth).toBeLessThanOrEqual(
      lista.scrollLeft + lista.clientWidth,
    )
    await act(() => router.navigate("/admin/usuarios"))
    await waitFor(() => expect(laLista().scrollLeft).toBe(84))
    expect(desplazarPagina).not.toHaveBeenCalled()
    expect(laBarra().scrollLeft).toBe(0)
  })

  it("VIVO-1H2-01 (Inicio): al entrar en «Inicio», la lista queda en 0", async () => {
    const router = montar("admin", "/admin/en-vivo")
    await waitFor(() => expect(laLista().scrollLeft).toBe(266))
    await act(() => router.navigate("/admin"))
    await waitFor(() => expect(laLista().scrollLeft).toBe(0))
    expect(within(laLista()).getByRole("link", { name: "Inicio" })).toHaveAttribute(
      "aria-current",
      "page",
    )
  })
})

describe("VIVO-1H2-02 · sin desborde, el scrollLeft no se toca", () => {
  it("VIVO-1H2-02 (admin): con el contenido igual al ancho de la lista, el scrollLeft no se toca", async () => {
    medidas.contenido = 310
    const router = montar("admin", "/admin/en-vivo")
    laLista().scrollLeft = 17
    await act(() => router.navigate("/admin/usuarios"))
    await act(() => router.navigate("/admin/en-vivo"))
    expect(laLista().scrollLeft).toBe(17)
  })

  it.each(["estudiante", "maestro"] as const)(
    "VIVO-1H2-02 (%s): un destino, el scrollLeft no se toca",
    async (rol) => {
      medidas.contenido = 72
      medidas.lista = 72
      montar(rol, RAIZ[rol])
      await waitFor(() => expect(losDestinos()).toHaveLength(1))
      expect(laLista().scrollLeft).toBe(0)
      expect(laBarra().scrollLeft).toBe(0)
    },
  )
})

describe("VIVO-1H2-03 · las clases de la barra (M-01)", () => {
  it.each(["estudiante", "maestro", "admin"] as const)(
    "VIVO-1H2-03 (%s): la clase completa de la nav es la de hoy",
    (rol) => {
      montar(rol, RAIZ[rol])
      expect(laBarra().className).toBe(CLASE_DE_LA_NAV)
    },
  )

  it.each(["estudiante", "maestro"] as const)(
    "VIVO-1H2-03 (%s): la lista de destinos conserva su clase y sus enlaces no llevan el anillo por dentro",
    (rol) => {
      montar(rol, RAIZ[rol])
      expect(laLista().className).toBe(CLASE_DE_LA_LISTA_DE_HOY)
      for (const enlace of losDestinos()) expect(enlace).not.toHaveClass(ANILLO_POR_DENTRO)
    },
  )

  it("VIVO-1H2-03 (admin): la lista de destinos desplaza en horizontal, posicionada y sin sombra de vidrio; sus enlaces llevan el anillo por dentro", () => {
    montar("admin", "/admin")
    expect(laLista()).toHaveClass(
      "flex",
      "gap-3",
      "md:flex-col",
      "relative",
      "min-w-0",
      "sin-sombra-de-vidrio",
      "max-md:overflow-x-auto",
    )
    expect(losDestinos()).toHaveLength(7)
    for (const enlace of losDestinos()) expect(enlace).toHaveClass(ANILLO_POR_DENTRO)
  })
})

const fuentes = import.meta.glob<string>("/src/**/*.{ts,tsx}", {
  query: "?raw",
  import: "default",
  eager: true,
})

describe("VIVO-1H2-04 · desplazamientoParaVer sube a lib/", () => {
  it("VIVO-1H2-04: la de @/lib/desplazamiento-horizontal y la de features/clases/lib son la misma función, definida una sola vez en src/", () => {
    expect(deClases).toBe(deLib)
    const definiciones = Object.entries(fuentes)
      .filter(([ruta]) => !/\.test\.tsx?$/.test(ruta))
      .filter(([, texto]) => /export\s+(const|function)\s+desplazamientoParaVer\b/.test(texto))
      .map(([ruta]) => ruta)
    expect(definiciones).toEqual(["/src/lib/desplazamiento-horizontal.ts"])
  })
})
