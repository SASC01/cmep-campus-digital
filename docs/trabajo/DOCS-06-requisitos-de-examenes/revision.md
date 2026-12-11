# Revisión del Manager — DOCS-06 · requisitos de exámenes — plan
Veredicto: CAMBIOS REQUERIDOS
Verificación propia: lint no aplica · test no aplica · build no aplica (solo documentos; por instrucción del orquestador no se corrió ninguna suite ni Docker). Lo que sí corrí: SHA-256 de los cinco archivos de la carpeta; `git diff --quiet 4a9cefc` sobre `docs/PRD.md`, `docs/ARCHITECTURE.md` y `docs/ARCHITECTURE-ESSENTIALS.md` (sin cambios); `grep -c -F` de las 24 anclas de la sección 5; el grep de la sección 6, repetido y ampliado; el grep de DOC6-06 sobre el cuestionario; y un grep de cada mención de exámenes en los documentos vivos.

Revisado: `plan.md` (642 líneas, SHA-256 `a2a60f6b0a4e4ccfabb88437c1334dc2d23b8365351e05e54c20334d07cba436`) y `preguntas-para-el-cliente.md` (133 líneas, SHA-256 `743c9fa3c1ca9f5ff64d41b4ff9a7c1e2cb3497c584560ba6d588d0d9f214204`), contra `documento-del-cliente.md` (SHA-256 `f5a0b6a7…e58`, igual al de `aprobacion.md`), `encargo-del-humano.md` (`594a6683…250`, igual) y la decisión 3 de `aprobacion.md`. Base `4a9cefc`; hoy solo difieren `docs/ESTADO.md` (del orquestador) y la carpeta del encargo.

**Resumen.** El plan es sólido: la traducción del documento del cliente a requisitos es fiel en lo esencial (el recorrido inverso no deja ninguna viñeta ni fila de pruebas sin destino), la tabla de «hoy dice» coincide con el PRD, las 24 anclas son únicas y ninguna prueba lee los documentos que cambian. Los cambios que pido son de dos clases: (1) textos que dan por resuelto lo que está abierto (una definición de "salida" que ya decide PC-10 y PC-11, y una contradicción con ESSENTIALS que el plan deja pasar) y una decisión que queda escondida en la prosa (usar las respuestas por omisión del colegio); (2) el cuestionario, que va a salir tal cual: le faltan las desventajas de las opciones que recomienda, no trata las clases vinculadas como pidió el humano y afirma algo del navegador que no es del todo cierto.

## Problemas que bloquean

### M-01 — La definición de "salida" ya decide PC-10 y PC-11
Dónde: sección 1, RN-11, tercera viñeta («Una salida es que el navegador informe que la página del examen dejó de estar visible»); RF-86 («cuenta como salida que el alumno cambie de pestaña o minimice el examen, es decir, que el navegador informe que la página del examen dejó de estar visible»); texto de A-03 («en un teléfono, una llamada cuenta como salida»).
Por qué importa: según la especificación de visibilidad de páginas, al recargar o cerrar la pestaña la página pasa a "oculta" antes de descargarse, y al bloquear el teléfono o contestar una llamada también (L-02 y L-03 del propio plan). Con esa definición, recargar, cerrar la pestaña, bloquear el teléfono y una llamada **ya cuentan como salida**: es decir, PC-10 (a) y PC-11 (a) quedan escritas en firme en RN-11 y en `ARCHITECTURE.md`, aunque RF-86 diga después que están pendientes. RN-11 es la regla que va a leer el plan de EXAMENES. Además, la definición literal del colegio es otra («Cuenta una salida al cambiar de pestaña o minimizar el examen», DC §3.R1).
Qué se espera: la definición, con las palabras del colegio; el mecanismo técnico, escrito como límite («la plataforma lo detecta cuando el navegador informa que la página dejó de estar visible») y no como definición; y, en RN-11 y en A-03, la excepción explícita: recargar o cerrar la pestaña (PC-10) y el teléfono (PC-11) están pendientes. A-03 debe decir «puede contar», no «cuenta».

### M-02 — DH-02 no trae la lista completa de políticas que afectan calificaciones
Dónde: sección 4.1, DH-02 (diez puntos).
Por qué importa: el humano escribió: «Ninguna política que afecte calificaciones se programa antes de que yo la decida». Confirmar en bloque es una forma válida de decidir (ver "Para el humano"), pero solo si el bloque se ve completo. Faltan reglas del documento que deciden qué respuestas cuentan o cuándo se cierra un intento, y que ya están escritas en firme en la sección 1:
- qué cuenta como salida y que las señales de un mismo episodio se agrupan (DC §3.R1; es lo que dispara el cierre del punto 1);
- la edición bloqueada mientras la cámara está interrumpida, con el reloj corriendo (DC §2.2; el alumno pierde tiempo de respuesta);
- solo se empieza con la cámara activa (DC §1.7; quien no tiene cámara no presenta, que también es PC-15);
- la segunda salida sin internet: se conservan las respuestas de ese instante y, si llega después del cierre, solo se agrega la incidencia (DC §3.R3, fila 13);
- solo cuenta lo pendiente que el servidor reciba dentro del plazo (DC §3.R2, fila 7);
- se califica sobre la versión publicada, aunque el banco cambie (DC §1.4, fila 3);
- el sorteo es uno para toda la clase, con los mismos puntos (DC §1.4, fila 2).
Qué se espera: un criterio escrito («toda regla del documento que cambia qué respuestas cuentan, cuándo se cierra un intento o cuántos puntos vale algo») y la lista completa según ese criterio. Cada punto lleva el RF o la RN donde queda, para que confirmar el bloque se pueda rastrear. Y una frase que diga que DH-02 no cubre las respuestas por omisión del Grupo B (M-03).

### M-03 — Una decisión del humano queda escondida en la prosa: usar las respuestas por omisión del Grupo B
Dónde: sección 4.2, introducción («usarla es decisión del humano») y cada «Respuesta por omisión»; fila 1 de T-03 («las demás, durante EXAMENES, con la respuesta por omisión que el humano acepte»).
Por qué importa: la decisión 3 pide presentar **todas** las DH de producto una sola vez. Esta decide cuándo puede avanzar EXAMENES y si se programan políticas de calificación antes de que el colegio conteste: PC-04 (alumno que no presenta), PC-05 (intento que cuenta), PC-06 (en el valor por omisión, (a), distinto de la recomendada, (b)), PC-08, PC-09, PC-11 y PC-15. Sin número, el humano no la ve en la lista de decisiones, y el plan de EXAMENES podría tomar como permiso una frase de T-03.
Qué se espera: una DH numerada en el Grupo A, con estas opciones y sus consecuencias: no programar ninguna política de calificación del Grupo B hasta que el colegio conteste y construir mientras tanto lo demás; aceptar las respuestas por omisión que el humano elija una por una, con su marca en el requisito y lo que cuesta rehacerlas si el colegio responde otra cosa; o aceptarlas todas. Que T-03 remita a esa DH.

### M-04 — PC-01 y la pregunta 1 no tratan las clases vinculadas (RF-76), como pidió el humano
Dónde: PC-01 (sección 4.2), pregunta 1 del cuestionario y DH-16.
Por qué importa: la decisión 3 dice, literal: «cómo se representan ciclo, materia y parcial **dado RF-76**». PC-01 cita RF-76 en su contexto, pero ninguna opción dice qué pasa con una materia que tiene dos clases (la de origen, en vivo, y la vinculada, asíncrona, cada una con su maestro). La pregunta 1 no lo menciona. El colegio no puede saber, por ejemplo, que con (c) cada maestro tendría su propio banco de la "misma" materia, que con (b) la materia uniría a las dos clases y que, de todos modos, cada clase presenta su propio examen (DH-16). Tampoco se dice la consecuencia de (c) sobre el ciclo: el banco no se reinicia y, en el ciclo siguiente, los seis parciales ya estarán "abiertos". Con DH-10 (a), eso los vuelve "impartidos" para el final, salvo que el maestro ponga 0.
Qué se espera: en PC-01 y en la pregunta 1, una línea por opción sobre la materia con dos clases vinculadas, y la consecuencia de (c) sobre el ciclo siguiente. DH-10 y DH-16 deben decir que dependen de PC-01.

