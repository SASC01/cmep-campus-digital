import { createHash } from "node:crypto"

import { describe, expect, it } from "vitest"

import type { OpcionesDeEnVivo } from "../../config/envivo.js"
import { AppError, esAppError } from "../../core/errores.js"
import { crearComprobacionesBbb, crearProveedorBbb } from "./bbb.js"

// ENVIVO-01a, ronda 2 del tester: los remedios de T-01 (lista blanca de la causa), T-02 (getMeetingInfo
// estricto) y T-03 (base de la API con la URL analizada). fetch falso; nunca el proveedor.

const HOST = "aula-atq2.prueba"
// Secreto hexadecimal en minúsculas, como los que suelen dar los servidores de BigBlueButton.
const SECRETO = "8cd8ef52e8e101574e400365b55e11a6"

const opciones = (cambios: Partial<OpcionesDeEnVivo> = {}): OpcionesDeEnVivo => ({
  url: `https://${HOST}/bigbluebutton/`,
  secreto: SECRETO,
  algoritmo: "sha256",
  cupoPorSala: 50,
  tamanoMaximoMb: 4096,
  ...cambios,
})

type Responder = (url: string) => Response | Promise<Response>

const fetchFalso = (responder: Responder) => {
  const llamadas: string[] = []
  const falso = (async (entrada: string | URL | Request) => {
    const url = String(entrada)
    llamadas.push(url)
    return responder(url)
  }) as typeof globalThis.fetch
  return { llamadas, fetch: falso }
}

const xml = (cuerpo: string) =>
  new Response(`<?xml version="1.0"?><response>${cuerpo}</response>`, {
    status: 200,
    headers: { "content-type": "text/xml" },
  })

const capturar = async (promesa: Promise<unknown>): Promise<AppError> => {
  try {
    await promesa
  } catch (error) {
    if (esAppError(error)) return error
    throw new Error(`ATQ: se esperaba un AppError y llegó otro error: ${String(error)}`, {
      cause: error,
    })
  }
  throw new Error("ATQ: se esperaba un AppError y la operación terminó bien.")
}

const causaDe = (error: AppError): string =>
  error.cause instanceof Error ? `${error.cause.message}\n${error.cause.stack ?? ""}` : ""

const checksumDe = (url: string): string => {
  const valor = new URL(url).searchParams.get("checksum")
  if (valor === null) throw new Error(`ATQ: la llamada no lleva checksum: ${url.split("?")[0]}`)
  return valor
}

// Un meetingID cuya firma de getMeetingInfo en sha1 empieza con letra (la forma camelCase de la lista
// blanca exige letra inicial). Se calcula aquí, aparte del código bajo prueba.
const meetingIdConFirmaQueEmpiezaConLetra = (): { meetingId: string; checksum: string } => {
  for (let i = 0; i < 200; i += 1) {
    const meetingId = `m-${i}`
    const checksum = createHash("sha1")
      .update(`getMeetingInfomeetingID=${meetingId}${SECRETO}`)
      .digest("hex")
    if (/^[a-f]/u.test(checksum)) return { meetingId, checksum }
  }
  throw new Error("ATQ: ningún meetingID de prueba da una firma que empiece con letra.")
}

describe("ATQ-VIVO-40: la lista blanca de la causa (T-01) ante una firma o el secreto con forma de identificador", () => {
  it("ATQ-VIVO-40a: un messageKey que es la firma sha1 de la propia llamada no pasa a la causa", async () => {
    const { meetingId, checksum } = meetingIdConFirmaQueEmpiezaConLetra()
    const { llamadas, fetch } = fetchFalso((url) =>
      xml(`<returncode>FAILED</returncode><messageKey>${checksumDe(url)}</messageKey>`),
    )
    const proveedor = crearProveedorBbb(opciones({ algoritmo: "sha1" }), { fetch })

    const error = await capturar(proveedor.estadoDeLaSala(meetingId))

    expect(
      checksumDe(llamadas[0] as string),
      "ATQ: el vector no coincide con la firma enviada",
    ).toBe(checksum)
    expect(error.codigo).toBe("ENVIVO_NO_DISPONIBLE")
    expect(causaDe(error)).not.toContain(checksum)
  })

  it("ATQ-VIVO-40b: los primeros 40 caracteres de una firma sha256 no pasan a la causa", async () => {
    let enviada = ""
    const { fetch } = fetchFalso((url) => {
      enviada = checksumDe(url)
      return xml(`<returncode>FAILED</returncode><messageKey>x${enviada.slice(0, 39)}</messageKey>`)
    })
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const error = await capturar(proveedor.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 }))

    expect(enviada).toMatch(/^[0-9a-f]{64}$/u)
    expect(causaDe(error)).not.toContain(enviada.slice(0, 39))
  })

  it("ATQ-VIVO-40c: un messageKey que es el secreto en mayúsculas no pasa a la causa", async () => {
    const enMayusculas = `X${SECRETO.toUpperCase()}`
    const { fetch } = fetchFalso(() =>
      xml(`<returncode>FAILED</returncode><messageKey>${enMayusculas}</messageKey>`),
    )
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const error = await capturar(proveedor.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 }))

    expect(causaDe(error).toLowerCase()).not.toContain(SECRETO)
  })
})

