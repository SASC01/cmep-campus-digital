# Revisión del Manager — DOCS-08 · respuestas del colegio al segundo cuestionario — plan

## Revisión de plan — DOCS-08 (2026-12-15)

Veredicto: **CAMBIOS REQUERIDOS**, acotados a dos decisiones (DH-38 y DH-43). El resto del plan, el borrador del aviso y el mensaje de cierre se sostienen; las observaciones no bloquean.

Verificación propia: lint, test y build no aplican (solo documentos). No corrí ninguna suite: `docs/DESIGN.md` no cambia y la única prueba que lee un documento es `frontend/src/styles/tokens-r1.ataque.test.ts`, que lee `DESIGN.md`; además, no tengo la respuesta del humano sobre la otra copia de trabajo. Cotejé las anclas y simulé la sección 5 completa sobre copias de `df78a51` (comandos al final).

Archivos revisados (SHA-256 verificados): `plan.md` `6cb48e96…1494256` (554 líneas), `aviso-de-camara-y-datos.borrador.md` `4970a263…aac9` (146), `mensaje-de-cierre-para-el-colegio.md` `070ef840…17b4` (34), `respuestas-del-colegio-2.md` `02d8599e…f0d6` (40, sin cambios).

## Problemas que bloquean

### M-01 · DH-43 no dice qué pasa con las calificaciones que no están cerradas cuando vence el plazo de respuestas
Dónde: `plan.md` l. 201-211 (DH-43), P-17 (l. 353-356), P-20 (l. 366-369) y P-25c (l. 405); borrador del aviso, l. 91 y l. 97.
Por qué importa: DH-43 (a) elimina "las respuestas (con su calificación por pregunta)" y conserva "la calificación del examen, qué intento cuenta, el estado final de cada intento". No cubre tres casos que existen por RF-82, RF-83 y RN-14:
1. **Los intentos que no cuentan.** RF-83 dice que "cada intento conserva su entrega y su calificación por separado" y que el responsable puede cambiar después cuál cuenta. Si solo queda la calificación del intento elegido, ese cambio deja de ser posible, o queda una calificación que no se puede reconstruir.
2. **Un intento con preguntas abiertas sin calificar** («Pendiente de revisión») al vencer el plazo. Con las respuestas borradas, nadie las puede calificar y la calificación queda incompleta para siempre.
3. **Un alumno en «Pendiente de selección»** al vencer el plazo.
Las tres son políticas que afectan calificaciones. El encargo y E-01 dicen que esas políticas no se programan sin que el humano las decida. Hoy el humano aprobaría DH-43 "en la recomendada" sin haberlas visto.
Qué se espera: que DH-43 nombre los tres casos y dé una regla con opciones y consecuencias. Una opción posible es conservar el total de cada intento, no solo el del elegido, y no eliminar las respuestas de un intento con abiertas sin calificar o con la selección pendiente; la eliminación esperaría y el seguimiento lo diría. Los textos de P-17, P-20, P-25c y del aviso (l. 91 y l. 97) se ajustan a la opción que se recomiende.

### M-02 · La comparación de DH-38 no es pareja
Dónde: `plan.md` l. 168 (i), l. 169 (ii), l. 170 (iii), l. 172 (sub-punto) y l. 177 (DH-39 (a), «habilitado y sección abierta coinciden»).
Por qué importa: el humano pidió comparar las dos propuestas en igualdad de condiciones. Hay tres problemas:
1. **El argumento contra (ii) no viene del colegio.** El plan dice que la copia con el parcial 1 habilitado y preguntas en los parciales 2 a 6 "es justo lo que «clase = materia» quería evitar". El colegio no dijo eso. Su respuesta anterior pedía justo eso: "La habilitación de parciales empieza en uno en el nuevo ciclo, aunque el banco contenga preguntas previas" (v2 l. 42). Además, la propia DH-39 (a) del plan acepta preguntas en un parcial no habilitado: "sus preguntas se quedan en el banco sin usarse hasta que se vuelva a habilitar".
2. **(i) tiene un costo que no se dice.** Lo traído solo puede ir a un parcial ya habilitado. Al empezar una clase solo está habilitado el primero, así que el maestro no puede traer su banco completo con sus parciales al inicio del curso. Tendría que traerlo parcial por parcial a lo largo del curso, o habilitar de golpe parciales que todavía no imparte, y entonces el final los contaría como "impartidos". Por lo mismo, (iii) sí cubre un caso que (i) no cubre, contra lo que dice la l. 170.
3. **Faltan una ventaja de (ii) y una consecuencia del sub-punto (a).** (ii) no abre ninguna ruta nueva entre dos clases (evita R-04) y usa el duplicado que ya existe. Y con el sub-punto (a), el Administrador puede pasar preguntas del banco de un maestro al de otro, lo que en la práctica hace una excepción a DH-08 (a) de DOCS-06 ("el banco de uno no lo ve el otro").
Qué se espera: consecuencias equivalentes en (i), (ii) y (iii), sin atribuir al colegio lo que no dijo. Además, en (i), una sub-opción para elegir el parcial de destino entre todos, habilitados o no: lo que llegue a uno no habilitado espera sin usarse, como en DH-39 (a). Con esa sub-opción, (i) permite traer el banco completo al inicio y la frase de la l. 177 se corrige. La recomendación puede seguir siendo (i); yo también la prefiero, con esa sub-opción.

## Problemas que no bloquean

- **O-01 · El aviso dice que cuenta como salida más de lo que la plataforma detecta.** Borrador l. 43: "o cualquier otra cosa que deje de mostrar el examen". RF-86 y RN-11 dicen que una ventana encima o un segundo monitor no se detectan. El humano pidió un texto que diga "exactamente qué hace". Se espera una lista cerrada: cambiar de pestaña o de aplicación, minimizar el navegador, bloquear la pantalla.
- **O-02 · «El examen cierra a la misma hora para todo el grupo»** (borrador l. 70) no es cierto en una reposición ni en una aplicación individual, que tienen su propio cierre (RF-81 y RF-83), y en ellas se muestra el mismo aviso. Se espera "a la hora de cierre que ves antes de entrar" o equivalente.
- **O-03 · «Quién lo ve»** (borrador l. 93) afirma algo que solo vale dentro de la plataforma. Se espera "En la plataforma, lo ven…" y, en la parte 1 (notas para el colegio), una línea que diga que el equipo que opera el servidor y los respaldos tiene acceso técnico. El colegio debe considerarlo en su aviso de privacidad (R-08).
- **O-04 · DH-44 debe presentarse como decisión propia, no dentro del bloque "¿en la recomendada?"** (`plan.md` l. 20). Hasta hoy, borrar una clase archivada no destruía trabajo del maestro que sirviera para otra clase. Con «clase = materia», borra sus bancos sin vuelta atrás, y un maestro que ya no está asignado no puede traer sus preguntas antes. Estoy de acuerdo con (a), pero el humano debe verla destacada.
- **O-05 · Quitar un parcial habilitado** (DH-39 (a), l. 177; P-08, l. 308): la condición es "mientras ningún examen publicado **de la clase** lo use". En una clase con dos bancos, un examen hecho con el banco de un maestro le impide al otro quitar su parcial. Basta con "ningún examen publicado preparado con ese banco".
- **O-06 · S-02 lee «cada clase tiene un único final» como "como máximo uno".** Es razonable porque hay clases sin exámenes, pero el humano debe saber que la plataforma no avisará si una clase se archiva sin final.

## Detalles menores

- `plan.md` l. 146: "`docs/DESIGN.md`: sin resultados" no es exacto. `[Cc]iclo` encuentra el "ciclo" de los orbes (`DESIGN.md` l. 96-98, 342, 348 y 351), que no tiene relación con exámenes.
- `plan.md` l. 66 contra l. 73: la tabla marca la 8 como "Coincide" y el resumen la cuenta entre las "precisiones".
- `plan.md` l. 424: dice "No cambia ninguna decisión de ESSENTIALS", pero E-01 cambia la regla de exámenes de ESSENTIALS (catálogos, banco, exentos). Lo cubre la aprobación del humano; solo falta precisar la frase.
- `docs/PRD.md` l. 191 ("RF-78 a RF-91") quedó vieja desde DOCS-07. Con RF-97 podría decir "RF-78 a RF-97, salvo RF-92 y RF-94", como P-26.
- `docs/ARCHITECTURE.md` D-34 (l. 614) sigue diciendo "organizado por materia y parcial" sin nota, mientras que D-35 sí la recibe. Es aceptable como historial; se anota por coherencia.
- Mensaje, l. 3: la nota cubre las variantes (ii) y (iv) de DH-38, pero no (iii) ni el sub-punto (b).
- `plan.md` l. 257, punto 4: recomendar que el examen distinto pueda repetir preguntas choca con el título que puso el colegio ("con preguntas distintas", R2 l. 14). Queda para el plan de EXAMENES, pero conviene dejar la tensión escrita.

## Lo verificado, punto por punto

