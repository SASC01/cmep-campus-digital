import { randomUUID } from "node:crypto"
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { errorApiSchema } from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import {
  derivarTokenDeCuenta,
  generarTokenRefresco,
  hashContrasena,
  hashTokenRefresco,
} from "../src/adapters/auth/index.js"
import { obtenerDb } from "../src/adapters/db/cliente.js"
import {
  actualizarContrasenaYRevocarSesiones,
  buscarCredencialesPorId,
  cambiarContrasenaPropia,
  crearSesion,
  prepararTokenDeRecuperacion,
  revocarTodasLasSesiones,
} from "../src/adapters/db/index.js"
import { construirApp } from "../src/app.js"
import { cargarEnv } from "../src/config/env.js"
import {
  borrarUsuariosDePrueba,
  contarSesionesVivas,
  crearSesionDePrueba,
  crearUsuarioDePrueba,
  firmarTokenDePrueba,
  leerSesiones,
  refrescarDePrueba,
  valorCookieRefresco,
} from "./ayudas-auth.js"
import { crearTokenDePrueba, leerTokens } from "./ayudas-cuentas.js"
import { conFilaRetenida, type Operacion } from "./ayudas-concurrencia.js"

// Pruebas de integración del protocolo de bloqueo por usuario (AUTH-02, Enmienda 2, ronda 3): que
// las combinaciones de la ronda 2 (T-07, T-08, T-09) queden en serie sin 5xx y sin que sobreviva una
// sesión nacida antes de un cambio de contraseña confirmado, más las pruebas de adaptador sin
// concurrencia y las dos comprobaciones estáticas del protocolo (E6, E7).

let app: FastifyInstance | undefined
const ids: string[] = []
const env = cargarEnv()

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}

beforeAll(async () => {
  app = await construirApp({ env })
  await app.ready()
})

afterAll(async () => {
  await borrarUsuariosDePrueba(ids)
  await app?.close()
})

const treintaMinutos = (): Date => new Date(Date.now() + 30 * 60_000)
const treintaDias = (): Date => new Date(Date.now() + 30 * 86_400_000)

const post = (
  url: string,
  payload: unknown,
  token?: string,
  ip?: string,
): Promise<LightMyRequestResponse> =>
  obtenerApp().inject({
    method: "POST",
    url,
    headers: {
      "content-type": "application/json",
      ...(token === undefined ? {} : { authorization: `Bearer ${token}` }),
    },
    payload: typeof payload === "string" ? payload : JSON.stringify(payload),
    ...(ip === undefined ? {} : { remoteAddress: ip }),
  })

const adminId = async (): Promise<string> => {
  const admin = await obtenerDb().usuario.findFirst({
    where: { rol: "admin" },
    select: { id: true },
  })
  expect(admin, "la base desechable debe tener el admin que crea seed:admin").not.toBeNull()
  if (!admin) throw new Error("Precondición: falta el admin de la base desechable")
  return admin.id
}

let contadorIp = 0
const ipDePrueba = (): string => {
  contadorIp += 1
  return `10.77.${Math.floor(contadorIp / 250)}.${contadorIp % 250}`
}

const par = (
  respuestas: readonly (LightMyRequestResponse | null)[],
): [LightMyRequestResponse | null, LightMyRequestResponse | null] => {
  const [a, b] = respuestas
  return [a ?? null, b ?? null]
}

