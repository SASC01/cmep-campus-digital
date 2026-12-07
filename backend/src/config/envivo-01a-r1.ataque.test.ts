import { describe, expect, it } from "vitest"

import { type Env, validarEnv } from "./env.js"
import { opcionesDeEnVivo } from "./envivo.js"

// ENVIVO-01a, ronda 1 del tester: config/env.ts y config/envivo.ts con valores ficticios. Ningún valor
// sale de backend/.env (no se lee) y el centinela vigila que ningún mensaje repita un valor.

const CENTINELA = "centinela-atq-envivo-7c1e"
const minimo = {
  DATABASE_URL: "postgresql://usuario:clave@127.0.0.1:5433/base",
  JWT_SECRET: "secreto-de-prueba-con-mas-de-treinta-y-dos-caracteres-atq",
}
// ENVIVO-01d2a ronda 0 (C-53, §E-01d2.4; M-06): en production con BBB_URL, la API exige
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
const SECRETO = `secreto-${CENTINELA}`
const URL_BUENA = `https://${CENTINELA}.prueba/bigbluebutton/`

const errores = (fuente: Record<string, string>): string[] => {
  const resultado = validarEnv(fuente)
  if (resultado.ok) {
    throw new Error("ATQ: se esperaba una configuración inválida y fue válida.")
  }
  return resultado.errores
}

const valido = (fuente: Record<string, string>): Env => {
  const resultado = validarEnv(fuente)
  if (!resultado.ok) {
    throw new Error(`ATQ: se esperaba una configuración válida: ${resultado.errores.join(" | ")}`)
  }
  return resultado.env
}

const expectSinValor = (lista: string[]) => {
  expect(lista.length).toBeGreaterThan(0)
  expect(lista.join("\n")).not.toContain(CENTINELA)
}

describe("ATQ-VIVO-20: BBB_URL que el adaptador no puede usar", () => {
  // baseDeLaApi pega «/api» al final del texto: una consulta, un fragmento, credenciales o blancos
  // alrededor dejan una URL de llamada rota o con datos de más. Se espera el rechazo, sin el valor.
  const rotas: Array<[string, string]> = [
    ["con consulta", `https://${CENTINELA}.prueba/bigbluebutton?x=1`],
    ["con fragmento", `https://${CENTINELA}.prueba/bigbluebutton#x`],
    ["con usuario y contraseña", `https://usuario:${CENTINELA}@aula.prueba/bigbluebutton`],
    ["con espacios alrededor", `  https://${CENTINELA}.prueba/bigbluebutton  `],
  ]

  for (const entorno of [
    { nombre: "development", base: minimo },
    { nombre: "production", base: produccion },
  ]) {
    for (const [nombre, url] of rotas) {
      it(`ATQ-VIVO-20: en ${entorno.nombre}, BBB_URL ${nombre} se rechaza sin repetir el valor`, () => {
        expectSinValor(errores({ ...entorno.base, BBB_URL: url, BBB_SECRET: SECRETO }))
      })
    }
  }
})

