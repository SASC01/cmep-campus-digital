# Revisión del Manager — DOCS-07 · respuestas del colegio — plan

## Revisión de plan — DOCS-07 (2026-12-11)

Veredicto: **CAMBIOS REQUERIDOS** (regresa al arquitecto antes de presentar las DH al humano: M-01 y M-02 cambian opciones que el humano va a decidir, y M-03 y M-04 agregan decisiones que faltan).
Verificación propia: lint no aplica · test no aplica · build no aplica (solo documentos; ninguna prueba lee lo que cambia, ver §8). No se corrió ninguna suite.

Revisado: `plan.md` (711 líneas, SHA-256 `8fd98f3e…a180f9`) y `preguntas-para-el-cliente-2.md` (100 líneas, `8bbb02b4…3f01a58`), los dos con el hash que dio el orquestador. `documento-del-cliente-v2.md` sigue con `1132eab9…40e4` (DOC7-02). `docs/PRD.md`, `docs/ARCHITECTURE.md` y `docs/ARCHITECTURE-ESSENTIALS.md` idénticos a `1651abc`; `docs/ESTADO.md` solo con el cambio del orquestador (3 líneas más, 1 menos).

### Lo que está bien (comprobado, no de memoria)
- **4.1:** mi `diff` del documento anterior (sin su nota de 2 líneas: 68 líneas, `d1680e4d…1fd`) contra v2 da 6 líneas quitadas y 17 agregadas, en los bloques `14c14`, `32c32`, `40c40`, `42,43c42,53`, `67c77` y `68a79`: coincide con `comparacion-de-versiones.md` y con C-01 a C-07 del plan. Tabla de pruebas: 16 filas antes, 17 ahora (`grep -c '^| '`: 17 y 18 con el encabezado); cambian la 15 (l. 77) y la 17, nueva (l. 79). La frase quitada «Distingue la razón del cierre de la calificación.» está bien detectada (DH-20).
- **Tabla 1.2:** las 21 partes; la opción recomendada en C1 coincide en las 21 con `preguntas-para-el-cliente.md` de DOCS-06; la clasificación del asesor está bien transcrita; cada cita de v2 que muestreé (l. 3, 7, 8, 11, 14, 15, 22, 23, 30, 32, 36, 42 a 53, 71, 77 y 79) dice lo que el plan le atribuye. Lo de «obligatorio» en la 10 (no es literal) es correcto.
- **4.2:** PC-01 a PC-16 cerradas, con añadido o abiertas con motivo, con la correspondencia pregunta↔PC de la tabla 4.3 de DOCS-06; ninguna lectura de más ni de menos, salvo el matiz de 5b (detalles).
- **4.3:** lo que el plan dice que decidió el humano en DH-03 (con sus dos añadidos), DH-06 (i), DH-10, DH-11, DH-13, DH-16 y DH-17 coincide con `plan.md` (l. 280 a 376) y `aprobacion.md` de DOCS-06.
- **DH nuevas:** DH-18 a DH-35 y DH-03′ tienen opciones, consecuencias y recomendada.
- **Sección 7:** las 43 anclas (inicio y fin incluidos) aparecen exactamente una vez en su archivo de `1651abc` (`grep -cF`), y cada «hoy dice» es literal. RF-92 a RF-96, RN-15+ y RNF-14 están libres fuera de `docs/trabajo/`. Los 17 «PC-xx de DOCS-06» vivos del PRD (l. 62, 163, 205, 209 a 213, 216 a 218, 220, 221, 225, 288, 308, 328 y 336) quedan cubiertos por P-01 a P-27. E-01 solo lleva reglas y decisiones, sin tablas ni columnas, y conserva todas las frases de la viñeta de hoy.
- **§8:** mis búsquedas dan lo mismo: solo `frontend/src/styles/tokens-r1.ataque.test.ts` lee un documento (`DESIGN.md`, que no se toca); 44 archivos de `backend/test` leen archivos, ninguno de `docs/`; `shared/`, nada.
- **Cuestionario 2:** el mismo formato que el de DOCS-06; 30 opciones, 30 con «Implica:»; 8 «Recomendamos» y 5 «Así lo haremos»; sin ids ni jerga (`RF-|RN-|DH-|PC-|gradebook|` y comillas invertidas: sin resultados). Trae todo lo que el humano pidió «como mínimo» en 4.5 (exento, el borrado que alcanza a las calificaciones con la recomendada del asesor, privacidad, plazos, pesos, acta y más de 120 minutos), marcado por bloques. La correspondencia PC-17 a PC-28 ↔ preguntas 1 a 12 coincide.
- **4.6:** coherente con la nota 2 del humano: lo que frena el arranque es del humano (DH-18, DH-19, DH-10′, DH-28 y DH-33); del colegio, nada.
- **Proceso:** carril normal correcto (solo documentos, como DOCS-04 a DOCS-06); sin código, modelo de datos ni SQL; nadie hace commit.

