import { createHash } from "node:crypto"

import { describe, expect, it } from "vitest"

import { crearProveedorDeAulaEnMemoria } from "../../../test/proveedor-de-aula-en-memoria.js"
import type { AlgoritmoDeFirma, OpcionesDeEnVivo } from "../../config/envivo.js"
import { AppError, esAppError } from "../../core/errores.js"
import { crearComprobacionesBbb, crearProveedorBbb } from "./bbb.js"
import { crearProveedorDeAula } from "./index.js"

// ENVIVO-01a, ronda 1 del tester. Ninguna prueba llama al proveedor: fetch falso y muestras XML
// escritas aquí. Centinelas: el host de la cuenta, una consulta, el secreto y una firma.

const HOST = "centinela-host-atq.prueba"
const SECRETO = "secreto-centinela-atq-0123456789"
const CONSULTA = "centinela=1"
const FIRMA = "checksum=f1f1f1f1"

const opciones = (cambios: Partial<OpcionesDeEnVivo> = {}): OpcionesDeEnVivo => ({
  url: `https://${HOST}/bigbluebutton/`,
  secreto: SECRETO,
  algoritmo: "sha256",
  cupoPorSala: 50,
  tamanoMaximoMb: 4096,
  ...cambios,
})

interface Llamada {
  url: string
  init: RequestInit | undefined
}

type Respuesta = Response | (() => Promise<Response>)

const fetchFalso = (respuestas: Respuesta[]) => {
  const llamadas: Llamada[] = []
  const falso = (async (entrada: string | URL | Request, init?: RequestInit) => {
    llamadas.push({ url: String(entrada), init })
    const siguiente = respuestas.shift()
    if (siguiente === undefined) throw new Error("ATQ: el fetch falso no tiene más respuestas.")
    return typeof siguiente === "function" ? siguiente() : siguiente
  }) as typeof globalThis.fetch
  return { llamadas, fetch: falso }
}

const crudo = (cuerpo: string, status = 200) =>
  new Response(cuerpo, { status, headers: { "content-type": "text/xml" } })

const xml = (cuerpo: string, status = 200) =>
  crudo(`<?xml version="1.0" encoding="UTF-8"?>\n<response>${cuerpo}</response>`, status)

const CREATE_OK = "<returncode>SUCCESS</returncode><createTime>1700000000000</createTime>"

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

// Todo lo que se puede registrar o serializar de un error: mensaje, pila, JSON, propiedades y la
// causa (handlers/errores.ts registra `err: error.cause` con pino, que imprime su mensaje y su pila).
const todoLoRegistrable = (error: AppError): string => {
  const causa = error.cause instanceof Error ? `${error.cause.message}\n${error.cause.stack}` : ""
  return [
    error.message,
    error.stack,
    JSON.stringify(error),
    JSON.stringify(Object.entries(error)),
    JSON.stringify(Object.getOwnPropertyNames(error).map((p) => [p, String((error as never)[p])])),
    causa,
  ].join("\n")
}

const expectSinCentinelas = (error: AppError) => {
  expect(error.codigo).toBe("ENVIVO_NO_DISPONIBLE")
  expect(error.estado).toBe(503)
  const todo = todoLoRegistrable(error)
  for (const prohibido of [HOST, SECRETO, CONSULTA, FIRMA, "checksum=", "https://"]) {
    expect(todo, `el error registrable contiene «${prohibido}»`).not.toContain(prohibido)
  }
}

const ECO = `https://${HOST}/bigbluebutton/api/create?meetingID=x&${CONSULTA}&${FIRMA} ${SECRETO}`

