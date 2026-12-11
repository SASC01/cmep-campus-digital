> **Nota del orquestador (2026-12-10):** este es el documento del cliente, tal como el humano lo pegó en la sesión del 2026-12-10 («DOCUMENTO DEL CLIENTE (literal; es el requisito)»). Se extrajo de la transcripción de la sesión de forma mecánica, sin retocar; lo único agregado es esta nota. Es la fuente de DOCS-06 y no se edita.

# Prompt para diseñar e implementar el módulo de exámenes

Actúa como ingeniero de software responsable del módulo de exámenes de una plataforma educativa web que ya tiene clases, ciclos escolares y los roles de administrador, maestro y alumno. Integra el módulo con la autenticación, permisos, almacenamiento y notificaciones existentes. Si tienes acceso al proyecto, identifica primero qué piezas puedes reutilizar. Si trabajas sin repositorio, entrega el diseño y señala las dependencias que necesitas verificar. Conserva las reglas acordadas y presenta las decisiones abiertas con sus consecuencias antes de programar una política que afecte calificaciones.

## 1. Preparación y publicación

- Cada maestro tiene su propio banco, organizado por materia y parcial. El administrador puede ver todos los bancos, añadir preguntas al banco de un maestro y realizar cualquier acción permitida al maestro. El alumno accede a los exámenes habilitados para él en su clase.
- Cada materia comienza con un parcial en el ciclo escolar. El botón «Agregar preguntas para el segundo parcial» abre la siguiente sección. El texto cambia para el tercero y así sucesivamente hasta seis. Un examen parcial utiliza exclusivamente preguntas de su parcial y materia. El final y el extraordinario usan el banco de todos los parciales impartidos de esa materia. El maestro y el administrador pueden habilitar el extraordinario para alumnos específicos.
- Admite preguntas abiertas, de opción múltiple y de verdadero o falso. Permite imágenes en el enunciado y en las opciones. El maestro o administrador configura los puntos de cada pregunta para el examen y el total. Valida que la suma coincida antes de publicar. Las cerradas se califican con la clave y las abiertas admiten revisión manual y crédito parcial. Conserva las claves de corrección en el servidor.
- El docente o administrador define cuántas preguntas incluir. Diez es solo un ejemplo. Permite selección manual o un sorteo sin repeticiones para todo el grupo. Al publicar, conserva la selección, los enunciados, las opciones, las imágenes, las claves y los puntos de esa versión. Editar el banco después no debe alterar un examen publicado. Si se solicitan más preguntas de las disponibles, indica cuántas faltan.
- Para el final y el extraordinario, el maestro o el administrador elige las preguntas concretas o indica cuántas sortear. Puede sortear del banco conjunto de los parciales impartidos o fijar cantidades por parcial, incluido cero. Las cantidades pueden ser desiguales. Si especifica cantidades por parcial, valida que sumen el total solicitado y que haya suficientes preguntas en cada parcial seleccionado.
- El orden es una decisión independiente. Ofrece un orden común definido al preparar el examen o un orden aleatorio por alumno. Guarda el orden del intento para que sobreviva a recargas y reconexiones. Dos alumnos pueden coincidir por azar. La aleatorización acordada se refiere al orden de las preguntas.
- Al crear el examen, el maestro o el administrador fija la fecha, la hora de inicio y una duración de 40 a 120 minutos, inclusive. El servidor calcula un cierre común para el grupo sumando la duración a la hora programada. Muestra la hora de cierre y el tiempo restante antes del ingreso. Solo se puede empezar dentro de esa ventana con la cámara activa y tras aceptar el aviso inicial. El aviso explica las reglas y exige aceptación expresa. Las pruebas de cámara, la entrada tardía, las recargas y las reconexiones no desplazan el cierre.
- En el panel de creación incluye «Mostrar a cada alumno su puntaje al terminar». Con la opción desactivada el alumno recibe el acuse de entrega sin puntaje. Si está activada, muestra el puntaje individual cuando esté calificado. Si hay respuestas abiertas por revisar, muestra el estado pendiente hasta tener la calificación completa. La opción controla el puntaje, no la publicación de las claves.
- El maestro o administrador puede autorizar otro intento a un alumno. Mantén las entregas y sus calificaciones por separado y permite al responsable elegir explícitamente cuál cuenta. Una reposición posterior al cierre requiere definir su propio horario sin extender el examen de los demás.

