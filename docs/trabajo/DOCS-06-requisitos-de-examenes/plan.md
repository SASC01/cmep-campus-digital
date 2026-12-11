# Plan — DOCS-06 · requisitos de exámenes
Estado: LISTO (Enmienda 2, 2026-12-10). El humano aprobó el plan con DH-01 a DH-17 en la recomendada de cada una (la (b) en DH-04; la (a), con (i), en DH-06; la (a) en las demás) y DH-03 (a) con dos añadidos suyos (`aprobacion.md`, «Aprobación del humano (2026-12-10)»). PC-01 (la pregunta 1 al colegio) se responde antes de que el plan de EXAMENES fije el modelo de datos. El cuestionario ya puede enviarse
Carril: normal (solo documentos: sin código, sin migraciones, sin `infra/`, sin dependencias; lo confirma el manager)
Requisitos: RF-72, RF-73 y RF-74 y RN-11 (cambian); nuevos RF-78 a RF-91, RN-13 y RN-14; PRD §2, §4 (vocabulario), §4.5, §4.6, §6, §9 y §11 (preguntas 16 y párrafo de DOCS-04), RF-62 y RN-08, tocados donde se dice abajo; decisión nueva D-34 de `ARCHITECTURE.md` §20 (incluida, DH-01 (a))

Base de "No se toca": `main` = `4a9cefc`. Rama `docs/docs-06-requisitos-de-examenes`.

**Fuentes literales (no se editan):** el documento del cliente, `documento-del-cliente.md` (en este plan, "DC"); el encargo del humano, `encargo-del-humano.md` (sus puntos 3 y 4); la decisión 3 del Paso 0, en `aprobacion.md`. Las tres en esta carpeta.

**Cómo se cita el documento del cliente.** "DC §1.4 (l. 12)" es la sección 1, cuarta viñeta, línea 12 de `documento-del-cliente.md`. Las reglas de "Reglas confirmadas para incidencias" son "DC §3.R1" a "DC §3.R3" (l. 38 a 40); las dos decisiones abiertas de su sección 4 son "DC §4.1" (l. 44) y "DC §4.2" (l. 45); las filas de su tabla de pruebas son "DC §5 fila 1" (l. 55) a "DC §5 fila 16" (l. 70).

**Qué es este plan.** Lleva el documento del cliente a requisitos (RF y RN) para `docs/PRD.md`, marca qué cambia de RF-72, RF-73, RF-74 y RN-11, dice lo que un navegador no puede cumplir tal cual y presenta, una sola vez, todas las decisiones de producto en dos grupos: el **Grupo A** (DH-01 a DH-17), que decide el humano, y el **Grupo B** (PC-01 a PC-16), que responde el colegio; el Grupo B va redactado para enviarse tal cual en `preguntas-para-el-cliente.md`. No diseña el modelo de datos, las rutas ni las pantallas: eso es del plan de EXAMENES, que viene después.

## Preguntas bloqueantes

**Resueltas el 2026-12-10:** el humano eligió la recomendada en las cinco (DH-01 (a), DH-02 (a), DH-03 (a) con dos añadidos, DH-04 (b) y DH-05 (a)). Se conservan abajo como registro.

Cinco decisiones del Grupo A cambian el texto que DOCS-06 escribe en los documentos. Detalle, opciones, consecuencias y recomendación de cada una en "Grupo A".

1. **DH-01 · Cuándo y quién aplica los cambios.** Recomendación: (a) aplicar ya lo confirmado, con los huecos marcados con el id de su pregunta al colegio; edita el arquitecto con autorización por escrito, como en DOCS-05.
2. **DH-02 · Las políticas del documento que afectan calificaciones y que el colegio ya da por confirmadas** (cierre en la segunda salida, entrega con cero respuestas, cierre por vencimiento con lo recibido, borrador tardío que no cuenta, y las demás de la lista). Recomendación: (a) confirmarlas en bloque.
3. **DH-03 · Lo mínimo de avisos para EXAMENES mientras no exista NOTIFICACIONES.** Recomendación: (a) un seguimiento del examen para los maestros de la clase y el administrador, que es el único canal hasta NOTIFICACIONES (los eventos encolados se descartan a los 7 días, N-01).
4. **DH-04 · Cuántos encargos.** Recomendación: (b) un solo encargo, EXAMENES. El tamaño de sus subentregas es aparte (DH-04, nota final).
5. **DH-05 · La prioridad de los requisitos nuevos.** Recomendación: (a) todos M.

Las DH-06 a DH-17 no bloqueaban DOCS-06: el texto se escribió con la recomendación y con la marca de su DH; la Enmienda 2 quitó las marcas con lo que decidió el humano (la recomendada en todas). DH-17 se decide, a más tardar, antes de que el plan de EXAMENES programe cualquier regla que dependa del Grupo B. Las PC-01 a PC-16 tampoco lo bloquean con DH-01 (a): quedan como «Pendiente por confirmar (PC-xx de DOCS-06)» en el requisito.

## Suposiciones

- **S-01.** "Grupo" y "clase" son lo mismo (PRD, vocabulario de DOCS-04). Donde el documento dice "el grupo", este plan dice "la clase".
- **S-02.** "El maestro de la clase" del documento (DC §2.4, l. 24) se lee como "los maestros de la clase", porque una clase tiene de uno a dos maestros (RN-06). Quién hace qué entre dos maestros va en DH-08.
- **S-03.** "La administración" del documento es la cuenta única de Administrador (PRD §3). Si el colegio quiere avisar a otras personas de administración, es PC-13.
- **S-04.** "Notificaciones existentes" (DC, l. 5) no existe: NOTIFICACIONES no está construido (los eventos se encolan, no hay consumidores de avisos ni campana; `docs/ESTADO.md` 2b, verificación del orquestador del 2026-12-10, y `backend/src/workers/` solo tiene `correo-de-cuenta.ts`, `objetos.ts` y `envivo.ts`). Es DH-03.
- **S-05.** "Ciclos escolares" y "materia" (DC, l. 5 y §1.1 a §1.2) no existen en la plataforma: ni el PRD, ni ESSENTIALS, ni `backend/prisma/schema.prisma` los definen (grep sin distinguir mayúsculas de `ciclo|periodo|materia|parcial|examen` en el esquema: solo "material" y "parcial" de índices parciales). Hoy solo existe la clase. Es PC-01; la alternativa "Materia" está anotada como futura en D-31.
- **S-06.** La casilla «Mostrar a cada alumno su puntaje al terminar» nace desactivada, como dice RF-73 vigente ("por defecto, no"), que vino del colegio en DOCS-04 (`docs/trabajo/DOCS-04-nuevos-requisitos/aprobacion.md`, l. 24). El documento nuevo no dice el valor por omisión y no lo contradice.
- **S-07.** "Bloquea el clic derecho" de RF-74 vigente queda dentro de "las acciones habituales de copiar y pegar" (DC §2.3): el menú contextual es una de ellas. No se pierde.
- **S-08.** Las 16 filas de DC §5 son pruebas de aceptación del colegio. DOCS-06 las cita en el requisito del que salen; el plan de EXAMENES las lleva como pruebas requeridas, con su prefijo.
- **S-09.** Los exámenes no se comparten por el vínculo de RF-76: allí cada clase "tiene su propio maestro, sus actividades y sus calificaciones". Se escribe en RN-13 con la marca de DH-16 por si el humano quiere otra cosa.

## Alcance

**Entra:**
1. Los requisitos de exámenes redactados para el PRD: RF-72, RF-73 y RF-74 reescritos; RF-78 a RF-91 nuevos; RN-11 reescrita; RN-13 y RN-14 nuevas. Una subsección nueva, PRD §4.8 "Exámenes (DOCS-06)".
2. La tabla «hoy dice / pasa a decir / por qué» de RF-72, RF-73, RF-74 y RN-11.
3. Lo que un navegador no puede cumplir tal cual, punto por punto, con lo que sí se garantiza y cómo queda escrito.
4. Las decisiones de producto, una sola vez: Grupo A (DH-01 a DH-17) y Grupo B (PC-01 a PC-16), y `preguntas-para-el-cliente.md`, que cubre todo el Grupo B en 14 preguntas (tabla 4.3).
5. Los cambios con ancla literal en `docs/PRD.md`, `docs/ARCHITECTURE.md` (solo lo que es requisito, regla de negocio o registro de la decisión), `docs/ARCHITECTURE-ESSENTIALS.md` (solo la regla de negocio) y `docs/ESTADO.md` (2b y §3).
6. El inventario de las pruebas que leen documentos.

**No entra:** código, pruebas, modelo de datos, SQL, migraciones, rutas, códigos de error, eventos y su forma, trabajos diferidos, pantallas, textos de interfaz que el documento no da, subentregas de EXAMENES, `docs/DESIGN.md` y el sistema visual, `CLAUDE.md` y `AGENTS.md` (no cambian: ver "Cambios por documento"), las pruebas de aceptación como casos (van al plan de EXAMENES), cerrar las preguntas al colegio y reescribir historial (D-30, las entradas fechadas de `ESTADO.md` y los planes cerrados). El modelo para "banco, examen publicado, intento, respuestas, incidencias y notificaciones" que pide DC §5 (l. 49) es del plan de EXAMENES.

## 1. Requisitos nuevos, redactados

### Numeración (comprobada en `docs/PRD.md` de `4a9cefc`)
- El último RF es **RF-77** (§4.7); la última RN, **RN-12**; la última pregunta de §11, la **22**; la última decisión de `ARCHITECTURE.md` §20, **D-33**. Grep de RF-78 en adelante, RN-13 en adelante y RNF-14 en adelante en todo `docs/`: sin resultados.
- RF-72, RF-73 y RF-74 conservan su número (ya son de exámenes; la decisión 3 pide marcar qué cambia de ellos). Los nuevos van de **RF-78 a RF-91**, correlativos. RN-11 conserva su número; nuevas **RN-13** y **RN-14**.
- Todos van a una subsección nueva, **PRD §4.8 "Exámenes (DOCS-06)"**, después de §4.7; en §4.6 queda una línea que remite a §4.8 (cambio P-07).
- **Encargo:** "EXAMENES" (DH-04 b, decidida).
- **Prioridad:** M en todos (DH-05 a). Los que tienen una parte por confirmar la dicen dentro del texto, como RF-76.

### Textos para la tabla de PRD §4.8 (columnas "ID | Requisito | Prioridad")

Cada fila trae, después del texto, de dónde sale. Las marcas de las decisiones del Grupo A ("[DH-xx]") se quitaron en la Enmienda 2: el texto es el de la opción que decidió el humano. "PC-xx de DOCS-06" sí queda en el PRD hasta que el colegio responda.

**RF-72 · Banco de preguntas (cambia).** Prioridad M.
> | RF-72 | **Banco de preguntas (EXAMENES):** cada maestro tiene su propio banco de preguntas, organizado por materia y parcial (RF-78). Admite preguntas abiertas, de opción múltiple y de verdadero o falso, con imágenes en el enunciado y en las opciones; el maestro las crea, edita y borra. Las cerradas llevan su clave de corrección, que se queda en el servidor (RN-13). El Administrador ve todos los bancos, agrega preguntas al banco de un maestro y puede hacer todo lo que el maestro hace con su banco y sus exámenes (RF-73, RF-78 a RF-83, RF-87 y RF-91), también calificar; prepara un examen con el banco de un maestro de la clase, que elige al prepararlo. El banco es del maestro: puede editar o borrar también las preguntas que el Administrador agregó a su banco. **Pendiente por confirmar (PC-01 y PC-06 de DOCS-06):** qué es una materia en la plataforma y si una pregunta de opción múltiple admite varias respuestas correctas | M |

Sale de: DC §1.1 (l. 9), DC §1.3 (l. 11), DC §4.2 (l. 45). Sustituye a RF-72 de DOCS-04 (tabla de la sección 2).

**RF-78 · Parciales del banco (nuevo).** Prioridad M.
> | RF-78 | **Parciales (EXAMENES):** en cada materia, el banco del maestro empieza con un parcial en el ciclo escolar. El botón «Agregar preguntas para el segundo parcial» abre la sección siguiente; su texto cambia para el tercero y así hasta el sexto, que es el último. Un examen parcial usa solo preguntas de su parcial y de su materia; el final y el extraordinario, las de todos los parciales impartidos de esa materia (RF-79). Un parcial impartido es el que el maestro ya abrió en su banco para esa materia; puede dejarlo fuera de un examen con cero preguntas. **Pendiente por confirmar (PC-01 de DOCS-06):** qué son la materia y el ciclo escolar en la plataforma | M |

Sale de: DC §1.2 (l. 10).

**RF-73 · Preparar y publicar un examen (cambia).** Prioridad M.
> | RF-73 | **Preparar y publicar un examen (EXAMENES):** un maestro de la clase, con su banco, o el Administrador prepara un examen de la clase: su tipo (parcial, final o extraordinario; sin límite de exámenes de cada tipo), cuántas preguntas incluye y cómo se eligen: a mano o con un sorteo sin repeticiones, uno solo para toda la clase. El sorteo se hace al preparar: quien prepara ve las preguntas sorteadas, les pone puntos y puede volver a sortear hasta publicar. Si pide más preguntas de las disponibles, la plataforma dice cuántas faltan. Fija los puntos de cada pregunta para ese examen y el total; no se publica si la suma no coincide. Al publicar, el examen conserva la selección, los enunciados, las opciones, las imágenes, las claves y los puntos de esa versión: editar el banco después no altera un examen publicado, y el alumno lo ve y se le califica sobre la versión publicada. Antes de que empiece la ventana se pueden cambiar la fecha, la hora, la duración y la opción de mostrar el puntaje, o retirar la publicación (vuelve a preparación); las preguntas y los puntos de la versión no se editan. Desde que hay un intento, solo cambia la opción de mostrar el puntaje (y lo que se decida sobre una clave equivocada, PC-07 de DOCS-06). Un examen con intentos solo lo borra el Administrador, con confirmación explícita. Los dos maestros de la clase ven todos sus exámenes, sus intentos y su seguimiento; editar o borrar un examen antes de publicarlo es de su autor y del Administrador. El examen aparece en «Actividades de aprendizaje» (RF-62), sin sección nueva, y en el calendario del alumno y del maestro (RF-20, RF-42); su seguimiento está dentro del examen. Sustituye a "un examen elige preguntas al azar del banco" (DOCS-04) | M |

Sale de: DC §1.3 (l. 11), DC §1.4 (l. 12), DC §5 filas 2 y 3 (l. 56 y 57).

**RF-79 · Final y extraordinario (nuevo).** Prioridad M.
> | RF-79 | **Final y extraordinario (EXAMENES):** el maestro o el Administrador elige las preguntas concretas o cuántas sortear: del banco conjunto de los parciales impartidos o con una cantidad por parcial, que puede ser desigual o cero. Con cantidades por parcial, la plataforma valida que sumen el total pedido y que cada parcial elegido tenga suficientes preguntas; si se sortea, se sortea una sola vez para toda la clase, con esas cantidades (por ejemplo, 3 del primer parcial, 2 del segundo y 0 del tercero: cinco preguntas). El extraordinario lo presentan solo los alumnos que el maestro o el Administrador habilitan uno por uno (RN-13). **Pendiente por confirmar (PC-03 de DOCS-06):** quién presenta el final y cómo cuenta el extraordinario en las calificaciones | M |

Sale de: DC §1.2 (l. 10, última frase), DC §1.5 (l. 13), DC §5 filas 10 y 16 (l. 64 y 70).

**RF-80 · Orden de las preguntas (nuevo).** Prioridad M.
> | RF-80 | **Orden de las preguntas (EXAMENES):** es una decisión independiente de la selección. Al preparar el examen se elige un orden común, definido en ese momento, o un orden aleatorio por alumno. El orden de cada intento se guarda y sobrevive a recargas y reconexiones; dos alumnos pueden coincidir por azar. La aleatorización acordada es la del orden de las preguntas | M |

Sale de: DC §1.6 (l. 14), DC §5 fila 2 (l. 56).

**RF-81 · Horario del examen (nuevo).** Prioridad M.
> | RF-81 | **Horario (EXAMENES):** al crear el examen se fijan la fecha, la hora de inicio y una duración de 40 a 120 minutos, inclusive (39 y 121 se rechazan). El servidor calcula un cierre común para la clase: la hora de inicio más la duración. Antes de entrar, el alumno ve la hora de cierre y el tiempo restante. Solo se empieza dentro de esa ventana, con la cámara activa (RF-74) y tras aceptar el aviso inicial (RF-84). Quien entra tarde dispone del tiempo que queda (en un examen de 12:00 a 12:40, quien inicia a las 12:10 tiene 30 minutos) y, al cierre, nadie más entra. Las pruebas de cámara, la entrada tardía, las recargas y las reconexiones no desplazan el cierre | M |

Sale de: DC §1.7 (l. 15), DC §5 filas 1 y 11 (l. 55 y 65).

**RF-82 · Mostrar el puntaje (nuevo).** Prioridad M.
> | RF-82 | **Mostrar el puntaje (EXAMENES):** el panel de creación incluye «Mostrar a cada alumno su puntaje al terminar», desactivada por omisión (como decía RF-73 de DOCS-04). Desactivada, el alumno recibe el acuse de entrega sin puntaje. Activada, ve su puntaje individual cuando el intento esté calificado; si hay respuestas abiertas por revisar, ve el estado pendiente hasta tener la calificación completa. Cada examen tiene su propia opción. La opción controla el puntaje, no la publicación de las claves (PC-09 de DOCS-06). **Pendiente por confirmar (PC-08 de DOCS-06):** si, con la opción desactivada, el puntaje tampoco aparece después en "Calificaciones" del alumno | M |

Sale de: DC §1.8 (l. 16), DC §5 fila 15 (l. 69); el valor por omisión, de RF-73 vigente (S-06).

**RF-83 · Otro intento y reposición (nuevo).** Prioridad M.
> | RF-83 | **Otro intento y reposición (EXAMENES):** el maestro o el Administrador puede autorizar otro intento a un alumno. Cada intento conserva su entrega y su calificación por separado, y el responsable elige de forma explícita cuál cuenta; el registro de la calificación identifica esa elección. Una reposición posterior al cierre lleva su propio horario, sin extender el examen de los demás. **Pendiente por confirmar (PC-05 de DOCS-06):** qué intento cuenta mientras nadie elige, si la reposición usa las mismas preguntas y cómo se programa su horario | M |

Sale de: DC §1.9 (l. 17), DC §4.1 (l. 44, última frase), DC §5 fila 14 (l. 68).

**RF-74 · Presentar con la cámara (cambia).** Prioridad M.
> | RF-74 | **Presentar con la cámara (EXAMENES):** solo se empieza con la cámara activa. Durante el intento, el alumno ve su cámara en una esquina; la imagen se queda en su dispositivo: la plataforma no transmite ni guarda video, audio, fotos ni capturas. "Cámara activa" significa que el navegador recibe una señal de cámara, no que se haya comprobado quién está delante (RN-11). Si al inicio falta el permiso o el dispositivo, el alumno puede reintentar la prueba dentro del horario. Si la cámara se interrumpe durante el intento, se conservan las respuestas, se bloquea su edición, se le muestra cómo reactivarla y se registran la interrupción y la recuperación; el reloj sigue corriendo y, al recuperarse, la edición vuelve solo si el intento sigue abierto. La interrupción de la cámara no consume la advertencia de RF-86. La cámara se libera al terminar el intento. Sustituye a las medidas de DOCS-04, que pasan a RF-74, RF-84 a RF-87 y RN-11. **Pendiente por confirmar (PC-15 de DOCS-06):** qué pasa con un alumno que no tiene cámara | M |

