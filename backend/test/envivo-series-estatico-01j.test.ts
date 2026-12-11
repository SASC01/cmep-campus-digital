import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

import ts from "typescript"
import { describe, expect, it } from "vitest"

// ENVIVO-01ja (§E10.11). VIVO-1JA-26: la revisión estática, con el analizador de TypeScript, de
// adapters/db/series-en-vivo.ts y de las rutas 22 a 24 de handlers/envivo/sesiones.ts: (a) ninguna
// consulta dentro de un ciclo (ningún await en un for, while o do, ni en el callback de .map,
// .forEach, .reduce o .flatMap), con su control; (b) sin SQL propio ni instantaneaUnica; (c) en las
// tres rutas, la cola solo con encolarVarios y cancelarVarios, una vez por ruta.

const leer = (relativa: string): string =>
  readFileSync(fileURLToPath(new URL(relativa, import.meta.url)), "utf8")

const ADAPTADOR = "../src/adapters/db/series-en-vivo.ts"
const HANDLER = "../src/handlers/envivo/sesiones.ts"

const analizar = (texto: string, nombre = "prueba.ts"): ts.SourceFile =>
  ts.createSourceFile(nombre, texto, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)

const CICLOS = new Set([
  ts.SyntaxKind.ForStatement,
  ts.SyntaxKind.ForOfStatement,
  ts.SyntaxKind.ForInStatement,
  ts.SyntaxKind.WhileStatement,
  ts.SyntaxKind.DoStatement,
])
const METODOS_DE_CICLO = new Set(["map", "forEach", "reduce", "flatMap"])

const esCallbackDeCiclo = (nodo: ts.Node): boolean => {
  if (!ts.isArrowFunction(nodo) && !ts.isFunctionExpression(nodo)) return false
  const padre = nodo.parent
  if (!ts.isCallExpression(padre) || !padre.arguments.includes(nodo as ts.Expression)) return false
  const llamada = padre.expression
  return ts.isPropertyAccessExpression(llamada) && METODOS_DE_CICLO.has(llamada.name.text)
}

// Los await dentro de un ciclo o del callback de un método de ciclo, con su línea.
const awaitsEnCiclos = (raiz: ts.Node): string[] => {
  const hallados: string[] = []
  const archivo = raiz.getSourceFile()
  const bajar = (nodo: ts.Node, enCiclo: boolean): void => {
    const dentro = enCiclo || CICLOS.has(nodo.kind) || esCallbackDeCiclo(nodo)
    if (dentro && ts.isAwaitExpression(nodo)) {
      const { line } = archivo.getLineAndCharacterOfPosition(nodo.getStart())
      hallados.push(`línea ${line + 1}: ${nodo.getText().slice(0, 60)}`)
    }
    ts.forEachChild(nodo, (hijo) => bajar(hijo, dentro))
  }
  bajar(raiz, false)
  return hallados
}

const RUTAS = [
  ["post", "/clases/:claseId/series-en-vivo"],
  ["put", "/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId/siguientes"],
  ["delete", "/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId/siguientes"],
] as const

// La llamada app.<método>("<ruta>", …) del plugin.
const rutaDelHandler = (
  archivo: ts.SourceFile,
  metodo: string,
  ruta: string,
): ts.CallExpression => {
  const halladas: ts.CallExpression[] = []
  const bajar = (nodo: ts.Node): void => {
    if (
      ts.isCallExpression(nodo) &&
      ts.isPropertyAccessExpression(nodo.expression) &&
      nodo.expression.name.text === metodo &&
      nodo.arguments[0] !== undefined &&
      ts.isStringLiteral(nodo.arguments[0]) &&
      nodo.arguments[0].text === ruta
    ) {
      halladas.push(nodo)
    }
    ts.forEachChild(nodo, bajar)
  }
  bajar(archivo)
  expect(halladas, `Precondición: la ruta ${metodo} ${ruta} está una vez`).toHaveLength(1)
  const [hallada] = halladas
  if (!hallada) throw new Error(`Precondición: la ruta ${metodo} ${ruta}`)
  return hallada
}

// Cuántas llamadas hay a cada identificador dentro de un nodo.
const llamadasA = (raiz: ts.Node): Map<string, number> => {
  const cuenta = new Map<string, number>()
  const bajar = (nodo: ts.Node): void => {
    if (ts.isCallExpression(nodo) && ts.isIdentifier(nodo.expression)) {
      const nombre = nodo.expression.text
      cuenta.set(nombre, (cuenta.get(nombre) ?? 0) + 1)
    }
    ts.forEachChild(nodo, bajar)
  }
  bajar(raiz)
  return cuenta
}

describe("VIVO-1JA-26: la revisión estática del adaptador y de las rutas 22 a 24", () => {
  it("VIVO-1JA-26 (a): ningún await dentro de un ciclo ni del callback de .map, .forEach, .reduce o .flatMap; el control con un for que crea fila por fila falla la regla", () => {
    expect(awaitsEnCiclos(analizar(leer(ADAPTADOR), "series-en-vivo.ts"))).toEqual([])
    const handler = analizar(leer(HANDLER), "sesiones.ts")
    for (const [metodo, ruta] of RUTAS) {
      expect(awaitsEnCiclos(rutaDelHandler(handler, metodo, ruta)), `${metodo} ${ruta}`).toEqual([])
    }
    const control = analizar(
      "const f = async (tx: any, filas: any[]) => {\n  for (const fila of filas) await tx.sesionEnVivo.create({ data: fila })\n}\n",
    )
    expect(awaitsEnCiclos(control)).toHaveLength(1)
    const controlMap = analizar(
      "const f = (tx: any, filas: any[]) => filas.map(async (fila) => await tx.sesionEnVivo.create({ data: fila }))\n",
    )
    expect(awaitsEnCiclos(controlMap)).toHaveLength(1)
  })

  it("VIVO-1JA-26 (b): el adaptador y las tres rutas no tienen $queryRaw, $executeRaw ni instantaneaUnica", () => {
    const prohibidos = /\$queryRaw|\$executeRaw|instantaneaUnica/
    expect(leer(ADAPTADOR)).not.toMatch(prohibidos)
    const handler = analizar(leer(HANDLER), "sesiones.ts")
    for (const [metodo, ruta] of RUTAS) {
      expect(rutaDelHandler(handler, metodo, ruta).getText()).not.toMatch(prohibidos)
    }
  })

  it("VIVO-1JA-26 (c): en las tres rutas, ni encolar( ni cancelar( sueltos; encolarVarios y cancelarVarios, una vez por ruta", () => {
    const handler = analizar(leer(HANDLER), "sesiones.ts")
    const esperadas: Record<(typeof RUTAS)[number][0], [number, number]> = {
      post: [1, 0],
      put: [1, 1],
      delete: [0, 1],
    }
    for (const [metodo, ruta] of RUTAS) {
      const cuenta = llamadasA(rutaDelHandler(handler, metodo, ruta))
      expect(cuenta.get("encolar") ?? 0, `${metodo} encolar`).toBe(0)
      expect(cuenta.get("cancelar") ?? 0, `${metodo} cancelar`).toBe(0)
      expect(
        [cuenta.get("encolarVarios") ?? 0, cuenta.get("cancelarVarios") ?? 0],
        `${metodo} ${ruta}`,
      ).toEqual(esperadas[metodo])
    }
  })
})
