import { randomUUID } from "node:crypto"

import {
  errorApiSchema,
  listaDeSalasRespuestaSchema,
  proximasRespuestaSchema,
  salaRespuestaSchema,
} from "@campus/shared"
import Fastify, { type FastifyInstance, type LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { manejoDeErrores } from "../src/handlers/errores.js"
import { protegido, registrarMiddleware } from "../src/middleware/index.js"
import { borrarUsuariosDePrueba, crearUsuarioDePrueba, firmarTokenDePrueba } from "./ayudas-auth.js"
import {
  borrarMovimientosYClasesDePrueba,
  crearClaseDePrueba,
  inscribirDePrueba,
} from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  borrarSalasDePrueba,
  codigoDe,
  construirAppDeEnVivo,
  crearEscenarioDeSalas,
  crearSalaDePrueba,
  crearSesionDePrueba,
  HORA_MS,
  leerInvitacionesDb,
  leerSesionDb,
  mensajeDe,
  pedirEnVivo,
  salaValida,
  urlEntradaSala,
  urlProximas,
  urlSalaAdmin,
  urlSalasAdmin,
  type EscenarioDeSalas,
} from "./ayudas-envivo.js"

// ENVIVO-01c, ronda 1 del tester: las prioridades del manager (el interbloqueo de editar una sala
// contra borrar una clase invitada, «Próximas» con clases archivadas, la lista con todos sus
// invitados, editar con una clase archivada, la entrada de un invitado que pierde el acceso) y
// requireInvitacion. Doble en memoria, base desechable; todo conteo se filtra por las filas propias.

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

const INVITADOS_NO_VALIDOS = "Hay una clase o una persona que ya no se puede invitar."
const SIN_ACCESO = {
  error: { codigo: "SIN_ACCESO_A_LA_SALA", mensaje: "No tienes acceso a esta sala." },
}

const proximasDe = async (token: string): Promise<string[]> => {
  const respuesta = await pedir({ method: "GET", url: urlProximas, token })
  expect(respuesta.statusCode, respuesta.body).toBe(200)
  return proximasRespuestaSchema.parse(respuesta.json()).proximas.map((p) => p.id)
}

const archivar = (claseId: string) =>
  obtenerDb().clase.update({
    where: { id: claseId },
    data: { activa: false, archivadaEn: new Date() },
    select: { id: true },
  })

describe("ATQ-VIVO-C01: editar una sala que invita a X mientras X se borra (prioridad 1 del manager)", () => {
  it("ATQ-VIVO-C01: con X tomada FOR UPDATE y borrada en cascada mientras la edición espera su llave foránea ⇒ la edición nunca responde 500", async () => {
    const e = await escenario()
    const maestro = await crearUsuarioDePrueba(idsUsuarios, { rol: "maestro", nombre: "Maestro X" })
    const x = await crearClaseDePrueba(idsClases, { maestroId: maestro.id, nombre: "Clase X" })
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      inicio: new Date(Date.now() + 4 * HORA_MS),
      claseIds: [x.id],
    })
    const inicio = (await leerSesionDb(sala.id))?.inicio
    if (inicio === undefined) throw new Error("Precondición: la sala existe")

    let edicion: Promise<LightMyRequestResponse> | undefined
    let borradoFallo: string | null = null
    await obtenerDb()
      .$transaction(
        async (tx) => {
          // El orden de borrarClaseDefinitivamente: la clase FOR UPDATE y después la cascada.
          const tomada = await tx.$queryRaw<{ id: string }[]>`
          SELECT id::text AS id FROM clases WHERE id = ${x.id}::uuid FOR UPDATE`
          expect(tomada, "Precondición: la retenedora tomó la clase X").toHaveLength(1)
          const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
          if (!propio) throw new Error("Precondición: el pid de la retenedora")
          edicion = pedir({
            method: "PUT",
            url: urlSalaAdmin(sala.id),
            token: e.tokenAdmin,
            payload: {
              ...salaValida({ claseIds: [x.id] }, inicio),
              titulo: "Editada mientras se borra X",
              version: 0,
            },
          })
          const limite = Date.now() + 10_000
          let formada = false
          while (!formada && Date.now() < limite) {
            formada = (await formadasDetrasDe(propio.pid)) >= 1
            if (!formada) await esperar(25)
          }
          expect(formada, "Precondición: la edición esperó la llave foránea de X").toBe(true)
          try {
            await tx.$executeRaw`DELETE FROM clases WHERE id = ${x.id}::uuid`
          } catch (error) {
            borradoFallo = String(error)
            throw error
          }
        },
        { timeout: 30_000, maxWait: 5_000 },
      )
      .catch(() => undefined)
    if (!edicion) throw new Error("Precondición: la edición se lanzó")
    const respuesta = await edicion
    const resumen = `${String(respuesta.statusCode)} ${respuesta.body} | borrado: ${String(borradoFallo)}`
    expect(respuesta.statusCode, resumen).not.toBe(500)
    if (respuesta.statusCode >= 400) {
      expect(errorApiSchema.parse(respuesta.json()).error.codigo, resumen).not.toBe("ERROR_INTERNO")
    }
  }, 60_000)
})

