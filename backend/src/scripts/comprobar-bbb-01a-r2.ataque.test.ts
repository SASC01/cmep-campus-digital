import { describe, expect, it } from "vitest"

import type { OpcionesDeEnVivo } from "../config/envivo.js"
import { ejecutarComprobacion } from "./comprobar-bbb.js"

// ENVIVO-01a, ronda 2 del tester: los filtros del script (T-01 y O-09) y el bucle de video (T-04).
// fetch falso; nunca el proveedor ni backend/.env.

const HOST = "aula-atq2.prueba"
const SECRETO = "8cd8ef52e8e101574e400365b55e11a6"

const opciones = (cambios: Partial<OpcionesDeEnVivo> = {}): OpcionesDeEnVivo => ({
  url: `https://${HOST}/bigbluebutton/`,
  secreto: SECRETO,
  algoritmo: "sha256",
  cupoPorSala: 50,
  tamanoMaximoMb: 4096,
  ...cambios,
})

const xml = (cuerpo: string) =>
  new Response(`<?xml version="1.0"?><response>${cuerpo}</response>`, {
    status: 200,
    headers: { "content-type": "text/xml" },
  })

const checksumDe = (url: string): string => {
  const valor = new URL(url).searchParams.get("checksum")
  if (valor === null) throw new Error(`ATQ: la llamada no lleva checksum: ${url.split("?")[0]}`)
  return valor
}

type Responder = (url: string) => Response

const correr = async (
  argumentos: string[],
  responder: Responder,
  cambios: Partial<OpcionesDeEnVivo> = {},
) => {
  const salida: string[] = []
  const peticiones: string[] = []
  const firmas: string[] = []
  const codigo = await ejecutarComprobacion(argumentos, {
    opciones: opciones(cambios),
    produccion: false,
    fetch: (async (entrada: string | URL | Request) => {
      const url = String(entrada)
      peticiones.push(url)
      const firma = new URL(url).searchParams.get("checksum")
      if (firma !== null) firmas.push(firma)
      return responder(url)
    }) as typeof globalThis.fetch,
    escribir: (linea) => salida.push(linea),
  })
  return { codigo, salida, peticiones, firmas, texto: salida.join("\n") }
}

describe("ATQ-VIVO-50: la salida del script no imprime una firma ni el secreto con forma permitida (T-01)", () => {
  it("ATQ-VIVO-50a: firma con un returncode que es la firma de la propia llamada no la imprime", async () => {
    const { texto, firmas } = await correr(["firma"], (url) =>
      xml(`<returncode>${checksumDe(url)}</returncode>`),
    )

    expect(firmas).toHaveLength(1)
    expect(texto).not.toContain(firmas[0] as string)
  })

  it("ATQ-VIVO-50b: firma con un messageKey que es la firma de la propia llamada no la imprime", async () => {
    const { texto, firmas } = await correr(["firma"], (url) =>
      xml(`<returncode>FAILED</returncode><messageKey>${checksumDe(url)}</messageKey>`),
    )

    expect(firmas).toHaveLength(1)
    expect(texto).not.toContain(firmas[0] as string)
  })

  it("ATQ-VIVO-50c: version con un bbbVersion que es el secreto en mayúsculas no lo imprime", async () => {
    const { texto } = await correr(["version"], () =>
      xml(
        `<returncode>SUCCESS</returncode><version>2.0</version><bbbVersion>${SECRETO.toUpperCase()}</bbbVersion>`,
      ),
    )

    expect(texto.toLowerCase()).not.toContain(SECRETO)
  })

  it("ATQ-VIVO-50d: grabaciones con una ruta cuyo segmento es la firma de la llamada no la imprime", async () => {
    const { texto, firmas } = await correr(["grabaciones", "campus-prueba-1"], (url) =>
      xml(
        `<returncode>SUCCESS</returncode><recordings><recording><recordID>r-1</recordID><meetingID>campus-prueba-1</meetingID><state>published</state><playback><format><type>video</type><url>https://${HOST}/v/${checksumDe(url)}/video.mp4</url></format></playback></recording></recordings>`,
      ),
    )

    expect(firmas).toHaveLength(1)
    expect(texto).not.toContain(firmas[0] as string)
  })
})

