import { describe, expect, it } from "vitest"

import { validarEnvCorreo } from "./correo.js"
import { type Env, problemaDeUrlPublicaFrontend, usaHttps, validarEnv } from "./env.js"
import { avisoDeSalidaDelAula, opcionesDeEnVivo, urlDeSalidaDelAula } from "./envivo.js"

// ENVIVO-01d2a (§E-01d2.1; DH-32 a, con DH-58 a y M-06, conducta (i)). VIVO-1D2A-07: la URL a la que
// vuelve quien sale del aula sale de URL_PUBLICA_FRONTEND (su /inicio). En production con la cuenta
// del proveedor (BBB_URL) la API no arranca sin ella con https://; fuera de production arranca sin
// ella, no manda logoutURL y lo avisa. Los mensajes nunca llevan el valor. Los valores son ficticios:
// ninguno sale de un .env.

const base = {
  DATABASE_URL: "postgresql://usuario:clave-de-prueba@127.0.0.1:5433/base?schema=public",
  JWT_SECRET: "secreto-de-prueba-con-mas-de-treinta-y-dos-caracteres",
}

const cuenta = {
  BBB_URL: "https://aula.ejemplo-de-prueba.mx/bigbluebutton/",
  BBB_SECRET: "secreto-de-bbb-de-prueba-1234",
}

const produccion = {
  ...base,
  NODE_ENV: "production",
  JWT_SECRET: "secreto-de-produccion-de-prueba-con-mas-de-32-caracteres",
  STORAGE_ENDPOINT: "https://almacen.ejemplo-de-prueba.mx",
  STORAGE_ACCESS_KEY: "llave-de-acceso-de-prueba",
  STORAGE_SECRET_KEY: "secreto-del-almacen-de-prueba",
}

const URL_HTTPS = "https://campus.ejemplo-de-prueba.mx"

const envCon = (fuente: Record<string, string>): Env => {
  const resultado = validarEnv(fuente)
  if (!resultado.ok) {
    throw new Error(`La configuración de prueba es inválida: ${resultado.errores.join(" | ")}`)
  }
  return resultado.env
}

const erroresDe = (fuente: Record<string, string>): string[] => {
  const resultado = validarEnv(fuente)
  if (resultado.ok) throw new Error("Se esperaba una configuración inválida y fue válida")
  return resultado.errores
}

const AVISO =
  "Sin URL_PUBLICA_FRONTEND: al terminar una clase en vivo, el proveedor deja a cada quien en su página."