## Problemas que bloquean

### M-01 — Una regla de cálculo inventada va como «informativa»: la reposición con otras preguntas que cuenta «en proporción»
Dónde: `plan.md` l. 317-321 (DH-32), l. 352 (PC-26), l. 698 (R-12: «si no contesta, rige lo escrito»); `preguntas-para-el-cliente-2.md` l. 84-88 (pregunta 10, en «Así lo haremos»).
Por qué importa: el colegio solo dijo «Para otras preguntas, preparar un examen distinto» (v2 l. 46). Lo de «cuenta en proporción a los puntos del original» es una regla de cálculo nueva que nadie pidió. Al enviarla como informativa, el silencio del colegio la aprueba. Eso va contra DH-17 (a) de DOCS-06, que no deja programar ninguna política que afecte calificaciones hasta que el colegio conteste, y contra v2 l. 3 («presenta las decisiones abiertas con sus consecuencias antes de programar una política que afecte calificaciones»). Además falta la opción más sencilla: que el examen distinto **sume los mismos puntos que el original**. La validación de la suma ya existe (RF-73) y así no hace falta ninguna proporción.
Qué se espera: DH-32 con esa opción (la recomiendo como primera); PC-26 como pregunta de verdad, con su recomendada («Antes del primer examen con alumnos», o «Para construir» si cambia el modelo); la pregunta 10 pasa a ese bloque; DH-17 suma PC-26 a lo que no se programa sin respuesta, y la tabla 5 se ajusta.

### M-02 — DH-31: a la aplicación individual le faltan una consecuencia y una opción
Dónde: `plan.md` l. 311-315 (DH-31 (a): «antes o después de la ventana común»); P-15 (RF-83), P-13 (RF-81) y E-01.
Por qué importa: la aplicación individual usa la **misma versión** que el grupo. Si se presenta antes de la ventana común, las preguntas quedan a la vista de un alumno antes que el resto del grupo, y la consecuencia escrita solo menciona ventajas. También falta la forma más natural de dar más tiempo, que no expone nada: empezar a la misma hora que el grupo con una duración mayor, dentro del intervalo y con un cierre propio. La opción (c) la descarta como «13b b)», pero «horario propio» (v2 l. 50) no excluye una misma hora de inicio.
Qué se espera: que DH-31 escriba la consecuencia de presentar antes; que agregue la opción «a la misma hora que el grupo o después, nunca antes», que recomiendo; y que RF-83, RF-81 y E-01 se ajusten a lo que el humano decida.

### M-03 — Falta una decisión: «Publicar puntajes» en una clase archivada
Dónde: DH-30 (l. 304-309), RF-82 (P-14) y DH-26 frente a RN-10 (PRD l. 299: «Es de solo lectura para todos») y RF-69 (l. 187: «El alumno conserva la lectura de sus calificaciones … en "Clases anteriores"»).
Por qué importa: publicar es escribir, y una clase archivada no admite escrituras. Si se archiva una clase con un examen sin publicar, ese alumno ve «Entregado» y una calificación «Provisional» en «Clases anteriores» para siempre, y nadie puede publicar. El documento nuevo obliga a esta decisión (l. 14 y l. 32) y el plan no la trae.
Qué se espera: una DH nueva con sus opciones y consecuencias. Por ejemplo: no se archiva una clase con puntajes sin publicar (como DH-12 con un examen en curso); archivar publica todo; o el Administrador puede publicar en una clase archivada. Debe indicar si cambia el modelo (sección 6).

### M-04 — «Si tu navegador falla, puedes continuar en otra ventana» choca con «cerrar y reabrir cuenta como salida»
Dónde: DH-24 (a), texto del aviso (l. 268); P-16 (RF-84, l. 479: «si el navegador falla, el alumno puede seguir en otra ventana o en otro equipo confirmando el cambio»); RF-95 (l. 509) frente a P-18 (RF-86, l. 488: «cerrar la pestaña y volver a abrir el examen, cuando se identifica, cuenta como una salida»).
Por qué importa: si la pestaña se traba, el alumno la cierra y abre el examen en otra ventana del mismo navegador. RF-86 cuenta eso como salida identificada: gasta la advertencia o, si es la segunda, cierra el intento. Una ventana nueva encima de la pestaña además puede ocultarla o no, según el navegador (RN-11). El aviso que propone el plan presenta ese camino como recuperación sin decir que puede costar una salida. Ni el plan ni el colegio dicen qué pasa con un cierre involuntario (navegador trabado, equipo apagado). Es una regla que afecta el cierre de un intento.
Qué se espera: decidir ese caso (DH o pregunta al colegio). Las salidas posibles: cuenta como salida y el aviso lo dice; va «para revisión» sin penalizar (la lectura de «señal ambigua», l. 43); o solo el cambio a otro equipo es recuperación sin costo. Después, alinear el aviso, RF-84, RF-95, RF-86 y la pregunta 11.

