import { describe, expect, it, vi } from "vitest"

// Ataque del Tester, ENVIVO-01ja ronda 2 (ATQ-1JA-25, punto 7): VIVO-1JA-27 depende de la hora real
// (Date.now y new Date, con zonaDeDia). Esta envoltura fija el reloj de Date antes de importar el
// archivo del programador, sin cambiarlo, y corre sus casos a la hora que dice ATQ_RELOJ (un instante
// ISO; por omisión, las 21:00 de Ciudad de México). Se corre con -t "VIVO-1JA-27|ATQ-1JA-25".

const RELOJ = process.env.ATQ_RELOJ ?? "2026-12-09T03:00:00.000Z"

vi.useFakeTimers({ toFake: ["Date"] })
vi.setSystemTime(new Date(RELOJ))

await import("./envivo-series-01j.integracion.test.js")

describe("ATQ-1JA-25: VIVO-1JA-27 con el reloj fijo", () => {
  it("ATQ-1JA-25: el reloj de Date está en ATQ_RELOJ mientras corren los casos importados", () => {
    expect(Math.abs(Date.now() - new Date(RELOJ).getTime())).toBeLessThan(60_000)
  })
})
