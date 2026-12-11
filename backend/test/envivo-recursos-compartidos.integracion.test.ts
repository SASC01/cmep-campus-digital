import { randomUUID } from "node:crypto"

import { listaRecursosRespuestaSchema } from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { crearPublicacion } from "../src/adapters/db/index.js"
import { COLA_AVISO_FALLIDO, COLA_MATERIAL_CREADO } from "../src/core/eventos/avisos-de-clase.js"
import { COLA_BORRAR_OBJETOS, COLA_COPIAR_OBJETOS } from "../src/core/eventos/objetos.js"
import { procesarCopiaDeObjetos } from "../src/workers/objetos.js"
import type { AlmacenEnMemoria } from "./almacen-en-memoria.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { archivarClaseDePrueba } from "./ayudas-clases-archivadas.js"
import {
  borrarMovimientosYClasesDePrueba,
  crearClaseDePrueba,
  idDelAdminDePrueba,
} from "./ayudas-clases.js"
import {
  adjuntoPendienteDePrueba,
  archivoParaPublicarDePrueba,
  codigoDe,
  construirAppDeGrabaciones,
  crearEscenarioDeRecursosCompartidos,
  crearVinculoDePrueba,
  ejecutorQueAnotaLlamadas,
  pedirEnVivo,
  recursosDeClase,
  trabajosQueMencionan,
  urlPublicaciones,
  urlVinculo,
  type EscenarioDeRecursosCompartidos,
} from "./ayudas-envivo.js"
import { crearTemaDePrueba } from "./ayudas-tareas.js"
import { crearObjetosEnMemoria } from "./objetos-en-memoria.js"

// ENVIVO-01e2. VIVO-1E2-03 (publicar con copias), VIVO-1E2-04 (lo que no copia), VIVO-1E2-05 (después
// de publicar), VIVO-1E2-06 (el borrado definitivo) y VIVO-1E2-12 (sin consultas en un ciclo). Los
// adjuntos usan el almacén en memoria y COPIAR_OBJETOS se procesa con procesarCopiaDeObjetos y el
// doble de objetos. Ninguna prueba llama al proveedor ni a un almacén real.

let app: FastifyInstance | undefined
let almacen: AlmacenEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []

beforeAll(async () => {
  const construida = await construirAppDeGrabaciones()
  app = construida.app
  almacen = construida.almacen
})

afterAll(async () => {
  // Las copias en curso impiden borrar las clases (copia_de con RESTRICT): se terminan antes.
  await obtenerDb().archivo.updateMany({
    where: { claseId: { in: idsClases }, copiaDe: { not: null } },
    data: { copiaDe: null },
  })
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}

const obtenerAlmacen = (): AlmacenEnMemoria => {
  if (!almacen) throw new Error("El almacén no se construyó en beforeAll")
  return almacen
}

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)

const escenario = (): Promise<EscenarioDeRecursosCompartidos> =>
  crearEscenarioDeRecursosCompartidos(idsUsuarios, idsClases)

const log = { info: () => undefined, warn: () => undefined, error: () => undefined }

interface Publicar {
  token: string
  claseId: string
  tipo?: "material" | "anuncio"
  titulo?: string
  temaId?: string | null
  archivoIds?: string[]
  extra?: Record<string, unknown>
}

const publicar = ({
  token,
  claseId,
  tipo = "material",
  titulo = "Guía de la unidad 3",
  temaId = null,
  archivoIds = [],
  extra = {},
}: Publicar): Promise<LightMyRequestResponse> =>
  pedir({
    method: "POST",
    url: urlPublicaciones(claseId),
    token,
    payload:
      tipo === "anuncio"
        ? { tipo, texto: "Mañana no hay clase.", archivoIds, ...extra }
        : { tipo, titulo, texto: "Lean la guía.", temaId, archivoIds, ...extra },
  })

const idDe = (respuesta: LightMyRequestResponse): string => {
  expect(respuesta.statusCode, respuesta.body).toBe(201)
  return respuesta.json<{ publicacion: { id: string } }>().publicacion.id
}

const copiasDe = async (claseId: string, titulo: string) =>
  (await recursosDeClase(claseId)).filter((r) => r.titulo === titulo)