### M-05 — RF-92 contradice RF-71 y RN-10: «duplicar copia la materia»
Dónde: DH-28 (a) (l. 293) y RF-92 (P-22, l. 506) frente a RF-71 (PRD l. 189) y RN-10 (l. 301: «Duplicar copia **solo** el nombre, la descripción, los recursos de aprendizaje, las secciones … y sus categorías ponderadas»), que el humano decidió en P-10 y DE-03.
Por qué importa: el plan agrega «copia su materia y deja el ciclo por elegir» sin tocar RF-71 ni RN-10, así que el PRD quedaría diciendo las dos cosas.
Qué se espera: que la sección 7 cambie también RF-71 y la viñeta de RN-10, con su ancla única, o que RF-92 se escriba como excepción explícita. Que el «Se toca» y DOC7-05 lo reflejen.

## Problemas que no bloquean

- **O-01 · La exportación lleva puntajes sin publicar (DH-26 (a)).** La razón de P-13 en RF-65 es que «un archivo descargado sale del control de la plataforma y puede reenviarse». Con (a), el .xlsx incluye puntajes ocultos. No viola v2 l. 14 (el archivo no es del alumno), pero va contra su intención. Propuesta: que DH-26 diga en su consecuencia que el archivo los lleva y que marque «sin publicar» en esas columnas, como opción o como regla de EXAMENES.
- **O-02 · La pregunta 11 (otra pestaña) también toca el cierre de un intento.** Sale de dos reglas del propio colegio (l. 36 y l. 51), así que su lugar como informativa se puede defender. Pero R-10 reconoce que «quizá no lo previó». Hay que resolverla junto con M-04 y, por lo menos, no dar por aceptado su silencio (R-12).
- **O-03 · ¿Es corto?** Con 12 preguntas y 1,967 palabras, frente a 3,192 del primero, sí lo es. La pregunta 12 es la que menos aporta: el colegio ya dijo «cuando lo decida», y la restricción del cierre común casi no protege nada, porque publicar no muestra el desglose. Se puede quitar. La 8 y la 9 sí sirven: el colegio supone un botón y una lista de navegadores que no existen. Con M-01, la 10 deja de ser informativa.
- **O-04 · La razón de DH-30 (a) es débil.** «Un alumno que ya entregó podría pasar su puntaje a quien todavía presenta»: el puntaje solo no revela ninguna respuesta. La restricción no hace daño. Basta con corregir el argumento.

## Detalles menores
- **1.2, fila 5b:** la recomendada de C1 era «a, salvo que su asesor indique un plazo; en ese caso, b con ese plazo». El colegio eligió esa b condicional, por tipo de registro y sumando las calificaciones (que la b conservaba). Decir que «se aparta» es cierto solo a medias; lo nuevo de fondo es lo de las calificaciones, y eso el plan sí lo señala.
- **Pregunta 2, «Por qué»:** «ustedes pidieron borrar … las calificaciones» lee un poco de más. El colegio dijo «fija la conservación de respuestas, calificaciones e incidencias». Mejor: «ustedes incluyeron las calificaciones entre los registros con plazo».
- **Respaldos:** lo borrado por plazo sigue en los respaldos diarios (RNF-11) hasta que estos vencen. Conviene una línea en RF-96 o en el «Implica» de la pregunta 4.
- **RF-78 (P-11):** con DH-19 (b), «Un parcial impartido es uno habilitado en el ciclo de la clase» debe decir de qué banco: el banco con que se prepara el examen.
- **ESTADO, líneas:** el plan dice que sus líneas son de `1651abc`, pero T-01, T-02 y T-03 están en las l. 707, 708 y 710 de `1651abc`. Las 709, 710 y 712 son de la copia de trabajo. Las anclas son únicas, así que no afecta.
- **DOC7-04:** su lista de PC pendientes incluye PC-28, que no es un pendiente, y deja fuera PC-21, que P-29 sí cita.
- **DH-33:** `docs/ESTADO.md` §4 dice que `docs/ARCHITECTURE*.md` los aplica el orquestador. DH-33 (a) se apoya en el precedente de DOCS-06, donde lo autorizó el humano. Conviene citarlo para que la autorización escrita cubra esa excepción.
- **Sección 6:** «DH-22 … cambia textos y pantallas, no el modelo» es cierto solo con (a); con (b) hay solicitudes guardadas.
- **§4.8:** el título sigue diciendo «(DOCS-06)», y P-04 podría agregar DOCS-07.

