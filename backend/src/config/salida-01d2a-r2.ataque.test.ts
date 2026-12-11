import { describe, expect, it } from "vitest"

import { validarEnvCorreo } from "./correo.js"
import { validarEnv } from "./env.js"
import { urlDeSalidaDelAula } from "./envivo.js"

// ENVIVO-01d2a, ronda 2 del tester (§E-01d2.T; el remedio de T-50 a T-52 y sus vecinos; puntos 1, 2 y
// 4 del manager). La regla única de URL_PUBLICA_FRONTEND (problemaDeUrlPublicaFrontend), que comparten
// la API (validarEnv) y el worker (validarEnvCorreo): con la arroba sin credenciales, %40, blancos de
// Unicode e invisibles, la barra invertida, IDN, puertos, una URL muy larga y caracteres de control,
// nada lanza, la API y el worker aceptan y rechazan lo mismo con el mismo texto, ningún mensaje repite
// el valor, y la logoutURL que sale de un valor aceptado no lleva arroba, consulta, fragmento ni
// blancos. El hermano de T-50 (BBB_URL rota en production) tampoco lanza. Valores ficticios con un
// centinela; ninguno sale de un .env.

const CENTINELA = "centinelar2d2a"
const HOST = `${CENTINELA}.ejemplo-de-prueba.mx`
const base = {
  DATABASE_URL: "postgresql://usuario:clave@127.0.0.1:5433/base",
  JWT_SECRET: "secreto-de-prueba-con-mas-de-treinta-y-dos-caracteres-r2d2a",
}
const cuenta = {
  BBB_URL: "https://aula.ejemplo-de-prueba.mx/bigbluebutton/",
  BBB_SECRET: "secreto-de-bbb-de-prueba-r2d2a",
}
const produccion = {
  ...base,
  NODE_ENV: "production",
  STORAGE_ENDPOINT: "https://almacen.ejemplo-de-prueba.mx",
  STORAGE_ACCESS_KEY: "llave-de-acceso-de-prueba",
  STORAGE_SECRET_KEY: "secreto-del-almacen-de-prueba",
}
const correoDeProduccion = {
  RESEND_API_KEY: "llave-de-correo-de-prueba",
  CORREO_REMITENTE: "Campus <avisos@campus.ejemplo-de-prueba.mx>",
}

const BARRA_INVERTIDA = String.fromCharCode(92)

// Los valores del punto 1 del manager, más los vecinos que salieron de leer la regla.
const VALORES: readonly string[] = [
  `https://@${HOST}`,
  `https://${HOST}/a@b`,
  `https://${HOST}/a%40b`,
  `https://u%3Ap%40${HOST}`,
  `https://${HOST}\u00a0`,
  `https://${HOST}\u2003`,
  `https://${HOST}\u3000`,
  `https://${HOST}\u200b`,
  `https://${HOST}/\u200b`,
  `https://${HOST}\ufeff`,
  `https://${HOST}${BARRA_INVERTIDA}`,
  `https://${HOST}${BARRA_INVERTIDA}x`,
  `https://${HOST}:99999`,
  `https://${HOST}:8443`,
  `https://cañada-${HOST}`,
  `https://${HOST}/${"a".repeat(8000)}`,
  `https://${HOST}\u0001`,
  `https://${HOST}/\u202e`,
  `https:///${HOST}`,
  `HTTPS://${HOST.toUpperCase()}`,
  `https://${HOST}/ruta/`,
]

const erroresDeLaUrl = (errores: readonly string[]): string[] =>
  errores.filter((error) => error.startsWith("URL_PUBLICA_FRONTEND"))

type Veredicto = { lanza: true } | { lanza: false; errores: string[] }

const enLaApi = (fuente: Record<string, string>): Veredicto => {
  try {
    const r = validarEnv(fuente)
    return { lanza: false, errores: r.ok ? [] : erroresDeLaUrl(r.errores) }
  } catch {
    return { lanza: true }
  }
}

const enElWorker = (
  fuente: Record<string, string>,
  nodeEnv: "development" | "production",
): Veredicto => {
  try {
    const r = validarEnvCorreo(fuente, nodeEnv)
    return { lanza: false, errores: r.ok ? [] : erroresDeLaUrl(r.errores) }
  } catch {
    return { lanza: true }
  }
}

