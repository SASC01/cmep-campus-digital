import { pino } from "pino"

import { inicializarAuth } from "./adapters/auth/index.js"
import { cerrarConexion, inicializarDb } from "./adapters/db/index.js"
import {
  crearFuenteDelVideo,
  crearProveedorDeAula,
  crearProveedorDeGrabaciones,
} from "./adapters/live/index.js"
import { crearNotifier } from "./adapters/notifier/index.js"
import { detenerCola, iniciarCola } from "./adapters/queue/index.js"
import { crearAlmacenDeObjetos } from "./adapters/storage/index.js"
import { opcionesDeAlmacen } from "./config/almacen.js"
import { opcionesDeAuth } from "./config/auth.js"
import { opcionesDeCola } from "./config/cola.js"
import { cargarEnvCorreo, opcionesDeCorreo } from "./config/correo.js"
import { cargarEnv } from "./config/env.js"
import { opcionesDeEnVivo } from "./config/envivo.js"
import { opcionesDeLogger } from "./config/logger.js"
import { programarSondeoDeGrabaciones, registrarConsumidoresDeEnVivo } from "./workers/envivo.js"
import { registrarConsumidores } from "./workers/index.js"
import { registrarConsumidoresDeObjetos } from "./workers/objetos.js"

const env = cargarEnv()
const envCorreo = cargarEnvCorreo(env.NODE_ENV)
const log = pino(opcionesDeLogger(env))

inicializarDb({ connectionString: env.DATABASE_URL })
await inicializarAuth(opcionesDeAuth(env))

const opciones = opcionesDeCorreo(env.NODE_ENV, envCorreo)
const notifier = crearNotifier(opciones, { log, nodeEnv: env.NODE_ENV })

await iniciarCola({ ...opcionesDeCola(env, "worker"), log })
await registrarConsumidores({
  notifier,
  urlPublicaFrontend: opciones.urlPublicaFrontend,
  reloj: () => new Date(),
  log,
})

// ADMIN-01b (§D-6): sin STORAGE_* (fuera de production) no hay almacén y los trabajos de objetos
// fallan con un error controlado hasta su cola de fallidos.
const opcionesDelAlmacen = opcionesDeAlmacen(env)
await registrarConsumidoresDeObjetos({
  almacenDeObjetos: opcionesDelAlmacen === null ? null : crearAlmacenDeObjetos(opcionesDelAlmacen),
  log,
})

// ENVIVO-01d (§E-01d.1): el sondeo de grabaciones, cada 10 minutos, con la cuenta del proveedor
// (sin ella, cada página responde 503 y queda un aviso; sin sesiones abiertas no hay páginas). La
// fuente del MP4 es la de omisión, «no disponible» (DH-27 a). ENVIVO-01d2b (DH-29 a): en la misma
// corrida, el cierre de aulas con el proveedor del aula de la API (sin la cuenta, cada aula responde
// 503 y no se cierra nada).
await registrarConsumidoresDeEnVivo({
  proveedor: crearProveedorDeGrabaciones(opcionesDeEnVivo(env), {
    soloHttps: env.NODE_ENV === "production",
  }),
  fuenteDelVideo: crearFuenteDelVideo(),
  reloj: () => new Date(),
  log,
  proveedorDeAula: crearProveedorDeAula(opcionesDeEnVivo(env)),
})
await programarSondeoDeGrabaciones()

const detener = (senal: NodeJS.Signals): void => {
  log.info({ senal }, "Deteniendo el worker")
  detenerCola()
    .then(() => cerrarConexion())
    .then(
      () => process.exit(0),
      (error: unknown) => {
        log.error({ err: error }, "El worker no se detuvo limpiamente")
        process.exit(1)
      },
    )
}

process.once("SIGINT", detener)
process.once("SIGTERM", detener)

log.info({ evento: "worker_listo", canalCorreo: opciones.canal }, "Worker listo")
