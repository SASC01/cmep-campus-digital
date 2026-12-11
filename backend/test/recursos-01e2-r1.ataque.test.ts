import { randomUUID } from "node:crypto"

import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { crearPublicacion, duplicarClase, quitarVinculo } from "../src/adapters/db/index.js"
import { COLA_MATERIAL_CREADO } from "../src/core/eventos/avisos-de-clase.js"
import { COLA_COPIAR_OBJETOS } from "../src/core/eventos/objetos.js"
import { esAppError } from "../src/core/errores.js"
import { generarCodigo } from "../src/handlers/clases/clases.js"
import { encolarLoDeLaPublicacion } from "../src/handlers/clases/muro.js"
import { procesarCopiaDeObjetos } from "../src/workers/objetos.js"
import type { AlmacenEnMemoria } from "./almacen-en-memoria.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import {
  borrarMovimientosYClasesDePrueba,
  crearClaseDePrueba,
  idDelAdminDePrueba,
} from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  adjuntoPendienteDePrueba,
  archivoParaPublicarDePrueba,
  construirAppDeGrabaciones,
  crearEscenarioDeRecursosCompartidos,
  crearVinculoDePrueba,
  ejecutorConGanchoRepetido,
  ejecutorConPausa,
  palabrasProhibidasEn,
  pedirEnVivo,
  recursosDeClase,
  urlPublicaciones,
  type EscenarioDeRecursosCompartidos,
} from "./ayudas-envivo.js"
import { crearObjetosEnMemoria } from "./objetos-en-memoria.js"

// Ataque de ENVIVO-01e2, ronda 1 (tester): los recursos de aprendizaje compartidos con las clases
// vinculadas. Duplicar una vinculada mientras se publica en su origen (la comprobación M-02 de
// duplicar, «nunca se copia desde un objeto que todavía no existe», frente a las copias que 01e2 crea
// en la vinculada; C-49 (§E-01e2.T): la publicación toma sus clases FOR NO KEY UPDATE, y ya no FOR
// SHARE compatible con el de duplicar); 21 vinculadas por 5 adjuntos (dos lotes de
// COPIAR_OBJETOS); el reintento con un vínculo que aparece y desaparece; y las llaves de más del
// maestro. Ninguna prueba llama al proveedor ni a un almacén real: el almacén y los objetos son dobles
// en memoria. Ningún bloqueo de tabla; las retenciones son las transacciones de los adaptadores, con
// sus timeouts (15 s la publicación con copias, el del duplicado), mayores que la espera real.

let app: FastifyInstance | undefined
let almacen: AlmacenEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []

beforeAll(async () => {
  const construida = await construirAppDeGrabaciones()
  app = construida.app
  almacen = construida.almacen
})

afterAll(async () => {
  // copia_de es RESTRICT: se suelta antes de borrar las clases.
  await obtenerDb().archivo.updateMany({
    where: { claseId: { in: idsClases }, copiaDe: { not: null } },
    data: { copiaDe: null },
  })
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}

const obtenerAlmacen = (): AlmacenEnMemoria => {
  if (!almacen) throw new Error("El almacén no se construyó en beforeAll")
  return almacen
}

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)

const escenario = (): Promise<EscenarioDeRecursosCompartidos> =>
  crearEscenarioDeRecursosCompartidos(idsUsuarios, idsClases)

const log = { info: () => undefined, warn: () => undefined, error: () => undefined }

const resultadoDe = async (promesa: Promise<unknown>): Promise<string> => {
  try {
    await promesa
    return "ok"
  } catch (error) {
    if (esAppError(error)) return error.codigo
    return `no-AppError: ${error instanceof Error ? error.message.slice(0, 300) : String(error)}`
  }
}

const esperar = (ms: number): Promise<void> => new Promise((resolver) => setTimeout(resolver, ms))

