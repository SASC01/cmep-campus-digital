// Tester, ENVIVO-01h2, ronda 1. Ataque al foco al primer campo con error (B7 y su hermano) y al buscador
// de personas (N-02): varios errores a la vez en su orden, un rechazo del servidor seguido de uno local,
// VALIDACION que no es de un campo pintado, la red, y el foco tras corregir la búsqueda. Reloj fijo:
// lunes 30 de noviembre de 2026, 10:00. El arnés es una copia del de foco-de-errores-01h2.test.tsx.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import type { ReactNode } from "react"
import { MemoryRouter } from "react-router"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { establecerToken, limpiarToken } from "@/services/tokenAcceso"

import { FormularioSala } from "./components/formulario-sala"
import { FormularioSesion } from "./components/formulario-sesion"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

const ESPERA = { timeout: 5000 }
const SIN_INVITADOS = "Invita al menos a una clase o a una persona"
const TITULO_DE_SALA = "Escribe el título de la sala"
const TITULO_DE_SESION = "Escribe el título de la clase en vivo"
const S21 = "Escribe al menos 3 letras"
const MUY_LARGO = "La búsqueda no puede tener más de 120 caracteres"

const uuid = (prefijo: string, n: number) =>
  `${prefijo}-1c1f-4b8e-9a1e-${n.toString(16).padStart(12, "0")}`
const ID_CLASE = uuid("2a2b3c4d", 1)
const CLASE_ID = uuid("1a1b3c4d", 1)

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const errorJson = (estado: number, codigo: string, mensaje: string) =>
  respuestaJson(estado, { error: { codigo, mensaje } })

// El servidor doble: la lista de clases invitables (una clase), la búsqueda de personas (nadie) y cada
// escritura (POST o PUT) con la respuesta que fije el caso.
const servidor = {
  escritura: (() =>
    Promise.resolve(errorJson(500, "ERROR_INTERNO", "x"))) as () => Promise<Response>,
  llamadas: [] as { metodo: string; ruta: string }[],
}

beforeEach(() => {
  establecerToken("token-de-prueba")
  servidor.llamadas = []
  servidor.escritura = () => Promise.resolve(errorJson(500, "ERROR_INTERNO", "x"))
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>((entrada, init) => {
      const url = new URL(String(entrada), "http://x")
      const metodo = init?.method ?? "GET"
      servidor.llamadas.push({ metodo, ruta: url.pathname })
      if (metodo !== "GET") return servidor.escritura()
      if (url.pathname === "/api/admin/clases") {
        return Promise.resolve(
          respuestaJson(200, {
            clases: [
              {
                id: ID_CLASE,
                nombre: "Clase 1",
                maestros: [{ id: uuid("3a3b3c4d", 9), nombre: "Luis Pérez" }],
                alumnos: 3,
                creadoEn: "2026-01-01T00:00:00.000Z",
                archivadaEn: null,
              },
            ],
            total: 1,
            siguienteCursor: null,
          }),
        )
      }
      if (url.pathname === "/api/admin/usuarios") {
        return Promise.resolve(
          respuestaJson(200, {
            usuarios: [],
            siguienteCursor: null,
            siguienteCursorNombre: null,
          }),
        )
      }
      return Promise.resolve(errorJson(500, "ERROR_INTERNO", "no esperada"))
    }),
  )
})

afterEach(() => {
  cleanup()
  limpiarToken()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

const montar = (arbol: ReactNode) =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter>{arbol}</MemoryRouter>
    </QueryClientProvider>,
  )

const campo = (etiqueta: string) => screen.getByLabelText<HTMLInputElement>(etiqueta)
const escribir = (etiqueta: string, valor: string) =>
  fireEvent.change(campo(etiqueta), { target: { value: valor } })
const formulario = () => {
  const elemento = document.querySelector("form")
  if (elemento === null) throw new Error("Precondición: el formulario")
  return elemento
}
const tituloInvitados = () => screen.getByRole("heading", { level: 2, name: "Invitados" })
const describe_ = (elemento: HTMLElement) => {
  const id = elemento.getAttribute("aria-describedby")
  return id === null ? null : document.getElementById(id)
}
const casillaDeLaClase = () =>
  screen.findByRole<HTMLInputElement>("checkbox", { name: "Clase 1" }, ESPERA)
const alertas = () => within(formulario()).queryAllByRole("alert")

// VIVO-1H2-09: el foco nunca cae en <body> y el envío deja un solo mensaje (sin MensajeError ni aviso
// junto a los errores de campo).
const unSoloMensajeYFocoEnLaVista = () => {
  expect(document.activeElement).not.toBe(document.body)
  expect(alertas()).toHaveLength(0)
  expect(aviso.error).not.toHaveBeenCalled()
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ["Date"],
    shouldAdvanceTime: true,
    now: new Date(2026, 10, 30, 10, 0),
  })
})

