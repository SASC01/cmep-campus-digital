import { randomUUID } from "node:crypto"

import {
  editarSesionSchema,
  editarSiguientesSchema,
  entradaAlAulaSchema,
  listaDeSesionesConsultaSchema,
  listaDeSesionesRespuestaSchema,
  programarSerieSchema,
  programarSesionSchema,
  serieProgramadaRespuestaSchema,
  sesionEnVivoIdParamSchema,
  sesionEnVivoRespuestaSchema,
  siguientesCanceladasRespuestaSchema,
  siguientesEditadasRespuestaSchema,
} from "@campus/shared"
import type { FastifyPluginAsync } from "fastify"

import {
  cancelarSesion,
  cancelarSiguientes,
  contarGrupoDeLaClase,
  editarSesion,
  editarSiguientes,
  leerSesionParaEntrar,
  listarSesiones,
  marcarSesionAbierta,
  programarSerie,
  programarSesion,
  type AvisoDeSesion,
} from "../../adapters/db/index.js"
import {
  cancelar,
  cancelarVarios,
  encolar,
  encolarVarios,
  type TrabajoParaEncolarEnLote,
} from "../../adapters/queue/index.js"
import {
  conUrlDeSalida,
  cupoDeLaSesion,
  decidirEntradaDeAsistente,
  exigirSesionAbierta,
  nombreEnElAula,
  rolEnElAula,
} from "../../core/envivo/entrada.js"
import type { ProveedorDeAula } from "../../core/envivo/proveedor.js"
import { errorSesionNoEncontrada, vistaDeSesion } from "../../core/envivo/sesiones.js"
import { COLA_CLASE_POR_COMENZAR, type DatosClasePorComenzar } from "../../core/eventos/envivo.js"
import { claseDe, perfilDe, protegido } from "../../middleware/index.js"
import { validarCuerpo, validarParametros } from "../validacion.js"

// Los trabajos CLASE_POR_COMENZAR de los avisos de una serie, para un solo encolarVarios.
const trabajosDeLosAvisos = (avisos: readonly AvisoDeSesion[]): TrabajoParaEncolarEnLote[] =>
  avisos.map((aviso) => {
    const datos: DatosClasePorComenzar = { sesionEnVivoId: aviso.sesionEnVivoId }
    return { id: aviso.trabajoId, datos, inicio: aviso.inicio }
  })

export interface OpcionesDeEnVivo {
  proveedor: ProveedorDeAula
  // El tope del cupo (ENVIVO_CUPO_POR_SALA). Desde ENVIVO-01d2a (DH-30 a) el cupo de cada aula es el
  // tamaño de su grupo con este tope (cupoDeLaSesion); el margen de los moderadores lo suma el
  // adaptador.
  cupoPorSala: number
  // ENVIVO-01d2a (DH-58 a): a dónde vuelve quien sale del aula (el /inicio del frontend). Opcional:
  // sin ella, abrirSala no la recibe y el proveedor deja a la persona en su página.
  urlDeSalida?: string | null
}

