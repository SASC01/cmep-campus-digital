// ENVIVO-01h2 (§E9.4, B7 y N-02): el foco al primer campo con error en «Nueva sala», «Editar sala» y el
// formulario de una clase en vivo (su hermano); el error de «Invitados» ligado a su título; el buscador
// de personas que la revisión local rechaza lleva el foco al campo con su error ligado.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import type { ReactNode } from "react"
import { MemoryRouter } from "react-router"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { establecerToken, limpiarToken } from "@/services/tokenAcceso"

import { FormularioSala } from "./components/formulario-sala"
import { FormularioSesion } from "./components/formulario-sesion"
import type { Sala, SesionEnVivo } from "./types"

const aviso = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))
vi.mock("sonner", () => ({ toast: aviso, Toaster: () => null }))
vi.mock("@/services/navegacion", () => ({ irA: vi.fn(), rutaActual: vi.fn(() => "/") }))

const ESPERA = { timeout: 5000 }
const FUTURA = "2030-01-10T10:00"
const PASADA = "2020-01-10T10:00"
const SIN_INVITADOS = "Invita al menos a una clase o a una persona"
const TITULO_DE_SALA = "Escribe el título de la sala"
const TITULO_DE_SESION = "Escribe el título de la clase en vivo"
const S21 = "Escribe al menos 3 letras"
const MUY_LARGO = "La búsqueda no puede tener más de 120 caracteres"

const uuid = (prefijo: string, n: number) =>
  `${prefijo}-1c1f-4b8e-9a1e-${n.toString(16).padStart(12, "0")}`
const ID_CLASE = uuid("2a2b3c4d", 1)
const ID_SALA = uuid("6a6b3c4d", 1)
const ID_SESION = uuid("7a7b3c4d", 1)
const CLASE_ID = uuid("1a1b3c4d", 1)

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "Content-Type": "application/json" },
  })
const errorJson = (estado: number, codigo: string, mensaje: string) =>
  respuestaJson(estado, { error: { codigo, mensaje } })

const retenida = () => {
  let soltar: (respuesta: Response) => void = () => undefined
  const promesa = new Promise<Response>((resolver) => {
    soltar = resolver
  })
  return { promesa, soltar: (respuesta: Response) => soltar(respuesta) }
}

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

const SALA: Sala = {
  id: ID_SALA,
  titulo: "Sala 1",
  inicio: "2030-01-10T16:00:00.000Z",
  duracionMinutos: 60,
  abierta: false,
  puedeGestionar: true,
  puedeIniciar: true,
  version: 0,
  invitados: { clases: [{ id: ID_CLASE, nombre: "Clase 1" }], personas: [] },
}

const SESION: SesionEnVivo = {
  id: ID_SESION,
  titulo: "Repaso",
  inicio: "2030-01-10T16:00:00.000Z",
  duracionMinutos: 60,
  abierta: false,
  puedeGestionar: true,
  puedeIniciar: true,
  version: 0,
}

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

describe("VIVO-1H2-05 · «Nueva sala» lleva el foco al primer campo con error", () => {
  it("VIVO-1H2-05 (Crear sala): sin invitados, el foco va al h2 «Invitados», que nombra su error", async () => {
    montar(<FormularioSala />)
    escribir("Título de la sala", "Sala nueva")
    escribir("Fecha y hora", FUTURA)
    screen.getByRole("button", { name: "Crear sala" }).focus()
    fireEvent.submit(formulario())
    const titulo = tituloInvitados()
    await waitFor(() => expect(document.activeElement).toBe(titulo))
    expect(titulo).toHaveAttribute("tabindex", "-1")
    expect(describe_(titulo)).toHaveTextContent(SIN_INVITADOS)
    expect(servidor.llamadas.filter((l) => l.metodo !== "GET")).toHaveLength(0)
    unSoloMensajeYFocoEnLaVista()
  })

  it("VIVO-1H2-05 (Crear sala): con el título vacío además, el foco va a «Título de la sala»", async () => {
    montar(<FormularioSala />)
    escribir("Fecha y hora", FUTURA)
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Título de la sala")))
    expect(describe_(campo("Título de la sala"))).toHaveTextContent(TITULO_DE_SALA)
    expect(describe_(tituloInvitados())).toHaveTextContent(SIN_INVITADOS)
    unSoloMensajeYFocoEnLaVista()
  })

  it("VIVO-1H2-05 (Iniciar ahora): sin invitados, el foco va al h2 «Invitados»; con el título vacío, a «Título de la sala»", async () => {
    const abrir = vi.fn()
    vi.stubGlobal("open", abrir)
    montar(<FormularioSala />)
    escribir("Título de la sala", "Sala nueva")
    const iniciar = screen.getByRole("button", { name: "Iniciar ahora" })
    iniciar.focus()
    fireEvent.click(iniciar)
    await waitFor(() => expect(document.activeElement).toBe(tituloInvitados()))
    escribir("Título de la sala", "")
    iniciar.focus()
    fireEvent.click(iniciar)
    await waitFor(() => expect(document.activeElement).toBe(campo("Título de la sala")))
    expect(abrir).not.toHaveBeenCalled()
    unSoloMensajeYFocoEnLaVista()
  })

  it("VIVO-1H2-05 (sin error): el h2 «Invitados» no nombra ningún error", async () => {
    montar(<FormularioSala />)
    await casillaDeLaClase()
    expect(tituloInvitados()).not.toHaveAttribute("aria-describedby")
  })
})

