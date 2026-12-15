> **Nota del orquestador (2026-12-11):** estos son los mensajes del humano que originan DOCS-07, transcritos de la sesión del 2026-12-11 sin retocar; lo único agregado son esta nota y los tres encabezados «Mensaje n». El punto 5 del primer mensaje (el documento del colegio, versión nueva) no se repite aquí: está en `documento-del-cliente-v2.md`, copiado del archivo original del colegio. No se edita.

## Mensaje 1 (2026-12-11)

EL COLEGIO CONTESTÓ EL CUESTIONARIO DE DOCS-06 (2026-12-11)

1. QUÉ LLEGÓ
El colegio contestó las 14 preguntas de `preguntas-para-el-cliente.md` y mandó una versión nueva de su documento del módulo de exámenes, que sustituye a la anterior. Va literal al final. Su sección 4 ya no son «decisiones que requieren confirmación»: ahora son las «reglas aprobadas del cuestionario».

Reglas de siempre: plan antes de tocar documentos, los agentes no hacen commit ni push, merge commits, `.env` nunca entra al repositorio. Solo documentos: nada de código, modelo de datos ni SQL en este paso.

2. PASO 0 · RESPÓNDEME ESTO PRIMERO, SIN TOCAR NADA
DOCS-06 está confirmado (`f521182` y `3b0c913`) y subido a origin, pero todavía no entra a `main`, y dejó en el PRD los requisitos con «Pendiente por confirmar (PC-xx)» que ahora ya tienen respuesta. Dime cuál recomiendas:
  (a) una enmienda a DOCS-06 en su misma rama, antes del PR, para que `main` reciba el PRD ya con las respuestas;
  (b) fusionar DOCS-06 como está y abrir un DOCS-07 corto con las respuestas del colegio.

3. LO QUE YA VIO MI ASESOR (verifícalo contra el documento; si algo no coincide, dímelo)
Coincide con lo recomendado: 2 (a), 4 (a), 6b (a, «salvo instrucción académica del colegio»), 7 (a), 8b (a), 9 (b), 11b (a), 12a (a), 12b (a), 13a (a), 13b (a).
Se apartan:
- Pregunta 1: eligieron la b (la administración da de alta materias y ciclos y los asigna a cada clase, incluidas las existentes), no la c. El banco se conserva entre ciclos, pero en cada ciclo nuevo la habilitación de parciales empieza en uno.
- Pregunta 5b: plazos de conservación por tipo de registro (respuestas, calificaciones e incidencias), con eliminación configurable; los plazos aún no los dan.
Recomendadas con añadidos:
- 3: opción d, pero ante una señal ambigua se registra «para revisión» sin penalizar (no el plan B de los 30 segundos); habla de «navegadores admitidos», lista que no existe.
- 5a: registrar la versión del texto aceptada, el alumno y la fecha.
- 6a: final para todo el grupo, con alumnos «Exentos».
- 8a: «Pendiente de selección»; un intento ya elegido y su nota publicada se conservan hasta que el responsable lo sustituya.
- 8c: la duración original precargada.
- 10: motivo obligatorio y conservar la clave anterior.
- 11a: la opción pasa a llamarse «Publicar puntajes» y es una acción del responsable para todo el examen, cuando él decida; mientras tanto el alumno ve «Entregado» en el examen, Tareas y Calificaciones, y su promedio visible se calcula solo con lo publicado y se marca como provisional. El puntaje oculto no se envía al cliente del alumno.
- 14: pedir confirmación antes de transferir el control a otra pantalla.
Otros cambios del documento: se reescribieron el punto de visibilidad de la sección 1 y el último punto de la sección 3 (revisión con el maestro); hay 17 pruebas en lugar de 16 (cambió la de visibilidad y se agregó la de solicitud de revisión). RF-82 del PRD quedó viejo: todavía dice «Mostrar a cada alumno su puntaje al terminar».

