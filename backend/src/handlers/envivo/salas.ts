import { randomUUID } from "node:crypto"

import {
  crearSalaSchema,
  editarSalaSchema,
  entradaAlAulaSchema,
  listaDeSalasConsultaSchema,
  listaDeSalasRespuestaSchema,
  MAXIMO_PROXIMAS,
  proximasRespuestaSchema,
  salaRespuestaSchema,
} from "@campus/shared"
import type { FastifyPluginAsync } from "fastify"

import {
  borrarSala,
  crearSala,
  editarSala,
  leerSala,
  leerSalaParaEntrar,
  contarGrupoDeLaSala,
  listarProximas,
  listarSalas,
  marcarSalaAbierta,
} from "../../adapters/db/index.js"
import { cancelar, encolar } from "../../adapters/queue/index.js"
import {
  conUrlDeSalida,
  cupoDeLaSesion,
  decidirEntradaDeAsistente,
  exigirSesionAbierta,
  nombreEnElAula,
} from "../../core/envivo/entrada.js"
import { rolEnLaSala, vistaDeSala } from "../../core/envivo/salas.js"
import { errorSesionNoEncontrada } from "../../core/envivo/sesiones.js"
import { COLA_CLASE_POR_COMENZAR, type DatosClasePorComenzar } from "../../core/eventos/envivo.js"
import { perfilDe, protegido, salaDe } from "../../middleware/index.js"
import { validarCuerpo, validarParametros } from "../validacion.js"
import type { OpcionesDeEnVivo } from "./sesiones.js"

const SIETE_DIAS_MS = 7 * 86_400_000

