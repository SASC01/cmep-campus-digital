import { randomUUID } from "node:crypto"

import type { FastifyInstance, LightMyRequestResponse } from "fastify"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { obtenerDb } from "../src/adapters/db/cliente.js"
import {
  contarGrupoDeLaSala,
  sentenciaParaContarGrupoDeLaSala,
} from "../src/adapters/db/proximas.js"
import { construirApp } from "../src/app.js"
import { cargarEnv } from "../src/config/env.js"
import { urlDeSalidaDelAula } from "../src/config/envivo.js"
import { crearAlmacenEnMemoria } from "./almacen-en-memoria.js"
import {
  borrarUsuariosDePrueba,
  correoDePrueba,
  crearUsuarioDePrueba,
  firmarTokenDePrueba,
} from "./ayudas-auth.js"
import {
  borrarMovimientosYClasesDePrueba,
  crearClaseDePrueba,
  inscribirDePrueba,
  tokenDelAdminDePrueba,
} from "./ayudas-clases.js"
import {
  borrarSalasDePrueba,
  codigoDe,
  conSalaQueSeRevierte,
  construirAppDeEnVivo,
  crearSalaDePrueba,
  crearSesionDePrueba,
  CUPO_DE_PRUEBA,
  mensajeDe,
  pedirEnVivo,
  urlEntrada,
  urlEntradaSala,
} from "./ayudas-envivo.js"
import {
  crearProveedorDeAulaEnMemoria,
  type LlamadaAlAula,
  type ProveedorDeAulaEnMemoria,
} from "./proveedor-de-aula-en-memoria.js"

// ENVIVO-01d2a (§E-01d2.1 y §E-01d2.5). VIVO-1D2A-02 a 05 y 08: el cupo de un aula es el tamaño de su
// grupo (DH-30 a, con DH-57 a), con ENVIVO_CUPO_POR_SALA como tope (aquí CUPO_DE_PRUEBA, 50), y la
// entrada de un moderador pasa la URL de salida a abrirSala solo si está configurada (DH-58 a).
// Ninguna prueba llama al proveedor: el aula es el doble en memoria.

let app: FastifyInstance | undefined
let doble: ProveedorDeAulaEnMemoria | undefined
// Una segunda app con la URL de salida configurada (VIVO-1D2A-08). Se cierran las dos al final:
// cerrar una cierra la conexión a la base y la cola, que comparten.
let appConSalida: FastifyInstance | undefined
const dobleConSalida = crearProveedorDeAulaEnMemoria()
const URL_PUBLICA_DE_PRUEBA = "http://127.0.0.1:5173"
const idsUsuarios: string[] = []
const idsClases: string[] = []
const idsSalas: string[] = []

beforeAll(async () => {
  const construida = await construirAppDeEnVivo()
  app = construida.app
  doble = construida.doble
  const urlDeSalida = urlDeSalidaDelAula({
    ...cargarEnv(),
    URL_PUBLICA_FRONTEND: URL_PUBLICA_DE_PRUEBA,
  })
  if (urlDeSalida === null) throw new Error("Precondición: la URL de salida de la configuración")
  appConSalida = await construirApp({
    env: cargarEnv(),
    almacen: crearAlmacenEnMemoria(),
    envivo: { proveedor: dobleConSalida.proveedor, cupoPorSala: CUPO_DE_PRUEBA, urlDeSalida },
  })
  await appConSalida.ready()
})

afterAll(async () => {
  await borrarSalasDePrueba(idsSalas)
  await borrarMovimientosYClasesDePrueba(idsClases)
  await borrarUsuariosDePrueba(idsUsuarios)
  await app?.close()
  await appConSalida?.close()
})

const obtenerApp = (): FastifyInstance => {
  if (!app) throw new Error("La aplicación no se construyó en beforeAll")
  return app
}

const obtenerDoble = (): ProveedorDeAulaEnMemoria => {
  if (!doble) throw new Error("El doble no se construyó en beforeAll")
  return doble
}

const reiniciar = (d: ProveedorDeAulaEnMemoria): void => {
  d.llamadas.length = 0
  d.salas.clear()
  d.fallas.clear()
  d.antesDeAbrirSala = null
  d.modoDeApertura = "con-alguien-dentro"
}

const pedir = (opciones: Parameters<typeof pedirEnVivo>[1], destino = obtenerApp()) =>
  pedirEnVivo(destino, opciones)

