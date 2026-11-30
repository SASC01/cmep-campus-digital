import { createHash } from "node:crypto"

import { describe, expect, it } from "vitest"

import type { OpcionesDeEnVivo } from "../../config/envivo.js"
import { AppError, esAppError } from "../../core/errores.js"
import { crearComprobacionesBbb, crearProveedorBbb } from "./bbb.js"

// ENVIVO-01c2, ronda 1 del tester: los dos remedios del adaptador (el espacio como + en `codificar` y
// la raíz `response` o `root` en `pedir`). fetch falso; nunca el proveedor. Los vectores se calculan
// aquí con node:crypto sobre consultas escritas a mano, nunca con bbb.ts.

const HOST = "aula-atq-e.prueba"
const SECRETO = "secreto-centinela-atq-e-0123456789"
const ALGORITMOS = ["sha1", "sha256", "sha384", "sha512"] as const

const opciones = (cambios: Partial<OpcionesDeEnVivo> = {}): OpcionesDeEnVivo => ({
  url: `https://${HOST}/bigbluebutton/`,
  secreto: SECRETO,
  algoritmo: "sha256",
  cupoPorSala: 50,
  tamanoMaximoMb: 4096,
  ...cambios,
})

const fetchFalso = (
  cuerpo = "<response><returncode>SUCCESS</returncode><createTime>1</createTime></response>",
) => {
  const urls: string[] = []
  const falso = (async (entrada: string | URL | Request) => {
    urls.push(String(entrada))
    return new Response(cuerpo, { status: 200, headers: { "content-type": "text/xml" } })
  }) as typeof globalThis.fetch
  return { urls, fetch: falso }
}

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

const consultaDe = (url: string): string => {
  const i = url.indexOf("?")
  return url.slice(i + 1).replace(/&checksum=[0-9a-f]+$/u, "")
}

// El valor de `name` tal como viaja, sacado de la URL sin decodificar.
const crudoDe = (url: string, nombre: string): string => {
  const par = consultaDe(url)
    .split("&")
    .find((p) => p.startsWith(`${nombre}=`))
  if (par === undefined) throw new Error(`ATQ: la consulta no lleva ${nombre}`)
  return par.slice(nombre.length + 1)
}

const ALFABETO = /^(?:[A-Za-z0-9\-_.~+]|%[0-9A-F]{2})*$/u

describe("ATQ-VIVO-E01: codificar, los bordes del espacio", () => {
  const casos: Array<[string, string]> = [
    ["(20", "%2820"],
    ["*20", "%2A20"],
    ["+20", "%2B20"],
    ["%20", "%2520"],
    ["%2520", "%252520"],
    ["%2B20", "%252B20"],
    ["   ", "+++"],
    [" a  b ", "+a++b+"],
    ["a+b c", "a%2Bb+c"],
    ["a&role=MODERATOR b", "a%26role%3DMODERATOR+b"],
    ["#x y", "%23x+y"],
    ["50% de 100", "50%25+de+100"],
  ]
  for (const [valor, esperado] of casos) {
    it(`ATQ-VIVO-E01: ${JSON.stringify(valor)} viaja como ${esperado}, firmado tal cual, y searchParams lo devuelve igual`, async () => {
      const { urls, fetch } = fetchFalso()
      await crearProveedorBbb(opciones(), { fetch }).abrirSala({
        meetingId: "m-1",
        nombre: valor,
        cupo: 50,
      })
      const url = urls[0] ?? ""
      expect(crudoDe(url, "name")).toBe(esperado)
      expect(new URL(url).href).toBe(url)
      expect(new URL(url).searchParams.get("name")).toBe(valor)
      expect(new URL(url).searchParams.getAll("role")).toEqual([])
      const firma = createHash("sha256")
        .update(`create${consultaDe(url)}${SECRETO}`)
        .digest("hex")
      expect(new URL(url).searchParams.get("checksum")).toBe(firma)
    })
  }

  it("ATQ-VIVO-E01: un nombre largo (2000 caracteres con espacios) solo usa el alfabeto permitido y vuelve igual", async () => {
    const valor = "ñ a(b)*c ".repeat(222)
    const { urls, fetch } = fetchFalso()
    await crearProveedorBbb(opciones(), { fetch }).abrirSala({
      meetingId: "m-1",
      nombre: valor,
      cupo: 50,
    })
    const url = urls[0] ?? ""
    expect(crudoDe(url, "name")).toMatch(ALFABETO)
    expect(crudoDe(url, "name")).not.toContain("%20")
    expect(new URL(url).searchParams.get("name")).toBe(valor)
  })

  it("ATQ-VIVO-E01: todo el ASCII imprimible, acentos y un emoji: solo A-Za-z0-9-_.~, %XX en mayúsculas y +, y el + solo por espacios", async () => {
    let ascii = ""
    for (let c = 32; c < 127; c++) ascii += String.fromCharCode(c)
    for (const valor of [ascii, "áéíóúüñ ÁÉÍÓÚÜÑ ¿¡ 😀"]) {
      const { urls, fetch } = fetchFalso()
      await crearProveedorBbb(opciones(), { fetch }).abrirSala({
        meetingId: "m-1",
        nombre: valor,
        cupo: 50,
      })
      const crudo = crudoDe(urls[0] ?? "", "name")
      expect(crudo).toMatch(ALFABETO)
      expect((crudo.match(/\+/gu) ?? []).length).toBe((valor.match(/ /gu) ?? []).length)
    }
  })
})