describe("ATQ-VIVO-C02: «Próximas» con una clase archivada (M-01)", () => {
  it("ATQ-VIVO-C02a: el maestro no ve las clases en vivo de su clase archivada ni la sala que invita a esa clase; sí la sala que lo invita directamente", async () => {
    const e = await escenario()
    const y = await crearClaseDePrueba(idsClases, { maestroId: e.maestra.id, nombre: "Clase Y" })
    const sesionY = await crearSesionDePrueba({
      claseId: y.id,
      creadoPor: e.maestra.id,
      inicio: new Date(Date.now() + 2 * HORA_MS),
    })
    const salaPorY = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      inicio: new Date(Date.now() + 3 * HORA_MS),
      claseIds: [y.id],
    })
    const salaDirecta = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      inicio: new Date(Date.now() + 4 * HORA_MS),
      claseIds: [y.id],
      usuarioIds: [e.maestra.id],
    })
    const antes = await proximasDe(e.tokenMaestro)
    expect(antes, "Precondición: con Y activa, las tres aparecen").toEqual(
      expect.arrayContaining([sesionY.id, salaPorY.id, salaDirecta.id]),
    )
    await archivar(y.id)

    const despues = await proximasDe(e.tokenMaestro)
    expect(despues).not.toContain(sesionY.id)
    expect(despues).not.toContain(salaPorY.id)
    expect(despues).toContain(salaDirecta.id)
  })

  it("ATQ-VIVO-C02b: el alumno inscrito tampoco ve las de su clase archivada ni la sala que la invita; la invitación directa sí, una sola vez aunque también lo invite una clase activa", async () => {
    const e = await escenario()
    const y = await crearClaseDePrueba(idsClases, { maestroId: e.maestra.id, nombre: "Clase Y2" })
    await inscribirDePrueba(y.id, e.alumna.id)
    const sesionY = await crearSesionDePrueba({
      claseId: y.id,
      creadoPor: e.maestra.id,
      inicio: new Date(Date.now() + 2 * HORA_MS),
    })
    const salaPorY = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      inicio: new Date(Date.now() + 3 * HORA_MS),
      claseIds: [y.id],
    })
    const dobleCamino = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      inicio: new Date(Date.now() + 5 * HORA_MS),
      claseIds: [e.claseId],
      usuarioIds: [e.alumna.id],
    })
    await archivar(y.id)

    const vistas = await proximasDe(e.tokenAlumno)
    expect(vistas).not.toContain(sesionY.id)
    expect(vistas).not.toContain(salaPorY.id)
    expect(vistas.filter((id) => id === dobleCamino.id)).toHaveLength(1)
  })

  it("ATQ-VIVO-C02c: un alumno ajeno no ve las clases en vivo ni las salas de otros; las terminadas no aparecen", async () => {
    const e = await escenario()
    const propia = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestra.id,
      inicio: new Date(Date.now() + 2 * HORA_MS),
    })
    const terminada = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestra.id,
      inicio: new Date(Date.now() - 3 * HORA_MS),
    })
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      claseIds: [e.claseId],
    })
    const ajeno = await proximasDe(e.tokenAlumnoAjeno)
    expect(ajeno).not.toContain(propia.id)
    expect(ajeno).not.toContain(sala.id)
    const alumna = await proximasDe(e.tokenAlumno)
    expect(alumna).toContain(propia.id)
    expect(alumna).not.toContain(terminada.id)
  })
})

