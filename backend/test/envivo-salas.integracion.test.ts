import { randomUUID } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import {
  entradaAlAulaSchema,
  listaDeSalasRespuestaSchema,
  salaRespuestaSchema,
} from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { crearSala, editarSala } from "../src/adapters/db/index.js"
import { AppError } from "../src/core/errores.js"
import { borrarUsuariosDePrueba, crearUsuarioDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba, crearClaseDePrueba } from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  borrarSalasDePrueba,
  codigoDe,
  construirAppDeEnVivo,
  crearEscenarioDeEnVivo,
  crearEscenarioDeSalas,
  crearSalaDePrueba,
  crearSesionDePrueba,
  ejecutorConGancho,
  HORA_MS,
  leerInvitacionesDb,
  leerSesionDb,
  mensajeDe,
  MINUTO_MS,
  palabrasProhibidasEn,
  pedirEnVivo,
  salaValida,
  trabajosDeSesion,
  urlEntradaSala,
  urlSalaAdmin,
  urlSalasAdmin,
  type EscenarioDeSalas,
} from "./ayudas-envivo.js"
import type { ProveedorDeAulaEnMemoria } from "./proveedor-de-aula-en-memoria.js"

// ENVIVO-01c. VIVO-1C03 a VIVO-1C06, VIVO-1C08 y VIVO-1C30 a VIVO-1C35: las salas del administrador
// por la API (y por el adaptador, para inyectar carreras). Los trabajos se cuentan por el id de la
// sala (data ->> 'sesionEnVivoId'), nunca por el total de la base.

let app: FastifyInstance | undefined
let doble: ProveedorDeAulaEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []
const idsSalas: string[] = []