describe("VIVO-1D2A-07: la URL de salida del aula", () => {
  it("VIVO-1D2A-07: urlDeSalidaDelAula da la raíz /inicio de URL_PUBLICA_FRONTEND, también con barra final o con una ruta; sin la variable fuera de production, null", () => {
    expect(
      urlDeSalidaDelAula(envCon({ ...base, URL_PUBLICA_FRONTEND: "http://127.0.0.1:5173" })),
    ).toBe("http://127.0.0.1:5173/inicio")
    expect(
      urlDeSalidaDelAula(envCon({ ...base, URL_PUBLICA_FRONTEND: "http://127.0.0.1:5173/" })),
    ).toBe("http://127.0.0.1:5173/inicio")
    expect(
      urlDeSalidaDelAula(
        envCon({ ...base, URL_PUBLICA_FRONTEND: "https://campus.ejemplo-de-prueba.mx/algo/mas" }),
      ),
    ).toBe("https://campus.ejemplo-de-prueba.mx/inicio")
    expect(urlDeSalidaDelAula(envCon(base))).toBeNull()
    expect(urlDeSalidaDelAula(envCon({ ...base, ...cuenta }))).toBeNull()
    expect(urlDeSalidaDelAula(envCon({ ...base, URL_PUBLICA_FRONTEND: "   " }))).toBeNull()
  })

  it("VIVO-1D2A-07: en production con BBB_URL, una URL http:// falla con «en production debe empezar con https://», sin el valor", () => {
    const valor = "http://campus-centinela-1d2a.ejemplo-de-prueba.mx"
    const errores = erroresDe({ ...produccion, ...cuenta, URL_PUBLICA_FRONTEND: valor })
    expect(errores).toEqual(["URL_PUBLICA_FRONTEND: en production debe empezar con https://"])
    expect(errores.join(" ")).not.toContain("centinela-1d2a")
  })

  it("VIVO-1D2A-07: en production con BBB_URL y sin la variable (ausente o vacía), validarEnv falla con «obligatoria en production con BBB_URL»; sin BBB_URL pasa; con https pasa", () => {
    expect(erroresDe({ ...produccion, ...cuenta })).toEqual([
      "URL_PUBLICA_FRONTEND: obligatoria en production con BBB_URL",
    ])
    expect(erroresDe({ ...produccion, ...cuenta, URL_PUBLICA_FRONTEND: "" })).toEqual([
      "URL_PUBLICA_FRONTEND: obligatoria en production con BBB_URL",
    ])
    expect(erroresDe({ ...produccion, ...cuenta, URL_PUBLICA_FRONTEND: "  " })).toEqual([
      "URL_PUBLICA_FRONTEND: obligatoria en production con BBB_URL",
    ])
    expect(validarEnv(produccion).ok).toBe(true)
    const conUrl = envCon({ ...produccion, ...cuenta, URL_PUBLICA_FRONTEND: URL_HTTPS })
    expect(urlDeSalidaDelAula(conUrl)).toBe(`${URL_HTTPS}/inicio`)
    expect(avisoDeSalidaDelAula(conUrl)).toBeNull()
  })

  it("VIVO-1D2A-07: fuera de production con BBB_URL y sin la variable, validarEnv pasa, urlDeSalidaDelAula da null y avisoDeSalidaDelAula da su texto, sin la URL ni datos de la cuenta; con la variable, o sin BBB_URL, el aviso es null", () => {
    for (const nodeEnv of ["development", "test"]) {
      const env = envCon({ ...base, ...cuenta, NODE_ENV: nodeEnv })
      expect(urlDeSalidaDelAula(env)).toBeNull()
      const aviso = avisoDeSalidaDelAula(env)
      expect(aviso).toBe(AVISO)
      for (const prohibido of ["aula.ejemplo-de-prueba.mx", cuenta.BBB_SECRET, "http"]) {
        expect(aviso ?? "").not.toContain(prohibido)
      }
    }
    expect(
      avisoDeSalidaDelAula(
        envCon({ ...base, ...cuenta, URL_PUBLICA_FRONTEND: "http://127.0.0.1:5173" }),
      ),
    ).toBeNull()
    expect(avisoDeSalidaDelAula(envCon(base))).toBeNull()
  })

  it("VIVO-1D2A-07: opcionesDeEnVivo da el mismo objeto de antes, con o sin URL_PUBLICA_FRONTEND", () => {
    const esperado = {
      url: cuenta.BBB_URL,
      secreto: cuenta.BBB_SECRET,
      algoritmo: "sha256",
      cupoPorSala: 50,
      tamanoMaximoMb: 4096,
    }
    expect(opcionesDeEnVivo(envCon({ ...base, ...cuenta }))).toEqual(esperado)
    expect(
      opcionesDeEnVivo(
        envCon({ ...base, ...cuenta, URL_PUBLICA_FRONTEND: "http://127.0.0.1:5173" }),
      ),
    ).toEqual(esperado)
  })

  it("VIVO-1D2A-07: javascript: y data: fallan siempre, en cualquier entorno, sin el valor", () => {
    for (const valor of ["javascript:alert(1)", "data:text/html,centinela-1d2a"]) {
      for (const fuente of [
        { ...base, URL_PUBLICA_FRONTEND: valor },
        { ...base, ...cuenta, URL_PUBLICA_FRONTEND: valor },
        { ...produccion, ...cuenta, URL_PUBLICA_FRONTEND: valor },
        { ...produccion, URL_PUBLICA_FRONTEND: valor },
      ]) {
        const errores = erroresDe(fuente)
        expect(errores).toContain(
          "URL_PUBLICA_FRONTEND: debe ser una URL que empiece con http:// o https://",
        )
        expect(errores.join(" ")).not.toContain("centinela-1d2a")
        expect(errores.join(" ")).not.toContain("alert")
      }
    }
  })
})

// ENVIVO-01d2a, ronda 1 del tester (§E-01d2.T; T-50 a T-52): una sola regla para
// URL_PUBLICA_FRONTEND, que nunca lanza y comparten la API (validarEnv) y el worker (validarEnvCorreo).
const CENTINELA = "centinela-1d2a10"
const MENSAJE_URL = "debe ser una URL que empiece con http:// o https://"
const MENSAJE_FORMA =
  "debe ser la dirección del sitio, sin consulta, fragmento, usuario ni espacios"