describe("ATQ-VIVO-C03: la lista de salas con todos sus invitados (prioridad 3)", () => {
  it("ATQ-VIVO-C03: 100 salas con 250 invitados cada una (50 clases y 200 personas): cada página responde 200 y cada sala trae sus 250 invitados", async () => {
    const e = await escenario()
    const maestro = await crearUsuarioDePrueba(idsUsuarios, {
      rol: "maestro",
      nombre: "Maestro C03",
    })
    const clases: string[] = []
    for (let i = 0; i < 50; i++) {
      clases.push(
        (await crearClaseDePrueba(idsClases, { maestroId: maestro.id, nombre: `C03-${String(i)}` }))
          .id,
      )
    }
    const personas = Array.from({ length: 200 }, (_, i) => ({
      id: randomUUID(),
      email: `atq01c-${randomUUID()}@pruebas.local`,
      hashContrasena: "no-se-usa",
      nombre: `Invitado ${String(i).padStart(3, "0")}`,
      nombreBusqueda: `invitado ${String(i).padStart(3, "0")}`,
      rol: "estudiante" as const,
    }))
    await obtenerDb().usuario.createMany({ data: personas })
    idsUsuarios.push(...personas.map((p) => p.id))
    // Una ventana propia, lejana y con milisegundos al azar, y una sala marcadora justo antes: la
    // página se pide con la marcadora como cursor, sin recorrer la lista global (que otros archivos
    // cambian a la vez).
    const lejos = Date.now() + 300 * 24 * HORA_MS + Math.floor(Math.random() * 86_400_000)
    const marcadora = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      inicio: new Date(lejos - 60_000),
      usuarioIds: [e.directa.id],
    })
    const mias = new Set<string>()
    for (let i = 0; i < 100; i++) {
      const sala = await crearSalaDePrueba(idsSalas, {
        creadoPor: e.adminId,
        inicio: new Date(lejos + i * 60_000),
        claseIds: clases,
        usuarioIds: personas.map((p) => p.id),
      })
      mias.add(sala.id)
    }

    const inicioMarcadora = new Date(lejos - 60_000).toISOString()
    const antes = Date.now()
    const respuesta = await pedir({
      method: "GET",
      url: `${urlSalasAdmin}?momento=proximas&limite=100&cursor=${marcadora.id}&cursorInicio=${encodeURIComponent(inicioMarcadora)}`,
      token: e.tokenAdmin,
    })
    const maximoMs = Date.now() - antes
    const maximoBytes = respuesta.body.length
    expect(respuesta.statusCode, respuesta.body.slice(0, 300)).toBe(200)
    const cuerpo = listaDeSalasRespuestaSchema.parse(respuesta.json())
    expect(cuerpo.salas.map((s) => s.id)).toEqual([...mias])
    for (const sala of cuerpo.salas) {
      expect(sala.invitados.clases).toHaveLength(50)
      expect(sala.invitados.personas).toHaveLength(200)
    }
    // Dato para el reporte: la página más lenta y la más grande.
    process.stderr.write(
      `ATQ-VIVO-C03: página más lenta ${String(maximoMs)} ms; más grande ${String(maximoBytes)} bytes\n`,
    )
    expect(maximoMs).toBeLessThan(15_000)
  }, 180_000)
})