beforeAll(async () => {
  const construida = await construirAppDeEnVivo()
  app = construida.app
  doble = construida.doble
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

const obtenerDoble = (): ProveedorDeAulaEnMemoria => {
  if (!doble) throw new Error("El doble no se construyó en beforeAll")
  return doble
}

const reiniciarDoble = (): void => {
  const d = obtenerDoble()
  d.llamadas.length = 0
  d.salas.clear()
  d.fallas.clear()
  d.antesDeAbrirSala = null
  d.modoDeApertura = "con-alguien-dentro"
}

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)

const escenario = (): Promise<EscenarioDeSalas> => crearEscenarioDeSalas(idsUsuarios, idsClases)

const TEXTOS = {
  noEncontrada: "Esa sala ya no existe.",
  yaIniciada: "Esta sala ya se abrió: no se puede cambiar ni borrar.",
  modificada: "Otra persona cambió esta sala. Revisa los datos y vuelve a guardar.",
  invitados: "Hay una clase o una persona que ya no se puede invitar.",
  noIniciada: "La administración todavía no inicia esta sala. Inténtalo en unos minutos.",
  llena: "La sala está llena. Avisa a administración.",
}

const VIVOS = new Set(["created", "retry", "active"])

const crearPorLaApi = async (e: EscenarioDeSalas, cuerpo: object) => {
  const respuesta = await pedir({
    method: "POST",
    url: urlSalasAdmin,
    token: e.tokenAdmin,
    payload: cuerpo,
  })
  expect(respuesta.statusCode, respuesta.body).toBe(201)
  const { sala } = salaRespuestaSchema.parse(respuesta.json())
  idsSalas.push(sala.id)
  return sala
}

const contarSalasConTitulo = (titulo: string): Promise<number> =>
  obtenerDb().sesionEnVivo.count({ where: { claseId: null, titulo } })

describe("VIVO-1C03: crear una sala", () => {
  it("VIVO-1C03a: 201 con la sala sin clase, sus invitaciones, un meetingID de 128 bits y un CLASE_POR_COMENZAR con start_after = inicio − 15 min", async () => {
    const e = await escenario()
    const inicio = new Date(Date.now() + 3 * HORA_MS)
    inicio.setUTCMilliseconds(0)
    const sala = await crearPorLaApi(
      e,
      salaValida({ claseIds: [e.claseId], usuarioIds: [e.directa.id] }, inicio),
    )
    expect(sala).toMatchObject({
      titulo: "Junta de maestros",
      inicio: inicio.toISOString(),
      duracionMinutos: 60,
      abierta: false,
      puedeGestionar: true,
      version: 0,
    })
    expect(sala.invitados.clases.map((c) => c.id)).toEqual([e.claseId])
    expect(sala.invitados.personas).toEqual([
      { id: e.directa.id, nombre: "Invitada Directa", rol: "estudiante" },
    ])
    const fila = await leerSesionDb(sala.id)
    if (fila === null) throw new Error("Precondición: la fila existe")
    expect(fila.claseId).toBeNull()
    expect(fila.creadoPor).toBe(e.adminId)
    expect(fila.meetingId).toMatch(/^[A-Za-z0-9_-]{22}$/)
    expect(fila.terminaEn.getTime()).toBe(inicio.getTime() + 60 * MINUTO_MS)
    const invitaciones = await leerInvitacionesDb(sala.id)
    expect(invitaciones).toHaveLength(2)
    const trabajos = await trabajosDeSesion(sala.id)
    expect(trabajos).toHaveLength(1)
    expect(trabajos[0]?.id).toBe(fila.trabajoId)
    expect(trabajos[0]?.start_after.getTime()).toBe(inicio.getTime() - 15 * MINUTO_MS)
    expect(trabajos[0]?.datos).toEqual({ sesionEnVivoId: sala.id })
  })

  it("VIVO-1C03b: una clase archivada o inexistente, una persona inactiva o el admin ⇒ 400 «Hay una clase o una persona que ya no se puede invitar.» sin escribir", async () => {
    const e = await escenario()
    const casos = [
      { claseIds: [e.claseArchivadaId] },
      { claseIds: [randomUUID()] },
      { usuarioIds: [e.inactiva.id] },
      { usuarioIds: [e.adminId] },
      { claseIds: [e.claseId], usuarioIds: [randomUUID()] },
    ]
    for (const invitados of casos) {
      const titulo = `No se crea ${randomUUID()}`
      const respuesta = await pedir({
        method: "POST",
        url: urlSalasAdmin,
        token: e.tokenAdmin,
        payload: { ...salaValida(invitados), titulo },
      })
      expect(respuesta.statusCode, JSON.stringify(invitados)).toBe(400)
      expect(codigoDe(respuesta)).toBe("VALIDACION")
      expect(mensajeDe(respuesta)).toBe(TEXTOS.invitados)
      expect(await contarSalasConTitulo(titulo)).toBe(0)
    }
  })

  it("VIVO-1C03c: sin invitados, 51 clases, ids repetidos o mal formados ⇒ 400 en español, sin escribir", async () => {
    const e = await escenario()
    const muchas = Array.from({ length: 51 }, () => randomUUID())
    const casos = [
      { claseIds: [], usuarioIds: [] },
      { claseIds: muchas, usuarioIds: [] },
      { claseIds: [e.claseId, e.claseId.toUpperCase()], usuarioIds: [] },
      { claseIds: ["no-es-uuid"], usuarioIds: [] },
    ]
    for (const invitados of casos) {
      const titulo = `No se crea ${randomUUID()}`
      const respuesta = await pedir({
        method: "POST",
        url: urlSalasAdmin,
        token: e.tokenAdmin,
        payload: { ...salaValida({}), titulo, invitados },
      })
      expect(respuesta.statusCode).toBe(400)
      expect(codigoDe(respuesta)).toBe("VALIDACION")
      expect(mensajeDe(respuesta)).not.toMatch(/Invalid|expected|received|Too big/)
      expect(await contarSalasConTitulo(titulo)).toBe(0)
    }
    const sinCuerpo = await pedir({ method: "POST", url: urlSalasAdmin, token: e.tokenAdmin })
    expect(sinCuerpo.statusCode).toBe(400)
  })
})

describe("VIVO-1C04 y VIVO-1C30: editar una sala", () => {
  const editar = (e: EscenarioDeSalas, salaId: string, cuerpo: object) =>
    pedir({ method: "PUT", url: urlSalaAdmin(salaId), token: e.tokenAdmin, payload: cuerpo })

  it("VIVO-1C04a: reemplaza las invitaciones; editar el inicio cancela el trabajo y crea otro; la versión sube", async () => {
    const e = await escenario()
    const sala = await crearPorLaApi(e, salaValida({ claseIds: [e.claseId] }))
    const viejo = (await leerSesionDb(sala.id))?.trabajoId
    const nuevoInicio = new Date(Date.now() + 6 * HORA_MS)
    nuevoInicio.setUTCMilliseconds(0)
    const respuesta = await editar(e, sala.id, {
      ...salaValida({ usuarioIds: [e.directa.id, e.maestra.id] }, nuevoInicio),
      version: 0,
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const editada = salaRespuestaSchema.parse(respuesta.json()).sala
    expect(editada.version).toBe(1)
    expect(editada.invitados.clases).toEqual([])
    expect(editada.invitados.personas.map((p) => p.id).sort()).toEqual(
      [e.directa.id, e.maestra.id].sort(),
    )
    expect(await leerInvitacionesDb(sala.id)).toHaveLength(2)
    const trabajos = await trabajosDeSesion(sala.id)
    expect(trabajos.find((t) => t.id === viejo)?.state).toBe("cancelled")
    const fila = await leerSesionDb(sala.id)
    const nuevo = trabajos.find((t) => t.id === fila?.trabajoId)
    expect(nuevo?.state).toBe("created")
    expect(nuevo?.start_after.getTime()).toBe(nuevoInicio.getTime() - 15 * MINUTO_MS)
  })

  it("VIVO-1C04b: editar sin cambiar el inicio no toca el trabajo", async () => {
    const e = await escenario()
    const sala = await crearPorLaApi(e, salaValida({ claseIds: [e.claseId] }))
    const respuesta = await editar(e, sala.id, {
      ...salaValida({ claseIds: [e.claseId] }),
      inicio: sala.inicio,
      titulo: "Otro título",
      version: 0,
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect((await trabajosDeSesion(sala.id)).map((t) => t.state)).toEqual(["created"])
  })

  it("N58-01: editar una sala invitando a la administración, sola o junto a una persona válida ⇒ 400 VALIDACION «Hay una clase o una persona que ya no se puede invitar.» sin escribir", async () => {
    const e = await escenario()
    const sala = await crearPorLaApi(e, salaValida({ claseIds: [e.claseId] }))
    const casos = [
      { usuarioIds: [e.adminId] },
      { claseIds: [e.claseId], usuarioIds: [e.directa.id, e.adminId] },
    ]
    for (const invitados of casos) {
      const respuesta = await editar(e, sala.id, {
        ...salaValida(invitados),
        titulo: `No se edita ${randomUUID()}`,
        version: 0,
      })
      expect(respuesta.statusCode, `${JSON.stringify(invitados)}: ${respuesta.body}`).toBe(400)
      expect(codigoDe(respuesta)).toBe("VALIDACION")
      expect(mensajeDe(respuesta)).toBe(TEXTOS.invitados)
      expect(await leerInvitacionesDb(sala.id)).toEqual([{ claseId: e.claseId, usuarioId: null }])
      const fila = await leerSesionDb(sala.id)
      expect(fila?.version).toBe(0)
      expect(fila?.titulo).toBe(sala.titulo)
      expect((await trabajosDeSesion(sala.id)).map((t) => t.state)).toEqual(["created"])
    }
  })

  it("VIVO-1C04c y VIVO-1C30: otra versión ⇒ 409 SESION_MODIFICADA; abierta ⇒ 409 SESION_YA_INICIADA, con los textos de la sala y sin escribir", async () => {
    const e = await escenario()
    const sala = await crearPorLaApi(e, salaValida({ claseIds: [e.claseId] }))
    const modificada = await editar(e, sala.id, {
      ...salaValida({ claseIds: [e.claseId] }),
      version: 4,
    })
    expect(modificada.statusCode).toBe(409)
    expect(codigoDe(modificada)).toBe("SESION_MODIFICADA")
    expect(mensajeDe(modificada)).toBe(TEXTOS.modificada)

    const abierta = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      abiertaEn: new Date(),
      claseIds: [e.claseId],
    })
    const iniciada = await editar(e, abierta.id, {
      ...salaValida({ usuarioIds: [e.directa.id] }),
      version: 0,
    })
    expect(iniciada.statusCode).toBe(409)
    expect(codigoDe(iniciada)).toBe("SESION_YA_INICIADA")
    expect(mensajeDe(iniciada)).toBe(TEXTOS.yaIniciada)
    expect(await leerInvitacionesDb(abierta.id)).toEqual([{ claseId: e.claseId, usuarioId: null }])
  })

  it("VIVO-1C30: el admin abre la sala mientras otra petición la edita (las dos detrás de la fila de la sala; la entrada primero) ⇒ la edición responde 409 SESION_YA_INICIADA con el texto de la sala", async () => {
    reiniciarDoble()
    const e = await escenario()
    const sala = await crearPorLaApi(e, salaValida({ claseIds: [e.claseId] }))
    let entrada: Promise<LightMyRequestResponse> | undefined
    let edicion: Promise<LightMyRequestResponse> | undefined
    await obtenerDb().$transaction(
      async (tx) => {
        // La fila de la sala retenida con FOR UPDATE, sin escribirla: así la primera petición en
        // espera la toma antes que la segunda. Con un UPDATE de la retenedora, la fila cambia de
        // versión y, al soltarla, las dos que esperaban vuelven a buscar la versión nueva y puede
        // ganar cualquiera (el arranque de 01c, VIVO-1C31).
        await tx.$queryRaw`SELECT id FROM sesiones_en_vivo WHERE id = ${sala.id}::uuid FOR UPDATE`
        const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
        if (!propio) throw new Error("Precondición: el pid de la transacción")
        const esperarFormadas = async (n: number): Promise<void> => {
          const limite = Date.now() + 10_000
          while (Date.now() < limite) {
            if ((await formadasDetrasDe(propio.pid)) >= n) return
            await new Promise((resolver) => setTimeout(resolver, 25))
          }
          throw new Error(`Precondición: ${String(n)} operaciones formadas detrás de la sala`)
        }
        entrada = pedir({ method: "POST", url: urlEntradaSala(sala.id), token: e.tokenAdmin })
        await esperarFormadas(1)
        edicion = editar(e, sala.id, {
          ...salaValida({ claseIds: [e.claseId] }),
          titulo: "Editada en medio",
          version: 0,
        })
        await esperarFormadas(2)
      },
      { timeout: 30_000, maxWait: 5_000 },
    )
    if (!entrada || !edicion) throw new Error("Precondición: las dos peticiones se lanzaron")
    expect((await entrada).statusCode).toBe(200)
    const respuesta = await edicion
    expect(respuesta.statusCode, respuesta.body).toBe(409)
    expect(codigoDe(respuesta)).toBe("SESION_YA_INICIADA")
    expect(mensajeDe(respuesta)).toBe(TEXTOS.yaIniciada)
    const fila = await leerSesionDb(sala.id)
    expect(fila?.titulo).toBe("Junta de maestros")
    expect(fila?.abiertaEn).not.toBeNull()
  }, 60_000)
})

describe("VIVO-1C05 y VIVO-1C31: borrar una sala", () => {
  const borrar = (e: EscenarioDeSalas, salaId: string) =>
    pedir({ method: "DELETE", url: urlSalaAdmin(salaId), token: e.tokenAdmin })

  it("VIVO-1C05a: 204; la sala y sus invitaciones se borran y su trabajo se cancela", async () => {
    const e = await escenario()
    const sala = await crearPorLaApi(
      e,
      salaValida({ claseIds: [e.claseId], usuarioIds: [e.directa.id] }),
    )
    const respuesta = await borrar(e, sala.id)
    expect(respuesta.statusCode).toBe(204)
    expect(await leerSesionDb(sala.id)).toBeNull()
    expect(await leerInvitacionesDb(sala.id)).toEqual([])
    expect((await trabajosDeSesion(sala.id)).map((t) => t.state)).toEqual(["cancelled"])
  })

  it("VIVO-1C05b (N-10): una sala ya abierta ⇒ 409 SESION_YA_INICIADA sin borrar ni cancelar", async () => {
    const e = await escenario()
    const sala = await crearPorLaApi(e, salaValida({ claseIds: [e.claseId] }))
    expect(
      (await pedir({ method: "POST", url: urlEntradaSala(sala.id), token: e.tokenAdmin }))
        .statusCode,
    ).toBe(200)
    const respuesta = await borrar(e, sala.id)
    expect(respuesta.statusCode).toBe(409)
    expect(codigoDe(respuesta)).toBe("SESION_YA_INICIADA")
    expect(mensajeDe(respuesta)).toBe(TEXTOS.yaIniciada)
    expect(await leerSesionDb(sala.id)).not.toBeNull()
    expect((await trabajosDeSesion(sala.id)).map((t) => t.state)).toEqual(["created"])
  })

  it("VIVO-1C31: borrar contra editar el inicio, a la vez (detrás de la fila de la sala): la sala no existe y no queda vivo ningún CLASE_POR_COMENZAR suyo; borrar dos veces a la vez ⇒ 204 y 404", async () => {
    const e = await escenario()
    const sala = await crearPorLaApi(e, salaValida({ claseIds: [e.claseId] }))
    let edicion: Promise<LightMyRequestResponse> | undefined
    let borrado: Promise<LightMyRequestResponse> | undefined
    await obtenerDb().$transaction(
      async (tx) => {
        // La fila de la sala retenida con FOR UPDATE, sin escribirla: así la primera petición en
        // espera la toma antes que la segunda. Con un UPDATE de la retenedora, la fila cambia de
        // versión y, al soltarla, las dos que esperaban vuelven a buscar la versión nueva y puede
        // ganar cualquiera (el arranque de 01c, VIVO-1C31).
        await tx.$queryRaw`SELECT id FROM sesiones_en_vivo WHERE id = ${sala.id}::uuid FOR UPDATE`
        const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
        if (!propio) throw new Error("Precondición: el pid de la transacción")
        const esperarFormadas = async (n: number): Promise<void> => {
          const limite = Date.now() + 10_000
          while (Date.now() < limite) {
            if ((await formadasDetrasDe(propio.pid)) >= n) return
            await new Promise((resolver) => setTimeout(resolver, 25))
          }
          throw new Error(`Precondición: ${String(n)} operaciones formadas detrás de la sala`)
        }
        edicion = pedir({
          method: "PUT",
          url: urlSalaAdmin(sala.id),
          token: e.tokenAdmin,
          payload: {
            ...salaValida({ claseIds: [e.claseId] }, new Date(Date.now() + 8 * HORA_MS)),
            version: 0,
          },
        })
        await esperarFormadas(1)
        borrado = borrar(e, sala.id)
        await esperarFormadas(2)
      },
      { timeout: 30_000, maxWait: 5_000 },
    )
    if (!edicion || !borrado) throw new Error("Precondición: las dos peticiones se lanzaron")
    expect((await edicion).statusCode).toBe(200)
    expect((await borrado).statusCode).toBe(204)
    expect(await leerSesionDb(sala.id)).toBeNull()
    const trabajos = await trabajosDeSesion(sala.id)
    expect(trabajos.length).toBeGreaterThanOrEqual(2)
    expect(trabajos.filter((t) => VIVOS.has(t.state))).toEqual([])

    const otra = await crearPorLaApi(e, salaValida({ claseIds: [e.claseId] }))
    const dos = await Promise.all([borrar(e, otra.id), borrar(e, otra.id)])
    expect(dos.map((r) => r.statusCode).sort()).toEqual([204, 404])
    const perdedora = dos.find((r) => r.statusCode === 404)
    if (perdedora === undefined) throw new Error("Precondición: una respuesta 404")
    expect(mensajeDe(perdedora)).toBe(TEXTOS.noEncontrada)
  }, 60_000)
})

describe("VIVO-1C06: entrar a una sala", () => {
  const entrar = (salaId: string, token: string) =>
    pedir({ method: "POST", url: urlEntradaSala(salaId), token })

  const parametrosDe = (respuesta: LightMyRequestResponse): URLSearchParams =>
    new URL(entradaAlAulaSchema.parse(respuesta.json()).url).searchParams

  it("VIVO-1C06a: antes de que el admin la abra, el invitado recibe 409 con el texto de la sala sin preguntar al proveedor; el admin la abre (cupo del grupo más 3: 6, la invitada directa, la alumna, la maestra de la clase invitada y los 3 lugares de DH-60 a; ENVIVO-01d2a) y modera como «Administración»; el invitado directo, la alumna y la maestra de la clase invitada entran como asistentes con el createTime de la sala (sin nadie dentro)", async () => {
    reiniciarDoble()
    obtenerDoble().modoDeApertura = "sin-nadie-dentro"
    const e = await escenario()
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      titulo: "Asesoría",
      claseIds: [e.claseId],
      usuarioIds: [e.directa.id],
    })
    const antes = await entrar(sala.id, e.tokenDirecta)
    expect(antes.statusCode).toBe(409)
    expect(codigoDe(antes)).toBe("CLASE_EN_VIVO_NO_INICIADA")
    expect(mensajeDe(antes)).toBe(TEXTOS.noIniciada)
    expect(obtenerDoble().llamadas).toEqual([])

    const admin = await entrar(sala.id, e.tokenAdmin)
    expect(admin.statusCode, admin.body).toBe(200)
    expect(admin.headers["cache-control"]).toBe("no-store")
    expect(obtenerDoble().llamadas[0]).toEqual({
      operacion: "abrirSala",
      datos: { meetingId: sala.meetingId, nombre: "Asesoría", cupo: 6 },
    })
    const createTime = obtenerDoble().salas.get(sala.meetingId)?.createTime
    expect(createTime).toBeTruthy()
    expect(parametrosDe(admin).get("role")).toBe("moderador")
    expect(parametrosDe(admin).get("fullName")).toBe("Administración")
    expect(parametrosDe(admin).get("createTime")).toBe(createTime)
    expect((await leerSesionDb(sala.id))?.abiertaEn).not.toBeNull()

    for (const [token, nombre] of [
      [e.tokenDirecta, "Invitada Directa"],
      [e.tokenAlumno, "Alumna Sala"],
      [e.tokenMaestro, "Maestra Sala"],
    ] as const) {
      const respuesta = await entrar(sala.id, token)
      expect(respuesta.statusCode, `${nombre}: ${respuesta.body}`).toBe(200)
      expect(parametrosDe(respuesta).get("role")).toBe("asistente")
      expect(parametrosDe(respuesta).get("fullName")).toBe(nombre)
      expect(parametrosDe(respuesta).get("createTime")).toBe(createTime)
    }
    expect(obtenerDoble().llamadas.filter((l) => l.operacion === "abrirSala")).toHaveLength(1)
  })

  it("VIVO-1C06b: el no invitado, el alumno de una clase invitada archivada y el id de una sesión de una clase ⇒ 403 SIN_ACCESO_A_LA_SALA con el mismo cuerpo que una sala inexistente", async () => {
    reiniciarDoble()
    const e = await escenario()
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      abiertaEn: new Date(),
      claseIds: [e.claseId, e.claseArchivadaId],
    })
    const inexistente = await entrar(randomUUID(), e.tokenAlumnoAjeno)
    expect(inexistente.statusCode).toBe(403)
    expect(codigoDe(inexistente)).toBe("SIN_ACCESO_A_LA_SALA")
    const deClase = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sesion = await crearSesionDePrueba({
      claseId: deClase.claseId,
      creadoPor: deClase.maestro.id,
      abiertaEn: new Date(),
    })
    for (const [nombre, respuesta] of [
      ["no invitado", await entrar(sala.id, e.tokenAlumnoAjeno)],
      ["maestro no invitado", await entrar(sala.id, e.tokenMaestroAjeno)],
      ["clase archivada", await entrar(sala.id, e.tokenAlumnoArchivada)],
      ["sesión de una clase", await entrar(sesion.id, deClase.tokenAlumno)],
      ["sesión de una clase, admin", await entrar(sesion.id, e.tokenAdmin)],
    ] as const) {
      expect(respuesta.statusCode, nombre).toBe(403)
      expect(respuesta.body, nombre).toBe(inexistente.body)
    }
    expect(obtenerDoble().llamadas).toEqual([])
  })

  it("VIVO-1C06c: con la sala llena, el invitado recibe 409 SALA_LLENA con el texto de la sala; el admin entra igual", async () => {
    reiniciarDoble()
    const e = await escenario()
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      abiertaEn: new Date(),
      usuarioIds: [e.directa.id],
    })
    obtenerDoble().salas.set(sala.meetingId, {
      abierta: true,
      participantes: 5,
      moderadores: 1,
      createTime: "1700000000123",
    })
    const llena = await entrar(sala.id, e.tokenDirecta)
    expect(llena.statusCode).toBe(409)
    expect(codigoDe(llena)).toBe("SALA_LLENA")
    expect(mensajeDe(llena)).toBe(TEXTOS.llena)
    const admin = await entrar(sala.id, e.tokenAdmin)
    expect(admin.statusCode, admin.body).toBe(200)
    expect(parametrosDe(admin).get("createTime")).toBe("1700000000123")
  })

  it("VIVO-1C06d: si la sala se borra mientras el admin la abre, la entrada responde 404 sin firmar", async () => {
    reiniciarDoble()
    const e = await escenario()
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      usuarioIds: [e.directa.id],
    })
    let soltar: () => void = () => undefined
    let avisar: () => void = () => undefined
    const retenida = new Promise<void>((resolver) => {
      avisar = resolver
    })
    obtenerDoble().antesDeAbrirSala = () =>
      new Promise<void>((resolver) => {
        soltar = resolver
        avisar()
      })
    const entrada = entrar(sala.id, e.tokenAdmin)
    await retenida
    expect(
      (await pedir({ method: "DELETE", url: urlSalaAdmin(sala.id), token: e.tokenAdmin }))
        .statusCode,
    ).toBe(204)
    soltar()
    const respuesta = await entrada
    expect(respuesta.statusCode).toBe(404)
    expect(mensajeDe(respuesta)).toBe(TEXTOS.noEncontrada)
    expect(obtenerDoble().llamadas.filter((l) => l.operacion === "enlaceDeEntrada")).toEqual([])
  })
})