4. QUÉ PIDO
4.1 Guarda el documento nuevo literal en la carpeta del encargo, sin borrar la versión anterior, con su SHA-256 como marca el proceso. Compara las dos versiones línea por línea y dime todo lo que cambió, para confirmar que no hay más cambios que los del punto 3.
4.2 Cierra cada PC-01 a PC-16 con la respuesta del colegio, citando la línea de su documento. Di cuáles quedan abiertas y por qué.
4.3 Revisa mis decisiones de DOCS-06 que estas respuestas mueven, y dime en cada una si cambia y qué recomiendas: DH-10 (qué es un parcial «impartido», ahora con la habilitación por ciclo), DH-16 (clases vinculadas, que con la opción b comparten materia), DH-13 (dónde aparece el examen; el colegio dice «Tareas» y la plataforma dice «Actividades de aprendizaje»), DH-03 (avisos; la respuesta 12 coincide con lo que decidí, confírmalo) y DH-17 (qué queda sin poder programarse).
4.4 Preséntame como DH nuevas, con consecuencias y tu recomendación:
  - Quién habilita cada parcial en el ciclo nuevo y a qué pertenece esa habilitación (la clase, el maestro o la materia), también con dos maestros que dan la misma materia.
  - La lista de «navegadores admitidos».
  - «Solicitar» una revisión o una reposición: si es una función nueva de la plataforma o el alumno lo pide por los canales que ya existen. Mi asesor recomienda no crear función nueva.
  - «Avisar al grupo» al publicar puntajes, sin NOTIFICACIONES.
  - Transferir el control a otra pestaña del mismo navegador: abrir otra pestaña ya cuenta como salida. Cómo conviven las dos reglas y qué dice el aviso inicial.
  - En 8a: si el único intento entregado cuenta sin que nadie lo elija, y qué pasa con quien «No presentó» y luego entrega una reposición.
4.5 Redacta un segundo cuestionario corto para el colegio, listo para enviarse, con el mismo formato (opciones, «Implica:» en todas y la recomendada). Como mínimo:
  - «Exento»: cómo cuenta el final en la calificación general de ese alumno.
  - La eliminación por plazo: si alcanza a las calificaciones, cambia la calificación general de la clase. Mi asesor propone borrar respuestas e incidencias y conservar la calificación.
  - Los datos que su propio documento lista como pendientes: el texto de privacidad, los plazos de conservación, los pesos oficiales si existen, el efecto del extraordinario en el acta y cómo resolver una adaptación de más de 120 minutos.
  Marca cuáles frenan la construcción y cuáles solo hacen falta antes del primer examen con alumnos.
4.6 Dime qué falta, si algo, para que el arquitecto pueda empezar el plan de EXAMENES con el modelo de datos.

5. DOCUMENTO DEL COLEGIO, VERSIÓN NUEVA (literal)

[Ver `documento-del-cliente-v2.md`.]

EMPIEZA POR EL PASO 0 Y DETENTE AHÍ hasta que yo responda.

## Mensaje 2 (2026-12-11, después de la recomendación del orquestador en el Paso 0)

(b). Fusiono DOCS-06 como está y abrimos DOCS-07 desde `main`.

1. Dame los comandos para el PR de DOCS-06 (merge commit, sin squash). Te aviso cuando esté fusionado.
2. Después, DOCS-07 desde `main`, con todo el punto 4 de mi mensaje anterior: guardar el documento nuevo con su SHA-256 y compararlo con el anterior, cerrar PC-01 a PC-16, revisar DH-10, DH-16, DH-13, DH-03 y DH-17, las DH nuevas y el segundo cuestionario para el colegio.
3. El archivo original del colegio está en `docs/trabajo/Prompt_modulo_de_examenes (2).md`. Úsalo como referencia del hash, muévelo a la carpeta de DOCS-07 con el nombre que marque el proceso y compáralo con lo que transcribiste de mi mensaje; si difieren en algo, manda el archivo y dime en qué.

## Mensaje 3 (2026-12-11)

PR #45 fusionado con merge commit (`1651abc`) y `main` actualizado. Arranca DOCS-07 desde `main`.
