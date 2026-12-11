import { randomUUID } from "node:crypto"

import { salaRespuestaSchema } from "@campus/shared"
import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { borrarUsuariosDePrueba, correoDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba, crearClaseDePrueba } from "./ayudas-clases.js"
import {
  borrarSalasDePrueba,
  codigoDe,
  conSalaQueSeRevierte,
  construirAppDeEnVivo,
  crearEscenarioDeSalas,
  crearSalaDePrueba,
  leerInvitacionesDb,
  leerSesionDb,
  mensajeDe,
  pedirEnVivo,
  salaValida,
  urlSalaAdmin,
  urlSalasAdmin,
  type EscenarioDeSalas,
} from "./ayudas-envivo.js"

// N-58, ronda 1 del tester. Ninguna prueba de este archivo confirma una sala que invite a la
// administración: cuando ese dato hace falta, vive en conSalaQueSeRevierte. Los casos que esperan un
// rechazo comprueban, además del error, que no quedó nada escrito.

let app: FastifyInstance | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const idsSalas: string[] = []

beforeAll(async () => {
  app = (await construirAppDeEnVivo()).app
})

afterAll(async () => {
  await borrarSalasDePrueba(idsSalas)
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return pedirEnVivo(app, opciones)
}

const TEXTO_INVITADOS = "Hay una clase o una persona que ya no se puede invitar."

const idDelAdmin = async (): Promise<string> => {
  const admin = await obtenerDb().usuario.findFirst({
    where: { rol: "admin" },
    select: { id: true },
  })
  if (admin === null) throw new Error("Precondición: la base desechable tiene el admin")
  return admin.id
}

const cuentas = async (cantidad: number, rol: "estudiante" | "maestro" = "estudiante") => {
  const ids = Array.from({ length: cantidad }, () => randomUUID())
  await obtenerDb().usuario.createMany({
    data: ids.map((id, indice) => ({
      id,
      email: correoDePrueba("n58-r1"),
      hashContrasena: "sin-uso-en-esta-prueba",
      nombre: `N58 ${String(indice)}`,
      nombreBusqueda: `n58 ${String(indice)}`,
      rol,
    })),
  })
  idsUsuarios.push(...ids)
  return ids
}

const salasConTitulo = (titulo: string): Promise<number> =>
  obtenerDb().sesionEnVivo.count({ where: { titulo } })

// Toda invitación confirmada de una sala (sin clase) a una cuenta que no es alumno ni maestro: lo que
// hace responder 500 a la lista de salas (comoRolDeInvitado).
const invitacionesImposiblesConfirmadas = async (): Promise<number> => {
  const filas = await obtenerDb().$queryRaw<{ total: number }[]>`
    SELECT count(*)::int AS total
    FROM invitaciones_de_sala v
    JOIN sesiones_en_vivo s ON s.id = v.sesion_id
    JOIN usuarios u ON u.id = v.usuario_id
    WHERE s.clase_id IS NULL AND u.rol::text NOT IN ('estudiante', 'maestro')`
  const [fila] = filas
  if (fila === undefined) throw new Error("El conteo no devolvió fila")
  return fila.total
}

const dormir = (ms: number) => new Promise<void>((resolver) => setTimeout(resolver, ms))

describe("ATQ-N58-01: la guarda de crearSalaDePrueba no se esquiva", () => {
  it("ATQ-N58-01a: la administración sola, repetida, al final de 20 cuentas reales o junto con clases invitadas ⇒ rechazo N-58, sin sala, sin registro y sin invitación", async () => {
    const adminId = await idDelAdmin()
    const [maestra] = await cuentas(1, "maestro")
    if (maestra === undefined) throw new Error("Precondición: la maestra")
    const veinte = await cuentas(20)
    const clase = await crearClaseDePrueba(idsClases, { maestroId: maestra })
    const variantes: { nombre: string; claseIds?: string[]; usuarioIds: string[] }[] = [
      { nombre: "sola", usuarioIds: [adminId] },
      { nombre: "repetida", usuarioIds: [adminId, adminId] },
      { nombre: "al final de 20", usuarioIds: [...veinte, adminId] },
      { nombre: "al inicio de 20", usuarioIds: [adminId, ...veinte] },
      { nombre: "con una clase", claseIds: [clase.id], usuarioIds: [veinte[0] ?? "", adminId] },
    ]
    const antes = idsSalas.length
    for (const variante of variantes) {
      const titulo = `ATQ-N58-01a ${variante.nombre} ${randomUUID()}`
      await expect(
        crearSalaDePrueba(idsSalas, {
          creadoPor: adminId,
          titulo,
          claseIds: variante.claseIds ?? [],
          usuarioIds: variante.usuarioIds,
        }),
        variante.nombre,
      ).rejects.toThrow(/N-58/)
      expect(await salasConTitulo(titulo), variante.nombre).toBe(0)
    }
    expect(idsSalas.length).toBe(antes)
    expect(await obtenerDb().invitacionDeSala.count({ where: { usuarioId: adminId } })).toBe(0)
  })

  it("ATQ-N58-01b: el id de la administración en otra forma que PostgreSQL acepta (mayúsculas, sin guiones, entre llaves) no confirma ninguna sala que la invite", async () => {
    const adminId = await idDelAdmin()
    const formas = {
      mayusculas: adminId.toUpperCase(),
      sinGuiones: adminId.replaceAll("-", ""),
      entreLlaves: `{${adminId}}`,
    }
    const antes = idsSalas.length
    for (const [nombre, forma] of Object.entries(formas)) {
      const titulo = `ATQ-N58-01b ${nombre} ${randomUUID()}`
      await expect(
        crearSalaDePrueba(idsSalas, { creadoPor: adminId, titulo, usuarioIds: [forma] }),
        nombre,
      ).rejects.toThrow()
      expect(await salasConTitulo(titulo), nombre).toBe(0)
    }
    expect(idsSalas.length).toBe(antes)
    expect(await obtenerDb().invitacionDeSala.count({ where: { usuarioId: adminId } })).toBe(0)
  })

  it("ATQ-N58-01c: control: sin la administración, la misma ayuda sí confirma y registra la sala", async () => {
    const adminId = await idDelAdmin()
    const [alumno] = await cuentas(1)
    if (alumno === undefined) throw new Error("Precondición: el alumno")
    const titulo = `ATQ-N58-01c ${randomUUID()}`
    const antes = idsSalas.length
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      titulo,
      usuarioIds: [alumno],
    })
    expect(idsSalas.length).toBe(antes + 1)
    expect(await leerInvitacionesDb(sala.id)).toEqual([{ claseId: null, usuarioId: alumno }])
  })
})