// Rutas 6 a 12 de ENVIVO-01c (§D-3): las salas del administrador y «Próximas». Ningún handler
// verifica rol ni invitación a mano: todo pasa por protegido() y, en las rutas con :salaId, por
// salaDe(request) (el sexto paso, requireInvitacion). CLASE_POR_COMENZAR se encola y se cancela en
// la misma transacción que la sala: este handler solo pasa `sql` a encolar o cancelar. La entrada
// no encola nada.
export const salasEnVivoHandler: FastifyPluginAsync<OpcionesDeEnVivo> = async (
  app,
  { proveedor, cupoPorSala, urlDeSalida },
) => {
  app.get("/admin/salas", protegido({ roles: ["admin"] }), async (request, reply) => {
    const consulta = validarParametros(listaDeSalasConsultaSchema, request.query)
    const lista = await listarSalas({
      momento: consulta.momento,
      cursor: consulta.cursor,
      cursorInicio: consulta.cursorInicio,
      limite: consulta.limite,
      ahora: new Date(),
    })
    return reply.send(
      listaDeSalasRespuestaSchema.parse({
        salas: lista.salas.map(vistaDeSala),
        siguienteCursor: lista.siguienteCursor,
        siguienteCursorInicio: lista.siguienteCursorInicio?.toISOString() ?? null,
      }),
    )
  })

  app.post("/admin/salas", protegido({ roles: ["admin"] }), async (request, reply) => {
    const datos = validarCuerpo(crearSalaSchema, request.body)
    // Los ids nacen aquí: el de la sala y el del trabajo CLASE_POR_COMENZAR.
    const id = randomUUID()
    const sala = await crearSala(
      {
        id,
        creadoPor: perfilDe(request).id,
        trabajoId: randomUUID(),
        ahora: new Date(),
        titulo: datos.titulo,
        inicio: datos.inicio === null ? null : new Date(datos.inicio),
        duracionMinutos: datos.duracionMinutos,
        invitados: datos.invitados,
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
    return reply.status(201).send(salaRespuestaSchema.parse({ sala: vistaDeSala(sala) }))
  })

  app.get(
    "/admin/salas/:salaId",
    protegido({ roles: ["admin"], pertenencia: "invitacion" }),
    async (request, reply) => {
      const { id: salaId } = salaDe(request)
      const sala = await leerSala(salaId)
      if (sala === null) throw errorSesionNoEncontrada("sala")
      return reply.send(salaRespuestaSchema.parse({ sala: vistaDeSala(sala) }))
    },
  )

  app.put(
    "/admin/salas/:salaId",
    protegido({ roles: ["admin"], pertenencia: "invitacion" }),
    async (request, reply) => {
      const { id: salaId } = salaDe(request)
      const datos = validarCuerpo(editarSalaSchema, request.body)
      const sala = await editarSala(
        {
          salaId,
          idTrabajoNuevo: randomUUID(),
          ahora: new Date(),
          titulo: datos.titulo,
          inicio: new Date(datos.inicio),
          duracionMinutos: datos.duracionMinutos,
          version: datos.version,
          invitados: datos.invitados,
        },
        async (sql, plan) => {
          if (plan.cancelar !== null)
            await cancelar(COLA_CLASE_POR_COMENZAR, plan.cancelar, { sql })
          if (plan.programar === null) return
          const datosDelAviso: DatosClasePorComenzar = { sesionEnVivoId: salaId }
          // Siempre un id nuevo: pg-boss ignora un send con un id que ya usó.
          await encolar(COLA_CLASE_POR_COMENZAR, datosDelAviso, {
            id: plan.programar.trabajoId,
            sql,
            inicio: plan.programar.inicio,
          })
        },
      )
      return reply.send(salaRespuestaSchema.parse({ sala: vistaDeSala(sala) }))
    },
  )

  app.delete(
    "/admin/salas/:salaId",
    protegido({ roles: ["admin"], pertenencia: "invitacion" }),
    async (request, reply) => {
      const { id: salaId } = salaDe(request)
      await borrarSala({ salaId }, async (sql, trabajoId) => {
        if (trabajoId !== null) await cancelar(COLA_CLASE_POR_COMENZAR, trabajoId, { sql })
      })
      return reply.status(204).send()
    },
  )

  // La entrada a una sala (§E4.4): como la de una clase en vivo, con los textos de la sala. El admin
  // abre el aula (create idempotente) y después marca abierta_en (si la sala ya no existe, 404 sin
  // firmar); el invitado entra solo si el admin la abrió y el aula existe en el proveedor, con lugar.
  app.post(
    "/envivo/salas/:salaId/entrada",
    protegido({ roles: ["estudiante", "maestro", "admin"], pertenencia: "invitacion" }),
    async (request, reply) => {
      const { id: salaId, relacion } = salaDe(request)
      const perfil = perfilDe(request)
      const sala = await leerSalaParaEntrar(salaId)
      if (sala === null) throw errorSesionNoEncontrada("sala")

      const rol = rolEnLaSala(relacion)
      let createTime: string
      if (rol === "moderador") {
        // El grupo de la sala se cuenta al abrir (R-53) y en cada entrada de un invitado.
        const grupo = await contarGrupoDeLaSala(salaId)
        const apertura = await proveedor.abrirSala({
          meetingId: sala.meetingId,
          nombre: sala.titulo,
          cupo: cupoDeLaSesion(grupo, cupoPorSala),
          ...conUrlDeSalida(urlDeSalida),
        })
        const marcada = await marcarSalaAbierta({ salaId, ahora: new Date() })
        if (!marcada) throw errorSesionNoEncontrada("sala")
        createTime = apertura.createTime
      } else {
        // Sin abierta_en, 409 sin preguntar al proveedor.
        exigirSesionAbierta(sala.abiertaEn, "sala")
        const grupo = await contarGrupoDeLaSala(salaId)
        const estado = await proveedor.estadoDeLaSala(sala.meetingId)
        createTime = decidirEntradaDeAsistente({
          abiertaEn: sala.abiertaEn,
          estado,
          cupo: cupoDeLaSesion(grupo, cupoPorSala),
          tipo: "sala",
        }).createTime
      }

      const url = proveedor.enlaceDeEntrada({
        meetingId: sala.meetingId,
        nombreVisible: nombreEnElAula(perfil),
        usuarioId: perfil.id,
        rol,
        createTime,
      })
      reply.header("Cache-Control", "no-store")
      return reply.send(entradaAlAulaSchema.parse({ url }))
    },
  )

  // «Próximas» (ruta 12; DH-13 a): las de quien las pide; el admin no tiene clases (403 por rol).
  app.get(
    "/envivo/proximas",
    protegido({ roles: ["estudiante", "maestro"] }),
    async (request, reply) => {
      const ahora = new Date()
      const proximas = await listarProximas({
        usuarioId: perfilDe(request).id,
        ahora,
        hasta: new Date(ahora.getTime() + SIETE_DIAS_MS),
        limite: MAXIMO_PROXIMAS,
      })
      return reply.send(
        proximasRespuestaSchema.parse({
          proximas: proximas.map((proxima) => ({
            id: proxima.id,
            tipo: proxima.tipo,
            titulo: proxima.titulo,
            inicio: proxima.inicio.toISOString(),
            duracionMinutos: proxima.duracionMinutos,
            clase:
              proxima.claseId === null || proxima.claseNombre === null
                ? null
                : { id: proxima.claseId, nombre: proxima.claseNombre },
          })),
        }),
      )
    },
  )
}
