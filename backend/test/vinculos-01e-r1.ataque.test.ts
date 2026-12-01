import {
  listaDeGrabacionesDeClaseRespuestaSchema,
  listaDeVinculosRespuestaSchema,
  reproduccionDeGrabacionRespuestaSchema,
  vinculoRespuestaSchema,
} from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { quitarVinculo, registrarGrabaciones, vincularClase } from "../src/adapters/db/index.js"
import { esAppError } from "../src/core/errores.js"
import { borrarUsuariosDePrueba, crearUsuarioDePrueba, firmarTokenDePrueba } from "./ayudas-auth.js"
import { archivarClaseDePrueba } from "./ayudas-clases-archivadas.js"
import {
  borrarMovimientosYClasesDePrueba,
  crearClaseDePrueba,
  inscribirDePrueba,
} from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  borrarGrabacionesDePrueba,
  borrarSalasDePrueba,
  codigoDe,
  construirAppDeGrabaciones,
  crearEscenarioDeEnVivo,
  crearGrabacionDePrueba,
  crearSalaDePrueba,
  crearSesionDePrueba,
  ejecutorConPausa,
  HORA_MS,
  leerGrabacionPorRecordId,
  marcaDeGrabaciones,
  mensajeDe,
  palabrasProhibidasEn,
  pedirEnVivo,
  referenciasDeGrabacion,
  urlGrabaciones,
  urlReproduccion,
  urlVinculo,
  urlVinculos,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"
import {
  urlDelReproductorEnMemoria,
  type ProveedorDeGrabacionesEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// Ataque de ENVIVO-01e, ronda 1 (tester): las rutas 19 a 21 y sus carreras. El orden de id de
// vincularClase con dos PUT cruzados (la decisión 6 del manager: la guarda del sort() no tenía prueba
// propia), las cadenas por los dos lados a la vez, el mismo PUT y el mismo DELETE dos veces a la vez, una
// ráfaga de PUT y DELETE sobre cuatro clases, origenId en sus formas raras, el deudor, DH-39 (a) y la
// lista y la reproducción de 01g2 sobre una clase vinculada. "Bloqueos en las pruebas": la segunda
// operación se da por formada solo cuando formadasDetrasDe la ve esperando la fila que retiene la
// primera (la transacción del adaptador, con su timeout de 5 s; la espera real es de milisegundos).
// Ningún bloqueo de tabla. Ninguna llamada al proveedor real: la app recibe el doble en memoria.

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

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)

const nuevoRecordId = (): string => {
  siguiente += 1
  return `${marca}-${String(siguiente)}`
}

const escenario = (): Promise<EscenarioDeEnVivo> => crearEscenarioDeEnVivo(idsUsuarios, idsClases)

const clase = async (e: EscenarioDeEnVivo, nombre: string): Promise<string> =>
  (await crearClaseDePrueba(idsClases, { maestroId: e.maestro.id, nombre })).id

const vincular = (e: EscenarioDeEnVivo, claseId: string, payload: unknown) =>
  pedir({
    method: "PUT",
    url: urlVinculo(claseId),
    token: e.tokenAdmin,
    payload: payload as Parameters<typeof pedirEnVivo>[1]["payload"],
  })

const quitar = (e: EscenarioDeEnVivo, claseId: string) =>
  pedir({ method: "DELETE", url: urlVinculo(claseId), token: e.tokenAdmin })

const vinculosEntre = async (claseIds: readonly string[]) =>
  obtenerDb().claseVinculada.findMany({
    where: { OR: [{ claseId: { in: [...claseIds] } }, { origenId: { in: [...claseIds] } }] },
    select: { claseId: true, origenId: true, creadoEn: true },
    orderBy: { claseId: "asc" },
  })

