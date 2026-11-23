import { randomUUID } from "node:crypto"

import { salaRespuestaSchema } from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { editarSala } from "../src/adapters/db/index.js"
import { AppError } from "../src/core/errores.js"
import { borrarUsuariosDePrueba, crearUsuarioDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba, crearClaseDePrueba } from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  borrarSalasDePrueba,
  codigoDe,
  construirAppDeEnVivo,
  crearEscenarioDeSalas,
  ejecutorConGancho,
  HORA_MS,
  leerSesionDb,
  pedirEnVivo,
  salaValida,
  trabajosDeSesion,
  urlSalaAdmin,
  urlSalasAdmin,
  type EscenarioDeSalas,
} from "./ayudas-envivo.js"

// ENVIVO-01c, ronda 2 del tester: el remedio de T-10 (las invitaciones se reemplazan por
// diferencia) y sus carreras con el borrado y el archivado de una clase invitada, y dos ediciones de
// la misma sala a la vez. Doble en memoria, base desechable; transacciones de retención con timeout
// explícito y sin bloqueos de tabla; todo conteo, filtrado por las salas y clases de la prueba.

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

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}
const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)
const escenario = (): Promise<EscenarioDeSalas> => crearEscenarioDeSalas(idsUsuarios, idsClases)
const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms))

const nuevaClase = async (nombre: string): Promise<string> => {
  const maestro = await crearUsuarioDePrueba(idsUsuarios, { rol: "maestro", nombre: `M ${nombre}` })
  return (await crearClaseDePrueba(idsClases, { maestroId: maestro.id, nombre })).id
}

const personas = async (n: number): Promise<string[]> => {
  const filas = Array.from({ length: n }, (_, i) => ({
    id: randomUUID(),
    email: `atq01c2-${randomUUID()}@pruebas.local`,
    hashContrasena: "no-se-usa",
    nombre: `Persona ${String(i).padStart(3, "0")}`,
    nombreBusqueda: `persona ${String(i).padStart(3, "0")}`,
    rol: "estudiante" as const,
  }))
  await obtenerDb().usuario.createMany({ data: filas })
  idsUsuarios.push(...filas.map((f) => f.id))
  return filas.map((f) => f.id)
}

const invitacionesDe = (salaId: string) =>
  obtenerDb().invitacionDeSala.findMany({
    where: { sesionId: salaId },
    select: { id: true, claseId: true, usuarioId: true, creadoEn: true },
  })

const conjunto = (filas: { claseId: string | null; usuarioId: string | null }[]) =>
  filas.map((f) => (f.claseId === null ? `p:${String(f.usuarioId)}` : `c:${f.claseId}`)).sort()

const pedidos = (claseIds: string[], usuarioIds: string[]) =>
  [...claseIds.map((id) => `c:${id}`), ...usuarioIds.map((id) => `p:${id}`)].sort()

const editar = (
  e: EscenarioDeSalas,
  salaId: string,
  inicio: Date,
  invitados: { claseIds?: string[]; usuarioIds?: string[] },
  version = 0,
  titulo = "Junta editada",
) =>
  pedir({
    method: "PUT",
    url: urlSalaAdmin(salaId),
    token: e.tokenAdmin,
    payload: { ...salaValida(invitados, inicio), titulo, version },
  })

const crearSala = async (
  e: EscenarioDeSalas,
  invitados: { claseIds?: string[]; usuarioIds?: string[] },
) => {
  const inicio = new Date(Date.now() + 5 * HORA_MS + Math.floor(Math.random() * HORA_MS))
  inicio.setUTCMilliseconds(0)
  const r = await pedir({
    method: "POST",
    url: urlSalasAdmin,
    token: e.tokenAdmin,
    payload: salaValida(invitados, inicio),
  })
  expect(r.statusCode, r.body).toBe(201)
  const { sala } = salaRespuestaSchema.parse(r.json())
  idsSalas.push(sala.id)
  return { id: sala.id, inicio }
}

type Operacion = () => Promise<LightMyRequestResponse>