describe("ATQ-VIVO-01: el returncode del proveedor no pasa a la causa registrable", () => {
  it("ATQ-VIVO-01a: create con un returncode que repite la URL, la firma y el secreto ⇒ 503 sin centinelas en la causa", async () => {
    const { fetch } = fetchFalso([
      xml(`<returncode>FAILED ${ECO}</returncode><messageKey>checksumError</messageKey>`),
    ])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const error = await capturar(proveedor.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 }))

    expectSinCentinelas(error)
  })

  it("ATQ-VIVO-01b: getMeetingInfo con un returncode que repite la URL (messageKey distinto de notFound) ⇒ 503 sin centinelas", async () => {
    const { fetch } = fetchFalso([
      xml(`<returncode>${ECO}</returncode><messageKey>otraCosa</messageKey>`),
    ])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const error = await capturar(proveedor.estadoDeLaSala("m-1"))

    expectSinCentinelas(error)
  })

  it("ATQ-VIVO-01c: getRecordings (función interna del script) con un returncode que repite la URL ⇒ 503 sin centinelas", async () => {
    const { fetch } = fetchFalso([xml(`<returncode>${ECO}</returncode>`)])
    const comprobaciones = crearComprobacionesBbb(opciones(), { fetch })

    const error = await capturar(comprobaciones.listarGrabaciones({ recordIds: ["r-1"] }))

    expectSinCentinelas(error)
  })
})

describe("ATQ-VIVO-02: fallas de red, HTTP y redirección sin fugas", () => {
  const escenarios: Array<[string, Respuesta]> = [
    [
      "fetch rechaza con la URL en el mensaje y en cause",
      () =>
        Promise.reject(
          new TypeError(`fetch failed ${ECO}`, {
            cause: Object.assign(new Error(`connect ECONNREFUSED ${HOST}:443 ${ECO}`), {
              hostname: HOST,
            }),
          }),
        ),
    ],
    [
      "fetch rechaza con un TimeoutError de AbortSignal",
      () => Promise.reject(new DOMException(`The operation timed out ${ECO}`, "TimeoutError")),
    ],
    [
      "fetch rechaza por la redirección (redirect: error) con la URL",
      () => Promise.reject(new TypeError(`unexpected redirect to ${ECO}`)),
    ],
    ["HTTP 302 con Location (si el fetch no la cortara)", crudo(ECO, 302)],
    ["HTTP 401 con la URL en el cuerpo", crudo(`<html>${ECO}</html>`, 401)],
    ["HTTP 404 con la URL en el cuerpo", crudo(ECO, 404)],
    ["HTTP 200 con HTML que repite la URL", crudo(`<html><body>${ECO}</body></html>`)],
    ["HTTP 200 con el cuerpo vacío", crudo("")],
    ["HTTP 200 con texto plano", crudo(ECO)],
    [
      "XML con returncode en otra caja (success)",
      xml(`<returncode>success</returncode><createTime>1700000000000</createTime>`),
    ],
    [
      "XML con dos returncode",
      xml(
        `<returncode>SUCCESS</returncode><returncode>FAILED</returncode><createTime>1700000000000</createTime>`,
      ),
    ],
    [
      "XML con dos response",
      crudo(`<response><returncode>SUCCESS</returncode></response><response></response>`),
    ],
    [
      "XML con createTime negativo",
      xml(`<returncode>SUCCESS</returncode><createTime>-1700000000000</createTime>`),
    ],
    [
      "XML con createTime de 21 dígitos",
      xml(`<returncode>SUCCESS</returncode><createTime>170000000000000000000</createTime>`),
    ],
    [
      "XML con createTime que es una URL",
      xml(`<returncode>SUCCESS</returncode><createTime>${ECO}</createTime>`),
    ],
    [
      "XML con dos createTime",
      xml(
        `<returncode>SUCCESS</returncode><createTime>1700000000000</createTime><createTime>1</createTime>`,
      ),
    ],
  ]

  for (const [nombre, respuesta] of escenarios) {
    it(`ATQ-VIVO-02: create con ${nombre} ⇒ 503 ENVIVO_NO_DISPONIBLE sin centinelas`, async () => {
      const { fetch } = fetchFalso([respuesta])
      const proveedor = crearProveedorBbb(opciones(), { fetch })

      const error = await capturar(proveedor.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 }))

      expectSinCentinelas(error)
    })
  }

  it("ATQ-VIVO-02: toda llamada de la API (create, getMeetingInfo, version, getMeetings, getRecordings, deleteRecordings) va con redirect: error y una señal", async () => {
    const { llamadas, fetch } = fetchFalso([
      xml(CREATE_OK),
      xml("<returncode>FAILED</returncode><messageKey>notFound</messageKey>"),
      xml("<returncode>SUCCESS</returncode><version>2.0</version><bbbVersion>2.7</bbbVersion>"),
      xml("<returncode>SUCCESS</returncode>"),
      xml("<returncode>SUCCESS</returncode><recordings/>"),
      xml("<returncode>SUCCESS</returncode><deleted>true</deleted>"),
    ])
    const proveedor = crearProveedorBbb(opciones(), { fetch })
    const comprobaciones = crearComprobacionesBbb(opciones(), { fetch })

    await proveedor.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 })
    await proveedor.estadoDeLaSala("m-1")
    await comprobaciones.version()
    await comprobaciones.firma()
    await comprobaciones.listarGrabaciones({ recordIds: ["r-1"] })
    await comprobaciones.borrarGrabacion("r-1")

    expect(llamadas).toHaveLength(6)
    for (const llamada of llamadas) {
      expect(llamada.init?.redirect, llamada.url.split("?")[0]).toBe("error")
      expect(llamada.init?.signal, llamada.url.split("?")[0]).toBeInstanceOf(AbortSignal)
      expect(llamada.init?.method ?? "GET").toBe("GET")
      expect(llamada.init?.body ?? null).toBeNull()
    }
  })
})

