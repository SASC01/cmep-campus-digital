import { describe, expect, it } from "vitest"

import {
  errorPublicacionSinConverger,
  INTENTOS_AL_PUBLICAR,
  planDeCopiasDeRecurso,
  vinculadasQueReciben,
  type RecursoCompartido,
} from "./recursos-compartidos.js"

// ENVIVO-01e2, VIVO-1E2-01 y VIVO-1E2-02 (§E-01e2.2): el plan de las copias y las receptoras.

const AHORA = new Date("2026-12-01T12:00:00.000Z")

const generador = () => {
  let n = 0
  return () => {
    n += 1
    return `id-${String(n).padStart(3, "0")}`
  }
}

const original = (cambios: Partial<RecursoCompartido> = {}): RecursoCompartido => ({
  autorId: "admin",
  titulo: "Guía de la unidad 3",
  texto: "Lean la guía.",
  nombreDelTema: "Unidad Tres",
  archivos: [
    {
      id: "b-segundo",
      nombre: "b.pdf",
      tipo: "application/pdf",
      tamano: 20,
      subidoPor: "admin",
      creadoEn: new Date("2026-11-30T10:00:00.000Z"),
    },
    {
      id: "a-primero",
      nombre: "a.pdf",
      tipo: "application/pdf",
      tamano: 10,
      subidoPor: "admin",
      creadoEn: new Date("2026-11-30T10:00:00.000Z"),
    },
  ],
  ...cambios,
})

describe("VIVO-1E2-01: planDeCopiasDeRecurso", () => {
  it("VIVO-1E2-01a: una copia por receptora con el autor, el título y el texto del original, bloque aprendizaje, versión 0 y creadoEn = ahora", () => {
    const plan = planDeCopiasDeRecurso(original({ archivos: [] }), ["v-1", "v-2"], [], {
      ahora: AHORA,
      generarId: generador(),
    })
    expect(plan.archivos).toEqual([])
    expect(plan.publicaciones).toEqual([
      {
        id: "id-001",
        claseId: "v-1",
        autorId: "admin",
        tipo: "material",
        titulo: "Guía de la unidad 3",
        texto: "Lean la guía.",
        temaId: null,
        bloque: "aprendizaje",
        version: 0,
        creadoEn: AHORA,
      },
      {
        id: "id-002",
        claseId: "v-2",
        autorId: "admin",
        tipo: "material",
        titulo: "Guía de la unidad 3",
        texto: "Lean la guía.",
        temaId: null,
        bloque: "aprendizaje",
        version: 0,
        creadoEn: AHORA,
      },
    ])
  })

  it("VIVO-1E2-01b: el tema por claveDeNombre (capitalización, acento, dos espacios o un invisible siguen coincidiendo); sin coincidencia, o con el original sin tema, null", () => {
    const temas = [
      { id: "t-1", claseId: "v-1", nombre: "unidad  tres" },
      { id: "t-2", claseId: "v-2", nombre: "Unidád Tres" },
      { id: "t-3", claseId: "v-3", nombre: "Unidad​ Tres" },
      { id: "t-4", claseId: "v-4", nombre: "Unidad Cuatro" },
      { id: "t-otro", claseId: "v-otra", nombre: "Unidad Tres" },
    ]
    const plan = planDeCopiasDeRecurso(
      original({ archivos: [] }),
      ["v-1", "v-2", "v-3", "v-4", "v-5"],
      temas,
      { ahora: AHORA, generarId: generador() },
    )
    expect(plan.publicaciones.map((p) => [p.claseId, p.temaId])).toEqual([
      ["v-1", "t-1"],
      ["v-2", "t-2"],
      ["v-3", "t-3"],
      ["v-4", null],
      ["v-5", null],
    ])
    const sinTema = planDeCopiasDeRecurso(
      original({ archivos: [], nombreDelTema: null }),
      ["v-1"],
      temas,
      { ahora: AHORA, generarId: generador() },
    )
    expect(sinTema.publicaciones[0]?.temaId).toBeNull()
  })

  it("VIVO-1E2-01c: por cada (receptora, adjunto), un archivo confirmado con copiaDe, la clave de su clase, el subidoPor del original y creadoEn creciente en el orden (creadoEn, id) del original; los ids son distintos", () => {
    const plan = planDeCopiasDeRecurso(original(), ["v-1", "v-2"], [], {
      ahora: AHORA,
      generarId: generador(),
    })
    expect(
      plan.archivos.map((a) => [a.claseId, a.copiaDe, a.claveObjeto, a.creadoEn.getTime()]),
    ).toEqual([
      ["v-1", "a-primero", `materiales/v-1/${plan.archivos[0]?.id ?? ""}`, AHORA.getTime()],
      ["v-1", "b-segundo", `materiales/v-1/${plan.archivos[1]?.id ?? ""}`, AHORA.getTime() + 1],
      ["v-2", "a-primero", `materiales/v-2/${plan.archivos[2]?.id ?? ""}`, AHORA.getTime()],
      ["v-2", "b-segundo", `materiales/v-2/${plan.archivos[3]?.id ?? ""}`, AHORA.getTime() + 1],
    ])
    for (const archivo of plan.archivos) {
      expect(archivo).toMatchObject({ estado: "confirmado", subidoPor: "admin" })
      const publicacion = plan.publicaciones.find((p) => p.id === archivo.publicacionId)
      expect(publicacion?.claseId).toBe(archivo.claseId)
    }
    const ids = [...plan.publicaciones.map((p) => p.id), ...plan.archivos.map((a) => a.id)]
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("VIVO-1E2-01d: sin receptoras, el plan va vacío", () => {
    expect(
      planDeCopiasDeRecurso(original(), [], [], { ahora: AHORA, generarId: generador() }),
    ).toEqual({
      publicaciones: [],
      archivos: [],
    })
  })
})

describe("VIVO-1E2-02: las receptoras, el error y los intentos", () => {
  it("VIVO-1E2-02a: vinculadasQueReciben: solo las de la relectura tomadas y no archivadas, en orden de id y sin repetidas", () => {
    const tomadas = new Map([
      ["c", { archivada: false }],
      ["a", { archivada: false }],
      ["b", { archivada: true }],
      ["origen", { archivada: false }],
    ])
    expect(
      vinculadasQueReciben(
        [
          { claseId: "c" },
          { claseId: "b" },
          { claseId: "a" },
          { claseId: "c" },
          { claseId: "sin-tomar" },
        ],
        tomadas,
      ),
    ).toEqual(["a", "c"])
    expect(vinculadasQueReciben([], tomadas)).toEqual([])
  })

  it("VIVO-1E2-02b: errorPublicacionSinConverger: código, 500 y el texto RC-01; INTENTOS_AL_PUBLICAR es 3", () => {
    expect(errorPublicacionSinConverger()).toMatchObject({
      codigo: "PUBLICACION_SIN_CONVERGER",
      estado: 500,
      message: "No pudimos publicar el recurso. Inténtalo de nuevo.",
    })
    expect(INTENTOS_AL_PUBLICAR).toBe(3)
  })
})
