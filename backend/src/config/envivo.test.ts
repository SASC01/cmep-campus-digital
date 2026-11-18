import { describe, expect, it } from "vitest"

import { validarEnv } from "./env.js"
import { opcionesDeEnVivo } from "./envivo.js"

const base = {
  DATABASE_URL: "postgresql://usuario:clave-de-prueba@127.0.0.1:5433/base?schema=public",
  JWT_SECRET: "secreto-de-prueba-con-mas-de-treinta-y-dos-caracteres",
}

const cuenta = {
  BBB_URL: "https://aula.ejemplo-de-prueba.mx/bigbluebutton/",
  BBB_SECRET: "secreto-de-bbb-de-prueba-1234",
}

const envCon = (extra: Record<string, string>) => {
  const resultado = validarEnv({ ...base, ...extra })
  if (!resultado.ok) {
    throw new Error(`La configuración de prueba es inválida: ${resultado.errores.join(" | ")}`)
  }
  return resultado.env
}

describe("opcionesDeEnVivo (VIVO-1A02)", () => {
  it("VIVO-1A02: sin BBB_URL ni BBB_SECRET devuelve null, aunque vengan las demás variables", () => {
    expect(opcionesDeEnVivo(envCon({}))).toBeNull()
    expect(
      opcionesDeEnVivo(
        envCon({
          BBB_CHECKSUM: "sha1",
          ENVIVO_CUPO_POR_SALA: "40",
          GRABACION_TAMANO_MAXIMO_MB: "100",
        }),
      ),
    ).toBeNull()
    expect(opcionesDeEnVivo(envCon({ BBB_URL: "", BBB_SECRET: "" }))).toBeNull()
  })

  it("VIVO-1A02: con la cuenta y sin las demás, pone los valores por omisión (sha256, 50, 4096)", () => {
    expect(opcionesDeEnVivo(envCon(cuenta))).toEqual({
      url: cuenta.BBB_URL,
      secreto: cuenta.BBB_SECRET,
      algoritmo: "sha256",
      cupoPorSala: 50,
      tamanoMaximoMb: 4096,
    })
  })

  it("VIVO-1A02: con la cuenta y las demás, usa los valores dados", () => {
    expect(
      opcionesDeEnVivo(
        envCon({
          ...cuenta,
          BBB_CHECKSUM: "sha512",
          ENVIVO_CUPO_POR_SALA: "30",
          GRABACION_TAMANO_MAXIMO_MB: "2048",
        }),
      ),
    ).toEqual({
      url: cuenta.BBB_URL,
      secreto: cuenta.BBB_SECRET,
      algoritmo: "sha512",
      cupoPorSala: 30,
      tamanoMaximoMb: 2048,
    })
  })
})
