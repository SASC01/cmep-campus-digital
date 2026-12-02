import {
  conteoDeBorradoRespuestaSchema,
  listaDeGrabacionesAdminRespuestaSchema,
  type GrabacionAdmin,
} from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { sentenciaParaTomarGrabacionesDeClase } from "../src/adapters/db/grabaciones.js"
import {
  borrarClaseDefinitivamente,
  borrarGrabacion,
  leerSesionesParaSondeo,
  quitarVinculo,
  registrarGrabaciones,
  vincularClase,
} from "../src/adapters/db/index.js"
import type { GrabacionDelProveedor } from "../src/core/envivo/fuentes-de-grabaciones.js"
import { esAppError } from "../src/core/errores.js"
import { procesarSondeoDeGrabaciones } from "../src/workers/envivo.js"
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
  ejecutorConGanchoRepetido,
  ejecutorConPausa,
  ejecutorQueCuentaTransacciones,
  estadoDeGrabacion,
  HORA_MS,
  leerGrabacionPorRecordId,
  marcaDeGrabaciones,
  pedirEnVivo,
  programarValido,
  referenciasDeGrabacion,
  trabajosDeSesion,
  urlGrabacionAdmin,
  urlGrabacionesAdmin,
  urlSesiones,
  urlVinculo,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"