// Retiene filas con FOR UPDATE (clases o la sala) y lanza las operaciones en orden; `antesDeSoltar`
// corre en la retenedora (por ejemplo, borrar las clases). La retenedora puede fallar si Postgres la
// elige en un interbloqueo: se devuelve su error para el reporte.
const conRetencion = async (
  filas: { tabla: "clases" | "sesiones_en_vivo"; id: string }[],
  operaciones: readonly Operacion[],
  antesDeSoltar?: (
    sql: (t: TemplateStringsArray, ...v: unknown[]) => Promise<number>,
  ) => Promise<void>,
) => {
  const lanzadas: Promise<LightMyRequestResponse>[] = []
  const formadas: boolean[] = []
  let errorDeLaRetenedora: string | null = null
  await obtenerDb()
    .$transaction(
      async (tx) => {
        for (const fila of filas) {
          const tomada =
            fila.tabla === "clases"
              ? await tx.$queryRaw<
                  { id: string }[]
                >`SELECT id::text AS id FROM clases WHERE id = ${fila.id}::uuid FOR UPDATE`
              : await tx.$queryRaw<
                  { id: string }[]
                >`SELECT id::text AS id FROM sesiones_en_vivo WHERE id = ${fila.id}::uuid FOR UPDATE`
          expect(tomada, `Precondición: la retenedora tomó ${fila.tabla} ${fila.id}`).toHaveLength(
            1,
          )
        }
        const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
        if (!propio) throw new Error("Precondición: el pid de la retenedora")
        let enEspera = 0
        for (const operacion of operaciones) {
          let terminada = false
          const lanzada = operacion()
          lanzada.then(
            () => (terminada = true),
            () => (terminada = true),
          )
          lanzadas.push(lanzada)
          const limite = Date.now() + 10_000
          let formada = false
          while (!formada && !terminada && Date.now() < limite) {
            formada = (await formadasDetrasDe(propio.pid)) >= enEspera + 1
            if (!formada) await esperar(25)
          }
          if (formada) enEspera++
          formadas.push(formada)
        }
        if (antesDeSoltar) await antesDeSoltar((t, ...v) => tx.$executeRaw(t, ...v))
        await esperar(100)
      },
      { timeout: 30_000, maxWait: 5_000 },
    )
    .catch((error: unknown) => {
      errorDeLaRetenedora = String(error)
    })
  return { respuestas: await Promise.all(lanzadas), formadas, errorDeLaRetenedora }
}

const sinError500 = (r: LightMyRequestResponse | undefined, contexto: string) => {
  expect(r, contexto).toBeDefined()
  expect(r?.statusCode, `${contexto}: ${String(r?.body)}`).not.toBe(500)
}

