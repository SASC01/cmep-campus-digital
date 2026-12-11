import type { FastifyInstance } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import { construirApp } from "../src/app.js"
import { cargarEnv } from "../src/config/env.js"
import { crearAlmacenEnMemoria } from "./almacen-en-memoria.js"
import { borrarUsuariosDePrueba, crearUsuarioDePrueba, firmarTokenDePrueba } from "./ayudas-auth.js"
import {
  borrarMovimientosYClasesDePrueba,
  crearClaseDePrueba,
  inscribirDePrueba,
  tokenDelAdminDePrueba,
} from "./ayudas-clases.js"
import {
  borrarSalasDePrueba,
  codigoDe,
  construirAppDeEnVivo,
  crearSalaDePrueba,
  crearSesionDePrueba,
  pedirEnVivo,
  urlEntrada,
  urlEntradaSala,
} from "./ayudas-envivo.js"
import {
  crearProveedorDeAulaEnMemoria,
  type LlamadaAlAula,
  type ProveedorDeAulaEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// ENVIVO-01d2a, ronda 2 del tester (§E-01d2.T; DH-60 a; punto 3 del manager). El margen de 3 lugares
// para reentradas: la reentrada en una sala y su borde, el tope en 2 (el más chico que admite la
// configuración) por encima del margen, y más de 3 moderadores dentro a la vez (la decisión los resta
// y no limita por ellos). Ninguna prueba llama al proveedor: el aula es el doble en memoria.

let app: FastifyInstance | undefined
let doble: ProveedorDeAulaEnMemoria | undefined
let appTopeDos: FastifyInstance | undefined
const dobleTopeDos = crearProveedorDeAulaEnMemoria()
const idsUsuarios: string[] = []
const idsClases: string[] = []
const idsSalas: string[] = []

beforeAll(async () => {
  const construida = await construirAppDeEnVivo()
  app = construida.app
  doble = construida.doble
  appTopeDos = await construirApp({
    env: cargarEnv(),
    almacen: crearAlmacenEnMemoria(),
    envivo: { proveedor: dobleTopeDos.proveedor, cupoPorSala: 2 },
  })
  await appTopeDos.ready()
})

afterAll(async () => {
  await borrarSalasDePrueba(idsSalas)
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
  await appTopeDos?.close()
})

const obtener = <T>(valor: T | undefined, nombre: string): T => {
  if (valor === undefined) throw new Error(`${nombre} no se construyó en beforeAll`)
  return valor
}

const reiniciar = (d: ProveedorDeAulaEnMemoria): ProveedorDeAulaEnMemoria => {
  d.llamadas.length = 0
  d.salas.clear()
  d.fallas.clear()
  d.antesDeAbrirSala = null
  d.modoDeApertura = "con-alguien-dentro"
  return d
}

const aperturas = (d: ProveedorDeAulaEnMemoria) =>
  d.llamadas.filter(
    (l): l is Extract<LlamadaAlAula, { operacion: "abrirSala" }> => l.operacion === "abrirSala",
  )

const conDentro = (
  d: ProveedorDeAulaEnMemoria,
  meetingId: string,
  asistentes: number,
  moderadores: number,
): void => {
  const actual = d.salas.get(meetingId)
  if (actual?.createTime === undefined || actual.createTime === null) {
    throw new Error("Precondición: el doble abrió el aula")
  }
  d.salas.set(meetingId, {
    ...actual,
    abierta: true,
    participantes: asistentes + moderadores,
    moderadores,
  })
}

const cuenta = async (opciones: Parameters<typeof crearUsuarioDePrueba>[1] = {}) => {
  const u = await crearUsuarioDePrueba(idsUsuarios, opciones)
  return { id: u.id, token: await firmarTokenDePrueba({ usuarioId: u.id }) }
}

const idDelAdmin = async (): Promise<string> => {
  const admin = await obtenerDb().usuario.findFirst({
    where: { rol: "admin" },
    select: { id: true },
  })
  if (admin === null) throw new Error("Precondición: la base desechable tiene el admin")
  return admin.id
}

describe("ATQ-1D2A-16: la reentrada en una sala (DH-60 a)", () => {
  it("ATQ-1D2A-16: una sala con una sola invitada abre con cupo 4; la invitada que ya está dentro vuelve a entrar hasta con 3 sesiones suyas contadas, y con 4 recibe 409 SALA_LLENA con el texto de la sala", async () => {
    const d = reiniciar(obtener(doble, "El doble"))
    const destino = obtener(app, "La aplicación")
    const invitada = await cuenta()
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: await idDelAdmin(),
      usuarioIds: [invitada.id],
    })
    const abrir = await pedirEnVivo(destino, {
      method: "POST",
      url: urlEntradaSala(sala.id),
      token: await tokenDelAdminDePrueba(),
    })
    expect(abrir.statusCode, abrir.body).toBe(200)
    expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([4])
    for (const [dentro, esperado] of [
      [1, 200],
      [3, 200],
      [4, 409],
    ] as const) {
      conDentro(d, sala.meetingId, dentro, 1)
      const r = await pedirEnVivo(destino, {
        method: "POST",
        url: urlEntradaSala(sala.id),
        token: invitada.token,
      })
      expect(r.statusCode, `${String(dentro)} dentro: ${r.body}`).toBe(esperado)
      if (esperado === 409) expect(codigoDe(r)).toBe("SALA_LLENA")
    }
  })
})