describe("ATQ-VIVO-E02: otros blancos de Unicode no salen como +", () => {
  for (const [nombre, blanco, esperado] of [
    ["tabulador", "\t", "%09"],
    ["salto de línea", "\n", "%0A"],
    ["retorno de carro", "\r", "%0D"],
    ["espacio duro U+00A0", "\u00a0", "%C2%A0"],
    ["espacio ideográfico U+3000", "\u3000", "%E3%80%80"],
    ["separador de línea U+2028", "\u2028", "%E2%80%A8"],
  ] as const) {
    it(`ATQ-VIVO-E02: ${nombre} sale como ${esperado} y la firma corresponde a lo enviado`, async () => {
      const { urls, fetch } = fetchFalso()
      await crearProveedorBbb(opciones(), { fetch }).abrirSala({
        meetingId: "m-1",
        nombre: `a${blanco}b`,
        cupo: 50,
      })
      const url = urls[0] ?? ""
      expect(crudoDe(url, "name")).toBe(`a${esperado}b`)
      expect(new URL(url).href).toBe(url)
      const firma = createHash("sha256")
        .update(`create${consultaDe(url)}${SECRETO}`)
        .digest("hex")
      expect(new URL(url).searchParams.get("checksum")).toBe(firma)
    })
  }
})

