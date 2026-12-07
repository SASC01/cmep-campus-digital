import { describe, expect, it } from "vitest"

import { crearProveedorBbb } from "../adapters/live/bbb.js"
import { validarEnvCorreo } from "./correo.js"
import { validarEnv } from "./env.js"
import { urlDeSalidaDelAula } from "./envivo.js"

// ENVIVO-01d2a, ronda 1 del tester (§E-01d2.1, M-06, R-57; puntos 3 y 4 del manager). La URL de salida
// del aula: validarEnv nunca lanza ni repite un valor; la API y el worker la validan con las mismas
// reglas (R-57); y las credenciales de URL_PUBLICA_FRONTEND no viajan al proveedor dentro de
// logoutURL. Valores ficticios con un centinela; ningún valor sale de un .env. Ninguna prueba llama al
// proveedor: el fetch es falso.

const CENTINELA = "centinela1d2a"
const base = {
  DATABASE_URL: "postgresql://usuario:clave@127.0.0.1:5433/base",
  JWT_SECRET: "secreto-de-prueba-con-mas-de-treinta-y-dos-caracteres-1d2a",
}
const cuenta = {
  BBB_URL: "https://aula.ejemplo-de-prueba.mx/bigbluebutton/",
  BBB_SECRET: "secreto-de-bbb-de-prueba-1d2a",
}
const produccion = {
  ...base,
  NODE_ENV: "production",
  STORAGE_ENDPOINT: "https://almacen.ejemplo-de-prueba.mx",
  STORAGE_ACCESS_KEY: "llave-de-acceso-de-prueba",
  STORAGE_SECRET_KEY: "secreto-del-almacen-de-prueba",
}
// Lo que el worker exige aparte en production (config/correo.ts), sin la URL.
const correoDeProduccion = {
  RESEND_API_KEY: "llave-de-correo-de-prueba",
  CORREO_REMITENTE: "Campus <avisos@campus.ejemplo-de-prueba.mx>",
}

const erroresDeLaUrl = (errores: readonly string[]): string[] =>
  errores.filter((error) => error.startsWith("URL_PUBLICA_FRONTEND"))

const aceptaLaApi = (valor: string): boolean => {
  const resultado = validarEnv({ ...produccion, ...cuenta, URL_PUBLICA_FRONTEND: valor })
  return resultado.ok || erroresDeLaUrl(resultado.errores).length === 0
}

const aceptaElWorker = (valor: string): boolean => {
  const resultado = validarEnvCorreo(
    { ...correoDeProduccion, URL_PUBLICA_FRONTEND: valor },
    "production",
  )
  return resultado.ok || erroresDeLaUrl(resultado.errores).length === 0
}

describe("ATQ-1D2A-01: validarEnv con URL_PUBLICA_FRONTEND fuera de forma", () => {
  it("ATQ-1D2A-01: en development, en production sin cuenta y en production con BBB_URL, ninguna forma rota hace lanzar a validarEnv y ningún mensaje repite el valor", () => {
    const valores = [
      `no es una url ${CENTINELA}`,
      "https://",
      `https:/${CENTINELA}.ejemplo-de-prueba.mx`,
      `ftp://${CENTINELA}.ejemplo-de-prueba.mx`,
      `//${CENTINELA}.ejemplo-de-prueba.mx`,
      `https://[${CENTINELA}`,
      `https://${CENTINELA} .ejemplo-de-prueba.mx`,
      `javascript:${CENTINELA}`,
      `\thttps://${CENTINELA}.ejemplo-de-prueba.mx`,
      `${CENTINELA}.ejemplo-de-prueba.mx`,
    ]
    const entornos = [
      { ...base },
      { ...base, ...cuenta },
      { ...produccion },
      { ...produccion, ...cuenta },
    ]
    const nombres = [
      "development",
      "development con BBB_URL",
      "production",
      "production con BBB_URL",
    ]
    const lanzadas: string[] = []
    const conElValor: string[] = []
    let revisados = 0
    for (const valor of valores) {
      for (const [indice, entorno] of entornos.entries()) {
        const fuente = { ...entorno, URL_PUBLICA_FRONTEND: valor }
        const donde = `${nombres[indice] ?? "?"} · ${JSON.stringify(valor)}`
        revisados++
        try {
          const resultado = validarEnv(fuente)
          if (!resultado.ok && resultado.errores.join(" | ").includes(CENTINELA))
            conElValor.push(donde)
        } catch (error) {
          // Lo que imprimiría Node al morir el arranque: el error y sus propiedades.
          const impreso = `${String(error)} ${JSON.stringify(error)}`
          lanzadas.push(
            `${donde} → ${impreso.includes(CENTINELA) ? "con el valor" : "sin el valor"}`,
          )
        }
      }
    }
    expect(revisados).toBe(valores.length * entornos.length)
    expect(lanzadas).toEqual([])
    expect(conElValor).toEqual([])
  })
})

