import { listaDeVinculosRespuestaSchema, vinculoRespuestaSchema } from "@campus/shared"
import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { registrarGrabaciones, vincularClase } from "../src/adapters/db/index.js"
import { esAppError } from "../src/core/errores.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { archivarClaseDePrueba } from "./ayudas-clases-archivadas.js"
import { borrarMovimientosYClasesDePrueba, crearClaseDePrueba } from "./ayudas-clases.js"
import {
  borrarGrabacionesDePrueba,
  codigoDe,
  construirAppDeGrabaciones,
  crearEscenarioDeEnVivo,
  crearGrabacionDePrueba,
  crearSesionDePrueba,
  crearVinculoDePrueba,
  HORA_MS,
  leerGrabacionPorRecordId,
  marcaDeGrabaciones,
  mensajeDe,
  pedirEnVivo,
  referenciasDeGrabacion,
  urlVinculo,
  urlVinculos,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"

// ENVIVO-01e. VIVO-1E03 (vincular), VIVO-1E04 (quitar), VIVO-1E05 (la lista 19), VIVO-1E06 (el
// registro después de vincular) y VIVO-1E14 (VALIDACION). Ninguna prueba llama al proveedor.

let app: FastifyInstance | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const marca = marcaDeGrabaciones()
let siguiente = 0

beforeAll(async () => {
  app = (await construirAppDeGrabaciones()).app
})

afterAll(async () => {
  await borrarGrabacionesDePrueba(marca)
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)

const nuevoRecordId = (): string => {
  siguiente += 1
  return `${marca}-${String(siguiente)}`
}

const escenario = (): Promise<EscenarioDeEnVivo> => crearEscenarioDeEnVivo(idsUsuarios, idsClases)

const clase = async (e: EscenarioDeEnVivo, nombre: string): Promise<string> =>
  (await crearClaseDePrueba(idsClases, { maestroId: e.maestro.id, nombre })).id

const vincular = (e: EscenarioDeEnVivo, claseId: string, origenId: unknown) =>
  pedir({ method: "PUT", url: urlVinculo(claseId), token: e.tokenAdmin, payload: { origenId } })

const vinculoDe = (claseId: string) =>
  obtenerDb().claseVinculada.findUnique({
    where: { claseId },
    select: { origenId: true, creadoEn: true },
  })

const referenciasDeClase = async (claseId: string): Promise<string[]> =>
  (
    await obtenerDb().grabacionDeClase.findMany({
      where: { claseId },
      select: { grabacionId: true },
      orderBy: { grabacionId: "asc" },
    })
  ).map((fila) => fila.grabacionId)

describe("VIVO-1E03: vincular", () => {
  it("VIVO-1E03: la que recibe obtiene las referencias del origen (pendiente, lista y fallida, nunca una lápida) con su grabada_en; repetir no duplica; cambiar de origen conserva lo de antes y suma lo nuevo; la respuesta trae nombres y archivada", async () => {
    const e = await escenario()
    const origen = await clase(e, "Historia B")
    const otroOrigen = await clase(e, "Historia D")
    const vinculada = await clase(e, "Historia A")
    const grabadaEn = new Date(Date.now() - 5 * HORA_MS)
    grabadaEn.setUTCMilliseconds(0)
    const delOrigen = []
    for (const estado of ["pendiente", "lista", "fallida"] as const) {
      delOrigen.push(
        (
          await crearGrabacionDePrueba({
            recordId: nuevoRecordId(),
            estado,
            grabadaEn,
            claseIds: [origen],
          })
        ).id,
      )
    }
    const lapida = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      estado: "borrada",
      claseIds: [origen],
    })
    const delOtro = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      claseIds: [otroOrigen],
    })

    const respuesta = await vincular(e, vinculada, origen.toUpperCase())
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const { vinculo } = vinculoRespuestaSchema.parse(respuesta.json())
    expect(vinculo).toMatchObject({
      clase: { id: vinculada, nombre: "Historia A", archivada: false },
      origen: { id: origen, nombre: "Historia B", archivada: false },
    })
    expect(await referenciasDeClase(vinculada)).toEqual([...delOrigen].sort())
    expect(await referenciasDeGrabacion(lapida.id)).toEqual([origen])
    const copiadas = await obtenerDb().grabacionDeClase.findMany({
      where: { claseId: vinculada },
      select: { grabadaEn: true },
    })
    expect(copiadas.every((fila) => fila.grabadaEn.getTime() === grabadaEn.getTime())).toBe(true)

    const antes = await vinculoDe(vinculada)
    const repetido = await vincular(e, vinculada, origen)
    expect(repetido.statusCode).toBe(200)
    expect(await referenciasDeClase(vinculada)).toEqual([...delOrigen].sort())
    expect((await vinculoDe(vinculada))?.creadoEn).toEqual(antes?.creadoEn)

    const cambio = await vincular(e, vinculada, otroOrigen)
    expect(cambio.statusCode, cambio.body).toBe(200)
    expect(vinculoRespuestaSchema.parse(cambio.json()).vinculo.origen.id).toBe(otroOrigen)
    expect(await referenciasDeClase(vinculada)).toEqual([...delOrigen, delOtro.id].sort())
    expect((await vinculoDe(vinculada))?.origenId).toBe(otroOrigen)
  })

  it("VIVO-1E03: los cinco errores de decidirVinculo, con su código y su texto, sin escribir", async () => {
    const e = await escenario()
    const vinculada = await clase(e, "Recibe")
    const archivado = await clase(e, "Origen archivado")
    await archivarClaseDePrueba(archivado)
    const origenQueRecibe = await clase(e, "Origen que recibe")
    const suOrigen = await clase(e, "Su origen")
    await crearVinculoDePrueba(origenQueRecibe, suOrigen)
    const queEsOrigen = await clase(e, "Es origen")
    const suVinculada = await clase(e, "Su vinculada")
    await crearVinculoDePrueba(suVinculada, queEsOrigen)
    const libre = await clase(e, "Libre")
    const casos: [string, string, string, number, string, string][] = [
      [
        "a sí misma",
        vinculada,
        vinculada.toUpperCase(),
        409,
        "VINCULO_A_SI_MISMA",
        "Una clase no puede recibir de sí misma. Elige otra clase de origen.",
      ],
      [
        "origen inexistente",
        vinculada,
        "00000000-0000-4000-8000-000000000000",
        404,
        "CLASE_DE_ORIGEN_NO_ENCONTRADA",
        "No encontramos esa clase de origen.",
      ],
      [
        "origen archivado",
        vinculada,
        archivado,
        409,
        "CLASE_DE_ORIGEN_ARCHIVADA",
        "La clase de origen está archivada.",
      ],
      [
        "el origen recibe de otra",
        vinculada,
        origenQueRecibe,
        409,
        "VINCULO_EN_CADENA",
        "Esa clase ya recibe de otra clase: no puede ser clase de origen.",
      ],
      [
        "la que recibe ya es origen",
        queEsOrigen,
        libre,
        409,
        "VINCULO_EN_CADENA",
        "Esta clase ya es clase de origen de otra: no puede recibir.",
      ],
    ]
    for (const [nombre, claseId, origenId, estado, codigo, mensaje] of casos) {
      const respuesta = await vincular(e, claseId, origenId)
      expect(respuesta.statusCode, nombre).toBe(estado)
      expect(codigoDe(respuesta), nombre).toBe(codigo)
      expect(mensajeDe(respuesta), nombre).toBe(mensaje)
    }
    expect(await vinculoDe(vinculada)).toBeNull()
    expect(await vinculoDe(queEsOrigen)).toBeNull()
    expect((await vinculoDe(origenQueRecibe))?.origenId).toBe(suOrigen)
  })

  it("VIVO-1E03: la que recibe, archivada entre el sexto paso y la transacción: 409 CLASE_ARCHIVADA, sin escribir", async () => {
    const e = await escenario()
    const vinculada = await clase(e, "Se archiva en medio")
    const origen = await clase(e, "Origen")
    await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [origen] })
    // El sexto paso ya dejó pasar la petición: el adaptador se llama directo con la clase ya archivada.
    await archivarClaseDePrueba(vinculada)
    let codigo: string | null = null
    try {
      await vincularClase({ claseId: vinculada, origenId: origen })
    } catch (error) {
      if (esAppError(error)) codigo = error.codigo
    }
    expect(codigo).toBe("CLASE_ARCHIVADA")
    expect(await vinculoDe(vinculada)).toBeNull()
    expect(await referenciasDeClase(vinculada)).toEqual([])
  })
})