describe("ATQ-VIVO-D01: el reemplazo por diferencia deja exactamente la lista pedida", () => {
  it("ATQ-VIVO-D01a: salen X y P1, entran Z y P3, se conservan Y y P2 (con su id y su creado_en)", async () => {
    const e = await escenario()
    const [x, y, z] = [await nuevaClase("X"), await nuevaClase("Y"), await nuevaClase("Z")]
    const [p1, p2, p3] = await personas(3)
    if (!p1 || !p2 || !p3) throw new Error("Precondición: tres personas")
    const sala = await crearSala(e, { claseIds: [x, y], usuarioIds: [p1, p2] })
    const antes = await invitacionesDe(sala.id)

    const r = await editar(e, sala.id, sala.inicio, { claseIds: [y, z], usuarioIds: [p2, p3] })
    expect(r.statusCode, r.body).toBe(200)

    const despues = await invitacionesDe(sala.id)
    expect(conjunto(despues)).toEqual(pedidos([y, z], [p2, p3]))
    for (const conservada of antes.filter((i) => i.claseId === y || i.usuarioId === p2)) {
      const misma = despues.find((i) => i.id === conservada.id)
      expect(misma?.creadoEn.toISOString(), "la conservada cambió de id o de creado_en").toBe(
        conservada.creadoEn.toISOString(),
      )
    }
  })

  it("ATQ-VIVO-D01b: cambiar solo la hora no toca ninguna invitación; el trabajo se reprograma", async () => {
    const e = await escenario()
    const x = await nuevaClase("X hora")
    const [p1] = await personas(1)
    if (!p1) throw new Error("Precondición: una persona")
    const sala = await crearSala(e, { claseIds: [x], usuarioIds: [p1] })
    const antes = await invitacionesDe(sala.id)
    const nueva = new Date(sala.inicio.getTime() + HORA_MS)

    const r = await editar(e, sala.id, nueva, { claseIds: [x], usuarioIds: [p1] })
    expect(r.statusCode, r.body).toBe(200)
    const despues = await invitacionesDe(sala.id)
    expect(despues.map((i) => `${i.id}|${i.creadoEn.toISOString()}`).sort()).toEqual(
      antes.map((i) => `${i.id}|${i.creadoEn.toISOString()}`).sort(),
    )
    const vivos = (await trabajosDeSesion(sala.id)).filter((t) => t.state === "created")
    expect(vivos.map((t) => t.start_after.toISOString())).toEqual([
      new Date(nueva.getTime() - 15 * 60_000).toISOString(),
    ])
  })

  it("ATQ-VIVO-D01c: todo sale y todo entra, y se invierte el tipo (sale la clase X, entra una persona; sale la persona, entra X)", async () => {
    const e = await escenario()
    const x = await nuevaClase("X tipo")
    const [p1, p2] = await personas(2)
    if (!p1 || !p2) throw new Error("Precondición: dos personas")
    const sala = await crearSala(e, { claseIds: [x], usuarioIds: [p1] })
    const r1 = await editar(e, sala.id, sala.inicio, { usuarioIds: [p2] }, 0)
    expect(r1.statusCode, r1.body).toBe(200)
    expect(conjunto(await invitacionesDe(sala.id))).toEqual(pedidos([], [p2]))
    const r2 = await editar(e, sala.id, sala.inicio, { claseIds: [x] }, 1)
    expect(r2.statusCode, r2.body).toBe(200)
    expect(conjunto(await invitacionesDe(sala.id))).toEqual(pedidos([x], []))
  })

  it("ATQ-VIVO-D01d: 250 invitados con un solo cambio: queda exactamente la lista pedida y 249 conservan su id", async () => {
    const e = await escenario()
    const clases: string[] = []
    for (let i = 0; i < 50; i++) clases.push(await nuevaClase(`D01d-${String(i)}`))
    const gente = await personas(201)
    const primeras = gente.slice(0, 200)
    const otra = gente[200]
    if (otra === undefined) throw new Error("Precondición: 201 personas")
    const sala = await crearSala(e, { claseIds: clases, usuarioIds: primeras })
    const antes = new Set((await invitacionesDe(sala.id)).map((i) => i.id))
    expect(antes.size).toBe(250)
    const nuevas = [...primeras.slice(1), otra]

    const r = await editar(e, sala.id, sala.inicio, { claseIds: clases, usuarioIds: nuevas })
    expect(r.statusCode, r.body).toBe(200)
    const despues = await invitacionesDe(sala.id)
    expect(conjunto(despues)).toEqual(pedidos(clases, nuevas))
    expect(despues.filter((i) => antes.has(i.id))).toHaveLength(249)
  }, 120_000)

  it("ATQ-VIVO-D01e: si la creación de las que entran falla (la clase W se borra en medio, H-02), no se borró ninguna y la sala conserva título, versión y trabajo", async () => {
    const e = await escenario()
    const [x, w] = [await nuevaClase("X atom"), await nuevaClase("W atom")]
    const [p1] = await personas(1)
    if (!p1) throw new Error("Precondición: una persona")
    const sala = await crearSala(e, { claseIds: [x], usuarioIds: [p1] })
    const antes = await invitacionesDe(sala.id)
    const filaAntes = await leerSesionDb(sala.id)
    const { ejecutor, disparado } = ejecutorConGancho("invitacionDeSala.findMany", async () => {
      await obtenerDb().clase.delete({ where: { id: w }, select: { id: true } })
    })

    let error: unknown = null
    try {
      await editarSala(
        {
          salaId: sala.id,
          idTrabajoNuevo: randomUUID(),
          ahora: new Date(),
          titulo: "No debe quedar",
          inicio: new Date(sala.inicio.getTime() + HORA_MS),
          duracionMinutos: 60,
          version: 0,
          invitados: { claseIds: [w], usuarioIds: [] },
        },
        async () => undefined,
        ejecutor,
      )
    } catch (capturado) {
      error = capturado
    }
    expect(disparado(), "Precondición: el gancho borró W en medio").toBe(true)
    expect(error).toBeInstanceOf(AppError)
    expect((error as AppError).estado).toBe(400)
    const filaDespues = await leerSesionDb(sala.id)
    expect([
      filaDespues?.titulo,
      filaDespues?.version,
      filaDespues?.inicio.toISOString(),
      filaDespues?.trabajoId,
    ]).toEqual([
      filaAntes?.titulo,
      filaAntes?.version,
      filaAntes?.inicio.toISOString(),
      filaAntes?.trabajoId,
    ])
    expect((await invitacionesDe(sala.id)).map((i) => i.id).sort()).toEqual(
      antes.map((i) => i.id).sort(),
    )
  })
})

