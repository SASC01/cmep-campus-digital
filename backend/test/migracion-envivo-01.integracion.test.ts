import { randomBytes, randomUUID } from "node:crypto"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { inicializarAuth } from "../src/adapters/auth/index.js"
import { inicializarDb, obtenerDb } from "../src/adapters/db/cliente.js"
import { opcionesDeAuth } from "../src/config/auth.js"
import { cargarEnv } from "../src/config/env.js"
import { borrarUsuariosDePrueba, crearUsuarioDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba, crearClaseDePrueba } from "./ayudas-clases.js"
import { crearSesionDePrueba, HORA_MS, MINUTO_MS } from "./ayudas-envivo.js"

// ENVIVO-01b. VIVO-1B01: la migración envivo_01_clases_en_vivo (§E2.1). La parte sobre datos de antes
// sigue el patrón de FORO-1A10: un esquema propio, las migraciones hasta la de FORO-01, sus datos y al
// final la de ENVIVO. Lo demás corre sobre el esquema de la base desechable, con todas las migraciones.

type Tx = Parameters<Parameters<ReturnType<typeof obtenerDb>["$transaction"]>[0]>[0]

const idsUsuarios: string[] = []
const idsClases: string[] = []

const MIGRACIONES = join(import.meta.dirname, "..", "prisma", "migrations")
const DE_ENVIVO = "_envivo_01_clases_en_vivo"
// Nombre generado aquí (sin datos externos): SET y CREATE SCHEMA no admiten parámetros.
const ESQUEMA = `migracion_envivo_${randomUUID().replaceAll("-", "").slice(0, 12)}`

const enElEsquema = <T>(trabajo: (tx: Tx) => Promise<T>): Promise<T> =>
  obtenerDb().$transaction(
    async (tx) => {
      await tx.$executeRawUnsafe(`SET LOCAL search_path TO "${ESQUEMA}", public`)
      return trabajo(tx)
    },
    { timeout: 30_000, maxWait: 5_000 },
  )

const sentenciasDe = (nombre: string): string[] =>
  readFileSync(join(MIGRACIONES, nombre, "migration.sql"), "utf8")
    .split("\n")
    .filter((linea) => !linea.trimStart().startsWith("--"))
    .join("\n")
    .split(/;\s*$/m)
    .map((sentencia) => sentencia.trim())
    .filter((sentencia) => sentencia.length > 0)

// El texto de una migración es un archivo del repositorio, no un dato: va tal cual.
const aplicar = (nombre: string): Promise<void> =>
  enElEsquema(async (tx) => {
    for (const sentencia of sentenciasDe(nombre)) await tx.$executeRawUnsafe(sentencia)
  })

const ids = {
  maestro: randomUUID(),
  alumna: randomUUID(),
  clase: randomUUID(),
  foro: randomUUID(),
  participacion: randomUUID(),
}

const fotoDeAntes = (tx: Tx) =>
  tx.$queryRaw<{ tabla: string; fila: string }[]>`
    SELECT 'publicaciones' AS tabla, row_to_json(p)::text AS fila FROM publicaciones p
    UNION ALL SELECT 'tareas', row_to_json(t)::text FROM tareas t
    UNION ALL SELECT 'participaciones_foro', row_to_json(f)::text FROM participaciones_foro f
    UNION ALL SELECT 'clases', row_to_json(c)::text FROM clases c
    ORDER BY 1, 2`

const TABLAS_NUEVAS = [
  "clases_vinculadas",
  "grabaciones",
  "grabaciones_de_clase",
  "invitaciones_de_sala",
  "sesiones_en_vivo",
]

beforeAll(async () => {
  const env = cargarEnv()
  inicializarDb({ connectionString: env.DATABASE_URL })
  await inicializarAuth(opcionesDeAuth(env))
})

afterAll(async () => {
  await obtenerDb().$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${ESQUEMA}" CASCADE`)
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
})

