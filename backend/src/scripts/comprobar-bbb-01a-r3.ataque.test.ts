import { createHash } from "node:crypto"

import { describe, expect, it } from "vitest"

import type { OpcionesDeEnVivo } from "../config/envivo.js"
import { ejecutarComprobacion } from "./comprobar-bbb.js"

// ENVIVO-01a, ronda 3 del tester: lo que el script todavía imprime (T-05), la comparación de
// «mismo recurso» (T-06) y que el script siga sirviendo para las comprobaciones 2 y 3 de §D-1.
// fetch falso; nunca el proveedor ni backend/.env.

const HOST = "aula-atq3.prueba"
const SECRETO = "8cd8ef52e8e101574e400365b55e11a6"
// Un recordID con la forma de BigBlueButton: sha1 de la reunión interna y marca de tiempo.
const RECORD_ID = "f2b4e3e1a0c9d8b7a6f5e4d3c2b1a09f8e7d6c5b-1700000000000"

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

const grabacionXml = (recordId: string, meetingId: string, formatos: string) =>
  `<returncode>SUCCESS</returncode><recordings><recording><recordID>${recordId}</recordID><meetingID>${meetingId}</meetingID><state>published</state><startTime>1700000000000</startTime><endTime>1700000600000</endTime><playback>${formatos}</playback></recording></recordings>`

const formatoXml = (tipo: string, url: string) =>
  `<format><type>${tipo}</type><url>${url.replaceAll("&", "&amp;")}</url></format>`

type Responder = (url: string, init: RequestInit | undefined) => Response

const correr = async (
  argumentos: string[],
  responder: Responder,
  cambios: Partial<OpcionesDeEnVivo> = {},
  produccion = false,
) => {
  const salida: string[] = []
  const peticiones: Array<{ url: string; init: RequestInit | undefined }> = []
  const codigo = await ejecutarComprobacion(argumentos, {
    opciones: opciones(cambios),
    produccion,
    fetch: (async (entrada: string | URL | Request, init?: RequestInit) => {
      const url = String(entrada)
      peticiones.push({ url, init })
      return responder(url, init)
    }) as typeof globalThis.fetch,
    escribir: (linea) => salida.push(linea),
  })
  const delVideo = peticiones.filter(({ url }) => !url.includes("/api/"))
  return { codigo, salida, peticiones, delVideo, texto: salida.join("\n") }
}

const parcial = () =>
  new Response(new Uint8Array(4), {
    status: 206,
    headers: { "content-type": "video/mp4", "content-range": "bytes 0-1023/52428800" },
  })
const salto = (location: string, status = 301) =>
  new Response(null, { status, headers: { location } })

// Un video cuya URL del formato es `inicial`; las respuestas del video, en orden.
const conVideo = (inicial: string, respuestas: Response[]): Responder => {
  const cola = [...respuestas]
  return (url) => {
    if (url.includes("/api/getRecordings")) {
      return xml(grabacionXml(RECORD_ID, "campus-prueba-abc", formatoXml("video", inicial)))
    }
    const siguiente = cola.shift()
    if (siguiente === undefined) throw new Error(`ATQ: petición de video no prevista`)
    return siguiente
  }
}

describe("ATQ-VIVO-90: una redirección legítima de la barra final se sigue (T-06, que no iguale recursos distintos)", () => {
  for (const [nombre, inicial, location] of [
    [
      "sin barra a con barra (directorio, 301)",
      `https://${HOST}/playback/video/${RECORD_ID}`,
      `/playback/video/${RECORD_ID}/`,
    ],
    [
      "con barra a sin barra (301)",
      `https://${HOST}/presentation/${RECORD_ID}/video/webcams.mp4/`,
      `/presentation/${RECORD_ID}/video/webcams.mp4`,
    ],
  ] as const) {
    it(`ATQ-VIVO-90: ${nombre}: se sigue y llega al video (salida 0, «sí, al mismo host»)`, async () => {
      const r = await correr(["video", RECORD_ID], conVideo(inicial, [salto(location), parcial()]))

      expect(r.delVideo).toHaveLength(2)
      expect(r.codigo).toBe(0)
      expect(r.texto).toContain("redirección: sí, al mismo host")
    })
  }

  for (const [nombre, location] of [
    ["la consulta en otro orden", "/a/v.mp4?b=2&a=1"],
    ["%2F en lugar de /", "/a%2Fv.mp4"],
    ["la misma ruta en otra caja", "/a/V.mp4?a=1&b=2"],
  ] as const) {
    it(`ATQ-VIVO-90: ${nombre} es otro recurso: se sigue`, async () => {
      const r = await correr(
        ["video", RECORD_ID],
        conVideo(`https://${HOST}/a/v.mp4?a=1&b=2`, [salto(location, 302), parcial()]),
      )

      expect(r.delVideo).toHaveLength(2)
      expect(r.codigo).toBe(0)
    })
  }
})

