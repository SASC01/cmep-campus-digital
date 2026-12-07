import { describe, expect, it } from "vitest"

import { JWT_SECRET_DE_EJEMPLO, validarEnv, validarEnvAdmin } from "./env.js"

const urlDePrueba = "postgresql://usuario:clave-de-prueba@127.0.0.1:5433/base?schema=public"
const secretoDePrueba = "secreto-de-prueba-con-mas-de-treinta-y-dos-caracteres"
const minimo = { DATABASE_URL: urlDePrueba, JWT_SECRET: secretoDePrueba }
// CLASES-d (Enmienda 10): en production el almacén es obligatorio; valores ficticios y válidos.
const almacenValido = {
  STORAGE_ENDPOINT: "https://almacen.ejemplo-de-prueba.mx",
  STORAGE_ACCESS_KEY: "llave-de-acceso-de-prueba",
  STORAGE_SECRET_KEY: "secreto-del-almacen-de-prueba",
}

describe("validarEnv", () => {
  it("acepta el mínimo (DATABASE_URL y JWT_SECRET) y aplica los valores por defecto", () => {
    const resultado = validarEnv(minimo)

    expect(resultado.ok).toBe(true)
    if (!resultado.ok) return

    expect(resultado.env).toEqual({
      NODE_ENV: "development",
      HOST: "127.0.0.1",
      PORT: 3000,
      LOG_LEVEL: "info",
      DATABASE_URL: urlDePrueba,
      JWT_SECRET: secretoDePrueba,
      INVITACIONES_LIMITE_DIARIO: 80,
      STORAGE_REGION: "us-east-1",
      STORAGE_BUCKET_PRIVADO: "campus-privado",
    })
  })

  it("acepta valores explícitos y convierte PORT a número", () => {
    const resultado = validarEnv({
      ...minimo,
      NODE_ENV: "test",
      HOST: "0.0.0.0",
      PORT: "8080",
      LOG_LEVEL: "debug",
      DATABASE_URL: "postgres://usuario:clave-de-prueba@127.0.0.1:5433/base",
    })

    expect(resultado.ok).toBe(true)
    if (!resultado.ok) return

    expect(resultado.env.PORT).toBe(8080)
    expect(resultado.env.NODE_ENV).toBe("test")
    expect(resultado.env.LOG_LEVEL).toBe("debug")
  })

  it("rechaza DATABASE_URL ausente y la nombra como obligatoria", () => {
    const resultado = validarEnv({ JWT_SECRET: secretoDePrueba })

    expect(resultado.ok).toBe(false)
    if (resultado.ok) return

    expect(resultado.errores).toContain("DATABASE_URL: obligatoria")
  })

  it("rechaza DATABASE_URL con un protocolo distinto de postgresql:// o postgres://", () => {
    const resultado = validarEnv({
      ...minimo,
      DATABASE_URL: "mysql://usuario:clave-de-prueba@127.0.0.1/base",
    })

    expect(resultado.ok).toBe(false)
    if (resultado.ok) return

    expect(resultado.errores.some((error) => error.startsWith("DATABASE_URL: "))).toBe(true)
  })

  it("rechaza PORT no numérico nombrando la variable sin repetir su valor", () => {
    const resultado = validarEnv({ ...minimo, PORT: "puerto-invalido" })

    expect(resultado.ok).toBe(false)
    if (resultado.ok) return

    expect(resultado.errores).toContain("PORT: debe ser un entero entre 1 y 65535")
    expect(resultado.errores.join("\n")).not.toContain("puerto-invalido")
  })

  it("rechaza PORT fuera de rango", () => {
    const resultado = validarEnv({ ...minimo, PORT: "70000" })

    expect(resultado.ok).toBe(false)
    if (resultado.ok) return

    expect(resultado.errores).toContain("PORT: debe ser un entero entre 1 y 65535")
  })

  it("no incluye el valor de DATABASE_URL en los mensajes de error", () => {
    const resultado = validarEnv({ ...minimo, DATABASE_URL: "no es una url clave-centinela" })

    expect(resultado.ok).toBe(false)
    if (resultado.ok) return

    expect(resultado.errores.join("\n")).not.toContain("clave-centinela")
    expect(resultado.errores.every((error) => error.startsWith("DATABASE_URL: "))).toBe(true)
  })

  it("rechaza JWT_SECRET ausente y la nombra como obligatoria", () => {
    const resultado = validarEnv({ DATABASE_URL: urlDePrueba })

    expect(resultado.ok).toBe(false)
    if (resultado.ok) return

    expect(resultado.errores).toContain("JWT_SECRET: obligatoria")
  })

  it("rechaza JWT_SECRET corta sin repetir su valor", () => {
    const resultado = validarEnv({ ...minimo, JWT_SECRET: "corta-centinela" })

    expect(resultado.ok).toBe(false)
    if (resultado.ok) return

    expect(resultado.errores).toContain("JWT_SECRET: debe tener al menos 32 caracteres")
    expect(resultado.errores.join("\n")).not.toContain("corta-centinela")
  })

  it("rechaza en production el JWT_SECRET de .env.example sin mostrar el valor (DEC-17)", () => {
    const resultado = validarEnv({
      ...minimo,
      NODE_ENV: "production",
      JWT_SECRET: JWT_SECRET_DE_EJEMPLO,
    })

    expect(resultado.ok).toBe(false)
    if (resultado.ok) return

    expect(resultado.errores).toContain(
      "JWT_SECRET: en production debe ser un secreto propio de al menos 32 caracteres, distinto del de .env.example",
    )
    expect(resultado.errores.join("\n")).not.toContain(JWT_SECRET_DE_EJEMPLO)
  })

  it("en production también rechaza el ejemplo con blancos alrededor y un secreto de solo blancos (T-08)", () => {
    for (const JWT_SECRET of [
      ` ${JWT_SECRET_DE_EJEMPLO}`,
      `${JWT_SECRET_DE_EJEMPLO}\n`,
      " ".repeat(40),
      `${" ".repeat(10)}corto-de-veinte-chars${" ".repeat(10)}`,
    ]) {
      const resultado = validarEnv({
        ...minimo,
        ...almacenValido,
        NODE_ENV: "production",
        JWT_SECRET,
      })

      expect(resultado.ok).toBe(false)
      if (resultado.ok) continue
      expect(resultado.errores.join("\n")).not.toContain(JWT_SECRET_DE_EJEMPLO)
    }
  })

  it("acepta en development el JWT_SECRET de .env.example", () => {
    const resultado = validarEnv({
      ...minimo,
      NODE_ENV: "development",
      JWT_SECRET: JWT_SECRET_DE_EJEMPLO,
    })

    expect(resultado.ok).toBe(true)
  })

  it("INVITACIONES_LIMITE_DIARIO: por defecto 80", () => {
    const resultado = validarEnv(minimo)

    expect(resultado.ok).toBe(true)
    if (!resultado.ok) return
    expect(resultado.env.INVITACIONES_LIMITE_DIARIO).toBe(80)
  })

  it("INVITACIONES_LIMITE_DIARIO: acepta 1 y 10000, y convierte el texto a número", () => {
    const minimoResultado = validarEnv({ ...minimo, INVITACIONES_LIMITE_DIARIO: "1" })
    expect(minimoResultado.ok).toBe(true)
    if (minimoResultado.ok) expect(minimoResultado.env.INVITACIONES_LIMITE_DIARIO).toBe(1)

    const maximoResultado = validarEnv({ ...minimo, INVITACIONES_LIMITE_DIARIO: "10000" })
    expect(maximoResultado.ok).toBe(true)
    if (maximoResultado.ok) expect(maximoResultado.env.INVITACIONES_LIMITE_DIARIO).toBe(10_000)
  })

  it("INVITACIONES_LIMITE_DIARIO: rechaza 0, 10001 y un valor no entero", () => {
    for (const valor of ["0", "10001", "1.5"]) {
      const resultado = validarEnv({ ...minimo, INVITACIONES_LIMITE_DIARIO: valor })
      expect(resultado.ok).toBe(false)
      if (resultado.ok) continue
      expect(resultado.errores).toContain(
        "INVITACIONES_LIMITE_DIARIO: debe ser un entero entre 1 y 10000",
      )
    }
  })

  it("acepta en production un JWT_SECRET propio de 32 caracteres o más", () => {
    const resultado = validarEnv({
      ...minimo,
      ...almacenValido,
      NODE_ENV: "production",
      JWT_SECRET: "un-secreto-propio-de-produccion-de-prueba-1234567890",
    })

    expect(resultado.ok).toBe(true)
  })

  it("PR-D02a: las tres variables STORAGE_* van todas o ninguna", () => {
    const ninguna = validarEnv(minimo)
    expect(ninguna.ok).toBe(true)
    const todas = validarEnv({ ...minimo, ...almacenValido })
    expect(todas.ok).toBe(true)

    const soloElEndpoint = validarEnv({
      ...minimo,
      STORAGE_ENDPOINT: almacenValido.STORAGE_ENDPOINT,
    })
    expect(soloElEndpoint.ok).toBe(false)
    if (soloElEndpoint.ok) throw new Error("soloElEndpoint debía ser inválido y salió válido")
    expect(soloElEndpoint.errores).toEqual([
      "STORAGE_ACCESS_KEY: debe definirse junto con STORAGE_ENDPOINT, STORAGE_ACCESS_KEY y STORAGE_SECRET_KEY",
      "STORAGE_SECRET_KEY: debe definirse junto con STORAGE_ENDPOINT, STORAGE_ACCESS_KEY y STORAGE_SECRET_KEY",
    ])

    const sinElSecreto = validarEnv({
      ...minimo,
      STORAGE_ENDPOINT: almacenValido.STORAGE_ENDPOINT,
      STORAGE_ACCESS_KEY: almacenValido.STORAGE_ACCESS_KEY,
    })
    expect(sinElSecreto.ok).toBe(false)

    const vacias = validarEnv({
      ...minimo,
      STORAGE_ENDPOINT: "",
      STORAGE_ACCESS_KEY: "",
      STORAGE_SECRET_KEY: "",
    })
    expect(vacias.ok).toBe(true)

    const protocoloInvalido = validarEnv({
      ...minimo,
      ...almacenValido,
      STORAGE_ENDPOINT: "ftp://almacen.ejemplo-de-prueba.mx",
    })
    expect(protocoloInvalido.ok).toBe(false)
    if (protocoloInvalido.ok) throw new Error("protocoloInvalido debía ser inválido y salió válido")
    expect(protocoloInvalido.errores).toEqual([
      "STORAGE_ENDPOINT: debe ser una URL que empiece con http:// o https://",
    ])
  })

  it("PR-D02b: production exige las tres variables STORAGE_*", () => {
    const resultado = validarEnv({ ...minimo, NODE_ENV: "production" })

    expect(resultado.ok).toBe(false)
    if (resultado.ok) throw new Error("resultado debía ser inválido y salió válido")
    expect(resultado.errores).toEqual([
      "STORAGE_ENDPOINT: obligatoria en production",
      "STORAGE_ACCESS_KEY: obligatoria en production",
      "STORAGE_SECRET_KEY: obligatoria en production",
    ])

    const conAlmacen = validarEnv({
      ...minimo,
      ...almacenValido,
      NODE_ENV: "production",
      STORAGE_REGION: "auto",
      STORAGE_BUCKET_PRIVADO: "bucket-propio",
    })
    expect(conAlmacen.ok).toBe(true)
    if (!conAlmacen.ok) throw new Error("conAlmacen debía ser válido y salió inválido")
    expect(conAlmacen.env.STORAGE_REGION).toBe("auto")
    expect(conAlmacen.env.STORAGE_BUCKET_PRIVADO).toBe("bucket-propio")
  })

  it("PR-D02c: los mensajes de STORAGE_* no llevan valores", () => {
    const resultado = validarEnv({
      ...minimo,
      STORAGE_ENDPOINT: "ftp://centinela-endpoint.mx",
      STORAGE_ACCESS_KEY: "centinela-llave",
    })

    expect(resultado.ok).toBe(false)
    if (resultado.ok) throw new Error("resultado debía ser inválido y salió válido")
    const texto = resultado.errores.join(" | ")
    expect(texto).toContain("STORAGE_ENDPOINT")
    expect(texto).toContain("STORAGE_SECRET_KEY")
    expect(texto).not.toContain("centinela")

    const enProduction = validarEnv({
      ...minimo,
      NODE_ENV: "production",
      STORAGE_ACCESS_KEY: "centinela-llave",
    })
    expect(enProduction.ok).toBe(false)
    if (enProduction.ok) throw new Error("enProduction debía ser inválido y salió válido")
    expect(enProduction.errores.join(" | ")).not.toContain("centinela")
  })
})