describe("VIVO-1B01: la migración de ENVIVO sobre datos de FORO-01", () => {
  let antes: { tabla: string; fila: string }[] = []

  beforeAll(async () => {
    await obtenerDb().$executeRawUnsafe(`CREATE SCHEMA "${ESQUEMA}"`)
    const todas = readdirSync(MIGRACIONES, { withFileTypes: true })
      .filter((entrada) => entrada.isDirectory())
      .map((entrada) => entrada.name)
      .sort()
    const indice = todas.findIndex((nombre) => nombre.endsWith(DE_ENVIVO))
    if (indice < 1) throw new Error("Precondición: la migración de ENVIVO existe")
    expect(todas[indice - 1]).toBe("20261114224719_foro_01_participaciones")
    for (const nombre of todas.slice(0, indice)) await aplicar(nombre)

    await enElEsquema(async (tx) => {
      await tx.$executeRaw`
        INSERT INTO usuarios (id, email, hash_contrasena, nombre, nombre_busqueda, rol, actualizado_en)
        VALUES (${ids.maestro}::uuid, ${`m-${ids.maestro}@prueba.mx`}, 'x', 'Maestra V', 'maestra v', 'maestro', now()),
               (${ids.alumna}::uuid, ${`a-${ids.alumna}@prueba.mx`}, 'x', 'Alumna V', 'alumna v', 'estudiante', now())`
      await tx.$executeRaw`
        INSERT INTO clases (id, nombre, codigo_invitacion, maestro_id, actualizado_en)
        VALUES (${ids.clase}::uuid, 'Clase V', ${ids.clase.slice(0, 12)}, ${ids.maestro}::uuid, now())`
      await tx.$executeRaw`
        INSERT INTO publicaciones (id, clase_id, autor_id, tipo, titulo, texto, actualizado_en)
        VALUES (${ids.foro}::uuid, ${ids.clase}::uuid, ${ids.maestro}::uuid, 'foro', 'Foro V', 'Opina', now())`
      await tx.$executeRaw`
        INSERT INTO tareas (id, clase_id, fecha_limite, puntos, requiere_adjuntos, actualizado_en)
        VALUES (${ids.foro}::uuid, ${ids.clase}::uuid, now() + interval '7 days', 10, false, now())`
      await tx.$executeRaw`
        INSERT INTO participaciones_foro (id, foro_id, autor_id, texto)
        VALUES (${ids.participacion}::uuid, ${ids.foro}::uuid, ${ids.alumna}::uuid, 'Mi opinión')`
      antes = await fotoDeAntes(tx)
    })
    expect(antes.length).toBeGreaterThan(3)
    await aplicar(todas[indice] ?? "")
  }, 120_000)

  it("VIVO-1B01a: los datos de FORO-01 no cambian, y las cinco tablas y el tipo quedan en el esquema", async () => {
    await enElEsquema(async (tx) => {
      expect(await fotoDeAntes(tx)).toEqual(antes)
      const tablas = await tx.$queryRaw<{ tablename: string }[]>`
        SELECT tablename FROM pg_tables WHERE schemaname = ${ESQUEMA} AND tablename = ANY(${TABLAS_NUEVAS})
        ORDER BY tablename`
      expect(tablas.map((fila) => fila.tablename)).toEqual(TABLAS_NUEVAS)
      const valores = await tx.$queryRaw<{ valor: string }[]>`
        SELECT e.enumlabel AS valor FROM pg_enum e
        JOIN pg_type t ON t.oid = e.enumtypid
        JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE t.typname = 'estado_grabacion' AND n.nspname = ${ESQUEMA}
        ORDER BY e.enumsortorder`
      expect(valores.map((fila) => fila.valor)).toEqual([
        "pendiente",
        "lista",
        "fallida",
        "borrada",
      ])
    })
  })
})

