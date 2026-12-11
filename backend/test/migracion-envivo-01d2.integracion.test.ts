import { randomUUID } from "node:crypto"

import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { inicializarAuth } from "../src/adapters/auth/index.js"
import { inicializarDb, obtenerDb } from "../src/adapters/db/cliente.js"
import { sentenciaParaLeerAulasPorCerrar } from "../src/adapters/db/grabaciones.js"
import { opcionesDeAuth } from "../src/config/auth.js"
import { cargarEnv } from "../src/config/env.js"
import { borrarUsuariosDePrueba, crearUsuarioDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba, crearClaseDePrueba } from "./ayudas-clases.js"
import { crearSesionDePrueba, leerSesionDb } from "./ayudas-envivo.js"

// ENVIVO-01d2b (PARADA-1, §E-01d2.3; §E-01d2.P, punto 4). VIVO-1D2B-01: la migración
// envivo_01d2_cerrada_en, sobre la base desechable con todas las migraciones. La lectura de las
// candidatas del cierre se comprueba por reglas (fallasDeLaLectura), con un control; no por una
// elección de costo del planificador: con el recorrido secuencial y el orden apagados, el índice
// parcial es la única forma que no está penalizada.

const idsUsuarios: string[] = []
const idsClases: string[] = []

beforeAll(async () => {
  const env = cargarEnv()
  inicializarDb({ connectionString: env.DATABASE_URL })
  await inicializarAuth(opcionesDeAuth(env))
})

afterAll(async () => {
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
})

const preparar = async () => {
  const maestro = await crearUsuarioDePrueba(idsUsuarios, { rol: "maestro" })
  const clase = await crearClaseDePrueba(idsClases, { maestroId: maestro.id })
  return { maestro, clase }
}

