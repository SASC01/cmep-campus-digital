// ENVIVO-01f (§E6.B.3, "Restricciones"; VIVO-1F27): revisión estática de features/envivo,
// components/en-vivo y services/envivoService.ts. Lee el texto del código de producción; los comentarios
// se vacían conservando las líneas.
import { describe, expect, it } from "vitest"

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
  "/src/features/envivo/components/fila-de-sala.tsx",
  "/src/features/envivo/components/fila-de-sesion.tsx",
  "/src/features/envivo/components/formulario-sala.tsx",
  "/src/features/envivo/components/formulario-sesion.tsx",
  "/src/features/envivo/components/lista-de-salas.tsx",
  "/src/features/envivo/components/lista-de-sesiones.tsx",
  "/src/features/envivo/components/selector-de-invitados.tsx",
  "/src/features/envivo/data.ts",
  "/src/features/envivo/editar-sala-view.tsx",
  "/src/features/envivo/en-vivo-view.tsx",
  "/src/features/envivo/hooks.ts",
  "/src/features/envivo/lib.ts",
  "/src/features/envivo/nueva-sala-view.tsx",
  "/src/features/envivo/salas-view.tsx",
  "/src/features/envivo/types.ts",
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
  it("VIVO-1F27 (precondición): el glob ve los veinte archivos de producción de 01f, 01g1 y 01h", () => {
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
      [...sinComentarios(texto).matchAll(/>([^<>{}=();]*\p{L}[^<>{}=();]*)</gu)].map(
        (coincidencia) => `${ruta}: ${(coincidencia[1] ?? "").trim()}`,
      ),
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