describe("VIVO-1B01: restricciones, índices y llaves foráneas", () => {
  const preparar = async () => {
    const maestro = await crearUsuarioDePrueba(idsUsuarios, { rol: "maestro" })
    const alumno = await crearUsuarioDePrueba(idsUsuarios)
    const clase = await crearClaseDePrueba(idsClases, { maestroId: maestro.id })
    const otra = await crearClaseDePrueba(idsClases, { maestroId: maestro.id })
    return { maestro, alumno, clase, otra }
  }

  it("VIVO-1B01b: la duración 14 y 301 falla por el CHECK; 15 y 300 pasan", async () => {
    const { maestro, clase } = await preparar()
    const inicio = new Date(Date.now() + HORA_MS)
    for (const duracionMinutos of [14, 301]) {
      await expect(
        obtenerDb().sesionEnVivo.create({
          data: {
            claseId: clase.id,
            creadoPor: maestro.id,
            titulo: "Fuera de rango",
            inicio,
            duracionMinutos,
            terminaEn: new Date(inicio.getTime() + duracionMinutos * MINUTO_MS),
            meetingId: randomBytes(16).toString("base64url"),
          },
        }),
        String(duracionMinutos),
      ).rejects.toThrow(/sesiones_en_vivo_duracion/)
    }
    for (const duracionMinutos of [15, 300]) {
      const { id } = await crearSesionDePrueba({
        claseId: clase.id,
        creadoPor: maestro.id,
        duracionMinutos,
      })
      expect(id).toMatch(/^[0-9a-f-]{36}$/)
    }
  })

  it("VIVO-1B01c: un termina_en distinto de inicio + duración falla por el CHECK", async () => {
    const { maestro, clase } = await preparar()
    const inicio = new Date(Date.now() + HORA_MS)
    await expect(
      obtenerDb().sesionEnVivo.create({
        data: {
          claseId: clase.id,
          creadoPor: maestro.id,
          titulo: "Fin mal calculado",
          inicio,
          duracionMinutos: 60,
          terminaEn: new Date(inicio.getTime() + 61 * MINUTO_MS),
          meetingId: randomBytes(16).toString("base64url"),
        },
      }),
    ).rejects.toThrow(/sesiones_en_vivo_termina_en/)
  })

  it("VIVO-1B01d: una invitación con clase y persona, o con ninguna, falla por el CHECK", async () => {
    const { maestro, alumno, clase } = await preparar()
    const { id: sesionId } = await crearSesionDePrueba({ claseId: clase.id, creadoPor: maestro.id })
    for (const destino of [{ claseId: clase.id, usuarioId: alumno.id }, {}]) {
      await expect(
        obtenerDb().invitacionDeSala.create({ data: { sesionId, ...destino } }),
        JSON.stringify(destino),
      ).rejects.toThrow(/invitaciones_de_sala_un_destino/)
    }
    const { id } = await obtenerDb().invitacionDeSala.create({
      data: { sesionId, usuarioId: alumno.id },
      select: { id: true },
    })
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
  })

  it("VIVO-1B01e: una grabación 'lista' sin tamaño falla por el CHECK; con tamaño pasa", async () => {
    const recordId = `rec-${randomUUID()}`
    const id = randomUUID()
    await expect(
      obtenerDb().grabacion.create({
        data: {
          id,
          recordId,
          titulo: "Sin tamaño",
          grabadaEn: new Date(),
          claveObjeto: `grabaciones/${id}.mp4`,
          estado: "lista",
        },
      }),
    ).rejects.toThrow(/grabaciones_lista_con_tamano/)
    const creada = await obtenerDb().grabacion.create({
      data: {
        id,
        recordId,
        titulo: "Con tamaño",
        grabadaEn: new Date(),
        claveObjeto: `grabaciones/${id}.mp4`,
        estado: "lista",
        tamano: 1024n,
      },
      select: { id: true },
    })
    expect(creada.id).toBe(id)
    await obtenerDb().grabacion.update({
      where: { id },
      data: { estado: "borrada", tamano: null },
      select: { id: true },
    })
  })

  it("VIVO-1B01f: una clase vinculada a sí misma falla por el CHECK; a otra pasa", async () => {
    const { clase, otra } = await preparar()
    await expect(
      obtenerDb().claseVinculada.create({ data: { claseId: clase.id, origenId: clase.id } }),
    ).rejects.toThrow(/clases_vinculadas_distintas/)
    const creada = await obtenerDb().claseVinculada.create({
      data: { claseId: clase.id, origenId: otra.id },
      select: { claseId: true },
    })
    expect(creada.claseId).toBe(clase.id)
  })

  it("VIVO-1B01g: los índices parciales, el de INCLUDE y los de termina_en existen (pg_indexes)", async () => {
    const esperados = [
      "grabaciones_listas_uso_idx",
      "invitaciones_de_sala_clase_idx",
      "invitaciones_de_sala_clase_unica",
      "invitaciones_de_sala_usuario_idx",
      "invitaciones_de_sala_usuario_unico",
      "sesiones_en_vivo_abiertas_idx",
      "sesiones_en_vivo_clase_id_termina_en_idx",
      "sesiones_en_vivo_salas_idx",
      "sesiones_en_vivo_salas_termina_en_idx",
    ]
    const filas = await obtenerDb().$queryRaw<{ indexname: string; indexdef: string }[]>`
      SELECT indexname, indexdef FROM pg_indexes
      WHERE schemaname = 'public' AND indexname = ANY(${esperados})
      ORDER BY indexname`
    expect(filas.map((fila) => fila.indexname)).toEqual(esperados)
    const definicion = (nombre: string): string =>
      filas.find((fila) => fila.indexname === nombre)?.indexdef ?? ""
    expect(definicion("sesiones_en_vivo_salas_idx")).toMatch(/WHERE \(clase_id IS NULL\)/)
    expect(definicion("sesiones_en_vivo_salas_termina_en_idx")).toMatch(
      /WHERE \(clase_id IS NULL\)/,
    )
    expect(definicion("sesiones_en_vivo_abiertas_idx")).toMatch(/WHERE \(abierta_en IS NOT NULL\)/)
    expect(definicion("invitaciones_de_sala_clase_unica")).toMatch(/UNIQUE/)
    expect(definicion("invitaciones_de_sala_usuario_unico")).toMatch(/UNIQUE/)
    expect(definicion("grabaciones_listas_uso_idx")).toMatch(/INCLUDE \(tamano\)/)
    expect(definicion("grabaciones_listas_uso_idx")).toMatch(/WHERE \(estado = 'lista'/)
  })

  it("VIVO-1B01h: borrar una clase borra sus sesiones y sus referencias; borrar una sesión deja la grabación con sesion_id nulo", async () => {
    const { maestro, clase, otra } = await preparar()
    const { id: sesionId } = await crearSesionDePrueba({ claseId: clase.id, creadoPor: maestro.id })
    const { id: otraSesion } = await crearSesionDePrueba({
      claseId: otra.id,
      creadoPor: maestro.id,
    })
    const grabacionId = randomUUID()
    await obtenerDb().grabacion.create({
      data: {
        id: grabacionId,
        recordId: `rec-${grabacionId}`,
        sesionId: otraSesion,
        titulo: "Grabación",
        grabadaEn: new Date(),
        claveObjeto: `grabaciones/${grabacionId}.mp4`,
      },
      select: { id: true },
    })
    await obtenerDb().grabacionDeClase.create({
      data: { claseId: clase.id, grabacionId, grabadaEn: new Date() },
      select: { claseId: true },
    })

    await obtenerDb().clase.delete({ where: { id: clase.id }, select: { id: true } })
    expect(await obtenerDb().sesionEnVivo.findUnique({ where: { id: sesionId } })).toBeNull()
    expect(await obtenerDb().grabacionDeClase.count({ where: { grabacionId } })).toBe(0)

    await obtenerDb().sesionEnVivo.deleteMany({ where: { id: otraSesion } })
    const grabacion = await obtenerDb().grabacion.findUnique({ where: { id: grabacionId } })
    expect(grabacion?.sesionId).toBeNull()
    await obtenerDb().grabacion.update({
      where: { id: grabacionId },
      data: { estado: "borrada" },
      select: { id: true },
    })
  })
})
