import { createHmac, randomUUID } from "node:crypto"

import { errorApiSchema } from "@campus/shared"
import Fastify, { type FastifyInstance, type LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { construirApp } from "../src/app.js"
import { cargarEnv } from "../src/config/env.js"
import { manejoDeErrores } from "../src/handlers/errores.js"
import { authenticate } from "../src/middleware/authenticate.js"
import { protegido, registrarMiddleware } from "../src/middleware/index.js"
import {
  alterarFirma,
  borrarUsuariosDePrueba,
  cargaDeTokenDePrueba,
  contarSesionesVivas,
  crearSesionDePrueba,
  crearUsuarioDePrueba,
  encabezadoCookieRefresco,
  firmarJwtDePrueba,
  firmarTokenDePrueba,
  iniciarSesionDePrueba,
  leerSesiones,
  NOMBRE_COOKIE,
  refrescarDePrueba,
  valorCookieRefresco,
} from "./ayudas-auth.js"

// Ataques del Tester (AUTH-01, ronda 1): JWT, sesiones de refresco, banderas leídas de la base en
// cada petición, rutas expuestas y guarda estructural de rutas (M-09).

let app: FastifyInstance | undefined
const ids: string[] = []
const env = cargarEnv()

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}

const pedir = (url: string, token?: string, extra: Record<string, string> = {}) =>
  obtenerApp().inject({
    method: "GET",
    url,
    headers: { ...(token === undefined ? {} : { authorization: `Bearer ${token}` }), ...extra },
  })

const codigoDe = (respuesta: LightMyRequestResponse): string =>
  errorApiSchema.parse(respuesta.json()).error.codigo

const refrescar = (cookie?: string) => refrescarDePrueba(obtenerApp(), cookie)

const logout = (cookie?: string) =>
  obtenerApp().inject({
    method: "POST",
    url: "/api/auth/logout",
    ...(cookie === undefined ? {} : { cookies: { [NOMBRE_COOKIE]: cookie } }),
  })

const base64url = (dato: string | Buffer): string => Buffer.from(dato).toString("base64url")

// JWT HS512 firmado con el secreto real: el verificador solo debe aceptar HS256.
const firmarHs512 = (payload: Record<string, unknown>): string => {
  const entrada = `${base64url(JSON.stringify({ alg: "HS512", typ: "JWT" }))}.${base64url(JSON.stringify(payload))}`
  return `${entrada}.${createHmac("sha512", env.JWT_SECRET).update(entrada).digest("base64url")}`
}

const conSecretoReal = (payload: Record<string, unknown>): string =>
  firmarJwtDePrueba({ payload, secreto: env.JWT_SECRET })

const actualizarPropio = async (
  id: string,
  data: {
    rol?: "estudiante" | "maestro"
    activo?: boolean
    accesoRestringido?: boolean
    debeCambiarContrasena?: boolean
  },
) => {
  if (!ids.includes(id)) throw new Error("solo se modifican usuarios creados por esta prueba")
  await obtenerDb().usuario.update({ where: { id }, data, select: { id: true } })
}

beforeAll(async () => {
  app = await construirApp({ env })
  // Rutas de prueba fuera de /api para la cadena completa. Desde CHORE-02 (M-15) la guarda revisa
  // toda ruta, con cualquier URL: estas arrancan porque pasan por protegido(), no por estar fuera de
  // /api (ADMIN-01a ronda 0, C-1; E-30).
  app.get("/prueba-ataque/solo-admin", protegido({ roles: ["admin"] }), async () => ({ ok: true }))
  app.get("/prueba-ataque/solo-maestro", protegido({ roles: ["maestro"] }), async () => ({
    ok: true,
  }))
  app.get("/prueba-ataque/cualquiera", protegido(), async () => ({ ok: true }))
  await app.ready()
})

afterAll(async () => {
  await borrarUsuariosDePrueba(ids)
  await app?.close()
})

describe("ataque: JWT manipulado", () => {
  it("rechaza HS512 firmado con el secreto real (solo HS256)", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const token = firmarHs512(cargaDeTokenDePrueba({ usuarioId: usuario.id, ahora: new Date() }))
    const respuesta = await pedir("/api/me", token)
    expect(respuesta.statusCode).toBe(401)
    expect(codigoDe(respuesta)).toBe("NO_AUTENTICADO")
  })

  it.each(["none", "None", "NONE", "nOnE"])("rechaza alg %s con firma vacía", async (alg) => {
    const usuario = await crearUsuarioDePrueba(ids)
    const carga = base64url(
      JSON.stringify(cargaDeTokenDePrueba({ usuarioId: usuario.id, ahora: new Date() })),
    )
    const token = `${base64url(JSON.stringify({ alg, typ: "JWT" }))}.${carga}.`
    expect((await pedir("/api/me", token)).statusCode).toBe(401)
  })

  it("rechaza un token que reutiliza la firma de otro con la carga cambiada (sub de otro usuario)", async () => {
    const victima = await crearUsuarioDePrueba(ids)
    const atacante = await crearUsuarioDePrueba(ids)
    const propio = await firmarTokenDePrueba({ usuarioId: atacante.id })
    const [cabecera, carga, firma] = propio.split(".")
    const claims = JSON.parse(Buffer.from(carga ?? "", "base64url").toString("utf8")) as Record<
      string,
      unknown
    >
    const falsificado = `${cabecera}.${base64url(JSON.stringify({ ...claims, sub: victima.id }))}.${firma}`
    expect((await pedir("/api/me", falsificado)).statusCode).toBe(401)
  })

  it.each([
    ["sub vacío", ""],
    ["sub con SQL", "' OR '1'='1"],
    ["sub numérico", 42],
    ["sub con espacios", ` ${randomUUID()} `],
    ["sub nulo", null],
  ])("rechaza %s aunque la firma sea correcta", async (_, sub) => {
    const carga = { ...cargaDeTokenDePrueba({ usuarioId: "x", ahora: new Date() }), sub }
    expect((await pedir("/api/me", conSecretoReal(carga))).statusCode).toBe(401)
  })

  it("el rol dentro del token se ignora: un estudiante con rol admin en la carga no pasa una ruta de admin", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const carga = {
      ...cargaDeTokenDePrueba({ usuarioId: usuario.id, ahora: new Date() }),
      rol: "admin",
      accesoRestringido: false,
    }
    const respuesta = await pedir("/prueba-ataque/solo-admin", conSecretoReal(carga))
    expect(respuesta.statusCode).toBe(403)
    expect(codigoDe(respuesta)).toBe("ROL_NO_PERMITIDO")
  })

  it("el token no sirve fuera del encabezado Authorization (query, cookie, esquema distinto)", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const token = await firmarTokenDePrueba({ usuarioId: usuario.id })
    const casos = [
      await pedir(`/api/me?token=${token}&access_token=${token}`),
      await pedir("/api/me", undefined, {
        cookie: `tokenAcceso=${token}; ${NOMBRE_COOKIE}=${token}`,
      }),
      await pedir("/api/me", undefined, { authorization: `Basic ${token}` }),
      await pedir("/api/me", undefined, { authorization: token }),
      await pedir("/api/me", undefined, { authorization: "Bearer " }),
    ]
    for (const respuesta of casos) expect(respuesta.statusCode).toBe(401)
  })

  it("el vencimiento es exacto: firmado hace 14:50 vale; hace 15:01 no", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const vigente = await firmarTokenDePrueba({
      usuarioId: usuario.id,
      ahora: new Date(Date.now() - (15 * 60 - 10) * 1000),
    })
    const vencido = await firmarTokenDePrueba({
      usuarioId: usuario.id,
      ahora: new Date(Date.now() - (15 * 60 + 1) * 1000),
    })
    expect((await pedir("/api/me", vigente)).statusCode).toBe(200)
    expect((await pedir("/api/me", vencido)).statusCode).toBe(401)
  })

  it("rechaza un JWT sin exp aunque la firma sea correcta (el acceso dura 15 min, no para siempre)", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const { exp: _exp, ...sinExp } = cargaDeTokenDePrueba({
      usuarioId: usuario.id,
      ahora: new Date(),
    })
    void _exp
    const respuesta = await pedir("/api/me", conSecretoReal(sinExp))
    expect(respuesta.statusCode).toBe(401)
  })

  it("rechaza un JWT con una vigencia mayor a 15 minutos (exp a un año)", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const carga = cargaDeTokenDePrueba({
      usuarioId: usuario.id,
      ahora: new Date(),
      duracionS: 365 * 24 * 3600,
    })
    const respuesta = await pedir("/api/me", conSecretoReal(carga))
    expect(respuesta.statusCode).toBe(401)
  })

  it("alterarFirma (ayuda del programador) siempre invalida el token: si no, 'firma alterada → 401' es aleatoria", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    // La firma HS256 son 32 bytes = 43 caracteres base64url; el último solo aporta 4 bits útiles.
    // Si termina en "A", alterarFirma pone "B", que decodifica a los mismos bytes.
    let terminadoEnA: string | undefined
    for (let i = 0; i < 400 && !terminadoEnA; i += 1) {
      const token = await firmarTokenDePrueba({
        usuarioId: usuario.id,
        ahora: new Date(Date.now() - i * 1000),
      })
      if (token.endsWith("A")) terminadoEnA = token
    }
    if (!terminadoEnA) throw new Error("no apareció una firma terminada en A en 400 intentos")

    const alterado = alterarFirma(terminadoEnA)
    expect(alterado).not.toBe(terminadoEnA)
    expect((await pedir("/api/me", alterado)).statusCode).toBe(401)
  })

  it("un usuario borrado deja de autenticar aunque su token siga vigente", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const token = await firmarTokenDePrueba({ usuarioId: usuario.id })
    expect((await pedir("/api/me", token)).statusCode).toBe(200)
    await borrarUsuariosDePrueba([usuario.id])
    expect((await pedir("/api/me", token)).statusCode).toBe(401)
  })
})

