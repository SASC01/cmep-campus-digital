import {
  conteoDeBorradoRespuestaSchema,
  listaDeGrabacionesAdminRespuestaSchema,
  listaDeGrabacionesDeClaseRespuestaSchema,
  type GrabacionAdmin,
} from "@campus/shared"
import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { borrarClaseDefinitivamente, registrarGrabaciones } from "../src/adapters/db/index.js"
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
  contarGrabacionesPorRecordId,
  crearEscenarioDeEnVivo,
  crearSesionDePrueba,
  crearVinculoDePrueba,
  ejecutorConGanchoRepetido,
  ejecutorConPausa,
  HORA_MS,
  leerGrabacionPorRecordId,
  marcaDeGrabaciones,
  pedirEnVivo,
  urlGrabacionAdmin,
  urlGrabaciones,
  urlGrabacionesAdmin,
  urlReproduccion,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"
import type { ProveedorDeGrabacionesEnMemoria } from "./proveedor-de-aula-en-memoria.js"

// Ataque de ENVIVO-01e, ronda 2 (tester): el remedio de T-47 (DH-42 a: con las clases tomadas, la
// relectura decide; una grabación cuya sesión ya no está en la relectura nace como lápida) y sus
// vecinos. El borrado del origen en medio sin quitar el vínculo y con dos vinculadas (una archivada),
// en los tres órdenes; el borrado de una vinculada en medio, en sus tres órdenes; una página del sondeo
// con una sesión perdida y otra viva, también con el reintento; una grabación que ya existe y cuya
// sesión desaparece; la lápida que nace (sin objeto nuestro, con su record_id, fuera de las rutas 13,
// 14 y 15, y sin revivir); y el conteo frente al borrado en medio. "Bloqueos en las pruebas":
// formadasDetrasDe sobre la fila que retiene la transacción del adaptador (15 s el registro, 30 s el
// borrado; la espera real es de milisegundos). Ningún bloqueo de tabla. Ninguna llamada al proveedor.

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

// El origen O (la clase del escenario, con su alumno) con dos vinculadas, la segunda archivada, y una
// sesión abierta de O. O queda archivado para poder borrarlo.
const montarOrigenConDosVinculadas = async (nombre: string) => {
  const e = await escenario()
  const origen = e.claseId
  const activa = await clase(e, `${nombre} activa`)
  const archivada = await clase(e, `${nombre} archivada`)
  await crearVinculoDePrueba(activa, origen)
  await crearVinculoDePrueba(archivada, origen)
  await archivarClaseDePrueba(archivada)
  const sesion = await crearSesionDePrueba({
    claseId: origen,
    creadoPor: e.maestro.id,
    abiertaEn: new Date(),
  })
  await archivarClaseDePrueba(origen)
  return { e, origen, activa, archivada, sesion, recordId: nuevoRecordId() }
}

// La lápida que nace: borrada, sin sesión ni referencias, con su record_id; fuera de la ruta 15, de la
// ruta 13 de la vinculada activa y de su ruta 14; sin clave en BORRAR_OBJETOS; sin llamadas al doble.
const comprobarLapidaNacida = async (
  e: EscenarioDeEnVivo,
  recordId: string,
  vinculada: string,
  llamadasAntes: number,
) => {
  const grabacion = await leerGrabacionPorRecordId(recordId)
  if (grabacion === null) throw new Error("Precondición: la grabación se registró")
  expect(grabacion).toMatchObject({ estado: "borrada", sesionId: null, clases: [] })
  expect(await contarGrabacionesPorRecordId(recordId)).toBe(1)
  expect((await listaCompletaDelAdmin(e.tokenAdmin)).some((g) => g.id === grabacion.id)).toBe(false)
  const lista = await pedir({ method: "GET", url: urlGrabaciones(vinculada), token: e.tokenAdmin })
  expect(lista.statusCode, lista.body).toBe(200)
  expect(
    listaDeGrabacionesDeClaseRespuestaSchema.parse(lista.json()).grabaciones.map((g) => g.id),
  ).not.toContain(grabacion.id)
  const reproduccion = await pedir({
    method: "POST",
    url: urlReproduccion(vinculada, grabacion.id),
    token: e.tokenAdmin,
  })
  expect(reproduccion.statusCode).toBe(404)
  expect(codigoDe(reproduccion)).toBe("GRABACION_NO_ENCONTRADA")
  expect(await trabajosDeBorradoCon([grabacion.claveObjeto])).toEqual([])
  expect(obtenerDoble().llamadas.length).toBe(llamadasAntes)
}

