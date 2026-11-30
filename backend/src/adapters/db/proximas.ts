import { obtenerDb, type Ejecutor } from "./cliente.js"

// ENVIVO-01c (§D-4 «Próximas», §E2.2; DH-13 a). Las clases en vivo y las salas próximas de una
// persona (alumno o maestro): las que no han terminado (termina_en >= ahora, también las que están
// en curso) y empiezan antes de `hasta` (ahora + 7 días), de sus clases activas (inscrita o maestra)
// y de las salas a las que la invitaron, directamente o por una de esas clases. Una sola consulta con
// UNION ALL, parametrizada, ordenada por inicio e id, con LIMIT.

export interface ProximaDb {
  id: string
  tipo: "clase" | "sala"
  titulo: string
  inicio: Date
  duracionMinutos: number
  claseId: string | null
  claseNombre: string | null
}

export const listarProximas = (
  {
    usuarioId,
    ahora,
    hasta,
    limite,
  }: { usuarioId: string; ahora: Date; hasta: Date; limite: number },
  ejecutor: Ejecutor = obtenerDb(),
): Promise<ProximaDb[]> =>
  ejecutor.$queryRaw<ProximaDb[]>`
    WITH mis_clases AS (
      SELECT i.clase_id FROM inscripciones i
      JOIN clases c ON c.id = i.clase_id AND c.archivada_en IS NULL
      WHERE i.usuario_id = ${usuarioId}::uuid
      UNION
      SELECT m.clase_id FROM maestros_de_clase m
      JOIN clases c ON c.id = m.clase_id AND c.archivada_en IS NULL
      WHERE m.maestro_id = ${usuarioId}::uuid
    )
    SELECT s.id::text AS id, 'clase' AS tipo, s.titulo, s.inicio,
           s.duracion_minutos AS "duracionMinutos", c.id::text AS "claseId",
           c.nombre AS "claseNombre"
    FROM sesiones_en_vivo s
    JOIN clases c ON c.id = s.clase_id
    WHERE s.clase_id IN (SELECT clase_id FROM mis_clases)
      AND s.termina_en >= ${ahora} AND s.inicio <= ${hasta}
    UNION ALL
    SELECT s.id::text, 'sala', s.titulo, s.inicio, s.duracion_minutos, NULL::text, NULL::text
    FROM sesiones_en_vivo s
    WHERE s.clase_id IS NULL
      AND s.termina_en >= ${ahora} AND s.inicio <= ${hasta}
      AND EXISTS (
        SELECT 1 FROM invitaciones_de_sala v
        WHERE v.sesion_id = s.id
          AND (v.usuario_id = ${usuarioId}::uuid OR v.clase_id IN (SELECT clase_id FROM mis_clases))
      )
    ORDER BY inicio ASC, id ASC
    LIMIT ${limite}`