### M-05 — El cuestionario induce la respuesta: las opciones recomendadas van sin su desventaja
Dónde: `preguntas-para-el-cliente.md`, preguntas 1, 2, 5, 7 y 8, y pregunta 14.
Por qué importa: el cuestionario se envía tal cual a alguien sin contexto técnico. En el plan, la recomendada trae su consecuencia; en el cuestionario, varias la pierden justo en la recomendada, mientras las demás sí llevan la suya. Así el colegio elige con la mitad de la información:
- 1 c): sin desventaja (sin ciclos ni reportes por ciclo o materia; los parciales no se reinician solos; dos maestros de la misma materia tienen listas distintas). La a) sí lleva la suya, y la b) dice «la que más tarda».
- 2 a): falta que los parciales y el final pesan por sus puntos dentro de una sola categoría, no con un porcentaje propio cada uno. Es lo que el colegio necesita saber si piensa en «Parcial 1: 20 %».
- 5b a): falta «el alumno ya vio las preguntas».
- 7 a): falta «los alumnos pueden ver cambiar su calificación».
- 8 b): falta que el alumno y el maestro ven calificaciones generales distintas mientras el puntaje está oculto.
- 14 a) mezcla tres decisiones: quién da el texto, el consentimiento de los tutores y **cuánto tiempo se conserva el registro** («se conserva mientras exista la clase y se borra con ella»). La conservación del registro de menores es una decisión propia y queda escondida en una opción.
Qué se espera: cada opción, también la recomendada, con su consecuencia principal en una línea, igual que en el plan. La conservación del registro, como 14b con sus opciones. La correspondencia uno a uno con el Grupo B (tabla 4.3) se revisa después del cambio.

### M-06 — L-02 y la pregunta 10 afirman que el navegador no distingue una recarga de un cierre de pestaña
Dónde: sección 3, L-02 («los dos son "la página se descarga"»); PC-10 (contexto); pregunta 10, «Por qué»: «el navegador no puede distinguir si el alumno recargó la página o cerró la pestaña».
Por qué importa: en el momento de salir es cierto. Pero, hasta donde sé (sin verificar en un navegador: ningún agente los abre), cuando la página vuelve a cargarse en la misma pestaña puede saber si llegó por una recarga o por una navegación nueva (el tipo de navegación que informa el navegador, `reload` frente a `navigate`). Así, una recarga en la misma pestaña se puede reconocer al volver; cerrar y volver a abrir no se confunde con ella. Es un dato que la página informa y que se puede alterar, como todo lo de RN-11. El documento pide aclararlo «cuando el navegador los pueda distinguir» (DC §4.1), y el encargo pide decir «lo que sí se puede garantizar». La pregunta 10 le afirma al colegio, como hecho, algo que es cierto solo a medias, y por eso le ofrece el umbral de 30 segundos como único término medio.
Qué se espera: el arquitecto lo confirma con la especificación (sin navegador) y corrige L-02. Si se confirma, PC-10 y la pregunta 10 lo dicen y consideran la opción «una recarga en la misma pestaña no cuenta; cerrar y volver a abrir sí» (marcada sin verificar por navegador). Si no se confirma, que L-02 diga por qué.

### M-07 — Con DH-06 (a), DOCS-06 deja al PRD contradiciendo a ESSENTIALS hasta el plan de EXAMENES
Dónde: sección 5.3, nota de contradicciones (1), y texto de E-01.
Por qué importa: ESSENTIALS dice «El admin lee las calificaciones y no califica (S-01)» y, en su encabezado, «Si algo aquí contradice a otro documento, manda este». Con DH-06 (a), RF-72 y RF-91 dirán que el Administrador califica exámenes, y E-01 no lo dice. Entre DOCS-06 y el plan de EXAMENES, la regla que manda contradice al requisito, y DOCS-06 introduciría a sabiendas una contradicción entre documentos vivos. El plan lo deja para EXAMENES.
Qué se espera: E-01 lleva la excepción (por ejemplo, «En exámenes, el admin también califica, autoriza otros intentos y elige el que cuenta: excepción a S-01 [DH-06]»), y la fila 3 de T-03 deja de remitirla a EXAMENES. Con DH-06 (b), no cambia nada.

## Problemas que no bloquean
(Se corrigen en la misma enmienda; no piden otra revisión aparte.)

### N-01 — DH-03: "quedan encolados para NOTIFICACIONES" promete más de lo que pasa
Las colas de avisos de hoy retienen sus trabajos 7 días sin consumidor (`RETENCION_COLAS_DE_AVISOS_S = 604_800` en `backend/src/adapters/queue/colas.ts`). Un evento de examen de hoy no se convierte en aviso cuando llegue NOTIFICACIONES (después de DEPLOY): se descarta. La consecuencia de DH-03 (a) debe decirlo así: hasta NOTIFICACIONES, ningún aviso le llega a nadie, y el seguimiento es el único canal. Sin cambiar el fondo, ajustar la redacción de DH-03, RF-87, P-03 y la fila 2 de T-03 («los avisos quedan encolados para NOTIFICACIONES»).

### N-02 — Falta decidir de qué banco sale un examen que prepara el Administrador
RF-73 deja que el Administrador prepare exámenes; DH-08 (a) dice que «cada maestro prepara exámenes con su banco». El Administrador no tiene banco propio en el documento (ve los bancos y agrega preguntas al de un maestro). Hay que decir si elige el banco de un maestro de la clase, tiene uno propio o no prepara sin un maestro. Puede ir en DH-06 o en DH-08, como una opción más.

### N-03 — DH-04 mezcla dos decisiones
El número de encargos (uno o dos) cambia una etiqueta del PRD; el tamaño de las subentregas («chicas» frente a la regla de unos 30 archivos) es del plan de EXAMENES. Que DH-04 se quede con la primera. La segunda, como una línea aparte para el humano: la regla vigente ya da subentregas de unos 30 archivos como máximo; solo hace falta decidir algo si quiere un umbral menor. (El PRD ya usa una sola etiqueta para un encargo con muchas subentregas: RF-75 a RF-77, «(ENVIVO)».)

### N-04 — El cuestionario depende del Grupo A: no se envía «cuando quiera»
La introducción («Casi todo quedó claro y así lo vamos a construir») da por hecho DH-02 (a), y la pregunta 13a (a) describe DH-03 (a). La sección "Diseño" dice que el humano lo envía cuando quiera. Debe decir: después de que el humano decida DH-02 y DH-03, con el cuestionario ajustado en la enmienda si eligió otra opción.

### N-05 — Falta un límite: la segunda salida se comunica en el instante de ocultarse
DC §2.5 pide cerrar «sin esperar el regreso». La página solo puede avisarlo al servidor en el momento en que se oculta; en un teléfono, el navegador puede congelar la página al pasar a segundo plano, y el aviso puede no salir hasta que vuelva (sin verificar por navegador). L-12 solo cubre el caso sin red. Debe ser una fila L-15: qué sí se garantiza (el servidor cierra por tiempo con lo recibido) y qué no (que el cierre por segunda salida sea inmediato en todo teléfono).

### N-06 — Las entregas que el documento le pide al diseño no quedan escritas para el plan de EXAMENES
DC §5 (l. 49) pide: flujo por rol, modelo de datos (banco, examen publicado, intento, respuestas, incidencias y notificaciones), operaciones y permisos, reglas de cierre, pruebas de aceptación y «cómo verificar los flujos desde las pantallas reales». El plan solo lo cita en "No entra", y S-08 lleva las 16 pruebas. Ponerlo en una línea de la introducción de §4.8 o en la fila 3 de T-03, para que el plan de EXAMENES lo herede de un documento vivo y no de esta carpeta.

