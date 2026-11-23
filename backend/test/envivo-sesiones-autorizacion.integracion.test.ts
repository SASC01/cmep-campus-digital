import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { archivarClaseDePrueba } from "./ayudas-clases-archivadas.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import {
  codigoDe,
  construirAppDeEnVivo,
  contarSesiones,
  crearEscenarioDeEnVivo,
  crearSesionDePrueba,
  HORA_MS,
  leerSesionDb,
  palabrasProhibidasEn,
  pedirEnVivo,
  programarValido,
  trabajosDeSesion,
  urlEntrada,
  urlSesion,
  urlSesiones,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"
import type { ProveedorDeAulaEnMemoria } from "./proveedor-de-aula-en-memoria.js"

// ENVIVO-01b. VIVO-1B18 (la plantilla de autorización de "Pruebas requeridas") para las rutas 1 a 5
// de §D-3, con la tabla de "Autorización": sin token, cambio de contraseña pendiente, alumno
// restringido, rol que la ruta no admite, clase ajena o inexistente (el mismo cuerpo), clase
// archivada, y que ningún cuerpo lleve estadoPago, accesoRestringido, meetingId, recordId, clave,
// checksum ni BBB_SECRET. Un caso por ruta y actor.

type Metodo = "GET" | "HEAD" | "POST" | "PUT" | "DELETE"
type Actor = "estudiante" | "maestro" | "admin"

interface Ruta {
  numero: number
  nombre: string
  method: Metodo
  url: (claseId: string, sesionId: string) => string
  payload?: (version: number) => object
  roles: readonly Actor[]
  lecturaEnArchivada: boolean
}

const editar = (version: number) => ({
  titulo: "Editada",
  inicio: new Date(Date.now() + 3 * HORA_MS).toISOString(),
  duracionMinutos: 60,
  version,
})

const RUTAS: readonly Ruta[] = [
  {
    numero: 1,
    nombre: "GET lista",
    method: "GET",
    url: (c) => `${urlSesiones(c)}?momento=proximas`,
    roles: ["estudiante", "maestro", "admin"],
    lecturaEnArchivada: true,
  },
  {
    numero: 1,
    nombre: "HEAD lista",
    method: "HEAD",
    url: (c) => `${urlSesiones(c)}?momento=proximas`,
    roles: ["estudiante", "maestro", "admin"],
    lecturaEnArchivada: true,
  },
  {
    numero: 2,
    nombre: "POST programar",
    method: "POST",
    url: (c) => urlSesiones(c),
    payload: () => programarValido(),
    roles: ["maestro", "admin"],
    lecturaEnArchivada: false,
  },
  {
    numero: 3,
    nombre: "PUT editar",
    method: "PUT",
    url: (c, s) => urlSesion(c, s),
    payload: editar,
    roles: ["maestro", "admin"],
    lecturaEnArchivada: false,
  },
  {
    numero: 4,
    nombre: "DELETE cancelar",
    method: "DELETE",
    url: (c, s) => urlSesion(c, s),
    roles: ["maestro", "admin"],
    lecturaEnArchivada: false,
  },
  {
    numero: 5,
    nombre: "POST entrada",
    method: "POST",
    url: (c, s) => urlEntrada(c, s),
    roles: ["estudiante", "maestro", "admin"],
    lecturaEnArchivada: false,
  },
]

let app: FastifyInstance | undefined
let doble: ProveedorDeAulaEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []

beforeAll(async () => {
  const construida = await construirAppDeEnVivo()
  app = construida.app
  doble = construida.doble
})

afterAll(async () => {
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}

interface Montaje {
  e: EscenarioDeEnVivo
  sesionId: string
}

const montar = async (): Promise<Montaje> => {
  const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
  const { id } = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id })
  return { e, sesionId: id }
}