describe("VIVO-1D2B-01: la migración envivo_01d2_cerrada_en", () => {
  it("VIVO-1D2B-01: la columna cerrada_en existe, es nullable y es timestamptz; las filas creadas antes de marcar quedan en NULL", async () => {
    const columnas = await obtenerDb().$queryRaw<
      { is_nullable: string; data_type: string; datetime_precision: number | null }[]
    >`
      SELECT is_nullable, data_type, datetime_precision FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'sesiones_en_vivo'
        AND column_name = 'cerrada_en'`
    expect(columnas).toEqual([
      { is_nullable: "YES", data_type: "timestamp with time zone", datetime_precision: 3 },
    ])
    const { maestro, clase } = await preparar()
    const sesion = await crearSesionDePrueba({
      claseId: clase.id,
      creadoPor: maestro.id,
      abiertaEn: new Date(),
    })
    const fila = await leerSesionDb(sesion.id)
    expect(fila?.cerradaEn).toBeNull()
  })

  it("VIVO-1D2B-01: cerrada_en sin abierta_en falla por sesiones_en_vivo_cerrada_tras_abrir; con abierta_en pasa", async () => {
    const { maestro, clase } = await preparar()
    const sinAbrir = await crearSesionDePrueba({ claseId: clase.id, creadoPor: maestro.id })
    await expect(
      obtenerDb().sesionEnVivo.update({
        where: { id: sinAbrir.id },
        data: { cerradaEn: new Date() },
        select: { id: true },
      }),
    ).rejects.toThrow(/sesiones_en_vivo_cerrada_tras_abrir/)
    const abierta = await crearSesionDePrueba({
      claseId: clase.id,
      creadoPor: maestro.id,
      abiertaEn: new Date(),
    })
    const cerrada = await obtenerDb().sesionEnVivo.update({
      where: { id: abierta.id },
      data: { cerradaEn: new Date() },
      select: { cerradaEn: true },
    })
    expect(cerrada.cerradaEn).toBeInstanceOf(Date)
  })

  it("VIVO-1D2B-01: el índice sesiones_en_vivo_abiertas_sin_cerrar_idx existe en pg_indexes con (termina_en, id) y su WHERE", async () => {
    const filas = await obtenerDb().$queryRaw<{ indexdef: string }[]>`
      SELECT indexdef FROM pg_indexes
      WHERE schemaname = 'public' AND tablename = 'sesiones_en_vivo'
        AND indexname = 'sesiones_en_vivo_abiertas_sin_cerrar_idx'`
    expect(filas).toHaveLength(1)
    const definicion = filas[0]?.indexdef ?? ""
    expect(definicion).toMatch(/USING btree \(termina_en, id\)/)
    expect(definicion).toMatch(/WHERE \(\(abierta_en IS NOT NULL\) AND \(cerrada_en IS NULL\)\)/)
  })

  it("VIVO-1D2B-01: con el recorrido secuencial y el orden apagados, la lectura de las candidatas sale de sesiones_en_vivo_abiertas_sin_cerrar_idx sin ordenar, con y sin marcadora; sin cerrada_en IS NULL no pasa la misma comprobación", async () => {
    const ahora = new Date("2061-01-15T18:30:00.000Z")
    const corte = new Date(ahora.getTime() - 60_000)
    const marcadora = { terminaEn: new Date("2061-01-15T19:00:00.000Z"), id: randomUUID() }

    const REVERTIR = new Error("revertir la transacción de VIVO-1D2B-01")
    let sinMarcadora: unknown
    let conMarcadora: unknown
    let control: unknown
    await obtenerDb()
      .$transaction(
        async (tx) => {
          await tx.$executeRaw`SET LOCAL enable_seqscan = off`
          await tx.$executeRaw`SET LOCAL enable_sort = off`
          sinMarcadora = await tx.$queryRaw`EXPLAIN (FORMAT JSON) ${sentenciaParaLeerAulasPorCerrar(
            { ahora, corte, despuesDe: null, limite: 50 },
          )}`
          conMarcadora = await tx.$queryRaw`EXPLAIN (FORMAT JSON) ${sentenciaParaLeerAulasPorCerrar(
            { ahora, corte, despuesDe: marcadora, limite: 50 },
          )}`
          // El control (§E-01d2.P, punto 4): la misma lectura sin AND cerrada_en IS NULL, escrita
          // literal en SQL etiquetado (el cliente generado de Prisma no se importa fuera de
          // adapters/db). Ya no implica el predicado del índice parcial.
          control = await tx.$queryRaw`EXPLAIN (FORMAT JSON)
            SELECT id, meeting_id AS "meetingId", inicio, abierta_en AS "abiertaEn",
                   termina_en AS "terminaEn"
            FROM sesiones_en_vivo
            WHERE abierta_en IS NOT NULL
              AND termina_en >= ${ahora}::timestamptz AND abierta_en < ${corte}::timestamptz
              AND inicio <= ${corte}::timestamptz
            ORDER BY termina_en, id
            LIMIT ${50}`
          throw REVERTIR
        },
        { timeout: 15_000, maxWait: 15_000 },
      )
      .catch((error: unknown) => {
        if (error !== REVERTIR) throw error
      })

    type Nodo = Record<string, unknown>
    // Las cuatro reglas de §E-01d2.P, punto 4. Devuelve el nombre de cada falla.
    const fallasDeLaLectura = (arbol: unknown): string[] => {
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
        nodos.some(
          (nodo) => nodo["Node Type"] === "Sort" || nodo["Node Type"] === "Incremental Sort",
        )
      ) {
        fallas.push("orden")
      }
      const deLaTabla = nodos.filter((nodo) => nodo["Relation Name"] === "sesiones_en_vivo")
      const porElIndice = deLaTabla.filter(
        (nodo) =>
          (nodo["Node Type"] === "Index Scan" || nodo["Node Type"] === "Index Only Scan") &&
          nodo["Index Name"] === "sesiones_en_vivo_abiertas_sin_cerrar_idx",
      )
      if (deLaTabla.length === 0 || porElIndice.length !== deLaTabla.length) {
        fallas.push("sin el índice parcial")
      }
      const conLaHora = porElIndice.filter((nodo) => {
        const condicion = nodo["Index Cond"]
        return typeof condicion === "string" && condicion.includes("(termina_en >= ")
      })
      if (porElIndice.length === 0 || conLaHora.length !== porElIndice.length) {
        fallas.push("sin la hora de fin en el índice")
      }
      return fallas
    }

    const texto = (plan: unknown) => JSON.stringify(plan)
    expect(fallasDeLaLectura(sinMarcadora), texto(sinMarcadora)).toEqual([])
    expect(fallasDeLaLectura(conMarcadora), texto(conMarcadora)).toEqual([])
    expect(fallasDeLaLectura(control), texto(control)).toContain("sin el índice parcial")
  })
})