describe("ATQ-VIVO-D02: carreras con el borrado y el archivado de las clases invitadas (PA-07 en 0)", () => {
  for (const [nombre, vieja, nueva] of [
    ["X conservada", ["X"], ["X"]],
    ["X solo en la lista vieja (sale)", ["X", "Y"], ["Y"]],
    ["X solo en la lista nueva (entra)", ["Y"], ["X", "Y"]],
  ] as const) {
    it(`ATQ-VIVO-D02a: editar contra borrar X, ${nombre}: nunca 500 y la sala queda coherente`, async () => {
      const e = await escenario()
      const clases = { X: await nuevaClase(`X ${nombre}`), Y: await nuevaClase(`Y ${nombre}`) }
      const sala = await crearSala(e, { claseIds: vieja.map((c) => clases[c]) })
      const { respuestas, errorDeLaRetenedora } = await conRetencion(
        [{ tabla: "clases", id: clases.X }],
        [() => editar(e, sala.id, sala.inicio, { claseIds: nueva.map((c) => clases[c]) })],
        async (sql) => {
          await sql`DELETE FROM clases WHERE id = ${clases.X}::uuid`
        },
      )
      const [r] = respuestas
      sinError500(r, `${nombre} (retenedora: ${String(errorDeLaRetenedora)})`)
      expect(errorDeLaRetenedora).toBeNull()
      expect(await obtenerDb().clase.count({ where: { id: clases.X } })).toBe(0)
      const finales = conjunto(await invitacionesDe(sala.id))
      if (r?.statusCode === 200)
        expect(finales).toEqual(
          pedidos((nueva as readonly string[]).includes("Y") ? [clases.Y] : [], []),
        )
      else expect([r?.statusCode, r === undefined ? "" : codigoDe(r)]).toEqual([400, "VALIDACION"])
    }, 60_000)
  }

  for (const orden of ["X y después Y", "Y y después X"] as const) {
    it(`ATQ-VIVO-D02b: sale X y entra Y, con las dos clases borradas a la vez (${orden}): nunca 500 ni interbloqueo`, async () => {
      const e = await escenario()
      const x = await nuevaClase(`X2 ${orden}`)
      const y = await nuevaClase(`Y2 ${orden}`)
      const [p1] = await personas(1)
      if (!p1) throw new Error("Precondición: una persona")
      const sala = await crearSala(e, { claseIds: [x], usuarioIds: [p1] })
      const primero = orden === "X y después Y" ? x : y
      const segundo = orden === "X y después Y" ? y : x
      const { respuestas, errorDeLaRetenedora } = await conRetencion(
        [
          { tabla: "clases", id: x },
          { tabla: "clases", id: y },
        ],
        [() => editar(e, sala.id, sala.inicio, { claseIds: [y], usuarioIds: [p1] })],
        async (sql) => {
          await sql`DELETE FROM clases WHERE id = ${primero}::uuid`
          await sql`DELETE FROM clases WHERE id = ${segundo}::uuid`
        },
      )
      const [r] = respuestas
      sinError500(r, `${orden} (retenedora: ${String(errorDeLaRetenedora)})`)
      expect(errorDeLaRetenedora).toBeNull()
      expect([r?.statusCode, r === undefined ? "" : codigoDe(r)]).toEqual([400, "VALIDACION"])
      expect(conjunto(await invitacionesDe(sala.id))).toEqual(pedidos([], [p1]))
    }, 60_000)
  }

  it("ATQ-VIVO-D02c: editar contra archivar X (entra X): 200 y X queda invitada (una archivada no deja entrar); nunca 500", async () => {
    const e = await escenario()
    const x = await nuevaClase("X archivo")
    const [p1] = await personas(1)
    if (!p1) throw new Error("Precondición: una persona")
    const sala = await crearSala(e, { usuarioIds: [p1] })
    const { respuestas, errorDeLaRetenedora } = await conRetencion(
      [{ tabla: "clases", id: x }],
      [() => editar(e, sala.id, sala.inicio, { claseIds: [x], usuarioIds: [p1] })],
      async (sql) => {
        await sql`UPDATE clases SET activa = false, archivada_en = now() WHERE id = ${x}::uuid`
      },
    )
    const [r] = respuestas
    sinError500(r, String(errorDeLaRetenedora))
    expect(errorDeLaRetenedora).toBeNull()
    expect(r?.statusCode, r?.body).toBe(200)
  }, 60_000)

  it("ATQ-VIVO-D02d: borrar la sala contra borrar X: 204 y X borrada; nunca 500", async () => {
    const e = await escenario()
    const x = await nuevaClase("X sala")
    const sala = await crearSala(e, { claseIds: [x] })
    const { respuestas, errorDeLaRetenedora } = await conRetencion(
      [{ tabla: "sesiones_en_vivo", id: sala.id }],
      [() => pedir({ method: "DELETE", url: urlSalaAdmin(sala.id), token: e.tokenAdmin })],
      async (sql) => {
        await sql`DELETE FROM clases WHERE id = ${x}::uuid`
      },
    )
    const [r] = respuestas
    sinError500(r, String(errorDeLaRetenedora))
    expect(errorDeLaRetenedora).toBeNull()
    expect(r?.statusCode, r?.body).toBe(204)
    expect(await leerSesionDb(sala.id)).toBeNull()
  }, 60_000)
})