1. **Lectura de las respuestas.** Cotejé cada cita "R2 l. N" de la tabla 1.1 y de la sección 3 contra `respuestas-del-colegio-2.md`, y cada "recomendada" contra `preguntas-para-el-cliente-2.md`: todas coinciden. La 3 ("se vincula al final original") se lee bien como precisión, y extenderla a los parciales (DA-5) se sostiene, porque la pregunta 3 de C2 era general. La 5 ("la aplicación correspondiente") se lee bien como el cierre de cada aplicación; las copias de seguridad van a DEPLOY (T-03). La 6 es descriptiva (S-03); además, el Administrador ya guarda categorías (`backend/src/handlers/tareas/categorias.ts`, roles maestro y admin), así que P-25a no agrega ningún permiso. La 7 se lee en DH-45 (a), la 8 en DH-42, la 9a con su precisión de la l. 28 y la 9b como coincidencia. La 12 B está registrada como decisión del humano en contra. Asignación de PC: igual a la tabla de DOCS-07, `plan.md` l. 393-405. Siguen abiertas PC-19, PC-20 y PC-23, y PC-22 solo como dato del acta.
2. **Decisiones de arranque.** Las seis se respetan tal cual. «Clase = materia» como la opción (a) de C1 se sostiene: las dos piezas de la (a) (el registro es la clase y las preguntas quedan en ella) están en R2 l. 4 y l. 6. Los tres matices de la tabla 1.1 son correctos. DA-1 queda como decisión del humano, sin volver a preguntar, en RF-82 (P-10), §11 (P-27), D-36 y el mensaje (punto 5).
3. **Lo que se deshace.** Simulé la sección 5 completa sobre `df78a51`, sin errores de ancla (PRD 482 → 485 líneas, ARCHITECTURE 615 → 616, ESSENTIALS 166 → 166, ESTADO 1383 → 1385). Después de aplicarla, "materia", "ciclo", "exento", "provisional" y "catálogo" solo quedan en lugares legítimos: el vocabulario (P-01), RF-76 (la asignatura), las filas retiradas y sus citas, la §11, E-01, A-01, D-31, D-34, D-35 con su nota y D-36. RF-71 y RN-10 vuelven al texto anterior a DOCS-07 (cotejado con `1651abc`) y agregan "ni bancos de preguntas". Hay 23 filas RF-72…RF-97, sin marcas `[DH-`, y los únicos «Pendiente por confirmar» son PC-23 (RF-83), PC-19 (RF-84) y PC-20 (RF-96). DH-10, DH-16, DH-19, DH-27, DH-28 y DH-32 de DOCS-07, y DH-15 y DH-17 de DOCS-06, quedan como dice la tabla 2.2.
4. **DH nuevas.** Todas traen opciones, consecuencias y recomendación, y ninguna inventa un requisito del colegio. Las salvedades son M-01, M-02, O-04 y O-05. DH-40 (a) cubre los dos maestros, la reposición, la aplicación individual, retirar la publicación y borrar. R-05 es correcto: es la consecuencia de RN-05 ("las tareas sin calificar no afectan el promedio") y de RN-14 y RF-91 ("sin puntaje automático"), y el colegio lo respondió de forma expresa en la 1b.
5. **Pregunta nueva al colegio.** No veo ninguna inevitable. Lo que agrega DH-43 (conservar la aceptación del aviso) el colegio lo verá en el borrador que tiene que aprobar.
6. **Anclas.** Las 48 anclas de la sección 5 aparecen una sola vez en `df78a51`, y las cuatro de `ESTADO.md` §3 también en la copia de trabajo. Los números de línea de §3 son los de la copia de trabajo (3 más que en `df78a51`): orientativos, como dice el plan. RF-97 y D-36 no existen en el repositorio. El ancla del título de §4.8 no tiene enlaces fuera de `docs/trabajo/`. Las filas retiradas conservan su número con «Retirado (DOCS-08)» y prioridad "—". ESSENTIALS solo recibe la regla. T-01 (los cuatro datos) y T-03 (copias de seguridad, destino DEPLOY) están en §3. "Se toca / No se toca" es correcta; hoy solo cambió `docs/ESTADO.md` (el encabezado, §1 y §2, que lleva el orquestador) y las carpetas de DOCS-06 y DOCS-07 están sin cambios.
7. **Borrador del aviso.** Separa la parte 1 (para el colegio), la parte 2 (para el alumno) y la parte 3 (interna). Marca los huecos y la versión 0.1. La parte 2 no tiene ids ni jerga. Cada afirmación tiene su fila en la tabla de fuentes y no contradice lo que cambia (no hay exentos, no hay «Provisional», no hay materias). Las salvedades son O-01, O-02 y O-03, y lo que dependa de M-01. **Es enviable para la aprobación del colegio, quitando la parte 3, una vez corregidos O-01 y O-02 y cerrada DH-43.**
8. **Mensaje de cierre.** Es corto (unas 450 palabras), sin ids, jerga ni preguntas. Trae los puntos que listó el humano y explica con respeto la decisión sobre «Provisional». Partes que dependen de una DH sin decidir: el punto 2 (DH-38), la mención del extraordinario en el punto 3 (DH-41) y, de forma indirecta, el borrador adjunto (DH-43).
9. **Pruebas que leen documentos.** Repetí las búsquedas de la sección 6: en el frontend, solo `tokens-r1.ataque.test.ts` lee `DESIGN.md`, que no cambia; en el backend, ninguna prueba lee `docs/` (44 archivos leen otros archivos); en `shared/`, nada. Ninguna prueba lee lo que DOCS-08 cambia.
10. **Proceso.** No hay código, modelo de datos ni SQL. El carril normal es correcto: el encargo no toca estado de pago, restricción de acceso, sesiones, middleware ni esquema. Va sin tester. La división de quién edita qué (DH-46 (a)) es coherente con DOCS-06 y DOCS-07.

## Desacuerdos arbitrados
Ninguno (no hay tester en este encargo).

## Documentos a actualizar
Los de la sección 5 del plan, después de la aprobación. Además, con O-01 a O-03, el borrador del aviso y, si el arquitecto lo toma, `docs/PRD.md` l. 191.

## Comandos que corrí
- `git status --porcelain --untracked-files=all`; `git diff --stat df78a51`; `git diff --quiet df78a51 -- docs/trabajo/DOCS-06-requisitos-de-examenes docs/trabajo/DOCS-07-respuestas-del-colegio docs/PRD.md docs/ARCHITECTURE.md docs/ARCHITECTURE-ESSENTIALS.md docs/DESIGN.md CLAUDE.md AGENTS.md .claude frontend backend shared infra` (sin cambios); `sha256sum` y `wc -l` de la carpeta.
- `git show df78a51:docs/{PRD,ARCHITECTURE,ARCHITECTURE-ESSENTIALS,ESTADO}.md` a una carpeta temporal (huellas iguales a las de `aprobacion.md`), y un script que cuenta cada ancla de la sección 5 con `str.count` (48 anclas, todas en 1; la de T-03, contada aparte con `grep -c -F`).
- Un script que aplica P-01 a P-27, E-01, A-01 a A-04 y T-01 a T-04 sobre esas copias, y sobre el resultado: `grep -n -o -i -E "materias?\b|ciclo|exent|provisional|catálogo"`, `grep -c -E "^\| RF-(7[2-4]|7[89]|8[0-9]|9[0-7]) \|"` (23), `grep -n "\[DH-"` (ninguna) y `grep -o "Pendiente por confirmar \(PC-[^)]*\)"` (3).
- `git grep -n -E "RF-97|D-36" df78a51` (sin resultados); `git grep -n -F "#48-" df78a51` (solo en `docs/trabajo/DOCS-07…`); `git show 1651abc:docs/PRD.md | grep "Duplicar copia solo"`.
- Las siete búsquedas de la sección 6 del plan, con `rg`, y las búsquedas de DOC8-08 y DOC8-09 sobre las partes que se envían del aviso y del mensaje (sin resultados).

## Para el humano
1. **Decisiones que te tocan:** DH-38 (reutilizar el banco), DH-39 (habilitación por clase), DH-40 (único final), DH-46 (quién edita), y DH-41 a DH-45. Te pido decidir **DH-44 por separado** (O-04): con «clase = materia», borrar definitivamente una clase archivada borra para siempre las preguntas de sus maestros.
2. **DH-38: coincido en (i) (traer preguntas), pero con un ajuste.** Como está escrita, el maestro solo puede traer preguntas a un parcial ya habilitado. Al empezar la clase solo está el primero, así que no podría traer su banco completo de una vez: tendría que hacerlo parcial por parcial o habilitar antes de tiempo parciales que el final contaría. Propongo que pueda elegir cualquier parcial y que lo traído espere sin usarse hasta habilitarlo. Además, el argumento del plan contra "duplicar copia el banco" no viene del colegio: el colegio pedía eso en su respuesta anterior. El arquitecto debe corregir la comparación antes de que decidas (M-02).
3. **DH-38, sub-punto (a)** (el Administrador trae de cualquier banco): es útil para el final con dos maestros, pero permite pasar preguntas de un maestro al banco de otro. Si eso te parece bien, (a); si no, (b), y el final con dos maestros se queda sin remedio en la plataforma.
4. **DH-43 está incompleta (M-01):** no dice qué pasa al vencer el plazo con un intento que no cuenta, con preguntas abiertas sin calificar ni con «Pendiente de selección». El riesgo es una calificación que ya no se puede completar ni cambiar. Recomiendo conservar el total de cada intento y no borrar respuestas mientras quede algo por calificar o por elegir; que el arquitecto lo presente como opción.
5. **DH-40 (a), el único final que la plataforma impide duplicar:** de acuerdo. Riesgo: un final abandonado en preparación por un maestro bloquea al otro hasta que su autor o el Administrador lo borre.
6. **Sin «Provisional»:** queda registrado como decisión tuya contra la opción B del colegio, sin volver a preguntar. Es la segunda vez que el colegio lo pide; si insiste, es un texto de pantalla, sin cambio de modelo.
7. **«No presentó» en el final obligatorio (R-05):** de acuerdo con el plan. Mientras nadie le ponga cero, ese alumno tiene su calificación general sin el final, que puede ser más alta que la de quien presentó y sacó poco; el gradebook lo marca en riesgo. Es lo que respondió el colegio.
8. **Ninguna pregunta nueva al colegio:** de acuerdo; no veo ninguna inevitable.
9. **El aviso** se puede enviar al colegio (sin la parte 3) después de corregir dos frases que prometen de más (O-01 y O-02) y de cerrar DH-43. **El mensaje de cierre** está listo; solo dependen de tus decisiones el punto 2 (DH-38) y la mención del extraordinario (DH-41).

---

## Revisión de plan, segunda pasada — DOCS-08 (2026-12-15)

Veredicto: **APROBADO CON OBSERVACIONES.** M-01 y M-02 quedan resueltos y la enmienda no trae cambios sin declarar. Las observaciones nuevas (O-07 a O-10) no frenan la decisión del humano. Se aplican en la enmienda del paso 3, la que deja cada texto en la opción decidida. Esa enmienda la tiene que hacer el arquitecto de todos modos, y yo la reviso ahí. Lo que el humano necesita ver antes de decidir está en «Para el humano», al final de esta sección. Esta sección sustituye a la anterior.

Verificación propia: lint, test y build no aplican (solo documentos). No corrí ninguna suite. `docs/DESIGN.md` no cambia, y la única prueba que lee un documento (`frontend/src/styles/tokens-r1.ataque.test.ts`) lee ese archivo.