## Desacuerdos arbitrados
- **Arquitecto y asesor del humano:** no hay desacuerdo de fondo. El cotejo del arquitecto es correcto y más fino que el del asesor (8b, 13b, la frase quitada de l. 32 y 5b con las calificaciones).
- **Mis discrepancias con las recomendaciones:** DH-32 (M-01: otra opción y pregunta real al colegio); DH-31 (M-02: «nunca antes del grupo»); DH-24 (M-04: el aviso). En DH-26 (a) coincido, con O-01. En DH-30 (a) coincido, con M-03 y O-04. Coincido con DH-18 (a), DH-19 (b), DH-20 (a), DH-21 (a), DH-22 (a), DH-23 (a), DH-25 (a), DH-27 (a), DH-28 (a) (con M-05), DH-29 (a), DH-33 (a), DH-34 (a), DH-35 (a) y DH-03′ (a); DH-03′ es de bajo valor y también se podría dejar a NOTIFICACIONES sin DH.

## Documentos a actualizar
Los de la sección 7 del plan, más RF-71 y RN-10 (M-05). Ningún cambio a `CLAUDE.md`, `AGENTS.md` ni `docs/DESIGN.md`.

## Comandos que corrí
- `sha256sum` y `wc -l` sobre la carpeta de DOCS-07; `git status --short`; `git diff --stat 1651abc`; `git diff --quiet 1651abc -- docs/PRD.md docs/ARCHITECTURE.md docs/ARCHITECTURE-ESSENTIALS.md`.
- `git show 1651abc:docs/<archivo>` hacia el scratchpad, y `grep -cF` / `grep -nF` de las 43 anclas de P-01 a P-29, E-01, A-01 a A-03 y T-01 a T-04 (todas: 1).
- `tail -n +3 …/documento-del-cliente.md | sha256sum` (`d1680e4d…`) y `diff` contra v2 (`grep -c '^<'` 6, `'^>'` 17).
- `grep -n` de «pendiente por confirmar» y de `PC-\d\d … DOCS-06` en el PRD de `1651abc`; `grep -rnE "RF-9[2-9]|RN-1[5-9]|RNF-1[4-9]" docs` fuera de `docs/trabajo/` (sin resultados).
- Las siete búsquedas de §8 del plan con `rg`, más `rg -ln "docs/"` en scripts y configuración.
- Sobre el cuestionario 2: `grep -c 'Implica:'` (30), opciones (30), «Recomendamos» (8), «Así lo haremos» (5), la búsqueda de ids y jerga (solo «seguimiento», palabra del colegio) y `wc -w` de los dos cuestionarios.

## Para el humano
1. **Lo que decides tú (cuando vuelva el plan corregido):** DH-18 (aceptar en bloque las reglas del colegio), DH-19 y DH-28 (habilitación de parciales; materias y ciclos), que frenan el modelo de EXAMENES, y DH-33. Las demás DH se pueden decidir en bloque en la recomendada, salvo las tres de abajo.
2. **El borrado por plazo (PC-18):** coincido con tu asesor y con el arquitecto. Hay que borrar respuestas e incidencias y conservar la calificación. Si el colegio dice que también se borran las calificaciones, cambia la calificación general de clases ya terminadas, también en «Clases anteriores» (RF-69, RN-10). Mientras no conteste, no se borra nada.
3. **El promedio «provisional» (DH-26):** coincido con la (a). El maestro, el gradebook, la exportación y el alumno en riesgo usan todo, y el alumno ve su calificación sin lo no publicado, marcada «Provisional». Riesgos: un alumno puede salir «en riesgo» para el maestro por un examen que él todavía no ve, y el Excel lleva los puntajes ocultos y se puede reenviar (O-01).
4. **Donde discrepo del arquitecto:**
   - **Reposición con otras preguntas (M-01):** «cuenta en proporción» es una regla de cálculo que nadie pidió y se enviaría como «así lo haremos». Propongo exigir que el examen distinto valga los mismos puntos que el original y preguntarlo al colegio de verdad.
   - **Aplicación individual (M-02):** con la misma versión, presentarla antes que el grupo filtra las preguntas. Propongo «a la misma hora que el grupo o después, nunca antes».
   - **Navegador trabado (M-04):** el aviso propuesto dice «puedes continuar en otra ventana», pero cerrar y reabrir cuenta como salida. Hay que decidir qué pasa con un cierre involuntario.