describe("VIVO-1H2-06 · «Editar sala» lleva el foco al primer campo con error", () => {
  it("VIVO-1H2-06: sin invitados, el foco va a «Invitados»; al corregir y volver a enviar, el aria-describedby desaparece con el error", async () => {
    const pendiente = retenida()
    servidor.escritura = () => pendiente.promesa
    montar(<FormularioSala sala={SALA} alPedirDeNuevoLaSala={vi.fn()} />)
    // La invitada se pinta aparte hasta que llega la lista de clases; después, en la lista.
    await waitFor(() =>
      expect(servidor.llamadas.some((l) => l.ruta === "/api/admin/clases")).toBe(true),
    )
    await act(() => new Promise((resolver) => setTimeout(resolver, 50)))
    const casilla = await casillaDeLaClase()
    expect(casilla.checked).toBe(true)
    fireEvent.click(casilla)
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(tituloInvitados()))
    expect(describe_(tituloInvitados())).toHaveTextContent(SIN_INVITADOS)
    unSoloMensajeYFocoEnLaVista()
    fireEvent.click(await casillaDeLaClase())
    fireEvent.submit(formulario())
    await waitFor(() => expect(tituloInvitados()).not.toHaveAttribute("aria-describedby"))
    expect(screen.queryByText(SIN_INVITADOS)).toBeNull()
    await waitFor(() => expect(servidor.llamadas.filter((l) => l.metodo === "PUT")).toHaveLength(1))
  })

  it("VIVO-1H2-06 (título): con el título vacío, el foco va a «Título de la sala»", async () => {
    montar(<FormularioSala sala={SALA} alPedirDeNuevoLaSala={vi.fn()} />)
    escribir("Título de la sala", " ")
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Título de la sala")))
    unSoloMensajeYFocoEnLaVista()
  })
})

describe("VIVO-1H2-07 · un VALIDACION del servidor de un campo pintado lleva el foco a ese campo", () => {
  it.each([
    ["titulo", "titulo: No es válido", () => campo("Título de la sala")],
    ["inicio", "inicio: No es válida", () => campo("Fecha y hora")],
    ["duracionMinutos", "duracionMinutos: No es válida", () => campo("Duración")],
    ["invitados", "invitados: No son válidos", () => tituloInvitados()],
  ] as const)(
    "VIVO-1H2-07 (Guardar cambios, %s): el foco va a su campo, que nombra su error",
    async (_n, mensaje, destino) => {
      servidor.escritura = () => Promise.resolve(errorJson(400, "VALIDACION", mensaje))
      montar(<FormularioSala sala={SALA} alPedirDeNuevoLaSala={vi.fn()} />)
      await casillaDeLaClase()
      screen.getByRole("button", { name: "Guardar cambios" }).focus()
      fireEvent.submit(formulario())
      await waitFor(() => expect(document.activeElement).toBe(destino()), ESPERA)
      expect(describe_(destino())).not.toBeNull()
      unSoloMensajeYFocoEnLaVista()
    },
  )

  it("VIVO-1H2-07 (Crear sala, titulo): el foco va a «Título de la sala»", async () => {
    servidor.escritura = () => Promise.resolve(errorJson(400, "VALIDACION", "titulo: No es válido"))
    montar(<FormularioSala />)
    escribir("Título de la sala", "Sala nueva")
    escribir("Fecha y hora", FUTURA)
    fireEvent.click(await casillaDeLaClase())
    screen.getByRole("button", { name: "Crear sala" }).focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Título de la sala")), ESPERA)
    unSoloMensajeYFocoEnLaVista()
  })

  it("VIVO-1H2-07 (general): un VALIDACION de un campo que no se pinta da su MensajeError y no mueve el foco", async () => {
    servidor.escritura = () => Promise.resolve(errorJson(400, "VALIDACION", "cuerpo: No es válido"))
    montar(<FormularioSala sala={SALA} alPedirDeNuevoLaSala={vi.fn()} />)
    await casillaDeLaClase()
    const guardar = screen.getByRole("button", { name: "Guardar cambios" })
    guardar.focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(alertas()).toHaveLength(1), ESPERA)
    await waitFor(() => expect(guardar).not.toHaveAttribute("aria-busy", "true"))
    expect(document.activeElement).toBe(guardar)
    expect(aviso.error).not.toHaveBeenCalled()
  })

  it("VIVO-1H2-07 (desmontada): con la vista desmontada, nada se enfoca y hay un aviso", async () => {
    const pendiente = retenida()
    servidor.escritura = () => pendiente.promesa
    const { unmount } = montar(<FormularioSala sala={SALA} alPedirDeNuevoLaSala={vi.fn()} />)
    await casillaDeLaClase()
    fireEvent.submit(formulario())
    await waitFor(() => expect(servidor.llamadas.filter((l) => l.metodo === "PUT")).toHaveLength(1))
    unmount()
    await act(async () => {
      pendiente.soltar(errorJson(400, "VALIDACION", "titulo: No es válido"))
      await new Promise((resolver) => setTimeout(resolver, 50))
    })
    expect(aviso.error).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(document.body)
  })
})

