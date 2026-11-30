import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { describe, expect, it, vi } from "vitest"

import { InicioMaestroView } from "./inicio-maestro-view"

// Tester, CLASES-02c, ronda 1 (O-03 de la ronda 0). Como inicio-sin-datos-r2 (CLASES-a, T-09 y
// T-10), pero con los textos nuevos del maestro sin clases (§D-2C3): con la consulta sin error, sin
// carga y sin datos, el inicio no afirma que no tiene clases ni que la administración se las asignará,
// y no ofrece ninguna acción de crear. Se doblan los hooks del módulo para producir ese estado.

const estado = vi.hoisted(() => ({
  consulta: {
    data: undefined as unknown,
    isError: false,
    isLoading: false,
    error: null,
    hasNextPage: false,
    isFetchingNextPage: false,
    fetchNextPage: () => Promise.resolve(),
  },
}))

// CHORE-06b ronda 0 (C-15 y C-16, §D-R0, Enmiendas 3 y 3b): los inicios pasan a llamar a
// useAvisoDeRecargaFallida y a useListaConservadaTrasLaPagina de ./hooks (§D-5). Con Vitest 4, leer un
// export que esta fábrica no devuelve lanza un error, así que la fábrica suma dos dobles inertes: el
// aviso no hace nada y la lista nunca se conserva (la consulta doblada no tiene error). Los ganchos de
// la política de recarga vienen de @/components/seccion/hooks, que no se dobla y pide un
// QueryClientProvider. Ninguna aserción cambia. Sigue protegiendo lo mismo: los inicios sin error, sin
// carga y sin datos no afirman vacío ni total.
// ENVIVO-01g1 ronda 0 (C-27, §E7.2): el inicio pinta «Próximas clases en vivo», que llama a
// useProximasClasesEnVivo de ./hooks; la fábrica suma un doble inerte sin datos ni error (el bloque no
// se pinta). Ninguna aserción cambia. Sigue protegiendo lo mismo: los inicios sin error, sin carga y
// sin datos no afirman vacío ni total.
vi.mock("./hooks", () => ({
  useNombreDeSesion: () => ({ data: "Luis Pérez" }),
  useClasesImpartidas: () => estado.consulta,
  useFocoAlCargarMas: () => ({ current: null }),
  useAvisoDeRecargaFallida: () => undefined,
  useListaConservadaTrasLaPagina: () => false,
  useProximasClasesEnVivo: () => ({
    data: undefined,
    error: null,
    isError: false,
    isLoading: false,
    isFetching: false,
    isStale: false,
    refetch: () => Promise.resolve(),
  }),
}))

const TEXTOS_QUE_AFIRMAN_DATOS = [
  "Aún no tienes clases",
  /Tienes \d+ clases?/,
  "La administración te asigna tus clases.",
  "La administración te asigna tus clases. Cuando lo haga, aparecerán aquí.",
  /administración te asigna/i,
  "Comparte el código de cada clase para que tus alumnos se unan.",
]

describe("ataque CLASES-02c r1: inicio del maestro sin datos de la API (O-03)", () => {
  it("sin error, sin carga y sin datos: no afirma vacío, total ni la frase de la administración, y no ofrece crear", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <InicioMaestroView />
        </MemoryRouter>
      </QueryClientProvider>,
    )
    expect(screen.getByText("Hola, Luis Pérez")).toBeInTheDocument()
    for (const texto of TEXTOS_QUE_AFIRMAN_DATOS) {
      expect(screen.queryByText(texto), String(texto)).toBeNull()
    }
    expect(screen.queryAllByRole("link", { name: /crear|nueva/i })).toEqual([])
    expect(screen.queryAllByRole("button", { name: /crear|nueva/i })).toEqual([])
  })
})