import {
  crearFuenteDelVideoEnMemoria,
  type ProveedorDeGrabacionesEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// ENVIVO-01e. VIVO-1E07 (la carrera del registro y un vínculo nuevo), VIVO-1E08 (la sesión que
// desaparece), VIVO-1E09 (el borrado con grabaciones), VIVO-1E10 (borrar la vinculada), VIVO-1E11
// (vincular y el borrado), VIVO-1E12 (quitar y el registro) y VIVO-1E15 (M-01: dos borrados, la ruta 17
// y el plan de tomarGrabacionesDeClase). Las carreras siguen "Bloqueos en las pruebas": la segunda
// operación se da por formada solo cuando formadasDetrasDe la ve esperando la fila que retiene la
// primera; las transacciones que retienen son las del adaptador (con su timeout: 15 s el registro, 30 s
// el borrado, 5 s las demás, mayores que la espera de 10 s como mucho de esperarFormada salvo en las
// de 5 s, donde la espera real es de milisegundos). Ningún bloqueo de tabla. Ninguna llamada al
// proveedor.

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

// La segunda operación, formada detrás de la fila que retiene el proceso pid (wait_event
// transactionid o tuple), o ya terminada (que la prueba rechaza después).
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

const codigoDelError = async (promesa: Promise<unknown>): Promise<string | null> => {
  try {
    await promesa
    return null
  } catch (error) {
    if (esAppError(error)) return error.codigo
    throw error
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

const vincularPorLaApi = (e: EscenarioDeEnVivo, claseId: string, origenId: string) =>
  pedir({ method: "PUT", url: urlVinculo(claseId), token: e.tokenAdmin, payload: { origenId } })

describe("VIVO-1E07: el registro de una grabación del origen y un vínculo nuevo a la vez (§E-01d.8)", () => {
  it("VIVO-1E07 (a): el registro retiene su FOR SHARE del origen y el PUT se forma detrás; la vinculada muestra la grabación una vez", async () => {
    const e = await escenario()
    const origen = e.claseId
    const vinculada = await clase(e, "Vinculada a la vez (a)")
    const sesion = await crearSesionDePrueba({
      claseId: origen,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const recordId = nuevoRecordId()
    let put: ReturnType<typeof seguir<LightMyRequestResponse>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa(
      "grabacion.createManyAndReturn",
      async (pid) => {
        put = seguir(vincularPorLaApi(e, vinculada, origen))
        await esperarFormada(pid, put.terminada)
        expect(put.terminada(), "El PUT esperó la fila del origen").toBe(false)
      },
    )

    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)).toEqual({
      registradas: 1,
    })
    expect(disparado()).toBe(true)
    if (put === undefined) throw new Error("Precondición: el PUT se lanzó")
    expect((await put.promesa).statusCode).toBe(200)
    const grabacion = await leerGrabacionPorRecordId(recordId)
    expect(grabacion?.clases.map((c) => c.claseId)).toEqual([origen, vinculada].sort())
  }, 60_000)

  it("VIVO-1E07 (b): el PUT retiene el origen y el registro se forma detrás; hay un reintento y la vinculada queda tomada en el segundo intento", async () => {
    const e = await escenario()
    const origen = e.claseId
    const vinculada = await clase(e, "Vinculada a la vez (b)")
    const sesion = await crearSesionDePrueba({
      claseId: origen,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const recordId = nuevoRecordId()
    const contador = ejecutorQueCuentaTransacciones()
    let registro: ReturnType<typeof seguir<{ registradas: number }>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("claseVinculada.findUnique", async (pid) => {
      registro = seguir(
        registrarGrabaciones([listada(recordId, sesion.meetingId)], contador.ejecutor),
      )
      await esperarFormada(pid, registro.terminada)
      expect(registro.terminada(), "El registro esperó la fila del origen").toBe(false)
    })

    await vincularClase({ claseId: vinculada, origenId: origen }, ejecutor)
    expect(disparado()).toBe(true)
    if (registro === undefined) throw new Error("Precondición: el registro se lanzó")
    expect(await registro.promesa).toEqual({ registradas: 1 })
    expect(contador.transacciones()).toBe(2)
    const grabacion = await leerGrabacionPorRecordId(recordId)
    expect(grabacion?.clases.map((c) => c.claseId)).toEqual([origen, vinculada].sort())
  }, 60_000)

  it("VIVO-1E07: tres vínculos nuevos seguidos en los tres intentos agotan el reintento: REGISTRO_SIN_CONVERGER sin escribir nada, y el sondeo lo propaga", async () => {
    const e = await escenario()
    const origen = e.claseId
    const sesion = await crearSesionDePrueba({
      claseId: origen,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(Date.now() - 60_000),
    })
    // Cada primera lectura de las vinculadas de un intento (las llamadas impares) se confirma un
    // vínculo nuevo hacia el origen: la segunda lectura lo ve sin tomar.
    const conVinculosNuevos = () =>
      ejecutorConGanchoRepetido("claseVinculada.findMany", async (numero) => {
        if (numero % 2 === 0) return
        const nueva = await clase(e, `Vinculada que aparece ${String(numero)}`)
        await crearVinculoDePrueba(nueva, origen)
      })

    const recordId = nuevoRecordId()
    const primero = conVinculosNuevos()
    expect(
      await codigoDelError(
        registrarGrabaciones([listada(recordId, sesion.meetingId)], primero.ejecutor),
      ),
    ).toBe("REGISTRO_SIN_CONVERGER")
    expect(primero.llamadas()).toBe(6)
    expect(await leerGrabacionPorRecordId(recordId)).toBeNull()

    const segundo = conVinculosNuevos()
    const delSondeo = obtenerDoble()
    delSondeo.grabaciones.set(sesion.meetingId, [listada(recordId, sesion.meetingId)])
    try {
      expect(
        await codigoDelError(
          procesarSondeoDeGrabaciones(
            {
              proveedor: delSondeo.proveedor,
              fuenteDelVideo: crearFuenteDelVideoEnMemoria(false).fuente,
              reloj: () => new Date(),
              log: { info: () => undefined, warn: () => undefined, error: () => undefined },
            },
            {
              leerSesionesParaSondeo: (filtro) => leerSesionesParaSondeo(filtro),
              registrarGrabaciones: (listadas) => registrarGrabaciones(listadas, segundo.ejecutor),
              encolarCopiasDePendientes: () => Promise.resolve({ encoladas: 0 }),
            },
          ),
        ),
      ).toBe("REGISTRO_SIN_CONVERGER")
    } finally {
      delSondeo.grabaciones.delete(sesion.meetingId)
    }
    expect(await leerGrabacionPorRecordId(recordId)).toBeNull()
  }, 60_000)
})

describe("VIVO-1E08: la sesión que desaparece, con una vinculada", () => {
  const montar = async () => {
    const e = await escenario()
    const origen = e.claseId
    const vinculada = await clase(e, "Vinculada que conserva")
    await crearVinculoDePrueba(vinculada, origen)
    const sesion = await crearSesionDePrueba({
      claseId: origen,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    await archivarClaseDePrueba(origen)
    return { e, origen, vinculada, sesion, recordId: nuevoRecordId() }
  }

  // Con el registro primero, el borrado la conserva porque la vinculada la muestra.
  const comprobarConservada = async (e: EscenarioDeEnVivo, recordId: string, vinculada: string) => {
    const grabacion = await leerGrabacionPorRecordId(recordId)
    expect(grabacion).toMatchObject({
      estado: "pendiente",
      sesionId: null,
      clases: [{ claseId: vinculada }],
    })
    const delAdmin = (await listaCompletaDelAdmin(e.tokenAdmin)).find((g) => g.id === grabacion?.id)
    expect(delAdmin).toMatchObject({ origen: "sin-sesion", clases: [{ id: vinculada }] })
  }

  // T-47 (DH-42 a): con el borrado primero, la relectura ya no ve la sesión y la grabación nace
  // lápida; la vinculada no la recibe, aunque la primera lectura la diera vinculada y siga tomada.
  const comprobarLapida = async (e: EscenarioDeEnVivo, recordId: string, vinculada: string) => {
    const grabacion = await leerGrabacionPorRecordId(recordId)
    expect(grabacion).toMatchObject({ estado: "borrada", sesionId: null, clases: [] })
    if (grabacion === null) throw new Error("Precondición: la grabación quedó registrada")
    expect(await referenciasDeGrabacion(grabacion.id)).toEqual([])
    expect(
      await obtenerDb().grabacionDeClase.count({
        where: { claseId: vinculada, grabacionId: grabacion.id },
      }),
    ).toBe(0)
    const delAdmin = (await listaCompletaDelAdmin(e.tokenAdmin)).find((g) => g.id === grabacion.id)
    expect(delAdmin).toBeUndefined()
  }

  it("VIVO-1E08 (a) (T-47, DH-42 a): el borrado de su clase llega primero: la grabación nace como lápida, sin referencias; la vinculada no la recibe y no sale en la ruta 15", async () => {
    const { e, origen, vinculada, sesion, recordId } = await montar()
    const cbs = callbacksDelBorradoQueGuardan()
    let registro: ReturnType<typeof seguir<{ registradas: number }>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("archivo.findFirst", async (pid) => {
      registro = seguir(registrarGrabaciones([listada(recordId, sesion.meetingId)]))
      await esperarFormada(pid, registro.terminada)
      expect(registro.terminada(), "El registro esperó la fila de la clase").toBe(false)
    })
    await borrarClaseDefinitivamente(
      { claseId: origen, confirmado: true, ...cbs.callbacks },
      ejecutor,
    )
    expect(disparado()).toBe(true)
    if (registro === undefined) throw new Error("Precondición: el registro se lanzó")
    expect(await registro.promesa).toEqual({ registradas: 1 })
    await comprobarLapida(e, recordId, vinculada)
  }, 60_000)

  it("VIVO-1E08 (b): el registro llega primero: la grabación queda pendiente, sin sesión, con referencia solo en la vinculada, y la ruta 15 la muestra con clases [V]", async () => {
    const { e, origen, vinculada, sesion, recordId } = await montar()
    const cbs = callbacksDelBorradoQueGuardan()
    let borrado: ReturnType<typeof seguir<void>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa(
      "grabacion.createManyAndReturn",
      async (pid) => {
        borrado = seguir(
          borrarClaseDefinitivamente({ claseId: origen, confirmado: true, ...cbs.callbacks }),
        )
        await esperarFormada(pid, borrado.terminada)
        expect(borrado.terminada(), "El borrado esperó la fila de la clase").toBe(false)
      },
    )
    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)).toEqual({
      registradas: 1,
    })
    expect(disparado()).toBe(true)
    if (borrado === undefined) throw new Error("Precondición: el borrado se lanzó")
    await borrado.promesa
    await comprobarConservada(e, recordId, vinculada)
  }, 60_000)
})

describe("VIVO-1E09 y VIVO-1E10: el borrado definitivo de una clase con grabaciones", () => {
  it("VIVO-1E09: el conteo dice 3 y 2; después, tres lápidas fuera de la ruta 15, dos conservadas en sus clases, la clave de la lista en BORRAR_OBJETOS, sus clases en vivo canceladas y ninguna llamada al proveedor", async () => {
    const e = await escenario()
    const origen = e.claseId
    const vinculada = await clase(e, "Vinculada del borrado")
    const otra = await clase(e, "Otra que muestra")
    await crearVinculoDePrueba(vinculada, origen)
    const sesion = await crearSesionDePrueba({
      claseId: origen,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(Date.now() - 3 * HORA_MS),
    })
    const programada = await pedir({
      method: "POST",
      url: urlSesiones(origen),
      token: e.tokenMaestro,
      payload: programarValido(),
    })
    expect(programada.statusCode, programada.body).toBe(201)
    const programadaId = programada.json<{ sesion: { id: string } }>().sesion.id

    const propia = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [origen] })
    const compartida = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      sesionId: sesion.id,
      claseIds: [origen, vinculada],
    })
    const deSesion = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      sesionId: sesion.id,
    })
    const lista = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      estado: "lista",
      claseIds: [origen],
    })
    const recibida = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      claseIds: [otra, origen],
    })
    await archivarClaseDePrueba(origen)
    const llamadasAntes = obtenerDoble().llamadas.length

    const conteo = await pedir({
      method: "GET",
      url: `/api/admin/clases/${origen}/conteo-de-borrado`,
      token: e.tokenAdmin,
    })
    expect(conteo.statusCode, conteo.body).toBe(200)
    expect(conteoDeBorradoRespuestaSchema.parse(conteo.json())).toMatchObject({
      grabacionesQueSeBorran: 3,
      grabacionesQueSeConservan: 2,
    })

    const borrado = await pedir({
      method: "DELETE",
      url: `/api/admin/clases/${origen}?confirmar=borrar`,
      token: e.tokenAdmin,
    })
    expect(borrado.statusCode, borrado.body).toBe(204)

    for (const id of [propia.id, deSesion.id, lista.id]) {
      expect(await estadoDeGrabacion(id), id).toMatchObject({ estado: "borrada" })
      expect(await referenciasDeGrabacion(id)).toEqual([])
    }
    expect(await estadoDeGrabacion(compartida.id)).toEqual({ estado: "pendiente", sesionId: null })
    expect(await referenciasDeGrabacion(compartida.id)).toEqual([vinculada])
    expect(await estadoDeGrabacion(recibida.id)).toMatchObject({ estado: "pendiente" })
    expect(await referenciasDeGrabacion(recibida.id)).toEqual([otra])

    const claveDeLaLista = `grabaciones/${lista.id}.mp4`
    expect(await trabajosDeBorradoCon([claveDeLaLista])).toHaveLength(1)
    expect(
      await trabajosDeBorradoCon(
        [propia, compartida, deSesion, recibida].map((g) => `grabaciones/${g.id}.mp4`),
      ),
    ).toEqual([])
    expect((await trabajosDeSesion(programadaId)).map((t) => t.state)).toEqual(["cancelled"])
    expect(obtenerDoble().llamadas.length).toBe(llamadasAntes)

    const delAdmin = await listaCompletaDelAdmin(e.tokenAdmin)
    const ids = new Set(delAdmin.map((g) => g.id))
    for (const id of [propia.id, deSesion.id, lista.id]) expect(ids.has(id), id).toBe(false)
    for (const g of delAdmin.filter((g) => [compartida.id, recibida.id].includes(g.id))) {
      expect(g.clases.length, g.id).toBeGreaterThan(0)
    }
  }, 60_000)

  it("VIVO-1E10: borrar definitivamente la vinculada no toca el origen", async () => {
    const e = await escenario()
    const origen = e.claseId
    const vinculada = await clase(e, "Vinculada que se borra")
    const delOrigen = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      claseIds: [origen],
    })
    expect((await vincularPorLaApi(e, vinculada, origen)).statusCode).toBe(200)
    expect(await referenciasDeGrabacion(delOrigen.id)).toEqual([origen, vinculada].sort())
    await archivarClaseDePrueba(vinculada)

    const borrado = await pedir({
      method: "DELETE",
      url: `/api/admin/clases/${vinculada}?confirmar=borrar`,
      token: e.tokenAdmin,
    })
    expect(borrado.statusCode, borrado.body).toBe(204)
    expect(await estadoDeGrabacion(delOrigen.id)).toMatchObject({ estado: "pendiente" })
    expect(await referenciasDeGrabacion(delOrigen.id)).toEqual([origen])
    await archivarClaseDePrueba(origen)
    const conteo = await pedir({
      method: "GET",
      url: `/api/admin/clases/${origen}/conteo-de-borrado`,
      token: e.tokenAdmin,
    })
    expect(conteoDeBorradoRespuestaSchema.parse(conteo.json())).toMatchObject({
      grabacionesQueSeBorran: 1,
      grabacionesQueSeConservan: 0,
    })
  })
})