const ACEPTADAS = [
  "https://campus.ejemplo-de-prueba.mx",
  "https://campus.ejemplo-de-prueba.mx/",
  "https://campus.ejemplo-de-prueba.mx/campus",
  "http://127.0.0.1:5173",
  "HTTPS://CAMPUS.EJEMPLO-DE-PRUEBA.MX",
]
const CON_MENSAJE_DE_URL = [
  `no es una url ${CENTINELA}`,
  "https://",
  `//${CENTINELA}.mx`,
  `https://[${CENTINELA}`,
  `https://${CENTINELA} .x`,
  `${CENTINELA}.x`,
  `https:/${CENTINELA}.mx`,
  `https:${CENTINELA}.mx`,
  `javascript:${CENTINELA}`,
  `data:text/html,${CENTINELA}`,
  `ftp://${CENTINELA}.mx`,
  ` https://${CENTINELA}.mx`,
  `\thttps://${CENTINELA}.mx`,
]
const CON_MENSAJE_DE_FORMA = [
  `https://${CENTINELA}.mx/?x=1`,
  `https://${CENTINELA}.mx/#x`,
  `https://usuario:clave@${CENTINELA}.mx`,
  `https://usuario@${CENTINELA}.mx`,
  `https://${CENTINELA}.mx/una ruta`,
  `https://${CENTINELA}.mx `,
]
const ROTAS = [...CON_MENSAJE_DE_URL, ...CON_MENSAJE_DE_FORMA]

// Las demás variables que el worker exige en production (dominio de prueba, nunca el de ejemplo).
const correoEnProduccion = {
  RESEND_API_KEY: "llave-de-resend-de-prueba",
  CORREO_REMITENTE: "Campus <avisos@ejemplo-de-prueba.mx>",
}

const resultadoSinLanzar = (fuente: Record<string, string>) => {
  let resultado: ReturnType<typeof validarEnv> | undefined
  expect(
    () => {
      resultado = validarEnv(fuente)
    },
    `validarEnv no lanza con ${JSON.stringify(Object.keys(fuente))}`,
  ).not.toThrow()
  if (resultado === undefined) throw new Error("Precondición: validarEnv devolvió un resultado")
  return resultado
}

const erroresDeLaUrl = (errores: readonly string[]): string[] =>
  errores.filter((error) => error.startsWith("URL_PUBLICA_FRONTEND:"))

describe("VIVO-1D2A-10: la regla única de URL_PUBLICA_FRONTEND", () => {
  it("VIVO-1D2A-10: problemaDeUrlPublicaFrontend acepta https, con barra o ruta, http local y el esquema en mayúsculas; da el mensaje de la URL o el de la forma a las demás, sin lanzar y sin repetir el valor", () => {
    for (const valor of ACEPTADAS) expect(problemaDeUrlPublicaFrontend(valor), valor).toBeNull()
    for (const [lista, mensaje] of [
      [CON_MENSAJE_DE_URL, MENSAJE_URL],
      [CON_MENSAJE_DE_FORMA, MENSAJE_FORMA],
    ] as const) {
      for (const valor of lista) {
        let problema: string | null = null
        expect(() => {
          problema = problemaDeUrlPublicaFrontend(valor)
        }, valor).not.toThrow()
        expect(problema, valor).toBe(mensaje)
        expect(String(problema)).not.toContain(CENTINELA)
      }
    }
  })

  it("VIVO-1D2A-10: usaHttps es verdadera con https:// y HTTPS://, y falsa con http:// y con un valor que no se lee, sin lanzar", () => {
    expect(usaHttps("https://campus.ejemplo-de-prueba.mx")).toBe(true)
    expect(usaHttps("HTTPS://CAMPUS.EJEMPLO-DE-PRUEBA.MX")).toBe(true)
    expect(usaHttps("http://127.0.0.1:5173")).toBe(false)
    for (const valor of ["https://", "no es una url", "https://[host"]) {
      expect(() => usaHttps(valor), valor).not.toThrow()
      expect(usaHttps(valor), valor).toBe(false)
    }
  })
})