describe("validarEnvAdmin", () => {
  it("acepta ADMIN_EMAIL, ADMIN_PASSWORD y ADMIN_NOMBRE válidos", () => {
    const resultado = validarEnvAdmin({
      ADMIN_EMAIL: "admin@campus.local",
      ADMIN_PASSWORD: "clave-de-prueba-larga",
      ADMIN_NOMBRE: "Administración CMEP",
    })

    expect(resultado.ok).toBe(true)
    if (!resultado.ok) return

    expect(resultado.env).toEqual({
      ADMIN_EMAIL: "admin@campus.local",
      ADMIN_PASSWORD: "clave-de-prueba-larga",
      ADMIN_NOMBRE: "Administración CMEP",
    })
  })

  it("rechaza ADMIN_PASSWORD corta sin repetir su valor", () => {
    const resultado = validarEnvAdmin({
      ADMIN_EMAIL: "admin@campus.local",
      ADMIN_PASSWORD: "corta-xyz",
      ADMIN_NOMBRE: "Administración CMEP",
    })

    expect(resultado.ok).toBe(false)
    if (resultado.ok) return

    expect(resultado.errores).toContain("ADMIN_PASSWORD: debe tener entre 10 y 128 caracteres")
    expect(resultado.errores.join("\n")).not.toContain("corta-xyz")
  })

  it("rechaza las tres variables ausentes nombrándolas como obligatorias", () => {
    const resultado = validarEnvAdmin({})

    expect(resultado.ok).toBe(false)
    if (resultado.ok) return

    expect(resultado.errores).toEqual([
      "ADMIN_EMAIL: obligatoria",
      "ADMIN_PASSWORD: obligatoria",
      "ADMIN_NOMBRE: obligatoria",
    ])
  })
})

