import {
  listaDeVinculosConsultaSchema,
  listaDeVinculosRespuestaSchema,
  vinculoCuerpoSchema,
  vinculoRespuestaSchema,
} from "@campus/shared"
import type { FastifyPluginAsync } from "fastify"

import {
  listarVinculos,
  quitarVinculo,
  vincularClase,
  type VinculoDb,
} from "../../adapters/db/index.js"
import { claseDe, protegido } from "../../middleware/index.js"
import { validarCuerpo, validarParametros } from "../validacion.js"

// Rutas 19 a 21 de ENVIVO-01e (§E-01e.1; DH-12 a): solo el administrador vincula una clase a su clase
// de origen y quita ese vínculo. Ningún handler verifica rol ni propiedad a mano: todo pasa por
// protegido() y por claseDe(request) (sexto paso). Nada se encola aquí.

const vistaDeVinculo = (vinculo: VinculoDb) => ({
  clase: vinculo.clase,
  origen: vinculo.origen,
  creadoEn: vinculo.creadoEn.toISOString(),
})

export const vinculosHandler: FastifyPluginAsync = async (app) => {
  app.get("/admin/vinculos", protegido({ roles: ["admin"] }), async (request, reply) => {
    const consulta = validarParametros(listaDeVinculosConsultaSchema, request.query)
    const lista = await listarVinculos({ cursor: consulta.cursor, limite: consulta.limite })
    return reply.send(
      listaDeVinculosRespuestaSchema.parse({
        vinculos: lista.vinculos.map(vistaDeVinculo),
        siguienteCursor: lista.siguienteCursor,
      }),
    )
  })

  // Vincular o cambiar de origen. Cerrada en una clase archivada (la que recibe): 409 CLASE_ARCHIVADA.
  app.put(
    "/admin/clases/:claseId/vinculo",
    protegido({ roles: ["admin"], pertenencia: "propiedad" }),
    async (request, reply) => {
      const { id: claseId } = claseDe(request)
      const { origenId } = validarCuerpo(vinculoCuerpoSchema, request.body)
      const vinculo = await vincularClase({ claseId, origenId })
      return reply.send(vinculoRespuestaSchema.parse({ vinculo: vistaDeVinculo(vinculo) }))
    },
  )

  // Quitar el vínculo: abierta en una archivada (gestion), para que el admin lo quite antes de borrarla.
  app.delete(
    "/admin/clases/:claseId/vinculo",
    protegido({ roles: ["admin"], pertenencia: "propiedad", enClaseArchivada: "gestion" }),
    async (request, reply) => {
      const { id: claseId } = claseDe(request)
      await quitarVinculo(claseId)
      return reply.status(204).send()
    },
  )
}
