import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { archivarClaseDePrueba } from "./ayudas-clases-archivadas.js"
import { borrarMovimientosYClasesDePrueba, idDelAdminDePrueba } from "./ayudas-clases.js"
import {
  borrarGrabacionesDePrueba,
  borrarSalasDePrueba,
  codigoDe,
  construirAppDeGrabaciones,
  crearEscenarioDeEnVivo,
  crearGrabacionDePrueba,
  crearSalaDePrueba,
  crearSesionDePrueba,
  marcaDeGrabaciones,
  mensajeDe,
  palabrasProhibidasEn,
  pedirEnVivo,
  urlGrabacionAdmin,
  urlGrabaciones,
  urlGrabacionesAdmin,
  urlReproduccion,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"
import {
  urlDelReproductorEnMemoria,
  type ProveedorDeGrabacionesEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// ENVIVO-01d. VIVO-1D20 a VIVO-1D29 (§E-01d.7; la plantilla de autorización de "Pruebas requeridas")
// para las rutas 13, 14, 15 y 17: sin token, cambio de contraseña pendiente, alumno restringido, rol
// que la ruta no admite, clase ajena o inexistente (el mismo cuerpo), una grabación de otra clase o de
// una sala (404 sin preguntar al proveedor), clase archivada según la TABLA (lectura), y que ningún
// cuerpo lleve estadoPago, accesoRestringido, meetingId, clave, checksum ni BBB_SECRET; el recordID
// solo dentro de la URL del reproductor (R-25). Un caso por ruta y actor.

type Metodo = "GET" | "HEAD" | "POST" | "DELETE"
type Actor = "estudiante" | "maestro" | "admin"

interface RutaDeClase {
  numero: 13 | 14
  nombre: string
  method: Metodo
  url: (claseId: string, grabacionId: string) => string
}

const RUTAS_DE_CLASE: readonly RutaDeClase[] = [
  { numero: 13, nombre: "GET lista", method: "GET", url: (c) => urlGrabaciones(c) },
  { numero: 13, nombre: "HEAD lista", method: "HEAD", url: (c) => urlGrabaciones(c) },
  { numero: 14, nombre: "POST reproducción", method: "POST", url: urlReproduccion },
]

interface RutaDeAdmin {
  numero: 15 | 17
  nombre: string
  method: Metodo
  url: (grabacionId: string) => string
}

const RUTAS_DE_ADMIN: readonly RutaDeAdmin[] = [
  { numero: 15, nombre: "GET lista", method: "GET", url: () => urlGrabacionesAdmin },
  { numero: 15, nombre: "HEAD lista", method: "HEAD", url: () => urlGrabacionesAdmin },
  {
    numero: 17,
    nombre: "DELETE borrar",
    method: "DELETE",
    url: (g) => `${urlGrabacionAdmin(g)}?confirmar=borrar`,
  },
]

let app: FastifyInstance | undefined
let doble: ProveedorDeGrabacionesEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const idsSalas: string[] = []
const marca = marcaDeGrabaciones()
let siguiente = 0

beforeAll(async () => {
  const construida = await construirAppDeGrabaciones()
  app = construida.app
  doble = construida.doble
})

afterAll(async () => {
  await borrarGrabacionesDePrueba(marca)
  await borrarSalasDePrueba(idsSalas)
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}

const obtenerDoble = (): ProveedorDeGrabacionesEnMemoria => {
  if (!doble) throw new Error("El doble no se construyó en beforeAll")
  return doble
}

interface Montaje {
  e: EscenarioDeEnVivo
  grabacionId: string
  recordId: string
}

// Una clase con su sesión abierta y una grabación pendiente que la clase muestra, con su URL del
// reproductor en el doble.
const montar = async (): Promise<Montaje> => {
  const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
  const sesion = await crearSesionDePrueba({
    claseId: e.claseId,
    creadoPor: e.maestro.id,
    abiertaEn: new Date(),
  })
  siguiente += 1
  const recordId = `${marca}-${String(siguiente)}`
  const { id } = await crearGrabacionDePrueba({
    recordId,
    sesionId: sesion.id,
    claseIds: [e.claseId],
  })
  obtenerDoble().reproductores.set(recordId, urlDelReproductorEnMemoria(recordId))
  return { e, grabacionId: id, recordId }
}

const pedir = (method: Metodo, url: string, token?: string): Promise<LightMyRequestResponse> =>
  pedirEnVivo(obtenerApp(), { method, url, ...(token === undefined ? {} : { token }) })

const codigoSiHayCuerpo = (method: Metodo, respuesta: LightMyRequestResponse): string | null =>
  method === "HEAD" ? null : codigoDe(respuesta)

const tokenDe = (e: EscenarioDeEnVivo, actor: Actor): string => {
  if (actor === "estudiante") return e.tokenAlumno
  if (actor === "maestro") return e.tokenMaestro
  return e.tokenAdmin
}

// R-25: el recordID solo puede ir dentro de la URL del reproductor de la ruta 14.
const sinCamposProhibidos = (respuesta: LightMyRequestResponse, recordId: string): void => {
  expect(palabrasProhibidasEn(respuesta)).toEqual([])
  let texto = respuesta.body
  if (respuesta.statusCode === 200 && texto.startsWith("{")) {
    const cuerpo = JSON.parse(texto) as { reproduccion?: { url?: string } }
    if (cuerpo.reproduccion?.url !== undefined) {
      texto = JSON.stringify({ ...cuerpo, reproduccion: { ...cuerpo.reproduccion, url: "" } })
    }
  }
  for (const prohibido of [recordId, "grabaciones/", "tamano", 'estado"']) {
    expect(texto, prohibido).not.toContain(prohibido)
  }
}

const sinEscribir = async (grabacionId: string, claseId: string): Promise<void> => {
  const fila = await obtenerDb().grabacion.findUnique({
    where: { id: grabacionId },
    select: { estado: true, clases: { select: { claseId: true } } },
  })
  expect(fila).toEqual({ estado: "pendiente", clases: [{ claseId }] })
}

const llamadasAlProveedor = (): number => obtenerDoble().llamadas.length

describe("VIVO-1D20 a VIVO-1D25: la cadena de middleware en las rutas 13 y 14", () => {
  for (const ruta of RUTAS_DE_CLASE) {
    const titulo = `ruta ${String(ruta.numero)} (${ruta.nombre})`

    it(`VIVO-1D20 ${titulo}: sin token, 401 NO_AUTENTICADO`, async () => {
      const { e, grabacionId } = await montar()
      const respuesta = await pedir(ruta.method, ruta.url(e.claseId, grabacionId))
      expect(respuesta.statusCode).toBe(401)
      if (ruta.method !== "HEAD") expect(codigoDe(respuesta)).toBe("NO_AUTENTICADO")
      await sinEscribir(grabacionId, e.claseId)
    })

    it(`VIVO-1D21 ${titulo}: maestro de la clase con el cambio de contraseña pendiente, 403 CAMBIO_DE_CONTRASENA_REQUERIDO`, async () => {
      const { e, grabacionId } = await montar()
      const antes = llamadasAlProveedor()
      const respuesta = await pedir(
        ruta.method,
        ruta.url(e.claseId, grabacionId),
        e.tokenMaestroConCambio,
      )
      expect(respuesta.statusCode).toBe(403)
      expect(codigoSiHayCuerpo(ruta.method, respuesta) ?? "CAMBIO_DE_CONTRASENA_REQUERIDO").toBe(
        "CAMBIO_DE_CONTRASENA_REQUERIDO",
      )
      expect(llamadasAlProveedor()).toBe(antes)
    })

    it(`VIVO-1D22 ${titulo}: alumno inscrito con acceso restringido, 403 ACCESO_RESTRINGIDO`, async () => {
      const { e, grabacionId, recordId } = await montar()
      const antes = llamadasAlProveedor()
      const respuesta = await pedir(
        ruta.method,
        ruta.url(e.claseId, grabacionId),
        e.tokenAlumnoRestringido,
      )
      expect(respuesta.statusCode).toBe(403)
      expect(codigoSiHayCuerpo(ruta.method, respuesta) ?? "ACCESO_RESTRINGIDO").toBe(
        "ACCESO_RESTRINGIDO",
      )
      sinCamposProhibidos(respuesta, recordId)
      expect(llamadasAlProveedor()).toBe(antes)
    })

    it(`VIVO-1D23 ${titulo}: clase ajena e inexistente, 403 SIN_ACCESO_A_LA_CLASE con el mismo cuerpo`, async () => {
      const { e, grabacionId } = await montar()
      const antes = llamadasAlProveedor()
      const inexistente = "00000000-0000-4000-8000-000000000000"
      for (const token of [e.tokenMaestroAjeno, e.tokenAlumnoAjeno]) {
        const ajena = await pedir(ruta.method, ruta.url(e.claseId, grabacionId), token)
        expect(ajena.statusCode).toBe(403)
        expect(codigoSiHayCuerpo(ruta.method, ajena) ?? "SIN_ACCESO_A_LA_CLASE").toBe(
          "SIN_ACCESO_A_LA_CLASE",
        )
        const noExiste = await pedir(ruta.method, ruta.url(inexistente, grabacionId), token)
        expect(noExiste.statusCode).toBe(403)
        expect(noExiste.body).toBe(ajena.body)
      }
      const delAdmin = await pedir(ruta.method, ruta.url(inexistente, grabacionId), e.tokenAdmin)
      expect(delAdmin.statusCode).toBe(403)
      expect(codigoSiHayCuerpo(ruta.method, delAdmin) ?? "SIN_ACCESO_A_LA_CLASE").toBe(
        "SIN_ACCESO_A_LA_CLASE",
      )
      expect(llamadasAlProveedor()).toBe(antes)
      await sinEscribir(grabacionId, e.claseId)
    })

    for (const actor of ["estudiante", "maestro", "admin"] as const) {
      it(`VIVO-1D24 ${titulo}: clase archivada (lectura), ${actor}`, async () => {
        const { e, grabacionId, recordId } = await montar()
        await archivarClaseDePrueba(e.claseId)
        const respuesta = await pedir(
          ruta.method,
          ruta.url(e.claseId, grabacionId),
          tokenDe(e, actor),
        )
        if (actor === "estudiante") {
          expect(respuesta.statusCode).toBe(409)
          expect(codigoSiHayCuerpo(ruta.method, respuesta) ?? "CLASE_ARCHIVADA").toBe(
            "CLASE_ARCHIVADA",
          )
        } else {
          expect(respuesta.statusCode, respuesta.body).toBe(200)
        }
        sinCamposProhibidos(respuesta, recordId)
        await sinEscribir(grabacionId, e.claseId)
      })
    }

    for (const actor of ["estudiante", "maestro", "admin"] as const) {
      it(`VIVO-1D25 ${titulo}: ${actor} con acceso responde con éxito y sin campos prohibidos`, async () => {
        const { e, grabacionId, recordId } = await montar()
        const respuesta = await pedir(
          ruta.method,
          ruta.url(e.claseId, grabacionId),
          tokenDe(e, actor),
        )
        expect(respuesta.statusCode, respuesta.body).toBe(200)
        sinCamposProhibidos(respuesta, recordId)
        if (ruta.numero === 14) {
          expect(respuesta.json()).toEqual({
            reproduccion: { tipo: "reproductor", url: urlDelReproductorEnMemoria(recordId) },
          })
        }
        await sinEscribir(grabacionId, e.claseId)
      })
    }
  }

  it("VIVO-1D26 ruta 14: una grabación de otra clase o de una sala por la ruta de esta clase, 404 GRABACION_NO_ENCONTRADA sin preguntar al proveedor", async () => {
    const { e } = await montar()
    const otra = await montar()
    const adminId = await idDelAdminDePrueba()
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      abiertaEn: new Date(),
      claseIds: [e.claseId],
    })
    siguiente += 1
    const deSala = await crearGrabacionDePrueba({
      recordId: `${marca}-${String(siguiente)}`,
      sesionId: sala.id,
    })
    const antes = llamadasAlProveedor()
    for (const grabacionId of [
      otra.grabacionId,
      deSala.id,
      "00000000-0000-4000-8000-000000000000",
    ]) {
      for (const token of [e.tokenAlumno, e.tokenMaestro, e.tokenAdmin]) {
        const respuesta = await pedir("POST", urlReproduccion(e.claseId, grabacionId), token)
        expect(respuesta.statusCode, grabacionId).toBe(404)
        expect(codigoDe(respuesta)).toBe("GRABACION_NO_ENCONTRADA")
        expect(respuesta.headers["cache-control"]).toBe("no-store")
        expect(mensajeDe(respuesta)).toBe("Esa grabación ya no existe.")
      }
    }
    expect(llamadasAlProveedor()).toBe(antes)
  })
})

describe("VIVO-1D27 a VIVO-1D29: la cadena de middleware en las rutas 15 y 17 (solo el admin)", () => {
  for (const ruta of RUTAS_DE_ADMIN) {
    const titulo = `ruta ${String(ruta.numero)} (${ruta.nombre})`

    it(`VIVO-1D27 ${titulo}: sin token 401; cambio de contraseña pendiente 403; alumno restringido 403 ACCESO_RESTRINGIDO`, async () => {
      const { e, grabacionId, recordId } = await montar()
      const sinToken = await pedir(ruta.method, ruta.url(grabacionId))
      expect(sinToken.statusCode).toBe(401)
      const conCambio = await pedir(ruta.method, ruta.url(grabacionId), e.tokenMaestroConCambio)
      expect(conCambio.statusCode).toBe(403)
      expect(codigoSiHayCuerpo(ruta.method, conCambio) ?? "CAMBIO_DE_CONTRASENA_REQUERIDO").toBe(
        "CAMBIO_DE_CONTRASENA_REQUERIDO",
      )
      const restringido = await pedir(ruta.method, ruta.url(grabacionId), e.tokenAlumnoRestringido)
      expect(restringido.statusCode).toBe(403)
      expect(codigoSiHayCuerpo(ruta.method, restringido) ?? "ACCESO_RESTRINGIDO").toBe(
        "ACCESO_RESTRINGIDO",
      )
      sinCamposProhibidos(restringido, recordId)
      await sinEscribir(grabacionId, e.claseId)
    })

    it(`VIVO-1D28 ${titulo}: el estudiante y el maestro de la clase, 403 ROL_NO_PERMITIDO`, async () => {
      const { e, grabacionId } = await montar()
      for (const token of [e.tokenAlumno, e.tokenMaestro]) {
        const respuesta = await pedir(ruta.method, ruta.url(grabacionId), token)
        expect(respuesta.statusCode).toBe(403)
        expect(codigoSiHayCuerpo(ruta.method, respuesta) ?? "ROL_NO_PERMITIDO").toBe(
          "ROL_NO_PERMITIDO",
        )
      }
      await sinEscribir(grabacionId, e.claseId)
    })

    it(`VIVO-1D29 ${titulo}: el admin responde con éxito y sin campos prohibidos`, async () => {
      const { e, grabacionId, recordId } = await montar()
      const respuesta = await pedir(ruta.method, ruta.url(grabacionId), e.tokenAdmin)
      expect(respuesta.statusCode, respuesta.body).toBe(ruta.numero === 17 ? 204 : 200)
      sinCamposProhibidos(respuesta, recordId)
    })
  }
})
