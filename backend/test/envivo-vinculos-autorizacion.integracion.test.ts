import { conteoDeBorradoRespuestaSchema } from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { archivarClaseDePrueba } from "./ayudas-clases-archivadas.js"
import { borrarMovimientosYClasesDePrueba, crearClaseDePrueba } from "./ayudas-clases.js"
import {
  codigoDe,
  construirAppDeGrabaciones,
  crearEscenarioDeEnVivo,
  crearVinculoDePrueba,
  palabrasProhibidasEn,
  pedirEnVivo,
  urlVinculo,
  urlVinculos,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"

// ENVIVO-01e. VIVO-1E13 (§E-01e.8; la plantilla de autorización) para las rutas 19 a 21 y el conteo
// del borrado con sus dos cifras nuevas: sin token, cambio de contraseña pendiente, alumno
// restringido, estudiante y maestro (también el de la clase), clase inexistente con el mismo cuerpo,
// :claseId mal formado, la clase archivada, y que ningún cuerpo lleve datos de pago, correos ni datos
// de las grabaciones. Un caso por ruta y actor.

type Metodo = "GET" | "HEAD" | "PUT" | "DELETE"

interface Ruta {
  numero: 19 | 20 | 21
  nombre: string
  method: Metodo
  url: (claseId: string) => string
  conClase: boolean
}

const RUTAS: readonly Ruta[] = [
  { numero: 19, nombre: "GET lista", method: "GET", url: () => urlVinculos, conClase: false },
  { numero: 19, nombre: "HEAD lista", method: "HEAD", url: () => urlVinculos, conClase: false },
  { numero: 20, nombre: "PUT vincular", method: "PUT", url: urlVinculo, conClase: true },
  { numero: 21, nombre: "DELETE quitar", method: "DELETE", url: urlVinculo, conClase: true },
]

let app: FastifyInstance | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []

beforeAll(async () => {
  app = (await construirAppDeGrabaciones()).app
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
  origenId: string
}

// La clase del escenario (la que recibe, con su maestro y su alumno) y un origen libre.
const montar = async (): Promise<Montaje> => {
  const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
  const origen = await crearClaseDePrueba(idsClases, { maestroId: e.maestro.id, nombre: "Origen" })
  return { e, origenId: origen.id }
}

const pedirRuta = (
  ruta: Ruta,
  claseId: string,
  origenId: string,
  token?: string,
): Promise<LightMyRequestResponse> =>
  pedirEnVivo(obtenerApp(), {
    method: ruta.method,
    url: ruta.url(claseId),
    ...(token === undefined ? {} : { token }),
    ...(ruta.method === "PUT" ? { payload: { origenId } } : {}),
  })

const codigoSiHayCuerpo = (ruta: Ruta, respuesta: LightMyRequestResponse): string | null =>
  ruta.method === "HEAD" ? null : codigoDe(respuesta)

const sinVinculo = async (claseId: string): Promise<void> => {
  expect(await obtenerDb().claseVinculada.findUnique({ where: { claseId } })).toBeNull()
}

const sinCamposProhibidos = (respuesta: LightMyRequestResponse): void => {
  expect(palabrasProhibidasEn(respuesta)).toEqual([])
  expect(respuesta.body).not.toMatch(/@pruebas\.local|correo|email|grabaciones\//u)
}

describe("VIVO-1E13: la cadena de middleware en las rutas 19 a 21", () => {
  for (const ruta of RUTAS) {
    const titulo = `ruta ${String(ruta.numero)} (${ruta.nombre})`

    it(`VIVO-1E13 ${titulo}: sin token, 401 NO_AUTENTICADO`, async () => {
      const { e, origenId } = await montar()
      const respuesta = await pedirRuta(ruta, e.claseId, origenId)
      expect(respuesta.statusCode).toBe(401)
      if (ruta.method !== "HEAD") expect(codigoDe(respuesta)).toBe("NO_AUTENTICADO")
      await sinVinculo(e.claseId)
    })

    it(`VIVO-1E13 ${titulo}: maestro con el cambio de contraseña pendiente, 403 CAMBIO_DE_CONTRASENA_REQUERIDO`, async () => {
      const { e, origenId } = await montar()
      const respuesta = await pedirRuta(ruta, e.claseId, origenId, e.tokenMaestroConCambio)
      expect(respuesta.statusCode).toBe(403)
      expect(codigoSiHayCuerpo(ruta, respuesta) ?? "CAMBIO_DE_CONTRASENA_REQUERIDO").toBe(
        "CAMBIO_DE_CONTRASENA_REQUERIDO",
      )
      await sinVinculo(e.claseId)
    })

    it(`VIVO-1E13 ${titulo}: alumno restringido, 403 ACCESO_RESTRINGIDO`, async () => {
      const { e, origenId } = await montar()
      const respuesta = await pedirRuta(ruta, e.claseId, origenId, e.tokenAlumnoRestringido)
      expect(respuesta.statusCode).toBe(403)
      expect(codigoSiHayCuerpo(ruta, respuesta) ?? "ACCESO_RESTRINGIDO").toBe("ACCESO_RESTRINGIDO")
      sinCamposProhibidos(respuesta)
      await sinVinculo(e.claseId)
    })

    it(`VIVO-1E13 ${titulo}: el estudiante y el maestro (también el de la clase), 403 ROL_NO_PERMITIDO`, async () => {
      const { e, origenId } = await montar()
      for (const token of [
        e.tokenAlumno,
        e.tokenMaestro,
        e.tokenMaestroAjeno,
        e.tokenAlumnoAjeno,
      ]) {
        const respuesta = await pedirRuta(ruta, e.claseId, origenId, token)
        expect(respuesta.statusCode).toBe(403)
        expect(codigoSiHayCuerpo(ruta, respuesta) ?? "ROL_NO_PERMITIDO").toBe("ROL_NO_PERMITIDO")
      }
      await sinVinculo(e.claseId)
    })

    if (ruta.conClase) {
      it(`VIVO-1E13 ${titulo}: clase inexistente, 403 SIN_ACCESO_A_LA_CLASE con el mismo cuerpo; :claseId mal formado, 400`, async () => {
        const { e, origenId } = await montar()
        const uno = await pedirRuta(
          ruta,
          "00000000-0000-4000-8000-000000000000",
          origenId,
          e.tokenAdmin,
        )
        const otro = await pedirRuta(
          ruta,
          "11111111-1111-4111-8111-111111111111",
          origenId,
          e.tokenAdmin,
        )
        expect(uno.statusCode).toBe(403)
        expect(codigoDe(uno)).toBe("SIN_ACCESO_A_LA_CLASE")
        expect(otro.body).toBe(uno.body)
        const mal = await pedirRuta(ruta, "no-es-uuid", origenId, e.tokenAdmin)
        expect(mal.statusCode).toBe(400)
      })

      it(`VIVO-1E13 ${titulo}: la que recibe archivada`, async () => {
        const { e, origenId } = await montar()
        if (ruta.method === "DELETE") await crearVinculoDePrueba(e.claseId, origenId)
        await archivarClaseDePrueba(e.claseId)
        const respuesta = await pedirRuta(ruta, e.claseId, origenId, e.tokenAdmin)
        if (ruta.method === "PUT") {
          expect(respuesta.statusCode).toBe(409)
          expect(codigoDe(respuesta)).toBe("CLASE_ARCHIVADA")
        } else {
          expect(respuesta.statusCode, respuesta.body).toBe(204)
        }
        await sinVinculo(e.claseId)
      })
    }

    it(`VIVO-1E13 ${titulo}: el admin responde con éxito y sin campos prohibidos`, async () => {
      const { e, origenId } = await montar()
      if (ruta.method === "DELETE") await crearVinculoDePrueba(e.claseId, origenId)
      const respuesta = await pedirRuta(ruta, e.claseId, origenId, e.tokenAdmin)
      expect(respuesta.statusCode, respuesta.body).toBe(ruta.method === "DELETE" ? 204 : 200)
      sinCamposProhibidos(respuesta)
    })
  }

  it("VIVO-1E13 conteo del borrado: solo el admin, con las dos cifras de grabaciones", async () => {
    const { e } = await montar()
    await archivarClaseDePrueba(e.claseId)
    const url = `/api/admin/clases/${e.claseId}/conteo-de-borrado`
    for (const token of [e.tokenAlumno, e.tokenMaestro]) {
      const respuesta = await pedirEnVivo(obtenerApp(), { method: "GET", url, token })
      expect(respuesta.statusCode).toBe(403)
      expect(codigoDe(respuesta)).toBe("ROL_NO_PERMITIDO")
    }
    const respuesta = await pedirEnVivo(obtenerApp(), { method: "GET", url, token: e.tokenAdmin })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(conteoDeBorradoRespuestaSchema.parse(respuesta.json())).toMatchObject({
      grabacionesQueSeBorran: 0,
      grabacionesQueSeConservan: 0,
    })
    sinCamposProhibidos(respuesta)
  })
})