const aperturas = (d: ProveedorDeAulaEnMemoria) =>
  d.llamadas.filter(
    (l): l is Extract<LlamadaAlAula, { operacion: "abrirSala" }> => l.operacion === "abrirSala",
  )

const idDelAdmin = async (): Promise<string> => {
  const admin = await obtenerDb().usuario.findFirst({
    where: { rol: "admin" },
    select: { id: true },
  })
  if (admin === null) throw new Error("Precondición: la base desechable tiene el admin")
  return admin.id
}

// Varias cuentas en una sola sentencia (el grupo de 60): el hash no se usa, nadie inicia sesión.
const cuentasDePrueba = async (
  cantidad: number,
  { rol = "estudiante", activo = true, accesoRestringido = false } = {},
): Promise<string[]> => {
  const ids = Array.from({ length: cantidad }, () => randomUUID())
  await obtenerDb().usuario.createMany({
    data: ids.map((id, indice) => ({
      id,
      email: correoDePrueba("cupo-1d2a"),
      hashContrasena: "sin-uso-en-esta-prueba",
      nombre: `Cuenta ${String(indice)}`,
      nombreBusqueda: `cuenta ${String(indice)}`,
      rol: rol as "estudiante" | "maestro",
      activo,
      accesoRestringido,
      motivoRestriccion: accesoRestringido ? "Prueba" : null,
    })),
  })
  idsUsuarios.push(...ids)
  return ids
}

const inscribirVarios = async (claseId: string, usuarioIds: readonly string[]): Promise<void> => {
  await obtenerDb().inscripcion.createMany({
    data: usuarioIds.map((usuarioId) => ({ claseId, usuarioId, origen: "manual" as const })),
  })
}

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

// La respuesta solo lleva la url firmada; ni la url ni el cuerpo llevan el cupo como dato (el nombre
// de una persona puede contener la palabra, así que se miran las llaves y los parámetros).
const sinElCupo = (respuesta: LightMyRequestResponse): void => {
  const cuerpo = respuesta.json<{ url: string }>()
  expect(Object.keys(cuerpo)).toEqual(["url"])
  const parametros = [...new URL(cuerpo.url).searchParams.keys()]
  expect(parametros.filter((nombre) => /cupo|maxParticipants/iu.test(nombre))).toEqual([])
}

// Una clase con su maestra, 3 alumnos activos, 1 dado de baja y 1 restringido (grupo 4).
const claseConGrupoDeCuatro = async () => {
  const maestra = await crearUsuarioDePrueba(idsUsuarios, {
    rol: "maestro",
    nombre: "Maestra Cupo",
  })
  const clase = await crearClaseDePrueba(idsClases, { maestroId: maestra.id })
  const [alumno, ...otros] = await cuentasDePrueba(3)
  if (alumno === undefined) throw new Error("Precondición: los alumnos")
  const [baja] = await cuentasDePrueba(1, { activo: false })
  const [restringido] = await cuentasDePrueba(1, { accesoRestringido: true })
  if (baja === undefined || restringido === undefined) throw new Error("Precondición: las cuentas")
  await inscribirVarios(clase.id, [alumno, ...otros, baja, restringido])
  const sesion = await crearSesionDePrueba({ claseId: clase.id, creadoPor: maestra.id })
  return {
    claseId: clase.id,
    sesion,
    tokenMaestra: await firmarTokenDePrueba({ usuarioId: maestra.id }),
    tokenAlumno: await firmarTokenDePrueba({ usuarioId: alumno }),
  }
}

