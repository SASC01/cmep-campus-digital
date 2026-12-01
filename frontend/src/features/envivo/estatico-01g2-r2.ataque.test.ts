// Tester, ENVIVO-01g2, ronda 2. Ataque a la regla corregida de VIVO-1F27 (b) (textosSueltosEnJsx, de
// src/test/): los textos sueltos que debe ver en formas de JSX que la ronda 1 no probó, sin repetir los
// ejemplos de C-41. Corre la función real de la regla; no la copia.
import { describe, expect, it } from "vitest"

import { textosSueltosEnJsx } from "@/test/textos-sueltos-en-jsx"

const componente = (jsx: string) =>
  [
    "interface EjemploProps { a: string; b: string }",
    "export function Ejemplo({ a, b }: EjemploProps) {",
    `  return ${jsx}`,
    "}",
  ].join("\n")

describe("ATQ-1G2-08 · la regla de JsxText ve el texto suelto en cada forma de JSX", () => {
  it.each([
    ["entre dos expresiones", "<p>{a} y {b}</p>", ["y"]],
    ["junto a un espacio en expresión", '<p>Hola{" "}<b>mundo</b></p>', ["Hola", "mundo"]],
    ["dentro de un fragmento", "<>Texto en fragmento</>", ["Texto en fragmento"]],
    ["JSX dentro de un atributo", "<Boton icono={<span>Icono suelto</span>} />", ["Icono suelto"]],
    [
      "JSX dentro de una prop de función",
      "<Lista render={() => <i>Desde render</i>} />",
      ["Desde render"],
    ],
    [
      "lo que parece un comentario dentro del JSX",
      "<p>// no es comentario</p>",
      ["// no es comentario"],
    ],
    [
      "en varias líneas",
      "(\n    <p>\n      Línea uno\n      línea dos\n    </p>\n  )",
      ["Línea uno\n      línea dos"],
    ],
  ] as const)("ATQ-1G2-08 (%s): lo ve", (_nombre, jsx, esperados) => {
    expect(textosSueltosEnJsx("ejemplo.tsx", componente(jsx))).toEqual(esperados)
  })

  it("ATQ-1G2-08 (sin letras): los números y los signos solos no cuentan; una cadena dentro de llaves tampoco es JsxText", () => {
    expect(
      textosSueltosEnJsx("ejemplo.tsx", componente('<p>{"Entre comillas"} 42 · …</p>')),
    ).toEqual([])
  })

  it("ATQ-1G2-08 (un genérico de flecha en .tsx antes del JSX): no tapa el texto que sigue", () => {
    const fuente = [
      "const identidad = <T,>(valor: T): T => valor",
      "export function Ejemplo() {",
      "  return <p>{identidad(1)} Texto tras el genérico</p>",
      "}",
    ].join("\n")
    expect(textosSueltosEnJsx("ejemplo.tsx", fuente)).toEqual(["Texto tras el genérico"])
  })
})
