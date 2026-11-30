import { describe, expect, it } from "vitest"

import type { OpcionesDeEnVivo } from "../config/envivo.js"
import { ejecutarComprobacion } from "./comprobar-bbb.js"

// ENVIVO-01a (VIVO-1A14 y VIVO-1A16): el script con un fetch falso; nunca llama al proveedor.
// Centinelas (§E1.7): el host de la cuenta, una consulta en las URL de las respuestas y el secreto.
// Salvo el enlace de `crear`, ninguna salida los contiene, ni un checksum.

const HOST_CENTINELA = "centinela-host.prueba"
const CONSULTA_CENTINELA = "centinela=1"
const SECRETO_CENTINELA = "secreto-centinela-del-script-01"

const opciones: OpcionesDeEnVivo = {
  url: `https://${HOST_CENTINELA}/bigbluebutton/`,
  secreto: SECRETO_CENTINELA,
  algoritmo: "sha256",
  cupoPorSala: 50,
  tamanoMaximoMb: 4096,
}

const xml = (cuerpo: string) =>
  new Response(`<?xml version="1.0"?><response>${cuerpo}</response>`, {
    status: 200,
    headers: { "content-type": "text/xml" },
  })

const grabacionXml = (recordId: string, meetingId: string, urlDelVideo: string) =>
  `<recording><recordID>${recordId}</recordID><meetingID>${meetingId}</meetingID><state>published</state><startTime>1700000000000</startTime><endTime>1700000600000</endTime><playback><format><type>presentation</type><url>https://${HOST_CENTINELA}/playback/presentation/2.3/${recordId}?${CONSULTA_CENTINELA}</url></format><format><type>video</type><url>${urlDelVideo.replaceAll("&", "&amp;")}</url></format></playback></recording>`

const videoDe = (recordId: string) =>
  `https://${HOST_CENTINELA}/presentation/${recordId}/video/webcams.mp4?${CONSULTA_CENTINELA}&b=2`

interface Escenario {
  meetingIdDeLaGrabacion?: string
  hayGrabacion?: boolean
  urlDelVideo?: string
  respuestasDelVideo?: Response[]
  deleteRecordings?: string
  fallar?: boolean
}

interface Peticion {
  url: string
  init: RequestInit | undefined
}

const preparar = (escenario: Escenario = {}) => {
  const peticiones: Peticion[] = []
  const salida: string[] = []
  const respuestasDelVideo = [...(escenario.respuestasDelVideo ?? [])]
  const recordId = "r-1"
  const urlDelVideo = escenario.urlDelVideo ?? videoDe(recordId)

  const fetchFalso = async (entrada: string | URL | Request, init?: RequestInit) => {
    const url = String(entrada)
    peticiones.push({ url, init })
    if (escenario.fallar) {
      throw new TypeError(`fetch failed ${url} ${SECRETO_CENTINELA}`)
    }
    const { pathname } = new URL(url)
    if (pathname === "/bigbluebutton/api") {
      return xml(
        "<returncode>SUCCESS</returncode><version>2.0</version><apiVersion>2.0</apiVersion><bbbVersion>2.7.3</bbbVersion>",
      )
    }
    if (pathname.endsWith("/api/getMeetings")) {
      return xml("<returncode>SUCCESS</returncode><meetings/>")
    }
    if (pathname.endsWith("/api/create")) {
      return xml(
        "<returncode>SUCCESS</returncode><meetingID>x</meetingID><createTime>1700000000000</createTime>",
      )
    }
    if (pathname.endsWith("/api/getRecordings")) {
      if (escenario.hayGrabacion === false) {
        return xml(
          "<returncode>SUCCESS</returncode><recordings></recordings><messageKey>noRecordings</messageKey>",
        )
      }
      return xml(
        `<returncode>SUCCESS</returncode><recordings>${grabacionXml(recordId, escenario.meetingIdDeLaGrabacion ?? "campus-prueba-xyz", urlDelVideo)}</recordings>`,
      )
    }
    if (pathname.endsWith("/api/deleteRecordings")) {
      return xml(
        escenario.deleteRecordings ?? "<returncode>SUCCESS</returncode><deleted>true</deleted>",
      )
    }
    const respuesta = respuestasDelVideo.shift()
    if (respuesta === undefined) throw new Error(`Petición no prevista en la prueba: ${pathname}`)
    return respuesta
  }

  const correr = (argumentos: string[], produccion = false) =>
    ejecutarComprobacion(argumentos, {
      opciones,
      produccion,
      fetch: fetchFalso as typeof fetch,
      escribir: (linea) => salida.push(linea),
      aleatorio: () => "abc123",
    })

  return { peticiones, salida, correr }
}

const videoParcial = () =>
  new Response(new Uint8Array(1024), {
    status: 206,
    headers: { "content-type": "video/mp4", "content-range": "bytes 0-1023/52428800" },
  })

const redireccion = (destino: string) =>
  new Response(null, { status: 302, headers: { location: destino } })