afterEach(() => {
  vi.useRealTimers()
})

// ---------- Tester, ENVIVO-01h2, ronda 1 ----------

const S25 = "No pudimos guardar la sala. Inténtalo de nuevo."
const FECHA_FUTURA = "La fecha y hora deben ser futuras."

const errorDeCampoDe = (elemento: HTMLElement) => describe_(elemento)?.textContent ?? null
const erroresDeCampo = () =>
  Array.from(formulario().querySelectorAll<HTMLElement>('[id$="-error"]')).map(
    (elemento) => elemento.textContent,
  )

describe("ATQ-1H2-04 · «Nueva sala» con varios errores, corregidos uno a uno", () => {
  it("ATQ-1H2-04: el foco sigue el orden de los campos y cada envío deja solo sus errores de campo", async () => {
    montar(<FormularioSala />)
    const crear = screen.getByRole("button", { name: "Crear sala" })
    crear.focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Título de la sala")))
    expect(errorDeCampoDe(campo("Título de la sala"))).toBe(TITULO_DE_SALA)
    expect(campo("Fecha y hora")).toHaveAttribute("aria-invalid", "true")
    expect(errorDeCampoDe(tituloInvitados())).toBe(SIN_INVITADOS)
    unSoloMensajeYFocoEnLaVista()

    escribir("Título de la sala", "Junta")
    crear.focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Fecha y hora")))
    expect(campo("Título de la sala")).not.toHaveAttribute("aria-invalid", "true")
    unSoloMensajeYFocoEnLaVista()

    escribir("Fecha y hora", "2026-12-03T17:30")
    crear.focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(tituloInvitados()))
    expect(errorDeCampoDe(tituloInvitados())).toBe(SIN_INVITADOS)
    expect(erroresDeCampo()).toEqual([SIN_INVITADOS])
    unSoloMensajeYFocoEnLaVista()
    expect(servidor.llamadas.filter(({ metodo }) => metodo === "POST")).toHaveLength(0)
  })

  it("ATQ-1H2-04 (fecha pasada): el foco va a «Fecha y hora» con su error ligado", async () => {
    montar(<FormularioSala />)
    escribir("Título de la sala", "Junta")
    escribir("Fecha y hora", "2026-11-01T10:00")
    fireEvent.click(await casillaDeLaClase())
    const crear = screen.getByRole("button", { name: "Crear sala" })
    crear.focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Fecha y hora")))
    expect(errorDeCampoDe(campo("Fecha y hora"))).toBe(FECHA_FUTURA)
    unSoloMensajeYFocoEnLaVista()
  })
})

describe("ATQ-1H2-05 · un rechazo del servidor seguido de uno local", () => {
  it("ATQ-1H2-05: tras el MensajeError del 500, el envío con el título vacío deja solo su ErrorDeCampo y lleva el foco al título", async () => {
    montar(<FormularioSala />)
    escribir("Título de la sala", "Junta")
    escribir("Fecha y hora", "2026-12-03T17:30")
    fireEvent.click(await casillaDeLaClase())
    const crear = screen.getByRole("button", { name: "Crear sala" })
    crear.focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(alertas()).toHaveLength(1), ESPERA)
    expect(alertas()[0]?.textContent).toContain(S25)
    expect(document.activeElement).toBe(crear)
    escribir("Título de la sala", "   ")
    crear.focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Título de la sala")))
    expect(alertas()).toHaveLength(0)
    expect(erroresDeCampo()).toEqual([TITULO_DE_SALA])
    expect(aviso.error).not.toHaveBeenCalled()
  })
})

describe("ATQ-1H2-06 · VALIDACION del servidor que no es de un campo pintado", () => {
  it.each([
    ["prefijo con ruta", "invitados.claseIds.0: Elige una clase válida", "Elige una clase válida"],
    ["campo de otro modo", "version: La versión de la clase en vivo no es válida", "La versión"],
    ["campo que no se pinta", "cuerpo: No es válido", "No es válido"],
  ] as const)(
    "ATQ-1H2-06 (%s): un solo MensajeError, ningún ErrorDeCampo y el foco se queda en «Crear sala»",
    async (_nombre, mensaje, texto) => {
      servidor.escritura = () => Promise.resolve(errorJson(400, "VALIDACION", mensaje))
      montar(<FormularioSala />)
      escribir("Título de la sala", "Junta")
      escribir("Fecha y hora", "2026-12-03T17:30")
      fireEvent.click(await casillaDeLaClase())
      const crear = screen.getByRole("button", { name: "Crear sala" })
      crear.focus()
      fireEvent.submit(formulario())
      await waitFor(() => expect(alertas()).toHaveLength(1), ESPERA)
      expect(alertas()[0]?.textContent).toContain(texto)
      expect(erroresDeCampo()).toEqual([])
      expect(document.activeElement).toBe(crear)
      expect(aviso.error).not.toHaveBeenCalled()
    },
  )

  it("ATQ-1H2-06 (mensaje vacío con prefijo de un campo pintado): S-25 bajo el título y el foco al título", async () => {
    servidor.escritura = () => Promise.resolve(errorJson(400, "VALIDACION", "titulo: "))
    montar(<FormularioSala />)
    escribir("Título de la sala", "Junta")
    escribir("Fecha y hora", "2026-12-03T17:30")
    fireEvent.click(await casillaDeLaClase())
    const crear = screen.getByRole("button", { name: "Crear sala" })
    crear.focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Título de la sala")), ESPERA)
    expect(errorDeCampoDe(campo("Título de la sala"))).toBe(S25)
    unSoloMensajeYFocoEnLaVista()
  })
})