const pedirRuta = (
  ruta: Ruta,
  {
    claseId,
    sesionId,
    token,
    version = 0,
  }: { claseId: string; sesionId: string; token?: string; version?: number },
): Promise<LightMyRequestResponse> =>
  pedirEnVivo(obtenerApp(), {
    method: ruta.method,
    url: ruta.url(claseId, sesionId),
    ...(token === undefined ? {} : { token }),
    ...(ruta.payload === undefined ? {} : { payload: ruta.payload(version) }),
  })

const codigoSiHayCuerpo = (ruta: Ruta, respuesta: LightMyRequestResponse): string | null =>
  ruta.method === "HEAD" ? null : codigoDe(respuesta)

const tokenDe = (e: EscenarioDeEnVivo, actor: Actor): string => {
  if (actor === "estudiante") return e.tokenAlumno
  if (actor === "maestro") return e.tokenMaestro
  return e.tokenAdmin
}

const sinEscribir = async (e: EscenarioDeEnVivo, sesionId: string): Promise<void> => {
  expect(await contarSesiones(e.claseId)).toBe(1)
  const fila = await leerSesionDb(sesionId)
  expect(fila?.titulo).toBe("Clase en vivo de prueba")
  expect(fila?.abiertaEn).toBeNull()
  expect(await trabajosDeSesion(sesionId)).toEqual([])
}