describe("VIVO-1C08: lo que sale de una sala", () => {
  it("VIVO-1C08b: la sala, la lista y la entrada no traen correo, estado de pago, restricción, meetingId ni trabajoId", async () => {
    reiniciarDoble()
    const e = await escenario()
    const sala = await crearPorLaApi(
      e,
      salaValida({ claseIds: [e.claseId], usuarioIds: [e.directa.id, e.maestra.id] }),
    )
    const respuestas = [
      await pedir({ method: "GET", url: urlSalaAdmin(sala.id), token: e.tokenAdmin }),
      await pedir({ method: "GET", url: `${urlSalasAdmin}?momento=proximas`, token: e.tokenAdmin }),
      await pedir({ method: "POST", url: urlEntradaSala(sala.id), token: e.tokenAdmin }),
    ]
    for (const respuesta of respuestas) {
      expect(respuesta.statusCode, respuesta.body).toBe(200)
      expect(palabrasProhibidasEn(respuesta)).toEqual([])
      expect(respuesta.body).not.toContain("@pruebas.local")
      expect(respuesta.body).not.toMatch(/"email"|"correo"/)
    }
    const leida = salaRespuestaSchema.parse(respuestas[0]?.json()).sala
    expect(leida.invitados.personas.map((p) => Object.keys(p).sort())).toEqual([
      ["id", "nombre", "rol"],
      ["id", "nombre", "rol"],
    ])
  })
})