Sale de: DC §1.7 (l. 15, "con la cámara activa"), DC §2.1 (l. 21), DC §2.2 (l. 22), DC §2.6 (l. 26, última frase), DC §5 fila 6 (l. 60).

**RF-84 · Aviso inicial (nuevo).** Prioridad M.
> | RF-84 | **Aviso inicial (EXAMENES):** antes de empezar, el alumno lee un aviso que explica las reglas del examen, incluidos el alcance del control de copiar y pegar (RF-85) y lo que cuenta como salida (RF-86), y lo acepta de forma expresa; sin aceptarlo no empieza. El aviso inicial no cuenta como advertencia. **Pendiente por confirmar (PC-14 de DOCS-06):** el aviso de privacidad y el consentimiento para usar la cámara, cuyo texto da el colegio | M |

Sale de: DC §1.7 (l. 15, "El aviso explica las reglas y exige aceptación expresa"), DC §2.3 (l. 23, última frase), DC §2.4 (l. 24, última frase); PRD pregunta 16 (aviso de privacidad y consentimiento).

**RF-85 · Copiar y pegar (nuevo).** Prioridad M.
> | RF-85 | **Copiar y pegar (EXAMENES):** dentro de la página del examen se bloquean las acciones habituales de copiar y pegar, incluido el menú contextual (clic derecho). La plataforma no lee ni guarda el contenido del portapapeles. El bloqueo disuade: se salta con herramientas del navegador o del sistema y no impide capturas ni otro dispositivo (RN-11) | M |

Sale de: DC §2.3 (l. 23); el clic derecho, de RF-74 vigente (S-07).

**RF-86 · Salidas de la pantalla del examen (nuevo).** Prioridad M.
> | RF-86 | **Salidas de la pantalla del examen (EXAMENES):** cuenta una salida al cambiar de pestaña o minimizar el examen. La plataforma la detecta cuando el navegador informa que la página del examen dejó de estar visible; con esa misma señal el navegador informa también recargar o cerrar la pestaña y, en un teléfono, bloquear la pantalla o recibir una llamada, que no cuentan ni dejan de contar hasta que el colegio responda (PC-10 y PC-11; límites en RN-11). Las señales de un mismo episodio se agrupan: una salida seguida del regreso es un solo evento, aunque el navegador emita varias señales. No consumen la advertencia la pérdida de foco con la página todavía visible (por ejemplo, al atender un permiso), una pérdida de red, una interrupción de la cámara ni el aviso inicial. **Primera salida:** se registra y se avisa (RF-87); al volver, el alumno ve «Se detectó un cambio de pantalla. Esta es tu única advertencia. Si vuelves a salir, se entregarán tus respuestas y se cerrará el examen» y pulsa «Entendido» para continuar. **Segunda salida:** el intento se cierra automáticamente y entrega lo respondido, aunque sean cero respuestas, sin esperar el regreso ni otra confirmación; se registra el motivo, se avisa y se califica lo entregado. **Pendiente por confirmar (PC-10 y PC-11 de DOCS-06):** si recargar o cerrar la pestaña cuenta como salida, y qué pasa al bloquear el teléfono o al recibir una llamada | M |

Sale de: DC §2.4 (l. 24), DC §2.5 (l. 25), DC §3.R1 (l. 38), DC §4.1 (l. 44), DC §5 filas 4, 5 y 12 (l. 58, 59 y 66). El texto del aviso al volver y el del botón son literales del documento; el plan de EXAMENES no los cambia sin pedirlo.

**RF-87 · Estado, eventos y avisos para el maestro y la administración (nuevo).** Prioridad M.
> | RF-87 | **Estado, eventos y avisos del intento (EXAMENES):** los maestros de la clase y el Administrador reciben el estado y los eventos de cada intento. Se avisa del inicio con la cámara activa, de la primera salida y del cierre por la segunda salida, con el alumno, la clase, el examen, la hora y el tipo de evento. Si la red falló, el evento distingue la hora observada en el dispositivo y la hora en que lo recibió el servidor. Los reintentos no duplican avisos. Mientras no exista NOTIFICACIONES, el maestro y el Administrador ven el estado y los eventos en el seguimiento del examen, que es el único canal: ningún aviso le llega a nadie hasta NOTIFICACIONES, y los eventos de antes no se convertirán en avisos. Al cerrar el examen, el seguimiento muestra arriba un resumen: cuántos entregaron, quiénes no presentaron y, destacados, a quiénes se les cerró por la segunda salida. Con NOTIFICACIONES, y cuando el Administrador lo encienda (nace apagado, RF-56), llega además un solo correo por examen a los maestros de la clase al vencer el tiempo (§4.5). **Pendiente por confirmar (PC-13 de DOCS-06):** el canal y los destinatarios de los avisos de administración, y qué fallas técnicas solo quedan en el historial | M |

Sale de: DC §2.1 (l. 21, "El maestro y la administración reciben el estado y los eventos del intento"), DC §2.4 a §2.6 (l. 24 a 26), DC §4.2 (l. 45, segunda frase), DC §5 fila 4 (l. 58); encargo del humano, punto 3 (l. 24); el resumen al cerrar y el correo único, de los dos añadidos del humano a DH-03 (a) (`aprobacion.md`, 2026-12-10).

**RF-88 · Guardado automático (nuevo).** Prioridad M.
> | RF-88 | **Guardado automático (EXAMENES):** las opciones elegidas y el texto de las respuestas abiertas se guardan solos mientras el alumno escribe. La pantalla distingue «Guardado» (confirmado por el servidor) de «Pendiente de enviar» (solo en ese navegador). Los cambios pendientes se conservan por intento y por alumno, solo hasta que el servidor los confirma, se cierra el intento o el alumno cierra sesión (antes de cerrar sesión con cambios pendientes, se le avisa), y una solicitud atrasada nunca sobrescribe una respuesta más reciente | M |

Sale de: DC §3.1 (l. 30).

**RF-89 · Sin conexión (nuevo).** Prioridad M.
> | RF-89 | **Sin conexión (EXAMENES):** perder internet y reconectarse no consume la advertencia ni reinicia el tiempo: dentro del plazo, el alumno vuelve al mismo intento, con sus respuestas y su orden (en un examen de 10:00 a 10:40, si la red falla y vuelve a las 10:25, sigue con 15 minutos y se sincroniza lo pendiente que el servidor reciba dentro del plazo). Si el intento sigue abierto y la cámara funciona, el alumno puede seguir escribiendo sin internet en el mismo navegador. Si intenta entregar sin red, la pantalla dice que la entrega está pendiente de confirmación y la plataforma la reintenta dentro del plazo; solo la confirma con el acuse del servidor. Sin conexión, la pantalla le dice que al vencer el plazo el intento se cierra con lo que el servidor haya recibido. Recuperar un borrador local depende de usar el mismo navegador y de que su almacenamiento siga disponible; las respuestas confirmadas están en el servidor. Ante una segunda salida sin internet, la edición se bloquea de inmediato y se conservan el evento y las respuestas de ese instante: si hay conexión antes del cierre, se sincronizan la entrega y el aviso; si el servidor ya cerró por tiempo, conserva lo recibido dentro del plazo y registra aparte la salida comunicada tarde | M |

Sale de: DC §3.2 (l. 31), DC §3.3 (l. 32, segunda frase), DC §3.R2 (l. 39), DC §3.R3 (l. 40), DC §5 filas 7 y 13 (l. 61 y 67).

**RF-90 · Cierre y entrega definitiva (nuevo).** Prioridad M.
> | RF-90 | **Cierre y entrega definitiva (EXAMENES):** al vencer el plazo, el intento se cierra con lo recibido aunque el alumno esté desconectado, tenga la cámara apagada, nunca regrese o tenga el navegador cerrado. La entrega manual, el vencimiento y la segunda salida dan lugar a una sola entrega definitiva: repetir una solicitud, pulsar dos veces o recibir tarde una respuesta de red conserva el resultado, y una entrega al mismo tiempo que el vencimiento tiene un único cierre, con las respuestas confirmadas y el motivo coherentes al volver a consultar. Cerrado el intento, el servidor rechaza toda modificación. Si el alumno vuelve después del vencimiento, ve el estado final y cuántas respuestas se recibieron; el intento no se reabre y un borrador que llegue después del plazo no se incorpora como entregado: la pantalla distingue ese borrador de lo entregado | M |

Sale de: DC §3.3 (l. 32), DC §3.4 (l. 33), DC §5 filas 8, 9 y 11 (l. 62, 63 y 65).

**RF-91 · Calificar un examen (nuevo).** Prioridad M.
> | RF-91 | **Calificar un examen (EXAMENES):** las preguntas cerradas se califican con su clave; las abiertas las revisa a mano un maestro de la clase o el Administrador y admiten crédito parcial. Cuando corresponda, el intento muestra «Pendiente de revisión» hasta que se califiquen las abiertas. La razón del cierre (entrega manual, vencimiento o segunda salida) se muestra aparte de la calificación. **Pendiente por confirmar (PC-02 a PC-07 y PC-09 de DOCS-06):** cómo cuenta el examen en las calificaciones de la clase, el final y el extraordinario, el alumno que no presenta, qué intento cuenta mientras nadie elige, varias respuestas correctas y su crédito parcial, corregir una clave equivocada y si el alumno revisa sus errores y las claves | M |

Sale de: DC §1.3 (l. 11, "Las cerradas se califican con la clave y las abiertas admiten revisión manual y crédito parcial"), DC §3.5 (l. 34), DC §4.2 (l. 45, primera frase).

### Reglas de negocio (PRD §5)

**RN-11 (cambia):**
> ### RN-11 Exámenes: medidas y sus límites (DOCS-04; DOCS-06)
> - Las medidas (cámara, salidas de la pantalla del examen y copiar y pegar) actúan sobre lo que el navegador del alumno informa. Disuaden y registran, y la segunda salida cierra el intento (RF-86); no impiden capturas de pantalla, otro dispositivo u otra persona, ni que alguien con conocimientos técnicos altere lo que la página informa.
> - La cámara solo se usa en el navegador del alumno: la plataforma no transmite ni guarda video, audio, fotos ni capturas. "Cámara activa" es que el navegador recibe una señal de cámara: no identifica a la persona ni distingue una cámara tapada o una cámara virtual.
> - Cuenta una salida al cambiar de pestaña o minimizar el examen (RF-86). La plataforma la detecta cuando el navegador informa que la página del examen dejó de estar visible. Con esa misma señal el navegador informa también recargar o cerrar la pestaña y, en un teléfono, bloquear la pantalla, pasar a otra aplicación o recibir una llamada: si esos casos cuentan como salida está **pendiente por confirmar (PC-10 y PC-11 de DOCS-06)**. No se detecta otra ventana que quede encima mientras el navegador siga dando la página por visible, un segundo monitor ni otro dispositivo; no todos los navegadores tratan igual una ventana tapada por completo. En un teléfono, el aviso de una salida puede no llegar al servidor hasta que el alumno vuelve a la página; si no vuelve, el intento se cierra por tiempo con lo recibido.
> - La plataforma no lee el portapapeles.
> - La cámara solo funciona en una conexión segura (HTTPS, o la dirección local en desarrollo).
> - No se usa ningún servicio externo de supervisión.
> - La regla se aplica en el navegador; lo que decide el servidor está en RN-13.

Sale de: RN-11 vigente; DC §2.1 a §2.3 (l. 21 a 23), DC §2.2 (l. 22, última frase), DC §3.R1 (l. 38); `ARCHITECTURE.md` §19 punto 11 ("No se usa ningún servicio externo de supervisión"); sección 3 de este plan (límites del navegador).

**RN-13 (nueva):**
> ### RN-13 Exámenes: el intento (DOCS-06)
> - El servidor manda: calcula el cierre común (RF-81), decide si se puede entrar, guarda las respuestas, cierra el intento al vencer aunque el navegador esté cerrado y rechaza toda modificación después del cierre. Cada intento tiene una sola entrega definitiva (RF-90).
> - Solo presenta un examen el alumno inscrito en la clase; el extraordinario y una reposición, además, solo el alumno habilitado de forma individual. El servidor lo verifica en cada petición, también ante otro alumno que intente abrirlo. El alumno con acceso restringido no presenta exámenes (RN-03).
> - Las claves de corrección se quedan en el servidor: nunca viajan al navegador durante el intento.
> - Un examen publicado conserva su versión: editar el banco no lo altera (RF-73).
> - Los plazos se miden con la hora del servidor; la hora observada en el dispositivo se guarda como dato, sin garantía.
> - Cuántas sesiones pueden editar un mismo intento: **pendiente por confirmar (PC-12 de DOCS-06)**.
> - Un examen es de su clase: las clases vinculadas no lo comparten (RF-76).
> - Restringir el acceso o dar de baja de la clase no cierra un intento en curso: sigue en el servidor y se cierra a su hora con lo recibido, sin contar como salida, y el seguimiento lo muestra. Un alumno inscrito después de publicar presenta si entra dentro de la ventana. No se archiva una clase con un examen en curso.
> - La regla se aplica en el backend.

Sale de: DC §1.1 (l. 9, "El alumno accede a los exámenes habilitados para él en su clase"), DC §1.3 (l. 11, última frase), DC §1.4 (l. 12), DC §1.7 (l. 15), DC §3.3 y §3.4 (l. 32 y 33), DC §3.R3 (l. 40), DC §4.1 (l. 44, segunda frase), DC §5 filas 3, 9 y 10 (l. 57, 63 y 64); RN-03 y RF-76 vigentes. La frase de la hora observada sale de DC §2.6 (l. 26: "distingue la hora observada y la de recepción"): el dispositivo puede tener la hora mal o alterada (sección 3, punto L-10). La viñeta de restringir, dar de baja o archivar sale de DH-12 (a), decidida por el humano (Enmienda 2), y la de las clases vinculadas, de DH-16 (a).

**RN-14 (nueva):**
> ### RN-14 Exámenes en las calificaciones (DOCS-06)
> - Se califica lo entregado, también un intento con cero respuestas (RF-86, RF-90). Las cerradas, con su clave; las abiertas, a mano y con crédito parcial (RF-91).
> - Con otro intento, cada uno conserva su entrega y su calificación, y cuenta el que el responsable elija de forma explícita (RF-83).
> - **Pendiente por confirmar con el colegio (PC-02 a PC-09 de DOCS-06):** si el examen cuenta en la calificación general de la clase y cómo; quién presenta el final y cómo cuenta el extraordinario; el alumno que no presenta; qué intento cuenta mientras nadie elige; varias respuestas correctas; corregir una clave; si el puntaje oculto aparece en "Calificaciones"; y si el alumno revisa sus errores y las claves. Ninguna de estas reglas se programa antes de que el colegio la responda y el humano la decida (decisión del humano, 2026-12-10).
> - La regla se aplica en el backend.

Sale de: DC §1.3 (l. 11), DC §1.9 (l. 17), DC §2.5 (l. 25, "Se califica lo entregado"), DC §5 filas 5 y 14 (l. 59 y 68); encargo del humano, punto 4 (l. 31: "Ninguna política que afecte calificaciones se programa antes de que yo la decida").

### Las 16 pruebas del colegio y su requisito

| DC §5 fila | Caso (resumen) | Requisito |
|---|---|---|
| 1 | 39, 40, 120 y 121 minutos | RF-81 |
| 2 | 10 de 20 sorteadas; dos alumnos; orden aleatorio | RF-73, RF-80 |
| 3 | Se modifica el banco después de publicar | RF-73, RN-13 |
| 4 | Sale, regresa y acepta la advertencia | RF-86, RF-87 |
| 5 | Segunda salida con dos y con cero respuestas | RF-86, RN-14 |
| 6 | Se pierde la cámara, se reconecta y hay tiempo | RF-74 |
| 7 | 10:00 a 10:40; falla la red y vuelve a las 10:25 | RF-89 |
| 8 | Regresa a las 10:41 con un borrador pendiente | RF-90 |
| 9 | Entrega al mismo tiempo que vence | RF-90, RN-13 |
| 10 | Otro alumno abre el examen o el extraordinario sin habilitación | RF-79, RN-13 |
| 11 | 12:00 a 12:40; inicia a las 12:10 | RF-81, RF-90 |
| 12 | Pierde el foco con el examen visible al pedir un permiso | RF-86 |
| 13 | Segunda salida sin conexión | RF-89 |
| 14 | Reposición; elige el primer intento | RF-83, RN-14 |
| 15 | Dos exámenes con distinta visibilidad del puntaje | RF-82 |
| 16 | 3, 2 y 0 preguntas por parcial | RF-79 |

## 2. Qué cambia de RF-72, RF-73, RF-74 y RN-11

Textos de "hoy" copiados de `docs/PRD.md` en `4a9cefc` (l. 193, 194, 195 y 285 a 287).