describe("VIVO-1D2A-11: validarEnv nunca lanza", () => {
  it("VIVO-1D2A-11: con cada valor roto de URL_PUBLICA_FRONTEND, en development, development con BBB_URL, production sin cuenta y production con BBB_URL, validarEnv devuelve un solo error de la variable, sin el valor y sin lanzar", () => {
    const entornos: Record<string, Record<string, string>> = {
      development: base,
      "development con BBB_URL": { ...base, ...cuenta },
      "production sin cuenta": produccion,
      "production con BBB_URL": { ...produccion, ...cuenta },
    }
    for (const [nombre, entorno] of Object.entries(entornos)) {
      for (const valor of ROTAS) {
        const resultado = resultadoSinLanzar({ ...entorno, URL_PUBLICA_FRONTEND: valor })
        const errores = resultado.ok ? [] : resultado.errores
        expect(resultado.ok, `${nombre}: ${valor}`).toBe(false)
        expect(erroresDeLaUrl(errores), `${nombre}: ${valor}`).toHaveLength(1)
        expect(errores.join(" "), `${nombre}: ${valor}`).not.toContain(CENTINELA)
      }
    }
  })

  it("VIVO-1D2A-11: con BBB_URL que no se lee («texto» o «https://») en production, validarEnv devuelve el error de BBB_URL sin lanzar", () => {
    for (const valor of [`texto-${CENTINELA}`, "https://"]) {
      const resultado = resultadoSinLanzar({
        ...produccion,
        ...cuenta,
        BBB_URL: valor,
        URL_PUBLICA_FRONTEND: URL_HTTPS,
      })
      const errores = resultado.ok ? [] : resultado.errores
      expect(resultado.ok, valor).toBe(false)
      expect(
        errores.filter((error) => error.startsWith("BBB_URL:")),
        valor,
      ).toHaveLength(1)
      expect(errores.join(" ")).not.toContain(CENTINELA)
    }
  })
})

describe("VIVO-1D2A-12: la API y el worker validan igual", () => {
  it("VIVO-1D2A-12: para cada valor, más vacío y de solo blancos, en production y en development, la API y el worker aceptan o rechazan lo mismo, con el mismo mensaje cuando el motivo es la forma o el esquema", () => {
    for (const valor of [...ACEPTADAS, ...ROTAS, "", "   "]) {
      for (const enProduction of [true, false]) {
        const api = validarEnv(
          enProduction
            ? { ...produccion, ...cuenta, URL_PUBLICA_FRONTEND: valor }
            : { ...base, ...cuenta, URL_PUBLICA_FRONTEND: valor },
        )
        const worker = validarEnvCorreo(
          enProduction
            ? { ...correoEnProduccion, URL_PUBLICA_FRONTEND: valor }
            : { URL_PUBLICA_FRONTEND: valor },
          enProduction ? "production" : "development",
        )
        const deLaApi = erroresDeLaUrl(api.ok ? [] : api.errores)
        const delWorker = erroresDeLaUrl(worker.ok ? [] : worker.errores)
        const caso = `${enProduction ? "production" : "development"}: ${JSON.stringify(valor)}`
        expect(deLaApi.length === 0, caso).toBe(delWorker.length === 0)
        // La obligatoriedad difiere a propósito («… con BBB_URL» en la API).
        const sinObligatoria = (errores: string[]) =>
          errores.filter((error) => !error.includes("obligatoria en production"))
        expect(sinObligatoria(deLaApi), caso).toEqual(sinObligatoria(delWorker))
      }
    }
  })
})

describe("VIVO-1D2A-13: las credenciales en URL_PUBLICA_FRONTEND", () => {
  it("VIVO-1D2A-13: https://usuario:clave@host se rechaza en la API (cuatro entornos) y en el worker, con el mensaje de la forma y sin el usuario ni la clave; con un valor válido, urlDeSalidaDelAula no trae @", () => {
    const valor = "https://usuario-1d2a13:clave-1d2a13@campus.ejemplo-de-prueba.mx"
    for (const entorno of [
      base,
      { ...base, ...cuenta },
      produccion,
      { ...produccion, ...cuenta },
    ]) {
      const errores = erroresDe({ ...entorno, URL_PUBLICA_FRONTEND: valor })
      expect(erroresDeLaUrl(errores)).toEqual([`URL_PUBLICA_FRONTEND: ${MENSAJE_FORMA}`])
      expect(errores.join(" ")).not.toMatch(/usuario-1d2a13|clave-1d2a13/u)
    }
    for (const [fuente, nodeEnv] of [
      [{ URL_PUBLICA_FRONTEND: valor }, "development"],
      [{ ...correoEnProduccion, URL_PUBLICA_FRONTEND: valor }, "production"],
    ] as const) {
      const resultado = validarEnvCorreo(fuente, nodeEnv)
      const errores = resultado.ok ? [] : resultado.errores
      expect(erroresDeLaUrl(errores), nodeEnv).toEqual([`URL_PUBLICA_FRONTEND: ${MENSAJE_FORMA}`])
      expect(errores.join(" ")).not.toMatch(/usuario-1d2a13|clave-1d2a13/u)
    }
    const salida = urlDeSalidaDelAula(
      envCon({ ...produccion, ...cuenta, URL_PUBLICA_FRONTEND: URL_HTTPS }),
    )
    expect(salida).toBe(`${URL_HTTPS}/inicio`)
    expect(salida).not.toContain("@")
  })
})