describe("ataque: rol y banderas se leen de la base en cada petición (mismo JWT)", () => {
  it("rol, activo, acceso_restringido y debe_cambiar_contrasena tienen efecto inmediato y reversible", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const token = await firmarTokenDePrueba({ usuarioId: usuario.id })

    expect((await pedir("/prueba-ataque/solo-maestro", token)).statusCode).toBe(403)

    await actualizarPropio(usuario.id, { rol: "maestro" })
    expect((await pedir("/api/me", token)).json()).toMatchObject({ rol: "maestro" })
    expect((await pedir("/prueba-ataque/solo-maestro", token)).statusCode).toBe(200)
    expect((await pedir("/prueba-ataque/solo-admin", token)).statusCode).toBe(403)

    await actualizarPropio(usuario.id, { rol: "estudiante", activo: false })
    expect((await pedir("/api/me", token)).statusCode).toBe(401)
    expect((await pedir("/prueba-ataque/cualquiera", token)).statusCode).toBe(401)

    await actualizarPropio(usuario.id, { activo: true, accesoRestringido: true })
    const meRestringido = await pedir("/api/me", token)
    expect(meRestringido.statusCode).toBe(200)
    expect(meRestringido.json()).toMatchObject({ accesoRestringido: true })
    const bloqueada = await pedir("/prueba-ataque/cualquiera", token)
    expect(bloqueada.statusCode).toBe(403)
    expect(codigoDe(bloqueada)).toBe("ACCESO_RESTRINGIDO")

    await actualizarPropio(usuario.id, { accesoRestringido: false, debeCambiarContrasena: true })
    const meCambio = await pedir("/api/me", token)
    expect(meCambio.statusCode).toBe(403)
    expect(codigoDe(meCambio)).toBe("CAMBIO_DE_CONTRASENA_REQUERIDO")
    expect((await pedir("/prueba-ataque/cualquiera", token)).statusCode).toBe(403)

    await actualizarPropio(usuario.id, { debeCambiarContrasena: false })
    expect((await pedir("/prueba-ataque/cualquiera", token)).statusCode).toBe(200)
  })

  it("rama positiva de requireRole(['admin']) con el admin real (solo lectura, sin sesiones)", async () => {
    const admin = await obtenerDb().usuario.findFirst({
      where: { rol: "admin" },
      select: { id: true },
    })
    // Precondición (CHORE-01): global-setup crea el único admin con seed:admin. Si falta, la prueba
    // falla aquí en vez de pasar sin probar nada.
    expect(admin, "la base desechable debe tener el admin que crea seed:admin").not.toBeNull()
    if (!admin) throw new Error("Precondición: falta el admin de la base desechable")
    const token = await firmarTokenDePrueba({ usuarioId: admin.id })
    expect((await pedir("/prueba-ataque/solo-admin", token)).statusCode).toBe(200)
    expect((await pedir("/prueba-ataque/solo-maestro", token)).statusCode).toBe(403)
  })

  it("un restringido solo pasa por GET /api/me; HEAD /api/me sin token también es 401", async () => {
    const usuario = await crearUsuarioDePrueba(ids, { accesoRestringido: true })
    const token = await firmarTokenDePrueba({ usuarioId: usuario.id })
    expect((await pedir("/api/me", token)).statusCode).toBe(200)
    expect((await pedir("/prueba-ataque/cualquiera", token)).statusCode).toBe(403)
    const head = await obtenerApp().inject({ method: "HEAD", url: "/api/me" })
    expect(head.statusCode).toBe(401)
  })

  it("GET /api/me nunca trae estadoPago, aunque el alumno sea deudor", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    await obtenerDb().usuario.update({
      where: { id: usuario.id },
      data: { estadoPago: "deudor" },
      select: { id: true },
    })
    const token = await firmarTokenDePrueba({ usuarioId: usuario.id })
    const respuesta = await pedir("/api/me", token)
    expect(respuesta.statusCode).toBe(200)
    expect(respuesta.body).not.toMatch(/estadoPago|estado_pago|deudor|al_corriente|hash|activo/i)
    expect(Object.keys(respuesta.json<Record<string, unknown>>()).sort()).toEqual([
      "accesoRestringido",
      "debeCambiarContrasena",
      "email",
      "id",
      "nombre",
      "rol",
    ])
  })
})