const expectSinCentinelas = (salida: string[]) => {
  const texto = salida.join("\n")
  expect(texto).not.toContain(HOST_CENTINELA)
  expect(texto).not.toContain(CONSULTA_CENTINELA)
  expect(texto).not.toContain(SECRETO_CENTINELA)
  expect(texto).not.toContain("checksum")
  expect(texto).not.toMatch(/https?:\/\//u)
}

const llamadasA = (peticiones: Peticion[], llamada: string) =>
  peticiones.filter(({ url }) => new URL(url).pathname.endsWith(`/api/${llamada}`))

describe("scripts/comprobar-bbb (VIVO-1A14)", () => {
  it("VIVO-1A14: version pide la raíz de la API sin firmar e imprime la versión, sin URL", async () => {
    const { peticiones, salida, correr } = preparar()

    expect(await correr(["version"])).toBe(0)

    expect(peticiones.map(({ url }) => url)).toEqual([
      `https://${HOST_CENTINELA}/bigbluebutton/api`,
    ])
    expect(salida).toContain("bbbVersion: 2.7.3")
    expect(salida).toContain("apiVersion: 2.0")
    expectSinCentinelas(salida)
  })

  it("VIVO-1A14: firma llama a getMeetings firmado e imprime el resultado y el algoritmo, sin URL", async () => {
    const { peticiones, salida, correr } = preparar()

    expect(await correr(["firma"])).toBe(0)

    expect(llamadasA(peticiones, "getMeetings")).toHaveLength(1)
    expect(salida).toContain("firma con sha256: SUCCESS")
    expectSinCentinelas(salida)
  })

  it("VIVO-1A14: crear abre una sala campus-prueba- e imprime un solo enlace, de moderador, y ningún otro checksum", async () => {
    const { peticiones, salida, correr } = preparar()

    expect(await correr(["crear"])).toBe(0)

    const [create] = llamadasA(peticiones, "create")
    expect(create).toBeDefined()
    expect(new URL(create?.url ?? "").searchParams.get("meetingID")).toBe("campus-prueba-abc123")
    expect(salida).toContain("meetingID: campus-prueba-abc123")

    const texto = salida.join("\n")
    const lineasConEnlace = salida.filter((linea) => /https?:\/\//u.test(linea))
    expect(lineasConEnlace).toHaveLength(1)
    expect(texto.match(/checksum=/gu)).toHaveLength(1)
    const enlace = new URL(lineasConEnlace[0] ?? "")
    expect(enlace.pathname).toBe("/bigbluebutton/api/join")
    expect(enlace.searchParams.get("role")).toBe("MODERATOR")
    expect(enlace.searchParams.get("meetingID")).toBe("campus-prueba-abc123")
    expect(enlace.searchParams.get("createTime")).toBe("1700000000000")
    expect(texto).toContain("solo para tu navegador")
    expect(texto).not.toContain(SECRETO_CENTINELA)
  })

  it("VIVO-1A14: grabaciones imprime recordID, estado, fechas y la forma de cada ruta, sin host ni consulta", async () => {
    const { peticiones, salida, correr } = preparar()

    expect(await correr(["grabaciones", "campus-prueba-xyz"])).toBe(0)

    const [getRecordings] = llamadasA(peticiones, "getRecordings")
    expect(new URL(getRecordings?.url ?? "").searchParams.get("meetingID")).toBe(
      "campus-prueba-xyz",
    )
    expect(salida).toContain("recordID: (sin dato legible)")
    expect(salida).toContain("state: published")
    expect(salida).toContain("startTime: 2023-11-14T22:13:20.000Z")
    expect(salida).toContain(
      "formato video: ruta /presentation/(otro)/video/webcams.mp4; mismo host que BBB_URL: sí",
    )
    expect(salida).toContain(
      "formato presentation: ruta /playback/presentation/2.3/(otro); mismo host que BBB_URL: sí",
    )
    expectSinCentinelas(salida)
  })

  it("VIVO-1A14: video hace un GET con Range: bytes=0-1023, sin cookies ni redirección automática, e imprime el resultado sin URL", async () => {
    const { peticiones, salida, correr } = preparar({ respuestasDelVideo: [videoParcial()] })

    expect(await correr(["video", "r-1"])).toBe(0)

    const pedidoDelVideo = peticiones.at(-1)
    expect(pedidoDelVideo?.url).toBe(videoDe("r-1"))
    const encabezados = new Headers(pedidoDelVideo?.init?.headers)
    expect(encabezados.get("range")).toBe("bytes=0-1023")
    expect(encabezados.has("cookie")).toBe(false)
    expect(encabezados.has("authorization")).toBe(false)
    expect(pedidoDelVideo?.init?.redirect).toBe("manual")
    expect(salida).toContain("ruta: /presentation/(otro)/video/webcams.mp4")
    expect(salida).toContain("mismo host que BBB_URL: sí")
    expect(salida).toContain("redirección: no")
    expect(salida).toContain("estado HTTP: 206")
    expect(salida).toContain("Content-Type: video/mp4")
    expect(salida).toContain("tamaño total: 52428800 bytes")
    expectSinCentinelas(salida)
  })

  it("VIVO-1A14: video rechaza un formato de un host distinto del de BBB_URL sin pedirlo", async () => {
    const { peticiones, salida, correr } = preparar({
      urlDelVideo: `https://otro-host.prueba/video.mp4?${CONSULTA_CENTINELA}`,
    })

    expect(await correr(["video", "r-1"])).toBe(1)

    expect(peticiones.some(({ url }) => url.includes("otro-host.prueba"))).toBe(false)
    expect(salida).toContain("mismo host que BBB_URL: no")
    expect(salida.join("\n")).not.toContain("otro-host.prueba")
    expectSinCentinelas(salida)
  })

  it("VIVO-1A14: video sigue una redirección al mismo host y lo informa", async () => {
    const { peticiones, salida, correr } = preparar({
      respuestasDelVideo: [
        redireccion(`https://${HOST_CENTINELA}/otra/ruta.mp4?${CONSULTA_CENTINELA}`),
        videoParcial(),
      ],
    })

    expect(await correr(["video", "r-1"])).toBe(0)

    expect(peticiones.at(-1)?.url).toBe(
      `https://${HOST_CENTINELA}/otra/ruta.mp4?${CONSULTA_CENTINELA}`,
    )
    expect(new Headers(peticiones.at(-1)?.init?.headers).get("range")).toBe("bytes=0-1023")
    expect(salida).toContain("redirección: sí, al mismo host")
    expect(salida).toContain("estado HTTP: 206")
    expectSinCentinelas(salida)
  })

  it("VIVO-1A14: video no sigue una redirección a otro host y lo informa", async () => {
    const { peticiones, salida, correr } = preparar({
      respuestasDelVideo: [redireccion(`https://cdn.otro-host.prueba/v.mp4?${CONSULTA_CENTINELA}`)],
    })

    expect(await correr(["video", "r-1"])).toBe(1)

    expect(peticiones.some(({ url }) => url.includes("otro-host.prueba"))).toBe(false)
    expect(salida).toContain("redirección: sí, a otro host")
    expect(salida.join("\n")).not.toContain("otro-host.prueba")
    expectSinCentinelas(salida)
  })

  it("VIVO-1A14: video se detiene en el tercer salto", async () => {
    const mismo = (n: number) => redireccion(`https://${HOST_CENTINELA}/salto-${n}.mp4`)
    const { peticiones, salida, correr } = preparar({
      respuestasDelVideo: [mismo(1), mismo(2), mismo(3)],
    })

    expect(await correr(["video", "r-1"])).toBe(1)

    expect(peticiones.filter(({ url }) => url.includes("/salto-"))).toHaveLength(2)
    expect(salida).toContain("redirección: más de 2 saltos; no se sigue")
    expectSinCentinelas(salida)
  })

  it("VIVO-1A14: ningún subcomando imprime el secreto, ni cuando el proveedor falla", async () => {
    const subcomandos = [
      ["version"],
      ["firma"],
      ["crear"],
      ["grabaciones", "campus-prueba-xyz"],
      ["video", "r-1"],
      ["borrar", "r-1"],
    ]
    for (const argumentos of subcomandos) {
      const { salida, correr } = preparar({ fallar: true })

      expect(await correr(argumentos)).toBe(1)

      expect(salida.join("\n")).not.toContain(SECRETO_CENTINELA)
      expectSinCentinelas(salida)
      expect(salida).toContain(
        "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos.",
      )
    }
  })

  it("VIVO-1A14: sin subcomando o con uno desconocido imprime el uso y no llama al proveedor", async () => {
    for (const argumentos of [[], ["otro"], ["grabaciones"], ["video"], ["borrar"]]) {
      const { peticiones, salida, correr } = preparar()

      expect(await correr(argumentos)).toBe(1)

      expect(peticiones).toHaveLength(0)
      expect(salida.join("\n")).toContain("npm run envivo:comprobar --")
    }
  })
})

describe("scripts/comprobar-bbb: borrar (VIVO-1A16)", () => {
  it("VIVO-1A16: borrar firma deleteRecordings con el recordID de una grabación de prueba e informa el returncode, sin URL ni checksum", async () => {
    const { peticiones, salida, correr } = preparar()

    expect(await correr(["borrar", "r-1"])).toBe(0)

    const [getRecordings] = llamadasA(peticiones, "getRecordings")
    expect(new URL(getRecordings?.url ?? "").searchParams.get("recordID")).toBe("r-1")
    const borrados = llamadasA(peticiones, "deleteRecordings")
    expect(borrados).toHaveLength(1)
    const pedido = new URL(borrados[0]?.url ?? "")
    expect(pedido.searchParams.get("recordID")).toBe("r-1")
    expect(pedido.searchParams.get("checksum")).toMatch(/^[0-9a-f]{64}$/u)
    expect(salida).toContain("borrada: sí")
    expect(salida).toContain("returncode: SUCCESS")
    expectSinCentinelas(salida)
  })

  it("VIVO-1A16: borrar informa «borrada: no» y el returncode cuando el proveedor no la borra", async () => {
    const { salida, correr } = preparar({
      deleteRecordings: "<returncode>FAILED</returncode><messageKey>notFound</messageKey>",
    })

    expect(await correr(["borrar", "r-1"])).toBe(1)

    expect(salida).toContain("borrada: no")
    expect(salida).toContain("returncode: FAILED (notFound)")
    expectSinCentinelas(salida)
  })

  it("VIVO-1A16 (F-01): borrar se niega con NODE_ENV=production, sin llamar al proveedor", async () => {
    const { peticiones, salida, correr } = preparar()

    expect(await correr(["borrar", "r-1"], true)).toBe(1)

    expect(peticiones).toHaveLength(0)
    expect(salida).toContain("borrar no corre con NODE_ENV=production.")
    expect(salida).not.toContain("borrada: sí")
  })

  it("VIVO-1A16 (F-01): una grabación cuya reunión no empieza con campus-prueba- no se borra", async () => {
    for (const meetingId of ["clase-real-123", "x-campus-prueba-1", "CAMPUS-PRUEBA-1"]) {
      const { peticiones, salida, correr } = preparar({ meetingIdDeLaGrabacion: meetingId })

      expect(await correr(["borrar", "r-1"])).toBe(1)

      expect(llamadasA(peticiones, "deleteRecordings")).toHaveLength(0)
      expect(salida).toContain("borrada: no (no es una grabación de prueba)")
      expect(salida.join("\n")).not.toContain(meetingId)
    }
  })

  it("VIVO-1A16 (F-01): un recordID que el proveedor no conoce no se borra", async () => {
    const { peticiones, salida, correr } = preparar({ hayGrabacion: false })

    expect(await correr(["borrar", "r-1"])).toBe(1)

    expect(llamadasA(peticiones, "deleteRecordings")).toHaveLength(0)
    expect(salida).toContain("borrada: no (no es una grabación de prueba)")
  })

  it("VIVO-1A16 (F-01): si getRecordings devuelve otro recordID (prefijo), no se borra", async () => {
    const { peticiones, salida, correr } = preparar()

    expect(await correr(["borrar", "r"])).toBe(1)

    expect(llamadasA(peticiones, "deleteRecordings")).toHaveLength(0)
    expect(salida).toContain("borrada: no (no es una grabación de prueba)")
  })

  it("VIVO-1A16: un recordID con coma u otro separador no llega al proveedor", async () => {
    for (const recordId of ["r-1,r-2", "r-1&x=1", "r 1", ""]) {
      const { peticiones, salida, correr } = preparar()

      expect(await correr(["borrar", recordId])).toBe(1)

      expect(peticiones).toHaveLength(0)
      expect(salida).not.toContain("borrada: sí")
    }
  })
})

// Corrección de la ronda 1 (T-01, O-09 y T-04): hermanos que las *.ataque del tester no cubren.
const correrCon = async (argumentos: string[], respuesta: () => Response) => {
  const salida: string[] = []
  const codigo = await ejecutarComprobacion(argumentos, {
    opciones,
    produccion: false,
    fetch: (async () => respuesta()) as typeof fetch,
    escribir: (linea) => salida.push(linea),
  })
  return { codigo, salida }
}

describe("scripts/comprobar-bbb: lo que el proveedor devuelve no se imprime si repite el host o el secreto (VIVO-1A14, T-01)", () => {
  it("VIVO-1A14 (T-01): version no imprime un bbbVersion o apiVersion que repite el secreto o el host", async () => {
    const { codigo, salida } = await correrCon(["version"], () =>
      xml(
        `<returncode>SUCCESS</returncode><version>${HOST_CENTINELA}</version><bbbVersion>${SECRETO_CENTINELA}</bbbVersion>`,
      ),
    )

    expect(codigo).toBe(0)
    expect(salida).toContain("bbbVersion: (sin dato legible)")
    expect(salida).toContain("apiVersion: (sin dato legible)")
    expectSinCentinelas(salida)
  })

  it("VIVO-1A14 (T-01): firma no imprime un returncode o un messageKey que repite el secreto", async () => {
    for (const cuerpo of [
      `<returncode>FAILED</returncode><messageKey>${SECRETO_CENTINELA}</messageKey>`,
      `<returncode>${SECRETO_CENTINELA}</returncode>`,
    ]) {
      const { codigo, salida } = await correrCon(["firma"], () => xml(cuerpo))

      expect(codigo).toBe(1)
      expect(salida.length).toBeGreaterThan(0)
      expectSinCentinelas(salida)
    }
  })

  it("VIVO-1A14 (O-09): grabaciones no imprime una ruta ni un meetingID que repiten el host o el secreto", async () => {
    for (const urlDelVideo of [
      `https://${HOST_CENTINELA}/${SECRETO_CENTINELA}/video.mp4`,
      `https://${HOST_CENTINELA}/${HOST_CENTINELA}/video.mp4`,
      `https://${HOST_CENTINELA}//otro.prueba/video.mp4`,
      `https://${HOST_CENTINELA}/a%2F%2Fb/video.mp4`,
    ]) {
      const { salida, correr } = preparar({
        urlDelVideo,
        meetingIdDeLaGrabacion: SECRETO_CENTINELA,
      })

      expect(await correr(["grabaciones", "campus-prueba-xyz"])).toBe(0)

      expect(
        salida.some((linea) =>
          /^formato video: ruta \/.*\(otro\).*; mismo host que BBB_URL: sí$/u.test(linea),
        ),
      ).toBe(true)
      expect(salida).toContain("meetingID: (sin dato legible)")
      expectSinCentinelas(salida)
    }
  })

  it("VIVO-1A14 (T-01): video no imprime un Content-Type que repite el host", async () => {
    const { salida, correr } = preparar({
      respuestasDelVideo: [
        new Response(new Uint8Array(4), {
          status: 206,
          headers: { "content-type": `video/${HOST_CENTINELA}`, "content-range": "bytes 0-3/9" },
        }),
      ],
    })

    expect(await correr(["video", "r-1"])).toBe(0)

    expect(salida).toContain("Content-Type: (sin dato legible)")
    expectSinCentinelas(salida)
  })

  it("VIVO-1A16 (T-01): borrar no imprime un messageKey que repite el secreto", async () => {
    const { salida, correr } = preparar({
      deleteRecordings: `<returncode>FAILED</returncode><messageKey>${SECRETO_CENTINELA}</messageKey>`,
    })

    expect(await correr(["borrar", "r-1"])).toBe(1)

    expect(salida).toContain("borrada: no")
    expect(salida).toContain("returncode: FAILED (sin dato legible)")
    expectSinCentinelas(salida)
  })
})

describe("scripts/comprobar-bbb: video ante cada estado de la respuesta (VIVO-1A14, T-04)", () => {
  const sinDestino = (status: number) => new Response(null, { status })

  for (const [nombre, respuesta] of [
    ["300 sin Location", () => sinDestino(300)],
    ["305 sin Location", () => sinDestino(305)],
    ["307 sin Location", () => sinDestino(307)],
    [
      "308 con Location de espacios",
      () => new Response(null, { status: 308, headers: { location: "  " } }),
    ],
    ["301 con Location que apunta a sí misma", () => redireccion(videoDe("r-1"))],
  ] as const) {
    it(`VIVO-1A14 (T-04): en el primer salto, un ${nombre} no se sigue ni se informa como redirección al mismo host`, async () => {
      const { peticiones, salida, correr } = preparar({
        respuestasDelVideo: [respuesta(), videoParcial()],
      })

      expect(await correr(["video", "r-1"])).toBe(1)

      expect(peticiones.filter(({ url }) => !url.includes("/api/"))).toHaveLength(1)
      expect(salida).not.toContain("redirección: sí, al mismo host")
      expect(salida).toContain("redirección: sin destino que seguir; no se sigue")
      expectSinCentinelas(salida)
    })
  }

  for (const status of [300, 304, 305]) {
    it(`VIVO-1A14 (T-04): un ${status} con Location al mismo host no es una redirección que se siga`, async () => {
      const { peticiones, salida, correr } = preparar({
        respuestasDelVideo: [
          new Response(null, {
            status,
            headers: { location: `https://${HOST_CENTINELA}/otra.mp4` },
          }),
          videoParcial(),
        ],
      })

      expect(await correr(["video", "r-1"])).toBe(1)

      expect(peticiones.filter(({ url }) => !url.includes("/api/"))).toHaveLength(1)
      expect(salida).toContain("redirección: sin destino que seguir; no se sigue")
      expectSinCentinelas(salida)
    })
  }

  it("VIVO-1A14 (T-04): en el segundo salto, un 302 sin Location no se sigue y lo dice", async () => {
    const { peticiones, salida, correr } = preparar({
      respuestasDelVideo: [
        redireccion(`https://${HOST_CENTINELA}/otra.mp4`),
        sinDestino(302),
        videoParcial(),
      ],
    })

    expect(await correr(["video", "r-1"])).toBe(1)

    expect(peticiones.filter(({ url }) => !url.includes("/api/"))).toHaveLength(2)
    expect(salida).toContain("redirección: sin destino que seguir; no se sigue")
    expectSinCentinelas(salida)
  })

  for (const status of [200, 204, 404, 500]) {
    it(`VIVO-1A14 (T-04): una respuesta ${status} se informa una vez, sin volver a pedir`, async () => {
      const { peticiones, salida, correr } = preparar({
        respuestasDelVideo: [
          new Response(status === 204 ? null : "x", {
            status,
            headers: { "content-type": "video/mp4" },
          }),
          videoParcial(),
        ],
      })

      expect(await correr(["video", "r-1"])).toBe(status === 200 ? 0 : 1)

      expect(peticiones.filter(({ url }) => !url.includes("/api/"))).toHaveLength(1)
      expect(salida).toContain("redirección: no")
      expect(salida).toContain(`estado HTTP: ${status}`)
      expectSinCentinelas(salida)
    })
  }
})

// Corrección de la ronda 2 (T-05 y T-06). Ningún texto libre del proveedor llega a la salida: listas
// cerradas, formas exactas y, como segunda barrera, el secreto, el host y las firmas que el script
// mandó, sin distinguir mayúsculas.
const RECORD_ID_BBB = "f2b4e3e1a0c9d8b7a6f5e4d3c2b1a09f8e7d6c5b-1700000000000"
const SECRETO_HEX = "8cd8ef52e8e101574e400365b55e11a6"

const correrConFirmas = async (
  argumentos: string[],
  responder: (url: string, firma: string | null) => Response,
  cambios: Partial<OpcionesDeEnVivo> = {},
) => {
  const salida: string[] = []
  const firmas: string[] = []
  const peticiones: string[] = []
  const codigo = await ejecutarComprobacion(argumentos, {
    opciones: { ...opciones, ...cambios },
    produccion: false,
    fetch: (async (entrada: string | URL | Request) => {
      const url = String(entrada)
      peticiones.push(url)
      const firma = new URL(url).searchParams.get("checksum")
      if (firma !== null) firmas.push(firma)
      return responder(url, firma)
    }) as typeof fetch,
    escribir: (linea) => salida.push(linea),
  })
  const texto = salida.join("\n")
  return { codigo, salida, firmas, peticiones, texto, minusculas: texto.toLowerCase() }
}

const grabacionUnica = (campos: {
  recordId?: string
  meetingId?: string
  state?: string
  tipo?: string
  url?: string
}) =>
  xml(
    `<returncode>SUCCESS</returncode><recordings><recording><recordID>${campos.recordId ?? RECORD_ID_BBB}</recordID><meetingID>${campos.meetingId ?? "campus-prueba-xyz"}</meetingID><state>${campos.state ?? "published"}</state><startTime>1700000000000</startTime><endTime>1700000600000</endTime><playback><format><type>${campos.tipo ?? "video"}</type><url>${campos.url ?? `https://${HOST_CENTINELA}/presentation/${RECORD_ID_BBB}/video/webcams.mp4`}</url></format></playback></recording></recordings>`,
  )

describe("scripts/comprobar-bbb: ningún texto libre del proveedor en la salida (VIVO-1A14, T-05)", () => {
  for (const algoritmo of ["sha1", "sha256", "sha384", "sha512"] as const) {
    it(`VIVO-1A14 (T-05): firma en ${algoritmo} no imprime la firma de la llamada como returncode ni como messageKey, en ninguna caja`, async () => {
      for (const cuerpo of [
        (f: string) => `<returncode>${f}</returncode>`,
        (f: string) => `<returncode>${f.toUpperCase()}</returncode>`,
        (f: string) => `<returncode>FAILED</returncode><messageKey>${f}</messageKey>`,
        (f: string) =>
          `<returncode>FAILED</returncode><messageKey>x${f.slice(0, 10).toUpperCase()}${f.slice(10)}</messageKey>`,
      ]) {
        const r = await correrConFirmas(["firma"], (_url, firma) => xml(cuerpo(firma ?? "")), {
          algoritmo,
        })

        expect(r.firmas).toHaveLength(1)
        expect(r.minusculas).not.toContain((r.firmas[0] as string).slice(0, 12))
        expect(r.salida.length).toBeGreaterThan(0)
      }
    })
  }

  it("VIVO-1A14 (T-05): firma solo imprime SUCCESS, FAILED y claves de la lista cerrada", async () => {
    const conocida = await correrConFirmas(["firma"], () =>
      xml("<returncode>FAILED</returncode><messageKey>checksumError</messageKey>"),
    )
    expect(conocida.salida).toContain("firma con sha256: FAILED (checksumError)")

    const desconocida = await correrConFirmas(["firma"], () =>
      xml("<returncode>Success</returncode><messageKey>otraCosa</messageKey>"),
    )
    expect(desconocida.salida).toContain("firma con sha256: (sin dato legible) (sin dato legible)")
  })

  it("VIVO-1A14 (T-05): version solo imprime una versión numérica; el secreto en cualquier caja o un trozo no", async () => {
    const legitima = await correrConFirmas(["version"], () =>
      xml("<returncode>SUCCESS</returncode><version>2.0</version><bbbVersion>2.7.10</bbbVersion>"),
    )
    expect(legitima.salida).toContain("bbbVersion: 2.7.10")
    expect(legitima.salida).toContain("apiVersion: 2.0")

    for (const valor of [
      SECRETO_HEX.toUpperCase(),
      SECRETO_HEX.slice(0, 10),
      "2.7.3-beta",
      "v2.7",
      "1234567890",
    ]) {
      const r = await correrConFirmas(
        ["version"],
        () => xml(`<returncode>SUCCESS</returncode><bbbVersion>${valor}</bbbVersion>`),
        { secreto: SECRETO_HEX },
      )
      expect(r.salida).toContain("bbbVersion: (sin dato legible)")
      expect(r.minusculas).not.toContain(SECRETO_HEX.slice(0, 10))
    }
  })

  it("VIVO-1A14 (T-05): grabaciones imprime el recordID con la forma de BigBlueButton y el meetingID de prueba, nada más", async () => {
    const legitima = await correrConFirmas(["grabaciones", "campus-prueba-xyz"], () =>
      grabacionUnica({}),
    )
    expect(legitima.salida).toContain(`recordID: ${RECORD_ID_BBB}`)
    expect(legitima.salida).toContain("meetingID: campus-prueba-xyz")
    expect(legitima.salida).toContain("state: published")
    expect(legitima.salida).toContain(
      `formato video: ruta /presentation/${RECORD_ID_BBB}/video/webcams.mp4; mismo host que BBB_URL: sí`,
    )

    for (const campos of [
      { recordId: RECORD_ID_BBB.toUpperCase() },
      { recordId: "r-1" },
      { meetingId: "otra-reunion-123" },
      { state: "Published" },
      { state: "publicada" },
      { tipo: "presentacion-rara" },
    ]) {
      const r = await correrConFirmas(["grabaciones", "campus-prueba-xyz"], () =>
        grabacionUnica(campos),
      )
      for (const valor of Object.values(campos)) expect(r.texto).not.toContain(valor)
    }
  })

  it("VIVO-1A14 (T-05): grabaciones no imprime la firma de la llamada como recordID, meetingID, tipo o segmento de ruta, en sha1 y en otra caja", async () => {
    const casos: Array<(f: string) => Parameters<typeof grabacionUnica>[0]> = [
      (f) => ({ recordId: `${f}-1700000000000` }),
      (f) => ({ meetingId: `campus-prueba-${f.toUpperCase()}` }),
      (f) => ({ tipo: f }),
      (f) => ({
        url: `https://${HOST_CENTINELA}/presentation/${f}-1700000000000/video/webcams.mp4`,
      }),
      (f) => ({ url: `https://${HOST_CENTINELA}/presentation/${f.slice(0, 20)}.mp4` }),
      (f) => ({
        url: `https://${HOST_CENTINELA}/presentation/%${f.slice(0, 2)}${f.slice(2, 30)}/x.mp4`,
      }),
    ]
    for (const caso of casos) {
      const r = await correrConFirmas(
        ["grabaciones", "campus-prueba-xyz"],
        (_url, firma) => grabacionUnica(caso(firma ?? "")),
        { algoritmo: "sha1" },
      )

      expect(r.firmas).toHaveLength(1)
      expect(r.minusculas).not.toContain((r.firmas[0] as string).slice(0, 12))
    }
  })

  it("VIVO-1A14 (T-05): la ruta se imprime por su forma: segmentos conocidos, recordID, archivo con extensión conocida u «(otro)»", async () => {
    for (const [url, ruta] of [
      [
        `https://${HOST_CENTINELA}/playback/presentation/2.3/${RECORD_ID_BBB}`,
        `/playback/presentation/2.3/${RECORD_ID_BBB}`,
      ],
      [`https://${HOST_CENTINELA}/${SECRETO_HEX}/video-0.m4v`, "/(otro)/video-0.m4v"],
      [
        `https://${HOST_CENTINELA}/presentation/${SECRETO_HEX.slice(0, 8)}.mp4`,
        "/presentation/(otro)",
      ],
      [
        `https://${HOST_CENTINELA}/presentation/${HOST_CENTINELA.toUpperCase()}/webcams.mp4`,
        "/presentation/(otro)/webcams.mp4",
      ],
      [`https://${HOST_CENTINELA}/presentation/archivo.exe`, "/presentation/(otro)"],
    ] as const) {
      const r = await correrConFirmas(
        ["grabaciones", "campus-prueba-xyz"],
        () => grabacionUnica({ url }),
        { secreto: SECRETO_HEX },
      )

      expect(r.salida).toContain(`formato video: ruta ${ruta}; mismo host que BBB_URL: sí`)
      expect(r.minusculas).not.toContain(SECRETO_HEX.slice(0, 8))
      expect(r.minusculas).not.toContain(HOST_CENTINELA)
    }
  })

  it("VIVO-1A14 (T-05): un valor de una lista cerrada que es un trozo del secreto no se imprime (segunda barrera)", async () => {
    const r = await correrConFirmas(
      ["grabaciones", "campus-prueba-xyz"],
      () => grabacionUnica({}),
      {
        secreto: "secreto-con-published-dentro-01",
      },
    )

    expect(r.salida).toContain("state: (sin dato legible)")
    expect(r.texto).not.toContain("published")
  })

  it("VIVO-1A14 (T-05): un valor de 6 o 7 caracteres que es un trozo del secreto no se imprime", async () => {
    const r = await correrConFirmas(
      ["grabaciones", "campus-prueba-xyz"],
      () => grabacionUnica({ state: "deleted" }),
      { secreto: "secreto-xDELETEDx-0123456789" },
    )

    expect(r.salida).toContain("state: (sin dato legible)")
    expect(r.texto).not.toContain("deleted")
  })

  it("VIVO-1A14 (T-05): video imprime solo un Content-Type de la lista cerrada", async () => {
    for (const [tipo, impreso] of [
      ["video/mp4", "video/mp4"],
      ["Video/MP4; codecs=avc1", "video/mp4"],
      ["text/html; charset=utf-8", "text/html"],
      [`video/x-${SECRETO_HEX}`, "(sin dato legible)"],
      ["application/x-desconocido", "(sin dato legible)"],
    ] as const) {
      const { salida, correr } = preparar({
        respuestasDelVideo: [
          new Response(new Uint8Array(4), {
            status: 206,
            headers: { "content-type": tipo, "content-range": "bytes 0-3/9" },
          }),
        ],
      })

      expect(await correr(["video", "r-1"])).toBe(0)

      expect(salida).toContain(`Content-Type: ${impreso}`)
      expect(salida.join("\n")).not.toContain(SECRETO_HEX)
    }
  })

  it("VIVO-1A16 (T-05): borrar no imprime la firma de deleteRecordings en sha512 y mayúsculas", async () => {
    const r = await correrConFirmas(
      ["borrar", RECORD_ID_BBB],
      (url, firma) =>
        url.includes("/api/getRecordings")
          ? grabacionUnica({})
          : xml(
              `<returncode>FAILED</returncode><messageKey>${(firma ?? "").toUpperCase()}</messageKey>`,
            ),
      { algoritmo: "sha512" },
    )

    expect(r.codigo).toBe(1)
    expect(r.salida).toContain("borrada: no")
    expect(r.salida).toContain("returncode: FAILED (sin dato legible)")
    expect(r.firmas).toHaveLength(2)
    for (const firma of r.firmas) expect(r.minusculas).not.toContain(firma.slice(0, 12))
  })
})

describe("scripts/comprobar-bbb: video y una Location que apunta al mismo recurso (VIVO-1A14, T-06)", () => {
  // La URL del video de preparar() es videoDe("r-1"): /presentation/r-1/video/webcams.mp4?centinela=1&b=2.
  const misma = videoDe("r-1")
  const variantes: Array<[string, string]> = [
    ["con otro fragmento", `${misma}#otra-parte`],
    ["solo un fragmento", "#x"],
    [
      "con el esquema y el host en mayúsculas",
      misma.replace("https://", "HTTPS://").replace(HOST_CENTINELA, HOST_CENTINELA.toUpperCase()),
    ],
    ["con el puerto por omisión", misma.replace(HOST_CENTINELA, `${HOST_CENTINELA}:443`)],
    ["con ./ delante del archivo", `./webcams.mp4?centinela=1&b=2`],
    ["con un segmento codificado (%77 por w)", misma.replace("webcams", "%77ebcams")],
    ["con %2D por un guion del id", misma.replace("r-1", "r%2D1")],
  ]

  for (const [nombre, location] of variantes) {
    it(`VIVO-1A14 (T-06): en el primer salto, un 302 a la misma URL ${nombre} es «sin destino que seguir» (salida 1, una petición)`, async () => {
      const { peticiones, salida, correr } = preparar({
        respuestasDelVideo: [redireccion(location), videoParcial()],
      })

      expect(await correr(["video", "r-1"])).toBe(1)

      expect(peticiones.filter(({ url }) => !url.includes("/api/"))).toHaveLength(1)
      expect(salida).toContain("redirección: sin destino que seguir; no se sigue")
      expect(salida).not.toContain("redirección: sí, al mismo host")
      expectSinCentinelas(salida)
    })
  }

  it("VIVO-1A14 (T-06): otro host con la misma ruta y consulta no es la misma URL: es «a otro host»", async () => {
    const { peticiones, salida, correr } = preparar({
      respuestasDelVideo: [
        redireccion(misma.replace(HOST_CENTINELA, "otro-host.prueba")),
        videoParcial(),
      ],
    })

    expect(await correr(["video", "r-1"])).toBe(1)

    expect(peticiones.filter(({ url }) => !url.includes("/api/"))).toHaveLength(1)
    expect(salida).toContain("redirección: sí, a otro host")
    expectSinCentinelas(salida)
  })

  it("VIVO-1A14 (T-06): una consulta vacía (?) no es la misma URL que una con consulta: se sigue", async () => {
    const { peticiones, salida, correr } = preparar({
      respuestasDelVideo: [redireccion("/presentation/r-1/video/webcams.mp4?"), videoParcial()],
    })

    expect(await correr(["video", "r-1"])).toBe(0)

    expect(peticiones.filter(({ url }) => !url.includes("/api/"))).toHaveLength(2)
    expect(salida).toContain("redirección: sí, al mismo host")
  })

  for (const sufijo of ["#x", "#"]) {
    it(`VIVO-1A14 (T-06): en el segundo salto, un 302 a la misma URL con «${sufijo}» es «sin destino que seguir» (dos peticiones)`, async () => {
      const b = `https://${HOST_CENTINELA}/b.mp4`
      const { peticiones, salida, correr } = preparar({
        respuestasDelVideo: [redireccion(b), redireccion(`${b}${sufijo}`), videoParcial()],
      })

      expect(await correr(["video", "r-1"])).toBe(1)

      expect(peticiones.filter(({ url }) => !url.includes("/api/"))).toHaveLength(2)
      expect(salida).toContain("redirección: sin destino que seguir; no se sigue")
    })
  }

  it("VIVO-1A14 (T-06): en el tercer salto, un 302 a la misma URL con fragmento es «sin destino que seguir» (tres peticiones)", async () => {
    const b = `https://${HOST_CENTINELA}/b.mp4`
    const c = `https://${HOST_CENTINELA}/c.mp4`
    const { peticiones, salida, correr } = preparar({
      respuestasDelVideo: [redireccion(b), redireccion(c), redireccion(`${c}#x`), videoParcial()],
    })

    expect(await correr(["video", "r-1"])).toBe(1)

    expect(peticiones.filter(({ url }) => !url.includes("/api/"))).toHaveLength(3)
    expect(salida).toContain("redirección: sin destino que seguir; no se sigue")
  })
})

// Corrección de la ronda 3 (T-07): «el mismo recurso» es solo lo que un servidor no puede
// distinguir (fragmento, caja del esquema y del host, puerto por omisión, «.» y «..» resueltos y las
// codificaciones equivalentes de los no reservados). Todo lo demás es otra URL y se sigue, dentro del
// máximo de 2 saltos.
describe("scripts/comprobar-bbb: video sigue una redirección a otro recurso del mismo host (VIVO-1A14, T-07)", () => {
  const ID = "f2b4e3e1a0c9d8b7a6f5e4d3c2b1a09f8e7d6c5b-1700000000000"
  const base = `https://${HOST_CENTINELA}`

  const conInicial = (inicial: string, respuestas: Response[]) => {
    const cola = [...respuestas]
    const salida: string[] = []
    const delVideo: string[] = []
    const fetchFalso = (async (entrada: string | URL | Request) => {
      const url = String(entrada)
      if (url.includes("/api/getRecordings")) {
        return xml(
          `<returncode>SUCCESS</returncode><recordings><recording><recordID>${ID}</recordID><meetingID>campus-prueba-xyz</meetingID><playback><format><type>video</type><url>${inicial.replaceAll("&", "&amp;")}</url></format></playback></recording></recordings>`,
        )
      }
      delVideo.push(url)
      const siguiente = cola.shift()
      if (siguiente === undefined) throw new Error("Petición de video no prevista.")
      return siguiente
    }) as typeof fetch
    return {
      salida,
      delVideo,
      correr: () =>
        ejecutarComprobacion(["video", ID], {
          opciones,
          produccion: false,
          fetch: fetchFalso,
          escribir: (linea) => salida.push(linea),
        }),
    }
  }

  // Cada par: [nombre, URL actual, Location]. La Location es otro recurso del mismo host.
  const otrosRecursos: Array<[string, string, string]> = [
    ["barra final agregada (directorio)", `${base}/playback/video/${ID}`, `/playback/video/${ID}/`],
    ["barra final quitada", `${base}/playback/video/${ID}/`, `/playback/video/${ID}`],
    ["«?» vacío contra sin consulta", `${base}/v.mp4`, "/v.mp4?"],
    ["sin consulta contra «?» vacío", `${base}/v.mp4?`, "/v.mp4"],
    ["la consulta en otro orden", `${base}/v.mp4?a=1&b=2`, "/v.mp4?b=2&a=1"],
    ["%2F contra /", `${base}/a/v.mp4`, "/a%2Fv.mp4"],
    ["una barra doble", `${base}/a/v.mp4`, "/a//v.mp4"],
    ["http contra https del mismo host", `${base}/v.mp4`, `http://${HOST_CENTINELA}/v.mp4`],
    ["la ruta en otra caja", `${base}/a/v.mp4`, "/a/V.mp4"],
  ]

  for (const [nombre, inicial, location] of otrosRecursos) {
    it(`VIVO-1A14 (T-07): en el primer salto, ${nombre} es otro recurso: se sigue (dos peticiones, salida 0)`, async () => {
      const r = conInicial(inicial, [redireccion(location), videoParcial()])

      expect(await r.correr()).toBe(0)

      expect(r.delVideo).toHaveLength(2)
      expect(r.salida).toContain("redirección: sí, al mismo host")
      expectSinCentinelas(r.salida)
    })

    it(`VIVO-1A14 (T-07): en el segundo salto, ${nombre} es otro recurso: se sigue (tres peticiones, salida 0)`, async () => {
      const r = conInicial(`${base}/inicio.mp4`, [
        redireccion(inicial),
        redireccion(location),
        videoParcial(),
      ])

      expect(await r.correr()).toBe(0)

      expect(r.delVideo).toHaveLength(3)
      expect(r.salida).toContain("redirección: sí, al mismo host")
    })

    it(`VIVO-1A14 (T-07): en el tercer salto, ${nombre} es otro recurso: «más de 2 saltos» (tres peticiones, salida 1)`, async () => {
      const r = conInicial(`${base}/inicio.mp4`, [
        redireccion(`${base}/otro.mp4`),
        redireccion(inicial),
        redireccion(location),
        videoParcial(),
      ])

      expect(await r.correr()).toBe(1)

      expect(r.delVideo).toHaveLength(3)
      expect(r.salida).toContain("redirección: más de 2 saltos; no se sigue")
      expect(r.salida).not.toContain("redirección: sin destino que seguir; no se sigue")
    })
  }

  // Lo que un servidor no puede distinguir sigue siendo el mismo recurso, en cualquier salto.
  const mismoRecurso: Array<[string, string, string]> = [
    ["%2f contra %2F", `${base}/a%2Fv.mp4`, "/a%2fv.mp4"],
    ["%7E contra ~", `${base}/a/~v.mp4`, "/a/%7Ev.mp4"],
    ["«.» y «..» que vuelven a la misma", `${base}/a/v.mp4`, "/a/./b/../v.mp4"],
    [
      "el puerto :80 por omisión en http",
      `http://${HOST_CENTINELA}/v.mp4`,
      `http://${HOST_CENTINELA}:80/v.mp4`,
    ],
    ["un fragmento distinto", `${base}/v.mp4#a`, "/v.mp4#b"],
  ]

  for (const [nombre, inicial, location] of mismoRecurso) {
    it(`VIVO-1A14 (T-07): en el primer salto, ${nombre} es el mismo recurso: «sin destino» (una petición, salida 1)`, async () => {
      const r = conInicial(inicial, [redireccion(location), videoParcial()])

      expect(await r.correr()).toBe(1)

      expect(r.delVideo).toHaveLength(1)
      expect(r.salida).toContain("redirección: sin destino que seguir; no se sigue")
    })
  }

  it("VIVO-1A14 (T-07): un punto final en el host es otro host: «a otro host», no se sigue", async () => {
    const r = conInicial(`${base}/v.mp4`, [
      redireccion(`https://${HOST_CENTINELA}./v.mp4`),
      videoParcial(),
    ])

    expect(await r.correr()).toBe(1)

    expect(r.delVideo).toHaveLength(1)
    expect(r.salida).toContain("redirección: sí, a otro host")
  })

  it("VIVO-1A14 (T-07): A → B → A se sigue hasta el tercer salto y se corta por «más de 2 saltos»", async () => {
    const r = conInicial(`${base}/a.mp4`, [
      redireccion("/b.mp4/"),
      redireccion("/a.mp4"),
      redireccion("/b.mp4/"),
      videoParcial(),
    ])

    expect(await r.correr()).toBe(1)

    expect(r.delVideo).toHaveLength(3)
    expect(r.salida).toContain("redirección: más de 2 saltos; no se sigue")
  })
})