describe("ATQ-VIVO-C04: editar una sala cuya clase invitada se archivó (prioridad 4)", () => {
  it("ATQ-VIVO-C04: 400 VALIDACION con el texto de la validación; la sala y sus invitaciones no cambian", async () => {
    const e = await escenario()
    const z = await crearClaseDePrueba(idsClases, { maestroId: e.maestra.id, nombre: "Clase Z" })
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      titulo: "Original",
      claseIds: [z.id],
      usuarioIds: [e.directa.id],
    })
    const inicio = (await leerSesionDb(sala.id))?.inicio
    if (inicio === undefined) throw new Error("Precondición: la sala existe")
    await archivar(z.id)

    const respuesta = await pedir({
      method: "PUT",
      url: urlSalaAdmin(sala.id),
      token: e.tokenAdmin,
      payload: {
        ...salaValida({ claseIds: [z.id], usuarioIds: [e.directa.id] }, inicio),
        titulo: "Nuevo",
        version: 0,
      },
    })
    expect(respuesta.statusCode, respuesta.body).toBe(400)
    expect(codigoDe(respuesta)).toBe("VALIDACION")
    expect(mensajeDe(respuesta)).toBe(INVITADOS_NO_VALIDOS)
    const fila = await leerSesionDb(sala.id)
    expect([fila?.titulo, fila?.version]).toEqual(["Original", 0])
    expect(await leerInvitacionesDb(sala.id)).toHaveLength(2)
  })
})

describe("ATQ-VIVO-C05: la entrada de un invitado que pierde el acceso entre dos peticiones (prioridad 6)", () => {
  it("ATQ-VIVO-C05: invitado por su clase: entra; con la clase archivada, 403 SIN_ACCESO_A_LA_SALA; dado de baja, el mismo 403; restringido, 403 ACCESO_RESTRINGIDO", async () => {
    const e = await escenario()
    const w = await crearClaseDePrueba(idsClases, { maestroId: e.maestra.id, nombre: "Clase W" })
    const alumnos = await Promise.all(
      [1, 2, 3].map((i) => crearUsuarioDePrueba(idsUsuarios, { nombre: `Alumno W${String(i)}` })),
    )
    for (const a of alumnos) await inscribirDePrueba(w.id, a.id)
    const [, segundo, tercero] = alumnos
    if (!segundo || !tercero) throw new Error("Precondición: tres alumnos")
    const tokens = await Promise.all(alumnos.map((a) => firmarTokenDePrueba({ usuarioId: a.id })))
    const sala = await crearSalaDePrueba(idsSalas, { creadoPor: e.adminId, claseIds: [w.id] })
    const abrir = await pedir({ method: "POST", url: urlEntradaSala(sala.id), token: e.tokenAdmin })
    expect(abrir.statusCode, abrir.body).toBe(200)
    const entrar = (token: string) => pedir({ method: "POST", url: urlEntradaSala(sala.id), token })
    for (const token of tokens) expect((await entrar(token)).statusCode).toBe(200)

    // El segundo, dado de baja de la clase.
    await obtenerDb().inscripcion.deleteMany({
      where: { claseId: w.id, usuarioId: segundo.id },
    })
    const baja = await entrar(tokens[1] as string)
    expect(baja.statusCode, baja.body).toBe(403)
    expect(baja.json()).toEqual(SIN_ACCESO)
    // El tercero, restringido.
    await obtenerDb().usuario.update({
      where: { id: tercero.id },
      data: { accesoRestringido: true, motivoRestriccion: "Prueba" },
      select: { id: true },
    })
    const restringido = await entrar(tokens[2] as string)
    expect(restringido.statusCode, restringido.body).toBe(403)
    expect(codigoDe(restringido)).toBe("ACCESO_RESTRINGIDO")
    // La clase se archiva: el primero ya no entra.
    await archivar(w.id)
    const archivada = await entrar(tokens[0] as string)
    expect(archivada.statusCode, archivada.body).toBe(403)
    expect(archivada.json()).toEqual(SIN_ACCESO)
  })
})