// Procesa los COPIAR_OBJETOS de unos archivos copia con el doble de objetos, que tiene sus originales.
const terminarCopias = async (archivoIds: string[]) => {
  const filas = await obtenerDb().archivo.findMany({
    where: { id: { in: archivoIds } },
    select: { copiaDe: true },
  })
  const originales = await obtenerDb().archivo.findMany({
    where: { id: { in: filas.flatMap((f) => (f.copiaDe === null ? [] : [f.copiaDe])) } },
    select: { claveObjeto: true },
  })
  await procesarCopiaDeObjetos(
    { id: randomUUID(), datos: { archivoIds } },
    { almacenDeObjetos: crearObjetosEnMemoria(originales.map((o) => o.claveObjeto)), log },
  )
}

// «Recursos» de aprendizaje de una clase, en un tema, como la pide un alumno.
const recursoEnLaLista = async (
  claseId: string,
  tema: string,
  recursoId: string,
  token: string,
) => {
  const respuesta = await pedir({
    method: "GET",
    url: `/api/clases/${claseId}/recursos?bloque=aprendizaje&tema=${tema}&limite=100`,
    token,
  })
  expect(respuesta.statusCode, respuesta.body).toBe(200)
  return {
    respuesta,
    recurso: listaRecursosRespuestaSchema
      .parse(respuesta.json())
      .recursos.find((x) => x.id === recursoId),
  }
}

const descargar = (claseId: string, archivoId: string, token: string) =>
  pedir({ method: "POST", url: `/api/clases/${claseId}/archivos/${archivoId}/descarga`, token })

describe("VIVO-1E2-03: publicar un recurso de aprendizaje con copias", () => {
  it("VIVO-1E2-03: cada vinculada activa recibe su copia con el tema que coincide y sus archivos en copia; la archivada no; los trabajos llevan solo ids; la copia se ve en la vinculada y su adjunto se descarga al terminar la copia", async () => {
    const r = await escenario()
    const adminId = await idDelAdminDePrueba()
    const temaO = await crearTemaDePrueba({ claseId: r.origen, nombre: "Unidad Tres" })
    const temaV1 = await crearTemaDePrueba({ claseId: r.v1, nombre: "UNIDÁD  tres" })
    const a1 = await adjuntoPendienteDePrueba(obtenerAlmacen(), {
      claseId: r.origen,
      subidoPor: adminId,
    })
    const a2 = await adjuntoPendienteDePrueba(obtenerAlmacen(), {
      claseId: r.origen,
      subidoPor: adminId,
    })
    const titulo = `Guía ${randomUUID().slice(0, 8)}`

    const respuesta = await publicar({
      token: r.e.tokenAdmin,
      claseId: r.origen,
      titulo,
      temaId: temaO.id,
      archivoIds: [a1.id, a2.id],
    })
    const originalId = idDe(respuesta)
    expect(
      respuesta.json<{ publicacion: { adjuntos: unknown[] } }>().publicacion.adjuntos,
    ).toHaveLength(2)

    const [copiaV1] = await copiasDe(r.v1, titulo)
    const [copiaV2] = await copiasDe(r.v2, titulo)
    if (copiaV1 === undefined || copiaV2 === undefined) throw new Error("Precondición: las copias")
    expect(copiaV1).toMatchObject({
      temaId: temaV1.id,
      bloque: "aprendizaje",
      version: 0,
      autorId: adminId,
    })
    expect(copiaV2.temaId).toBeNull()
    for (const [claseId, copia] of [
      [r.v1, copiaV1],
      [r.v2, copiaV2],
    ] as const) {
      expect(copia.archivos).toHaveLength(2)
      for (const archivo of copia.archivos) {
        expect(archivo.estado).toBe("confirmado")
        expect([a1.id, a2.id]).toContain(archivo.copiaDe)
        expect(archivo.claveObjeto).toBe(`materiales/${claseId}/${archivo.id}`)
        expect(archivo.claseId).toBe(claseId)
      }
    }
    expect(await copiasDe(r.v3, titulo)).toEqual([])

    expect(await trabajosQueMencionan(COLA_MATERIAL_CREADO, originalId)).toHaveLength(1)
    for (const copia of [copiaV1, copiaV2]) {
      const [trabajo, ...otros] = await trabajosQueMencionan(COLA_MATERIAL_CREADO, copia.id)
      expect(otros).toEqual([])
      expect(trabajo).toMatchObject({
        id: copia.id,
        datos: { publicacionId: copia.id, claseId: copia.id === copiaV1.id ? r.v1 : r.v2 },
        retry_limit: 3,
        retry_backoff: true,
        dead_letter: COLA_AVISO_FALLIDO,
      })
      expect(Math.abs((trabajo?.retention_seconds ?? 0) - 604_800)).toBeLessThanOrEqual(5)
      expect(Object.keys(trabajo?.datos ?? {}).sort()).toEqual(["claseId", "publicacionId"])
    }
    const idsCopia = [...copiaV1.archivos, ...copiaV2.archivos].map((a) => a.id)
    const copiasDeObjetos = await trabajosQueMencionan(COLA_COPIAR_OBJETOS, idsCopia[0] ?? "")
    expect(copiasDeObjetos).toHaveLength(1)
    expect(
      [...((copiasDeObjetos[0]?.datos.archivoIds as string[] | undefined) ?? [])].sort(),
    ).toEqual([...idsCopia].sort())
    for (const trabajo of [...copiasDeObjetos]) {
      expect(JSON.stringify(trabajo.datos)).not.toMatch(/Guía|Lean|@|Administración/u)
    }

    const enLaLista = await recursoEnLaLista(r.v1, temaV1.id, copiaV1.id, r.tokenAlumnoV1)
    expect(enLaLista.recurso?.adjuntos).toHaveLength(2)
    expect(enLaLista.recurso?.autor).toMatchObject({ administracion: true })

    const [primerAdjunto] = copiaV1.archivos
    if (primerAdjunto === undefined) throw new Error("Precondición: un adjunto")
    const enCopia = await descargar(r.v1, primerAdjunto.id, r.tokenAlumnoV1)
    expect(enCopia.statusCode).toBe(409)
    expect(codigoDe(enCopia)).toBe("ARCHIVO_EN_COPIA")
    await terminarCopias(idsCopia)
    const copiado = await obtenerDb().archivo.findUnique({
      where: { id: primerAdjunto.id },
      select: { copiaDe: true },
    })
    expect(copiado?.copiaDe).toBeNull()
    expect((await descargar(r.v1, primerAdjunto.id, r.tokenAlumnoV1)).statusCode).toBe(200)
  })
})