describe("ATQ-1D2A-17: el tope por encima del margen", () => {
  it("ATQ-1D2A-17: con ENVIVO_CUPO_POR_SALA en 2, una clase de 5 alumnos abre con cupo 2 (no 8): con 1 asistente dentro un alumno entra y con 2, 409 SALA_LLENA", async () => {
    const d = reiniciar(dobleTopeDos)
    const destino = obtener(appTopeDos, "La aplicación con tope 2")
    const maestra = await cuenta({ rol: "maestro" })
    const clase = await crearClaseDePrueba(idsClases, { maestroId: maestra.id })
    const alumnos = await Promise.all([1, 2, 3, 4, 5].map(() => cuenta()))
    for (const a of alumnos) await inscribirDePrueba(clase.id, a.id)
    const sesion = await crearSesionDePrueba({ claseId: clase.id, creadoPor: maestra.id })
    const abrir = await pedirEnVivo(destino, {
      method: "POST",
      url: urlEntrada(clase.id, sesion.id),
      token: maestra.token,
    })
    expect(abrir.statusCode, abrir.body).toBe(200)
    expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([2])
    const [primero] = alumnos
    if (primero === undefined) throw new Error("Precondición: los alumnos")
    for (const [dentro, esperado] of [
      [1, 200],
      [2, 409],
    ] as const) {
      conDentro(d, sesion.meetingId, dentro, 1)
      const r = await pedirEnVivo(destino, {
        method: "POST",
        url: urlEntrada(clase.id, sesion.id),
        token: primero.token,
      })
      expect(r.statusCode, `${String(dentro)} dentro: ${r.body}`).toBe(esperado)
    }
  })
})

describe("ATQ-1D2A-18: más de 3 moderadores dentro a la vez", () => {
  it("ATQ-1D2A-18: con 5 moderadores dentro (pestañas de los maestros y la administración), la decisión resta a los moderadores: con 4 asistentes en una clase de 2 alumnos (cupo 5) un alumno entra, y con 5, 409", async () => {
    const d = reiniciar(obtener(doble, "El doble"))
    const destino = obtener(app, "La aplicación")
    const maestra = await cuenta({ rol: "maestro" })
    const clase = await crearClaseDePrueba(idsClases, { maestroId: maestra.id })
    const a = await cuenta()
    const b = await cuenta()
    await inscribirDePrueba(clase.id, a.id)
    await inscribirDePrueba(clase.id, b.id)
    const sesion = await crearSesionDePrueba({ claseId: clase.id, creadoPor: maestra.id })
    const abrir = await pedirEnVivo(destino, {
      method: "POST",
      url: urlEntrada(clase.id, sesion.id),
      token: maestra.token,
    })
    expect(abrir.statusCode, abrir.body).toBe(200)
    expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([5])
    for (const [asistentes, esperado] of [
      [4, 200],
      [5, 409],
    ] as const) {
      conDentro(d, sesion.meetingId, asistentes, 5)
      const r = await pedirEnVivo(destino, {
        method: "POST",
        url: urlEntrada(clase.id, sesion.id),
        token: a.token,
      })
      expect(r.statusCode, `${String(asistentes)} asistentes: ${r.body}`).toBe(esperado)
    }
  })
})
