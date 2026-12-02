import { randomUUID } from "node:crypto"

import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import {
  archivarClase,
  crearPublicacion,
  duplicarClase,
  registrarGrabaciones,
  restaurarClase,
  unirseConCodigo,
  vincularClase,
} from "../src/adapters/db/index.js"
import type { GrabacionDelProveedor } from "../src/core/envivo/fuentes-de-grabaciones.js"
import { COLA_MATERIAL_CREADO } from "../src/core/eventos/avisos-de-clase.js"
import { esAppError } from "../src/core/errores.js"
import { generarCodigo } from "../src/handlers/clases/clases.js"
import { encolarLoDeLaPublicacion } from "../src/handlers/clases/muro.js"
import { procesarCopiaDeObjetos } from "../src/workers/objetos.js"
import type { AlmacenEnMemoria } from "./almacen-en-memoria.js"
import { borrarUsuariosDePrueba, crearUsuarioDePrueba, firmarTokenDePrueba } from "./ayudas-auth.js"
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
  codigoDe,
  construirAppDeGrabaciones,
  crearEscenarioDeEnVivo,
  crearEscenarioDeRecursosCompartidos,
  crearSesionDePrueba,
  crearVinculoDePrueba,
  ejecutorConPausa,
  HORA_MS,
  marcaDeGrabaciones,
  pedirEnVivo,
  recursosDeClase,
  trabajosQueMencionan,
  urlPublicaciones,
  type EscenarioDeRecursosCompartidos,
} from "./ayudas-envivo.js"
import { crearObjetosEnMemoria } from "./objetos-en-memoria.js"

// Ataque de ENVIVO-01e2, ronda 2 (tester): el remedio de T-48 (la publicación toma sus clases
// FOR NO KEY UPDATE, §E-01e2.T) y sus vecinos. Duplicar dos vinculadas a la vez, duplicar el origen,
// dos publicaciones con una duplicación en medio, la publicación que agota su espera detrás de una
// duplicación larga (503 SERVICIO_OCUPADO, R-33), unirse con código en los dos órdenes, lo que no debe
// esperar a la publicación (FOR KEY SHARE de las llaves foráneas, y el camino sin copias) y una
// ráfaga de publicaciones, registros, duplicados, uniones, cambios de origen, archivados y
// restauraciones a la vez. "Bloqueos en las pruebas": formadasDetrasDe sobre la fila que retiene la
// transacción pausada del adaptador (su pid sale de ejecutorConPausa, dentro de esa transacción), con
// límites de 10 s que fallan como precondición; los timeouts de las transacciones (15 s la
// publicación, 30 s duplicar, 15 s el registro) son mayores que la espera más larga, salvo en
// ATQ-1E2-09, que provoca a propósito el de la publicación. Ningún bloqueo de tabla. Ninguna llamada
// al proveedor ni a un almacén real.

let app: FastifyInstance | undefined
let almacen: AlmacenEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const marca = marcaDeGrabaciones()
let siguiente = 0

beforeAll(async () => {
  const construida = await construirAppDeGrabaciones()
  app = construida.app
  almacen = construida.almacen
})

