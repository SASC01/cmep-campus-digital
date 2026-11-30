import { readFileSync } from "node:fs"
import { join, resolve } from "node:path"

import { describe, expect, it } from "vitest"

// ENVIVO-01a, ronda 2 del tester: O-02 (test/setup.ts) y los textos de README.md y
// backend/.env.example, leídos por su ruta explícita (§E1.4).

const RAIZ = resolve(import.meta.dirname, "..", "..")

describe("ATQ-VIVO-70: test/setup.ts borra la cuenta y las opcionales, y nada más", () => {
  it("ATQ-VIVO-70: después de setup.ts no queda ninguna variable de clases en vivo", () => {
    const quedan = Object.keys(process.env).filter((nombre) =>
      /^(bbb_|envivo_|grabacion_)/iu.test(nombre),
    )
    expect(quedan).toEqual([])
  })

  it("ATQ-VIVO-70: las variables de la base desechable siguen puestas (no borra de más)", () => {
    for (const nombre of [
      "DATABASE_URL",
      "JWT_SECRET",
      "ADMIN_EMAIL",
      "ADMIN_PASSWORD",
      "ADMIN_NOMBRE",
    ]) {
      expect(process.env[nombre], nombre).toBeTruthy()
    }
  })

  it("ATQ-VIVO-70: setup.ts borra antes de escribir el entorno de pruebas (el orden no deja pasar la cuenta)", () => {
    const codigo = readFileSync(join(RAIZ, "backend", "test", "setup.ts"), "utf8")
    const borrado = codigo.indexOf("delete process.env[nombre]")
    const escritura = codigo.indexOf("Object.assign(process.env, variablesDeEntorno(entorno))")
    expect(borrado, "ATQ: setup.ts no borra").toBeGreaterThan(0)
    expect(escritura).toBeGreaterThan(borrado)
    for (const nombre of [
      "BBB_URL",
      "BBB_SECRET",
      "BBB_CHECKSUM",
      "ENVIVO_CUPO_POR_SALA",
      "GRABACION_TAMANO_MAXIMO_MB",
    ]) {
      expect(codigo).toContain(`"${nombre}"`)
    }
  })
})

describe("ATQ-VIVO-71: ningún archivo versionado enseña a escribir la cuenta fuera de backend/.env", () => {
  it("ATQ-VIVO-71: backend/.env.example deja BBB_URL y BBB_SECRET vacías", () => {
    const ejemplo = readFileSync(join(RAIZ, "backend", ".env.example"), "utf8")
    expect(ejemplo).toMatch(/^BBB_URL=$/mu)
    expect(ejemplo).toMatch(/^BBB_SECRET=$/mu)
  })

  it("ATQ-VIVO-71: README.md no trae un valor de ejemplo de BBB_URL ni de BBB_SECRET y nombra borrar", () => {
    const leeme = readFileSync(join(RAIZ, "README.md"), "utf8")
    expect(leeme).not.toMatch(/BBB_(URL|SECRET)=[^\s`]/u)
    expect(leeme).toContain("<version|firma|crear|grabaciones|video|borrar>")
    expect(leeme).toContain("solo en tu `backend/.env`")
  })
})
