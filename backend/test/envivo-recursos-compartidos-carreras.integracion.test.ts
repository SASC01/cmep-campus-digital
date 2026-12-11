import { randomUUID } from "node:crypto"

import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import {
  borrarClaseDefinitivamente,
  crearPublicacion,
  duplicarClase,
  quitarVinculo,
  registrarGrabaciones,
  vincularClase,
} from "../src/adapters/db/index.js"
import { COLA_MATERIAL_CREADO } from "../src/core/eventos/avisos-de-clase.js"
import { esAppError } from "../src/core/errores.js"
import { generarCodigo } from "../src/handlers/clases/clases.js"
import { encolarLoDeLaPublicacion } from "../src/handlers/clases/muro.js"
import type { AlmacenEnMemoria } from "./almacen-en-memoria.js"
import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { archivarClaseDePrueba } from "./ayudas-clases-archivadas.js"
import {
  borrarMovimientosYClasesDePrueba,
  crearClaseDePrueba,
  idDelAdminDePrueba,
} from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  adjuntoPendienteDePrueba,
  archivoParaPublicarDePrueba,
  borrarGrabacionesDePrueba,
  callbacksDelBorradoQueGuardan,
  construirAppDeGrabaciones,
  crearEscenarioDeRecursosCompartidos,
  crearSesionDePrueba,
  crearVinculoDePrueba,
  ejecutorConGanchoRepetido,
  ejecutorConPausa,
  ejecutorQueCuentaTransacciones,
  leerGrabacionPorRecordId,
  recursosDeClase,
  trabajosQueMencionan,
  type EscenarioDeRecursosCompartidos,
} from "./ayudas-envivo.js"

// ENVIVO-01e2. VIVO-1E2-07 a VIVO-1E2-10 (§E-01e2.3): las carreras de publicar un recurso de
// aprendizaje con vincular, quitar, cambiar de origen, archivar, restaurar, el borrado definitivo, otra
// publicación y los temas de la vinculada, y el reintento agotado; y, por T-48 (§E-01e2.T), VIVO-1E2-13
// (publicar y duplicar V1) y VIVO-1E2-14 (publicar y el registro de grabaciones), con la toma de la
// publicación FOR NO KEY UPDATE. Siguen "Bloqueos en las pruebas":
// la segunda operación se da por formada solo cuando formadasDetrasDe la ve esperando la fila que
// retiene la primera; las transacciones de la prueba pasan un timeout explícito (15 s) mayor que la
// espera más larga (10 s). Ningún bloqueo de tabla. El callback es encolarLoDeLaPublicacion, así las
// carreras también ven los trabajos.

let app: FastifyInstance | undefined
let almacen: AlmacenEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
// VIVO-1E2-14: las grabaciones de este archivo llevan esta marca en su recordID y se borran antes que
// las clases (no caen con ellas).
const marca = `carreras-1e2-${randomUUID().slice(0, 8)}`
let siguiente = 0
const nuevoRecordId = (): string => {
  siguiente += 1
  return `${marca}-${String(siguiente)}`
}

beforeAll(async () => {
  const construida = await construirAppDeGrabaciones()
  app = construida.app
  almacen = construida.almacen
})