const seguir = <T>(promesa: Promise<T>): { promesa: Promise<T>; terminada: () => boolean } => {
  let terminada = false
  promesa.then(
    () => (terminada = true),
    () => (terminada = true),
  )
  return { promesa, terminada: () => terminada }
}

// C-49: la operación lanzada se formó detrás de la fila que retiene el proceso pid (wait_event
// transactionid o tuple, formadasDetrasDe) o ya terminó; lo que pase primero. Ninguna en 10 s es una
// precondición que falla, nunca una espera ciega.
const formadaOTerminada = async (
  pid: number,
  terminada: () => boolean,
): Promise<"formada" | "terminada"> => {
  const limite = Date.now() + 10_000
  while (Date.now() < limite) {
    if (terminada()) return "terminada"
    if ((await formadasDetrasDe(pid)) >= 1) {
      await esperar(100)
      return "formada"
    }
    await esperar(25)
  }
  throw new Error("Precondición: la publicación no se formó detrás de V1 ni terminó en 10 s")
}

// La publicación de un recurso de aprendizaje del admin, como la arma muro.ts.
const publicarDirecto = async (
  origen: string,
  archivos: ReturnType<typeof archivoParaPublicarDePrueba>[],
  ejecutor?: ReturnType<typeof obtenerDb>,
) => {
  const id = randomUUID()
  const titulo = `Ataque ${id.slice(0, 8)}`
  await crearPublicacion(
    {
      id,
      claseId: origen,
      autorId: await idDelAdminDePrueba(),
      tipo: "material",
      titulo,
      texto: "Lean la guía.",
      bloque: "aprendizaje",
      archivos,
    },
    encolarLoDeLaPublicacion("material", { publicacionId: id, claseId: origen }),
    ...(ejecutor === undefined ? [] : [ejecutor]),
  )
  return { id, titulo }
}

