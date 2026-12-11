import { randomBytes, randomUUID } from "node:crypto"

import { errorApiSchema } from "@campus/shared"
import type { FastifyInstance, InjectOptions, LightMyRequestResponse } from "fastify"

import { obtenerDb, type Ejecutor } from "../src/adapters/db/cliente.js"
import { construirApp } from "../src/app.js"
import { cargarEnv, type Env } from "../src/config/env.js"
import { COLA_CLASE_POR_COMENZAR } from "../src/core/eventos/envivo.js"
import { crearAlmacenEnMemoria, type AlmacenEnMemoria } from "./almacen-en-memoria.js"
import { crearUsuarioDePrueba, firmarTokenDePrueba, type UsuarioDePrueba } from "./ayudas-auth.js"
import { crearClaseDePrueba, inscribirDePrueba, tokenDelAdminDePrueba } from "./ayudas-clases.js"
import {
  crearProveedorDeAulaEnMemoria,
  crearProveedorDeGrabacionesEnMemoria,
  type ProveedorDeAulaEnMemoria,
  type ProveedorDeGrabacionesEnMemoria,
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

// ENVIVO-01c: salas del administrador (clase_id nulo) e invitaciones, sembradas directo en la base.
// Una sala no muere con una clase: la limpieza de cada archivo las borra con borrarSalasDePrueba antes
// que los usuarios (las invitaciones caen en cascada).

export const urlSalasAdmin = "/api/admin/salas"
export const urlSalaAdmin = (salaId: string): string => `${urlSalasAdmin}/${salaId}`
export const urlEntradaSala = (salaId: string): string => `/api/envivo/salas/${salaId}/entrada`
export const urlProximas = "/api/envivo/proximas"

export interface OpcionesSalaDePrueba {
  creadoPor: string
  titulo?: string
  inicio?: Date
  duracionMinutos?: number
  abiertaEn?: Date | null
  trabajoId?: string | null
  version?: number
  claseIds?: readonly string[]
  usuarioIds?: readonly string[]
}

type DatosDeSesionEnVivo = Parameters<
  ReturnType<typeof obtenerDb>["sesionEnVivo"]["create"]
>[0]["data"]

const datosDeSalaDePrueba = ({
  creadoPor,
  titulo = "Sala de prueba",
  inicio = new Date(Date.now() + 2 * HORA_MS),
  duracionMinutos = 60,
  abiertaEn = null,
  trabajoId = null,
  version = 0,
  claseIds = [],
  usuarioIds = [],
}: OpcionesSalaDePrueba): { data: DatosDeSesionEnVivo; meetingId: string } => {
  const meetingId = randomBytes(16).toString("base64url")
  return {
    meetingId,
    data: {
      claseId: null,
      creadoPor,
      titulo,
      inicio,
      duracionMinutos,
      terminaEn: new Date(inicio.getTime() + duracionMinutos * MINUTO_MS),
      meetingId,
      abiertaEn,
      trabajoId,
      version,
      invitaciones: {
        create: [
          ...claseIds.map((claseId) => ({ claseId })),
          ...usuarioIds.map((usuarioId) => ({ usuarioId })),
        ],
      },
    },
  }
}

// N-58: una sala confirmada que invita a la administración la ve la lista de salas de cualquier otro
// archivo que corra a la vez, y esa lista responde 500 (comoRolDeInvitado no admite al admin). Por eso
// esta ayuda la rechaza antes de escribir; la única forma de invitar al admin es conSalaQueSeRevierte.
export const crearSalaDePrueba = async (
  registro: string[],
  opciones: OpcionesSalaDePrueba,
): Promise<{ id: string; meetingId: string }> => {
  const usuarioIds = opciones.usuarioIds ?? []
  if (usuarioIds.length > 0) {
    const admins = await obtenerDb().usuario.count({
      where: { id: { in: [...usuarioIds] }, rol: "admin" },
    })
    if (admins > 0) {
      throw new Error(
        "crearSalaDePrueba (N-58): una sala confirmada no invita a la administración; la lista de salas de otro archivo la leería y respondería 500. Usa conSalaQueSeRevierte.",
      )
    }
  }
  const { data, meetingId } = datosDeSalaDePrueba(opciones)
  const { id } = await obtenerDb().sesionEnVivo.create({ data, select: { id: true } })
  registro.push(id)
  return { id, meetingId }
}

// N-58: crea la sala (con cualquier invitado, también la administración) dentro de una transacción que
// nunca se confirma: corre `leer` con esa transacción y revierte. Otra conexión nunca ve la sala, así
// que la lista de salas de otros archivos no la lee. El valor de `leer` viaja en el error que revierte
// (una clase de cada llamada), y el catch solo traga ese error; cualquier otro se propaga.
export const conSalaQueSeRevierte = async <T>(
  opciones: OpcionesSalaDePrueba,
  leer: (tx: Ejecutor, sala: { id: string; meetingId: string }) => Promise<T>,
): Promise<T> => {
  class Revertida extends Error {
    constructor(readonly valor: T) {
      super("revertir (N-58)")
    }
  }
  return obtenerDb()
    .$transaction(
      async (tx): Promise<never> => {
        const { data, meetingId } = datosDeSalaDePrueba(opciones)
        const { id } = await tx.sesionEnVivo.create({ data, select: { id: true } })
        const sala = { id, meetingId }
        throw new Revertida(await leer(tx, sala))
      },
      { timeout: 10_000, maxWait: 5_000 },
    )
    .catch((error: unknown) => {
      if (error instanceof Revertida) return error.valor
      throw error
    })
}

export const borrarSalasDePrueba = async (ids: readonly string[]): Promise<void> => {
  if (ids.length === 0) return
  await obtenerDb().sesionEnVivo.deleteMany({ where: { id: { in: [...ids] }, claseId: null } })
}

export const leerInvitacionesDb = (salaId: string) =>
  obtenerDb().invitacionDeSala.findMany({
    where: { sesionId: salaId },
    select: { claseId: true, usuarioId: true },
  })

export interface EscenarioDeSalas {
  adminId: string
  tokenAdmin: string
  // La clase activa, con su maestra y su alumna inscrita.
  claseId: string
  maestra: UsuarioDePrueba
  alumna: UsuarioDePrueba
  tokenMaestro: string
  tokenAlumno: string
  // Una alumna para invitar directamente.
  directa: UsuarioDePrueba
  tokenDirecta: string
  // Una clase archivada con su alumno inscrito (una clase archivada no invita).
  claseArchivadaId: string
  tokenAlumnoArchivada: string
  // Sin invitación.
  tokenMaestroAjeno: string
  tokenAlumnoAjeno: string
  // Una alumna con acceso restringido y un maestro con el cambio de contraseña pendiente, para
  // invitar directamente.
  restringidaId: string
  tokenRestringida: string
  conCambioId: string
  tokenConCambio: string
  // Una cuenta inactiva, para invitar en el cuerpo.
  inactiva: UsuarioDePrueba
}

export const crearEscenarioDeSalas = async (
  idsUsuarios: string[],
  idsClases: string[],
): Promise<EscenarioDeSalas> => {
  const maestra = await crearUsuarioDePrueba(idsUsuarios, {
    rol: "maestro",
    nombre: "Maestra Sala",
  })
  const alumna = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Alumna Sala" })
  const directa = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Invitada Directa" })
  const alumnoArchivada = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Alumno Archivada" })
  const maestroAjeno = await crearUsuarioDePrueba(idsUsuarios, {
    rol: "maestro",
    nombre: "Maestro Ajeno",
  })
  const alumnoAjeno = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Alumno Ajeno" })
  const restringida = await crearUsuarioDePrueba(idsUsuarios, {
    nombre: "Invitada Restringida",
    accesoRestringido: true,
    motivoRestriccion: "Prueba",
  })
  const conCambio = await crearUsuarioDePrueba(idsUsuarios, {
    rol: "maestro",
    nombre: "Maestro Con Cambio",
    debeCambiarContrasena: true,
  })
  const inactiva = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Inactiva", activo: false })
  const clase = await crearClaseDePrueba(idsClases, { maestroId: maestra.id })
  const archivada = await crearClaseDePrueba(idsClases, { maestroId: maestroAjeno.id })
  await inscribirDePrueba(clase.id, alumna.id)
  await inscribirDePrueba(archivada.id, alumnoArchivada.id)
  await obtenerDb().clase.update({
    where: { id: archivada.id },
    data: { activa: false, archivadaEn: new Date() },
    select: { id: true },
  })
  const admin = await obtenerDb().usuario.findFirst({
    where: { rol: "admin" },
    select: { id: true },
  })
  if (admin === null) throw new Error("Precondición: la base desechable tiene el admin")
  return {
    adminId: admin.id,
    tokenAdmin: await tokenDelAdminDePrueba(),
    claseId: clase.id,
    maestra,
    alumna,
    tokenMaestro: await firmarTokenDePrueba({ usuarioId: maestra.id }),
    tokenAlumno: await firmarTokenDePrueba({ usuarioId: alumna.id }),
    directa,
    tokenDirecta: await firmarTokenDePrueba({ usuarioId: directa.id }),
    claseArchivadaId: archivada.id,
    tokenAlumnoArchivada: await firmarTokenDePrueba({ usuarioId: alumnoArchivada.id }),
    tokenMaestroAjeno: await firmarTokenDePrueba({ usuarioId: maestroAjeno.id }),
    tokenAlumnoAjeno: await firmarTokenDePrueba({ usuarioId: alumnoAjeno.id }),
    restringidaId: restringida.id,
    tokenRestringida: await firmarTokenDePrueba({ usuarioId: restringida.id }),
    conCambioId: conCambio.id,
    tokenConCambio: await firmarTokenDePrueba({ usuarioId: conCambio.id }),
    inactiva,
  }
}

export const salaValida = (
  invitados: { claseIds?: readonly string[]; usuarioIds?: readonly string[] },
  inicio: Date | null = new Date(Date.now() + 2 * HORA_MS),
) => ({
  titulo: "Junta de maestros",
  inicio: inicio === null ? null : inicio.toISOString(),
  duracionMinutos: 60,
  invitados: { claseIds: invitados.claseIds ?? [], usuarioIds: invitados.usuarioIds ?? [] },
})

// Gancho en un ejecutor (como los de lecturas-fx-r2): corre `accion` una sola vez, justo después de
// la llamada `modelo.metodo` dentro de las transacciones que el adaptador abra con ese ejecutor.
type Funcion = (...argumentos: unknown[]) => unknown

// ENVIVO-01d: el gancho recibe además el objeto envuelto (la transacción, dentro de una), para que la
// prueba lea el pid de su conexión.
const conGancho = <T extends object>(
  objetivo: T,
  gancho: (llamada: string, envuelto: object) => Promise<void>,
): T => {
  const envolverModelo = (modelo: string, delegado: object): object =>
    new Proxy(delegado, {
      get(destino, metodo) {
        const valor: unknown = Reflect.get(destino, metodo)
        if (typeof valor !== "function" || typeof metodo !== "string") return valor
        const original = valor as Funcion
        return async (...argumentos: unknown[]): Promise<unknown> => {
          const resultado: unknown = await original.apply(destino, argumentos)
          await gancho(`${modelo}.${metodo}`, objetivo)
          return resultado
        }
      },
    })
  return new Proxy(objetivo, {
    get(destino, propiedad) {
      const valor: unknown = Reflect.get(destino, propiedad)
      if (propiedad === "$transaction" && typeof valor === "function") {
        const original = valor as Funcion
        return (fn: (tx: object) => Promise<unknown>, opciones?: unknown): unknown => {
          const envuelta = (tx: object): Promise<unknown> => fn(conGancho(tx, gancho))
          return opciones === undefined
            ? original.call(destino, envuelta)
            : original.call(destino, envuelta, opciones)
        }
      }
      if (
        typeof propiedad === "string" &&
        !propiedad.startsWith("$") &&
        typeof valor === "object" &&
        valor !== null
      ) {
        return envolverModelo(propiedad, valor)
      }
      // ENVIVO-01d: $queryRaw y los demás métodos del cliente corren sobre el objeto real; si no, su
      // `this` sería el Proxy y sus lecturas internas pasarían por este get.
      if (typeof valor === "function") return (valor as Funcion).bind(destino)
      return valor
    },
  })
}

export const ejecutorConGancho = (
  llamada: string,
  accion: () => Promise<void>,
): { ejecutor: ReturnType<typeof obtenerDb>; disparado: () => boolean } => {
  let disparado = false
  return {
    ejecutor: conGancho(obtenerDb(), async (hecha) => {
      if (disparado || hecha !== llamada) return
      disparado = true
      await accion()
    }),
    disparado: () => disparado,
  }
}

// ENVIVO-01d: la pausa dentro de una transacción del adaptador. Corre `accion` una sola vez, justo
// después de la llamada `modelo.metodo`, con el pid de la conexión de esa transacción: así la prueba
// sabe qué proceso retiene la fila y puede esperar con formadasDetrasDe a que otro se forme detrás.
export const ejecutorConPausa = (
  llamada: string,
  accion: (pid: number) => Promise<void>,
): { ejecutor: ReturnType<typeof obtenerDb>; disparado: () => boolean } => {
  let disparado = false
  return {
    ejecutor: conGancho(obtenerDb(), async (hecha, envuelto) => {
      if (disparado || hecha !== llamada) return
      disparado = true
      const tx = envuelto as ReturnType<typeof obtenerDb>
      const [fila] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
      if (fila === undefined) throw new Error("Precondición: el pid de la transacción pausada")
      await accion(fila.pid)
    }),
    disparado: () => disparado,
  }
}

// ENVIVO-01d (§E-01d.2 y .3): las grabaciones. La app recibe el doble del proveedor de grabaciones
// (nunca el proveedor) y un almacén en memoria. Las grabaciones no caen con su clase (su sesión las
// deja con sesion_id nulo): cada archivo las borra con borrarGrabacionesDePrueba por la marca de su
// recordID, antes que las clases y los usuarios.

export interface AppDeGrabaciones {
  app: FastifyInstance
  doble: ProveedorDeGrabacionesEnMemoria
  almacen: AlmacenEnMemoria
}

export const construirAppDeGrabaciones = async (
  doble: ProveedorDeGrabacionesEnMemoria = crearProveedorDeGrabacionesEnMemoria(),
  env: Env = cargarEnv(),
): Promise<AppDeGrabaciones> => {
  const almacen = crearAlmacenEnMemoria()
  const app = await construirApp({
    env,
    almacen,
    envivo: { proveedor: crearProveedorDeAulaEnMemoria().proveedor, cupoPorSala: CUPO_DE_PRUEBA },
    grabaciones: { proveedor: doble.proveedor, soloHttps: false },
  })
  await app.ready()
  return { app, doble, almacen }
}

export const urlGrabaciones = (claseId: string): string => `/api/clases/${claseId}/grabaciones`
export const urlReproduccion = (claseId: string, grabacionId: string): string =>
  `${urlGrabaciones(claseId)}/${grabacionId}/reproduccion`
export const urlGrabacionesAdmin = "/api/admin/grabaciones"
export const urlGrabacionAdmin = (grabacionId: string): string =>
  `${urlGrabacionesAdmin}/${grabacionId}`

// Una marca por archivo de prueba: todo recordID que siembra o registra empieza con ella.
export const marcaDeGrabaciones = (): string => `rec-${randomBytes(6).toString("hex")}`

export interface OpcionesGrabacionDePrueba {
  recordId: string
  sesionId?: string | null
  titulo?: string
  grabadaEn?: Date
  duracionSegundos?: number | null
  estado?: "pendiente" | "lista" | "fallida" | "borrada"
  // Las clases que la muestran (referencias de grabaciones_de_clase).
  claseIds?: readonly string[]
}

// Una grabación sembrada directo en la base, con su clave fija y sus referencias.
export const crearGrabacionDePrueba = async ({
  recordId,
  sesionId = null,
  titulo = "Grabación de prueba",
  grabadaEn = new Date(Date.now() - HORA_MS),
  duracionSegundos = 600,
  estado = "pendiente",
  claseIds = [],
}: OpcionesGrabacionDePrueba): Promise<{ id: string }> => {
  const id = randomUUID()
  await obtenerDb().grabacion.create({
    data: {
      id,
      recordId,
      sesionId,
      titulo,
      grabadaEn,
      duracionSegundos,
      ...(estado === "lista" ? { tamano: 1024n } : {}),
      claveObjeto: `grabaciones/${id}.mp4`,
      estado,
      clases: { create: claseIds.map((claseId) => ({ claseId, grabadaEn })) },
    },
    select: { id: true },
  })
  return { id }
}

export const borrarGrabacionesDePrueba = async (marca: string): Promise<void> => {
  await obtenerDb().grabacion.deleteMany({ where: { recordId: { startsWith: marca } } })
}

export const leerGrabacionPorRecordId = (recordId: string) =>
  obtenerDb().grabacion.findUnique({
    where: { recordId },
    select: {
      id: true,
      sesionId: true,
      titulo: true,
      grabadaEn: true,
      duracionSegundos: true,
      claveObjeto: true,
      estado: true,
      clases: { select: { claseId: true }, orderBy: { claseId: "asc" } },
    },
  })

export const contarGrabacionesPorRecordId = (recordId: string): Promise<number> =>
  obtenerDb().grabacion.count({ where: { recordId } })

export const vincularClasesDePrueba = async (claseId: string, origenId: string): Promise<void> => {
  await obtenerDb().claseVinculada.create({
    data: { claseId, origenId },
    select: { claseId: true },
  })
}

export const trabajosDeCopia = (cola: string, grabacionId: string) =>
  obtenerDb().$queryRaw<{ id: string; datos: Record<string, unknown> }[]>`
    SELECT id::text AS id, data AS datos
    FROM pgboss.job
    WHERE name = ${cola} AND id = ${grabacionId}::uuid`

// ENVIVO-01e (§E-01e): los vínculos y el borrado definitivo con grabaciones.

export const crearVinculoDePrueba = vincularClasesDePrueba

export const urlVinculo = (claseId: string): string => `/api/admin/clases/${claseId}/vinculo`
export const urlVinculos = "/api/admin/vinculos"

// Corre `accion` cada vez que se llama `modelo.metodo` dentro de las transacciones que el adaptador
// abra con este ejecutor, con el número de la llamada (desde 1). Cuenta además cuántas transacciones
// abrió (un intento del registro es una transacción).
export const ejecutorConGanchoRepetido = (
  llamada: string,
  accion: (numero: number) => Promise<void>,
): { ejecutor: ReturnType<typeof obtenerDb>; llamadas: () => number } => {
  let llamadas = 0
  return {
    ejecutor: conGancho(obtenerDb(), async (hecha) => {
      if (hecha !== llamada) return
      llamadas += 1
      await accion(llamadas)
    }),
    llamadas: () => llamadas,
  }
}

// Un ejecutor que cuenta las transacciones que se abren con él (sin cambiar lo que hacen).
export const ejecutorQueCuentaTransacciones = (): {
  ejecutor: ReturnType<typeof obtenerDb>
  transacciones: () => number
} => {
  let transacciones = 0
  const real = obtenerDb()
  const ejecutor = new Proxy(real, {
    get(destino, propiedad) {
      const valor: unknown = Reflect.get(destino, propiedad)
      if (propiedad === "$transaction" && typeof valor === "function") {
        return (...argumentos: unknown[]): unknown => {
          transacciones += 1
          return (valor as Funcion).apply(destino, argumentos)
        }
      }
      if (typeof valor === "function") return (valor as Funcion).bind(destino)
      return valor
    },
  })
  return { ejecutor, transacciones: () => transacciones }
}

// Los callbacks del borrado definitivo, que guardan lo que se habría encolado o cancelado.
export const callbacksDelBorradoQueGuardan = () => {
  const claves: string[] = []
  const recordatorios: string[] = []
  const clasesEnVivo: string[] = []
  return {
    claves,
    recordatorios,
    clasesEnVivo,
    callbacks: {
      cancelarRecordatorios: (_sql: unknown, ids: string[]) => {
        recordatorios.push(...ids)
        return Promise.resolve()
      },
      encolarBorrados: (_sql: unknown, lista: string[]) => {
        claves.push(...lista)
        return Promise.resolve()
      },
      cancelarClasesEnVivo: (_sql: unknown, ids: string[]) => {
        clasesEnVivo.push(...ids)
        return Promise.resolve()
      },
    },
  }
}

export const referenciasDeGrabacion = async (grabacionId: string): Promise<string[]> =>
  (
    await obtenerDb().grabacionDeClase.findMany({
      where: { grabacionId },
      select: { claseId: true },
      orderBy: { claseId: "asc" },
    })
  ).map((fila) => fila.claseId)

export const estadoDeGrabacion = async (grabacionId: string) =>
  obtenerDb().grabacion.findUnique({
    where: { id: grabacionId },
    select: { estado: true, sesionId: true },
  })

// ENVIVO-01e2 (§E-01e2): los recursos de aprendizaje compartidos con las clases vinculadas. Solo
// agrega: un origen con vinculadas, un adjunto pendiente con su objeto en el almacén en memoria y la
// lectura de las copias y de sus trabajos.

export interface EscenarioDeRecursosCompartidos {
  e: EscenarioDeEnVivo
  origen: string
  // V1 y V2 activas, V3 archivada; las tres vinculadas al origen.
  v1: string
  v2: string
  v3: string
  maestroV1: UsuarioDePrueba
  tokenMaestroV1: string
  tokenAlumnoV1: string
  tokenRestringidoV1: string
}

export const crearEscenarioDeRecursosCompartidos = async (
  idsUsuarios: string[],
  idsClases: string[],
): Promise<EscenarioDeRecursosCompartidos> => {
  const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
  const maestroV1 = await crearUsuarioDePrueba(idsUsuarios, {
    rol: "maestro",
    nombre: "Maestra Vinculada",
  })
  const alumnoV1 = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Alumna Vinculada" })
  const restringidoV1 = await crearUsuarioDePrueba(idsUsuarios, {
    nombre: "Restringido Vinculada",
    accesoRestringido: true,
    motivoRestriccion: "Prueba",
  })
  const v1 = (await crearClaseDePrueba(idsClases, { maestroId: maestroV1.id, nombre: "V1" })).id
  const v2 = (await crearClaseDePrueba(idsClases, { maestroId: maestroV1.id, nombre: "V2" })).id
  const v3 = (await crearClaseDePrueba(idsClases, { maestroId: maestroV1.id, nombre: "V3" })).id
  await inscribirDePrueba(v1, alumnoV1.id)
  await inscribirDePrueba(v1, restringidoV1.id)
  for (const vinculada of [v1, v2, v3]) await vincularClasesDePrueba(vinculada, e.claseId)
  await obtenerDb().clase.update({
    where: { id: v3 },
    data: { activa: false, archivadaEn: new Date() },
    select: { id: true },
  })
  return {
    e,
    origen: e.claseId,
    v1,
    v2,
    v3,
    maestroV1,
    tokenMaestroV1: await firmarTokenDePrueba({ usuarioId: maestroV1.id }),
    tokenAlumnoV1: await firmarTokenDePrueba({ usuarioId: alumnoV1.id }),
    tokenRestringidoV1: await firmarTokenDePrueba({ usuarioId: restringidoV1.id }),
  }
}

// Un adjunto pendiente del usuario en la clase, con su objeto «subido» al almacén en memoria.
export const adjuntoPendienteDePrueba = async (
  almacen: AlmacenEnMemoria,
  {
    claseId,
    subidoPor,
    nombre = "guia.pdf",
  }: { claseId: string; subidoPor: string; nombre?: string },
): Promise<{ id: string; claveObjeto: string }> => {
  const id = randomUUID()
  const claveObjeto = `materiales/${claseId}/${id}`
  await obtenerDb().archivo.create({
    data: {
      id,
      claveObjeto,
      claseId,
      subidoPor,
      estado: "pendiente",
      nombre,
      tipo: "application/pdf",
      tamano: 1000,
    },
    select: { id: true },
  })
  almacen.subir(claveObjeto, { tamano: 1000, tipo: "application/pdf" })
  return { id, claveObjeto }
}

export const urlPublicaciones = (claseId: string): string => `/api/clases/${claseId}/publicaciones`

// Las copias que recibió una clase: los materiales de aprendizaje cuyos archivos tienen copia_de o
// que se crearon desde un original (mismo título), con su tema y sus archivos.
export const recursosDeClase = (claseId: string) =>
  obtenerDb().publicacion.findMany({
    where: { claseId, tipo: "material" },
    select: {
      id: true,
      titulo: true,
      texto: true,
      autorId: true,
      temaId: true,
      bloque: true,
      version: true,
      archivos: {
        select: {
          id: true,
          estado: true,
          copiaDe: true,
          claveObjeto: true,
          claseId: true,
          nombre: true,
        },
        orderBy: { creadoEn: "asc" },
      },
    },
    orderBy: { creadoEn: "asc" },
  })

export interface TrabajoDeCola {
  id: string
  name: string
  datos: Record<string, unknown>
  retry_limit: number
  retry_backoff: boolean
  dead_letter: string | null
  retention_seconds: number
}

// Los trabajos de una cola que mencionan un id (en el id del trabajo o en sus datos).
export const trabajosQueMencionan = (cola: string, id: string) =>
  obtenerDb().$queryRaw<TrabajoDeCola[]>`
    SELECT id::text AS id, name, data AS datos, retry_limit, retry_backoff, dead_letter,
      EXTRACT(EPOCH FROM (keep_until - start_after))::int AS retention_seconds
    FROM pgboss.job
    WHERE name = ${cola} AND (id::text = ${id} OR data::text LIKE ${`%${id}%`})
    ORDER BY created_on ASC, id ASC`

// La fila que crearPublicacion espera de un adjunto pendiente (la que daría buscarArchivosParaConfirmar).
export const archivoParaPublicarDePrueba = (adjunto: { id: string; claveObjeto: string }) => ({
  id: adjunto.id,
  nombre: "guia.pdf",
  tipo: "application/pdf",
  tamano: 1000,
  claveObjeto: adjunto.claveObjeto,
})

// Un ejecutor que anota cada llamada de modelo (`modelo.metodo`) que se hace con él, también dentro
// de sus transacciones; el SQL etiquetado ($queryRaw) no se anota. Para contar sentencias por forma.
export const ejecutorQueAnotaLlamadas = (): {
  ejecutor: ReturnType<typeof obtenerDb>
  llamadas: string[]
} => {
  const llamadas: string[] = []
  return {
    ejecutor: conGancho(obtenerDb(), (hecha) => {
      llamadas.push(hecha)
      return Promise.resolve()
    }),
    llamadas,
  }
}
