import { randomUUID } from "node:crypto"

import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import {
  codigoDe,
  construirAppDeGrabaciones,
  crearEscenarioDeRecursosCompartidos,
  palabrasProhibidasEn,
  pedirEnVivo,
  recursosDeClase,
  urlPublicaciones,
  type EscenarioDeRecursosCompartidos,
} from "./ayudas-envivo.js"

// ENVIVO-01e2. VIVO-1E2-11 (§E-01e2.8): la autorización de publicar en una clase de origen y de ver la
// copia en la vinculada, actor por actor. La ruta de publicar conserva su cadena; la copia la ven solo
// los miembros de la vinculada; el maestro de la vinculada no la edita, no la mueve ni la borra (RN-07).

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

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)

const cuerpoDeRecurso = (titulo: string) => ({
  tipo: "material",
  titulo,
  texto: "Lean la guía.",
  temaId: null,
  archivoIds: [],
})

interface Montaje {
  r: EscenarioDeRecursosCompartidos
  copiaId: string
}

// Un origen con sus vinculadas y una copia ya publicada en V1.
const montar = async (): Promise<Montaje> => {
  const r = await crearEscenarioDeRecursosCompartidos(idsUsuarios, idsClases)
  const titulo = `Autorización ${randomUUID().slice(0, 8)}`
  const publicada = await pedir({
    method: "POST",
    url: urlPublicaciones(r.origen),
    token: r.e.tokenAdmin,
    payload: cuerpoDeRecurso(titulo),
  })
  expect(publicada.statusCode, publicada.body).toBe(201)
  expect(palabrasProhibidasEn(publicada)).toEqual([])
  expect(publicada.body).not.toMatch(/estadoPago|copiaDe|claveObjeto|clave_objeto/u)
  const [copia] = (await recursosDeClase(r.v1)).filter((x) => x.titulo === titulo)
  if (copia === undefined) throw new Error("Precondición: la copia en V1")
  return { r, copiaId: copia.id }
}

const sinCamposProhibidos = (respuesta: LightMyRequestResponse): void => {
  expect(palabrasProhibidasEn(respuesta)).toEqual([])
  expect(respuesta.body).not.toMatch(/estadoPago|copiaDe|claveObjeto|clave_objeto/u)
}

describe("VIVO-1E2-11: la autorización de los recursos compartidos", () => {
  it("VIVO-1E2-11: un estudiante que intenta publicar en el origen: 403 ROL_NO_PERMITIDO, sin copias", async () => {
    const { r } = await montar()
    const antes = (await recursosDeClase(r.v1)).length
    const respuesta = await pedir({
      method: "POST",
      url: urlPublicaciones(r.origen),
      token: r.e.tokenAlumno,
      payload: cuerpoDeRecurso("Del alumno"),
    })
    expect(respuesta.statusCode).toBe(403)
    expect(codigoDe(respuesta)).toBe("ROL_NO_PERMITIDO")
    expect((await recursosDeClase(r.v1)).length).toBe(antes)
  })

  it("VIVO-1E2-11: el maestro de V1 publicando en el origen: 403 SIN_ACCESO_A_LA_CLASE", async () => {
    const { r } = await montar()
    const respuesta = await pedir({
      method: "POST",
      url: urlPublicaciones(r.origen),
      token: r.tokenMaestroV1,
      payload: cuerpoDeRecurso("Del maestro de V1"),
    })
    expect(respuesta.statusCode).toBe(403)
    expect(codigoDe(respuesta)).toBe("SIN_ACCESO_A_LA_CLASE")
  })

  // El detalle de un recurso es solo de maestro y administrador: el rol se comprueba antes que la
  // inscripción, así que ahí el alumno recibe ROL_NO_PERMITIDO (diferencia aceptada en §E-01e2.P).
  it("VIVO-1E2-11: un alumno del origen fuera de V1 pidiendo «Recursos» (403 SIN_ACCESO_A_LA_CLASE) y el detalle de la copia (403 ROL_NO_PERMITIDO)", async () => {
    const { r, copiaId } = await montar()
    const lista = await pedir({
      method: "GET",
      url: `/api/clases/${r.v1}/recursos?bloque=aprendizaje&tema=sin-tema`,
      token: r.e.tokenAlumno,
    })
    expect(lista.statusCode).toBe(403)
    expect(codigoDe(lista)).toBe("SIN_ACCESO_A_LA_CLASE")
    const detalle = await pedir({
      method: "GET",
      url: `/api/clases/${r.v1}/recursos/${copiaId}`,
      token: r.e.tokenAlumno,
    })
    expect(detalle.statusCode).toBe(403)
    expect(codigoDe(detalle)).toBe("ROL_NO_PERMITIDO")
  })

  it("VIVO-1E2-11: un alumno restringido de V1: 403 ACCESO_RESTRINGIDO", async () => {
    const { r } = await montar()
    const respuesta = await pedir({
      method: "GET",
      url: `/api/clases/${r.v1}/recursos?bloque=aprendizaje&tema=sin-tema`,
      token: r.tokenRestringidoV1,
    })
    expect(respuesta.statusCode).toBe(403)
    expect(codigoDe(respuesta)).toBe("ACCESO_RESTRINGIDO")
    sinCamposProhibidos(respuesta)
  })

  it("VIVO-1E2-11: el maestro de V1 editando, moviendo y borrando la copia: 403, y la copia sigue", async () => {
    const { r, copiaId } = await montar()
    for (const [nombre, peticion] of [
      [
        "editar",
        {
          method: "PUT" as const,
          url: `/api/clases/${r.v1}/recursos/${copiaId}`,
          payload: { titulo: "Del maestro", texto: "x", temaId: null, archivoIds: [], version: 0 },
        },
      ],
      [
        "mover",
        {
          method: "PUT" as const,
          url: `/api/clases/${r.v1}/publicaciones/${copiaId}/tema`,
          payload: { temaId: null },
        },
      ],
      [
        "borrar",
        { method: "DELETE" as const, url: `/api/clases/${r.v1}/publicaciones/${copiaId}` },
      ],
    ] as const) {
      const respuesta = await pedir({ ...peticion, token: r.tokenMaestroV1 })
      expect(respuesta.statusCode, nombre).toBe(403)
    }
    expect((await recursosDeClase(r.v1)).some((x) => x.id === copiaId)).toBe(true)
  })

  it("VIVO-1E2-11: los cuerpos de publicar, «Recursos» y el detalle de la copia no llevan datos de pago, correos ni claves", async () => {
    const { r, copiaId } = await montar()
    const lista = await pedir({
      method: "GET",
      url: `/api/clases/${r.v1}/recursos?bloque=aprendizaje&tema=sin-tema`,
      token: r.tokenAlumnoV1,
    })
    expect(lista.statusCode, lista.body).toBe(200)
    expect(lista.body).toContain(copiaId)
    sinCamposProhibidos(lista)
    const detalle = await pedir({
      method: "GET",
      url: `/api/clases/${r.v1}/recursos/${copiaId}`,
      token: r.tokenMaestroV1,
    })
    expect(detalle.statusCode, detalle.body).toBe(200)
    sinCamposProhibidos(detalle)
  })
})