// Ninguna clase recibe y a la vez es origen (DH-12: sin cadenas), y ninguna recibe de sí misma.
const sinCadenas = (vinculos: readonly { claseId: string; origenId: string }[]): void => {
  const receptoras = new Set(vinculos.map((v) => v.claseId))
  const origenes = new Set(vinculos.map((v) => v.origenId))
  expect(
    [...receptoras].filter((id) => origenes.has(id)),
    "una clase que recibe y también es origen",
  ).toEqual([])
  expect(vinculos.filter((v) => v.claseId === v.origenId)).toEqual([])
}

const esperar = (ms: number): Promise<void> => new Promise((resolver) => setTimeout(resolver, ms))

const esperarFormada = async (pid: number, terminada: () => boolean): Promise<void> => {
  const limite = Date.now() + 4_000
  while (Date.now() < limite) {
    if (terminada()) return
    if ((await formadasDetrasDe(pid)) >= 1) {
      await esperar(100)
      return
    }
    await esperar(25)
  }
  throw new Error("Precondición: la segunda operación no se formó detrás de la fila en 4 s")
}

const seguir = <T>(promesa: Promise<T>): { promesa: Promise<T>; terminada: () => boolean } => {
  let terminada = false
  promesa.then(
    () => (terminada = true),
    () => (terminada = true),
  )
  return { promesa, terminada: () => terminada }
}

// El código del AppError o "ok"; un error que no es AppError (40P01, P2034) sale como texto para que
// la aserción lo muestre.
const resultadoDe = async (promesa: Promise<unknown>): Promise<string> => {
  try {
    await promesa
    return "ok"
  } catch (error) {
    if (esAppError(error)) return error.codigo
    return `no-AppError: ${error instanceof Error ? error.message.slice(0, 300) : String(error)}`
  }
}

const dosClasesOrdenadas = async (
  e: EscenarioDeEnVivo,
  prefijo: string,
): Promise<{ menor: string; mayor: string }> => {
  const a = await clase(e, `${prefijo} A`)
  const b = await clase(e, `${prefijo} B`)
  return a < b ? { menor: a, mayor: b } : { menor: b, mayor: a }
}

describe("ATQ-1E-01 y 02: dos PUT cruzados a la vez (A→B y B→A), el orden de id de vincularClase", () => {
  // El PUT pausado toma su primera clase (el primer bloquearClase) y, con la fila retenida, se lanza el
  // PUT contrario por la API. Con el sort(), los dos piden primero la clase de menor id: el segundo se
  // forma detrás y, al recibirla, ve el vínculo confirmado (409 VINCULO_EN_CADENA). Sin el sort(), el
  // segundo toma su propia clase y espera la otra: ciclo, 40P01.
  const cruzados = async (pausadoRecibe: "menor" | "mayor") => {
    const e = await escenario()
    const { menor, mayor } = await dosClasesOrdenadas(e, `Cruzado ${pausadoRecibe}`)
    const recibe = pausadoRecibe === "menor" ? menor : mayor
    const origen = pausadoRecibe === "menor" ? mayor : menor
    let contrario: ReturnType<typeof seguir<LightMyRequestResponse>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("clase.updateMany", async (pid) => {
      contrario = seguir(vincular(e, origen, { origenId: recibe }))
      await esperarFormada(pid, contrario.terminada)
      expect(contrario.terminada(), "El PUT contrario esperó la fila de la primera clase").toBe(
        false,
      )
    })
    const pausado = await resultadoDe(
      vincularClase({ claseId: recibe, origenId: origen }, ejecutor),
    )
    expect(disparado()).toBe(true)
    if (contrario === undefined) throw new Error("Precondición: el PUT contrario se lanzó")
    const respuesta = await contrario.promesa
    expect(pausado, "el PUT pausado").toBe("ok")
    expect(respuesta.statusCode, respuesta.body).toBe(409)
    expect(codigoDe(respuesta)).toBe("VINCULO_EN_CADENA")
    expect(mensajeDe(respuesta)).toBe(
      "Esa clase ya recibe de otra clase: no puede ser clase de origen.",
    )
    const vinculos = await vinculosEntre([menor, mayor])
    expect(vinculos.map((v) => [v.claseId, v.origenId])).toEqual([[recibe, origen]])
    sinCadenas(vinculos)
  }

  it("ATQ-1E-01: el PUT pausado recibe en la clase de menor id: 200 y el contrario 409 VINCULO_EN_CADENA, sin 40P01", async () => {
    await cruzados("menor")
  }, 30_000)

  it("ATQ-1E-02: el PUT pausado recibe en la clase de mayor id: 200 y el contrario 409 VINCULO_EN_CADENA, sin 40P01", async () => {
    await cruzados("mayor")
  }, 30_000)
})