describe("ataque: sesiones de refresco", () => {
  it("reutilizar un token rotado revoca las sesiones de TODOS los dispositivos del usuario (P-04)", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const telefono = await iniciarSesionDePrueba(obtenerApp(), usuario)
    const laptop = await iniciarSesionDePrueba(obtenerApp(), usuario)

    const rotada = await refrescar(telefono.cookie)
    expect(rotada.statusCode).toBe(200)
    expect(await contarSesionesVivas(usuario.id)).toBe(2)

    const repetida = await refrescar(telefono.cookie)
    expect(repetida.statusCode).toBe(401)
    expect(await contarSesionesVivas(usuario.id)).toBe(0)
    expect((await refrescar(laptop.cookie)).statusCode).toBe(401)
  })

  it("10 refrescos concurrentes con el mismo token: a lo sumo uno 200 y ninguna sesión viva al final (M-06)", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const sesion = await iniciarSesionDePrueba(obtenerApp(), usuario)

    const respuestas = await Promise.all(Array.from({ length: 10 }, () => refrescar(sesion.cookie)))
    const exitos = respuestas.filter((respuesta) => respuesta.statusCode === 200)
    expect(exitos.length).toBeLessThanOrEqual(1)
    expect(respuestas.every((r) => r.statusCode === 200 || r.statusCode === 401)).toBe(true)
    expect(await contarSesionesVivas(usuario.id)).toBe(0)

    // Ninguna sesión huérfana: como mucho la original más la del único ganador.
    const sesiones = await leerSesiones(usuario.id)
    expect(sesiones.length).toBeLessThanOrEqual(2)
    for (const exito of exitos) {
      const cookieGanadora = valorCookieRefresco(exito)
      expect((await refrescar(cookieGanadora)).statusCode).toBe(401)
    }
  })

  it("logout con el token viejo (ya rotado) no reabre nada ni revoca la sesión nueva", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const sesion = await iniciarSesionDePrueba(obtenerApp(), usuario)
    const rotada = await refrescar(sesion.cookie)
    const nueva = valorCookieRefresco(rotada)

    expect((await logout(sesion.cookie)).statusCode).toBe(204)
    expect(await contarSesionesVivas(usuario.id)).toBe(1)
    expect((await refrescar(nueva)).statusCode).toBe(200)
  })

  it("logout dos veces, con cookie basura o sin cookie: siempre 204 sin cuerpo", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const sesion = await iniciarSesionDePrueba(obtenerApp(), usuario)
    for (const cookie of [sesion.cookie, sesion.cookie, "basura", undefined, "x".repeat(4000)]) {
      const respuesta = await logout(cookie)
      expect(respuesta.statusCode).toBe(204)
      expect(respuesta.body).toBe("")
    }
    expect((await refrescar(sesion.cookie)).statusCode).toBe(401)
  })

  it("una sesión vencida hace 1 ms no rota; una que vence en 1 minuto sí", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const vencida = await crearSesionDePrueba({
      usuarioId: usuario.id,
      expiraEn: new Date(Date.now() - 1),
    })
    const casi = await crearSesionDePrueba({
      usuarioId: usuario.id,
      expiraEn: new Date(Date.now() + 60_000),
    })
    expect((await refrescar(vencida.token)).statusCode).toBe(401)
    expect((await refrescar(casi.token)).statusCode).toBe(200)
  })

  it("restringido o con cambio pendiente puede refrescar (RN-03 permite iniciar sesión)", async () => {
    const restringido = await crearUsuarioDePrueba(ids, { accesoRestringido: true })
    const cambio = await crearUsuarioDePrueba(ids, { debeCambiarContrasena: true })
    const a = await iniciarSesionDePrueba(obtenerApp(), restringido)
    const b = await iniciarSesionDePrueba(obtenerApp(), cambio)
    expect((await refrescar(a.cookie)).statusCode).toBe(200)
    expect((await refrescar(b.cookie)).statusCode).toBe(200)
  })

  it("la cookie del refresco tiene exactamente los atributos de DEC-07 (sin Secure ni Domain en dev)", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const sesion = await iniciarSesionDePrueba(obtenerApp(), usuario)
    const rotada = await refrescar(sesion.cookie)
    const crudo = encabezadoCookieRefresco(rotada) ?? ""
    expect(crudo).toMatch(
      /^campus_refresco=[A-Za-z0-9_-]{43}; Max-Age=2592000; Path=\/api\/auth; HttpOnly; SameSite=Strict$/,
    )
    const deLogin = encabezadoCookieRefresco(sesion.respuesta) ?? ""
    expect(deLogin).toMatch(
      /^campus_refresco=[A-Za-z0-9_-]{43}; Max-Age=2592000; Path=\/api\/auth; HttpOnly; SameSite=Strict$/,
    )
  })

  it("refrescar por GET no existe y la cookie no autentica en /api/me", async () => {
    const usuario = await crearUsuarioDePrueba(ids)
    const sesion = await iniciarSesionDePrueba(obtenerApp(), usuario)
    const porGet = await obtenerApp().inject({
      method: "GET",
      url: "/api/auth/refrescar",
      cookies: { [NOMBRE_COOKIE]: sesion.cookie },
    })
    expect(porGet.statusCode).toBe(404)
    const me = await obtenerApp().inject({
      method: "GET",
      url: "/api/me",
      cookies: { [NOMBRE_COOKIE]: sesion.cookie },
    })
    expect(me.statusCode).toBe(401)
  })
})