Archivos revisados (SHA-256 verificados): `plan.md` `45d1fd51…f575aa` (615 líneas), `aviso-de-camara-y-datos.borrador.md` `717b21b8…f4a4` (150), `mensaje-de-cierre-para-el-colegio.md` `95667937…3a44` (34). Los tres son idénticos byte a byte a sus copias `.e1`. `respuestas-del-colegio-2.md` (`02d8599e…f0d6`) y `encargo-del-humano.md` (`ec21366d…8033`) no cambiaron.

### Cotejo de la enmienda contra las copias `.v1`
- **Cifras:** `git diff --no-index --numstat` da 110+/49− en el plan, 16+/12− en el aviso y 2+/2− en el mensaje. `-U0` da 33, 13 y 2 hunks. Todo coincide con la medición del orquestador.
- **Plan, 33 hunks, cada uno con su fila en la tabla de la Enmienda 1:**

| Líneas nuevas | Fila de la tabla |
|---|---|
| l. 16 | M-02, pregunta 1 |
| l. 18-20 | O-06, O-04 y M-01; DH-46 entra al bloque |
| l. 27 | O-06 (S-02) |
| l. 66 | Detalle 2 |
| l. 135 | M-02, consecuencia (2.2) |
| l. 146 | Detalle 1 |
| l. 167-171 y 173-175 | M-02 (1) a (5) |
| l. 179 | M-02 (3) y O-05 |
| l. 203-208 y 212-225 | M-01 |
| l. 239 | Detalle 4 |
| l. 247, l. 260 y l. 557 | M-01, consecuencias |
| l. 268 | Detalle 7 |
| l. 293-297 y l. 428 | Detalle 4 (P-28 y P-26) |
| l. 324-325 | P-08 |
| l. 371 | P-17 |
| l. 384-385 | P-20 |
| l. 389-390 | P-21 |
| l. 421 y l. 423 | P-25 |
| l. 438 y l. 440-441 | E-01 y detalle 3 |
| l. 445 | Detalle 5 |
| l. 460 | A-04 |
| l. 491 y l. 566 | P-28 en 5.6 y en el paso 6 |
| l. 551 | R-03 |
| l. 561 | Paso 1 |
| l. 572-615 | La tabla misma |

  La línea 175 («Se informa al colegio» de DH-38) cambió, pero ninguna fila la nombra. La cubre la fila genérica de DH-38 y su texto coincide con el punto 2 del mensaje: no es un cambio sin declarar. No encontré cambios sin declarar ni filas declaradas sin hunk. Ningún «Hoy dice» cambió. La única ancla nueva es la de P-28.
- **Aviso, 13 hunks:** l. 20, 22 y 24 (parte 1: M-01, O-01 y O-03); l. 45 (O-01); l. 72 (O-02); l. 93, 99 y 100 (M-01); l. 95 (O-03); l. 113, 124, 137, 145-146 y 148-149 (parte 3). Todos están declarados.
- **Mensaje, 2 hunks:** la nota interna (l. 3) y el punto 2 (l. 16). Los dos están declarados.

### Estado de cada hallazgo anterior
- **M-01: resuelto.** DH-43 nombra los tres casos y la clase archivada, y trae las opciones (a), (a′), (d) y (e), más (b) y (c) como variantes. Lo propagan P-17, P-20, P-25c, E-01, D-36, 3.2, la sección 4, R-09 y el aviso. Quedan dos salvedades nuevas: O-07 y O-10.
- **M-02 (1), lo que se atribuía al colegio: resuelto.** El contexto cita v2 l. 42, que yo cotejé. Las frases «quería evitar» y «vuelve DH-10» ya no están.
- **M-02 (2), el costo de traer solo a un parcial habilitado: resuelto.** Ahora es la variante (i′), con su costo dicho.
- **M-02 (3), el destino libre: resuelto.** Está en (i), en P-08, en P-21 y en D-36. DH-39 (a) ya no dice que «habilitado» y «con preguntas» coincidan, y DH-10 queda como «habilitado», sin mirar si el parcial tiene preguntas. (iii) se compara contra (i) y contra (i′).
- **M-02 (4), las ventajas de (ii): resuelto.** No abre una ruta nueva, usa `COPIAR_OBJETOS` y el banco queda listo sin trabajo del maestro.
- **M-02 (5), la excepción a DH-08 (a): resuelto.** Está en el sub-punto (a), en 2.2, en RF-97 y en D-36. Con (b), queda la recaptura a mano, que R-03 también recoge.
- **O-01: resuelta.** La lista de lo que cuenta como salida es cerrada y la parte 1, punto 5, dice lo que no se detecta. Una precisión: el aviso dice que en un teléfono «pasar a otra aplicación» cuenta, y la fuente es RN-11. RN-11 solo nombra esa señal; que cuente sale de la regla general de RF-86 (la página deja de estar visible). Es correcto, pero la parte 3 debería citar RF-86.
- **O-02: resuelta.** La frase es «a la hora de cierre que ves antes de entrar», que vale también en una reposición y en una aplicación individual (RF-81).
- **O-03: resuelta.** La frase es «En la plataforma, lo ven…» y la parte 1, punto 7, trata el acceso técnico.
- **O-04: resuelta.** DH-44 es la pregunta bloqueante 4.
- **O-05: resuelta.** DH-39 (a) y P-08 dicen «preparado con ese banco», con el caso de dos maestros. La variante (b) conserva «de la clase», que es lo correcto en esa opción.
- **O-06: resuelta.** Está en la pregunta 3 y en S-02.
- **Detalles 1, 2, 3, 4, 6 y 7: resueltos.** El 4 se resolvió con P-28, que tiene ancla única en `docs/PRD.md` (hay otra aparición solo en el plan de DOCS-06). P-26 tiene su variante.
- **Detalle 5 (D-34): no aplicado. Acepto la razón.** D-35 ya sustituyó lo que D-34 dejaba abierto, y DOCS-07 no le puso nota a D-34. La nota de sustitución de D-35 y la fila D-36 bastan para leer la cadena.

### Hallazgos nuevos (ninguno bloquea)
- **O-07 · Con DH-43 (a), lo pendiente puede conservarse sin límite, y la pregunta 5 no lo dice.** Dónde: «Preguntas bloqueantes», punto 5; DH-43 (a); R-09. Las respuestas de un intento con abiertas sin calificar, o de un alumno en «Pendiente de selección», esperan hasta que alguien lo resuelva. En dos casos eso puede no pasar nunca:
  - una clase archivada que nadie restaura ni borra;
  - una clase activa donde el maestro nunca termina de calificar o nunca elige, porque el intento que ya contaba sigue contando (RF-83) y nada lo empuja a hacerlo.
  
  Solo el diálogo de archivar advierte de lo pendiente (RN-13). Después, nada avisa: el seguimiento lo muestra solo a quien lo abre. El colegio es el responsable de los datos y fijó los plazos. Qué se espera: que la pregunta 5 y DH-43 (a) digan que esta opción se aparta de la letra de la respuesta 2 y que la espera no tiene límite. Que el humano decida sabiéndolo y, si quiere, que pida al plan de EXAMENES un aviso, por ejemplo que el diálogo de archivar diga que esos registros se conservarán.
- **O-08 · El aviso promete de más en la parte 1, punto 3, y calla el caso de la clase archivada.** «Así ninguna calificación queda incompleta ni deja de poder corregirse» no es cierto: desde la primera eliminación, la clave ya no se corrige (RF-93, P-17). Qué se espera: «ni deja de poder completarse o elegirse», o algo equivalente. Además, una línea que diga al colegio que, en una clase archivada con algo pendiente, la espera dura hasta que se restaure y se resuelva o se borre la clase (O-07).
- **O-09 · El mensaje de cierre, l. 21: «Lo demás queda como lo eligieron».** Con DH-43 (a) o (a′), no es exacto para la respuesta 2. Qué se espera: una frase en «Cómo lo haremos» que diga que lo que falta por calificar (o por elegir) conserva sus registros hasta que se resuelve, como explica el aviso adjunto. La nota interna también debe listar DH-43 como dependencia, junto a DH-38 y DH-41. No es una pregunta nueva: es informar.
- **O-10 · El porqué de (a) frente a (a′) en DH-43 se apoya en un ejemplo que las dos opciones conservan.** La l. 216 dice que quien elige mira «si uno se cerró por la segunda salida». Pero la razón del cierre se conserva con (a) y con (a′). Además, el colegio fijó sus plazos «teniendo en cuenta su periodo de aclaraciones» (RF-96): elegir después del plazo ya cae fuera de ese periodo. Abajo explico mi discrepancia.

### Detalles menores
- P-17 no trae variante para DH-43 (d) ni (e). Con esas opciones nada espera, así que debe salir «porque algo sigue pendiente».
- En la parte 3 del aviso, la fila de la l. 148 dice cómo cambia la viñeta de la parte 2 con (a′), (d) o (e), pero no nombra el punto 3 de la parte 1, que cambia igual. La frase general de dependencias lo cubre.
- Aviso, l. 99: «de lo que falta por resolver hasta que se resuelva» se lee forzado. Bastaría con «se conservan hasta que se resuelva y después se borran».

### Anclas y simulación
- Las 49 anclas de la sección 5 (las 48 anteriores más la de P-28) aparecen una sola vez en su archivo en `df78a51`. La de T-03 también aparece una sola vez en la copia de trabajo de `ESTADO.md`. RF-97 y D-36 siguen libres.
- Apliqué la sección 5 completa, con las opciones recomendadas y en el orden del paso 6, sobre copias de `df78a51`. No hubo errores de ancla. Resultado: PRD 482 → 485 líneas, ARCHITECTURE 615 → 616, ESSENTIALS 166 → 166 y ESTADO 1383 → 1385.
- DOC8-04: solo quedan las apariciones legítimas (P-01, P-09, P-25b, P-26, P-27, P-28, las filas retiradas, E-01, A-01, D-35 con su nota, D-36 y el historial de D-31 y D-34).
- DOC8-05: 23 filas, RF-92 y RF-94 «Retirado (DOCS-08)» con «—», y el título de §4.8 con DOCS-08.
- DOC8-06: ninguna marca `[DH-`. «Provisional» solo aparece en RF-82 y en §11. La fecha `2026-12-__` de D-36 queda por completar al aprobarse, como está previsto.
- DOC8-07: solo hay tres «Pendiente por confirmar», PC-23, PC-19 y PC-20; todos los PC son de 17 a 27 o 29, y PC-28 no aparece.
- El grep de «materia», «ciclo», «exento», «provisional» y «catálogo» da lo mismo que en la primera pasada, más la línea de P-28. En ESTADO §3 no queda ninguna de esas palabras.