describe("ATQ-VIVO-03: firma con vectores calculados aparte, en los cuatro algoritmos", () => {
  // Nombre con espacio, +, &, =, #, %, !'()*, ñ y un emoji. La consulta esperada se escribió a mano:
  // encodeURIComponent más !'()* en %XX y el espacio como + (ENVIVO-01c2, C-21: el proveedor rechaza
  // la firma con %20), y el resto de los parámetros de create en su orden.
  const NOMBRE = "a b+c&d=e#f%g!h'i(j)k*l ñ 😀"
  const CONSULTA_ESPERADA =
    "meetingID=m-1&name=a+b%2Bc%26d%3De%23f%25g%21h%27i%28j%29k%2Al+%C3%B1+%F0%9F%98%80&record=true&autoStartRecording=true&allowStartStopRecording=false&muteOnStart=true&webcamsOnlyForModerator=true&maxParticipants=53"

  for (const algoritmo of [
    "sha1",
    "sha256",
    "sha384",
    "sha512",
  ] as const satisfies readonly AlgoritmoDeFirma[]) {
    it(`ATQ-VIVO-03: create en ${algoritmo}: la consulta enviada es la firmada y el checksum es el del vector`, async () => {
      const { llamadas, fetch } = fetchFalso([xml(CREATE_OK)])
      const proveedor = crearProveedorBbb(opciones({ algoritmo }), { fetch })

      await proveedor.abrirSala({ meetingId: "m-1", nombre: NOMBRE, cupo: 50 })

      const url = llamadas[0]?.url
      expect(url, "ATQ: no se registró la llamada").toBeDefined()
      const esperado = createHash(algoritmo)
        .update(`create${CONSULTA_ESPERADA}${SECRETO}`)
        .digest("hex")
      expect(url).toBe(
        `https://${HOST}/bigbluebutton/api/create?${CONSULTA_ESPERADA}&checksum=${esperado}`,
      )
      // El analizador de URL de fetch no reescribe la consulta: lo firmado es lo que viaja.
      expect(new URL(url as string).href).toBe(url)
    })
  }

  it("ATQ-VIVO-03: join en sha512 con el nombre especial: firma la misma cadena que devuelve", () => {
    const { llamadas, fetch } = fetchFalso([])
    const proveedor = crearProveedorBbb(opciones({ algoritmo: "sha512" }), { fetch })

    const enlace = proveedor.enlaceDeEntrada({
      meetingId: "m-1",
      nombreVisible: NOMBRE,
      usuarioId: "u-1",
      rol: "asistente",
      createTime: "1700000000000",
    })

    const consulta =
      "meetingID=m-1&fullName=a+b%2Bc%26d%3De%23f%25g%21h%27i%28j%29k%2Al+%C3%B1+%F0%9F%98%80&role=VIEWER&userID=u-1&createTime=1700000000000"
    const esperado = createHash("sha512").update(`join${consulta}${SECRETO}`).digest("hex")
    expect(enlace).toBe(`https://${HOST}/bigbluebutton/api/join?${consulta}&checksum=${esperado}`)
    expect(new URL(enlace).href).toBe(enlace)
    expect(llamadas).toHaveLength(0)
  })

  it("ATQ-VIVO-03: getMeetings sin parámetros firma solo la llamada y el secreto", async () => {
    const { llamadas, fetch } = fetchFalso([xml("<returncode>SUCCESS</returncode>")])
    const comprobaciones = crearComprobacionesBbb(opciones({ algoritmo: "sha384" }), { fetch })

    await comprobaciones.firma()

    const esperado = createHash("sha384").update(`getMeetings${SECRETO}`).digest("hex")
    expect(llamadas[0]?.url).toBe(
      `https://${HOST}/bigbluebutton/api/getMeetings?checksum=${esperado}`,
    )
  })

  it("ATQ-VIVO-03: un valor que intenta inyectar otro parámetro (&role=MODERATOR) queda dentro de su valor", () => {
    const { fetch } = fetchFalso([])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const enlace = proveedor.enlaceDeEntrada({
      meetingId: "m-1",
      nombreVisible: "Ana&role=MODERATOR&userID=admin",
      usuarioId: "u-1",
      rol: "asistente",
      createTime: "1",
    })

    const parametros = new URL(enlace).searchParams
    expect(parametros.getAll("role")).toEqual(["VIEWER"])
    expect(parametros.getAll("userID")).toEqual(["u-1"])
    expect(parametros.get("fullName")).toBe("Ana&role=MODERATOR&userID=admin")
  })
})

