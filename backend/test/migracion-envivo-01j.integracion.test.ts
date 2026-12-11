import { randomBytes, randomUUID } from "node:crypto"

import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { inicializarAuth } from "../src/adapters/auth/index.js"
import { inicializarDb, obtenerDb } from "../src/adapters/db/cliente.js"
import { opcionesDeAuth } from "../src/config/auth.js"
import { cargarEnv } from "../src/config/env.js"
import { borrarUsuariosDePrueba, crearUsuarioDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba, crearClaseDePrueba } from "./ayudas-clases.js"
import { borrarSalasDePrueba, crearSalaDePrueba, crearSesionDePrueba } from "./ayudas-envivo.js"

// ENVIVO-01ja (PARADA-2, §E10.5; §E10.11). VIVO-1JA-11: la migración envivo_01j_series, sobre la base
// desechable con todas las migraciones. Las dos lecturas de la cola se comprueban por reglas
// (fallasDelPlan), con un control; nunca por el nombre de un índice: con el recorrido secuencial, el de
// mapa de bits y el orden apagados, un índice cuyas dos primeras columnas son serie_id e inicio es la
// única forma que no está penalizada.

const idsUsuarios: string[] = []
const idsClases: string[] = []
const idsSalas: string[] = []

beforeAll(async () => {
  const env = cargarEnv()
  inicializarDb({ connectionString: env.DATABASE_URL })
  await inicializarAuth(opcionesDeAuth(env))
})

afterAll(async () => {
  await borrarSalasDePrueba(idsSalas)
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
})

const preparar = async () => {
  const maestro = await crearUsuarioDePrueba(idsUsuarios, { rol: "maestro" })
  const clase = await crearClaseDePrueba(idsClases, { maestroId: maestro.id })
  return { maestro, clase }
}

const crearSerie = (claseId: string, { dias = 21, zona = "America/Mexico_City" } = {}) =>
  obtenerDb().serieEnVivo.create({
    data: { claseId, dias, hasta: new Date("2027-01-15T00:00:00.000Z"), zona },
    select: { id: true },
  })

// Un CHECK violado: Prisma lo reporta con el nombre de la restricción en el mensaje.
const fallaPor = async (promesa: Promise<unknown>, restriccion: string): Promise<void> => {
  await expect(promesa).rejects.toThrow(new RegExp(restriccion))
}

