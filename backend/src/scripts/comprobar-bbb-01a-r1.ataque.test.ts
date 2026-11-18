import { describe, expect, it } from "vitest"

import type { OpcionesDeEnVivo } from "../config/envivo.js"
import { ejecutarComprobacion } from "./comprobar-bbb.js"

// ENVIVO-01a, ronda 1 del tester: el script con un fetch falso; nunca llama al proveedor ni carga
// backend/.env. Centinelas: host de la cuenta, consulta, firma y secreto.

const HOST = "centinela-host-atq.prueba"
const CONSULTA = "centinela=1"
const SECRETO = "secreto-centinela-atq-script-01"
const FIRMA = "checksum=f1f1f1f1"
const ECO = `https://${HOST}/bigbluebutton/api/getRecordings?${CONSULTA}&${FIRMA} ${SECRETO}`

const opciones: OpcionesDeEnVivo = {
  url: `https://${HOST}/bigbluebutton/`,
  secreto: SECRETO,
  algoritmo: "sha256",
  cupoPorSala: 50,
  tamanoMaximoMb: 4096,
}

const xml = (cuerpo: string) =>
  new Response(`<?xml version="1.0"?><response>${cuerpo}</response>`, {
    status: 200,
    headers: { "content-type": "text/xml" },
  })

const escapar = (texto: string) => texto.replaceAll("&", "&amp;")

interface GrabacionFalsa {
  recordId: string
  meetingId: string
  video?: string
}

const recordingXml = ({ recordId, meetingId, video }: GrabacionFalsa) =>
  `<recording><recordID>${recordId}</recordID><meetingID>${meetingId}</meetingID><state>published</state><startTime>1700000000000</startTime><endTime>1700000600000</endTime><playback><format><type>video</type><url>${escapar(video ?? `https://${HOST}/presentation/${recordId}/video/webcams.mp4?${CONSULTA}`)}</url></format></playback></recording>`

interface Escenario {
  getRecordings?: () => Response
  grabaciones?: GrabacionFalsa[]
  respuestasDelVideo?: Response[]
  version?: () => Response
  create?: () => Response
}

const preparar = (escenario: Escenario = {}) => {
  const peticiones: string[] = []
  const salida: string[] = []
  const video = [...(escenario.respuestasDelVideo ?? [])]

  const fetchFalso = (async (entrada: string | URL | Request) => {
    const url = String(entrada)
    peticiones.push(url)
    const { pathname } = new URL(url)
    if (pathname === "/bigbluebutton/api") {
      return (
        escenario.version?.() ??
        xml("<returncode>SUCCESS</returncode><version>2.0</version><bbbVersion>2.7.3</bbbVersion>")
      )
    }
    if (pathname.endsWith("/api/getMeetings")) return xml("<returncode>SUCCESS</returncode>")
    if (pathname.endsWith("/api/create")) {
      return (
        escenario.create?.() ??
        xml("<returncode>SUCCESS</returncode><createTime>1700000000000</createTime>")
      )
    }
    if (pathname.endsWith("/api/getRecordings")) {
      if (escenario.getRecordings) return escenario.getRecordings()
      const grabaciones = escenario.grabaciones ?? []
      return xml(
        `<returncode>SUCCESS</returncode><recordings>${grabaciones.map(recordingXml).join("")}</recordings>`,
      )
    }
    if (pathname.endsWith("/api/deleteRecordings")) {
      return xml("<returncode>SUCCESS</returncode><deleted>true</deleted>")
    }
    const respuesta = video.shift()
    if (respuesta === undefined) throw new Error(`ATQ: petición no prevista: ${pathname}`)
    return respuesta
  }) as typeof fetch

  const correr = (argumentos: string[], produccion = false) =>
    ejecutarComprobacion(argumentos, {
      opciones,
      produccion,
      fetch: fetchFalso,
      escribir: (linea) => salida.push(linea),
      aleatorio: () => "atq123",
    })

  const borrados = () => peticiones.filter((url) => url.includes("/api/deleteRecordings"))

  return { peticiones, salida, correr, borrados }
}

const expectSalidaLimpia = (salida: readonly string[]) => {
  const texto = salida.join("\n")
  for (const prohibido of [HOST, CONSULTA, FIRMA, SECRETO, "checksum", "://"]) {
    expect(texto, `la salida contiene «${prohibido}»`).not.toContain(prohibido)
  }
}