describe("ATQ-VIVO-41: la lista blanca de la causa, lo que resiste", () => {
  for (const clave of [
    "checksumError",
    "notFound",
    "idNotUnique",
    "duplicateWarning",
    "noRecordings",
  ]) {
    it(`ATQ-VIVO-41: el messageKey legítimo ${clave} sí llega a la causa (el filtro no tapa lo útil)`, async () => {
      const { fetch } = fetchFalso(() =>
        xml(`<returncode>FAILED</returncode><messageKey>${clave}</messageKey>`),
      )
      const proveedor = crearProveedorBbb(opciones(), { fetch })

      const error = await capturar(proveedor.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 }))

      expect((error.cause as Error).message).toBe(`BigBlueButton create: FAILED (${clave})`)
    })
  }

  for (const [nombre, clave] of [
    ["el secreto tal cual (con letra delante)", `a${SECRETO}`],
    ["un fragmento de 6 del secreto", SECRETO.slice(2, 8)],
    ["el host sin puntos (localhost)", "localhost"],
    ["el host en mayúsculas", "LOCALHOST"],
  ] as const) {
    it(`ATQ-VIVO-41: un messageKey con ${nombre} no pasa a la causa`, async () => {
      const { fetch } = fetchFalso(() =>
        xml(`<returncode>FAILED</returncode><messageKey>${clave}</messageKey>`),
      )
      const proveedor = crearProveedorBbb(
        opciones({ url: "https://localhost:8443/bigbluebutton" }),
        {
          fetch,
        },
      )

      const error = await capturar(proveedor.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 }))

      expect((error.cause as Error).message).toBe("BigBlueButton create: FAILED")
    })
  }

  for (const [nombre, rechazo] of [
    [
      "AggregateError con la URL en sus errores",
      () => new AggregateError([new Error(`https://${HOST}/x?checksum=1`)], `fallo ${SECRETO}`),
    ],
    [
      "TypeError con cause.cause que trae la URL",
      () =>
        new TypeError("fetch failed", {
          cause: new Error("connect", { cause: new Error(`https://${HOST}/x ${SECRETO}`) }),
        }),
    ],
    ["un objeto que no es Error", () => ({ url: `https://${HOST}`, secreto: SECRETO })],
  ] as const) {
    it(`ATQ-VIVO-41: fetch rechaza con ${nombre} ⇒ causa fija «sin respuesta»`, async () => {
      const { fetch } = fetchFalso(() => Promise.reject(rechazo()))
      const proveedor = crearProveedorBbb(opciones(), { fetch })

      const error = await capturar(proveedor.estadoDeLaSala("m-1"))

      expect((error.cause as Error).message).toBe("BigBlueButton getMeetingInfo: sin respuesta")
      expect((error.cause as Error).cause).toBeUndefined()
    })
  }

  it("ATQ-VIVO-41: un sustituto suelto en el nombre da 503 «parámetro no codificable» sin el texto ni llamar a fetch", async () => {
    const { llamadas, fetch } = fetchFalso(() => xml("<returncode>SUCCESS</returncode>"))
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const error = await capturar(
      proveedor.abrirSala({ meetingId: "m-1", nombre: `Ana ${SECRETO} \uD800`, cupo: 50 }),
    )

    expect(llamadas).toHaveLength(0)
    expect((error.cause as Error).message).toBe("BigBlueButton create: parámetro no codificable")
  })

  it("ATQ-VIVO-41: HTTP 599 y 418 dan su número y nada más", async () => {
    for (const status of [599, 418]) {
      const { fetch } = fetchFalso(() => new Response(`https://${HOST} ${SECRETO}`, { status }))
      const error = await capturar(crearProveedorBbb(opciones(), { fetch }).estadoDeLaSala("m"))
      expect((error.cause as Error).message).toBe(`BigBlueButton getMeetingInfo: HTTP ${status}`)
    }
  })
})