describe("VIVO-1D2A-02: el cupo de una clase en vivo", () => {
  it("VIVO-1D2A-02: con 3 alumnos activos, 1 dado de baja y 1 restringido, el maestro abre el aula con cupo 7 (el grupo de 4 más 3 lugares; DH-60 a); con 5 o 6 asistentes dentro un alumno entra; con 7, 409 SALA_LLENA con el texto de la clase", async () => {
    const d = obtenerDoble()
    reiniciar(d)
    const c = await claseConGrupoDeCuatro()
    const abrir = await pedir({
      method: "POST",
      url: urlEntrada(c.claseId, c.sesion.id),
      token: c.tokenMaestra,
    })
    expect(abrir.statusCode, abrir.body).toBe(200)
    sinElCupo(abrir)
    expect(aperturas(d).map((l) => l.datos)).toEqual([
      { meetingId: c.sesion.meetingId, nombre: "Clase en vivo de prueba", cupo: 7 },
    ])

    for (const [asistentes, esperado] of [
      [5, 200],
      [6, 200],
      [7, 409],
    ] as const) {
      conAsistentes(d, c.sesion.meetingId, asistentes)
      const respuesta = await pedir({
        method: "POST",
        url: urlEntrada(c.claseId, c.sesion.id),
        token: c.tokenAlumno,
      })
      expect(respuesta.statusCode, `${String(asistentes)} asistentes: ${respuesta.body}`).toBe(
        esperado,
      )
      if (esperado === 409) {
        expect(codigoDe(respuesta)).toBe("SALA_LLENA")
        expect(mensajeDe(respuesta)).toBe("La clase en vivo está llena. Avisa a tu maestro.")
      } else {
        sinElCupo(respuesta)
      }
    }
    expect(aperturas(d)).toHaveLength(1)
  })

  it("VIVO-1D2A-02: con un grupo de 60 y el tope de 50, el cupo es 50", async () => {
    const d = obtenerDoble()
    reiniciar(d)
    const maestra = await crearUsuarioDePrueba(idsUsuarios, { rol: "maestro" })
    const clase = await crearClaseDePrueba(idsClases, { maestroId: maestra.id })
    await inscribirVarios(clase.id, await cuentasDePrueba(60))
    const sesion = await crearSesionDePrueba({ claseId: clase.id, creadoPor: maestra.id })
    const abrir = await pedir({
      method: "POST",
      url: urlEntrada(clase.id, sesion.id),
      token: await firmarTokenDePrueba({ usuarioId: maestra.id }),
    })
    expect(abrir.statusCode, abrir.body).toBe(200)
    expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([CUPO_DE_PRUEBA])
  })
})

describe("VIVO-1D2A-03: el cupo de una sala", () => {
  it("VIVO-1D2A-03: cuenta una vez a la invitada directa que es alumna de una clase invitada, a los maestros de la clase invitada y no a los alumnos de una clase invitada archivada ni a las cuentas dadas de baja; el doble recibe ese cupo (el grupo de 3 más 3 lugares; DH-60 a) y la entrada del invitado decide con él", async () => {
    const d = obtenerDoble()
    reiniciar(d)
    const adminId = await idDelAdmin()
    const maestra = await crearUsuarioDePrueba(idsUsuarios, {
      rol: "maestro",
      nombre: "Maestra Sala Cupo",
    })
    const clase = await crearClaseDePrueba(idsClases, { maestroId: maestra.id })
    const [directa, otra] = await cuentasDePrueba(2)
    const [baja, bajaDirecta] = await cuentasDePrueba(2, { activo: false })
    if (
      directa === undefined ||
      otra === undefined ||
      baja === undefined ||
      bajaDirecta === undefined
    )
      throw new Error("Precondición: las cuentas")
    await inscribirVarios(clase.id, [directa, otra, baja])
    const maestroArchivada = await crearUsuarioDePrueba(idsUsuarios, { rol: "maestro" })
    const archivada = await crearClaseDePrueba(idsClases, { maestroId: maestroArchivada.id })
    await inscribirVarios(archivada.id, await cuentasDePrueba(3))
    await obtenerDb().clase.update({
      where: { id: archivada.id },
      data: { activa: false, archivadaEn: new Date() },
      select: { id: true },
    })
    // N-58: la administración invitada la vigila N58-02, sin confirmar.
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      titulo: "Sala con cupo",
      claseIds: [clase.id, archivada.id],
      usuarioIds: [directa, bajaDirecta],
    })
    // El grupo: la directa (una vez), la otra alumna y la maestra de la clase invitada.
    const total = await obtenerDb().$queryRaw<{ total: number }[]>(
      sentenciaParaContarGrupoDeLaSala(sala.id),
    )
    expect(total).toEqual([{ total: 3 }])

    const abrir = await pedir({
      method: "POST",
      url: urlEntradaSala(sala.id),
      token: await tokenDelAdminDePrueba(),
    })
    expect(abrir.statusCode, abrir.body).toBe(200)
    sinElCupo(abrir)
    expect(aperturas(d).map((l) => l.datos)).toEqual([
      { meetingId: sala.meetingId, nombre: "Sala con cupo", cupo: 6 },
    ])

    const tokenDirecta = await firmarTokenDePrueba({ usuarioId: directa })
    for (const [asistentes, esperado] of [
      [5, 200],
      [6, 409],
    ] as const) {
      conAsistentes(d, sala.meetingId, asistentes)
      const respuesta = await pedir({
        method: "POST",
        url: urlEntradaSala(sala.id),
        token: tokenDirecta,
      })
      expect(respuesta.statusCode, `${String(asistentes)} asistentes: ${respuesta.body}`).toBe(
        esperado,
      )
      if (esperado === 409) {
        expect(codigoDe(respuesta)).toBe("SALA_LLENA")
        expect(mensajeDe(respuesta)).toBe("La sala está llena. Avisa a administración.")
      }
    }
  })
})