## Detalles menores
- RF-73 (columna «Pasa a decir») y el bloque de P-14: «los intentos (uno, más otro que autoriza…)» sugiere un tope de dos. El documento no pone tope («puede autorizar otro intento»). Basta «uno, y otros que autorice el responsable (RF-83)».
- RF-74: «Sustituye a las medidas de DOCS-04, que pasan a RF-74, RF-85 y RF-86»; faltan RF-84, RF-87 y RN-11.
- RF-72: el Administrador «puede hacer todo lo que el maestro hace… (RF-73 a RF-91)». El rango incluye requisitos del alumno (RF-74, RF-84 a RF-86, RF-88 a RF-90); mejor nombrar los del maestro.
- P-01: «ni analiza la imagen» no está en el documento. Que cite DC §2.2 (última frase) y §2.1, o que lleve la marca de decisión.
- P-08: «lo decide el colegio» debe decir «lo responde el colegio y lo decide el humano», por la regla del humano.
- El bloque de P-14 y la fila de D-34 dependen de DH-04, DH-06 y DH-08 y no llevan sus marcas: DOC6-04 no las atraparía si el humano elige otra opción.
- PC-04 (a) («cuenta para "en riesgo"») depende de PC-02: con PC-02 (c), el examen no cuenta. Hay que decirlo, como ya hace PC-08.
- El encabezado "Requisitos" no nombra el vocabulario de §4 (P-02).
- Pregunta 2: el ejemplo dice «Exámenes 40 %», y RF-32 dice «Examen 40 %». No importa para el colegio; se anota solo por fidelidad.
- Preguntas 3a b), 3b c) y 12 b): las consecuencias del plan («necesita la habilitación por alumno», «un reprobado lo vería promediado», «queda fuera hasta que el maestro intervenga») no pasaron al cuestionario. Menos graves que M-05, porque no son las recomendadas.

## Recorrido inverso (punto 1 del encargo)
Cada viñeta del documento del cliente y su destino. No encontré ninguna sin requisito, DH o pregunta. Lo inventado está marcado como decisión, salvo «ni analiza» (detalles menores) y la definición técnica de "salida" (M-01).

| Documento del cliente | Queda en |
|---|---|
| l. 5 (integración, notificaciones existentes, ciclos, la regla de las políticas de calificación) | S-04, DH-03, PC-01, RN-14 y la introducción de §4.8 |
| §1.1 | RF-72, RN-13 (el alumno), DH-06 y DH-07 |
| §1.2 | RF-78, RF-79, PC-01, DH-10 y PC-03 |
| §1.3 | RF-72, RF-73, RF-91 y RN-13 (claves) |
| §1.4 | RF-73, RN-13 y DH-09 |
| §1.5 | RF-79 |
| §1.6 | RF-80 |
| §1.7 | RF-81, RF-84 y RF-74 |
| §1.8 | RF-82, PC-08 y PC-09 |
| §1.9 | RF-83, PC-05 y RN-14 |
| §2.1 | RF-74 y RF-87 |
| §2.2 | RF-74 y RN-11 |
| §2.3 | RF-85 y RF-84 |
| §2.4 | RF-86, RF-87 y RF-84 |
| §2.5 | RF-86 y RN-14 |
| §2.6 | RF-87, RF-74 y RN-13 (hora observada) |
| §3.1 | RF-88 y DH-14 |
| §3.2 | RF-89 |
| §3.3 | RF-90 y RF-89 |
| §3.4 | RF-90 y RN-13 |
| §3.5 | RF-91 |
| §3.R1, R2 y R3 | RF-86, RF-89 y RF-89 |
| §4.1 | PC-10, PC-11, PC-12 y PC-05 (5c) |
| §4.2 | PC-06, PC-09 y PC-13 (13a y 13b) |
| §5, l. 49 | Plan de EXAMENES (solo en "No entra"; N-06) |
| §5, filas 1 a 16 | La tabla "Las 16 pruebas del colegio": cotejé las 16 filas; cada una cae en un requisito que contiene su resultado esperado (fila 8: «la interfaz distingue ese borrador», en RF-90; fila 13: «solo se agrega la incidencia», en RF-89; fila 14: «el registro identifica la elección», en RF-83) |

Cotejo línea por línea de citas (muestra): RF-81 contra l. 15 y las filas 1 y 11; RF-86 contra l. 24, l. 25 y l. 38 (el texto del aviso y el de «Entendido» son literales); RF-89 contra l. 31, l. 39 y l. 40; RF-90 contra l. 32 y l. 33; RF-82 contra l. 16 y la fila 15; RF-79 contra l. 13 y la fila 16. Fieles, salvo lo de M-01.

## Tabla de RF-72, RF-73, RF-74 y RN-11 (punto 2)
Comprobé el «Hoy dice» contra `docs/PRD.md` en `4a9cefc` (l. 193 a 195 y 285 a 287): coincide palabra por palabra. RF-74 lleva dos elisiones marcadas con «[…]», cuyo contenido (que los bloqueos se saltan y que la imagen no se envía ni se guarda) reaparece en RF-85, RF-74 y RN-11. RN-11 junta el título y sus dos viñetas en una cita; el texto es el real.

## Reparto de decisiones (punto 3)
- **Bien repartido en lo general.** Ninguna DH del Grupo A es una política académica que solo el colegio pueda decidir: DH-06 y DH-09 aplican el documento (su opción (b) lo contradice, y el plan lo dice); DH-07, DH-08, DH-11, DH-12 y DH-16 aplican reglas vigentes del PRD (RN-07, RN-06, ENTREGAS-01, RN-03 y RF-76); DH-13 y DH-14 son de producto y privacidad. DH-10 y DH-15 son conceptos académicos, pero la recomendación deja el control al colegio (cantidad 0, sin tope), así que pueden quedarse en A si declaran su dependencia de PC-01 (M-04). En el Grupo B nada debería ser del humano: PC-12 la pide proponer el propio documento (DC §4.1).
- **Faltan:** la de M-03 (respuestas por omisión), la de N-02 (el banco del Administrador) y la conservación del registro (M-05, 14b).
- **Duplicadas o contradictorias:** DH-03 y PC-13 se tocan (lo provisional frente a lo definitivo); están bien si cada una remite a la otra, como ya hace PC-13. No hay contradicciones de fondo entre DH; la única es la de M-01 (RN-11 frente a PC-10 y PC-11).
- **DH-02 frente a la regla del humano.** Está bien planteada en su idea: el colegio escribió esas reglas como acordadas («Conserva las reglas acordadas», l. 5; «Reglas confirmadas», l. 36), y el humano conserva la decisión porque las confirma él, en bloque o con excepciones. No es un atajo a su regla siempre que (1) la lista esté completa con un criterio (M-02), (2) no cubra las respuestas por omisión del Grupo B (M-03) y (3) diga el riesgo principal, que ya dice (L-03: una llamada en un teléfono puede cerrar un intento).
- **DH-04 frente a «subentregas chicas» y la regla de unos 30 archivos:** ver N-03. Coincido con (b). La regla de `AGENTS.md` (partir solo por encima de unos 30 archivos, justificado por conteo) ya produce subentregas chicas; no hace falta una excepción salvo que el humano quiera un umbral menor, y eso se decide en el plan de EXAMENES, no aquí.
- Cada DH se entiende sola y trae consecuencias y recomendación. Las excepciones son DH-10 y DH-16, que necesitan su dependencia de PC-01.

## Límites del navegador (punto 4)
No promete de más: cada garantía de la columna «Qué sí» es del servidor o lleva «sin verificar», y lo que el colegio pidió y no se puede cumplir tal cual está como pregunta (PC-10, PC-11, PC-12) o como texto de RN-11. Promete de menos en un punto: la recarga (M-06). Le falta un límite: la segunda salida en un teléfono (N-05). La definición de "salida" de RN-11 convierte un límite en regla (M-01).

## Cuestionario (punto 5)
- Se contesta marcando letras, y deja escribir otra cosa. Sin jerga técnica: el grep de DOC6-06 sale vacío, y «banco», «acuse» y «catálogo» son palabras del propio documento o comprensibles. Corresponde uno a uno con el Grupo B: 16 preguntas, 20 «Recomendamos» (16 menos 3 con subpreguntas, más 7 subpreguntas), y las mismas letras y recomendadas que la tabla 4.3.
- **Induce la respuesta** (M-05) y mezcla una decisión en la 14 (M-05). La pregunta 1 no trata las clases vinculadas (M-04), y la 10 afirma algo dudoso (M-06).
- **El orden es correcto:** primero lo que detiene el trabajo (1), después lo que afecta calificaciones (2 a 9), después lo que decide cierres (10 y 11) y al final lo operativo. La 14 («indispensable antes de usarlo con alumnos») podría subir, pero no detiene el desarrollo.
- **Largo:** 16 preguntas con 7 subpreguntas son unas 23 decisiones. Es mucho para una dirección escolar. Propongo, sin que bloquee:
  - partirlo en dos envíos o dos bloques: «Para empezar» (1, 2, 10, 11 y 14) y «Antes del primer examen con alumnos» (el resto);
  - fusionar la 8 y la 9 («Qué ve el alumno después del examen») y la 15 y la 16 («Casos especiales: sin cámara y más tiempo»);
  - convertir la 12 y la 13b en informativas («Así lo haremos, salvo que nos digan otra cosa»), porque el documento nos pidió proponerlas.
  Con eso quedan unas 12 preguntas, de las cuales 5 son las urgentes.

