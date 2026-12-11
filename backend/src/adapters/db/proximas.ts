import { obtenerDb, type Ejecutor } from "./cliente.js"
import { Prisma } from "./generated/client.js"

// ENVIVO-01c (§D-4 «Próximas», §E2.2; DH-13 a). Las clases en vivo y las salas próximas de una
// persona (alumno o maestro): las que no han terminado (termina_en >= ahora, también las que están
// en curso) y empiezan antes de `hasta` (ahora + 7 días), de sus clases activas (inscrita o maestra)
// y de las salas a las que la invitaron, directamente o por una de esas clases. Una sola consulta con
// UNION ALL, parametrizada, ordenada por inicio e id, con LIMIT. ENVIVO-01d2b (DH-29 a): sin las que
// el cierre del worker marcó cerradas (cerrada_en), que ya son de «Anteriores».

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
      AND s.termina_en >= ${ahora} AND s.inicio <= ${hasta} AND s.cerrada_en IS NULL
    UNION ALL
    SELECT s.id::text, 'sala', s.titulo, s.inicio, s.duracion_minutos, NULL::text, NULL::text
    FROM sesiones_en_vivo s
    WHERE s.clase_id IS NULL
      AND s.termina_en >= ${ahora} AND s.inicio <= ${hasta} AND s.cerrada_en IS NULL
      AND EXISTS (
        SELECT 1 FROM invitaciones_de_sala v
        WHERE v.sesion_id = s.id
          AND (v.usuario_id = ${usuarioId}::uuid OR v.clase_id IN (SELECT clase_id FROM mis_clases))
      )
    ORDER BY inicio ASC, id ASC
    LIMIT ${limite}`

// ENVIVO-01d2a (DH-30 a, con DH-57 a; §E-01d2.1): el grupo de una sala, las personas distintas con
// cuenta activa y que no son administración (el único moderador de una sala), entre las invitadas una
// por una, los alumnos inscritos en las clases activas invitadas y los maestros de esas clases, que en
// una sala entran como asistentes. UNION quita a quien llega por dos caminos. Una sola sentencia
// parametrizada, por invitaciones_de_sala_sesion_id_idx y las llaves de clases, inscripciones,
// maestros_de_clase y usuarios. Exportada aparte para su EXPLAIN (VIVO-1D2A-05).
export const sentenciaParaContarGrupoDeLaSala = (salaId: string): Prisma.Sql => Prisma.sql`
  SELECT count(*)::int AS total
  FROM (
    SELECT v.usuario_id AS id FROM invitaciones_de_sala v
    WHERE v.sesion_id = ${salaId}::uuid AND v.usuario_id IS NOT NULL
    UNION
    SELECT i.usuario_id FROM invitaciones_de_sala v
    JOIN clases c ON c.id = v.clase_id AND c.archivada_en IS NULL
    JOIN inscripciones i ON i.clase_id = v.clase_id
    WHERE v.sesion_id = ${salaId}::uuid
    UNION
    SELECT m.maestro_id FROM invitaciones_de_sala v
    JOIN clases c ON c.id = v.clase_id AND c.archivada_en IS NULL
    JOIN maestros_de_clase m ON m.clase_id = v.clase_id
    WHERE v.sesion_id = ${salaId}::uuid
  ) g
  JOIN usuarios u ON u.id = g.id
  WHERE u.activo AND u.rol <> 'admin'`

export const contarGrupoDeLaSala = async (
  salaId: string,
  ejecutor: Ejecutor = obtenerDb(),
): Promise<number> => {
  const [fila] = await ejecutor.$queryRaw<{ total: number }[]>(
    sentenciaParaContarGrupoDeLaSala(salaId),
  )
  // count(*) sin GROUP BY siempre da una fila; sin ella, algo se rompió y se propaga.
  if (fila === undefined) throw new Error("contarGrupoDeLaSala: la consulta no devolvió fila")
  return fila.total
}