describe("VIVO-1JA-11: la migración envivo_01j_series", () => {
  it("VIVO-1JA-11: serie_id es uuid nullable; las columnas de series_en_vivo tienen sus tipos (hasta es date y zona text NOT NULL)", async () => {
    const serieId = await obtenerDb().$queryRaw<{ is_nullable: string; data_type: string }[]>`
      SELECT is_nullable, data_type FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'sesiones_en_vivo' AND column_name = 'serie_id'`
    expect(serieId).toEqual([{ is_nullable: "YES", data_type: "uuid" }])

    const columnas = await obtenerDb().$queryRaw<
      { column_name: string; is_nullable: string; data_type: string }[]
    >`
      SELECT column_name, is_nullable, data_type FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'series_en_vivo'
      ORDER BY column_name`
    expect(columnas).toEqual([
      { column_name: "actualizado_en", is_nullable: "NO", data_type: "timestamp with time zone" },
      { column_name: "clase_id", is_nullable: "NO", data_type: "uuid" },
      { column_name: "creado_en", is_nullable: "NO", data_type: "timestamp with time zone" },
      { column_name: "dias", is_nullable: "NO", data_type: "integer" },
      { column_name: "hasta", is_nullable: "NO", data_type: "date" },
      { column_name: "id", is_nullable: "NO", data_type: "uuid" },
      { column_name: "version", is_nullable: "NO", data_type: "integer" },
      { column_name: "zona", is_nullable: "NO", data_type: "text" },
    ])
  })

  it("VIVO-1JA-11: series_en_vivo_dias rechaza 0 y 128 y acepta 1 y 127", async () => {
    const { clase } = await preparar()
    await fallaPor(crearSerie(clase.id, { dias: 0 }), "series_en_vivo_dias")
    await fallaPor(crearSerie(clase.id, { dias: 128 }), "series_en_vivo_dias")
    await expect(crearSerie(clase.id, { dias: 1 })).resolves.toHaveProperty("id")
    await expect(crearSerie(clase.id, { dias: 127 })).resolves.toHaveProperty("id")
  })

  it("VIVO-1JA-11: series_en_vivo_zona rechaza '' y 65 caracteres y acepta 1 y 64", async () => {
    const { clase } = await preparar()
    await fallaPor(crearSerie(clase.id, { zona: "" }), "series_en_vivo_zona")
    await fallaPor(crearSerie(clase.id, { zona: "a".repeat(65) }), "series_en_vivo_zona")
    await expect(crearSerie(clase.id, { zona: "a" })).resolves.toHaveProperty("id")
    await expect(crearSerie(clase.id, { zona: "a".repeat(64) })).resolves.toHaveProperty("id")
  })

  it("VIVO-1JA-11: sesiones_en_vivo_serie_solo_en_clase rechaza una sala con serie y acepta una sesión de clase con serie", async () => {
    const { maestro, clase } = await preparar()
    const serie = await crearSerie(clase.id)
    const sala = await crearSalaDePrueba(idsSalas, { creadoPor: maestro.id })
    await fallaPor(
      obtenerDb().sesionEnVivo.update({
        where: { id: sala.id },
        data: { serieId: serie.id },
        select: { id: true },
      }),
      "sesiones_en_vivo_serie_solo_en_clase",
    )
    const sesion = await crearSesionDePrueba({ claseId: clase.id, creadoPor: maestro.id })
    const conSerie = await obtenerDb().sesionEnVivo.update({
      where: { id: sesion.id },
      data: { serieId: serie.id },
      select: { serieId: true },
    })
    expect(conSerie.serieId).toBe(serie.id)
  })

  it("VIVO-1JA-11: borrar una serie deja sus sesiones con serie_id en NULL; borrar la clase borra sus series; las filas sin serie quedan en NULL", async () => {
    const { maestro, clase } = await preparar()
    const suelta = await crearSesionDePrueba({ claseId: clase.id, creadoPor: maestro.id })
    expect(
      (await obtenerDb().sesionEnVivo.findUnique({ where: { id: suelta.id } }))?.serieId,
    ).toBeNull()

    const serie = await crearSerie(clase.id)
    const sesion = await crearSesionDePrueba({ claseId: clase.id, creadoPor: maestro.id })
    await obtenerDb().sesionEnVivo.update({
      where: { id: sesion.id },
      data: { serieId: serie.id },
      select: { id: true },
    })
    await obtenerDb().serieEnVivo.delete({ where: { id: serie.id }, select: { id: true } })
    const sinSerie = await obtenerDb().sesionEnVivo.findUnique({ where: { id: sesion.id } })
    expect(sinSerie).not.toBeNull()
    expect(sinSerie?.serieId).toBeNull()

    const otra = await preparar()
    const deLaClase = await crearSerie(otra.clase.id)
    await obtenerDb().clase.delete({ where: { id: otra.clase.id }, select: { id: true } })
    expect(await obtenerDb().serieEnVivo.findUnique({ where: { id: deLaClase.id } })).toBeNull()
  })

  it("VIVO-1JA-11: con el recorrido secuencial, el de mapa de bits y el orden apagados, las dos lecturas de la cola salen de un índice (serie_id, inicio, …) y la última sin ordenar; el control por título no pasa la regla del índice", async () => {
    const serieId = randomUUID()
    const inicio = new Date("2063-01-15T18:00:00.000Z")
    const titulo = randomBytes(8).toString("hex")

    const REVERTIR = new Error("revertir la transacción de VIVO-1JA-11")
    let cola: unknown
    let ultima: unknown
    let control: unknown
    const indices = new Map<string, string[]>()
    await obtenerDb()
      .$transaction(
        async (tx) => {
          await tx.$executeRaw`SET LOCAL enable_seqscan = off`
          await tx.$executeRaw`SET LOCAL enable_bitmapscan = off`
          await tx.$executeRaw`SET LOCAL enable_sort = off`
          cola = await tx.$queryRaw`EXPLAIN (FORMAT JSON)
            SELECT id FROM sesiones_en_vivo
            WHERE serie_id = ${serieId}::uuid AND inicio >= ${inicio}::timestamptz`
          ultima = await tx.$queryRaw`EXPLAIN (FORMAT JSON)
            SELECT id FROM sesiones_en_vivo
            WHERE serie_id = ${serieId}::uuid ORDER BY inicio DESC LIMIT 1`
          control = await tx.$queryRaw`EXPLAIN (FORMAT JSON)
            SELECT id FROM sesiones_en_vivo
            WHERE titulo = ${titulo} ORDER BY inicio DESC LIMIT 1`
          // Las columnas de cada índice de la tabla, en su orden, por el nombre que da el plan.
          const filas = await tx.$queryRaw<{ indice: string; columnas: string[] }[]>`
            SELECT c.relname::text AS indice,
                   array_agg(a.attname::text ORDER BY k.posicion) AS columnas
            FROM pg_index i
            JOIN pg_class c ON c.oid = i.indexrelid
            JOIN pg_class t ON t.oid = i.indrelid
            CROSS JOIN LATERAL unnest(i.indkey::int2[]) WITH ORDINALITY AS k(attnum, posicion)
            JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = k.attnum
            WHERE t.relname = 'sesiones_en_vivo'
            GROUP BY c.relname::text`
          for (const fila of filas) indices.set(fila.indice, fila.columnas)
          throw REVERTIR
        },
        { timeout: 15_000, maxWait: 15_000 },
      )
      .catch((error: unknown) => {
        if (error !== REVERTIR) throw error
      })

    type Nodo = Record<string, unknown>
    const fallasDelPlan = (arbol: unknown, { sinOrden }: { sinOrden: boolean }): string[] => {
      const nodos: Nodo[] = []
      const bajar = (valor: unknown): void => {
        if (Array.isArray(valor)) {
          for (const hijo of valor) bajar(hijo)
          return
        }
        if (valor === null || typeof valor !== "object") return
        const registro = valor as Nodo
        if (typeof registro["Node Type"] === "string") nodos.push(registro)
        for (const hijo of Object.values(registro)) bajar(hijo)
      }
      bajar(arbol)
      const fallas: string[] = []
      if (nodos.length === 0) fallas.push("sin plan")
      if (nodos.some((nodo) => nodo["Node Type"] === "Seq Scan")) fallas.push("secuencial")
      if (
        sinOrden &&
        nodos.some(
          (nodo) => nodo["Node Type"] === "Sort" || nodo["Node Type"] === "Incremental Sort",
        )
      ) {
        fallas.push("orden")
      }
      const deLaTabla = nodos.filter((nodo) => nodo["Relation Name"] === "sesiones_en_vivo")
      const porLaSerie = deLaTabla.filter((nodo) => {
        const tipo = nodo["Node Type"]
        if (tipo !== "Index Scan" && tipo !== "Index Only Scan") return false
        const columnas = indices.get(String(nodo["Index Name"])) ?? []
        return columnas[0] === "serie_id" && columnas[1] === "inicio"
      })
      if (deLaTabla.length === 0 || porLaSerie.length !== deLaTabla.length) {
        fallas.push("sin un índice (serie_id, inicio)")
      }
      return fallas
    }

    const texto = (plan: unknown) => JSON.stringify(plan)
    expect(indices.size).toBeGreaterThan(0)
    expect(fallasDelPlan(cola, { sinOrden: false }), texto(cola)).toEqual([])
    expect(fallasDelPlan(ultima, { sinOrden: true }), texto(ultima)).toEqual([])
    expect(fallasDelPlan(control, { sinOrden: true }), texto(control)).toContain(
      "sin un índice (serie_id, inicio)",
    )
  })
})
