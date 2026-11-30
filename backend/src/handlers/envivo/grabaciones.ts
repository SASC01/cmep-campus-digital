import {
  CONFIRMAR_BORRADO_DE_GRABACION,
  confirmarBorradoGrabacionSchema,
  grabacionIdParamSchema,
  listaDeGrabacionesAdminConsultaSchema,
  listaDeGrabacionesAdminRespuestaSchema,
  listaDeGrabacionesConsultaSchema,
  listaDeGrabacionesDeClaseRespuestaSchema,
  reproduccionDeGrabacionRespuestaSchema,
} from "@campus/shared"
import type { FastifyPluginAsync } from "fastify"

import {
  borrarGrabacion,
  leerGrabacionDeClase,
  listarGrabacionesAdmin,
  listarGrabacionesDeClase,
} from "../../adapters/db/index.js"
import type { Almacen } from "../../core/archivos/almacen.js"
import {
  almacenNoConfigurado,
  disposicionDeContenido,
  VIGENCIA_URL_FIRMADA_S,
} from "../../core/archivos/politica.js"
import type { ProveedorDeGrabaciones } from "../../core/envivo/fuentes-de-grabaciones.js"
import {
  errorConfirmacionDeBorradoRequerida,
  errorGrabacionNoDisponible,
  errorGrabacionNoEncontrada,
  ordenarClases,
  origenDeGrabacion,
  tipoDeReproduccion,
  urlDelReproductorAdmitida,
  vistaDeGrabacionDeClase,
} from "../../core/envivo/grabaciones.js"
import { claseDe, protegido } from "../../middleware/index.js"
import { validarParametros } from "../validacion.js"

export interface OpcionesDeGrabaciones {
  proveedor: ProveedorDeGrabaciones
  // production: la URL del reproductor debe ser https (N-01 y §E-01d.2).
  soloHttps: boolean
}

// Rutas 13, 14, 15 y 17 de ENVIVO-01d (§E-01d.2 y .3). Ningún handler verifica rol ni inscripción a
// mano: todo pasa por protegido() y por claseDe(request) (sexto paso). Nada se encola aquí ni se
// llama al proveedor para borrar (DH-28 a). La URL del reproductor y el recordID nunca van a un log:
// este handler no registra nada y ningún AppError los lleva.
export const grabacionesHandler: FastifyPluginAsync<
  OpcionesDeGrabaciones & { almacen: Almacen | null }
> = async (app, { proveedor, soloHttps, almacen }) => {
  app.get(
    "/clases/:claseId/grabaciones",
    protegido({
      roles: ["estudiante", "maestro", "admin"],
      pertenencia: "inscripcion",
      enClaseArchivada: "lectura",
    }),
    async (request, reply) => {
      const { id: claseId } = claseDe(request)
      const consulta = validarParametros(listaDeGrabacionesConsultaSchema, request.query)
      const lista = await listarGrabacionesDeClase({
        claseId,
        cursor: consulta.cursor,
        cursorGrabadaEn: consulta.cursorGrabadaEn,
        limite: consulta.limite,
      })
      return reply.send(
        listaDeGrabacionesDeClaseRespuestaSchema.parse({
          grabaciones: lista.grabaciones.map(vistaDeGrabacionDeClase),
          siguienteCursor: lista.siguienteCursor,
          siguienteCursorGrabadaEn: lista.siguienteCursorGrabadaEn?.toISOString() ?? null,
        }),
      )
    },
  )

  // Cómo se reproduce (§E-01d.2): sin copia, la URL del reproductor del proveedor, pedida por
  // recordID en cada petición y nunca guardada (R-25); con copia, la URL prefirmada de nuestro
  // almacén. Una grabación de otra clase, de una sala o una lápida: 404 sin preguntar al proveedor.
  app.post(
    "/clases/:claseId/grabaciones/:grabacionId/reproduccion",
    protegido({
      roles: ["estudiante", "maestro", "admin"],
      pertenencia: "inscripcion",
      enClaseArchivada: "lectura",
    }),
    async (request, reply) => {
      const { id: claseId } = claseDe(request)
      // Toda respuesta de la ruta, también el 404 y los errores, sin caché (observación de la ronda 1).
      reply.header("Cache-Control", "no-store")
      const { grabacionId } = validarParametros(grabacionIdParamSchema, request.params)
      const grabacion = await leerGrabacionDeClase({ claseId, grabacionId })
      const tipo = grabacion === null ? null : tipoDeReproduccion(grabacion.estado)
      if (grabacion === null || tipo === null) throw errorGrabacionNoEncontrada()

      if (tipo === "video") {
        if (almacen === null) throw almacenNoConfigurado()
        const url = await almacen.urlDeDescarga({
          clave: grabacion.claveObjeto,
          tipo: "video/mp4",
          disposicion: disposicionDeContenido(`${grabacion.titulo}.mp4`, "inline"),
        })
        const expiraEn = new Date(Date.now() + VIGENCIA_URL_FIRMADA_S * 1000).toISOString()
        return reply.send(
          reproduccionDeGrabacionRespuestaSchema.parse({
            reproduccion: { tipo: "video", url, expiraEn },
          }),
        )
      }

      const url = await proveedor.reproductorDe(grabacion.recordId)
      if (
        url === null ||
        !urlDelReproductorAdmitida(url, { hostDeLaApi: request.host, soloHttps })
      ) {
        throw errorGrabacionNoDisponible()
      }
      return reply.send(
        reproduccionDeGrabacionRespuestaSchema.parse({
          reproduccion: { tipo: "reproductor", url },
        }),
      )
    },
  )

  app.get("/admin/grabaciones", protegido({ roles: ["admin"] }), async (request, reply) => {
    const consulta = validarParametros(listaDeGrabacionesAdminConsultaSchema, request.query)
    const lista = await listarGrabacionesAdmin({
      antiguedad: consulta.antiguedad,
      cursor: consulta.cursor,
      cursorGrabadaEn: consulta.cursorGrabadaEn,
      limite: consulta.limite,
      ahora: new Date(),
    })
    return reply.send(
      listaDeGrabacionesAdminRespuestaSchema.parse({
        grabaciones: lista.grabaciones.map((grabacion) => ({
          id: grabacion.id,
          titulo: grabacion.titulo,
          grabadaEn: grabacion.grabadaEn.toISOString(),
          duracionSegundos: grabacion.duracionSegundos,
          provisional: grabacion.estado !== "lista",
          clases: ordenarClases(grabacion.clases),
          origen: origenDeGrabacion(grabacion.sesion),
        })),
        siguienteCursor: lista.siguienteCursor,
        siguienteCursorGrabadaEn: lista.siguienteCursorGrabadaEn?.toISOString() ?? null,
      }),
    )
  })

  // Ruta 17 (DH-28 a): la lápida en la plataforma; en el proveedor la grabación sigue.
  app.delete(
    "/admin/grabaciones/:grabacionId",
    protegido({ roles: ["admin"] }),
    async (request, reply) => {
      const { grabacionId } = validarParametros(grabacionIdParamSchema, request.params)
      const { confirmar } = validarParametros(confirmarBorradoGrabacionSchema, request.query)
      if (confirmar !== CONFIRMAR_BORRADO_DE_GRABACION) throw errorConfirmacionDeBorradoRequerida()
      await borrarGrabacion(grabacionId)
      return reply.status(204).send()
    },
  )
}
