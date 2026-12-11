import fs from "node:fs"

import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import type * as Db from "../src/adapters/db/index.js"
import { obtenerDb } from "../src/adapters/db/cliente.js"
import { construirApp } from "../src/app.js"
import { cargarEnv, type Env } from "../src/config/env.js"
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
  palabrasProhibidasEn,
  pedirEnVivo,
  urlEntrada,
  urlEntradaSala,
} from "./ayudas-envivo.js"
import {
  crearProveedorDeAulaEnMemoria,
  crearProveedorDeGrabacionesEnMemoria,
  type LlamadaAlAula,
  type ProveedorDeAulaEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// ENVIVO-01d2a, ronda 1 del tester (§E-01d2.1, puntos 1, 2, 5 y 8 del manager). El cupo por tamaño
// del grupo en sus bordes, la carrera por el último lugar (DH-04: se describe, no se repara), que la
// cadena de middleware corta antes de contar el grupo, y el aviso de arranque sin la URL de salida.
// Ninguna prueba llama al proveedor: el aula es el doble en memoria; la cuenta del proveedor es
// ficticia (*.ejemplo-de-prueba.mx) y solo llega a la configuración del aviso.

// Cuenta las llamadas a los dos conteos del grupo sin cambiar lo que hacen: el handler importa del
// barril de adapters/db, el mismo módulo que se envuelve aquí.
const conteos = vi.hoisted(() => ({ clase: 0, sala: 0 }))
vi.mock("../src/adapters/db/index.js", async (importOriginal) => {
  const real = await importOriginal<typeof Db>()
  return {
    ...real,
    contarGrupoDeLaClase: (...args: Parameters<typeof real.contarGrupoDeLaClase>) => {
      conteos.clase++
      return real.contarGrupoDeLaClase(...args)
    },
    contarGrupoDeLaSala: (...args: Parameters<typeof real.contarGrupoDeLaSala>) => {
      conteos.sala++
      return real.contarGrupoDeLaSala(...args)
    },
  }
})

let app: FastifyInstance | undefined
let doble: ProveedorDeAulaEnMemoria | undefined
const otrasApps: FastifyInstance[] = []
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
  for (const otra of otrasApps) await otra.close()
})

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}
const obtenerDoble = (): ProveedorDeAulaEnMemoria => {
  if (!doble) throw new Error("El doble no se creó en beforeAll")
  return doble
}
const reiniciar = (): ProveedorDeAulaEnMemoria => {
  const d = obtenerDoble()
  d.llamadas.length = 0
  d.salas.clear()
  d.fallas.clear()
  d.antesDeAbrirSala = null
  d.modoDeApertura = "con-alguien-dentro"
  return d
}
const pedir = (opciones: Parameters<typeof pedirEnVivo>[1]) => pedirEnVivo(obtenerApp(), opciones)
const entrar = (claseId: string, sesionId: string, token: string) =>
  pedir({ method: "POST", url: urlEntrada(claseId, sesionId), token })
const entrarSala = (salaId: string, token: string) =>
  pedir({ method: "POST", url: urlEntradaSala(salaId), token })

const aperturas = (d: ProveedorDeAulaEnMemoria) =>
  d.llamadas.filter(
    (l): l is Extract<LlamadaAlAula, { operacion: "abrirSala" }> => l.operacion === "abrirSala",
  )