| Requisito | Hoy dice | Pasa a decir | Por qué |
|---|---|---|---|
| RF-72 | "Banco de preguntas (EXAMENES-01): cada maestro tiene un banco de preguntas, reutilizable en todas sus clases, con preguntas abiertas y de opción múltiple; las crea, edita y borra". Prioridad "Por confirmar" | El banco de cada maestro se organiza **por materia y parcial** (RF-78); suma **verdadero o falso** e **imágenes** en enunciado y opciones; las claves se quedan en el servidor; el **Administrador** ve todos los bancos, agrega preguntas al de un maestro y hace todo lo que el maestro hace. Prioridad M | DC §1.1 y §1.3. "Reutilizable en todas sus clases" no se repite: depende de qué sea una materia (PC-01); con PC-01 (b) o (c) se conserva, con (a) se pierde salvo que se copie (ver PC-01). El papel del Administrador choca con "el Administrador no califica" (DH-06) |
| RF-73 | "Examen (EXAMENES-01): un examen elige preguntas al azar del banco. El maestro decide si el alumno ve su resultado; por defecto, no. Por confirmar: tiempo límite, número de intentos, quién califica las preguntas abiertas, cuántas preguntas tiene cada examen y si pondera en una categoría como las demás actividades (recomendación: sí)". Prioridad "Por confirmar" | Preparar y publicar: tipo (parcial, final, extraordinario), **selección a mano o un sorteo único para toda la clase**, cuántas preguntas (las que fije el maestro; dice cuántas faltan), **puntos por pregunta y total validados**, **versión congelada** al publicar. La visibilidad del resultado pasa a RF-82 (sigue "por defecto, no"); el tiempo límite, a RF-81 (40 a 120 minutos); los intentos, a RF-83 (uno, y otros que autorice el responsable); quién califica las abiertas, a RF-91 (el maestro o el Administrador). **Sigue por confirmar** si pondera (PC-02). Prioridad M | DC §1.2 a §1.9. "Al azar" era ambiguo: el colegio fija que el sorteo es uno para toda la clase y que lo aleatorio por alumno es solo el orden (RF-80). Cuatro de las cinco preguntas de RF-73 quedan contestadas por el documento |
| RF-74 | "Medidas de disuasión y registro (EXAMENES-02): cámara encendida obligatoria para iniciar el examen, con detección de que se apaga; detección y registro de cada cambio de pestaña o de ventana, con un aviso al alumno; bloqueo de copiar, pegar y clic derecho en la página; registro de eventos por alumno y examen, visible para el maestro. **Límites, explícitos:** […] son disuasión, no control. **No se graba video:** […]. Por confirmar: el aviso de privacidad y el consentimiento antes de encender la cámara (recomendación: obligatorios; el texto lo da el colegio)". Prioridad "Por confirmar" | Se parte en cuatro: **RF-74** (la cámara: vista en una esquina, la imagen no sale del dispositivo, reintento al inicio, interrupción que bloquea la edición sin consumir advertencia y se registra), **RF-84** (aviso inicial con aceptación expresa), **RF-85** (copiar y pegar, sin leer el portapapeles) y **RF-86** (salidas: **la primera advierte y la segunda cierra el intento y entrega**). El registro pasa a RF-87, **visible para los maestros y el Administrador, con avisos**. Los límites pasan a RN-11. El consentimiento sigue por confirmar (PC-14). Prioridad M | DC §2 y §3.R1. Tres cambios de fondo: (1) la medida ya no es solo registro: la segunda salida tiene consecuencia sobre la calificación (DH-02); (2) "cambio de ventana" deja de contar si la página sigue visible (DC §3.R1: la pérdida de foco con la página visible no consume advertencia); (3) la cámara se muestra al alumno y su interrupción bloquea la edición, en lugar de solo "detectarse" |
| RN-11 | "Exámenes (DOCS-04; hito 3, pendiente por confirmar): Pendiente por confirmar con el cliente; no se planea hasta que el humano lo cierre (RF-72 a RF-74). Las medidas de EXAMENES-02 disuaden y registran; no impiden. Una página web no puede impedir capturas de pantalla ni el uso de otro dispositivo, y la plataforma no graba video del alumno" | "Exámenes: medidas y sus límites": se conserva que no impiden y que no se graba; se agrega que la segunda salida cierra, qué es "cámara activa", qué cuenta como salida (con las palabras del colegio), cómo se detecta, qué casos siguen pendientes (PC-10 y PC-11) y qué no se detecta, que no se lee el portapapeles, que la cámara exige conexión segura y que no hay servicio externo de supervisión. Lo que decide el servidor pasa a RN-13; lo de las calificaciones, a RN-14 | DC §2 y §3.R1 y la sección 3 de este plan. "Pendiente por confirmar; no se planea" deja de ser cierto: el colegio entregó el requisito y el humano abrió DOCS-06 y EXAMENES (`docs/ESTADO.md` 2b) |

## 3. Lo que un navegador no puede cumplir tal cual

Cada fila: el punto del documento, qué sí se puede garantizar, qué no, y cómo queda escrito el requisito para no prometer de más. "Garantiza el servidor" es lo que no depende de que la página del alumno diga la verdad. Lo marcado "sin verificar" no lo comprobé con un navegador (ningún agente los abre; las comprobaciones con cámara las hace el humano en Chrome, encargo, l. 27).

| # | Punto del documento | Qué sí se garantiza | Qué no | Cómo queda escrito | Decisión |
|---|---|---|---|---|---|
| L-01 | Detectar cada salida de la pantalla del examen (DC §2.4, §2.5, §3.R1) | La página sabe cuándo el navegador la da por oculta o visible: cambiar de pestaña, minimizar y, en un teléfono, pasar a otra aplicación o apagar la pantalla. Puede agrupar las señales de un mismo episodio. Distingue la pérdida de foco con la página visible (un permiso, una ventana encima) de dejar de verse, como pide DC §3.R1 | Otra ventana encima mientras el navegador siga dando la página por visible, un segundo monitor, otro dispositivo, una máquina virtual. Una ventana tapada por completo: unos navegadores la dan por oculta y otros no (sin verificar por navegador). Un alumno con conocimientos técnicos puede apagar la detección: el servidor solo sabe lo que la página le informa, y cuándo dejó de informar | RF-86 y RN-11 definen la salida con las palabras del colegio («al cambiar de pestaña o minimizar el examen»); la señal de visibilidad queda como el mecanismo con que se detecta y como límite, no como definición (M-01); RN-11, lo que no se detecta | — (la definición del colegio ya excluye la pérdida de foco con la página visible) |
| L-02 | Recarga y cierre de pestaña (DC §4.1) | La página distingue "se oculta pero sigue viva" de "se descarga" (recarga, cierre, navegar a otro lado). El servidor ve cuándo la página dejó de informar y cuándo volvió. **Al volver a cargar**, la página puede saber cómo llegó: la especificación Navigation Timing Level 2 del W3C define el tipo de navegación del documento (`PerformanceNavigationTiming.type`: `navigate`, `reload`, `back_forward`), y una recarga en la misma pestaña se informa como `reload`. Lo digo por la especificación, no por el repositorio ni por un navegador: **por comprobar en el plan de EXAMENES**, en los navegadores que se soporten | **Al salir**, el navegador no dice si es una recarga o un cierre: los dos son "la página se descarga". Sin comprobar: qué tipo informa al reabrir una pestaña cerrada, al restaurar tras un cierre inesperado o cuando un teléfono descarta la pestaña en segundo plano y la vuelve a cargar. Si nunca vuelve, el servidor no sabe si cerró la pestaña, se le apagó el equipo o perdió la red. El tipo de navegación lo informa la página y se puede alterar, como todo lo de RN-11 | RF-86 deja "recargar o cerrar la pestaña" como pendiente (PC-10); PC-10 suma la opción (d), que solo existe si el plan de EXAMENES confirma lo anterior; RF-81 ya dice que una recarga no desplaza el cierre | PC-10 |
| L-03 | Bloqueo del teléfono (DC §4.1) | Apagar o bloquear la pantalla del teléfono deja la página oculta, igual que pasar a otra aplicación o contestar una llamada. Mientras la página está abierta puede pedir que la pantalla no se apague sola por inactividad, en los navegadores que lo ofrecen (sin verificar cuáles) | El navegador no distingue bloquear la pantalla de cambiar de aplicación ni de una llamada entrante: las tres son "la página se ocultó". Una llamada o una alarma pueden consumir la advertencia o cerrar el intento sin que el alumno lo quiera | RF-86 lo deja pendiente (PC-11); RF-84, el aviso inicial, lo explica cuando el colegio decida | PC-11 |
| L-04 | Bloquear copiar y pegar (DC §2.3) | Dentro de la página: cancelar copiar, cortar y pegar con atajos o menú, el menú contextual y arrastrar texto. No leer el portapapeles es fácil de cumplir: la página nunca lo pide | Copiar con herramientas del sistema o del navegador (extensiones, herramientas de desarrollo), capturas de pantalla, otro dispositivo, dictado. Bloquear pegar puede estorbar a herramientas de accesibilidad (R-03) | RF-85: "las acciones habituales de copiar y pegar dentro de la página"; RN-11, "disuade" | — |
| L-05 | Saber quién está frente a la cámara (DC §2.2, última frase) | Que el navegador entrega una señal de cámara viva y avisa cuando termina o se interrumpe | Quién está delante, si hay otra persona, si la cámara está tapada o si es una cámara virtual (un programa que hace de cámara). Saberlo exigiría analizar o transmitir la imagen, y el documento lo prohíbe (DC §2.1) | RF-74 copia la frase del colegio ("una señal de cámara, no que se haya comprobado quién está delante"); RN-11 suma la cámara tapada y la virtual | — |
| L-06 | Cámara solo en conexión segura | En desarrollo funciona en `127.0.0.1` y `localhost`; en producción, con HTTPS | Probar la cámara en otro equipo de la red local por `http://` (el navegador la niega). Producción con HTTPS llega con DEPLOY, después de EXAMENES (`docs/ESTADO.md` 2b): hasta entonces la cámara solo se prueba en el equipo del humano y en Chrome (encargo, l. 26 y 27) | RN-11: "solo en una conexión segura"; R-04 y fila de §3 de `ESTADO.md` con destino DEPLOY | — |
| L-07 | Detectar que la cámara se interrumpe (DC §2.2) | El aviso del navegador de que la señal terminó o se silenció; en un teléfono, el sistema suele cortar la cámara al pasar a segundo plano (sin verificar por sistema) | Una cámara tapada sigue enviando imagen: no es una interrupción. La edición bloqueada mientras la cámara falla es una regla de la página; el servidor puede negarse a guardar mientras la página informó la falla, pero depende de que la informe | RF-74 como el documento; RN-11 suma la cámara tapada | — |
| L-08 | Una sola sesión con permiso de edición (DC §4.1) | El servidor sí puede garantizarlo: da el permiso de escribir a una sola sesión del intento y rechaza a las demás | Que el alumno no abra el examen en otro dispositivo para leerlo | RN-13 lo deja pendiente (PC-12) | PC-12 |
| L-09 | Cerrar aunque el navegador esté cerrado (DC §3.3, §3.4) | Lo garantiza el servidor, sin la página: el intento se cierra al vencer el plazo | — | RF-90 y RN-13 | — |
| L-10 | Hora observada y hora de recepción (DC §2.6) | El servidor sabe cuándo recibió cada evento y lo guarda | La hora observada la da el reloj del dispositivo, que puede estar mal o alterado; un evento que la página guardó sin red y envía después puede llegar con una hora falsa | RN-13: "la hora observada se guarda como dato, sin garantía"; los plazos, con la hora del servidor | — |
| L-11 | Seguir sin internet y recuperar el borrador (DC §3.2, §3.R2) | Mientras la página siga abierta, guarda lo pendiente en el navegador y lo envía al volver la red | Recuperarlo en otro navegador o en modo privado; el navegador puede borrar el almacenamiento. El documento ya lo dice ("depende de usar el mismo navegador y de que el almacenamiento siga disponible") | RF-89, como el documento | DH-14 (qué pasa con el borrador al cerrar) |
| L-12 | Segunda salida sin internet (DC §3.R3) | Si la página sigue abierta, bloquea la edición en el acto, guarda el evento y lo envía al volver la red | Si el alumno cierra la pestaña sin red, el evento solo llega si vuelve a abrir el examen en el mismo navegador; si no vuelve, el servidor cierra por tiempo con lo recibido y nunca sabe de esa salida. Lo que la página dice que respondió "antes" de la salida no se puede comprobar | RF-89 como el documento; RN-11, "lo que la página informa" | — |
| L-13 | Bloquear la edición al perder la cámara y tras la segunda salida (DC §2.2, §3.R3) | El servidor puede negarse a guardar respuestas de un intento cerrado (siempre) o con la cámara informada como interrumpida | Si alguien altera la página para que no informe, el servidor no lo sabe | RN-11, primera viñeta | — |
| L-14 | Imagen de la cámara en el dispositivo (DC §2.1) | Nuestra página no la envía ni la guarda | Lo que hagan otras aplicaciones o extensiones del equipo del alumno | RF-74: "la plataforma no transmite ni guarda" | — |
| L-15 | Cerrar en la segunda salida "sin esperar el regreso" (DC §2.5) | La página intenta avisar al servidor en el momento en que se oculta, y bloquea la edición en ese navegador. Si el aviso no llega, el servidor cierra por tiempo con lo recibido (RF-90) | Que el cierre por segunda salida sea inmediato en todo teléfono: al pasar a segundo plano, el navegador puede congelar la página y el aviso puede no salir hasta que el alumno vuelva (sin verificar por navegador). Mientras tanto, el servidor sigue viendo el intento abierto | RN-11: "en un teléfono, el aviso de una salida puede no llegar al servidor hasta que el alumno vuelve a la página" | PC-11 |

## 4. Decisiones de producto

Dos grupos, cada decisión una sola vez. Las del Grupo A las decide el humano; las del Grupo B las responde el colegio y van redactadas en `preguntas-para-el-cliente.md` (correspondencia en 4.3).

### 4.1 Grupo A — las decide el humano

**Decididas el 2026-12-10 (Enmienda 2):** en todas, la opción marcada «Recomendada»: la (b) en DH-04, la (a) con (i) en DH-06 y la (a) en las demás; DH-03 (a) lleva además los dos añadidos del humano (abajo, en DH-03). Las demás opciones se conservan como registro.

**DH-01 · Cuándo y quién aplica los cambios a los documentos (bloquea).**
Contexto: DOCS-06 cambia cuatro documentos vivos. Muchos requisitos tienen una parte que espera al colegio. Precedente: DOCS-05, DH-01 (d): el arquitecto editó los documentos de `docs/` con autorización por escrito y el orquestador transcribió con cotejo `CLAUDE.md`, `AGENTS.md` y `.claude/agents/`.
- (a) **Recomendada.** Aplicar ya lo que el documento confirma, con cada parte pendiente escrita como «Pendiente por confirmar (PC-xx de DOCS-06)», como hizo DOCS-04. Edita el arquitecto, con autorización expresa y por escrito del humano limitada a `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/ARCHITECTURE-ESSENTIALS.md` y `docs/ESTADO.md` (solo el punto 10 de 2b y las filas nuevas de §3; la viñeta de DOCS-06 en 2b la lleva el orquestador), por partes (`Edit`), nunca reescribiendo un documento. `CLAUDE.md` y `AGENTS.md` no cambian. Las secciones 1 y 2 de `ESTADO.md` y su "Última actualización" las lleva el orquestador. Revisión del manager sobre `git diff 4a9cefc`; sin tester ni comprobación en navegador. Consecuencia: el plan de EXAMENES puede arrancar con los requisitos escritos; cuando el colegio responda, una enmienda corta de DOCS-06 (o el propio plan de EXAMENES, si el humano lo prefiere) quita las marcas.
- (b) Esperar las respuestas del colegio y aplicar todo de una vez. Consecuencia: el PRD queda sin huecos, pero DOCS-06 y EXAMENES quedan detenidos lo que tarde el colegio.
- (c) Igual que (a), pero lo transcribe el orquestador con cotejo (`AGENTS.md`, "Transcripción con cotejo"). Consecuencia: el plan ya trae el texto literal (sección 5), así que es viable; suma un paso de cotejo sin ganar nada.
- Además, **D-34** en `ARCHITECTURE.md` §20 (registro de la decisión de alcance, como D-30 y D-33): recomendado incluirla; si el humano no la quiere, el cambio A-04 no se aplica.

**DH-02 · Las políticas del documento que afectan calificaciones y que el colegio da por confirmadas (bloquea).**
Contexto: el humano pidió que "ninguna política que afecte calificaciones se programe antes de que yo la decida" (encargo, l. 31). El colegio escribió estas reglas como acordadas ("Conserva las reglas acordadas", DC l. 5; "Reglas confirmadas", DC l. 36), y la sección 1 ya las escribe en firme. Confirmarlas en bloque es una forma de que las decida el humano, siempre que vea la lista completa.

**Criterio de la lista:** entra toda regla del documento que cambia qué respuestas cuentan, cuándo se cierra o se puede empezar un intento, cuánto tiempo tiene el alumno para responder o cuántos puntos vale algo. Con ese criterio, la lista completa, cada una con el requisito donde queda:
1. Qué cuenta como salida: cambiar de pestaña o minimizar el examen; las señales de un mismo episodio se agrupan en un solo evento (DC §2.5 última frase, §3.R1; RF-86, RN-11). Recargar o cerrar la pestaña y el teléfono no entran: siguen en PC-10 y PC-11.
2. La pérdida de foco con la página visible no consume la advertencia (DC §3.R1; RF-86).
3. La primera salida advierte; la segunda cierra el intento y entrega lo respondido, también con cero respuestas, sin esperar el regreso, y se califica lo entregado (DC §2.4, §2.5; RF-86, RN-14).
4. La interrupción de la cámara y la pérdida de red no consumen la advertencia (DC §2.2, §3.2; RF-74, RF-86, RF-89).
5. Solo se empieza dentro de la ventana, con la cámara activa y tras aceptar el aviso inicial; quien no tiene cámara no empieza (DC §1.7; RF-81, RF-74, RF-84; el alumno sin cámara, PC-15).
6. Mientras la cámara está interrumpida, la edición se bloquea y el reloj sigue corriendo: el alumno pierde tiempo de respuesta (DC §2.2; RF-74).
7. Duración de 40 a 120 minutos y un cierre común; la entrada tardía, las recargas, las reconexiones y las pruebas de cámara no lo desplazan; quien entra tarde tiene el tiempo que queda (DC §1.7, filas 1 y 11; RF-81).
8. Al vencer el plazo, el intento se cierra con lo recibido aunque el alumno esté desconectado, con la cámara apagada, no regrese o tenga el navegador cerrado (DC §3.3, §3.4; RF-90, RN-13).
9. Solo cuenta lo pendiente que el servidor reciba dentro del plazo; un borrador que llega después no se incorpora; y una solicitud atrasada nunca sobrescribe una respuesta más reciente (DC §3.1, §3.3, §3.R2, filas 7 y 8; RF-88, RF-89, RF-90; O-02).
10. Segunda salida sin internet: la edición se bloquea en el acto y se conservan las respuestas de ese instante; si llega antes del cierre, se entrega; si llega después, se conserva lo recibido dentro del plazo y solo se agrega la incidencia (DC §3.R3, fila 13; RF-89).
11. Una sola entrega definitiva por intento; una entrega al mismo tiempo que el vencimiento tiene un único cierre (DC §3.4, fila 9; RF-90).
12. Se califica sobre la versión publicada, aunque el banco cambie después (DC §1.4, fila 3; RF-73, RN-13).
13. El sorteo es uno solo para toda la clase: todos reciben las mismas preguntas con los mismos puntos (DC §1.4, fila 2; RF-73, RF-79).
14. La suma de los puntos debe coincidir con el total para publicar; puntos por pregunta en cada examen (DC §1.3; RF-73).
15. Cerradas por clave; abiertas a mano con crédito parcial (DC §1.3; RF-91, RN-14).
16. Con otro intento, cada uno conserva su calificación y cuenta el que el responsable elija de forma explícita (DC §1.9, fila 14; RF-83, RN-14).
- (a) **Recomendada.** Confirmarlas en bloque tal como las escribió el colegio. Consecuencia: los RF de la sección 1 quedan en firme. Riesgo que hay que aceptar: la regla 3 cierra intentos por señales que el navegador no distingue del todo (L-01, L-03, L-15); el remedio que ya da el documento es que el maestro autorice otro intento (RF-83).
- (b) Confirmarlas con excepciones que el humano liste; cada excepción pasa al Grupo B como pregunta al colegio o queda como decisión suya, y su RF lleva la marca.
- **DH-02 no cubre** las preguntas que el documento deja abiertas (Grupo B, PC-02 a PC-11, PC-15 y PC-16) ni sus respuestas por omisión: eso es DH-17.

