import { randomUUID } from "node:crypto"

import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
import {
  borrarSalasDePrueba,
  codigoDe,
  construirAppDeEnVivo,
  crearEscenarioDeEnVivo,
  crearEscenarioDeSalas,
  crearSalaDePrueba,
  crearSesionDePrueba,
  HORA_MS,
  leerInvitacionesDb,
  leerSesionDb,
  palabrasProhibidasEn,
  pedirEnVivo,
  salaValida,
  trabajosDeSesion,
  urlEntradaSala,
  urlProximas,
  urlSalaAdmin,
  urlSalasAdmin,
  type EscenarioDeSalas,
} from "./ayudas-envivo.js"
import type { ProveedorDeAulaEnMemoria } from "./proveedor-de-aula-en-memoria.js"

// ENVIVO-01c. La plantilla de autorización de "Pruebas requeridas" para las rutas 6 a 12 de §D-3
// (VIVO-1C09 en adelante): sin token, cambio de contraseña pendiente, alumno restringido (invitado),
// rol que la ruta no admite, sala ajena, inexistente o el id de una sesión de una clase (el mismo
// cuerpo), la clase archivada (no invita), y que ningún cuerpo lleve estadoPago, accesoRestringido,
// meetingId, recordId, clave, checksum ni BBB_SECRET. Un caso por ruta y actor.

type Metodo = "GET" | "HEAD" | "POST" | "PUT" | "DELETE"
type Actor = "estudiante" | "maestro" | "admin"

interface Ruta {
  numero: number
  nombre: string
  method: Metodo
  url: (salaId: string) => string
  payload?: (e: EscenarioDeSalas) => object
  roles: readonly Actor[]
  conSala: boolean
}

const RUTAS: readonly Ruta[] = [
  {
    numero: 6,
    nombre: "GET salas",
    method: "GET",
    url: () => `${urlSalasAdmin}?momento=proximas`,
    roles: ["admin"],
    conSala: false,
  },
  {
    numero: 6,
    nombre: "HEAD salas",
    method: "HEAD",
    url: () => `${urlSalasAdmin}?momento=proximas`,
    roles: ["admin"],
    conSala: false,
  },
  {
    numero: 7,
    nombre: "POST crear sala",
    method: "POST",
    url: () => urlSalasAdmin,
    payload: (e) => salaValida({ claseIds: [e.claseId] }),
    roles: ["admin"],
    conSala: false,
  },
  {
    numero: 8,
    nombre: "GET una sala",
    method: "GET",
    url: (s) => urlSalaAdmin(s),
    roles: ["admin"],
    conSala: true,
  },
  {
    numero: 8,
    nombre: "HEAD una sala",
    method: "HEAD",
    url: (s) => urlSalaAdmin(s),
    roles: ["admin"],
    conSala: true,
  },
  {
    numero: 9,
    nombre: "PUT editar sala",
    method: "PUT",
    url: (s) => urlSalaAdmin(s),
    payload: (e) => ({
      ...salaValida({ claseIds: [e.claseId] }, new Date(Date.now() + 4 * HORA_MS)),
      titulo: "Editada",
      version: 0,
    }),
    roles: ["admin"],
    conSala: true,
  },
  {
    numero: 10,
    nombre: "DELETE borrar sala",
    method: "DELETE",
    url: (s) => urlSalaAdmin(s),
    roles: ["admin"],
    conSala: true,
  },
  {
    numero: 11,
    nombre: "POST entrar a una sala",
    method: "POST",
    url: (s) => urlEntradaSala(s),
    roles: ["estudiante", "maestro", "admin"],
    conSala: true,
  },
  {
    numero: 12,
    nombre: "GET próximas",
    method: "GET",
    url: () => urlProximas,
    roles: ["estudiante", "maestro"],
    conSala: false,
  },
  {
    numero: 12,
    nombre: "HEAD próximas",
    method: "HEAD",
    url: () => urlProximas,
    roles: ["estudiante", "maestro"],
    conSala: false,
  },
]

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

interface Montaje {
  e: EscenarioDeSalas
  salaId: string
}