describe("ATQ-VIVO-04: el lector XML ante entidades, DOCTYPE y CDATA", () => {
  it("ATQ-VIVO-04: una entidad externa (XXE) no se resuelve ni dispara otra petición ⇒ 503", async () => {
    const { llamadas, fetch } = fetchFalso([
      crudo(
        `<?xml version="1.0"?><!DOCTYPE response [<!ENTITY x SYSTEM "file:///c:/windows/win.ini">]><response><returncode>SUCCESS</returncode><createTime>&x;</createTime></response>`,
      ),
    ])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const error = await capturar(proveedor.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 }))

    expectSinCentinelas(error)
    expect(llamadas).toHaveLength(1)
  })

  it("ATQ-VIVO-04: una entidad interna con la URL en el messageKey no pasa a la causa", async () => {
    const { fetch } = fetchFalso([
      crudo(
        `<?xml version="1.0"?><!DOCTYPE response [<!ENTITY u "${HOST}">]><response><returncode>FAILED</returncode><messageKey>&u;</messageKey></response>`,
      ),
    ])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    const error = await capturar(proveedor.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 }))

    expectSinCentinelas(error)
  })

  it("ATQ-VIVO-04: una bomba de entidades anidadas termina (sin colgarse) en 503", async () => {
    const entidades = Array.from(
      { length: 9 },
      (_, i) => `<!ENTITY e${i + 1} "${`&e${i};`.repeat(10)}">`,
    ).join("")
    const { fetch } = fetchFalso([
      crudo(
        `<?xml version="1.0"?><!DOCTYPE response [<!ENTITY e0 "jaja">${entidades}]><response><returncode>SUCCESS</returncode><createTime>&e9;</createTime></response>`,
      ),
    ])
    const proveedor = crearProveedorBbb(opciones(), { fetch })
    const inicio = Date.now()

    const error = await capturar(proveedor.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 }))

    expectSinCentinelas(error)
    expect(Date.now() - inicio).toBeLessThan(2000)
  })

  it("ATQ-VIVO-04: atributos y CDATA en el createTime: se lee el texto", async () => {
    const { fetch } = fetchFalso([
      xml(
        `<returncode foo="bar">SUCCESS</returncode><createTime><![CDATA[1700000000000]]></createTime>`,
      ),
    ])
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    await expect(proveedor.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 })).resolves.toEqual(
      { createTime: "1700000000000" },
    )
  })
})