afterAll(async () => {
  await borrarGrabacionesDePrueba(marca)
  await obtenerDb().archivo.updateMany({
    where: { claseId: { in: idsClases }, copiaDe: { not: null } },
    data: { copiaDe: null },
  })
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

const obtenerAlmacen = (): AlmacenEnMemoria => {
  if (!almacen) throw new Error("El almacén no se construyó en beforeAll")
  return almacen
}

const escenario = (): Promise<EscenarioDeRecursosCompartidos> =>
  crearEscenarioDeRecursosCompartidos(idsUsuarios, idsClases)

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

const codigoDelError = async (promesa: Promise<unknown>): Promise<string | null> => {
  try {
    await promesa
    return null
  } catch (error) {
    if (esAppError(error)) return error.codigo
    throw error
  }
}

// La publicación de un recurso de aprendizaje del admin, como la arma muro.ts.
const publicarDirecto = async (
  origen: string,
  {
    titulo = `Carrera ${randomUUID().slice(0, 8)}`,
    archivos = [] as ReturnType<typeof archivoParaPublicarDePrueba>[],
    ejecutor,
  }: {
    titulo?: string
    archivos?: ReturnType<typeof archivoParaPublicarDePrueba>[]
    ejecutor?: ReturnType<typeof obtenerDb>
  } = {},
) => {
  const id = randomUUID()
  const adminId = await idDelAdminDePrueba()
  const publicacion = crearPublicacion(
    {
      id,
      claseId: origen,
      autorId: adminId,
      tipo: "material",
      titulo,
      texto: "Lean la guía.",
      bloque: "aprendizaje",
      archivos,
    },
    encolarLoDeLaPublicacion("material", { publicacionId: id, claseId: origen }),
    ...(ejecutor === undefined ? [] : [ejecutor]),
  )
  return { id, titulo, publicacion }
}

const copiasEn = async (claseId: string, titulo: string) =>
  (await recursosDeClase(claseId)).filter((r) => r.titulo === titulo)

// Una transacción de la prueba que retiene la fila de una clase (FOR NO KEY UPDATE, como
// bloquearClase) mientras corre `cambio` y, dentro, lanza la otra operación y espera a que se forme.
const conClaseRetenida = async <T>(
  claseId: string,
  cambio: (
    tx: Parameters<Parameters<ReturnType<typeof obtenerDb>["$transaction"]>[0]>[0],
  ) => Promise<void>,
  lanzar: () => Promise<T>,
): Promise<Promise<T>> => {
  let lanzada: ReturnType<typeof seguir<T>> | undefined
  await obtenerDb().$transaction(
    async (tx) => {
      await tx.clase.updateMany({ where: { id: claseId }, data: { actualizadoEn: new Date() } })
      await cambio(tx)
      const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
      if (propio === undefined) throw new Error("Precondición: el pid de la retención")
      lanzada = seguir(lanzar())
      await esperarFormada(propio.pid, lanzada.terminada)
      expect(lanzada.terminada(), "La otra operación esperó la fila de la clase").toBe(false)
    },
    { timeout: 15_000, maxWait: 5_000 },
  )
  if (lanzada === undefined) throw new Error("Precondición: la otra operación se lanzó")
  return lanzada.promesa
}

describe("VIVO-1E2-07: publicar y vincular a la vez", () => {
  it("VIVO-1E2-07 (a): el PUT V→O retiene sus filas y la publicación se forma detrás: reintenta una vez y V recibe la copia", async () => {
    const r = await escenario()
    const nueva = (await crearClaseDePrueba(idsClases, { maestroId: r.e.maestro.id })).id
    const contador = ejecutorQueCuentaTransacciones()
    let publicacion: ReturnType<typeof seguir<unknown>> | undefined
    let titulo = ""
    const { ejecutor, disparado } = ejecutorConPausa("claseVinculada.findUnique", async (pid) => {
      const lanzada = await publicarDirecto(r.origen, { ejecutor: contador.ejecutor })
      titulo = lanzada.titulo
      publicacion = seguir(lanzada.publicacion)
      await esperarFormada(pid, publicacion.terminada)
      expect(publicacion.terminada(), "La publicación esperó la fila del origen").toBe(false)
    })
    await vincularClase({ claseId: nueva, origenId: r.origen }, ejecutor)
    expect(disparado()).toBe(true)
    if (publicacion === undefined) throw new Error("Precondición: la publicación se lanzó")
    await publicacion.promesa
    expect(contador.transacciones()).toBe(2)
    expect(await copiasEn(nueva, titulo)).toHaveLength(1)
    expect(await copiasEn(r.v1, titulo)).toHaveLength(1)
  }, 60_000)

  it("VIVO-1E2-07 (b): la publicación retiene sus clases y el PUT se forma detrás: V no recibe la copia", async () => {
    const r = await escenario()
    const nueva = (await crearClaseDePrueba(idsClases, { maestroId: r.e.maestro.id })).id
    let vinculo: ReturnType<typeof seguir<unknown>> | undefined
    const { ejecutor, disparado } = ejecutorConPausa("publicacion.create", async (pid) => {
      vinculo = seguir(vincularClase({ claseId: nueva, origenId: r.origen }))
      await esperarFormada(pid, vinculo.terminada)
      expect(vinculo.terminada(), "El PUT esperó la fila del origen").toBe(false)
    })
    const { titulo, publicacion } = await publicarDirecto(r.origen, { ejecutor })
    await publicacion
    expect(disparado()).toBe(true)
    if (vinculo === undefined) throw new Error("Precondición: el PUT se lanzó")
    await vinculo.promesa
    expect(await copiasEn(nueva, titulo)).toEqual([])
    expect(await copiasEn(r.v1, titulo)).toHaveLength(1)
  }, 60_000)
})

describe("VIVO-1E2-08: publicar y quitar, cambiar de origen, archivar o restaurar la vinculada", () => {
  it("VIVO-1E2-08: quitar el vínculo primero: V1 no recibe; publicar primero: V1 la recibe y la conserva", async () => {
    const r = await escenario()
    let publicacion: ReturnType<typeof seguir<unknown>> | undefined
    let titulo = ""
    const pausa = ejecutorConPausa("claseVinculada.deleteMany", async (pid) => {
      const lanzada = await publicarDirecto(r.origen)
      titulo = lanzada.titulo
      publicacion = seguir(lanzada.publicacion)
      await esperarFormada(pid, publicacion.terminada)
    })
    await quitarVinculo(r.v1, pausa.ejecutor)
    if (publicacion === undefined) throw new Error("Precondición: la publicación se lanzó")
    await publicacion.promesa
    expect(await copiasEn(r.v1, titulo)).toEqual([])
    expect(await copiasEn(r.v2, titulo)).toHaveLength(1)

    const otro = await escenario()
    let quitar: ReturnType<typeof seguir<unknown>> | undefined
    const pausa2 = ejecutorConPausa("publicacion.create", async (pid) => {
      quitar = seguir(quitarVinculo(otro.v1))
      await esperarFormada(pid, quitar.terminada)
    })
    const segunda = await publicarDirecto(otro.origen, { ejecutor: pausa2.ejecutor })
    await segunda.publicacion
    if (quitar === undefined) throw new Error("Precondición: quitar se lanzó")
    await quitar.promesa
    expect(await copiasEn(otro.v1, segunda.titulo)).toHaveLength(1)
  }, 60_000)

  it("VIVO-1E2-08: cambiar el origen de V1 primero: no recibe; publicar primero: la recibe", async () => {
    const r = await escenario()
    const nuevoOrigen = (await crearClaseDePrueba(idsClases, { maestroId: r.e.maestro.id })).id
    let publicacion: ReturnType<typeof seguir<unknown>> | undefined
    let titulo = ""
    const pausa = ejecutorConPausa("claseVinculada.findUnique", async (pid) => {
      const lanzada = await publicarDirecto(r.origen)
      titulo = lanzada.titulo
      publicacion = seguir(lanzada.publicacion)
      await esperarFormada(pid, publicacion.terminada)
    })
    await vincularClase({ claseId: r.v1, origenId: nuevoOrigen }, pausa.ejecutor)
    if (publicacion === undefined) throw new Error("Precondición: la publicación se lanzó")
    await publicacion.promesa
    expect(await copiasEn(r.v1, titulo)).toEqual([])

    const otro = await escenario()
    const otroNuevo = (await crearClaseDePrueba(idsClases, { maestroId: otro.e.maestro.id })).id
    let cambio: ReturnType<typeof seguir<unknown>> | undefined
    const pausa2 = ejecutorConPausa("publicacion.create", async (pid) => {
      cambio = seguir(vincularClase({ claseId: otro.v1, origenId: otroNuevo }))
      await esperarFormada(pid, cambio.terminada)
    })
    const segunda = await publicarDirecto(otro.origen, { ejecutor: pausa2.ejecutor })
    await segunda.publicacion
    if (cambio === undefined) throw new Error("Precondición: el cambio se lanzó")
    await cambio.promesa
    expect(await copiasEn(otro.v1, segunda.titulo)).toHaveLength(1)
  }, 60_000)

  it("VIVO-1E2-08: archivar V1 primero: no recibe; publicar primero: la recibe", async () => {
    const r = await escenario()
    const archivarPrimero = await conClaseRetenida(
      r.v1,
      async (tx) => {
        await tx.clase.update({
          where: { id: r.v1 },
          data: { activa: false, archivadaEn: new Date() },
          select: { id: true },
        })
      },
      () => publicarDirecto(r.origen).then(async (l) => ({ ...l, resultado: await l.publicacion })),
    )
    const { titulo } = await archivarPrimero
    expect(await copiasEn(r.v1, titulo)).toEqual([])

    const otro = await escenario()
    let archivo: ReturnType<typeof seguir<unknown>> | undefined
    const pausa = ejecutorConPausa("publicacion.create", async (pid) => {
      archivo = seguir(archivarClaseDePrueba(otro.v1))
      await esperarFormada(pid, archivo.terminada)
    })
    const segunda = await publicarDirecto(otro.origen, { ejecutor: pausa.ejecutor })
    await segunda.publicacion
    if (archivo === undefined) throw new Error("Precondición: archivar se lanzó")
    await archivo.promesa
    expect(await copiasEn(otro.v1, segunda.titulo)).toHaveLength(1)
  }, 60_000)

  it("VIVO-1E2-08: restaurar V3 primero: la recibe; publicar primero: no la recibe (DH-43 a)", async () => {
    const r = await escenario()
    const restaurarPrimero = await conClaseRetenida(
      r.v3,
      async (tx) => {
        await tx.clase.update({
          where: { id: r.v3 },
          data: { activa: true, archivadaEn: null },
          select: { id: true },
        })
      },
      () => publicarDirecto(r.origen).then(async (l) => ({ ...l, resultado: await l.publicacion })),
    )
    const { titulo } = await restaurarPrimero
    expect(await copiasEn(r.v3, titulo)).toHaveLength(1)

    const otro = await escenario()
    let restaurar: ReturnType<typeof seguir<unknown>> | undefined
    const pausa = ejecutorConPausa("publicacion.create", async (pid) => {
      restaurar = seguir(
        obtenerDb().clase.update({
          where: { id: otro.v3 },
          data: { activa: true, archivadaEn: null },
          select: { id: true },
        }),
      )
      await esperarFormada(pid, restaurar.terminada)
    })
    const segunda = await publicarDirecto(otro.origen, { ejecutor: pausa.ejecutor })
    await segunda.publicacion
    if (restaurar === undefined) throw new Error("Precondición: restaurar se lanzó")
    await restaurar.promesa
    expect(await copiasEn(otro.v3, segunda.titulo)).toEqual([])
  }, 60_000)
})

describe("VIVO-1E2-09: publicar y el borrado definitivo, dos publicaciones y los temas de la vinculada", () => {
  it("VIVO-1E2-09 (a): el origen se archiva y se borra antes de la toma: 403 SIN_ACCESO_A_LA_CLASE, sin filas ni trabajos", async () => {
    const r = await escenario()
    const cbs = callbacksDelBorradoQueGuardan()
    const pausa = ejecutorConPausa("claseVinculada.findMany", async () => {
      await archivarClaseDePrueba(r.origen)
      await borrarClaseDefinitivamente({ claseId: r.origen, confirmado: true, ...cbs.callbacks })
    })
    const { id, publicacion } = await publicarDirecto(r.origen, { ejecutor: pausa.ejecutor })
    expect(await codigoDelError(publicacion)).toBe("SIN_ACCESO_A_LA_CLASE")
    expect(pausa.disparado()).toBe(true)
    expect(await obtenerDb().publicacion.count({ where: { id } })).toBe(0)
    expect(await trabajosQueMencionan(COLA_MATERIAL_CREADO, id)).toEqual([])
  }, 60_000)

  const borradoDetras = async (conAdjunto: boolean) => {
    const r = await escenario()
    const adminId = await idDelAdminDePrueba()
    const archivos = conAdjunto
      ? [
          archivoParaPublicarDePrueba(
            await adjuntoPendienteDePrueba(obtenerAlmacen(), {
              claseId: r.origen,
              subidoPor: adminId,
            }),
          ),
        ]
      : []
    await archivarClaseDePrueba(r.origen)
    const cbs = callbacksDelBorradoQueGuardan()
    let borrado: ReturnType<typeof seguir<string | null>> | undefined
    const pausa = ejecutorConPausa("publicacion.create", async (pid) => {
      borrado = seguir(
        codigoDelError(
          borrarClaseDefinitivamente({ claseId: r.origen, confirmado: true, ...cbs.callbacks }),
        ),
      )
      await esperarFormada(pid, borrado.terminada)
      expect(borrado.terminada(), "El borrado esperó la fila del origen").toBe(false)
    })
    const { titulo, publicacion } = await publicarDirecto(r.origen, {
      archivos,
      ejecutor: pausa.ejecutor,
    })
    await publicacion
    if (borrado === undefined) throw new Error("Precondición: el borrado se lanzó")
    return { r, titulo, codigo: await borrado.promesa }
  }

  it("VIVO-1E2-09 (b): con el origen archivado y un adjunto, la publicación retiene el origen y el borrado se forma detrás: 409 CLASE_CON_COPIAS_EN_CURSO", async () => {
    const { r, titulo, codigo } = await borradoDetras(true)
    expect(codigo).toBe("CLASE_CON_COPIAS_EN_CURSO")
    expect(await obtenerDb().clase.count({ where: { id: r.origen } })).toBe(1)
    expect(await copiasEn(r.v1, titulo)).toHaveLength(1)
  }, 60_000)

  it("VIVO-1E2-09 (b, control sin adjunto): sin copia_de el borrado sigue; el origen se borra y la copia de V1 queda intacta", async () => {
    const { r, titulo, codigo } = await borradoDetras(false)
    expect(codigo).toBeNull()
    expect(await obtenerDb().clase.count({ where: { id: r.origen } })).toBe(0)
    expect(await copiasEn(r.v1, titulo)).toHaveLength(1)
  }, 60_000)

  it("VIVO-1E2-09: publicar y el borrado definitivo de V3 (archivada), en los dos órdenes: sin error y sin copia", async () => {
    const r = await escenario()
    const cbs = callbacksDelBorradoQueGuardan()
    let publicacion: ReturnType<typeof seguir<unknown>> | undefined
    const pausa = ejecutorConPausa("archivo.findFirst", async (pid) => {
      publicacion = seguir((await publicarDirecto(r.origen)).publicacion)
      await esperarFormada(pid, publicacion.terminada)
    })
    await borrarClaseDefinitivamente(
      { claseId: r.v3, confirmado: true, ...cbs.callbacks },
      pausa.ejecutor,
    )
    if (publicacion === undefined) throw new Error("Precondición: la publicación se lanzó")
    await publicacion.promesa
    expect(await obtenerDb().clase.count({ where: { id: r.v3 } })).toBe(0)

    const otro = await escenario()
    let borrado: ReturnType<typeof seguir<unknown>> | undefined
    const pausa2 = ejecutorConPausa("publicacion.create", async (pid) => {
      borrado = seguir(
        borrarClaseDefinitivamente({ claseId: otro.v3, confirmado: true, ...cbs.callbacks }),
      )
      await esperarFormada(pid, borrado.terminada)
    })
    const segunda = await publicarDirecto(otro.origen, { ejecutor: pausa2.ejecutor })
    await segunda.publicacion
    if (borrado === undefined) throw new Error("Precondición: el borrado se lanzó")
    await borrado.promesa
    expect(await obtenerDb().clase.count({ where: { id: otro.v3 } })).toBe(0)
    expect(await copiasEn(otro.v1, segunda.titulo)).toHaveLength(1)
  }, 60_000)

  // §E-01e2.T (T-48): la toma es FOR NO KEY UPDATE, que choca consigo misma; la segunda publicación
  // se forma detrás y deja su copia cuando la primera confirma. Un 40P01 o un 23503 no es AppError y
  // haría fallar el caso al esperar la promesa.
  it("VIVO-1E2-09: dos publicaciones a la vez en el origen van en serie: la segunda se forma detrás de la fila de una clase que la primera retiene, y las dos dejan su copia en V1, sin 40P01", async () => {
    const r = await escenario()
    let otra: ReturnType<typeof seguir<unknown>> | undefined
    let otroTitulo = ""
    const pausa = ejecutorConPausa("publicacion.create", async (pid) => {
      const lanzada = await publicarDirecto(r.origen)
      otroTitulo = lanzada.titulo
      otra = seguir(lanzada.publicacion)
      await esperarFormada(pid, otra.terminada)
      expect(otra.terminada(), "La segunda publicación esperó la fila de una clase").toBe(false)
    })
    const primera = await publicarDirecto(r.origen, { ejecutor: pausa.ejecutor })
    await primera.publicacion
    expect(pausa.disparado()).toBe(true)
    if (otra === undefined) throw new Error("Precondición: la segunda publicación se lanzó")
    await otra.promesa
    expect(await copiasEn(r.v1, primera.titulo)).toHaveLength(1)
    expect(await copiasEn(r.v1, otroTitulo)).toHaveLength(1)
    expect(await copiasEn(r.v2, primera.titulo)).toHaveLength(1)
    expect(await copiasEn(r.v2, otroTitulo)).toHaveLength(1)
  }, 60_000)

  type Tx = Parameters<Parameters<ReturnType<typeof obtenerDb>["$transaction"]>[0]>[0]
  const casosDeTema: {
    nombre: string
    antes: (tx: Tx, v1: string) => Promise<void>
    temaPrimero: boolean
    preparar?: (v1: string) => Promise<void>
  }[] = [
    {
      nombre: "crear el tema, primero",
      temaPrimero: true,
      antes: async (tx, v1) => {
        await tx.tema.create({ data: { claseId: v1, nombre: "Unidad Tres", orden: 0 } })
      },
    },
    {
      nombre: "crear el tema, después",
      temaPrimero: false,
      antes: async (tx, v1) => {
        await tx.tema.create({ data: { claseId: v1, nombre: "Unidad Tres", orden: 0 } })
      },
    },
    {
      nombre: "renombrar el tema, primero",
      temaPrimero: true,
      preparar: async (v1) => {
        await obtenerDb().tema.create({ data: { claseId: v1, nombre: "Otra", orden: 0 } })
      },
      antes: async (tx, v1) => {
        await tx.tema.updateMany({ where: { claseId: v1 }, data: { nombre: "Unidad Tres" } })
      },
    },
    {
      nombre: "renombrar el tema, después",
      temaPrimero: false,
      preparar: async (v1) => {
        await obtenerDb().tema.create({ data: { claseId: v1, nombre: "Otra", orden: 0 } })
      },
      antes: async (tx, v1) => {
        await tx.tema.updateMany({ where: { claseId: v1 }, data: { nombre: "Unidad Tres" } })
      },
    },
    {
      nombre: "borrar el tema, primero",
      temaPrimero: true,
      preparar: async (v1) => {
        await obtenerDb().tema.create({ data: { claseId: v1, nombre: "Unidad Tres", orden: 0 } })
      },
      antes: async (tx, v1) => {
        await tx.tema.deleteMany({ where: { claseId: v1 } })
      },
    },
    {
      nombre: "borrar el tema, después",
      temaPrimero: false,
      preparar: async (v1) => {
        await obtenerDb().tema.create({ data: { claseId: v1, nombre: "Unidad Tres", orden: 0 } })
      },
      antes: async (tx, v1) => {
        await tx.tema.deleteMany({ where: { claseId: v1 } })
      },
    },
  ]

  for (const caso of casosDeTema) {
    it(`VIVO-1E2-09 (tema de la vinculada): ${caso.nombre}`, async () => {
      const r = await escenario()
      const temaO = await obtenerDb().tema.create({
        data: { claseId: r.origen, nombre: "Unidad Tres", orden: 0 },
        select: { id: true },
      })
      await caso.preparar?.(r.v1)
      const adminId = await idDelAdminDePrueba()
      const titulo = `Tema ${randomUUID().slice(0, 8)}`
      const publicarConTema = (ejecutor?: ReturnType<typeof obtenerDb>) => {
        const id = randomUUID()
        return crearPublicacion(
          {
            id,
            claseId: r.origen,
            autorId: adminId,
            tipo: "material",
            titulo,
            texto: "",
            temaId: temaO.id,
            bloque: "aprendizaje",
          },
          encolarLoDeLaPublicacion("material", { publicacionId: id, claseId: r.origen }),
          ...(ejecutor === undefined ? [] : [ejecutor]),
        )
      }
      // Una escritura de temas en V1 como la hace la ruta: con la fila de V1 tomada (bloquearClase).
      const escribirTema = () =>
        obtenerDb().$transaction(
          async (tx) => {
            await tx.clase.updateMany({ where: { id: r.v1 }, data: { actualizadoEn: new Date() } })
            await caso.antes(tx, r.v1)
          },
          { timeout: 15_000 },
        )
      if (caso.temaPrimero) {
        await await conClaseRetenida(
          r.v1,
          (tx) => caso.antes(tx, r.v1),
          () => publicarConTema(),
        )
      } else {
        let escritura: ReturnType<typeof seguir<unknown>> | undefined
        const pausa = ejecutorConPausa("publicacion.create", async (pid) => {
          escritura = seguir(escribirTema())
          await esperarFormada(pid, escritura.terminada)
          expect(escritura.terminada(), "La escritura del tema esperó la fila de V1").toBe(false)
        })
        await publicarConTema(pausa.ejecutor)
        if (escritura === undefined) throw new Error("Precondición: la escritura se lanzó")
        await escritura.promesa
      }
      const [copia] = await copiasEn(r.v1, titulo)
      if (copia === undefined) throw new Error("Precondición: la copia")
      const temaDeV1 = await obtenerDb().tema.findFirst({
        where: { claseId: r.v1, nombre: "Unidad Tres" },
        select: { id: true },
      })
      const conTema =
        caso.nombre === "crear el tema, primero" || caso.nombre === "renombrar el tema, primero"
      expect(copia.temaId, caso.nombre).toBe(conTema ? (temaDeV1?.id ?? "falta") : null)
    }, 60_000)
  }
})

describe("VIVO-1E2-13: publicar y duplicar V1 a la vez (T-48, §E-01e2.T)", () => {
  // duplicarClase toma V1 FOR SHARE, comprueba que no tenga archivos en copia (M-02 de ADMIN-01) y
  // después lee sus recursos y archivos. La publicación toma V1 FOR NO KEY UPDATE, que choca con ese
  // FOR SHARE: las dos van en serie y duplicar nunca lee una copia que todavía se está copiando.
  const duplicarV1 = (
    r: EscenarioDeRecursosCompartidos,
    nombre: string,
    encoladas: string[],
    ejecutor?: ReturnType<typeof obtenerDb>,
  ) =>
    duplicarClase(
      {
        claseId: r.v1,
        nombre,
        maestroIds: [r.maestroV1.id],
        generarCodigo,
        encolarCopias: (_sql, archivoIds) => {
          encoladas.push(...archivoIds)
          return Promise.resolve()
        },
      },
      ...(ejecutor === undefined ? [] : [ejecutor]),
    )

  const adjuntoDelOrigen = async (r: EscenarioDeRecursosCompartidos) =>
    archivoParaPublicarDePrueba(
      await adjuntoPendienteDePrueba(obtenerAlmacen(), {
        claseId: r.origen,
        subidoPor: await idDelAdminDePrueba(),
      }),
    )

  it("VIVO-1E2-13 (a): duplicar retiene V1 después de su comprobación de copias en curso y la publicación se forma detrás: el duplicado no tiene la copia nueva ni copia desde un archivo en copia; al soltar, V1 recibe su copia", async () => {
    const r = await escenario()
    const archivo = await adjuntoDelOrigen(r)
    const encoladas: string[] = []
    let publicacion: ReturnType<typeof seguir<unknown>> | undefined
    let titulo = ""
    const pausa = ejecutorConPausa("archivo.findFirst", async (pid) => {
      const lanzada = await publicarDirecto(r.origen, { archivos: [archivo] })
      titulo = lanzada.titulo
      publicacion = seguir(lanzada.publicacion)
      await esperarFormada(pid, publicacion.terminada)
      expect(publicacion.terminada(), "La publicación esperó la fila de V1").toBe(false)
    })
    const nueva = await duplicarV1(r, "Copia de V1, VIVO-1E2-13 (a)", encoladas, pausa.ejecutor)
    expect(pausa.disparado()).toBe(true)
    if (nueva === null) throw new Error("Precondición: el duplicado devolvió la clase")
    idsClases.push(nueva.id)
    if (publicacion === undefined) throw new Error("Precondición: la publicación se lanzó")
    await publicacion.promesa

    expect(await copiasEn(nueva.id, titulo)).toEqual([])
    const delDuplicado = await obtenerDb().archivo.findMany({
      where: { claseId: nueva.id, copiaDe: { not: null } },
      select: { copiaDe: true },
    })
    const fuentesEnCopia = await obtenerDb().archivo.count({
      where: {
        id: { in: delDuplicado.flatMap((a) => (a.copiaDe === null ? [] : [a.copiaDe])) },
        copiaDe: { not: null },
      },
    })
    expect(fuentesEnCopia).toBe(0)
    const [copia] = await copiasEn(r.v1, titulo)
    expect(copia?.archivos, "V1 recibe su copia con el adjunto").toHaveLength(1)
  }, 60_000)

  it("VIVO-1E2-13 (b): la publicación retiene sus clases y duplicar se forma detrás: 409 CLASE_CON_COPIAS_EN_CURSO, sin clase nueva ni trabajos", async () => {
    const r = await escenario()
    const archivo = await adjuntoDelOrigen(r)
    const encoladas: string[] = []
    const nombre = `Copia de V1, VIVO-1E2-13 (b) ${randomUUID().slice(0, 8)}`
    let duplicado: ReturnType<typeof seguir<string | null>> | undefined
    let esperoLaFila = false
    const pausa = ejecutorConPausa("publicacion.createMany", async (pid) => {
      duplicado = seguir(codigoDelError(duplicarV1(r, nombre, encoladas)))
      await esperarFormada(pid, duplicado.terminada)
      esperoLaFila = !duplicado.terminada()
    })
    const { titulo, publicacion } = await publicarDirecto(r.origen, {
      archivos: [archivo],
      ejecutor: pausa.ejecutor,
    })
    await publicacion
    expect(pausa.disparado()).toBe(true)
    if (duplicado === undefined) throw new Error("Precondición: duplicar se lanzó")
    const codigo = await duplicado.promesa
    // Una clase creada por error queda registrada para la limpieza antes de afirmar que no existe.
    const creadas = await obtenerDb().clase.findMany({ where: { nombre }, select: { id: true } })
    idsClases.push(...creadas.map((c) => c.id))
    expect(esperoLaFila, "Duplicar esperó la fila de V1").toBe(true)
    expect(codigo).toBe("CLASE_CON_COPIAS_EN_CURSO")
    expect(creadas).toEqual([])
    expect(encoladas).toEqual([])
    expect(await copiasEn(r.v1, titulo)).toHaveLength(1)
  }, 60_000)
})

describe("VIVO-1E2-14: publicar y el registro de grabaciones a la vez (§E-01e2.T)", () => {
  const registrarEnElOrigen = async (
    r: EscenarioDeRecursosCompartidos,
    ejecutor?: ReturnType<typeof obtenerDb>,
  ) => {
    const sesion = await crearSesionDePrueba({
      claseId: r.origen,
      creadoPor: r.e.maestro.id,
      abiertaEn: new Date(),
    })
    const recordId = nuevoRecordId()
    const inicio = new Date(Date.now() - 3_600_000)
    const registro = registrarGrabaciones(
      [{ recordId, meetingId: sesion.meetingId, inicio, fin: new Date(inicio.getTime() + 60_000) }],
      ...(ejecutor === undefined ? [] : [ejecutor]),
    )
    return { recordId, registro }
  }

  const referenciasDe = async (recordId: string): Promise<string[]> => {
    const grabacion = await leerGrabacionPorRecordId(recordId)
    if (grabacion === null) throw new Error(`Precondición: la grabación ${recordId} se registró`)
    return grabacion.clases.map((c) => c.claseId)
  }

  it("VIVO-1E2-14: el registro retiene el origen y la publicación se forma detrás; la publicación retiene el origen y el registro se forma detrás; en los dos, la publicación deja sus copias y el registro sus referencias, sin 40P01", async () => {
    const r = await escenario()
    let publicacion: ReturnType<typeof seguir<unknown>> | undefined
    let titulo = ""
    const pausa = ejecutorConPausa("grabacion.createManyAndReturn", async (pid) => {
      const lanzada = await publicarDirecto(r.origen)
      titulo = lanzada.titulo
      publicacion = seguir(lanzada.publicacion)
      await esperarFormada(pid, publicacion.terminada)
      expect(publicacion.terminada(), "La publicación esperó la fila del origen").toBe(false)
    })
    const primero = await registrarEnElOrigen(r, pausa.ejecutor)
    expect(await primero.registro).toEqual({ registradas: 1 })
    expect(pausa.disparado()).toBe(true)
    if (publicacion === undefined) throw new Error("Precondición: la publicación se lanzó")
    await publicacion.promesa
    expect(await copiasEn(r.v1, titulo)).toHaveLength(1)
    expect(await copiasEn(r.v2, titulo)).toHaveLength(1)
    expect(await referenciasDe(primero.recordId)).toEqual(
      expect.arrayContaining([r.origen, r.v1, r.v2]),
    )

    const otro = await escenario()
    let registro: ReturnType<typeof seguir<unknown>> | undefined
    let recordId = ""
    const pausa2 = ejecutorConPausa("publicacion.create", async (pid) => {
      const lanzado = await registrarEnElOrigen(otro)
      recordId = lanzado.recordId
      registro = seguir(lanzado.registro)
      await esperarFormada(pid, registro.terminada)
      expect(registro.terminada(), "El registro esperó la fila del origen").toBe(false)
    })
    const segunda = await publicarDirecto(otro.origen, { ejecutor: pausa2.ejecutor })
    await segunda.publicacion
    expect(pausa2.disparado()).toBe(true)
    if (registro === undefined) throw new Error("Precondición: el registro se lanzó")
    expect(await registro.promesa).toEqual({ registradas: 1 })
    expect(await copiasEn(otro.v1, segunda.titulo)).toHaveLength(1)
    expect(await referenciasDe(recordId)).toEqual(
      expect.arrayContaining([otro.origen, otro.v1, otro.v2]),
    )
  }, 60_000)
})

describe("VIVO-1E2-10: el reintento se agota", () => {
  it("VIVO-1E2-10: un vínculo nuevo en cada intento: 500 PUBLICACION_SIN_CONVERGER sin publicación, copias, archivos confirmados ni trabajos; un envío posterior con los mismos archivos publica", async () => {
    const r = await escenario()
    const adminId = await idDelAdminDePrueba()
    const adjunto = await adjuntoPendienteDePrueba(obtenerAlmacen(), {
      claseId: r.origen,
      subidoPor: adminId,
    })
    const archivos = [archivoParaPublicarDePrueba(adjunto)]
    const gancho = ejecutorConGanchoRepetido("claseVinculada.findMany", async (numero) => {
      if (numero % 2 === 0) return
      const nueva = (await crearClaseDePrueba(idsClases, { maestroId: r.e.maestro.id })).id
      await crearVinculoDePrueba(nueva, r.origen)
    })
    const { id, titulo, publicacion } = await publicarDirecto(r.origen, {
      archivos,
      ejecutor: gancho.ejecutor,
    })
    let estado: number | null = null
    let codigo: string | null = null
    try {
      await publicacion
    } catch (error) {
      if (esAppError(error)) {
        estado = error.estado
        codigo = error.codigo
      }
    }
    expect({ estado, codigo }).toEqual({ estado: 500, codigo: "PUBLICACION_SIN_CONVERGER" })
    expect(gancho.llamadas()).toBe(6)
    expect(await obtenerDb().publicacion.count({ where: { id } })).toBe(0)
    expect(await obtenerDb().publicacion.count({ where: { titulo } })).toBe(0)
    expect(
      await obtenerDb().archivo.findUnique({ where: { id: adjunto.id }, select: { estado: true } }),
    ).toEqual({ estado: "pendiente" })
    expect(await trabajosQueMencionan(COLA_MATERIAL_CREADO, id)).toEqual([])

    const otraVez = await publicarDirecto(r.origen, { titulo, archivos })
    await otraVez.publicacion
    expect(
      await obtenerDb().archivo.findUnique({ where: { id: adjunto.id }, select: { estado: true } }),
    ).toEqual({ estado: "confirmado" })
    expect(await copiasEn(r.v1, titulo)).toHaveLength(1)
  }, 60_000)
})