// Una sala que invita a la clase activa, a la archivada y, directamente, a la alumna restringida y al
// maestro con el cambio pendiente. Abierta (y con el aula creada en el doble) solo para la entrada,
// para que el invitado pueda entrar; sin abrir para las demás, que una sala abierta no se edita.
const montar = async (abierta: boolean): Promise<Montaje> => {
  const e = await crearEscenarioDeSalas(idsUsuarios, idsClases)
  const { id, meetingId } = await crearSalaDePrueba(idsSalas, {
    creadoPor: e.adminId,
    titulo: "Sala de la plantilla",
    abiertaEn: abierta ? new Date() : null,
    claseIds: [e.claseId, e.claseArchivadaId],
    usuarioIds: [e.restringidaId, e.conCambioId],
  })
  if (abierta) {
    doble?.salas.set(meetingId, {
      abierta: true,
      participantes: 1,
      moderadores: 1,
      createTime: "1700000000001",
    })
  }
  return { e, salaId: id }
}

const pedirRuta = (
  ruta: Ruta,
  { e, salaId, token }: { e: EscenarioDeSalas; salaId: string; token?: string },
): Promise<LightMyRequestResponse> => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return pedirEnVivo(app, {
    method: ruta.method,
    url: ruta.url(salaId),
    ...(token === undefined ? {} : { token }),
    ...(ruta.payload === undefined ? {} : { payload: ruta.payload(e) }),
  })
}

const codigoSiHayCuerpo = (ruta: Ruta, respuesta: LightMyRequestResponse, esperado: string) =>
  ruta.method === "HEAD" ? esperado : codigoDe(respuesta)

const tokenDe = (e: EscenarioDeSalas, actor: Actor): string => {
  if (actor === "estudiante") return e.tokenAlumno
  if (actor === "maestro") return e.tokenMaestro
  return e.tokenAdmin
}

// Nada se escribió en la sala de la prueba: sigue con su título y sus cuatro invitaciones, y sin
// trabajos (sembrada directo en la base).
const sinEscribir = async (salaId: string): Promise<void> => {
  const fila = await leerSesionDb(salaId)
  expect(fila?.titulo).toBe("Sala de la plantilla")
  expect(await leerInvitacionesDb(salaId)).toHaveLength(4)
  expect(await trabajosDeSesion(salaId)).toEqual([])
}