describe("VIVO-1E2-04: lo que no copia", () => {
  it("VIVO-1E2-04: un recurso del docente, un anuncio, un recurso en una clase sin vinculadas y uno en V1 no copian nada; las llaves de más en el cuerpo no cambian el resultado", async () => {
    const r = await escenario()
    const sinVinculadas = (await crearClaseDePrueba(idsClases, { maestroId: r.e.maestro.id })).id
    const materialesDe = async (claseId: string) => (await recursosDeClase(claseId)).length
    const antes = {
      origen: await materialesDe(r.origen),
      v1: await materialesDe(r.v1),
      v2: await materialesDe(r.v2),
    }

    const casos = [
      { token: r.e.tokenMaestro, claseId: r.origen, tipo: "material" as const },
      { token: r.e.tokenAdmin, claseId: r.origen, tipo: "anuncio" as const },
      { token: r.e.tokenAdmin, claseId: sinVinculadas, tipo: "material" as const },
      { token: r.e.tokenAdmin, claseId: r.v1, tipo: "material" as const },
    ]
    for (const caso of casos) {
      const id = idDe(await publicar(caso))
      const avisos = [
        ...(await trabajosQueMencionan(COLA_MATERIAL_CREADO, id)),
        ...(await trabajosQueMencionan("PUBLICACION_CREADA", id)),
      ]
      expect(
        avisos.map((t) => t.id),
        JSON.stringify(caso),
      ).toEqual([id])
      expect(await trabajosQueMencionan(COLA_COPIAR_OBJETOS, id)).toEqual([])
    }
    // El recurso del docente y el de V1 son materiales de su clase; ninguno llegó a otra.
    expect(await materialesDe(r.origen)).toBe(antes.origen + 1)
    expect(await materialesDe(r.v1)).toBe(antes.v1 + 1)
    expect(await materialesDe(r.v2)).toBe(antes.v2)

    const titulo = `Con llaves de más ${randomUUID().slice(0, 8)}`
    idDe(
      await publicar({
        token: r.e.tokenAdmin,
        claseId: r.origen,
        titulo,
        extra: { vinculadas: [], copiar: false, bloque: "docente" },
      }),
    )
    expect((await copiasDe(r.v1, titulo)).map((c) => c.bloque)).toEqual(["aprendizaje"])
    expect(await copiasDe(r.v2, titulo)).toHaveLength(1)
    expect(await copiasDe(r.v3, titulo)).toEqual([])
  })
})