describe("A: sin deadlock (retenido: usuario)", () => {
  it("A1: establecer-contrasena (token de invitación) y luego refrescar: ningún 5xx, 0 sesiones vivas", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const sesion = await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    const invitacion = await crearTokenDePrueba({
      usuarioId: usuario.id,
      tipo: "invitacion",
      expiraEn: treintaMinutos(),
    })

    const [establecer, refrescar] = par(
      await conFilaRetenida({ tabla: "usuarios", id: usuario.id }, [
        () =>
          post("/api/auth/establecer-contrasena", {
            token: invitacion.token,
            contrasena: "contrasena-nueva-a1",
          }),
        () => refrescarDePrueba(obtenerApp(), sesion.token),
      ]),
    )

    const estados = { establecer: establecer?.statusCode, refrescar: refrescar?.statusCode }
    expect(
      Object.values(estados).filter((estado) => (estado ?? 0) >= 500),
      `ninguna de las dos debe terminar en 500: ${JSON.stringify(estados)}`,
    ).toEqual([])
    expect(await contarSesionesVivas(usuario.id)).toBe(0)
  }, 30_000)

  it("A2: prepararTokenDeRecuperacion (directo) y luego refrescar: sin error, refrescar responde 200, 1 token vivo", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const sesion = await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    const tokenId = randomUUID()
    const { hash } = derivarTokenDeCuenta(tokenId)

    const operaciones: Operacion[] = [
      async () => {
        await prepararTokenDeRecuperacion({
          id: tokenId,
          usuarioId: usuario.id,
          hashToken: hash,
          expiraEn: treintaMinutos(),
          ahora: new Date(),
        })
        return null
      },
      () => refrescarDePrueba(obtenerApp(), sesion.token),
    ]
    const [, refrescar] = par(
      await conFilaRetenida({ tabla: "usuarios", id: usuario.id }, operaciones),
    )

    expect(refrescar?.statusCode, "refrescar debe responder 200: sin choque con el worker").toBe(
      200,
    )
    const tokens = await leerTokens(usuario.id)
    const vivos = tokens.filter((t) => t.usadoEn === null && t.revocadoEn === null)
    expect(
      vivos.length,
      "debe quedar exactamente el token que insertó prepararTokenDeRecuperacion",
    ).toBe(1)
  }, 30_000)

  it("A3: cambiar-contrasena (con su cookie) y luego el restablecimiento del admin: 204 y 200; debe_cambiar_contrasena termina en true", async () => {
    const usuario = await crearUsuarioDePrueba(ids, { debeCambiarContrasena: true })
    const sesion = await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    const tokenAcceso = await firmarTokenDePrueba({ usuarioId: usuario.id })
    const tokenAdmin = await firmarTokenDePrueba({ usuarioId: await adminId() })

    const [cambiar, admin] = par(
      await conFilaRetenida({ tabla: "usuarios", id: usuario.id }, [
        () =>
          obtenerApp().inject({
            method: "POST",
            url: "/api/auth/cambiar-contrasena",
            headers: { authorization: `Bearer ${tokenAcceso}` },
            payload: { contrasenaNueva: "contrasena-propia-a3" },
            cookies: { campus_refresco: sesion.token },
          }),
        () =>
          obtenerApp().inject({
            method: "POST",
            url: `/api/admin/usuarios/${usuario.id}/restablecer-contrasena`,
            headers: { authorization: `Bearer ${tokenAdmin}` },
          }),
      ]),
    )

    expect(cambiar?.statusCode, "cambiar-contrasena debe responder 204").toBe(204)
    expect(admin?.statusCode, "el restablecimiento del admin debe responder 200").toBe(200)
    const perfil = await obtenerDb().usuario.findUnique({
      where: { id: usuario.id },
      select: { debeCambiarContrasena: true },
    })
    expect(
      perfil?.debeCambiarContrasena,
      "el restablecimiento del admin corre después: la bandera queda en true",
    ).toBe(true)
  }, 30_000)

  it("A4: restablecer y luego refrescar con una cookie ya rotada (reutilización): 204 y 401; 0 sesiones vivas", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const sesionOriginal = await crearSesionDePrueba({
      usuarioId: usuario.id,
      expiraEn: treintaDias(),
    })
    // Rota la sesión fuera de la retención: la cookie original queda "usada" (reemplazadaPor).
    const primerRefresco = await refrescarDePrueba(obtenerApp(), sesionOriginal.token)
    expect(primerRefresco.statusCode, "precondición: el primer refresco debe rotar la sesión").toBe(
      200,
    )
    const recuperacion = await crearTokenDePrueba({
      usuarioId: usuario.id,
      tipo: "recuperacion",
      expiraEn: treintaMinutos(),
    })

    const [restablecer, refrescarReutilizado] = par(
      await conFilaRetenida({ tabla: "usuarios", id: usuario.id }, [
        () =>
          post("/api/auth/restablecer", {
            token: recuperacion.token,
            contrasena: "contrasena-nueva-a4",
          }),
        () => refrescarDePrueba(obtenerApp(), sesionOriginal.token),
      ]),
    )

    expect(restablecer?.statusCode, "restablecer debe responder 204").toBe(204)
    expect(
      refrescarReutilizado?.statusCode,
      "la cookie ya rotada es una reutilización: debe responder 401",
    ).toBe(401)
    expect(await contarSesionesVivas(usuario.id)).toBe(0)
  }, 30_000)

  // AUTH-03a, ronda 1 del tester (T-01): la carrera "entre el filtro previo y el bloqueo" (M-02,
  // M-03) es determinista si se retiene la fila de usuarios (no la de sesiones): el filtro previo
  // es una lectura sin bloqueo que ya pasó, y cambiar-contrasena queda formado en el
  // FOR NO KEY UPDATE de bloquearUsuarioParaEscribir. La transacción retenedora revoca la sesión
  // con SQL antes de soltar la fila, así que ocurre exactamente entre el filtro previo y el bloqueo.
  it("A5: entre el filtro previo y el bloqueo, la sesión se revoca: 401 SESION_INVALIDA sin escribir", async () => {
    const usuario = await crearUsuarioDePrueba(ids, { debeCambiarContrasena: true })
    const sesion = await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    const otra = await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    const tokenAcceso = await firmarTokenDePrueba({ usuarioId: usuario.id })
    const antes = await obtenerDb().usuario.findUnique({
      where: { id: usuario.id },
      select: { hashContrasena: true },
    })

    const [respuesta] = await conFilaRetenida(
      { tabla: "usuarios", id: usuario.id },
      [
        () =>
          obtenerApp().inject({
            method: "POST",
            url: "/api/auth/cambiar-contrasena",
            headers: { authorization: `Bearer ${tokenAcceso}` },
            payload: { contrasenaNueva: "entre-filtro-y-bloqueo-a5" },
            cookies: { campus_refresco: sesion.token },
          }),
      ],
      async (sql) => {
        await sql`UPDATE sesiones SET revocada_en = now() WHERE id = ${sesion.id}::uuid`
      },
    )

    expect(respuesta, "Precondición: cambiar-contrasena debe devolver una respuesta").toBeTruthy()
    if (!respuesta) throw new Error("Precondición: cambiar-contrasena debe devolver una respuesta")
    expect(respuesta?.statusCode, respuesta?.body).toBe(401)
    expect(
      respuesta === undefined ? undefined : errorApiSchema.parse(respuesta.json()).error.codigo,
    ).toBe("SESION_INVALIDA")
    const despues = await obtenerDb().usuario.findUnique({
      where: { id: usuario.id },
      select: { hashContrasena: true, debeCambiarContrasena: true },
    })
    expect(despues?.hashContrasena).toBe(antes?.hashContrasena)
    expect(despues?.debeCambiarContrasena).toBe(true)
    expect(await contarSesionesVivas(usuario.id)).toBe(1)
    const sesionesRestantes = await leerSesiones(usuario.id)
    const vivas = sesionesRestantes
      .filter((fila) => fila.revocadaEn === null)
      .map((fila) => fila.id)
    expect(vivas).toEqual([otra.id])
  }, 45_000)
})