describe("ATQ-1E-30 a 32: el borrado del origen y el registro, sin quitar el vínculo, con dos vinculadas (una archivada)", () => {
  it("ATQ-1E-30: el borrado del origen confirma entre la primera lectura y el FOR SHARE del registro: la grabación nace lápida y ninguna vinculada la recibe", async () => {
    const { e, origen, activa, sesion, recordId } = await montarOrigenConDosVinculadas("Medio")
    const cbs = callbacksDelBorradoQueGuardan()
    const llamadasAntes = obtenerDoble().llamadas.length
    const { ejecutor, disparado } = ejecutorConPausa("claseVinculada.findMany", async () => {
      expect(
        await resultadoDe(
          borrarClaseDefinitivamente({ claseId: origen, confirmado: true, ...cbs.callbacks }),
        ),
      ).toBe("ok")
    })
    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)).toEqual({
      registradas: 1,
    })
    expect(disparado()).toBe(true)
    await comprobarLapidaNacida(e, recordId, activa, llamadasAntes)
  }, 60_000)

  it("ATQ-1E-31: el borrado del origen retiene la clase y el registro se forma detrás: la misma lápida, sin 23503", async () => {
    const { e, origen, activa, sesion, recordId } = await montarOrigenConDosVinculadas("Antes")
    const cbs = callbacksDelBorradoQueGuardan()
    const llamadasAntes = obtenerDoble().llamadas.length
    let registro: ReturnType<typeof seguir<string>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("archivo.findFirst", async (pid) => {
      registro = seguir(resultadoDe(registrarGrabaciones([listada(recordId, sesion.meetingId)])))
      await esperarFormada(pid, registro.terminada)
      expect(registro.terminada(), "El registro esperó la fila del origen").toBe(false)
    })
    expect(
      await resultadoDe(
        borrarClaseDefinitivamente(
          { claseId: origen, confirmado: true, ...cbs.callbacks },
          ejecutor,
        ),
      ),
    ).toBe("ok")
    expect(disparado()).toBe(true)
    if (registro === undefined) throw new Error("Precondición: el registro se lanzó")
    expect(await registro.promesa).toBe("ok")
    await comprobarLapidaNacida(e, recordId, activa, llamadasAntes)
  }, 60_000)

  it("ATQ-1E-32: el registro retiene sus clases y el borrado del origen se forma detrás: las dos vinculadas la conservan, pendiente y sin sesión", async () => {
    const { e, origen, activa, archivada, sesion, recordId } =
      await montarOrigenConDosVinculadas("Registro antes")
    const cbs = callbacksDelBorradoQueGuardan()
    let borrado: ReturnType<typeof seguir<string>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa(
      "grabacion.createManyAndReturn",
      async (pid) => {
        borrado = seguir(
          resultadoDe(
            borrarClaseDefinitivamente({ claseId: origen, confirmado: true, ...cbs.callbacks }),
          ),
        )
        await esperarFormada(pid, borrado.terminada)
        expect(borrado.terminada(), "El borrado esperó la fila del origen").toBe(false)
      },
    )
    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)).toEqual({
      registradas: 1,
    })
    expect(disparado()).toBe(true)
    if (borrado === undefined) throw new Error("Precondición: el borrado se lanzó")
    expect(await borrado.promesa).toBe("ok")
    const grabacion = await leerGrabacionPorRecordId(recordId)
    expect(grabacion).toMatchObject({ estado: "pendiente", sesionId: null })
    expect(grabacion?.clases.map((c) => c.claseId)).toEqual([activa, archivada].sort())
    const delAdmin = (await listaCompletaDelAdmin(e.tokenAdmin)).find((g) => g.id === grabacion?.id)
    expect(delAdmin?.clases.map((c) => c.id).sort()).toEqual([activa, archivada].sort())
    expect(cbs.claves.filter((c) => c.startsWith("grabaciones/"))).toEqual([])
  }, 60_000)
})