const conAsistentes = (
  d: ProveedorDeAulaEnMemoria,
  meetingId: string,
  asistentes: number,
  moderadores = 1,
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

const alumno = async (opciones: Parameters<typeof crearUsuarioDePrueba>[1] = {}) => {
  const u = await crearUsuarioDePrueba(idsUsuarios, opciones)
  return { id: u.id, token: await firmarTokenDePrueba({ usuarioId: u.id }) }
}
const maestro = async (opciones: Parameters<typeof crearUsuarioDePrueba>[1] = {}) =>
  alumno({ ...opciones, rol: "maestro" })

const archivar = (claseId: string) =>
  obtenerDb().clase.update({
    where: { id: claseId },
    data: { activa: false, archivadaEn: new Date() },
    select: { id: true },
  })

const idDelAdmin = async (): Promise<string> => {
  const admin = await obtenerDb().usuario.findFirst({
    where: { rol: "admin" },
    select: { id: true },
  })
  if (admin === null) throw new Error("Precondición: la base desechable tiene el admin")
  return admin.id
}

describe("ATQ-1D2A-04: la cadena corta antes de contar el grupo (punto 8)", () => {
  it("ATQ-1D2A-04a: en la entrada a una clase, el restringido, el ajeno, el maestro ajeno, el maestro con cambio pendiente, la sesión de otra clase, la sesión sin abrir y la clase archivada se rechazan sin contar el grupo y sin preguntar al proveedor; el control positivo sí cuenta", async () => {
    const d = reiniciar()
    const dueno = await maestro()
    const conCambio = await maestro({ debeCambiarContrasena: true })
    const clase = await crearClaseDePrueba(idsClases, {
      maestroId: dueno.id,
      maestroIds: [dueno.id, conCambio.id],
    })
    const otra = await crearClaseDePrueba(idsClases, { maestroId: (await maestro()).id })
    const inscrito = await alumno()
    const restringido = await alumno({ accesoRestringido: true, motivoRestriccion: "Prueba" })
    const ajeno = await alumno()
    const maestroAjeno = await maestro()
    await inscribirDePrueba(clase.id, inscrito.id)
    await inscribirDePrueba(clase.id, restringido.id)
    await inscribirDePrueba(otra.id, ajeno.id)
    const abierta = await crearSesionDePrueba({
      claseId: clase.id,
      creadoPor: dueno.id,
      abiertaEn: new Date(),
    })
    const sinAbrir = await crearSesionDePrueba({ claseId: clase.id, creadoPor: dueno.id })
    const deOtra = await crearSesionDePrueba({
      claseId: otra.id,
      creadoPor: dueno.id,
      abiertaEn: new Date(),
    })
    const archivada = await crearClaseDePrueba(idsClases, { maestroId: dueno.id })
    await inscribirDePrueba(archivada.id, inscrito.id)
    const deArchivada = await crearSesionDePrueba({
      claseId: archivada.id,
      creadoPor: dueno.id,
      abiertaEn: new Date(),
    })
    await archivar(archivada.id)

    const intentos: Array<[string, () => Promise<LightMyRequestResponse>]> = [
      ["restringido", () => entrar(clase.id, abierta.id, restringido.token)],
      ["alumno ajeno", () => entrar(clase.id, abierta.id, ajeno.token)],
      ["maestro ajeno", () => entrar(clase.id, abierta.id, maestroAjeno.token)],
      ["maestro con cambio", () => entrar(clase.id, abierta.id, conCambio.token)],
      ["sesión de otra clase", () => entrar(clase.id, deOtra.id, inscrito.token)],
      ["sesión sin abrir", () => entrar(clase.id, sinAbrir.id, inscrito.token)],
      ["clase archivada (alumno)", () => entrar(archivada.id, deArchivada.id, inscrito.token)],
      ["clase archivada (maestro)", () => entrar(archivada.id, deArchivada.id, dueno.token)],
      ["sin token", () => pedir({ method: "POST", url: urlEntrada(clase.id, abierta.id) })],
    ]
    const antes = conteos.clase
    const contados: string[] = []
    for (const [nombre, intento] of intentos) {
      const previo = conteos.clase
      const respuesta = await intento()
      expect(respuesta.statusCode, `${nombre}: ${respuesta.body}`).toBeGreaterThanOrEqual(400)
      expect(palabrasProhibidasEn(respuesta), nombre).toEqual([])
      expect(respuesta.body, nombre).not.toMatch(/cupo|grupo/iu)
      if (conteos.clase !== previo) contados.push(nombre)
    }
    expect(contados).toEqual([])
    expect(conteos.clase).toBe(antes)
    expect(d.llamadas).toEqual([])

    // Control positivo: el inscrito sobre la abierta sí cuenta (una vez) y pregunta al proveedor.
    d.salas.set(abierta.meetingId, {
      abierta: true,
      createTime: "1700000000001",
      participantes: 1,
      moderadores: 1,
    })
    const bien = await entrar(clase.id, abierta.id, inscrito.token)
    expect(bien.statusCode, bien.body).toBe(200)
    expect(conteos.clase).toBe(antes + 1)
  })

  it("ATQ-1D2A-04b: en la entrada a una sala, el no invitado, el invitado restringido, el alumno de una clase invitada archivada y el maestro con cambio pendiente se rechazan sin contar el grupo; el control positivo sí cuenta", async () => {
    const d = reiniciar()
    const adminId = await idDelAdmin()
    const dueno = await maestro()
    const clase = await crearClaseDePrueba(idsClases, { maestroId: dueno.id })
    const archivada = await crearClaseDePrueba(idsClases, { maestroId: dueno.id })
    const invitado = await alumno()
    const restringido = await alumno({ accesoRestringido: true, motivoRestriccion: "Prueba" })
    const deArchivada = await alumno()
    const noInvitado = await alumno()
    const conCambio = await maestro({ debeCambiarContrasena: true })
    await inscribirDePrueba(clase.id, invitado.id)
    await inscribirDePrueba(archivada.id, deArchivada.id)
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      abiertaEn: new Date(),
      claseIds: [clase.id, archivada.id],
      usuarioIds: [restringido.id, conCambio.id],
    })
    await archivar(archivada.id)

    const intentos: Array<[string, string]> = [
      ["no invitado", noInvitado.token],
      ["invitado restringido", restringido.token],
      ["alumno de la clase archivada", deArchivada.token],
      ["maestro con cambio", conCambio.token],
    ]
    const antes = conteos.sala
    const contados: string[] = []
    for (const [nombre, token] of intentos) {
      const previo = conteos.sala
      const respuesta = await entrarSala(sala.id, token)
      expect(respuesta.statusCode, `${nombre}: ${respuesta.body}`).toBeGreaterThanOrEqual(400)
      expect(palabrasProhibidasEn(respuesta), nombre).toEqual([])
      if (conteos.sala !== previo) contados.push(nombre)
    }
    expect(contados).toEqual([])
    expect(d.llamadas).toEqual([])

    d.salas.set(sala.meetingId, {
      abierta: true,
      createTime: "1700000000002",
      participantes: 1,
      moderadores: 1,
    })
    const bien = await entrarSala(sala.id, invitado.token)
    expect(bien.statusCode, bien.body).toBe(200)
    expect(conteos.sala).toBe(antes + 1)
  })
})