describe("VIVO-1D2A-04: el conteo se hace en cada entrada", () => {
  it("VIVO-1D2A-04: un alumno que se inscribe después de abrir el aula cuenta en la decisión de su entrada, y abrirSala no se vuelve a llamar por él", async () => {
    const d = obtenerDoble()
    reiniciar(d)
    const maestra = await crearUsuarioDePrueba(idsUsuarios, { rol: "maestro" })
    const clase = await crearClaseDePrueba(idsClases, { maestroId: maestra.id })
    const [primero] = await cuentasDePrueba(1)
    if (primero === undefined) throw new Error("Precondición: el primer alumno")
    await inscribirDePrueba(clase.id, primero)
    const sesion = await crearSesionDePrueba({ claseId: clase.id, creadoPor: maestra.id })
    const abrir = await pedir({
      method: "POST",
      url: urlEntrada(clase.id, sesion.id),
      token: await firmarTokenDePrueba({ usuarioId: maestra.id }),
    })
    expect(abrir.statusCode, abrir.body).toBe(200)
    expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([4])

    // Cuatro asistentes dentro: con el grupo de la apertura (1, cupo 4), el aula estaría llena.
    conAsistentes(d, sesion.meetingId, 4)
    const [nuevo] = await cuentasDePrueba(1)
    if (nuevo === undefined) throw new Error("Precondición: el alumno nuevo")
    await inscribirDePrueba(clase.id, nuevo)
    const respuesta = await pedir({
      method: "POST",
      url: urlEntrada(clase.id, sesion.id),
      token: await firmarTokenDePrueba({ usuarioId: nuevo }),
    })
    expect(respuesta.statusCode, respuesta.body).toBe(200)
    expect(aperturas(d)).toHaveLength(1)
  })
})

describe("VIVO-1D2A-14: la reentrada de un alumno del grupo (T-53, DH-60 a)", () => {
  it("VIVO-1D2A-14: en una clase de un alumno, con él ya contado dentro, vuelve a pedir la entrada y recibe su enlace; con 4 asistentes contados (él con cuatro sesiones), la siguiente petición recibe 409 SALA_LLENA; el doble recibió cupo 4 al abrir", async () => {
    const d = obtenerDoble()
    reiniciar(d)
    const maestra = await crearUsuarioDePrueba(idsUsuarios, { rol: "maestro" })
    const clase = await crearClaseDePrueba(idsClases, { maestroId: maestra.id })
    const [unico] = await cuentasDePrueba(1)
    if (unico === undefined) throw new Error("Precondición: el alumno")
    await inscribirDePrueba(clase.id, unico)
    const sesion = await crearSesionDePrueba({ claseId: clase.id, creadoPor: maestra.id })
    const abrir = await pedir({
      method: "POST",
      url: urlEntrada(clase.id, sesion.id),
      token: await firmarTokenDePrueba({ usuarioId: maestra.id }),
    })
    expect(abrir.statusCode, abrir.body).toBe(200)
    expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([4])

    const tokenUnico = await firmarTokenDePrueba({ usuarioId: unico })
    const entrar = () =>
      pedir({ method: "POST", url: urlEntrada(clase.id, sesion.id), token: tokenUnico })
    // Él ya está contado dentro (su conexión anterior): recarga y entra.
    conAsistentes(d, sesion.meetingId, 1)
    const reentrada = await entrar()
    expect(reentrada.statusCode, reentrada.body).toBe(200)
    sinElCupo(reentrada)
    // El borde del margen: con cuatro sesiones suyas contadas, la siguiente ya no entra.
    conAsistentes(d, sesion.meetingId, 4)
    const llena = await entrar()
    expect(llena.statusCode, llena.body).toBe(409)
    expect(codigoDe(llena)).toBe("SALA_LLENA")
    expect(mensajeDe(llena)).toBe("La clase en vivo está llena. Avisa a tu maestro.")
    expect(aperturas(d)).toHaveLength(1)
  })
})

