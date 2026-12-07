import { randomUUID } from "node:crypto"

import { listaDeSesionesRespuestaSchema, sesionEnVivoRespuestaSchema } from "@campus/shared"
import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { borrarUsuariosDePrueba, crearUsuarioDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba, inscribirDePrueba } from "./ayudas-clases.js"
import { formadasDetrasDe } from "./ayudas-concurrencia.js"
import {
  codigoDe,
  construirAppDeEnVivo,
  contarSesiones,
  crearEscenarioDeEnVivo,
  crearSesionDePrueba,
  HORA_MS,
  leerSesionDb,
  MINUTO_MS,
  palabrasProhibidasEn,
  pedirEnVivo,
  programarValido,
  trabajosDeSesion,
  urlEntrada,
  urlSesion,
  urlSesiones,
  type EscenarioDeEnVivo,
} from "./ayudas-envivo.js"
import type { ProveedorDeAulaEnMemoria } from "./proveedor-de-aula-en-memoria.js"

// ENVIVO-01b, ronda 1 del tester. M-01 (la fila del cursor contra el filtro del momento), M-02
// (bloquearClase al programar y al cancelar, con carreras reales y formadasDetrasDe), la entrada del
// moderador contra editar y cancelar, la sesión de otra clase por la ruta de la propia, ids en
// mayúsculas y la consulta mal formada. Nunca llama al proveedor: el doble en memoria. Toda
// transacción que retiene filas lleva timeout explícito y ningún bloqueo de tabla.

let app: FastifyInstance | undefined
let doble: ProveedorDeAulaEnMemoria | undefined
const idsUsuarios: string[] = []
const idsClases: string[] = []

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}
const obtenerDoble = (): ProveedorDeAulaEnMemoria => {
  if (!doble) throw new Error("El doble no se creó en beforeAll")
  return doble
}

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)

beforeAll(async () => {
  const construida = await construirAppDeEnVivo()
  app = construida.app
  doble = construida.doble
})

afterAll(async () => {
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
})

const escenario = (): Promise<EscenarioDeEnVivo> => crearEscenarioDeEnVivo(idsUsuarios, idsClases)
const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms))

const listar = (e: EscenarioDeEnVivo, consulta: string, token = e.tokenMaestro) =>
  pedir({ method: "GET", url: `${urlSesiones(e.claseId)}?${consulta}`, token })

const CURSOR_INVALIDO = { error: { codigo: "VALIDACION", mensaje: "cursor: no es válido" } }

type TablaRetenida = "clases" | "sesiones_en_vivo"
type Operacion = () => Promise<LightMyRequestResponse>