describe("B: T-08 (retenida: sesión)", () => {
  it("B1: refrescar y luego restablecer: 204, 0 sesiones vivas, la cookie rotada no refresca", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const sesion = await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    const recuperacion = await crearTokenDePrueba({
      usuarioId: usuario.id,
      tipo: "recuperacion",
      expiraEn: treintaMinutos(),
    })

    const [refrescar, restablecer] = par(
      await conFilaRetenida({ tabla: "sesiones", id: sesion.id }, [
        () => refrescarDePrueba(obtenerApp(), sesion.token),
        () =>
          post("/api/auth/restablecer", {
            token: recuperacion.token,
            contrasena: "contrasena-nueva-b1",
          }),
      ]),
    )

    expect(restablecer?.statusCode, "restablecer debe responder 204").toBe(204)
    expect(await contarSesionesVivas(usuario.id)).toBe(0)
    const cookieRotada = refrescar ? valorCookieRefresco(refrescar) : undefined
    const segundoRefresco =
      cookieRotada === undefined ? undefined : await refrescarDePrueba(obtenerApp(), cookieRotada)
    expect(
      segundoRefresco?.statusCode === 200,
      "la cookie rotada por el primer refresco no debe seguir refrescando",
    ).toBe(false)
  }, 30_000)

  it("B2: refrescar y luego actualizarContrasenaYRevocarSesiones (directo): 0 sesiones vivas, la cookie rotada no refresca", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const sesion = await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    const hashNuevo = await hashContrasena("contrasena-reset-admin-b2")

    const operaciones: Operacion[] = [
      () => refrescarDePrueba(obtenerApp(), sesion.token),
      async () => {
        await actualizarContrasenaYRevocarSesiones(usuario.id, hashNuevo)
        return null
      },
    ]
    const [refrescar] = par(
      await conFilaRetenida({ tabla: "sesiones", id: sesion.id }, operaciones),
    )

    expect(await contarSesionesVivas(usuario.id)).toBe(0)
    const cookieRotada = refrescar ? valorCookieRefresco(refrescar) : undefined
    const segundoRefresco =
      cookieRotada === undefined ? undefined : await refrescarDePrueba(obtenerApp(), cookieRotada)
    expect(
      segundoRefresco?.statusCode === 200,
      "la cookie rotada por el primer refresco no debe seguir refrescando",
    ).toBe(false)
  }, 30_000)

  it("B3: fuera de la retención S0 se refresca a S1; retenida S1: refrescar(S1) y luego refrescar(S0): 200 y 401, 0 sesiones vivas, S2 no refresca", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const s0 = await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    const primerRefresco = await refrescarDePrueba(obtenerApp(), s0.token)
    expect(primerRefresco.statusCode, "precondición: S0 debe rotar a S1 antes de retener").toBe(200)
    const cookieS1 = valorCookieRefresco(primerRefresco)
    if (!cookieS1) throw new Error("Precondición: falta la cookie S1 tras el primer refresco")
    const s1 = await obtenerDb().sesion.findUnique({
      where: { hashToken: hashTokenRefresco(cookieS1) },
      select: { id: true },
    })
    if (!s1) throw new Error("Precondición: no se encontró la sesión S1 en la base")

    const [refrescarS1, refrescarS0] = par(
      await conFilaRetenida({ tabla: "sesiones", id: s1.id }, [
        () => refrescarDePrueba(obtenerApp(), cookieS1),
        () => refrescarDePrueba(obtenerApp(), s0.token),
      ]),
    )

    expect(refrescarS1?.statusCode, "refrescar(S1) debe responder 200").toBe(200)
    expect(
      refrescarS0?.statusCode,
      "refrescar(S0), ya rotada, es una reutilización: debe responder 401",
    ).toBe(401)
    expect(await contarSesionesVivas(usuario.id)).toBe(0)
    const cookieS2 = refrescarS1 ? valorCookieRefresco(refrescarS1) : undefined
    const refrescarS2 =
      cookieS2 === undefined ? undefined : await refrescarDePrueba(obtenerApp(), cookieS2)
    expect(refrescarS2?.statusCode === 200, "S2 debió quedar revocada por la reutilización").toBe(
      false,
    )
  }, 30_000)
})