describe("VIVO-1E2-05: después de publicar", () => {
  it("VIVO-1E2-05: editar, mover o borrar el original no cambia la copia; borrar el original con la copia en curso no la impide; los comentarios son de cada clase; el maestro de V1 no toca la copia y el admin sí", async () => {
    const r = await escenario()
    const adminId = await idDelAdminDePrueba()
    const otroTema = await crearTemaDePrueba({ claseId: r.origen, nombre: "Otro tema" })
    const adjunto = await adjuntoPendienteDePrueba(obtenerAlmacen(), {
      claseId: r.origen,
      subidoPor: adminId,
    })
    const titulo = `Original ${randomUUID().slice(0, 8)}`
    const originalId = idDe(
      await publicar({
        token: r.e.tokenAdmin,
        claseId: r.origen,
        titulo,
        archivoIds: [adjunto.id],
      }),
    )
    const [copia] = await copiasDe(r.v1, titulo)
    if (copia === undefined) throw new Error("Precondición: la copia")

    const editado = await pedir({
      method: "PUT",
      url: `/api/clases/${r.origen}/recursos/${originalId}`,
      token: r.e.tokenAdmin,
      payload: {
        titulo: "Editado",
        texto: "Otro texto",
        temaId: otroTema.id,
        archivoIds: [],
        version: 0,
      },
    })
    expect(editado.statusCode, editado.body).toBe(200)
    const movido = await pedir({
      method: "PUT",
      url: `/api/clases/${r.origen}/publicaciones/${originalId}/tema`,
      token: r.e.tokenAdmin,
      payload: { temaId: null },
    })
    expect(movido.statusCode, movido.body).toBe(200)
    const comentario = await pedir({
      method: "POST",
      url: `/api/clases/${r.origen}/publicaciones/${originalId}/comentarios`,
      token: r.e.tokenAlumno,
      payload: { texto: "Comentario en el original" },
    })
    expect(comentario.statusCode, comentario.body).toBe(201)
    const borrado = await pedir({
      method: "DELETE",
      url: `/api/clases/${r.origen}/publicaciones/${originalId}`,
      token: r.e.tokenAdmin,
    })
    expect(borrado.statusCode, borrado.body).toBe(204)

    const [despues] = await copiasDe(r.v1, titulo)
    expect(despues).toMatchObject({ id: copia.id, titulo, texto: "Lean la guía.", temaId: null })
    expect(despues?.archivos.map((a) => a.id)).toEqual(copia.archivos.map((a) => a.id))
    expect(
      (await recursoEnLaLista(r.v1, "sin-tema", copia.id, r.tokenAlumnoV1)).recurso?.comentarios,
    ).toBe(0)

    const idsCopia = copia.archivos.map((a) => a.id)
    await terminarCopias(idsCopia)
    expect((await descargar(r.v1, idsCopia[0] ?? "", r.tokenAlumnoV1)).statusCode).toBe(200)

    for (const [nombre, peticion] of [
      [
        "editar",
        {
          method: "PUT" as const,
          url: `/api/clases/${r.v1}/recursos/${copia.id}`,
          payload: {
            titulo: "Del maestro",
            texto: "x",
            temaId: null,
            archivoIds: idsCopia,
            version: 0,
          },
        },
      ],
      [
        "mover",
        {
          method: "PUT" as const,
          url: `/api/clases/${r.v1}/publicaciones/${copia.id}/tema`,
          payload: { temaId: null },
        },
      ],
      [
        "borrar",
        { method: "DELETE" as const, url: `/api/clases/${r.v1}/publicaciones/${copia.id}` },
      ],
    ] as const) {
      const respuesta = await pedir({ ...peticion, token: r.tokenMaestroV1 })
      expect(respuesta.statusCode, nombre).toBe(403)
    }
    const delAdmin = await pedir({
      method: "PUT",
      url: `/api/clases/${r.v1}/recursos/${copia.id}`,
      token: r.e.tokenAdmin,
      payload: { titulo: "Del admin", texto: "x", temaId: null, archivoIds: idsCopia, version: 0 },
    })
    expect(delAdmin.statusCode, delAdmin.body).toBe(200)
  })

  it("VIVO-1E2-05: quitar el vínculo o cambiar de origen conserva la copia; vincular no copia lo ya publicado; una archivada no recibe ni recupera al restaurarse (DH-43 a), y después sí recibe", async () => {
    const r = await escenario()
    const otroOrigen = (await crearClaseDePrueba(idsClases, { maestroId: r.e.maestro.id })).id
    const titulo = `Antes ${randomUUID().slice(0, 8)}`
    idDe(await publicar({ token: r.e.tokenAdmin, claseId: r.origen, titulo }))

    expect(
      (await pedir({ method: "DELETE", url: urlVinculo(r.v1), token: r.e.tokenAdmin })).statusCode,
    ).toBe(204)
    const cambio = await pedir({
      method: "PUT",
      url: urlVinculo(r.v2),
      token: r.e.tokenAdmin,
      payload: { origenId: otroOrigen },
    })
    expect(cambio.statusCode, cambio.body).toBe(200)
    expect(await copiasDe(r.v1, titulo)).toHaveLength(1)
    expect(await copiasDe(r.v2, titulo)).toHaveLength(1)

    const nueva = (await crearClaseDePrueba(idsClases, { maestroId: r.e.maestro.id })).id
    expect(
      (
        await pedir({
          method: "PUT",
          url: urlVinculo(nueva),
          token: r.e.tokenAdmin,
          payload: { origenId: r.origen },
        })
      ).statusCode,
    ).toBe(200)
    expect(await copiasDe(nueva, titulo)).toEqual([])

    await archivarClaseDePrueba(nueva)
    const mientras = `Mientras ${randomUUID().slice(0, 8)}`
    idDe(await publicar({ token: r.e.tokenAdmin, claseId: r.origen, titulo: mientras }))
    expect(await copiasDe(nueva, mientras)).toEqual([])
    await obtenerDb().clase.update({
      where: { id: nueva },
      data: { activa: true, archivadaEn: null },
      select: { id: true },
    })
    expect(await copiasDe(nueva, mientras)).toEqual([])
    const despues = `Después ${randomUUID().slice(0, 8)}`
    idDe(await publicar({ token: r.e.tokenAdmin, claseId: r.origen, titulo: despues }))
    expect(await copiasDe(nueva, despues)).toHaveLength(1)
    expect(await copiasDe(r.v1, despues)).toEqual([])
  })
})

