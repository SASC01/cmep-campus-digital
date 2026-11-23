import { randomBytes } from "node:crypto"

import { errorApiSchema } from "@campus/shared"
import type { FastifyInstance, InjectOptions, LightMyRequestResponse } from "fastify"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { construirApp } from "../src/app.js"
import { cargarEnv } from "../src/config/env.js"
import { COLA_CLASE_POR_COMENZAR } from "../src/core/eventos/envivo.js"
import { crearAlmacenEnMemoria } from "./almacen-en-memoria.js"
import { crearUsuarioDePrueba, firmarTokenDePrueba, type UsuarioDePrueba } from "./ayudas-auth.js"
import { crearClaseDePrueba, inscribirDePrueba, tokenDelAdminDePrueba } from "./ayudas-clases.js"
import {
  crearProveedorDeAulaEnMemoria,
  type ProveedorDeAulaEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// Ayudas de las pruebas de ENVIVO-01b (sesiones en vivo de una clase y entrada al aula). Como
// ayudas-clases.ts, usan obtenerDb() solo para preparar y leer datos. Las sesiones caen en cascada
// con su clase; creado_por es RESTRICT (R-11), así que la limpieza borra las clases antes que los
// usuarios (borrarMovimientosYClasesDePrueba y después borrarUsuariosDePrueba). Ninguna prueba llama
// al proveedor: la app recibe el doble en memoria.

export const MINUTO_MS = 60_000
export const HORA_MS = 60 * MINUTO_MS
export const CUPO_DE_PRUEBA = 50

export interface AppDeEnVivo {
  app: FastifyInstance
  doble: ProveedorDeAulaEnMemoria
}

export const construirAppDeEnVivo = async (
  doble: ProveedorDeAulaEnMemoria = crearProveedorDeAulaEnMemoria(),
): Promise<AppDeEnVivo> => {
  const app = await construirApp({
    env: cargarEnv(),
    almacen: crearAlmacenEnMemoria(),
    envivo: { proveedor: doble.proveedor, cupoPorSala: CUPO_DE_PRUEBA },
  })
  await app.ready()
  return { app, doble }
}

export interface EscenarioDeEnVivo {
  claseId: string
  claseAjenaId: string
  maestro: UsuarioDePrueba
  alumno: UsuarioDePrueba
  tokenMaestro: string
  tokenAlumno: string
  tokenAdmin: string
  tokenMaestroAjeno: string
  tokenAlumnoAjeno: string
  tokenAlumnoRestringido: string
  tokenMaestroConCambio: string
}

// Una clase con su maestro, un segundo maestro con el cambio de contraseña pendiente, un alumno
// inscrito y un alumno inscrito con acceso restringido; y otra clase con su maestro y su alumno.
export const crearEscenarioDeEnVivo = async (
  idsUsuarios: string[],
  idsClases: string[],
): Promise<EscenarioDeEnVivo> => {
  const maestro = await crearUsuarioDePrueba(idsUsuarios, {
    rol: "maestro",
    nombre: "Maestra En Vivo",
  })
  const maestroConCambio = await crearUsuarioDePrueba(idsUsuarios, {
    rol: "maestro",
    nombre: "Maestro Con Cambio",
    debeCambiarContrasena: true,
  })
  const alumno = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Alumna En Vivo" })
  const restringido = await crearUsuarioDePrueba(idsUsuarios, {
    nombre: "Alumno Restringido",
    accesoRestringido: true,
    motivoRestriccion: "Prueba",
  })
  const maestroAjeno = await crearUsuarioDePrueba(idsUsuarios, {
    rol: "maestro",
    nombre: "Maestro Ajeno",
  })
  const alumnoAjeno = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Alumno Ajeno" })
  const clase = await crearClaseDePrueba(idsClases, {
    maestroId: maestro.id,
    maestroIds: [maestro.id, maestroConCambio.id],
  })
  const ajena = await crearClaseDePrueba(idsClases, { maestroId: maestroAjeno.id })
  await inscribirDePrueba(clase.id, alumno.id)
  await inscribirDePrueba(clase.id, restringido.id)
  await inscribirDePrueba(ajena.id, alumnoAjeno.id)
  return {
    claseId: clase.id,
    claseAjenaId: ajena.id,
    maestro,
    alumno,
    tokenMaestro: await firmarTokenDePrueba({ usuarioId: maestro.id }),
    tokenAlumno: await firmarTokenDePrueba({ usuarioId: alumno.id }),
    tokenAdmin: await tokenDelAdminDePrueba(),
    tokenMaestroAjeno: await firmarTokenDePrueba({ usuarioId: maestroAjeno.id }),
    tokenAlumnoAjeno: await firmarTokenDePrueba({ usuarioId: alumnoAjeno.id }),
    tokenAlumnoRestringido: await firmarTokenDePrueba({ usuarioId: restringido.id }),
    tokenMaestroConCambio: await firmarTokenDePrueba({ usuarioId: maestroConCambio.id }),
  }
}

export interface OpcionesSesionDePrueba {
  claseId: string
  creadoPor: string
  titulo?: string
  inicio?: Date
  duracionMinutos?: number
  abiertaEn?: Date | null
  trabajoId?: string | null
  version?: number
}

// Una sesión sembrada directo en la base (sin trabajo en la cola, salvo que la prueba lo pida).
export const crearSesionDePrueba = async ({
  claseId,
  creadoPor,
  titulo = "Clase en vivo de prueba",
  inicio = new Date(Date.now() + 2 * HORA_MS),
  duracionMinutos = 60,
  abiertaEn = null,
  trabajoId = null,
  version = 0,
}: OpcionesSesionDePrueba): Promise<{ id: string; meetingId: string }> => {
  const meetingId = randomBytes(16).toString("base64url")
  const { id } = await obtenerDb().sesionEnVivo.create({
    data: {
      claseId,
      creadoPor,
      titulo,
      inicio,
      duracionMinutos,
      terminaEn: new Date(inicio.getTime() + duracionMinutos * MINUTO_MS),
      meetingId,
      abiertaEn,
      trabajoId,
      version,
    },
    select: { id: true },
  })
  return { id, meetingId }
}

export const leerSesionDb = (id: string) => obtenerDb().sesionEnVivo.findUnique({ where: { id } })

export const contarSesiones = (claseId: string): Promise<number> =>
  obtenerDb().sesionEnVivo.count({ where: { claseId } })

export interface TrabajoDeSesion {
  id: string
  state: string
  start_after: Date
  datos: Record<string, unknown>
}

export const trabajosDeSesion = (sesionEnVivoId: string) =>
  obtenerDb().$queryRaw<TrabajoDeSesion[]>`
    SELECT id::text AS id, state::text AS state, start_after, data AS datos
    FROM pgboss.job
    WHERE name = ${COLA_CLASE_POR_COMENZAR} AND data ->> 'sesionEnVivoId' = ${sesionEnVivoId}::text
    ORDER BY created_on ASC, id ASC`

export const urlSesiones = (claseId: string): string => `/api/clases/${claseId}/sesiones-en-vivo`
export const urlSesion = (claseId: string, sesionId: string): string =>
  `${urlSesiones(claseId)}/${sesionId}`
export const urlEntrada = (claseId: string, sesionId: string): string =>
  `${urlSesion(claseId, sesionId)}/entrada`

export const pedirEnVivo = (
  app: FastifyInstance,
  opciones: {
    method: "GET" | "HEAD" | "POST" | "PUT" | "DELETE"
    url: string
    token?: string
    payload?: InjectOptions["payload"]
  },
): Promise<LightMyRequestResponse> =>
  app.inject({
    method: opciones.method,
    url: opciones.url,
    ...(opciones.payload === undefined ? {} : { payload: opciones.payload }),
    headers: opciones.token === undefined ? {} : { authorization: `Bearer ${opciones.token}` },
  })

export const codigoDe = (respuesta: LightMyRequestResponse): string =>
  errorApiSchema.parse(respuesta.json()).error.codigo

export const mensajeDe = (respuesta: LightMyRequestResponse): string =>
  errorApiSchema.parse(respuesta.json()).error.mensaje

// §"Autorización" y la plantilla de "Pruebas requeridas": ningún cuerpo de respuesta lleva estas
// palabras (como clave ni como valor). La única excepción es el valor de `url` de una entrada: es
// el enlace firmado del aula, que por fuerza lleva el meetingID y la firma del proveedor (§D-6).
export const PALABRAS_QUE_NUNCA_SALEN = [
  "estadoPago",
  "accesoRestringido",
  "meetingId",
  "recordId",
  "clave",
  "checksum",
  "BBB_SECRET",
  "trabajoId",
  "terminaEn",
] as const

export const palabrasProhibidasEn = (respuesta: LightMyRequestResponse): string[] => {
  let texto = respuesta.body
  if (respuesta.statusCode === 200 && texto.startsWith("{")) {
    const cuerpo: unknown = JSON.parse(texto)
    if (cuerpo !== null && typeof cuerpo === "object" && "url" in cuerpo) {
      texto = JSON.stringify({ ...cuerpo, url: "" })
    }
  }
  return PALABRAS_QUE_NUNCA_SALEN.filter((palabra) => texto.includes(palabra))
}

export const programarValido = (inicio: Date | null = new Date(Date.now() + 2 * HORA_MS)) => ({
  titulo: "Repaso de la unidad 2",
  inicio: inicio === null ? null : inicio.toISOString(),
  duracionMinutos: 60,
})