describe("C: T-09 (retenido: usuario)", () => {
  it("C1: restablecimiento del admin y luego login con la contraseña vieja: 200 y 401 idéntico a credenciales inválidas, 0 sesiones vivas", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const tokenAdmin = await firmarTokenDePrueba({ usuarioId: await adminId() })
    const ip = ipDePrueba()

    const [admin, login] = par(
      await conFilaRetenida({ tabla: "usuarios", id: usuario.id }, [
        () =>
          obtenerApp().inject({
            method: "POST",
            url: `/api/admin/usuarios/${usuario.id}/restablecer-contrasena`,
            headers: { authorization: `Bearer ${tokenAdmin}` },
          }),
        () =>
          post(
            "/api/auth/login",
            { email: usuario.email, contrasena: usuario.contrasena },
            undefined,
            ip,
          ),
      ]),
    )

    expect(admin?.statusCode, "el restablecimiento del admin debe responder 200").toBe(200)
    expect(login?.statusCode, "el login con la contraseña vieja debe responder 401").toBe(401)

    const loginInvalido = await post(
      "/api/auth/login",
      { email: usuario.email, contrasena: "una-contrasena-que-nunca-existio" },
      undefined,
      ipDePrueba(),
    )
    expect(
      login?.json(),
      "el cuerpo debe ser idéntico al de un login con contraseña incorrecta",
    ).toEqual(loginInvalido.json())
    expect(errorApiSchema.parse(login?.json()).error.codigo).toBe("CREDENCIALES_INVALIDAS")
    expect(await contarSesionesVivas(usuario.id)).toBe(0)
  }, 30_000)

  it("C2: cambiar-contrasena (con su cookie) y luego login con la temporal: 204 y 401, queda viva solo la sesión usada", async () => {
    const usuario = await crearUsuarioDePrueba(ids, { debeCambiarContrasena: true })
    const sesion = await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    const tokenAcceso = await firmarTokenDePrueba({ usuarioId: usuario.id })
    const ip = ipDePrueba()

    const [cambiar, login] = par(
      await conFilaRetenida({ tabla: "usuarios", id: usuario.id }, [
        () =>
          obtenerApp().inject({
            method: "POST",
            url: "/api/auth/cambiar-contrasena",
            headers: { authorization: `Bearer ${tokenAcceso}` },
            payload: { contrasenaNueva: "contrasena-propia-c2" },
            cookies: { campus_refresco: sesion.token },
          }),
        () =>
          post(
            "/api/auth/login",
            { email: usuario.email, contrasena: usuario.contrasena },
            undefined,
            ip,
          ),
      ]),
    )

    expect(cambiar?.statusCode, "cambiar-contrasena debe responder 204").toBe(204)
    expect(login?.statusCode, "el login con la temporal ya cambiada debe responder 401").toBe(401)
    expect(await contarSesionesVivas(usuario.id), "queda viva la sesión usada por el cambio").toBe(
      1,
    )
  }, 30_000)

  it("C3: actualizarContrasenaYRevocarSesiones (directo) y luego login con la vieja: 401, 0 sesiones vivas", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const hashNuevo = await hashContrasena("contrasena-reset-admin-c3")
    const ip = ipDePrueba()

    const operaciones: Operacion[] = [
      async () => {
        await actualizarContrasenaYRevocarSesiones(usuario.id, hashNuevo)
        return null
      },
      () =>
        post(
          "/api/auth/login",
          { email: usuario.email, contrasena: usuario.contrasena },
          undefined,
          ip,
        ),
    ]
    const [, login] = par(await conFilaRetenida({ tabla: "usuarios", id: usuario.id }, operaciones))

    expect(login?.statusCode, "el login con la contraseña vieja debe responder 401").toBe(401)
    expect(await contarSesionesVivas(usuario.id)).toBe(0)
  }, 30_000)

  it("C4: login con la vieja y luego restablecer (orden inverso): 200 y 204, 0 sesiones vivas, la cookie del login no refresca", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const recuperacion = await crearTokenDePrueba({
      usuarioId: usuario.id,
      tipo: "recuperacion",
      expiraEn: treintaMinutos(),
    })
    const ip = ipDePrueba()

    const [login, restablecer] = par(
      await conFilaRetenida({ tabla: "usuarios", id: usuario.id }, [
        () =>
          post(
            "/api/auth/login",
            { email: usuario.email, contrasena: usuario.contrasena },
            undefined,
            ip,
          ),
        () =>
          post("/api/auth/restablecer", {
            token: recuperacion.token,
            contrasena: "contrasena-nueva-c4",
          }),
      ]),
    )

    expect(login?.statusCode, "el login debe responder 200: nada cambió todavía").toBe(200)
    expect(restablecer?.statusCode, "restablecer debe responder 204").toBe(204)
    expect(await contarSesionesVivas(usuario.id)).toBe(0)
    const cookieLogin = login ? valorCookieRefresco(login) : undefined
    const segundoRefresco =
      cookieLogin === undefined ? undefined : await refrescarDePrueba(obtenerApp(), cookieLogin)
    expect(
      segundoRefresco?.statusCode === 200,
      "la sesión del login debió quedar revocada por restablecer",
    ).toBe(false)
  }, 30_000)
})