## Cambios por documento (punto 6)
- **Anclas:** las 24 de la sección 5 aparecen exactamente una vez (`grep -c -F`). P-01 a P-14 en `docs/PRD.md` (l. 46, 62, 161, 165, 173, 189 y 195, 207, 268, 285 y 287, 297, 325, 371, 410 y 418), A-01 a A-04 en `docs/ARCHITECTURE.md` (l. 248, 445, 575 y 613), E-01 en ESSENTIALS (l. 144) y T-01 a T-03 en `docs/ESTADO.md` de la copia de trabajo (l. 307, 277 y 707). Las líneas citadas por el plan coinciden.
- **Cobertura:** el grep de «examen|EXAMENES-0[12]|sin planear|hasta que el cliente los confirme» en los tres documentos vivos solo deja sin tocar RF-32 (l. 109, el ejemplo «Examen 40 %», a propósito y explicado) y D-30 (historial). `CLAUDE.md`, `AGENTS.md`, `README.md` y `docs/DESIGN.md` no mencionan exámenes (DESIGN, solo como ejemplo de categoría).
- **Sin modelo, rutas ni SQL en los documentos:** se cumple. A-01, A-02 y E-01 remiten al plan de EXAMENES. Los detalles técnicos (`version`, un «conflicto» al archivar) se quedan en el texto de las DH, no en los documentos.
- **ESSENTIALS:** de los cuatro roces del plan, el (1), S-01, no se puede dejar para después (M-07). El (2), los trabajos diferidos, está bien diferido: la lista de ESSENTIALS describe los trabajos de hoy y la regla 8 se aplicará cuando exista el trabajo. El (3), el correo de avisos, y el (4), D-14, están bien tratados como preguntas o escalamientos.
- **Quién y qué autorizaciones:** DH-01 (a) está bien acotada: el arquitecto edita por partes `docs/PRD.md`, `docs/ARCHITECTURE.md` y `docs/ARCHITECTURE-ESSENTIALS.md` (documentos de «solo con autorización del humano») y el punto 10 de 2b y las filas nuevas de §3 de `docs/ESTADO.md`, con la autorización por escrito del humano limitada a esos cuatro archivos y registrada en `aprobacion.md`; el orquestador lleva T-02, §1, §2 y "Última actualización". `docs/ESTADO.md` queda con dos manos: que el orquestador no lo toque mientras el arquitecto aplica T-01 y T-03 (orden del paso 5 y el paso 6, ya secuencial).

## Pruebas que leen documentos (punto 7)
Repetí el grep, con `--glob '!**/.env' --glob '!**/.env.*'`, sin `node_modules`: `?raw` en `frontend/src`, lecturas con `readFileSync`, `readFile(`, `resolve(` y `join(` hacia `docs`, `import.meta.glob` con `docs` o `.md`, y lecturas de la raíz en `backend/test`. Resultado igual al del plan: la única prueba que lee un documento es `frontend/src/styles/tokens-r1.ataque.test.ts` (`docs/DESIGN.md?raw`), que DOCS-06 no toca; del backend, `envivo-01a-r2.ataque` lee el `README.md` de la raíz, que no cambia; nadie lee `PRD.md`, `ARCHITECTURE*.md`, `ESTADO.md` ni `docs/trabajo/`. Ningún texto fijado por una prueba cambia, y no hace falta correr nada.

## Carril y largo (punto 8)
- **Carril normal, confirmado.** Solo documentos, sin código, migraciones, `infra/` ni dependencias; la aprobación por escrito la exige igual DH-01, por ser documentos de autorización del humano. Precedentes: DOCS-04 y DOCS-05.
- **Largo:** 642 líneas son muchas, pero casi todo se aplica tal cual (textos literales, anclas, DH y PC). Sobra:
  - las secciones de plantilla «Cambios por capa», «Acceso a datos» y «Autorización» (una línea basta: «No aplica: solo documentos»);
  - la repetición de los RF dentro de la tabla «Pasa a decir» de la sección 2, que podría remitir a la sección 1 y quedarse con el «por qué»;
  - la nota de numeración con la variante DH-04 (a), repetida en tres lugares.
  D-34 repite §4.8; se justifica como registro (precedentes: D-30 y D-33), y DH-01 ya la deja opcional.

## Desacuerdos arbitrados
Ninguno: no hay Programador ni Tester en este encargo.

## Documentos a actualizar
Ninguno fuera de lo que el plan ya prevé, más lo que piden M-01, M-07, N-01 y N-06 dentro de sus mismos cambios (RN-11, A-03, E-01, RF-87, P-03, T-03 y la introducción de §4.8).

## Para el humano
Dónde coincido con el arquitecto y dónde no:
- **DH-01:** (a). Coincido.
- **DH-02:** (a), confirmar en bloque, pero solo con la lista completa (M-02). Confirmar en bloque cumple su regla porque la decisión es suya; lo que no la cumpliría es confirmar una lista incompleta.
- **Nueva DH de M-03 (respuestas por omisión):** recomiendo no programar ninguna política de calificación del Grupo B (PC-02 a PC-11, PC-15 y PC-16) hasta que el colegio conteste, y construir mientras tanto lo demás (banco, preparación, presentación, guardado y cierre). Es lo que pide su regla, y el plan ya reconoce que PC-02 se puede dejar para la última subentrega.
- **DH-03:** (a). Coincido, sabiendo (N-01) que hasta NOTIFICACIONES nadie recibe un aviso: el maestro tiene que mirar el seguimiento durante el examen.
- **DH-04:** (b). Coincido. «Chicas» ya se cumple con la regla de unos 30 archivos; solo diga algo si quiere un umbral menor (N-03).
- **DH-05, DH-06 a DH-09, DH-11 a DH-15:** coincido con las recomendadas. En DH-06 hay que agregar de qué banco prepara el Administrador (N-02).
- **DH-10 y DH-16:** coincido, pero dependen de PC-01. Con PC-01 (c), en el segundo ciclo los seis parciales ya estarán abiertos y el maestro tendrá que poner 0 en los no impartidos para el final.
- **Cuestionario:** no lo envíe hasta la enmienda (M-04 a M-06) y hasta decidir DH-02 y DH-03 (N-04). Considere partirlo en dos envíos (punto 5).
- **PC-10 (para el colegio):** la recomendación de los 30 segundos puede cambiar si se confirma lo de M-06.

---

# Revisión del Manager — DOCS-06 · requisitos de exámenes — plan (tras la enmienda)
Veredicto: APROBADO CON OBSERVACIONES
Verificación propia: lint, test y build no aplican (solo documentos; no se corrió ninguna suite ni Docker).

**Archivos.** Revisé `plan.md` (698 líneas, SHA-256 `1d87195fc40a63339fa0560f90513e0cd5b85e30b24b16eb93d62967f5dc195e`) y `preguntas-para-el-cliente.md` (147 líneas, SHA-256 `88fe7359d939d3189afe80837b1895f1a0750c017548e51ee07cb81ef0ad7f10`). Los comparé con las copias de antes de la enmienda que guardó el orquestador, cuyos SHA-256 coinciden con `a2a60f6b…a436` y `743c9fa3…4204`, mediante `git diff --no-index --word-diff` completo.

**Cotejo de la enmienda.** Cada cambio del plan corresponde a un hallazgo (M-01 a M-07 y N-01 a N-06), a un detalle menor declarado o a una de mis propuestas (cuestionario en dos bloques, uniones, informativas y plantilla en una línea). No hay cambios sin declarar.

**Integridad.**
- `documento-del-cliente.md` y `encargo-del-humano.md` conservan los SHA-256 de `aprobacion.md`.
- `docs/PRD.md`, `docs/ARCHITECTURE.md` y `docs/ARCHITECTURE-ESSENTIALS.md` no cambiaron respecto de `4a9cefc` (`git diff --quiet`).