describe("VIVO-1H2-08 · el formulario de una clase en vivo (el hermano)", () => {
  it("VIVO-1H2-08 (Programar): título vacío, el foco va a «Título»; con la fecha pasada, a «Fecha y hora»", async () => {
    montar(<FormularioSesion claseId={CLASE_ID} />)
    escribir("Fecha y hora", PASADA)
    screen.getByRole("button", { name: "Programar" }).focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Título")))
    expect(describe_(campo("Título"))).toHaveTextContent(TITULO_DE_SESION)
    unSoloMensajeYFocoEnLaVista()
    escribir("Título", "Repaso")
    screen.getByRole("button", { name: "Programar" }).focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Fecha y hora")))
    expect(describe_(campo("Fecha y hora"))).not.toBeNull()
    unSoloMensajeYFocoEnLaVista()
  })

  it("VIVO-1H2-08 (Iniciar ahora): con el título vacío, el foco va a «Título»", async () => {
    const abrir = vi.fn()
    vi.stubGlobal("open", abrir)
    montar(<FormularioSesion claseId={CLASE_ID} />)
    const iniciar = screen.getByRole("button", { name: "Iniciar ahora" })
    iniciar.focus()
    fireEvent.click(iniciar)
    await waitFor(() => expect(document.activeElement).toBe(campo("Título")))
    expect(abrir).not.toHaveBeenCalled()
    unSoloMensajeYFocoEnLaVista()
  })

  it("VIVO-1H2-08 (Guardar cambios): con la fecha pasada, el foco va a «Fecha y hora»", async () => {
    montar(<FormularioSesion claseId={CLASE_ID} sesion={SESION} />)
    await waitFor(() => expect(document.activeElement).toBe(campo("Título")))
    escribir("Fecha y hora", PASADA)
    screen.getByRole("button", { name: "Guardar cambios" }).focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Fecha y hora")))
    unSoloMensajeYFocoEnLaVista()
  })

  it("VIVO-1H2-08 (VALIDACION de duracionMinutos): el foco va a «Duración»", async () => {
    servidor.escritura = () =>
      Promise.resolve(errorJson(400, "VALIDACION", "duracionMinutos: No es válida"))
    montar(<FormularioSesion claseId={CLASE_ID} sesion={SESION} />)
    screen.getByRole("button", { name: "Guardar cambios" }).focus()
    fireEvent.submit(formulario())
    await waitFor(() => expect(document.activeElement).toBe(campo("Duración")), ESPERA)
    expect(describe_(campo("Duración"))).not.toBeNull()
    unSoloMensajeYFocoEnLaVista()
  })
})

describe("VIVO-1H2-10 · el buscador de personas que la revisión local rechaza (N-02)", () => {
  it.each([
    ["menos de 3 letras", "an", S21],
    ["más de 120 caracteres", "a".repeat(121), MUY_LARGO],
  ])(
    "VIVO-1H2-10 (%s): «Buscar» no pide nada y lleva el foco al campo, que nombra su ErrorDeCampo",
    async (_n, termino, texto) => {
      montar(<FormularioSala />)
      await casillaDeLaClase()
      const buscador = campo("Buscar persona por nombre o correo")
      fireEvent.change(buscador, { target: { value: termino } })
      const buscar = screen.getByRole("button", { name: "Buscar" })
      buscar.focus()
      fireEvent.click(buscar)
      await waitFor(() => expect(document.activeElement).toBe(buscador))
      expect(describe_(buscador)).toHaveTextContent(texto)
      expect(buscador).toHaveAttribute("aria-invalid", "true")
      expect(servidor.llamadas.filter((l) => l.ruta === "/api/admin/usuarios")).toHaveLength(0)
    },
  )

  it("VIVO-1H2-10 (Enter): con Enter en el campo, el foco no se mueve", async () => {
    montar(<FormularioSala />)
    await casillaDeLaClase()
    const buscador = campo("Buscar persona por nombre o correo")
    fireEvent.change(buscador, { target: { value: "an" } })
    buscador.focus()
    fireEvent.keyDown(buscador, { key: "Enter" })
    expect(await screen.findByText(S21)).toBeInTheDocument()
    expect(document.activeElement).toBe(buscador)
    expect(describe_(buscador)).toHaveTextContent(S21)
    expect(servidor.llamadas.filter((l) => l.ruta === "/api/admin/usuarios")).toHaveLength(0)
  })
})
