import { render, waitFor } from "@testing-library/react"
import { StrictMode } from "react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

// ENVIVO-01d2a, ronda 1 del tester (§E-01d2.1; DH-58 a; punto 6 del manager). /inicio con el router
// real (`rutas` de app/router) y el QueryClient de app/providers.tsx: dos montajes seguidos
// (StrictMode) piden un solo /refrescar; con la red caída la persona llega a /login sin ningún texto
// del servidor; /inicio/algo no es /inicio; y atrás y adelante no vuelven a /inicio.

vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/inicio") }))
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
  Toaster: () => null,
}))

const ESPERA = { timeout: 5000 }
const TEXTO_DEL_SERVIDOR = "texto-del-servidor-centinela-1d2a"

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })

const errorJson = (estado: number, codigo: string) =>
  respuestaJson(estado, { error: { codigo, mensaje: TEXTO_DEL_SERVIDOR } })

const meDe = (extra: Record<string, unknown>) => ({
  id: "5a5d7a3e-1c1f-4b8e-9a1e-0f2a3b4c5d6e",
  nombre: "Ana López",
  email: "ana@ejemplo.mx",
  rol: "estudiante",
  debeCambiarContrasena: false,
  accesoRestringido: false,
  ...extra,
})

type Manejador = (ruta: string, autorizacion: string | null) => Response | Promise<Response>

const stubFetch = (manejador: Manejador) => {
  const fetchMock = vi.fn<typeof fetch>((entrada, init) =>
    Promise.resolve(manejador(String(entrada), new Headers(init?.headers).get("Authorization"))),
  )
  vi.stubGlobal("fetch", fetchMock)
  return fetchMock
}

const llamadasA = (fetchMock: ReturnType<typeof stubFetch>, ruta: string) =>
  fetchMock.mock.calls.filter(([entrada]) => String(entrada) === ruta).length

const conSesion =
  (me: Record<string, unknown>): Manejador =>
  (ruta, autorizacion) => {
    if (ruta === "/api/auth/refrescar") return respuestaJson(200, { tokenAcceso: "token-nuevo" })
    if (ruta === "/api/me") {
      if (autorizacion !== "Bearer token-nuevo") return errorJson(401, "NO_AUTENTICADO")
      return respuestaJson(200, me)
    }
    return errorJson(404, "NO_ENCONTRADO")
  }

const renderEn = async (entradas: string[], estricto = false) => {
  const { rutas } = await import("./router")
  const { Providers } = await import("./providers")
  const router = createMemoryRouter(rutas, {
    initialEntries: entradas,
    initialIndex: entradas.length - 1,
  })
  const arbol = (
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  )
  render(estricto ? <StrictMode>{arbol}</StrictMode> : arbol)
  return router
}

beforeAll(async () => {
  await import("./router")
}, 60_000)

beforeEach(() => {
  vi.resetModules()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("ATQ-1D2A-09: /inicio en StrictMode", () => {
  it("ATQ-1D2A-09: dos montajes seguidos piden un solo /refrescar y un solo /me, y el maestro termina en /maestro", async () => {
    const fetchMock = stubFetch(conSesion(meDe({ rol: "maestro" })))
    const router = await renderEn(["/inicio"], true)
    await waitFor(() => expect(router.state.location.pathname).toBe("/maestro"), ESPERA)
    expect(llamadasA(fetchMock, "/api/auth/refrescar")).toBe(1)
    expect(llamadasA(fetchMock, "/api/me")).toBe(1)
  })
})

describe("ATQ-1D2A-10: /inicio con la red caída", () => {
  it("ATQ-1D2A-10a: si el refresco no llega (la red cae), la persona termina en /login y ningún texto del servidor ni del error aparece", async () => {
    const fetchMock = vi.fn<typeof fetch>(() => Promise.reject(new TypeError("Failed to fetch")))
    vi.stubGlobal("fetch", fetchMock)
    const router = await renderEn(["/inicio"])
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"), ESPERA)
    expect(document.body.textContent).not.toContain("Failed to fetch")
    expect(llamadasA(fetchMock, "/api/auth/refrescar")).toBeGreaterThanOrEqual(1)
  })

  it("ATQ-1D2A-10b: con el refresco bien y /me en 503 con un texto del servidor, la persona termina en /login y el texto no aparece", async () => {
    stubFetch((ruta) => {
      if (ruta === "/api/auth/refrescar") return respuestaJson(200, { tokenAcceso: "token-nuevo" })
      if (ruta === "/api/me") return errorJson(503, "SERVICIO_OCUPADO")
      return errorJson(404, "NO_ENCONTRADO")
    })
    const router = await renderEn(["/inicio"])
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"), ESPERA)
    expect(document.body.textContent).not.toContain(TEXTO_DEL_SERVIDOR)
  })
})

describe("ATQ-1D2A-11: rutas vecinas e historial", () => {
  it("ATQ-1D2A-11a: /inicio/algo no es /inicio: cae en la ruta comodín (/login) sin pedir /me", async () => {
    const fetchMock = stubFetch(conSesion(meDe({})))
    const router = await renderEn(["/inicio/algo"])
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"), ESPERA)
    expect(llamadasA(fetchMock, "/api/me")).toBe(0)
  })

  it("ATQ-1D2A-11b: el administrador llega a /admin; atrás vuelve a la página anterior y adelante a /admin, nunca a /inicio", async () => {
    stubFetch(conSesion(meDe({ rol: "admin" })))
    const router = await renderEn(["/recuperar", "/inicio"])
    await waitFor(() => expect(router.state.location.pathname).toBe("/admin"), ESPERA)
    await router.navigate(-1)
    await waitFor(() => expect(router.state.location.pathname).toBe("/recuperar"), ESPERA)
    await router.navigate(1)
    await waitFor(() => expect(router.state.location.pathname).toBe("/admin"), ESPERA)
  })
})
