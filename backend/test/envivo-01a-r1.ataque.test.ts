import { spawnSync } from "node:child_process"
import { readdirSync, readFileSync } from "node:fs"
import { join, relative, resolve, sep } from "node:path"

import { ESLint } from "eslint"
import { describe, expect, it } from "vitest"

// ENVIVO-01a, ronda 1 del tester: capas, dependencias y la cuenta de BigBlueButton en las pruebas.
// Lee por ruta explícita los archivos de fuera de backend/src y recorre solo backend/src (§E1.4:
// nunca la raíz ni infra/, y ningún .env).

const RAIZ = resolve(import.meta.dirname, "..", "..")
const SRC = join(RAIZ, "backend", "src")
const GENERADO = join("adapters", "db", "generated")

const fuentesTs = (): string[] =>
  readdirSync(SRC, { recursive: true, withFileTypes: true })
    .filter((entrada) => entrada.isFile())
    .filter((entrada) => !entrada.name.startsWith(".env"))
    .filter((entrada) => entrada.name.endsWith(".ts"))
    .map((entrada) => join(entrada.parentPath, entrada.name))
    .filter((ruta) => !relative(SRC, ruta).startsWith(GENERADO + sep))

// Sin comentarios de línea ni de bloque: lo que se vigila es el código, no su explicación.
const sinComentarios = (codigo: string) =>
  codigo.replace(/\/\*[\s\S]*?\*\//gu, "").replace(/^\s*\/\/.*$/gmu, "")

const importa = (codigo: string, modulo: string) =>
  new RegExp(String.raw`(from|import\(|require\()\s*["']${modulo}(/[^"']*)?["']`, "u").test(codigo)

describe("ATQ-VIVO-30: capas de 01a", () => {
  it("ATQ-VIVO-30: fast-xml-parser solo lo importa adapters/live/bbb.ts (también subrutas e import dinámico)", () => {
    const archivos = fuentesTs()
    expect(archivos.length).toBeGreaterThan(100)
    const importadores = archivos
      .filter((ruta) => importa(readFileSync(ruta, "utf8"), "fast-xml-parser"))
      .map((ruta) => relative(SRC, ruta).split(sep).join("/"))

    expect(importadores).toEqual(["adapters/live/bbb.ts"])
  })

  it("ATQ-VIVO-30: core/envivo/ no importa nada de infraestructura ni de adapters/", () => {
    const deCore = fuentesTs().filter((ruta) =>
      relative(SRC, ruta).startsWith(join("core", "envivo") + sep),
    )
    expect(deCore.length, "ATQ: core/envivo no tiene archivos").toBeGreaterThan(0)
    for (const ruta of deCore) {
      const codigo = sinComentarios(readFileSync(ruta, "utf8"))
      if (ruta.endsWith(".test.ts")) continue // las pruebas de core/envivo/ importan vitest; la regla vigila el código de producción
      // ENVIVO-01b, C-20 (§E3.2): core/envivo/ suma la lógica de 01b, que importa AppError de
      // core/errores.ts y la cuenta de caracteres visibles de @campus/shared, como el resto de core/.
      // La regla protege lo mismo: nada de adapters/, de librerías de infraestructura, de process.env
      // ni de fetch; solo importa de core/ (rutas relativas que no salen de core/) y de @campus/shared.
      expect(codigo, ruta).not.toMatch(/require\(|process\.env|fetch\(|import\(|\bimport\s+["']/u)
      const origenes = [...codigo.matchAll(/\bfrom\s+["']([^"']+)["']/gu)].map((m) => m[1] ?? "")
      const fuera = origenes.filter(
        (origen) =>
          origen !== "@campus/shared" &&
          !(
            /^\.\.?\//u.test(origen) &&
            !/^\.\.\/\.\.\//u.test(origen) &&
            !/adapters\//u.test(origen)
          ),
      )
      expect(fuera, ruta).toEqual([])
    }
  })

  it("ATQ-VIVO-30: ni el script ni adapters/live leen process.env (solo config/)", () => {
    for (const relativa of [
      "scripts/comprobar-bbb.ts",
      "adapters/live/bbb.ts",
      "adapters/live/index.ts",
      "config/envivo.ts",
    ]) {
      const codigo = sinComentarios(readFileSync(join(SRC, relativa), "utf8"))
      expect(codigo, relativa).not.toMatch(/process\.env|import\.meta\.env|loadEnvFile|dotenv/u)
    }
  })

  it("ATQ-VIVO-30: el script no imprime con console fuera de principal() (su salida pasa por escribir)", () => {
    const codigo = readFileSync(join(SRC, "scripts", "comprobar-bbb.ts"), "utf8")
    const consoles = codigo.match(/console\.\w+/gu) ?? []
    expect(consoles.sort()).toEqual(["console.error", "console.log"])
  })

  it("ATQ-VIVO-30: ningún package.json (ni package-lock.json) nombra el servidor de video anterior", () => {
    const retirado = new RegExp(["live", "kit"].join(""), "iu")
    for (const ruta of [
      "package.json",
      "package-lock.json",
      "backend/package.json",
      "frontend/package.json",
      "shared/package.json",
    ]) {
      const contenido = readFileSync(join(RAIZ, ruta), "utf8")
      expect(contenido.length, ruta).toBeGreaterThan(0)
      expect(retirado.test(contenido), `${ruta} todavía lo nombra`).toBe(false)
    }
  })

  it("ATQ-VIVO-30: ESLint rechaza fast-xml-parser en core/, handlers/, workers/, middleware/ y scripts/ y lo admite en adapters/", async () => {
    const eslint = new ESLint({
      cwd: `${RAIZ}${sep}`,
      overrideConfigFile: join(RAIZ, "eslint.config.mjs"),
    })
    const codigo = 'import { XMLParser } from "fast-xml-parser"\n\nexport const x = XMLParser\n'
    const errores = async (relativa: string) => {
      const [resultado] = await eslint.lintText(codigo, { filePath: join(RAIZ, relativa) })
      if (!resultado) throw new Error("ATQ: ESLint no devolvió resultado")
      return resultado.messages.filter((m) => m.ruleId === "no-restricted-imports").length
    }

    for (const fuera of [
      "backend/src/core/envivo/atq-virtual.ts",
      "backend/src/handlers/atq-virtual.ts",
      "backend/src/workers/atq-virtual.ts",
      "backend/src/middleware/atq-virtual.ts",
      "backend/src/scripts/atq-virtual.ts",
    ]) {
      expect(await errores(fuera), fuera).toBeGreaterThan(0)
    }
    expect(await errores("backend/src/adapters/live/atq-virtual.ts")).toBe(0)
  }, 60_000)
})

describe("ATQ-VIVO-31: la cuenta de BigBlueButton no llega a las pruebas ni a sus procesos hijos", () => {
  it("ATQ-VIVO-31: después de test/setup.ts, BBB_URL y BBB_SECRET no existen (en ninguna caja)", () => {
    const nombres = Object.keys(process.env).filter((nombre) => /^bbb_(url|secret)$/iu.test(nombre))
    expect(nombres).toEqual([])
  })

  it("ATQ-VIVO-31: un proceso hijo que hereda process.env (como api-real y logs) no las ve", () => {
    const resultado = spawnSync(
      process.execPath,
      [
        "-e",
        "process.stdout.write(JSON.stringify(Object.keys(process.env).filter((n) => /^bbb_(url|secret)$/i.test(n))))",
      ],
      { env: { ...process.env }, encoding: "utf8" },
    )

    expect(resultado.status).toBe(0)
    expect(JSON.parse(resultado.stdout)).toEqual([])
  })
})