describe("ATQ-1E-03 y 04: cadenas por los dos lados a la vez", () => {
  // Uno de los dos PUT se pausa con su primera clase tomada; el otro va por la API. Si comparten esa
  // primera clase, el segundo se forma detrás; si no, termina antes (y el pausado lo ve al tomar la
  // compartida). En los dos casos: uno 200, el otro 409 VINCULO_EN_CADENA y ninguna cadena.
  const carrera = async (
    e: EscenarioDeEnVivo,
    pausado: { recibe: string; origen: string },
    otro: { recibe: string; origen: string },
    clases: readonly string[],
  ) => {
    let porApi: ReturnType<typeof seguir<LightMyRequestResponse>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("clase.updateMany", async (pid) => {
      porApi = seguir(vincular(e, otro.recibe, { origenId: otro.origen }))
      await esperarFormada(pid, porApi.terminada)
    })
    const delPausado = await resultadoDe(
      vincularClase({ claseId: pausado.recibe, origenId: pausado.origen }, ejecutor),
    )
    expect(disparado()).toBe(true)
    if (porApi === undefined) throw new Error("Precondición: el PUT por la API se lanzó")
    const respuesta = await porApi.promesa
    if (respuesta.statusCode !== 200) expect(respuesta.statusCode, respuesta.body).toBe(409)
    const delOtro = respuesta.statusCode === 200 ? "ok" : codigoDe(respuesta)
    expect([delPausado, delOtro].sort(), respuesta.body).toEqual(["VINCULO_EN_CADENA", "ok"].sort())
    const vinculos = await vinculosEntre(clases)
    expect(vinculos).toHaveLength(1)
    sinCadenas(vinculos)
  }

  for (const cual of ["primero", "segundo"] as const) {
    it(`ATQ-1E-03 (${cual} pausado): A→B y B→C a la vez dan un 200 y un 409 VINCULO_EN_CADENA, sin cadena`, async () => {
      const e = await escenario()
      const a = await clase(e, "Cadena A")
      const b = await clase(e, "Cadena B")
      const c = await clase(e, "Cadena C")
      const ab = { recibe: a, origen: b }
      const bc = { recibe: b, origen: c }
      await carrera(e, cual === "primero" ? ab : bc, cual === "primero" ? bc : ab, [a, b, c])
    }, 30_000)

    it(`ATQ-1E-04 (${cual} pausado): A→B y C→A a la vez dan un 200 y un 409 VINCULO_EN_CADENA, sin cadena`, async () => {
      const e = await escenario()
      const a = await clase(e, "Cadena2 A")
      const b = await clase(e, "Cadena2 B")
      const c = await clase(e, "Cadena2 C")
      const ab = { recibe: a, origen: b }
      const ca = { recibe: c, origen: a }
      await carrera(e, cual === "primero" ? ab : ca, cual === "primero" ? ca : ab, [a, b, c])
    }, 30_000)
  }
})

