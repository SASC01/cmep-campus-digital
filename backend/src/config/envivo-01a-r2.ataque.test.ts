import { describe, expect, it } from "vitest"

import { type Env, validarEnv } from "./env.js"
import { opcionesDeEnVivo } from "./envivo.js"

// ENVIVO-01a, ronda 2 del tester: el remedio de T-03 (forma de BBB_URL), O-03 (enteros) y O-04
// (blancos del secreto). Valores ficticios con un centinela; ningún mensaje lo repite.

const CENTINELA = "centinelaatqdos"
const minimo = {
  DATABASE_URL: "postgresql://usuario:clave@127.0.0.1:5433/base",
  JWT_SECRET: "secreto-de-prueba-con-mas-de-treinta-y-dos-caracteres-atq2",
}
// ENVIVO-01d2a ronda 0 (C-54, §E-01d2.4; M-06): en production con BBB_URL, la API exige
// URL_PUBLICA_FRONTEND con https. Sigue protegiendo lo mismo: las formas de BBB_URL en production y
// que ningún mensaje repita un valor.
const produccion = {
  ...minimo,
  NODE_ENV: "production",
  STORAGE_ENDPOINT: "https://almacen.ejemplo-de-prueba.mx",
  STORAGE_ACCESS_KEY: "llave-de-acceso-de-prueba",
  STORAGE_SECRET_KEY: "secreto-del-almacen-de-prueba",
  URL_PUBLICA_FRONTEND: "https://campus.ejemplo-de-prueba.mx",
}
const SECRETO = `secreto-${CENTINELA}-0123`
const URL_BUENA = `https://${CENTINELA}.prueba/bigbluebutton/`

const resultado = (fuente: Record<string, string>) => validarEnv(fuente)

const errores = (fuente: Record<string, string>): string[] => {
  const r = resultado(fuente)
  if (r.ok) throw new Error("ATQ: se esperaba una configuración inválida y fue válida.")
  return r.errores
}

const valido = (fuente: Record<string, string>): Env => {
  const r = resultado(fuente)
  if (!r.ok) throw new Error(`ATQ: se esperaba una configuración válida: ${r.errores.join(" | ")}`)
  return r.env
}

const expectRechazoSinValor = (lista: string[], variable: string) => {
  expect(lista.length).toBeGreaterThan(0)
  expect(lista.some((linea) => linea.startsWith(`${variable}: `))).toBe(true)
  expect(lista.join("\n")).not.toContain(CENTINELA)
}

describe("ATQ-VIVO-60: BBB_URL con blancos, consulta, fragmento o credenciales en otras formas", () => {
  for (const [nombre, url] of [
    ["un tabulador al final", `${URL_BUENA}\t`],
    ["un salto de línea al inicio", `\n${URL_BUENA}`],
    ["un retorno de carro dentro", `https://${CENTINELA}.prueba/big\rbluebutton`],
    ["un espacio duro (U+00A0) al final", `${URL_BUENA}\u00a0`],
    ["un separador de línea (U+2028)", `${URL_BUENA}\u2028`],
    ["consulta vacía", `https://${CENTINELA}.prueba/bigbluebutton?`],
    ["fragmento vacío", `https://${CENTINELA}.prueba/bigbluebutton#`],
    ["usuario vacío y @", `https://@${CENTINELA}.prueba/bigbluebutton`],
    ["solo contraseña", `https://:${CENTINELA}@aula.prueba/bigbluebutton`],
  ] as const) {
    for (const entorno of [
      { nombre: "development", base: minimo },
      { nombre: "production", base: produccion },
    ]) {
      it(`ATQ-VIVO-60: en ${entorno.nombre}, BBB_URL con ${nombre} se rechaza sin el valor`, () => {
        expectRechazoSinValor(
          errores({ ...entorno.base, BBB_URL: url, BBB_SECRET: SECRETO }),
          "BBB_URL",
        )
      })
    }
  }

  for (const url of [
    `http://${CENTINELA}.prueba:8080/bigbluebutton`,
    `HTTP://${CENTINELA.toUpperCase()}.PRUEBA/bigbluebutton`,
    "http://[::1]/bigbluebutton",
    `http:${CENTINELA}.prueba/bigbluebutton`,
  ]) {
    it(`ATQ-VIVO-60: en production, ${url.slice(0, 12)}… sin https se rechaza sin el valor`, () => {
      expectRechazoSinValor(
        errores({ ...produccion, BBB_URL: url, BBB_SECRET: SECRETO }),
        "BBB_URL",
      )
    })
  }

  it("ATQ-VIVO-60: una BBB_URL de 5000 caracteres no repite el valor si se rechaza", () => {
    const larga = `https://${CENTINELA}.prueba/${"a".repeat(5000)}?x`
    expectRechazoSinValor(errores({ ...minimo, BBB_URL: larga, BBB_SECRET: SECRETO }), "BBB_URL")
  })

  for (const url of [
    `https://${CENTINELA}.prueba:8443/bigbluebutton`,
    "https://[::1]:8443/bigbluebutton/",
    `HTTPS://${CENTINELA}.prueba/bigbluebutton`,
  ]) {
    it(`ATQ-VIVO-60: en production, ${url.slice(0, 14)}… (puerto, IPv6 o esquema en mayúsculas) se acepta`, () => {
      const env = valido({ ...produccion, BBB_URL: url, BBB_SECRET: SECRETO })
      expect(opcionesDeEnVivo(env)?.url).toBe(url)
    })
  }
})