describe("ATQ-VIVO-42: getMeetingInfo estricto (T-02)", () => {
  const ilegibles: Array<[string, string]> = [
    [
      "running TRUE",
      "<running>TRUE</running><participantCount>1</participantCount><moderatorCount>1</moderatorCount><createTime>1</createTime>",
    ],
    [
      "running 1",
      "<running>1</running><participantCount>1</participantCount><moderatorCount>1</moderatorCount><createTime>1</createTime>",
    ],
    [
      "participantCount negativo",
      "<running>true</running><participantCount>-1</participantCount><moderatorCount>0</moderatorCount><createTime>1</createTime>",
    ],
    [
      "participantCount decimal",
      "<running>true</running><participantCount>1.5</participantCount><moderatorCount>0</moderatorCount><createTime>1</createTime>",
    ],
    [
      "participantCount con exponente",
      "<running>true</running><participantCount>1e3</participantCount><moderatorCount>0</moderatorCount><createTime>1</createTime>",
    ],
    [
      "participantCount vacío",
      "<running>true</running><participantCount></participantCount><moderatorCount>0</moderatorCount><createTime>1</createTime>",
    ],
    [
      "participantCount con hijos",
      "<running>true</running><participantCount><n>1</n></participantCount><moderatorCount>0</moderatorCount><createTime>1</createTime>",
    ],
    [
      "sala cerrada con participantCount ilegible",
      "<running>false</running><participantCount>x</participantCount><moderatorCount>0</moderatorCount>",
    ],
    [
      "createTime negativo en sala abierta",
      "<running>true</running><participantCount>1</participantCount><moderatorCount>1</moderatorCount><createTime>-5</createTime>",
    ],
    [
      "createTime vacío en sala abierta",
      "<running>true</running><participantCount>1</participantCount><moderatorCount>1</moderatorCount><createTime></createTime>",
    ],
  ]

  for (const [nombre, cuerpo] of ilegibles) {
    it(`ATQ-VIVO-42: SUCCESS con ${nombre} ⇒ 503 «respuesta no reconocida»`, async () => {
      const { fetch } = fetchFalso(() => xml(`<returncode>SUCCESS</returncode>${cuerpo}`))

      const error = await capturar(crearProveedorBbb(opciones(), { fetch }).estadoDeLaSala("m-1"))

      expect((error.cause as Error).message).toBe(
        "BigBlueButton getMeetingInfo: respuesta no reconocida",
      )
    })
  }

  it("ATQ-VIVO-42: notFound con SUCCESS (sin los demás campos) es 503, no una sala cerrada", async () => {
    const { fetch } = fetchFalso(() =>
      xml("<returncode>SUCCESS</returncode><messageKey>notFound</messageKey>"),
    )

    const error = await capturar(crearProveedorBbb(opciones(), { fetch }).estadoDeLaSala("m-1"))

    expect(error.codigo).toBe("ENVIVO_NO_DISPONIBLE")
  })

  it("ATQ-VIVO-42: un participantCount enorme no se lee como pequeño (falla cerrado)", async () => {
    const { fetch } = fetchFalso(() =>
      xml(
        "<returncode>SUCCESS</returncode><running>true</running><participantCount>99999999999999999999999</participantCount><moderatorCount>1</moderatorCount><createTime>1700000000000</createTime>",
      ),
    )

    const estado = await crearProveedorBbb(opciones(), { fetch }).estadoDeLaSala("m-1")

    expect(estado.participantes).toBeGreaterThan(300)
  })
})

describe("ATQ-VIVO-43: la base de la API con la URL analizada (T-03)", () => {
  for (const [nombre, url, origen] of [
    ["con puerto", `https://${HOST}:8443/bigbluebutton`, `https://${HOST}:8443`],
    [
      "con el host en mayúsculas",
      `https://${HOST.toUpperCase()}/bigbluebutton/api/`,
      `https://${HOST}`,
    ],
    ["IPv6", "https://[::1]:8443/bigbluebutton/", "https://[::1]:8443"],
    ["con barra invertida", `https:\\\\${HOST}\\bigbluebutton`, `https://${HOST}`],
    ["con .. en la ruta", `https://${HOST}/otra/../bigbluebutton/`, `https://${HOST}`],
    ["con credenciales", `https://usuario:${SECRETO}@${HOST}/bigbluebutton`, `https://${HOST}`],
  ] as const) {
    it(`ATQ-VIVO-43: ${nombre}: la llamada y la entrada van a ${origen}/bigbluebutton/api, sin credenciales`, async () => {
      const { llamadas, fetch } = fetchFalso(() =>
        xml("<returncode>FAILED</returncode><messageKey>notFound</messageKey>"),
      )
      const proveedor = crearProveedorBbb(opciones({ url }), { fetch })

      await proveedor.estadoDeLaSala("m-1")
      const enlace = proveedor.enlaceDeEntrada({
        meetingId: "m-1",
        nombreVisible: "N",
        usuarioId: "u",
        rol: "asistente",
        createTime: "1",
      })

      expect(
        (llamadas[0] as string).startsWith(`${origen}/bigbluebutton/api/getMeetingInfo?`),
      ).toBe(true)
      expect(enlace.startsWith(`${origen}/bigbluebutton/api/join?`)).toBe(true)
      expect(`${llamadas[0]} ${enlace}`).not.toContain(SECRETO)
    })
  }

  it("ATQ-VIVO-43: la version (sin firma) se pide a la base exacta, sin barra final", async () => {
    const { llamadas, fetch } = fetchFalso(() =>
      xml("<returncode>SUCCESS</returncode><version>2.0</version><bbbVersion>2.7</bbbVersion>"),
    )

    await crearComprobacionesBbb(opciones({ url: `https://${HOST}//bigbluebutton//api//` }), {
      fetch,
    }).version()

    expect(llamadas).toEqual([`https://${HOST}/bigbluebutton/api`])
  })
})