**DH-03 · Lo mínimo de avisos para EXAMENES mientras no exista NOTIFICACIONES (bloquea).**
Contexto: el documento pide avisar a los maestros y a la administración del inicio con la cámara activa, de la primera salida y del cierre por la segunda (DC §2.4 a §2.6). NOTIFICACIONES no está construido y va después de DEPLOY (`docs/ESTADO.md` 2b); además, el PRD solo da panel de notificaciones a Estudiante y Maestro (§4.5), no al Administrador. ESSENTIALS: todo aviso sale por `adapters/notifier`, la API encola en la misma transacción y nunca crea notificaciones en la petición; el frontend sondea cada 60 s, sin WebSockets (D-14). El humano lo llamó "decisión mía" (encargo, l. 24).
- (a) **Recomendada.** EXAMENES construye un **seguimiento del examen** para los maestros de la clase y el Administrador: por alumno, el estado del intento (sin empezar, en curso, cámara interrumpida, advertido, entregado y por qué) y sus eventos con las dos horas, actualizado por sondeo. Los eventos del documento se guardan como incidencias del intento, con su id (sin duplicados por reintento, como pide DC §2.6). Si además se encolan para NOTIFICACIONES, no llegarán como avisos: las colas de avisos de hoy retienen sus trabajos 7 días sin consumidor y después los borran (`RETENCION_COLAS_DE_AVISOS_S = 604_800`, `backend/src/adapters/queue/colas.ts`), y NOTIFICACIONES va después de DEPLOY. Consecuencia: **hasta NOTIFICACIONES, ningún aviso de examen le llega a nadie**; el seguimiento es el único canal, y el maestro tiene que mirarlo durante el examen para enterarse. Cuando exista NOTIFICACIONES, avisará de los eventos nuevos (y, como mucho, de los últimos 7 días), en la campana y, si el colegio lo pide, por correo (PC-13). Cumple "reciben el estado y los eventos" (DC §2.1) sin adelantar la campana; encolar o no mientras tanto lo decide el plan de EXAMENES.
- (b) Adelantar de NOTIFICACIONES lo mínimo para los avisos de examen: el consumidor, `notifier.avisar` dentro de la plataforma y una campana para maestros y Administrador. Consecuencia: el aviso llega aunque el maestro no mire el seguimiento; EXAMENES crece con una pieza de otro encargo (contador, panel, retención de 90 días, marcar como leída) y el Administrador estrena una campana que el PRD no le da.
- (c) Avisar por correo al maestro y al Administrador. No se recomienda: los avisos por correo están apagados por omisión y su interruptor (RF-56) llega con NOTIFICACIONES; Resend gratuito tiene 100 correos al día, y un examen de 40 alumnos con inicio y salidas los rebasa.
- **Decisión del humano (2026-12-10): (a), con dos añadidos suyos** (literal en `aprobacion.md`):
  1. **Resumen al cerrar.** Al cerrar el examen, el seguimiento muestra arriba un resumen: cuántos entregaron, quiénes no presentaron y, destacados, a quiénes se les cerró por la segunda salida. Va en EXAMENES (RF-87).
  2. **Un solo correo por examen.** A los maestros de la clase, cuando vence el tiempo límite: un aviso corto, sin datos de alumnos (del tipo «Terminó el tiempo del examen "Leyes I". Entra a revisar los resultados», ejemplo literal del humano), con el enlace al seguimiento. Ninguno por alumno ni por evento, por el límite de 100 al día. Es un correo de aviso (nivel 2 de `ARCHITECTURE.md` §9): sale por `notifier`, nace apagado y se enciende con su interruptor, como los demás (regla 12, RF-56).
- **Costo del correo único dentro de EXAMENES (verificado en el código el 2026-12-10).**
  - Lo que hay: el puerto `Notifier` (`backend/src/core/correo/notifier.ts`) solo tiene `correoDeCuenta`; sus dos canales (`adapters/notifier/registro.ts` y `resend.ts`) solo arman la plantilla de cuenta; `workers/index.ts` solo registra los consumidores del correo de cuenta (además existen `workers/objetos.ts` y `workers/envivo.ts`); `schema.prisma` no tiene `configuracion` ni `notificaciones`; `ARCHITECTURE.md` §9 («Dos niveles» y «Reglas») manda que un correo de aviso nazca apagado, con su interruptor en `configuracion`, y fuera de `prod` no sale ningún correo real; `prod` llega con DEPLOY, después de EXAMENES.
  - El correo, solo backend: el método o puerto nuevo, la plantilla y su prueba, los dos canales, el nombre de la cola y su registro, el consumidor y su registro en `workers/index.ts`, el doble en memoria (`test/notifier-en-memoria.ts`) y la prueba de integración del consumidor; el encolado va en la transacción del cierre por vencimiento, que EXAMENES construye de todos modos. Unos 11 a 12 archivos: coincide con la cuenta del orquestador.
  - Lo que esa cuenta no tenía: (1) **el interruptor**: sin la tabla `configuracion` hay que crearla (migración, esquema, su lectura en `adapters/db` con la caché de 60 s y su prueba: unos 4 archivos más, en el carril sensible por la migración), y aun así nadie podría encenderlo, porque la pantalla de los interruptores (RF-56) es de NOTIFICACIONES y la base no se altera a mano (regla 10): el correo quedaría construido y apagado hasta NOTIFICACIONES; (2) **las pruebas de otros encargos**: cuatro pruebas de ataque construyen un `Notifier` completo (`src/workers/ritmo-03c-r1.ataque.test.ts`, `test/worker-03c-r1.ataque.test.ts`, `test/worker-r1.ataque.test.ts` y `test/worker-r2.ataque.test.ts`); un método obligatorio más en `Notifier` rompe su verificación de tipos, y el programador no puede tocarlas: el correo de aviso necesita un puerto aparte o un método opcional, una decisión de diseño que NOTIFICACIONES toma de todos modos para sus avisos; (3) **el cupo**: los correos de cuenta tienen prioridad en la cola (§9), y la regla de cómo conviven los dos niveles con los 100 al día también es de NOTIFICACIONES.
  - Total dentro de EXAMENES: unos 15 a 16 archivos, una migración y un correo que no podría salir antes de DEPLOY ni encenderse antes de NOTIFICACIONES.
- **Recomendación (coincide con la del orquestador): dejar el correo único para NOTIFICACIONES**, como su primer tipo de aviso por correo, con el requisito escrito desde ahora: en PRD §4.5 (P-03) y en la fila 2 de T-03, con destino NOTIFICACIONES; RF-87 lo nombra. El añadido 1 (el resumen al cerrar) se queda en EXAMENES.

**DH-04 · Cuántos encargos (bloquea).**
Contexto: el PRD de hoy parte los exámenes en EXAMENES-01 (banco y examen) y EXAMENES-02 (medidas). El documento del colegio exige la cámara para empezar (DC §1.7): un examen sin las medidas no es lo que pidió. Esta decisión solo cambia la etiqueta de los RF y de `ESTADO.md` (el PRD ya usa una sola etiqueta para un encargo con muchas subentregas: RF-75 a RF-77, «(ENVIVO)»).
- (a) Dos encargos, como hoy: EXAMENES-01 (banco, parciales, preparar, publicar, presentar, guardado, cierre y calificar) y EXAMENES-02 (cámara, aviso inicial, copiar y pegar, salidas, seguimiento y avisos). Consecuencia: EXAMENES-01 no se puede usar con alumnos sin EXAMENES-02; dos planes y dos aprobaciones.
- (b) **Recomendada.** Un solo encargo, **EXAMENES**, con un plan y sus subentregas. Los RF dicen "(EXAMENES)". Consecuencia: un plan grande, con el modelo de datos completo a la vista antes de la primera migración (lo que pidió el humano).
- (c) Tres encargos (banco y preparación; presentar y calificar; medidas). Más aprobaciones, mismo resultado que (b).
- **Nota aparte, no es parte de DH-04 (el tamaño de las subentregas).** El humano pidió "subentregas chicas" (encargo, l. 30). La regla vigente (`AGENTS.md`, decisión del 2026-11-04) ya da subentregas de unos 30 archivos como máximo, partidas por conteo y no por tema. Solo hace falta que el humano diga algo si quiere un umbral menor; eso se decide en el plan de EXAMENES, no en DOCS-06.

**DH-05 · La prioridad de los requisitos nuevos (bloquea).**
- (a) **Recomendada.** Todos M: el colegio los pidió y las 16 pruebas de su §5 los cubren. Las partes por confirmar van dentro del texto, como en RF-76.
- (b) M para el núcleo (RF-72, RF-73, RF-78 a RF-81, RF-88 a RF-91, RF-74, RF-84 a RF-86) y S para RF-82, RF-83 y RF-87. Consecuencia: el plan de EXAMENES podría dejarlos para después; el colegio los trae en sus pruebas (filas 4, 14 y 15).
- (c) Dejar "Por confirmar" como hoy. No se recomienda: el requisito ya está confirmado por el colegio.

**DH-06 · El Administrador califica exámenes.**
Contexto: el documento dice que el Administrador "puede realizar cualquier acción permitida al maestro" (DC §1.1) y lo nombra junto al maestro en cada acción. Hoy, en tareas y foros, el Administrador lee las calificaciones y no califica (ESSENTIALS, "Calificación", S-01; RF-68).
- (a) **Recomendada.** En exámenes, el Administrador califica las abiertas, autoriza otros intentos, habilita el extraordinario y elige qué intento cuenta, como el maestro. Es una excepción escrita a S-01 solo para exámenes, y DOCS-06 la escribe también en ESSENTIALS (E-01), que manda sobre los demás documentos: así el PRD y ESSENTIALS no se contradicen entre DOCS-06 y el plan de EXAMENES (M-07). Consecuencia: dos personas pueden calificar el mismo intento; el plan de EXAMENES usa la regla de edición concurrente (`version`).
- (b) Mantener S-01 también aquí: el Administrador ve, prepara y autoriza, pero no califica. Contradice el documento: sería pregunta al colegio. E-01 no lleva la excepción.

**De qué banco prepara un examen el Administrador (parte de DH-06; N-02).** El documento no le da banco propio: ve todos los bancos y agrega preguntas al de un maestro (DC §1.1).
- (i) **Recomendada.** Prepara con el banco de un maestro de la clase, que elige al prepararlo. Consecuencia: si la clase tiene dos maestros, elige uno; si quiere una pregunta nueva, primero la agrega a ese banco.
- (ii) Tiene un banco propio, «Administración», por materia y parcial. Consecuencia: una función más que el documento no pide.
- (iii) No prepara sin un maestro: solo edita o publica lo que un maestro preparó. Consecuencia: contradice "cualquier acción permitida al maestro".

**DH-07 · Las preguntas que el Administrador agrega al banco de un maestro.**
Contexto: RN-07 dice que un maestro nunca borra ni edita lo que publicó el Administrador, pero habla de lo que se publica en una clase; el banco es del maestro (DC §1.1: "su propio banco").
- (a) **Recomendada.** El banco es del maestro: puede editar o borrar también las que agregó el Administrador. Consecuencia: el Administrador no puede "fijar" una pregunta; si eso importa, (b).
- (b) Se aplica RN-07: el maestro las usa pero no las edita ni las borra; salen marcadas "Administración".

**DH-08 · Dos maestros en la clase (co-docencia).**
Contexto: una clase tiene de uno a dos maestros (RN-06) y "cada maestro tiene su propio banco" (DC §1.1).
- (a) **Recomendada.** Como las tareas: cada maestro prepara exámenes con su banco; los dos maestros de la clase ven todos los exámenes de la clase, sus intentos y su seguimiento, califican, autorizan otros intentos y habilitan el extraordinario; editar o borrar un examen antes de publicarlo es de su autor y del Administrador (RN-07, P-04 de TAREAS-01). El banco de uno no lo ve el otro. Consecuencia: el segundo maestro califica preguntas que no escribió.
- (b) Cada examen es solo de su autor (y del Administrador): el otro maestro no lo ve. Consecuencia: rompe lo que hoy vale para tareas y foros.

**DH-09 · Cuándo se sortea y cómo se ponen los puntos.**
Contexto: el documento pide fijar "los puntos de cada pregunta para el examen" (DC §1.3) y un sorteo único para toda la clase cuyo resultado se conserva al publicar (DC §1.4). No dice cuándo se sortea ni si el maestro ve el resultado antes de publicar.
- (a) **Recomendada.** El sorteo se hace al preparar: el maestro ve las preguntas sorteadas, les pone puntos y puede volver a sortear hasta publicar. Consecuencia: cumple "puntos por pregunta" y la validación de la suma; el maestro conoce las preguntas antes que los alumnos, como con la selección a mano.
- (b) Al publicar, sin que el maestro vea el resultado; todas las preguntas valen lo mismo (total entre número de preguntas). Consecuencia: no hay puntos por pregunta en el sorteo, contra DC §1.3.

**DH-10 · Qué es un parcial "impartido".**
Contexto: el final y el extraordinario usan "todos los parciales impartidos de esa materia" (DC §1.2). La plataforma no sabe qué se impartió.
- (a) **Recomendada.** Impartido es cada parcial cuya sección ya se abrió en el banco del maestro para esa materia (RF-78). Como el maestro puede fijar cero preguntas de un parcial (DC §1.5), puede dejar fuera uno abierto.
- (b) Solo los parciales que ya tuvieron un examen publicado en la clase. Consecuencia: liga el banco a lo que pasó en una clase concreta.
- **Depende de PC-01.** Con PC-01 (a) o (b), los parciales empiezan en cada clase o en cada ciclo, y (a) se lee tal cual. Con PC-01 (c), el banco no se reinicia: desde el segundo ciclo todos los parciales que el maestro abrió antes ya están abiertos y, con (a), cuentan como impartidos para el final; el maestro tendría que poner cero en los que todavía no imparte. Si el colegio responde (c), conviene revisar esta DH con su respuesta (por ejemplo, (b), o que el maestro marque qué parciales impartió en la clase).

**DH-11 · Editar o borrar un examen publicado.**
Contexto: el documento congela la versión al publicar (DC §1.4) pero no dice qué se puede cambiar después ni quién borra un examen con intentos.
- (a) **Recomendada.** Antes de que empiece la ventana, se cambian la fecha, la hora, la duración y la opción de mostrar el puntaje, y se puede retirar la publicación (vuelve a preparación); las preguntas y los puntos de la versión no se editan. Desde que hay un intento, solo cambian la opción de mostrar el puntaje y lo que decida el colegio sobre claves equivocadas (PC-07). Borrar un examen con intentos: solo el Administrador, con confirmación explícita, como una tarea con entregas (RN-07, ENTREGAS-01). Consecuencia: un error en una pregunta detectado durante el examen solo se corrige por PC-07.
- (b) Nada se cambia después de publicar. Consecuencia: un error de fecha obliga a borrar y preparar otro.

**DH-12 · La cuenta, la inscripción o la clase cambian durante un examen.**
Contexto: restringir el acceso revoca las sesiones del alumno al instante (RN-03, ESSENTIALS); dar de baja de la clase quita su pertenencia; archivar la deja en solo lectura para todos (RN-10). El documento no lo trata.
- (a) **Recomendada.** El intento sigue en el servidor y se cierra a su hora con lo recibido; no cuenta como salida; el seguimiento lo muestra ("acceso restringido", "dado de baja"). Un alumno inscrito después de publicar presenta si entra dentro de la ventana. No se archiva una clase con un examen en curso: archivar responde un conflicto hasta que la ventana cierre. Consecuencia: el Administrador espera a que termine el examen para archivar.
- (b) Restringir, dar de baja o archivar cierran el intento al instante y entregan lo recibido. Consecuencia: una acción administrativa decide una calificación; por eso no se recomienda.

**DH-13 · Dónde aparece el examen.**
Contexto: la clase tiene siete secciones fijas (RF-60) y RF-62 ya dice "y, por confirmar, los exámenes" en "Actividades de aprendizaje". El documento pide "pantallas integradas con las clases existentes" (DC §5, l. 49).
- (a) **Recomendada.** En "Actividades de aprendizaje" (RF-62), sin sección nueva; el seguimiento, dentro del examen; y en el calendario del alumno y del maestro (RF-20, RF-42). Consecuencia: ninguna sección nueva; el plan de EXAMENES fija el lugar exacto en la lista.
- (b) Una octava sección "Exámenes". Consecuencia: cambia RF-60 y el control segmentado de `DESIGN.md` §7.3.

**DH-14 · El borrador que queda en el navegador.**
Contexto: lo pendiente se guarda en el navegador, por intento y por alumno (DC §3.1). En una computadora compartida, ese borrador queda en el equipo.
- (a) **Recomendada.** Solo se guarda lo pendiente de enviar; se borra en cuanto el servidor lo confirma, al cerrarse el intento y al cerrar sesión. Consecuencia: si el alumno cierra sesión sin red, pierde lo pendiente (se le avisa antes).
- (b) Se conserva hasta que el alumno vuelva a abrir el examen. Consecuencia: otra persona en el mismo equipo podría verlo.

**DH-15 · Cuántos exámenes de cada tipo.**
Contexto: el documento habla de "un examen parcial", "el final" y "el extraordinario", sin decir si hay uno por parcial.
- (a) **Recomendada.** La plataforma no limita: varios exámenes por parcial, final o extraordinario, cada uno con su tipo. Consecuencia: el colegio controla cuántos aplica; cómo cuentan lo responde PC-02.
- (b) Uno por parcial, un final y un extraordinario por clase. Consecuencia: un examen mal preparado obliga a borrarlo para preparar otro.

**DH-16 · Exámenes y clases vinculadas.**
Contexto: RF-76: la clase vinculada recibe grabaciones y recursos de aprendizaje de su origen, y "cada una tiene su propio maestro, sus actividades y sus calificaciones".
- (a) **Recomendada.** Un examen es solo de su clase; el vínculo no lo comparte (RN-13). Si el mismo maestro da las dos clases, usa su banco en las dos.
- (b) El examen del origen llega a la vinculada. Contradice RF-76 y es pregunta al colegio.
- **Depende de PC-01** en lo que toca al banco: con PC-01 (a), cada una de las dos clases es su propia materia y tiene preguntas aparte, aunque las dé el mismo maestro; con (b), la materia une a las dos clases y el banco de un maestro sirve en las dos; con (c), sirve en las dos si las da el mismo maestro, y dos maestros distintos tienen bancos distintos aunque nombren igual la materia. En las tres, cada clase presenta su propio examen.