describe("ATQ-VIVO-C06: requireInvitacion", () => {
  it("ATQ-VIVO-C06a: sala inexistente, sala sin invitarlo y el id de una sesión de clase dan el mismo 403; un id mal formado, 400", async () => {
    const e = await escenario()
    const ajena = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      usuarioIds: [e.directa.id],
    })
    const deClase = await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestra.id })
    const cuerpos = await Promise.all(
      [randomUUID(), ajena.id, deClase.id].map(async (id) => {
        const r = await pedir({ method: "POST", url: urlEntradaSala(id), token: e.tokenAlumno })
        return `${String(r.statusCode)} ${r.body}`
      }),
    )
    expect(new Set(cuerpos).size, cuerpos.join("\n")).toBe(1)
    expect(cuerpos[0]).toBe(`403 ${JSON.stringify(SIN_ACCESO)}`)
    const malo = await pedir({
      method: "POST",
      url: urlEntradaSala("no-es-un-uuid"),
      token: e.tokenAlumno,
    })
    expect(malo.statusCode).toBe(400)
    expect(mensajeDe(malo)).toBe("salaId: debe ser un identificador válido")
  })

  it("ATQ-VIVO-C06b: el maestro invitado no lee, no edita y no borra la sala (solo el admin); el alumno invitado tampoco ve sus invitados", async () => {
    const e = await escenario()
    const sala = await crearSalaDePrueba(idsSalas, { creadoPor: e.adminId, claseIds: [e.claseId] })
    for (const token of [e.tokenMaestro, e.tokenAlumno]) {
      const leer = await pedir({ method: "GET", url: urlSalaAdmin(sala.id), token })
      const lista = await pedir({ method: "GET", url: `${urlSalasAdmin}?momento=proximas`, token })
      const borrar = await pedir({ method: "DELETE", url: urlSalaAdmin(sala.id), token })
      const editar = await pedir({
        method: "PUT",
        url: urlSalaAdmin(sala.id),
        token,
        payload: { ...salaValida({ claseIds: [e.claseId] }), version: 0 },
      })
      for (const r of [leer, lista, borrar, editar]) {
        expect(r.statusCode, r.body).toBe(403)
        expect(codigoDe(r)).toBe("ROL_NO_PERMITIDO")
        expect(r.body).not.toContain(e.alumna.id)
      }
    }
    expect(await leerSesionDb(sala.id)).not.toBeNull()
  })

  it("ATQ-VIVO-C06c: el maestro invitado entra como asistente cuando el admin ya abrió (no modera) y la respuesta no trae campos prohibidos", async () => {
    const e = await escenario()
    const sala = await crearSalaDePrueba(idsSalas, { creadoPor: e.adminId, claseIds: [e.claseId] })
    const antes = await pedir({
      method: "POST",
      url: urlEntradaSala(sala.id),
      token: e.tokenMaestro,
    })
    expect(antes.statusCode, antes.body).toBe(409)
    expect(codigoDe(antes)).toBe("CLASE_EN_VIVO_NO_INICIADA")
    expect(
      (await pedir({ method: "POST", url: urlEntradaSala(sala.id), token: e.tokenAdmin }))
        .statusCode,
    ).toBe(200)
    const despues = await pedir({
      method: "POST",
      url: urlEntradaSala(sala.id),
      token: e.tokenMaestro,
    })
    expect(despues.statusCode, despues.body).toBe(200)
    const url = new URL((despues.json() as { url: string }).url)
    // El doble escribe en el enlace el rol del puerto («asistente»), no el de BigBlueButton.
    expect(url.searchParams.get("role")).toBe("asistente")
    expect(despues.headers["cache-control"]).toBe("no-store")
  })
})