afterAll(async () => {
  await borrarGrabacionesDePrueba(marca)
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

const esperar = (ms: number): Promise<void> => new Promise((resolver) => setTimeout(resolver, ms))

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

// Espera, sobre la fila que retiene el proceso pid, a que `cuantas` operaciones esperen esa fila
// (formadasDetrasDe) o a que todas las vigiladas hayan terminado; lo que pase primero. Ninguna en
// 10 s es una precondición que falla.
const formadasOTerminadas = async (
  pid: number,
  cuantas: number,
  terminadas: () => boolean,
): Promise<"formadas" | "terminadas"> => {
  const limite = Date.now() + 10_000
  while (Date.now() < limite) {
    if (terminadas()) return "terminadas"
    if ((await formadasDetrasDe(pid)) >= cuantas) {
      await esperar(100)
      return "formadas"
    }
    await esperar(25)
  }
  throw new Error(`Precondición: ${String(cuantas)} operación(es) no se formaron detrás en 10 s`)
}

// La publicación de un recurso de aprendizaje del admin, como la arma muro.ts.
const publicarDirecto = async (
  origen: string,
  archivos: ReturnType<typeof archivoParaPublicarDePrueba>[],
  ejecutor?: ReturnType<typeof obtenerDb>,
) => {
  const id = randomUUID()
  const titulo = `Ataque r2 ${id.slice(0, 8)}`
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

const nuevoAdjunto = async (origen: string) =>
  archivoParaPublicarDePrueba(
    await adjuntoPendienteDePrueba(obtenerAlmacen(), {
      claseId: origen,
      subidoPor: await idDelAdminDePrueba(),
    }),
  )

// duplicarClase por el adaptador, con los trabajos de copia que encolaría guardados en `encoladas`.
const duplicar = async (
  claseId: string,
  maestroId: string,
  encoladas: string[],
  ejecutor?: ReturnType<typeof obtenerDb>,
): Promise<string> => {
  const nueva = await duplicarClase(
    {
      claseId,
      nombre: `Duplicado ${randomUUID().slice(0, 8)}`,
      maestroIds: [maestroId],
      generarCodigo,
      encolarCopias: (_sql, archivoIds) => {
        encoladas.push(...archivoIds)
        return Promise.resolve()
      },
    },
    ...(ejecutor === undefined ? [] : [ejecutor]),
  )
  if (nueva === null) throw new Error("Precondición: el duplicado devolvió la clase")
  idsClases.push(nueva.id)
  return nueva.id
}

// T-48: los archivos de un duplicado cuya fuente todavía está en copia (copia_de no nulo).
const fuentesEnCopiaDe = async (claseIds: readonly string[]): Promise<string[]> => {
  const copias = await obtenerDb().archivo.findMany({
    where: { claseId: { in: [...claseIds] }, copiaDe: { not: null } },
    select: { copiaDe: true },
  })
  const fuentes = await obtenerDb().archivo.findMany({
    where: { id: { in: copias.flatMap((c) => (c.copiaDe === null ? [] : [c.copiaDe])) } },
    select: { id: true, copiaDe: true },
  })
  return fuentes.filter((f) => f.copiaDe !== null).map((f) => f.id)
}

const titulosDe = async (claseId: string): Promise<string[]> =>
  (await recursosDeClase(claseId)).map((p) => p.titulo ?? "")

describe("ATQ-1E2-06 a 08: duplicar con la publicación de por medio", () => {
  it("ATQ-1E2-06: la publicación retiene sus clases y duplicar V1 y V2 se forman detrás a la vez: los dos 409 CLASE_CON_COPIAS_EN_CURSO, sin clase nueva ni trabajos", async () => {
    const r = await escenario()
    const adjunto = await nuevoAdjunto(r.origen)
    const encoladas: string[] = []
    const delMaestro = () => obtenerDb().clase.count({ where: { maestroId: r.maestroV1.id } })
    const clasesAntes = await delMaestro()
    const vigiladas: { duplicados: ReturnType<typeof seguir<string[]>> | null } = {
      duplicados: null,
    }
    const pausa = ejecutorConPausa("publicacion.create", async (pid) => {
      const duplicados = seguir(
        Promise.all([
          resultadoDe(duplicar(r.v1, r.maestroV1.id, encoladas)),
          resultadoDe(duplicar(r.v2, r.maestroV1.id, encoladas)),
        ]),
      )
      vigiladas.duplicados = duplicados
      expect(await formadasOTerminadas(pid, 2, duplicados.terminada)).toBe("formadas")
    })
    const { titulo } = await publicarDirecto(r.origen, [adjunto], pausa.ejecutor)
    expect(pausa.disparado()).toBe(true)
    if (vigiladas.duplicados === null) throw new Error("Precondición: los duplicados se lanzaron")
    expect(await vigiladas.duplicados.promesa).toEqual([
      "CLASE_CON_COPIAS_EN_CURSO",
      "CLASE_CON_COPIAS_EN_CURSO",
    ])
    expect(encoladas).toEqual([])
    expect(await delMaestro()).toBe(clasesAntes)
    expect(await titulosDe(r.v1)).toContain(titulo)
    expect(await titulosDe(r.v2)).toContain(titulo)
  }, 60_000)

  it("ATQ-1E2-07 (a): la publicación retiene el origen y duplicar el origen se forma detrás: el duplicado trae el recurso nuevo y copia desde el original, que no está en copia", async () => {
    const r = await escenario()
    const adjunto = await nuevoAdjunto(r.origen)
    const encoladas: string[] = []
    const vigilado: { duplicado: ReturnType<typeof seguir<string>> | null } = { duplicado: null }
    const pausa = ejecutorConPausa("publicacion.create", async (pid) => {
      const duplicado = seguir(duplicar(r.origen, r.e.maestro.id, encoladas))
      vigilado.duplicado = duplicado
      expect(await formadasOTerminadas(pid, 1, duplicado.terminada)).toBe("formadas")
    })
    const { titulo } = await publicarDirecto(r.origen, [adjunto], pausa.ejecutor)
    if (vigilado.duplicado === null) throw new Error("Precondición: el duplicado se lanzó")
    const nueva = await vigilado.duplicado.promesa
    expect(await titulosDe(nueva)).toContain(titulo)
    expect(encoladas.length).toBeGreaterThan(0)
    expect(await fuentesEnCopiaDe([nueva])).toEqual([])
  }, 60_000)

  it("ATQ-1E2-07 (b): duplicar el origen retiene el origen y la publicación se forma detrás: el duplicado no trae el recurso nuevo y V1 lo recibe después", async () => {
    const r = await escenario()
    const adjunto = await nuevoAdjunto(r.origen)
    const vigilada: { publicacion: ReturnType<typeof seguir<{ titulo: string }>> | null } = {
      publicacion: null,
    }
    const pausa = ejecutorConPausa("archivo.findFirst", async (pid) => {
      const publicacion = seguir(publicarDirecto(r.origen, [adjunto]))
      vigilada.publicacion = publicacion
      expect(await formadasOTerminadas(pid, 1, publicacion.terminada)).toBe("formadas")
    })
    const nueva = await duplicar(r.origen, r.e.maestro.id, [], pausa.ejecutor)
    if (vigilada.publicacion === null) throw new Error("Precondición: la publicación se lanzó")
    const { titulo } = await vigilada.publicacion.promesa
    expect(await titulosDe(nueva)).not.toContain(titulo)
    expect(await titulosDe(r.v1)).toContain(titulo)
  }, 60_000)

  it("ATQ-1E2-08: dos publicaciones seguidas con una duplicación de V1 en medio: 409 mientras la primera copia; después, el duplicado trae la primera (desde su copia ya terminada) y no la segunda, que se formó detrás", async () => {
    const r = await escenario()
    const primero = await nuevoAdjunto(r.origen)
    const { titulo: titulo1 } = await publicarDirecto(r.origen, [primero])
    expect(await resultadoDe(duplicar(r.v1, r.maestroV1.id, []))).toBe("CLASE_CON_COPIAS_EN_CURSO")

    const copias = await obtenerDb().archivo.findMany({
      where: { copiaDe: primero.id },
      select: { id: true },
    })
    expect(copias.length).toBe(2)
    await procesarCopiaDeObjetos(
      { id: randomUUID(), datos: { archivoIds: copias.map((c) => c.id) } },
      { almacenDeObjetos: crearObjetosEnMemoria([primero.claveObjeto]), log },
    )

    const segundo = await nuevoAdjunto(r.origen)
    const encoladas: string[] = []
    const vigilada: {
      publicacion: ReturnType<typeof seguir<{ titulo: string }>> | null
      como: string
    } = { publicacion: null, como: "sin lanzar" }
    const pausa = ejecutorConPausa("archivo.findFirst", async (pid) => {
      const publicacion = seguir(publicarDirecto(r.origen, [segundo]))
      vigilada.publicacion = publicacion
      vigilada.como = await formadasOTerminadas(pid, 1, publicacion.terminada)
    })
    const nueva = await duplicar(r.v1, r.maestroV1.id, encoladas, pausa.ejecutor)
    if (vigilada.publicacion === null) throw new Error("Precondición: la publicación se lanzó")
    const { titulo: titulo2 } = await vigilada.publicacion.promesa
    expect(vigilada.como).toBe("formadas")
    const titulos = await titulosDe(nueva)
    expect(titulos).toContain(titulo1)
    expect(titulos).not.toContain(titulo2)
    expect(await fuentesEnCopiaDe([nueva])).toEqual([])
    expect(await titulosDe(r.v1)).toContain(titulo2)
  }, 60_000)
})

describe("ATQ-1E2-09: la publicación que agota su espera detrás de una duplicación larga (R-33)", () => {
  it("ATQ-1E2-09: duplicar retiene V1 más de 15 s y la publicación por la API se forma detrás: 503 SERVICIO_OCUPADO sin escribir ni encolar nada; después, el mismo envío publica", async () => {
    const r = await escenario()
    const adjunto = await nuevoAdjunto(r.origen)
    const titulo = `Espera larga ${randomUUID().slice(0, 8)}`
    const enviar = (): Promise<LightMyRequestResponse> =>
      pedir({
        method: "POST",
        url: urlPublicaciones(r.origen),
        token: r.e.tokenAdmin,
        payload: {
          tipo: "material",
          titulo,
          texto: "Lean la guía.",
          temaId: null,
          archivoIds: [adjunto.id],
        },
      })
    const vigilada: { publicacion: ReturnType<typeof seguir<LightMyRequestResponse>> | null } = {
      publicacion: null,
    }
    const pausa = ejecutorConPausa("archivo.findFirst", async (pid) => {
      const publicacion = seguir(enviar())
      vigilada.publicacion = publicacion
      expect(await formadasOTerminadas(pid, 1, publicacion.terminada)).toBe("formadas")
      // Más que los 15 s de la publicación y menos que los 30 s de duplicar.
      const limite = Date.now() + 20_000
      while (!publicacion.terminada() && Date.now() < limite) await esperar(100)
    })
    await duplicar(r.v1, r.maestroV1.id, [], pausa.ejecutor)
    if (vigilada.publicacion === null) throw new Error("Precondición: la publicación se lanzó")
    const respuesta = await vigilada.publicacion.promesa
    expect(respuesta.statusCode, respuesta.body).toBe(503)
    expect(codigoDe(respuesta)).toBe("SERVICIO_OCUPADO")

    expect(
      await obtenerDb().publicacion.count({
        where: { titulo, claseId: { in: [r.origen, r.v1, r.v2, r.v3] } },
      }),
    ).toBe(0)
    expect(
      await obtenerDb().archivo.findUnique({
        where: { id: adjunto.id },
        select: { estado: true, publicacionId: true },
      }),
    ).toEqual({ estado: "pendiente", publicacionId: null })
    expect(await obtenerDb().archivo.count({ where: { copiaDe: adjunto.id } })).toBe(0)
    expect(await trabajosQueMencionan(COLA_MATERIAL_CREADO, r.origen)).toEqual([])

    const otraVez = await enviar()
    expect(otraVez.statusCode, otraVez.body).toBe(201)
    expect(await titulosDe(r.v1)).toContain(titulo)
  }, 90_000)
})

describe("ATQ-1E2-10: unirse con código y la publicación, en los dos órdenes", () => {
  const alumnoNuevo = async () => {
    const alumno = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Alumna Que Se Une" })
    return { alumno, token: await firmarTokenDePrueba({ usuarioId: alumno.id }) }
  }

  const codigoDe1 = async (claseId: string): Promise<string> => {
    const fila = await obtenerDb().clase.findUnique({
      where: { id: claseId },
      select: { codigoInvitacion: true },
    })
    if (fila === null) throw new Error("Precondición: la clase existe")
    return fila.codigoInvitacion
  }

  it("ATQ-1E2-10 (a): unirse retiene V1 y la publicación se forma detrás: el alumno queda inscrito y V1 recibe la copia", async () => {
    const r = await escenario()
    const { alumno } = await alumnoNuevo()
    const codigo = await codigoDe1(r.v1)
    const vigilada: { publicacion: ReturnType<typeof seguir<{ titulo: string }>> | null } = {
      publicacion: null,
    }
    const pausa = ejecutorConPausa("inscripcion.createMany", async (pid) => {
      const publicacion = seguir(publicarDirecto(r.origen, []))
      vigilada.publicacion = publicacion
      expect(await formadasOTerminadas(pid, 1, publicacion.terminada)).toBe("formadas")
    })
    const unido = await unirseConCodigo({ codigo, usuarioId: alumno.id }, pausa.ejecutor)
    expect(unido?.clase.id).toBe(r.v1)
    if (vigilada.publicacion === null) throw new Error("Precondición: la publicación se lanzó")
    const { titulo } = await vigilada.publicacion.promesa
    expect(await titulosDe(r.v1)).toContain(titulo)
    expect(
      await obtenerDb().inscripcion.count({ where: { claseId: r.v1, usuarioId: alumno.id } }),
    ).toBe(1)
  }, 60_000)

  it("ATQ-1E2-10 (b): la publicación retiene sus clases y unirse por la API se forma detrás: 200 y V1 con la copia", async () => {
    const r = await escenario()
    const { alumno, token } = await alumnoNuevo()
    const codigo = await codigoDe1(r.v1)
    const vigilada: { union: ReturnType<typeof seguir<LightMyRequestResponse>> | null } = {
      union: null,
    }
    const pausa = ejecutorConPausa("publicacion.create", async (pid) => {
      const union = seguir(
        pedir({ method: "POST", url: "/api/clases/unirse", token, payload: { codigo } }),
      )
      vigilada.union = union
      expect(await formadasOTerminadas(pid, 1, union.terminada)).toBe("formadas")
    })
    const { titulo } = await publicarDirecto(r.origen, [], pausa.ejecutor)
    if (vigilada.union === null) throw new Error("Precondición: la unión se lanzó")
    const respuesta = await vigilada.union.promesa
    expect(respuesta.statusCode, respuesta.body).toBeLessThan(300)
    expect(
      await obtenerDb().inscripcion.count({ where: { claseId: r.v1, usuarioId: alumno.id } }),
    ).toBe(1)
    expect(await titulosDe(r.v1)).toContain(titulo)
  }, 60_000)
})

describe("ATQ-1E2-11: lo que no debe esperar a la publicación", () => {
  it("ATQ-1E2-11: con la publicación reteniendo sus clases, un anuncio del maestro del origen, un recurso del docente en V1 y dos comentarios (en el origen y en V1) terminan sin esperarla", async () => {
    const r = await escenario()
    const anuncio = await pedir({
      method: "POST",
      url: urlPublicaciones(r.origen),
      token: r.e.tokenMaestro,
      payload: { tipo: "anuncio", texto: "Mañana no hay clase.", archivoIds: [] },
    })
    expect(anuncio.statusCode, anuncio.body).toBe(201)
    const anuncioId = anuncio.json<{ publicacion: { id: string } }>().publicacion.id
    const delDocente = await pedir({
      method: "POST",
      url: urlPublicaciones(r.v1),
      token: r.tokenMaestroV1,
      payload: { tipo: "material", titulo: "Notas", texto: "Notas.", temaId: null, archivoIds: [] },
    })
    expect(delDocente.statusCode, delDocente.body).toBe(201)
    const delDocenteId = delDocente.json<{ publicacion: { id: string } }>().publicacion.id

    const durante: { estados: number[]; todasTerminaron: boolean } = {
      estados: [],
      todasTerminaron: false,
    }
    const pausa = ejecutorConPausa("publicacion.create", async () => {
      const operaciones = [
        pedir({
          method: "POST",
          url: urlPublicaciones(r.origen),
          token: r.e.tokenMaestro,
          payload: { tipo: "anuncio", texto: "Otro aviso.", archivoIds: [] },
        }),
        pedir({
          method: "POST",
          url: urlPublicaciones(r.v1),
          token: r.tokenMaestroV1,
          payload: {
            tipo: "material",
            titulo: "Más notas",
            texto: "Notas.",
            temaId: null,
            archivoIds: [],
          },
        }),
        pedir({
          method: "POST",
          url: `${urlPublicaciones(r.origen)}/${anuncioId}/comentarios`,
          token: r.e.tokenAlumno,
          payload: { texto: "Gracias." },
        }),
        pedir({
          method: "POST",
          url: `${urlPublicaciones(r.v1)}/${delDocenteId}/comentarios`,
          token: r.tokenAlumnoV1,
          payload: { texto: "Gracias." },
        }),
      ].map((p) => seguir(p))
      const limite = Date.now() + 5_000
      while (Date.now() < limite && !operaciones.every((o) => o.terminada())) await esperar(25)
      durante.todasTerminaron = operaciones.every((o) => o.terminada())
      durante.estados = (await Promise.all(operaciones.map((o) => o.promesa))).map(
        (respuesta) => respuesta.statusCode,
      )
    })
    await publicarDirecto(r.origen, [], pausa.ejecutor)
    expect(pausa.disparado()).toBe(true)
    expect(durante.todasTerminaron, "alguna operación esperó a la publicación").toBe(true)
    expect(durante.estados).toEqual([201, 201, 201, 201])
  }, 60_000)
})

describe("ATQ-1E2-12: una ráfaga de todo lo que se pone en serie con la publicación", () => {
  it("ATQ-1E2-12: seis rondas de publicaciones (con y sin adjunto), registro de grabaciones, duplicar dos vinculadas, unirse, cambiar de origen y archivar o restaurar a la vez: nunca 500 ni 40P01, solo resultados del contrato, y ningún duplicado copia desde un archivo en copia", async () => {
    const e = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const nueva = async (nombre: string) => {
      const c = await crearClaseDePrueba(idsClases, { maestroId: e.maestro.id, nombre })
      return { id: c.id, codigo: c.codigoInvitacion }
    }
    const o1 = await nueva("Ráfaga O1")
    const o2 = await nueva("Ráfaga O2")
    const v1 = await nueva("Ráfaga V1")
    const v2 = await nueva("Ráfaga V2")
    const v3 = await nueva("Ráfaga V3")
    const v4 = await nueva("Ráfaga V4")
    await crearVinculoDePrueba(v1.id, o1.id)
    await crearVinculoDePrueba(v2.id, o1.id)
    await crearVinculoDePrueba(v3.id, o2.id)
    await crearVinculoDePrueba(v4.id, o2.id)
    const s1 = await crearSesionDePrueba({
      claseId: o1.id,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const s2 = await crearSesionDePrueba({
      claseId: o2.id,
      creadoPor: e.maestro.id,
      abiertaEn: new Date(),
    })
    const alumno = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Alumno De La Ráfaga" })
    const listada = (meetingId: string): GrabacionDelProveedor => {
      siguiente += 1
      const inicio = new Date(Date.now() - HORA_MS)
      return {
        recordId: `${marca}-${String(siguiente)}`,
        meetingId,
        inicio,
        fin: new Date(inicio.getTime() + 30 * 60_000),
      }
    }
    const duplicados: string[] = []
    const resultados: Record<string, string[]> = {}
    const anotar = (nombre: string, valor: string) => {
      resultados[nombre] = [...(resultados[nombre] ?? []), valor]
    }
    for (let ronda = 0; ronda < 6; ronda += 1) {
      const adjunto = await nuevoAdjunto(o1.id)
      const operaciones: [string, Promise<string>][] = [
        ["publicar O1", resultadoDe(publicarDirecto(o1.id, []))],
        ["publicar O1 con adjunto", resultadoDe(publicarDirecto(o1.id, [adjunto]))],
        ["publicar O2", resultadoDe(publicarDirecto(o2.id, []))],
        [
          "registrar",
          resultadoDe(registrarGrabaciones([listada(s1.meetingId), listada(s2.meetingId)])),
        ],
        [
          "duplicar V1",
          resultadoDe(duplicar(v1.id, e.maestro.id, []).then((id) => duplicados.push(id))),
        ],
        [
          "duplicar V3",
          resultadoDe(duplicar(v3.id, e.maestro.id, []).then((id) => duplicados.push(id))),
        ],
        ["unirse V1", resultadoDe(unirseConCodigo({ codigo: v1.codigo, usuarioId: alumno.id }))],
        ["unirse O1", resultadoDe(unirseConCodigo({ codigo: o1.codigo, usuarioId: alumno.id }))],
        [
          "cambiar el origen de V2",
          resultadoDe(vincularClase({ claseId: v2.id, origenId: ronda % 2 === 0 ? o2.id : o1.id })),
        ],
        [
          "archivar o restaurar V4",
          resultadoDe(ronda % 2 === 0 ? archivarClase(v4.id) : restaurarClase(v4.id)),
        ],
      ]
      const hechos = await Promise.all(operaciones.map(([, promesa]) => promesa))
      operaciones.forEach(([nombre], i) => anotar(nombre, hechos[i] ?? "sin resultado"))
    }
    const permitidos: Record<string, readonly string[]> = {
      "duplicar V1": ["ok", "CLASE_CON_COPIAS_EN_CURSO"],
      "duplicar V3": ["ok", "CLASE_CON_COPIAS_EN_CURSO"],
      // R-30 y R-32: el reintento agotado es un riesgo aceptado; si aparece, se cuenta en el reporte.
      registrar: ["ok", "REGISTRO_SIN_CONVERGER"],
      "publicar O1": ["ok", "PUBLICACION_SIN_CONVERGER"],
      "publicar O1 con adjunto": ["ok", "PUBLICACION_SIN_CONVERGER"],
      "publicar O2": ["ok", "PUBLICACION_SIN_CONVERGER"],
    }
    const fuera = Object.entries(resultados).flatMap(([nombre, valores]) =>
      valores
        .filter((v) => !(permitidos[nombre] ?? ["ok"]).includes(v))
        .map((v) => `${nombre}: ${v}`),
    )
    expect(fuera, JSON.stringify(resultados)).toEqual([])
    expect(Object.values(resultados).flat()).toHaveLength(60)
    expect(await fuentesEnCopiaDe(duplicados)).toEqual([])
  }, 180_000)
})