**DH-17 · Las respuestas por omisión del Grupo B mientras el colegio contesta (M-03).**
Contexto: varias preguntas al colegio traen una respuesta por omisión con la que EXAMENES podría avanzar (sección 4.2). Usarla decide cuándo avanza EXAMENES y si se programan políticas de calificación antes de que el colegio conteste: PC-04 (el alumno que no presenta), PC-05 (qué intento cuenta), PC-06 (cuyo valor por omisión, (a), es distinto de la recomendada, (b)), PC-08, PC-09, PC-11 y PC-15, entre otras. DH-02 no la cubre.
- (a) **Recomendada (también por el manager).** No programar ninguna política del Grupo B que afecte calificaciones o el cierre de un intento (PC-02 a PC-11, PC-15 y PC-16) hasta que el colegio conteste, y construir mientras tanto lo que no depende de ellas: el banco, la preparación y la publicación, la presentación con la cámara, el guardado, el trabajo sin conexión, el cierre por tiempo y por entrega manual, la calificación de cada intento y el seguimiento. PC-01 se necesita antes del modelo de datos; PC-12, PC-13 y PC-14 no afectan calificaciones y pueden usar su respuesta por omisión (PC-14 solo con un texto provisional, nunca con alumnos reales). Consecuencia: es lo que pide la regla del humano; la regla de las salidas (RF-86) espera a PC-10 y PC-11, así que la subentrega que la construye espera la respuesta.
- (b) Aceptar, una por una, las respuestas por omisión que el humano elija; cada requisito afectado lleva la marca «(respuesta por omisión, pendiente del colegio)». Consecuencia: EXAMENES avanza sin esperar; si el colegio responde otra cosa, se rehace lo construido (por ejemplo, PC-06 (a) → (b) cambia la calificación de las cerradas; PC-10 cambia cuándo se cierra un intento).
- (c) Aceptarlas todas. Consecuencia: lo mismo que (b), con más trabajo en riesgo de rehacerse.
- Con cualquier opción, la fila 1 de T-03 remite a esta DH.

### 4.2 Grupo B — las responde el colegio

Ordenadas por importancia: primero la que detiene el trabajo y las que afectan calificaciones. Cada una dice si hay una respuesta por omisión razonable con la que EXAMENES podría avanzar mientras el colegio contesta; si se usa o no lo decide el humano en DH-17. En el cuestionario van en otro orden, en dos bloques (tabla 4.3).

**PC-01 · Materia, ciclo escolar y parcial (detiene el modelo de datos de EXAMENES).**
Contexto: el documento da por existentes los ciclos escolares y las materias (DC, l. 5; §1.2). En la plataforma solo hay clases (grupos): el Administrador las crea, les asigna de uno a dos maestros y las archiva al terminar; para un periodo nuevo se crea o se duplica una clase (RF-71). RF-76 dice que "a veces una materia tiene dos clases" (la de origen y la vinculada, cada una con su maestro). RF-72 vigente pedía un banco "reutilizable en todas sus clases". D-31 dejó anotada una "Materia" administrada como alternativa futura.
- (a) Cada clase es una materia en un ciclo: el banco del maestro se organiza por sus clases, y los parciales son de la clase. Consecuencia: nada nuevo que administrar; pero las preguntas no pasan solas al ciclo siguiente ni a otra clase del mismo maestro: habría que copiarlas (una función más), y se pierde el "reutilizable en todas sus clases" de RF-72.
- (b) La administración da de alta las materias y los ciclos escolares, y cada clase pertenece a una materia y a un ciclo. El banco del maestro se organiza por materia y se reutiliza en todas sus clases de esa materia y en ciclos siguientes; los parciales de cada materia empiezan de nuevo en cada ciclo. Consecuencia: es lo que el documento parece suponer y sirve para reportes por ciclo, pero es el trabajo más grande: dos catálogos nuevos, pantallas de administración y asignar materia y ciclo a las clases que ya existen; adelanta D-31.
- (c) **Recomendada.** El maestro nombra las materias de su banco (por ejemplo, "Derecho Fiscal I"), sin catálogo de la administración, y dentro de cada una abre sus parciales del 1 al 6. Al preparar un examen en una clase, elige de qué materia y parcial toma las preguntas. La plataforma no guarda ciclos: un ciclo nuevo es una clase nueva, como hoy, y el banco se reutiliza tal cual. Consecuencia: cumple "cada maestro tiene su propio banco, organizado por materia y parcial" y RF-72 sin catálogos; no hay reportes por ciclo ni materia, y "empieza con un parcial en el ciclo escolar" se lee como "empieza con un parcial" (el maestro puede vaciar o reordenar sus parciales al empezar otro ciclo, si el colegio lo pide). Desventajas: sin ciclos, no hay reportes por ciclo ni por materia; los parciales no se reinician solos al empezar otro ciclo (siguen abiertos y, para el final, cuentan como impartidos hasta que el maestro ponga cero, DH-10); dos maestros que dan la misma materia tienen listas de preguntas distintas.
- Clases vinculadas (RF-76: una materia con dos clases, cada una con su maestro), por opción: (a) son dos materias, con preguntas aparte en cada una, aunque las dé el mismo maestro; (b) la materia une a las dos clases y el banco de cada maestro sirve en las dos; cada clase sigue presentando su propio examen (DH-16); (c) si las da el mismo maestro, usa su banco en las dos; si son dos maestros, cada uno tiene su lista y no comparten preguntas aunque nombren igual la materia.
- Al empezar otro ciclo, por opción: (a) la clase nueva empieza con el banco vacío, salvo que se copien las preguntas; (b) el banco se conserva y los parciales empiezan de nuevo; (c) el banco se conserva tal cual, con sus parciales abiertos.
- Respuesta por omisión: ninguna. Cambia el modelo de datos desde la primera subentrega de EXAMENES.

**PC-02 · ¿El examen cuenta en la calificación general de la clase?**
Contexto: hoy la calificación general se calcula por categorías ponderadas que define cada clase (por ejemplo, "Examen 40 %, Prácticas 40 %, Problemas 20 %", RF-32), por puntos dentro de cada categoría; una tarea y un foro cuentan en su categoría, y sin categorías cuenta todo por puntos (RN-05). RF-73 vigente lo dejó por confirmar (recomendación de DOCS-04: sí).
- (a) **Recomendada.** Sí, como una tarea: cada examen va en una categoría de la clase (por ejemplo, "Exámenes") y cuenta en ella por sus puntos. Consecuencia: el maestro ve el examen en su tabla de calificaciones, la exportación y el cálculo del alumno, sin cambiar cómo se calcula. Desventaja: los parciales y el final pesan por sus puntos dentro de una sola categoría, no con un porcentaje propio cada uno (no se puede decir "Parcial 1: 20 %").
- (b) Sí, pero cada parcial y el final con su propio peso (por ejemplo, Parcial 1: 20 %, Final: 40 %). Consecuencia: es otra forma de calcular la calificación general; el maestro tendría que crear una categoría por parcial y poner ahí también las tareas de ese parcial, o habría que cambiar el cálculo de toda la plataforma.
- (c) No: el examen se califica y se ve, pero no entra en la calificación general; el colegio la calcula fuera. Consecuencia: el ejemplo "Examen 40 %" de RF-32 deja de tener sentido para exámenes de la plataforma.
- Respuesta por omisión: EXAMENES puede construir el banco, la preparación, la presentación y la calificación de cada intento sin esta respuesta, y dejar la integración con la calificación general para la última subentrega.

**PC-03 · Final y extraordinario: quién presenta y cómo cuenta el extraordinario.**
Contexto: el extraordinario lo habilitan el maestro o el Administrador alumno por alumno (DC §1.2); el documento no dice si el final lo presentan todos ni cómo cuenta el extraordinario en la calificación.
- 3a. Quién presenta el final. (a) **Recomendada.** Todos los alumnos inscritos en la clase. (b) El maestro elige quiénes (por ejemplo, para dejar fuera a los exentos). Consecuencia de (b): el final necesita la misma habilitación por alumno que el extraordinario.
- 3b. Cómo cuenta el extraordinario. (a) **Recomendada.** Se califica y se guarda aparte, sin entrar en la calificación general; el colegio la registra fuera. (b) Sustituye la calificación general del alumno en esa clase. (c) Cuenta como otro examen en su categoría. Consecuencia de (b): es una regla nueva de cálculo, solo para quien lo presenta; de (c): un alumno reprobado lo vería promediado con lo que ya reprobó.
- Respuesta por omisión: 3a (a) y 3b (a) dejan avanzar sin cambiar el cálculo.

**PC-04 · El alumno que no presenta.**
Contexto: hoy una tarea sin entregar no cuenta en la calificación hasta que el maestro la califica, y una tarea vencida sin entregar cuenta para marcar al alumno "en riesgo" (RN-05).
- (a) **Recomendada.** Queda "No presentó", sin calificación (no cuenta) y cuenta para "en riesgo"; el maestro puede autorizarle otro intento (RF-83) o ponerle cero. Consecuencia: igual que una tarea; el maestro decide. Depende de PC-02: con PC-02 (c), el examen no entra en la calificación general y tampoco cuenta para "en riesgo".
- (b) La plataforma le pone cero al cierre. Consecuencia: baja el promedio sin que nadie lo decida, también a quien faltó por una causa justificada.
- Respuesta por omisión: (a), que es la regla de hoy.

**PC-05 · Otro intento y reposición.**
Contexto: el maestro o el Administrador puede autorizar otro intento; cada intento conserva su calificación y el responsable elige cuál cuenta; una reposición después del cierre lleva su propio horario (DC §1.9). El documento pide precisar cómo se programa ese horario (DC §4.1) y no dice qué cuenta mientras nadie elige ni si se repiten las preguntas.
- 5a. Qué cuenta mientras el responsable no elige. (a) **Recomendada.** Ninguno: el examen aparece como "Elige el intento que cuenta" para el maestro y sin calificación para el alumno. (b) El último calificado. (c) El primero. Consecuencia de (b) y (c): la calificación cambia sola si el maestro no elige.
- 5b. Preguntas de la reposición. (a) **Recomendada.** Las mismas de la versión publicada, en un orden nuevo si el examen usa orden aleatorio. (b) Un sorteo nuevo del banco para ese alumno. Consecuencia de (a): el alumno ya vio las preguntas; de (b): un examen distinto para un solo alumno, con sus propios puntos.
- 5c. Horario de la reposición. (a) **Recomendada.** El maestro le fija al alumno fecha, hora de inicio y duración (de 40 a 120 minutos), como a un examen. (b) La misma duración del examen original, solo con otra fecha y hora.
- Respuesta por omisión: 5a (a), 5b (a) y 5c (a).

**PC-06 · Opción múltiple con varias respuestas correctas.**
Contexto: el documento pide confirmarlo (DC §4.2).
- (a) Una sola respuesta correcta por pregunta. Consecuencia: la más simple de preparar y de calificar.
- (b) **Recomendada.** Puede haber varias correctas; la pregunta vale sus puntos solo si el alumno marca exactamente las correctas, sin crédito parcial. Consecuencia: sin reglas de descuento que explicar.
- (c) Varias correctas con crédito parcial: cada correcta marcada suma y cada incorrecta resta, sin bajar de cero. Consecuencia: más justo con quien acierta en parte, pero hay que explicar la regla a los alumnos.
- Respuesta por omisión: (a); (b) o (c) se agregan después sin rehacer lo hecho.

**PC-07 · Corregir una clave equivocada después de publicar.**
Contexto: al publicar, el examen conserva sus claves y editar el banco no lo altera (DC §1.4). El documento no dice qué hacer si una clave estaba mal.
- (a) **Recomendada.** El maestro o el Administrador corrige la clave en el examen publicado y la plataforma recalifica esa pregunta en todos los intentos; queda registrado quién y cuándo. Consecuencia: los alumnos pueden ver cambiar su calificación.
- (b) Anular la pregunta: vale los puntos completos para todos, o sale del total. Consecuencia: no hay que decidir la respuesta correcta.
- (c) No se corrige: el maestro ajusta a mano, alumno por alumno. Consecuencia: en las preguntas cerradas no hay forma de ajuste a mano hoy; sería trabajo nuevo y lento.
- Respuesta por omisión: ninguna necesaria para empezar; hace falta antes del primer examen real.

**PC-08 · El puntaje oculto y la sección "Calificaciones" del alumno.**
Contexto: con «Mostrar a cada alumno su puntaje al terminar» desactivada, el alumno recibe solo el acuse (DC §1.8). Hoy el alumno ve en "Calificaciones" cada actividad calificada y su calificación general (RF-17).
- (a) La opción solo controla lo que ve al terminar; después, el puntaje aparece en "Calificaciones" como el de una tarea. Consecuencia: con la opción desactivada, el alumno lo ve igual más tarde.
- (b) **Recomendada.** Mientras la opción esté desactivada, el alumno no ve ese puntaje en ninguna parte y su calificación general no lo incluye; el maestro puede activarla después (por ejemplo, cuando todos presentaron). Consecuencia: el alumno y el maestro ven calificaciones generales distintas mientras esté oculto; la pantalla del alumno lo dice.
- (c) Mientras esté desactivada, el puntaje no se ve, pero la calificación general sí lo incluye. Consecuencia: el alumno puede deducir el puntaje por el cambio de su calificación general.
- Respuesta por omisión: (b) solo si PC-02 es (a) o (b); con PC-02 (c) la pregunta se reduce a (a) o (b) sin la calificación general.

**PC-09 · Revisión de errores y claves.**
Contexto: el documento pregunta si habrá una revisión de errores y claves (DC §4.2) y dice que la opción de mostrar el puntaje no controla las claves (DC §1.8). Las claves se quedan en el servidor durante el intento.
- (a) **Recomendada.** No en esta fase: el alumno ve su puntaje (según RF-82), no sus respuestas corregidas ni las claves. Consecuencia: las preguntas del banco se pueden reutilizar sin que circulen las respuestas.
- (b) El maestro decide por examen si el alumno ve sus respuestas, cuáles fueron incorrectas y las claves, después del cierre. Consecuencia: útil para aprender; las claves de esas preguntas dejan de ser secretas para ciclos siguientes.
- Respuesta por omisión: (a).

**PC-10 · Recargar o cerrar la pestaña del examen.**
Contexto: el documento pide aclararlo "cuando el navegador los pueda distinguir" (DC §4.1). En el momento de salir, la página no distingue una recarga de un cierre de pestaña; pero, según la especificación del navegador (L-02, por comprobar en el plan de EXAMENES), al volver a cargarse en la misma pestaña la página sabe si llegó por una recarga, y cerrar y volver a abrir no se confunde con ella. Contar una recarga como salida puede cerrar el examen a quien recargó por error; no contarla deja una forma de salir sin consecuencia.
- (a) Cuenta como una salida, como cambiar de pestaña. Consecuencia: la regla más fácil de explicar; una recarga accidental consume la advertencia.
- (b) No cuenta como salida; se registra con el tiempo que estuvo fuera y lo ve el maestro. Consecuencia: cerrar la pestaña, buscar y volver queda solo en el registro.
- (c) No cuenta si el alumno vuelve en menos de 30 segundos; si tarda más, cuenta como salida. En los dos casos se registra. Consecuencia: protege una recarga accidental sin dejar una salida larga sin consecuencia; el tiempo lo puede ajustar el colegio. Desventaja: no distingue la recarga del cierre; quien cierra y vuelve rápido no cuenta salida.
- (d) **Recomendada, si el plan de EXAMENES confirma la señal del navegador.** Una recarga en la misma pestaña no cuenta (se registra); cerrar la pestaña y volver a abrir el examen sí cuenta como salida. Consecuencia: protege la recarga accidental y no deja el cierre sin consecuencia. Desventaja: sin verificar en un navegador; un alumno con conocimientos técnicos puede alterar la señal (RN-11), y si el navegador descarta la pestaña o se restaura tras un fallo, puede contarse o no como recarga (L-02). Si EXAMENES no la confirma, la recomendada es (c).
- Respuesta por omisión: ninguna; se necesita antes de construir las salidas (RF-86).

**PC-11 · Teléfono: bloquear la pantalla o recibir una llamada.**
Contexto: el documento pide aclararlo (DC §4.1). En un teléfono, bloquear la pantalla, pasar a otra aplicación y contestar una llamada se ven igual para el navegador: la página deja de estar visible (L-03).
- (a) **Recomendada.** Cuenta como salida, como cambiar de pestaña. El aviso inicial lo dice y recomienda presentar en computadora; la plataforma pide que la pantalla no se apague sola mientras el examen está abierto, donde el navegador lo permita. Consecuencia: una llamada puede consumir la advertencia o cerrar el examen; el maestro puede autorizar otro intento.
- (b) No permitir presentar desde un teléfono. Consecuencia: la plataforma solo puede advertirlo; no puede comprobar de forma confiable qué dispositivo usa el alumno.
- (c) En un teléfono no cuenta ninguna salida, solo se registra. Consecuencia: en un teléfono el examen queda sin la regla de las dos salidas.
- Respuesta por omisión: (a).

**PC-12 · Abrir el mismo examen en dos lugares.**
Contexto: el documento propone "una sola sesión con permiso de edición por intento" (DC §4.1). Puede pasar por error (dos pestañas) o a propósito (otro dispositivo).
- (a) **Recomendada.** Solo una pantalla puede responder a la vez: si el alumno abre el examen en otra pestaña o dispositivo, la nueva toma el control, la anterior queda bloqueada y el cambio se registra y lo ve el maestro. Consecuencia: si se le cierra el navegador, el alumno puede seguir en otro equipo sin esperar a nadie.
- (b) La primera pantalla conserva el control y las demás no pueden abrir el examen. Consecuencia: si el navegador se le traba, el alumno queda fuera hasta que el maestro intervenga.
- Respuesta por omisión: (a). En el cuestionario (pregunta 14) va como informativa: "así lo haremos, salvo que nos digan otra cosa", porque el documento nos pidió proponerla (DC §4.1).

**PC-13 · Avisos: canal, destinatarios de administración y qué solo se registra.**
Contexto: el documento pide aclarar el canal y los destinatarios administrativos de los avisos, y qué fallas técnicas solo se registran (DC §4.2). Hoy no hay avisos para el Administrador ni campana para él (PRD §4.5); los avisos por correo de la plataforma están apagados hasta que el Administrador los enciende, y la cuenta de Administrador es una sola. El humano ya decidió lo de los maestros (DH-03 (a) con sus dos añadidos): el seguimiento del examen, con un resumen arriba al cerrar, y, cuando existan los avisos de la plataforma y el Administrador lo encienda (nace apagado, regla 12 y RF-56), además un solo correo por examen a los maestros de la clase al vencer el tiempo, sin correos por alumno ni por evento por el límite diario. La pregunta al colegio es lo que falta: los destinatarios de administración y qué solo se registra.
- 13a. Canal y destinatarios de administración. (a) **Recomendada.** La cuenta de Administrador ve lo mismo que los maestros: el seguimiento del examen con su resumen al cerrar y, cuando existan los avisos de la plataforma, los avisos dentro de la plataforma; el correo único por examen va solo a los maestros de la clase. Consecuencia: la administración se entera entrando a la plataforma, sin correos. (b) El correo único por examen va también a la cuenta de Administrador. Consecuencia: un correo más por examen, dentro del límite diario; la administración recibe un correo por cada examen de cada clase. (c) Además, el correo único va a otra dirección de administración (por ejemplo, coordinación). Consecuencia: lo mismo que (b), y escribir a alguien sin cuenta en la plataforma, que hoy no se hace. En las tres, ningún correo por alumno ni por evento.
- 13b. Qué solo queda en el historial. (a) **Recomendada.** Se avisa solo lo que pide el documento: inicio con la cámara activa, primera salida y cierre por la segunda salida. Solo se registran: la cámara interrumpida y recuperada, la pérdida y vuelta de la red, la recarga o el cierre de la pestaña, el cambio de pantalla o dispositivo, la entrega manual y el cierre por tiempo. (b) Avisar también la cámara interrumpida. (c) No avisar el inicio (con 40 alumnos son 40 avisos por examen), solo las salidas. Consecuencia de (a): el inicio llena el panel del maestro en cada examen.
- Respuesta por omisión: 13a (a) y 13b (a). En el cuestionario (pregunta 12), 13a va como pregunta y 13b como informativa: "así lo haremos, salvo que nos digan otra cosa".