describe("VIVO-1D2A-05: el acceso a datos del grupo de una sala", () => {
  // §E-01d2.P (PARADA del programador del 2026-12-02): la versión anterior de este caso exigía el
  // índice invitaciones_de_sala_sesion_id_idx, que es una elección del planificador (los dos índices
  // únicos parciales también empiezan por sesion_id y PostgreSQL los prefiere). Ahora se comprueba la
  // propiedad de la sentencia y del esquema (regla 4) con fallasDelPlan, que no depende de las
  // estadísticas, del orden ni del método de unión o de acceso, y dos controles demuestran que sigue
  // distinguiendo una sentencia mal escrita (sesion_id::text y la unión de inscripciones con ::text).
  it("VIVO-1D2A-05: con enable_seqscan apagado, la sentencia de contarGrupoDeLaSala lee invitaciones_de_sala por un índice que empieza por sesion_id y une clases, inscripciones, maestros_de_clase y usuarios por su llave sin conversión, sin Seq Scan y con cualquier método de unión; la forma con sesion_id::text y la unión de inscripciones con ::text no pasan la misma comprobación", async () => {
    const adminId = await idDelAdmin()
    const maestra = await crearUsuarioDePrueba(idsUsuarios, { rol: "maestro" })
    const clase = await crearClaseDePrueba(idsClases, { maestroId: maestra.id })
    const [alumno] = await cuentasDePrueba(1)
    if (alumno === undefined) throw new Error("Precondición: el alumno")
    await inscribirDePrueba(clase.id, alumno)
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: adminId,
      claseIds: [clase.id],
      usuarioIds: [alumno],
    })

    const REVERTIR = new Error("revertir la transacción de VIVO-1D2A-05")
    let plan: unknown
    let planA: unknown
    let planB: unknown
    let indices: { tablename: string; indexname: string; indexdef: string }[] = []
    await obtenerDb()
      .$transaction(
        async (tx) => {
          await tx.$executeRaw`SET LOCAL enable_seqscan = off`
          indices = await tx.$queryRaw<
            { tablename: string; indexname: string; indexdef: string }[]
          >`
            SELECT tablename, indexname, indexdef FROM pg_indexes
            WHERE schemaname = 'public'
              AND tablename IN ('invitaciones_de_sala', 'clases', 'inscripciones', 'maestros_de_clase', 'usuarios')`
          plan =
            await tx.$queryRaw`EXPLAIN (FORMAT JSON) ${sentenciaParaContarGrupoDeLaSala(sala.id)}`
          // Los controles (§E-01d2.P): la sentencia de §E-01d2.1 con un solo cambio cada una, escrita
          // literal en SQL etiquetado (el cliente generado de Prisma no se importa fuera de
          // adapters/db). A: sesion_id comparado como texto. B: la unión de inscripciones con ::text.
          planA = await tx.$queryRaw`EXPLAIN (FORMAT JSON)
      SELECT count(*)::int AS total
      FROM (
        SELECT v.usuario_id AS id FROM invitaciones_de_sala v
        WHERE v.sesion_id::text = ${sala.id} AND v.usuario_id IS NOT NULL
        UNION
        SELECT i.usuario_id FROM invitaciones_de_sala v
        JOIN clases c ON c.id = v.clase_id AND c.archivada_en IS NULL
        JOIN inscripciones i ON i.clase_id = v.clase_id
        WHERE v.sesion_id::text = ${sala.id}
        UNION
        SELECT m.maestro_id FROM invitaciones_de_sala v
        JOIN clases c ON c.id = v.clase_id AND c.archivada_en IS NULL
        JOIN maestros_de_clase m ON m.clase_id = v.clase_id
        WHERE v.sesion_id::text = ${sala.id}
      ) g
      JOIN usuarios u ON u.id = g.id
      WHERE u.activo AND u.rol <> 'admin'`
          planB = await tx.$queryRaw`EXPLAIN (FORMAT JSON)
      SELECT count(*)::int AS total
      FROM (
        SELECT v.usuario_id AS id FROM invitaciones_de_sala v
        WHERE v.sesion_id = ${sala.id}::uuid AND v.usuario_id IS NOT NULL
        UNION
        SELECT i.usuario_id FROM invitaciones_de_sala v
        JOIN clases c ON c.id = v.clase_id AND c.archivada_en IS NULL
        JOIN inscripciones i ON i.clase_id::text = v.clase_id::text
        WHERE v.sesion_id = ${sala.id}::uuid
        UNION
        SELECT m.maestro_id FROM invitaciones_de_sala v
        JOIN clases c ON c.id = v.clase_id AND c.archivada_en IS NULL
        JOIN maestros_de_clase m ON m.clase_id = v.clase_id
        WHERE v.sesion_id = ${sala.id}::uuid
      ) g
      JOIN usuarios u ON u.id = g.id
      WHERE u.activo AND u.rol <> 'admin'`
          throw REVERTIR
        },
        { timeout: 15_000, maxWait: 15_000 },
      )
      .catch((error: unknown) => {
        if (error !== REVERTIR) throw error
      })

    type Nodo = Record<string, unknown>
    // Las seis reglas de §E-01d2.P, punto 3. Devuelve el nombre de cada falla.
    const fallasDelPlan = (
      arbol: unknown,
      catalogo: readonly { tablename: string; indexdef: string; indexname: string }[],
    ): string[] => {
      const escapar = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")
      const texto = (valor: unknown): string | null => (typeof valor === "string" ? valor : null)
      const nodosBajo = (raiz: unknown): Nodo[] => {
        const encontrados: Nodo[] = []
        const bajar = (valor: unknown): void => {
          if (Array.isArray(valor)) {
            for (const hijo of valor) bajar(hijo)
            return
          }
          if (valor === null || typeof valor !== "object") return
          const registro = valor as Nodo
          if ("Node Type" in registro) encontrados.push(registro)
          for (const v of Object.values(registro)) bajar(v)
        }
        bajar(raiz)
        return encontrados
      }
      const nodos = nodosBajo(arbol)
      const bitmapsDe = (nodo: Nodo): Nodo[] =>
        nodosBajo(nodo.Plans).filter((hijo) => hijo["Node Type"] === "Bitmap Index Scan")
      const propias = (nodo: Nodo): string[] => [
        ...["Index Cond", "Recheck Cond", "Filter"].flatMap((llave) => {
          const condicion = texto(nodo[llave])
          return condicion === null ? [] : [condicion]
        }),
        ...bitmapsDe(nodo).flatMap((hijo) => {
          const condicion = texto(hijo["Index Cond"])
          return condicion === null ? [] : [condicion]
        }),
      ]
      const deUnion = nodos.flatMap((nodo) =>
        ["Join Filter", "Hash Cond", "Merge Cond"].flatMap((llave) => {
          const condicion = texto(nodo[llave])
          return condicion === null ? [] : [condicion]
        }),
      )
      const unionPara = (nodo: Nodo): string[] => [
        ...deUnion,
        ...nodos.filter((otro) => otro !== nodo).flatMap(propias),
      ]
      const deTabla = (tabla: string) => nodos.filter((n) => n["Relation Name"] === tabla)
      const POR_INDICE = new Set(["Index Scan", "Index Only Scan", "Bitmap Heap Scan"])
      const UNIDAS = [
        ["clases", "id"],
        ["inscripciones", "clase_id"],
        ["maestros_de_clase", "clase_id"],
        ["usuarios", "id"],
      ] as const
      const empiezaPor = (columna: string) => new RegExp(`USING btree \\(${columna}[,)]`, "u")
      const fallas = new Set<string>()

      // 1 · índices del esquema
      for (const [tabla, columna] of [["invitaciones_de_sala", "sesion_id"], ...UNIDAS] as const) {
        if (!catalogo.some((i) => i.tablename === tabla && empiezaPor(columna).test(i.indexdef))) {
          fallas.add(`índices: ${tabla}.${columna}`)
        }
      }
      // 2 · secuencial
      if (nodos.some((n) => n["Node Type"] === "Seq Scan")) fallas.add("secuencial")

      // 3 · invitaciones_de_sala por un índice que empieza por sesion_id, con su condición
      const indicesPorSesion = new Set(
        catalogo
          .filter(
            (i) =>
              i.tablename === "invitaciones_de_sala" && empiezaPor("sesion_id").test(i.indexdef),
          )
          .map((i) => i.indexname),
      )
      const aliasDeClases = deTabla("clases").map((n) => escapar(String(n.Alias)))
      const unionConClases =
        aliasDeClases.length === 0
          ? null
          : new RegExp(
              `\\(clase_id = (?:${aliasDeClases.join("|")})\\.id\\)|\\((?:${aliasDeClases.join("|")})\\.id = clase_id\\)`,
              "u",
            )
      const invitaciones = deTabla("invitaciones_de_sala")
      if (invitaciones.length === 0) fallas.add("invitaciones_de_sala sin sesion_id")
      for (const nodo of invitaciones) {
        const tipo = nodo["Node Type"]
        const conSesion = (indice: unknown, condicion: unknown) =>
          indicesPorSesion.has(String(indice)) && (texto(condicion) ?? "").includes("(sesion_id = ")
        const porSesion =
          ((tipo === "Index Scan" || tipo === "Index Only Scan") &&
            conSesion(nodo["Index Name"], nodo["Index Cond"])) ||
          (tipo === "Bitmap Heap Scan" &&
            bitmapsDe(nodo).some((hijo) => conSesion(hijo["Index Name"], hijo["Index Cond"])))
        // Forma 8: la tabla por un índice de la clase, y la sala filtrada en la misma lectura.
        const condicionesDeIndice = [
          texto(nodo["Index Cond"]),
          ...bitmapsDe(nodo).map((hijo) => texto(hijo["Index Cond"])),
        ].filter((c): c is string => c !== null)
        const porClase =
          POR_INDICE.has(String(tipo)) &&
          unionConClases !== null &&
          condicionesDeIndice.some((c) => unionConClases.test(c)) &&
          [texto(nodo.Filter), texto(nodo["Recheck Cond"])].some((c) =>
            (c ?? "").includes("(sesion_id = "),
          )
        if (!porSesion && !porClase) fallas.add("invitaciones_de_sala sin sesion_id")
      }

      const conversionPropia = (columna: string) =>
        new RegExp(`\\(${columna}\\)::|\\b\\w+\\(${columna}\\)`, "u")
      const conversionDeUnion = (alias: string, columna: string) =>
        new RegExp(
          `\\((?<![\\w.])${escapar(alias)}\\.${columna}\\)::|\\b\\w+\\((?<![\\w.])${escapar(alias)}\\.${columna}\\)`,
          "u",
        )
      const comparaPropia = (columna: string, c: string) =>
        c.includes(`(${columna} = `) || c.includes(`= ${columna})`)
      const comparaDeUnion = (alias: string, columna: string, c: string) =>
        new RegExp(
          `\\((?<![\\w.])${escapar(alias)}\\.${columna} = |= (?<![\\w.])${escapar(alias)}\\.${columna}\\)`,
          "u",
        ).test(c)

      // 5 · conversión de sesion_id en invitaciones_de_sala
      for (const nodo of invitaciones) {
        const alias = String(nodo.Alias)
        if (
          propias(nodo).some((c) => conversionPropia("sesion_id").test(c)) ||
          unionPara(nodo).some((c) => conversionDeUnion(alias, "sesion_id").test(c))
        ) {
          fallas.add("invitaciones_de_sala conversión")
        }
      }

      for (const [tabla, columna] of UNIDAS) {
        const deEsta = deTabla(tabla)
        // 4 · por índice
        if (deEsta.length === 0 || deEsta.some((n) => !POR_INDICE.has(String(n["Node Type"])))) {
          fallas.add(`${tabla} sin índice`)
        }
        for (const nodo of deEsta) {
          const alias = String(nodo.Alias)
          const suyas = propias(nodo)
          const union = unionPara(nodo)
          // 5 · conversión
          if (
            suyas.some((c) => conversionPropia(columna).test(c)) ||
            union.some((c) => conversionDeUnion(alias, columna).test(c))
          ) {
            fallas.add(`${tabla} conversión`)
          }
          // 6 · la unión por la llave
          if (
            !suyas.some((c) => comparaPropia(columna, c)) &&
            !union.some((c) => comparaDeUnion(alias, columna, c))
          ) {
            fallas.add(`${tabla} sin la unión por la llave`)
          }
        }
      }
      return [...fallas]
    }

    expect(indices.length, "Precondición: los índices del esquema").toBeGreaterThan(0)
    expect(fallasDelPlan(plan, indices), `plan elegido: ${JSON.stringify(plan)}`).toEqual([])
    expect(
      fallasDelPlan(planA, indices),
      `plan del control A (sesion_id::text): ${JSON.stringify(planA)}`,
    ).toContain("invitaciones_de_sala sin sesion_id")
    expect(
      fallasDelPlan(planB, indices),
      `plan del control B (inscripciones con ::text): ${JSON.stringify(planB)}`,
    ).toContain("inscripciones conversión")
  })
})