describe("ATQ-1D2A-05: los bordes del grupo (punto 1)", () => {
  // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): sin alumnos, el cupo es 0 + 3 = 3.
  it("ATQ-1D2A-05a: una clase sin alumnos abre con cupo 3 (el margen de DH-60 a), y una sala sin invitados, también", async () => {
    const d = reiniciar()
    const dueno = await maestro()
    const clase = await crearClaseDePrueba(idsClases, { maestroId: dueno.id })
    const sesion = await crearSesionDePrueba({ claseId: clase.id, creadoPor: dueno.id })
    const abrir = await entrar(clase.id, sesion.id, dueno.token)
    expect(abrir.statusCode, abrir.body).toBe(200)
    const sala = await crearSalaDePrueba(idsSalas, { creadoPor: await idDelAdmin() })
    const abrirSala = await entrarSala(sala.id, await tokenDelAdminDePrueba())
    expect(abrirSala.statusCode, abrirSala.body).toBe(200)
    expect(aperturas(d).map((l) => [l.datos.meetingId, l.datos.cupo])).toEqual([
      [sesion.meetingId, 3],
      [sala.meetingId, 3],
    ])
  })

  // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): grupo 3, cupo 6; tras la baja, 2 y 5.
  it("ATQ-1D2A-05b: entre la apertura y la entrada, una baja achica el grupo y una reactivación lo devuelve; el restringido cuenta aunque no entre", async () => {
    const d = reiniciar()
    const dueno = await maestro()
    const clase = await crearClaseDePrueba(idsClases, { maestroId: dueno.id })
    const a = await alumno()
    const b = await alumno()
    const restringido = await alumno({ accesoRestringido: true, motivoRestriccion: "Prueba" })
    for (const id of [a.id, b.id, restringido.id]) await inscribirDePrueba(clase.id, id)
    const sesion = await crearSesionDePrueba({ claseId: clase.id, creadoPor: dueno.id })
    expect((await entrar(clase.id, sesion.id, dueno.token)).statusCode).toBe(200)
    expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([6])

    // Cinco asistentes dentro (el grupo es 3 y el cupo 6): A entra.
    conAsistentes(d, sesion.meetingId, 5)
    expect((await entrar(clase.id, sesion.id, a.token)).statusCode).toBe(200)
    // B se da de baja: el grupo es 2 y el cupo 5; con cinco dentro, A ya no entra.
    await obtenerDb().usuario.update({ where: { id: b.id }, data: { activo: false } })
    const llena = await entrar(clase.id, sesion.id, a.token)
    expect(llena.statusCode, llena.body).toBe(409)
    expect(codigoDe(llena)).toBe("SALA_LLENA")
    // Reactivada, el grupo vuelve a 3 y el cupo a 6: con cinco dentro, A entra.
    await obtenerDb().usuario.update({ where: { id: b.id }, data: { activo: true } })
    expect((await entrar(clase.id, sesion.id, a.token)).statusCode).toBe(200)
    // El restringido cuenta (DH-57 a) pero no entra.
    const r = await entrar(clase.id, sesion.id, restringido.token)
    expect(r.statusCode, r.body).toBe(403)
    expect(aperturas(d)).toHaveLength(1)
  })

  // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): el grupo es 3 y el cupo, 3 + 3 = 6.
  // N-58 (C-1): sin la administración invitada, que una sala confirmada mostraba a la lista de salas de otros archivos (500); la vigila N58-02 (envivo-cupo-01d2), en una transacción que se revierte.
  it("ATQ-1D2A-05c: en una sala, la misma alumna por invitación directa y por dos clases cuenta una vez; la maestra de dos clases invitadas e invitada directa, una vez; el maestro dado de baja y la clase archivada, nada; el restringido invitado cuenta", async () => {
    const d = reiniciar()
    const adminId = await idDelAdmin()
    const maestra = await maestro()
    const bajaMaestro = await maestro({ activo: false })
    const x = await crearClaseDePrueba(idsClases, { maestroId: maestra.id })
    const y = await crearClaseDePrueba(idsClases, {
      maestroId: maestra.id,
      maestroIds: [maestra.id, bajaMaestro.id],
    })
    const z = await crearClaseDePrueba(idsClases, { maestroId: maestra.id })
    const repetida = await alumno()
    const restringido = await alumno({ accesoRestringido: true, motivoRestriccion: "Prueba" })
    const deZ = await alumno()
    for (const claseId of [x.id, y.id]) await inscribirDePrueba(claseId, repetida.id)
    await inscribirDePrueba(z.id, deZ.id)
    await archivar(z.id)
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      claseIds: [x.id, y.id, z.id],
      usuarioIds: [repetida.id, maestra.id, restringido.id],
    })
    const abrir = await entrarSala(sala.id, await tokenDelAdminDePrueba())
    expect(abrir.statusCode, abrir.body).toBe(200)
    // El grupo: la repetida, la maestra y el restringido (3), más 3 lugares: cupo 6.
    expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([6])
  })

  // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): grupo 3, cupo 6; tras archivar Y, 2 y 5.
  it("ATQ-1D2A-05d: una clase invitada que se archiva con el aula de la sala abierta deja de contar en la entrada siguiente, y su alumno ya no entra", async () => {
    const d = reiniciar()
    const adminId = await idDelAdmin()
    const dueno = await maestro()
    const x = await crearClaseDePrueba(idsClases, { maestroId: dueno.id })
    const y = await crearClaseDePrueba(idsClases, { maestroId: dueno.id })
    const deX = await alumno()
    const deY = await alumno()
    await inscribirDePrueba(x.id, deX.id)
    await inscribirDePrueba(y.id, deY.id)
    const sala = await crearSalaDePrueba(idsSalas, { creadoPor: adminId, claseIds: [x.id, y.id] })
    expect((await entrarSala(sala.id, await tokenDelAdminDePrueba())).statusCode).toBe(200)
    // El grupo: deX, deY y el maestro de las dos clases (3); el cupo, 6.
    expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([6])
    await archivar(y.id)
    // Ahora el grupo es 2 (deX y el maestro, que sigue en X) y el cupo 5; con 5 asistentes
    // dentro, deX no entra.
    conAsistentes(d, sala.meetingId, 5)
    const llena = await entrarSala(sala.id, deX.token)
    expect(llena.statusCode, llena.body).toBe(409)
    expect(codigoDe(llena)).toBe("SALA_LLENA")
    const fuera = await entrarSala(sala.id, deY.token)
    expect(fuera.statusCode, fuera.body).toBeGreaterThanOrEqual(403)
    expect(fuera.statusCode).not.toBe(409)
  })
})