describe("ATQ-VIVO-C07: la lista de salas no mezcla sesiones de clase", () => {
  it("ATQ-VIVO-C07: una sesión de clase nunca sale en la lista de salas, y su id como cursor da el mismo 400 que un id inexistente", async () => {
    const e = await escenario()
    // Una ventana propia (milisegundos al azar) y una sala marcadora como cursor, sin recorrer la
    // lista global: la sesión de la clase queda entre la marcadora y la sala de la prueba.
    const inicio = new Date(
      Date.now() + 200 * 24 * HORA_MS + Math.floor(Math.random() * 86_400_000),
    )
    const marcadora = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      inicio: new Date(inicio.getTime() - 60_000),
      usuarioIds: [e.directa.id],
    })
    const deClase = await crearSesionDePrueba({
      claseId: e.claseId,
      creadoPor: e.maestra.id,
      inicio,
    })
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: e.adminId,
      inicio: new Date(inicio.getTime() + 60_000),
      usuarioIds: [e.directa.id],
    })
    const r = await pedir({
      method: "GET",
      url: `${urlSalasAdmin}?momento=proximas&limite=1&cursor=${marcadora.id}&cursorInicio=${encodeURIComponent(new Date(inicio.getTime() - 60_000).toISOString())}`,
      token: e.tokenAdmin,
    })
    expect(r.statusCode, r.body.slice(0, 200)).toBe(200)
    const vistas = listaDeSalasRespuestaSchema.parse(r.json()).salas.map((s) => s.id)
    expect(vistas).toEqual([sala.id])
    expect(vistas).not.toContain(deClase.id)
    const cursor = (id: string) =>
      pedir({
        method: "GET",
        url: `${urlSalasAdmin}?momento=proximas&cursor=${id}&cursorInicio=${encodeURIComponent(inicio.toISOString())}`,
        token: e.tokenAdmin,
      })
    const conClase = await cursor(deClase.id)
    const conNada = await cursor(randomUUID())
    expect(conClase.statusCode).toBe(400)
    expect(conClase.body).toBe(conNada.body)
  })

  it("ATQ-VIVO-C07b: crear una sala devuelve sus invitados ordenados y sin meetingID ni campos prohibidos", async () => {
    const e = await escenario()
    const r = await pedir({
      method: "POST",
      url: urlSalasAdmin,
      token: e.tokenAdmin,
      payload: salaValida({ claseIds: [e.claseId], usuarioIds: [e.directa.id] }),
    })
    expect(r.statusCode, r.body).toBe(201)
    const { sala } = salaRespuestaSchema.parse(r.json())
    idsSalas.push(sala.id)
    const fila = await obtenerDb().sesionEnVivo.findUnique({
      where: { id: sala.id },
      select: { meetingId: true },
    })
    expect(r.body).not.toContain(String(fila?.meetingId))
    expect(r.body).not.toMatch(/estadoPago|accesoRestringido|email|correo|trabajoId|meetingId/)
  })
})

describe("ATQ-VIVO-C08: la guarda de rutas bajo /salas (prioridad 5)", () => {
  const arrancarSuelta = async (url: string, opciones: Parameters<typeof protegido>[0]) => {
    const suelta = Fastify({ logger: false })
    await suelta.register(manejoDeErrores)
    registrarMiddleware(suelta)
    await suelta.register(
      async (hijo) => {
        hijo.route({
          method: "GET",
          url,
          ...protegido(opciones),
          handler: async () => ({ ok: true }),
        })
      },
      { prefix: "/api" },
    )
    await suelta.ready()
    return suelta
  }

  it("ATQ-VIVO-C08: :salaId compuesto con otro parámetro no arranca; un comodín bajo /salas/:salaId sin requireInvitacion no arranca y con él sí", async () => {
    await expect(
      arrancarSuelta("/x/salas/:salaId-:otro", { roles: ["admin"], pertenencia: "invitacion" }),
    ).rejects.toThrow(/nombra el parámetro de sala distinto de :salaId/)
    await expect(arrancarSuelta("/x/salas/:salaId/*", { roles: ["admin"] })).rejects.toThrow(
      /requireInvitacion/,
    )
    const conPaso = await arrancarSuelta("/x/salas/:salaId/*", {
      roles: ["admin"],
      pertenencia: "invitacion",
    })
    expect(conPaso.hasRoute({ method: "GET", url: "/api/x/salas/:salaId/*" })).toBe(true)
    await conPaso.close()
  })
})