describe("VIVO-1E04: quitar", () => {
  it("VIVO-1E04: 204; lo recibido se conserva; una grabación nueva del origen ya no llega; sin vínculo, 404 VC-02; con la que recibe archivada, 204", async () => {
    const e = await escenario()
    const origen = e.claseId
    const vinculada = await clase(e, "Vinculada")
    const recibida = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [origen] })
    expect((await vincular(e, vinculada, origen)).statusCode).toBe(200)

    const quitar = await pedir({
      method: "DELETE",
      url: urlVinculo(vinculada),
      token: e.tokenAdmin,
    })
    expect(quitar.statusCode, quitar.body).toBe(204)
    expect(await vinculoDe(vinculada)).toBeNull()
    expect(await referenciasDeClase(vinculada)).toEqual([recibida.id])

    const sesion = await crearSesionDePrueba({
      claseId: origen,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const nueva = nuevoRecordId()
    const inicio = new Date(Date.now() - HORA_MS)
    await registrarGrabaciones([
      {
        recordId: nueva,
        meetingId: sesion.meetingId,
        inicio,
        fin: new Date(inicio.getTime() + 60_000),
      },
    ])
    expect((await leerGrabacionPorRecordId(nueva))?.clases).toEqual([{ claseId: origen }])

    const otraVez = await pedir({
      method: "DELETE",
      url: urlVinculo(vinculada),
      token: e.tokenAdmin,
    })
    expect(otraVez.statusCode).toBe(404)
    expect(codigoDe(otraVez)).toBe("VINCULO_NO_ENCONTRADO")
    expect(mensajeDe(otraVez)).toBe("Esta clase no recibe de ninguna clase de origen.")

    const archivada = await clase(e, "Vinculada archivada")
    expect((await vincular(e, archivada, origen)).statusCode).toBe(200)
    await archivarClaseDePrueba(archivada)
    const conArchivada = await pedir({
      method: "DELETE",
      url: urlVinculo(archivada),
      token: e.tokenAdmin,
    })
    expect(conArchivada.statusCode, conArchivada.body).toBe(204)
    expect(await vinculoDe(archivada)).toBeNull()
  })
})