describe("ATQ-N58-02: conSalaQueSeRevierte nunca confirma", () => {
  it("ATQ-N58-02a: un leer que devuelve undefined resuelve undefined y no deja la sala ni la invitación de la administración", async () => {
    const adminId = await idDelAdmin()
    const titulo = `ATQ-N58-02a ${randomUUID()}`
    let visto: string | undefined
    const resultado = await conSalaQueSeRevierte(
      { creadoPor: adminId, titulo, usuarioIds: [adminId] },
      async (tx, sala) => {
        visto = sala.id
        expect(await tx.invitacionDeSala.count({ where: { sesionId: sala.id } })).toBe(1)
        return undefined
      },
    )
    expect(resultado).toBeUndefined()
    expect(visto).toMatch(/^[0-9a-f-]{36}$/)
    expect(await salasConTitulo(titulo)).toBe(0)
    expect(await obtenerDb().invitacionDeSala.count({ where: { usuarioId: adminId } })).toBe(0)
  })

  it("ATQ-N58-02b: un error de leer que imita a la reversión (mismo mensaje y un valor) se propaga tal cual: el catch solo traga su propia clase", async () => {
    const adminId = await idDelAdmin()
    const titulo = `ATQ-N58-02b ${randomUUID()}`
    class Imitacion extends Error {
      constructor(readonly valor: string) {
        super("revertir (N-58)")
      }
    }
    const imitacion = new Imitacion("no soy la reversión")
    await expect(
      conSalaQueSeRevierte({ creadoPor: adminId, titulo, usuarioIds: [adminId] }, () =>
        Promise.reject(imitacion),
      ),
    ).rejects.toBe(imitacion)
    expect(await salasConTitulo(titulo)).toBe(0)
  })

  it("ATQ-N58-02c: un leer que lanza algo que no es un Error (undefined, una cadena) se propaga y no deja la sala", async () => {
    const adminId = await idDelAdmin()
    for (const lanzado of [undefined, "cadena"]) {
      const titulo = `ATQ-N58-02c ${String(lanzado)} ${randomUUID()}`
      let resolvio = false
      let atrapado: unknown = Symbol("sin atrapar")
      try {
        await conSalaQueSeRevierte({ creadoPor: adminId, titulo, usuarioIds: [adminId] }, () => {
          throw lanzado
        })
        resolvio = true
      } catch (error) {
        atrapado = error
      }
      expect(resolvio, String(lanzado)).toBe(false)
      expect(atrapado, String(lanzado)).toBe(lanzado)
      expect(await salasConTitulo(titulo), String(lanzado)).toBe(0)
    }
  })

  it("ATQ-N58-02d: anidadas: la interna devuelve su valor a la externa, la externa el suyo, y ninguna sala queda", async () => {
    const adminId = await idDelAdmin()
    const tituloExterna = `ATQ-N58-02d externa ${randomUUID()}`
    const tituloInterna = `ATQ-N58-02d interna ${randomUUID()}`
    const resultado = await conSalaQueSeRevierte(
      { creadoPor: adminId, titulo: tituloExterna, usuarioIds: [adminId] },
      async (_tx, externa) => {
        const interna = await conSalaQueSeRevierte(
          { creadoPor: adminId, titulo: tituloInterna, usuarioIds: [adminId] },
          (_txInterna, sala) => Promise.resolve({ interna: sala.id }),
        )
        return { externa: externa.id, ...interna }
      },
    )
    expect(resultado.externa).not.toBe(resultado.interna)
    expect(resultado.interna).toMatch(/^[0-9a-f-]{36}$/)
    expect(await salasConTitulo(tituloExterna)).toBe(0)
    expect(await salasConTitulo(tituloInterna)).toBe(0)
  })

  it("ATQ-N58-02e: anidadas: el error del leer interno sale por la externa sin confundirse con ninguna reversión, y ninguna sala queda", async () => {
    const adminId = await idDelAdmin()
    const tituloExterna = `ATQ-N58-02e externa ${randomUUID()}`
    const tituloInterna = `ATQ-N58-02e interna ${randomUUID()}`
    const delInterno = new Error("del leer interno")
    await expect(
      conSalaQueSeRevierte(
        { creadoPor: adminId, titulo: tituloExterna, usuarioIds: [adminId] },
        async () =>
          conSalaQueSeRevierte(
            { creadoPor: adminId, titulo: tituloInterna, usuarioIds: [adminId] },
            () => Promise.reject(delInterno),
          ),
      ),
    ).rejects.toBe(delInterno)
    expect(await salasConTitulo(tituloExterna)).toBe(0)
    expect(await salasConTitulo(tituloInterna)).toBe(0)
  })

  it("ATQ-N58-02f: tres a la vez devuelven cada una su propio valor y ninguna sala queda", async () => {
    const adminId = await idDelAdmin()
    const titulos = [1, 2, 3].map((n) => `ATQ-N58-02f ${String(n)} ${randomUUID()}`)
    const resultados = await Promise.all(
      titulos.map((titulo) =>
        conSalaQueSeRevierte(
          { creadoPor: adminId, titulo, usuarioIds: [adminId] },
          async (tx, sala) => {
            const fila = await tx.sesionEnVivo.findUnique({
              where: { id: sala.id },
              select: { titulo: true },
            })
            return fila?.titulo
          },
        ),
      ),
    )
    expect(resultados).toEqual(titulos)
    for (const titulo of titulos) expect(await salasConTitulo(titulo)).toBe(0)
  })

  it(
    "ATQ-N58-02g: un leer que pasa el timeout de 10 s y luego usa la transacción falla y no deja la sala",
    { timeout: 30_000 },
    async () => {
      const adminId = await idDelAdmin()
      const [alumno] = await cuentas(1)
      if (alumno === undefined) throw new Error("Precondición: el alumno")
      const titulo = `ATQ-N58-02g ${randomUUID()}`
      await expect(
        conSalaQueSeRevierte(
          { creadoPor: adminId, titulo, usuarioIds: [alumno] },
          async (tx, sala) => {
            await dormir(10_500)
            return tx.sesionEnVivo.count({ where: { id: sala.id } })
          },
        ),
      ).rejects.toThrow()
      expect(await salasConTitulo(titulo)).toBe(0)
      expect(await obtenerDb().invitacionDeSala.count({ where: { usuarioId: alumno } })).toBe(0)
    },
  )

  it(
    "ATQ-N58-02h: un leer que pasa el timeout sin tocar la transacción no confirma la sala",
    { timeout: 30_000 },
    async () => {
      const adminId = await idDelAdmin()
      const [alumno] = await cuentas(1)
      if (alumno === undefined) throw new Error("Precondición: el alumno")
      const titulo = `ATQ-N58-02h ${randomUUID()}`
      // O-01 del reporte: hoy resuelve "tarde" sin avisar que la transacción venció; aquí solo se fija
      // lo que N-58 necesita, que nada quede confirmado.
      await conSalaQueSeRevierte({ creadoPor: adminId, titulo, usuarioIds: [alumno] }, async () => {
        await dormir(10_500)
        return "tarde"
      }).catch(() => "rechazo")
      expect(await salasConTitulo(titulo)).toBe(0)
      expect(await obtenerDb().invitacionDeSala.count({ where: { usuarioId: alumno } })).toBe(0)
    },
  )

  it("ATQ-N58-02i: con la administración invitada, un leer que lanza propaga su error y no deja la sala ni la invitación", async () => {
    const adminId = await idDelAdmin()
    const [alumno] = await cuentas(1)
    if (alumno === undefined) throw new Error("Precondición: el alumno")
    const titulo = `ATQ-N58-02i ${randomUUID()}`
    await expect(
      conSalaQueSeRevierte({ creadoPor: adminId, titulo, usuarioIds: [alumno, adminId] }, () =>
        Promise.reject(new Error("otro")),
      ),
    ).rejects.toThrow("otro")
    expect(await salasConTitulo(titulo)).toBe(0)
    expect(await obtenerDb().invitacionDeSala.count({ where: { usuarioId: adminId } })).toBe(0)
  })
})