describe("ATQ-1E-33 a 35: el borrado de una vinculada en medio del registro de una grabación de su origen", () => {
  const montar = async (nombre: string) => {
    const e = await escenario()
    const origen = e.claseId
    const vinculada = await clase(e, `${nombre} vinculada`)
    await crearVinculoDePrueba(vinculada, origen)
    await archivarClaseDePrueba(vinculada)
    const sesion = await crearSesionDePrueba({
      claseId: origen,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    return { e, origen, vinculada, sesion, recordId: nuevoRecordId() }
  }

  it("ATQ-1E-33: la vinculada se borra entre la primera lectura y el FOR SHARE: el origen la recibe, sin 23503", async () => {
    const { origen, vinculada, sesion, recordId } = await montar("Vinculada en medio")
    const cbs = callbacksDelBorradoQueGuardan()
    const { ejecutor, disparado } = ejecutorConPausa("claseVinculada.findMany", async () => {
      expect(
        await resultadoDe(
          borrarClaseDefinitivamente({ claseId: vinculada, confirmado: true, ...cbs.callbacks }),
        ),
      ).toBe("ok")
    })
    expect(
      await resultadoDe(registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)),
    ).toBe("ok")
    expect(disparado()).toBe(true)
    const grabacion = await leerGrabacionPorRecordId(recordId)
    expect(grabacion).toMatchObject({ estado: "pendiente", sesionId: sesion.id })
    expect(grabacion?.clases).toEqual([{ claseId: origen }])
  }, 60_000)

  it("ATQ-1E-34: el borrado de la vinculada retiene su clase y el registro se forma detrás: el origen la recibe, sin 23503", async () => {
    const { origen, vinculada, sesion, recordId } = await montar("Vinculada antes")
    const cbs = callbacksDelBorradoQueGuardan()
    let registro: ReturnType<typeof seguir<string>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("archivo.findFirst", async (pid) => {
      registro = seguir(resultadoDe(registrarGrabaciones([listada(recordId, sesion.meetingId)])))
      await esperarFormada(pid, registro.terminada)
      expect(registro.terminada(), "El registro esperó la fila de la vinculada").toBe(false)
    })
    expect(
      await resultadoDe(
        borrarClaseDefinitivamente(
          { claseId: vinculada, confirmado: true, ...cbs.callbacks },
          ejecutor,
        ),
      ),
    ).toBe("ok")
    expect(disparado()).toBe(true)
    if (registro === undefined) throw new Error("Precondición: el registro se lanzó")
    expect(await registro.promesa).toBe("ok")
    expect((await leerGrabacionPorRecordId(recordId))?.clases).toEqual([{ claseId: origen }])
  }, 60_000)

  it("ATQ-1E-35: el registro retiene sus clases y el borrado de la vinculada se forma detrás: el origen la conserva y el borrado no la vuelve lápida", async () => {
    const { origen, vinculada, sesion, recordId } = await montar("Registro antes de la vinculada")
    const cbs = callbacksDelBorradoQueGuardan()
    let borrado: ReturnType<typeof seguir<string>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa(
      "grabacion.createManyAndReturn",
      async (pid) => {
        borrado = seguir(
          resultadoDe(
            borrarClaseDefinitivamente({ claseId: vinculada, confirmado: true, ...cbs.callbacks }),
          ),
        )
        await esperarFormada(pid, borrado.terminada)
        expect(borrado.terminada(), "El borrado esperó la fila de la vinculada").toBe(false)
      },
    )
    expect(
      await resultadoDe(registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)),
    ).toBe("ok")
    expect(disparado()).toBe(true)
    if (borrado === undefined) throw new Error("Precondición: el borrado se lanzó")
    expect(await borrado.promesa).toBe("ok")
    const grabacion = await leerGrabacionPorRecordId(recordId)
    expect(grabacion).toMatchObject({ estado: "pendiente", sesionId: sesion.id })
    expect(grabacion?.clases).toEqual([{ claseId: origen }])
  }, 60_000)
})

