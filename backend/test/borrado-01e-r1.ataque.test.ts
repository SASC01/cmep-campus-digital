import {
  conteoDeBorradoRespuestaSchema,
  listaDeGrabacionesAdminRespuestaSchema,
  listaDeGrabacionesDeClaseRespuestaSchema,
  type GrabacionAdmin,
} from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import {
  borrarClaseDefinitivamente,
  registrarGrabaciones,
  vincularClase,
} from "../src/adapters/db/index.js"
import type { GrabacionDelProveedor } from "../src/core/envivo/fuentes-de-grabaciones.js"
import { esAppError } from "../src/core/errores.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { trabajosDeBorradoCon } from "./ayudas-borrado-duplicado.js"
import { archivarClaseDePrueba } from "./ayudas-clases-archivadas.js"
import { borrarMovimientosYClasesDePrueba, crearClaseDePrueba } from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  borrarGrabacionesDePrueba,
  callbacksDelBorradoQueGuardan,
  codigoDe,
  construirAppDeGrabaciones,
  crearEscenarioDeEnVivo,
  crearGrabacionDePrueba,
  crearSesionDePrueba,
  crearVinculoDePrueba,
  contarGrabacionesPorRecordId,
  ejecutorConGanchoRepetido,
  ejecutorConPausa,
  estadoDeGrabacion,
  HORA_MS,
  leerGrabacionPorRecordId,
  marcaDeGrabaciones,
  palabrasProhibidasEn,
  pedirEnVivo,
  referenciasDeGrabacion,
  urlGrabacionAdmin,
  urlGrabaciones,
  urlGrabacionesAdmin,
  urlReproduccion,
  urlVinculo,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"
import type { ProveedorDeGrabacionesEnMemoria } from "./proveedor-de-aula-en-memoria.js"

// Ataque de ENVIVO-01e, ronda 1 (tester): el registro, los vínculos y el borrado definitivo con
// grabaciones. La sesión que desaparece cuando el vínculo se quitó (o cambió de origen) entre la primera
// lectura del registro y su FOR SHARE; el reintento con un vínculo que aparece y desaparece; cambiar de
// origen mientras el registro reparte; tres borrados a la vez que comparten grabaciones; la referencia a
// una lápida (R-29); y el conteo con los datos cambiando antes del borrado. "Bloqueos en las pruebas":
// formadasDetrasDe sobre la fila retenida por la transacción del adaptador (15 s el registro, 30 s el
// borrado, 5 s las demás; la espera real es de milisegundos). Ningún bloqueo de tabla. Ninguna llamada
// al proveedor real.

let app: FastifyInstance | undefined
let doble: ProveedorDeGrabacionesEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const marca = marcaDeGrabaciones()
let siguiente = 0