### El borrador del aviso y el mensaje
- **El aviso es enviable al colegio (partes 1 y 2, sin la 3)** cuando el humano decida DH-43 y se corrija O-08. Frases que dependen de una DH:
  - parte 1, punto 3, tercera viñeta: DH-43 (con (d) o (e), sale);
  - parte 2, «Qué se guarda», «la calificación de cada uno de tus intentos»: DH-43 (con (e), cambia);
  - parte 2, «Cuánto tiempo», tercera viñeta: DH-43 (con (a′), se acorta; con (d) o (e), sale);
  - parte 2, «Cuánto tiempo», cuarta viñeta: DH-43 (con (b) o (e), cambia).
  
  Ninguna frase depende de DH-38, DH-39, DH-40, DH-41, DH-42, DH-44 ni DH-45. La parte 2 sigue sin ids ni jerga (DOC8-08 sin resultados). Lo nuevo por DH-43 sale de RF-83, RF-91 y RF-96, y de DH-43. Fuera de O-08, no promete de más.
- **El mensaje de cierre** tiene 478 palabras y no hace preguntas, y sus dos cambios están bien. Partes que dependen de una DH: el punto 2 (DH-38; con el sub-punto (b) no cambia), la mención del extraordinario en el punto 3 (DH-41), la frase de O-09 (DH-43) y, de forma indirecta, el aviso adjunto (DH-43).
- Las seis decisiones de arranque siguen respetadas. No hay ninguna pregunta nueva al colegio: lo de DH-43 se informa en el aviso y en el mensaje, no se pregunta.

### Comandos que corrí
- `sha256sum` y `wc -l` sobre la carpeta y las copias `.v1` y `.e1` del scratchpad, y `cmp` de cada archivo contra su `.e1`.
- `git diff --no-index --numstat` y `-U0` de los tres archivos contra sus `.v1`, con la lista de hunks y la lectura de cada uno.
- `git diff --quiet df78a51 -- docs/PRD.md docs/ARCHITECTURE.md docs/ARCHITECTURE-ESSENTIALS.md docs/DESIGN.md CLAUDE.md AGENTS.md .claude frontend backend shared infra docs/trabajo/DOCS-06-requisitos-de-examenes docs/trabajo/DOCS-07-respuestas-del-colegio` (sin cambios) y `git status --porcelain --untracked-files=all`.
- `git show df78a51:docs/{PRD,ARCHITECTURE,ARCHITECTURE-ESSENTIALS,ESTADO}.md`, cuyas huellas coinciden con las de `aprobacion.md`.
- El conteo de anclas por sección (`anclas.py`) y `grep -c -F` para T-03; `git grep -c -F` para las anclas de P-28 y P-26 en `df78a51`; `git grep -n -E "RF-97|D-36" df78a51 -- docs/*.md` (sin resultados).
- Un script (`docs08rev2/scripts/aplicar2.py` del scratchpad) que aplica P-01 a P-28, E-01, A-01 a A-04 y T-01 a T-04 con los números de línea del plan actual. Sobre el resultado corrí las búsquedas de DOC8-04 a DOC8-07 y `grep -o -i -E "materias?\b|ciclo|exent|provisional|catálogo"`.
- Las búsquedas de DOC8-08 sobre las partes 1 y 2 del aviso y de DOC8-09 sobre el texto del mensaje que se envía, más `wc -w`.
- La lectura de v2 l. 7, 8 y 42 (`documento-del-cliente-v2.md`) y de RF-70, RF-81, RF-83, RF-86, RF-91, RF-96, RN-10, RN-11, RN-13 y RN-14 en `df78a51`.

### Para el humano (sustituye a la sección anterior)
1. **Las cinco preguntas:**
   - DH-38, reutilizar el banco;
   - DH-39, la habilitación por clase;
   - DH-40, el único final;
   - DH-44, borrar una clase borra los bancos;
   - el bloque de DH-41, DH-42, DH-43, DH-45 y DH-46.
   
   Contestar el bloque no es la autorización de DH-46. Esa autorización la das en el paso 5 y nombra `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/ARCHITECTURE-ESSENTIALS.md` y la sección 3 de `docs/ESTADO.md`. Sin ella no se aplica nada.
2. **DH-38: coincido con (i), con el destino libre y el sub-punto (a).** Ya se compara en igualdad de condiciones con (ii). Riesgos:
   - (i) abre la primera ruta en que un maestro nombra una segunda clase (R-04), que se resuelve en el plan de EXAMENES;
   - con (a), el Administrador puede pasar preguntas del banco de un maestro al de otro, una excepción a «el banco de uno no lo ve el otro».
   
   (ii) es más simple, pero depende de que se duplique y de elegir al mismo maestro.
3. **DH-39 (a) y DH-40 (a): de acuerdo.** Riesgo de DH-40: un final abandonado en preparación bloquea al otro maestro hasta que lo borren. La plataforma no avisa si una clase se archiva sin final: si quieres ese aviso, dilo al decidir.
4. **DH-44 (a): de acuerdo, con el riesgo dicho.** Borrar definitivamente una clase archivada se lleva para siempre las preguntas de sus maestros, salvo lo que ya se trajo a otra clase.
5. **DH-43, la decisión más delicada.** La recomendada (a) no borra al vencer el plazo las respuestas ni los eventos de lo que falta por calificar o por elegir. Eso se aparta de la letra de la respuesta 2 del colegio («al vencer… se eliminan»), y la espera no tiene límite: en una clase archivada que nadie restaura ni borra, o con un maestro que nunca elige, esos datos se quedan, y nada lo avisa (O-07).
6. **Mi discrepancia en DH-43: recomiendo (a′).** Que espere solo lo que tiene preguntas abiertas sin calificar: sin eso, la calificación queda incompleta para siempre. Que la selección pendiente no espere: con los totales y la razón del cierre de cada intento, que se conservan, el maestro puede elegir después, y el plazo del colegio ya incluye su periodo de aclaraciones. Así hay menos datos fuera del plazo y el aviso queda más simple. Si eliges (a), está bien, pero sabiendo que puede conservar datos indefinidamente.
7. **En cualquier opción de DH-43, el colegio lo lee en el aviso, sin pregunta nueva.** Con la corrección de O-08, que quita una promesa de más, y la frase de O-09 en el mensaje. Si no está de acuerdo, lo corrige al aprobar el aviso.
8. **El resto, de acuerdo:** DH-41 (a), DH-42 (a), DH-45 (a) y DH-46 (a). «No presentó» sin cero automático (R-05) y no mostrar «Provisional» (DA-1) siguen como los decidiste.
9. **Siguiente paso:** con tus decisiones, el arquitecto quita las marcas y aplica O-07 a O-10 y los tres detalles; yo reviso esa enmienda antes de tu aprobación por escrito.

---

## Revisión de plan, tercera pasada: cotejo de la Enmienda 2 — DOCS-08 (2026-12-15)

Veredicto: **APROBADO CON OBSERVACIONES.** La Enmienda 2 refleja lo que decidió el humano, sin cambios sin declarar, y resuelve O-07 a O-10, los tres detalles y la precisión de O-01. **El arquitecto puede aplicar la sección 5 ya**, en el orden del paso 6, con dos salvedades:
1. **P-29 y P-30 esperan la respuesta del humano a AÑ-1.** Conviene que A-04 también espere, para aplicarla en un solo paso. Si se aplica antes, va sin la frase del añadido, y esa frase se inserta después entre «(DH-43 (a′)). » y «El extraordinario».
2. **O-12 no es parte de la sección 5, pero se corrige antes de enviar el aviso.**

Nada bloquea.

Verificación propia: lint, test y build no aplican (solo documentos). No corrí ninguna suite: `docs/DESIGN.md` no cambia.

Archivos revisados (SHA-256 verificados):
- `plan.md` `f5da7676…c7781` (684 líneas);
- `aviso-de-camara-y-datos.borrador.md` `c24c19c4…a6e49` (150);
- `mensaje-de-cierre-para-el-colegio.md` `d86216fb…a4261` (35).

Los tres son idénticos a sus copias `.e2`.

`respuestas-del-colegio-2.md` no cambió (`02d8599e…f0d6`). `encargo-del-humano.md` pasó de `ec21366d…8033` a `53c720d8…c09c`, porque el orquestador agregó el mensaje 3. Es lo esperado, pero `aprobacion.md` no registra la huella nueva (detalle 2).

### Cotejo de la Enmienda 2 contra las copias `.e1`
- **Cifras:** `git diff --no-index --numstat` da 132+/63− en el plan, 6+/6− en el aviso y 2+/1− en el mensaje. Con `-U0` salen 65, 5 y 2 hunks. Todo coincide con la medición del orquestador.
- **Plan, 65 hunks, cada uno con su fila en la tabla de la Enmienda 2:**

| Hunk (líneas nuevas) | Fila de la tabla |
|---|---|
| l. 2 | Encabezado (Estado) |
| l. 14-15 | «Resueltas el 2026-12-15» |
| l. 20, 22 | Preguntas 3 y 5 |
| l. 29 | S-02 |
| l. 136-137 | 2.2 (DH-38, consecuencia) |
| l. 177, 184, 193, 200-201, 207, 237, 244, 252 | «Decidido» de DH-38 a DH-46, y «Se informa» de DH-41 |
| l. 216 y l. 223-224 | O-10 |
| l. 229-230 | DH-43 (a′), O-07 y O-09 |
| l. 249 | DH-46 (a), P-01 a P-30 |
| l. 253-268 | El bloque del añadido y AÑ-1 |
| l. 272 y l. 274 | 3.2 |
| l. 282-284 y l. 289 | Sección 4 |
| l. 302 | Introducción de la sección 5 |
| 16 encabezados sin `[DH-xx]` y 17 líneas de variantes eliminadas | «Sin la marca…» (las cuento una por una: coinciden con la lista de la fila) |
| l. 358-362 y l. 433-437 | P-29 y P-30 |
| l. 397, l. 409, l. 446 y l. 463-464 | P-17, P-20, P-25c, E-01 y la frase que sigue a E-01 |
| l. 482-484 | A-04 (D-36) |
| l. 503 | T-04 |
| l. 505 | O-01 (2b) |
| l. 513 | 5.6 |
| l. 575 y l. 579 | R-05 y R-09 |
| l. 588 | Paso 6 |
| l. 638-684 | La tabla misma |

  No encontré cambios sin declarar ni filas sin su hunk. La fila «Qué se guarda y cuarta viñeta: sin cambio» no tiene hunk, y es correcto. Los textos nuevos de P-06, P-08, P-09 y P-21 no cambiaron: ya estaban en la opción decidida (DH-38 (i) con el destino libre y el sub-punto (a), DH-39 (a), DH-40 (a) y DH-45 (a)). Las únicas anclas nuevas son las de P-29 y P-30.
