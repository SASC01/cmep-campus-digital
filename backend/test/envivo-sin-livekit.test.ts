import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join, relative, resolve, sep } from "node:path"

import { afterEach, describe, expect, it, vi } from "vitest"

// ENVIVO-01a. VIVO-1A13: el servidor de video anterior salió del repositorio. Lee por su ruta
// explícita los tres archivos de fuera de los paquetes y recorre solo backend/src y frontend/src
// (§E1.4: nunca la raíz ni infra/, y ningún .env). VIVO-1A15: test/setup.ts borra la cuenta de
// BigBlueButton que venga de la terminal, así ningún proceso de prueba la hereda.

const RAIZ = resolve(import.meta.dirname, "..", "..")
const NOMBRE_RETIRADO = ["live", "kit"].join("")
const PATRON_RETIRADO = new RegExp(NOMBRE_RETIRADO, "iu")

const ARCHIVOS_POR_RUTA = ["infra/docker-compose.yml", "infra/.env.example", "eslint.config.mjs"]
const CARPETAS_RECORRIDAS = ["backend/src", "frontend/src"]
// El cliente generado de Prisma no se versiona: no es código nuestro.
const OMITIDAS = [join("backend", "src", "adapters", "db", "generated")]

const archivosDe = (carpeta: string): string[] =>
  readdirSync(join(RAIZ, carpeta), { recursive: true, withFileTypes: true })
    .filter((entrada) => entrada.isFile())
    .filter((entrada) => !entrada.name.startsWith(".env"))
    .map((entrada) => join(entrada.parentPath, entrada.name))
    .filter((ruta) => !OMITIDAS.some((omitida) => relative(RAIZ, ruta).startsWith(omitida + sep)))
    .filter((ruta) => !relative(RAIZ, ruta).split(sep).includes("node_modules"))

describe("sin el servidor de video anterior (VIVO-1A13)", () => {
  it("VIVO-1A13: no aparece en infra/docker-compose.yml, infra/.env.example ni eslint.config.mjs", () => {
    for (const ruta of ARCHIVOS_POR_RUTA) {
      const contenido = readFileSync(join(RAIZ, ruta), "utf8")
      expect(contenido.length, `${ruta} está vacío`).toBeGreaterThan(0)
      expect(PATRON_RETIRADO.test(contenido), `${ruta} todavía lo nombra`).toBe(false)
    }
  })

  it("VIVO-1A13: no aparece en ningún archivo de backend/src ni de frontend/src", () => {
    const conMencion: string[] = []
    let revisados = 0
    for (const carpeta of CARPETAS_RECORRIDAS) {
      for (const ruta of archivosDe(carpeta)) {
        revisados += 1
        if (PATRON_RETIRADO.test(relative(RAIZ, ruta))) conMencion.push(relative(RAIZ, ruta))
        if (PATRON_RETIRADO.test(readFileSync(ruta, "utf8"))) conMencion.push(relative(RAIZ, ruta))
      }
    }

    expect(revisados).toBeGreaterThan(100)
    expect(conMencion).toEqual([])
  })

  it("VIVO-1A13: infra/livekit/ y su configuración ya no existen; services/liveService.ts tampoco", () => {
    expect(existsSync(join(RAIZ, "infra", NOMBRE_RETIRADO, `${NOMBRE_RETIRADO}.dev.yaml`))).toBe(
      false,
    )
    expect(existsSync(join(RAIZ, "infra", NOMBRE_RETIRADO))).toBe(false)
    expect(existsSync(join(RAIZ, "frontend", "src", "services", "liveService.ts"))).toBe(false)
  })
})

// O-02 (corrección de la ronda 1): también las opcionales; una heredada e inválida tumbaría a los hijos
// que validan el entorno (api-real, logs, arranque).
const VARIABLES_DE_ENVIVO = [
  "BBB_URL",
  "BBB_SECRET",
  "BBB_CHECKSUM",
  "ENVIVO_CUPO_POR_SALA",
  "GRABACION_TAMANO_MAXIMO_MB",
] as const

describe("test/setup.ts no deja la cuenta de BigBlueButton en las pruebas (VIVO-1A15)", () => {
  afterEach(() => {
    for (const nombre of VARIABLES_DE_ENVIVO) delete process.env[nombre]
  })

  it("VIVO-1A15: en este proceso de prueba no existen BBB_URL ni BBB_SECRET", () => {
    expect("BBB_URL" in process.env).toBe(false)
    expect("BBB_SECRET" in process.env).toBe(false)
  })

  it("VIVO-1A15: con BBB_URL y BBB_SECRET puestas antes de cargar test/setup.ts, después no existen", async () => {
    process.env.BBB_URL = "https://centinela-de-setup.prueba/bigbluebutton/"
    process.env.BBB_SECRET = "secreto-centinela-de-setup-0001"
    expect(process.env.BBB_URL).toBeDefined()

    vi.resetModules()
    await import("./setup.js")

    expect("BBB_URL" in process.env).toBe(false)
    expect("BBB_SECRET" in process.env).toBe(false)
    expect(process.env.DATABASE_URL).toBeDefined()
  })

  it("VIVO-1A15 (O-02): BBB_CHECKSUM, ENVIVO_CUPO_POR_SALA y GRABACION_TAMANO_MAXIMO_MB heredadas, aun inválidas, tampoco quedan", async () => {
    process.env.BBB_CHECKSUM = "md5-centinela"
    process.env.ENVIVO_CUPO_POR_SALA = "0x10"
    process.env.GRABACION_TAMANO_MAXIMO_MB = "texto"

    vi.resetModules()
    await import("./setup.js")

    for (const nombre of VARIABLES_DE_ENVIVO) expect(nombre in process.env).toBe(false)
  })
})