beforeAll(async () => {
  const construida = await construirAppDeGrabaciones()
  app = construida.app
  doble = construida.doble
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

const obtenerDoble = (): ProveedorDeGrabacionesEnMemoria => {
  if (!doble) throw new Error("El doble no se construyó en beforeAll")
  return doble
}

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)

const nuevoRecordId = (): string => {
  siguiente += 1
  return `${marca}-${String(siguiente)}`
}

const escenario = (): Promise<EscenarioDeEnVivo> => crearEscenarioDeEnVivo(idsUsuarios, idsClases)

const clase = async (e: EscenarioDeEnVivo, nombre: string): Promise<string> =>
  (await crearClaseDePrueba(idsClases, { maestroId: e.maestro.id, nombre })).id

const listada = (recordId: string, meetingId: string): GrabacionDelProveedor => {
  const inicio = new Date(Date.now() - 2 * HORA_MS)
  return { recordId, meetingId, inicio, fin: new Date(inicio.getTime() + 30 * 60_000) }
}

const esperar = (ms: number): Promise<void> => new Promise((resolver) => setTimeout(resolver, ms))

const esperarFormada = async (pid: number, terminada: () => boolean): Promise<void> => {
  const limite = Date.now() + 10_000
  while (Date.now() < limite) {
    if (terminada()) return
    if ((await formadasDetrasDe(pid)) >= 1) {
      await esperar(100)
      return
    }
    await esperar(25)
  }
  throw new Error("Precondición: la segunda operación no se formó detrás de la fila en 10 s")
}

const seguir = <T>(promesa: Promise<T>): { promesa: Promise<T>; terminada: () => boolean } => {
  let terminada = false
  promesa.then(
    () => (terminada = true),
    () => (terminada = true),
  )
  return { promesa, terminada: () => terminada }
}

const resultadoDe = async (promesa: Promise<unknown>): Promise<string> => {
  try {
    await promesa
    return "ok"
  } catch (error) {
    if (esAppError(error)) return error.codigo
    return `no-AppError: ${error instanceof Error ? error.message.slice(0, 300) : String(error)}`
  }
}

const listaCompletaDelAdmin = async (token: string): Promise<GrabacionAdmin[]> => {
  const todas: GrabacionAdmin[] = []
  let cursor: { id: string; grabadaEn: string } | null = null
  for (let vuelta = 0; vuelta < 200; vuelta += 1) {
    const consulta = new URLSearchParams({ limite: "100" })
    if (cursor !== null) {
      consulta.set("cursor", cursor.id)
      consulta.set("cursorGrabadaEn", cursor.grabadaEn)
    }
    const respuesta = await pedir({
      method: "GET",
      url: `${urlGrabacionesAdmin}?${consulta.toString()}`,
      token,
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const pagina = listaDeGrabacionesAdminRespuestaSchema.parse(respuesta.json())
    todas.push(...pagina.grabaciones)
    if (pagina.siguienteCursor === null || pagina.siguienteCursorGrabadaEn === null) return todas
    cursor = { id: pagina.siguienteCursor, grabadaEn: pagina.siguienteCursorGrabadaEn }
  }
  throw new Error("La lista del admin no terminó en 200 páginas")
}

const quitarPorLaApi = (e: EscenarioDeEnVivo, claseId: string): Promise<LightMyRequestResponse> =>
  pedir({ method: "DELETE", url: urlVinculo(claseId), token: e.tokenAdmin })

describe("ATQ-1E-20 a 22: el vínculo se quita o cambia entre la primera lectura del registro y su FOR SHARE, y la sesión desaparece", () => {
  // El registro hace su primera lectura (sesiones y vinculadas, sin bloqueo) y se pausa justo después
  // de leer las vinculadas. En la pausa, sin que el registro retenga ninguna fila, se confirma el cambio
  // del vínculo (DELETE, o PUT a otro origen) y, si el caso lo pide, el borrado definitivo del origen.
  // Cuando el registro toma las clases, el DELETE (o el PUT) ya tomó a la vinculada antes que él: por la
  // regla de VIVO-1E12 y DH-12 (a) («lo que el origen grabe después ya no le llega»), la vinculada no
  // debe recibir la grabación.
  const montar = async (nombre: string) => {
    const e = await escenario()
    const origen = e.claseId
    const vinculada = await clase(e, `${nombre} vinculada`)
    await crearVinculoDePrueba(vinculada, origen)
    const sesion = await crearSesionDePrueba({
      claseId: origen,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    return { e, origen, vinculada, sesion, recordId: nuevoRecordId() }
  }

  const registrarConPausa = async (
    recordId: string,
    meetingId: string,
    enLaPausa: () => Promise<void>,
  ) => {
    const { ejecutor, disparado } = ejecutorConPausa("claseVinculada.findMany", async () => {
      await enLaPausa()
    })
    const resultado = await registrarGrabaciones([listada(recordId, meetingId)], ejecutor)
    expect(disparado()).toBe(true)
    return resultado
  }

  it("ATQ-1E-20: el vínculo se quita y el origen se borra en medio: la vinculada no recibe la grabación (queda como lápida, sin referencias)", async () => {
    const { e, origen, vinculada, sesion, recordId } = await montar("Quitar y borrar")
    await archivarClaseDePrueba(origen)
    const cbs = callbacksDelBorradoQueGuardan()
    expect(
      await registrarConPausa(recordId, sesion.meetingId, async () => {
        expect((await quitarPorLaApi(e, vinculada)).statusCode).toBe(204)
        await borrarClaseDefinitivamente({ claseId: origen, confirmado: true, ...cbs.callbacks })
      }),
    ).toEqual({ registradas: 1 })
    const grabacion = await leerGrabacionPorRecordId(recordId)
    expect(
      grabacion?.clases,
      "la vinculada recibió una grabación después de quitar el vínculo",
    ).toEqual([])
    expect(grabacion?.estado).toBe("borrada")
  }, 60_000)

  it("ATQ-1E-21 (control): el vínculo se quita en medio y el origen sigue: la vinculada no la recibe", async () => {
    const { origen, e, vinculada, sesion, recordId } = await montar("Solo quitar")
    expect(
      await registrarConPausa(recordId, sesion.meetingId, async () => {
        expect((await quitarPorLaApi(e, vinculada)).statusCode).toBe(204)
      }),
    ).toEqual({ registradas: 1 })
    expect((await leerGrabacionPorRecordId(recordId))?.clases).toEqual([{ claseId: origen }])
  }, 60_000)

  it("ATQ-1E-22: la vinculada cambia de origen y el origen viejo se borra en medio: no recibe la grabación del origen viejo", async () => {
    const { e, origen, vinculada, sesion, recordId } = await montar("Cambiar y borrar")
    const nuevo = await clase(e, "Origen nuevo")
    await archivarClaseDePrueba(origen)
    const cbs = callbacksDelBorradoQueGuardan()
    expect(
      await registrarConPausa(recordId, sesion.meetingId, async () => {
        const put = await pedir({
          method: "PUT",
          url: urlVinculo(vinculada),
          token: e.tokenAdmin,
          payload: { origenId: nuevo },
        })
        expect(put.statusCode, put.body).toBe(200)
        await borrarClaseDefinitivamente({ claseId: origen, confirmado: true, ...cbs.callbacks })
      }),
    ).toEqual({ registradas: 1 })
    const grabacion = await leerGrabacionPorRecordId(recordId)
    expect(
      grabacion?.clases,
      "la vinculada recibió una grabación de su origen anterior después de cambiar de origen",
    ).toEqual([])
  }, 60_000)
})

describe("ATQ-1E-23: el reintento del registro con un vínculo que aparece y desaparece", () => {
  it("ATQ-1E-23: el vínculo aparece en el primer intento y se quita antes de la primera lectura del segundo: dos transacciones, la grabación solo en el origen, nada escrito a medias", async () => {
    const e = await escenario()
    const origen = e.claseId
    const fugaz = await clase(e, "Vinculada fugaz")
    const sesion = await crearSesionDePrueba({
      claseId: origen,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const recordId = nuevoRecordId()
    // 1: primera lectura del primer intento (aparece el vínculo); 2: segunda lectura, lo ve sin tomar
    // y el intento se revierte. 3: primera lectura del segundo intento, que ya lo ve; en el gancho se
    // quita (la fugaz todavía no está tomada). 4: segunda lectura, ya sin el vínculo. Dos lecturas por
    // intento: cuatro llamadas son dos intentos.
    const { ejecutor, llamadas } = ejecutorConGanchoRepetido(
      "claseVinculada.findMany",
      async (numero) => {
        if (numero === 1) await crearVinculoDePrueba(fugaz, origen)
        if (numero === 3) expect((await quitarPorLaApi(e, fugaz)).statusCode).toBe(204)
      },
    )
    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)).toEqual({
      registradas: 1,
    })
    expect(llamadas()).toBe(4)
    expect(await contarGrabacionesPorRecordId(recordId)).toBe(1)
    expect((await leerGrabacionPorRecordId(recordId))?.clases).toEqual([{ claseId: origen }])
  }, 60_000)
})

describe("ATQ-1E-24: cambiar de origen mientras el registro reparte desde el origen viejo", () => {
  const montar = async (nombre: string) => {
    const e = await escenario()
    const viejo = e.claseId
    const nuevo = await clase(e, `${nombre} nuevo`)
    const vinculada = await clase(e, `${nombre} vinculada`)
    await crearVinculoDePrueba(vinculada, viejo)
    const delNuevo = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [nuevo] })
    const sesion = await crearSesionDePrueba({
      claseId: viejo,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    return { e, viejo, nuevo, vinculada, delNuevo, sesion, recordId: nuevoRecordId() }
  }

  it("ATQ-1E-24 (a): el registro llega primero: la vinculada recibe la del origen viejo, el PUT espera y suma lo del nuevo", async () => {
    const { e, viejo, nuevo, vinculada, delNuevo, sesion, recordId } =
      await montar("Registro antes")
    let put: ReturnType<typeof seguir<LightMyRequestResponse>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa(
      "grabacion.createManyAndReturn",
      async (pid) => {
        put = seguir(
          pedir({
            method: "PUT",
            url: urlVinculo(vinculada),
            token: e.tokenAdmin,
            payload: { origenId: nuevo },
          }),
        )
        await esperarFormada(pid, put.terminada)
        expect(put.terminada(), "El PUT esperó la fila de la vinculada").toBe(false)
      },
    )
    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)).toEqual({
      registradas: 1,
    })
    expect(disparado()).toBe(true)
    if (put === undefined) throw new Error("Precondición: el PUT se lanzó")
    const respuesta = await put.promesa
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect((await leerGrabacionPorRecordId(recordId))?.clases.map((c) => c.claseId)).toEqual(
      [viejo, vinculada].sort(),
    )
    expect(await referenciasDeGrabacion(delNuevo.id)).toEqual([nuevo, vinculada].sort())
  }, 60_000)

  it("ATQ-1E-24 (b): el PUT llega primero: el registro se forma detrás de la vinculada y la grabación queda solo en el origen viejo", async () => {
    const { viejo, nuevo, vinculada, delNuevo, sesion, recordId } = await montar("PUT antes")
    let registro: ReturnType<typeof seguir<{ registradas: number }>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("claseVinculada.upsert", async (pid) => {
      registro = seguir(registrarGrabaciones([listada(recordId, sesion.meetingId)]))
      await esperarFormada(pid, registro.terminada)
      expect(registro.terminada(), "El registro esperó la fila de la vinculada").toBe(false)
    })
    expect(
      await resultadoDe(vincularClase({ claseId: vinculada, origenId: nuevo }, ejecutor)),
    ).toBe("ok")
    expect(disparado()).toBe(true)
    if (registro === undefined) throw new Error("Precondición: el registro se lanzó")
    expect(await registro.promesa).toEqual({ registradas: 1 })
    expect((await leerGrabacionPorRecordId(recordId))?.clases).toEqual([{ claseId: viejo }])
    expect(await referenciasDeGrabacion(delNuevo.id)).toEqual([nuevo, vinculada].sort())
  }, 60_000)
})

describe("ATQ-1E-25: tres borrados definitivos a la vez que comparten grabaciones", () => {
  // X, Y y Z (archivadas) comparten tres grabaciones (una lista); X y Y comparten además una cuarta. El
  // borrado de X se pausa con las grabaciones ya tomadas (después de la primera lectura de la
  // clasificación); Y y Z se lanzan y se forman detrás de esas filas. Al final: todas lápidas, sin
  // referencias, la clave de la lista una sola vez y las tres clases borradas, sin 40P01 ni 23503.
  it("ATQ-1E-25: X pausado con las grabaciones tomadas, Y y Z detrás: cuatro lápidas, la clave de la lista una vez, tres clases borradas", async () => {
    const e = await escenario()
    const x = await clase(e, "Borrado X")
    const y = await clase(e, "Borrado Y")
    const z = await clase(e, "Borrado Z")
    const compartidas = []
    for (const estado of ["pendiente", "lista", "fallida"] as const) {
      compartidas.push(
        await crearGrabacionDePrueba({ recordId: nuevoRecordId(), estado, claseIds: [x, y, z] }),
      )
    }
    const deXY = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [x, y] })
    for (const id of [x, y, z]) await archivarClaseDePrueba(id)
    const cbsX = callbacksDelBorradoQueGuardan()
    const cbsY = callbacksDelBorradoQueGuardan()
    const cbsZ = callbacksDelBorradoQueGuardan()
    let otros: ReturnType<typeof seguir<string[]>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("grabacionDeClase.findMany", async (pid) => {
      otros = seguir(
        Promise.all([
          resultadoDe(
            borrarClaseDefinitivamente({ claseId: y, confirmado: true, ...cbsY.callbacks }),
          ),
          resultadoDe(
            borrarClaseDefinitivamente({ claseId: z, confirmado: true, ...cbsZ.callbacks }),
          ),
        ]),
      )
      const limite = Date.now() + 10_000
      while (Date.now() < limite && !otros.terminada() && (await formadasDetrasDe(pid)) < 2) {
        await esperar(25)
      }
      expect(otros.terminada(), "Y y Z esperaron las grabaciones que tomó X").toBe(false)
      expect(await formadasDetrasDe(pid)).toBeGreaterThanOrEqual(2)
      await esperar(100)
    })
    expect(
      await resultadoDe(
        borrarClaseDefinitivamente({ claseId: x, confirmado: true, ...cbsX.callbacks }, ejecutor),
      ),
    ).toBe("ok")
    expect(disparado()).toBe(true)
    if (otros === undefined) throw new Error("Precondición: Y y Z se lanzaron")
    expect(await otros.promesa).toEqual(["ok", "ok"])
    for (const g of [...compartidas, deXY]) {
      expect(await estadoDeGrabacion(g.id), g.id).toMatchObject({ estado: "borrada" })
      expect(await referenciasDeGrabacion(g.id), g.id).toEqual([])
    }
    const lista = compartidas[1]
    if (lista === undefined) throw new Error("Precondición: la grabación lista")
    const clave = `grabaciones/${lista.id}.mp4`
    const todas = [...cbsX.claves, ...cbsY.claves, ...cbsZ.claves]
    expect(todas.filter((c) => c === clave)).toEqual([clave])
    expect(todas.filter((c) => c.startsWith("grabaciones/"))).toEqual([clave])
    expect(await obtenerDb().clase.count({ where: { id: { in: [x, y, z] } } })).toBe(0)
    expect(await obtenerDb().claseVinculada.count({ where: { claseId: { in: [x, y, z] } } })).toBe(
      0,
    )
  }, 90_000)
})

describe("ATQ-1E-26: una referencia a una lápida (R-29)", () => {
  it("ATQ-1E-26: la lápida con una referencia en la vinculada no se ve en las rutas 13, 14 y 15, no se cuenta, y el borrado de la vinculada no la toca ni encola su clave", async () => {
    const e = await escenario()
    const vinculada = e.claseId
    const lapida = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      estado: "borrada",
      claseIds: [vinculada],
    })
    const viva = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [vinculada] })
    const lista = await pedir({
      method: "GET",
      url: urlGrabaciones(vinculada),
      token: e.tokenAlumno,
    })
    expect(lista.statusCode, lista.body).toBe(200)
    expect(
      listaDeGrabacionesDeClaseRespuestaSchema.parse(lista.json()).grabaciones.map((g) => g.id),
    ).toEqual([viva.id])
    const reproduccion = await pedir({
      method: "POST",
      url: urlReproduccion(vinculada, lapida.id),
      token: e.tokenAlumno,
    })
    expect(reproduccion.statusCode).toBe(404)
    expect(codigoDe(reproduccion)).toBe("GRABACION_NO_ENCONTRADA")
    const otraVez = await pedir({
      method: "DELETE",
      url: `${urlGrabacionAdmin(lapida.id)}?confirmar=borrar`,
      token: e.tokenAdmin,
    })
    expect(otraVez.statusCode).toBe(404)
    expect((await listaCompletaDelAdmin(e.tokenAdmin)).some((g) => g.id === lapida.id)).toBe(false)

    await archivarClaseDePrueba(vinculada)
    const conteo = await pedir({
      method: "GET",
      url: `/api/admin/clases/${vinculada}/conteo-de-borrado`,
      token: e.tokenAdmin,
    })
    expect(conteo.statusCode, conteo.body).toBe(200)
    expect(conteoDeBorradoRespuestaSchema.parse(conteo.json())).toMatchObject({
      grabacionesQueSeBorran: 1,
      grabacionesQueSeConservan: 0,
    })
    expect(palabrasProhibidasEn(conteo)).toEqual([])
    const llamadasAntes = obtenerDoble().llamadas.length
    const borrado = await pedir({
      method: "DELETE",
      url: `/api/admin/clases/${vinculada}?confirmar=borrar`,
      token: e.tokenAdmin,
    })
    expect(borrado.statusCode, borrado.body).toBe(204)
    expect(await estadoDeGrabacion(lapida.id)).toMatchObject({ estado: "borrada" })
    expect(await estadoDeGrabacion(viva.id)).toMatchObject({ estado: "borrada" })
    expect(await trabajosDeBorradoCon([`grabaciones/${lapida.id}.mp4`])).toEqual([])
    expect(obtenerDoble().llamadas.length).toBe(llamadasAntes)
  }, 60_000)
})

