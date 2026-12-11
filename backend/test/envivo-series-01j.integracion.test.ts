import { randomUUID } from "node:crypto"

import {
  diaDeLaSemana,
  fechaLocal,
  fechaMaximaDeFin,
  horaLocal,
  instanteLocal,
  listaDeSesionesRespuestaSchema,
  sesionEnVivoRespuestaSchema,
  sumarDias,
} from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { borrarClaseDefinitivamente } from "../src/adapters/db/borrado-de-clase.js"
import { obtenerDb } from "../src/adapters/db/cliente.js"
import {
  cancelarSiguientes,
  editarSiguientes,
  programarSerie,
  type AvisoDeSesion,
} from "../src/adapters/db/index.js"
import { cancelarVarios, encolarVarios } from "../src/adapters/queue/index.js"
import { esAppError } from "../src/core/errores.js"
import { COLA_CLASE_POR_COMENZAR } from "../src/core/eventos/envivo.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { archivarClaseDePrueba } from "./ayudas-clases-archivadas.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  borrarSalasDePrueba,
  callbacksDelBorradoQueGuardan,
  codigoDe,
  construirAppDeEnVivo,
  crearEscenarioDeEnVivo,
  crearSalaDePrueba,
  crearSesionDePrueba,
  ejecutorConPausa,
  MINUTO_MS,
  pedirEnVivo,
  urlSesion,
  urlSesiones,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"

// ENVIVO-01ja (§E10.4, §E10.6 y §E10.11). VIVO-1JA-12 a 24: programar una serie (ruta 22), cambiar y
// cancelar «esta y las siguientes» (rutas 23 y 24), «Solo esta» sobre una sesión de una serie, las
// carreras y el borrado definitivo. Por HTTP con la hora real: `desde` es la fecha local de hoy en la
// zona del caso más 2 días o después; «hoy» se prueba en core/ con un ahora fijo (series-01j.test.ts).

let app: FastifyInstance | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const idsSalas: string[] = []

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)

beforeAll(async () => {
  app = (await construirAppDeEnVivo()).app
})