// La API en production con BBB_URL dice «obligatoria en production con BBB_URL»; el worker, que no
// conoce BBB_URL, «obligatoria en production». Es la única diferencia de texto que se admite.
const MENSAJES_DE_LA_REGLA = [
  "URL_PUBLICA_FRONTEND: debe ser una URL que empiece con http:// o https://",
  "URL_PUBLICA_FRONTEND: debe ser la dirección del sitio, sin consulta, fragmento, usuario ni espacios",
  "URL_PUBLICA_FRONTEND: en production debe empezar con https://",
]

describe("ATQ-1D2A-12: la regla única con la arroba, %40, blancos de Unicode, la barra invertida, IDN, puertos y longitud", () => {
  it("ATQ-1D2A-12: en production con BBB_URL y en development, nada lanza, la API y el worker dan los mismos errores de la URL, todos de la regla y sin el valor", () => {
    const diferencias: string[] = []
    const lanzadas: string[] = []
    const fueraDeLaRegla: string[] = []
    let revisados = 0
    for (const valor of VALORES) {
      const etiqueta = JSON.stringify(valor.length > 80 ? `${valor.slice(0, 60)}…` : valor)
      for (const [entorno, api, worker] of [
        [
          "production con BBB_URL",
          enLaApi({ ...produccion, ...cuenta, URL_PUBLICA_FRONTEND: valor }),
          enElWorker({ ...correoDeProduccion, URL_PUBLICA_FRONTEND: valor }, "production"),
        ],
        [
          "development",
          enLaApi({ ...base, URL_PUBLICA_FRONTEND: valor }),
          enElWorker({ URL_PUBLICA_FRONTEND: valor }, "development"),
        ],
      ] as const) {
        revisados++
        if (api.lanza || worker.lanza) {
          lanzadas.push(`${entorno} · ${etiqueta}`)
          continue
        }
        if (JSON.stringify(api.errores) !== JSON.stringify(worker.errores)) {
          diferencias.push(
            `${entorno} · ${etiqueta}: API ${JSON.stringify(api.errores)} · worker ${JSON.stringify(worker.errores)}`,
          )
        }
        for (const error of [...api.errores, ...worker.errores]) {
          if (!MENSAJES_DE_LA_REGLA.includes(error) || error.includes(CENTINELA)) {
            fueraDeLaRegla.push(`${entorno} · ${etiqueta}: ${error}`)
          }
        }
      }
    }
    expect(revisados).toBe(VALORES.length * 2)
    expect(lanzadas).toEqual([])
    expect(diferencias).toEqual([])
    expect(fueraDeLaRegla).toEqual([])
  })
})

describe("ATQ-1D2A-13: la paridad por entorno y los mensajes exactos", () => {
  it("ATQ-1D2A-13: ausente, vacía, de blancos, http y https, en development y en production con BBB_URL: la API y el worker aceptan y rechazan lo mismo, con sus mensajes fijos", () => {
    const casos: Array<{
      entorno: "development" | "production"
      valor: string | undefined
      api: string[]
      worker: string[]
    }> = [
      { entorno: "development", valor: undefined, api: [], worker: [] },
      { entorno: "development", valor: "", api: [], worker: [] },
      { entorno: "development", valor: " \t ", api: [], worker: [] },
      { entorno: "development", valor: `http://${HOST}`, api: [], worker: [] },
      // Ausente, el worker toma su valor de desarrollo (http://127.0.0.1:5173, desde antes de 01d2a) y
      // lo rechaza por http: rechaza igual, con otro texto.
      {
        entorno: "production",
        valor: undefined,
        api: ["URL_PUBLICA_FRONTEND: obligatoria en production con BBB_URL"],
        worker: ["URL_PUBLICA_FRONTEND: en production debe empezar con https://"],
      },
      {
        entorno: "production",
        valor: "",
        api: ["URL_PUBLICA_FRONTEND: obligatoria en production con BBB_URL"],
        worker: ["URL_PUBLICA_FRONTEND: obligatoria en production"],
      },
      {
        entorno: "production",
        valor: "   ",
        api: ["URL_PUBLICA_FRONTEND: obligatoria en production con BBB_URL"],
        worker: ["URL_PUBLICA_FRONTEND: obligatoria en production"],
      },
      {
        entorno: "production",
        valor: `http://${HOST}`,
        api: ["URL_PUBLICA_FRONTEND: en production debe empezar con https://"],
        worker: ["URL_PUBLICA_FRONTEND: en production debe empezar con https://"],
      },
      { entorno: "production", valor: `https://${HOST}`, api: [], worker: [] },
    ]
    const obtenidos = casos.map(({ entorno, valor }) => {
      const conValor = valor === undefined ? {} : { URL_PUBLICA_FRONTEND: valor }
      const api =
        entorno === "production"
          ? enLaApi({ ...produccion, ...cuenta, ...conValor })
          : enLaApi({ ...base, ...cuenta, ...conValor })
      const worker =
        entorno === "production"
          ? enElWorker({ ...correoDeProduccion, ...conValor }, "production")
          : enElWorker({ ...conValor }, "development")
      return {
        entorno,
        valor,
        api: api.lanza ? ["(lanzó)"] : api.errores,
        worker: worker.lanza ? ["(lanzó)"] : worker.errores,
      }
    })
    expect(obtenidos).toEqual(casos)
  })
})

