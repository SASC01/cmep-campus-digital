import { render, screen, waitFor } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

// ENVIVO-01d2a (§E-01d2.1; DH-58 a). VIVO-1D2A-09: /inicio, la dirección neutral a la que vuelve quien
// sale del aula de una clase en vivo (el logoutURL), lleva a cada quien a su inicio. Con el router real
// (`rutas` de app/router) y el QueryClient de app/providers.tsx. La pestaña del aula se abrió sin
// opener: llega sin token en memoria, y la sesión se recupera con el refresco silencioso.

vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/inicio") }))
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
  Toaster: () => null,
}))

const ESPERA = { timeout: 5000 }

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })

const errorJson = (estado: number, codigo: string) =>
  respuestaJson(estado, { error: { codigo, mensaje: "mensaje del servidor" } })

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

// El resto de la aplicación (los inicios) puede pedir lo suyo: se responde 404 y la prueba solo mira
// a dónde llegó la persona.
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

const renderEn = async (entradas: string[]) => {
  const { rutas } = await import("./router")
  const { Providers } = await import("./providers")
  const router = createMemoryRouter(rutas, {
    initialEntries: entradas,
    initialIndex: entradas.length - 1,
  })
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  )
  return router
}

beforeAll(async () => {
  await import("./router")
}, 60_000)

beforeEach(() => {
  // Módulos nuevos: sin token en memoria y sin la restauración memoizada de una prueba anterior.
  vi.resetModules()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("VIVO-1D2A-09: /inicio lleva a cada quien a su inicio", () => {
  it.each([
    ["estudiante", "/estudiante"],
    ["maestro", "/maestro"],
    ["admin", "/admin"],
  ])(
    "VIVO-1D2A-09: sin token en memoria, el refresco silencioso recupera la sesión y el %s termina en %s",
    async (rol, destino) => {
      const fetchMock = stubFetch(conSesion(meDe({ rol })))
      const router = await renderEn(["/inicio"])
      await waitFor(() => expect(router.state.location.pathname).toBe(destino), ESPERA)
      expect(llamadasA(fetchMock, "/api/auth/refrescar")).toBe(1)
    },
  )

  it("VIVO-1D2A-09: con un token vencido en memoria, el primer /me responde 401, el refresco silencioso responde bien y la persona termina en su inicio", async () => {
    const { establecerToken } = await import("@/services/tokenAcceso")
    establecerToken("token-vencido")
    const fetchMock = stubFetch(conSesion(meDe({ rol: "maestro" })))
    const router = await renderEn(["/inicio"])
    await waitFor(() => expect(router.state.location.pathname).toBe("/maestro"), ESPERA)
    const primera = fetchMock.mock.calls[0]
    expect(String(primera?.[0])).toBe("/api/me")
    expect(llamadasA(fetchMock, "/api/auth/refrescar")).toBe(1)
  })

  it("VIVO-1D2A-09: el alumno restringido termina en /acceso-restringido", async () => {
    stubFetch(conSesion(meDe({ accesoRestringido: true })))
    const router = await renderEn(["/inicio"])
    await waitFor(() => expect(router.state.location.pathname).toBe("/acceso-restringido"), ESPERA)
  })

  it("VIVO-1D2A-09: con el cambio de contraseña pendiente, termina en /cambiar-contrasena", async () => {
    stubFetch((ruta) => {
      if (ruta === "/api/auth/refrescar") return respuestaJson(200, { tokenAcceso: "token-nuevo" })
      if (ruta === "/api/me") return errorJson(403, "CAMBIO_DE_CONTRASENA_REQUERIDO")
      return errorJson(404, "NO_ENCONTRADO")
    })
    const router = await renderEn(["/inicio"])
    await waitFor(() => expect(router.state.location.pathname).toBe("/cambiar-contrasena"), ESPERA)
  })

  it("VIVO-1D2A-09: sin sesión (el refresco falla), termina en /login sin pedir /me", async () => {
    const fetchMock = stubFetch((ruta) => {
      if (ruta === "/api/auth/refrescar") return errorJson(401, "NO_AUTENTICADO")
      return errorJson(404, "NO_ENCONTRADO")
    })
    const router = await renderEn(["/inicio"])
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"), ESPERA)
    expect(llamadasA(fetchMock, "/api/me")).toBe(0)
  })

  it("VIVO-1D2A-09: con /me en error (500), termina en /login", async () => {
    stubFetch((ruta) => {
      if (ruta === "/api/auth/refrescar") return respuestaJson(200, { tokenAcceso: "token-nuevo" })
      if (ruta === "/api/me") return errorJson(500, "ERROR_INTERNO")
      return errorJson(404, "NO_ENCONTRADO")
    })
    const router = await renderEn(["/inicio"])
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"), ESPERA)
  })

  it("VIVO-1D2A-09: la navegación es con replace: atrás no vuelve a /inicio", async () => {
    stubFetch(conSesion(meDe({})))
    const router = await renderEn(["/recuperar", "/inicio"])
    await waitFor(() => expect(router.state.location.pathname).toBe("/estudiante"), ESPERA)
    expect(router.state.historyAction).toBe("REPLACE")
    await router.navigate(-1)
    await waitFor(() => expect(router.state.location.pathname).toBe("/recuperar"), ESPERA)
  })

  it("VIVO-1D2A-09: mientras carga /me, muestra Cargando y se queda en /inicio", async () => {
    let soltar: (() => void) | undefined
    const espera = new Promise<void>((resolver) => {
      soltar = resolver
    })
    stubFetch(async (ruta, autorizacion) => {
      await espera
      return conSesion(meDe({}))(ruta, autorizacion)
    })
    const router = await renderEn(["/inicio"])
    expect(await screen.findByRole("status")).toHaveTextContent("Cargando…")
    expect(router.state.location.pathname).toBe("/inicio")
    soltar?.()
    await waitFor(() => expect(router.state.location.pathname).toBe("/estudiante"), ESPERA)
  })
})