describe("ATQ-1D2A-06: la carrera por el último lugar (punto 2, DH-04)", () => {
  // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): grupo 3, cupo 6; con 5 dentro, un lugar.
  it("ATQ-1D2A-06: con un lugar libre, dos alumnos que piden la entrada a la vez reciben los dos su enlace: la decisión no reserva el lugar y el límite lo pone el proveedor (el cupo más 3)", async () => {
    const d = reiniciar()
    const dueno = await maestro()
    const clase = await crearClaseDePrueba(idsClases, { maestroId: dueno.id })
    const a = await alumno()
    const b = await alumno()
    const c = await alumno()
    for (const id of [a.id, b.id, c.id]) await inscribirDePrueba(clase.id, id)
    const sesion = await crearSesionDePrueba({ claseId: clase.id, creadoPor: dueno.id })
    expect((await entrar(clase.id, sesion.id, dueno.token)).statusCode).toBe(200)
    conAsistentes(d, sesion.meetingId, 5)
    const [rb, rc] = await Promise.all([
      entrar(clase.id, sesion.id, b.token),
      entrar(clase.id, sesion.id, c.token),
    ])
    expect([rb?.statusCode, rc?.statusCode]).toEqual([200, 200])
    expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([6])
  })
})

describe("ATQ-1D2A-07: volver a entrar con el grupo completo dentro", () => {
  // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): grupo 1, cupo 4; el borde del margen.
  it("ATQ-1D2A-07: en una clase de un solo alumno, el alumno que ya está en el aula (el proveedor lo cuenta) y vuelve a pedir la entrada, por otra pestaña, otro dispositivo o tras perder la conexión, recibe su enlace y no 409 SALA_LLENA", async () => {
    const d = reiniciar()
    const dueno = await maestro()
    const clase = await crearClaseDePrueba(idsClases, { maestroId: dueno.id })
    const unico = await alumno()
    await inscribirDePrueba(clase.id, unico.id)
    const sesion = await crearSesionDePrueba({ claseId: clase.id, creadoPor: dueno.id })
    expect((await entrar(clase.id, sesion.id, dueno.token)).statusCode).toBe(200)
    expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([4])
    // Primera entrada: nadie dentro más que la maestra.
    conAsistentes(d, sesion.meetingId, 0)
    expect((await entrar(clase.id, sesion.id, unico.token)).statusCode).toBe(200)
    // El proveedor ya lo cuenta a él; vuelve a pedir la entrada.
    conAsistentes(d, sesion.meetingId, 1)
    const otraVez = await entrar(clase.id, sesion.id, unico.token)
    expect(otraVez.statusCode, otraVez.body).toBe(200)
    // El borde del margen: con cuatro sesiones suyas contadas, la siguiente petición ya no entra.
    conAsistentes(d, sesion.meetingId, 4)
    const llena = await entrar(clase.id, sesion.id, unico.token)
    expect(llena.statusCode, llena.body).toBe(409)
    expect(codigoDe(llena)).toBe("SALA_LLENA")
  })
})