describe("ATQ-1E-36 y 37: una página del sondeo con una sesión perdida y otra viva", () => {
  const montar = async (nombre: string) => {
    const e = await escenario()
    const perdido = e.claseId
    const vivo = await clase(e, `${nombre} vivo`)
    const deLaPerdida = await clase(e, `${nombre} vinculada del perdido`)
    const delVivo = await clase(e, `${nombre} vinculada del vivo`)
    await crearVinculoDePrueba(deLaPerdida, perdido)
    await crearVinculoDePrueba(delVivo, vivo)
    const sesionPerdida = await crearSesionDePrueba({
      claseId: perdido,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const sesionViva = await crearSesionDePrueba({
      claseId: vivo,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    await archivarClaseDePrueba(perdido)
    return {
      e,
      perdido,
      vivo,
      deLaPerdida,
      delVivo,
      pagina: [
        { recordId: nuevoRecordId(), meetingId: sesionPerdida.meetingId },
        { recordId: nuevoRecordId(), meetingId: sesionViva.meetingId },
      ],
    }
  }

  it("ATQ-1E-36: el borrado de una clase confirma en medio: su grabación nace lápida y la de la sesión viva se reparte a su clase y su vinculada, en la misma transacción", async () => {
    const { perdido, vivo, delVivo, pagina } = await montar("Página")
    const cbs = callbacksDelBorradoQueGuardan()
    const { ejecutor, disparado } = ejecutorConPausa("claseVinculada.findMany", async () => {
      expect(
        await resultadoDe(
          borrarClaseDefinitivamente({ claseId: perdido, confirmado: true, ...cbs.callbacks }),
        ),
      ).toBe("ok")
    })
    expect(
      await registrarGrabaciones(
        pagina.map((p) => listada(p.recordId, p.meetingId)),
        ejecutor,
      ),
    ).toEqual({ registradas: 2 })
    expect(disparado()).toBe(true)
    const [perdida, viva] = pagina
    if (perdida === undefined || viva === undefined) throw new Error("Precondición: la página")
    expect(await leerGrabacionPorRecordId(perdida.recordId)).toMatchObject({
      estado: "borrada",
      sesionId: null,
      clases: [],
    })
    const grabacionViva = await leerGrabacionPorRecordId(viva.recordId)
    expect(grabacionViva).toMatchObject({ estado: "pendiente" })
    expect(grabacionViva?.clases.map((c) => c.claseId)).toEqual([vivo, delVivo].sort())
  }, 60_000)

  it("ATQ-1E-37: además, un vínculo nuevo hacia la clase viva fuerza el reintento: la viva llega a sus dos vinculadas y la de la sesión perdida no deja referencias", async () => {
    const { e, perdido, vivo, delVivo, pagina } = await montar("Página con reintento")
    const nueva = await clase(e, "Vinculada que aparece")
    const cbs = callbacksDelBorradoQueGuardan()
    // 1: primera lectura de las vinculadas del primer intento; en el gancho, el borrado de la clase
    // perdida y un vínculo nuevo hacia la viva. 2: la relectura ve la vinculada nueva sin tomar: se
    // revierte. 3 y 4: el segundo intento (sin la sesión perdida en su primera lectura).
    const { ejecutor, llamadas } = ejecutorConGanchoRepetido(
      "claseVinculada.findMany",
      async (numero) => {
        if (numero !== 1) return
        expect(
          await resultadoDe(
            borrarClaseDefinitivamente({ claseId: perdido, confirmado: true, ...cbs.callbacks }),
          ),
        ).toBe("ok")
        await crearVinculoDePrueba(nueva, vivo)
      },
    )
    const resultado = await registrarGrabaciones(
      pagina.map((p) => listada(p.recordId, p.meetingId)),
      ejecutor,
    )
    expect(llamadas()).toBe(4)
    const [perdida, viva] = pagina
    if (perdida === undefined || viva === undefined) throw new Error("Precondición: la página")
    const grabacionViva = await leerGrabacionPorRecordId(viva.recordId)
    expect(grabacionViva?.clases.map((c) => c.claseId)).toEqual([vivo, delVivo, nueva].sort())
    const grabacionPerdida = await leerGrabacionPorRecordId(perdida.recordId)
    // En el segundo intento la sesión perdida ya no sale en la primera lectura: no se registra. Si se
    // registrara, solo podría ser como lápida sin referencias.
    if (grabacionPerdida !== null) {
      expect(grabacionPerdida).toMatchObject({ estado: "borrada", clases: [] })
    }
    expect(resultado.registradas).toBe(grabacionPerdida === null ? 1 : 2)
  }, 60_000)
})

describe("ATQ-1E-38 y 39: una grabación que ya existe, y la lápida que no revive", () => {
  it("ATQ-1E-38: una grabación ya repartida a la vinculada; su origen se borra en medio de un segundo registro: el skipDuplicates no la toca (sigue pendiente, en la vinculada) y no cuenta como registrada", async () => {
    const e = await escenario()
    const origen = e.claseId
    const vinculada = await clase(e, "Vinculada que ya la tiene")
    await crearVinculoDePrueba(vinculada, origen)
    const sesion = await crearSesionDePrueba({
      claseId: origen,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const recordId = nuevoRecordId()
    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)])).toEqual({
      registradas: 1,
    })
    await archivarClaseDePrueba(origen)
    const cbs = callbacksDelBorradoQueGuardan()
    const { ejecutor, disparado } = ejecutorConPausa("claseVinculada.findMany", async () => {
      expect(
        await resultadoDe(
          borrarClaseDefinitivamente({ claseId: origen, confirmado: true, ...cbs.callbacks }),
        ),
      ).toBe("ok")
    })
    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)).toEqual({
      registradas: 0,
    })
    expect(disparado()).toBe(true)
    expect(await contarGrabacionesPorRecordId(recordId)).toBe(1)
    expect(await leerGrabacionPorRecordId(recordId)).toMatchObject({
      estado: "pendiente",
      sesionId: null,
      clases: [{ claseId: vinculada }],
    })
  }, 60_000)

  it("ATQ-1E-39: la lápida que nació en medio no revive: el mismo recordID listado bajo una sesión viva de otra clase no gana referencias ni cambia de estado; la ruta 17 la da por inexistente", async () => {
    const { e, origen, sesion, recordId } = await montarOrigenConDosVinculadas("Revivir")
    const cbs = callbacksDelBorradoQueGuardan()
    const { ejecutor } = ejecutorConPausa("claseVinculada.findMany", async () => {
      expect(
        await resultadoDe(
          borrarClaseDefinitivamente({ claseId: origen, confirmado: true, ...cbs.callbacks }),
        ),
      ).toBe("ok")
    })
    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)).toEqual({
      registradas: 1,
    })
    const lapida = await leerGrabacionPorRecordId(recordId)
    expect(lapida).toMatchObject({ estado: "borrada", clases: [] })
    const otra = await clase(e, "Otra con sesión viva")
    const viva = await crearSesionDePrueba({
      claseId: otra,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    for (const meetingId of [sesion.meetingId, viva.meetingId]) {
      expect(await registrarGrabaciones([listada(recordId, meetingId)])).toEqual({ registradas: 0 })
    }
    expect(await contarGrabacionesPorRecordId(recordId)).toBe(1)
    expect(await leerGrabacionPorRecordId(recordId)).toMatchObject({
      id: lapida?.id,
      estado: "borrada",
      sesionId: null,
      clases: [],
    })
    if (lapida === null) throw new Error("Precondición: la lápida")
    const ruta17 = await pedir({
      method: "DELETE",
      url: `${urlGrabacionAdmin(lapida.id)}?confirmar=borrar`,
      token: e.tokenAdmin,
    })
    expect(ruta17.statusCode).toBe(404)
    expect(codigoDe(ruta17)).toBe("GRABACION_NO_ENCONTRADA")
  }, 60_000)
})