describe("ATQ-VIVO-05: estadoDeLaSala ante una respuesta que no se entiende", () => {
  // El cupo de DH-04 se compara con participantes − moderadores. Un participantCount que falta o no es
  // un número se lee hoy como 0: la sala parece vacía (falla abierta). create sin createTime ya es 503
  // (VIVO-1A05); aquí se espera lo mismo.
  const casos: Array<[string, string]> = [
    ["sin participantCount", "<running>true</running><moderatorCount>1</moderatorCount>"],
    [
      "con participantCount que no es un número",
      "<running>true</running><participantCount>muchos</participantCount><moderatorCount>1</moderatorCount>",
    ],
    [
      "con dos participantCount",
      "<running>true</running><participantCount>60</participantCount><participantCount>61</participantCount><moderatorCount>1</moderatorCount>",
    ],
  ]

  for (const [nombre, cuerpo] of casos) {
    it(`ATQ-VIVO-05: SUCCESS ${nombre} ⇒ 503, no una sala con 0 participantes`, async () => {
      const { fetch } = fetchFalso([
        xml(`<returncode>SUCCESS</returncode>${cuerpo}<createTime>1700000000000</createTime>`),
      ])
      const proveedor = crearProveedorBbb(opciones(), { fetch })

      const error = await capturar(proveedor.estadoDeLaSala("m-1"))

      expectSinCentinelas(error)
    })
  }
})

describe("ATQ-VIVO-06: la URL de la cuenta y la base de la API", () => {
  for (const url of [
    `https://${HOST}/bigbluebutton`,
    `https://${HOST}/bigbluebutton/`,
    `https://${HOST}/bigbluebutton/api`,
    `https://${HOST}/bigbluebutton/api/`,
    `https://${HOST}/bigbluebutton///`,
    `https://${HOST}/bigbluebutton/api///`,
  ]) {
    it(`ATQ-VIVO-06: ${url.replace(`https://${HOST}`, "")} da /bigbluebutton/api/getMeetingInfo`, async () => {
      const { llamadas, fetch } = fetchFalso([
        xml("<returncode>FAILED</returncode><messageKey>notFound</messageKey>"),
      ])
      await crearProveedorBbb(opciones({ url }), { fetch }).estadoDeLaSala("m-1")

      expect(new URL(llamadas[0]?.url ?? "x:").pathname).toBe("/bigbluebutton/api/getMeetingInfo")
    })
  }
})

describe("ATQ-VIVO-06b: una BBB_URL que config/env.ts acepta y que rompe la URL de la llamada", () => {
  // config/env.ts acepta estas formas (ATQ-VIVO-20); el adaptador pega «/api» al final del texto.
  for (const [nombre, url] of [
    ["con consulta", `https://${HOST}/bigbluebutton?x=1`],
    ["con fragmento", `https://${HOST}/bigbluebutton#x`],
    ["con espacios alrededor", `  https://${HOST}/bigbluebutton  `],
  ] as const) {
    it(`ATQ-VIVO-06b: BBB_URL ${nombre}: la llamada va a /bigbluebutton/api/getMeetingInfo con su firma en la consulta`, async () => {
      const { llamadas, fetch } = fetchFalso([
        xml("<returncode>FAILED</returncode><messageKey>notFound</messageKey>"),
      ])
      await crearProveedorBbb(opciones({ url }), { fetch }).estadoDeLaSala("m-1")

      const enviada = new URL(llamadas[0]?.url ?? "x:")
      expect(enviada.pathname).toBe("/bigbluebutton/api/getMeetingInfo")
      expect(enviada.searchParams.get("checksum")).toMatch(/^[0-9a-f]{64}$/u)
    })
  }
})