**PC-14 · Aviso de privacidad y consentimiento para usar la cámara (necesaria antes de usarlo con alumnos).**
Contexto: la pregunta 16 del PRD lo dejó abierto. La imagen no sale del dispositivo del alumno, pero la plataforma registra si la cámara estaba activa y los eventos del intento, con nombre, hora y examen. CMEP es un colegio de posgrado: los alumnos son adultos y aceptan por sí mismos (corrección del humano, 2026-12-10).
- 14a. Texto y consentimiento. (a) **Recomendada.** El colegio entrega el texto del aviso de privacidad para exámenes y el de consentimiento; la plataforma los muestra en el aviso inicial y no deja empezar sin que el alumno los acepte. Consecuencia: el colegio redacta y revisa los textos antes del primer examen con alumnos. (b) Sin texto propio: la plataforma usa un aviso general. Consecuencia: el aviso no sería del colegio; no se recomienda.
- 14b. Cuánto tiempo se conserva el registro de cada intento (eventos, si la cámara estaba activa, respuestas). (a) **Recomendada.** Mientras exista la clase; se borra cuando el Administrador borra definitivamente la clase archivada. Consecuencia: sin trabajo nuevo; si la clase archivada nunca se borra, el registro tampoco. (b) Un plazo que fija el colegio (por ejemplo, un año después del cierre del examen), tras el cual la plataforma borra el registro sola; la calificación del examen se conserva (O-01). Consecuencia: un borrado programado más; el maestro deja de ver el detalle de los intentos viejos, pero no su calificación.
- Respuesta por omisión: para desarrollar, un texto provisional marcado como tal; con alumnos reales, solo el texto del colegio. 14b (a) mientras el colegio contesta.

**PC-15 · Alumno sin cámara o que no da permiso.**
Contexto: el documento solo deja empezar con la cámara activa y permite reintentar la prueba dentro del horario (DC §1.7, §2.1).
- (a) **Recomendada.** No presenta en línea; el maestro le autoriza otro intento en otro horario (por ejemplo, desde un equipo del colegio). Consecuencia: la regla es la misma para todos.
- (b) El maestro puede habilitar a un alumno concreto para presentar sin cámara; el seguimiento lo marca. Consecuencia: una excepción que el maestro decide y que queda a la vista.
- Respuesta por omisión: (a).

**PC-16 · Más tiempo para un alumno.**
Contexto: el cierre es común para la clase (DC §1.7). Algunos alumnos pueden necesitar más tiempo (por ejemplo, por una discapacidad); el documento no lo trata.
- (a) **Recomendada.** En esta fase no hay tiempo extra dentro del examen; se resuelve con una reposición en su propio horario y con la duración que el maestro le fije (PC-05, 5c). Consecuencia: el alumno presenta en otro momento que el grupo.
- (b) El maestro puede dar a un alumno más minutos dentro del mismo examen. Consecuencia: su cierre deja de ser el común; es una regla nueva.
- Respuesta por omisión: (a).

### 4.3 Correspondencia con `preguntas-para-el-cliente.md`

El cuestionario va en dos bloques (M-05 y la propuesta de la revisión): "Para empezar", lo que se necesita para el modelo de datos, para las salidas y antes de tratar datos de alumnos; y "Antes del primer examen con alumnos", lo demás.

| Plan | Cuestionario | Bloque | Tema |
|---|---|---|---|
| PC-01 | Pregunta 1 | Para empezar | Materia, ciclo escolar y parcial |
| PC-02 | Pregunta 2 | Para empezar | El examen en la calificación general |
| PC-10 | Pregunta 3 | Para empezar | Recargar o cerrar la pestaña |
| PC-11 | Pregunta 4 | Para empezar | Teléfono |
| PC-14 | Pregunta 5 (5a y 5b) | Para empezar | Privacidad y consentimiento (5a) y conservación del registro (5b) |
| PC-03 | Pregunta 6 (6a y 6b) | Antes del primer examen | Final y extraordinario |
| PC-04 | Pregunta 7 | Antes del primer examen | Alumno que no presenta |
| PC-05 | Pregunta 8 (8a, 8b y 8c) | Antes del primer examen | Otro intento y reposición |
| PC-06 | Pregunta 9 | Antes del primer examen | Varias respuestas correctas |
| PC-07 | Pregunta 10 | Antes del primer examen | Clave equivocada |
| PC-08 | Pregunta 11a | Antes del primer examen | Puntaje oculto y "Calificaciones" |
| PC-09 | Pregunta 11b | Antes del primer examen | Revisión de errores y claves |
| PC-13 | Pregunta 12 (12a pregunta; 12b informativa) | Antes del primer examen | Avisos |
| PC-15 | Pregunta 13a | Antes del primer examen | Alumno sin cámara |
| PC-16 | Pregunta 13b | Antes del primer examen | Más tiempo para un alumno |
| PC-12 | Pregunta 14 (informativa) | Antes del primer examen | El examen abierto en dos lugares |

Las letras de cada opción ((a), (b), (c), (d)) son las mismas en los dos documentos, y también la recomendada; cambian solo los números de las preguntas y de sus partes (por ejemplo, 3a del plan es 6a del cuestionario). Las uniones (11 = PC-08 y PC-09; 13 = PC-15 y PC-16) se hicieron porque cada par trata lo mismo (lo que el alumno ve después del examen; las excepciones para un alumno) y cada parte conserva sus opciones y su recomendada aparte, así que ninguna decisión de calificación se mezcla con otra. No uní más: PC-04 y PC-05 tratan el mismo alumno, pero una cambia la calificación sin que nadie decida y la otra el intento que cuenta; juntas se confundían. Las informativas (12b y 14) llevan sus opciones igual, por si el colegio quiere otra. En el cuestionario cada opción, también la recomendada, lleva su consecuencia principal en una línea ("Implica: …"); donde el PC del plan no la escribe, sale de su contexto y no cambia ninguna recomendada.

## 5. Cambios por documento

Anclas literales de `4a9cefc`, cada una única en su archivo (comprobado con grep). "Quién" sigue DH-01 (a): **Arq.** = el arquitecto, con la autorización por escrito del humano; **Orq.** = el orquestador. Los corchetes "[DH-xx]" se resolvieron en la Enmienda 2 con la decisión del humano: el texto de esta sección es el que se aplica, carácter por carácter. Ningún cambio toca `docs/DESIGN.md`, `CLAUDE.md`, `AGENTS.md`, `.claude/` ni código.

**Necesitan autorización expresa del humano:** `docs/PRD.md`, `docs/ARCHITECTURE.md` y `docs/ARCHITECTURE-ESSENTIALS.md` (documentos vivos; ESSENTIALS manda sobre los demás) y `docs/ESTADO.md` fuera de lo que el orquestador ya lleva.

### 5.1 `docs/PRD.md` (Arq.)

| Id | Lugar (línea en `4a9cefc`) | Ancla literal | Texto que queda |
|---|---|---|---|
| P-01 | §2, no-objetivos (46) | `- Exámenes o cuestionarios en línea con autocalificación, en la fase 1. EXAMENES-01 y EXAMENES-02 los reconsideran en el hito 3, **pendientes por confirmar** con el cliente (RF-72 a RF-74; DOCS-04).` | `- Supervisión de exámenes con video: la plataforma no transmite ni guarda video, audio, fotos ni capturas de la cámara del alumno, no comprueba quién está frente a la cámara y no usa servicios externos de supervisión (RN-11). Los exámenes en línea entran desde DOCS-06 (§4.8).` (DC §2.1 y última frase de §2.2) |
| P-02 | §4, vocabulario (62) | `tarea, foro y, por confirmar, examen. Dónde se lee` | `tarea, foro y, por confirmar, examen (cómo cuenta en las calificaciones: RN-14). Dónde se lee` |
| P-03 | §4.5, después del párrafo de "Dudas" y foro (161) | `El "Faltan 24 h" de un foro va a los alumnos sin participación principal (RN-08).` (se conserva; el párrafo nuevo va después, separado por una línea en blanco) | `**Avisos de exámenes (DOCS-06):** el colegio pide avisar a los maestros de la clase y a la administración del inicio de cada intento con la cámara activa, de la primera salida y del cierre por la segunda salida (RF-87). Esta tabla no los incluye todavía: mientras NOTIFICACIONES no exista, el maestro y el Administrador ven el estado y los eventos en el seguimiento del examen, que es el único canal y, al cerrar el examen, muestra arriba un resumen; ningún aviso de examen le llega a nadie hasta NOTIFICACIONES, y los eventos de antes no se convertirán en avisos. **Correo de fin de examen (NOTIFICACIONES; decisión del humano, 2026-12-10):** un solo correo por examen a los maestros de la clase cuando vence el tiempo límite: corto, sin datos de alumnos, con el nombre del examen y el enlace a su seguimiento; ninguno por alumno ni por evento, por el límite diario de correos. Es un correo de aviso: sale por el notifier, nace apagado y se enciende con su interruptor (RF-56), como los demás. Hoy el panel de notificaciones es solo de Estudiante y Maestro; el canal y los destinatarios de administración están **pendientes por confirmar (PC-13 de DOCS-06)**.` |
| P-04 | §4.6, introducción (165) | `Lo que sigue marcado **pendiente por confirmar** (los exámenes y el bloque de grabaciones de "Recursos") no se planea hasta que el humano lo cierre.` | `Lo que sigue marcado **pendiente por confirmar** (el bloque de grabaciones de "Recursos") no se planea hasta que el humano lo cierre. Los exámenes pasaron a §4.8 (DOCS-06).` |
| P-05 | RF-62 (173) | `después, los foros (FORO-01) y, por confirmar, los exámenes (hito 3)` | `después, los foros (FORO-01) y los exámenes (RF-73; DOCS-06)` |
| P-06 | §4.6, bloque de exámenes (189 a 195: el título en negrita, la línea en blanco y la tabla de RF-72 a RF-74) | Desde `**Exámenes (hito 3): pendientes por confirmar con el cliente, sin planear**` hasta el final de la fila `| RF-74 | **Medidas de disuasión y registro (EXAMENES-02):** … | Por confirmar |`, inclusive | `**Exámenes:** desde DOCS-06, RF-72 a RF-74 viven en §4.8, junto con RF-78 a RF-91.` |
| P-07 | §4.8 nueva, antes de `## 5. Reglas de negocio` (207) | `## 5. Reglas de negocio` (se conserva; lo nuevo va antes, con una línea en blanco) | El bloque de P-07, abajo |
| P-08 | RN-08 (268) | `la tarea, el foro (FORO-01) y, por confirmar, el examen (hito 3).` | `la tarea, el foro (FORO-01) y, por confirmar, el examen: si cuenta en las calificaciones de la clase como las demás actividades lo responde el colegio y lo decide el humano (PC-02 de DOCS-06; RN-14).` |
| P-09 | RN-11 (285 a 287) | Desde `### RN-11 Exámenes (DOCS-04; hito 3, pendiente por confirmar)` hasta `y la plataforma no graba video del alumno.`, inclusive | RN-11 de la sección 1 de este plan, tal cual |
| P-10 | RN-13 y RN-14 nuevas, antes de `## 6. Vistas` (297) | `## 6. Vistas` (se conserva; lo nuevo va antes, con una línea en blanco) | RN-13 y RN-14 de la sección 1 de este plan, tal cual, en ese orden |
| P-11 | §6, total previsto (325) | `Las vistas de examen (hito 3) no se cuentan hasta confirmarlas.` | `Las vistas de examen (DOCS-06) las fija y las cuenta el plan de EXAMENES.` |
| P-12 | §9, hito 3 (371) | `Desde DOCS-04, **pendientes por confirmar con el cliente y sin planear:** exámenes en línea con banco de preguntas (EXAMENES-01; RF-72 y RF-73) y medidas de disuasión y registro (EXAMENES-02; RF-74)` | `Desde DOCS-06, exámenes en línea con banco de preguntas por materia y parcial, cámara en el dispositivo y registro de salidas (EXAMENES; RF-72 a RF-74 y RF-78 a RF-91), con preguntas abiertas al colegio (pregunta 16)` |
| P-13 | §11, párrafo de DOCS-04 (410) | `sigue abierta la 16 (exámenes) y, de la 11, el bloque de grabaciones (ENVIVO).` | `la 16 (exámenes) la resolvió en parte DOCS-06 (abajo), y sigue abierto, de la 11, el bloque de grabaciones (ENVIVO).` |
| P-14 | §11, pregunta 16 (418) | `16. Exámenes (hito 3, preguntas del humano): tiempo límite, número de intentos, quién califica las preguntas abiertas y cuántas preguntas por examen; además, si el examen pondera en una categoría y el aviso de privacidad y consentimiento para la cámara (RF-72 a RF-74).` | El bloque de P-14, abajo |

Con PC-02 (c), cuando el colegio responda, el ejemplo "Examen 40 %" de RF-32 (109) se cambia por otro; hoy no se toca.

**Bloque de P-07** (en este orden: el título, el párrafo, la tabla con las filas de la sección 1 en orden de número: RF-72, RF-73, RF-74, RF-78 a RF-91):

> ### 4.8 Exámenes (DOCS-06)
>
> Requisito del colegio entregado el 2026-12-10 («Prompt para diseñar e implementar el módulo de exámenes»; literal en `docs/trabajo/DOCS-06-requisitos-de-examenes/documento-del-cliente.md`). Sustituye a los requisitos de exámenes de DOCS-04. Las decisiones del humano y las preguntas al colegio están en `docs/trabajo/DOCS-06-requisitos-de-examenes/plan.md`; lo marcado **pendiente por confirmar (PC-xx de DOCS-06)** espera la respuesta del colegio, y ninguna política que afecte calificaciones se programa antes de que el humano la decida. Las medidas disuaden y registran sobre lo que el navegador informa (RN-11); lo que decide el servidor está en RN-13, y lo de las calificaciones, en RN-14. El plan de EXAMENES entrega lo que pide el colegio (DC §5): el flujo por rol; el modelo de datos del banco, el examen publicado, el intento, las respuestas, las incidencias y las notificaciones; las operaciones y los permisos; las reglas de cierre y de recuperación; las pruebas de aceptación (las 16 del colegio) y cómo verificar los flujos desde las pantallas reales.
>
> | ID | Requisito | Prioridad |
> |---|---|---|
> | (las 17 filas de la sección 1, tal cual) |

**Bloque de P-14:**

> 16. Exámenes. **Resuelta en parte por el documento del colegio (DOCS-06, 2026-12-10):** el tiempo límite (de 40 a 120 minutos, RF-81), los intentos (uno, y otros que autorice el maestro o el Administrador, RF-83), quién califica las preguntas abiertas (un maestro de la clase o el Administrador, RF-91) y cuántas preguntas tiene cada examen (las que fije quien lo prepara, RF-73). **Siguen abiertas, con el colegio** (preguntas 1 a 14 de `docs/trabajo/DOCS-06-requisitos-de-examenes/preguntas-para-el-cliente.md`; PC-01 a PC-16 del plan): qué son materia, ciclo escolar y parcial en la plataforma (PC-01); si el examen pondera en una categoría (PC-02); el final y el extraordinario (PC-03); el alumno que no presenta (PC-04); otro intento y reposición (PC-05); varias respuestas correctas (PC-06); una clave equivocada (PC-07); el puntaje oculto (PC-08); la revisión de errores y claves (PC-09); recargar o cerrar la pestaña (PC-10); el teléfono (PC-11); el examen abierto en dos lugares (PC-12); los avisos (PC-13); el aviso de privacidad, el consentimiento para la cámara y cuánto se conserva el registro (PC-14); el alumno sin cámara (PC-15); y más tiempo para un alumno (PC-16).

### 5.2 `docs/ARCHITECTURE.md` (Arq.)

Solo lo que es requisito, regla de negocio o registro de decisión. El modelo de datos, las rutas, los eventos, el trabajo diferido del cierre y el SQL los fija el plan de EXAMENES, no DOCS-06.

| Id | Lugar (línea) | Ancla literal | Texto que queda |
|---|---|---|---|
| A-01 | §7, rutas previstas (248) | `- **EXAMENES-01 y EXAMENES-02:** sin rutas hasta que el cliente los confirme.` | `- **EXAMENES:** sin rutas: las fija el plan de EXAMENES, con los requisitos de DOCS-06 (PRD §4.8, RN-11, RN-13 y RN-14).` |
| A-02 | §14, previsto (445) | `| Exámenes | EXAMENES-01 y 02 | Sin modelo hasta que el cliente los confirme |` | `| Exámenes | EXAMENES | Sin modelo: lo fija el plan de EXAMENES, con el SQL a la vista antes de la migración (requisitos en PRD §4.8). Qué son materia, ciclo escolar y parcial lo responde el colegio (PC-01 de DOCS-06); si elige catálogos de materias y ciclos, el plan retoma D-31 |` |
| A-03 | §19, riesgo 11 (575) | La línea completa que empieza con `11. **Exámenes en línea (EXAMENES-02, pendiente por confirmar; DOCS-04).**` | El texto de A-03, abajo |
| A-04 | §20, después de D-33 (613, última línea del archivo) | La fila completa de `| D-33 |` (se conserva; la nueva va en la línea siguiente) | La fila de D-34, abajo (incluida por DH-01 (a)) |

**Texto de A-03:**
> 11. **Exámenes en línea (EXAMENES; DOCS-06).** Las medidas (cámara encendida para empezar, con la imagen solo en el dispositivo del alumno; salidas de la pantalla del examen con una advertencia y el cierre del intento a la segunda; bloqueo de copiar y pegar) actúan sobre lo que el navegador informa: no impiden capturas de pantalla, otro dispositivo u otra persona; no detectan otra ventana encima mientras la página siga visible; al salir no distinguen una recarga de un cierre de pestaña (al volver, el navegador informa si fue una recarga en la misma pestaña; por comprobar en EXAMENES), ni bloquear el teléfono de cambiar de aplicación o de una llamada, y si esos casos cuentan como salida está pendiente con el colegio (PC-10 y PC-11 de DOCS-06); en un teléfono, el aviso de una salida puede no llegar al servidor hasta que el alumno vuelve; y se saltan con las herramientas del navegador. La cámara solo funciona con HTTPS (o en la dirección local en desarrollo), y no se transmite ni se guarda video. No se usa ningún servicio externo de supervisión. Lo que sí garantiza el servidor: el cierre común, una sola entrega definitiva, el rechazo de cambios después del cierre, las claves fuera del navegador y el acceso por inscripción y habilitación. El riesgo es de expectativas y de falsos positivos (en un teléfono, una llamada puede contar como salida): se explica en el aviso inicial y el remedio es otro intento (PRD RF-83). Detalle en `docs/trabajo/DOCS-06-requisitos-de-examenes/plan.md`, sección 3.