// Retiene una fila con FOR UPDATE en una transacción propia (timeout explícito, sin bloqueo de
// tabla) y lanza las operaciones en orden: cada una cuando la anterior ya espera detrás de la
// retenedora (formadasDetrasDe, también de forma transitiva) o ya terminó.
const conFilaRetenida = async (
  tabla: TablaRetenida,
  id: string,
  operaciones: readonly Operacion[],
  antesDeSoltar?: (
    sql: (texto: TemplateStringsArray, ...valores: unknown[]) => Promise<number>,
  ) => Promise<void>,
): Promise<{ respuestas: LightMyRequestResponse[]; formadas: boolean[] }> => {
  const lanzadas: Promise<LightMyRequestResponse>[] = []
  const formadas: boolean[] = []
  await obtenerDb().$transaction(
    async (tx) => {
      const tomada =
        tabla === "clases"
          ? await tx.$queryRaw<{ id: string }[]>`
              SELECT id::text AS id FROM clases WHERE id = ${id}::uuid FOR UPDATE`
          : await tx.$queryRaw<{ id: string }[]>`
              SELECT id::text AS id FROM sesiones_en_vivo WHERE id = ${id}::uuid FOR UPDATE`
      expect(tomada, "Precondición: la retenedora tomó la fila").toHaveLength(1)
      const [propio] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`
      if (!propio) throw new Error("Precondición: no se obtuvo el pid de la retenedora")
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
      if (antesDeSoltar)
        await antesDeSoltar((texto, ...valores) => tx.$executeRaw(texto, ...valores))
      await esperar(100)
    },
    { timeout: 30_000, maxWait: 5_000 },
  )
  return { respuestas: await Promise.all(lanzadas), formadas }
}

const programar = async (e: EscenarioDeEnVivo, inicio = new Date(Date.now() + 3 * HORA_MS)) => {
  const respuesta = await pedir({
    method: "POST",
    url: urlSesiones(e.claseId),
    token: e.tokenMaestro,
    payload: programarValido(inicio),
  })
  expect(respuesta.statusCode, respuesta.body).toBe(201)
  return sesionEnVivoRespuestaSchema.parse(respuesta.json()).sesion
}

const VIVOS = new Set(["created", "retry", "active"])

describe("ATQ-VIVO-B01: la fila del cursor debe cumplir el filtro del momento (M-01)", () => {
  it("ATQ-VIVO-B01a: el cursor de «próximas» usado en «pasadas» ⇒ 400 «cursor: no es válido» (no una página que empieza en otro lugar)", async () => {
    const e = await escenario()
    for (const horas of [2, 3]) {
      await crearSesionDePrueba({
        claseId: e.claseId,
        creadoPor: e.maestro.id,
        inicio: new Date(Date.now() + horas * HORA_MS),
      })
    }
    for (const horas of [5, 4]) {
      await crearSesionDePrueba({
        claseId: e.claseId,
        creadoPor: e.maestro.id,
        inicio: new Date(Date.now() - horas * HORA_MS),
      })
    }
    const primera = await listar(e, "momento=proximas&limite=1")
    expect(primera.statusCode, primera.body).toBe(200)
    const cuerpo = listaDeSesionesRespuestaSchema.parse(primera.json())
    expect(cuerpo.siguienteCursor, "Precondición: hay página siguiente").not.toBeNull()

    const cruzada = await listar(
      e,
      `momento=pasadas&limite=10&cursor=${String(cuerpo.siguienteCursor)}&cursorInicio=${encodeURIComponent(String(cuerpo.siguienteCursorInicio))}`,
    )

    expect(cruzada.statusCode, cruzada.body).toBe(400)
    expect(cruzada.json()).toEqual(CURSOR_INVALIDO)
  })

  it("ATQ-VIVO-B01b: la sesión del cursor terminó entre dos páginas de «próximas» ⇒ 400 «cursor: no es válido»", async () => {
    const e = await escenario()
    // La del cursor está en curso (empezó hace 20 min, dura 60); detrás, otras dos próximas.
    const enCurso = new Date(Date.now() - 20 * MINUTO_MS)
    enCurso.setUTCMilliseconds(0)
    const cursorId = (
      await crearSesionDePrueba({ claseId: e.claseId, creadoPor: e.maestro.id, inicio: enCurso })
    ).id
    for (const horas of [2, 3]) {
      await crearSesionDePrueba({
        claseId: e.claseId,
        creadoPor: e.maestro.id,
        inicio: new Date(Date.now() + horas * HORA_MS),
      })
    }
    const primera = await listar(e, "momento=proximas&limite=1")
    const cuerpo = listaDeSesionesRespuestaSchema.parse(primera.json())
    expect(
      cuerpo.sesiones.map((s) => s.id),
      "Precondición: la en curso abre la lista",
    ).toEqual([cursorId])
    // Termina antes de la segunda página: misma hora de inicio, 15 minutos de duración (CHECK intacto).
    await obtenerDb().sesionEnVivo.update({
      where: { id: cursorId },
      data: { duracionMinutos: 15, terminaEn: new Date(enCurso.getTime() + 15 * MINUTO_MS) },
    })

    const segunda = await listar(
      e,
      `momento=proximas&limite=1&cursor=${String(cuerpo.siguienteCursor)}&cursorInicio=${encodeURIComponent(String(cuerpo.siguienteCursorInicio))}`,
    )

    expect(segunda.statusCode, segunda.body).toBe(400)
    expect(segunda.json()).toEqual(CURSOR_INVALIDO)
  })

  it("ATQ-VIVO-B01c: momento ausente, repetido o desconocido ⇒ 400 en español, sin 500", async () => {
    const e = await escenario()
    for (const consulta of [
      "limite=5",
      "momento=proximas&momento=pasadas",
      "momento=PROXIMAS",
      "momento=",
    ]) {
      const respuesta = await listar(e, consulta)
      expect(respuesta.statusCode, `${consulta}: ${respuesta.body}`).toBe(400)
      expect(codigoDe(respuesta)).toBe("VALIDACION")
      expect(respuesta.body).not.toMatch(/Invalid|expected|received|Required/)
    }
  })

  it("ATQ-VIVO-B01d: el cursor en mayúsculas sirve igual que en minúsculas", async () => {
    const e = await escenario()
    for (const horas of [2, 3, 4]) {
      await crearSesionDePrueba({
        claseId: e.claseId,
        creadoPor: e.maestro.id,
        inicio: new Date(Date.now() + horas * HORA_MS),
      })
    }
    const primera = listaDeSesionesRespuestaSchema.parse(
      (await listar(e, "momento=proximas&limite=1")).json(),
    )
    const posicion = encodeURIComponent(String(primera.siguienteCursorInicio))
    const minus = await listar(
      e,
      `momento=proximas&limite=1&cursor=${String(primera.siguienteCursor)}&cursorInicio=${posicion}`,
    )
    const mayus = await listar(
      e,
      `momento=proximas&limite=1&cursor=${String(primera.siguienteCursor).toUpperCase()}&cursorInicio=${posicion}`,
    )
    expect(mayus.statusCode, mayus.body).toBe(200)
    expect(mayus.json()).toEqual(minus.json())
  })
})

describe("ATQ-VIVO-B02: bloquearClase al cancelar y al programar (M-02)", () => {
  it("ATQ-VIVO-B02a: cancelar contra editar el inicio: después de las dos, la sesión no existe y no queda vivo ningún CLASE_POR_COMENZAR suyo (regla 8)", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const nuevoInicio = new Date(Date.now() + 6 * HORA_MS).toISOString()

    const { respuestas, formadas } = await conFilaRetenida("sesiones_en_vivo", sesion.id, [
      () =>
        pedir({
          method: "PUT",
          url: urlSesion(e.claseId, sesion.id),
          token: e.tokenMaestro,
          payload: { titulo: "Movida", inicio: nuevoInicio, duracionMinutos: 60, version: 0 },
        }),
      () =>
        pedir({ method: "DELETE", url: urlSesion(e.claseId, sesion.id), token: e.tokenMaestro }),
    ])

    expect(formadas, "Precondición: las dos esperaron detrás de la retenedora").toEqual([
      true,
      true,
    ])
    expect(respuestas.map((r) => r.statusCode)).toEqual([200, 204])
    expect(await leerSesionDb(sesion.id)).toBeNull()
    const vivos = (await trabajosDeSesion(sesion.id)).filter((t) => VIVOS.has(t.state))
    expect(vivos, "un trabajo vivo de una sesión que ya no existe").toEqual([])
  }, 60_000)

  it("ATQ-VIVO-B02b: programar contra borrar la clase (después del sexto paso) ⇒ 403 SIN_ACCESO_A_LA_CLASE, nunca 500, sin sesión ni trabajo", async () => {
    const e = await escenario()
    // Ronda 2 (intermitencia reportada por el programador): antes contaba los CLASE_POR_COMENZAR de
    // toda la base, y otro archivo que programa a la vez lo subía. Ahora el inicio lleva milisegundos
    // propios y se buscan solo los trabajos con su start_after exacto (inicio − 15 min): los de esta
    // petición, y ningún otro.
    const inicio = new Date(Date.now() + 2 * HORA_MS + Math.floor(Math.random() * 3_600_000))
    const avisoEsperado = new Date(inicio.getTime() - 15 * MINUTO_MS)
    const { respuestas, formadas } = await conFilaRetenida(
      "clases",
      e.claseId,
      [
        () =>
          pedir({
            method: "POST",
            url: urlSesiones(e.claseId),
            token: e.tokenMaestro,
            payload: programarValido(inicio),
          }),
      ],
      async (sql) => {
        const n = await sql`DELETE FROM clases WHERE id = ${e.claseId}::uuid`
        expect(n, "Precondición: la retenedora borró la clase").toBe(1)
      },
    )
    expect(formadas, "Precondición: programar esperó la fila de la clase").toEqual([true])
    const [respuesta] = respuestas
    expect(respuesta?.statusCode, respuesta?.body).toBe(403)
    expect(respuesta === undefined ? "" : codigoDe(respuesta)).toBe("SIN_ACCESO_A_LA_CLASE")
    expect(await contarSesiones(e.claseId)).toBe(0)
    const propios = await obtenerDb().$queryRaw<{ n: number }[]>`
      SELECT count(*)::int AS n FROM pgboss.job
      WHERE name = 'CLASE_POR_COMENZAR' AND start_after = ${avisoEsperado}`
    expect(propios[0]?.n, "un trabajo de una sesión que no se guardó").toBe(0)
  }, 60_000)
})

describe("ATQ-VIVO-B03: la entrada del moderador contra editar y cancelar", () => {
  for (const [nombre, operacion] of [
    ["editar", "PUT"],
    ["cancelar", "DELETE"],
  ] as const) {
    it(`ATQ-VIVO-B03: el maestro abre el aula mientras otra persona va a ${nombre}: ${nombre} responde 409 SESION_YA_INICIADA (la sesión existe y ya se abrió), no 404 «ya no existe»`, async () => {
      const e = await escenario()
      const sesion = await programar(e)
      const { respuestas, formadas } = await conFilaRetenida("sesiones_en_vivo", sesion.id, [
        () =>
          pedir({ method: "POST", url: urlEntrada(e.claseId, sesion.id), token: e.tokenMaestro }),
        () =>
          pedir({
            method: operacion,
            url: urlSesion(e.claseId, sesion.id),
            token: e.tokenAdmin,
            ...(operacion === "PUT"
              ? {
                  payload: {
                    titulo: "Otra",
                    inicio: new Date(Date.now() + 5 * HORA_MS).toISOString(),
                    duracionMinutos: 60,
                    version: 0,
                  },
                }
              : {}),
          }),
      ])
      expect(formadas, "Precondición: las dos esperaron la fila de la sesión").toEqual([true, true])
      const [entrada, otra] = respuestas
      expect(entrada?.statusCode, entrada?.body).toBe(200)
      const fila = await leerSesionDb(sesion.id)
      expect(fila?.abiertaEn, "Precondición: la sesión quedó abierta").not.toBeNull()
      expect(otra?.statusCode, otra?.body).toBe(409)
      expect(otra === undefined ? "" : codigoDe(otra)).toBe("SESION_YA_INICIADA")
    }, 60_000)
  }
})

describe("ATQ-VIVO-B04: la sesión de otra clase por la ruta de la propia y los ids", () => {
  it("ATQ-VIVO-B04a: editar, cancelar y entrar con el id de una sesión de la clase ajena ⇒ 404 con el mismo cuerpo que un id inexistente, sin tocar la ajena", async () => {
    const e = await escenario()
    const ajena = await crearSesionDePrueba({
      claseId: e.claseAjenaId,
      creadoPor: e.maestro.id,
    })
    const inexistente = randomUUID()
    const cuerpoDe = async (sesionId: string) => {
      const editar = await pedir({
        method: "PUT",
        url: urlSesion(e.claseId, sesionId),
        token: e.tokenMaestro,
        payload: {
          titulo: "Robada",
          inicio: new Date(Date.now() + 5 * HORA_MS).toISOString(),
          duracionMinutos: 60,
          version: 0,
        },
      })
      const cancelar = await pedir({
        method: "DELETE",
        url: urlSesion(e.claseId, sesionId),
        token: e.tokenMaestro,
      })
      const entrar = await pedir({
        method: "POST",
        url: urlEntrada(e.claseId, sesionId),
        token: e.tokenMaestro,
      })
      return [editar, cancelar, entrar].map((r) => `${String(r.statusCode)} ${r.body}`)
    }
    const conAjena = await cuerpoDe(ajena.id)
    const conInexistente = await cuerpoDe(inexistente)
    expect(conAjena).toEqual(conInexistente)
    expect(conAjena[0]?.startsWith("404 ")).toBe(true)
    const fila = await leerSesionDb(ajena.id)
    expect(fila?.titulo).toBe("Clase en vivo de prueba")
    expect(fila?.abiertaEn).toBeNull()
    expect(obtenerDoble().llamadas.filter((l) => l.operacion === "abrirSala")).not.toContainEqual(
      expect.objectContaining({ datos: expect.objectContaining({ meetingId: ajena.meetingId }) }),
    )
  })

  it("ATQ-VIVO-B04b: el id de la sesión en mayúsculas se trata como el mismo (editar 200 y la entrada del maestro 200)", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const editar = await pedir({
      method: "PUT",
      url: urlSesion(e.claseId, sesion.id.toUpperCase()),
      token: e.tokenMaestro,
      payload: {
        titulo: "En mayúsculas",
        inicio: sesion.inicio,
        duracionMinutos: 60,
        version: 0,
      },
    })
    expect(editar.statusCode, editar.body).toBe(200)
    const entrar = await pedir({
      method: "POST",
      url: urlEntrada(e.claseId.toUpperCase(), sesion.id.toUpperCase()),
      token: e.tokenMaestro,
    })
    expect(entrar.statusCode, entrar.body).toBe(200)
  })

  it("ATQ-VIVO-B04c: ninguna respuesta de las cinco rutas lleva palabras prohibidas ni el meetingID fuera de la url de la entrada", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const fila = await obtenerDb().sesionEnVivo.findUnique({
      where: { id: sesion.id },
      select: { meetingId: true },
    })
    if (!fila) throw new Error("Precondición: la sesión existe")
    const respuestas = [
      await listar(e, "momento=proximas", e.tokenAlumno),
      await listar(e, "momento=proximas"),
      await pedir({ method: "POST", url: urlEntrada(e.claseId, sesion.id), token: e.tokenMaestro }),
      await pedir({ method: "POST", url: urlEntrada(e.claseId, sesion.id), token: e.tokenAlumno }),
    ]
    for (const respuesta of respuestas) {
      expect(palabrasProhibidasEn(respuesta)).toEqual([])
      const sinUrl =
        respuesta.statusCode === 200 && respuesta.body.includes('"url"')
          ? JSON.stringify({ ...(respuesta.json() as object), url: "" })
          : respuesta.body
      expect(sinUrl).not.toContain(fila.meetingId)
      for (const [cabecera, valor] of Object.entries(respuesta.headers)) {
        expect(`${cabecera}: ${String(valor)}`).not.toContain(fila.meetingId)
      }
    }
  })
})

describe("ATQ-VIVO-B05: la entrada con fallas del proveedor y el cupo", () => {
  it("ATQ-VIVO-B05a: enlaceDeEntrada falla ⇒ 503 ENVIVO_NO_DISPONIBLE sin url ni meetingID, para el maestro y para el alumno", async () => {
    const e = await escenario()
    const sesion = await programar(e)
    const d = obtenerDoble()
    try {
      d.fallas.add("enlaceDeEntrada")
      for (const token of [e.tokenMaestro, e.tokenAlumno]) {
        const respuesta = await pedir({
          method: "POST",
          url: urlEntrada(e.claseId, sesion.id),
          token,
        })
        expect(respuesta.statusCode, respuesta.body).toBe(503)
        expect(codigoDe(respuesta)).toBe("ENVIVO_NO_DISPONIBLE")
        expect(respuesta.body).not.toContain("url")
        expect(palabrasProhibidasEn(respuesta)).toEqual([])
      }
    } finally {
      d.fallas.delete("enlaceDeEntrada")
    }
  })

  // ENVIVO-01d2a ronda 1 bis (C-55, §E-01d2.T; DH-60 a): el cupo es el grupo más 3 lugares
  // para reentradas, con el tope. Con el grupo de 3, el cupo es 6: 5 asistentes entran, 6 no.
  // ENVIVO-01d2a ronda 0 (C-52, §E-01d2.4; DH-30 a): el cupo es el tamaño del grupo con
  // ENVIVO_CUPO_POR_SALA como tope. Sigue protegiendo el borde del cupo con moderadores dentro.
  it("ATQ-VIVO-B05b: el borde del cupo con moderadores dentro: 5 asistentes entran, 6 ⇒ 409 SALA_LLENA (el cupo es el grupo más 3); con más moderadores que participantes, entra", async () => {
    const e = await escenario()
    // El escenario inscribe a la alumna y al alumno restringido (los dos activos; DH-57 (a)); un
    // tercer alumno inscrito deja el grupo en 3, con el tope de 50.
    const tercero = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Tercer Alumno En Vivo" })
    await inscribirDePrueba(e.claseId, tercero.id)
    expect(
      await obtenerDb().inscripcion.count({
        where: { claseId: e.claseId, usuario: { activo: true } },
      }),
      "Precondición: el grupo de la clase es 3",
    ).toBe(3)
    const sesion = await programar(e)
    const abrir = await pedir({
      method: "POST",
      url: urlEntrada(e.claseId, sesion.id),
      token: e.tokenMaestro,
    })
    expect(abrir.statusCode, abrir.body).toBe(200)
    const meetingId = (
      await obtenerDb().sesionEnVivo.findUnique({
        where: { id: sesion.id },
        select: { meetingId: true },
      })
    )?.meetingId
    if (meetingId === undefined) throw new Error("Precondición: la sesión existe")
    const d = obtenerDoble()
    const sala = d.salas.get(meetingId)
    if (sala?.createTime === undefined || sala.createTime === null)
      throw new Error("Precondición: el doble abrió el aula")
    const entrarAlumno = () =>
      pedir({ method: "POST", url: urlEntrada(e.claseId, sesion.id), token: e.tokenAlumno })
    const casos: Array<[number, number, number]> = [
      [7, 2, 200],
      [8, 2, 409],
      [2, 5, 200],
    ]
    for (const [participantes, moderadores, esperado] of casos) {
      d.salas.set(meetingId, { ...sala, abierta: true, participantes, moderadores })
      const respuesta = await entrarAlumno()
      expect(
        respuesta.statusCode,
        `${String(participantes)}/${String(moderadores)}: ${respuesta.body}`,
      ).toBe(esperado)
      if (esperado === 409) expect(codigoDe(respuesta)).toBe("SALA_LLENA")
    }
  })
})

describe("ATQ-VIVO-B06: programar con entradas fuera de contrato", () => {
  for (const [nombre, cuerpo] of [
    ["un título con salto de línea", { ...programarValido(), titulo: "Repaso\nde la unidad" }],
    ["un título de solo espacios", { ...programarValido(), titulo: "     " }],
    ["la duración como texto", { ...programarValido(), duracionMinutos: "60" }],
    ["la duración 14", { ...programarValido(), duracionMinutos: 14 }],
    ["la duración 60.5", { ...programarValido(), duracionMinutos: 60.5 }],
    ["un inicio sin zona", { ...programarValido(), inicio: "2027-01-10T10:00:00" }],
    ["un inicio de solo fecha", { ...programarValido(), inicio: "2027-01-10" }],
    ["sin inicio (la clave falta)", { titulo: "Repaso", duracionMinutos: 60 }],
  ] as const) {
    it(`ATQ-VIVO-B06: ${nombre} ⇒ 400 VALIDACION en español, sin sesión`, async () => {
      const e = await escenario()
      const respuesta = await pedir({
        method: "POST",
        url: urlSesiones(e.claseId),
        token: e.tokenMaestro,
        payload: cuerpo,
      })
      expect(respuesta.statusCode, respuesta.body).toBe(400)
      expect(codigoDe(respuesta)).toBe("VALIDACION")
      expect(respuesta.body).not.toMatch(/Invalid|expected|received|Required/)
      expect(await contarSesiones(e.claseId)).toBe(0)
    })
  }

  it("ATQ-VIVO-B06: un inicio con zona −06:00 se guarda como el mismo instante en UTC", async () => {
    const e = await escenario()
    const instante = new Date(Date.now() + 2 * HORA_MS)
    instante.setUTCMilliseconds(0)
    const local = new Date(instante.getTime() - 6 * HORA_MS).toISOString().replace("Z", "-06:00")
    const respuesta = await pedir({
      method: "POST",
      url: urlSesiones(e.claseId),
      token: e.tokenMaestro,
      payload: { ...programarValido(), inicio: local },
    })
    expect(respuesta.statusCode, respuesta.body).toBe(201)
    const sesion = sesionEnVivoRespuestaSchema.parse(respuesta.json()).sesion
    expect(sesion.inicio).toBe(instante.toISOString())
    const fila = await leerSesionDb(sesion.id)
    expect(fila?.terminaEn.getTime()).toBe(instante.getTime() + 60 * MINUTO_MS)
  })
})