describe("VIVO-1C32: el cursor de GET /admin/salas", () => {
  const lista = (e: EscenarioDeSalas, consulta: Record<string, string>) =>
    pedir({
      method: "GET",
      url: `${urlSalasAdmin}?${new URLSearchParams(consulta).toString()}`,
      token: e.tokenAdmin,
    })

  it("VIVO-1C32a: el cursor de próximas en pasadas, una sala que terminó entre dos páginas y el id de una sesión de una clase ⇒ 400 «cursor: no es válido» con el mismo cuerpo que un id inexistente", async () => {
    const e = await escenario()
    const proxima = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      inicio: new Date(Date.now() + 5 * HORA_MS),
      claseIds: [e.claseId],
    })
    const enCurso = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      inicio: new Date(Date.now() - 20 * MINUTO_MS),
      claseIds: [e.claseId],
    })
    const deClase = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sesion = await crearSesionDePrueba({
      claseId: deClase.claseId,
      creadoPor: deClase.maestro.id,
    })
    const inicioDe = async (id: string): Promise<string> => {
      const fila = await leerSesionDb(id)
      if (fila === null) throw new Error("Precondición: la fila existe")
      return fila.inicio.toISOString()
    }
    const enCursoInicio = await inicioDe(enCurso.id)
    expect(
      (await lista(e, { momento: "proximas", cursor: enCurso.id, cursorInicio: enCursoInicio }))
        .statusCode,
    ).toBe(200)
    await obtenerDb().sesionEnVivo.update({
      where: { id: enCurso.id },
      data: {
        duracionMinutos: 15,
        terminaEn: new Date(new Date(enCursoInicio).getTime() + 15 * MINUTO_MS),
      },
      select: { id: true },
    })
    const inexistente = await lista(e, {
      momento: "proximas",
      cursor: randomUUID(),
      cursorInicio: await inicioDe(proxima.id),
    })
    expect(inexistente.statusCode).toBe(400)
    expect(mensajeDe(inexistente)).toBe("cursor: no es válido")
    const casos: [string, Record<string, string>][] = [
      [
        "de próximas en pasadas",
        { momento: "pasadas", cursor: proxima.id, cursorInicio: await inicioDe(proxima.id) },
      ],
      [
        "terminó entre páginas",
        { momento: "proximas", cursor: enCurso.id, cursorInicio: enCursoInicio },
      ],
      [
        "sesión de una clase",
        { momento: "proximas", cursor: sesion.id, cursorInicio: await inicioDe(sesion.id) },
      ],
    ]
    for (const [nombre, consulta] of casos) {
      const respuesta = await lista(e, consulta)
      expect(respuesta.statusCode, nombre).toBe(400)
      expect(respuesta.body, nombre).toBe(inexistente.body)
    }
  })

  it("VIVO-1C32b: recorrer próximas y pasadas de 2 en 2 con empates de inicio, desde una sala marcadora propia: cada sala de la prueba sale una sola vez, en su lista y en su orden", async () => {
    const e = await escenario()
    // T-11: la lista del admin es global y otros archivos crean y borran salas a la vez. La prueba no
    // la recorre entera: parte de una sala marcadora propia (su cursor) y lee solo su tramo, con
    // inicios lejanos y al azar que ningún otro archivo usa (§E4.2 (2)).
    const dias = 400 + Math.floor(Math.random() * 300)
    const futuro = new Date(Date.now() + dias * 86_400_000)
    futuro.setUTCSeconds(0, 0)
    const pasado = new Date(Date.now() - dias * 86_400_000)
    pasado.setUTCSeconds(0, 0)
    // Las marcadoras van justo antes del tramo de cada lista: un minuto antes en próximas
    // (ascendente) y un minuto después en pasadas (descendente).
    const marcadoraProxima = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      inicio: new Date(futuro.getTime() - MINUTO_MS),
      usuarioIds: [e.directa.id],
    })
    const marcadoraPasada = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      inicio: new Date(pasado.getTime() + MINUTO_MS),
      usuarioIds: [e.directa.id],
    })
    const proximas: { id: string; inicio: number }[] = []
    const pasadas: { id: string; inicio: number }[] = []
    for (let i = 0; i < 5; i += 1) {
      // Las tres primeras de cada lista empatan en el inicio.
      const desfase = i < 3 ? 0 : i * MINUTO_MS
      const enElFuturo = new Date(futuro.getTime() + desfase)
      const enElPasado = new Date(pasado.getTime() - desfase)
      proximas.push({
        id: (
          await crearSalaDePrueba(idsSalas, {
            creadoPor: e.adminId,
            inicio: enElFuturo,
            usuarioIds: [e.directa.id],
          })
        ).id,
        inicio: enElFuturo.getTime(),
      })
      pasadas.push({
        id: (
          await crearSalaDePrueba(idsSalas, {
            creadoPor: e.adminId,
            inicio: enElPasado,
            usuarioIds: [e.directa.id],
          })
        ).id,
        inicio: enElPasado.getTime(),
      })
    }
    // El orden de cada lista: (inicio, id), ascendente en próximas y descendente en pasadas; los ids,
    // como texto en minúsculas (el mismo orden que el uuid de PostgreSQL).
    const comparar = (a: { id: string; inicio: number }, b: { id: string; inicio: number }) =>
      a.inicio - b.inicio || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
    const esperadasProximas = [...proximas].sort(comparar).map((s) => s.id)
    const esperadasPasadas = [...pasadas]
      .sort(comparar)
      .reverse()
      .map((s) => s.id)
    // Desde la marcadora, de 2 en 2, hasta ver las cinco salas propias de esa lista (o el final).
    const recorrer = async (
      momento: "proximas" | "pasadas",
      marcadora: string,
      propiasDeLaLista: string[],
    ): Promise<string[]> => {
      const fila = await leerSesionDb(marcadora)
      if (fila === null) throw new Error("Precondición: la marcadora existe")
      const vistos: string[] = []
      let consulta: Record<string, string> = {
        momento,
        limite: "2",
        cursor: marcadora,
        cursorInicio: fila.inicio.toISOString(),
      }
      for (let paginas = 0; paginas < 20; paginas += 1) {
        const respuesta = await lista(e, consulta)
        expect(respuesta.statusCode, respuesta.body).toBe(200)
        const cuerpo = listaDeSalasRespuestaSchema.parse(respuesta.json())
        vistos.push(...cuerpo.salas.map((s) => s.id))
        const completas = propiasDeLaLista.every((id) => vistos.includes(id))
        if (completas || cuerpo.siguienteCursor === null || cuerpo.siguienteCursorInicio === null) {
          return vistos
        }
        consulta = {
          momento,
          limite: "2",
          cursor: cuerpo.siguienteCursor,
          cursorInicio: cuerpo.siguienteCursorInicio,
        }
      }
      throw new Error("El tramo de la prueba no terminó en 20 páginas")
    }
    const enProximas = await recorrer("proximas", marcadoraProxima.id, esperadasProximas)
    const enPasadas = await recorrer("pasadas", marcadoraPasada.id, esperadasPasadas)
    const propias = (vistos: string[], ids: string[]) => vistos.filter((id) => ids.includes(id))
    expect(propias(enProximas, esperadasProximas)).toEqual(esperadasProximas)
    expect(propias(enProximas, esperadasPasadas)).toEqual([])
    expect(propias(enPasadas, esperadasPasadas)).toEqual(esperadasPasadas)
    expect(propias(enPasadas, esperadasProximas)).toEqual([])
  }, 60_000)
})