describe("VIVO-1E05: la lista 19", () => {
  const recorrer = async (e: EscenarioDeEnVivo, limite: number) => {
    const vistas: { clase: string; origen: string; archivadaOrigen: boolean; nombre: string }[] = []
    let cursor: string | null = null
    for (let vuelta = 0; vuelta < 1000; vuelta += 1) {
      const consulta = new URLSearchParams({ limite: String(limite) })
      if (cursor !== null) consulta.set("cursor", cursor)
      const respuesta = await pedir({
        method: "GET",
        url: `${urlVinculos}?${consulta.toString()}`,
        token: e.tokenAdmin,
      })
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      const pagina = listaDeVinculosRespuestaSchema.parse(respuesta.json())
      expect(pagina.vinculos.length).toBeLessThanOrEqual(limite)
      for (const v of pagina.vinculos) {
        vistas.push({
          clase: v.clase.id,
          origen: v.origen.id,
          archivadaOrigen: v.origen.archivada,
          nombre: v.clase.nombre,
        })
      }
      if (pagina.siguienteCursor === null) return vistas
      cursor = pagina.siguienteCursor
    }
    throw new Error("La lista no terminó en 1000 páginas")
  }

  it("VIVO-1E05: con 45 vínculos, páginas de 1, 20 y 100 sin repetidos ni saltos, en orden de clase_id, con nombres y archivada", async () => {
    const e = await escenario()
    const origen = await clase(e, "Origen de 45")
    const origenArchivado = await clase(e, "Origen archivado de 1")
    const propias: string[] = []
    for (let i = 0; i < 45; i += 1) {
      const vinculada = await clase(e, `Vinculada ${String(i)}`)
      await crearVinculoDePrueba(vinculada, i === 0 ? origenArchivado : origen)
      propias.push(vinculada)
    }
    await archivarClaseDePrueba(origenArchivado)
    for (const limite of [1, 20, 100]) {
      const vistas = await recorrer(e, limite)
      const ids = vistas.map((v) => v.clase)
      expect(new Set(ids).size, String(limite)).toBe(ids.length)
      expect([...ids].sort(), String(limite)).toEqual(ids)
      for (const id of propias) expect(ids, String(limite)).toContain(id)
      const primera = vistas.find((v) => v.clase === propias[0])
      expect(primera).toMatchObject({
        origen: origenArchivado,
        archivadaOrigen: true,
        nombre: "Vinculada 0",
      })
    }
  }, 120_000)

  it("VIVO-1E05: limite 0 y 101 dan 400; un cursor de un vínculo ya quitado sigue sin error", async () => {
    const e = await escenario()
    for (const limite of ["0", "101"]) {
      const respuesta = await pedir({
        method: "GET",
        url: `${urlVinculos}?limite=${limite}`,
        token: e.tokenAdmin,
      })
      expect(respuesta.statusCode, limite).toBe(400)
      expect(codigoDe(respuesta)).toBe("VALIDACION")
    }
    const origen = await clase(e, "Origen del cursor")
    const vinculada = await clase(e, "Vinculada del cursor")
    expect((await vincular(e, vinculada, origen)).statusCode).toBe(200)
    expect(
      (await pedir({ method: "DELETE", url: urlVinculo(vinculada), token: e.tokenAdmin }))
        .statusCode,
    ).toBe(204)
    const respuesta = await pedir({
      method: "GET",
      url: `${urlVinculos}?cursor=${vinculada}&limite=5`,
      token: e.tokenAdmin,
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const pagina = listaDeVinculosRespuestaSchema.parse(respuesta.json())
    expect(pagina.vinculos.every((v) => v.clase.id > vinculada)).toBe(true)
  })
})

describe("VIVO-1E06: el registro después de vincular", () => {
  it("VIVO-1E06: una grabación nueva de una sesión del origen llega a sus vinculadas activas y archivadas; una de una sesión de la vinculada no llega al origen", async () => {
    const e = await escenario()
    const origen = e.claseId
    const activa = await clase(e, "Vinculada activa")
    const archivada = await clase(e, "Vinculada archivada")
    expect((await vincular(e, activa, origen)).statusCode).toBe(200)
    expect((await vincular(e, archivada, origen)).statusCode).toBe(200)
    await archivarClaseDePrueba(archivada)
    const delOrigen = await crearSesionDePrueba({
      claseId: origen,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const deLaVinculada = await crearSesionDePrueba({
      claseId: activa,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const inicio = new Date(Date.now() - HORA_MS)
    const fin = new Date(inicio.getTime() + 60_000)
    const r1 = nuevoRecordId()
    const r2 = nuevoRecordId()
    await registrarGrabaciones([
      { recordId: r1, meetingId: delOrigen.meetingId, inicio, fin },
      { recordId: r2, meetingId: deLaVinculada.meetingId, inicio, fin },
    ])
    expect((await leerGrabacionPorRecordId(r1))?.clases.map((c) => c.claseId)).toEqual(
      [origen, activa, archivada].sort(),
    )
    expect((await leerGrabacionPorRecordId(r2))?.clases).toEqual([{ claseId: activa }])
  })
})

describe("VIVO-1E14: VALIDACION", () => {
  it("VIVO-1E14: origenId mal formado, un cuerpo que no es objeto, un cursor mal formado y un limite fuera de rango dan 400; ninguno escribe", async () => {
    const e = await escenario()
    const vinculada = await clase(e, "Validación")
    const mal = await vincular(e, vinculada, "no-es-uuid")
    expect(mal.statusCode).toBe(400)
    expect(mensajeDe(mal)).toBe("origenId: no es válido")
    const sinCampo = await pedir({
      method: "PUT",
      url: urlVinculo(vinculada),
      token: e.tokenAdmin,
      payload: {},
    })
    expect(sinCampo.statusCode).toBe(400)
    expect(mensajeDe(sinCampo)).toBe("origenId: no es válido")
    const noObjeto = await pedir({
      method: "PUT",
      url: urlVinculo(vinculada),
      token: e.tokenAdmin,
      payload: [],
    })
    expect(noObjeto.statusCode).toBe(400)
    expect(mensajeDe(noObjeto)).toBe("cuerpo: debe ser un objeto JSON")
    const cursor = await pedir({
      method: "GET",
      url: `${urlVinculos}?cursor=xyz`,
      token: e.tokenAdmin,
    })
    expect(cursor.statusCode).toBe(400)
    expect(mensajeDe(cursor)).toBe("cursor: no es válido")
    const limite = await pedir({
      method: "GET",
      url: `${urlVinculos}?limite=abc`,
      token: e.tokenAdmin,
    })
    expect(limite.statusCode).toBe(400)
    expect(mensajeDe(limite)).toBe("limite: debe ser un número entero de 1 a 100")
    expect(await vinculoDe(vinculada)).toBeNull()
  })
})