**Anclas.** Volví a contar las 24 anclas de la sección 5 con `grep -c -F`.
- Cada una aparece exactamente una vez en su documento vivo.
- Las 16 del PRD siguen literales en el plan: sale 1 en el documento y 1 en el plan.
- La enmienda solo cambió la columna «Texto que queda».

## 1. Hallazgos, uno por uno

| Id | Estado | Contra el texto |
|---|---|---|
| M-01 | Cerrado | RF-86 y la tercera viñeta de RN-11 dicen «cuenta una salida al cambiar de pestaña o minimizar el examen»; la señal de visibilidad queda como «la plataforma la detecta cuando…». Recargar, cerrar la pestaña y el teléfono quedan «pendientes por confirmar (PC-10 y PC-11)». A-03 dice «puede contar», y la fila de RN-11 y L-01 se alinearon |
| M-02 | Cerrado | DH-02 trae su criterio y 16 reglas numeradas, cada una con su RF o RN. La regla 1 excluye de forma explícita la recarga, el cierre y el teléfono. La nota final dice que no cubre el Grupo B ni sus respuestas por omisión. La completitud está en la sección 3 de abajo |
| M-03 | Cerrado | Nueva DH-17, con opciones (a), (b) y (c) y sus consecuencias. La fila 1 de T-03, E-01 (`[DH-17]`), RN-14, la introducción de 4.2, el encabezado y el paso 1 remiten a ella |
| M-04 | Cerrado | PC-01 trae una línea por opción sobre las clases vinculadas, otra sobre el ciclo siguiente y la desventaja de (c). DH-10 y DH-16 dicen cómo dependen de PC-01, y la pregunta 1 lo dice con palabras del colegio («dos clases ligadas») |
| M-05 | Cerrado | Las 54 opciones del cuestionario llevan «Implica:» (54 de 54, contadas por grep), también las recomendadas. Están las desventajas que pedí (1 c, 2 a, 8b a, 10 a y 11a b). PC-14 se partió en 14a y 14b, que en el cuestionario son 5a y 5b |
| M-06 | Cerrado | L-02 se apoya en Navigation Timing Level 2 y queda marcada «por comprobar en el plan de EXAMENES», con los casos que no se verificaron y con que la señal se puede alterar. PC-10 suma la opción (d), recomendada solo si se confirma; si no, (c). La pregunta 3 y A-03 dicen lo mismo, sin afirmar de más |
| M-07 | Cerrado | E-01 lleva «En exámenes, el admin también califica, autoriza otros intentos y elige el que cuenta: excepción a S-01 [DH-06]»; con DH-06 (b) se quita. La nota (1) de 5.3 y la fila 3 de T-03 ya no remiten esto a EXAMENES |
| N-01 | Cerrado | DH-03, RF-87, P-03, la fila 2 de T-03 y el encabezado dicen que el seguimiento es el único canal y que los eventos de antes no se convertirán en avisos (las colas los descartan a los 7 días) |
| N-02 | Cerrado | Dentro de DH-06, el bloque (i), (ii) y (iii); RF-72 lo dice con su marca |
| N-03 | Cerrado | DH-04 solo decide cuántos encargos. El tamaño de las subentregas va en una nota aparte y R-07 remite a ella |
| N-04 | Cerrado | El encabezado, «Diseño» y los pasos 1 y 2 dicen que el cuestionario se envía después de decidir DH-02 y DH-03, y que se ajusta si el humano elige otra opción |
| N-05 | Cerrado | L-15 es nueva y RN-11, A-03, R-02 y la pregunta 4 la recogen |
| N-06 | Cerrado | La introducción de §4.8 (bloque de P-07) enumera lo que DC §5 pide al diseño, y la fila 3 de T-03 lo nombra |
| Detalles menores | Cerrados | Los diez, comprobados en el diff |

## 2. Cuestionario, leído como lo leería el colegio
- **Se contesta marcando letras.** Cada pregunta dice por qué se hace. Las informativas, 12b y 14, lo avisan en la introducción y en su título, y dejan sus opciones por si el colegio quiere otra.
- **Ninguna opción induce.** Todas dicen qué implican, y las recomendadas también dicen su desventaja (1 c, 2 a, 3 d, 8b a, 9 b, 10 a, 11a b, 11b a, 13a a y 14 a). La recomendación condicional de la 3 («d, si la comprobación sale bien; si no, c») es clara.
- **Sin ids internos ni jerga.** El grep de DOC6-06 sale vacío. «Banco», «acuse» y «parcial» son palabras del propio documento del colegio, y las clases vinculadas aparecen como «dos clases ligadas».
- **La tabla 4.3 corresponde uno a uno.** Las 14 preguntas y sus partes cubren de PC-01 a PC-16, con las mismas letras y la misma recomendada en cada parte. Lo comprobé fila por fila, incluidas 5a y 5b (14a y 14b), 11a y 11b (PC-08 y PC-09), 12a y 12b (13a y 13b) y 13a y 13b (PC-15 y PC-16).
- **El orden y los bloques están bien.** «Para empezar» (preguntas 1 a 5) trae lo que detiene el modelo de datos, lo que decide cierres y la privacidad. Las demás preguntas pueden llegar después. No unir PC-04 con PC-05 está bien justificado.
- **Observación O-01 (no bloquea).** En 5b (b), borrar el registro al cumplirse el plazo no dice qué pasa con la **calificación** del examen: si se conserva o se borra con el registro. Lo leerá un colegio que piensa en actas. Basta una frase en la opción: «la calificación se conserva» o «se borra». En el plan, la misma frase va en PC-14 14b (b).

## 3. DH-02: lista completa y nada abierto
- **Completa frente al documento.** Con su criterio (qué respuestas cuentan, cuándo se cierra o se empieza un intento, cuánto tiempo tiene el alumno y cuántos puntos vale algo), las 16 reglas cubren lo que pedí en M-02 y lo que ya estaba. Recorrí otra vez el documento y solo encuentro una regla que entraría en el criterio y no está numerada: «una solicitud atrasada no sobrescribe una respuesta más reciente» (DC §3.1; RF-88). Decide qué respuesta cuenta, pero es una garantía técnica que nadie discutiría y que ningún colegio querría al revés (**O-02**, no bloquea: puede sumarse a la regla 9 en la enmienda de aplicación).
- **Ninguna regla es de las que el documento deja abiertas (DC §4).**
  - La regla 1 excluye la recarga, el cierre y el teléfono (DC §4.1).
  - La regla 7 («las recargas no desplazan el cierre») es la del tiempo (DC §1.7), no la de si una recarga cuenta como salida.
  - La regla 15 es la de las preguntas abiertas; el crédito parcial de las de varias correctas sigue en PC-06 (DC §4.2).
  - La regla 16 no fija qué intento cuenta mientras nadie elige (PC-05 5a) ni el horario de la reposición (DC §4.1, PC-05 5c).
  - La regla 5 («quien no tiene cámara no empieza») es literal del documento (DC §1.7). PC-15 es una excepción que nosotros proponemos, no algo que el documento deje abierto, y la regla 5 ya la remite.

## 4. DH-17 frente a la regla del humano
Está bien planteada. La regla es «Ninguna política que afecte calificaciones se programa antes de que yo la decida».
- Las tres opciones la respetan, porque en todas decide el humano: (a) esperando la respuesta del colegio; (b) y (c) aceptando él las respuestas por omisión, con la marca y el costo de rehacer a la vista.
- La lista de lo que espera (PC-02 a PC-11, PC-15 y PC-16) incluye también lo que decide el cierre de un intento (PC-10 y PC-11), no solo la calificación. Es correcto, porque un cierre decide una calificación.
- PC-12, PC-13 y PC-14 quedan fuera con razón. PC-14 lleva la salvedad del texto provisional.
- Bajo (a), construir «la calificación de cada intento» antes de PC-06 no programa una política abierta: una sola respuesta correcta está en las tres opciones de PC-06, y (b) y (c) se agregan sin rehacer (lo dice PC-06). Conviene que el plan de EXAMENES lo diga así.

## 5. Observaciones que quedan (ninguna bloquea)
- **O-01:** 5b (b) y PC-14 14b (b) no dicen qué pasa con la calificación (sección 2).
- **O-02:** la respuesta atrasada (DC §3.1) puede sumarse a la regla 9 de DH-02 (sección 3).
- **O-03:** en la fila de D-34, la marca `[DH-08]` quedó después de «organizado por materia y parcial», que es literal del colegio y no depende de la co-docencia. Al resolver las marcas, que no se borre ni se cambie esa frase por la decisión de DH-08; la marca debería ir junto a quién prepara y ve los exámenes.