describe("ATQ-N58-03: N58-01 cae solo por la administración", () => {
  const editar = (e: EscenarioDeSalas, salaId: string, cuerpo: object) =>
    pedir({ method: "PUT", url: urlSalaAdmin(salaId), token: e.tokenAdmin, payload: cuerpo })

  const crearPorLaApi = async (e: EscenarioDeSalas) => {
    const respuesta = await pedir({
      method: "POST",
      url: urlSalasAdmin,
      token: e.tokenAdmin,
      payload: salaValida({ claseIds: [e.claseId] }),
    })
    expect(respuesta.statusCode, respuesta.body).toBe(201)
    const { sala } = salaRespuestaSchema.parse(respuesta.json())
    idsSalas.push(sala.id)
    return sala
  }

  it("ATQ-N58-03a: control: los dos cuerpos de N58-01 sin la administración (mismo título nuevo, inicio y versión 0) ⇒ 200", async () => {
    const e = await crearEscenarioDeSalas(idsUsuarios, idsClases)
    for (const invitados of [
      { usuarioIds: [e.directa.id] },
      { claseIds: [e.claseId], usuarioIds: [e.directa.id] },
    ]) {
      const sala = await crearPorLaApi(e)
      const respuesta = await editar(e, sala.id, {
        ...salaValida(invitados),
        titulo: `Se edita ${randomUUID()}`,
        version: 0,
      })
      expect(respuesta.statusCode, `${JSON.stringify(invitados)}: ${respuesta.body}`).toBe(200)
    }
  })

  it("ATQ-N58-03b: el id de la administración en mayúsculas, al crear y al editar ⇒ 400 VALIDACION sin escribir, nunca 500", async () => {
    const e = await crearEscenarioDeSalas(idsUsuarios, idsClases)
    const mayusculas = e.adminId.toUpperCase()
    const titulo = `ATQ-N58-03b ${randomUUID()}`
    const creada = await pedir({
      method: "POST",
      url: urlSalasAdmin,
      token: e.tokenAdmin,
      payload: { ...salaValida({ usuarioIds: [e.directa.id, mayusculas] }), titulo },
    })
    expect(creada.statusCode, creada.body).toBe(400)
    expect(codigoDe(creada)).toBe("VALIDACION")
    expect(await salasConTitulo(titulo)).toBe(0)
    const sala = await crearPorLaApi(e)
    const editada = await editar(e, sala.id, {
      ...salaValida({ usuarioIds: [mayusculas] }),
      titulo: `No se edita ${randomUUID()}`,
      version: 0,
    })
    expect(editada.statusCode, editada.body).toBe(400)
    expect(codigoDe(editada)).toBe("VALIDACION")
    expect(mensajeDe(editada)).toBe(TEXTO_INVITADOS)
    expect(await leerInvitacionesDb(sala.id)).toEqual([{ claseId: e.claseId, usuarioId: null }])
    expect((await leerSesionDb(sala.id))?.version).toBe(0)
  })
})

describe("ATQ-N58-04: lo central: ninguna sala confirmada invita a la administración", () => {
  it("ATQ-N58-04a: al final de este archivo no hay ninguna invitación confirmada de una sala a una cuenta que no sea alumno ni maestro, y la lista de salas responde 200 en las dos vistas", async () => {
    expect(await invitacionesImposiblesConfirmadas()).toBe(0)
    const e = await crearEscenarioDeSalas(idsUsuarios, idsClases)
    for (const momento of ["proximas", "pasadas"]) {
      const respuesta = await pedir({
        method: "GET",
        url: `${urlSalasAdmin}?momento=${momento}&limite=100`,
        token: e.tokenAdmin,
      })
      expect(respuesta.statusCode, `${momento}: ${respuesta.body}`).toBe(200)
    }
  })
})