- **Aviso, 5 hunks:**
  - l. 20: O-08 y DH-43 (a′);
  - l. 99: detalle 3;
  - l. 113: decisiones;
  - l. 124: la precisión de O-01;
  - l. 148-149: detalle 2 y DH-43 (a′).

  Todos están declarados.
- **Mensaje, 2 hunks:** la nota interna (l. 3) y el punto 6 nuevo (l. 20). Los dos están declarados.

### Las decisiones del humano en los textos que se aplican o se envían
- **Las 8 líneas del plan con `[DH-`** (l. 2, 302, 541, 560, 585, 596, 605 y 660) son historial o descripción: el estado, la introducción de la sección 5, el diseño, DOC8-06, el paso 3 y las dos tablas de enmienda. No hay restos. En la sección 5 no queda ninguna marca ni variante, salvo las dos líneas «Con AÑ-1 (b)» (P-29 y P-30), que están declaradas.
- **DH-38 (i), con el destino libre y el sub-punto (a):** P-03, P-06, P-08, P-21, P-22, E-01, D-36 y el punto 2 del mensaje.
- **DH-39 (a):** P-08.
- **DH-40 (a), sin aviso:** P-07b, P-09, P-24b, E-01 y D-36 («archivar una clase sin final no se advierte»). Ningún texto vivo promete ese aviso.
- **DH-41 (a):** P-11b, P-25c y el punto 3 del mensaje.
- **DH-42 (a):** P-11b, E-01 y T-02.
- **DH-44 (a):** P-02, P-22a y E-01.
- **DH-45 (a):** P-09.
- **DH-46 (a):** 5.6 y el paso 6.
- **DH-43 (a′)** está en P-17, P-20, P-25c, E-01, D-36, 3.2, la sección 4, R-09, el aviso (parte 1, punto 3, y parte 2) y el mensaje (punto 6). En ningún texto que se aplica o se envía queda la (a) descartada:
  - `rg` de «por elegir», «lo pendiente», «se resuelva» y «algo sigue pendiente» solo da el historial de la pregunta 5 y de DH-43 (a), las dos tablas de enmienda y un ancla «Hoy dice»;
  - en las copias simuladas, «Pendiente de selección» solo aparece en RF-82 y RN-13 (la advertencia de DH-36, que sigue), en RF-83, en D-35 (historial), y en RF-96 y RN-14, que dicen «no detiene la eliminación».

### Estado de las observaciones anteriores
- **O-07: resuelta.** El humano decidió sabiendo. Lo dicen el párrafo «Resueltas», la viñeta «Decidido» de DH-43, R-09 y D-36. Con (a′), solo esperan las abiertas sin calificar.
- **O-08: resuelta.** Sale «ni deja de poder corregirse». Entran la única excepción a los plazos, la clase archivada y la selección que se hace después.
- **O-09: resuelta.** El punto 6 del mensaje es exacto, y con él lo es también «Lo demás queda como lo eligieron». La nota interna nombra DH-43.
- **O-10: resuelta.** El porqué de (a) queda como historial, con la corrección.
- **Detalle de P-17: resuelto.** Ya no hay variantes: dice «porque tienen preguntas abiertas sin calificar».
- **Detalle de la fila de la parte 3: resuelto.** Nombra la parte 1, punto 3.
- **Detalle de la l. 99 del aviso: resuelto.**
- **Precisión de O-01: resuelta.** La fila cita la regla general de RF-86.

### El añadido del humano y AÑ-1
- **Anclas:** P-29 (RF-82, «si tiene exámenes…(RN-13).») y P-30 (RN-13, «si la clase tiene exámenes….») aparecen una sola vez en `df78a51`. Ninguna contiene a la otra. P-29 no choca con P-10, que edita otra frase de RF-82, ni P-30 con P-24.
- **El texto respeta las palabras del humano.** En la (a) va «no les ha asignado cero ni autorizado una reposición»; en D-36, «sin cero ni reposición asignados». «Los nombra» y «no impide archivar» están en los dos.
- **Las definiciones** de «No presentó», «examen que cuenta», «sin cero» y «sin reposición» coinciden con RF-91 («habilitado que nunca inició»), RF-83 (quien tiene pendiente una aplicación individual no queda «No presentó») y RN-14 («si el examen cuenta en la calificación general»; el extraordinario va aparte). No inventan reglas.
- **No llevarlo a E-01 ni a la sección 3 de `ESTADO.md` es correcto.** En `df78a51`, la advertencia de DH-36 de DOCS-07 vive solo en RF-82, RN-13 y D-35: ESSENTIALS no tiene «Pendiente de selección» y `ESTADO.md` no tiene ninguna fila de exámenes para DH-36 (las apariciones de «DH-36» son de ENVIVO). Además, D-36 lo registra y R-05 lo menciona.
- **AÑ-1: detenerse estaba justificado, aunque no era imprescindible.** La letra (a) se podía aplicar. Aun así, es una regla que el humano acababa de fijar y la ambigüedad cambia a quién se nombra. El arquitecto lo resolvió en proporción: solo esperan P-29, P-30 y una frase de D-36, y lo demás se aplica. Las dos variantes están bien escritas. Las simulé las dos y la (b) se lee bien en RF-82, en RN-13 y en D-36.
- **Mi recomendación para el humano: (b).** La advertencia existe para que quien archiva sepa quién se queda sin ese examen en su calificación general, y en los dos casos de AÑ-1 el efecto es el mismo que sin reposición. Si elige (b), conviene que conteste en la misma respuesta el hermano de O-11.

### Hallazgos nuevos (ninguno bloquea)
- **O-11 · El hermano que ni (a) ni (b) nombran: una aplicación individual programada que todavía no abre al archivar.** Dónde: plan, 3.1, «Añadido del humano», y P-29 y P-30.
  - Por qué importa: RF-83 dice que quien tiene pendiente una aplicación individual «no queda «No presentó»» en la ventana común. RN-13 solo impide archivar con un examen «en curso». En una clase archivada, esa aplicación ya no se presenta. El alumno se queda sin ese examen en su calificación general, igual que en el caso (2) de AÑ-1, y el diálogo no lo nombra con ninguna de las dos variantes.
  - Qué se espera: que el humano diga, al contestar AÑ-1, si también se nombra a ese alumno. Si sí, la frase (b) de P-29 y P-30 suma, por ejemplo, «o que tienen programada una aplicación individual que todavía no abre», y D-36 dice lo mismo. Si no, queda como está. No es una pregunta al colegio.
- **O-12 · El aviso dice a la vez que «cómo se cerró» se borra con los eventos y que se conserva. Esto viene de la Enmienda 1: no lo vi en la segunda pasada.** Dónde: aviso, parte 2.
  - En la l. 92, «Qué se guarda» lista «cómo se cerró tu examen (…)» dentro de «los eventos de tu examen».
  - La l. 98 dice que los eventos se borran [PLAZO DE INCIDENCIAS].
  - La l. 100 dice que «cómo se cerró cada uno» se conserva mientras exista la clase, como decidió DH-43 (la razón del cierre se conserva).
  - Además, la parte 1, punto 3, dice que la espera es «la única excepción a los plazos», lo que solo es cierto si la forma de cierre no es una incidencia.

  Qué se espera, antes de enviar: sacar «y cómo se cerró tu examen (…)» de la viñeta de los eventos y ponerlo en la de la calificación (l. 93), por ejemplo «la calificación de cada uno de tus intentos y cómo se cerró (lo entregaste, se acabó el tiempo o fue la segunda salida) y, si presentaste más de una vez, cuál cuenta». Es un cambio de redacción, sin regla nueva, y no toca la sección 5.

### Detalles menores
1. Mensaje, punto 6: «hasta que el maestro las califique». También las califica la administración (RF-91), y en una clase archivada solo después de restaurarla. Bastaría con «hasta que se califiquen». Es opcional, porque el aviso adjunto lo precisa.
2. `aprobacion.md` no registra la huella de `encargo-del-humano.md` después del mensaje 3 (`53c720d8…c09c`). La revisión final la necesita para DOC8-02, que pide ese archivo «sin cambios»: la lectura correcta es «solo se agregaron mensajes del humano».
3. Si AÑ-1 se decide en (b), la propuesta O-01 para la sección 2b (5.4) dice «sin cero ni reposición»: el orquestador la ajusta a «sin cero y sin una reposición entregada».
4. Al enviar el aviso se quitan la parte 3 y también la l. 6 del encabezado («Se envía al colegio con las partes 1 y 2. La parte 3 es interna…»), que es una instrucción interna.

### Anclas y simulación
- **Anclas:** las 51 anclas de la sección 5 (las 49 de la segunda pasada más P-29 y P-30) aparecen una sola vez en `df78a51`. Las de la sección 3 de `ESTADO.md` aparecen una sola vez también en la copia de trabajo (`81e432f9…eda8`, 1386 líneas). RF-97 y D-36 siguen libres en `docs/*.md`, y `#48-` solo aparece en `docs/trabajo/DOCS-07…`.
- **Simulación:** apliqué la sección 5 completa en el orden del paso 6, sobre copias de `df78a51`, tres veces: con AÑ-1 (a), con AÑ-1 (b) y sin P-29, P-30 ni la frase de D-36 (la «sin», el caso del paso 6 sin respuesta). No hubo ningún error de ancla.
  - Resultado: PRD 482 → 485 líneas, ARCHITECTURE 615 → 616, ESSENTIALS 166 → 166 y ESTADO 1383 → 1385 (1386 → 1388 sobre la copia de trabajo).
  - (a) y (b) solo difieren en RF-82, RN-13 y D-36.
  - La «sin» difiere de la (a) en 2 líneas del PRD y 1 de ARCHITECTURE.