describe("VIVO-1E2-06: el borrado definitivo", () => {
  it("VIVO-1E2-06: con la copia de objetos en curso, borrar el origen o la vinculada da 409; después, borrar el origen deja la copia en V1 y solo lleva claves del origen; borrar V1 solo lleva las suyas", async () => {
    const r = await escenario()
    const adminId = await idDelAdminDePrueba()
    const adjunto = await adjuntoPendienteDePrueba(obtenerAlmacen(), {
      claseId: r.origen,
      subidoPor: adminId,
    })
    const titulo = `Borrado ${randomUUID().slice(0, 8)}`
    idDe(
      await publicar({
        token: r.e.tokenAdmin,
        claseId: r.origen,
        titulo,
        archivoIds: [adjunto.id],
      }),
    )
    const [copia] = await copiasDe(r.v1, titulo)
    if (copia === undefined) throw new Error("Precondición: la copia")
    await archivarClaseDePrueba(r.origen)
    await archivarClaseDePrueba(r.v1)

    for (const claseId of [r.origen, r.v1]) {
      const respuesta = await pedir({
        method: "DELETE",
        url: `/api/admin/clases/${claseId}?confirmar=borrar`,
        token: r.e.tokenAdmin,
      })
      expect(respuesta.statusCode, claseId).toBe(409)
      expect(codigoDe(respuesta)).toBe("CLASE_CON_COPIAS_EN_CURSO")
    }
    expect(await copiasDe(r.v1, titulo)).toHaveLength(1)

    await terminarCopias(
      [...(await copiasDe(r.v1, titulo)), ...(await copiasDe(r.v2, titulo))].flatMap((c) =>
        c.archivos.map((a) => a.id),
      ),
    )
    const conteo = await pedir({
      method: "GET",
      url: `/api/admin/clases/${r.origen}/conteo-de-borrado`,
      token: r.e.tokenAdmin,
    })
    expect(conteo.json<{ archivos: number }>().archivos).toBe(1)
    const borradoO = await pedir({
      method: "DELETE",
      url: `/api/admin/clases/${r.origen}?confirmar=borrar`,
      token: r.e.tokenAdmin,
    })
    expect(borradoO.statusCode, borradoO.body).toBe(204)
    const [quedan] = await copiasDe(r.v1, titulo)
    expect(quedan?.archivos.map((a) => a.id)).toEqual(copia.archivos.map((a) => a.id))
    const deO = await trabajosQueMencionan(COLA_BORRAR_OBJETOS, adjunto.claveObjeto)
    expect(deO).toHaveLength(1)
    const clavesDeO = (deO[0]?.datos.claves as string[] | undefined) ?? []
    expect(clavesDeO.length).toBeGreaterThan(0)
    expect(clavesDeO.every((clave) => clave.startsWith(`materiales/${r.origen}/`))).toBe(true)

    const borradoV1 = await pedir({
      method: "DELETE",
      url: `/api/admin/clases/${r.v1}?confirmar=borrar`,
      token: r.e.tokenAdmin,
    })
    expect(borradoV1.statusCode, borradoV1.body).toBe(204)
    const deV1 = await trabajosQueMencionan(
      COLA_BORRAR_OBJETOS,
      copia.archivos[0]?.claveObjeto ?? "",
    )
    expect(deV1).toHaveLength(1)
    const clavesDeV1 = (deV1[0]?.datos.claves as string[] | undefined) ?? []
    expect(clavesDeV1.every((clave) => clave.startsWith(`materiales/${r.v1}/`))).toBe(true)
  })
})

