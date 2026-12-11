import ts from "typescript"

// ENVIVO-01g2 (§E-01g2.3, T-46 y M-01): solo lo importan pruebas (VIVO-1F27 (b) de
// estatico-01f.test.ts y su ataque). Los textos sueltos de un archivo .tsx: los nodos JsxText
// con alguna letra, sin los blancos de los extremos. Una interfaz, un type, un import, una cadena
// o un genérico nunca son JsxText.
export const textosSueltosEnJsx = (ruta: string, texto: string): string[] => {
  const archivo = ts.createSourceFile(ruta, texto, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const textos: string[] = []
  const visitar = (nodo: ts.Node): void => {
    if (ts.isJsxText(nodo) && /\p{L}/u.test(nodo.text)) textos.push(nodo.text.trim())
    ts.forEachChild(nodo, visitar)
  }
  visitar(archivo)
  return textos
}
