import cookie from "@fastify/cookie"
import Fastify, { LogController, type FastifyInstance } from "fastify"

import { inicializarAuth } from "./adapters/auth/index.js"
import { cerrarConexion, inicializarDb } from "./adapters/db/index.js"
import { crearProveedorDeAula, crearProveedorDeGrabaciones } from "./adapters/live/index.js"
import { detenerCola, iniciarCola } from "./adapters/queue/index.js"
import { crearAlmacen } from "./adapters/storage/index.js"
import { opcionesDeAlmacen } from "./config/almacen.js"
import { opcionesDeAuth } from "./config/auth.js"
import { opcionesDeCola } from "./config/cola.js"
import type { Env } from "./config/env.js"
import {
  avisoDeSalidaDelAula,
  CUPO_POR_SALA_POR_OMISION,
  opcionesDeEnVivo,
  urlDeSalidaDelAula,
} from "./config/envivo.js"
import { opcionesDeLogger } from "./config/logger.js"
import type { Almacen } from "./core/archivos/almacen.js"
import { adminHandler } from "./handlers/admin.js"
import { archivosHandler } from "./handlers/archivos.js"
import { authHandler } from "./handlers/auth/index.js"
import { calificacionesHandler } from "./handlers/calificaciones.js"
import { cuentasHandler } from "./handlers/auth/cuentas.js"
import { registroMaestroHandler } from "./handlers/auth/registro-maestro.js"
import { alumnosHandler } from "./handlers/clases/alumnos.js"
import { clasesHandler } from "./handlers/clases/clases.js"
import { gestionDeClasesHandler } from "./handlers/clases/gestion.js"
import { dudasHandler } from "./handlers/clases/dudas.js"
import { muroHandler } from "./handlers/clases/muro.js"
import { recursosHandler } from "./handlers/clases/recursos.js"
import { grabacionesHandler, type OpcionesDeGrabaciones } from "./handlers/envivo/grabaciones.js"
import { salasEnVivoHandler } from "./handlers/envivo/salas.js"
import { vinculosHandler } from "./handlers/envivo/vinculos.js"
import { sesionesEnVivoHandler, type OpcionesDeEnVivo } from "./handlers/envivo/sesiones.js"
import { erroresDeEnrutamiento, manejoDeErrores } from "./handlers/errores.js"
import { forosHandler } from "./handlers/foros.js"
import { saludHandler } from "./handlers/salud.js"
import { categoriasHandler } from "./handlers/tareas/categorias.js"
import { entregasHandler } from "./handlers/tareas/entregas.js"
import { hiloPrivadoHandler } from "./handlers/tareas/hilo-privado.js"
import { tareasHandler } from "./handlers/tareas/tareas.js"
import { temasHandler } from "./handlers/tareas/temas.js"
import { usuariosHandler } from "./handlers/usuarios.js"
import { registrarMiddleware } from "./middleware/index.js"

const almacenDeLaConfiguracion = (env: Env): Almacen | null => {
  const opciones = opcionesDeAlmacen(env)
  return opciones === null ? null : crearAlmacen(opciones)
}

// ENVIVO-01b (§E3.1): sin la cuenta del proveedor (BBB_*), el proveedor responde 503 en cada operación
// y el tope del cupo es el de omisión, que no llega a importar. ENVIVO-01d2a (DH-58 a): la URL de
// salida del aula sale de URL_PUBLICA_FRONTEND (null sin ella: no se manda logoutURL).
const envivoDeLaConfiguracion = (env: Env): OpcionesDeEnVivo => {
  const opciones = opcionesDeEnVivo(env)
  return {
    proveedor: crearProveedorDeAula(opciones),
    cupoPorSala: opciones?.cupoPorSala ?? CUPO_POR_SALA_POR_OMISION,
    urlDeSalida: urlDeSalidaDelAula(env),
  }
}

// ENVIVO-01d (§E-01d.2): las grabaciones, con la misma cuenta del proveedor; en production, la URL
// del reproductor debe ser https.
const grabacionesDeLaConfiguracion = (env: Env): OpcionesDeGrabaciones => {
  const soloHttps = env.NODE_ENV === "production"
  return {
    proveedor: crearProveedorDeGrabaciones(opcionesDeEnVivo(env), { soloHttps }),
    soloHttps,
  }
}