describe("ATQ-VIVO-51: los filtros del script, lo que resiste", () => {
  it("ATQ-VIVO-51: los datos legítimos se imprimen (recordID con hash y marca de tiempo, state, versión)", async () => {
    const recordId = "f2b4e3e1a0c9d8b7a6f5e4d3c2b1a09f8e7d6c5b-1700000000000"
    const { texto, codigo } = await correr(["grabaciones", "campus-prueba-1"], () =>
      xml(
        `<returncode>SUCCESS</returncode><recordings><recording><recordID>${recordId}</recordID><meetingID>campus-prueba-1</meetingID><state>published</state><startTime>1700000000000</startTime><endTime>1700000600000</endTime><playback><format><type>video</type><url>https://${HOST}/presentation/${recordId}/video/webcams.mp4?x=1</url></format></playback></recording></recordings>`,
      ),
    )

    expect(codigo).toBe(0)
    expect(texto).toContain(`recordID: ${recordId}`)
    expect(texto).toContain("state: published")
    expect(texto).toContain(
      `ruta /presentation/${recordId}/video/webcams.mp4; mismo host que BBB_URL: sí`,
    )
    expect(texto).not.toContain(HOST)
    expect(texto).not.toContain("x=1")
  })

  for (const [nombre, valor] of [
    ["el secreto tal cual", SECRETO],
    ["el host", HOST],
    ["el host en mayúsculas", HOST.toUpperCase()],
    ["host:puerto", `${HOST}:443`],
    ["un fragmento de 8 del secreto", SECRETO.slice(4, 12)],
  ] as const) {
    it(`ATQ-VIVO-51: version con un bbbVersion que es ${nombre} imprime «(sin dato legible)»`, async () => {
      const { texto } = await correr(["version"], () =>
        xml(
          `<returncode>SUCCESS</returncode><bbbVersion>${valor}</bbbVersion><version>2.0</version>`,
        ),
      )

      expect(texto).toContain("bbbVersion: (sin dato legible)")
      expect(texto).not.toContain(valor)
    })
  }

  it("ATQ-VIVO-51: un recordID o meetingID que es una URL o lleva el host no se imprime", async () => {
    const { texto } = await correr(["grabaciones", "campus-prueba-1"], () =>
      xml(
        `<returncode>SUCCESS</returncode><recordings><recording><recordID>https://${HOST}/x?checksum=1</recordID><meetingID>${HOST}</meetingID><state>https://otro/x</state></recording></recordings>`,
      ),
    )

    expect(texto).not.toContain(HOST)
    expect(texto).not.toContain("checksum")
    expect(texto).not.toContain("://")
  })

  it("ATQ-VIVO-51: un Content-Type con parámetros y el host en el subtipo no se imprime", async () => {
    const { texto } = await correr(["video", "r-1"], (url) => {
      if (url.includes("/api/getRecordings")) {
        return xml(
          `<returncode>SUCCESS</returncode><recordings><recording><recordID>r-1</recordID><meetingID>campus-prueba-1</meetingID><playback><format><type>video</type><url>https://${HOST}/v.mp4</url></format></playback></recording></recordings>`,
        )
      }
      return new Response(null, {
        status: 206,
        headers: { "content-type": `video/${HOST}; secreto=${SECRETO}` },
      })
    })

    expect(texto).toContain("Content-Type: (sin dato legible)")
    expect(texto).not.toContain(HOST)
    expect(texto).not.toContain(SECRETO)
  })
})