describe("ataque: superficie de rutas", () => {
  // FE-01 (AUTH-02a, ronda 1 del Tester): la lista exacta pasa de las 6 rutas de AUTH-01 a las 14 de
  // AUTH-01 + AUTH-02a. Lo que protege no cambia: ninguna ruta crea administradores y la única que
  // crea maestros es POST /api/admin/maestros, que exige admin. Cualquier ruta nueva hace fallar
  // esta prueba hasta que el Tester la revise.
  // AUTH-03a ronda 0 (C-4): se agrega POST /api/auth/invitacion (pública, solo lee el nombre de una
  // invitación viva). No crea cuentas: la protección no cambia.
  // AUTH-03b ronda 0 (C-8): se agregan POST /api/auth/registro-maestro (pública, con un enlace de
  // registro vivo) y las 4 rutas del admin sobre /api/admin/enlaces-registro (GET y HEAD de la lista
  // y de los registrados). Lo que protege se reformula sin debilitarse: ninguna ruta crea
  // administradores; solo POST /api/admin/maestros (admin) y POST /api/auth/registro-maestro (con un
  // enlace vivo del admin) crean maestros, y la segunda nunca crea otro rol (lo prueban
  // registro-maestro.integracion y las rondas 1 a 3). Con Fastify 5, printRoutes({ commonPrefix:
  // false }) anida una ruta bajo otra registrada que sea su prefijo ("/api/auth/registro" →
  // "-maestro"; "/api/admin/enlaces-registro" → "/:id/revocar"); el análisis de antes descartaba esas
  // líneas en silencio, así que una ruta nueva que extendiera a otra (por ejemplo,
  // /api/auth/registro-admin) escapaba de esta guarda. Ahora la ruta completa se reconstruye por
  // nivel de sangría, y cualquier línea que no se reconozca hace fallar la prueba.
  // AUTH-03c ronda 0 (C-11, §D-C9): se agrega POST /api/admin/maestros/lote (invitación masiva, solo
  // para el admin), que también crea maestros; printRoutes la anida bajo /api/admin/maestros y el
  // análisis por sangría la reconstruye. La protección queda así: ninguna ruta crea administradores;
  // crean maestros solo POST /api/admin/maestros y POST /api/admin/maestros/lote (las dos solo para
  // el admin) y POST /api/auth/registro-maestro (con un enlace vivo). Cualquier otra ruta nueva
  // vuelve a poner la prueba en rojo.
  // CLASES-a ronda 0 (C-2, §D-R0; V-06 del plan de CLASES-01): se agregan las 12 rutas de CLASES-a
  // bajo /api/clases (POST /clases; GET y HEAD de /inscritas y /impartidas; POST /unirse; GET, HEAD
  // y PUT de /:claseId; GET, HEAD y POST de /:claseId/codigo). Ninguna crea cuentas ni cambia roles:
  // solo tocan clases e inscripciones del perfil autenticado. La protección se reformula sin
  // debilitarse: ninguna ruta crea administradores; siguen creando maestros solo las tres de hoy
  // (POST /api/admin/maestros, POST /api/admin/maestros/lote y POST /api/auth/registro-maestro).
  // printRoutes anida /inscritas, /impartidas, /unirse y /:claseId bajo /api/clases (que tiene
  // POST) y /codigo bajo /:claseId; el análisis por sangría los reconstruye.
  // CLASES-b ronda 0 (C-2, §D-R0; §D-B1 y V-06 del plan de CLASES-01): se agregan las 8 rutas de
  // CLASES-b bajo /api/clases/:claseId (GET y HEAD de /personas; GET, HEAD y POST de /alumnos; GET y
  // HEAD de /alumnos/candidatos; DELETE de /alumnos/:alumnoId). Ninguna crea cuentas ni cambia roles:
  // leen miembros de la clase, buscan estudiantes ya existentes y agregan o quitan inscripciones de
  // la clase del maestro dueño (POST /alumnos solo inscribe a un estudiante activo que ya existe).
  // Ninguna de estas rutas expone movimientos_inscripcion (V-06: ninguna contiene "movimiento"; desde
  // ADMIN-01e, C-7, la única que lo contiene es GET /api/admin/movimientos-inscripcion, solo para el
  // admin, y las rutas de alumnos de la clase siguen sin exponer sus filas). La protección
  // queda igual: ninguna ruta crea administradores; siguen creando maestros solo las tres de hoy
  // (POST /api/admin/maestros, POST /api/admin/maestros/lote y POST /api/auth/registro-maestro), y
  // cualquier otra ruta nueva vuelve a poner la prueba en rojo. printRoutes anida /personas y
  // /alumnos bajo /:claseId, y /candidatos y /:alumnoId bajo /alumnos; el análisis por sangría los
  // reconstruye.
  // CLASES-c ronda 0 (C-2, §D-R0; §D-C2 y V-06 del plan de CLASES-01): se agregan las 9 rutas del
  // muro bajo /api/clases/:claseId (GET, HEAD y POST de /publicaciones; DELETE de
  // /publicaciones/:publicacionId; GET, HEAD y POST de /publicaciones/:publicacionId/comentarios;
  // DELETE de /publicaciones/:publicacionId/comentarios/:comentarioId; DELETE de
  // /mis-comentarios/:comentarioId). Ninguna crea cuentas ni cambia roles: crean o borran
  // publicaciones y comentarios de una clase a la que el perfil pertenece (o de la que es dueño), y
  // "mis comentarios" solo borra los del propio autor. Ninguna es pública: RUTAS_PUBLICAS sigue con
  // las 10 de hoy, y una ruta pública nueva sería, además, una ruta nueva en esta lista. La protección
  // queda igual: ninguna ruta crea administradores; siguen creando maestros solo las tres de hoy
  // (POST /api/admin/maestros, POST /api/admin/maestros/lote y POST /api/auth/registro-maestro), y
  // cualquier otra ruta nueva vuelve a poner la prueba en rojo. printRoutes anida /publicaciones y
  // /mis-comentarios bajo /:claseId, y /:publicacionId, /comentarios y /:comentarioId debajo; el
  // análisis por sangría los reconstruye.
  // CLASES-d ronda 0 (C-2, §D-R0; §D-D3 y V-06 del plan de CLASES-01): se agregan las 2 rutas de
  // archivos bajo /api/clases/:claseId, las dos POST y sin HEAD: POST /archivos (el maestro dueño pide
  // una URL prefirmada de subida y queda una fila pendiente) y POST /archivos/:archivoId/descarga (un
  // miembro de la clase pide la URL de descarga de un archivo confirmado). Ninguna crea cuentas ni
  // cambia roles: solo registran archivos de la clase o firman URLs del almacén. Ninguna es pública:
  // RUTAS_PUBLICAS sigue con exactamente las 10 de hoy, y una ruta pública nueva sería, además, una
  // ruta nueva en esta lista. La protección queda igual: ninguna ruta crea administradores; siguen
  // creando maestros solo las tres de hoy (POST /api/admin/maestros, POST /api/admin/maestros/lote y
  // POST /api/auth/registro-maestro), y cualquier otra ruta nueva vuelve a poner la prueba en rojo.
  // printRoutes anida /archivos bajo /:claseId y /:archivoId/descarga bajo /archivos; el análisis por
  // sangría los reconstruye.
  // CLASES-02a ronda 0 (C-4, §D-2A3, §D-2A5 y V-06 del plan de CLASES-02): se retiran
  // POST /api/clases y PUT /api/clases/:claseId (el maestro ya no crea ni edita clases) y se agregan
  // las 8 rutas de gestión del admin: GET, HEAD y POST de /api/admin/clases; PUT de
  // /api/admin/clases/:claseId; POST de /api/admin/clases/:claseId/maestros; DELETE de
  // /api/admin/clases/:claseId/maestros/:maestroId; GET y HEAD de /api/admin/maestros/candidatos.
  // Ninguna crea cuentas ni cambia roles: crean y editan clases, asignan o retiran maestros que ya
  // existen y buscan maestros activos. Ninguna es pública: RUTAS_PUBLICAS sigue con las 10 de hoy.
  // La protección queda igual: ninguna ruta crea administradores; siguen creando maestros solo las
  // tres de hoy (POST /api/admin/maestros, POST /api/admin/maestros/lote y
  // POST /api/auth/registro-maestro), y cualquier otra ruta nueva vuelve a poner la prueba en rojo.
  // printRoutes anida /candidatos bajo /api/admin/maestros, /:claseId bajo /api/admin/clases y
  // /maestros y /:maestroId debajo; /api/clases deja de tener método propio y sus hijas cuelgan de
  // ese nodo; el análisis por sangría las reconstruye igual.
  // TAREAS-01a ronda 0 (C-2, §D-R0; §D-2, §D-3 y V-06 del plan de TAREAS-01): se agregan las 8
  // rutas de temas y categorías bajo /api/clases/:claseId, más el HEAD de cada GET (10 entradas):
  // GET, HEAD y POST de /temas; PUT y DELETE de /temas/:temaId; PUT de /temas/orden; PUT de
  // /publicaciones/:publicacionId/tema; GET, HEAD y PUT de /categorias. Ninguna crea cuentas ni
  // cambia roles: crean, renombran, ordenan y borran temas, mueven un material de tema y guardan las
  // categorías de una clase de la que el perfil es maestro (o el admin). Ninguna es pública:
  // RUTAS_PUBLICAS sigue con las 10 de hoy. La protección queda igual: ninguna ruta crea
  // administradores; siguen creando maestros solo las tres de hoy (POST /api/admin/maestros,
  // POST /api/admin/maestros/lote y POST /api/auth/registro-maestro), y cualquier otra ruta nueva
  // vuelve a poner la prueba en rojo. printRoutes anida /temas y /categorias bajo /:claseId,
  // /orden y /:temaId bajo /temas, y /tema bajo /publicaciones/:publicacionId; el análisis por
  // sangría los reconstruye.
  // TAREAS-01b ronda 0 complementaria (C-2, §D-R0; §D-4, §D-6 y V-06 del plan de TAREAS-01): se
  // agregan las 5 rutas de tareas bajo /api/clases/:claseId, más el HEAD de cada GET (7 entradas):
  // POST de /tareas; GET, HEAD, PUT y DELETE de /tareas/:tareaId; GET y HEAD de /trabajo. Ninguna
  // crea cuentas ni cambia roles: crean, leen, editan y borran tareas de una clase a la que el perfil
  // pertenece (o de la que es maestro, o el admin) y listan "Trabajo de clase". Ninguna es pública:
  // RUTAS_PUBLICAS sigue con las 10 de hoy. La protección queda igual: ninguna ruta crea
  // administradores; siguen creando maestros solo las tres de hoy (POST /api/admin/maestros,
  // POST /api/admin/maestros/lote y POST /api/auth/registro-maestro), y cualquier otra ruta nueva
  // vuelve a poner la prueba en rojo. printRoutes anida /tareas y /trabajo bajo /:claseId y
  // /:tareaId bajo /tareas; el análisis por sangría los reconstruye.
  // ENTREGAS-01b ronda 0 (C-1, §D-R0; "Autorización" del plan de ENTREGAS-01 y O-1 de la revisión de
  // la Enmienda 1): se agregan exactamente las 8 rutas de entregas bajo
  // /api/clases/:claseId/tareas/:tareaId, más el HEAD de cada GET (11 entradas): GET, HEAD y POST de
  // /entrega; POST de /entrega/anular, /entrega/archivos y /entrega/archivos/:archivoId/descarga; GET y
  // HEAD de /entregas y de /entregas/:alumnoId; POST de /entregas/:alumnoId/archivos/:archivoId/descarga.
  // ?confirmar=entregas va en la consulta del DELETE que ya existe y no suma rutas (Enmienda 2). Ninguna
  // crea cuentas ni cambia roles y ninguna es pública: RUTAS_PUBLICAS sigue con 10. La protección
  // queda igual: ninguna ruta crea administradores; siguen creando maestros solo las tres de hoy, y
  // cualquier otra ruta nueva vuelve a poner la prueba en rojo. printRoutes anida /entrega y /entregas
  // bajo /:tareaId; el análisis por sangría los reconstruye.
  // ENTREGAS-01c ronda 0 (C-1, §D-R0; "Autorización" del plan de ENTREGAS-01 y O-1 de la revisión de la
  // Enmienda 1): se agregan exactamente las 4 rutas del hilo privado, más el HEAD de cada GET (6
  // entradas): GET, HEAD y POST de …/tareas/:tareaId/entrega/comentarios (la alumna) y de
  // …/tareas/:tareaId/entregas/:alumnoId/comentarios (maestros y admin; escribir, solo el maestro, P-01 a).
  // Ninguna crea cuentas ni cambia roles y ninguna es pública. La protección queda igual: cualquier
  // otra ruta nueva vuelve a poner la prueba en rojo.
  // C-1 de CALIFICACIONES-01a (§D-R0, A-5): se agrega exactamente PUT …/tareas/:tareaId/entregas/:alumnoId/calificacion.
  // C-1 de CALIFICACIONES-01b (§D-R0, A-5): se agregan exactamente GET y HEAD de …/gradebook y de …/mis-calificaciones.
  // CLASES-03a, C-1 (§D-R0; §D-3.5 a §D-3.7 y "Autorización"): se agregan exactamente GET y HEAD de
  // …/recursos y de …/recursos/:recursoId, y PUT de …/recursos/:recursoId (5 entradas). Ninguna crea
  // cuentas ni cambia roles y ninguna es pública.
  // CLASES-03b, C-1 (§D-R0; §D-5): se agregan exactamente las 9 entradas de dudas: GET, HEAD y POST de
  // …/dudas; PUT de …/dudas/:dudaId/resuelta; DELETE de …/dudas/:dudaId; GET, HEAD y POST de
  // …/dudas/:dudaId/respuestas; DELETE de …/dudas/:dudaId/respuestas/:respuestaId. Ninguna crea cuentas ni
  // cambia roles y ninguna es pública.
  // C-1 de CALIFICACIONES-02a (§D-R0): se agregan exactamente GET y HEAD de …/calificaciones/exportacion. No crea cuentas ni cambia roles y no es pública.
  // ADMIN-01a, C-1 (§D-R0; §D-2 y "backend/handlers/"): se agregan exactamente POST de
  // /api/admin/clases/:claseId/archivar y de /api/admin/clases/:claseId/restaurar, y GET y HEAD de
  // /api/clases/anteriores (4 entradas). Ninguna crea cuentas ni cambia roles: archivan o restauran
  // una clase que ya existe y listan las archivadas del perfil. Ninguna es pública. La protección
  // queda igual: ninguna ruta crea administradores; siguen creando maestros solo las tres de hoy, y
  // cualquier otra ruta nueva vuelve a poner la prueba en rojo. printRoutes anida /archivar y
  // /restaurar bajo /api/admin/clases/:claseId y /anteriores bajo /api/clases; el análisis por
  // sangría los reconstruye.
  // ADMIN-01b, C-3 (§D-R0; §D-4, §D-5 y "backend/handlers/"): se agregan exactamente GET y HEAD de
  // /api/admin/clases/:claseId/conteo-de-borrado, DELETE de /api/admin/clases/:claseId y POST de
  // /api/admin/clases/:claseId/duplicar (4 entradas). Ninguna crea cuentas ni cambia roles: cuentan
  // y borran una clase archivada, o crean una clase nueva con maestros que ya existen (duplicar crea
  // una clase, no cuentas). Ninguna es pública. La protección queda igual: ninguna ruta crea
  // administradores; siguen creando maestros solo las tres de hoy, y cualquier otra ruta nueva
  // vuelve a poner la prueba en rojo. printRoutes pone DELETE junto al PUT de /:claseId y anida
  // /conteo-de-borrado y /duplicar bajo /api/admin/clases/:claseId.
  // ADMIN-01e, C-6 (§D-R0; §D-7 y §D-8): se agregan exactamente las nueve rutas de usuarios, estado
  // de pago, acceso, resumen y movimientos, más el HEAD de cada GET (13 entradas): GET y HEAD de
  // /api/admin/usuarios y de /api/admin/usuarios/:id; PUT de /api/admin/usuarios/:id/nombre y de
  // /api/admin/usuarios/:id/activo; POST de /api/admin/alumnos; PUT de /api/admin/alumnos/estado-pago
  // y de /api/admin/alumnos/:id/acceso; GET y HEAD de /api/admin/resumen y de
  // /api/admin/movimientos-inscripcion. Todas son solo para el admin y ninguna es pública. Ninguna
  // crea administradores ni cambia roles: la baja y el acceso no tocan rol, y POST /api/admin/alumnos
  // crea estudiantes, no maestros ni admins. La protección queda igual: ninguna ruta crea
  // administradores; siguen creando maestros solo las tres de hoy; crean estudiantes solo
  // POST /api/admin/alumnos y POST /api/auth/registro; y cualquier otra ruta nueva vuelve a poner la
  // prueba en rojo. printRoutes anida /usuarios y /alumnos bajo /api/admin, /:id bajo ellas y
  // /nombre, /activo y /acceso debajo; el análisis por sangría los reconstruye.
  // FORO-01a, C-1 (§E7.5.1; §D-3.1): se agregan exactamente las 26 entradas de las 16 rutas del foro
  // bajo /api/clases/:claseId/foros: 10 GET con su HEAD (la lista, el foro, mi-participacion y sus
  // devoluciones, las participaciones, las réplicas de una participación, los participantes, un
  // participante, sus participaciones y sus devoluciones), 3 POST (el foro, la participación y la
  // réplica), 2 PUT (el foro y la calificación de un participante) y 1 DELETE (el foro). Ninguna crea
  // cuentas ni cambia roles y ninguna es pública. printRoutes anida /foros bajo /api/clases/:claseId;
  // el análisis por sangría los reconstruye.
  // FORO-01b, C-1 bis (§E7.5.2; §D-11): se agrega exactamente DELETE
  // /api/clases/:claseId/foros/:foroId/participaciones/:participacionId (solo el admin borra una
  // participación o una réplica). No crea cuentas ni cambia roles y no es pública.
  // ENVIVO-01b, C-1 (§D-3, rutas 1 a 5): se agregan exactamente las 6 entradas de las sesiones en
  // vivo de una clase: GET y HEAD de /api/clases/:claseId/sesiones-en-vivo; POST de la misma; PUT y
  // DELETE de /api/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId; POST de
  // /api/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId/entrada. Ninguna crea cuentas ni cambia
  // roles y ninguna es pública.
  // ENVIVO-01c, C-5 (§D-3, rutas 6 a 12): se agregan exactamente las 10 entradas de las salas del
  // administrador y «Próximas»: GET, HEAD y POST de /api/admin/salas; GET, HEAD, PUT y DELETE de
  // /api/admin/salas/:salaId; POST de /api/envivo/salas/:salaId/entrada; GET y HEAD de
  // /api/envivo/proximas. Ninguna crea cuentas ni cambia roles y ninguna es pública. printRoutes
  // anida /:salaId bajo /api/admin/salas, y /salas y /proximas bajo /api/envivo; el análisis por
  // sangría los reconstruye.
  // ENVIVO-01d, C-33 (§E-01d.2 y .3, rutas 13, 14, 15 y 17): se agregan exactamente las 6 entradas de
  // las grabaciones: GET y HEAD de /api/clases/:claseId/grabaciones; POST de
  // /api/clases/:claseId/grabaciones/:grabacionId/reproduccion; GET y HEAD de /api/admin/grabaciones;
  // DELETE de /api/admin/grabaciones/:grabacionId. Ninguna crea cuentas ni cambia roles y ninguna es
  // pública.
  // ENVIVO-01e, C-42 (§E-01e.1, rutas 19 a 21): se agregan exactamente las 4 entradas de los
  // vínculos: GET y HEAD de /api/admin/vinculos; PUT y DELETE de
  // /api/admin/clases/:claseId/vinculo. Ninguna crea cuentas ni cambia roles y ninguna es pública.
  // ENVIVO-01ja, C-57 (§E10.6, rutas 22 a 24): se agregan exactamente las 3 entradas de las series: POST de /api/clases/:claseId/series-en-vivo; PUT y DELETE de /api/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId/siguientes. Ninguna crea cuentas ni cambia roles y ninguna es pública.
  it("bajo /api solo existen las rutas de AUTH-01, AUTH-02a, AUTH-03a, AUTH-03b, AUTH-03c, CLASES-a, CLASES-b, CLASES-c, CLASES-d, CLASES-02a, TAREAS-01a, TAREAS-01b, ENTREGAS-01b, ENTREGAS-01c, CALIFICACIONES-01a, CALIFICACIONES-01b, CLASES-03a, CLASES-03b, CALIFICACIONES-02a, ADMIN-01a, ADMIN-01b, ADMIN-01e, FORO-01a, FORO-01b, ENVIVO-01b, ENVIVO-01c, ENVIVO-01d, ENVIVO-01e y ENVIVO-01ja: ninguna crea admins; solo /admin/maestros, /admin/maestros/lote y /auth/registro-maestro crean maestros", () => {
    const arbol = obtenerApp().printRoutes({ commonPrefix: false })
    const rutas = new Set<string>()
    const noReconocidas: string[] = []
    const porNivel: string[] = []
    for (const linea of arbol.split("\n")) {
      if (linea.trim() === "") continue
      const coincidencia = /^((?:│ {3}| {4})*)(?:├── |└── )(\S+) \(([^)]+)\)$/.exec(linea)
      if (!coincidencia) {
        noReconocidas.push(linea)
        continue
      }
      const [, sangria, segmento, metodos] = coincidencia
      const nivel = (sangria ?? "").length / 4
      const padre = nivel === 0 ? "" : porNivel[nivel - 1]
      if (padre === undefined) {
        noReconocidas.push(linea)
        continue
      }
      const url = `${padre}${segmento ?? ""}`
      porNivel[nivel] = url
      porNivel.length = nivel + 1
      if (!url.startsWith("/api")) continue
      for (const metodo of (metodos ?? "").split(", ")) rutas.add(`${metodo} ${url}`)
    }
    expect(noReconocidas, "líneas del árbol de rutas que no se pudieron analizar").toEqual([])
    expect([...rutas].sort()).toEqual([
      "DELETE /api/admin/clases/:claseId",
      "DELETE /api/admin/clases/:claseId/maestros/:maestroId",
      "DELETE /api/admin/clases/:claseId/vinculo",
      "DELETE /api/admin/grabaciones/:grabacionId",
      "DELETE /api/admin/salas/:salaId",
      "DELETE /api/clases/:claseId/alumnos/:alumnoId",
      "DELETE /api/clases/:claseId/dudas/:dudaId",
      "DELETE /api/clases/:claseId/dudas/:dudaId/respuestas/:respuestaId",
      "DELETE /api/clases/:claseId/foros/:foroId",
      "DELETE /api/clases/:claseId/foros/:foroId/participaciones/:participacionId",
      "DELETE /api/clases/:claseId/mis-comentarios/:comentarioId",
      "DELETE /api/clases/:claseId/publicaciones/:publicacionId",
      "DELETE /api/clases/:claseId/publicaciones/:publicacionId/comentarios/:comentarioId",
      "DELETE /api/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId",
      "DELETE /api/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId/siguientes",
      "DELETE /api/clases/:claseId/tareas/:tareaId",
      "DELETE /api/clases/:claseId/temas/:temaId",
      "GET /api/admin/clases",
      "GET /api/admin/clases/:claseId/conteo-de-borrado",
      "GET /api/admin/enlaces-registro",
      "GET /api/admin/enlaces-registro/:id/registrados",
      "GET /api/admin/grabaciones",
      "GET /api/admin/maestros/candidatos",
      "GET /api/admin/movimientos-inscripcion",
      "GET /api/admin/resumen",
      "GET /api/admin/salas",
      "GET /api/admin/salas/:salaId",
      "GET /api/admin/usuarios",
      "GET /api/admin/usuarios/:id",
      "GET /api/admin/vinculos",
      "GET /api/clases/:claseId",
      "GET /api/clases/:claseId/alumnos",
      "GET /api/clases/:claseId/alumnos/candidatos",
      "GET /api/clases/:claseId/calificaciones/exportacion",
      "GET /api/clases/:claseId/categorias",
      "GET /api/clases/:claseId/codigo",
      "GET /api/clases/:claseId/dudas",
      "GET /api/clases/:claseId/dudas/:dudaId/respuestas",
      "GET /api/clases/:claseId/foros",
      "GET /api/clases/:claseId/foros/:foroId",
      "GET /api/clases/:claseId/foros/:foroId/mi-participacion",
      "GET /api/clases/:claseId/foros/:foroId/mi-participacion/devoluciones",
      "GET /api/clases/:claseId/foros/:foroId/participaciones",
      "GET /api/clases/:claseId/foros/:foroId/participaciones/:participacionId/replicas",
      "GET /api/clases/:claseId/foros/:foroId/participantes",
      "GET /api/clases/:claseId/foros/:foroId/participantes/:alumnoId",
      "GET /api/clases/:claseId/foros/:foroId/participantes/:alumnoId/devoluciones",
      "GET /api/clases/:claseId/foros/:foroId/participantes/:alumnoId/participaciones",
      "GET /api/clases/:claseId/grabaciones",
      "GET /api/clases/:claseId/gradebook",
      "GET /api/clases/:claseId/mis-calificaciones",
      "GET /api/clases/:claseId/personas",
      "GET /api/clases/:claseId/publicaciones",
      "GET /api/clases/:claseId/publicaciones/:publicacionId/comentarios",
      "GET /api/clases/:claseId/recursos",
      "GET /api/clases/:claseId/recursos/:recursoId",
      "GET /api/clases/:claseId/sesiones-en-vivo",
      "GET /api/clases/:claseId/tareas/:tareaId",
      "GET /api/clases/:claseId/tareas/:tareaId/entrega",
      "GET /api/clases/:claseId/tareas/:tareaId/entrega/comentarios",
      "GET /api/clases/:claseId/tareas/:tareaId/entregas",
      "GET /api/clases/:claseId/tareas/:tareaId/entregas/:alumnoId",
      "GET /api/clases/:claseId/tareas/:tareaId/entregas/:alumnoId/comentarios",
      "GET /api/clases/:claseId/temas",
      "GET /api/clases/:claseId/trabajo",
      "GET /api/clases/anteriores",
      "GET /api/clases/impartidas",
      "GET /api/clases/inscritas",
      "GET /api/envivo/proximas",
      "GET /api/me",
      "GET /api/salud",
      "HEAD /api/admin/clases",
      "HEAD /api/admin/clases/:claseId/conteo-de-borrado",
      "HEAD /api/admin/enlaces-registro",
      "HEAD /api/admin/enlaces-registro/:id/registrados",
      "HEAD /api/admin/grabaciones",
      "HEAD /api/admin/maestros/candidatos",
      "HEAD /api/admin/movimientos-inscripcion",
      "HEAD /api/admin/resumen",
      "HEAD /api/admin/salas",
      "HEAD /api/admin/salas/:salaId",
      "HEAD /api/admin/usuarios",
      "HEAD /api/admin/usuarios/:id",
      "HEAD /api/admin/vinculos",
      "HEAD /api/clases/:claseId",
      "HEAD /api/clases/:claseId/alumnos",
      "HEAD /api/clases/:claseId/alumnos/candidatos",
      "HEAD /api/clases/:claseId/calificaciones/exportacion",
      "HEAD /api/clases/:claseId/categorias",
      "HEAD /api/clases/:claseId/codigo",
      "HEAD /api/clases/:claseId/dudas",
      "HEAD /api/clases/:claseId/dudas/:dudaId/respuestas",
      "HEAD /api/clases/:claseId/foros",
      "HEAD /api/clases/:claseId/foros/:foroId",
      "HEAD /api/clases/:claseId/foros/:foroId/mi-participacion",
      "HEAD /api/clases/:claseId/foros/:foroId/mi-participacion/devoluciones",
      "HEAD /api/clases/:claseId/foros/:foroId/participaciones",
      "HEAD /api/clases/:claseId/foros/:foroId/participaciones/:participacionId/replicas",
      "HEAD /api/clases/:claseId/foros/:foroId/participantes",
      "HEAD /api/clases/:claseId/foros/:foroId/participantes/:alumnoId",
      "HEAD /api/clases/:claseId/foros/:foroId/participantes/:alumnoId/devoluciones",
      "HEAD /api/clases/:claseId/foros/:foroId/participantes/:alumnoId/participaciones",
      "HEAD /api/clases/:claseId/grabaciones",
      "HEAD /api/clases/:claseId/gradebook",
      "HEAD /api/clases/:claseId/mis-calificaciones",
      "HEAD /api/clases/:claseId/personas",
      "HEAD /api/clases/:claseId/publicaciones",
      "HEAD /api/clases/:claseId/publicaciones/:publicacionId/comentarios",
      "HEAD /api/clases/:claseId/recursos",
      "HEAD /api/clases/:claseId/recursos/:recursoId",
      "HEAD /api/clases/:claseId/sesiones-en-vivo",
      "HEAD /api/clases/:claseId/tareas/:tareaId",
      "HEAD /api/clases/:claseId/tareas/:tareaId/entrega",
      "HEAD /api/clases/:claseId/tareas/:tareaId/entrega/comentarios",
      "HEAD /api/clases/:claseId/tareas/:tareaId/entregas",
      "HEAD /api/clases/:claseId/tareas/:tareaId/entregas/:alumnoId",
      "HEAD /api/clases/:claseId/tareas/:tareaId/entregas/:alumnoId/comentarios",
      "HEAD /api/clases/:claseId/temas",
      "HEAD /api/clases/:claseId/trabajo",
      "HEAD /api/clases/anteriores",
      "HEAD /api/clases/impartidas",
      "HEAD /api/clases/inscritas",
      "HEAD /api/envivo/proximas",
      "HEAD /api/me",
      "HEAD /api/salud",
      "POST /api/admin/alumnos",
      "POST /api/admin/clases",
      "POST /api/admin/clases/:claseId/archivar",
      "POST /api/admin/clases/:claseId/duplicar",
      "POST /api/admin/clases/:claseId/maestros",
      "POST /api/admin/clases/:claseId/restaurar",
      "POST /api/admin/enlaces-registro",
      "POST /api/admin/enlaces-registro/:id/revocar",
      "POST /api/admin/maestros",
      "POST /api/admin/maestros/lote",
      "POST /api/admin/salas",
      "POST /api/admin/usuarios/:id/restablecer-contrasena",
      "POST /api/admin/usuarios/buscar",
      "POST /api/auth/cambiar-contrasena",
      "POST /api/auth/establecer-contrasena",
      "POST /api/auth/invitacion",
      "POST /api/auth/login",
      "POST /api/auth/logout",
      "POST /api/auth/recuperar",
      "POST /api/auth/refrescar",
      "POST /api/auth/registro",
      "POST /api/auth/registro-maestro",
      "POST /api/auth/restablecer",
      "POST /api/clases/:claseId/alumnos",
      "POST /api/clases/:claseId/archivos",
      "POST /api/clases/:claseId/archivos/:archivoId/descarga",
      "POST /api/clases/:claseId/codigo",
      "POST /api/clases/:claseId/dudas",
      "POST /api/clases/:claseId/dudas/:dudaId/respuestas",
      "POST /api/clases/:claseId/foros",
      "POST /api/clases/:claseId/foros/:foroId/participaciones",
      "POST /api/clases/:claseId/foros/:foroId/participaciones/:participacionId/replicas",
      "POST /api/clases/:claseId/grabaciones/:grabacionId/reproduccion",
      "POST /api/clases/:claseId/publicaciones",
      "POST /api/clases/:claseId/publicaciones/:publicacionId/comentarios",
      "POST /api/clases/:claseId/series-en-vivo",
      "POST /api/clases/:claseId/sesiones-en-vivo",
      "POST /api/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId/entrada",
      "POST /api/clases/:claseId/tareas",
      "POST /api/clases/:claseId/tareas/:tareaId/entrega",
      "POST /api/clases/:claseId/tareas/:tareaId/entrega/anular",
      "POST /api/clases/:claseId/tareas/:tareaId/entrega/archivos",
      "POST /api/clases/:claseId/tareas/:tareaId/entrega/archivos/:archivoId/descarga",
      "POST /api/clases/:claseId/tareas/:tareaId/entrega/comentarios",
      "POST /api/clases/:claseId/tareas/:tareaId/entregas/:alumnoId/archivos/:archivoId/descarga",
      "POST /api/clases/:claseId/tareas/:tareaId/entregas/:alumnoId/comentarios",
      "POST /api/clases/:claseId/temas",
      "POST /api/clases/unirse",
      "POST /api/envivo/salas/:salaId/entrada",
      "PUT /api/admin/alumnos/:id/acceso",
      "PUT /api/admin/alumnos/estado-pago",
      "PUT /api/admin/clases/:claseId",
      "PUT /api/admin/clases/:claseId/vinculo",
      "PUT /api/admin/salas/:salaId",
      "PUT /api/admin/usuarios/:id/activo",
      "PUT /api/admin/usuarios/:id/correo",
      "PUT /api/admin/usuarios/:id/nombre",
      "PUT /api/clases/:claseId/categorias",
      "PUT /api/clases/:claseId/dudas/:dudaId/resuelta",
      "PUT /api/clases/:claseId/foros/:foroId",
      "PUT /api/clases/:claseId/foros/:foroId/participantes/:alumnoId/calificacion",
      "PUT /api/clases/:claseId/publicaciones/:publicacionId/tema",
      "PUT /api/clases/:claseId/recursos/:recursoId",
      "PUT /api/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId",
      "PUT /api/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId/siguientes",
      "PUT /api/clases/:claseId/tareas/:tareaId",
      "PUT /api/clases/:claseId/tareas/:tareaId/entregas/:alumnoId/calificacion",
      "PUT /api/clases/:claseId/temas/:temaId",
      "PUT /api/clases/:claseId/temas/orden",
    ])
  })

  it("POST /api/admin/maestros exige admin: sin token 401; estudiante y maestro 403 sin crear nada", async () => {
    const estudiante = await crearUsuarioDePrueba(ids)
    const maestro = await crearUsuarioDePrueba(ids, { rol: "maestro" })
    const correoIntento = `fe01-${randomUUID()}@pruebas.local`
    const invitar = (token?: string) =>
      obtenerApp().inject({
        method: "POST",
        url: "/api/admin/maestros",
        headers: token === undefined ? {} : { authorization: `Bearer ${token}` },
        payload: { nombre: "Intento FE-01", email: correoIntento },
      })

    const sinToken = await invitar()
    expect(sinToken.statusCode).toBe(401)
    for (const usuario of [estudiante, maestro]) {
      const respuesta = await invitar(await firmarTokenDePrueba({ usuarioId: usuario.id }))
      expect(respuesta.statusCode).toBe(403)
      expect(codigoDe(respuesta)).toBe("ROL_NO_PERMITIDO")
    }
    expect(await obtenerDb().usuario.count({ where: { email: correoIntento } })).toBe(0)
  })

  it("ninguna ruta nueva crea un administrador: invitar con rol admin en el cuerpo crea un maestro y sigue habiendo un solo admin", async () => {
    const admin = await obtenerDb().usuario.findFirst({
      where: { rol: "admin" },
      select: { id: true },
    })
    expect(admin, "la base desechable debe tener el admin que crea seed:admin").not.toBeNull()
    if (!admin) throw new Error("Precondición: falta el admin de la base desechable")
    const correoInvitado = `fe01-${randomUUID()}@pruebas.local`
    const respuesta = await obtenerApp().inject({
      method: "POST",
      url: "/api/admin/maestros",
      headers: { authorization: `Bearer ${await firmarTokenDePrueba({ usuarioId: admin.id })}` },
      payload: { nombre: "Invitado FE-01", email: correoInvitado, rol: "admin" },
    })
    const creado = await obtenerDb().usuario.findUnique({
      where: { email: correoInvitado },
      select: { id: true, rol: true },
    })
    if (creado) ids.push(creado.id)
    expect(respuesta.statusCode).toBe(201)
    expect(creado?.rol).toBe("maestro")
    expect(await obtenerDb().usuario.count({ where: { rol: "admin" } })).toBe(1)
  })
})