describe("ATQ-1D2A-02: la API y el worker validan URL_PUBLICA_FRONTEND con las mismas reglas (R-57)", () => {
  it("ATQ-1D2A-02: en production, cada valor que la API acepta con BBB_URL lo acepta también el worker, y al revés", () => {
    const valores = [
      "https://campus.ejemplo-de-prueba.mx",
      "http://campus.ejemplo-de-prueba.mx",
      "HTTPS://CAMPUS.EJEMPLO-DE-PRUEBA.MX",
      "https:/campus.ejemplo-de-prueba.mx",
      " https://campus.ejemplo-de-prueba.mx",
      "https:campus.ejemplo-de-prueba.mx",
    ]
    const distintos = valores
      .map((valor) => ({
        valor,
        api: aceptaLaApi(valor) ? "acepta" : "rechaza",
        worker: aceptaElWorker(valor) ? "acepta" : "rechaza",
      }))
      .filter(({ api, worker }) => api !== worker)
    expect(aceptaLaApi(valores[0] ?? ""), "Precondición: la API acepta https").toBe(true)
    expect(aceptaElWorker(valores[0] ?? ""), "Precondición: el worker acepta https").toBe(true)
    expect(distintos).toEqual([])
  })
})

describe("ATQ-1D2A-03: las credenciales de URL_PUBLICA_FRONTEND no viajan al proveedor", () => {
  it("ATQ-1D2A-03: con https://usuario:clave@host en production con BBB_URL, o validarEnv la rechaza sin repetir el valor, o la logoutURL que firma create no lleva ni el usuario ni la clave", async () => {
    const clave = `clave-${CENTINELA}`
    const usuario = `usuario-${CENTINELA}`
    const valor = `https://${usuario}:${clave}@campus.ejemplo-de-prueba.mx`
    const resultado = validarEnv({ ...produccion, ...cuenta, URL_PUBLICA_FRONTEND: valor })
    if (!resultado.ok) {
      expect(resultado.errores.join(" | ")).not.toContain(CENTINELA)
      return
    }
    const urlDeSalida = urlDeSalidaDelAula(resultado.env)
    if (urlDeSalida === null) throw new Error("Precondición: con la variable hay URL de salida")
    const urls: string[] = []
    const fetchFalso = (entrada: string | URL | Request): Promise<Response> => {
      urls.push(String(entrada))
      return Promise.resolve(
        new Response(
          `<?xml version="1.0" encoding="UTF-8"?>\n<response><returncode>SUCCESS</returncode><meetingID>campus-prueba-1d2a</meetingID><createTime>1700000000000</createTime></response>`,
          { status: 200, headers: { "content-type": "text/xml" } },
        ),
      )
    }
    const proveedor = crearProveedorBbb(
      {
        url: "https://aula.prueba/bigbluebutton/",
        secreto: "secreto-de-prueba-0123456789",
        algoritmo: "sha256",
        cupoPorSala: 50,
        tamanoMaximoMb: 4096,
      },
      { fetch: fetchFalso as typeof fetch },
    )
    await proveedor.abrirSala({
      meetingId: "campus-prueba-1d2a",
      nombre: "Prueba",
      cupo: 3,
      urlDeSalida,
    })
    expect(urls, "Precondición: una llamada a create").toHaveLength(1)
    const enviada = new URL(urls[0] ?? "").searchParams.get("logoutURL") ?? ""
    expect(enviada, "Precondición: create lleva logoutURL").toContain("/inicio")
    expect(enviada).not.toContain(clave)
    expect(enviada).not.toContain(usuario)
  })
})