describe("ATQ-VIVO-61: BBB_SECRET con blancos (O-04)", () => {
  for (const [nombre, secreto] of [
    ["un tabulador al inicio", `\t${SECRETO}`],
    ["un salto de línea al final", `${SECRETO}\n`],
    ["un espacio duro al final", `${SECRETO}\u00a0`],
  ] as const) {
    it(`ATQ-VIVO-61: un secreto con ${nombre} se rechaza sin repetirlo`, () => {
      expectRechazoSinValor(
        errores({ ...minimo, BBB_URL: URL_BUENA, BBB_SECRET: secreto }),
        "BBB_SECRET",
      )
    })
  }

  it("ATQ-VIVO-61: un secreto con un espacio en medio se acepta tal cual", () => {
    const secreto = `${SECRETO.slice(0, 8)} ${SECRETO.slice(8)}`
    const env = valido({ ...minimo, BBB_URL: URL_BUENA, BBB_SECRET: secreto })
    expect(opcionesDeEnVivo(env)?.secreto).toBe(secreto)
  })
})

describe("ATQ-VIVO-62: ENVIVO_CUPO_POR_SALA y GRABACION_TAMANO_MAXIMO_MB solo con dígitos (O-03)", () => {
  for (const valor of [
    "+50",
    "٥٠",
    "５０",
    "50 ",
    " 50",
    "5_0",
    "0x10",
    "1e2",
    "-50",
    "50.",
    ".5",
  ]) {
    it(`ATQ-VIVO-62: ENVIVO_CUPO_POR_SALA ${JSON.stringify(valor)} da un solo mensaje fijo`, () => {
      expect(errores({ ...minimo, ENVIVO_CUPO_POR_SALA: valor })).toEqual([
        "ENVIVO_CUPO_POR_SALA: debe ser un entero entre 2 y 300",
      ])
    })
  }

  for (const valor of ["0000000002", "1234567890", "99999999999999999999"]) {
    it(`ATQ-VIVO-62: GRABACION_TAMANO_MAXIMO_MB ${valor} da un solo mensaje fijo`, () => {
      expect(errores({ ...minimo, GRABACION_TAMANO_MAXIMO_MB: valor })).toEqual([
        "GRABACION_TAMANO_MAXIMO_MB: debe ser un entero entre 1 y 20480",
      ])
    })
  }

  it("ATQ-VIVO-62: 050 se lee como 50 y vacío como ausente", () => {
    expect(valido({ ...minimo, ENVIVO_CUPO_POR_SALA: "050" }).ENVIVO_CUPO_POR_SALA).toBe(50)
    expect(valido({ ...minimo, ENVIVO_CUPO_POR_SALA: "" }).ENVIVO_CUPO_POR_SALA).toBeUndefined()
  })
})