describe("VIVO-1E11: vincular y el borrado definitivo a la vez", () => {
  it("VIVO-1E11: si el borrado del origen llega primero, el PUT da 404 CLASE_DE_ORIGEN_NO_ENCONTRADA", async () => {
    const e = await escenario()
    const vinculada = e.claseId
    const origen = await clase(e, "Origen que se borra")
    await archivarClaseDePrueba(origen)
    const cbs = callbacksDelBorradoQueGuardan()
    let put: ReturnType<typeof seguir<LightMyRequestResponse>> | undefined
    const { ejecutor } = ejecutorConPausa("archivo.findFirst", async (pid) => {
      put = seguir(vincularPorLaApi(e, vinculada, origen))
      await esperarFormada(pid, put.terminada)
      expect(put.terminada()).toBe(false)
    })
    await borrarClaseDefinitivamente(
      { claseId: origen, confirmado: true, ...cbs.callbacks },
      ejecutor,
    )
    if (put === undefined) throw new Error("Precondición: el PUT se lanzó")
    const respuesta = await put.promesa
    expect(respuesta.statusCode).toBe(404)
    expect(codigoDe(respuesta)).toBe("CLASE_DE_ORIGEN_NO_ENCONTRADA")
  }, 60_000)

  it("VIVO-1E11: si el borrado de la que recibe llega primero, vincular da 403 SIN_ACCESO_A_LA_CLASE", async () => {
    const e = await escenario()
    const origen = e.claseId
    const vinculada = await clase(e, "Recibe y se borra")
    await archivarClaseDePrueba(vinculada)
    const cbs = callbacksDelBorradoQueGuardan()
    let vinculo: ReturnType<typeof seguir<string | null>> | undefined
    const { ejecutor } = ejecutorConPausa("archivo.findFirst", async (pid) => {
      // El sexto paso ya dejó pasar la petición: se llama al adaptador directo.
      vinculo = seguir(codigoDelError(vincularClase({ claseId: vinculada, origenId: origen })))
      await esperarFormada(pid, vinculo.terminada)
      expect(vinculo.terminada()).toBe(false)
    })
    await borrarClaseDefinitivamente(
      { claseId: vinculada, confirmado: true, ...cbs.callbacks },
      ejecutor,
    )
    if (vinculo === undefined) throw new Error("Precondición: el vínculo se lanzó")
    expect(await vinculo.promesa).toBe("SIN_ACCESO_A_LA_CLASE")
  }, 60_000)

  it("VIVO-1E11: si el PUT llega primero, el borrado del origen conserva lo copiado", async () => {
    const e = await escenario()
    const origen = e.claseId
    const vinculada = await clase(e, "Recibe antes del borrado")
    const grabacion = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      claseIds: [origen],
    })
    expect((await vincularPorLaApi(e, vinculada, origen)).statusCode).toBe(200)
    await archivarClaseDePrueba(origen)
    const borrado = await pedir({
      method: "DELETE",
      url: `/api/admin/clases/${origen}?confirmar=borrar`,
      token: e.tokenAdmin,
    })
    expect(borrado.statusCode, borrado.body).toBe(204)
    expect(await estadoDeGrabacion(grabacion.id)).toMatchObject({ estado: "pendiente" })
    expect(await referenciasDeGrabacion(grabacion.id)).toEqual([vinculada])
  })

  it("VIVO-1E11: un cambio de origen mientras la cascada borra el vínculo viejo no pierde el nuevo", async () => {
    const e = await escenario()
    const vinculada = e.claseId
    const viejo = await clase(e, "Origen viejo")
    const nuevo = await clase(e, "Origen nuevo")
    await crearVinculoDePrueba(vinculada, viejo)
    await archivarClaseDePrueba(viejo)
    const cbs = callbacksDelBorradoQueGuardan()
    let borrado: ReturnType<typeof seguir<void>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("claseVinculada.upsert", async (pid) => {
      borrado = seguir(
        borrarClaseDefinitivamente({ claseId: viejo, confirmado: true, ...cbs.callbacks }),
      )
      await esperarFormada(pid, borrado.terminada)
      expect(borrado.terminada(), "La cascada esperó la fila del vínculo").toBe(false)
    })
    await vincularClase({ claseId: vinculada, origenId: nuevo }, ejecutor)
    expect(disparado()).toBe(true)
    if (borrado === undefined) throw new Error("Precondición: el borrado se lanzó")
    await borrado.promesa
    expect(await obtenerDb().clase.count({ where: { id: viejo } })).toBe(0)
    expect(
      await obtenerDb().claseVinculada.findUnique({
        where: { claseId: vinculada },
        select: { origenId: true },
      }),
    ).toEqual({ origenId: nuevo })
  }, 60_000)
})