Las tres caben en la enmienda que quita los corchetes (paso 2), sin otra ronda de revisión del plan. La revisión final del diff (DOC6-01 a DOC6-07) las comprobará.

## Para el humano
**Decisiones del Grupo A, ordenadas.** Primero las cinco que bloquean DOCS-06; después las que afectan calificaciones o al colegio; al final las demás. En todas coincido con el arquitecto; donde agrego algo, lo digo.

**A. Bloquean DOCS-06**
1. **DH-01 · Quién y cuándo se escriben los documentos.** (a) se aplica ya lo confirmado, con cada hueco marcado «pendiente (PC-xx)», y edita el arquitecto con su autorización escrita limitada a PRD, ARCHITECTURE, ESSENTIALS y dos puntos de ESTADO. (b) se espera al colegio y todo se detiene. (c) es como (a), pero lo transcribe el orquestador. **Recomiendo (a), con D-34 incluida.**
2. **DH-02 · Confirmar en bloque las 16 reglas del colegio que afectan calificaciones**: dos salidas (la segunda cierra y entrega, aun con cero respuestas), cierre común de 40 a 120 minutos, edición bloqueada si falla la cámara, se califica la versión publicada, entre otras. (a) en bloque; (b) con excepciones que usted liste. Riesgo de (a): en un teléfono, una llamada puede cerrar un examen; el remedio es autorizar otro intento. **Recomiendo (a). Lea la lista de 16 una vez: es lo único del Grupo A que conviene leer completo.**
3. **DH-03 · Avisos mientras no exista NOTIFICACIONES.** (a) una pantalla de seguimiento del examen para maestros y Administrador; nadie recibe avisos hasta NOTIFICACIONES (después de DEPLOY), y lo de antes no llegará después. (b) adelantar una campana mínima: más trabajo en EXAMENES. (c) correo: rebasa el límite de 100 al día. **Recomiendo (a), sabiendo que el maestro tiene que mirar el seguimiento durante el examen.**
4. **DH-04 · Cuántos encargos.** (a) dos, EXAMENES-01 y EXAMENES-02, aunque el primero no sirve con alumnos sin el segundo. (b) uno solo, EXAMENES. (c) tres. **Recomiendo (b).** Aparte: «subentregas chicas» ya se cumple con la regla de unos 30 archivos; solo diga algo si quiere un umbral menor.
5. **DH-05 · Prioridad.** (a) todos los requisitos M, como los pidió el colegio. (b) RF-82, RF-83 y RF-87 en S. (c) dejarlos «Por confirmar». **Recomiendo (a).**

**B. Afectan calificaciones o al colegio (no bloquean DOCS-06)**
6. **DH-17 · ¿Se programa algo de lo que el colegio aún no contesta?** (a) no se programa ninguna regla de calificación ni de cierre del Grupo B hasta su respuesta, y mientras tanto se construye todo lo demás; la parte de salidas espera a las preguntas 3 y 4. (b) aceptar una por una las respuestas por omisión que usted elija, con el riesgo de rehacer. (c) aceptarlas todas. **Recomiendo (a): es su regla aplicada tal cual. Decídala antes de que el plan de EXAMENES programe.**
7. **DH-06 · El Administrador califica exámenes.** (a) sí, como el maestro: califica, autoriza otros intentos y elige el que cuenta. Es una excepción a «el admin no califica», solo para exámenes, y así lo pide el colegio. (b) no califica, lo que contradice el documento. Además, de qué banco prepara: (i) del de un maestro de la clase, (ii) uno propio, (iii) no prepara sin un maestro. **Recomiendo (a) con (i).**
8. **DH-12 · La cuenta, la inscripción o la clase cambian durante un examen.** (a) el intento sigue y se cierra a su hora con lo recibido; restringir o dar de baja no cuenta como salida; no se archiva una clase con un examen en curso. (b) restringir, dar de baja o archivar cierran el intento al instante, y una acción administrativa decide una calificación. **Recomiendo (a).**
9. **DH-11 · Editar o borrar un examen publicado.** (a) antes de que empiece se cambian la fecha, la duración y la opción del puntaje, o se retira; las preguntas y los puntos no se editan; con intentos, solo el Administrador lo borra, con confirmación. (b) nada se cambia. **Recomiendo (a).**
10. **DH-09 · Cuándo se sortea.** (a) al preparar: el maestro ve lo sorteado, pone puntos por pregunta y puede volver a sortear hasta publicar. (b) al publicar, a ciegas y con los mismos puntos para todas, lo que contradice el documento. **Recomiendo (a).**
11. **DH-10 · Qué es un parcial «impartido».** (a) el que el maestro ya abrió en su banco; puede dejarlo fuera poniendo 0. (b) el que ya tuvo un examen en la clase. **Recomiendo (a) por ahora.** Si el colegio responde la c) de la pregunta 1, revísela: desde el segundo ciclo todos los parciales estarán abiertos.
12. **DH-15 · Cuántos exámenes de cada tipo.** (a) sin límite. (b) uno por parcial, un final y un extraordinario. **Recomiendo (a).**
13. **DH-16 · Clases vinculadas.** (a) cada clase tiene sus propios exámenes, como dice RF-76. (b) el examen del origen llega a la vinculada, lo que contradice RF-76. **Recomiendo (a).** Cómo se comparten las preguntas depende de la pregunta 1 al colegio.

**C. Las demás**
14. **DH-08 · Dos maestros en la clase.** (a) los dos ven, califican y autorizan todo; cada uno prepara con su banco, y editar o borrar antes de publicar es del autor. (b) cada examen es solo de su autor. **Recomiendo (a), como hoy en tareas y foros.**
15. **DH-07 · Preguntas que el Administrador agrega al banco de un maestro.** (a) son del maestro, que las edita o borra. (b) quedan fijas y marcadas «Administración». **Recomiendo (a).**
16. **DH-13 · Dónde aparece el examen.** (a) en «Actividades de aprendizaje» y en el calendario, sin sección nueva. (b) una octava sección. **Recomiendo (a).**
17. **DH-14 · Borrador en el navegador.** (a) solo lo pendiente, que se borra al confirmarse, al cerrar el intento y al cerrar sesión. (b) se conserva hasta volver a abrir, y otra persona en un equipo compartido podría verlo. **Recomiendo (a).**

**Qué puede aprobar en bloque, en la recomendada, sin riesgo:** DH-01, DH-04, DH-05, DH-07, DH-08, DH-09, DH-11, DH-13, DH-14, DH-15 y DH-16. Aplican el documento o una regla vigente, o solo cambian etiquetas y pantallas.

**Las que conviene leer una por una (seis):**
- **DH-02:** la lista de 16 reglas que afectan calificaciones.
- **DH-03:** sin avisos hasta NOTIFICACIONES.
- **DH-06:** el Administrador califica, como excepción a S-01.
- **DH-12:** no se archiva una clase con un examen en curso.
- **DH-17:** qué se programa antes de que el colegio conteste.
- **DH-10:** se revisa si el colegio elige la c) de la pregunta 1.

**Después de decidir DH-02 y DH-03:** envíe el cuestionario. El bloque «Para empezar» (preguntas 1 a 5) es el urgente; la pregunta 1 detiene el modelo de datos de EXAMENES.

---

# Revisión final — Enmienda 2 y documentos
Veredicto: APROBADO CON OBSERVACIONES
Verificación propia: no corrí `lint`, `test` ni `build` porque no aplican: ninguna prueba del repositorio lee `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/ARCHITECTURE-ESSENTIALS.md` ni `docs/ESTADO.md` (punto 9). Tampoco usé Docker ni ninguna suite.

**Archivos revisados (SHA-256):**
- `plan.md`, 748 líneas, `9170070992d9…`. Lo comparé con `plan.md.antes-enmienda-2`, cuyo hash (`1d87195f…`) coincide con el de la copia.
- `preguntas-para-el-cliente.md`, 148 líneas, `ecf222361427…`. Lo comparé con `…antes-enmienda-2`, cuyo hash (`88fe7359…`) coincide.
- `docs/PRD.md` `1368d88c…`, `docs/ARCHITECTURE.md` `2f68ac2c…` y `docs/ARCHITECTURE-ESSENTIALS.md` `880c885d…`. Las copias `.antes-docs06` de los tres son idénticas a `4a9cefc`; comprobé los hashes contra `git show 4a9cefc:…`.
- `docs/ESTADO.md` `364cedb1…`, comparado con `ESTADO.md.antes-aplicacion-docs06` (`ccbb3dcc…`).
- `documento-del-cliente.md` y `encargo-del-humano.md` siguen sin cambios.
- Fuera de lo previsto no cambió nada: `git status` solo muestra los cuatro documentos y la carpeta del encargo.