const parcial = () =>
  new Response(new Uint8Array(16), {
    status: 206,
    headers: { "content-type": "video/mp4", "content-range": "bytes 0-15/1000" },
  })

const redireccion = (location: string) => new Response(null, { status: 302, headers: { location } })

describe("ATQ-VIVO-10: la salida del script cuando el proveedor repite la URL en el returncode", () => {
  const ecoFallido = () => xml(`<returncode>FAILED ${ECO}</returncode><messageKey>x</messageKey>`)

  const casos: Array<[string, string[], Escenario]> = [
    ["version", ["version"], { version: ecoFallido }],
    ["crear", ["crear"], { create: ecoFallido }],
    ["grabaciones", ["grabaciones", "campus-prueba-1"], { getRecordings: ecoFallido }],
    ["video", ["video", "r-1"], { getRecordings: ecoFallido }],
    ["borrar", ["borrar", "r-1"], { getRecordings: ecoFallido }],
  ]

  for (const [nombre, argumentos, escenario] of casos) {
    it(`ATQ-VIVO-10: ${nombre} con FAILED que repite la URL no imprime host, consulta, firma ni secreto`, async () => {
      const { salida, correr, borrados } = preparar(escenario)

      expect(await correr(argumentos)).toBe(1)

      expect(salida.length, "ATQ: el script no imprimió nada").toBeGreaterThan(0)
      expectSalidaLimpia(salida)
      expect(borrados()).toHaveLength(0)
    })
  }

  it("ATQ-VIVO-10: firma con un returncode que repite la URL no la imprime (legible)", async () => {
    const salida: string[] = []
    const codigo = await ejecutarComprobacion(["firma"], {
      opciones,
      produccion: false,
      fetch: (async () => xml(`<returncode>${ECO}</returncode>`)) as typeof fetch,
      escribir: (linea) => salida.push(linea),
    })

    expect(codigo).toBe(1)
    expect(salida.length).toBeGreaterThan(0)
    expectSalidaLimpia(salida)
  })
})

describe("ATQ-VIVO-11: borrar solo borra una grabación de prueba, exacta, una vez", () => {
  it("ATQ-VIVO-11: con NODE_ENV=production no hace ninguna petición, aunque el id sea de prueba", async () => {
    const { peticiones, salida, correr } = preparar({
      grabaciones: [{ recordId: "r-1", meetingId: "campus-prueba-1" }],
    })

    expect(await correr(["borrar", "r-1"], true)).toBe(1)

    expect(peticiones).toHaveLength(0)
    expect(salida.join("\n")).toContain("production")
  })

  it("ATQ-VIVO-11: una reunión que contiene campus-prueba- pero no empieza con él no se borra", async () => {
    const { salida, correr, borrados } = preparar({
      grabaciones: [{ recordId: "r-1", meetingId: "clase-real-campus-prueba-1" }],
    })

    expect(await correr(["borrar", "r-1"])).toBe(1)

    expect(borrados()).toHaveLength(0)
    expect(salida).toContain("borrada: no (no es una grabación de prueba)")
  })

  it("ATQ-VIVO-11: el prefijo en otra caja (Campus-Prueba-) no cuenta como de prueba", async () => {
    const { correr, borrados } = preparar({
      grabaciones: [{ recordId: "r-1", meetingId: "Campus-Prueba-1" }],
    })

    expect(await correr(["borrar", "r-1"])).toBe(1)

    expect(borrados()).toHaveLength(0)
  })

  it("ATQ-VIVO-11: varias grabaciones, la exacta es de una clase real y otra (sufijo) es de prueba: no se borra", async () => {
    const { correr, borrados } = preparar({
      grabaciones: [
        { recordId: "r-1-extra", meetingId: "campus-prueba-1" },
        { recordId: "r-1", meetingId: "clase-real" },
        { recordId: "x-r-1", meetingId: "campus-prueba-2" },
      ],
    })

    expect(await correr(["borrar", "r-1"])).toBe(1)

    expect(borrados()).toHaveLength(0)
  })

  it("ATQ-VIVO-11: getRecordings sin ninguna grabación (noRecordings) no borra", async () => {
    const { correr, borrados } = preparar({
      getRecordings: () =>
        xml(
          "<returncode>SUCCESS</returncode><recordings></recordings><messageKey>noRecordings</messageKey>",
        ),
    })

    expect(await correr(["borrar", "r-1"])).toBe(1)

    expect(borrados()).toHaveLength(0)
  })

  it("ATQ-VIVO-11: getRecordings con HTTP 500 no borra", async () => {
    const { correr, borrados } = preparar({
      getRecordings: () => new Response("x", { status: 500 }),
    })

    expect(await correr(["borrar", "r-1"])).toBe(1)

    expect(borrados()).toHaveLength(0)
  })

  it("ATQ-VIVO-11: argumentos repetidos (borrar r-1 r-2 borrar r-3) borran solo r-1, con una sola llamada", async () => {
    const { correr, borrados } = preparar({
      grabaciones: [{ recordId: "r-1", meetingId: "campus-prueba-1" }],
    })

    expect(await correr(["borrar", "r-1", "r-2", "borrar", "r-3"])).toBe(0)

    const llamadas = borrados()
    expect(llamadas).toHaveLength(1)
    expect(new URL(llamadas[0] as string).searchParams.getAll("recordID")).toEqual(["r-1"])
  })

  for (const malicioso of [
    "r-1,r-2",
    "r-1%2Cr-2",
    "r-1 r-2",
    "r-1&recordID=r-2",
    "r-1;r-2",
    "../r-1",
    "r-1\nr-2",
    "",
    " ",
    "r-ñ",
    "r-1/",
    "a".repeat(257),
  ]) {
    it(`ATQ-VIVO-11: borrar ${JSON.stringify(malicioso).slice(0, 30)} no llama al proveedor e imprime el uso`, async () => {
      const { peticiones, salida, correr } = preparar({
        grabaciones: [{ recordId: malicioso, meetingId: "campus-prueba-1" }],
      })

      expect(await correr(["borrar", malicioso])).toBe(1)

      expect(peticiones).toHaveLength(0)
      expect(salida.join("\n")).toContain("Uso:")
    })
  }
})