describe("VIVO-1E12: quitar el vínculo y el registro a la vez", () => {
  const montar = async () => {
    const e = await escenario()
    const origen = e.claseId
    const vinculada = await clase(e, "Vinculada que se quita")
    await crearVinculoDePrueba(vinculada, origen)
    const sesion = await crearSesionDePrueba({
      claseId: origen,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    return { e, origen, vinculada, sesion, recordId: nuevoRecordId() }
  }

  it("VIVO-1E12 (a): el registro llega primero: la vinculada recibe la grabación y quitar da 204", async () => {
    const { e, origen, vinculada, sesion, recordId } = await montar()
    let quitar: ReturnType<typeof seguir<LightMyRequestResponse>> | undefined
    const { ejecutor } = ejecutorConPausa("grabacion.createManyAndReturn", async (pid) => {
      quitar = seguir(pedir({ method: "DELETE", url: urlVinculo(vinculada), token: e.tokenAdmin }))
      await esperarFormada(pid, quitar.terminada)
      expect(quitar.terminada()).toBe(false)
    })
    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)).toEqual({
      registradas: 1,
    })
    if (quitar === undefined) throw new Error("Precondición: quitar se lanzó")
    expect((await quitar.promesa).statusCode).toBe(204)
    expect((await leerGrabacionPorRecordId(recordId))?.clases.map((c) => c.claseId)).toEqual(
      [origen, vinculada].sort(),
    )
  }, 60_000)

  it("VIVO-1E12 (b): quitar llega primero: la vinculada no recibe la grabación y el registro no falla", async () => {
    const { origen, vinculada, sesion, recordId } = await montar()
    let registro: ReturnType<typeof seguir<{ registradas: number }>> | undefined
    const { ejecutor } = ejecutorConPausa("claseVinculada.deleteMany", async (pid) => {
      registro = seguir(registrarGrabaciones([listada(recordId, sesion.meetingId)]))
      await esperarFormada(pid, registro.terminada)
      expect(registro.terminada()).toBe(false)
    })
    await quitarVinculo(vinculada, ejecutor)
    if (registro === undefined) throw new Error("Precondición: el registro se lanzó")
    expect(await registro.promesa).toEqual({ registradas: 1 })
    expect((await leerGrabacionPorRecordId(recordId))?.clases).toEqual([{ claseId: origen }])
  }, 60_000)
})