// ENVIVO-01a (VIVO-1A01): BBB_URL y BBB_SECRET van juntas o ninguna, opcionales en todos los entornos
// (DH-18 a). Valores ficticios; el centinela comprueba que ningún mensaje repite un valor.
describe("validarEnv: clases en vivo (VIVO-1A01)", () => {
  const CENTINELA = "centinela-de-envivo-9f3a"
  const urlBbb = `https://${CENTINELA}.prueba/bigbluebutton/`
  const secretoBbb = `secreto-${CENTINELA}-de-prueba`

  const erroresDe = (extra: Record<string, string>): string[] => {
    const resultado = validarEnv({ ...minimo, ...extra })
    if (resultado.ok) throw new Error("Se esperaba una configuración inválida y fue válida.")
    return resultado.errores
  }

  const envDe = (extra: Record<string, string>) => {
    const resultado = validarEnv({ ...minimo, ...extra })
    if (!resultado.ok) {
      throw new Error(`Se esperaba una configuración válida: ${resultado.errores.join(" | ")}`)
    }
    return resultado.env
  }

  it("VIVO-1A01: BBB_URL sin BBB_SECRET falla con un mensaje para BBB_SECRET, sin valores", () => {
    const errores = erroresDe({ BBB_URL: urlBbb })

    expect(errores).toEqual(["BBB_SECRET: debe definirse junto con BBB_URL"])
    expect(errores.join("\n")).not.toContain(CENTINELA)
  })

  it("VIVO-1A01: BBB_SECRET sin BBB_URL falla con un mensaje para BBB_URL, sin valores", () => {
    const errores = erroresDe({ BBB_SECRET: secretoBbb })

    expect(errores).toEqual(["BBB_URL: debe definirse junto con BBB_SECRET"])
    expect(errores.join("\n")).not.toContain(CENTINELA)
  })

  it("VIVO-1A01: las dos juntas pasan, también en production con https", () => {
    const env = envDe({ BBB_URL: urlBbb, BBB_SECRET: secretoBbb })
    expect(env.BBB_URL).toBe(urlBbb)
    expect(env.BBB_SECRET).toBe(secretoBbb)

    const enProduction = envDe({
      ...almacenValido,
      NODE_ENV: "production",
      BBB_URL: urlBbb,
      BBB_SECRET: secretoBbb,
      URL_PUBLICA_FRONTEND: "https://campus.ejemplo-de-prueba.mx",
    })
    expect(enProduction.BBB_URL).toBe(urlBbb)
  })

  it("VIVO-1A01: ninguna de las dos pasa en development y en production (DH-18 a)", () => {
    const env = envDe({})
    expect(env.BBB_URL).toBeUndefined()
    expect(env.BBB_SECRET).toBeUndefined()

    const enProduction = envDe({ ...almacenValido, NODE_ENV: "production" })
    expect(enProduction.BBB_URL).toBeUndefined()
    expect(enProduction.BBB_SECRET).toBeUndefined()
  })

  it("VIVO-1A01: BBB_URL= y BBB_SECRET= vacías (o de solo espacios) cuentan como ausentes (N-14)", () => {
    const vacias = envDe({ BBB_URL: "", BBB_SECRET: "" })
    expect(vacias.BBB_URL).toBeUndefined()
    expect(vacias.BBB_SECRET).toBeUndefined()

    const espacios = envDe({ BBB_URL: "   ", BBB_SECRET: " " })
    expect(espacios.BBB_URL).toBeUndefined()
    expect(espacios.BBB_SECRET).toBeUndefined()

    // Una vacía y la otra con valor: la vacía falta.
    expect(erroresDe({ BBB_URL: urlBbb, BBB_SECRET: "" })).toEqual([
      "BBB_SECRET: debe definirse junto con BBB_URL",
    ])
  })

  it("VIVO-1A01: http:// pasa fuera de production y falla en production, sin repetir la URL", () => {
    const urlHttp = `http://${CENTINELA}.prueba/bigbluebutton`
    expect(envDe({ BBB_URL: urlHttp, BBB_SECRET: secretoBbb }).BBB_URL).toBe(urlHttp)

    const errores = erroresDe({
      ...almacenValido,
      NODE_ENV: "production",
      BBB_URL: urlHttp,
      BBB_SECRET: secretoBbb,
      URL_PUBLICA_FRONTEND: "https://campus.ejemplo-de-prueba.mx",
    })
    expect(errores).toEqual(["BBB_URL: en production debe empezar con https://"])
    expect(errores.join("\n")).not.toContain(CENTINELA)
  })

  it("VIVO-1A01: BBB_URL que no es http(s) falla sin repetir su valor", () => {
    const errores = erroresDe({ BBB_URL: `ftp://${CENTINELA}.prueba/`, BBB_SECRET: secretoBbb })

    expect(errores).toEqual(["BBB_URL: debe ser una URL que empiece con http:// o https://"])
    expect(errores.join("\n")).not.toContain(CENTINELA)
  })

  it("VIVO-1A01: un secreto de 15 caracteres falla y uno de 16 pasa, sin repetir el valor", () => {
    const quince = "centinela-15-ab"
    expect(quince).toHaveLength(15)
    const errores = erroresDe({ BBB_URL: urlBbb, BBB_SECRET: quince })
    expect(errores).toEqual(["BBB_SECRET: debe tener al menos 16 caracteres"])
    expect(errores.join("\n")).not.toContain(quince)

    expect(envDe({ BBB_URL: urlBbb, BBB_SECRET: `${quince}c` }).BBB_SECRET).toHaveLength(16)
  })

  it("VIVO-1A01: BBB_CHECKSUM fuera del enum falla; sha1, sha256, sha384 y sha512 pasan", () => {
    const errores = erroresDe({ BBB_CHECKSUM: `md5-${CENTINELA}` })
    expect(errores).toEqual(["BBB_CHECKSUM: debe ser sha1, sha256, sha384 o sha512"])
    expect(errores.join("\n")).not.toContain(CENTINELA)

    for (const algoritmo of ["sha1", "sha256", "sha384", "sha512"]) {
      expect(envDe({ BBB_CHECKSUM: algoritmo }).BBB_CHECKSUM).toBe(algoritmo)
    }
  })

  it("VIVO-1A01: ENVIVO_CUPO_POR_SALA 1 y 301 fallan; 2 y 300 pasan", () => {
    for (const valor of ["1", "301", "50.5", `x${CENTINELA}`]) {
      const errores = erroresDe({ ENVIVO_CUPO_POR_SALA: valor })
      expect(errores).toEqual(["ENVIVO_CUPO_POR_SALA: debe ser un entero entre 2 y 300"])
      expect(errores.join("\n")).not.toContain(CENTINELA)
    }

    expect(envDe({ ENVIVO_CUPO_POR_SALA: "2" }).ENVIVO_CUPO_POR_SALA).toBe(2)
    expect(envDe({ ENVIVO_CUPO_POR_SALA: "300" }).ENVIVO_CUPO_POR_SALA).toBe(300)
  })

  it("VIVO-1A01: GRABACION_TAMANO_MAXIMO_MB 0 y 20481 fallan; 1 y 20480 pasan", () => {
    for (const valor of ["0", "20481", `x${CENTINELA}`]) {
      const errores = erroresDe({ GRABACION_TAMANO_MAXIMO_MB: valor })
      expect(errores).toEqual(["GRABACION_TAMANO_MAXIMO_MB: debe ser un entero entre 1 y 20480"])
      expect(errores.join("\n")).not.toContain(CENTINELA)
    }

    expect(envDe({ GRABACION_TAMANO_MAXIMO_MB: "1" }).GRABACION_TAMANO_MAXIMO_MB).toBe(1)
    expect(envDe({ GRABACION_TAMANO_MAXIMO_MB: "20480" }).GRABACION_TAMANO_MAXIMO_MB).toBe(20480)
  })

  it("VIVO-1A01: sin variables de clases en vivo, el esquema no les pone valor por omisión", () => {
    const env = envDe({})

    expect(env.BBB_CHECKSUM).toBeUndefined()
    expect(env.ENVIVO_CUPO_POR_SALA).toBeUndefined()
    expect(env.GRABACION_TAMANO_MAXIMO_MB).toBeUndefined()
  })
})