describe("ATQ-VIVO-91: «el mismo recurso» no se sigue, en cualquier salto (T-06)", () => {
  for (const [nombre, location] of [
    ["solo #x", "#x"],
    ["%7E en lugar de ~", "/a/%7Ev.mp4"],
    ["con ./ y ../ que vuelven a la misma", "/a/./b/../~v.mp4"],
    ["HTTPS y el host en mayúsculas con :443", `HTTPS://${HOST.toUpperCase()}:443/a/~v.mp4`],
  ] as const) {
    it(`ATQ-VIVO-91: en el primer salto, ${nombre} es «sin destino que seguir» (salida 1)`, async () => {
      const r = await correr(
        ["video", RECORD_ID],
        conVideo(`https://${HOST}/a/~v.mp4`, [salto(location, 302), parcial()]),
      )

      expect(r.codigo).toBe(1)
      expect(r.delVideo).toHaveLength(1)
      expect(r.texto).toContain("redirección: sin destino que seguir; no se sigue")
    })
  }

  it("ATQ-VIVO-91: A → B → B: el segundo salto apunta a sí mismo (dos peticiones, salida 1)", async () => {
    const r = await correr(
      ["video", RECORD_ID],
      conVideo(`https://${HOST}/a.mp4`, [salto("/b.mp4", 302), salto("/b.mp4#y", 302), parcial()]),
    )

    expect(r.codigo).toBe(1)
    expect(r.delVideo).toHaveLength(2)
    expect(r.texto).toContain("redirección: sin destino que seguir; no se sigue")
  })

  it("ATQ-VIVO-91: el video se pide con Range, sin cookies y redirect: manual (no pasa por el registro de firmas)", async () => {
    const r = await correr(["video", RECORD_ID], conVideo(`https://${HOST}/a.mp4`, [parcial()]))

    const video = r.delVideo[0]
    expect(video, "ATQ: no se pidió el video").toBeDefined()
    expect(video?.init?.redirect).toBe("manual")
    expect(new Headers(video?.init?.headers).get("range")).toBe("bytes=0-1023")
    expect(video?.init?.credentials ?? "same-origin").not.toBe("include")
    const api = r.peticiones.find(({ url }) => url.includes("/api/getRecordings"))
    expect(api?.init?.redirect).toBe("error")
    expect(api?.init?.signal).toBeInstanceOf(AbortSignal)
  })
})

describe("ATQ-VIVO-92: lo que el script imprime no lleva la firma ni el secreto (T-05)", () => {
  it("ATQ-VIVO-92: en sha1, un recordID con la forma de BigBlueButton cuyo hexadecimal es la firma de la llamada no se imprime", async () => {
    const r = await correr(
      ["grabaciones", "campus-prueba-abc"],
      (url) => {
        const firma = new URL(url).searchParams.get("checksum") ?? ""
        return xml(
          grabacionXml(
            `${firma}-1700000000000`,
            `campus-prueba-${firma.slice(0, 20)}`,
            formatoXml(
              "video",
              `https://${HOST}/presentation/${firma}-1700000000000/video/${SECRETO}.mp4`,
            ),
          ),
        )
      },
      { algoritmo: "sha1" },
    )

    const firma = new URL(r.peticiones[0]?.url ?? "x:").searchParams.get("checksum") ?? ""
    expect(firma).toMatch(/^[0-9a-f]{40}$/u)
    expect(r.texto).not.toContain(firma)
    expect(r.texto).not.toContain(firma.slice(0, 20))
    expect(r.texto).not.toContain(SECRETO)
  })

  it("ATQ-VIVO-92: un meetingID campus-prueba-<secreto en mayúsculas> y un archivo <host>.mp4 no se imprimen", async () => {
    const r = await correr(["grabaciones", "campus-prueba-abc"], () =>
      xml(
        grabacionXml(
          RECORD_ID,
          `campus-prueba-${SECRETO.toUpperCase()}`,
          formatoXml("video", `https://${HOST}/presentation/${HOST.split(".")[0]}.mp4`),
        ),
      ),
    )

    expect(r.texto.toLowerCase()).not.toContain(SECRETO)
    expect(r.texto).not.toContain(HOST.split(".")[0])
  })

  it("ATQ-VIVO-92: una firma sha256 de la llamada en la versión, partida en segmentos o con extensión, no se imprime", async () => {
    let firma = ""
    const r = await correr(["grabaciones", "campus-prueba-abc"], (url) => {
      firma = new URL(url).searchParams.get("checksum") ?? ""
      return xml(
        grabacionXml(
          RECORD_ID,
          "campus-prueba-abc",
          formatoXml("video", `https://${HOST}/${firma.slice(0, 32)}/${firma.slice(32)}.mp4`),
        ),
      )
    })

    expect(firma).toMatch(/^[0-9a-f]{64}$/u)
    expect(r.texto).not.toContain(firma.slice(0, 32))
    expect(r.texto).not.toContain(firma.slice(32))
  })
})