describe("VIVO-1B18: la cadena de middleware en las rutas 1 a 5", () => {
  for (const ruta of RUTAS) {
    it(`VIVO-1B18 ruta ${String(ruta.numero)} (${ruta.nombre}): sin token, 401 NO_AUTENTICADO`, async () => {
      const { e, sesionId } = await montar()
      const respuesta = await pedirRuta(ruta, { claseId: e.claseId, sesionId })
      expect(respuesta.statusCode).toBe(401)
      if (ruta.method !== "HEAD") expect(codigoDe(respuesta)).toBe("NO_AUTENTICADO")
      await sinEscribir(e, sesionId)
    })

    it(`VIVO-1B18 ruta ${String(ruta.numero)} (${ruta.nombre}): maestro de la clase con el cambio de contraseña pendiente, 403 CAMBIO_DE_CONTRASENA_REQUERIDO`, async () => {
      const { e, sesionId } = await montar()
      const respuesta = await pedirRuta(ruta, {
        claseId: e.claseId,
        sesionId,
        token: e.tokenMaestroConCambio,
      })
      expect(respuesta.statusCode).toBe(403)
      expect(codigoSiHayCuerpo(ruta, respuesta) ?? "CAMBIO_DE_CONTRASENA_REQUERIDO").toBe(
        "CAMBIO_DE_CONTRASENA_REQUERIDO",
      )
      await sinEscribir(e, sesionId)
    })

    it(`VIVO-1B18 ruta ${String(ruta.numero)} (${ruta.nombre}): alumno inscrito con acceso restringido, 403 ACCESO_RESTRINGIDO`, async () => {
      const { e, sesionId } = await montar()
      const respuesta = await pedirRuta(ruta, {
        claseId: e.claseId,
        sesionId,
        token: e.tokenAlumnoRestringido,
      })
      expect(respuesta.statusCode).toBe(403)
      expect(codigoSiHayCuerpo(ruta, respuesta) ?? "ACCESO_RESTRINGIDO").toBe("ACCESO_RESTRINGIDO")
      expect(palabrasProhibidasEn(respuesta)).toEqual([])
      await sinEscribir(e, sesionId)
    })

    if (!ruta.roles.includes("estudiante")) {
      it(`VIVO-1B18 ruta ${String(ruta.numero)} (${ruta.nombre}): el alumno inscrito, rol no admitido, 403 ROL_NO_PERMITIDO`, async () => {
        const { e, sesionId } = await montar()
        const respuesta = await pedirRuta(ruta, {
          claseId: e.claseId,
          sesionId,
          token: e.tokenAlumno,
        })
        expect(respuesta.statusCode).toBe(403)
        expect(codigoDe(respuesta)).toBe("ROL_NO_PERMITIDO")
        await sinEscribir(e, sesionId)
      })
    }

    it(`VIVO-1B18 ruta ${String(ruta.numero)} (${ruta.nombre}): clase ajena e inexistente, 403 SIN_ACCESO_A_LA_CLASE con el mismo cuerpo`, async () => {
      const { e, sesionId } = await montar()
      const ajenos = [
        e.tokenMaestroAjeno,
        ...(ruta.roles.includes("estudiante") ? [e.tokenAlumnoAjeno] : []),
      ]
      const inexistente = "00000000-0000-4000-8000-000000000000"
      for (const token of ajenos) {
        const ajena = await pedirRuta(ruta, { claseId: e.claseId, sesionId, token })
        expect(ajena.statusCode).toBe(403)
        expect(codigoSiHayCuerpo(ruta, ajena) ?? "SIN_ACCESO_A_LA_CLASE").toBe(
          "SIN_ACCESO_A_LA_CLASE",
        )
        const noExiste = await pedirRuta(ruta, { claseId: inexistente, sesionId, token })
        expect(noExiste.statusCode).toBe(403)
        expect(noExiste.body).toBe(ajena.body)
      }
      const delAdmin = await pedirRuta(ruta, {
        claseId: inexistente,
        sesionId,
        token: e.tokenAdmin,
      })
      expect(delAdmin.statusCode).toBe(403)
      expect(codigoSiHayCuerpo(ruta, delAdmin) ?? "SIN_ACCESO_A_LA_CLASE").toBe(
        "SIN_ACCESO_A_LA_CLASE",
      )
      await sinEscribir(e, sesionId)
    })

    for (const actor of ["estudiante", "maestro", "admin"] as const) {
      it(`VIVO-1B18 ruta ${String(ruta.numero)} (${ruta.nombre}): clase archivada, ${actor}`, async () => {
        const { e, sesionId } = await montar()
        await archivarClaseDePrueba(e.claseId)
        const respuesta = await pedirRuta(ruta, {
          claseId: e.claseId,
          sesionId,
          token: tokenDe(e, actor),
        })
        if (!ruta.roles.includes(actor)) {
          expect(respuesta.statusCode).toBe(403)
          expect(codigoDe(respuesta)).toBe("ROL_NO_PERMITIDO")
        } else if (ruta.lecturaEnArchivada && actor !== "estudiante") {
          expect(respuesta.statusCode, respuesta.body).toBe(200)
        } else {
          expect(respuesta.statusCode).toBe(409)
          expect(codigoSiHayCuerpo(ruta, respuesta) ?? "CLASE_ARCHIVADA").toBe("CLASE_ARCHIVADA")
        }
        expect(palabrasProhibidasEn(respuesta)).toEqual([])
        await sinEscribir(e, sesionId)
      })
    }

    for (const actor of ruta.roles) {
      it(`VIVO-1B18 ruta ${String(ruta.numero)} (${ruta.nombre}): ${actor} con acceso responde con éxito y sin campos prohibidos`, async () => {
        const { e, sesionId } = await montar()
        if (ruta.numero === 5 && actor === "estudiante") {
          // El alumno entra solo si un moderador ya abrió la sesión (DH-06 a).
          const abierta = await pedirRuta(ruta, {
            claseId: e.claseId,
            sesionId,
            token: e.tokenMaestro,
          })
          expect(abierta.statusCode).toBe(200)
        }
        const respuesta = await pedirRuta(ruta, {
          claseId: e.claseId,
          sesionId,
          token: tokenDe(e, actor),
        })
        expect(respuesta.statusCode, respuesta.body).toBeLessThan(300)
        expect(palabrasProhibidasEn(respuesta)).toEqual([])
        expect(doble?.llamadas.every((l) => !JSON.stringify(l).includes("estadoPago"))).toBe(true)
      })
    }
  }
})