- **DOC8-04 a DOC8-07, sobre (a) y sobre (b):**
  - DOC8-04: 19 apariciones, todas legítimas (las filas retiradas y sus citas, P-01, RN-14, E-01, P-27, A-01, y D-31, D-34 y D-35 como historial, con la nota de D-35).
  - DOC8-05: 23 filas; RF-92 y RF-94 «Retirado (DOCS-08)», con «—»; el título de §4.8 con DOCS-08.
  - DOC8-06: ninguna marca `[DH-`, D-36 con fecha 2026-12-15 y sin `__`, y «Provisional» solo en RF-82 y §11.
  - DOC8-07: solo PC-17 a PC-27 y PC-29, tres «Pendiente por confirmar» (PC-23, PC-19 y PC-20) y ningún PC-28.
- **Grep de «materia», «ciclo», «exento», «provisional» y «catálogo»:** no queda ninguna aparición nueva fuera de lo legítimo. RF-97 (l. 231) dice que «clase» y «materia» son lo mismo, y en ESSENTIALS l. 61 y l. 116 «ciclo» es el de las consultas. En la sección 3 de `ESTADO.md` solo quedan «ciclo de importación» y «catálogo de la base», ajenos a exámenes.
- **Copias resultantes, para cotejar byte a byte la aplicación del arquitecto** (en `C:\Users\Carlos\AppData\Local\Temp\claude\s\718252310473\scratchpad\docs08rev3\`; huellas completas en `sims.sha256`):

| Variante | `PRD.md` | `ARCHITECTURE.md` | `ARCHITECTURE-ESSENTIALS.md` | `ESTADO.md` (base `df78a51`) | `ESTADO.md` (copia de trabajo `81e432f9`) |
|---|---|---|---|---|---|
| `sim-a` | `05c48d8e…` | `eed68aeb…` | `106a850f…` | `3a7b2d6c…` | `7f7a1844…` |
| `sim-b` | `6af15ee9…` | `7d45c05a…` | `106a850f…` | `3a7b2d6c…` | `7f7a1844…` |
| `sim-sin` | `eb3d5d80…` | `19d379a3…` | `106a850f…` | `3a7b2d6c…` | `7f7a1844…` |

  `PRD.md`, `ARCHITECTURE.md` y `ARCHITECTURE-ESSENTIALS.md` se cotejan contra la copia de la variante decidida. `ESTADO.md` se coteja contra `sim-*-estado-de-trabajo` solo si el orquestador no lo tocó después de `81e432f9`. Si lo tocó, se coteja la sección 3.

### El aviso y el mensaje
- **El aviso** está en lo decidido (DH-43 (a′)) y no promete de más, salvo O-12. La parte 2 no tiene ids ni jerga (DOC8-08 sin resultados), y la parte 1 tampoco tiene ids. **Queda listo para enviar** (partes 1 y 2, como «Versión 0.1 · borrador», con sus tres huecos) en cuanto se corrija O-12 y se quiten la parte 3 y la l. 6.
- **El mensaje** tiene 552 palabras y ningún signo de pregunta, y DOC8-09 no da resultados fuera de la nota. Trae los seis puntos y la frase de O-09. **Queda listo para enviar** sin su nota interna. El detalle 1 es opcional.
- **AÑ-1 no toca ninguno de los dos:** el diálogo de archivar es interno, como dice la nota del mensaje. O-11 tampoco los toca.
- **Las seis decisiones de arranque siguen respetadas.** No hay ninguna pregunta nueva al colegio.

### Comandos que corrí
- `sha256sum` y `wc -l` de la carpeta y de las copias `.e1` y `.e2`; `git status --porcelain --untracked-files=all`; `git diff --quiet df78a51 -- docs/PRD.md docs/ARCHITECTURE.md docs/ARCHITECTURE-ESSENTIALS.md docs/DESIGN.md CLAUDE.md AGENTS.md .claude frontend backend shared infra docs/trabajo/DOCS-06-requisitos-de-examenes docs/trabajo/DOCS-07-respuestas-del-colegio` (sin cambios); `git diff df78a51 -- docs/ESTADO.md` (solo el encabezado, §1 y §2).
- `git diff --no-index --numstat`, `-U0` y `--word-diff=plain` de los tres archivos contra sus `.e1`, con la lectura de cada hunk (`docs08rev3/plan-e2.diff`).
- `grep -n "\[DH-"` y la búsqueda de restos de DH-43 (a) en el plan, el aviso y el mensaje.
- `git show df78a51:docs/{PRD,ARCHITECTURE,ARCHITECTURE-ESSENTIALS,ESTADO}.md` (las huellas coinciden con `aprobacion.md`), más la lectura de RF-82, RF-83, RF-91, RN-13 y RN-14 en `df78a51` y de DH-36 en la carpeta de DOCS-07.
- `docs08rev3/scripts/anclas3.py`, que cuenta cada ancla sobre `df78a51` y la copia de trabajo de `ESTADO.md`; `docs08rev3/scripts/aplicar3.py`, que aplica la sección 5 en el orden del paso 6 con las variantes `a`, `b` y `sin`, sobre la base y sobre la copia de trabajo de `ESTADO.md`; y, sobre el resultado, las búsquedas de DOC8-04 a DOC8-07, el grep de las cinco palabras y `git diff --no-index --word-diff` entre variantes.
- DOC8-08 sobre las partes 1 y 2 del aviso, DOC8-09 sobre el texto del mensaje que se envía, y `wc -w`.
- `git grep -n -E "RF-97|D-36\b" df78a51 -- 'docs/*.md'` (sin resultados) y `git grep -c -F "#48-" df78a51`.

### Para el humano
1. **El plan está listo para aplicarse.** La Enmienda 2 dice exactamente lo que decidiste: DH-43 (a′), DH-40 sin aviso y lo demás en la recomendada. No hay cambios sin declarar.
2. **AÑ-1, mi recomendación es (b).** Que el diálogo nombre a todo alumno en «No presentó» sin cero asignado que no entregó una reposición, la tuviera o no. Así cumple su propósito: avisar quién se queda sin ese examen.
3. **Con AÑ-1 decide también O-11.** Un alumno con una aplicación individual programada que todavía no abre no está en «No presentó», y el diálogo no lo nombraría con ninguna de las dos opciones. Si quieres que lo nombre, dilo en la misma respuesta.
4. **Mientras contestas, el arquitecto aplica todo lo demás.** P-29, P-30 y, de preferencia, D-36 esperan tu respuesta.
5. **El aviso necesita una corrección de una línea antes de enviarse (O-12).** Hoy dice que «cómo se cerró tu examen» se borra con los eventos y, más abajo, que se conserva.
6. **El mensaje de cierre está listo.** Se envía sin su nota interna. No hay ninguna pregunta nueva al colegio.

---

## Revisión final — DOCS-08 (2026-12-15)

Veredicto: **APROBADO CON OBSERVACIONES.** Nada bloquea. La sección 5 está aplicada **literal y completa**: mi simulación, hecha con los textos finales del plan sobre copias de `df78a51`, da byte por byte los tres documentos del árbol, y la sección 3 de `ESTADO.md` coincide hunk por hunk. La Enmienda 3 refleja las dos respuestas del humano sin casos de más, y O-12 y los detalles quedan resueltos. Las observaciones son del orquestador, en `ESTADO.md` y en la bitácora: se corrigen o se registran al cerrar, sin volver al arquitecto.

Verificación propia: lint, test y build no aplican, porque solo cambian documentos. No corrí ninguna suite: ninguna prueba lee lo que cambió (punto 8).

Archivos revisados (SHA-256 verificados con `sha256sum`):
- `plan.md` `ebe6d14f…e7ae` (716 líneas);
- `aviso-de-camara-y-datos.borrador.md` `bfb92a78…4e52` (150);
- `mensaje-de-cierre-para-el-colegio.md` `c977b1ea…57e3` (35);
- `docs/PRD.md` `f5e517ca…c052` (485);
- `docs/ARCHITECTURE.md` `61c684b3…5bc6` (616);
- `docs/ARCHITECTURE-ESSENTIALS.md` `106a850f…bffbe` (166);
- `docs/ESTADO.md` `e5a816a4…56d` (1390).

Los tres de la carpeta son idénticos a sus copias `.e3`. `respuestas-del-colegio-2.md` no cambió (`02d8599e…f0d6`). En `encargo-del-humano.md` (`3848dce5…055f`), los primeros 4501 bytes (37 líneas) tienen la huella `53c720d8…c09c` del mensaje 3: después solo se agregaron las dos respuestas del humano.

### 1. "No se toca"
- `git diff --numstat df78a51` solo trae cuatro archivos:
  - `docs/PRD.md`, 36+/33−;
  - `docs/ARCHITECTURE.md`, 4+/3−;
  - `docs/ARCHITECTURE-ESSENTIALS.md`, 1+/1−;
  - `docs/ESTADO.md`, 11+/4−.
- Sin seguimiento solo están la carpeta de DOCS-08 (siete archivos) y `docs/trabajo/DEPLOY-investigacion-vps.md`, que queda fuera a propósito.
- `git diff --quiet df78a51 --` no da cambios en `frontend backend shared infra .claude AGENTS.md CLAUDE.md docs/DESIGN.md` ni en las carpetas de DOCS-06 y DOCS-07.

### 2. Cotejo de la Enmienda 3 contra las copias `.e2`
- **Cifras:** el plan da 53+/21− en 20 hunks, el aviso 3+/3− en 2 y el mensaje 1+/1− en 1. Coinciden con la medición del orquestador.
- **Plan: cada hunk tiene su fila en la tabla de la Enmienda 3.**

| Hunk (líneas nuevas) | Fila |
|---|---|
| l. 2 | Encabezado (Estado) |
| l. 249 | DH-46 |
| l. 256, 260, 263, 266 y 269-274 | «Añadido del humano»: las respuestas, las dos definiciones, el encabezado de AÑ-1, la viñeta de historial, «Decidido: (b)» y la viñeta O-11 |
| l. 288 | Sección 4 |
| l. 308 | Introducción de la sección 5 |
| l. 364, 366, 438 y 440 | P-29 y P-30 |
| l. 487-488 | A-04 (D-36) y su nota |
| l. 507 | T-04 |
| l. 509 | O-01 |
| l. 517 | 5.6 |
| l. 579 | R-05 |
| l. 592 | Paso 6 |
| l. 689-716 | La tabla misma |

  No encontré cambios sin declarar.
- **AÑ-1 (b), con las palabras del humano.** El texto es «no les ha asignado cero y que no entregaron una reposición de ese examen, la tuvieran autorizada o no». Sale la letra (a) y no quedan variantes.
- **O-11, con las palabras del humano.** El texto es «alumnos con una aplicación individual de un examen que cuenta para la calificación general que todavía no abre». El calificativo «de un examen que cuenta» viene de la glosa del orquestador en `encargo-del-humano.md`. Restringe con el mismo predicado que el añadido y no agrega casos: la aplicación individual de un extraordinario no se nombra, coherente con RN-14.
- **El resto de lo que pedía la tercera pasada:**
  - O-12 (aviso, l. 92-93): resuelta. «Cómo se cerró» ya está en la viñeta de la calificación, y concuerda con la l. 100 y con la parte 1, punto 3.
  - Detalle 1 (mensaje, punto 6, «hasta que se califiquen»): resuelto.
  - Detalle 3 (la propuesta O-01 para 2b): resuelto.
  - Detalle 4 (la l. 6 del aviso): resuelto.
  - Detalle 2: lo registra el orquestador en `aprobacion.md` l. 38.

### 3. La aplicación, texto por texto
- **Simulación.** `docs08rev4/scripts/aplicar4.py` es mi script de la tercera pasada, con los números de línea de la Enmienda 3 y los textos únicos de P-29, P-30 y D-36. Lo apliqué en el orden del paso 6 sobre copias de `df78a51` (las huellas de la base coinciden con `aprobacion.md` l. 7).
  - Resultado: 48 anclas contadas, cada una una sola vez, y ningún error.
  - La copia de PRD, ARCHITECTURE y ESSENTIALS es **idéntica byte por byte** a la del árbol: `f5e517ca…`, `61c684b3…` y `106a850f…`.
  - Huellas en `docs08rev4\sims.sha256`.
- **`ESTADO.md`, sección 3.** Los 2 hunks de la simulación (6 líneas ±: T-01 a T-04) aparecen tal cual entre los 7 del árbol.
- **Quién editó qué.** Del arquitecto, entre `7f7a1844` y el árbol, el orquestador solo tocó cuatro lugares:
  - el encabezado;
  - la l. 248 (§2);
  - la 2b;
  - la §4.

  Antes de la aplicación, entre `df78a51` y `81e432f9`, había tocado el encabezado, §1 y §2. La sección 3 es solo del arquitecto. Coincide con DH-46 (a).

### 4. DOC8-01 a DOC8-09 sobre los documentos reales
- **DOC8-01 y DOC8-02:** pasan (puntos 1 y 2).
- **DOC8-03 (muestreo):** R2 l. 13, 19, 20 y 31 dicen lo que la parte 3 del aviso les atribuye.
- **DOC8-04:** todas las apariciones son legítimas:
  - E-01 («no hay exentos»);
  - D-35 (nota e historial) y D-36;
  - PRD l. 191 (P-28), l. 213 (RF-79 y su cita), l. 226 y 228 (retirados), l. 345 (RN-14), l. 429 (P-26) y l. 476 (P-27).
- **DOC8-05:**
  - 23 filas, de RF-72 a RF-74 y de RF-78 a RF-97, en las l. 209-231;
  - RF-92 y RF-94 dicen «Retirado (DOCS-08)», con «—»;
  - título: `### 4.8 Exámenes (DOCS-06; DOCS-07; DOCS-08)`;
  - RF-71 (l. 189) y RN-10 dicen «ni bancos de preguntas» y no nombran la materia;
  - ningún enlace apunta al ancla del título: `#48-` solo aparece en `docs/trabajo/`, como historial.
- **DOC8-06:**
  - ninguna marca `[DH-` en los cuatro documentos;
  - D-36 con fecha 2026-12-15 y sin `__`;
  - «Provisional» solo en RF-82 (l. 216) y §11 (l. 476).
- **DOC8-07:**
  - los PC vivos son PC-18 a PC-23, PC-26 y PC-27;
  - «Pendiente por confirmar (PC-» solo en tres lugares: RF-83 (PC-23), RF-84 (PC-19) y RF-96 (PC-20);
  - PC-28 no aparece.
- **Grep de las cinco palabras** en las líneas agregadas: solo apariciones legítimas (las nuevas reglas, el historial de D-35 y las filas retiradas).
- **Tablas:**
  - ninguna fila nueva con otro número de columnas;
  - las 2 de `ARCHITECTURE.md` (l. 236 y 244) y las 2 de `ESTADO.md` (l. 706 y 707) ya estaban así en `df78a51`.
- **DOC8-08 y DOC8-09:** punto 7.

### 5. `docs/ESTADO.md`, lo que lleva el orquestador
- **Encabezado:** 31 paréntesis que abren y 31 que cierran, y 10 `**`.
- **Hechos de git (`git log`):**
  - `80a0a78` (2026-12-15 08:43);
  - merge `df78a51` del PR #46 (08:44).
- **Todo coincide con la bitácora:** la fila de §1, el párrafo de DOCS-07 («Hecho: … leídos por el orquestador con `git log`»), el de DOCS-08, la viñeta 2b (la propuesta O-01 completa, más dónde quedaron las reglas) y la línea de §4.
- **Al cerrar, cambia el estado.** Textos que deben cambiar:
  - **Encabezado (l. 5):** «DOCS-08 (esas respuestas, solo documentos) aprobado por el humano el 2026-12-15 y aplicado a los documentos, en revisión final del manager, en la rama…» pasa a «DOCS-08 (esas respuestas, solo documentos) cerrado el 2026-12-15 con la revisión final del manager, APROBADO CON OBSERVACIONES, en la rama `docs/docs-08-respuestas-al-segundo-cuestionario` desde `main` = `df78a51`; pendiente el commit del humano; el aviso de cámara y datos y el mensaje de cierre, listos para enviarse al colegio; secciones 1, 2, 2b, 3 y 4.»
  - **§2 (l. 248), título:** «aprobado por el humano el 2026-12-15 y aplicado a los documentos; en revisión final del manager» pasa a «cerrado el 2026-12-15 con la revisión final del manager, APROBADO CON OBSERVACIONES; pendiente el commit del humano».
  - **§2 (l. 248), «Recorrido»:** después de «…T-01 a T-04 en la sección 3 de este archivo)», agregar «; revisión final, APROBADO CON OBSERVACIONES (O-13 a O-15, de este archivo y de la bitácora, corregidas por el orquestador)».
  - **§2 (l. 248), antes de «Bitácora en `aprobacion.md`»:** agregar «**Pendiente:** el commit y el PR del humano, y enviar al colegio el aviso (partes 1 y 2) y el mensaje de cierre.»

### 6. Coherencia entre documentos
Revisé el PRD (§4, RF-71, §4.8, RN-10, RN-13, RN-14, §9 y §11), E-01, ARCHITECTURE (§14, §19, D-35 y D-36) y la sección 3 de `ESTADO.md`.
- No encontré contradicciones:
  - el banco es de la clase y de cada maestro;
  - se trae con copia y el admin, desde cualquier banco;
  - duplicar no copia y borrar se lleva los bancos;
  - hay un único final, obligatorio y sin exentos;
  - la reposición distinta suma los puntos del original;
  - más de 120 minutos, solo el admin, hasta el máximo;
  - DH-43 (a′) está en RF-96, RN-14, E-01 y D-36, con la clase archivada en RF-96 y D-36;
  - el añadido está en RF-82, RN-13 y D-36, con el mismo texto.
- **Las seis decisiones de arranque se respetan:**
  - sin «Provisional» (RF-82, §11 y D-36);
  - clase = materia (P-01, RF-72, A-01, E-01 y D-36);
  - sin exentos;
  - único final;
  - reposición para cualquier ordinario y para el extraordinario (RF-83 y el mensaje);
  - las copias de seguridad, para DEPLOY (RF-96 y fila T-03).
- **ESSENTIALS solo trae reglas:** «El modelo, las rutas, los eventos y el trabajo diferido del cierre los fija el plan de EXAMENES».
- **Ningún documento trae código, modelo de datos ni SQL.** T-04 nombra `archivos.copia_de` y `COPIAR_OBJETOS`, que ya existen, como asunto que el plan de EXAMENES decide. No es un modelo nuevo.

### 7. Los dos entregables para el colegio
- **Aviso: SÍ, listo para enviar.**
  - Qué se envía: el título y el bloque de las l. 3-4 («BORRADOR PENDIENTE DE APROBACIÓN DEL COLEGIO. Versión 0.1…»), la parte 1 y la parte 2, que cierra con «*Versión 0.1 · borrador*».
  - Qué se quita: la l. 6 y la parte 3.
  - Lleva tres huecos: [PLAZO DE RESPUESTAS], [PLAZO DE INCIDENCIAS] y [CADUCIDAD DE LAS COPIAS DE SEGURIDAD]. Los tres se nombran en la parte 1.
  - DOC8-08 no da resultados en la parte 2. «Servidor» solo aparece en la parte 1, punto 7, una nota para el colegio y no texto del alumno.
  - Cotejé cada viñeta de la parte 2 con el PRD aplicado. Todas coinciden: RF-74, RF-81, RF-82, RF-84 a RF-90, RF-95, RF-96 y RNF-14 («Google Chrome de computadora»).
  - O-12 está corregida y no promete nada de más.
- **Mensaje: SÍ, listo para enviar.**
  - Qué se envía: desde «**Asunto:**» hasta la firma.
  - Qué se quita: la l. 3 y el separador de la l. 5.
  - La firma es un hueco, «[Firma]», que llena el humano.
  - Trae lo que pidió el humano:
    - clase = materia (punto 1);
    - cómo se reutiliza el banco (punto 2);
    - la reposición también para parciales (punto 3);
    - sin «Provisional», con su razón (punto 5);
    - los cuatro datos.
  - Los puntos 4 y 6 coinciden con RF-79, RF-91 y RF-96.
  - DOC8-09 no da resultados en el texto que se envía. No hay «?» ni «¿» y tiene 550 palabras.
  - No pregunta nada: pide datos.

### 8. Pruebas que leen documentos
Hice un `rg` de lecturas de `docs/` desde `frontend/src`, `backend/src`, `backend/test` y `shared/src`.
- La única prueba que lee un documento es `frontend/src/styles/tokens-r1.ataque.test.ts`, que lee `docs/DESIGN.md?raw`, y `DESIGN.md` no cambió.
- Lo demás son comentarios que citan `AGENTS.md` o `CLAUDE.md`, que tampoco cambiaron.
- No hace falta correr ninguna suite.

### 9. Proceso y bitácora
- **`aprobacion.md` registra:**
  - la aprobación (l. 29-32);
  - las decisiones, el añadido y la autorización con mención expresa de los dos `ARCHITECTURE*.md`;
  - las dos respuestas (l. 39);
  - las tres enmiendas, con sus huellas y sus copias;
  - las huellas de `encargo-del-humano.md` (l. 38);
  - los documentos tras la aplicación (l. 42);
  - el cotejo del orquestador contra `sim-b` (l. 43).
- **Quién editó qué coincide con DH-46 (a)** (punto 3).
- Lo que le falta está en O-14.

### Problemas que bloquean
Ninguno.

### Problemas que no bloquean
- **O-13 · La viñeta de DOCS-08 en 2b cita un rango que incluye requisitos de otra sección.**
  - Dónde: `docs/ESTADO.md` l. 285, «PRD §4.8 (RF-72 a RF-97, con RF-92 y RF-94 retirados)».
  - Por qué importa: RF-75 a RF-77 son de ENVIVO y viven en §4.7, no en §4.8. El tablero dice «solo hechos verificables».
  - Qué se espera: «PRD §4.8 (RF-72 a RF-74 y RF-78 a RF-97, salvo RF-92 y RF-94, retirados), RF-71, RN-10, …», como D-36 y P-28. La l. 5, de DOCS-07, es historial y no se toca.
- **O-14 · A la bitácora le faltan cinco cosas.**
  - Dónde: `aprobacion.md` l. 44.
  - Por qué importa: es el historial del encargo (`AGENTS.md`, "Reglas del equipo"), y el commit debe poder reconstruirse desde ella.
  - Qué se espera, al cerrar:
    1. Las ediciones del orquestador en `ESTADO.md` antes de la aplicación: el encabezado, la fila de DOCS-07 en §1 y los párrafos de DOCS-07 y DOCS-08 en §2. La l. 44 solo nombra las posteriores.
    2. La huella de `ESTADO.md` tras sus ediciones: `e5a816a4763a81fff879b9109ba7466936852f3993e54881008a559fd302e56d`, 1390 líneas. Y la final, después de los cambios del cierre (punto 5 y O-13).
    3. Esta revisión final: el veredicto, y las líneas y la huella de `revision.md`.
    4. Que el aviso y el mensaje quedaron listos para enviarse, y qué se quita de cada uno.
    5. Después, el commit y el PR, leídos con `git log`.
- **O-15 · La línea nueva de §4 quedó en un bloque ajeno.**
  - Dónde: `docs/ESTADO.md` l. 776.
  - Por qué importa: está dentro de «Decisiones del humano en ENVIVO (… registradas en `docs/trabajo/ENVIVO-01-clases-en-vivo/aprobacion.md`)», y esa decisión no está en esa bitácora: está en `encargo-del-humano.md` de DOCS-08. Además, rompe el orden de fechas: el 2026-12-15 queda antes de la entrada del 2026-12-10 de DOCS-06.
  - Qué se espera: moverla al final, después de la de DOCS-06, o a una viñeta de primer nivel, «Decisiones del humano en DOCS-08 (registradas en `docs/trabajo/DOCS-08-respuestas-al-segundo-cuestionario/`)». DOCS-06 ya estaba en ese bloque en `df78a51`, así que es un precedente, no un error de este encargo.

### Detalles menores
1. `ESTADO.md` l. 46: la fila de DOCS-07 no trae la fecha de la fusión, como las demás («#46 (merge `df78a51`, 2026-12-15)»).
2. `ESTADO.md` l. 248: el párrafo de DOCS-08 no dice «carril normal», que el de DOCS-07 sí dice.
3. `ESTADO.md` l. 284: la viñeta 2b de DOCS-07 sigue diciendo «Queda pendiente con el colegio el segundo cuestionario». La viñeta siguiente ya lo resuelve. Es opcional cerrarla con «(contestado el 2026-12-15: DOCS-08)».
4. Mensaje, nota interna (l. 3): describe el añadido como «alumnos en «No presentó»», sin la aplicación individual de O-11. Es interno y no se envía, así que es opcional.
5. RF-82 y RN-13: «una aplicación individual de un examen que cuenta para la calificación general que todavía no abre» se entiende, pero «que todavía no abre» queda lejos de «aplicación individual». No se cambia: es el texto aprobado literal. El plan de EXAMENES lo lee junto con la viñeta O-11 del plan (3.1), que es más clara.

### Desacuerdos arbitrados
Ninguno. No hay tester, y el arquitecto aplicó lo que el humano decidió.

### Documentos a actualizar
- **`docs/ESTADO.md`** (el orquestador):
  - el estado de DOCS-08, a «cerrado», en el encabezado y en §2 (punto 5);
  - O-13 y O-15;
  - de forma opcional, los detalles 1 a 3.
- **`aprobacion.md`** (el orquestador): O-14.
- **Nada más.** `docs/DESIGN.md`, `AGENTS.md` y `CLAUDE.md` no cambian: no hay patrón visual ni regla de proceso nueva, y la de los comandos de git quedó en `ESTADO.md` §4.

### Qué sigue
- **Con el colegio, antes del primer examen con alumnos** (fila T-01 de `ESTADO.md` §3): cuatro datos, y ninguno frena la construcción.
  - aprobar el aviso (PC-19);
  - los dos plazos (PC-20);
  - el máximo de minutos (PC-23);
  - el criterio del acta del extraordinario (PC-22).
- **Para el plan de EXAMENES** (fila T-04):
  - cómo se autoriza la clase de origen de RF-97 sin escribir la verificación en el handler;
  - la copia de las imágenes;
  - si corregir una clave ofrece corregir también la pregunta del banco;
  - si el examen distinto de reposición puede repetir preguntas;
  - además, el diálogo de archivar (DH-36 y el añadido con AÑ-1 (b) y O-11) y R-04.
- **ADMIN-02** (T-02): los plazos y el máximo de minutos, en la pantalla de configuración, si el humano lo pide.
- **DEPLOY** (T-03): fijar cuándo caducan las copias de seguridad e informar al colegio. Ese dato llena el tercer hueco del aviso, que cambia de versión.

### Comandos que corrí
- **Estado del árbol y huellas:**
  - `git status --porcelain --untracked-files=all`, `git diff --stat df78a51`, `git diff --numstat df78a51` y `git log --oneline -5` (con fechas);
  - `sha256sum` y `wc -l` de la carpeta, de los cuatro documentos y de las copias `.e2` y `.e3`.
- **"No se toca":** `git diff --quiet df78a51 -- frontend backend shared infra .claude AGENTS.md CLAUDE.md docs/DESIGN.md docs/trabajo/DOCS-06-requisitos-de-examenes docs/trabajo/DOCS-07-respuestas-del-colegio`.
- **Cotejo de la Enmienda 3:** `git diff --no-index --numstat` y `-U0` de los tres archivos contra `.e2` (`docs08rev4\plan-e3.diff`).
- **Simulación:**
  - `git show df78a51:docs/{PRD,ARCHITECTURE,ARCHITECTURE-ESSENTIALS,ESTADO}.md` a `docs08rev4\base`;
  - `python -I docs08rev4\scripts\aplicar4.py`;
  - `sha256sum` de la salida.
- **`ESTADO.md`:**
  - `git diff --no-index -U0` de la base contra la simulación, y `git diff -U0 df78a51 -- docs/ESTADO.md` (`docs08rev4\estado.diff`);
  - `git diff --no-index -U0` de `docs08rev3\sim-b-estado-de-trabajo\ESTADO.md` y de `docs08rev3\base\ESTADO.trabajo.md` contra el árbol y contra la base (quién editó qué);
  - el conteo de paréntesis del encabezado.
- **`encargo-del-humano.md`:** la búsqueda del prefijo con huella `53c720d8`.
- **Las búsquedas de DOC8-04 a DOC8-09:**
  - el grep de las cinco palabras sobre las líneas agregadas;
  - el conteo de columnas de las tablas de los cuatro documentos, contra `df78a51`;
  - `rg "#48-|PRD\.md#"`;
  - `rg` de lecturas de `docs/` en el código y en las pruebas;
  - lectura de R2 l. 13, 19, 20 y 31.

### Resumen para el humano
1. **APROBADO CON OBSERVACIONES. Nada bloquea.**
2. Los documentos dicen exactamente lo que aprobaste: lo comprobé aplicando yo el plan sobre la versión de `main` y comparando byte por byte. Coinciden.
3. Tus dos respuestas están en RF-82, RN-13 y D-36:
   - AÑ-1 (b): también se nombra a quien tuvo una reposición autorizada y no la entregó;
   - O-11: también, a quien tiene una aplicación individual que todavía no abre.
4. No se tocó nada fuera de los cuatro documentos y la carpeta, y ninguna prueba lee lo que cambió: no hizo falta correr suites.
5. **El aviso de cámara y datos está listo para enviar:** partes 1 y 2, como «Versión 0.1 · borrador», sin la l. 6 ni la parte 3.
6. **El mensaje de cierre está listo para enviar:** sin su nota interna, y con tu firma en lugar de «[Firma]».
7. El orquestador debe hacer tres ajustes menores en `ESTADO.md`:
   - pasar DOCS-08 a «cerrado»;
   - corregir un rango de requisitos (O-13);
   - mover la línea de los comandos de git a su bloque (O-15).
8. También completa la bitácora (O-14).
9. Lo que sigue:
   - el colegio debe cuatro datos, que no frenan la construcción;
   - DEPLOY fija la caducidad de las copias de seguridad;
   - el plan de EXAMENES decide los cuatro puntos técnicos de la fila T-04.
