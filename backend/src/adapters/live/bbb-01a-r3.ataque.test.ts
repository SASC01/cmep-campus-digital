import { describe, expect, it } from "vitest"

import type { OpcionesDeEnVivo } from "../../config/envivo.js"
import { AppError, esAppError } from "../../core/errores.js"
import { CLAVES_CONOCIDAS, crearProveedorBbb, repiteUnDatoSensible } from "./bbb.js"

// ENVIVO-01a, ronda 3 del tester: la lista cerrada de claves de la causa y la segunda barrera
// (repiteUnDatoSensible), remedio de T-05. fetch falso; nunca el proveedor.

const HOST = "aula-atq3.prueba"
const SECRETO = "8cd8ef52e8e101574e400365b55e11a6"

const opciones = (cambios: Partial<OpcionesDeEnVivo> = {}): OpcionesDeEnVivo => ({
  url: `https://${HOST}/bigbluebutton/`,
  secreto: SECRETO,
  algoritmo: "sha256",
  cupoPorSala: 50,
  tamanoMaximoMb: 4096,
  ...cambios,
})

const conRespuesta = (cuerpo: string) => {
  const llamadas: Array<{ url: string; init: RequestInit | undefined }> = []
  const falso = (async (entrada: string | URL | Request, init?: RequestInit) => {
    llamadas.push({ url: String(entrada), init })
    return new Response(cuerpo, { status: 200, headers: { "content-type": "text/xml" } })
  }) as typeof globalThis.fetch
  return { llamadas, fetch: falso }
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

const causaDeCreate = async (respuesta: string): Promise<string> => {
  const { fetch } = conRespuesta(`<?xml version="1.0"?>${respuesta}`)
  const error = await capturar(
    crearProveedorBbb(opciones(), { fetch }).abrirSala({ meetingId: "m-1", nombre: "N", cupo: 50 }),
  )
  expect(error.codigo).toBe("ENVIVO_NO_DISPONIBLE")
  if (!(error.cause instanceof Error)) throw new Error("ATQ: el 503 no trae causa registrable")
  return error.cause.message
}

describe("ATQ-VIVO-80: la lista cerrada de claves en la causa", () => {
  it("ATQ-VIVO-80: las 13 claves conocidas son inocuas: solo letras de una palabra camelCase de la API", () => {
    expect(CLAVES_CONOCIDAS.size).toBe(13)
    for (const clave of CLAVES_CONOCIDAS) {
      expect(clave).toMatch(/^[a-z][A-Za-z]{4,39}$/u)
      expect(repiteUnDatoSensible(clave, [SECRETO, HOST])).toBe(false)
    }
  })

  for (const clave of CLAVES_CONOCIDAS) {
    it(`ATQ-VIVO-80: ${clave} llega a la causa tal cual`, async () => {
      expect(
        await causaDeCreate(
          `<response><returncode>FAILED</returncode><messageKey>${clave}</messageKey></response>`,
        ),
      ).toBe(`BigBlueButton create: FAILED (${clave})`)
    })
  }

  for (const [nombre, xmlDeLaClave] of [
    ["con texto detrás", "<messageKey>notFoundx</messageKey>"],
    ["con texto delante", "<messageKey>xnotFound</messageKey>"],
    ["en mayúsculas", "<messageKey>NOTFOUND</messageKey>"],
    ["con un espacio dentro", "<messageKey>not Found</messageKey>"],
    ["repetida", "<messageKey>notFound</messageKey><messageKey>notFound</messageKey>"],
    ["solo como atributo", '<messageKey value="notFound"/>'],
    ["con un hijo", "<messageKey><k>notFound</k></messageKey>"],
    ["con un salto de línea y otra palabra", "<messageKey>notFound\nsecreto</messageKey>"],
  ] as const) {
    it(`ATQ-VIVO-80: una clave ${nombre} no llega a la causa`, async () => {
      expect(
        await causaDeCreate(`<response><returncode>FAILED</returncode>${xmlDeLaClave}</response>`),
      ).toBe("BigBlueButton create: FAILED")
    })
  }

  it("ATQ-VIVO-80: una clave en CDATA y con blancos alrededor se lee como la clave (el lector recorta)", async () => {
    expect(
      await causaDeCreate(
        "<response><returncode>FAILED</returncode><messageKey> <![CDATA[notFound]]> </messageKey></response>",
      ),
    ).toBe("BigBlueButton create: FAILED (notFound)")
  })
})

describe("ATQ-VIVO-81: repiteUnDatoSensible, bordes y falsos positivos", () => {
  it("ATQ-VIVO-81: sin datos sensibles (lista vacía o textos vacíos) no filtra nada", () => {
    expect(repiteUnDatoSensible("cualquier-cosa", [])).toBe(false)
    expect(repiteUnDatoSensible("cualquier-cosa", ["", ""])).toBe(false)
  })

  it("ATQ-VIVO-81: el secreto entero, en cualquier caja, se filtra", () => {
    expect(repiteUnDatoSensible(`x${SECRETO.toUpperCase()}y`, [SECRETO])).toBe(true)
  })

  it("ATQ-VIVO-81: un trozo de 6 que es todo el valor se filtra; uno de 5 no (borde declarado)", () => {
    expect(repiteUnDatoSensible(SECRETO.slice(3, 9), [SECRETO])).toBe(true)
    expect(repiteUnDatoSensible(SECRETO.slice(3, 8), [SECRETO])).toBe(false)
  })

  it("ATQ-VIVO-81: 8 caracteres seguidos en común se filtran; 7 no (borde declarado)", () => {
    expect(repiteUnDatoSensible(`zz-${SECRETO.slice(4, 12)}-zz`, [SECRETO])).toBe(true)
    expect(repiteUnDatoSensible(`zz-${SECRETO.slice(4, 11)}-zz`, [SECRETO])).toBe(false)
  })

  it("ATQ-VIVO-81: el host con puerto o en mayúsculas se filtra", () => {
    expect(repiteUnDatoSensible(`${HOST.toUpperCase()}:8443`, [HOST])).toBe(true)
  })

  it("ATQ-VIVO-81: un recordID real de BigBlueButton no se filtra por la cuenta ni por firmas sin relación", () => {
    const recordId = "f2b4e3e1a0c9d8b7a6f5e4d3c2b1a09f8e7d6c5b-1700000000000"
    const firmas = [
      "0c1d2e3f405162738495a6b7c8d9eaf0b1c2d3e4f5061728394a5b6c7d8e9fa0",
      "93a1b2c3d4e5f60718293a4b5c6d7e8f9a0b1c2d",
    ]
    expect(repiteUnDatoSensible(recordId, [SECRETO, HOST, ...firmas])).toBe(false)
  })
})

describe("ATQ-VIVO-82: el registro de firmas no cambia lo que se pide", () => {
  it("ATQ-VIVO-82: cada llamada sigue con redirect: error y una señal, también después de 40 llamadas", async () => {
    const { llamadas, fetch } = conRespuesta(
      "<response><returncode>FAILED</returncode><messageKey>notFound</messageKey></response>",
    )
    const proveedor = crearProveedorBbb(opciones(), { fetch })

    for (let i = 0; i < 40; i += 1) await proveedor.estadoDeLaSala(`m-${i}`)

    expect(llamadas).toHaveLength(40)
    for (const { init } of llamadas) {
      expect(init?.redirect).toBe("error")
      expect(init?.signal).toBeInstanceOf(AbortSignal)
    }
  })
})