describe("ATQ-VIVO-E03: vectores aparte, en los cuatro algoritmos", () => {
  const NOMBRE = "José Peña (O'Neil) 3°B"
  const CODIFICADO = "Jos%C3%A9+Pe%C3%B1a+%28O%27Neil%29+3%C2%B0B"
  for (const algoritmo of ALGORITMOS) {
    it(`ATQ-VIVO-E03: join en ${algoritmo} con fullName «${NOMBRE}»: la consulta literal y su firma`, () => {
      const { urls, fetch } = fetchFalso()
      const enlace = crearProveedorBbb(opciones({ algoritmo }), { fetch }).enlaceDeEntrada({
        meetingId: "m-1",
        nombreVisible: NOMBRE,
        usuarioId: "u-1",
        rol: "asistente",
        createTime: "1700000000000",
      })
      const consulta = `meetingID=m-1&fullName=${CODIFICADO}&role=VIEWER&userID=u-1&createTime=1700000000000`
      const firma = createHash(algoritmo).update(`join${consulta}${SECRETO}`).digest("hex")
      expect(enlace).toBe(`https://${HOST}/bigbluebutton/api/join?${consulta}&checksum=${firma}`)
      expect(new URL(enlace).href).toBe(enlace)
      expect(new URL(enlace).searchParams.get("fullName")).toBe(NOMBRE)
      expect(urls).toHaveLength(0)
    })

    it(`ATQ-VIVO-E03: create en ${algoritmo} con name «${NOMBRE}»: la consulta literal y su firma`, async () => {
      const { urls, fetch } = fetchFalso()
      await crearProveedorBbb(opciones({ algoritmo }), { fetch }).abrirSala({
        meetingId: "m-1",
        nombre: NOMBRE,
        cupo: 50,
      })
      const consulta = `meetingID=m-1&name=${CODIFICADO}&record=true&autoStartRecording=true&allowStartStopRecording=false&muteOnStart=true&webcamsOnlyForModerator=true&maxParticipants=53`
      const firma = createHash(algoritmo).update(`create${consulta}${SECRETO}`).digest("hex")
      expect(urls).toEqual([
        `https://${HOST}/bigbluebutton/api/create?${consulta}&checksum=${firma}`,
      ])
    })
  }

  it("ATQ-VIVO-E03: getMeetingInfo, getRecordings y deleteRecordings: lo firmado es lo enviado y vuelve igual", async () => {
    const { urls, fetch } = fetchFalso(
      "<root><returncode>FAILED</returncode><messageKey>notFound</messageKey></root>",
    )
    await crearProveedorBbb(opciones(), { fetch }).estadoDeLaSala("sala con espacio")
    const comprobaciones = crearComprobacionesBbb(opciones(), {
      fetch: fetchFalso("<root><returncode>SUCCESS</returncode><recordings></recordings></root>")
        .fetch,
    })
    await comprobaciones.listarGrabaciones({ recordIds: ["r-1", "r-2"] })
    const borrar = crearComprobacionesBbb(opciones(), {
      fetch: fetchFalso("<root><returncode>SUCCESS</returncode><deleted>true</deleted></root>")
        .fetch,
    })
    expect((await borrar.borrarGrabacion("r-1")).borrada).toBe(true)
    const url = urls[0] ?? ""
    expect(crudoDe(url, "meetingID")).toBe("sala+con+espacio")
    expect(new URL(url).href).toBe(url)
    expect(new URL(url).searchParams.get("meetingID")).toBe("sala con espacio")
    const firma = createHash("sha256")
      .update(`getMeetingInfo${consultaDe(url)}${SECRETO}`)
      .digest("hex")
    expect(new URL(url).searchParams.get("checksum")).toBe(firma)
  })
})

describe("ATQ-VIVO-E04: raizDe", () => {
  const estado = (cuerpo: string) => {
    const { fetch } = fetchFalso(cuerpo)
    return crearProveedorBbb(opciones(), { fetch }).estadoDeLaSala("m-1")
  }
  const ABIERTA =
    "<returncode>SUCCESS</returncode><running>true</running><participantCount>3</participantCount><moderatorCount>1</moderatorCount><createTime>1700000000000</createTime>"

  for (const [nombre, cuerpo] of [
    ["con declaración XML", `<?xml version="1.0" encoding="UTF-8"?><root>${ABIERTA}</root>`],
    ["con blancos antes", `\n\n   <root>${ABIERTA}</root>`],
    ["con atributos en la raíz", `<root version="2.0">${ABIERTA}</root>`],
    [
      "con DOCTYPE interno inocuo",
      `<?xml version="1.0"?><!DOCTYPE root [<!ENTITY a "x">]><root>${ABIERTA}</root>`,
    ],
  ] as const) {
    it(`ATQ-VIVO-E04: <root> ${nombre} se lee como <response>`, async () => {
      expect(await estado(cuerpo)).toEqual({
        abierta: true,
        participantes: 3,
        moderadores: 1,
        createTime: "1700000000000",
      })
    })
  }

  for (const [nombre, cuerpo] of [
    ["<Response> en otra caja", `<Response>${ABIERTA}</Response>`],
    ["<ROOT> en otra caja", `<ROOT>${ABIERTA}</ROOT>`],
    ["con espacio de nombres (<ns:root>)", `<ns:root xmlns:ns="urn:x">${ABIERTA}</ns:root>`],
    ["<root> que envuelve un <response>", `<root><response>${ABIERTA}</response></root>`],
    ["<response> que envuelve un <root>", `<response><root>${ABIERTA}</root></response>`],
    ["dos <root>", `<root>${ABIERTA}</root><root>${ABIERTA}</root>`],
    ["<root> y <response>", `<root>${ABIERTA}</root><response>${ABIERTA}</response>`],
    ["<root> vacío", "<root/>"],
    ["<root> de solo texto", "<root>SUCCESS</root>"],
    ["<root> con CDATA", "<root><![CDATA[<returncode>SUCCESS</returncode>]]></root>"],
    [
      "returncode repetido dentro de <root>",
      `<root><returncode>SUCCESS</returncode>${ABIERTA}</root>`,
    ],
    ["returncode en otra caja dentro de <root>", "<root><ReturnCode>SUCCESS</ReturnCode></root>"],
    [
      "entidad externa dentro de <root>",
      `<?xml version="1.0"?><!DOCTYPE root [<!ENTITY x SYSTEM "file:///c:/windows/win.ini">]><root><returncode>&x;</returncode></root>`,
    ],
  ] as const) {
    it(`ATQ-VIVO-E04: ${nombre} ⇒ 503 sin centinelas`, async () => {
      const error = await capturar(estado(cuerpo))
      expect(error.codigo).toBe("ENVIVO_NO_DISPONIBLE")
      const causa = error.cause instanceof Error ? error.cause.message : ""
      expect(causa).not.toMatch(new RegExp(`${HOST}|${SECRETO}|checksum=|https?://`, "u"))
    })
  }

  it("ATQ-VIVO-E04: una bomba de entidades dentro de <root> termina en 503 sin colgarse", async () => {
    const entidades = Array.from(
      { length: 9 },
      (_, i) => `<!ENTITY e${i + 1} "${`&e${i};`.repeat(10)}">`,
    ).join("")
    const inicio = Date.now()
    const error = await capturar(
      estado(
        `<?xml version="1.0"?><!DOCTYPE root [<!ENTITY e0 "jaja">${entidades}]><root><returncode>SUCCESS</returncode><running>true</running><participantCount>&e9;</participantCount><moderatorCount>0</moderatorCount><createTime>1</createTime></root>`,
      ),
    )
    expect(error.codigo).toBe("ENVIVO_NO_DISPONIBLE")
    expect(Date.now() - inicio).toBeLessThan(2000)
  })

  it("ATQ-VIVO-E04: T-02 dentro de <root>: participantCount ilegible ⇒ 503 «respuesta no reconocida»", async () => {
    const error = await capturar(
      estado(
        "<root><returncode>SUCCESS</returncode><running>true</running><participantCount>muchos</participantCount><moderatorCount>1</moderatorCount><createTime>1</createTime></root>",
      ),
    )
    expect((error.cause as Error).message).toBe(
      "BigBlueButton getMeetingInfo: respuesta no reconocida",
    )
  })
})