describe("ATQ-1E-05 y 06: el mismo PUT y el mismo DELETE dos veces a la vez", () => {
  it("ATQ-1E-05: el mismo PUT dos veces a la vez: los dos 200, un solo vínculo, el mismo creadoEn y una referencia por grabación", async () => {
    const e = await escenario()
    const origen = await clase(e, "Origen del doble PUT")
    const recibe = await clase(e, "Recibe del doble PUT")
    const g = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [origen] })
    let segundo: ReturnType<typeof seguir<LightMyRequestResponse>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("claseVinculada.upsert", async (pid) => {
      segundo = seguir(vincular(e, recibe, { origenId: origen }))
      await esperarFormada(pid, segundo.terminada)
      expect(segundo.terminada(), "El segundo PUT esperó la clase que recibe").toBe(false)
    })
    const primero = await vincularClase({ claseId: recibe, origenId: origen }, ejecutor)
    expect(disparado()).toBe(true)
    if (segundo === undefined) throw new Error("Precondición: el segundo PUT se lanzó")
    const respuesta = await segundo.promesa
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const { vinculo } = vinculoRespuestaSchema.parse(respuesta.json())
    expect(vinculo.creadoEn).toBe(primero.creadoEn.toISOString())
    expect(await vinculosEntre([recibe])).toHaveLength(1)
    expect(await referenciasDeGrabacion(g.id)).toEqual([origen, recibe].sort())
  }, 30_000)

  it("ATQ-1E-06: quitar dos veces a la vez: 204 y 404 VINCULO_NO_ENCONTRADO (VC-02); lo recibido se conserva", async () => {
    const e = await escenario()
    const origen = await clase(e, "Origen del doble DELETE")
    const recibe = await clase(e, "Recibe del doble DELETE")
    const g = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [origen] })
    expect((await vincular(e, recibe, { origenId: origen })).statusCode).toBe(200)
    let segundo: ReturnType<typeof seguir<LightMyRequestResponse>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("claseVinculada.deleteMany", async (pid) => {
      segundo = seguir(quitar(e, recibe))
      await esperarFormada(pid, segundo.terminada)
      expect(segundo.terminada(), "El segundo DELETE esperó la clase que recibe").toBe(false)
    })
    expect(await resultadoDe(quitarVinculo(recibe, ejecutor))).toBe("ok")
    expect(disparado()).toBe(true)
    if (segundo === undefined) throw new Error("Precondición: el segundo DELETE se lanzó")
    const respuesta = await segundo.promesa
    expect(respuesta.statusCode, respuesta.body).toBe(404)
    expect(codigoDe(respuesta)).toBe("VINCULO_NO_ENCONTRADO")
    expect(mensajeDe(respuesta)).toBe("Esta clase no recibe de ninguna clase de origen.")
    expect(await referenciasDeGrabacion(g.id)).toEqual([origen, recibe].sort())
  }, 30_000)
})

describe("ATQ-1E-07: una ráfaga de PUT y DELETE a la vez sobre cuatro clases", () => {
  it("ATQ-1E-07: diez rondas de ocho operaciones simultáneas: nunca 500, solo los códigos del contrato, y nunca una cadena", async () => {
    const e = await escenario()
    const clases: string[] = []
    for (let i = 0; i < 4; i += 1) clases.push(await clase(e, `Ráfaga ${String(i)}`))
    // Un generador fijo (mulberry32) para que la ráfaga se repita igual en cada corrida.
    let semilla = 20261201
    const azar = (n: number): number => {
      semilla = (semilla + 0x6d2b79f5) | 0
      let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n)
    }
    const permitidas = new Set([
      "200",
      "204",
      "404 VINCULO_NO_ENCONTRADO",
      "409 VINCULO_EN_CADENA",
      "409 VINCULO_A_SI_MISMA",
    ])
    const vistas: string[] = []
    for (let ronda = 0; ronda < 10; ronda += 1) {
      const operaciones: Promise<LightMyRequestResponse>[] = []
      for (let k = 0; k < 8; k += 1) {
        const recibe = clases[azar(4)] ?? ""
        if (azar(4) === 0) {
          operaciones.push(quitar(e, recibe))
          continue
        }
        const origen = clases[azar(4)] ?? ""
        operaciones.push(vincular(e, recibe, { origenId: origen }))
      }
      for (const respuesta of await Promise.all(operaciones)) {
        const clave =
          respuesta.statusCode === 200 || respuesta.statusCode === 204
            ? String(respuesta.statusCode)
            : `${String(respuesta.statusCode)} ${codigoDe(respuesta)}`
        vistas.push(clave)
        expect(permitidas.has(clave), `ronda ${String(ronda)}: ${respuesta.body}`).toBe(true)
      }
      sinCadenas(await vinculosEntre(clases))
    }
    expect(vistas).toHaveLength(80)
    const resumen = JSON.stringify(
      Object.fromEntries(
        [...new Set(vistas)].map((v) => [v, vistas.filter((w) => w === v).length]),
      ),
    )
    expect(
      vistas.filter((v) => v === "200").length,
      `la ráfaga sí vinculó: ${resumen}`,
    ).toBeGreaterThan(5)
    expect(vistas.filter((v) => v === "409 VINCULO_EN_CADENA").length, resumen).toBeGreaterThan(0)
  }, 120_000)
})