afterAll(async () => {
  await borrarSalasDePrueba(idsSalas)
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

const MX = "America/Mexico_City"
const TJ = "America/Tijuana"

const escenario = (): Promise<EscenarioDeEnVivo> => crearEscenarioDeEnVivo(idsUsuarios, idsClases)

const urlSeries = (claseId: string): string => `/api/clases/${claseId}/series-en-vivo`
const urlSiguientes = (claseId: string, sesionId: string): string =>
  `${urlSesion(claseId, sesionId)}/siguientes`

const hoyMas = (dias: number, zona: string = MX): string =>
  sumarDias(fechaLocal(new Date(), zona), dias)

// La primera fecha igual o posterior a `desde` que cae en el día ISO `dia`.
const proximo = (desde: string, dia: number): string => {
  let fecha = desde
  while (diaDeLaSemana(fecha) !== dia) fecha = sumarDias(fecha, 1)
  return fecha
}

// Un lunes a 2 días o más de hoy: lunes, miércoles y viernes de dos semanas son 6 sesiones.
const lunesBase = (): string => proximo(hoyMas(2), 1)

const cuerpoSerie = (cambios: Record<string, unknown> = {}) => {
  const desde = lunesBase()
  return {
    titulo: "Álgebra en vivo",
    duracionMinutos: 60,
    dias: [1, 3, 5],
    hora: "18:00",
    desde,
    hasta: sumarDias(desde, 11),
    zona: MX,
    ...cambios,
  }
}

const programarPorHttp = async (
  e: EscenarioDeEnVivo,
  cuerpo: object = cuerpoSerie(),
): Promise<LightMyRequestResponse> =>
  pedir({ method: "POST", url: urlSeries(e.claseId), token: e.tokenMaestro, payload: cuerpo })

const serieDeLaClase = async (claseId: string) => {
  const series = await obtenerDb().serieEnVivo.findMany({ where: { claseId } })
  expect(series, "Precondición: la clase tiene una sola serie").toHaveLength(1)
  const [serie] = series
  if (!serie) throw new Error("Precondición: la serie existe")
  return serie
}

const sesionesDeLaSerie = (serieId: string) =>
  obtenerDb().sesionEnVivo.findMany({
    where: { serieId },
    orderBy: { inicio: "asc" },
    select: {
      id: true,
      claseId: true,
      serieId: true,
      inicio: true,
      terminaEn: true,
      duracionMinutos: true,
      meetingId: true,
      trabajoId: true,
      abiertaEn: true,
      titulo: true,
    },
  })

const sesionesDeLaClase = (claseId: string) =>
  obtenerDb().sesionEnVivo.findMany({
    where: { claseId },
    orderBy: [{ inicio: "asc" }, { id: "asc" }],
    select: {
      id: true,
      inicio: true,
      version: true,
      trabajoId: true,
      abiertaEn: true,
      serieId: true,
    },
  })

interface Trabajo {
  id: string
  state: string
  start_after: Date
}

const trabajos = async (ids: readonly (string | null)[]): Promise<Map<string, Trabajo>> => {
  const lista = ids.filter((id): id is string => id !== null)
  const filas = await obtenerDb().$queryRaw<Trabajo[]>`
    SELECT id::text AS id, state::text AS state, start_after
    FROM pgboss.job
    WHERE name = ${COLA_CLASE_POR_COMENZAR} AND id::text = ANY(${lista}::text[])`
  return new Map(filas.map((fila) => [fila.id, fila]))
}

const estadosDe = async (ids: readonly (string | null)[]): Promise<string[]> => {
  const mapa = await trabajos(ids)
  return ids.map((id) => (id === null ? "sin trabajo" : (mapa.get(id)?.state ?? "no existe")))
}

// Lo que no debe cambiar ante un rechazo: las sesiones de la clase, sus series y sus trabajos.
const fotoDeLaClase = async (claseId: string) => {
  const sesiones = await sesionesDeLaClase(claseId)
  const series = await obtenerDb().serieEnVivo.findMany({
    where: { claseId },
    orderBy: { id: "asc" },
    select: { id: true, dias: true, hasta: true, version: true, zona: true },
  })
  return {
    sesiones,
    series,
    trabajos: await estadosDe(sesiones.map((sesion) => sesion.trabajoId)),
  }
}

const programarSeisYLeer = async (e: EscenarioDeEnVivo, cambios: Record<string, unknown> = {}) => {
  const respuesta = await programarPorHttp(e, cuerpoSerie(cambios))
  expect(respuesta.statusCode, respuesta.body).toBe(201)
  const serie = await serieDeLaClase(e.claseId)
  const sesiones = await sesionesDeLaSerie(serie.id)
  return { serie, sesiones }
}

const enLaPosicion = <T>(lista: readonly T[], indice: number): T => {
  const valor = lista[indice]
  if (valor === undefined) throw new Error(`Precondición: hay un elemento en la posición ${indice}`)
  return valor
}

const editarCola = (
  e: EscenarioDeEnVivo,
  sesionId: string,
  cuerpo: object,
  token: string = e.tokenMaestro,
) => pedir({ method: "PUT", url: urlSiguientes(e.claseId, sesionId), token, payload: cuerpo })

const cancelarCola = (e: EscenarioDeEnVivo, sesionId: string, consulta = "") =>
  pedir({
    method: "DELETE",
    url: `${urlSiguientes(e.claseId, sesionId)}${consulta}`,
    token: e.tokenMaestro,
  })

const desfase = (instante: Date, zona: string): number => {
  const [ano, mes, dia] = fechaLocal(instante, zona).split("-").map(Number) as [
    number,
    number,
    number,
  ]
  const [hora, minuto] = horaLocal(instante, zona).split(":").map(Number) as [number, number]
  return Date.UTC(ano, mes - 1, dia, hora, minuto) - instante.getTime()
}

const esperar = (ms: number): Promise<void> => new Promise((resolver) => setTimeout(resolver, ms))

const seguir = <T>(promesa: Promise<T>): { promesa: Promise<T>; terminada: () => boolean } => {
  let terminada = false
  promesa.then(
    () => (terminada = true),
    () => (terminada = true),
  )
  return { promesa, terminada: () => terminada }
}

const esperarFormadas = async (
  pid: number,
  cuantas: number,
  terminada: () => boolean,
): Promise<void> => {
  const limite = Date.now() + 10_000
  while (Date.now() < limite) {
    if (terminada()) return
    if ((await formadasDetrasDe(pid)) >= cuantas) {
      await esperar(100)
      return
    }
    await esperar(25)
  }
  throw new Error(`Precondición: ${cuantas} operación(es) no se formaron detrás de la fila en 10 s`)
}

const codigoDelError = async (promesa: Promise<unknown>): Promise<string | null> => {
  try {
    await promesa
    return null
  } catch (error) {
    if (esAppError(error)) return error.codigo
    throw error
  }
}

// Retiene una fila de sesiones_en_vivo (FOR UPDATE) en una transacción con timeout explícito; lanza la
// operación y, cuando espera esa fila, pone abierta_en y confirma.
const abrirEnMedio = async <T>(sesionId: string, operacion: () => Promise<T>): Promise<T> => {
  let lanzada: ReturnType<typeof seguir<T>> | undefined
  await obtenerDb().$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT id FROM sesiones_en_vivo WHERE id = ${sesionId}::uuid FOR UPDATE`
      const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
      if (!propio) throw new Error("Precondición: el pid de la transacción retenedora")
      lanzada = seguir(operacion())
      await esperarFormadas(propio.pid, 1, lanzada.terminada)
      expect(lanzada.terminada(), "La operación esperó la fila retenida").toBe(false)
      await tx.$executeRaw`UPDATE sesiones_en_vivo SET abierta_en = now() WHERE id = ${sesionId}::uuid`
    },
    { timeout: 30_000, maxWait: 5_000 },
  )
  if (lanzada === undefined) throw new Error("Precondición: la operación se lanzó")
  return lanzada.promesa
}

describe("VIVO-1JA-12: programar una serie", () => {
  it("VIVO-1JA-12: 201 { sesionesProgramadas: 6 }; 1 serie (días 21, hasta, zona, versión 0) y 6 sesiones con su meeting_id, su termina_en y su trabajo CLASE_POR_COMENZAR created a inicio − 15 min", async () => {
    const e = await escenario()
    const cuerpo = cuerpoSerie()
    const respuesta = await programarPorHttp(e, cuerpo)
    expect(respuesta.statusCode, respuesta.body).toBe(201)
    expect(respuesta.json()).toEqual({ sesionesProgramadas: 6 })

    const serie = await serieDeLaClase(e.claseId)
    expect(serie.dias).toBe(21)
    expect(serie.hasta.toISOString().slice(0, 10)).toBe(cuerpo.hasta)
    expect(serie.zona).toBe(MX)
    expect(serie.version).toBe(0)

    const sesiones = await sesionesDeLaSerie(serie.id)
    expect(sesiones).toHaveLength(6)
    expect(new Set(sesiones.map((sesion) => sesion.meetingId)).size).toBe(6)
    expect(sesiones.map((sesion) => fechaLocal(sesion.inicio, MX))).toEqual(
      [0, 2, 4, 7, 9, 11].map((dias) => sumarDias(cuerpo.desde, dias)),
    )
    for (const sesion of sesiones) {
      expect(sesion.claseId).toBe(e.claseId)
      expect(horaLocal(sesion.inicio, MX)).toBe("18:00")
      expect(sesion.terminaEn.getTime() - sesion.inicio.getTime()).toBe(60 * MINUTO_MS)
      expect(sesion.trabajoId).not.toBeNull()
    }
    const mapa = await trabajos(sesiones.map((sesion) => sesion.trabajoId))
    for (const sesion of sesiones) {
      const trabajo = mapa.get(sesion.trabajoId ?? "")
      expect(trabajo?.state).toBe("created")
      expect(trabajo?.start_after.getTime()).toBe(sesion.inicio.getTime() - 15 * MINUTO_MS)
    }
  })
})

describe("VIVO-1JA-13 y VIVO-1JA-14: la transacción y sin N+1", () => {
  const datosDirectos = (e: EscenarioDeEnVivo, cambios: Record<string, unknown> = {}) => {
    const cuerpo = cuerpoSerie()
    return {
      serieId: randomUUID(),
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      nuevoId: () => randomUUID(),
      ahora: new Date(),
      titulo: cuerpo.titulo,
      duracionMinutos: cuerpo.duracionMinutos,
      dias: cuerpo.dias,
      hora: cuerpo.hora,
      desde: cuerpo.desde,
      hasta: cuerpo.hasta,
      zona: cuerpo.zona,
      ...cambios,
    }
  }

  const encolarAvisos = (
    sql: Parameters<typeof encolarVarios>[2]["sql"],
    avisos: AvisoDeSesion[],
  ) =>
    encolarVarios(
      COLA_CLASE_POR_COMENZAR,
      avisos.map((aviso) => ({
        id: aviso.trabajoId,
        datos: { sesionEnVivoId: aviso.sesionEnVivoId },
        inicio: aviso.inicio,
      })),
      { sql },
    )

  it("VIVO-1JA-13: un alGuardar que encola y después lanza no deja serie, sesiones ni trabajos; con el createMany que falla (autor inexistente), alGuardar no se llama y no queda nada", async () => {
    const e = await escenario()
    const avisosVistos: AvisoDeSesion[] = []
    const falla = new Error("alGuardar falla a propósito")
    await expect(
      programarSerie(datosDirectos(e), async (sql, avisos) => {
        avisosVistos.push(...avisos)
        await encolarAvisos(sql, avisos)
        throw falla
      }),
    ).rejects.toBe(falla)
    expect(avisosVistos).toHaveLength(6)
    expect(await obtenerDb().serieEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
    expect(await obtenerDb().sesionEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
    expect(await estadosDe(avisosVistos.map((aviso) => aviso.trabajoId))).toEqual(
      avisosVistos.map(() => "no existe"),
    )

    let llamadas = 0
    await expect(
      programarSerie(datosDirectos(e, { creadoPor: randomUUID() }), () => {
        llamadas += 1
        return Promise.resolve()
      }),
    ).rejects.toThrow()
    expect(llamadas).toBe(0)
    expect(await obtenerDb().serieEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
    expect(await obtenerDb().sesionEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
  })

  it.each([
    ["6 sesiones", { dias: [1, 3, 5] }, 6],
    ["60 sesiones", { dias: [1, 2, 3, 4, 5, 6, 7] }, 60],
  ])(
    "VIVO-1JA-14: con %s, alGuardar, alReprogramar y alCancelar se llaman una vez cada uno con las listas completas",
    async (_nombre, cambios, total) => {
      const e = await escenario()
      const desde = lunesBase()
      const datos = datosDirectos(e, {
        ...cambios,
        desde,
        hasta: sumarDias(desde, total === 6 ? 11 : 59),
      })
      const guardados: AvisoDeSesion[][] = []
      expect(
        await programarSerie(datos, async (sql, avisos) => {
          guardados.push([...avisos])
          await encolarAvisos(sql, avisos)
        }),
      ).toEqual({ sesionesProgramadas: total })
      expect(guardados.map((lista) => lista.length)).toEqual([total])

      const sesiones = await sesionesDeLaSerie(datos.serieId)
      const primera = enLaPosicion(sesiones, 0)
      const planes: { cancelar: string[]; programar: AvisoDeSesion[] }[] = []
      expect(
        await editarSiguientes(
          {
            claseId: e.claseId,
            sesionEnVivoId: primera.id,
            creadoPor: e.maestro.id,
            nuevoId: () => randomUUID(),
            ahora: new Date(),
            titulo: datos.titulo,
            duracionMinutos: datos.duracionMinutos,
            dias: datos.dias,
            hora: datos.hora,
            hasta: datos.hasta,
            version: 0,
          },
          async (sql, plan) => {
            planes.push({ cancelar: [...plan.cancelar], programar: [...plan.programar] })
            await cancelarVarios(COLA_CLASE_POR_COMENZAR, plan.cancelar, { sql })
            await encolarAvisos(sql, plan.programar)
          },
        ),
      ).toEqual({ sesionesProgramadas: total, sesionesConservadas: 0 })
      expect(planes.map((plan) => [plan.cancelar.length, plan.programar.length])).toEqual([
        [total, total],
      ])

      const nuevas = await sesionesDeLaSerie(datos.serieId)
      const cancelados: string[][] = []
      expect(
        await cancelarSiguientes(
          { claseId: e.claseId, sesionEnVivoId: enLaPosicion(nuevas, 0).id, ahora: new Date() },
          async (sql, ids) => {
            cancelados.push([...ids])
            await cancelarVarios(COLA_CLASE_POR_COMENZAR, ids, { sql })
          },
        ),
      ).toEqual({ sesionesCanceladas: total, sesionesConservadas: 0 })
      expect(cancelados.map((lista) => lista.length)).toEqual([total])
    },
    60_000,
  )
})

describe("VIVO-1JA-15: la serie en la lista (ruta 1)", () => {
  it("VIVO-1JA-15: el maestro recibe serie { id, dias, hasta, zona, version }; el alumno sin version ni zona; una sesión suelta, sin la llave serie", async () => {
    const e = await escenario()
    const { serie } = await programarSeisYLeer(e)
    const suelta = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id })

    const leer = async (token: string) => {
      const respuesta = await pedir({
        method: "GET",
        url: `${urlSesiones(e.claseId)}?momento=proximas&limite=100`,
        token,
      })
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      return listaDeSesionesRespuestaSchema.parse(respuesta.json()).sesiones
    }

    const delMaestro = await leer(e.tokenMaestro)
    const deLaSerie = delMaestro.filter((sesion) => sesion.id !== suelta.id)
    expect(deLaSerie).toHaveLength(6)
    for (const sesion of deLaSerie) {
      expect(sesion.serie).toEqual({
        id: serie.id,
        dias: [1, 3, 5],
        hasta: serie.hasta.toISOString().slice(0, 10),
        zona: MX,
        version: 0,
      })
    }
    const sueltaDelMaestro = delMaestro.find((sesion) => sesion.id === suelta.id)
    expect(sueltaDelMaestro).toBeDefined()
    expect(Object.keys(sueltaDelMaestro ?? {})).not.toContain("serie")

    const delAlumno = await leer(e.tokenAlumno)
    for (const sesion of delAlumno.filter((fila) => fila.id !== suelta.id)) {
      expect(Object.keys(sesion.serie ?? {}).sort()).toEqual(["dias", "hasta", "id"])
    }
    expect(Object.keys(delAlumno.find((fila) => fila.id === suelta.id) ?? {})).not.toContain(
      "serie",
    )
  })
})

describe("VIVO-1JA-16: 400 VALIDACION al programar", () => {
  it("VIVO-1JA-16: cada campo con su mensaje exacto «campo: texto», y nada se escribe", async () => {
    const e = await escenario()
    const desde = lunesBase()
    const lejos = hoyMas(200)
    const casos: [Record<string, unknown>, string][] = [
      [{ dias: [] }, "dias: Elige al menos un día"],
      [{ dias: [8] }, "dias.0: Elige al menos un día"],
      [{ hora: "24:00" }, "hora: Elige la hora"],
      [{ desde: "2026-02-30" }, "desde: Elige la fecha de inicio"],
      [
        { desde: hoyMas(-3), hasta: hoyMas(10) },
        "desde: La fecha de inicio no puede ser anterior a hoy",
      ],
      [
        { dias: [2], desde, hasta: desde },
        "hasta: No hay ninguna clase en esos días entre las dos fechas",
      ],
      [
        { hasta: sumarDias(fechaMaximaDeFin(desde), 1) },
        "hasta: La serie puede durar hasta 6 meses",
      ],
      [
        { hasta: sumarDias(desde, -1) },
        "hasta: La fecha de fin debe ser igual o posterior a la de inicio",
      ],
      [
        { dias: [1, 2, 3, 4, 5, 6, 7], desde: lejos, hasta: sumarDias(lejos, 170) },
        "hasta: La serie se puede programar hasta 366 días adelante",
      ],
      [{ zona: undefined }, "zona: La zona horaria no es válida"],
      [{ zona: "" }, "zona: La zona horaria no es válida"],
      [{ zona: "Marte/Olimpo" }, "zona: La zona horaria no es válida"],
      [{ zona: "a".repeat(65) }, "zona: La zona horaria no es válida"],
    ]
    for (const [cambios, mensaje] of casos) {
      const respuesta = await programarPorHttp(e, cuerpoSerie(cambios))
      expect(respuesta.statusCode, JSON.stringify(cambios)).toBe(400)
      expect(codigoDe(respuesta)).toBe("VALIDACION")
      expect(respuesta.json().error.mensaje, JSON.stringify(cambios)).toBe(mensaje)
    }
    expect(await obtenerDb().serieEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
    expect(await obtenerDb().sesionEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
  })

  it("VIVO-1JA-16: «Etc/GMT+5» en el cuerpo del POST se acepta y se guarda tal cual", async () => {
    const e = await escenario()
    const respuesta = await programarPorHttp(
      e,
      cuerpoSerie({
        zona: "Etc/GMT+5",
        desde: hoyMas(3, "Etc/GMT+5"),
        hasta: hoyMas(10, "Etc/GMT+5"),
      }),
    )
    expect(respuesta.statusCode, respuesta.body).toBe(201)
    expect((await serieDeLaClase(e.claseId)).zona).toBe("Etc/GMT+5")
  })
})

describe("VIVO-1JA-17 y VIVO-1JA-18: cambiar «esta y las siguientes»", () => {
  it("VIVO-1JA-17: desde la tercera, a martes y jueves a las 19:00 con otra fecha de fin: las dos primeras siguen; las 4 de la cola salen con sus trabajos cancelled; las nuevas con serie, 19:00 y trabajos created; la serie con días 10, la fecha nueva y versión 1; la movida con «Solo esta» también se reemplaza", async () => {
    const e = await escenario()
    const { serie, sesiones } = await programarSeisYLeer(e)
    const desde = fechaLocal(enLaPosicion(sesiones, 0).inicio, MX)

    // «Solo esta» sobre la cuarta (lunes de la segunda semana), a las 20:00 del mismo día.
    const movida = enLaPosicion(sesiones, 3)
    const soloEsta = await pedir({
      method: "PUT",
      url: urlSesion(e.claseId, movida.id),
      token: e.tokenMaestro,
      payload: {
        titulo: "Movida",
        inicio: instanteLocal(fechaLocal(movida.inicio, MX), "20:00", MX).toISOString(),
        duracionMinutos: 60,
        version: 0,
      },
    })
    expect(soloEsta.statusCode, soloEsta.body).toBe(200)
    const trabajoDeLaMovida =
      (await obtenerDb().sesionEnVivo.findUnique({ where: { id: movida.id } }))?.trabajoId ?? null
    expect(trabajoDeLaMovida).not.toBeNull()
    expect(trabajoDeLaMovida).not.toBe(movida.trabajoId)

    const nuevaHasta = sumarDias(desde, 18)
    const respuesta = await editarCola(e, enLaPosicion(sesiones, 2).id, {
      titulo: "Álgebra los martes y jueves",
      duracionMinutos: 50,
      dias: [2, 4],
      hora: "19:00",
      hasta: nuevaHasta,
      version: 0,
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(respuesta.json()).toEqual({ sesionesProgramadas: 4, sesionesConservadas: 0 })

    const despues = await sesionesDeLaSerie(serie.id)
    const primeras = sesiones.slice(0, 2)
    expect(despues.slice(0, 2).map((sesion) => [sesion.id, sesion.inicio.getTime()])).toEqual(
      primeras.map((sesion) => [sesion.id, sesion.inicio.getTime()]),
    )
    expect(await estadosDe(primeras.map((sesion) => sesion.trabajoId))).toEqual([
      "created",
      "created",
    ])

    const cola = sesiones.slice(2)
    const idsDespues = new Set(despues.map((sesion) => sesion.id))
    expect(cola.filter((sesion) => idsDespues.has(sesion.id))).toEqual([])
    // La cuarta se movió con «Solo esta» (DH-62 (a)): también salió, con su trabajo vigente.
    expect(
      await estadosDe(cola.filter((sesion) => sesion.id !== movida.id).map((s) => s.trabajoId)),
    ).toEqual(["cancelled", "cancelled", "cancelled"])
    expect(await estadosDe([trabajoDeLaMovida])).toEqual(["cancelled"])

    const nuevas = despues.slice(2)
    expect(nuevas.map((sesion) => fechaLocal(sesion.inicio, MX))).toEqual(
      [8, 10, 15, 17].map((dias) => sumarDias(desde, dias)),
    )
    for (const sesion of nuevas) {
      expect(sesion.serieId).toBe(serie.id)
      expect(horaLocal(sesion.inicio, MX)).toBe("19:00")
      expect(sesion.duracionMinutos).toBe(50)
      expect(sesion.titulo).toBe("Álgebra los martes y jueves")
    }
    expect(await estadosDe(nuevas.map((sesion) => sesion.trabajoId))).toEqual(
      nuevas.map(() => "created"),
    )

    const serieDespues = await serieDeLaClase(e.claseId)
    expect(serieDespues.dias).toBe(10)
    expect(serieDespues.hasta.toISOString().slice(0, 10)).toBe(nuevaHasta)
    expect(serieDespues.version).toBe(1)
    expect(serieDespues.zona).toBe(MX)
  })

  it("VIVO-1JA-17: la zona guardada: una serie de Ciudad de México los lunes a las 00:30, cambiada desde la segunda con una zona «America/Tijuana» de más, sigue en lunes a las 00:30 de Ciudad de México; sin la zona de más da lo mismo", async () => {
    const lunesALaMediaNoche = async (zonaDeMas: string | undefined) => {
      const e = await escenario()
      const desde = lunesBase()
      const hasta = sumarDias(desde, 21)
      const { serie, sesiones } = await programarSeisYLeer(e, {
        dias: [1],
        hora: "00:30",
        desde,
        hasta,
      })
      expect(sesiones).toHaveLength(4)
      const respuesta = await editarCola(e, enLaPosicion(sesiones, 1).id, {
        titulo: "Álgebra en vivo",
        duracionMinutos: 60,
        dias: [1],
        hora: "00:30",
        hasta,
        version: 0,
        ...(zonaDeMas === undefined ? {} : { zona: zonaDeMas }),
      })
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      const despues = await sesionesDeLaSerie(serie.id)
      for (const sesion of despues) {
        expect(diaDeLaSemana(fechaLocal(sesion.inicio, MX))).toBe(1)
        expect(horaLocal(sesion.inicio, MX)).toBe("00:30")
      }
      expect((await serieDeLaClase(e.claseId)).zona).toBe(MX)
      return despues.map(
        (sesion) => `${fechaLocal(sesion.inicio, MX)} ${horaLocal(sesion.inicio, MX)}`,
      )
    }
    const conTijuana = await lunesALaMediaNoche(TJ)
    const sinZona = await lunesALaMediaNoche(undefined)
    expect(conTijuana).toHaveLength(4)
    expect(conTijuana).toEqual(sinZona)
  })

  it("VIVO-1JA-18: una abierta en la cola se conserva con su id, su abierta_en y su trabajo vivo; su fecha no se repite y sesionesConservadas es 1", async () => {
    const e = await escenario()
    const { serie, sesiones } = await programarSeisYLeer(e)
    const abierta = enLaPosicion(sesiones, 4)
    const abiertaEn = new Date()
    abiertaEn.setUTCMilliseconds(0)
    await obtenerDb().sesionEnVivo.update({
      where: { id: abierta.id },
      data: { abiertaEn },
      select: { id: true },
    })
    const cuerpo = cuerpoSerie()
    const respuesta = await editarCola(e, enLaPosicion(sesiones, 2).id, {
      titulo: cuerpo.titulo,
      duracionMinutos: 60,
      dias: [1, 3, 5],
      hora: "18:00",
      hasta: fechaLocal(enLaPosicion(sesiones, 5).inicio, MX),
      version: 0,
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(respuesta.json()).toEqual({ sesionesProgramadas: 3, sesionesConservadas: 1 })

    const despues = await sesionesDeLaSerie(serie.id)
    const conservada = despues.find((sesion) => sesion.id === abierta.id)
    expect(conservada?.abiertaEn?.getTime()).toBe(abiertaEn.getTime())
    expect(await estadosDe([abierta.trabajoId])).toEqual(["created"])
    const fecha = fechaLocal(abierta.inicio, MX)
    expect(despues.filter((sesion) => fechaLocal(sesion.inicio, MX) === fecha)).toHaveLength(1)
    expect(despues).toHaveLength(6)
  })

  it("VIVO-1JA-18: una sesión de la serie anterior al ancla en el mismo día ocupa su fecha y no cuenta como conservada", async () => {
    const e = await escenario()
    const { serie, sesiones } = await programarSeisYLeer(e)
    const ancla = enLaPosicion(sesiones, 2)
    const fecha = fechaLocal(ancla.inicio, MX)
    // La segunda (miércoles) pasa a las 08:00 del día del ancla: antes del ancla, fuera de la cola.
    const temprano = instanteLocal(fecha, "08:00", MX)
    const movida = enLaPosicion(sesiones, 1)
    await obtenerDb().sesionEnVivo.update({
      where: { id: movida.id },
      data: { inicio: temprano, terminaEn: new Date(temprano.getTime() + 60 * MINUTO_MS) },
      select: { id: true },
    })
    const respuesta = await editarCola(e, ancla.id, {
      titulo: "Álgebra en vivo",
      duracionMinutos: 60,
      dias: [1, 3, 5],
      hora: "18:00",
      hasta: fechaLocal(enLaPosicion(sesiones, 5).inicio, MX),
      version: 0,
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(respuesta.json()).toEqual({ sesionesProgramadas: 3, sesionesConservadas: 0 })
    const despues = await sesionesDeLaSerie(serie.id)
    expect(despues.filter((sesion) => fechaLocal(sesion.inicio, MX) === fecha)).toEqual([
      expect.objectContaining({ id: movida.id }),
    ])
  })
})

describe("VIVO-1JA-19: los errores de la cola", () => {
  const cuerpoDeCola = (cambios: Record<string, unknown> = {}) => ({
    titulo: "Álgebra en vivo",
    duracionMinutos: 60,
    dias: [1, 3, 5],
    hora: "18:00",
    hasta: sumarDias(lunesBase(), 11),
    version: 0,
    ...cambios,
  })

  const sinCambios = async (
    e: EscenarioDeEnVivo,
    peticion: () => Promise<LightMyRequestResponse>,
    estado: number,
    codigo: string,
    mensaje?: string,
  ) => {
    const antes = await fotoDeLaClase(e.claseId)
    const respuesta = await peticion()
    expect(respuesta.statusCode, respuesta.body).toBe(estado)
    expect(codigoDe(respuesta)).toBe(codigo)
    if (mensaje !== undefined) expect(respuesta.json().error.mensaje).toBe(mensaje)
    expect(await fotoDeLaClase(e.claseId)).toEqual(antes)
  }

  it("VIVO-1JA-19: un ancla que no existe, de otra clase o una sala ⇒ 404, en las rutas 23 y 24", async () => {
    const e = await escenario()
    await programarSeisYLeer(e)
    const ajena = await crearSesionDePrueba({ claseId: e.claseAjenaId, creadoPor: e.maestro.id })
    const sala = await crearSalaDePrueba(idsSalas, { creadoPor: e.maestro.id })
    for (const id of [randomUUID(), ajena.id, sala.id]) {
      await sinCambios(e, () => editarCola(e, id, cuerpoDeCola()), 404, "SESION_NO_ENCONTRADA")
      await sinCambios(e, () => cancelarCola(e, id), 404, "SESION_NO_ENCONTRADA")
    }
  })

  it("VIVO-1JA-19: un ancla sin serie ⇒ 409 SESION_SIN_SERIE; un ancla abierta ⇒ 409 SESION_YA_INICIADA, también con la versión vieja", async () => {
    const e = await escenario()
    const { sesiones } = await programarSeisYLeer(e)
    const suelta = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id })
    await sinCambios(e, () => editarCola(e, suelta.id, cuerpoDeCola()), 409, "SESION_SIN_SERIE")
    await sinCambios(e, () => cancelarCola(e, suelta.id), 409, "SESION_SIN_SERIE")

    const abierta = enLaPosicion(sesiones, 2)
    await obtenerDb().sesionEnVivo.update({
      where: { id: abierta.id },
      data: { abiertaEn: new Date() },
      select: { id: true },
    })
    await sinCambios(
      e,
      () => editarCola(e, abierta.id, cuerpoDeCola({ version: 7 })),
      409,
      "SESION_YA_INICIADA",
    )
    await sinCambios(e, () => cancelarCola(e, abierta.id), 409, "SESION_YA_INICIADA")
  })

  it("VIVO-1JA-19: un ancla que terminó sin abrirse ⇒ 409 SESION_TERMINADA en las rutas 23 y 24, y las pasadas sin abrir que la siguen no se tocan (N-33)", async () => {
    const e = await escenario()
    const { sesiones } = await programarSeisYLeer(e)
    const ahora = Date.now()
    const pasadas = [enLaPosicion(sesiones, 2), enLaPosicion(sesiones, 3)]
    for (const [indice, sesion] of pasadas.entries()) {
      const inicio = new Date(ahora - (4 - indice) * 60 * MINUTO_MS)
      await obtenerDb().sesionEnVivo.update({
        where: { id: sesion.id },
        data: { inicio, terminaEn: new Date(inicio.getTime() + 60 * MINUTO_MS) },
        select: { id: true },
      })
    }
    const ancla = enLaPosicion(pasadas, 0)
    await sinCambios(e, () => editarCola(e, ancla.id, cuerpoDeCola()), 409, "SESION_TERMINADA")
    await sinCambios(e, () => cancelarCola(e, ancla.id), 409, "SESION_TERMINADA")
  })

  it("VIVO-1JA-19: una versión vieja ⇒ 409 SERIE_MODIFICADA", async () => {
    const e = await escenario()
    const { sesiones } = await programarSeisYLeer(e)
    await sinCambios(
      e,
      () => editarCola(e, enLaPosicion(sesiones, 2).id, cuerpoDeCola({ version: 3 })),
      409,
      "SERIE_MODIFICADA",
    )
  })

  it("VIVO-1JA-19: sin sesiones que crear tras quitar las ocupadas ⇒ 400 en hasta; hasta a más de 6 meses del ancla ⇒ 400", async () => {
    const e = await escenario()
    const { sesiones } = await programarSeisYLeer(e)
    const viernes = enLaPosicion(sesiones, 5)
    await obtenerDb().sesionEnVivo.update({
      where: { id: viernes.id },
      data: { abiertaEn: new Date() },
      select: { id: true },
    })
    const ancla = enLaPosicion(sesiones, 4)
    await sinCambios(
      e,
      () =>
        editarCola(e, ancla.id, cuerpoDeCola({ dias: [5], hasta: fechaLocal(viernes.inicio, MX) })),
      400,
      "VALIDACION",
      "hasta: No hay ninguna clase en esos días entre las dos fechas",
    )
    await sinCambios(
      e,
      () =>
        editarCola(
          e,
          ancla.id,
          cuerpoDeCola({ hasta: sumarDias(fechaMaximaDeFin(fechaLocal(ancla.inicio, MX)), 1) }),
        ),
      400,
      "VALIDACION",
      "hasta: La serie puede durar hasta 6 meses desde esta clase",
    )
  })
})

describe("VIVO-1JA-20: cancelar «esta y las siguientes»", () => {
  it("VIVO-1JA-20: desde la tercera: salen las de la cola con sus trabajos cancelled, las anteriores siguen; hasta pasa a la última que queda y la versión sube; la respuesta es exacta", async () => {
    const e = await escenario()
    const { serie, sesiones } = await programarSeisYLeer(e)
    const respuesta = await cancelarCola(e, enLaPosicion(sesiones, 2).id)
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(respuesta.json()).toEqual({ sesionesCanceladas: 4, sesionesConservadas: 0 })
    const despues = await sesionesDeLaSerie(serie.id)
    expect(despues.map((sesion) => sesion.id)).toEqual(sesiones.slice(0, 2).map((s) => s.id))
    expect(await estadosDe(sesiones.map((sesion) => sesion.trabajoId))).toEqual([
      "created",
      "created",
      "cancelled",
      "cancelled",
      "cancelled",
      "cancelled",
    ])
    const serieDespues = await serieDeLaClase(e.claseId)
    expect(serieDespues.hasta.toISOString().slice(0, 10)).toBe(
      fechaLocal(enLaPosicion(sesiones, 1).inicio, MX),
    )
    expect(serieDespues.version).toBe(1)
  })

  it("VIVO-1JA-20: con el ancla en la primera, la serie se borra", async () => {
    const e = await escenario()
    const { serie, sesiones } = await programarSeisYLeer(e)
    const respuesta = await cancelarCola(e, enLaPosicion(sesiones, 0).id)
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(respuesta.json()).toEqual({ sesionesCanceladas: 6, sesionesConservadas: 0 })
    expect(await obtenerDb().serieEnVivo.findUnique({ where: { id: serie.id } })).toBeNull()
  })

  it("VIVO-1JA-20: las abiertas se conservan y se cuentan; hasta es la fecha de la última que queda", async () => {
    const e = await escenario()
    const { serie, sesiones } = await programarSeisYLeer(e)
    const abierta = enLaPosicion(sesiones, 4)
    await obtenerDb().sesionEnVivo.update({
      where: { id: abierta.id },
      data: { abiertaEn: new Date() },
      select: { id: true },
    })
    const respuesta = await cancelarCola(e, enLaPosicion(sesiones, 2).id)
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(respuesta.json()).toEqual({ sesionesCanceladas: 3, sesionesConservadas: 1 })
    const despues = await sesionesDeLaSerie(serie.id)
    expect(despues.map((sesion) => sesion.id)).toEqual([
      enLaPosicion(sesiones, 0).id,
      enLaPosicion(sesiones, 1).id,
      abierta.id,
    ])
    expect(await estadosDe([abierta.trabajoId])).toEqual(["created"])
    expect((await serieDeLaClase(e.claseId)).hasta.toISOString().slice(0, 10)).toBe(
      fechaLocal(abierta.inicio, MX),
    )
  })

  it.each([["?zona=Etc%2FGMT%2B5"], ["?zona=Marte"], [""]])(
    "VIVO-1JA-20: el DELETE va sin consulta: con «%s» de más, hasta es la fecha local de la última en la zona guardada (lunes, en Ciudad de México a las 00:30)",
    async (consulta) => {
      const e = await escenario()
      const desde = lunesBase()
      const { serie, sesiones } = await programarSeisYLeer(e, {
        dias: [1],
        hora: "00:30",
        desde,
        hasta: sumarDias(desde, 21),
      })
      const respuesta = await cancelarCola(e, enLaPosicion(sesiones, 2).id, consulta)
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      expect(respuesta.json()).toEqual({ sesionesCanceladas: 2, sesionesConservadas: 0 })
      const despues = await sesionesDeLaSerie(serie.id)
      expect(despues).toHaveLength(2)
      const hasta = (await serieDeLaClase(e.claseId)).hasta.toISOString().slice(0, 10)
      expect(hasta).toBe(sumarDias(desde, 7))
      expect(diaDeLaSemana(hasta)).toBe(1)
    },
  )
})

describe("VIVO-1JA-21: «Solo esta» sobre una sesión de una serie", () => {
  it("VIVO-1JA-21: la ruta 3 la deja en su serie (la respuesta trae serie); la ruta 4 borra solo esa", async () => {
    const e = await escenario()
    const { serie, sesiones } = await programarSeisYLeer(e)
    const editada = enLaPosicion(sesiones, 1)
    const respuesta = await pedir({
      method: "PUT",
      url: urlSesion(e.claseId, editada.id),
      token: e.tokenMaestro,
      payload: {
        titulo: "Solo esta",
        inicio: new Date(editada.inicio.getTime() + 60 * MINUTO_MS).toISOString(),
        duracionMinutos: 45,
        version: 0,
      },
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const sesion = sesionEnVivoRespuestaSchema.parse(respuesta.json()).sesion
    expect(sesion.serie?.id).toBe(serie.id)
    expect(
      (await obtenerDb().sesionEnVivo.findUnique({ where: { id: editada.id } }))?.serieId,
    ).toBe(serie.id)

    const borrada = enLaPosicion(sesiones, 3)
    const cancelada = await pedir({
      method: "DELETE",
      url: urlSesion(e.claseId, borrada.id),
      token: e.tokenMaestro,
    })
    expect(cancelada.statusCode, cancelada.body).toBe(204)
    const despues = await sesionesDeLaSerie(serie.id)
    expect(despues).toHaveLength(5)
    expect(despues.map((fila) => fila.id)).not.toContain(borrada.id)
  })
})

describe("VIVO-1JA-22: carreras", () => {
  it("VIVO-1JA-22 (a): una candidata que se abre mientras el cambio de la cola la espera se conserva con su trabajo vivo; su fecha no se repite y la respuesta cuenta 1 conservada", async () => {
    const e = await escenario()
    const { serie, sesiones } = await programarSeisYLeer(e)
    const candidata = enLaPosicion(sesiones, 4)
    const respuesta = await abrirEnMedio(candidata.id, () =>
      editarCola(e, enLaPosicion(sesiones, 2).id, {
        titulo: "Álgebra en vivo",
        duracionMinutos: 60,
        dias: [1, 3, 5],
        hora: "18:00",
        hasta: fechaLocal(enLaPosicion(sesiones, 5).inicio, MX),
        version: 0,
      }),
    )
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(respuesta.json()).toEqual({ sesionesProgramadas: 3, sesionesConservadas: 1 })
    const despues = await sesionesDeLaSerie(serie.id)
    const conservada = despues.find((sesion) => sesion.id === candidata.id)
    expect(conservada?.abiertaEn).not.toBeNull()
    expect(await estadosDe([candidata.trabajoId])).toEqual(["created"])
    const fecha = fechaLocal(candidata.inicio, MX)
    expect(despues.filter((sesion) => fechaLocal(sesion.inicio, MX) === fecha)).toHaveLength(1)
  }, 60_000)

  it("VIVO-1JA-22 (b): dos cambios de la cola de la misma serie con la misma versión, formados en orden detrás de la clase: uno da 200 y el otro 409 SERIE_MODIFICADA; queda un solo juego de sesiones", async () => {
    const e = await escenario()
    const { serie, sesiones } = await programarSeisYLeer(e)
    const cuerpo = {
      titulo: "Álgebra en vivo",
      duracionMinutos: 60,
      dias: [2, 4],
      hora: "19:00",
      hasta: fechaLocal(enLaPosicion(sesiones, 5).inicio, MX),
      version: 0,
    }
    // El primero desde la tercera; el segundo desde la primera, que el primero no borra.
    const lanzadas: ReturnType<typeof seguir<LightMyRequestResponse>>[] = []
    await obtenerDb().$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT id FROM clases WHERE id = ${e.claseId}::uuid FOR UPDATE`
        const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
        if (!propio) throw new Error("Precondición: el pid de la transacción retenedora")
        const primero = seguir(editarCola(e, enLaPosicion(sesiones, 2).id, cuerpo))
        lanzadas.push(primero)
        await esperarFormadas(propio.pid, 1, primero.terminada)
        const segundo = seguir(editarCola(e, enLaPosicion(sesiones, 0).id, cuerpo))
        lanzadas.push(segundo)
        await esperarFormadas(propio.pid, 2, segundo.terminada)
        expect(primero.terminada() || segundo.terminada(), "Las dos esperaron la clase").toBe(false)
      },
      { timeout: 30_000, maxWait: 5_000 },
    )
    const [primera, segunda] = await Promise.all(lanzadas.map((lanzada) => lanzada.promesa))
    expect(primera?.statusCode, primera?.body).toBe(200)
    expect(segunda?.statusCode, segunda?.body).toBe(409)
    if (segunda === undefined) throw new Error("Precondición: la segunda respuesta")
    expect(codigoDe(segunda)).toBe("SERIE_MODIFICADA")
    const despues = await sesionesDeLaSerie(serie.id)
    const desde = fechaLocal(enLaPosicion(sesiones, 0).inicio, MX)
    expect(despues.map((sesion) => fechaLocal(sesion.inicio, MX))).toEqual(
      [0, 2, 8, 10].map((dias) => sumarDias(desde, dias)),
    )
    expect((await serieDeLaClase(e.claseId)).version).toBe(1)
  }, 60_000)

  it("VIVO-1JA-22 (c): una serie de una sola sesión, con el ancla abierta en medio, al cancelar: 409 SESION_YA_INICIADA y nada cambia", async () => {
    const e = await escenario()
    const desde = lunesBase()
    const { serie, sesiones } = await programarSeisYLeer(e, { dias: [1], desde, hasta: desde })
    expect(sesiones).toHaveLength(1)
    const ancla = enLaPosicion(sesiones, 0)
    const respuesta = await abrirEnMedio(ancla.id, () => cancelarCola(e, ancla.id))
    expect(respuesta.statusCode, respuesta.body).toBe(409)
    expect(codigoDe(respuesta)).toBe("SESION_YA_INICIADA")
    const despues = await sesionesDeLaSerie(serie.id)
    expect(despues.map((sesion) => sesion.id)).toEqual([ancla.id])
    expect(await estadosDe([ancla.trabajoId])).toEqual(["created"])
    expect((await serieDeLaClase(e.claseId)).version).toBe(0)
  }, 60_000)

  const datosDeProgramar = (e: EscenarioDeEnVivo) => {
    const cuerpo = cuerpoSerie()
    return {
      serieId: randomUUID(),
      claseId: e.claseId,
      creadoPor: e.maestro.id,
      nuevoId: () => randomUUID(),
      ahora: new Date(),
      titulo: cuerpo.titulo,
      duracionMinutos: cuerpo.duracionMinutos,
      dias: cuerpo.dias,
      hora: cuerpo.hora,
      desde: cuerpo.desde,
      hasta: cuerpo.hasta,
      zona: cuerpo.zona,
    }
  }

  it("VIVO-1JA-22 (d1): el borrado definitivo toma la clase primero: programarSerie espera, no encuentra la clase y lanza 403; no queda serie, sesión ni trabajo, y alGuardar no se llamó", async () => {
    const e = await escenario()
    await archivarClaseDePrueba(e.claseId)
    const cbs = callbacksDelBorradoQueGuardan()
    let llamadas = 0
    let programada: ReturnType<typeof seguir<unknown>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("archivo.findFirst", async (pid) => {
      programada = seguir(
        programarSerie(datosDeProgramar(e), () => {
          llamadas += 1
          return Promise.resolve()
        }),
      )
      await esperarFormadas(pid, 1, programada.terminada)
      expect(programada.terminada(), "programarSerie esperó la fila de la clase").toBe(false)
    })
    await borrarClaseDefinitivamente(
      { claseId: e.claseId, confirmado: true, ...cbs.callbacks },
      ejecutor,
    )
    expect(disparado()).toBe(true)
    if (programada === undefined) throw new Error("Precondición: programarSerie se lanzó")
    expect(await codigoDelError(programada.promesa)).toBe("SIN_ACCESO_A_LA_CLASE")
    expect(llamadas).toBe(0)
    expect(await obtenerDb().serieEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
    expect(await obtenerDb().sesionEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
  }, 60_000)

  it("VIVO-1JA-22 (d2): programar toma la clase primero: el borrado espera, ve las sesiones nuevas, cancela sus trabajos en su única llamada y las borra con la serie", async () => {
    const e = await escenario()
    await archivarClaseDePrueba(e.claseId)
    const llamadasDelBorrado: string[][] = []
    let borrado: ReturnType<typeof seguir<void>> | undefined
    const avisosGuardados: AvisoDeSesion[] = []
    expect(
      await programarSerie(datosDeProgramar(e), async (sql, avisos) => {
        avisosGuardados.push(...avisos)
        await encolarVarios(
          COLA_CLASE_POR_COMENZAR,
          avisos.map((aviso) => ({
            id: aviso.trabajoId,
            datos: { sesionEnVivoId: aviso.sesionEnVivoId },
            inicio: aviso.inicio,
          })),
          { sql },
        )
        const { rows } = await sql.executeSql("SELECT pg_backend_pid() AS pid")
        const [fila] = rows as { pid: number }[]
        if (!fila) throw new Error("Precondición: el pid de programarSerie")
        borrado = seguir(
          borrarClaseDefinitivamente({
            claseId: e.claseId,
            confirmado: true,
            cancelarRecordatorios: () => Promise.resolve(),
            encolarBorrados: () => Promise.resolve(),
            cancelarClasesEnVivo: async (sqlDelBorrado, ids) => {
              llamadasDelBorrado.push([...ids])
              await cancelarVarios(COLA_CLASE_POR_COMENZAR, ids, { sql: sqlDelBorrado })
            },
          }),
        )
        await esperarFormadas(fila.pid, 1, borrado.terminada)
        expect(borrado.terminada(), "El borrado esperó la fila de la clase").toBe(false)
      }),
    ).toEqual({ sesionesProgramadas: 6 })
    if (borrado === undefined) throw new Error("Precondición: el borrado se lanzó")
    await borrado.promesa
    expect(llamadasDelBorrado.map((lista) => lista.length)).toEqual([6])
    expect(await obtenerDb().serieEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
    expect(await obtenerDb().sesionEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
    expect(await estadosDe(avisosGuardados.map((aviso) => aviso.trabajoId))).toEqual(
      avisosGuardados.map(() => "cancelled"),
    )
  }, 60_000)
})

describe("VIVO-1JA-23: el borrado definitivo", () => {
  it("VIVO-1JA-23: una clase archivada con una serie de 6: al borrarla no quedan serie ni sesiones y sus 6 trabajos quedan cancelled", async () => {
    const e = await escenario()
    const { sesiones } = await programarSeisYLeer(e)
    await archivarClaseDePrueba(e.claseId)
    await borrarClaseDefinitivamente({
      claseId: e.claseId,
      confirmado: true,
      cancelarRecordatorios: () => Promise.resolve(),
      encolarBorrados: () => Promise.resolve(),
      cancelarClasesEnVivo: (sql, ids) => cancelarVarios(COLA_CLASE_POR_COMENZAR, ids, { sql }),
    })
    expect(await obtenerDb().serieEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
    expect(await obtenerDb().sesionEnVivo.count({ where: { claseId: e.claseId } })).toBe(0)
    expect(await estadosDe(sesiones.map((sesion) => sesion.trabajoId))).toEqual(
      sesiones.map(() => "cancelled"),
    )
  })
})

describe("VIVO-1JA-24: el cambio de horario por HTTP", () => {
  it("VIVO-1JA-24: los 7 días a las 18:00 en America/Tijuana, cruzando su primer cambio de horario desde hoy + 3 días: todas a las 18:00 locales, con dos desfases UTC", async () => {
    const e = await escenario()
    const hoy = hoyMas(0, TJ)
    let cambio: string | null = null
    for (let dias = 3; dias < 400 && cambio === null; dias++) {
      const fecha = sumarDias(hoy, dias)
      const antes = desfase(instanteLocal(sumarDias(fecha, -1), "12:00", TJ), TJ)
      const ese = desfase(instanteLocal(fecha, "12:00", TJ), TJ)
      if (antes !== ese) cambio = fecha
    }
    if (cambio === null) throw new Error("Precondición: Tijuana cambia de horario en 400 días")
    const masDos = sumarDias(hoy, 2)
    const sieteAntes = sumarDias(cambio, -7)
    const desde = sieteAntes > masDos ? sieteAntes : masDos
    const hasta = sumarDias(cambio, 6)
    const respuesta = await programarPorHttp(
      e,
      cuerpoSerie({ dias: [1, 2, 3, 4, 5, 6, 7], hora: "18:00", desde, hasta, zona: TJ }),
    )
    expect(respuesta.statusCode, respuesta.body).toBe(201)
    const sesiones = await sesionesDeLaSerie((await serieDeLaClase(e.claseId)).id)
    expect(sesiones.length).toBeGreaterThan(7)
    for (const sesion of sesiones) expect(horaLocal(sesion.inicio, TJ)).toBe("18:00")
    const desfasesAntes = new Set(
      sesiones
        .filter((s) => fechaLocal(s.inicio, TJ) < (cambio ?? ""))
        .map((s) => desfase(s.inicio, TJ)),
    )
    const desfasesDespues = new Set(
      sesiones
        .filter((s) => fechaLocal(s.inicio, TJ) >= (cambio ?? ""))
        .map((s) => desfase(s.inicio, TJ)),
    )
    expect(desfasesAntes.size).toBe(1)
    expect(desfasesDespues.size).toBe(1)
    expect([...desfasesAntes][0]).not.toBe([...desfasesDespues][0])
  })
})

describe("VIVO-1JA-27: una terminada sin abrir dentro de la cola (T-54)", () => {
  // M-13: los cinco casos corren con Date fijo en INSTANTE, en una sola zona (Ciudad de México, sin
  // horario de verano desde 2022): el miércoles 2027-02-10 a las 12:00 locales, lejos de la medianoche;
  // el ancla (11:00) y la terminada (11:30) caen en la fecha de INSTANTE. Lo esperado sale del mismo
  // INSTANTE. El reloj vuelve a su estado anterior: real si lo era, o al instante en que estaba si otra
  // prueba ya lo había fijado (la envoltura del tester, ATQ-1JA-25).
  const INSTANTE = new Date("2027-02-10T18:00:00.000Z")
  const HOY = "2027-02-10"

  const conRelojFijo = async <T>(trabajo: () => Promise<T>): Promise<T> => {
    const yaFijo = vi.isFakeTimers()
    const anterior = Date.now()
    if (!yaFijo) vi.useFakeTimers({ toFake: ["Date"] })
    vi.setSystemTime(INSTANTE)
    try {
      expect(fechaLocal(new Date(), MX), "Precondición: el reloj está en INSTANTE").toBe(HOY)
      return await trabajo()
    } finally {
      if (yaFijo) vi.setSystemTime(anterior)
      else vi.useRealTimers()
    }
  }

  // Pone inicio y termina_en en la base (la duración sigue al CHECK sesiones_en_vivo_termina_en).
  const mover = async (sesionId: string, inicio: Date, terminaEn: Date): Promise<void> => {
    const minutos = (terminaEn.getTime() - inicio.getTime()) / MINUTO_MS
    expect(Number.isInteger(minutos), "Precondición: una duración en minutos enteros").toBe(true)
    await obtenerDb().sesionEnVivo.update({
      where: { id: sesionId },
      data: { inicio, terminaEn, duracionMinutos: minutos },
      select: { id: true },
    })
  }

  // Una serie de 6; el ancla (la tercera) empezó hace 60 min y termina dentro de 60, sin abrir; la
  // cuarta empezó 30 min después del ancla y terminó hace 15, sin abrir. Las demás siguen en el futuro.
  const prepararConTerminada = async () => {
    const e = await escenario()
    const { serie, sesiones } = await programarSeisYLeer(e)
    const ahora = INSTANTE.getTime()
    const ancla = enLaPosicion(sesiones, 2)
    const terminada = enLaPosicion(sesiones, 3)
    const inicioAncla = new Date(ahora - 60 * MINUTO_MS)
    await mover(ancla.id, inicioAncla, new Date(ahora + 60 * MINUTO_MS))
    const inicioTerminada = new Date(inicioAncla.getTime() + 30 * MINUTO_MS)
    await mover(terminada.id, inicioTerminada, new Date(inicioTerminada.getTime() + 15 * MINUTO_MS))
    expect(fechaLocal(inicioAncla, MX), "Precondición: el ancla es de HOY").toBe(HOY)
    expect(fechaLocal(inicioTerminada, MX), "Precondición: la terminada es de HOY").toBe(HOY)
    const futuras = sesiones.filter(
      (sesion) => sesion.id !== ancla.id && sesion.id !== terminada.id,
    )
    return { e, serie, ancla, terminada, futuras }
  }

  it("VIVO-1JA-27 (a): ruta 24: la terminada sigue con su trabajo sin cancelar; salen el ancla y las futuras; la respuesta es exacta; la serie no se borra y hasta es la fecha local de la terminada", () =>
    conRelojFijo(async () => {
      const { e, serie, ancla, terminada, futuras } = await prepararConTerminada()
      const respuesta = await cancelarCola(e, ancla.id)
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      expect(respuesta.json()).toEqual({ sesionesCanceladas: 5, sesionesConservadas: 1 })
      const despues = await sesionesDeLaSerie(serie.id)
      expect(despues.map((sesion) => sesion.id)).toEqual([terminada.id])
      expect(await estadosDe([terminada.trabajoId])).toEqual(["created"])
      expect(
        await estadosDe([ancla.trabajoId, ...futuras.map((sesion) => sesion.trabajoId)]),
      ).toEqual(["cancelled", "cancelled", "cancelled", "cancelled", "cancelled"])
      const serieDespues = await serieDeLaClase(e.claseId)
      expect(serieDespues.hasta.toISOString().slice(0, 10)).toBe(HOY)
      expect(serieDespues.version).toBe(1)
    }))

  it("VIVO-1JA-27 (b): ruta 23 con la hora nueva en el futuro: la terminada sigue; su fecha (la del ancla) no se vuelve a crear; las futuras se vuelven a crear; sesionesConservadas es 1; se cancelan los trabajos del ancla y de las futuras, no el de la terminada", () =>
    conRelojFijo(async () => {
      const { e, serie, ancla, terminada, futuras } = await prepararConTerminada()
      const hasta = serie.hasta.toISOString().slice(0, 10)
      const respuesta = await editarCola(e, ancla.id, {
        titulo: "Álgebra en vivo",
        duracionMinutos: 60,
        dias: [1, 2, 3, 4, 5, 6, 7],
        hora: "23:59",
        hasta,
        version: 0,
      })
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      let fechasNuevas = 0
      for (let fecha = sumarDias(HOY, 1); fecha <= hasta; fecha = sumarDias(fecha, 1)) {
        fechasNuevas += 1
      }
      expect(respuesta.json()).toEqual({
        sesionesProgramadas: fechasNuevas,
        sesionesConservadas: 1,
      })

      const despues = await sesionesDeLaSerie(serie.id)
      const deHoy = despues.filter((sesion) => fechaLocal(sesion.inicio, MX) === HOY)
      expect(deHoy.map((sesion) => sesion.id)).toEqual([terminada.id])
      const idsViejos = new Set([ancla.id, ...futuras.map((sesion) => sesion.id)])
      expect(despues.filter((sesion) => idsViejos.has(sesion.id))).toEqual([])
      const fechasDespues = new Set(despues.map((sesion) => fechaLocal(sesion.inicio, MX)))
      for (const futura of futuras) {
        expect(fechasDespues.has(fechaLocal(futura.inicio, MX)), futura.inicio.toISOString()).toBe(
          true,
        )
      }
      expect(await estadosDe([terminada.trabajoId])).toEqual(["created"])
      expect(
        await estadosDe([ancla.trabajoId, ...futuras.map((sesion) => sesion.trabajoId)]),
      ).toEqual(["cancelled", "cancelled", "cancelled", "cancelled", "cancelled"])
    }))

  it.each([
    [
      "termina_en = ahora: es candidata y se borra",
      0,
      { sesionesCanceladas: 6, sesionesConservadas: 0 },
    ],
    [
      "un milisegundo antes de ahora: se conserva",
      1,
      { sesionesCanceladas: 5, sesionesConservadas: 1 },
    ],
  ] as const)(
    "VIVO-1JA-27 (c): el borde, con ahora fijo en cancelarSiguientes: %s",
    (_caso, antesMs, esperada) =>
      conRelojFijo(async () => {
        const e = await escenario()
        const { serie, sesiones } = await programarSeisYLeer(e)
        const ahora = new Date(INSTANTE)
        const ancla = enLaPosicion(sesiones, 2)
        const borde = enLaPosicion(sesiones, 3)
        await mover(
          ancla.id,
          new Date(ahora.getTime() - 60 * MINUTO_MS),
          new Date(ahora.getTime() + 60 * MINUTO_MS),
        )
        const terminaEn = new Date(ahora.getTime() - antesMs)
        await mover(borde.id, new Date(terminaEn.getTime() - 30 * MINUTO_MS), terminaEn)

        const cancelados: string[][] = []
        expect(
          await cancelarSiguientes(
            { claseId: e.claseId, sesionEnVivoId: ancla.id, ahora },
            async (sql, ids) => {
              cancelados.push([...ids])
              await cancelarVarios(COLA_CLASE_POR_COMENZAR, ids, { sql })
            },
          ),
        ).toEqual(esperada)
        expect(cancelados).toHaveLength(1)
        const quedan = (await sesionesDeLaSerie(serie.id)).map((sesion) => sesion.id)
        const seConserva = esperada.sesionesConservadas === 1
        expect(quedan.includes(borde.id)).toBe(seConserva)
        expect(enLaPosicion(cancelados, 0).includes(borde.trabajoId ?? "")).toBe(!seConserva)
        expect(await estadosDe([borde.trabajoId])).toEqual([seConserva ? "created" : "cancelled"])
      }),
  )

  it("VIVO-1JA-27 (d): el vecino: otra de la cola que ya empezó, sin abrir y sin terminar, es candidata como el ancla; en la ruta 24 sale con su trabajo cancelado", () =>
    conRelojFijo(async () => {
      const e = await escenario()
      const { serie, sesiones } = await programarSeisYLeer(e)
      const ahora = INSTANTE.getTime()
      const ancla = enLaPosicion(sesiones, 2)
      const vecino = enLaPosicion(sesiones, 3)
      await mover(ancla.id, new Date(ahora - 60 * MINUTO_MS), new Date(ahora + 60 * MINUTO_MS))
      await mover(vecino.id, new Date(ahora - 30 * MINUTO_MS), new Date(ahora + 30 * MINUTO_MS))
      const respuesta = await cancelarCola(e, ancla.id)
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      expect(respuesta.json()).toEqual({ sesionesCanceladas: 6, sesionesConservadas: 0 })
      expect(await sesionesDeLaSerie(serie.id)).toEqual([])
      expect(await estadosDe([vecino.trabajoId, ancla.trabajoId])).toEqual([
        "cancelled",
        "cancelled",
      ])
      expect(await obtenerDb().serieEnVivo.findUnique({ where: { id: serie.id } })).toBeNull()
    }))
})