describe("ATQ-VIVO-52: video, cada rama de estado y cada Location (T-04)", () => {
  const grabacion = (urlDelVideo = `https://${HOST}/v.mp4`) =>
    xml(
      `<returncode>SUCCESS</returncode><recordings><recording><recordID>r-1</recordID><meetingID>campus-prueba-1</meetingID><playback><format><type>video</type><url>${urlDelVideo}</url></format></playback></recording></recordings>`,
    )

  const conVideo = (respuestas: Response[]) => {
    const cola = [...respuestas]
    return (url: string) => {
      if (url.includes("/api/getRecordings")) return grabacion()
      const siguiente = cola.shift()
      if (siguiente === undefined) throw new Error("ATQ: petición de video no prevista")
      return siguiente
    }
  }

  const parcial = (cabeceras: Record<string, string> = {}) =>
    new Response(new Uint8Array(4), { status: 206, headers: cabeceras })
  const salto = (status: number, location?: string) =>
    new Response(null, { status, headers: location === undefined ? {} : { location } })

  for (const status of [300, 304, 305, 306, 399]) {
    it(`ATQ-VIVO-52: un ${status} con Location al mismo host no se sigue (salida 1)`, async () => {
      const r = await correr(["video", "r-1"], conVideo([salto(status, "/otro.mp4"), parcial()]))

      expect(r.codigo).toBe(1)
      expect(r.peticiones.filter((p) => !p.includes("/api/"))).toHaveLength(1)
      expect(r.texto).not.toContain("sí, al mismo host")
    })
  }

  for (const [nombre, location] of [
    ["la misma URL con el host en mayúsculas", `https://${HOST.toUpperCase()}/v.mp4`],
    ["la misma URL con :443", `https://${HOST}:443/v.mp4`],
    ["solo blancos", "   "],
    ["la misma URL con un fragmento", "/v.mp4#otra-parte"],
  ] as const) {
    it(`ATQ-VIVO-52: un 302 a ${nombre} es «sin destino que seguir» (salida 1, sin volver a pedir)`, async () => {
      const r = await correr(["video", "r-1"], conVideo([salto(302, location), parcial()]))

      expect(r.codigo).toBe(1)
      expect(r.peticiones.filter((p) => !p.includes("/api/"))).toHaveLength(1)
      expect(r.texto).toContain("redirección: sin destino que seguir; no se sigue")
    })
  }

  it("ATQ-VIVO-52: un ciclo A → B → A se corta en el tercer salto", async () => {
    const r = await correr(
      ["video", "r-1"],
      conVideo([salto(302, "/b.mp4"), salto(302, "/v.mp4"), salto(302, "/b.mp4"), parcial()]),
    )

    expect(r.codigo).toBe(1)
    expect(r.peticiones.filter((p) => !p.includes("/api/"))).toHaveLength(3)
    expect(r.texto).toContain("redirección: más de 2 saltos; no se sigue")
  })

  it("ATQ-VIVO-52: un 200 sin Content-Type ni Content-Range sale con 0 y «(sin dato)»", async () => {
    const r = await correr(["video", "r-1"], conVideo([new Response("x", { status: 200 })]))

    expect(r.codigo).toBe(0)
    expect(r.texto).toContain("tamaño total: (sin dato)")
  })

  it("ATQ-VIVO-52: un 206 con Content-Range inválido sale con 0 y «(sin dato)»", async () => {
    const r = await correr(
      ["video", "r-1"],
      conVideo([parcial({ "content-type": "video/mp4", "content-range": "bytes 0-3/*" })]),
    )

    expect(r.codigo).toBe(0)
    expect(r.texto).toContain("tamaño total: (sin dato)")
    expect(r.texto).toContain("Content-Type: video/mp4")
  })
})

describe("ATQ-VIVO-53: F-01 de borrar, regresión", () => {
  it("ATQ-VIVO-53: con un recordID de prueba y deleteRecordings con returncode que es la firma, no la imprime", async () => {
    const r = await correr(["borrar", "r-1"], (url) => {
      if (url.includes("/api/getRecordings")) {
        return xml(
          `<returncode>SUCCESS</returncode><recordings><recording><recordID>r-1</recordID><meetingID>campus-prueba-1</meetingID></recording></recordings>`,
        )
      }
      return xml(`<returncode>FAILED</returncode><messageKey>${checksumDe(url)}</messageKey>`)
    })

    expect(r.codigo).toBe(1)
    expect(r.texto).toContain("borrada: no")
    expect(r.firmas).toHaveLength(2)
    for (const firma of r.firmas) expect(r.texto).not.toContain(firma)
  })
})