describe("ATQ-1E-08: origenId y el cuerpo en sus formas raras", () => {
  it("ATQ-1E-08: :claseId en mayúsculas con el mismo origenId da VC-01; el id de una sala, 404 CLASE_DE_ORIGEN_NO_ENCONTRADA; con espacios, null, número o arreglo, 400; un claseId de más en el cuerpo no cambia la clase", async () => {
    const e = await escenario()
    const recibe = await clase(e, "Formas raras")
    const otra = await clase(e, "Otra del cuerpo")
    const origen = await clase(e, "Origen del cuerpo")

    const mismaEnRuta = await vincular(e, recibe.toUpperCase(), { origenId: recibe })
    expect(mismaEnRuta.statusCode, mismaEnRuta.body).toBe(409)
    expect(codigoDe(mismaEnRuta)).toBe("VINCULO_A_SI_MISMA")
    expect(mensajeDe(mismaEnRuta)).toBe(
      "Una clase no puede recibir de sí misma. Elige otra clase de origen.",
    )

    const sala = await crearSalaDePrueba(idsSalas, { creadoPor: e.maestro.id })
    const deSala = await vincular(e, recibe, { origenId: sala.id })
    expect(deSala.statusCode, deSala.body).toBe(404)
    expect(codigoDe(deSala)).toBe("CLASE_DE_ORIGEN_NO_ENCONTRADA")
    expect(deSala.body).not.toContain(sala.id)

    for (const malo of [` ${origen}`, `${origen} `, null, 7, [origen], { id: origen }, ""]) {
      const respuesta = await vincular(e, recibe, { origenId: malo })
      expect(respuesta.statusCode, JSON.stringify(malo)).toBe(400)
      expect(codigoDe(respuesta)).toBe("VALIDACION")
      expect(mensajeDe(respuesta)).toBe("origenId: no es válido")
    }
    expect(await vinculosEntre([recibe])).toEqual([])

    const conDeMas = await vincular(e, recibe, {
      origenId: origen,
      claseId: otra,
      estadoPago: "deudor",
    })
    expect(conDeMas.statusCode, conDeMas.body).toBe(200)
    expect(vinculoRespuestaSchema.parse(conDeMas.json()).vinculo.clase.id).toBe(recibe)
    expect(await vinculosEntre([otra])).toEqual([])
    expect((await vinculosEntre([recibe])).map((v) => [v.claseId, v.origenId])).toEqual([
      [recibe, origen],
    ])
    expect(palabrasProhibidasEn(conDeMas)).toEqual([])
  })

  // Otros archivos de la corrida escriben vínculos a la vez: la página no se compara byte a byte, sino
  // que se comprueba que el cursor en mayúsculas pagine después de él, como el de minúsculas.
  it("ATQ-1E-08 (b): el cursor de la lista 19 en mayúsculas pagina igual que en minúsculas; HEAD responde 200 sin cuerpo", async () => {
    const e = await escenario()
    const origen = await clase(e, "Origen de la lista")
    for (let i = 0; i < 3; i += 1) {
      expect(
        (await vincular(e, await clase(e, `Lista ${String(i)}`), { origenId: origen })).statusCode,
      ).toBe(200)
    }
    const primera = await pedir({
      method: "GET",
      url: `${urlVinculos}?limite=1`,
      token: e.tokenAdmin,
    })
    const cursor = listaDeVinculosRespuestaSchema.parse(primera.json()).siguienteCursor
    if (cursor === null) throw new Error("Precondición: hay más de un vínculo")
    const minusculas = await pedir({
      method: "GET",
      url: `${urlVinculos}?limite=2&cursor=${cursor}`,
      token: e.tokenAdmin,
    })
    const mayusculas = await pedir({
      method: "GET",
      url: `${urlVinculos}?limite=2&cursor=${cursor.toUpperCase()}`,
      token: e.tokenAdmin,
    })
    expect(minusculas.statusCode, minusculas.body).toBe(200)
    expect(mayusculas.statusCode, mayusculas.body).toBe(200)
    for (const respuesta of [minusculas, mayusculas]) {
      const pagina = listaDeVinculosRespuestaSchema.parse(respuesta.json())
      expect(pagina.vinculos.length).toBeGreaterThan(0)
      expect(pagina.vinculos.length).toBeLessThanOrEqual(2)
      expect(pagina.vinculos.every((v) => v.clase.id > cursor)).toBe(true)
    }
    const head = await pedir({ method: "HEAD", url: urlVinculos, token: e.tokenAdmin })
    expect(head.statusCode).toBe(200)
    expect(head.body).toBe("")
  })
})