describe("D: dos escrituras sucesivas del mismo usuario", () => {
  // AUTH-03a (M-03): el restablecimiento del admin gana la carrera → la decisión bajo el bloqueo
  // encuentra el hash ya cambiado ("credencial_cambiada") → 401 SESION_INVALIDA, sin escribir.
  it("D1: el admin restablece (retenido primero) y luego cambiar-contrasena con la sesión anterior: 200 y 401 SESION_INVALIDA, sin apagar la bandera", async () => {
    const usuario = await crearUsuarioDePrueba(ids, { debeCambiarContrasena: true })
    const sesion = await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    const tokenAcceso = await firmarTokenDePrueba({ usuarioId: usuario.id })
    const tokenAdmin = await firmarTokenDePrueba({ usuarioId: await adminId() })

    const [admin, cambiar] = par(
      await conFilaRetenida({ tabla: "usuarios", id: usuario.id }, [
        () =>
          obtenerApp().inject({
            method: "POST",
            url: `/api/admin/usuarios/${usuario.id}/restablecer-contrasena`,
            headers: { authorization: `Bearer ${tokenAdmin}` },
          }),
        () =>
          obtenerApp().inject({
            method: "POST",
            url: "/api/auth/cambiar-contrasena",
            headers: { authorization: `Bearer ${tokenAcceso}` },
            payload: { contrasenaNueva: "contrasena-propia-d1" },
            cookies: { campus_refresco: sesion.token },
          }),
      ]),
    )

    expect(admin?.statusCode, "el admin debe responder 200 con la temporal B").toBe(200)
    expect(
      cambiar?.statusCode,
      "cambiar-contrasena, tras la temporal nueva del admin, debe responder 401",
    ).toBe(401)
    expect(errorApiSchema.parse(cambiar?.json()).error.codigo).toBe("SESION_INVALIDA")

    const temporalB = admin?.json<{ contrasenaTemporal: string }>().contrasenaTemporal
    if (!temporalB) throw new Error("Precondición: el admin no devolvió la temporal B")
    const loginConB = await post(
      "/api/auth/login",
      { email: usuario.email, contrasena: temporalB },
      undefined,
      ipDePrueba(),
    )
    expect(loginConB.statusCode, "el login con la temporal B debe responder 200").toBe(200)

    const perfil = await obtenerDb().usuario.findUnique({
      where: { id: usuario.id },
      select: { debeCambiarContrasena: true },
    })
    expect(perfil?.debeCambiarContrasena, "el cambio fallido no debe apagar la bandera").toBe(true)
  }, 30_000)
})