5. **Faltan dos decisiones:** qué pasa al archivar una clase con puntajes sin publicar (M-03: el alumno vería «Provisional» para siempre) y que duplicar una clase copie la materia, lo que cambia una regla tuya de ADMIN-01 (M-05).
6. **El cuestionario 2** es corto (12 preguntas, unas 2,000 palabras frente a 3,200 del primero) y está bien redactado. No está listo para enviarse: hace falta corregir la 10 (M-01) y la 11 (M-04), y la 12 se puede quitar (O-03).
7. **Para el plan de EXAMENES no falta nada del colegio:** basta con tus decisiones en DH-18, DH-19, DH-10′ y DH-28. El modelo completo necesita además DH-25, DH-27, DH-29 a DH-32, DH-34, DH-35 y la nueva de M-03.

---

# Revisión de plan, segunda pasada — DOCS-07 (2026-12-11)
Veredicto: **APROBADO CON OBSERVACIONES** (O-05 a O-07; caben en la enmienda que quita las marcas `[DH-xx]` y ninguna frena la decisión del humano).
Verificación propia: lint no aplica · test no aplica · build no aplica (solo documentos; §8 sin cambios: ninguna prueba lee lo que cambia).

Revisado: `plan.md`, 780 líneas, `e32d324f44251539733e1cd49055b7a17bdc6b075453913229d5dd3b4e131455`; `preguntas-para-el-cliente-2.md`, 101 líneas, `8478b50756faa7f3003945022a4116a86dde8232e1244daf530f498b0dd3f62b`. Las copias de la primera versión del scratchpad (`docs07/*.v1`) tienen los hashes que revisé en la primera pasada (`8fd98f3e…80f9` y `8bbb02b4…1a58`).

## Cotejo del diff
- `git diff --no-index` contra las copias: el plan, 159 inserciones y 90 borrados en 66 hunks; el cuestionario, 30 y 29 en 14 hunks. Son las cifras del orquestador.
- Recorrí cada hunk con `--word-diff`. Todos caen en una fila de la tabla «Correcciones tras la revisión del manager» o en su párrafo «Otros cambios». Ninguno cambia un «hoy dice» de la sección 7, salvo las líneas de T-01 a T-03. Ningún cambio queda sin declarar.
- Única marca sin nombrar: `[DH-17]` en el encabezado de P-27. Está dentro del hunk que la tabla declara para P-27 (M-01); es un detalle.

## Hallazgos de la primera pasada, uno por uno
| Hallazgo | Estado | Comprobación |
|---|---|---|
| M-01 | Resuelto | DH-32 (a): misma suma de puntos, sin regla nueva; la proporción pasa a (b). PC-26 es pregunta de verdad (pregunta 3, «Para construir»). DH-17, punto 6. RF-83 y RN-14 ya no deciden cómo cuenta: queda pendiente PC-26 y por omisión no se programa. |
| M-02 | Resuelto | DH-31 (a): «a la misma hora que la ventana común o después, nunca antes», con la consecuencia; la anterior pasa a (b), con el riesgo escrito. RF-83, E-01, D-35 y las variantes de RF-81 y RN-13, alineados. |
| M-03 | Resuelto, con O-05 | DH-36, con cuatro opciones y consecuencias; RF-82 y RN-13 con su frase y `[DH-36]`. |
| M-04 | Resuelto | DH-37, con tres opciones; el aviso ya no promete «seguir en otra ventana» sin costo. RF-84, RF-86 y RF-95 alineados; pendiente PC-27 en RF-86. |
| M-05 | Resuelto | P-31 (RF-71) y P-32 (RN-10). DH-28 (a′) por si el humano no quiere tocar su regla de ADMIN-01. DOC7-05 lo comprueba. |
| O-01 | Resuelto | DH-26 (a) con el encabezado «sin publicar» y la consecuencia; variante (a2) que deja fuera lo no publicado. RN-14 y E-01 con su variante. |
| O-02 | Resuelto | PC-27 es pregunta de verdad, con respuesta expresa (pregunta 9 y la introducción). R-12 lo dice. |
| O-03 | Resuelto | PC-28 retirada sin renumerar; sale del cuestionario y de P-29, T-01 y A-03. |
| O-04 | Resuelto | DH-30 (a): el argumento es de orden, no de seguridad. |
| Detalles 1 a 9 | Resueltos | 5b «A medias»; la pregunta 2 reescrita; los respaldos en RF-96 y en la pregunta 5; RF-78 y DH-10 (a′) dicen «en el banco con que se prepara el examen»; T-01 a T-03 en las l. 707, 708 y 710 de `1651abc` (comprobado); DOC7-04 reescrito; DH-33 cita ESTADO §4; la sección 6 trata DH-22 (b) y (c); P-30 cambia el título de §4.8. |