// Corrección de la ronda 1 (T-03, O-03 y O-04): hermanos que las *.ataque del tester no cubren.
describe("validarEnv: clases en vivo, formas que el adaptador no puede usar (VIVO-1A01, T-03)", () => {
  const CENTINELA = "centinela-r1-de-envivo-41b2"
  const urlBbb = `https://${CENTINELA}.prueba/bigbluebutton/`
  const secretoBbb = `secreto-${CENTINELA}`

  const erroresDe = (extra: Record<string, string>): string[] => {
    const resultado = validarEnv({ ...minimo, ...extra })
    if (resultado.ok) throw new Error("Se esperaba una configuración inválida y fue válida.")
    return resultado.errores
  }

  const envDe = (extra: Record<string, string>) => {
    const resultado = validarEnv({ ...minimo, ...extra })
    if (!resultado.ok) {
      throw new Error(`Se esperaba una configuración válida: ${resultado.errores.join(" | ")}`)
    }
    return resultado.env
  }

  it("VIVO-1A01 (T-03): BBB_URL con consulta vacía, fragmento vacío, credenciales o un tabulador se rechaza con un solo mensaje fijo", () => {
    for (const url of [
      `https://${CENTINELA}.prueba/bigbluebutton?`,
      `https://${CENTINELA}.prueba/bigbluebutton#`,
      `https://usuario@${CENTINELA}.prueba/bigbluebutton`,
      `https://${CENTINELA}.prueba/bigbluebutton\t`,
      `\nhttps://${CENTINELA}.prueba/bigbluebutton`,
    ]) {
      const errores = erroresDe({ BBB_URL: url, BBB_SECRET: secretoBbb })

      expect(errores).toEqual([
        "BBB_URL: debe ser la dirección de la API, sin consulta, fragmento, usuario ni espacios",
      ])
      expect(errores.join("\n")).not.toContain(CENTINELA)
    }
  })

  it("VIVO-1A01 (T-03): BBB_URL con puerto y sin la ruta /bigbluebutton se acepta tal cual", () => {
    for (const url of [
      `https://${CENTINELA}.prueba:8443/bigbluebutton/`,
      `https://${CENTINELA}.prueba/`,
    ]) {
      expect(envDe({ BBB_URL: url, BBB_SECRET: secretoBbb }).BBB_URL).toBe(url)
    }
  })

  it("VIVO-1A01 (O-04): un BBB_SECRET con espacios al inicio o al final se rechaza sin repetirlo", () => {
    for (const secreto of [` ${secretoBbb}`, `${secretoBbb} `, `${secretoBbb}\t`]) {
      const errores = erroresDe({ BBB_URL: urlBbb, BBB_SECRET: secreto })

      expect(errores).toEqual(["BBB_SECRET: no puede empezar ni terminar con espacios"])
      expect(errores.join("\n")).not.toContain(CENTINELA)
    }
  })

  it("VIVO-1A01 (O-03): ENVIVO_CUPO_POR_SALA en hexadecimal, exponente o con espacios se rechaza con un solo mensaje", () => {
    for (const valor of ["0x10", "1e2", " 50", "50 ", "+50", "5_0"]) {
      expect(erroresDe({ ENVIVO_CUPO_POR_SALA: valor })).toEqual([
        "ENVIVO_CUPO_POR_SALA: debe ser un entero entre 2 y 300",
      ])
    }
  })

  it("VIVO-1A01 (O-03): GRABACION_TAMANO_MAXIMO_MB fraccionario, hexadecimal o con espacios da un solo mensaje", () => {
    for (const valor of ["0.5", "0x10", "1e2", " 10", "-0"]) {
      expect(erroresDe({ GRABACION_TAMANO_MAXIMO_MB: valor })).toEqual([
        "GRABACION_TAMANO_MAXIMO_MB: debe ser un entero entre 1 y 20480",
      ])
    }
  })
})