## 2. Presentación, cámara y cambios de pantalla

- Muestra al alumno su cámara en una esquina. Su imagen permanece en el dispositivo. No transmitas ni almacenes video, audio, fotos ni capturas. El maestro y la administración reciben el estado y los eventos del intento. Si falta permiso o dispositivo al inicio, permite reintentar la prueba dentro del horario disponible.
- Si la cámara se interrumpe durante el intento, conserva las respuestas, bloquea su edición, muestra cómo reactivarla y registra la incidencia y la recuperación. El reloj sigue corriendo. Al recuperarse, habilita la edición solo si el intento continúa abierto. La incidencia de cámara en sí no consume advertencia. El estado informado significa que el navegador recibe una señal de cámara, no que se haya comprobado quién está delante.
- Bloquea las acciones habituales de copiar y pegar dentro de la página del examen. No leas ni almacenes el contenido del portapapeles. Explica al alumno el alcance del control en el aviso inicial.
- Primera salida válida de la pantalla del examen: registra un evento y notifica al maestro de la clase y a la administración. Al volver, muestra «Se detectó un cambio de pantalla. Esta es tu única advertencia. Si vuelves a salir, se entregarán tus respuestas y se cerrará el examen». Exige pulsar «Entendido» para continuar. El aviso inicial no cuenta.
- Segunda salida válida: cierra el intento automáticamente y entrega lo respondido, incluso si hay cero respuestas. No esperes el regreso ni otra confirmación. Registra el motivo y notifícalo. Se califica lo entregado. Una sola salida seguida del regreso constituye un único evento aunque el navegador emita varias señales.
- Notifica también el inicio con la cámara activa. Incluye alumno, clase, examen, hora y tipo de evento. Si la red falla, distingue la hora observada y la de recepción. Evita duplicar avisos por reintentos. Libera la cámara cuando finalice el intento.

## 3. Guardado, desconexión y cierre

- Autoguarda las opciones seleccionadas y el texto de las respuestas abiertas mientras se escribe. Distingue «Guardado» (confirmado por el servidor) de «Pendiente de enviar» (solo en ese navegador). Conserva los cambios pendientes por intento y alumno. Evita que una solicitud atrasada sobrescriba una respuesta más reciente.
- Una pérdida de internet y la posterior reconexión no consumen la advertencia ni reinician el tiempo. Dentro del plazo, el alumno vuelve al mismo intento con sus respuestas y orden originales. Recuperar un borrador local depende de usar el mismo navegador y de que el almacenamiento siga disponible. Las respuestas confirmadas están en el servidor.
- Al vencer el plazo, cierra con lo recibido aunque el alumno esté desconectado, tenga la cámara apagada o nunca regrese. Comunica al alumno ese criterio cuando esté sin conexión. Al volver después del vencimiento, muestra el estado final y la cantidad de respuestas recibidas. No reabras el intento ni incorpores como entregado un borrador que llegue después del plazo.
- La entrega manual, el vencimiento y la segunda salida deben dar lugar a una sola entrega definitiva. Repetir una solicitud, pulsar dos veces o recibir una respuesta de red tardía debe conservar el resultado. Una vez cerrado, el servidor rechaza nuevas modificaciones. Finaliza el intento incluso si el navegador está cerrado.
- Cuando corresponda, muestra «Pendiente de revisión» hasta que el docente califique las preguntas abiertas. Distingue la razón del cierre de la calificación.

### Reglas confirmadas para incidencias

- Cuenta una salida al cambiar de pestaña o minimizar el examen. Agrupa señales del mismo episodio. La pérdida de foco mientras la página sigue visible, como al atender un permiso, no consume advertencia. Tampoco deduzcas una salida de una pérdida de red.
- Si el intento sigue activo y la cámara funciona, permite continuar escribiendo sin internet en el mismo navegador. Si el alumno intenta entregar sin red, indica que la entrega está pendiente de confirmación y reintenta dentro del plazo. Solo confirma al recibir acuse del servidor.
- Ante la segunda salida sin internet, bloquea la edición local de inmediato, conserva el evento y las respuestas existentes en ese instante. Si hay conexión antes del cierre, sincroniza la entrega y el aviso. Si el servidor ya cerró por tiempo, conserva lo recibido dentro del plazo y registra por separado la salida comunicada tarde.