describe("E: adaptadores, sin concurrencia", () => {
  it("E1: crearSesion con otro hashVerificado devuelve null y no crea sesión", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const creada = await crearSesion({
      usuarioId: usuario.id,
      hashVerificado: "un-hash-que-no-es-el-vigente",
      hashToken: hashTokenRefresco(generarTokenRefresco()),
      expiraEn: treintaDias(),
      ip: null,
      agente: null,
    })
    expect(creada).toBeNull()
    expect(await contarSesionesVivas(usuario.id)).toBe(0)
  })

  it("E2: crearSesion de un usuario inactivo devuelve null", async () => {
    const usuario = await crearUsuarioDePrueba(ids, { activo: false })
    const credenciales = await buscarCredencialesPorId(usuario.id)
    if (!credenciales) throw new Error("Precondición: no se encontraron las credenciales creadas")
    const creada = await crearSesion({
      usuarioId: usuario.id,
      hashVerificado: credenciales.hashContrasena,
      hashToken: hashTokenRefresco(generarTokenRefresco()),
      expiraEn: treintaDias(),
      ip: null,
      agente: null,
    })
    expect(creada).toBeNull()
  })

  it("E3: crearSesion con un usuarioId inexistente devuelve null sin lanzar", async () => {
    const inexistente = randomUUID()
    const creada = await crearSesion({
      usuarioId: inexistente,
      hashVerificado: "cualquier-hash",
      hashToken: hashTokenRefresco(generarTokenRefresco()),
      expiraEn: treintaDias(),
      ip: null,
      agente: null,
    })
    expect(creada).toBeNull()
  })

  it("E4: cambiarContrasenaPropia con otro hashVerificado devuelve 'credencial_cambiada' y no cambia nada", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const sesion = await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    const recuperacion = await crearTokenDePrueba({
      usuarioId: usuario.id,
      tipo: "recuperacion",
      expiraEn: treintaMinutos(),
    })
    const antes = await buscarCredencialesPorId(usuario.id)
    if (!antes) throw new Error("Precondición: no se encontraron las credenciales creadas")

    const resultado = await cambiarContrasenaPropia({
      usuarioId: usuario.id,
      hashContrasena: await hashContrasena("contrasena-que-no-debe-quedar"),
      hashVerificado: "un-hash-que-no-es-el-vigente",
      sesionId: sesion.id,
      ahora: new Date(),
    })
    expect(resultado).toBe("credencial_cambiada")

    const despues = await buscarCredencialesPorId(usuario.id)
    expect(despues?.hashContrasena, "el hash no debe cambiar").toBe(antes.hashContrasena)
    expect(await contarSesionesVivas(usuario.id), "la sesión no debe revocarse").toBe(1)
    const tokens = await leerTokens(usuario.id)
    const vivos = tokens.filter((t) => t.id === recuperacion.id && t.revocadoEn === null)
    expect(vivos.length, "el token no debe revocarse").toBe(1)
  })

  it("E4b: cambiarContrasenaPropia sin una sesión viva con ese id devuelve 'sin_sesion' y no cambia nada", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const antes = await buscarCredencialesPorId(usuario.id)
    if (!antes) throw new Error("Precondición: no se encontraron las credenciales creadas")

    const resultado = await cambiarContrasenaPropia({
      usuarioId: usuario.id,
      hashContrasena: await hashContrasena("contrasena-que-no-debe-quedar"),
      hashVerificado: antes.hashContrasena,
      sesionId: randomUUID(),
      ahora: new Date(),
    })
    expect(resultado).toBe("sin_sesion")

    const despues = await buscarCredencialesPorId(usuario.id)
    expect(despues?.hashContrasena, "el hash no debe cambiar").toBe(antes.hashContrasena)
  })

  it("E5: revocarTodasLasSesiones con 2 sesiones vivas devuelve 2", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    await crearSesionDePrueba({ usuarioId: usuario.id, expiraEn: treintaDias() })
    const revocadas = await revocarTodasLasSesiones(usuario.id)
    expect(revocadas).toBe(2)
    expect(await contarSesionesVivas(usuario.id)).toBe(0)
  })

  // AUTH-03b, §D-B4/V-04: enlaces-registro.ts suma el FOR NO KEY UPDATE de
  // registrarMaestroConEnlace y revocarEnlaceRegistro (Enmienda 6). AUTH-03c, §D-C3/V-04:
  // invitaciones.ts suma el bloqueo consultivo (pg_advisory_xact_lock, M-04), con $executeRaw:
  // por eso el patrón cubre también esa forma, no solo $queryRaw. CLASES-c, §D-C3/V-04:
  // publicaciones.ts suma el SELECT … FOR SHARE de crearComentario (Enmienda 7). TAREAS-01a: referencias.ts
  // (las lecturas FOR KEY SHARE de tema y categoría), temas.ts (el UPDATE … FROM unnest del orden) y
  // categorias.ts (el FOR UPDATE de las que se quitan y su UPDATE … FROM unnest). TAREAS-01b: tareas.ts
  // (el bloqueo de la fila de la tarea, FOR NO KEY UPDATE y FOR UPDATE OF t, al editar y al borrar).
  // ENTREGAS-01b: entregas.ts (el FOR KEY SHARE de la tarea en bloquearTareaParaEntregar, el
  // INSERT … ON CONFLICT DO NOTHING de la fila perezosa y el FOR NO KEY UPDATE de la entrega).
  // CALIFICACIONES-01b: calificaciones.ts (los agregados del gradebook y de "Mis calificaciones").
  // CLASES-03a (§D-3.7): recursos.ts (el FOR NO KEY UPDATE de la fila del recurso al editarlo).
  // CLASES-03b (§D-5): dudas.ts (el FOR SHARE de la duda al responderla).
  // ADMIN-01a (§D-3): clases.ts (el FOR SHARE de la clase por su código en unirseConCodigo).
  // ADMIN-01b (§D-4, §D-5): bloqueo-maestros.ts (el FOR SHARE de los maestros activos, en orden de id),
  // borrado-de-clase.ts (el FOR UPDATE de la clase que se borra), duplicado-de-clase.ts (el FOR SHARE
  // de la original) y copias-de-archivos.ts (la lectura de las copias pendientes con la clave de su
  // original, en una sola sentencia).
  // ADMIN-01e (§D-7): gestion-de-usuarios.ts (la lista de usuarios y el lote de estado de pago).
  // ENVIVO-01c (§D-4, «Próximas»): proximas.ts (una sola consulta con UNION ALL de las clases inscritas, las impartidas y las salas invitadas).
  // ENVIVO-01d (§E-01d.1, M-03): grabaciones.ts (el FOR SHARE de las clases en orden de id antes de registrar, y las referencias con un INSERT … SELECT).
  it("E6: solo salud.ts, bloqueo-usuario.ts, enlaces-registro.ts, invitaciones.ts, publicaciones.ts, referencias.ts, temas.ts, categorias.ts, tareas.ts, entregas.ts, calificaciones.ts, recursos.ts, dudas.ts, clases.ts, bloqueo-maestros.ts, borrado-de-clase.ts, duplicado-de-clase.ts, copias-de-archivos.ts, gestion-de-usuarios.ts, proximas.ts y grabaciones.ts usan SQL etiquetado en adapters/db", async () => {
    const raizDb = fileURLToPath(new URL("../src/adapters/db/", import.meta.url))
    const archivos = (await readdir(raizDb)).filter(
      (nombre) => nombre.endsWith(".ts") && nombre !== "generated",
    )
    const patron = /\$(queryRaw|executeRaw)(?!Unsafe)/
    const conCoincidencia: string[] = []
    for (const archivo of archivos) {
      if (archivo.toLowerCase() === "readme.md") continue
      const ruta = path.join(raizDb, archivo)
      const contenido = await readFile(ruta, "utf-8")
      // Solo código: descarta las líneas que son puro comentario (`// …`), para que una mención en
      // prosa (como la de enlaces-registro.ts explicando por qué usa $queryRaw) no cuente.
      const lineasDeCodigo = contenido
        .split("\n")
        .filter((linea) => !linea.trim().startsWith("//"))
        .join("\n")
      if (patron.test(lineasDeCodigo)) conCoincidencia.push(archivo)
    }
    expect(conCoincidencia.sort()).toEqual([
      "bloqueo-maestros.ts",
      "bloqueo-usuario.ts",
      "borrado-de-clase.ts",
      "calificaciones.ts",
      "categorias.ts",
      "clases.ts",
      "copias-de-archivos.ts",
      "dudas.ts",
      "duplicado-de-clase.ts",
      "enlaces-registro.ts",
      "entregas.ts",
      "gestion-de-usuarios.ts",
      "grabaciones.ts",
      "invitaciones.ts",
      "proximas.ts",
      "publicaciones.ts",
      "recursos.ts",
      "referencias.ts",
      "salud.ts",
      "tareas.ts",
      "temas.ts",
    ])
  })

  it("E7: bloqueo-usuario solo se importa desde adapters/db", async () => {
    const raizSrc = fileURLToPath(new URL("../src/", import.meta.url))
    const patron = /bloqueo-usuario\.js/
    const infractores: string[] = []

    const recorrer = async (directorio: string): Promise<void> => {
      const entradas = await readdir(directorio, { withFileTypes: true })
      for (const entrada of entradas) {
        if (entrada.name === "generated") continue
        const ruta = path.join(directorio, entrada.name)
        if (entrada.isDirectory()) {
          await recorrer(ruta)
          continue
        }
        if (!entrada.name.endsWith(".ts") || entrada.name.toLowerCase() === "readme.md") continue
        const contenido = await readFile(ruta, "utf-8")
        if (!patron.test(contenido)) continue
        const relativa = path.relative(raizSrc, ruta).split(path.sep).join("/")
        if (!relativa.startsWith("adapters/db/")) infractores.push(relativa)
      }
    }
    await recorrer(raizSrc)
    expect(infractores).toEqual([])
  })
})