## 1. La Enmienda 2
- **Cotejo completo:** `git diff --no-index --word-diff` del plan y del cuestionario contra sus copias. Cada cambio está declarado en los 12 puntos de «Enmienda 2 (2026-12-10)» y no hay ninguno sin declarar. Un ejemplo de los que comprobé: el hunk de RF-88 (DH-14) está en el punto 1, y el de R-05 en el 5.
- **Estado y marcas.** El plan está LISTO. Las 17 DH quedan en la recomendada: (b) en DH-04, (a) con (i) en DH-06 y (a) en las demás, con los dos añadidos de DH-03. Es lo que dice `aprobacion.md`, ni más ni menos. No queda ninguna marca `[DH-` en el plan ni en los documentos vivos (`rg`: sin resultados).
- **Cada DH tiene su texto:**
  - RF-72: DH-06 (a) con (i) y DH-07.
  - RF-73: DH-08, DH-09, DH-11 y DH-15.
  - RF-78: DH-10.
  - RF-87: DH-03 con sus añadidos.
  - RF-88: DH-14.
  - RN-13: DH-12 y DH-16.
  - RN-14 y E-01: DH-17 («antes de que el colegio la responda y el humano la decida»).
  - Todas las filas son M (DH-05): 17 de 17.
  - DH-04: la etiqueta «(EXAMENES)».
- **Mis observaciones anteriores, cerradas:**
  - O-01: la calificación se conserva, en PC-14 14b (b) y en la pregunta 5b (b).
  - O-02: está la regla 9 de DH-02, con DC §3.1 y RF-88.
  - O-03: D-34 conserva «organizado por materia y parcial» y pone la co-docencia aparte.

## 2. La viñeta nueva de RN-13 (DH-12)
**Es fiel; no inventa nada.** Repite DH-12 (a), que el humano aprobó en la recomendada: el intento sigue y se cierra a su hora con lo recibido, sin contar como salida, y el seguimiento lo muestra; el alumno inscrito después de publicar presenta dentro de la ventana; y no se archiva una clase con un examen en curso. Hizo bien en escribirla: sin ella, DH-12 se habría perdido.

### O-04 — La viñeta se contradice en una palabra
Dónde: `docs/PRD.md`, RN-13, l. 330, y el mismo texto en el plan.
Qué pasa: dice «Restringir el acceso, dar de baja de la clase **o archivarla** no cierra un intento en curso», y en la misma viñeta, «No se archiva una clase con un examen en curso». DH-12 (a) no dice que archivar no cierre el intento: dice que no se archiva.
Qué se espera: quitar «o archivarla» de la primera frase, en el plan y en el PRD. Lo de RF-69 y ESSENTIALS («Clases archivadas»), que no mencionan esta regla, puede quedar para el plan de EXAMENES, como propone el arquitecto: no hay contradicción, solo silencio, y RN-13 lo dice.

## 3. El correo único por examen (añadido 2 de DH-03)
Comprobé en el código cada hecho en que se apoya el costo:
- `backend/src/core/correo/notifier.ts`: la interfaz `Notifier` solo tiene `correoDeCuenta`.
- `adapters/notifier/` tiene `index.ts`, `registro.ts` y `resend.ts`.
- `workers/index.ts` solo registra el correo de cuenta; `worker.ts` registra además `objetos` y `envivo`.
- `schema.prisma` no tiene `configuracion` ni `notificaciones` (grep vacío).
- Hay cuatro pruebas de ataque que declaran un objeto `: Notifier` completo: `src/workers/ritmo-03c-r1.ataque.test.ts:75`, `test/worker-03c-r1.ataque.test.ts:70`, `test/worker-r1.ataque.test.ts:58` y `test/worker-r2.ataque.test.ts:49`. Un método obligatorio más en `Notifier` rompe su verificación de tipos.
- `test/notifier-en-memoria.ts` extiende `Notifier`.
- `ARCHITECTURE.md` §9 tiene «Dos niveles».

**El costo escrito se sostiene:** unos 15 a 16 archivos, una migración en el carril sensible y un correo que no saldría antes de DEPLOY ni se podría encender antes de NOTIFICACIONES. Coincido con la recomendación de dejarlo para NOTIFICACIONES. El humano lo dejó a esa recomendación («si lo dejas, el punto 1 se queda»), y el punto 1, el resumen al cerrar, queda en EXAMENES (RF-87).

### O-05 — El colegio no sabe que el correo nace apagado
Dónde: la introducción de la pregunta 12 del cuestionario («recibirán además un solo correo por examen») y RF-87 («Con NOTIFICACIONES llega, además, un solo correo»).
Qué pasa: por la regla 12 de `AGENTS.md`, el correo nace apagado y lo enciende la administración (RF-56). P-03 lo dice, pero el cuestionario y RF-87 no.
Qué se espera: unas palabras, «cuando la administración lo active», en la pregunta 12 (antes de enviarla) y en RF-87. Si el humano quiere este correo encendido por omisión, es una excepción a la regla 12 que debe decir él.

## 4. La pregunta 12a
**Cumple lo que pidió el humano.** El texto que pidió («el seguimiento con su resumen al cerrar y el correo único a los maestros») ya no es pregunta para el colegio, porque el humano lo decidió. Por eso va como «Así lo haremos con los maestros de la clase…». La 12a pregunta solo lo que el colegio debe responder: qué pasa con la administración (DC §4.2, «destinatarios administrativos»). Conserva las mismas letras y la misma recomendada que PC-13 13a.

**Se lee sin ambigüedad:** primero lo decidido, después una pregunta corta («¿Y la administración?»), y en las tres opciones queda claro quién recibe el correo. La única falta es O-05.

## 5. Alumnos adultos y el ejemplo de materia
- Busqué `menores|tutor|madres|padres` en el plan, el cuestionario, el PRD, ARCHITECTURE y ESSENTIALS. Solo quedan «Detalles menores», que es un título, y la frase de la Enmienda 2 que declara la corrección.
- Se conservan el aviso de privacidad del colegio y la aceptación del propio alumno: en PC-14 14a, en la pregunta 5a («sin que el alumno los acepte»), en R-05 («la acepta el propio alumno, que es adulto») y en P-14.
- El ejemplo «Derecho Fiscal I» está en PC-01 (c) y en la pregunta 1 c; «Matemáticas» ya no aparece.

## 6. El cuestionario, listo para enviarse
- No tiene ids internos: el grep de DOC6-06 sale vacío.
- Tiene 54 opciones y las 54 llevan «Implica:».
- Las preguntas informativas (12b y 14) se anuncian así.
- Es coherente con lo decidido: la introducción da por hecha DH-02 (a), y la 12 da por hechos DH-03 (a) y sus añadidos.
- No vi ninguna opción que induzca la respuesta.
- **Se puede enviar tal cual tras O-05.** Si el humano prefiere no esperar, O-05 se puede aclarar después sin daño.

## 7. Los documentos vivos, hunk por hunk
- **`docs/PRD.md`, 14 hunks contra `4a9cefc`:** l. 46 P-01, l. 62 P-02, l. 162 P-03, l. 165 P-04, l. 173 P-05, l. 189-195 P-06, l. 206 P-07 (§4.8 nueva), l. 268 P-08, l. 285-287 P-09, l. 296 P-10, l. 325 P-11, l. 371 P-12, l. 410 P-13 y l. 418 P-14. Ninguno de más.
  - Cotejo mecánico (un script de Python sobre el plan y los documentos): cada texto de «Texto que queda» aparece literal y una sola vez.
  - §4.8 tiene la cabecera, el párrafo y las 17 filas, que son las de la sección 1 en orden de número.
  - RN-11, RN-13 y RN-14 coinciden con la sección 1 carácter por carácter.
  - El patrón de DOC6-02 da 17 filas, todas en §4.8, y cada RN aparece una sola vez como título.