describe("ATQ-1D2A-14: el hermano de T-50, BBB_URL rota en production", () => {
  it("ATQ-1D2A-14: con BBB_URL ilegible en production (sola o junto a una URL pública rota), validarEnv no lanza y ningún mensaje repite el valor", () => {
    const rotas = [
      `no es una url ${CENTINELA}`,
      `//${HOST}/bigbluebutton/`,
      `https://[${CENTINELA}`,
      "https://",
      `${HOST}/bigbluebutton/`,
    ]
    const lanzadas: string[] = []
    const conElValor: string[] = []
    for (const bbb of rotas) {
      for (const publica of [undefined, `https://${HOST}`, `no es url ${CENTINELA}`]) {
        const fuente = {
          ...produccion,
          BBB_URL: bbb,
          BBB_SECRET: cuenta.BBB_SECRET,
          ...(publica === undefined ? {} : { URL_PUBLICA_FRONTEND: publica }),
        }
        const donde = `${JSON.stringify(bbb)} · ${JSON.stringify(publica)}`
        try {
          const r = validarEnv(fuente)
          expect(r.ok, `${donde}: se esperaba inválida`).toBe(false)
          if (!r.ok && r.errores.join(" | ").includes(CENTINELA)) conElValor.push(donde)
        } catch {
          lanzadas.push(donde)
        }
      }
    }
    expect(lanzadas).toEqual([])
    expect(conElValor).toEqual([])
  })
})

describe("ATQ-1D2A-15: la logoutURL de los valores aceptados", () => {
  it("ATQ-1D2A-15: de cada valor que la API acepta en production con BBB_URL sale una logoutURL https a /inicio, sin arroba, consulta, fragmento ni blancos, y con el host en ASCII", () => {
    const aceptados: string[] = []
    const malas: string[] = []
    for (const valor of VALORES) {
      const r = validarEnv({ ...produccion, ...cuenta, URL_PUBLICA_FRONTEND: valor })
      if (!r.ok) continue
      aceptados.push(valor)
      const salida = urlDeSalidaDelAula(r.env)
      const etiqueta = JSON.stringify(valor.slice(0, 60))
      if (salida === null) {
        malas.push(`${etiqueta}: sin logoutURL`)
        continue
      }
      const url = new URL(salida)
      const problemas = [
        url.protocol !== "https:" ? "no es https" : "",
        url.pathname !== "/inicio" ? `ruta ${url.pathname}` : "",
        /[@?#\s]/u.test(salida) ? "arroba, consulta, fragmento o blanco" : "",
        /[^!-~]/u.test(url.host) ? "host fuera de ASCII" : "",
      ].filter((p) => p !== "")
      if (problemas.length > 0) malas.push(`${etiqueta}: ${problemas.join(", ")}`)
    }
    expect(aceptados.length, "Precondición: la regla acepta valores de la lista").toBeGreaterThan(3)
    expect(malas).toEqual([])
  })
})