describe("ATQ-1E-40: el conteo frente al borrado con la última grabación que nace lápida en medio", () => {
  it("ATQ-1E-40: el conteo dice 0 y 0; la grabación se registra mientras el DELETE de la API borra el origen: lápida, nada a medias, la clase ya no existe y el conteo responde 403", async () => {
    const { e, origen, activa, archivada, sesion, recordId } =
      await montarOrigenConDosVinculadas("Conteo")
    const url = `/api/admin/clases/${origen}/conteo-de-borrado`
    const conteo = await pedir({ method: "GET", url, token: e.tokenAdmin })
    expect(conteo.statusCode, conteo.body).toBe(200)
    expect(conteoDeBorradoRespuestaSchema.parse(conteo.json())).toMatchObject({
      grabacionesQueSeBorran: 0,
      grabacionesQueSeConservan: 0,
    })
    const llamadasAntes = obtenerDoble().llamadas.length
    const { ejecutor, disparado } = ejecutorConPausa("claseVinculada.findMany", async () => {
      const borrado = await pedir({
        method: "DELETE",
        url: `/api/admin/clases/${origen}?confirmar=borrar`,
        token: e.tokenAdmin,
      })
      expect(borrado.statusCode, borrado.body).toBe(204)
    })
    expect(await registrarGrabaciones([listada(recordId, sesion.meetingId)], ejecutor)).toEqual({
      registradas: 1,
    })
    expect(disparado()).toBe(true)
    await comprobarLapidaNacida(e, recordId, activa, llamadasAntes)
    const despues = await pedir({ method: "GET", url, token: e.tokenAdmin })
    expect(despues.statusCode).toBe(403)
    expect(codigoDe(despues)).toBe("SIN_ACCESO_A_LA_CLASE")
    expect(await obtenerDb().claseVinculada.count({ where: { origenId: origen } })).toBe(0)
    for (const id of [activa, archivada]) {
      expect(await obtenerDb().grabacionDeClase.count({ where: { claseId: id } }), id).toBe(0)
    }
  }, 60_000)
})