- **`docs/ARCHITECTURE.md`, 4 hunks:** l. 248 A-01, l. 445 A-02, l. 575 A-03 y l. 614 A-04 (D-34). Los cuatro son literales.
- **`docs/ARCHITECTURE-ESSENTIALS.md`, 1 hunk:** l. 144 E-01, literal.
- **`docs/ESTADO.md` contra `.antes-aplicacion-docs06`, 2 hunks:**
  - l. 307 T-01, que es literal y aparece una vez.
  - l. 706 T-03: cuatro filas literales, antes de «## 4. Decisiones…».
  - Nada más. La copia `.antes-T-01` muestra que el arquitecto aplicó T-03 y el orquestador, T-01.

## 8. Coherencia entre documentos
- **S-01:** ESSENTIALS mantiene «el admin no califica» en «Calificación» y agrega la excepción para exámenes en E-01. D-34 la registra. RF-72 y RF-91 dicen lo mismo. La frase «el admin no califica» de `ARCHITECTURE.md` l. 237 es de la ruta de calificar una entrega de tarea, así que no choca.
- **Las medidas y la cámara:** RN-11, A-03, E-01 y D-34 dicen lo mismo («disuaden y registran», la imagen no sale del navegador, la segunda salida cierra), y PC-10 y PC-11 quedan pendientes en los tres lugares.
- **Calificaciones:** RN-14, E-01 y la introducción de §4.8 dicen la misma regla («antes de que el colegio la responda y el humano la decida»).
- **Restos de la versión anterior:** «sin planear», «hasta que el cliente los confirme» y «EXAMENES-0[12]» solo quedan en D-30, que es historial. En ESTADO, T-01 conserva «EXAMENES-01 y EXAMENES-02» en el título de un punto ya sustituido, como dice el plan.

### O-06 — DH-13 (a) perdió su parte del calendario
Dónde: DH-13 (a) dice que el examen va en «Actividades de aprendizaje» (está en P-05 y RF-62), que el seguimiento va dentro del examen y que el examen aparece **en el calendario del alumno y del maestro (RF-20, RF-42)**.
Qué pasa: el calendario no quedó escrito en ningún documento vivo. RN-08 no lo cubre, porque el examen sigue «por confirmar» como actividad. Es el mismo caso que el arquitecto resolvió para DH-12.
Qué se espera: una frase en RF-73 o una línea en la fila 3 de T-03. Si no, el plan de EXAMENES lo toma de DH-13.

### O-07 — `aprobacion.md` nombra mal los puntos de ESTADO
Dónde: `aprobacion.md`, en «Resuelto», dice «los dos puntos de `docs/ESTADO.md` (T-02 y T-03 del plan)».
Qué pasa: cuando el humano aprobó, el plan daba al arquitecto T-01 y T-03; T-02 era del orquestador. Al final, T-01 lo aplicó el orquestador, que lleva la sección 2b, y T-03 el arquitecto.
Qué se espera: que la bitácora lo diga así. Lo corrige el orquestador; no cambia nada aplicado.

## 9. Pruebas que leen esos documentos
Busqué `PRD.md`, `ARCHITECTURE.md`, `ARCHITECTURE-ESSENTIALS.md` y `ESTADO.md` en el código y las pruebas de `frontend`, `backend` y `shared`, sin `node_modules`, sin el cliente generado y con las exclusiones de `.env`. También busqué las lecturas por `readFileSync`, `readFile(`, `?raw` e `import.meta.glob` hacia `docs`.
- **Ninguna prueba lee esos cuatro documentos.** La única que lee `docs/` es `tokens-r1.ataque` (`DESIGN.md`), y ese archivo no cambió.
- Por eso no corrí ninguna suite ni Docker.

## Para el humano
- **Veredicto: APROBADO CON OBSERVACIONES.** Lo que se aplicó a PRD, ARCHITECTURE, ESSENTIALS y ESTADO es exactamente lo del plan que usted aprobó, sin un cambio de más, y el cuestionario está corregido (alumnos adultos y «Derecho Fiscal I»).
- **El correo único por examen:** el costo que escribió el arquitecto se sostiene en el código, y coincido en dejarlo para NOTIFICACIONES. Por la regla 12 de `AGENTS.md`, ese correo **nace apagado** y lo enciende la administración. Si lo quiere encendido por omisión, dígalo: sería una excepción a esa regla.
- **Antes del commit y de enviar el cuestionario**, dos ajustes de una frase cada uno:
  - O-04: quitar «o archivarla» en RN-13.
  - O-05: decir en la pregunta 12 y en RF-87 que el correo llega «cuando la administración lo active».
- **Pueden ir en el mismo ajuste o después:** O-06 (el examen en el calendario, que dice DH-13) y O-07 (la bitácora).

---

# Cotejo de la Enmienda 3
Veredicto final de DOCS-06: APROBADO
Verificación propia: no corrí `lint`, `test` ni `build` porque no aplican: ninguna prueba lee los documentos cambiados, como se comprobó en la revisión final, punto 9. Lo que sí hice: `git diff --no-index --word-diff` contra las copias `.antes-enmienda-3` y repetir los scripts de cotejo del plan contra los documentos vivos.

**Archivos de la versión actual (SHA-256):**
- `plan.md` `26b3b008…`
- `preguntas-para-el-cliente.md` `3dd76438…`
- `docs/PRD.md` `f7ae329c…`
- Sin cambios: `docs/ARCHITECTURE.md` (`2f68ac2c…`, igual a su copia `.antes-enmienda-3`), `docs/ARCHITECTURE-ESSENTIALS.md` (`880c885d…`) y `docs/ESTADO.md` (`364cedb1…`).

**Hunks, ninguno sin declarar.**
- Plan, 5 hunks: RF-73 (O-06), RF-87 (O-05), RN-13 (O-04), el contexto de PC-13 (O-05) y la sección «Enmienda 3».
- Cuestionario, 1 hunk: la introducción de la pregunta 12 (O-05).
- PRD, 3 hunks: l. 210, RF-73; l. 221, RF-87; l. 330, RN-13.

**El PRD sigue igual al plan.** Los scripts de cotejo dan:
- Las 17 filas de §4.8 en orden.
- RN-11, RN-13 y RN-14, carácter por carácter.
- P-01 a P-14, A-01 a A-04 y E-01, cada uno presente una sola vez.
- El PRD sigue con 14 hunks contra `4a9cefc` y sin ninguna marca `[DH-`.

**Lo que pediste confirmar:**
- **O-04:** queda «Restringir el acceso o dar de baja de la clase no cierra un intento en curso». Ya no se contradice con «No se archiva una clase con un examen en curso».
- **O-05:** dice lo que pedí y no decide nada nuevo. Solo informa la regla vigente: RF-87 dice «cuando el Administrador lo encienda (nace apagado, RF-56)», PC-13 cita «regla 12 y RF-56», y la pregunta 12 dice «y la administración active ese correo (empieza apagado)». El cuestionario sigue sin ids internos (grep de DOC6-06 vacío).
- **O-06:** la frase nueva de RF-73 repite DH-13 (a) y no dice más: el examen va en «Actividades de aprendizaje» sin sección nueva, en el calendario del alumno y del maestro (RF-20 y RF-42), y su seguimiento está dentro del examen.
- **P-03, DH-03 y la fila 2 de T-03:** confirmo que ya traían la condición y no hacía falta tocarlas. P-03 y el añadido 2 de DH-03 dicen «nace apagado y se enciende con su interruptor»: aparece en el plan y una vez en el PRD. La fila 2 de T-03 dice «apagado por omisión, con su interruptor», y aparece en el plan y en ESTADO.
- **O-07:** `aprobacion.md`, en «Resuelto», ahora dice T-01 y T-03, quién aplicó cada uno y la corrección.

No queda ninguna observación abierta en DOCS-06.

## Para el humano
- DOCS-06 queda **APROBADO**, sin observaciones abiertas. PRD, ARCHITECTURE, ESSENTIALS y ESTADO dicen exactamente lo que usted aprobó.
- El cuestionario está listo para enviarse tal cual. Ahora dice que el correo de fin de examen empieza apagado y que lo activa la administración, como manda la regla 12.
- Siguiente paso: su commit de DOCS-06 y el envío del cuestionario al colegio. La pregunta 1 detiene el modelo de datos de EXAMENES.