describe("ATQ-1E-27: el conteo y el borrado con los datos cambiando entre los dos", () => {
  it("ATQ-1E-27: entre el conteo y el borrado, una grabación se vuelve lápida por la ruta 17 y otra pasa a mostrarse en otra clase: el borrado decide con lo que encuentra, sin 500 y sin grabaciones con clases: [] que no sean lápidas", async () => {
    const e = await escenario()
    const c = e.claseId
    const otra = await clase(e, "Otra que la empieza a mostrar")
    const primera = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [c] })
    const segunda = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      estado: "lista",
      claseIds: [c],
    })
    const tercera = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [c] })
    await archivarClaseDePrueba(c)
    const conteo = await pedir({
      method: "GET",
      url: `/api/admin/clases/${c}/conteo-de-borrado`,
      token: e.tokenAdmin,
    })
    expect(conteoDeBorradoRespuestaSchema.parse(conteo.json())).toMatchObject({
      grabacionesQueSeBorran: 3,
      grabacionesQueSeConservan: 0,
    })
    const ruta17 = await pedir({
      method: "DELETE",
      url: `${urlGrabacionAdmin(primera.id)}?confirmar=borrar`,
      token: e.tokenAdmin,
    })
    expect(ruta17.statusCode, ruta17.body).toBe(204)
    // Vincular a un origen archivado no se puede (DH-12): se siembra la referencia de la otra clase, que
    // es lo que deja un registro que reparte a una vinculada de esta clase.
    await obtenerDb().grabacionDeClase.create({
      data: { claseId: otra, grabacionId: segunda.id, grabadaEn: new Date(Date.now() - HORA_MS) },
      select: { claseId: true },
    })
    const despues = await pedir({
      method: "GET",
      url: `/api/admin/clases/${c}/conteo-de-borrado`,
      token: e.tokenAdmin,
    })
    expect(conteoDeBorradoRespuestaSchema.parse(despues.json())).toMatchObject({
      grabacionesQueSeBorran: 1,
      grabacionesQueSeConservan: 1,
    })
    const borrado = await pedir({
      method: "DELETE",
      url: `/api/admin/clases/${c}?confirmar=borrar`,
      token: e.tokenAdmin,
    })
    expect(borrado.statusCode, borrado.body).toBe(204)
    expect(await estadoDeGrabacion(primera.id)).toMatchObject({ estado: "borrada" })
    expect(await estadoDeGrabacion(segunda.id)).toMatchObject({ estado: "lista" })
    expect(await referenciasDeGrabacion(segunda.id)).toEqual([otra])
    expect(await estadoDeGrabacion(tercera.id)).toMatchObject({ estado: "borrada" })
    expect(await trabajosDeBorradoCon([`grabaciones/${segunda.id}.mp4`])).toEqual([])
    const huerfanas = (await listaCompletaDelAdmin(e.tokenAdmin)).filter(
      (g) => [primera.id, segunda.id, tercera.id].includes(g.id) && g.clases.length === 0,
    )
    expect(huerfanas).toEqual([])
  }, 60_000)
})