## Lo nuevo
- **Anclas nuevas en `1651abc` (`grep -cF`):** P-30 `### 4.8 Exámenes (DOCS-06)`, 1, l. 203, y es la única en `docs/*.md`. P-31, 1, l. 189. P-32, 1, l. 301. T-01, T-02 y T-03: 1 cada una, en las l. 707, 708 y 710. Ningún enlace apunta al ancla del título de §4.8 (`rg "#4-?8-?ex|#48-ex"`: solo este plan).
- **DH-36 y DH-37, y las opciones nuevas de DH-26, DH-28, DH-31 y DH-32:** cada una tiene opciones, consecuencias y recomendada. Ninguna inventa un requisito. La única regla de cálculo nueva, la proporción, quedó como opción no recomendada y con pregunta al colegio.
- **Coherencia:**
  - Las «Preguntas bloqueantes» nombran DH-36 y DH-37.
  - La tabla de la sección 5 coincide con el cuestionario: PC-17→1, PC-18→2, PC-26→3, PC-19→4, PC-20→5, PC-21→6, PC-22→7, PC-23→8, PC-27→9, PC-24→10 y PC-25→11. Las letras y la recomendada son las mismas.
  - La sección 6 es coherente: del colegio, nada frena el arranque; PC-17, PC-18 y PC-26 frenan subentregas finales.
  - DOC7-04, 05 y 07 están al día.
- **Cuestionario:** 11 preguntas; 32 opciones, las 32 con «Implica:»; 11 «Recomendamos» (una por pregunta o parte) y 2 «Así lo haremos». Va en tres bloques que dicen si frena. La búsqueda de ids y jerga no da resultados; «Publicar puntajes» ya no aparece. Tiene 2,244 palabras, frente a 3,192 del primero. **Está listo para enviarse** en cuanto el humano decida DH-21, DH-22, DH-24, DH-32 y DH-37 en la recomendada; si elige otra opción en alguna, se ajusta la pregunta correspondiente.

## Observaciones nuevas (no bloquean)
- **O-05 · La consecuencia de DH-36 (a) dice de más.** Dice «ningún alumno queda con «Provisional» para siempre por un olvido», pero la misma opción deja archivar con preguntas abiertas sin calificar o con «Pendiente de selección». DH-26 (a) marca «Provisional» mientras haya un examen «Pendiente de revisión». En ese caso el alumno queda con «Provisional» en «Clases anteriores» y nadie puede calificar, porque la clase es de solo lectura. Qué se espera: que la consecuencia lo diga, o una variante que tampoco deje archivar con un examen «Pendiente de revisión» o «Pendiente de selección».
- **O-06 · PC-27 se construye antes de que el colegio la confirme.** DH-17 y RF-86 dicen que «mientras tanto se aplica lo escrito», es decir, la regla literal del colegio. Es transparente y la confirmación se exige antes del primer examen con alumnos. Aun así, es una regla que cierra intentos y se programa antes de la respuesta del colegio, así que el humano debe saberlo al aprobar (ver «Para el humano»).
- **O-07 · Detalle:** DH-33 cita `docs/ESTADO.md` §4 en la «l. 716», que es la línea de la copia de trabajo; en `1651abc` es la 714.

## Comandos que corrí (segunda pasada)
- `sha256sum` y `wc -l` del plan, del cuestionario, de las dos copias `.v1` y de `revision.md`.
- `git diff --no-index --stat`, `-U0` (lista de hunks) y `--word-diff=plain` del plan y del cuestionario contra sus copias.
- `git show 1651abc:docs/{PRD,ESTADO}.md` y `grep -cF` / `grep -nF` de las anclas de P-30, P-31, P-32, T-01 a T-03 y de la línea de ESTADO §4.
- `git show 1651abc:docs/*.md | grep -cF '### 4.8 Exámenes (DOCS-06)'`; `rg -n "#4-?8-?ex|#48-ex"`.
- Sobre el cuestionario: los conteos de «Implica:», opciones, «Recomendamos», «Así lo haremos» y preguntas; la búsqueda de ids y jerga, más `Publicar puntajes`; `wc -w`.