// Captura en memoria de los descriptores 1 y 2 mientras se construye una app y atiende peticiones,
// como logs-02b-r1 (reescrita aquí: no se importa de ningún *.ataque).
const writeSyncOriginal = fs.writeSync
const writeOriginal = fs.write
const stdoutOriginal = process.stdout.write.bind(process.stdout)
const stderrOriginal = process.stderr.write.bind(process.stderr)
const aTexto = (dato: unknown): string => {
  if (typeof dato === "string") return dato
  if (dato instanceof Uint8Array) return Buffer.from(dato).toString("utf8")
  return ""
}
const conSalidaCapturada = async (accion: () => Promise<void>): Promise<string> => {
  let capturado = ""
  const writeSyncCapturado = (fd: number, dato: unknown, ...resto: unknown[]): number => {
    if (fd === 1 || fd === 2) {
      const texto = aTexto(dato)
      capturado += texto
      return Buffer.byteLength(texto)
    }
    return (writeSyncOriginal as (...a: unknown[]) => number)(fd, dato, ...resto)
  }
  const writeCapturado = (fd: number, dato: unknown, ...resto: unknown[]): void => {
    const retrollamada = resto.at(-1)
    if ((fd === 1 || fd === 2) && typeof retrollamada === "function") {
      const texto = aTexto(dato)
      capturado += texto
      ;(retrollamada as (e: null, n: number) => void)(null, Buffer.byteLength(texto))
      return
    }
    ;(writeOriginal as (...a: unknown[]) => void)(fd, dato, ...resto)
  }
  Object.assign(fs, { writeSync: writeSyncCapturado, write: writeCapturado })
  process.stdout.write = ((dato: unknown) => {
    capturado += aTexto(dato)
    return true
  }) as typeof process.stdout.write
  process.stderr.write = ((dato: unknown) => {
    capturado += aTexto(dato)
    return true
  }) as typeof process.stderr.write
  try {
    await accion()
  } finally {
    Object.assign(fs, { writeSync: writeSyncOriginal, write: writeOriginal })
    process.stdout.write = stdoutOriginal
    process.stderr.write = stderrOriginal
  }
  return capturado
}