describe("ATQ-VIVO-93: el script sigue sirviendo para las comprobaciones (regresión de §D-1 y F-01)", () => {
  const SALIDA_DE_GRABACIONES = (recordId: string) =>
    grabacionXml(
      recordId,
      "campus-prueba-Q2h8xYk3_Lm-9pZtR4sVwA",
      formatoXml(
        "presentation",
        `https://${HOST}/playback/presentation/2.3/${recordId}?meetingId=x`,
      ) + formatoXml("video", `https://${HOST}/presentation/${recordId}/video/webcams.mp4`),
    )

  it("ATQ-VIVO-93: grabaciones imprime recordID, meetingID, estado, fechas, formatos, la forma de la ruta y «mismo host»", async () => {
    const r = await correr(["grabaciones", "campus-prueba-Q2h8xYk3_Lm-9pZtR4sVwA"], () =>
      xml(SALIDA_DE_GRABACIONES(RECORD_ID)),
    )

    expect(r.codigo).toBe(0)
    expect(r.salida).toEqual([
      `recordID: ${RECORD_ID}`,
      "meetingID: campus-prueba-Q2h8xYk3_Lm-9pZtR4sVwA",
      "state: published",
      "startTime: 2023-11-14T22:13:20.000Z",
      "endTime: 2023-11-14T22:23:20.000Z",
      `formato presentation: ruta /playback/presentation/2.3/${RECORD_ID}; mismo host que BBB_URL: sí`,
      `formato video: ruta /presentation/${RECORD_ID}/video/webcams.mp4; mismo host que BBB_URL: sí`,
    ])
  })

  it("ATQ-VIVO-93: video con 206 imprime formato, ruta, mismo host, redirección, estado, Content-Type y tamaño (salida 0)", async () => {
    const r = await correr(["video", RECORD_ID], (url) =>
      url.includes("/api/getRecordings") ? xml(SALIDA_DE_GRABACIONES(RECORD_ID)) : parcial(),
    )

    expect(r.codigo).toBe(0)
    expect(r.salida).toEqual([
      "formato: video",
      `ruta: /presentation/${RECORD_ID}/video/webcams.mp4`,
      "mismo host que BBB_URL: sí",
      "redirección: no",
      "estado HTTP: 206",
      "Content-Type: video/mp4",
      "tamaño total: 52428800 bytes",
    ])
  })

  it("ATQ-VIVO-93: borrar con un recordID real de una sala de prueba lo borra una sola vez (salida 0)", async () => {
    const r = await correr(["borrar", RECORD_ID], (url) =>
      url.includes("/api/getRecordings")
        ? xml(SALIDA_DE_GRABACIONES(RECORD_ID))
        : xml("<returncode>SUCCESS</returncode><deleted>true</deleted>"),
    )

    const borrados = r.peticiones.filter(({ url }) => url.includes("/api/deleteRecordings"))
    expect(r.codigo).toBe(0)
    expect(borrados).toHaveLength(1)
    expect(new URL(borrados[0]?.url ?? "x:").searchParams.getAll("recordID")).toEqual([RECORD_ID])
    expect(r.salida).toEqual(["borrada: sí", "returncode: SUCCESS"])
  })

  it("ATQ-VIVO-93: borrar con un recordID real de una clase (no de prueba) no borra; en production ni pregunta", async () => {
    const deClase = await correr(["borrar", RECORD_ID], () =>
      xml(grabacionXml(RECORD_ID, "a1b2c3d4-clase-real", "")),
    )
    const enProduccion = await correr(
      ["borrar", RECORD_ID],
      () => xml(SALIDA_DE_GRABACIONES(RECORD_ID)),
      {},
      true,
    )

    expect(deClase.peticiones.filter(({ url }) => url.includes("deleteRecordings"))).toHaveLength(0)
    expect(deClase.codigo).toBe(1)
    expect(enProduccion.peticiones).toHaveLength(0)
    expect(enProduccion.codigo).toBe(1)
  })

  it("ATQ-VIVO-93: crear imprime un solo enlace, de moderador, firmado con el secreto (vector aparte)", async () => {
    const r = await correr(["crear"], () =>
      xml("<returncode>SUCCESS</returncode><createTime>1700000000000</createTime>"),
    )

    const conUrl = r.salida.filter((linea) => linea.includes("://"))
    expect(r.codigo).toBe(0)
    expect(conUrl).toHaveLength(1)
    const enlace = new URL(conUrl[0] as string)
    expect(enlace.searchParams.get("role")).toBe("MODERATOR")
    const consulta = (conUrl[0] as string).split("?")[1]?.replace(/&checksum=[0-9a-f]+$/u, "") ?? ""
    expect(enlace.searchParams.get("checksum")).toBe(
      createHash("sha256").update(`join${consulta}${SECRETO}`).digest("hex"),
    )
    expect(r.texto).not.toContain(SECRETO)
  })

  it("ATQ-VIVO-93: version con una versión de BigBlueButton estable la imprime", async () => {
    const r = await correr(["version"], () =>
      xml(
        "<returncode>SUCCESS</returncode><version>2.0</version><apiVersion>2.0</apiVersion><bbbVersion>2.7.3</bbbVersion>",
      ),
    )

    expect(r.salida).toEqual(["bbbVersion: 2.7.3", "apiVersion: 2.0"])
  })
})