describe("VIVO-1D2A-08: la URL de salida en la apertura", () => {
  it("VIVO-1D2A-08: con la URL configurada, la entrada de un moderador la pasa a abrirSala en una clase y en una sala; sin configurarla, no la pasa", async () => {
    const destino = appConSalida
    if (destino === undefined) throw new Error("La app con la URL de salida no se construyó")
    reiniciar(dobleConSalida)
    const d = obtenerDoble()
    reiniciar(d)
    const esperada = `${URL_PUBLICA_DE_PRUEBA}/inicio`
    const c = await claseConGrupoDeCuatro()
    const sala = await crearSalaDePrueba(idsSalas, {
      creadoPor: await idDelAdmin(),
      titulo: "Sala con salida",
      claseIds: [c.claseId],
    })

    for (const url of [urlEntrada(c.claseId, c.sesion.id), urlEntradaSala(sala.id)]) {
      const token = url.includes("/salas/") ? await tokenDelAdminDePrueba() : c.tokenMaestra
      const conSalida = await pedir({ method: "POST", url, token }, destino)
      expect(conSalida.statusCode, conSalida.body).toBe(200)
      const sinSalida = await pedir({ method: "POST", url, token })
      expect(sinSalida.statusCode, sinSalida.body).toBe(200)
    }
    expect(aperturas(dobleConSalida).map((l) => l.datos.urlDeSalida)).toEqual([esperada, esperada])
    expect(aperturas(d)).toHaveLength(2)
    for (const apertura of aperturas(d)) expect("urlDeSalida" in apertura.datos).toBe(false)
  })
})