const SECRETO_FICTICIO = "secreto-ficticio-centinela-1d2a"
const HOST_FICTICIO = "aula-centinela-1d2a.ejemplo-de-prueba.mx"

const arrancarYPedir = async (env: Env): Promise<string> =>
  conSalidaCapturada(async () => {
    const construida = await construirApp({
      env,
      almacen: crearAlmacenEnMemoria(),
      envivo: { proveedor: crearProveedorDeAulaEnMemoria().proveedor, cupoPorSala: 50 },
      grabaciones: {
        proveedor: crearProveedorDeGrabacionesEnMemoria().proveedor,
        soloHttps: false,
      },
    })
    otrasApps.push(construida)
    await construida.ready()
    for (let i = 0; i < 3; i++) {
      const respuesta = await construida.inject({ method: "GET", url: "/api/salud" })
      expect(respuesta.statusCode).toBeLessThan(500)
    }
  })

describe("ATQ-1D2A-08: el aviso de arranque sin URL de salida (punto 5)", () => {
  it("ATQ-1D2A-08: con BBB_URL y sin URL_PUBLICA_FRONTEND, el aviso sale una sola vez por arranque (no por petición), en warn y sin la URL ni el secreto de la cuenta; con la URL o sin BBB_URL no sale", async () => {
    const envBase = cargarEnv()
    const cuenta = {
      BBB_URL: `https://${HOST_FICTICIO}/bigbluebutton/`,
      BBB_SECRET: SECRETO_FICTICIO,
    }
    const sinUrl = await arrancarYPedir({ ...envBase, LOG_LEVEL: "info", ...cuenta })
    const lineas = sinUrl.split("\n").filter((l) => l.includes("salida_del_aula_desactivada"))
    expect(lineas).toHaveLength(1)
    const [linea] = lineas
    const registro = JSON.parse(linea ?? "{}") as { level?: number; msg?: string }
    expect(registro.level).toBe(40)
    expect(registro.msg).toBe(
      "Sin URL_PUBLICA_FRONTEND: al terminar una clase en vivo, el proveedor deja a cada quien en su página.",
    )
    expect(sinUrl).not.toContain(SECRETO_FICTICIO)
    expect(sinUrl).not.toContain("centinela-1d2a")

    const conUrl = await arrancarYPedir({
      ...envBase,
      LOG_LEVEL: "info",
      ...cuenta,
      URL_PUBLICA_FRONTEND: "http://127.0.0.1:5173",
    })
    expect(conUrl).not.toContain("salida_del_aula_desactivada")
    const sinCuenta = await arrancarYPedir({ ...envBase, LOG_LEVEL: "info" })
    expect(sinCuenta).not.toContain("salida_del_aula_desactivada")
  })
})