describe("VIVO-1E2-12: sin consultas en un ciclo", () => {
  // Las llamadas de modelo de la transacción de publicar (ejecutorQueAnotaLlamadas, sobre el gancho de
  // ayudas-envivo) son las mismas con 1, 2 y 5 vinculadas activas y con 1 y 5 adjuntos.
  const llamadasCon = async (vinculadas: number, adjuntos: number): Promise<string[]> => {
    const r = await escenario()
    const adminId = await idDelAdminDePrueba()
    const origen = (await crearClaseDePrueba(idsClases, { maestroId: r.e.maestro.id })).id
    for (let i = 0; i < vinculadas; i += 1) {
      const v = (await crearClaseDePrueba(idsClases, { maestroId: r.e.maestro.id })).id
      await crearVinculoDePrueba(v, origen)
    }
    const archivos = []
    for (let i = 0; i < adjuntos; i += 1) {
      archivos.push(
        archivoParaPublicarDePrueba(
          await adjuntoPendienteDePrueba(obtenerAlmacen(), { claseId: origen, subidoPor: adminId }),
        ),
      )
    }
    const espia = ejecutorQueAnotaLlamadas()
    await crearPublicacion(
      {
        id: randomUUID(),
        claseId: origen,
        autorId: adminId,
        tipo: "material",
        titulo: "Sin ciclo",
        texto: "",
        bloque: "aprendizaje",
        archivos,
      },
      () => Promise.resolve(),
      espia.ejecutor,
    )
    const copias = await obtenerDb().publicacion.count({
      where: { titulo: "Sin ciclo", clase: { vinculo: { origenId: origen } } },
    })
    expect(copias, "Precondición: las copias se crearon").toBe(vinculadas)
    return espia.llamadas
  }

  it("VIVO-1E2-12: las mismas llamadas con 1, 2 y 5 vinculadas y con 1 y 5 adjuntos", async () => {
    const base = await llamadasCon(1, 1)
    expect(base.filter((l) => l.endsWith(".createMany"))).toEqual([
      "publicacion.createMany",
      "archivo.createMany",
    ])
    for (const [vinculadas, adjuntos] of [
      [2, 1],
      [5, 1],
      [1, 5],
      [5, 5],
    ] as const) {
      expect(
        await llamadasCon(vinculadas, adjuntos),
        `${String(vinculadas)} y ${String(adjuntos)}`,
      ).toEqual(base)
    }
  }, 120_000)
})