describe("N58: la sala que invita a la administración nunca se confirma", () => {
  it("N58-02: con la administración invitada en una sala que se revierte, el grupo no la cuenta; otra conexión no ve la sala mientras vive y no queda nada al terminar", async () => {
    const adminId = await idDelAdmin()
    const [alumno] = await cuentasDePrueba(1)
    if (alumno === undefined) throw new Error("Precondición: el alumno")
    const dentro = await conSalaQueSeRevierte(
      { creadoPor: adminId, titulo: `N58-02 ${randomUUID()}`, usuarioIds: [alumno, adminId] },
      async (tx, sala) => ({
        sesionId: sala.id,
        adminInvitado: await tx.invitacionDeSala.count({
          where: { sesionId: sala.id, usuarioId: adminId },
        }),
        grupo: await contarGrupoDeLaSala(sala.id, tx),
        vistaDeOtraConexion: await obtenerDb().sesionEnVivo.count({ where: { id: sala.id } }),
      }),
    )
    expect(dentro.adminInvitado, "el dato existe dentro de la transacción").toBe(1)
    expect(dentro.grupo, "el grupo no cuenta a la administración").toBe(1)
    expect(dentro.vistaDeOtraConexion, "otra conexión no ve la sala").toBe(0)
    expect(await obtenerDb().sesionEnVivo.count({ where: { id: dentro.sesionId } })).toBe(0)
    expect(await obtenerDb().invitacionDeSala.count({ where: { sesionId: dentro.sesionId } })).toBe(
      0,
    )
  })

  it("N58-03: crearSalaDePrueba rechaza a la administración en usuarioIds sin escribir ni registrar", async () => {
    const adminId = await idDelAdmin()
    const [alumno] = await cuentasDePrueba(1)
    if (alumno === undefined) throw new Error("Precondición: el alumno")
    const titulo = `N58-03 ${randomUUID()}`
    const registradas = idsSalas.length
    await expect(
      crearSalaDePrueba(idsSalas, { creadoPor: adminId, titulo, usuarioIds: [alumno, adminId] }),
    ).rejects.toThrow(/N-58/)
    expect(await obtenerDb().sesionEnVivo.count({ where: { titulo } })).toBe(0)
    expect(idsSalas.length).toBe(registradas)
  })

  it("N58-04: conSalaQueSeRevierte propaga un error de leer que no es el suyo y no deja la sala", async () => {
    const adminId = await idDelAdmin()
    const titulo = `N58-04 ${randomUUID()}`
    await expect(
      conSalaQueSeRevierte({ creadoPor: adminId, titulo }, () => Promise.reject(new Error("otro"))),
    ).rejects.toThrow("otro")
    expect(await obtenerDb().sesionEnVivo.count({ where: { titulo } })).toBe(0)
  })
})