describe("ATQ-1E2-01 y 02: duplicar una vinculada mientras su origen publica un recurso con adjunto", () => {
  // duplicarClase toma la original FOR SHARE, comprueba que no tenga archivos en copia (M-02 de
  // ADMIN-01) y después lee sus recursos y sus archivos, cada lectura con su propia instantánea (READ
  // COMMITTED). C-49 (§E-01e2.T): la publicación con copias toma la vinculada FOR NO KEY UPDATE, que
  // choca con el FOR SHARE de duplicar: con la pausa justo después de la comprobación, la publicación
  // se forma detrás de V1 y deja su copia después de que duplicar confirma, y el duplicado no la lee.
  // Con la toma anterior (FOR SHARE, compatible) la publicación confirmaba su copia en V1 (archivos con
  // copia_de, objeto todavía sin copiar) y el duplicado la leía (T-48).
  it("ATQ-1E2-01: la copia del duplicado nunca sale de un archivo que todavía se está copiando (o duplicar responde 409 CLASE_CON_COPIAS_EN_CURSO)", async () => {
    const r = await escenario()
    const adminId = await idDelAdminDePrueba()
    const adjunto = await adjuntoPendienteDePrueba(obtenerAlmacen(), {
      claseId: r.origen,
      subidoPor: adminId,
    })
    const encoladas: string[] = []
    // C-49 (§E-01e2.T): el gancho lanza la publicación sin esperarla y vuelve cuando la publicación se
    // forma detrás de la fila de V1 que retiene duplicar (formadasDetrasDe sobre el pid de esa
    // transacción, que ejecutorConPausa lee con SELECT pg_backend_pid() dentro de ella) o cuando
    // termina, lo que pase primero. Con FOR SHARE termina sin esperar («terminada»); con
    // FOR NO KEY UPDATE se forma detrás («formada»). Si no pasa ninguna en 10 s, la precondición falla.
    const carrera: {
      publicacion: ReturnType<typeof seguir<{ id: string; titulo: string }>> | null
      como: "formada" | "terminada" | "sin lanzar"
    } = { publicacion: null, como: "sin lanzar" }
    const { ejecutor, disparado } = ejecutorConPausa("archivo.findFirst", async (pid) => {
      const publicacion = seguir(publicarDirecto(r.origen, [archivoParaPublicarDePrueba(adjunto)]))
      carrera.publicacion = publicacion
      carrera.como = await formadaOTerminada(pid, publicacion.terminada)
    })
    const duplicado: { nuevaId: string | null } = { nuevaId: null }
    const resultado = await resultadoDe(
      (async () => {
        const nueva = await duplicarClase(
          {
            claseId: r.v1,
            nombre: "Copia de V1 en carrera",
            maestroIds: [r.maestroV1.id],
            generarCodigo,
            encolarCopias: (_sql, archivoIds) => {
              encoladas.push(...archivoIds)
              return Promise.resolve()
            },
          },
          ejecutor,
        )
        if (nueva === null) throw new Error("Precondición: el duplicado no devolvió la clase")
        duplicado.nuevaId = nueva.id
        idsClases.push(nueva.id)
      })(),
    )
    if (carrera.publicacion === null) throw new Error("Precondición: la publicación se lanzó")
    const { titulo } = await carrera.publicacion.promesa
    expect(carrera.como, "Precondición: la publicación se formó detrás de V1 o terminó").not.toBe(
      "sin lanzar",
    )
    expect(disparado()).toBe(true)
    const copiaEnV1 = (await recursosDeClase(r.v1)).find((p) => p.titulo === titulo)
    expect(copiaEnV1?.archivos, "Precondición: V1 recibió la copia con su adjunto").toHaveLength(1)
    // Dos resultados aceptables: 409 CLASE_CON_COPIAS_EN_CURSO sin clase nueva, o un duplicado que no
    // copia desde un archivo en copia. Con el 409 no hay archivos del duplicado y la comprobación de
    // abajo queda vacía.
    expect(["ok", "CLASE_CON_COPIAS_EN_CURSO"]).toContain(resultado)
    expect(duplicado.nuevaId === null).toBe(resultado === "CLASE_CON_COPIAS_EN_CURSO")

    const delDuplicado = await obtenerDb().archivo.findMany({
      where: { claseId: duplicado.nuevaId ?? randomUUID(), copiaDe: { not: null } },
      select: { id: true, copiaDe: true },
    })
    const fuentes = await obtenerDb().archivo.findMany({
      where: { id: { in: delDuplicado.flatMap((a) => (a.copiaDe === null ? [] : [a.copiaDe])) } },
      select: { id: true, copiaDe: true },
    })
    const fuentesEnCopia = fuentes.filter((f) => f.copiaDe !== null).map((f) => f.id)

    // Lo que hace el worker con el duplicado si corre antes que la copia de V1: en el almacén solo
    // existe el objeto del original del origen; el de V1 todavía no.
    await procesarCopiaDeObjetos(
      { id: randomUUID(), datos: { archivoIds: encoladas } },
      { almacenDeObjetos: crearObjetosEnMemoria([adjunto.claveObjeto]), log },
    )
    const descartadas = await obtenerDb().archivo.count({
      where: { id: { in: encoladas }, estado: "descartado" },
    })
    expect(
      { fuentesEnCopia, descartadasPorElWorker: descartadas },
      "el duplicado copia desde un archivo de V1 cuyo objeto todavía no existe (M-02 de ADMIN-01)",
    ).toEqual({ fuentesEnCopia: [], descartadasPorElWorker: 0 })
  }, 60_000)

  it("ATQ-1E2-02 (control): sin carrera, duplicar V1 con la copia en curso responde 409 CLASE_CON_COPIAS_EN_CURSO", async () => {
    const r = await escenario()
    const adjunto = await adjuntoPendienteDePrueba(obtenerAlmacen(), {
      claseId: r.origen,
      subidoPor: await idDelAdminDePrueba(),
    })
    await publicarDirecto(r.origen, [archivoParaPublicarDePrueba(adjunto)])
    const resultado = await resultadoDe(
      duplicarClase({
        claseId: r.v1,
        nombre: "Copia de V1 sin carrera",
        maestroIds: [r.maestroV1.id],
        generarCodigo,
        encolarCopias: () => Promise.resolve(),
      }),
    )
    expect(resultado).toBe("CLASE_CON_COPIAS_EN_CURSO")
  }, 60_000)
})