describe("ATQ-VIVO-E05: los centinelas de T-01 y T-05 con raíz <root>", () => {
  it("ATQ-VIVO-E05: URL, host, firma y secreto en returncode, messageKey o message de un <root> no llegan a la causa", async () => {
    let firma = ""
    const falso = (async (entrada: string | URL | Request) => {
      firma = new URL(String(entrada)).searchParams.get("checksum") ?? ""
      return new Response(
        `<root><returncode>FAILED https://${HOST}/x?checksum=${firma} ${SECRETO}</returncode><messageKey>${firma.slice(0, 39).replace(/^[0-9]/u, "a")}</messageKey><message>https://${HOST} ${SECRETO.toUpperCase()}</message></root>`,
        { status: 200 },
      )
    }) as typeof globalThis.fetch
    const error = await capturar(
      crearProveedorBbb(opciones({ algoritmo: "sha1" }), { fetch: falso }).abrirSala({
        meetingId: "m-1",
        nombre: "N",
        cupo: 50,
      }),
    )
    const causa =
      error.cause instanceof Error ? `${error.cause.message}\n${String(error.cause.stack)}` : ""
    expect(firma).toMatch(/^[0-9a-f]{40}$/u)
    expect(causa).not.toContain(HOST)
    expect(causa.toLowerCase()).not.toContain(SECRETO)
    expect(causa).not.toContain(firma.slice(1, 39))
    expect((error.cause as Error).message).toBe("BigBlueButton create: returncode no reconocido")
  })

  it("ATQ-VIVO-E05: una clave conocida en un <root> FAILED sí llega a la causa", async () => {
    const { fetch } = fetchFalso(
      "<root><returncode>FAILED</returncode><messageKey>checksumError</messageKey></root>",
    )
    const error = await capturar(
      crearProveedorBbb(opciones(), { fetch }).abrirSala({
        meetingId: "m-1",
        nombre: "N",
        cupo: 50,
      }),
    )
    expect((error.cause as Error).message).toBe("BigBlueButton create: FAILED (checksumError)")
  })
})