**Fila de D-34:**
> | D-34 | **Exámenes: requisitos del colegio (DOCS-06; decisión del humano, 2026-12-10).** El colegio entregó el requisito de exámenes el 2026-12-10 y pausó lo que resta de ENVIVO para hacerlo antes de DEPLOY (`docs/ESTADO.md`, 2b), en un solo encargo, EXAMENES. Banco de preguntas por maestro, organizado por materia y parcial; cada maestro prepara con su banco, y los dos maestros de la clase ven y califican todos sus exámenes; el Administrador, además de leer, califica exámenes, autoriza otros intentos y elige el que cuenta (excepción a S-01); examen con versión congelada al publicar, sorteo único para la clase y orden aleatorio por alumno si se elige; ventana con un cierre común que calcula el servidor; la cámara solo en el dispositivo, salidas con una advertencia y cierre del intento a la segunda, y copiar y pegar bloqueados; guardado automático, trabajo sin conexión y una sola entrega definitiva. Sustituye, en exámenes, el "pendiente por confirmar" de D-30. Requisitos en PRD §4.8 (RF-72 a RF-74 y RF-78 a RF-91) y RN-11, RN-13 y RN-14; decisiones y preguntas al colegio en `docs/trabajo/DOCS-06-requisitos-de-examenes/plan.md` | Un servicio externo de supervisión · grabar o transmitir la imagen de la cámara | Requisito literal del colegio (no transmitir ni almacenar video, audio, fotos ni capturas) y la regla de proveedores (`AGENTS.md`, regla 11). Las medidas disuaden y registran; lo que decide una calificación lo garantiza el servidor |

D-30 (610) no se toca: es historial.

### 5.3 `docs/ARCHITECTURE-ESSENTIALS.md` (Arq.)

Solo la regla de negocio. No se tocan "Tablas", "Eventos" ni "Trabajos diferidos": la tabla de exámenes, sus eventos y el trabajo diferido del cierre los agrega el plan de EXAMENES (fila nueva en `ESTADO.md` §3, T-03).

| Id | Lugar (línea) | Ancla literal | Texto que queda |
|---|---|---|---|
| E-01 | "Reglas de negocio que tocan código" (144) | `- Exámenes (DOCS-04; hito 3): pendientes por confirmar, sin planear. Sus medidas disuaden y registran; no impiden capturas ni otro dispositivo, y no se graba video.` | El texto de E-01, abajo |

**Texto de E-01:**
> - Exámenes (DOCS-06; PRD §4.8, RN-11, RN-13 y RN-14): el servidor manda. Al publicar se congela la versión (selección, enunciados, opciones, imágenes, claves y puntos) y editar el banco no la altera. Las claves de corrección se quedan en el servidor: nunca viajan al navegador durante el intento. El cierre es común para la clase, lo calcula el servidor (inicio más una duración de 40 a 120 minutos) y nada lo desplaza. La entrega manual, el vencimiento y la segunda salida dan una sola entrega definitiva, que resiste reintentos y dobles clics; después del cierre, el servidor rechaza todo cambio, y el intento se cierra al vencer aunque el navegador esté cerrado. Una respuesta atrasada no pisa una más reciente. Presenta solo el alumno inscrito y, en el extraordinario o una reposición, el habilitado de forma individual. En exámenes, el admin también califica, autoriza otros intentos y elige el que cuenta: excepción a S-01. La imagen de la cámara nunca sale del navegador (ni video, ni audio, ni fotos, ni capturas) y el portapapeles no se lee. Las medidas (cámara, salidas, copiar y pegar) disuaden y registran lo que el navegador informa; no impiden capturas, otro dispositivo ni otra persona. Ninguna regla de exámenes que afecte calificaciones y siga pendiente con el colegio se programa antes de que el colegio la responda y el humano la decida. El modelo, las rutas, los eventos y el trabajo diferido del cierre los fija el plan de EXAMENES.

Contradicciones con ESSENTIALS que encontré (ninguna obliga a cambiar una decisión vigente): (1) "El admin lee las calificaciones y no califica (S-01)", frente a DC §1.1: resuelta: el humano eligió DH-06 (a), y E-01 escribe la excepción en ESSENTIALS en este mismo encargo, para que el PRD y ESSENTIALS no se contradigan entre DOCS-06 y EXAMENES (M-07). (2) "Uno por tarea… y uno por clase en vivo" en "Trabajos diferidos": el cierre por vencimiento probablemente sume uno por examen; lo decide y lo escribe el plan de EXAMENES. (3) "Aviso = notificación in-app siempre + correo solo si ese tipo está activado": un correo de aviso al Administrador encendido por omisión la contradiría (PC-13 b y c lo dicen). (4) "Sondeo cada 60 s, sin WebSockets" (D-14): el seguimiento del examen se actualiza por sondeo; si el humano o el colegio quieren tiempo real, es un desacuerdo con D-14 que se escala.

### 5.4 `docs/ESTADO.md`

| Id | Quién | Lugar (línea) | Ancla literal | Texto que queda |
|---|---|---|---|---|
| T-01 | Orq. (Enmienda 2: el orquestador lleva la sección 2b) | 2b, punto 10 de la hoja de ruta del 2026-10-26 (307) | `  10. **Hito 3 · EXAMENES-01 (banco de preguntas y examen; RF-72 y RF-73) y EXAMENES-02 (medidas de disuasión y registro; RF-74).** Por confirmar con el cliente, sin planear.` | `  10. **Hito 3 · EXAMENES-01 y EXAMENES-02.** **Sustituido por la hoja de ruta del 2026-12-10 (primera viñeta de esta sección):** DOCS-06 → EXAMENES, un solo encargo, antes de UX, de la limpieza final de ENVIVO y de DEPLOY. Requisitos en `docs/PRD.md` §4.8 (RF-72 a RF-74 y RF-78 a RF-91) y RN-11, RN-13 y RN-14 (DOCS-06); las preguntas al colegio, en `docs/trabajo/DOCS-06-requisitos-de-examenes/preguntas-para-el-cliente.md`.` |
| T-02 | Orq. | 2b, viñeta "Decisión 3 (los requisitos): DOCS-06" (277) | Final de la viñeta: `(SHA-256 del documento sin la nota: \`d1680e4d…31fd\`).` | El orquestador agrega el plan, las decisiones del humano y el cierre, como en cada encargo |
| T-03 | Arq. | §3, al final de la tabla (después de su última fila, antes de la línea en blanco que precede a `## 4. Decisiones de esta sesión sin documento propio`) | La última fila de la tabla de §3 (se conserva) | Las cuatro filas de T-03, abajo |

**Filas de T-03** (columnas "Pendiente | Destino | Dónde está anotado"):
> | Exámenes: las respuestas del colegio a las preguntas PC-01 a PC-16 de DOCS-06. PC-01 (materia, ciclo escolar y parcial) detiene el modelo de datos | Antes del plan de EXAMENES para PC-01; las demás, antes de programar la política que cada una decide, según DH-17 (con la recomendada, ninguna política del Grupo B que afecte calificaciones o el cierre se programa antes de la respuesta) | `docs/trabajo/DOCS-06-requisitos-de-examenes/plan.md`, sección 4.2; `preguntas-para-el-cliente.md` |
> | Exámenes: los avisos al maestro y al Administrador (inicio con la cámara activa, primera salida y cierre por la segunda) como notificaciones de la plataforma; hasta entonces, el seguimiento del examen es el único canal, ningún aviso de examen le llega a nadie y los eventos de antes no se convertirán en avisos (las colas de avisos los descartan a los 7 días). Además, el correo de fin de examen: uno solo por examen a los maestros de la clase al vencer el tiempo, sin datos de alumnos y con el enlace al seguimiento, como primer tipo de aviso por correo de NOTIFICACIONES (apagado por omisión, con su interruptor; PRD §4.5) | NOTIFICACIONES | `docs/trabajo/DOCS-06-requisitos-de-examenes/plan.md`, DH-03 y PC-13; PRD §4.5 |
> | Exámenes: la tabla, los eventos y el trabajo diferido del cierre en ESSENTIALS ("Tablas", "Eventos" y "Trabajos diferidos"), y las entregas que pide el colegio al diseño (DC §5, en la introducción de PRD §4.8) | EXAMENES (su plan y su cierre) | `docs/trabajo/DOCS-06-requisitos-de-examenes/plan.md`, sección 5.3 |
> | Exámenes: la cámara con HTTPS real y en un teléfono (en EXAMENES solo se comprueba en `127.0.0.1` y en Chrome del humano) | DEPLOY | `docs/trabajo/DOCS-06-requisitos-de-examenes/plan.md`, L-06 y R-04 |

Las secciones 1 y 2 de `ESTADO.md` y su "Última actualización" las lleva el orquestador, como siempre. La primera viñeta de 2b (la hoja de ruta del 2026-12-10) no cambia: ya dice DOCS-06 → EXAMENES.

### 5.5 `CLAUDE.md` y `AGENTS.md`

No cambian. El módulo `examenes` (o como se llame) de la tabla de módulos de `CLAUDE.md` y sus ubicaciones compartidas los agrega el plan de EXAMENES cuando existan. No hay regla de proceso nueva.

### 5.6 Se toca y no se toca

- **Se toca (con DH-01 a):** `docs/PRD.md` (P-01 a P-14), `docs/ARCHITECTURE.md` (A-01 a A-04), `docs/ARCHITECTURE-ESSENTIALS.md` (E-01), `docs/ESTADO.md` (T-03 el arquitecto; T-01, T-02, el encabezado, §1, §2, 2b y "Última actualización" el orquestador) y la carpeta `docs/trabajo/DOCS-06-requisitos-de-examenes/`.
- **No se toca:** todo lo demás, en particular `docs/DESIGN.md`, `CLAUDE.md`, `AGENTS.md`, `.claude/`, `docs/trabajo/` de otros encargos, `docs/trabajo/DEPLOY-investigacion-vps.md` (sigue sin rastrear a propósito), `frontend/`, `backend/`, `shared/` e `infra/`. Base: `4a9cefc`.

## 6. Pruebas que leen documentos

Búsquedas hechas el 2026-12-10 sobre el árbol de la rama (sin `.env`; con `--glob '!**/.env' --glob '!**/.env.*'` y sin `node_modules`):

```
rg -n "(\?raw|readFileSync|readFile\(|import\.meta\.glob|resolve\(|join\().*(docs|\.md)|[\"'\`]docs[\"'\`]" frontend backend --glob '!**/node_modules/**' --glob '!**/.env' --glob '!**/.env.*'
rg -n "[\"'\`](\.\./)+(docs|shared|backend)|[\"'\`]/(docs|shared|backend)/" frontend/src --glob '!**/.env' --glob '!**/.env.*'
rg -n "docs|\.md[\"'\`]" shared --glob '!**/node_modules/**' --glob '!**/.env' --glob '!**/.env.*'
rg -n "RAIZ|readFileSync|readdirSync" backend/test/envivo-01a-r1.ataque.test.ts backend/test/envivo-01a-r2.ataque.test.ts backend/test/envivo-sin-livekit.test.ts
```

Resultado:
- **Frontend:** la única prueba que lee un documento es `frontend/src/styles/tokens-r1.ataque.test.ts` (`import design from "../../../docs/DESIGN.md?raw"`). DOCS-06 no toca `docs/DESIGN.md`. Las demás apariciones de `PRD.md`, `DESIGN.md`, `CLAUDE.md` o `AGENTS.md` en pruebas son comentarios. `errores-ch3-r2.ataque` lee `shared/src` y `backend/src`, no `docs/`.
- **Backend:** ninguna prueba lee `docs/`. Las que leen fuera de `backend/` (`envivo-01a-r1.ataque`, `envivo-01a-r2.ataque` y `envivo-sin-livekit`) leen `README.md` de la raíz, `infra/docker-compose.yml`, `infra/.env.example`, `eslint.config.mjs`, los `package.json` y `package-lock.json`, `backend/.env.example` y `backend/test/setup.ts`, y recorren `backend/src` y `frontend/src`; ninguno de esos archivos cambia en DOCS-06.
- **`shared/`:** sin lecturas de documentos.

**Conclusión:** ningún texto que DOCS-06 cambia está fijado por una prueba. No hace falta correr ninguna suite; si el manager quiere una comprobación de sanidad, `npx vitest run src/styles/tokens-r1.ataque.test.ts` en `frontend/` (debe pasar sin cambios, porque `DESIGN.md` no se toca).

## Diseño

DOCS-06 no tiene flujo de petición, datos ni eventos: solo cambia documentos. El orden de trabajo es: el humano decide el Grupo A; el plan se enmienda con esas decisiones (se quitan los corchetes); el manager revisa; el humano aprueba por escrito; se aplican los cambios de la sección 5; el manager revisa el `git diff 4a9cefc`. El cuestionario al colegio se envía después de que el humano decida DH-02 y DH-03, porque su introducción y la pregunta 12a describen sus opciones (N-04); el humano las decidió el 2026-12-10 y la Enmienda 2 lo dejó listo para enviarse. Sus respuestas cierran las marcas «PC-xx de DOCS-06» en una enmienda corta o en el plan de EXAMENES (DH-01).

## Cambios por capa
Ninguno en `shared/`, `backend/`, `infra/` ni `frontend/`: el modelo, las rutas y las pantallas de exámenes son del plan de EXAMENES, después de PC-01.

## Acceso a datos
No aplica: no hay consultas.

## Autorización
No aplica: la cadena de middleware de exámenes la fija el plan de EXAMENES con RN-13, DH-06 y DH-08.

## Pruebas requeridas

Comprobaciones del manager sobre el diff (no hay código ni suites que correr; sección 6):
- **DOC6-01.** `git diff --name-only 4a9cefc` solo trae los archivos de "Se toca" (5.6), más los de esta carpeta y lo que el orquestador lleva en `docs/ESTADO.md`.
- **DOC6-02.** En `docs/PRD.md`, cada uno de RF-72, RF-73, RF-74 y RF-78 a RF-91 aparece una sola vez como fila de tabla (`rg -n "^\| RF-(7[2-4]|7[89]|8[0-9]|9[01]) \|" docs/PRD.md`: 17 líneas, todas en §4.8), y RN-11, RN-13 y RN-14 una sola vez como título.
- **DOC6-03.** Ninguna frase de exámenes del PRD, de ESSENTIALS ni de `ARCHITECTURE.md` sigue diciendo "hito 3, pendiente por confirmar", "sin planear" o "hasta que el cliente los confirme" (`rg -n "sin planear|hasta que el cliente los confirme|EXAMENES-0[12]" docs/PRD.md docs/ARCHITECTURE.md docs/ARCHITECTURE-ESSENTIALS.md`: solo D-30, que es historial).
- **DOC6-04.** Cada "PC-xx de DOCS-06" citado en los documentos vivos existe en la sección 4.2, y ningún corchete "[DH-xx]" queda en los documentos vivos (`rg -n "\[DH-" docs/PRD.md docs/ARCHITECTURE.md docs/ARCHITECTURE-ESSENTIALS.md docs/ESTADO.md`: sin resultados).
- **DOC6-05.** Cada requisito de la sección 1 cita su parte del documento del cliente, y cada fila de DC §5 tiene requisito (tabla "Las 16 pruebas del colegio").
- **DOC6-06.** `preguntas-para-el-cliente.md` tiene 14 preguntas numeradas en dos bloques, en el orden de la tabla 4.3, que cubren PC-01 a PC-16 con las mismas letras de opción y la misma recomendada que el Grupo B, y no contiene "RF-", "RN-", "DH-", "PC-", "gradebook", código entre comillas invertidas ni nombres de tablas (`rg -n "RF-|RN-|DH-|PC-|gradebook|\x60|[a-z]_[a-z]" docs/trabajo/DOCS-06-requisitos-de-examenes/preguntas-para-el-cliente.md`: sin resultados).
- **DOC6-07.** `documento-del-cliente.md`, `encargo-del-humano.md` y `aprobacion.md` (salvo lo que agregue el orquestador) no cambian: SHA-256 de los dos primeros contra los de `aprobacion.md`.

No hay formulario nuevo ni frase de recuperación: no aplican los casos de `VALIDACION` fuera de contrato ni los de recuperación. El plan de EXAMENES sí los tendrá (preparar examen, banco, calificar, aviso inicial, «Entendido»).

## Puntos de ataque para el Tester

Sin tester (no hay código; precedentes de DOCS-04 y DOCS-05). El manager revisa: que ningún requisito diga más de lo que el documento del cliente dice (cada frase con su cita); que lo que el navegador no puede cumplir no aparezca como garantía en ningún RF; que el Grupo B y el cuestionario digan lo mismo; y que ninguna decisión de ESSENTIALS cambie sin una DH.

## Riesgos y desacuerdos

- **R-01 · Expectativas.** El documento del colegio es un "prompt" pensado para un ingeniero o una IA ("Actúa como ingeniero de software…") y supone piezas que no existen (ciclos, materias, notificaciones). Los requisitos dicen lo que la plataforma hará; si el colegio esperaba que ya existiera algo, PC-01 y PC-13 lo sacan a la luz.
- **R-02 · Falsos positivos que cierran un examen.** La regla de dos salidas (DH-02) cuenta lo que el navegador informa: en un teléfono, una llamada, una alarma o el bloqueo automático de la pantalla cuentan (L-03, PC-11); un navegador que se cierra solo puede contar según PC-10; y en un teléfono la segunda salida puede no cerrar el intento hasta que el alumno vuelve o vence el tiempo (L-15). El remedio del documento es otro intento (RF-83). Conviene que el aviso inicial lo diga con claridad.
- **R-03 · Accesibilidad.** Bloquear pegar puede estorbar a herramientas de accesibilidad, y el cierre común no da tiempo extra (PC-16). RNF-08 pide accesibilidad básica; el plan de EXAMENES debe comprobar que el examen se responde con teclado y lector de pantalla.
- **R-04 · La cámara sin HTTPS hasta DEPLOY.** EXAMENES va antes de DEPLOY: la cámara solo se prueba en `127.0.0.1` y en el Chrome del humano (su asesor no tiene cámara). Safari, Firefox y los teléfonos quedan sin comprobar hasta DEPLOY (fila de T-03).
- **R-05 · Privacidad de los alumnos.** Aunque la imagen no sale del dispositivo, el registro de eventos es un dato personal de cada alumno. El texto del aviso de privacidad es del colegio y lo acepta el propio alumno, que es adulto (PC-14); cuánto se conserva el registro también lo responde el colegio (PC-14, 14b); con alumnos reales no se usa un texto provisional.
- **R-06 · Carga.** Un examen de 40 alumnos con guardado automático, eventos y seguimiento por sondeo suma peticiones frecuentes; el plan de EXAMENES lo dimensiona contra RNF-01 (2,000 simultáneos) y D-14.
- **R-07 · "Subentregas chicas" y la regla de 30 archivos.** El humano pidió subentregas chicas (encargo, l. 30); la regla vigente parte solo por encima de unos 30 archivos. No lo resuelvo aquí: la nota aparte de DH-04 lo deja dicho; solo hace falta decidir algo si el humano quiere un umbral menor, y se decide en el plan de EXAMENES (N-03).
- **Desacuerdos con ESSENTIALS:** ninguno que DOCS-06 resuelva; los cuatro roces están en 5.3 (S-01, trabajos diferidos, correo de avisos y D-14), cada uno con su DH o su PC.

## Pasos de implementación