describe("ATQ-VIVO-12: video y el host de la cuenta", () => {
  const rechazados = [
    `https://${HOST}.otro.prueba/v.mp4`,
    `https://otro-${HOST}/v.mp4`,
    `https://${HOST}:8443/v.mp4`,
    `https://${HOST}./v.mp4`,
    `https://${HOST}@otro.prueba/v.mp4`,
    `ftp://${HOST}/v.mp4`,
    `//otro.prueba/v.mp4`,
    `/v.mp4`,
  ]

  for (const url of rechazados) {
    it(`ATQ-VIVO-12: un formato en ${url.replace(HOST, "<host>")} no se pide`, async () => {
      const { peticiones, salida, correr } = preparar({
        grabaciones: [{ recordId: "r-1", meetingId: "campus-prueba-1", video: url }],
      })

      expect(await correr(["video", "r-1"])).toBe(1)

      expect(peticiones.filter((p) => !p.includes("/api/"))).toHaveLength(0)
      expectSalidaLimpia(salida)
    })
  }

  it("ATQ-VIVO-12: el host en mayúsculas y el puerto por omisión explícito cuentan como el mismo host", async () => {
    const { salida, correr } = preparar({
      grabaciones: [
        {
          recordId: "r-1",
          meetingId: "campus-prueba-1",
          video: `https://${HOST.toUpperCase()}:443/v.mp4`,
        },
      ],
      respuestasDelVideo: [parcial()],
    })

    expect(await correr(["video", "r-1"])).toBe(0)

    expect(salida).toContain("mismo host que BBB_URL: sí")
    expectSalidaLimpia(salida)
  })

  for (const location of [
    `https://${HOST}.otro.prueba/v.mp4`,
    `https://${HOST}:8443/v.mp4`,
    `https://${HOST}@otro.prueba/v.mp4`,
    `//otro.prueba/v.mp4`,
    "javascript:alert(1)",
  ]) {
    it(`ATQ-VIVO-12: una redirección a ${JSON.stringify(location.replace(HOST, "<host>"))} no se sigue`, async () => {
      const { peticiones, salida, correr } = preparar({
        grabaciones: [{ recordId: "r-1", meetingId: "campus-prueba-1" }],
        respuestasDelVideo: [redireccion(location), parcial()],
      })

      expect(await correr(["video", "r-1"])).toBe(1)

      expect(peticiones.filter((p) => !p.includes("/api/"))).toHaveLength(1)
      expect(salida).toContain("redirección: sí, a otro host")
      expectSalidaLimpia(salida)
    })
  }

  for (const [nombre, respuesta] of [
    ["302 sin Location", () => new Response(null, { status: 302 })],
    ["302 con Location vacía", () => redireccion("")],
    ["304 sin Location", () => new Response(null, { status: 304 })],
  ] as const) {
    it(`ATQ-VIVO-12: un ${nombre} no se informa como redirección al mismo host ni se vuelve a pedir`, async () => {
      const { peticiones, salida, correr } = preparar({
        grabaciones: [{ recordId: "r-1", meetingId: "campus-prueba-1" }],
        respuestasDelVideo: [respuesta(), parcial()],
      })

      expect(await correr(["video", "r-1"])).toBe(1)

      expect(peticiones.filter((p) => !p.includes("/api/"))).toHaveLength(1)
      expect(salida).not.toContain("redirección: sí, al mismo host")
      expectSalidaLimpia(salida)
    })
  }

  it("ATQ-VIVO-12: dos saltos al mismo host se siguen; el tercero no", async () => {
    const { peticiones, salida, correr } = preparar({
      grabaciones: [{ recordId: "r-1", meetingId: "campus-prueba-1" }],
      respuestasDelVideo: [
        redireccion(`/a.mp4?${CONSULTA}`),
        redireccion(`/b.mp4?${CONSULTA}`),
        redireccion(`/c.mp4?${CONSULTA}`),
        parcial(),
      ],
    })

    expect(await correr(["video", "r-1"])).toBe(1)

    expect(peticiones.filter((p) => !p.includes("/api/"))).toHaveLength(3)
    expectSalidaLimpia(salida)
  })

  it("ATQ-VIVO-12: video con el Content-Type y el Content-Range con la URL no los imprime", async () => {
    const { salida, correr } = preparar({
      grabaciones: [{ recordId: "r-1", meetingId: "campus-prueba-1" }],
      respuestasDelVideo: [
        new Response(new Uint8Array(4), {
          status: 206,
          headers: {
            "content-type": `video/mp4; url=${ECO}`,
            "content-range": `bytes 0-3/${ECO}`,
          },
        }),
      ],
    })

    expect(await correr(["video", "r-1"])).toBe(0)

    expectSalidaLimpia(salida)
  })
})