## 4. Decisiones que requieren confirmación

1. **Detalles de operación.** Aclarar el tratamiento de recargas, cierre de pestaña y bloqueo del teléfono cuando el navegador los pueda distinguir. Proponer una sola sesión con permiso de edición por intento. Precisar cómo programa el docente el horario de una reposición posterior al cierre.
2. **Corrección y avisos.** Confirmar si una pregunta de opción múltiple admite varias respuestas correctas, si habrá crédito parcial en ese caso y si se habilitará una revisión de errores y claves. Aclarar el canal y los destinatarios administrativos de los avisos y qué fallas técnicas solo se registran en el historial.

## 5. Qué debe entregar el diseño

Entrega (a) flujo por rol y pantallas integradas con las clases existentes, (b) modelo de datos para banco, examen publicado, intento, respuestas, incidencias y notificaciones, (c) operaciones del servidor y permisos, (d) reglas de cierre y recuperación, y (e) pruebas de aceptación con resultado esperado. Explica qué decisiones afectan la implementación. Si implementas sobre un repositorio, indica cómo verificar los flujos desde las pantallas reales.

Incluye como mínimo estas pruebas:

| Caso | Resultado esperado |
|---|---|
| Se configuran 39, 40, 120 y 121 minutos | Se aceptan 40 y 120. Los otros dos valores se rechazan. |
| Se sortean 10 de 20 y dos alumnos inician | Ambos reciben los mismos diez identificadores y puntajes. Con orden aleatorio, cada intento conserva su propio orden al recargar. |
| Se modifica el banco después de publicar | El alumno sigue viendo y recibiendo calificación sobre la versión publicada. |
| El alumno sale, regresa y acepta la advertencia | Hay una advertencia y una notificación por esa salida. No hay cierre. |
| Segunda salida con dos respuestas, y en otro intento con cero | Ambos intentos quedan entregados con dos y cero respuestas, respectivamente. |
| Se pierde la cámara, se reconecta y hay tiempo | Se bloquea la edición durante la falla, se conserva el vencimiento y se reanuda sin consumir advertencia por esa falla. |
| Examen de 10:00 a 10:40; falla internet y regresa a las 10:25 | Continúa el mismo intento con 15 minutos. Se sincronizan cambios pendientes que el servidor reciba dentro del plazo. |
| Regresa a las 10:41 con un borrador pendiente | El intento ya está cerrado con lo que recibió el servidor. La interfaz distingue ese borrador de lo entregado. |
| Se entrega al mismo tiempo que vence el plazo | Existe un único cierre. Las respuestas confirmadas y el motivo son coherentes al volver a consultar. |
| Otro alumno intenta abrir el examen o el extraordinario sin habilitación | El servidor verifica la pertenencia a la clase y el acceso individual que corresponda. |
| En un examen de 12:00 a 12:40, un alumno inicia a las 12:10 | Dispone de 30 minutos. A las 12:40 se cierra la entrega y se impiden nuevos ingresos. |
| El navegador pierde foco con el examen visible al solicitar un permiso | La advertencia por salida sigue disponible. |
| Ocurre una segunda salida sin conexión | El dispositivo bloquea la edición. Se confirma la entrega si se recibe a tiempo. Si llega tarde, solo se agrega la incidencia. |
| El responsable autoriza una reposición y elige el primer intento para calificación | Ambos intentos se conservan. El registro de calificación identifica la elección del responsable. |
| Dos exámenes tienen distinta configuración de visibilidad del puntaje | Cada alumno ve solo el acuse cuando el puntaje está oculto. Si es visible, recibe su calificación completa al estar disponible. |
| El maestro o el administrador configura 3 preguntas del primer parcial, 2 del segundo y 0 del tercero | Se acepta el reparto si hay suficientes preguntas. En modo aleatorio se sortean cinco una sola vez para todo el grupo, respetando las cantidades elegidas. |