## Para el humano (sustituye a la sección anterior del mismo nombre)
1. **Decisiones que frenan el plan de EXAMENES:** DH-18 (aceptar en bloque las reglas del colegio), DH-19 (la habilitación de parciales es del banco del maestro), DH-28 (materias y ciclos, que el Administrador da de alta) y DH-33 (quién aplica los cambios; tu autorización debe cubrir de forma expresa `docs/ARCHITECTURE*.md`).
2. **El resto se puede decidir en bloque en la recomendada.** Ya no discrepo del arquitecto: tomó mis recomendaciones en DH-31 y DH-32, y agregó DH-36 y DH-37.
3. **Riesgos de las decisiones grandes:**
   - **Borrado por plazo (pregunta 2):** si el colegio elige borrar también las calificaciones, cambia la calificación general de clases ya terminadas, también en «Clases anteriores». Recomendamos conservarlas y, mientras no contesten, no se borra nada.
   - **Promedio «Provisional» (DH-26):** tú y el maestro ven una calificación y el alumno otra mientras haya puntajes ocultos. Un alumno puede salir «en riesgo» por un examen que todavía no ve. El Excel lleva esos puntajes, marcados «sin publicar»; con la variante (a2) quedan fuera del archivo.
   - **Archivar (DH-36):** no se archiva una clase con puntajes sin publicar. Ojo (O-05): con preguntas abiertas sin calificar sí se archiva, y ese alumno queda con «Provisional» para siempre. Puedes pedir que eso también impida archivar.
   - **Navegador que falla (DH-37 y pregunta 9):** todo cierre de pestaña que la plataforma identifica cuenta como salida, aunque sea una falla, y el remedio es que el maestro autorice otro intento. Se construye así antes de que el colegio lo confirme; la confirmación se exige antes del primer examen con alumnos (O-06).
   - **Duplicar una clase (DH-28):** con la recomendada, duplicar copia la materia y eso cambia tu regla de ADMIN-01 (RF-71 y RN-10). Con (a′) tu regla no cambia y hay un paso más al duplicar.
   - **Aplicación individual (DH-31):** nunca empieza antes que el grupo. Quien presenta después corre el riesgo de que le cuenten las preguntas, el mismo que el colegio ya aceptó para la reposición.
   - **Reposición con otras preguntas (DH-32 y pregunta 3):** si el colegio la acepta, vale los mismos puntos que el original y no hay cálculo nuevo. Hasta que responda, la reposición usa las mismas preguntas.
4. **El cuestionario 2** tiene 11 preguntas y está listo para enviarse en cuanto decidas. La pregunta 9 pide respuesta expresa: conviene decírselo al colegio al enviarlo.

---

# Revisión final — DOCS-07 (2026-12-11)
Veredicto: APROBADO CON OBSERVACIONES
Verificación propia: sin `lint`, `test` ni `build`, porque el encargo solo toca documentos y ninguna prueba lee los cuatro que cambian (punto 6). Cotejo mecánico: la aplicación es literal al plan.

Archivos revisados (SHA-256, primeros 16):
- `plan.md` `8eeea46737b8a415` (820 líneas)
- `preguntas-para-el-cliente-2.md` `50cb6dc29fed2545` (107)
- `aprobacion.md` `5cd62a0abdd72306`
- `docs/PRD.md` `cf2f14775172c1d2`
- `docs/ARCHITECTURE.md` `5a4dd8f37e363a72`
- `docs/ARCHITECTURE-ESSENTIALS.md` `9acb75895a71ce6c`
- `docs/ESTADO.md` `5115e43d3166d969`

## Problemas que bloquean
Ninguno.