describe("ATQ-1H2-07 · el formulario de una clase en vivo: red y VALIDACION", () => {
  it("ATQ-1H2-07 (red): el MensajeError general no mueve el foco de «Programar»", async () => {
    servidor.escritura = () => Promise.reject(new TypeError("Failed to fetch"))
    montar(<FormularioSesion claseId={CLASE_ID} />)
    escribir("Título", "Repaso")
    escribir("Fecha y hora", "2026-12-03T17:30")
    const programar = screen.getByRole("button", { name: "Programar" })
    programar.focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(alertas()).toHaveLength(1), ESPERA)
    expect(document.activeElement).toBe(programar)
    expect(erroresDeCampo()).toEqual([])
  })

  it("ATQ-1H2-07 (VALIDACION de inicio con título vacío a la vez en local): el envío local manda y el foco va a «Título»", async () => {
    servidor.escritura = () =>
      Promise.resolve(errorJson(400, "VALIDACION", "inicio: La fecha debe ser futura"))
    montar(<FormularioSesion claseId={CLASE_ID} />)
    escribir("Título", "Repaso")
    escribir("Fecha y hora", "2026-12-03T17:30")
    const programar = screen.getByRole("button", { name: "Programar" })
    programar.focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Fecha y hora")), ESPERA)
    escribir("Título", "")
    programar.focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Título")))
    expect(erroresDeCampo()).toEqual([TITULO_DE_SESION])
    unSoloMensajeYFocoEnLaVista()
  })
})

describe("ATQ-1H2-08 · el buscador de personas: el foco tras corregir", () => {
  it("ATQ-1H2-08 (corto con el botón y corregido con Enter): el foco va al campo y, al buscar, el error se va", async () => {
    montar(<FormularioSala />)
    const buscador = campo("Buscar persona por nombre o correo")
    escribir("Buscar persona por nombre o correo", "An")
    const buscar = screen.getByRole("button", { name: "Buscar" })
    buscar.focus()
    fireEvent.click(buscar)
    await waitFor(() => expect(document.activeElement).toBe(buscador))
    expect(errorDeCampoDe(buscador)).toBe(S21)
    expect(buscador).toHaveAttribute("aria-invalid", "true")
    expect(servidor.llamadas.filter(({ ruta }) => ruta === "/api/admin/usuarios")).toHaveLength(0)
    escribir("Buscar persona por nombre o correo", "Ana")
    fireEvent.keyDown(buscador, { key: "Enter" })
    await waitFor(() =>
      expect(servidor.llamadas.filter(({ ruta }) => ruta === "/api/admin/usuarios")).toHaveLength(
        1,
      ),
    )
    expect(buscador).not.toHaveAttribute("aria-invalid")
    expect(screen.queryByText(S21)).toBeNull()
    expect(document.activeElement).toBe(buscador)
  })

  it("ATQ-1H2-08 (largo con Enter y corregido al escribir): el foco no se mueve y el tope desaparece al corregir", async () => {
    montar(<FormularioSala />)
    const buscador = campo("Buscar persona por nombre o correo")
    buscador.focus()
    escribir("Buscar persona por nombre o correo", "a".repeat(121))
    fireEvent.keyDown(buscador, { key: "Enter" })
    await waitFor(() => expect(errorDeCampoDe(buscador)).toBe(MUY_LARGO))
    expect(document.activeElement).toBe(buscador)
    escribir("Buscar persona por nombre o correo", "a".repeat(120))
    await waitFor(() => expect(buscador).not.toHaveAttribute("aria-invalid"))
    expect(screen.queryByText(MUY_LARGO)).toBeNull()
    expect(document.activeElement).toBe(buscador)
    expect(servidor.llamadas.filter(({ ruta }) => ruta === "/api/admin/usuarios")).toHaveLength(0)
  })
})