describe("VIVO-1C09: la cadena de middleware en las rutas 6 a 12", () => {
  for (const ruta of RUTAS) {
    const etiqueta = `ruta ${String(ruta.numero)} (${ruta.nombre})`

    it(`VIVO-1C09 ${etiqueta}: sin token, 401 NO_AUTENTICADO`, async () => {
      const { e, salaId } = await montar(ruta.numero === 11)
      const respuesta = await pedirRuta(ruta, { e, salaId })
      expect(respuesta.statusCode).toBe(401)
      expect(codigoSiHayCuerpo(ruta, respuesta, "NO_AUTENTICADO")).toBe("NO_AUTENTICADO")
      await sinEscribir(salaId)
    })

    it(`VIVO-1C10 ${etiqueta}: un maestro invitado con el cambio de contraseña pendiente, 403 CAMBIO_DE_CONTRASENA_REQUERIDO`, async () => {
      const { e, salaId } = await montar(ruta.numero === 11)
      const respuesta = await pedirRuta(ruta, { e, salaId, token: e.tokenConCambio })
      expect(respuesta.statusCode).toBe(403)
      expect(codigoSiHayCuerpo(ruta, respuesta, "CAMBIO_DE_CONTRASENA_REQUERIDO")).toBe(
        "CAMBIO_DE_CONTRASENA_REQUERIDO",
      )
      await sinEscribir(salaId)
    })

    it(`VIVO-1C11 ${etiqueta}: una alumna invitada con acceso restringido, 403 ACCESO_RESTRINGIDO`, async () => {
      const { e, salaId } = await montar(ruta.numero === 11)
      const respuesta = await pedirRuta(ruta, { e, salaId, token: e.tokenRestringida })
      expect(respuesta.statusCode).toBe(403)
      expect(codigoSiHayCuerpo(ruta, respuesta, "ACCESO_RESTRINGIDO")).toBe("ACCESO_RESTRINGIDO")
      expect(palabrasProhibidasEn(respuesta)).toEqual([])
      await sinEscribir(salaId)
    })

    for (const actor of (["estudiante", "maestro", "admin"] as const).filter(
      (a) => !ruta.roles.includes(a),
    )) {
      it(`VIVO-1C12 ${etiqueta}: ${actor}, rol no admitido, 403 ROL_NO_PERMITIDO`, async () => {
        const { e, salaId } = await montar(ruta.numero === 11)
        const respuesta = await pedirRuta(ruta, { e, salaId, token: tokenDe(e, actor) })
        expect(respuesta.statusCode).toBe(403)
        expect(codigoSiHayCuerpo(ruta, respuesta, "ROL_NO_PERMITIDO")).toBe("ROL_NO_PERMITIDO")
        await sinEscribir(salaId)
      })
    }

    if (ruta.conSala) {
      it(`VIVO-1C13 ${etiqueta}: sala inexistente, ajena o el id de una sesión de una clase, 403 SIN_ACCESO_A_LA_SALA con el mismo cuerpo`, async () => {
        const { e, salaId } = await montar(ruta.numero === 11)
        const deClase = await crearEscenarioDeEnVivo(idsUsuarios, idsClases)
        const sesion = await crearSesionDePrueba({
          claseId: deClase.claseId,
          creadoPor: deClase.maestro.id,
          abiertaEn: new Date(),
        })
        const admite = (actor: Actor) => ruta.roles.includes(actor)
        const inexistente = await pedirRuta(ruta, {
          e,
          salaId: randomUUID(),
          token: admite("admin") ? e.tokenAdmin : e.tokenAlumnoAjeno,
        })
        expect(inexistente.statusCode).toBe(403)
        expect(codigoSiHayCuerpo(ruta, inexistente, "SIN_ACCESO_A_LA_SALA")).toBe(
          "SIN_ACCESO_A_LA_SALA",
        )
        const casos: [string, string, string][] = [
          ...(admite("admin")
            ? ([["sesión de una clase, admin", sesion.id, e.tokenAdmin]] as [
                string,
                string,
                string,
              ][])
            : []),
          ...(admite("estudiante")
            ? ([
                ["alumno no invitado", salaId, e.tokenAlumnoAjeno],
                ["alumno de una clase invitada archivada", salaId, e.tokenAlumnoArchivada],
                ["sesión de una clase, su alumno", sesion.id, deClase.tokenAlumno],
              ] as [string, string, string][])
            : []),
          ...(admite("maestro")
            ? ([["maestro no invitado", salaId, e.tokenMaestroAjeno]] as [string, string, string][])
            : []),
        ]
        expect(casos.length).toBeGreaterThan(0)
        for (const [nombre, id, token] of casos) {
          const respuesta = await pedirRuta(ruta, { e, salaId: id, token })
          expect(respuesta.statusCode, nombre).toBe(403)
          expect(respuesta.body, nombre).toBe(inexistente.body)
        }
        await sinEscribir(salaId)
      })
    }

    for (const actor of ruta.roles) {
      it(`VIVO-1C14 ${etiqueta}: ${actor} con acceso responde con éxito y sin campos prohibidos`, async () => {
        const { e, salaId } = await montar(ruta.numero === 11)
        const respuesta = await pedirRuta(ruta, { e, salaId, token: tokenDe(e, actor) })
        expect(respuesta.statusCode, respuesta.body).toBeLessThan(300)
        if (ruta.numero === 7) idsSalas.push((respuesta.json() as { sala: { id: string } }).sala.id)
        expect(palabrasProhibidasEn(respuesta)).toEqual([])
        expect(respuesta.body).not.toContain("@pruebas.local")
      })
    }
  }
})

describe("VIVO-1C15: borrar una sala ya abierta, aunque el admin pase la cadena", () => {
  it("VIVO-1C15: 409 SESION_YA_INICIADA y la sala sigue", async () => {
    const { e, salaId } = await montar(true)
    const borrar = RUTAS.find((r) => r.numero === 10)
    if (borrar === undefined) throw new Error("Precondición: la ruta 10 está en la tabla")
    const respuesta = await pedirRuta(borrar, { e, salaId, token: e.tokenAdmin })
    expect(respuesta.statusCode).toBe(409)
    expect(codigoDe(respuesta)).toBe("SESION_YA_INICIADA")
    await sinEscribir(salaId)
  })
})