describe("ATQ-VIVO-21: BBB_URL y BBB_SECRET, lo que sí resiste", () => {
  for (const [nombre, url] of [
    ["sin esquema", `${CENTINELA}.prueba/bigbluebutton`],
    ["con otro esquema (ftp)", `ftp://${CENTINELA}.prueba/bigbluebutton`],
    ["con esquema ws", `ws://${CENTINELA}.prueba/bigbluebutton`],
    ["javascript:", `javascript:${CENTINELA}`],
    ["solo el esquema", "https://"],
    ["texto", CENTINELA],
  ] as const) {
    it(`ATQ-VIVO-21: BBB_URL ${nombre} se rechaza sin repetir el valor`, () => {
      expectSinValor(errores({ ...minimo, BBB_URL: url, BBB_SECRET: SECRETO }))
    })
  }

  it("ATQ-VIVO-21: HTTP:// en mayúsculas no pasa en production", () => {
    expectSinValor(
      errores({
        ...produccion,
        BBB_URL: `HTTP://${CENTINELA}.prueba/bigbluebutton`,
        BBB_SECRET: SECRETO,
      }),
    )
  })

  it("ATQ-VIVO-21: HTTPS:// en mayúsculas pasa en production", () => {
    const env = valido({
      ...produccion,
      BBB_URL: `HTTPS://${CENTINELA}.prueba/bigbluebutton`,
      BBB_SECRET: SECRETO,
    })
    expect(opcionesDeEnVivo(env)).not.toBeNull()
  })

  for (const [nombre, extra] of [
    ["URL vacía y secreto", { BBB_URL: "", BBB_SECRET: SECRETO }],
    ["URL de espacios y secreto", { BBB_URL: "   ", BBB_SECRET: SECRETO }],
    ["URL y secreto de espacios", { BBB_URL: URL_BUENA, BBB_SECRET: " \t " }],
    [
      "URL y secreto de 15 con espacios dentro de la cuenta",
      { BBB_URL: URL_BUENA, BBB_SECRET: "a".repeat(14) + " " },
    ],
  ] as const) {
    it(`ATQ-VIVO-21: ${nombre} falla (juntas o ninguna / longitud) sin repetir valores`, () => {
      const lista = errores({ ...minimo, ...extra })
      expectSinValor(lista)
    })
  }

  it("ATQ-VIVO-21: las dos ausentes (vacías o de espacios) dan opciones null en production", () => {
    const env = valido({ ...produccion, BBB_URL: " ", BBB_SECRET: "" })
    expect(env.BBB_URL).toBeUndefined()
    expect(env.BBB_SECRET).toBeUndefined()
    expect(opcionesDeEnVivo(env)).toBeNull()
  })

  it("ATQ-VIVO-21: las opcionales sin la cuenta no fabrican un proveedor", () => {
    const env = valido({
      ...minimo,
      BBB_CHECKSUM: "sha512",
      ENVIVO_CUPO_POR_SALA: "10",
      GRABACION_TAMANO_MAXIMO_MB: "10",
    })
    expect(opcionesDeEnVivo(env)).toBeNull()
  })

  for (const valor of ["SHA256", " sha256", "sha256 ", "md5", "sha-256", "SHA1", CENTINELA]) {
    it(`ATQ-VIVO-21: BBB_CHECKSUM ${JSON.stringify(valor)} se rechaza sin repetir el valor`, () => {
      const lista = errores({
        ...minimo,
        BBB_URL: URL_BUENA,
        BBB_SECRET: SECRETO,
        BBB_CHECKSUM: valor,
      })
      expect(lista).toEqual(["BBB_CHECKSUM: debe ser sha1, sha256, sha384 o sha512"])
    })
  }
})

describe("ATQ-VIVO-22: límites numéricos", () => {
  const rechazados = [
    "-1",
    "-0",
    "0",
    "1",
    "301",
    "2.5",
    "50.1",
    "abc",
    "Infinity",
    "NaN",
    "1e3",
    `${CENTINELA}`,
  ]
  for (const valor of rechazados) {
    it(`ATQ-VIVO-22: ENVIVO_CUPO_POR_SALA ${JSON.stringify(valor)} se rechaza sin repetir el valor`, () => {
      const lista = errores({ ...minimo, ENVIVO_CUPO_POR_SALA: valor })
      expect(lista).toEqual(["ENVIVO_CUPO_POR_SALA: debe ser un entero entre 2 y 300"])
    })
  }

  const rechazadosMb = ["-5", "0", "20481", "0.5", "1e9", "texto", "99999999999999999999"]
  for (const valor of rechazadosMb) {
    it(`ATQ-VIVO-22: GRABACION_TAMANO_MAXIMO_MB ${JSON.stringify(valor)} se rechaza`, () => {
      const lista = errores({ ...minimo, GRABACION_TAMANO_MAXIMO_MB: valor })
      expect(lista.length).toBeGreaterThan(0)
      for (const linea of lista) {
        expect(linea).toBe("GRABACION_TAMANO_MAXIMO_MB: debe ser un entero entre 1 y 20480")
      }
    })
  }

  it("ATQ-VIVO-22: los valores dados llegan a las opciones como números", () => {
    const env = valido({
      ...minimo,
      BBB_URL: URL_BUENA,
      BBB_SECRET: SECRETO,
      ENVIVO_CUPO_POR_SALA: "300",
      GRABACION_TAMANO_MAXIMO_MB: "1",
    })
    expect(opcionesDeEnVivo(env)).toEqual({
      url: URL_BUENA,
      secreto: SECRETO,
      algoritmo: "sha256",
      cupoPorSala: 300,
      tamanoMaximoMb: 1,
    })
  })
})
