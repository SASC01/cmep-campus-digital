// ENVIVO-01f (§E6.B.3, "Restricciones"; VIVO-1F27): revisión estática de features/envivo,
// components/en-vivo y services/envivoService.ts. Lee el texto del código de producción; los comentarios
// se vacían conservando las líneas.
import { describe, expect, it } from "vitest"

// ENVIVO-01g2 (§E-01g2.3, T-46 y M-01): los textos sueltos del JSX los da el analizador de TypeScript (los nodos JsxText con alguna letra); una interfaz, un type o un import nunca lo son.
import { textosSueltosEnJsx } from "@/test/textos-sueltos-en-jsx"

const fuentes = import.meta.glob<string>("/src/**/*.{ts,tsx}", {
  query: "?raw",
  import: "default",
  eager: true,
})

const sinComentarios = (texto: string) =>
  texto
    .replace(/\/\*[\s\S]*?\*\//g, (comentario) => comentario.replace(/[^\n]/g, ""))
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1")

const esPrueba = (ruta: string) => /\.test\.tsx?$/.test(ruta)

const deProduccion = Object.entries(fuentes).filter(([ruta]) => !esPrueba(ruta))

const DE_01F = deProduccion.filter(
  ([ruta]) =>
    ruta.startsWith("/src/features/envivo/") ||
    ruta.startsWith("/src/components/en-vivo/") ||
    ruta === "/src/services/envivoService.ts",
)

const ESPERADOS = [
  "/src/components/en-vivo/boton-entrar.tsx",
  "/src/components/en-vivo/data.ts",
  "/src/components/en-vivo/hooks.ts",
  "/src/components/en-vivo/lib.ts",
  "/src/features/envivo/components/alcance-de-la-serie.tsx",
  "/src/features/envivo/components/campos-de-la-serie.tsx",
  "/src/features/envivo/components/dialogo-borrar-grabacion.tsx",
  "/src/features/envivo/components/fila-de-grabacion-admin.tsx",
  "/src/features/envivo/components/fila-de-sala.tsx",
  "/src/features/envivo/components/fila-de-sesion.tsx",
  "/src/features/envivo/components/fila-de-vinculo.tsx",
  "/src/features/envivo/components/formulario-sala.tsx",
  "/src/features/envivo/components/formulario-sesion.tsx",
  "/src/features/envivo/components/formulario-vinculo.tsx",
  "/src/features/envivo/components/lista-de-grabaciones-admin.tsx",
  "/src/features/envivo/components/lista-de-salas.tsx",
  "/src/features/envivo/components/lista-de-sesiones.tsx",
  "/src/features/envivo/components/lista-de-vinculos.tsx",
  "/src/features/envivo/components/selector-de-invitados.tsx",
  "/src/features/envivo/data.ts",
  "/src/features/envivo/editar-sala-view.tsx",
  "/src/features/envivo/en-vivo-admin-layout.tsx",
  "/src/features/envivo/en-vivo-view.tsx",
  "/src/features/envivo/grabaciones-admin-view.tsx",
  "/src/features/envivo/hooks.ts",
  "/src/features/envivo/lib.ts",
  "/src/features/envivo/nueva-sala-view.tsx",
  "/src/features/envivo/salas-view.tsx",
  "/src/features/envivo/types.ts",
  "/src/features/envivo/vinculos-view.tsx",
  "/src/services/envivoService.ts",
]

const fallasDe = (
  archivos: readonly (readonly [string, string])[],
  reglas: readonly (readonly [string, RegExp])[],
) =>
  archivos.flatMap(([ruta, texto]) =>
    reglas
      .filter(([, regla]) => regla.test(sinComentarios(texto)))
      .map(([nombre]) => `${ruta}: ${nombre}`),
  )

describe("VIVO-1F27 · revisión estática de lo nuevo de 01f", () => {
  it("VIVO-1F27 (precondición): el glob ve los treinta y un archivos de producción de 01f, 01g1, 01h, 01i y 01jb", () => {
    expect(DE_01F.map(([ruta]) => ruta).sort()).toEqual(ESPERADOS)
  })

  it("VIVO-1F27 (a): los tipos solo en types.ts; en los componentes, solo sus Props; ni lib.ts, ni hooks.ts, ni data.ts declaran tipos", () => {
    const fallas = DE_01F.flatMap(([ruta, texto]) => {
      if (ruta.endsWith("/types.ts")) return []
      const codigo = sinComentarios(texto)
      const declarados = [
        ...codigo.matchAll(/^\s*(?:export\s+)?(interface|type)\s+(\w+)\s*(?:=|<|\{|extends)/gm),
      ].map((coincidencia) => coincidencia[2] ?? "")
      const permitidos = ruta.endsWith(".tsx")
        ? declarados.filter((nombre) => !/Props$/.test(nombre))
        : declarados
      return permitidos.map((nombre) => `${ruta}: ${nombre}`)
    })
    expect(fallas).toEqual([])
  })

  it("VIVO-1F27 (b): los textos solo en data.ts: ningún texto suelto en JSX ni en atributos de texto, y lib.ts y hooks.ts no escriben frases", () => {
    const enJsx = DE_01F.filter(([ruta]) => ruta.endsWith(".tsx")).flatMap(([ruta, texto]) =>
      textosSueltosEnJsx(ruta, texto).map((textoSuelto) => `${ruta}: ${textoSuelto}`),
    )
    expect(enJsx).toEqual([])
    const atributos = DE_01F.flatMap(([ruta, texto]) =>
      [...sinComentarios(texto).matchAll(/\b(aria-label|title|placeholder|alt)="([^"]*)"/g)].map(
        (coincidencia) => `${ruta}: ${coincidencia[0]}`,
      ),
    )
    expect(atributos).toEqual([])
    const frases = DE_01F.filter(([ruta]) => /\/(lib|hooks)\.ts$/.test(ruta)).flatMap(
      ([ruta, texto]) =>
        [
          ...sinComentarios(texto).matchAll(
            /(["'`])([^"'`\r\n]*\p{L}{2,} +\p{L}{2,}[^"'`\r\n]*)\1/gu,
          ),
        ].map((coincidencia) => `${ruta}: ${coincidencia[2] ?? ""}`),
    )
    expect(frases).toEqual([])
  })

  // El componente con que terminan los casos 1 a 6: en varias líneas, así hay JsxText de solo blancos
  // entre las etiquetas.
  const componente = [
    "export function Ejemplo() {",
    "  return (",
    "    <div>",
    "      <p>Texto suelto</p>",
    "    </div>",
    "  )",
    "}",
  ]
  it.each([
    [
      "1, una interfaz de varias líneas",
      [
        "interface EjemploProps {",
        "  alCambiar: (valor: string) => void",
        "  tituloRef: RefObject<HTMLHeadingElement | null>",
        "}",
        ...componente,
      ],
      ["Texto suelto"],
    ],
    [
      "2, una interfaz en una sola línea",
      ["interface EjemploProps { titulo: string }", ...componente],
      ["Texto suelto"],
    ],
    [
      "3, la llave de cierre sangrada",
      ["interface EjemploProps {", "  titulo: string", "  }", ...componente],
      ["Texto suelto"],
    ],
    [
      "4, imports y exports de solo tipo",
      [
        'import { useState, type ReactNode } from "react"',
        'import type { RefObject } from "react"',
        "export { type EjemploProps }",
        ...componente,
      ],
      ["Texto suelto"],
    ],
    [
      "5, un type con llaves",
      [
        "type EjemploProps = { alCambiar: (valor: string) => void; ref: RefObject<HTMLElement | null> }",
        ...componente,
      ],
      ["Texto suelto"],
    ],
    [
      "6, un genérico con => void y una comparación",
      [
        "function Ejemplo<T>({ elegir }: { elegir: (valor: T) => void }) {",
        "  const mayor = 2 > 1 && 1 < 2",
        "  return (",
        "    <div>",
        "      <p>Texto suelto</p>",
        "    </div>",
        "  )",
        "}",
      ],
      ["Texto suelto"],
    ],
    [
      "7, el texto junto a una expresión",
      [
        "export function Ejemplo({ nombre }: { nombre: string }) {",
        "  return <p>Hola {nombre}</p>",
        "}",
      ],
      ["Hola"],
    ],
    [
      "8, una cadena dentro de una expresión",
      ["export function Ejemplo() {", '  return <p>{"Texto"}</p>', "}"],
      [],
    ],
  ] as const)(
    "VIVO-1F27 (b, control, caso %s): la regla lee los textos del JSX con el analizador de TypeScript",
    (_caso, lineas, esperados) => {
      const ejemplo = lineas.join("\n")
      expect(textosSueltosEnJsx("ejemplo.tsx", ejemplo)).toEqual(esperados)
    },
  )

  it("VIVO-1F27 (b, control): src/test/textos-sueltos-en-jsx.ts solo lo importan pruebas", () => {
    const usos = deProduccion
      .filter(([ruta]) => ruta !== "/src/test/textos-sueltos-en-jsx.ts")
      .filter(([, texto]) => texto.includes("textos-sueltos-en-jsx"))
      .map(([ruta]) => ruta)
    expect(fuentes["/src/test/textos-sueltos-en-jsx.ts"]).toBeDefined()
    expect(usos).toEqual([])
  })

  it("VIVO-1F27 (c): sin fetch(, console., ?? [], disabled, vidrio suelto, valores arbitrarios, colores sueltos, almacenamiento del navegador, target= ni rel=", () => {
    const fallas = fallasDe(DE_01F, [
      ["fetch(", /\bfetch\(/],
      ["console.", /\bconsole\./],
      ["?? []", /\?\?\s*\[\s*\]/],
      ["disabled", /\bdisabled\b/],
      ["vidrio suelto", /backdrop-blur|bg-white\/|bg-surface\/|\bvidrio\b/],
      ["valor arbitrario", /-\[[^\]"]*\]/],
      [
        "color suelto",
        /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\b(?:bg|text|border)-(?:red|blue|green|gray|slate|zinc|neutral|white|black)\b/,
      ],
      ["almacenamiento", /localStorage|sessionStorage/],
      ["target=", /\btarget=/],
      ["rel=", /\brel=/],
      ["Ocultar", /Ocultar/],
      ["fixed", /\bfixed\b/],
      ["animate-", /\banimate-/],
    ])
    expect(fallas).toEqual([])
  })

  it("VIVO-1F27 (d): components/en-vivo y services/envivoService.ts no importan de features/", () => {
    const fallas = DE_01F.filter(([ruta]) => !ruta.startsWith("/src/features/"))
      .filter(([, texto]) => /from\s+["'](@\/features\/|(\.\.\/)+features\/)/.test(texto))
      .map(([ruta]) => ruta)
    expect(fallas).toEqual([])
  })

  it("VIVO-1F27 (e): ningún archivo de producción nombra url en un aviso, un title ni un atributo aria-; el enlace no se guarda en el navegador", () => {
    const fallas = fallasDe(deProduccion, [
      ["url en un aviso", /toast(?:\.\w+)?\([^)]*\burl\b/],
      ["url en un title", /title=\{[^}]*\burl\b/],
      ["url en un aria-", /aria-[\w-]+=\{[^}]*\burl\b/],
    ])
    expect(fallas).toEqual([])
    expect(fallasDe(DE_01F, [["url en el DOM", /\{[^}]*\.url\s*\}/]])).toEqual([])
  })

  it("VIVO-1F27 (f): nadie fuera de components/en-vivo/lib.ts llama a window.open(, y ahí una sola vez", () => {
    const llamadas = deProduccion
      .filter(([, texto]) => /\bwindow\.open\(/.test(sinComentarios(texto)))
      .map(([ruta]) => ruta)
    expect(llamadas).toEqual(["/src/components/en-vivo/lib.ts"])
    const pestana = sinComentarios(fuentes["/src/components/en-vivo/lib.ts"] ?? "")
    expect(pestana.match(/\bwindow\.open\(/g)).toHaveLength(1)
    expect(DE_01F.filter(([, texto]) => /_blank/.test(texto)).map(([ruta]) => ruta)).toEqual([
      "/src/components/en-vivo/lib.ts",
    ])
  })

  it("VIVO-1F27 (g): ningún archivo de 01f lee isFetchingNextPage (K-03)", () => {
    expect(
      DE_01F.filter(([, texto]) => texto.includes("isFetchingNextPage")).map(([ruta]) => ruta),
    ).toEqual([])
  })
})
