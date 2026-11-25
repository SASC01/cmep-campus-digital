import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, render, screen, within } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { establecerToken, limpiarToken } from "@/services/tokenAcceso"

import { ContenedorRol } from "./contenedor-rol"
import { DESTINOS_POR_ROL } from "./data"

const RUTA_DE: Record<"estudiante" | "maestro" | "admin", string> = {
  estudiante: "/estudiante",
  maestro: "/maestro",
  admin: "/admin",
}

// CLASES-02d (C-16): la barra del estudiante y del maestro consulta la lista de clases, así que el
// marco necesita un QueryClientProvider y un fetch que responda una lista vacía (la barra no pinta
// nada con ella; estos casos son del marco, no de la lista).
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
})

afterEach(() => {
  limpiarToken()
  vi.unstubAllGlobals()
})

const conConsultas = (arbol: ReactNode) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    {arbol}
  </QueryClientProvider>
)

function renderizar(rol: "estudiante" | "maestro" | "admin", cerrando = false) {
  return render(
    conConsultas(
      <MemoryRouter initialEntries={[RUTA_DE[rol]]}>
        <Routes>
          <Route
            path={RUTA_DE[rol]}
            element={
              <ContenedorRol
                rol={rol}
                nombre="Ana Torres"
                etiquetaRol="Estudiante"
                onCerrarSesion={vi.fn()}
                cerrando={cerrando}
              />
            }
          >
            <Route index element={<p>Contenido</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    ),
  )
}

describe("ContenedorRol", () => {
  it("con rol admin, la raíz tiene data-material y data-densidad", () => {
    const { container } = renderizar("admin")
    const raiz = container.firstElementChild
    expect(raiz).toHaveAttribute("data-material", "opaco")
    expect(raiz).toHaveAttribute("data-densidad", "densa")
  })

  it.each(["estudiante", "maestro"] as const)("con rol %s, ninguno de los dos", (rol) => {
    const { container } = renderizar(rol)
    const raiz = container.firstElementChild
    expect(raiz).not.toHaveAttribute("data-material")
    expect(raiz).not.toHaveAttribute("data-densidad")
  })

  it("con cerrando, 'Cerrar sesión' tiene aria-disabled, no está deshabilitado y conserva el foco", () => {
    renderizar("estudiante", true)
    const boton = screen.getByRole("button", { name: "Cerrar sesión" })
    expect(boton).toHaveAttribute("aria-disabled", "true")
    expect(boton).not.toBeDisabled()
  })

  it("un solo botón 'Cerrar sesión' y una sola navegación principal", () => {
    renderizar("estudiante")
    expect(screen.getAllByRole("button", { name: "Cerrar sesión" })).toHaveLength(1)
    expect(screen.getAllByRole("navigation", { name: "Navegación principal" })).toHaveLength(1)
  })

  it("en /estudiante, el enlace 'Inicio' apunta a /estudiante y tiene aria-current", () => {
    renderizar("estudiante")
    const enlace = screen.getByRole("link", { name: "Inicio" })
    expect(enlace).toHaveAttribute("href", "/estudiante")
    expect(enlace).toHaveAttribute("aria-current", "page")
  })

  // AUTH-03b: el admin gana "Maestros" (/admin/maestros); CLASES-02c (C-14, P-07 a), "Clases".
  // ADMIN-01f (§D-11, Enmienda 1; ADM-1F14): "Cuentas" pasa a "Inicio" (/admin) y entra "Usuarios".
  // ADMIN-01g (ADM-1G13): suman "Estado de pago" y "Movimientos"; orden final Inicio, Usuarios, Estado de
  // pago, Clases, Maestros, Movimientos.
  // ENVIVO-01h (§E8.2, lista cerrada): suma «En vivo» (/admin/en-vivo) al final.
  it("con rol admin, hay siete enlaces: 'Inicio' hacia /admin, 'Usuarios' hacia /admin/usuarios, 'Estado de pago' hacia /admin/estado-pago, 'Clases' hacia /admin/clases, 'Maestros' hacia /admin/maestros, 'Movimientos' hacia /admin/movimientos y 'En vivo' hacia /admin/en-vivo", () => {
    renderizar("admin")
    const inicio = screen.getByRole("link", { name: "Inicio" })
    expect(inicio).toHaveAttribute("href", "/admin")
    expect(inicio).toHaveAttribute("aria-current", "page")
    const usuarios = screen.getByRole("link", { name: "Usuarios" })
    expect(usuarios).toHaveAttribute("href", "/admin/usuarios")
    expect(usuarios).not.toHaveAttribute("aria-current")
    const maestros = screen.getByRole("link", { name: "Maestros" })
    expect(maestros).toHaveAttribute("href", "/admin/maestros")
    expect(maestros).not.toHaveAttribute("aria-current")
    const clases = screen.getByRole("link", { name: "Clases" })
    expect(clases).toHaveAttribute("href", "/admin/clases")
    expect(clases).not.toHaveAttribute("aria-current")
    const estadoPago = screen.getByRole("link", { name: "Estado de pago" })
    expect(estadoPago).toHaveAttribute("href", "/admin/estado-pago")
    expect(estadoPago).not.toHaveAttribute("aria-current")
    const movimientos = screen.getByRole("link", { name: "Movimientos" })
    expect(movimientos).toHaveAttribute("href", "/admin/movimientos")
    expect(movimientos).not.toHaveAttribute("aria-current")
    const enVivo = screen.getByRole("link", { name: "En vivo" })
    expect(enVivo).toHaveAttribute("href", "/admin/en-vivo")
    expect(enVivo).not.toHaveAttribute("aria-current")
    expect(
      within(screen.getByRole("navigation", { name: "Navegación principal" }))
        .getAllByRole("link")
        .map((enlace) => enlace.textContent),
    ).toEqual([
      "Inicio",
      "Usuarios",
      "Estado de pago",
      "Clases",
      "Maestros",
      "Movimientos",
      "En vivo",
    ])
  })

  // CLASES-02d, M-13 (PR-2D01, P-07 a): el administrador no tiene lista de clases en la barra.
  it("con rol admin no existe «Mis clases» en la barra y no se pide inscritas ni impartidas", async () => {
    renderizar("admin")
    await act(async () => {
      await new Promise((resolver) => setTimeout(resolver, 20))
    })

    expect(screen.queryByRole("list", { name: "Mis clases" })).toBeNull()
    expect(screen.queryByText("Mis clases")).toBeNull()
    expect(screen.queryByRole("status")).toBeNull()
    expect(screen.queryByRole("button", { name: /Reintentar/ })).toBeNull()
    const pedidas = vi.mocked(fetch).mock.calls.map(([entrada]) => String(entrada))
    expect(pedidas.filter((ruta) => ruta.startsWith("/api/clases/"))).toEqual([])
  })

  it("con rol estudiante o maestro, la barra pide su lista (contraste del caso del admin)", async () => {
    renderizar("estudiante")
    await act(async () => {
      await new Promise((resolver) => setTimeout(resolver, 20))
    })
    cleanup()
    renderizar("maestro")
    await act(async () => {
      await new Promise((resolver) => setTimeout(resolver, 20))
    })

    const pedidas = vi.mocked(fetch).mock.calls.map(([entrada]) => String(entrada))
    expect(pedidas).toContain("/api/clases/inscritas?limite=100")
    expect(pedidas).toContain("/api/clases/impartidas?limite=100")
  })

  it("el nombre y la etiqueta del rol aparecen una vez cada uno como texto", () => {
    renderizar("estudiante")
    expect(screen.getAllByText("Ana Torres")).toHaveLength(1)
    expect(screen.getAllByText("Estudiante")).toHaveLength(1)
  })

  it("un banner (barra superior) y un contentinfo (pie), los dos dentro de la raíz con data-rol", () => {
    const { container } = renderizar("estudiante")
    const raiz = container.firstElementChild as HTMLElement
    const banner = screen.getByRole("banner")
    const pie = screen.getByRole("contentinfo")
    expect(raiz).toHaveAttribute("data-rol", "estudiante")
    expect(raiz.contains(banner)).toBe(true)
    expect(raiz.contains(pie)).toBe(true)
  })

  it("ningún ancestro de la navegación, hasta document.body, tiene una clase que empiece por vidrio", () => {
    renderizar("estudiante")
    const nav = screen.getByRole("navigation", { name: "Navegación principal" })
    let elemento: HTMLElement | null = nav.parentElement
    while (elemento && elemento !== document.body) {
      const clases = elemento.className.split(/\s+/)
      expect(clases.some((clase) => clase.startsWith("vidrio"))).toBe(false)
      elemento = elemento.parentElement
    }
  })
})

// CLASES-02c (PR-2C11, Enmienda 1, M-04): cada destino declara su coincidencia. "Clases" queda activo
// en todas sus subrutas; "Cuentas" y "Maestros", solo en su ruta exacta. ADMIN-01f (ADM-1F14): "Cuentas"
// pasa a "Inicio" (solo en /admin) y "Usuarios" queda activo en la tabla y en la ficha de una cuenta.
// ADMIN-01g (ADM-1G08, ADM-1G13; E-06): "/admin/" con la barra final deja activo "Inicio"; "Estado de pago"
// y "Movimientos" son exactos.
describe("destinos del administrador y su coincidencia", () => {
  const CLASE_ID = "2a2b3c4d-1c1f-4b8e-9a1e-0f2a3b4c5d01"

  const renderizarAdminEn = (ruta: string) =>
    render(
      conConsultas(
        <MemoryRouter initialEntries={[ruta]}>
          <Routes>
            <Route
              path="/admin"
              element={
                <ContenedorRol
                  rol="admin"
                  nombre="Ana Torres"
                  etiquetaRol="Administrador"
                  onCerrarSesion={vi.fn()}
                  cerrando={false}
                />
              }
            >
              <Route index element={<p>Contenido</p>} />
              <Route path="*" element={<p>Contenido</p>} />
            </Route>
          </Routes>
        </MemoryRouter>,
      ),
    )

  const activos = () =>
    within(screen.getByRole("navigation", { name: "Navegación principal" }))
      .getAllByRole("link")
      .filter((enlace) => enlace.getAttribute("aria-current") === "page")
      .map((enlace) => enlace.textContent)

  it.each([
    ["/admin", ["Inicio"]],
    ["/admin/", ["Inicio"]],
    ["/admin/usuarios", ["Usuarios"]],
    [`/admin/usuarios/${CLASE_ID}`, ["Usuarios"]],
    ["/admin/maestros", ["Maestros"]],
    ["/admin/estado-pago", ["Estado de pago"]],
    ["/admin/movimientos", ["Movimientos"]],
    ["/admin/clases", ["Clases"]],
    ["/admin/clases/nueva", ["Clases"]],
    [`/admin/clases/${CLASE_ID}`, ["Clases"]],
    [`/admin/clases/${CLASE_ID}/maestros`, ["Clases"]],
    [`/admin/clases/${CLASE_ID}/editar`, ["Clases"]],
  ])("en %s solo queda activo %j", (ruta, esperados) => {
    renderizarAdminEn(ruta)
    expect(activos()).toEqual(esperados)
  })

  // ENVIVO-01h (§E8.2, lista cerrada): «En vivo» también es de prefijo (sus salas).
  it("todo destino de DESTINOS_POR_ROL declara su coincidencia, y solo «Usuarios», «Clases» y «En vivo» son de prefijo", () => {
    const todos = Object.values(DESTINOS_POR_ROL).flat()
    for (const destino of todos) {
      expect(["exacta", "prefijo"], destino.etiqueta).toContain(destino.coincidencia)
    }
    expect(todos.filter((d) => d.coincidencia === "prefijo").map((d) => d.etiqueta)).toEqual([
      "Usuarios",
      "Clases",
      "En vivo",
    ])
  })
})