describe("ATQ-1E2-03: 21 vinculadas por 5 adjuntos, por la API", () => {
  it("ATQ-1E2-03: 21 copias y 105 archivos en copia; COPIAR_OBJETOS en dos lotes (100 y 5) sin repetidos; 22 MATERIAL_CREADO con solo ids; procesados los lotes, ninguna copia queda en curso", async () => {
    const r = await escenario()
    const adminId = await idDelAdminDePrueba()
    const extra: string[] = []
    for (let i = 0; i < 19; i += 1) {
      const id = (
        await crearClaseDePrueba(idsClases, {
          maestroId: r.maestroV1.id,
          nombre: `Muchas ${String(i)}`,
        })
      ).id
      await crearVinculoDePrueba(id, r.origen)
      extra.push(id)
    }
    const activas = [r.v1, r.v2, ...extra]
    expect(activas).toHaveLength(21)
    const adjuntos = []
    for (let i = 0; i < 5; i += 1) {
      adjuntos.push(
        await adjuntoPendienteDePrueba(obtenerAlmacen(), {
          claseId: r.origen,
          subidoPor: adminId,
          nombre: `adjunto-${String(i)}.pdf`,
        }),
      )
    }
    const respuesta = await pedir({
      method: "POST",
      url: urlPublicaciones(r.origen),
      token: r.e.tokenAdmin,
      payload: {
        tipo: "material",
        titulo: "Guía con cinco adjuntos",
        texto: "Lean la guía.",
        temaId: null,
        archivoIds: adjuntos.map((a) => a.id),
      },
    })
    expect(respuesta.statusCode, respuesta.body).toBe(201)
    expect(palabrasProhibidasEn(respuesta)).toEqual([])
    const originalId = respuesta.json<{ publicacion: { id: string } }>().publicacion.id

    const copias = await obtenerDb().publicacion.findMany({
      where: { claseId: { in: [...activas, r.v3] }, titulo: "Guía con cinco adjuntos" },
      select: { id: true, claseId: true },
    })
    expect(copias.map((c) => c.claseId).sort()).toEqual([...activas].sort())
    const archivos = await obtenerDb().archivo.findMany({
      where: { publicacionId: { in: copias.map((c) => c.id) } },
      select: { id: true, copiaDe: true, claseId: true, claveObjeto: true },
    })
    expect(archivos).toHaveLength(105)
    expect(new Set(archivos.map((a) => a.claveObjeto)).size).toBe(105)
    expect(archivos.every((a) => a.claveObjeto.startsWith(`materiales/${a.claseId}/`))).toBe(true)

    const lotes = await obtenerDb().$queryRaw<{ datos: { archivoIds: string[] } }[]>`
      SELECT data AS datos FROM pgboss.job
      WHERE name = ${COLA_COPIAR_OBJETOS}
        AND jsonb_exists_any(data -> 'archivoIds', ${archivos.map((a) => a.id)}::text[])`
    expect(lotes.map((l) => l.datos.archivoIds.length).sort((a, b) => a - b)).toEqual([5, 100])
    const encolados = lotes.flatMap((l) => l.datos.archivoIds)
    expect(new Set(encolados).size).toBe(105)
    expect([...encolados].sort()).toEqual(archivos.map((a) => a.id).sort())

    const avisos = await obtenerDb().$queryRaw<{ id: string; datos: Record<string, unknown> }[]>`
      SELECT id::text AS id, data AS datos FROM pgboss.job
      WHERE name = ${COLA_MATERIAL_CREADO}
        AND id = ANY(${[originalId, ...copias.map((c) => c.id)]}::uuid[])`
    expect(avisos).toHaveLength(22)
    for (const aviso of avisos) {
      expect(Object.keys(aviso.datos).sort()).toEqual(["claseId", "publicacionId"])
      expect(JSON.stringify(aviso.datos)).not.toMatch(/guía|@|Guía/iu)
    }

    const objetos = crearObjetosEnMemoria(adjuntos.map((a) => a.claveObjeto))
    for (const lote of lotes) {
      await procesarCopiaDeObjetos(
        { id: randomUUID(), datos: lote.datos },
        { almacenDeObjetos: objetos, log },
      )
    }
    const enCurso = await obtenerDb().archivo.count({
      where: { id: { in: archivos.map((a) => a.id) }, copiaDe: { not: null } },
    })
    const descartados = await obtenerDb().archivo.count({
      where: { id: { in: archivos.map((a) => a.id) }, estado: "descartado" },
    })
    expect({ enCurso, descartados }).toEqual({ enCurso: 0, descartados: 0 })
  }, 120_000)
})