describe("VIVO-1C34: el evento va en la transacción del dato", () => {
  it("VIVO-1C34: cada encolar y cancelar de handlers/envivo/salas.ts lleva el sql de la transacción", () => {
    const handler = readFileSync(
      join(import.meta.dirname, "..", "src", "handlers", "envivo", "salas.ts"),
      "utf8",
    )
    const llamadas = [...handler.matchAll(/\b(encolar|cancelar)\(([^)]*\{[^}]*\})/g)]
    expect(llamadas.map((m) => m[1])).toEqual(["encolar", "cancelar", "encolar", "cancelar"])
    for (const llamada of llamadas) expect(llamada[2], llamada[0]).toMatch(/\bsql\b/)
  })
})

describe("VIVO-1C35 (H-02): una clase invitada que se borra en medio", () => {
  const borrarLaClase = (claseId: string) => async (): Promise<void> => {
    await obtenerDb().clase.delete({ where: { id: claseId }, select: { id: true } })
  }

  const esperarError = async (promesa: Promise<unknown>): Promise<AppError> => {
    try {
      await promesa
    } catch (error) {
      if (error instanceof AppError) return error
      throw error
    }
    throw new Error("Se esperaba un AppError")
  }

  it("VIVO-1C35a: crear con la clase borrada después de la validación ⇒ 400 VALIDACION con el texto de la validación, sin sala, invitaciones ni trabajo", async () => {
    const e = await escenario()
    const extra = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const id = randomUUID()
    const { ejecutor, disparado } = ejecutorConGancho(
      "clase.count",
      borrarLaClase(extra.claseAjenaId),
    )
    const error = await esperarError(
      crearSala(
        {
          id,
          creadoPor: e.adminId,
          trabajoId: randomUUID(),
          ahora: new Date(),
          titulo: "Carrera",
          inicio: new Date(Date.now() + HORA_MS),
          duracionMinutos: 60,
          invitados: { claseIds: [e.claseId, extra.claseAjenaId], usuarioIds: [] },
        },
        async () => undefined,
        ejecutor,
      ),
    )
    expect(disparado()).toBe(true)
    expect(error.codigo).toBe("VALIDACION")
    expect(error.estado).toBe(400)
    expect(error.message).toBe(TEXTOS.invitados)
    expect(await leerSesionDb(id)).toBeNull()
    expect(await leerInvitacionesDb(id)).toEqual([])
    expect(await trabajosDeSesion(id)).toEqual([])
  })

  it("VIVO-1C35b: editar con la clase borrada después de la validación ⇒ 400 VALIDACION, las invitaciones de antes siguen y no se encola nada", async () => {
    const e = await escenario()
    const extra = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      usuarioIds: [e.directa.id],
    })
    const antes = await leerSesionDb(sala.id)
    const { ejecutor, disparado } = ejecutorConGancho(
      "clase.count",
      borrarLaClase(extra.claseAjenaId),
    )
    const error = await esperarError(
      editarSala(
        {
          salaId: sala.id,
          idTrabajoNuevo: randomUUID(),
          ahora: new Date(),
          titulo: "Carrera",
          inicio: new Date(Date.now() + 5 * HORA_MS),
          duracionMinutos: 60,
          version: 0,
          invitados: { claseIds: [extra.claseAjenaId], usuarioIds: [e.directa.id] },
        },
        async () => undefined,
        ejecutor,
      ),
    )
    expect(disparado()).toBe(true)
    expect(error.codigo).toBe("VALIDACION")
    expect(error.message).toBe(TEXTOS.invitados)
    expect(await leerInvitacionesDb(sala.id)).toEqual([{ claseId: null, usuarioId: e.directa.id }])
    const despues = await leerSesionDb(sala.id)
    expect(despues?.version).toBe(antes?.version)
    expect(despues?.titulo).toBe(antes?.titulo)
    expect(await trabajosDeSesion(sala.id)).toEqual([])
  })
})