describe("ATQ-1E-09: un alumno deudor sin restricción", () => {
  it("ATQ-1E-09: el alumno deudor (sin acceso restringido) recibe 403 ROL_NO_PERMITIDO en las rutas 19, 20 y 21, sin escribir y sin su estado de pago", async () => {
    const e = await escenario()
    const deudor = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Alumno Deudor" })
    await obtenerDb().usuario.update({
      where: { id: deudor.id },
      data: { estadoPago: "deudor" },
      select: { id: true },
    })
    await inscribirDePrueba(e.claseId, deudor.id)
    const token = await firmarTokenDePrueba({ usuarioId: deudor.id })
    const origen = await clase(e, "Origen del deudor")
    const respuestas = [
      await pedir({ method: "GET", url: urlVinculos, token }),
      await pedir({
        method: "PUT",
        url: urlVinculo(e.claseId),
        token,
        payload: { origenId: origen },
      }),
      await pedir({ method: "DELETE", url: urlVinculo(e.claseId), token }),
    ]
    for (const respuesta of respuestas) {
      expect(respuesta.statusCode, respuesta.body).toBe(403)
      expect(codigoDe(respuesta)).toBe("ROL_NO_PERMITIDO")
      expect(palabrasProhibidasEn(respuesta)).toEqual([])
      expect(respuesta.body).not.toMatch(/deudor|al_corriente/u)
    }
    expect(await vinculosEntre([e.claseId])).toEqual([])
  })
})

describe("ATQ-1E-10: DH-39 (a), lo que recibe una clase al vincularse", () => {
  it("ATQ-1E-10: C→A recibe lo grabado en A y lo que A recibió de B por un vínculo ya quitado, nunca una lápida; lo que B registra después no llega ni a A ni a C", async () => {
    const e = await escenario()
    const b = await clase(e, "Historia B")
    const a = await clase(e, "Historia A")
    const c = await clase(e, "Historia C")
    const deB = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [b] })
    expect((await vincular(e, a, { origenId: b })).statusCode).toBe(200)
    expect((await quitar(e, a)).statusCode).toBe(204)
    const deA = await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [a] })
    const lapida = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      estado: "borrada",
      claseIds: [a],
    })
    expect((await vincular(e, c, { origenId: a })).statusCode).toBe(200)
    expect(await referenciasDeGrabacion(deB.id)).toEqual([a, b, c].sort())
    expect(await referenciasDeGrabacion(deA.id)).toEqual([a, c].sort())
    expect(await referenciasDeGrabacion(lapida.id)).toEqual([a])

    const sesionDeB = await crearSesionDePrueba({
      claseId: b,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const nueva = nuevoRecordId()
    const inicio = new Date(Date.now() - HORA_MS)
    await registrarGrabaciones([
      {
        recordId: nueva,
        meetingId: sesionDeB.meetingId,
        inicio,
        fin: new Date(inicio.getTime() + 60_000),
      },
    ])
    expect((await leerGrabacionPorRecordId(nueva))?.clases).toEqual([{ claseId: b }])
  })
})