1. **Humano (hecho, 2026-12-10):** decidió el Grupo A (la recomendada en las 17, con dos añadidos a DH-03). Envía `preguntas-para-el-cliente.md` al colegio, ya ajustado (Enmienda 2).
2. **Arquitecto (hecho):** Enmienda 2 del plan con las decisiones: quita los corchetes de la sección 1 y de la sección 5, deja cada variante en su forma final, ajusta el cuestionario y cambia el estado a LISTO.
3. **Manager (hecho):** revisión del plan (modo plan), segunda pasada APROBADO CON OBSERVACIONES (O-01 a O-03, aplicadas en la Enmienda 2).
4. **Humano (hecho):** aprobación por escrito y autorización de los archivos de 5.6 (DH-01).
5. **Arquitecto:** aplica, por partes y en este orden, P-01 a P-14, A-01 a A-04, E-01 y T-03. No toca nada fuera de 5.6. Si un ancla no aparece o aparece más de una vez, se detiene y lo dice.
6. **Orquestador:** T-01, T-02, el encabezado, §1, §2, 2b (con las tres notas del humano para el plan de EXAMENES) y "Última actualización" de `docs/ESTADO.md`; registra en `aprobacion.md`.
7. **Manager:** revisión final con DOC6-01 a DOC6-07 sobre `git diff 4a9cefc`.
8. **Humano:** commit (el orquestador le da el bloque de comandos).
9. **Cuando el colegio responda:** enmienda corta de DOCS-06 o el plan de EXAMENES (según DH-01) reemplaza cada «Pendiente por confirmar (PC-xx de DOCS-06)» por la respuesta y, si PC-02 lo pide, ajusta RF-32 y RN-08.

## Correcciones tras la revisión del manager (2026-12-10)

Enmienda puntual sobre la copia guardada por el orquestador (plan `a2a60f6b…a436`, cuestionario `743c9fa3…4204`). No toca documentos vivos.

- **M-01 (definición de "salida").** RF-86 y la tercera viñeta de RN-11 dicen ahora la definición literal del colegio (cambiar de pestaña o minimizar); la señal del navegador queda como el modo de detectarla, con sus límites, y recargar o cerrar la pestaña y el teléfono quedan "pendientes por confirmar (PC-10 y PC-11)". Cambian la sección 1 (RF-86, RN-11), la sección 2 (fila de RN-11) y L-01. A-03 dice "puede contar" y deja esos casos como pendientes.
- **M-02 (lista de DH-02).** DH-02 trae su criterio ("cambia qué respuestas cuentan, cuándo se cierra o se puede empezar un intento, cuánto tiempo tiene el alumno o cuántos puntos vale algo") y las 16 reglas numeradas, cada una con su RF o RN; dice que no cubre el Grupo B ni sus respuestas por omisión (eso es DH-17).
- **M-03 (respuestas por omisión).** Nueva DH-17, con la recomendación del manager: (a) no programar ninguna política del Grupo B que afecte calificaciones o el cierre hasta que el colegio conteste, y construir mientras tanto lo demás. La introducción de 4.2, el encabezado (no bloquea DOCS-06; se decide antes del plan de EXAMENES), E-01 ([DH-17]), la fila 1 de T-03 y el paso 1 remiten a ella.
- **M-04 (PC-01 y clases vinculadas).** PC-01 lleva la desventaja de (c), una línea por opción sobre las clases vinculadas (RF-76) y otra sobre qué pasa al empezar otro ciclo. DH-10 y DH-16 dicen cómo dependen de PC-01 (con (c), los parciales abiertos cuentan como impartidos para el final). La pregunta 1 del cuestionario dice lo mismo.
- **M-05 (desventajas y la 14).** Cada opción del cuestionario, también la recomendada, lleva su consecuencia en una línea ("Implica: …"), con las que pedía la revisión en las preguntas de materia (1), ponderación (2), reposición (8b), clave equivocada (10) y puntaje oculto (11a). La conservación del registro sale de la privacidad: PC-14 se parte en 14a (texto y consentimiento) y 14b (conservación), y en el cuestionario son 5a y 5b. PC-02 (a) dice que los parciales y el final pesan por puntos en una sola categoría.
- **M-06 (recarga y cierre).** Lo confirmé con la especificación (Navigation Timing Level 2: al volver a cargarse en la misma pestaña, la página informa el tipo `reload`), sin navegador: L-02 lo dice, marcado "por comprobar en el plan de EXAMENES", con los casos que no pude verificar (volver a abrir una pestaña cerrada, restaurar tras un fallo, la pestaña que descarta un teléfono) y con que la señal se puede alterar. PC-10 corrige su contexto y suma (d) "una recarga en la misma pestaña no cuenta; cerrar y volver a abrir sí", recomendada si EXAMENES confirma la señal; si no, (c). La pregunta 3 del cuestionario dice lo mismo.
- **M-07 (S-01).** E-01 escribe en ESSENTIALS la excepción con DH-06 (a): "En exámenes, el admin también califica, autoriza otros intentos y elige el que cuenta: excepción a S-01 [DH-06]". La nota (1) de 5.3 queda resuelta en E-01, y la fila 3 de T-03 ya no la remite a EXAMENES. Con DH-06 (b), esa frase se quita.
- **N-01 (avisos encolados).** DH-03, RF-87, P-03, la fila 2 de T-03 y el encabezado dicen que el seguimiento es el único canal, que ningún aviso de examen llega a nadie hasta NOTIFICACIONES y que los eventos de antes no se convertirán en avisos (las colas los descartan a los 7 días, `RETENCION_COLAS_DE_AVISOS_S`).
- **N-02 (banco del Administrador).** Bloque nuevo dentro de DH-06: (i) recomendada, prepara con el banco de un maestro de la clase; (ii) banco propio "Administración"; (iii) no prepara sin un maestro. RF-72 lo dice con [DH-06].
- **N-03 (DH-04).** DH-04 solo decide cuántos encargos (recomendada (b), uno: EXAMENES, como RF-75 a RF-77 llevan "(ENVIVO)"). El tamaño de las subentregas va en una nota aparte: la regla de unos 30 archivos ya aplica, y solo hace falta decidir algo, en el plan de EXAMENES, si el humano quiere un umbral menor. R-07 lo remite a esa nota.
- **N-04 (envío del cuestionario).** "Diseño", el encabezado y el paso 1 dicen que el cuestionario se envía después de decidir DH-02 y DH-03, ajustado en la enmienda si el humano elige otra opción; el paso 2 incluye ese ajuste.
- **N-05 (segunda salida en un teléfono).** Nueva L-15: qué se garantiza (el servidor cierra por tiempo con lo recibido) y qué no (que el cierre por la segunda salida sea inmediato en todo teléfono). RN-11, A-03, R-02 y la pregunta 4 lo mencionan.
- **N-06 (entregas para el plan de EXAMENES).** La introducción de PRD §4.8 (bloque de P-07) enumera lo que pide DC §5 (l. 49): flujo por rol; modelo de datos del banco, el examen publicado, el intento, las respuestas, las incidencias y las notificaciones; operaciones y permisos; reglas de cierre y recuperación; pruebas de aceptación y cómo verificar desde las pantallas reales. La fila 3 de T-03 lo nombra.
- **Detalles menores.**
  - RF-73 (sección 2) y el bloque de P-14: "uno, y otros que autorice el responsable".
  - RF-74: "pasan a RF-74, RF-84 a RF-87 y RN-11".
  - RF-72: nombra los requisitos del maestro (RF-73, RF-78 a RF-83, RF-87 y RF-91), no el rango completo.
  - P-01: sin "ni analiza"; cita DC §2.1 y la última frase de §2.2.
  - P-08: "lo responde el colegio y lo decide el humano".
  - Marcas: el bloque de P-14 lleva [DH-04], [DH-06] y [DH-08], y D-34 lleva [DH-04], [DH-06] y [DH-08]; su alternativa descartada queda "grabar o transmitir".
  - PC-04 (a) dice que depende de PC-02.
  - El encabezado "Requisitos" nombra §4 (vocabulario).
  - La pregunta 2 usa "Examen 40 %", como RF-32.
  - Las preguntas 6a b), 6b c) y 14 b) (antes 3a b, 3b c y 12 b) llevan las consecuencias del plan.
- **Cuestionario reorganizado.** Dos bloques: "Para empezar" (1 materia, 2 ponderación, 3 recarga, 4 teléfono, 5 privacidad y conservación) y "Antes del primer examen con alumnos" (6 a 14). Se unieron 8 y 9 (ahora 11a y 11b, lo que el alumno ve después) y 15 y 16 (ahora 13a y 13b, excepciones para un alumno), cada parte con sus opciones y su recomendada. No uní PC-04 con PC-05: juntas mezclaban dos decisiones de calificación. 12b y 14 son informativas ("así lo haremos, salvo que nos digan otra cosa"). Quedan 14 preguntas numeradas. La tabla 4.3 y DOC6-06 están al día, y el grep de DOC6-06 sobre el cuestionario sigue sin resultados.
- **Secciones de la plantilla.** "Cambios por capa", "Acceso a datos" y "Autorización" quedan en una línea cada una.
- **Anclas.** Las de la sección 5 son textos de los documentos vivos en `4a9cefc` y no cambiaron: siguen siendo 24 (22 cambios; P-06 y P-09 con ancla de inicio y de fin), cada una única en su archivo. En esta enmienda solo cambió la columna "Texto que queda".
- **Estado.** Sigue BLOQUEADO. Bloquean DOCS-06 exactamente DH-01 a DH-05. DH-17 y PC-01 no bloquean DOCS-06, pero se deciden antes de que el plan de EXAMENES programe.

## Notas para el plan de EXAMENES

Tres notas del humano (2026-12-10), literales de `aprobacion.md`. DOCS-06 solo las registra: no las diseña; las resuelve el plan de EXAMENES.

> - Con DH-03 (a) el maestro depende del seguimiento: que se actualice solo, sin recargar la página.
> - Ordena las subentregas para que las primeras dependan solo de la pregunta 1 del cuestionario, y deja al final lo que depende de las demás respuestas del colegio.
> - Para el frontend de EXAMENES quiero que se usen las skills de Emil Kowalski que ya están en .claude/skills (PR #44): emil-design-eng como guía general de las pantallas, mobile-native para la vista del alumno en celular, break-ui para probar las pantallas con casos extremos y ask-sonner para los toasts. Esto cambia lo que dije antes («durante EXAMENES no se usan»). Como los subagentes no tienen la herramienta de skills, dime en el plan cómo les llega esa guía (por ejemplo, que el orquestador o el arquitecto lean el SKILL.md y lo pasen como criterios en el plan). Siguen mandando AGENTS.md y DESIGN.md: ninguna skill agrega dependencias, cambia el sistema visual ni edita DESIGN.md sin mi aprobación, y el script de fix-layout-shift no se instala.

La primera toca D-14 (sondeo cada 60 s, sin WebSockets; 5.3, roce 4): "se actualiza solo" cabe en el sondeo, y el plan de EXAMENES dice con qué intervalo. La segunda se lee junto con DH-17 (a). La tercera pide al plan de EXAMENES una respuesta escrita (cómo llega la guía de las skills a los subagentes).

## Enmienda 2 (2026-12-10)

Sobre la copia del orquestador (plan `1d87195f…195e`, cuestionario `88fe7359…7f10`), con la aprobación del humano del 2026-12-10 (`aprobacion.md`). Ediciones puntuales; no se reescribió ninguno de los dos archivos.

1. **Estado LISTO y marcas resueltas.** Encabezado, "Preguntas bloqueantes" (resueltas, se conservan como registro), introducción de 4.1 (lo decidido), "Numeración" (sin la variante de DH-04 (a)) y la nota de las marcas de la sección 1. Marcas quitadas, con el texto de la opción decidida:
   - RF-72: DH-06 (a) e (i) (califica; prepara con el banco de un maestro de la clase, que elige) y DH-07 (a) (el maestro edita o borra también lo que agregó el Administrador).
   - RF-78: DH-10 (a) (impartido = abierto en el banco; se deja fuera con cero preguntas).
   - RF-73: DH-08 (a) (cada maestro con su banco; los dos ven todos los exámenes, intentos y seguimiento; editar o borrar antes de publicar es del autor y del Administrador), DH-15 (a) (sin límite por tipo), DH-09 (a) (sorteo al preparar) y DH-11 (a) (qué cambia antes y después de la ventana; borrar con intentos, solo el Administrador).
   - RF-87: DH-03 (a), con los añadidos (puntos 2 y 3).
   - RF-88: DH-14 (a).
   - RF-91: sin marca.
   - RN-13: DH-16 (a), sin marca, y una viñeta nueva con DH-12 (a) (restringir, dar de baja o archivar no cierran un intento en curso; no se archiva una clase con un examen en curso). DH-12 no tenía texto en la sección 1 y se habría perdido.
   - RN-14 y E-01: sin la marca de DH-17; dicen "antes de que el colegio la responda y el humano la decida".
   - Sección 5: P-03, P-05, el bloque de P-14 (sin la frase que solo llevaba la marca de DH-04), D-34 (con la fecha 2026-12-10), E-01, T-01 y T-03; la nota de 5.3 (1) queda resuelta; se quitaron las variantes "Con DH-04 (a)" de 5.1 y de DOC6-03; A-04 queda incluida (DH-01 (a)).
2. **Añadido 1 de DH-03 (resumen al cerrar).** En RF-87 y en P-03: al cerrar el examen, el seguimiento muestra arriba cuántos entregaron, quiénes no presentaron y, destacados, a quiénes se les cerró por la segunda salida. Va en EXAMENES.
3. **Añadido 2 de DH-03 (correo único por examen).** DH-03 trae la decisión, el costo verificado en el código y la recomendación: dejarlo para NOTIFICACIONES como su primer tipo de aviso por correo. Coincido con el orquestador; mi cuenta sube de 11 o 12 a unos 15 o 16 archivos por el interruptor (sin la tabla `configuracion`, y sin forma de encenderlo antes de la pantalla de RF-56) y suma dos costos que no estaban: cuatro pruebas de ataque de otros encargos construyen un `Notifier` completo y se romperían con un método obligatorio más, y la convivencia con el cupo de los correos de cuenta. El requisito queda escrito con destino NOTIFICACIONES en P-03 (PRD §4.5) y en la fila 2 de T-03; RF-87 lo nombra.
4. **PC-13 y pregunta 12.** El contexto de PC-13 dice lo ya decidido para los maestros (el seguimiento con su resumen y, con NOTIFICACIONES, un solo correo por examen; nada por alumno ni por evento). 13a pasa a preguntar solo por la administración, con las mismas letras y la misma recomendada (a): (a) ve lo mismo que los maestros, sin correo; (b) el correo único también a la cuenta de administración; (c) además a otra dirección. En el cuestionario, la 12 lo explica antes de 12a, que pregunta "¿Y la administración?".
5. **Corrección 1 (alumnos adultos).** Sin "menores", "tutores", "madres" ni "padres" en el plan, en el cuestionario ni en los textos de la sección 5 (grep): PC-14 (contexto, 14a y 14b), R-05 (título "Privacidad de los alumnos") y la pregunta 5 (por qué y 5a). Se quedan el aviso de privacidad del colegio y la aceptación del propio alumno.
6. **Corrección 2 (ejemplo de materia).** "Matemáticas I" pasa a "Derecho Fiscal I" en PC-01 (c) y en la pregunta 1 c. No hay otros ejemplos de materia en el plan ni en el cuestionario: "Examen 40 %, Prácticas 40 %, Problemas 20 %" son categorías de RF-32 y "Exámenes" es una categoría. En DH-03, el ejemplo de correo cita literal al humano ("Leyes I").
7. **O-01, O-02 y O-03.** O-01: PC-14 14b (b) y la pregunta 5b (b) dicen que la calificación del examen se conserva. O-02: la regla 9 de DH-02 suma "una solicitud atrasada nunca sobrescribe una respuesta más reciente" (DC §3.1; RF-88). O-03: en D-34 se conserva "organizado por materia y parcial", y la co-docencia va aparte ("cada maestro prepara con su banco, y los dos maestros de la clase ven y califican todos sus exámenes").
8. **Notas para el plan de EXAMENES.** Sección nueva con las tres notas literales del humano.
9. **Quién aplica `docs/ESTADO.md`.** El orquestador indicó que lleva el encabezado, §1, §2, 2b y la viñeta de DOCS-06: T-01 (punto 10 de 2b) pasa a "Orq." en 5.4, 5.6 y el paso 6; el arquitecto aplica solo T-03.
10. **Pasos y "Diseño".** Pasos 1 a 4 marcados como hechos; el paso 5 es la aplicación de la sección 5 y dice detenerse ante un ancla ausente o repetida. "Diseño" dice que el cuestionario ya se puede enviar.
11. **Cuestionario listo para enviarse.** 14 preguntas, sin ids internos (el grep de DOC6-06 sale vacío), 54 opciones con "Implica:" (54 de 54), y la introducción y la 12 coherentes con DH-02 (a) y DH-03 (a).
12. **Anclas de la sección 5.** No cambiaron (las 24 de `4a9cefc`); en esta enmienda solo cambió la columna "Texto que queda".

## Enmienda 3 (2026-12-10)

Observaciones O-04, O-05 y O-06 de la «Revisión final — Enmienda 2 y documentos» (`revision.md`). Primero el plan; después el mismo texto, carácter por carácter, en `docs/PRD.md`. No cambia nada más.

1. **O-04 (RN-13).** En la viñeta de DH-12, «Restringir el acceso, dar de baja de la clase o archivarla no cierra un intento en curso» pasa a «Restringir el acceso o dar de baja de la clase no cierra un intento en curso». La misma viñeta ya dice que no se archiva una clase con un examen en curso. Cambia en el bloque de RN-13 de la sección 1, que P-10 aplica tal cual, y en `docs/PRD.md` (RN-13).
2. **O-05 (el correo único nace apagado).** «Con NOTIFICACIONES llega, además, un solo correo por examen…» pasa a «Con NOTIFICACIONES, y cuando el Administrador lo encienda (nace apagado, RF-56), llega además un solo correo por examen…». Cambia en RF-87 (sección 1) y en `docs/PRD.md` (RF-87).
   - El contexto de PC-13 suma «y el Administrador lo encienda (nace apagado, regla 12 y RF-56)».
   - La introducción de la pregunta 12 del cuestionario suma «y la administración active ese correo (empieza apagado)».
   - Ya lo decían y no cambian: DH-03 (añadido 2: «nace apagado y se enciende con su interruptor»), P-03 (PRD §4.5: «nace apagado y se enciende con su interruptor (RF-56)») y la fila 2 de T-03 («apagado por omisión, con su interruptor»). `docs/ESTADO.md` no necesita ajuste.
3. **O-06 (DH-13 y el calendario).** RF-73 suma, antes de «Sustituye a…»: «El examen aparece en «Actividades de aprendizaje» (RF-62), sin sección nueva, y en el calendario del alumno y del maestro (RF-20, RF-42); su seguimiento está dentro del examen.» Es lo que dice DH-13 (a), sin diseño. Cambia en RF-73 (sección 1) y en `docs/PRD.md` (RF-73, en §4.8).