describe("ATQ-VIVO-07: el proveedor sin configuración y el doble", () => {
  it("ATQ-VIVO-07: crearProveedorDeAula(null) no llama a fetch y cada operación lanza el mismo 503 sin causa", async () => {
    const { llamadas, fetch } = fetchFalso([])
    const proveedor = crearProveedorDeAula(null, { fetch })

    const errores = [
      await capturar(proveedor.abrirSala({ meetingId: "m", nombre: "n", cupo: 2 })),
      await capturar(proveedor.estadoDeLaSala("m")),
      await capturar(
        (async () =>
          proveedor.enlaceDeEntrada({
            meetingId: "m",
            nombreVisible: "n",
            usuarioId: "u",
            rol: "moderador",
            createTime: "1",
          }))(),
      ),
    ]

    expect(llamadas).toHaveLength(0)
    for (const error of errores) {
      expect(error.codigo).toBe("ENVIVO_NO_DISPONIBLE")
      expect(error.estado).toBe(503)
      expect(error.cause).toBeUndefined()
    }
  })

  it("ATQ-VIVO-07: el doble y el adaptador devuelven las mismas formas (claves y tipos) en abrir, estado y entrar", async () => {
    const { fetch } = fetchFalso([
      xml(CREATE_OK),
      xml(
        "<returncode>SUCCESS</returncode><running>true</running><participantCount>0</participantCount><moderatorCount>0</moderatorCount><createTime>1700000000000</createTime>",
      ),
      xml("<returncode>FAILED</returncode><messageKey>notFound</messageKey>"),
    ])
    const real = crearProveedorBbb(opciones(), { fetch })
    const doble = crearProveedorDeAulaEnMemoria().proveedor

    const forma = (valor: unknown) =>
      Object.entries(valor as Record<string, unknown>)
        .map(([clave, v]) => `${clave}:${v === null ? "null" : typeof v}`)
        .sort()

    const aperturaReal = await real.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 })
    const aperturaDoble = await doble.abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 })
    expect(forma(aperturaDoble)).toEqual(forma(aperturaReal))

    expect(forma(await doble.estadoDeLaSala("m-1"))).toEqual(
      forma(await real.estadoDeLaSala("m-1")),
    )
    expect(await doble.estadoDeLaSala("otra")).toEqual(await real.estadoDeLaSala("otra"))

    const datos = {
      meetingId: "m-1",
      nombreVisible: "N",
      usuarioId: "u",
      rol: "moderador" as const,
      createTime: aperturaReal.createTime,
    }
    expect(typeof doble.enlaceDeEntrada(datos)).toBe(typeof real.enlaceDeEntrada(datos))
  })

  it("ATQ-VIVO-07: con una falla configurada, el doble lanza el mismo AppError (código, estado y mensaje) que el adaptador", async () => {
    const { fetch } = fetchFalso([crudo("", 500)])
    const real = crearProveedorBbb(opciones(), { fetch })
    const memoria = crearProveedorDeAulaEnMemoria()
    memoria.fallas.add("estadoDeLaSala")

    const deReal = await capturar(real.estadoDeLaSala("m"))
    const deDoble = await capturar(memoria.proveedor.estadoDeLaSala("m"))

    expect([deDoble.codigo, deDoble.estado, deDoble.message]).toEqual([
      deReal.codigo,
      deReal.estado,
      deReal.message,
    ])
  })
})
