import { createHash } from "node:crypto"

import { describe, expect, it } from "vitest"

import type { OpcionesDeEnVivo } from "../../config/envivo.js"
import { crearProveedorBbb } from "./bbb.js"

// ENVIVO-01d2a (§E-01d2.1; DH-32 a, con DH-58 a). VIVO-1D2A-06: abrirSala manda logoutURL al final de
// los parámetros de create solo si recibe urlDeSalida, codificado como los demás valores y dentro de
// la firma; sin ella, la consulta es la de antes, byte por byte. Ninguna prueba llama al proveedor:
// el fetch es falso y las respuestas son XML escrito aquí.

const SECRETO = "secreto-de-prueba-0123456789"

const opciones: OpcionesDeEnVivo = {
  url: "https://aula.prueba/bigbluebutton/",
  secreto: SECRETO,
  algoritmo: "sha256",
  cupoPorSala: 50,
  tamanoMaximoMb: 4096,
}

const RESPUESTA_CREATE = `<?xml version="1.0" encoding="UTF-8"?>\n<response><returncode>SUCCESS</returncode><meetingID>campus-prueba-abc</meetingID><createTime>1700000000000</createTime></response>`

const crearConFetchFalso = () => {
  const urls: string[] = []
  const fetchFalso = (entrada: string | URL | Request): Promise<Response> => {
    urls.push(String(entrada))
    return Promise.resolve(
      new Response(RESPUESTA_CREATE, { status: 200, headers: { "content-type": "text/xml" } }),
    )
  }
  return { urls, proveedor: crearProveedorBbb(opciones, { fetch: fetchFalso as typeof fetch }) }
}

const consultaSinFirma = (url: string): { consulta: string; checksum: string } => {
  const consulta = url.slice(url.indexOf("?") + 1)
  const marca = "&checksum="
  const indice = consulta.lastIndexOf(marca)
  if (indice < 0) throw new Error("La URL no lleva checksum")
  return { consulta: consulta.slice(0, indice), checksum: consulta.slice(indice + marca.length) }
}

// La consulta de create de antes de 01d2a, escrita aquí (no con bbb.ts): cupo 2 más los 3
// moderadores.
const CONSULTA_DE_ANTES =
  "meetingID=campus-prueba-abc&name=%C3%81lgebra+%26+m%C3%A1s&record=true&autoStartRecording=true&allowStartStopRecording=false&muteOnStart=true&webcamsOnlyForModerator=true&maxParticipants=5"

const firmaDe = (consulta: string): string =>
  createHash("sha256")
    .update("create" + consulta + SECRETO)
    .digest("hex")

describe("VIVO-1D2A-06: logoutURL en create", () => {
  it("VIVO-1D2A-06: con urlDeSalida, create lleva logoutURL al final, codificado como los demás valores y dentro de la firma", async () => {
    const { urls, proveedor } = crearConFetchFalso()
    await proveedor.abrirSala({
      meetingId: "campus-prueba-abc",
      nombre: "Álgebra & más",
      cupo: 2,
      urlDeSalida: "http://127.0.0.1:5173/inicio?a=1 b+c#d",
    })
    const [url] = urls
    if (url === undefined) throw new Error("Precondición: una llamada a create")
    const { consulta, checksum } = consultaSinFirma(url)
    expect(consulta).toBe(
      `${CONSULTA_DE_ANTES}&logoutURL=http%3A%2F%2F127.0.0.1%3A5173%2Finicio%3Fa%3D1+b%2Bc%23d`,
    )
    expect(checksum).toBe(firmaDe(consulta))
    expect(new URL(url).searchParams.get("logoutURL")).toBe(
      "http://127.0.0.1:5173/inicio?a=1 b+c#d",
    )
  })

  it("VIVO-1D2A-06: sin urlDeSalida, la consulta de create es la de antes, byte por byte, sin logoutURL", async () => {
    const { urls, proveedor } = crearConFetchFalso()
    await proveedor.abrirSala({ meetingId: "campus-prueba-abc", nombre: "Álgebra & más", cupo: 2 })
    const [url] = urls
    if (url === undefined) throw new Error("Precondición: una llamada a create")
    const { consulta, checksum } = consultaSinFirma(url)
    expect(consulta).toBe(CONSULTA_DE_ANTES)
    expect(checksum).toBe(firmaDe(CONSULTA_DE_ANTES))
    expect(url).not.toContain("logoutURL")
  })
})