describe("ATQ-1E2-04: el reintento con un vínculo que aparece y desaparece", () => {
  it("ATQ-1E2-04: el vínculo de W aparece en el primer intento y se quita en el segundo: dos intentos, V1 y V2 reciben, W no, y nada queda a medias", async () => {
    const r = await escenario()
    const w = (
      await crearClaseDePrueba(idsClases, { maestroId: r.maestroV1.id, nombre: "W fugaz" })
    ).id
    // 1: primera lectura del primer intento (aparece W). 2: la relectura lo ve sin tomar: se revierte.
    // 3: primera lectura del segundo intento, que ya lo trae; en el gancho se quita (W no está tomada
    // todavía). 4: la relectura, sin W.
    const { ejecutor, llamadas } = ejecutorConGanchoRepetido(
      "claseVinculada.findMany",
      async (numero) => {
        if (numero === 1) await crearVinculoDePrueba(w, r.origen)
        if (numero === 3) await quitarVinculo(w)
      },
    )
    const { id, titulo } = await publicarDirecto(r.origen, [], ejecutor)
    expect(llamadas()).toBe(4)
    expect(await obtenerDb().publicacion.count({ where: { id } })).toBe(1)
    for (const [claseId, esperadas] of [
      [r.v1, 1],
      [r.v2, 1],
      [r.v3, 0],
      [w, 0],
    ] as const) {
      expect(
        (await recursosDeClase(claseId)).filter((p) => p.titulo === titulo),
        claseId,
      ).toHaveLength(esperadas)
    }
  }, 60_000)
})

describe("ATQ-1E2-05: las llaves de más del maestro", () => {
  it("ATQ-1E2-05: el maestro del origen publica un material con bloque, vinculadas y copiar en el cuerpo: queda como recurso del docente y no se copia", async () => {
    const r = await escenario()
    const respuesta = await pedir({
      method: "POST",
      url: urlPublicaciones(r.origen),
      token: r.e.tokenMaestro,
      payload: {
        tipo: "material",
        titulo: "Del docente con llaves de más",
        texto: "Notas.",
        temaId: null,
        archivoIds: [],
        bloque: "aprendizaje",
        vinculadas: [r.v1, r.v2],
        copiar: true,
        claseId: r.v1,
      },
    })
    expect(respuesta.statusCode, respuesta.body).toBe(201)
    const original = await obtenerDb().publicacion.findMany({
      where: { titulo: "Del docente con llaves de más" },
      select: { claseId: true, bloque: true },
    })
    expect(original).toEqual([{ claseId: r.origen, bloque: "docente" }])
    for (const claseId of [r.v1, r.v2, r.v3]) {
      expect(
        (await recursosDeClase(claseId)).filter(
          (p) => p.titulo === "Del docente con llaves de más",
        ),
        claseId,
      ).toEqual([])
    }
  })
})