## Problemas que no bloquean
### O-08 — `docs/ESTADO.md` describe DOCS-07 en dos estados distintos
Dónde:
- Línea 5 (encabezado) y línea 246 (§2) dicen «en curso, en modo plan».
- La viñeta de §2b (línea 280) ya cuenta la aprobación del humano y la aplicación.
- Además, el encabezado abre un paréntesis que no cierra: «Antes, 2026-12-10: (**cambio…». La base tenía 27 paréntesis de apertura y 27 de cierre; hoy tiene 30 y 29.

Por qué importa: el orquestador lee ESTADO al inicio de cada sesión, y estas líneas lo contradicen. Lo que dicen era cierto cuando se escribieron, y el resto de lo agregado es veraz contra la bitácora:
- 14 preguntas contestadas, paso 0 (b), `1132eab9…` y la rama: `aprobacion.md` l. 6-7.
- Las cuatro precisiones y PC-17 a PC-27 y PC-29: coinciden con la aprobación.
- «Ninguna frena el arranque»: plan l. 423.
- La excepción de §4: coincide con la autorización escrita de DOCS-06 y de DOCS-07.

Qué se espera: al cerrar, antes del commit, el encabezado y §2 dicen «plan aprobado y aplicado; revisión final del manager, APROBADO», y el paréntesis queda cerrado. Lo corrige el orquestador; no hace falta otra revisión.

## Verificación por punto
1. **Enmienda 2.**
   - `git diff --no-index` del plan contra `scratchpad/docs07/plan.md.antes-enmienda-2` (`e32d324f…`): 57 hunks, +98/−58. Cada hunk corresponde a una entrada de E2-01 a E2-21.
   - El mismo diff del cuestionario contra `.antes-enmienda-2` (`8478b507…`) solo cambia la línea 3 de la introducción («tres cosas que les informamos») y agrega la pregunta 12.
   - Refleja las cuatro precisiones y resuelve O-05, O-06 y O-07 (detalle en el resumen de la sesión: DH-36 corregida en RF-82 y RN-13; DH-37 «Decidido… antes de la confirmación»; DH-33 cita la l. 714 de `1651abc`).
   - Sin `[DH-` pendientes. Las menciones de `[DH-` en el plan (l. 2, 693, 712 y 758) son de historial o de proceso.
   - «Provisional», mención por mención. Las 29 líneas del plan son historial, citas, opciones no elegidas o negaciones. En los documentos vivos:
     - PRD l. 216 cuenta que el colegio pedía marcarla como provisional.
     - ARCHITECTURE l. 189 es el «nombre provisional» de antes, ajeno al encargo.
     - D-35 la niega.
   - Ningún texto aplicado pone la marca.
2. **Cuestionario.**
   - 12 preguntas y 34 opciones, todas con «Implica:».
   - La pregunta 12 está en «Así lo haremos (informativas)», en lenguaje llano, con «Así lo haremos: a».
   - La correspondencia con la tabla del plan es completa: PC-17 a PC-27 y PC-29, sin PC-28.
   - Listo para enviarse.
3. **Aplicación.**
   - Un guion (`scratchpad/docs07rev/cotejo.py`) leyó las 41 parejas de la sección 7 del plan. Comprobó que cada texto nuevo aparece exactamente una vez y lo reemplazó por el anterior.
   - PRD, ARCHITECTURE y ESSENTIALS vuelven byte a byte a `1651abc`: no falta ni sobra nada (P-01 a P-32, A-01 a A-03, E-01).
   - En ESTADO, T-01 a T-04 se revierten. Quedan solo los cuatro cambios del orquestador (encabezado, párrafo de §2, viñeta de §2b y excepción de §4); su veracidad está en O-08.
4. **Coherencia.**
   - Las menciones de PC-01 a PC-16 en el PRD (l. 163, 213, 216-218, 220, 228, 230, 293 y 473) y en ARCHITECTURE (l. 445) son todas «respondida… en DOCS-07». Ningún «Pendiente por confirmar» de exámenes cita un PC de DOCS-06.
   - Los PC citados van de PC-17 a PC-29, sin PC-28.
   - RF-82 conserva «Mostrar a cada alumno» solo dentro de «Sustituye a…».
   - RF-72 a RF-74 y RF-78 a RF-96: una fila cada uno, sin huecos ni repetidos. RNF-14 aparece una vez. Las 7 filas «RF-04» son RF-04 y RF-04a a RF-04f, de antes.
   - RF-71 y RN-10 copian la materia con el ciclo por elegir, como dice DH-28 (a).
   - ESSENTIALS solo cambia la viñeta de exámenes (1 línea), sin modelo de datos. La l. 445 de ARCHITECTURE sigue «Sin modelo».
   - D-35 (l. 615) está completa, con fecha, decisión y porqué.
   - No encontré contradicciones sin registrar.
5. **No se toca.** `git status` y `git diff --stat 1651abc` muestran solo los 4 documentos (+59/−41), la carpeta de DOCS-07 y `docs/trabajo/DEPLOY-investigacion-vps.md`, que estaba sin seguimiento desde antes y es ajeno. No se tocó código, `CLAUDE.md`, `AGENTS.md`, `docs/DESIGN.md`, `.claude/` ni la carpeta de DOCS-06.
6. **Pruebas que leen documentos.** Las únicas que leen un `.md` son:
   - `tokens-r1.ataque`, que lee `DESIGN.md`;
   - `envivo-01a-r2.ataque`, que lee `README.md`;
   - `bloqueo-usuario` y `higiene-de-pruebas`, que solo excluyen `readme.md` o usan un nombre de ejemplo.

   Ninguna lee PRD, ARCHITECTURE, ESSENTIALS ni ESTADO.

Comandos:
- `git diff --no-index <copia> <archivo>` (plan y cuestionario)
- `git diff -U0 1651abc -- docs/`
- `python cotejo.py`
- `diff --strip-trailing-cr` (ESTADO revertido)
- `grep` de PC, RF, RNF-14, «Provisional», «Mostrar a cada alumno», `[DH-`, «Implica:» y lecturas de `.md` en las pruebas
- `git status --porcelain`
- `git diff --stat 1651abc`
- `sha256sum`

## Detalles menores
Ninguno nuevo.

## Para el humano
1. DOCS-07 queda aprobado. Los cuatro documentos dicen exactamente lo que aprobaste, sin cambios fuera del plan.
2. La marca «Provisional» no aparece en ninguna regla. Se le informa al colegio en la pregunta 12.
3. Duplicar una clase copia su materia (RF-71 y RN-10). Archivar advierte de los exámenes sin calificar, sin impedirlo.
4. El cuestionario 2 tiene 12 preguntas y está listo para enviarse. Ninguna respuesta frena el arranque del plan de EXAMENES.
5. Antes del commit, el orquestador corrige el encabezado y la sección 2 de `docs/ESTADO.md`: todavía dicen «en modo plan» (O-08).
