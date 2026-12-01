// Tester, ENVIVO-01g2, ronda 1. Ataque a la regla nueva de VIVO-1F27 (b) en estatico-01f.test.ts
// (sinInterfaces): que vaciar el cuerpo de una interfaz no esconda un texto suelto real en el JSX que
// la sigue. Desde C-41, los casos corren la función real de la regla, importada de src/test/.
import { describe, expect, it } from "vitest"

import { textosSueltosEnJsx } from "@/test/textos-sueltos-en-jsx"

import estatico01f from "./estatico-01f.test.ts?raw"

describe("ATQ-1G2-04 · la regla nueva de VIVO-1F27 (b) no esconde un texto suelto real", () => {
  // ENVIVO-01g2, C-41 (§E-01g2.3, T-46 y M-01): la regla de VIVO-1F27 (b) ya no vacía nada ni
  // es una expresión que se pueda leer de la fuente: lee los nodos JsxText con el analizador de
  // TypeScript (textosSueltosEnJsx, de src/test/textos-sueltos-en-jsx.ts). Estos casos corren esa
  // misma función, y la precondición comprueba que estatico-01f.test.ts la usa. Sigue protegiendo
  // lo mismo: una interfaz no esconde un texto suelto real del JSX que la sigue.
  const textosSueltos = (texto: string) => {
    if (!estatico01f.includes("textosSueltosEnJsx(ruta, texto)")) {
      throw new Error("Precondición: VIVO-1F27 (b) usa textosSueltosEnJsx")
    }
    return textosSueltosEnJsx("ejemplo.tsx", texto)
  }

  it.each([
    [
      "interfaz en una sola línea",
      [
        "interface EjemploProps { titulo: string }",
        "export function Ejemplo({ titulo }: EjemploProps) {",
        "  return <p>Texto suelto</p>",
        "}",
      ],
    ],
    [
      "llave de cierre sangrada",
      [
        "interface EjemploProps {",
        "  titulo: string",
        "  }",
        "export function Ejemplo({ titulo }: EjemploProps) {",
        "  return <p>Texto suelto</p>",
        "}",
      ],
    ],
  ] as const)("ATQ-1G2-04 (%s): «Texto suelto» sigue a la vista de la regla", (_nombre, lineas) => {
    expect(textosSueltos(lineas.join("\n"))).toEqual(["Texto suelto"])
  })

  it("ATQ-1G2-04 (control): con la interfaz como la escribe el proyecto, la regla ve el texto suelto", () => {
    const ejemplo = [
      "interface EjemploProps {",
      "  alCambiar: (valor: string) => void",
      "}",
      "export function Ejemplo({ alCambiar }: EjemploProps) {",
      "  return <p>Texto suelto</p>",
      "}",
    ].join("\n")
    expect(textosSueltos(ejemplo)).toEqual(["Texto suelto"])
  })
})