describe("ataque: guarda estructural de rutas (M-09)", () => {
  it("una ruta /api con authenticate pero sin el resto de la cadena debe impedir el arranque", async () => {
    const usuario = await crearUsuarioDePrueba(ids, { accesoRestringido: true, activo: false })
    const token = await firmarTokenDePrueba({ usuarioId: usuario.id })

    const suelta = Fastify({ logger: false })
    await suelta.register(manejoDeErrores)
    registrarMiddleware(suelta)
    let arranco = true
    try {
      await suelta.register(
        async (hijo) => {
          hijo.get("/parcial", { preHandler: [authenticate] }, async () => ({ datos: "privados" }))
        },
        { prefix: "/api/prueba" },
      )
      await suelta.ready()
    } catch {
      arranco = false
    }
    const alcanzada = arranco
      ? (
          await suelta.inject({
            method: "GET",
            url: "/api/prueba/parcial",
            headers: { authorization: `Bearer ${token}` },
          })
        ).statusCode
      : "no aplica"
    await suelta.close()

    // Con la cadena completa, un usuario inactivo y restringido recibiría 401; aquí llega al handler.
    expect({ arranco, alcanzada }).toEqual({ arranco: false, alcanzada: "no aplica" })
  })

  it("una ruta paramétrica que atrapa /api/* sin protegido() debe impedir el arranque", async () => {
    const suelta = Fastify({ logger: false })
    await suelta.register(manejoDeErrores)
    registrarMiddleware(suelta)
    let arranco = true
    try {
      await suelta.register(async (hijo) => {
        hijo.get("/:seccion/secreto", async () => ({ datos: "privados" }))
      })
      await suelta.ready()
    } catch {
      arranco = false
    }
    const alcanzada = arranco
      ? (await suelta.inject({ method: "GET", url: "/api/secreto" })).statusCode
      : "no aplica"
    await suelta.close()

    expect({ arranco, alcanzada }).toEqual({ arranco: false, alcanzada: "no aplica" })
  })
})