describe("ATQ-VIVO-D03: dos ediciones de la misma sala a la vez", () => {
  it("ATQ-VIVO-D03a: con la misma versión: 200 y 409 SESION_MODIFICADA; quedan exactamente los invitados de la primera", async () => {
    const e = await escenario()
    const [a, b, c] = [await nuevaClase("A"), await nuevaClase("B"), await nuevaClase("C")]
    const sala = await crearSala(e, { claseIds: [a] })
    const { respuestas, formadas } = await conRetencion(
      [{ tabla: "sesiones_en_vivo", id: sala.id }],
      [
        () => editar(e, sala.id, sala.inicio, { claseIds: [b] }, 0, "Primera"),
        () => editar(e, sala.id, sala.inicio, { claseIds: [c] }, 0, "Segunda"),
      ],
    )
    expect(formadas).toEqual([true, true])
    expect(respuestas.map((r) => r.statusCode)).toEqual([200, 409])
    expect(codigoDe(respuestas[1] as LightMyRequestResponse)).toBe("SESION_MODIFICADA")
    expect(conjunto(await invitacionesDe(sala.id))).toEqual(pedidos([b], []))
  }, 60_000)

  it("ATQ-VIVO-D03b: la segunda con la versión que deja la primera: calcula la diferencia sobre lo que dejó la primera y quedan exactamente sus invitados", async () => {
    const e = await escenario()
    const [a, b, c] = [await nuevaClase("A2"), await nuevaClase("B2"), await nuevaClase("C2")]
    const sala = await crearSala(e, { claseIds: [a] })
    const { respuestas, formadas } = await conRetencion(
      [{ tabla: "sesiones_en_vivo", id: sala.id }],
      [
        () => editar(e, sala.id, sala.inicio, { claseIds: [a, b] }, 0, "Primera"),
        () => editar(e, sala.id, sala.inicio, { claseIds: [c] }, 1, "Segunda"),
      ],
    )
    expect(formadas).toEqual([true, true])
    expect(respuestas.map((r) => r.statusCode)).toEqual([200, 200])
    expect(conjunto(await invitacionesDe(sala.id))).toEqual(pedidos([c], []))
    expect((await leerSesionDb(sala.id))?.version).toBe(2)
  }, 60_000)
})