// El borrado de una clase (autocommit, desde otra conexión) quedó esperando un candado: lo usan los
// casos de T-10 para fijar el orden «la edición primero, el borrado detrás de la fila que tiene».
const esperarBorradoDeClaseEnEspera = async (): Promise<void> => {
  const limite = Date.now() + 10_000
  while (Date.now() < limite) {
    const [fila] = await obtenerDb().$queryRaw<{ n: number }[]>`
      SELECT count(*)::int AS n FROM pg_stat_activity
      WHERE wait_event_type = 'Lock' AND query ILIKE 'DELETE FROM "public"."clases"%'`
    if ((fila?.n ?? 0) >= 1) return
    await new Promise((resolver) => setTimeout(resolver, 25))
  }
  throw new Error("Precondición: el borrado de la clase no quedó esperando la invitación")
}

// ENVIVO-01c, corrección de la ronda 1 (T-10 y el arbitraje del manager): editar reemplaza las
// invitaciones por diferencia (crear primero las que entran, borrar después las que salen y no tocar
// las que se conservan), así la edición nunca toma la fila de una invitación a una clase y después
// pide esa clase por la llave foránea. Cada carrera fija su orden: la clase retenida con FOR UPDATE
// (como borrarClaseDefinitivamente) y la edición formada detrás de ESA fila, o un gancho en el punto
// exacto del adaptador. Ninguna termina en 500 ni en un interbloqueo.
describe("VIVO-1C36: editar una sala contra borrar una clase invitada (T-10)", () => {
  const MOTIVO_INTERBLOQUEO = /40P01|deadlock|P2034/

  const claseExtra = async (nombre: string) => {
    const maestro = await crearUsuarioDePrueba(idsUsuarios, {
      rol: "maestro",
      nombre: `M ${nombre}`,
    })
    return crearClaseDePrueba(idsClases, { maestroId: maestro.id, nombre })
  }

  const invitacionesConId = (salaId: string) =>
    obtenerDb().invitacionDeSala.findMany({
      where: { sesionId: salaId },
      select: { id: true, claseId: true, usuarioId: true, creadoEn: true },
      orderBy: { id: "asc" },
    })

  // La retenedora toma las clases con FOR UPDATE, lanza la edición, espera que se forme detrás de
  // ella (la llave foránea de la clase que entra) y después borra, en su orden, las clases dadas.
  const editarContraBorrado = async ({
    salaId,
    retenidas,
    borrar,
    cuerpo,
    token,
  }: {
    salaId: string
    retenidas: readonly string[]
    borrar: readonly string[]
    cuerpo: object
    token: string
  }): Promise<{ respuesta: LightMyRequestResponse; errorDelBorrado: string | null }> => {
    let edicion: Promise<LightMyRequestResponse> | undefined
    let errorDelBorrado: string | null = null
    await obtenerDb()
      .$transaction(
        async (tx) => {
          for (const id of retenidas) {
            const fila = await tx.$queryRaw<{ id: string }[]>`
              SELECT id::text AS id FROM clases WHERE id = ${id}::uuid FOR UPDATE`
            if (fila.length !== 1) throw new Error("Precondición: la retenedora tomó la clase")
          }
          const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
          if (!propio) throw new Error("Precondición: el pid de la retenedora")
          edicion = pedir({ method: "PUT", url: urlSalaAdmin(salaId), token, payload: cuerpo })
          const limite = Date.now() + 10_000
          let formada = false
          while (!formada && Date.now() < limite) {
            formada = (await formadasDetrasDe(propio.pid)) >= 1
            if (!formada) await new Promise((resolver) => setTimeout(resolver, 25))
          }
          if (!formada) throw new Error("Precondición: la edición no esperó la clase retenida")
          for (const id of borrar) {
            await tx.clase.delete({ where: { id }, select: { id: true } })
          }
        },
        { timeout: 30_000, maxWait: 5_000 },
      )
      .catch((error: unknown) => {
        errorDelBorrado = String(error)
      })
    if (!edicion) throw new Error("Precondición: la edición se lanzó")
    return { respuesta: await edicion, errorDelBorrado }
  }

  it("VIVO-1C36a (hermano 2): con X solo en la lista nueva, borrar X a la vez ⇒ 400 VALIDACION de H-02; la sala, sus invitaciones y su trabajo quedan como estaban", async () => {
    const e = await escenario()
    const x = await claseExtra("Clase X 36a")
    const sala = await crearPorLaApi(e, salaValida({ usuarioIds: [e.directa.id] }))
    const antes = await invitacionesConId(sala.id)
    const fila = await leerSesionDb(sala.id)
    const { respuesta, errorDelBorrado } = await editarContraBorrado({
      salaId: sala.id,
      retenidas: [x.id],
      borrar: [x.id],
      token: e.tokenAdmin,
      cuerpo: {
        ...salaValida(
          { claseIds: [x.id], usuarioIds: [e.directa.id] },
          new Date(Date.now() + 9 * HORA_MS),
        ),
        version: 0,
      },
    })
    expect(errorDelBorrado).toBeNull()
    expect(respuesta.statusCode, respuesta.body).toBe(400)
    expect(mensajeDe(respuesta)).toBe(TEXTOS.invitados)
    expect(respuesta.body).not.toMatch(MOTIVO_INTERBLOQUEO)
    expect(await invitacionesConId(sala.id)).toEqual(antes)
    const despues = await leerSesionDb(sala.id)
    expect(despues?.version).toBe(fila?.version)
    expect(despues?.trabajoId).toBe(fila?.trabajoId)
    expect((await trabajosDeSesion(sala.id)).map((t) => t.state)).toEqual(["created"])
    expect(await obtenerDb().clase.findUnique({ where: { id: x.id } })).toBeNull()
  }, 60_000)

  it("VIVO-1C36b (hermano 3): con X solo en la lista vieja, la edición quita su invitación y el borrado de X espera detrás de esa fila; la edición responde 200 y el borrado termina después", async () => {
    const e = await escenario()
    const x = await claseExtra("Clase X 36b")
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      claseIds: [x.id],
      usuarioIds: [e.directa.id],
    })
    let borrado: Promise<unknown> | undefined
    const { ejecutor, disparado } = ejecutorConGancho("invitacionDeSala.deleteMany", async () => {
      // Las consultas de Prisma no corren hasta que alguien las espera: then() la lanza ya.
      borrado = obtenerDb()
        .clase.delete({ where: { id: x.id }, select: { id: true } })
        .then((fila) => fila)
      await esperarBorradoDeClaseEnEspera()
    })
    const editada = await editarSala(
      {
        salaId: sala.id,
        idTrabajoNuevo: randomUUID(),
        ahora: new Date(),
        titulo: "Sale X",
        inicio: new Date(Date.now() + 5 * HORA_MS),
        duracionMinutos: 60,
        version: 0,
        invitados: { claseIds: [], usuarioIds: [e.directa.id] },
      },
      async () => undefined,
      ejecutor,
    )
    expect(disparado()).toBe(true)
    expect(editada.clases).toEqual([])
    if (!borrado) throw new Error("Precondición: el borrado se lanzó")
    await borrado
    expect(await obtenerDb().clase.findUnique({ where: { id: x.id } })).toBeNull()
    expect(await leerInvitacionesDb(sala.id)).toEqual([{ claseId: null, usuarioId: e.directa.id }])
  }, 60_000)

  it("VIVO-1C36c (hermano 4, contra borrar X): sale X y entra Y; el borrado de X espera la invitación que la edición quita; la edición responde 200 con Y", async () => {
    const e = await escenario()
    const x = await claseExtra("Clase X 36c")
    const y = await claseExtra("Clase Y 36c")
    const sala = await crearSalaDePrueba(idsSalas, { creadoPor: e.adminId, claseIds: [x.id] })
    let borrado: Promise<unknown> | undefined
    const { ejecutor, disparado } = ejecutorConGancho("invitacionDeSala.deleteMany", async () => {
      // Las consultas de Prisma no corren hasta que alguien las espera: then() la lanza ya.
      borrado = obtenerDb()
        .clase.delete({ where: { id: x.id }, select: { id: true } })
        .then((fila) => fila)
      await esperarBorradoDeClaseEnEspera()
    })
    const editada = await editarSala(
      {
        salaId: sala.id,
        idTrabajoNuevo: randomUUID(),
        ahora: new Date(),
        titulo: "Sale X, entra Y",
        inicio: new Date(Date.now() + 5 * HORA_MS),
        duracionMinutos: 60,
        version: 0,
        invitados: { claseIds: [y.id], usuarioIds: [] },
      },
      async () => undefined,
      ejecutor,
    )
    expect(disparado()).toBe(true)
    expect(editada.clases.map((c) => c.id)).toEqual([y.id])
    if (!borrado) throw new Error("Precondición: el borrado se lanzó")
    await borrado
    expect(await leerInvitacionesDb(sala.id)).toEqual([{ claseId: y.id, usuarioId: null }])
  }, 60_000)

  it("VIVO-1C36d (hermano 4, contra borrar Y, y con X e Y borrándose en la misma transacción): la edición espera Y sin tener ninguna fila de X; responde 400 VALIDACION, el borrado confirma y no hay interbloqueo", async () => {
    const e = await escenario()
    const x = await claseExtra("Clase X 36d")
    const y = await claseExtra("Clase Y 36d")
    const z = await claseExtra("Clase Z 36d")
    const cuerpo = {
      ...salaValida({ claseIds: [y.id] }, new Date(Date.now() + 9 * HORA_MS)),
      version: 0,
    }

    // Solo contra borrar Y: la sala de antes (con X) queda intacta.
    const sola = await crearPorLaApi(e, salaValida({ claseIds: [x.id] }))
    const antes = await invitacionesConId(sola.id)
    const contraY = await editarContraBorrado({
      salaId: sola.id,
      retenidas: [y.id],
      borrar: [y.id],
      token: e.tokenAdmin,
      cuerpo,
    })
    expect(contraY.errorDelBorrado).toBeNull()
    expect(contraY.respuesta.statusCode, contraY.respuesta.body).toBe(400)
    expect(mensajeDe(contraY.respuesta)).toBe(TEXTOS.invitados)
    expect(await invitacionesConId(sola.id)).toEqual(antes)

    // X (sale) y Z (entra) se borran en la misma transacción, que tiene Z antes de borrar X.
    const sala = await crearPorLaApi(e, salaValida({ claseIds: [x.id] }))
    const ambas = await editarContraBorrado({
      salaId: sala.id,
      retenidas: [z.id],
      borrar: [x.id, z.id],
      token: e.tokenAdmin,
      cuerpo: { ...cuerpo, invitados: { claseIds: [z.id], usuarioIds: [] } },
    })
    expect(ambas.errorDelBorrado, "el borrado no debe ser víctima de un interbloqueo").toBeNull()
    expect(ambas.respuesta.statusCode, ambas.respuesta.body).toBe(400)
    expect(ambas.respuesta.body).not.toMatch(MOTIVO_INTERBLOQUEO)
    expect(await obtenerDb().clase.count({ where: { id: { in: [x.id, z.id] } } })).toBe(0)
    expect(await leerInvitacionesDb(sala.id)).toEqual([])
    expect((await leerSesionDb(sala.id))?.version).toBe(0)
  }, 60_000)

  it("VIVO-1C36e (hermano 6): dos ediciones de la misma sala, en serie por el candado (la sala retenida con FOR UPDATE): la segunda calcula la diferencia sobre lo que confirmó la primera; al final quedan exactamente sus invitados", async () => {
    const e = await escenario()
    const x = await claseExtra("Clase X 36e")
    const sala = await crearPorLaApi(e, salaValida({ claseIds: [e.claseId] }))
    const editar = (claseIds: string[], usuarioIds: string[], version: number) =>
      pedir({
        method: "PUT",
        url: urlSalaAdmin(sala.id),
        token: e.tokenAdmin,
        payload: { ...salaValida({ claseIds, usuarioIds }, new Date(sala.inicio)), version },
      })
    let primera: Promise<LightMyRequestResponse> | undefined
    let segunda: Promise<LightMyRequestResponse> | undefined
    await obtenerDb().$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT id FROM sesiones_en_vivo WHERE id = ${sala.id}::uuid FOR UPDATE`
        const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
        if (!propio) throw new Error("Precondición: el pid de la retenedora")
        const esperarFormadas = async (n: number): Promise<void> => {
          const limite = Date.now() + 10_000
          while (Date.now() < limite) {
            if ((await formadasDetrasDe(propio.pid)) >= n) return
            await new Promise((resolver) => setTimeout(resolver, 25))
          }
          throw new Error(`Precondición: ${String(n)} ediciones formadas detrás de la sala`)
        }
        primera = editar([e.claseId, x.id], [e.directa.id], 0)
        await esperarFormadas(1)
        segunda = editar([x.id], [e.maestra.id], 1)
        await esperarFormadas(2)
      },
      { timeout: 30_000, maxWait: 5_000 },
    )
    if (!primera || !segunda) throw new Error("Precondición: las dos ediciones se lanzaron")
    expect((await primera).statusCode).toBe(200)
    expect((await segunda).statusCode).toBe(200)
    const finales = await leerInvitacionesDb(sala.id)
    expect(finales.map((i) => i.claseId ?? i.usuarioId).sort()).toEqual([x.id, e.maestra.id].sort())
    expect((await leerSesionDb(sala.id))?.version).toBe(2)
  }, 60_000)

  it("VIVO-1C36f: editar no toca las invitaciones que se conservan (mismo id y misma fecha); solo crea las que entran y borra las que salen", async () => {
    const e = await escenario()
    const x = await claseExtra("Clase X 36f")
    const sala = await crearPorLaApi(
      e,
      salaValida({ claseIds: [e.claseId, x.id], usuarioIds: [e.directa.id] }),
    )
    const antes = await invitacionesConId(sala.id)
    const respuesta = await pedir({
      method: "PUT",
      url: urlSalaAdmin(sala.id),
      token: e.tokenAdmin,
      payload: {
        ...salaValida(
          { claseIds: [e.claseId], usuarioIds: [e.directa.id, e.maestra.id] },
          new Date(sala.inicio),
        ),
        version: 0,
      },
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    const despues = await invitacionesConId(sala.id)
    const conservadas = antes.filter((i) => i.claseId === e.claseId || i.usuarioId === e.directa.id)
    expect(conservadas).toHaveLength(2)
    for (const conservada of conservadas) {
      expect(despues, "la invitación conservada sigue igual").toContainEqual(conservada)
    }
    expect(despues.some((i) => i.claseId === x.id)).toBe(false)
    expect(despues.filter((i) => i.usuarioId === e.maestra.id)).toHaveLength(1)
    expect(despues).toHaveLength(3)
  })
})