describe("ATQ-VIVO-13: crear imprime un solo enlace, de moderador", () => {
  it("ATQ-VIVO-13: una sola línea con URL y checksum; es join con role=MODERATOR y meetingID campus-prueba-", async () => {
    const { salida, correr } = preparar()

    expect(await correr(["crear", "extra", "--rol=VIEWER"])).toBe(0)

    const conUrl = salida.filter((linea) => linea.includes("://") || linea.includes("checksum"))
    expect(conUrl).toHaveLength(1)
    const enlace = new URL(conUrl[0] as string)
    expect(enlace.pathname).toBe("/bigbluebutton/api/join")
    expect(enlace.searchParams.get("role")).toBe("MODERATOR")
    expect(enlace.searchParams.get("meetingID")).toBe("campus-prueba-atq123")
    expect(salida.join("\n")).not.toContain(SECRETO)
  })

  it("ATQ-VIVO-13: si create falla, no imprime ningún enlace", async () => {
    const { salida, correr } = preparar({
      create: () => xml(`<returncode>SUCCESS</returncode><createTime>no</createTime>`),
    })

    expect(await correr(["crear"])).toBe(1)

    expectSalidaLimpia(salida)
  })

  for (const argumentos of [[], [""], ["CREAR"], ["crear "], ["--", "crear"], ["ayuda"]]) {
    it(`ATQ-VIVO-13: ${JSON.stringify(argumentos)} imprime el uso sin llamar al proveedor`, async () => {
      const { peticiones, salida, correr } = preparar()

      expect(await correr(argumentos)).toBe(1)

      expect(peticiones).toHaveLength(0)
      expect(salida.join("\n")).toContain("Uso:")
    })
  }
})