// Construye la aplicación sin escuchar: server.ts llama a listen y las pruebas usan inject.
// `almacen`: si no llega, se construye con STORAGE_* o queda en null (subir y descargar responden
// 503). Las pruebas pasan un doble en memoria, o null para probar la ausencia.
// `envivo` (ENVIVO-01b): el proveedor del aula y el cupo; si no llega, se arma con BBB_*. Las pruebas
// pasan el doble en memoria.
// `grabaciones` (ENVIVO-01d): el proveedor de las grabaciones; si no llega, se arma con BBB_*. Las
// pruebas pasan su doble en memoria.
export const construirApp = async ({
  env,
  almacen,
  envivo,
  grabaciones,
}: {
  env: Env
  almacen?: Almacen | null
  envivo?: OpcionesDeEnVivo
  grabaciones?: OpcionesDeGrabaciones
}): Promise<FastifyInstance> => {
  inicializarDb({ connectionString: env.DATABASE_URL })
  const almacenDeLaApp = almacen === undefined ? almacenDeLaConfiguracion(env) : almacen
  const envivoDeLaApp = envivo ?? envivoDeLaConfiguracion(env)
  const grabacionesDeLaApp = grabaciones ?? grabacionesDeLaConfiguracion(env)
  await inicializarAuth(opcionesDeAuth(env))

  const app = Fastify({
    logger: opcionesDeLogger(env),
    // Sustituye a la opción de nivel superior requestIdLogLabel, deprecada en Fastify 5 (FSTDEP024).
    logController: new LogController({ requestIdLogLabel: "requestId" }),
    // T-05: FST_ERR_BAD_URL y FST_ERR_MAX_PARAM_LENGTH los lanza find-my-way antes de manejoDeErrores
    // (un :id demasiado largo o con codificación rota); sin esto, Fastify responde con su formato
    // por defecto y repite la URL recibida.
    frameworkErrors: erroresDeEnrutamiento,
  })

  // DEC-16, N-06: justo después de crear app (ya existe app.log) y antes de manejoDeErrores o de
  // registrar cualquier handler. La API no supervisa ni programa (N-03: si la base no responde,
  // start() falla y construirApp lanza; la API no arranca).
  await iniciarCola({ ...opcionesDeCola(env, "api"), log: app.log })

  // ENVIVO-01d2a (M-06): fuera de production, con la cuenta del proveedor y sin URL_PUBLICA_FRONTEND,
  // la API arranca sin logoutURL y lo dice una vez, sin la URL ni datos de la cuenta. En production
  // no se llega aquí: env.ts no deja arrancar sin la URL.
  const avisoDeSalida = avisoDeSalidaDelAula(env)
  if (avisoDeSalida !== null) app.log.warn({ evento: "salida_del_aula_desactivada" }, avisoDeSalida)

  await app.register(manejoDeErrores)
  // Sin secret: la cookie de refresco no se firma; su valor solo se compara por hash en la base.
  await app.register(cookie)
  // Antes de cualquier handler: decora la petición y activa la guarda onRoute (DEC-16).
  registrarMiddleware(app)

  await app.register(saludHandler, { prefix: "/api" })
  await app.register(authHandler, { prefix: "/api/auth", env })
  await app.register(cuentasHandler, { prefix: "/api/auth" })
  await app.register(registroMaestroHandler, { prefix: "/api/auth", env })
  await app.register(usuariosHandler, { prefix: "/api" })
  await app.register(clasesHandler, { prefix: "/api" })
  await app.register(gestionDeClasesHandler, { prefix: "/api" })
  await app.register(alumnosHandler, { prefix: "/api" })
  await app.register(muroHandler, { prefix: "/api", almacen: almacenDeLaApp })
  await app.register(recursosHandler, { prefix: "/api", almacen: almacenDeLaApp })
  await app.register(dudasHandler, { prefix: "/api" })
  await app.register(archivosHandler, { prefix: "/api", almacen: almacenDeLaApp })
  await app.register(temasHandler, { prefix: "/api" })
  await app.register(categoriasHandler, { prefix: "/api" })
  await app.register(tareasHandler, { prefix: "/api", almacen: almacenDeLaApp })
  await app.register(entregasHandler, { prefix: "/api", almacen: almacenDeLaApp })
  await app.register(hiloPrivadoHandler, { prefix: "/api" })
  await app.register(calificacionesHandler, { prefix: "/api", almacen: almacenDeLaApp })
  await app.register(forosHandler, { prefix: "/api", almacen: almacenDeLaApp })
  await app.register(sesionesEnVivoHandler, { prefix: "/api", ...envivoDeLaApp })
  await app.register(salasEnVivoHandler, { prefix: "/api", ...envivoDeLaApp })
  await app.register(grabacionesHandler, {
    prefix: "/api",
    ...grabacionesDeLaApp,
    almacen: almacenDeLaApp,
  })
  await app.register(vinculosHandler, { prefix: "/api" })
  await app.register(adminHandler, {
    prefix: "/api/admin",
    limiteDiarioInvitaciones: env.INVITACIONES_LIMITE_DIARIO,
  })

  app.addHook("onClose", async () => {
    await detenerCola()
    await cerrarConexion()
  })

  return app
}