describe("ATQ-1E-11: 01g2 sobre una clase vinculada (rutas 13 y 14)", () => {
  it("ATQ-1E-11: el alumno de la vinculada lista la grabación del origen y la reproduce; tras quitar el vínculo la sigue viendo; una lápida del origen nunca aparece", async () => {
    const e = await escenario()
    const recibe = e.claseId
    const origen = await clase(e, "Origen que graba")
    const recordId = nuevoRecordId()
    const g = await crearGrabacionDePrueba({
      recordId,
      titulo: "Repaso del origen",
      claseIds: [origen],
    })
    const lapida = await crearGrabacionDePrueba({
      recordId: nuevoRecordId(),
      estado: "borrada",
      claseIds: [origen],
    })
    expect((await vincular(e, recibe, { origenId: origen })).statusCode).toBe(200)
    obtenerDoble().reproductores.set(recordId, urlDelReproductorEnMemoria(recordId))

    for (const momento of ["vinculada", "tras quitar"] as const) {
      if (momento === "tras quitar") expect((await quitar(e, recibe)).statusCode).toBe(204)
      const lista = await pedir({
        method: "GET",
        url: urlGrabaciones(recibe),
        token: e.tokenAlumno,
      })
      expect(lista.statusCode, lista.body).toBe(200)
      const ids = listaDeGrabacionesDeClaseRespuestaSchema
        .parse(lista.json())
        .grabaciones.map((x) => x.id)
      expect(ids, momento).toEqual([g.id])
      expect(palabrasProhibidasEn(lista)).toEqual([])
      const reproduccion = await pedir({
        method: "POST",
        url: urlReproduccion(recibe, g.id),
        token: e.tokenAlumno,
      })
      expect(reproduccion.statusCode, reproduccion.body).toBe(200)
      expect(reproduccionDeGrabacionRespuestaSchema.parse(reproduccion.json())).toEqual({
        reproduccion: { tipo: "reproductor", url: urlDelReproductorEnMemoria(recordId) },
      })
      const deLaLapida = await pedir({
        method: "POST",
        url: urlReproduccion(recibe, lapida.id),
        token: e.tokenAlumno,
      })
      expect(deLaLapida.statusCode).toBe(404)
      expect(codigoDe(deLaLapida)).toBe("GRABACION_NO_ENCONTRADA")
    }
  })
})

describe("ATQ-1E-12: vincular con un origen que se archiva mientras el PUT espera", () => {
  it("ATQ-1E-12: el PUT retiene la que recibe; el origen se archiva antes de que el PUT lo tome: 409 CLASE_DE_ORIGEN_ARCHIVADA, sin escribir nada", async () => {
    const e = await escenario()
    const { menor, mayor } = await dosClasesOrdenadas(e, "Archivo en medio")
    // El PUT toma primero la de menor id: esa es la que recibe, y el origen (mayor) todavía no está
    // tomado cuando se archiva.
    const recibe = menor
    const origen = mayor
    await crearGrabacionDePrueba({ recordId: nuevoRecordId(), claseIds: [origen] })
    const { ejecutor, disparado } = ejecutorConPausa("clase.updateMany", async () => {
      await archivarClaseDePrueba(origen)
    })
    expect(await resultadoDe(vincularClase({ claseId: recibe, origenId: origen }, ejecutor))).toBe(
      "CLASE_DE_ORIGEN_ARCHIVADA",
    )
    expect(disparado()).toBe(true)
    expect(await vinculosEntre([recibe])).toEqual([])
    expect(await obtenerDb().grabacionDeClase.count({ where: { claseId: recibe } })).toBe(0)
  }, 30_000)
})