// Rutas 1 a 5 de ENVIVO-01b (§D-3). Ningún handler verifica rol, propiedad ni inscripción a mano: todo
// pasa por protegido() y por claseDe(request) (sexto paso); quién modera lo decide core/ con la
// relación que dejó el sexto paso. CLASE_POR_COMENZAR se encola y se cancela en la misma transacción
// que la sesión: este handler solo pasa `sql` a encolar o cancelar. La entrada no encola nada.
export const sesionesEnVivoHandler: FastifyPluginAsync<OpcionesDeEnVivo> = async (
  app,
  { proveedor, cupoPorSala, urlDeSalida },
) => {
  app.get(
    "/clases/:claseId/sesiones-en-vivo",
    protegido({
      roles: ["estudiante", "maestro", "admin"],
      pertenencia: "inscripcion",
      enClaseArchivada: "lectura",
    }),
    async (request, reply) => {
      const { id: claseId, relacion } = claseDe(request)
      const consulta = validarParametros(listaDeSesionesConsultaSchema, request.query)
      const lista = await listarSesiones({
        claseId,
        momento: consulta.momento,
        cursor: consulta.cursor,
        cursorInicio: consulta.cursorInicio,
        limite: consulta.limite,
        ahora: new Date(),
      })
      return reply.send(
        listaDeSesionesRespuestaSchema.parse({
          sesiones: lista.sesiones.map((sesion) => vistaDeSesion(sesion, relacion)),
          siguienteCursor: lista.siguienteCursor,
          siguienteCursorInicio: lista.siguienteCursorInicio?.toISOString() ?? null,
        }),
      )
    },
  )

  app.post(
    "/clases/:claseId/sesiones-en-vivo",
    protegido({ roles: ["maestro", "admin"], pertenencia: "propiedad" }),
    async (request, reply) => {
      const { id: claseId, relacion } = claseDe(request)
      const datos = validarCuerpo(programarSesionSchema, request.body)
      // Los ids nacen aquí: el de la sesión y el del trabajo CLASE_POR_COMENZAR.
      const id = randomUUID()
      const sesion = await programarSesion(
        {
          id,
          claseId,
          creadoPor: perfilDe(request).id,
          trabajoId: randomUUID(),
          ahora: new Date(),
          titulo: datos.titulo,
          inicio: datos.inicio === null ? null : new Date(datos.inicio),
          duracionMinutos: datos.duracionMinutos,
        },
        async (sql, aviso) => {
          const datosDelAviso: DatosClasePorComenzar = { sesionEnVivoId: aviso.sesionEnVivoId }
          await encolar(COLA_CLASE_POR_COMENZAR, datosDelAviso, {
            id: aviso.trabajoId,
            sql,
            inicio: aviso.inicio,
          })
        },
      )
      return reply
        .status(201)
        .send(sesionEnVivoRespuestaSchema.parse({ sesion: vistaDeSesion(sesion, relacion) }))
    },
  )

  app.put(
    "/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId",
    protegido({ roles: ["maestro", "admin"], pertenencia: "propiedad" }),
    async (request, reply) => {
      const { id: claseId, relacion } = claseDe(request)
      const { sesionEnVivoId } = validarParametros(sesionEnVivoIdParamSchema, request.params)
      const datos = validarCuerpo(editarSesionSchema, request.body)
      const sesion = await editarSesion(
        {
          claseId,
          sesionEnVivoId,
          idTrabajoNuevo: randomUUID(),
          ahora: new Date(),
          titulo: datos.titulo,
          inicio: new Date(datos.inicio),
          duracionMinutos: datos.duracionMinutos,
          version: datos.version,
        },
        async (sql, plan) => {
          if (plan.cancelar !== null)
            await cancelar(COLA_CLASE_POR_COMENZAR, plan.cancelar, { sql })
          if (plan.programar === null) return
          const datosDelAviso: DatosClasePorComenzar = { sesionEnVivoId }
          // Siempre un id nuevo: pg-boss ignora un send con un id que ya usó.
          await encolar(COLA_CLASE_POR_COMENZAR, datosDelAviso, {
            id: plan.programar.trabajoId,
            sql,
            inicio: plan.programar.inicio,
          })
        },
      )
      return reply.send(
        sesionEnVivoRespuestaSchema.parse({ sesion: vistaDeSesion(sesion, relacion) }),
      )
    },
  )

  app.delete(
    "/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId",
    protegido({ roles: ["maestro", "admin"], pertenencia: "propiedad" }),
    async (request, reply) => {
      const { id: claseId } = claseDe(request)
      const { sesionEnVivoId } = validarParametros(sesionEnVivoIdParamSchema, request.params)
      await cancelarSesion({ claseId, sesionEnVivoId }, async (sql, trabajoId) => {
        if (trabajoId !== null) await cancelar(COLA_CLASE_POR_COMENZAR, trabajoId, { sql })
      })
      return reply.status(204).send()
    },
  )

  // ENVIVO-01ja (§E10.4 y §E10.6, rutas 22 a 24; DH-67 (b)). Las series: la misma cadena que las rutas
  // 2 a 4 (la clase archivada, cerrada por omisión). Los avisos se encolan y se cancelan con un solo
  // encolarVarios y un solo cancelarVarios por operación, en la misma transacción que las sesiones. La
  // zona solo llega al programar; cambiar y cancelar usan la guardada en la serie.
  app.post(
    "/clases/:claseId/series-en-vivo",
    protegido({ roles: ["maestro", "admin"], pertenencia: "propiedad" }),
    async (request, reply) => {
      const { id: claseId } = claseDe(request)
      const datos = validarCuerpo(programarSerieSchema, request.body)
      const resultado = await programarSerie(
        {
          ...datos,
          serieId: randomUUID(),
          claseId,
          creadoPor: perfilDe(request).id,
          nuevoId: randomUUID,
          ahora: new Date(),
        },
        async (sql, avisos) => {
          await encolarVarios(COLA_CLASE_POR_COMENZAR, trabajosDeLosAvisos(avisos), { sql })
        },
      )
      return reply.status(201).send(serieProgramadaRespuestaSchema.parse(resultado))
    },
  )

  app.put(
    "/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId/siguientes",
    protegido({ roles: ["maestro", "admin"], pertenencia: "propiedad" }),
    async (request, reply) => {
      const { id: claseId } = claseDe(request)
      const { sesionEnVivoId } = validarParametros(sesionEnVivoIdParamSchema, request.params)
      const datos = validarCuerpo(editarSiguientesSchema, request.body)
      const resultado = await editarSiguientes(
        {
          ...datos,
          claseId,
          sesionEnVivoId,
          creadoPor: perfilDe(request).id,
          nuevoId: randomUUID,
          ahora: new Date(),
        },
        async (sql, plan) => {
          await cancelarVarios(COLA_CLASE_POR_COMENZAR, plan.cancelar, { sql })
          if (plan.programar.length === 0) return
          await encolarVarios(COLA_CLASE_POR_COMENZAR, trabajosDeLosAvisos(plan.programar), { sql })
        },
      )
      return reply.send(siguientesEditadasRespuestaSchema.parse(resultado))
    },
  )

  app.delete(
    "/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId/siguientes",
    protegido({ roles: ["maestro", "admin"], pertenencia: "propiedad" }),
    async (request, reply) => {
      const { id: claseId } = claseDe(request)
      const { sesionEnVivoId } = validarParametros(sesionEnVivoIdParamSchema, request.params)
      const resultado = await cancelarSiguientes(
        { claseId, sesionEnVivoId, ahora: new Date() },
        async (sql, trabajoIds) => {
          await cancelarVarios(COLA_CLASE_POR_COMENZAR, trabajoIds, { sql })
        },
      )
      return reply.send(siguientesCanceladasRespuestaSchema.parse(resultado))
    },
  )

  // La entrada (§D-0, §D-6, §E3.1): se firma por persona y por petición, con el nombre y el id del
  // servidor, nunca del cuerpo. El moderador abre el aula (create idempotente) y después marca
  // abierta_en; si la sesión se canceló mientras se abría, 404 sin firmar (N-09). El asistente entra
  // solo si un moderador la abrió y el aula existe en el proveedor, con lugar (DH-04).
  app.post(
    "/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId/entrada",
    protegido({ roles: ["estudiante", "maestro", "admin"], pertenencia: "inscripcion" }),
    async (request, reply) => {
      const { id: claseId, relacion } = claseDe(request)
      const { sesionEnVivoId } = validarParametros(sesionEnVivoIdParamSchema, request.params)
      const perfil = perfilDe(request)
      const sesion = await leerSesionParaEntrar({ claseId, sesionEnVivoId })
      if (sesion === null) throw errorSesionNoEncontrada()

      const rol = rolEnElAula(relacion)
      let createTime: string
      if (rol === "moderador") {
        // El grupo se cuenta al abrir (el proveedor fija el límite al crear el aula; R-53).
        const grupo = await contarGrupoDeLaClase(claseId)
        const apertura = await proveedor.abrirSala({
          meetingId: sesion.meetingId,
          nombre: sesion.titulo,
          cupo: cupoDeLaSesion(grupo, cupoPorSala),
          ...conUrlDeSalida(urlDeSalida),
        })
        const marcada = await marcarSesionAbierta({ claseId, sesionEnVivoId, ahora: new Date() })
        if (!marcada) throw errorSesionNoEncontrada()
        createTime = apertura.createTime
      } else {
        // Sin abierta_en, 409 sin preguntar al proveedor.
        exigirSesionAbierta(sesion.abiertaEn, "clase")
        // Se vuelve a contar: una inscripción posterior a la apertura cuenta en esta decisión.
        const grupo = await contarGrupoDeLaClase(claseId)
        const estado = await proveedor.estadoDeLaSala(sesion.meetingId)
        createTime = decidirEntradaDeAsistente({
          abiertaEn: sesion.abiertaEn,
          estado,
          cupo: cupoDeLaSesion(grupo, cupoPorSala),
          tipo: "clase",
        }).createTime
      }

      const url = proveedor.enlaceDeEntrada({
        meetingId: sesion.meetingId,
        nombreVisible: nombreEnElAula(perfil),
        usuarioId: perfil.id,
        rol,
        createTime,
      })
      reply.header("Cache-Control", "no-store")
      return reply.send(entradaAlAulaSchema.parse({ url }))
    },
  )
}
