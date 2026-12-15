> **Nota del orquestador (2026-12-15):** estos son los mensajes del humano que originan DOCS-08, transcritos de la sesión sin retocar; lo único agregado son esta nota y los encabezados «Mensaje n». El mensaje 1 fue solo el texto de las respuestas del colegio al segundo cuestionario: no se repite aquí, está en `respuestas-del-colegio-2.md`. No se edita.

## Mensaje 1 (2026-12-15)

[Las respuestas del colegio al segundo cuestionario, pegadas como texto. Ver `respuestas-del-colegio-2.md`.]

## Mensaje 2 (2026-12-15, después del análisis y la recomendación del orquestador)

Sí a tus recomendaciones, con un cambio: ya fusioné DOCS-07.

1. DOCS-07 está confirmado (commit `80a0a78`) y fusionado en `main` con el PR #46, con merge commit. Mi `main` local ya está actualizado. Si falta registrar el hash y el merge en ESTADO y en la bitácora, va dentro de DOCS-08.

2. DOCS-08 en una rama nueva desde `main`, con su propio PR. Con plan, revisión del manager y mi aprobación antes de tocar documentos. No hay archivo original: el colegio mandó las respuestas como texto. Usa tu transcripción de mi mensaje como referencia y regístralo así.

3. Mis decisiones para que DOCS-08 arranque con ellas (el arquitecto las verifica y me dice si alguna no se sostiene):
- Pregunta 12: mantengo mi decisión de DH-26. NO se muestra la leyenda «Provisional», aunque el colegio eligió la B. El alumno ve «Entregado» y su calificación general se calcula solo con lo publicado, sin leyenda ni aviso; cambia cuando el responsable publica. Es decisión mía y no se vuelve a preguntar; se le informa al colegio en el mensaje de cierre.
- «Clase» y «materia» son lo mismo: lo leo como la opción (a) de la pregunta 1 del primer cuestionario. Sale el catálogo de materias y ciclos, y no hay entidad de ciclo: la clase es la unidad, y los parciales empiezan en uno en cada clase.
- Reutilizar el banco: preséntamelo como DH. Mi asesor propone que el maestro pueda traer preguntas de otra de sus clases, también archivadas (y el administrador, por él); compárala con que duplicar la clase copie el banco. No quiero una tercera ronda de preguntas: se le informa al colegio cómo lo haremos, porque la opción (a) ya decía que habría que copiarlas.
- Exentos: salen. Entra la regla de un único examen final ordinario por clase, obligatorio para todos.
- Reposición con otras preguntas: aplica a cualquier examen ordinario, parcial o final, salvo que el arquitecto vea una razón para limitarla al final. Se le informa al colegio.
- Copias de seguridad: todavía no existen; que DOCS-08 lo deje anotado para DEPLOY.

4. Además, en la carpeta de DOCS-08:
- Un borrador del aviso de cámara y datos (respuesta 4), en lenguaje llano, que diga exactamente qué hace y qué guarda la plataforma, para mandarlo a aprobación del colegio.
- Un mensaje corto de cierre para el colegio: cómo entendimos «clase = materia», cómo se reutiliza el banco, que la reposición vale también para parciales, que la calificación del alumno no llevará la leyenda «Provisional», y los cuatro datos que faltan (aprobar el aviso, los dos plazos, el máximo de minutos y el criterio del acta). Sin preguntas nuevas que frenen, salvo que el arquitecto encuentre una inevitable.

5. De ahora en adelante dame siempre los comandos de git para pegarlos en PowerShell.

## Mensaje 3 (2026-12-15, aprobación del plan, después de la segunda pasada del manager)

Apruebo el plan de DOCS-08 con todas las decisiones en la recomendada: DH-38 (i) con el sub-punto (a), DH-39 (a), DH-40 (a), DH-44 (a), DH-41 (a), DH-42 (a), DH-43 (a′), DH-45 (a) y DH-46 (a).

Un añadido: el diálogo de archivar una clase, que ya advierte de los exámenes con preguntas abiertas sin calificar o en «Pendiente de selección» (mi añadido a DH-36 en DOCS-07), advierte también cuando haya alumnos en «No presentó» en un examen que cuenta para la calificación general, sin cero ni reposición asignados. Los nombra y no impide archivar. En DH-40 no quiero aviso por archivar una clase sin final.

Autorizo al arquitecto a editar docs/PRD.md, docs/ARCHITECTURE.md, docs/ARCHITECTURE-ESSENTIALS.md y la sección 3 de docs/ESTADO.md con los textos del plan. La autorización nombra de forma expresa docs/ARCHITECTURE.md y docs/ARCHITECTURE-ESSENTIALS.md.

Al terminar la revisión final, dame los comandos de git en PowerShell y avísame cuando el aviso de cámara y datos y el mensaje de cierre estén listos para enviar.

## Respuestas del humano a dos preguntas del orquestador (2026-12-15, después de la aprobación)

Las dos se hicieron con opciones; el humano eligió la primera en ambas.

1. Pregunta (AÑ-1 del arquitecto): «Tu añadido al diálogo de archivar dice que advierte de los alumnos en «No presentó» «sin cero ni reposición asignados». ¿Qué hace con un alumno al que sí se le autorizó una reposición, pero no la presentó (ya cerró sin que la iniciara, o estaba programada y todavía no abre al archivar)? En los dos casos su calificación general se queda calculada sin ese examen, igual que la de quien nunca tuvo reposición.» Respuesta del humano: **«También lo nombra»** (el diálogo nombra a todo alumno en «No presentó» sin cero asignado que no entregó una reposición, la tuviera autorizada o no).

2. Pregunta (O-11 del manager): «El manager encontró un caso vecino que tu añadido no cubre: un alumno con una aplicación individual programada (su propio horario, por una adaptación) que todavía no abre cuando se archiva la clase. No está en «No presentó», así que el diálogo de archivar no lo nombraría, pero también se queda sin ese examen porque en una clase archivada ya no se presenta. ¿El diálogo de archivar lo nombra también?» Respuesta del humano: **«Sí, también lo nombra»** (el diálogo nombra además a los alumnos con una aplicación individual de un examen que cuenta para la calificación general que todavía no abre; no impide archivar).
