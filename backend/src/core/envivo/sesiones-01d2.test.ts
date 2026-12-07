import { describe, expect, it } from "vitest"

import type { EstadoDeLaSala } from "./proveedor.js"
import {
  aulaTerminada,
  comprobarPosicionDelCursor,
  corteDelCierre,
  decisionDelCierre,
  esDelMomento,
  MARGEN_DEL_CIERRE_MS,
  TOPE_DEL_CIERRE,
} from "./sesiones.js"

// ENVIVO-01d2b (§E-01d2.2; DH-29 a, con DH-55, DH-56 y DH-59 a). VIVO-1D2B-02: la clase cerrada sale
// de «Próximas» (esDelMomento con cerradaEn), cuándo terminó un aula (aulaTerminada, N-02) y qué hace
// el cierre con cada sesión (decisionDelCierre, M-07): cerrar, anotar o nada.

const MINUTO = 60_000
const AHORA = new Date("2026-12-06T18:30:00.000Z")
const INICIO = new Date("2026-12-06T18:00:00.000Z")

const en = (minutos: number): Date => new Date(INICIO.getTime() + minutos * MINUTO)

// Las formas del estado que da estadoDeLaSala (adapters/live/bbb.ts:384-406).
const NO_LA_CONOCE: EstadoDeLaSala = {
  abierta: false,
  participantes: 0,
  moderadores: 0,
  createTime: null,
}
const CONOCIDA_SIN_CORRER_SIN_CREATE_TIME: EstadoDeLaSala = {
  abierta: false,
  participantes: 2,
  moderadores: 1,
  createTime: null,
}
const CREADA_SIN_NADIE: EstadoDeLaSala = {
  abierta: false,
  participantes: 0,
  moderadores: 0,
  createTime: "1700000000001",
}
const CORRE_CON_GENTE: EstadoDeLaSala = {
  abierta: true,
  participantes: 3,
  moderadores: 1,
  createTime: "1700000000002",
}
const CORRE_CON_UN_MODERADOR: EstadoDeLaSala = {
  abierta: true,
  participantes: 1,
  moderadores: 1,
  createTime: "1700000000003",
}
const CORRE_VACIA: EstadoDeLaSala = {
  abierta: true,
  participantes: 0,
  moderadores: 0,
  createTime: "1700000000004",
}

describe("VIVO-1D2B-02: esDelMomento y el cursor con cerradaEn", () => {
  it("VIVO-1D2B-02: una sesión en su horario y cerrada es de «Anteriores», no de «Próximas»; sin cerradaEn (ausente o null), lo de hoy", () => {
    const enCurso = { terminaEn: en(60) }
    expect(esDelMomento({ ...enCurso, cerradaEn: en(25) }, "proximas", AHORA)).toBe(false)
    expect(esDelMomento({ ...enCurso, cerradaEn: en(25) }, "pasadas", AHORA)).toBe(true)
    for (const fila of [enCurso, { ...enCurso, cerradaEn: null }]) {
      expect(esDelMomento(fila, "proximas", AHORA)).toBe(true)
      expect(esDelMomento(fila, "pasadas", AHORA)).toBe(false)
    }
    const terminada = { terminaEn: en(20), cerradaEn: null }
    expect(esDelMomento(terminada, "proximas", AHORA)).toBe(false)
    expect(esDelMomento(terminada, "pasadas", AHORA)).toBe(true)
  })

  it("VIVO-1D2B-02: la fila del cursor de «Próximas» que se cerró entre dos páginas da el 400 del cursor; en «Anteriores» sirve", () => {
    const fila = { inicio: INICIO, terminaEn: en(60), cerradaEn: en(25) }
    const pedir = (momento: "proximas" | "pasadas") => () =>
      comprobarPosicionDelCursor(fila, {
        cursorInicio: INICIO.toISOString(),
        momento,
        ahora: AHORA,
      })
    expect(pedir("proximas")).toThrow("cursor: no es válido")
    expect(pedir("pasadas")()).toBe(fila)
  })
})

describe("VIVO-1D2B-02: aulaTerminada (N-02)", () => {
  it("VIVO-1D2B-02: es verdadera con la forma de notFound y con un aula conocida que no corre sin createTime; falsa con un aula creada sin nadie dentro y con una que corre", () => {
    expect(aulaTerminada(NO_LA_CONOCE)).toBe(true)
    expect(aulaTerminada(CONOCIDA_SIN_CORRER_SIN_CREATE_TIME)).toBe(true)
    expect(aulaTerminada(CREADA_SIN_NADIE)).toBe(false)
    expect(aulaTerminada(CORRE_CON_GENTE)).toBe(false)
    expect(aulaTerminada(CORRE_VACIA)).toBe(false)
  })
})

describe("VIVO-1D2B-02: las constantes y el corte del cierre", () => {
  it("VIVO-1D2B-02: el corte es el instante del cierre menos un minuto, y el tope es de 50 por corrida", () => {
    expect(MARGEN_DEL_CIERRE_MS).toBe(60_000)
    expect(TOPE_DEL_CIERRE).toBe(50)
    expect(corteDelCierre(AHORA).toISOString()).toBe("2026-12-06T18:29:00.000Z")
  })
})

describe("VIVO-1D2B-02: decisionDelCierre (M-07), un caso por rama", () => {
  it("VIVO-1D2B-02 cerrar: abierta después de la hora y con abiertaEn igual a inicio (el borde de «Iniciar ahora»), con las dos formas de la terminada", () => {
    for (const abiertaEn of [en(5), INICIO]) {
      for (const estado of [NO_LA_CONOCE, CONOCIDA_SIN_CORRER_SIN_CREATE_TIME]) {
        expect(
          decisionDelCierre({ inicio: INICIO, abiertaEn }, estado),
          `${abiertaEn.toISOString()} ${JSON.stringify(estado)}`,
        ).toBe("cerrar")
      }
    }
  })

  it("VIVO-1D2B-02 nada, abierta a la hora y el aula conocida: creada sin nadie dentro y corriendo con gente dentro", () => {
    for (const estado of [CREADA_SIN_NADIE, CORRE_CON_GENTE]) {
      expect(decisionDelCierre({ inicio: INICIO, abiertaEn: en(5) }, estado)).toBe("nada")
    }
  })

  it("VIVO-1D2B-02 anotar: abierta antes de la hora con gente dentro, y con un solo moderador (el maestro la da solo)", () => {
    for (const estado of [CORRE_CON_GENTE, CORRE_CON_UN_MODERADOR]) {
      expect(decisionDelCierre({ inicio: INICIO, abiertaEn: en(-5) }, estado)).toBe("anotar")
    }
  })

  it("VIVO-1D2B-02 nada, abierta antes de la hora y el aula conocida sin nadie: creada sin nadie dentro y corriendo vacía", () => {
    for (const estado of [CREADA_SIN_NADIE, CORRE_VACIA]) {
      expect(decisionDelCierre({ inicio: INICIO, abiertaEn: en(-5) }, estado)).toBe("nada")
    }
  })

  it("VIVO-1D2B-02 nada, abierta antes de la hora y el aula terminada: con las dos formas de la terminada", () => {
    for (const estado of [NO_LA_CONOCE, CONOCIDA_SIN_CORRER_SIN_CREATE_TIME]) {
      expect(decisionDelCierre({ inicio: INICIO, abiertaEn: en(-30) }, estado)).toBe("nada")
    }
  })
})