describe("VIVO-1E15 (M-01): las grabaciones del borrado, tomadas en orden de id", () => {
  const dosBorrados = async (cuantas: 1 | 2, primeraEsX: boolean) => {
    const e = await escenario()
    const x = await clase(e, "Clase X")
    const y = await clase(e, "Clase Y")
    const compartidas = []
    for (let i = 0; i < cuantas; i += 1) {
      compartidas.push(
        await crearGrabacionDePrueba({
          recordId: nuevoRecordId(),
          estado: i === 0 ? "lista" : "pendiente",
          claseIds: [x, y],
        }),
      )
    }
    await archivarClaseDePrueba(x)
    await archivarClaseDePrueba(y)
    const [primera, segunda] = primeraEsX ? [x, y] : [y, x]
    const cbs = callbacksDelBorradoQueGuardan()
    let otro: ReturnType<typeof seguir<void>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("grabacionDeClase.findMany", async (pid) => {
      otro = seguir(
        borrarClaseDefinitivamente({ claseId: segunda, confirmado: true, ...cbs.callbacks }),
      )
      await esperarFormada(pid, otro.terminada)
      expect(otro.terminada(), "El segundo borrado esperó la fila de la grabación").toBe(false)
    })
    await borrarClaseDefinitivamente(
      { claseId: primera, confirmado: true, ...cbs.callbacks },
      ejecutor,
    )
    expect(disparado()).toBe(true)
    if (otro === undefined) throw new Error("Precondición: el segundo borrado se lanzó")
    await otro.promesa
    expect(await obtenerDb().clase.count({ where: { id: { in: [x, y] } } })).toBe(0)
    for (const g of compartidas) {
      expect(await estadoDeGrabacion(g.id), g.id).toMatchObject({ estado: "borrada" })
      expect(await referenciasDeGrabacion(g.id)).toEqual([])
    }
    const [conCopia] = compartidas
    if (conCopia === undefined) throw new Error("Precondición: la grabación lista")
    expect(cbs.claves.filter((c) => c === `grabaciones/${conCopia.id}.mp4`)).toHaveLength(1)
  }

  it("VIVO-1E15 (a): dos borrados de X y de Y que comparten una grabación lista, X primero: lápida sin referencias, su clave una vez, sin 40P01", async () => {
    await dosBorrados(1, true)
  }, 60_000)

  it("VIVO-1E15 (a): el mismo, Y primero", async () => {
    await dosBorrados(1, false)
  }, 60_000)

  it("VIVO-1E15 (a): con dos grabaciones compartidas, en los dos órdenes, tampoco hay ciclo", async () => {
    await dosBorrados(2, true)
    await dosBorrados(2, false)
  }, 90_000)

  const conRuta17 = async () => {
    const e = await escenario()
    const deLaSesion = await clase(e, "Clase de la sesión")
    const vinculada = await clase(e, "Vinculada que comparte")
    const sesion = await crearSesionDePrueba({
      claseId: deLaSesion,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const g = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      sesionId: sesion.id,
      claseIds: [deLaSesion, vinculada],
    })
    await archivarClaseDePrueba(deLaSesion)
    return { e, deLaSesion, g }
  }

  it("VIVO-1E15 (b): la ruta 17 llega primero y el borrado de la clase de la sesión termina; una sola lápida sin referencias", async () => {
    const { deLaSesion, g } = await conRuta17()
    const cbs = callbacksDelBorradoQueGuardan()
    let borrado: ReturnType<typeof seguir<void>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("grabacion.updateMany", async (pid) => {
      borrado = seguir(
        borrarClaseDefinitivamente({ claseId: deLaSesion, confirmado: true, ...cbs.callbacks }),
      )
      await esperarFormada(pid, borrado.terminada)
      expect(borrado.terminada(), "El borrado esperó la fila de la grabación").toBe(false)
    })
    await borrarGrabacion(g.id, ejecutor)
    expect(disparado()).toBe(true)
    if (borrado === undefined) throw new Error("Precondición: el borrado se lanzó")
    await borrado.promesa
    expect(await estadoDeGrabacion(g.id)).toMatchObject({ estado: "borrada", sesionId: null })
    expect(await referenciasDeGrabacion(g.id)).toEqual([])
  }, 60_000)

  it("VIVO-1E15 (b): el borrado llega primero y la ruta 17 da 204 y deja la lápida", async () => {
    const { e, deLaSesion, g } = await conRuta17()
    const cbs = callbacksDelBorradoQueGuardan()
    let ruta17: ReturnType<typeof seguir<LightMyRequestResponse>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("grabacionDeClase.findMany", async (pid) => {
      ruta17 = seguir(
        pedir({
          method: "DELETE",
          url: `${urlGrabacionAdmin(g.id)}?confirmar=borrar`,
          token: e.tokenAdmin,
        }),
      )
      await esperarFormada(pid, ruta17.terminada)
      expect(ruta17.terminada(), "La ruta 17 esperó la fila de la grabación").toBe(false)
    })
    await borrarClaseDefinitivamente(
      { claseId: deLaSesion, confirmado: true, ...cbs.callbacks },
      ejecutor,
    )
    expect(disparado()).toBe(true)
    if (ruta17 === undefined) throw new Error("Precondición: la ruta 17 se lanzó")
    expect((await ruta17.promesa).statusCode).toBe(204)
    expect(await estadoDeGrabacion(g.id)).toMatchObject({ estado: "borrada", sesionId: null })
    expect(await referenciasDeGrabacion(g.id)).toEqual([])
  }, 60_000)

  // §E-01e2.P (PARADA del programador del 2026-12-01): la versión anterior de este caso afirmaba la
  // elección del planificador (un Index Cond sobre g), que depende de las estadísticas: en una base con
  // muchas grabaciones, un Merge Join que recorre grabaciones_pkey entero es una elección legítima. Ahora
  // se comprueba la propiedad de la sentencia con fallasDelPlan, que no depende del orden de la unión,
  // del método de unión ni del de acceso, y un control demuestra que sigue distinguiendo las formas malas
  // (el OR de dos IN, que no se vuelve semiunión, y la conversión de id, que rompe la llave).
  it("VIVO-1E15 (c): con enable_seqscan apagado, la sentencia de tomarGrabacionesDeClase es una semiunión sin SubPlan que lee grabaciones por índice (por grabaciones_pkey donde la une con una condición de índice) y la une por id sin conversión, con cualquier método de unión; la forma con OR y la de id::text no pasan la misma comprobación", async () => {
    const e = await escenario()
    const objetivo = await clase(e, "Clase del plan")
    const sesion = await crearSesionDePrueba({
      claseId: objetivo,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [objetivo] })
    await crearGrabacionDePrueba({ recordId: nuevoRecordId(), sesionId: sesion.id })

    const REVERTIR = new Error("revertir la transacción de VIVO-1E15 (c)")
    let plan: unknown
    let planConOr: unknown
    let planConConversion: unknown
    await obtenerDb()
      .$transaction(
        async (tx) => {
          await tx.$executeRaw`SET LOCAL enable_seqscan = off`
          plan =
            await tx.$queryRaw`EXPLAIN (FORMAT JSON) ${sentenciaParaTomarGrabacionesDeClase(objetivo)}`
          // El control: la forma anterior de M-03 (el OR de dos IN) y la del índice roto (id::text).
          planConOr = await tx.$queryRaw`EXPLAIN (FORMAT JSON)
            SELECT g.id::text AS id
            FROM grabaciones g
            WHERE (g.id IN (SELECT gc.grabacion_id FROM grabaciones_de_clase gc WHERE gc.clase_id = ${objetivo}::uuid)
                OR g.id IN (SELECT g2.id FROM sesiones_en_vivo s JOIN grabaciones g2 ON g2.sesion_id = s.id WHERE s.clase_id = ${objetivo}::uuid))
              AND g.estado <> 'borrada'
            ORDER BY g.id
            FOR NO KEY UPDATE OF g`
          planConConversion = await tx.$queryRaw`EXPLAIN (FORMAT JSON)
            SELECT g.id::text AS id
            FROM grabaciones g
            WHERE g.id::text IN (
                    SELECT gc.grabacion_id::text
                    FROM grabaciones_de_clase gc
                    WHERE gc.clase_id = ${objetivo}::uuid
                    UNION
                    SELECT g2.id::text
                    FROM sesiones_en_vivo s
                    JOIN grabaciones g2 ON g2.sesion_id = s.id
                    WHERE s.clase_id = ${objetivo}::uuid
                  )
              AND g.estado <> 'borrada'
            ORDER BY g.id
            FOR NO KEY UPDATE OF g`
          throw REVERTIR
        },
        { timeout: 15_000, maxWait: 15_000 },
      )
      .catch((error: unknown) => {
        if (error !== REVERTIR) throw error
      })

    // Las cinco reglas de §E-01e2.P, punto 2 (b): «subplan», «secuencial», «sin la llave»,
    // «conversión» y «sin la unión por id». Devuelve el nombre de cada regla que el plan no cumple.
    const fallasDelPlan = (arbol: unknown): string[] => {
      const nodos: Record<string, unknown>[] = []
      const recorrer = (nodo: unknown): void => {
        if (Array.isArray(nodo)) {
          for (const hijo of nodo) recorrer(hijo)
          return
        }
        if (nodo === null || typeof nodo !== "object") return
        const registro = nodo as Record<string, unknown>
        if ("Node Type" in registro) nodos.push(registro)
        for (const valor of Object.values(registro)) recorrer(valor)
      }
      recorrer(arbol)
      const texto = (valor: unknown): string | null => (typeof valor === "string" ? valor : null)
      const descendientes = (nodo: Record<string, unknown>): Record<string, unknown>[] => {
        const encontrados: Record<string, unknown>[] = []
        const bajar = (valor: unknown): void => {
          if (Array.isArray(valor)) {
            for (const hijo of valor) bajar(hijo)
            return
          }
          if (valor === null || typeof valor !== "object") return
          const registro = valor as Record<string, unknown>
          if ("Node Type" in registro) encontrados.push(registro)
          for (const v of Object.values(registro)) bajar(v)
        }
        bajar(nodo.Plans)
        return encontrados
      }
      const COLUMNA_SOLA = /\(id = |= id\)/
      const COLUMNA_SOLA_DE_G = /\(g\.id = |= g\.id\)/
      const CONVERSION = /\((?:g\.)?id\)::|\b\w+\((?:g\.)?id\)/
      const NOMBRA_G = /(?<![\w.])g\./
      const fallas = new Set<string>()

      if (nodos.some((n) => n["Parent Relationship"] === "SubPlan")) fallas.add("subplan")
      if (
        nodos.some((n) => n["Node Type"] === "Seq Scan" && n["Relation Name"] === "grabaciones")
      ) {
        fallas.add("secuencial")
      }

      const nodosDeG = nodos.filter((n) => n.Alias === "g" && n["Relation Name"] === "grabaciones")
      const condicionesDeG: string[] = []
      const condicionesDeUnion: string[] = []
      if (nodosDeG.length === 0) fallas.add("sin la llave")
      for (const g of nodosDeG) {
        const tipo = g["Node Type"]
        const indexCond = texto(g["Index Cond"])
        for (const llave of ["Index Cond", "Recheck Cond", "Filter"]) {
          const condicion = texto(g[llave])
          if (condicion !== null) condicionesDeG.push(condicion)
        }
        if (tipo === "Index Scan" || tipo === "Index Only Scan") {
          if (
            indexCond !== null &&
            (g["Index Name"] !== "grabaciones_pkey" || !COLUMNA_SOLA.test(indexCond))
          ) {
            fallas.add("sin la llave")
          }
          continue
        }
        if (tipo === "Bitmap Heap Scan") {
          const deLaLlave = descendientes(g).filter(
            (hijo) =>
              hijo["Node Type"] === "Bitmap Index Scan" &&
              hijo["Index Name"] === "grabaciones_pkey" &&
              COLUMNA_SOLA.test(texto(hijo["Index Cond"]) ?? ""),
          )
          if (deLaLlave.length === 0) fallas.add("sin la llave")
          for (const hijo of descendientes(g)) {
            const condicion = texto(hijo["Index Cond"])
            if (hijo["Node Type"] === "Bitmap Index Scan" && condicion !== null) {
              condicionesDeG.push(condicion)
            }
          }
          continue
        }
        fallas.add("sin la llave")
      }
      for (const nodo of nodos) {
        for (const llave of ["Join Filter", "Merge Cond", "Hash Cond"]) {
          const condicion = texto(nodo[llave])
          if (condicion !== null && NOMBRA_G.test(condicion)) condicionesDeUnion.push(condicion)
        }
      }

      if ([...condicionesDeG, ...condicionesDeUnion].some((c) => CONVERSION.test(c))) {
        fallas.add("conversión")
      }
      const uneConG =
        condicionesDeG.some((c) => COLUMNA_SOLA.test(c)) ||
        condicionesDeUnion.some((c) => COLUMNA_SOLA_DE_G.test(c))
      if (!uneConG) fallas.add("sin la unión por id")
      return [...fallas]
    }

    expect(fallasDelPlan(plan), `plan elegido: ${JSON.stringify(plan)}`).toEqual([])
    expect(
      fallasDelPlan(planConOr),
      `plan de la forma con OR: ${JSON.stringify(planConOr)}`,
    ).toContain("subplan")
    expect(
      fallasDelPlan(planConConversion),
      `plan de la forma con id::text: ${JSON.stringify(planConConversion)}`,
    ).toContain("conversión")
  })
})
