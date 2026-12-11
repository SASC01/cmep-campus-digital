# PRD — CMEP Campus Digital

> Documento de requisitos de producto. Describe **qué** se construye, **para quién** y **qué debe cumplir**.
> Todo lo relativo a tecnología, stack y modelo de datos vive en `ARCHITECTURE.md`.

| Campo | Valor |
|---|---|
| Estado | Alcance cerrado, previo a desarrollo |
| Nombre del producto | **CMEP Campus Digital** (forma corta en la interfaz: "Campus Digital") |
| Fase | **Fase 1 — experimental.** Correo activo para cuentas (recuperar contraseña, alta de maestros); avisos por correo disponibles pero apagados por defecto |
| Escala objetivo | ~2,000 usuarios registrados; diseñado para el peor caso de 2,000 simultáneos |
| Idioma de la interfaz | Español (México) |

---

## 1. Resumen

**CMEP Campus Digital** es una plataforma web para la gestión de clases de una sola institución educativa (CMEP). El administrador crea las clases y les asigna de uno a dos maestros. Un maestro publica materiales y tareas, califica con rúbricas e imparte clases en vivo. Un estudiante se une a sus clases, entrega tareas, consulta calificaciones, asiste a clases en vivo y ve sus grabaciones. Un administrador único gestiona usuarios, clases, el estado de pago de cada alumno y la restricción de acceso.

Desde el cambio de alcance del 2026-10-26 (DOCS-04), cada clase se organiza en siete secciones: Avisos, Actividades de aprendizaje, Foro, Recursos, Dudas, Personas y Calificaciones (RF-60). El maestro y la administración publican avisos, recursos y actividades (tareas y foros); los alumnos preguntan en "Dudas"; el administrador archiva, restaura, duplica y borra clases.

Toda la funcionalidad es nativa: **no hay integraciones con Google** (ni Calendar, ni Drive, ni inicio de sesión con Google).

## 2. Objetivos y no-objetivos

### Objetivos
1. Que cada rol llegue rápido a su tarea principal:
   - **Estudiante:** entregar una tarea.
   - **Maestro:** calificar entregas.
   - **Administrador:** gestionar usuarios, estado de pago y acceso.
2. Concentrar en un solo lugar clases, tareas, calificaciones, clases en vivo y grabaciones.
3. Dar a la institución un control manual y simple sobre el estado de pago y el acceso de los alumnos.
4. Soportar a toda la institución (~2,000 usuarios) sin degradación perceptible.

### No-objetivos (fuera de alcance)
- Pasarela de pago, cobros, montos o verificación bancaria de cualquier tipo.
- Uso de AWS o de cualquier servicio propietario de nube administrada.
- Multi-institución (multi-tenant). Es una sola institución.
- Integraciones externas (Google, Microsoft, LMS de terceros).
- Aplicación móvil nativa (la web es responsive).
- Página de aterrizaje (landing) pública. El punto de entrada es el login.
- Verificación de correo por código al registrarse.
- Preferencias de correo por usuario (en esta fase los avisos por correo se activan a nivel institución).
- Invitar por correo a personas sin cuenta.
- Comentarios públicos de la clase dentro de una tarea (solo existen comentarios en el muro y comentarios privados alumno–maestro). Desde DOCS-04, la participación pública vive en dos lugares que no son una tarea: el foro, que es otra actividad (RF-66 a RF-68), y "Dudas", que es de la clase (RF-64). La tarea sigue sin comentarios públicos.
- Supervisión de exámenes con video: la plataforma no transmite ni guarda video, audio, fotos ni capturas de la cámara del alumno, no comprueba quién está frente a la cámara y no usa servicios externos de supervisión (RN-11). Los exámenes en línea entran desde DOCS-06 (§4.8).

## 3. Usuarios

| Rol | Quién es | Cómo obtiene su cuenta | Tarea principal |
|---|---|---|---|
| **Estudiante** | Alumno de la institución | Registro público con correo y contraseña. Acceso inmediato, sin verificación por código | Entregar tareas |
| **Maestro** | Docente de la institución | Lo da de alta el Administrador, por invitación individual o masiva, o se registra con un enlace de registro que genera el Administrador (AUTH-03). No existe registro público abierto de maestros | Calificar |
| **Administrador** | Personal administrativo | Cuenta **única**, predefinida. Sin registro ni recuperación pública | Gestionar clases, usuarios, pagos y acceso |

Todos los roles deben iniciar sesión antes de ver cualquier contenido.

## 4. Requisitos funcionales

Prioridad: **M** = imprescindible, **S** = importante, **C** = deseable.

Vocabulario (DOCS-04): **actividad** es lo que se asigna y se califica en una clase: tarea, foro y, por confirmar, examen (cómo cuenta en las calificaciones: RN-14). Dónde se lee "actividad" aunque el texto diga "tarea", en RN-08. "Grupo" y "clase" son la misma cosa.

### 4.1 Acceso y cuentas

| ID | Requisito | Prioridad |
|---|---|---|
| RF-01 | Inicio de sesión con correo y contraseña para los tres roles | M |
| RF-02 | Registro público solo para estudiantes: nombre completo, correo, contraseña. La cuenta queda activa de inmediato | M |
| RF-03 | Los correos salen a nombre del dominio del colegio, con la identidad del producto. El correo del usuario no se verifica al registrarse | M |
| RF-04 | Recuperación de contraseña por autoservicio: enlace de un solo uso enviado por correo, con vigencia de 30 minutos | M |
| RF-04a | Respaldo: el Administrador puede restablecer la contraseña de un usuario (contraseña temporal mostrada una sola vez) y corregir su correo. El login indica "¿No te llega el correo? Acude a administración" | M |
| RF-04b | El maestro dado de alta por el Administrador recibe por correo un enlace de un solo uso para establecer su contraseña. Al establecerla ve su nombre y puede corregirlo antes de guardar (AUTH-03) | M |
| RF-04e | Invitación masiva de maestros: el Administrador pega una lista de correos, con un nombre opcional por línea. La pantalla reporta cuántas invitaciones se enviaron, qué correos ya tenían cuenta y cuáles son inválidos, y respeta los límites diarios de envío del servicio de correo (AUTH-03) | S |
| RF-04f | Registro de maestros por enlace: el Administrador genera un enlace de registro con vigencia configurable (7 días por defecto), puede revocarlo y ve quiénes se registraron con cada enlace. El enlace se guarda solo como hash (AUTH-03) | M |
| RF-04d | Quien entra con contraseña temporal debe cambiarla antes de poder hacer cualquier otra cosa. El cambio obligatorio pide solo la contraseña nueva y su confirmación, no la temporal (AUTH-03). Un futuro cambio voluntario de contraseña desde el perfil sí pedirá la contraseña actual | M |
| RF-04c | Cerrar sesión; dar de baja o restringir a un usuario cierra sus sesiones activas | M |
| RF-05 | Tras iniciar sesión, cada rol llega directamente a su dashboard | M |
| RF-06 | La pantalla de login muestra a la **izquierda un panel desplazable de anuncios** (imágenes, título, texto) y a la derecha el formulario. En móvil el panel pasa arriba, en formato compacto | M |
| RF-07 | Los anuncios del login los gestiona el Administrador (crear, ordenar, activar/desactivar, eliminar) | M |

### 4.2 Estudiante

| ID | Requisito | Prioridad |
|---|---|---|
| RF-10 | Dashboard con próximas entregas de todas sus clases y tarjetas de "Mis clases". Cada tarjeta muestra la siguiente fecha límite. La barra lateral lista sus clases, con las primeras visibles y desplazamiento para el resto (CLASES-02) | M |
| RF-11 | Unirse a una clase con código de invitación. Además, el Administrador o un maestro de la clase pueden inscribirlo (RN-04) | M |
| RF-12 | Ver el muro de una clase (anuncios, materiales, tareas) y comentar publicaciones. Desde CLASES-03 el muro se llama "Avisos" y solo lleva anuncios, que se siguen comentando; las tareas pasan a "Actividades de aprendizaje" y los materiales a "Recursos" (RF-60 a RF-63; DOCS-04) | M |
| RF-13 | Ver el detalle de una tarea: instrucciones, adjuntos, fecha límite, puntos, rúbrica en solo lectura | M |
| RF-14 | Entregar una tarea con **archivos y/o enlaces**; anular la entrega y volver a entregar mientras no esté calificada | M |
| RF-15 | Las entregas después de la fecha límite se aceptan y se marcan "con retraso", salvo que el maestro no acepte entregas tardías en esa tarea (RF-44): entonces la entrega se cierra en la fecha límite (TAREAS/ENTREGAS) | M |
| RF-16 | Hilo de comentarios privados con el maestro dentro de cada tarea. El Administrador lo lee y no escribe (ENTREGAS-01). En esta fase, los comentarios privados no se borran ni se editan (ENTREGAS-01) | M |
| RF-17 | "Mis calificaciones" por clase: porcentaje general, lista de tareas con estado/calificación y filtro por estado (todo, asignado, entregado, calificado, sin entregar). En la sección "Calificaciones" de la clase. Solo las calificaciones propias, con el desglose del cálculo de RF-18; sin el promedio de la clase ni datos de otros alumnos (CALIFICACIONES-01) | M |
| RF-18 | Modal "Cálculo de calificación": desglose por categorías ponderadas | S |
| RF-19 | Ver maestros y compañeros de la clase (solo lectura, maestros separados de alumnos, con contador), con el correo completo de cada uno (CLASES-02) | S |
| RF-20 | Calendario con tareas pendientes y clases en vivo próximas | M |
| RF-21 | Ver su propio estado de pago: "Deudor" o "Al corriente" | M |
| RF-22 | Unirse a una clase en vivo: ver video y pantalla compartida del maestro, participar en el chat | M |
| RF-23 | Ver las grabaciones de clases pasadas de sus clases | M |
| RF-24 | Entregar con "Marcar como completada", sin archivos ni enlaces, una tarea que no requiere adjuntos. El maestro lo indica al crear o editar la tarea ("Cómo se entrega"); el alumno puede adjuntar de todos modos (ENTREGAS-01) | S |
| RF-25 | Las imágenes adjuntas a publicaciones del muro (anuncios y materiales) se muestran en vista previa dentro de la publicación. Los comentarios del muro siguen siendo solo texto (CLASES). Desde CLASES-03, en "Avisos" y en "Recursos" (DOCS-04) | S |

### 4.3 Maestro

| ID | Requisito | Prioridad |
|---|---|---|
| RF-30 | Dashboard con sus clases y las entregas pendientes de calificar. La barra lateral lista sus clases, con las primeras visibles y desplazamiento para el resto (CLASES-02) | M |
| RF-31 | Ver y regenerar el código de invitación de las clases que imparte. El maestro no crea clases ni edita su nombre o descripción: lo hace el Administrador (RF-52, RN-06). Cambio del 2026-10-02; antes el maestro creaba y editaba sus clases (CLASES-02) | M |
| RF-32 | Definir las **categorías ponderadas** de la clase (p. ej. Examen 40 %, Prácticas 40 %, Problemas 20 %). Los pesos deben sumar 100 % | M |
| RF-33 | Publicar anuncios y materiales propios en el muro, con adjuntos, y borrar los propios. Nunca borra ni edita lo que publicó el Administrador (RN-07). Desde CLASES-03, los anuncios van a "Avisos" y los materiales son sus "Recursos del docente", que además edita (RF-61, RF-63; DOCS-04) | M |
| RF-34 | Crear y editar tareas: título, instrucciones, adjuntos, fecha límite, puntos, categoría y **rúbrica propia** (criterios con puntaje máximo) | M |
| RF-35 | Ver por tarea quiénes entregaron y quiénes no | M |
| RF-36 | Calificar una entrega: abrirla, puntuar por criterio de la rúbrica (o asignar calificación directa si no hay rúbrica), dejar comentario privado y publicar la calificación. Publicar es devolver: el alumno ve la calificación en cuanto se guarda; el comentario va a los comentarios privados de la entrega. Se puede recalificar (CALIFICACIONES-01) | M |
| RF-37 | Gradebook: tabla alumnos × tareas, promedio general de la clase y **alumnos en riesgo** destacados | M |
| RF-38 | Buscar alumnos por nombre completo, agregarlos manualmente a las clases que imparte y darlos de baja. Solo alumnos ya registrados | M |
| RF-39 | Roster de la clase con el estado de pago de cada alumno y etiqueta si su acceso está restringido | M |
| RF-40 | Programar una clase en vivo (fecha y hora) o iniciarla en el momento | M |
| RF-41 | Impartir clase en vivo: video, compartir pantalla, chat, iniciar y detener grabación. Desde DOCS-05, en el aula de BigBlueButton (§4.7). **Pendiente por confirmar (ENVIVO):** si la grabación es siempre automática o la inicia y la detiene el maestro, como dice este requisito; el cliente pidió automática (pregunta 20) | M |
| RF-42 | Calendario con sus fechas límite y sus clases en vivo | S |
| RF-43 | Organizar el trabajo de clase (tareas y materiales) en **temas** o unidades con nombre y orden: crear, renombrar y reordenar temas, y mover elementos entre temas. Los temas son independientes de las categorías ponderadas de RF-32 (CLASES o TAREAS). Desde CLASES-03 organizan las actividades de aprendizaje y también los recursos; en "Recursos de aprendizaje" solo el Administrador mueve de tema (DOCS-04; P-05, decisión del humano, 2026-10-26) | M |
| RF-44 | Al crear o editar una tarea, elegir si acepta entregas después de la fecha límite. Por defecto sí, marcadas "con retraso"; si no las acepta, la entrega se cierra en la fecha límite. Con la entrega cerrada, el alumno ya no entrega ni anula; mover la fecha límite o aceptar entregas tardías la reabre (ENTREGAS-01) | M |

### 4.4 Administrador

| ID | Requisito | Prioridad |
|---|---|---|
| RF-50 | Dashboard institucional con KPIs: alumnos, maestros, clases activas | M |
| RF-51 | Alta y baja de maestros y alumnos. **ADMIN-01, hecho, con la decisión P-01 (a′) del humano (2026-11-04):** la baja desactiva la cuenta y es reversible («Reactivar»): cierra sus sesiones y sus enlaces de cuenta pendientes y conserva todos sus datos. La cuenta del Administrador no se da de baja. Un maestro asignado a alguna clase activa no se da de baja: primero se le quita de esas clases; en sus clases archivadas se queda, con la marca «Cuenta desactivada», y en una clase archivada no se gestionan maestros. El Administrador da de alta a un alumno con su nombre y correo: la cuenta nace con una contraseña temporal que se muestra una sola vez y obliga a cambiarla, sin correo. Los maestros se siguen dando de alta por invitación o con un enlace de registro (RF-04b, RF-04e y RF-04f) | M |
| RF-52 | Gestión de clases (`/admin/clases`): lista institucional de todas las clases; crear clases y editar su nombre y descripción; asignar de uno a dos maestros a cada clase, y agregarlos, quitarlos o reasignarlos en cualquier momento; buscar e inscribir alumnos manualmente en **cualquier** clase y darlos de baja; entrar al muro de cualquier clase (CLASES-02). Desde DOCS-04, además: archivar y restaurar, borrar definitivamente una clase archivada y duplicar una clase (RF-69 a RF-71, ADMIN-01); el muro pasa a ser "Avisos" (CLASES-03). **ADMIN-01, hecho:** la lista separa las clases activas de las archivadas, y desde ella se archiva, restaura, duplica y borra definitivamente una archivada | M |
| RF-53 | Analytics institucional: progreso y participación a nivel escuela. **Fuera de ADMIN-01 (P-02 a, decisión del humano, 2026-11-04):** espera a que el cliente defina las métricas; destino ADMIN-02 | S |
| RF-54 | Gestión de estado de pago: tabla con buscador, filtro por estado, cambio desde la fila y **selección múltiple** para cambiar varios a la vez | M |
| RF-55 | Restringir y restablecer el acceso de un alumno, con motivo opcional y confirmación previa. Disponible desde Gestión de usuarios y como columna en la tabla de estado de pago | M |
| RF-56 | Configuración general: permisos, anuncios del login e **interruptores de avisos por correo** (uno por tipo de evento). **Fuera de ADMIN-01 (P-02 a, decisión del humano, 2026-11-04):** los anuncios del login (RF-07) van a ADMIN-02; los interruptores de avisos por correo, a NOTIFICACIONES, que es quien los lee; «permisos» espera a que el cliente lo defina, con destino ADMIN-02 | S |
| RF-57 | Buscador de Gestión de usuarios: por nombre (cualquier parte, sin importar acentos ni mayúsculas) y por correo parcial, en todos los roles, con filtro por rol (ADMIN) | M |
| RF-58 | El Administrador puede editar el nombre de cualquier usuario (ADMIN) | M |
| RF-59 | Publicar anuncios y materiales en el muro de cualquier clase, firmados como "Administración" con un distintivo visible y sin nombre de persona; borrar cualquier publicación o comentario de cualquier clase (RN-07; CLASES-02). Desde CLASES-03, los anuncios van a "Avisos" y los materiales son los "Recursos de aprendizaje" de la clase (RF-61, RF-63; DOCS-04) | M |

### 4.5 Notificaciones

Panel de notificaciones (ícono con contador de no leídas) presente para Estudiante y Maestro. Cada notificación se puede marcar como leída y enlaza directo al contenido.

| Evento | Destinatario | En la plataforma | Por correo |
|---|---|---|---|
| Nueva publicación o anuncio (desde CLASES-03, nuevo aviso) | Alumnos de la clase | Siempre | Si está activado |
| Nuevo material (desde CLASES-03, nuevo recurso) | Alumnos de la clase | Siempre | Si está activado |
| Nueva tarea (desde FORO-01, nueva actividad: tarea o foro) | Alumnos de la clase | Siempre | Si está activado |
| Calificación publicada | Alumno | Siempre | Si está activado |
| Faltan 24 h para la fecha límite | Alumnos que **no** han entregado | Siempre | Si está activado |
| Clase en vivo por comenzar (15 min antes, o al instante si no fue programada) | Alumnos de la clase | Siempre | Si está activado |
| El maestro respondió un comentario privado | Alumno | Siempre | No |
| Un alumno entregó una tarea | Maestro | Siempre | No |
| Nuevo comentario privado de un alumno | Maestro | Siempre | No |
| Nuevo comentario en una publicación suya | Maestro | Siempre | No |
| Recuperación de contraseña | Quien la solicita | No | **Siempre** |
| Invitación para establecer contraseña | Maestro nuevo | No | **Siempre** |

**Los avisos por correo arrancan apagados.** El Administrador enciende cada tipo por separado desde Configuración (RF-56); se sugiere empezar por "clase por comenzar" y "faltan 24 h". Los correos de cuenta están siempre activos. Como con el correo apagado un aviso solo se ve si el usuario entra, el dashboard del estudiante muestra siempre arriba las próximas entregas y las clases en vivo del día.

Las notificaciones se conservan 90 días.

**Avisos de "Dudas" y del foro (DOCS-04): los decide el plan de NOTIFICACIONES con el humano** (P-11, decisión del humano, 2026-10-26). Esta tabla no los incluye. Candidatos: duda nueva a los maestros de la clase, respuesta al autor de la duda y participación en un foro a los maestros. El "Faltan 24 h" de un foro va a los alumnos sin participación principal (RN-08).

**Avisos de exámenes (DOCS-06):** el colegio pide avisar a los maestros de la clase y a la administración del inicio de cada intento con la cámara activa, de la primera salida y del cierre por la segunda salida (RF-87). Esta tabla no los incluye todavía: mientras NOTIFICACIONES no exista, el maestro y el Administrador ven el estado y los eventos en el seguimiento del examen, que es el único canal y, al cerrar el examen, muestra arriba un resumen; ningún aviso de examen le llega a nadie hasta NOTIFICACIONES, y los eventos de antes no se convertirán en avisos. **Correo de fin de examen (NOTIFICACIONES; decisión del humano, 2026-12-10):** un solo correo por examen a los maestros de la clase cuando vence el tiempo límite: corto, sin datos de alumnos, con el nombre del examen y el enlace a su seguimiento; ninguno por alumno ni por evento, por el límite diario de correos. Es un correo de aviso: sale por el notifier, nace apagado y se enciende con su interruptor (RF-56), como los demás. Hoy el panel de notificaciones es solo de Estudiante y Maestro; el canal y los destinatarios de administración están **pendientes por confirmar (PC-13 de DOCS-06)**.

### 4.6 Organización de la clase, actividades y exámenes (DOCS-04)

Cambio de alcance decidido con el cliente el 2026-10-26, antes de ADMIN. Las preguntas P-01 a P-13 de `docs/trabajo/DOCS-04-nuevos-requisitos/plan.md` las cerró el humano el 2026-10-26 (también DE-03 y R-01), y cada decisión está en su requisito. Lo que sigue marcado **pendiente por confirmar** (el bloque de grabaciones de "Recursos") no se planea hasta que el humano lo cierre. Los exámenes pasaron a §4.8 (DOCS-06). El orden de los encargos vive en `docs/ESTADO.md` (sección 2b).

**Secciones de la clase (CLASES-03)**

| ID | Requisito | Prioridad |
|---|---|---|
| RF-60 | Cada clase tiene siete secciones, en este orden: **Avisos · Actividades de aprendizaje · Foro · Recursos · Dudas · Personas · Calificaciones**, para el estudiante, el maestro y el Administrador. "Avisos" reemplaza a "Muro" y "Actividades de aprendizaje" a "Trabajo de clase". "Personas" está en los tres roles y reúne también el roster del maestro ("Alumnos") y los "Alumnos" y "Maestros" del Administrador, para que los tres tengan siete secciones: el estudiante ve lo de hoy; el maestro, el roster (con estado de pago y alta manual) y los maestros; el Administrador, además, la asignación de maestros (P-01). "Foro" llega con FORO-01, en su posición fija (tercera); CLASES-03 no la muestra vacía (P-02). Decisiones del humano, 2026-10-26 | M |
| RF-61 | **Avisos:** solo los anuncios de la administración y de los maestros de la clase, del más reciente al más antiguo. Los comentarios en los avisos se conservan, con las reglas de hoy (RF-12, RN-07). Las tareas y los materiales ya no aparecen aquí | M |
| RF-62 | **Actividades de aprendizaje:** las tareas con sus entregas, agrupadas por tema como hoy "Trabajo de clase"; después, los foros (FORO-01) y los exámenes (RF-73; DOCS-06) | M |
| RF-63 | **Recursos**, en dos bloques. **"Recursos de aprendizaje":** los sube la administración; el maestro no los mueve, no los borra ni los edita. **"Recursos del docente":** cada maestro de la clase sube los suyos; los maestros de la clase los ven y cada quien edita y borra lo propio, con la regla de autoría vigente (RN-07). Los materiales que ya existen se reparten por el rol de su autor: los del Administrador, a "Recursos de aprendizaje"; los de un maestro, a "Recursos del docente". Adjuntos y vista previa como hoy los materiales (RF-25). Los alumnos ven los dos bloques, porque los materiales que hoy ven pasan a "Recursos del docente" (P-03), y los recursos conservan los comentarios que hoy tienen los materiales (P-06); decisiones del humano, 2026-10-26. Un bloque de grabaciones se definirá cuando se planee ENVIVO (**pendiente por confirmar**) | M |
| RF-64 | **Dudas:** un hilo abierto de la clase. Cualquier inscrito pregunta y responde, y todos los de la clase lo ven. Los maestros de la clase y el Administrador pueden marcar una duda como "resuelta" y borrar. No se califica. Es distinto del hilo privado de cada tarea (RF-16), que se conserva. Preguntan y responden los alumnos inscritos y los maestros de la clase; el Administrador lee, marca "resuelta" y borra, sin escribir (como en el muro y el hilo privado); cada autor borra lo suyo (RN-07); sin edición; solo texto, sin adjuntos; "resuelta" se puede quitar (P-07, decisión del humano, 2026-10-26) | M |

**Exportar, foro y gestión de clases (CALIFICACIONES-02, FORO-01, ADMIN-01)**

| ID | Requisito | Prioridad |
|---|---|---|
| RF-65 | **Exportar a Excel (CALIFICACIONES-02):** un maestro de la clase o el Administrador descarga las calificaciones de una clase en un archivo .xlsx: alumnos × actividades, con la categoría de cada actividad y el promedio de cada alumno. El archivo identifica al alumno por su nombre y su correo, y nunca lleva el estado de pago ni la restricción de acceso, porque un archivo descargado sale del control de la plataforma y puede reenviarse (P-13). La API entrega los datos en JSON y el navegador arma el .xlsx: ningún archivo pasa por el servidor, sin cola ni almacén (R-01). Decisiones del humano, 2026-10-26. Su contenido sale del mismo cálculo que el gradebook (RF-37, RN-05) | M |
| RF-66 | **Crear un foro (FORO-01):** un maestro de la clase o el Administrador plantea un foro (texto, con adjuntos opcionales), con fecha límite, puntos, rúbrica opcional y si acepta participaciones tardías, igual que una tarea (RF-34, RF-44); también categoría y tema. Se ve en "Actividades de aprendizaje" y en "Foro" | M |
| RF-67 | **Participar en un foro (FORO-01):** cada alumno publica una participación principal y réplicas libres en cualquier participación principal, también la suya, sin necesidad de haber publicado la propia. La "entrega" es participar: el alumno entregó cuando publicó su participación principal (RN-08). En FORO-01 el alumno no edita ni borra lo suyo (como el hilo privado); ve las participaciones de los demás antes de publicar la suya; las réplicas siguen la misma regla de cierre que la principal; los maestros replican en cualquier momento; el Administrador lee y puede borrar cualquier participación o réplica (una principal, con sus réplicas; la calificación se conserva; FORO-01); solo texto; sin hilo privado (la devolución va con la calificación). Un foro vencido sin participación principal cuenta como "sin entregar" en el riesgo (P-09, decisión del humano, 2026-10-26). Mientras el cliente decide la regla de participación tardía (DH-02 de FORO-01), rige un valor por omisión: sin penalización, «Con retraso» si se publica después de la fecha límite en un foro que acepta tardías, y cerrado si no; el maestro ve la fecha y hora de cada participación, y la marca de retraso de los demás solo la ven los maestros y el Administrador | M |
| RF-68 | **Calificar un foro (FORO-01):** un maestro de la clase califica a cada alumno con puntos (por criterio si el foro tiene rúbrica), con las reglas de RF-36 y RN-05. La calificación pondera en la categoría del foro, como cualquier actividad. La devolución es el comentario opcional al calificar, y el alumno la lee junto a su calificación ("Comentarios de tu maestro"). A quien no participó se le califica cuando el foro ya cerró, con la misma regla que la participación. El Administrador lee la calificación y no califica (FORO-01) | M |
| RF-69 | **Archivar y restaurar una clase (ADMIN-01):** el Administrador archiva una clase. Una clase archivada desaparece de las listas de maestros y alumnos (inicio y barra lateral). El alumno conserva la lectura de sus calificaciones de esa clase en "Clases anteriores". El Administrador la ve en una lista de archivadas, la lee completa sin escribir y puede restaurarla. La clase archivada es de solo lectura para todos; el maestro también consulta sus clases archivadas en solo lectura, incluidas sus calificaciones (por ejemplo, para aclaraciones); el código de invitación no sirve mientras esté archivada y sus recordatorios no avisan (P-08, decisión del humano, 2026-10-26). Dónde encuentra el maestro sus clases archivadas lo decide el plan de ADMIN-01. **ADMIN-01, hecho (DH-02 a):** el alumno tiene el enlace "Clases anteriores" al pie de su inicio, con la lista de sus clases archivadas y, de cada una, solo "Mis calificaciones"; el maestro tiene "Clases archivadas" al pie de su inicio, que abre la clase en su vista de siempre, sin controles de escritura. Ninguno las ve en la barra lateral. Recorte aceptado por el humano (N-08, 2026-11-04): en "Clases anteriores" el alumno no ve el desglose de la rúbrica ni la devolución de cada actividad (pendiente para un encargo posterior) | M |
| RF-70 | **Borrar definitivamente una clase archivada (ADMIN-01):** solo el Administrador y solo una clase archivada, con una confirmación que dice el conteo de lo que se pierde: alumnos, actividades, entregas, calificaciones y archivos. No se puede deshacer. **ADMIN-01, hecho:** el registro de altas y bajas de la clase se borra con ella (DH-04 a) | M |
| RF-71 | **Duplicar una clase (ADMIN-01):** crea una clase nueva con el mismo nombre, la misma descripción, los recursos de aprendizaje (del Administrador) y las secciones de la original. **No** copia maestros, alumnos, avisos, actividades, recursos del docente ni calificaciones. Las "secciones" son los temas (nombre y orden); también se copian las categorías ponderadas (son estructura, no datos de alumnos); el Administrador elige de uno a dos maestros al duplicar, porque una clase nunca queda sin maestro (RN-06; DE-03); el nombre es el mismo, editable en el formulario; y se puede duplicar una clase archivada (la copia nace activa). P-10 y DE-03, decisiones del humano, 2026-10-26 | M |

**Exámenes:** desde DOCS-06, RF-72 a RF-74 viven en §4.8, junto con RF-78 a RF-91.

### 4.7 Clases en vivo con BigBlueButton y clases vinculadas (DOCS-05)

Decisión confirmada con el cliente el 2026-11-11: las clases en vivo se hacen con BigBlueButton por su API, con un proveedor alojado; Zoom queda como alternativa registrada y LiveKit se descartó (`ARCHITECTURE.md`, D-33). La investigación está en `docs/trabajo/ENVIVO-investigacion-bigbluebutton.md`. Los requisitos de clases en vivo de §4.2 y §4.3 (RF-20, RF-22, RF-23, RF-40 a RF-42) siguen vigentes. Lo marcado **pendiente por confirmar** lo cierra el plan de ENVIVO con el humano (preguntas 18 a 22 de §11).

| ID | Requisito | Prioridad |
|---|---|---|
| RF-75 | **Salas del Administrador (ENVIVO):** el Administrador crea salas en vivo por su cuenta, sin que dependan de un maestro (requisito del dueño, 2026-11-10). **Pendiente por confirmar:** para qué son y quién entra a ellas: usuarios de la plataforma elegidos uno por uno, toda una clase o personas externas con un enlace (pregunta 19) | M |
| RF-76 | **Clases vinculadas (ENVIVO):** a veces una materia tiene dos clases: una con clases en vivo (la clase de origen) y otra asíncrona (la vinculada), que usa las grabaciones y los recursos de aprendizaje de la primera, por lo menos durante un año; cuando el grupo en vivo se actualiza, el asíncrono también. El vínculo es de un sentido: la vinculada recibe lo de su clase de origen, y cada una tiene su propio maestro, sus actividades y sus calificaciones. La vinculada recibe las grabaciones en cuanto están listas, sin revisión previa, y los recursos de aprendizaje (los que publica la administración); los recursos del docente no se comparten. Decisiones del dueño, 2026-11-11. Los recursos de aprendizaje llegan como copias al publicarse: cada vinculada activa recibe la suya, con sus adjuntos y sus propios comentarios; corregir o borrar el original no alcanza a la copia; al vincular no se copian los que ya existían, y una vinculada archivada no recibe copias ni las recupera al restaurarse (ENVIVO-01, PB-2 (a), N-11 y DH-43). **Pendiente por confirmar (pregunta 21):** si al vincular la clase recibe también las grabaciones y los recursos que ya existían o solo los nuevos; si una clase puede recibir de más de una clase de origen; quién crea el vínculo y cuándo (el Administrador al crear o duplicar la clase, o después) | M |
| RF-77 | **Grabaciones: conservación y borrado (ENVIVO):** cada grabación se copia a nuestro almacenamiento y queda ligada a su clase (decisión del humano, 2026-11-11), siempre que el proveedor entregue el video por su API (por verificar, pregunta 22). Un video es un solo archivo: cada clase que lo muestra, la de origen y sus vinculadas, lo hace por referencia, no por copia. Nada se borra automáticamente: no hay vencimiento ni plazo de retención. El maestro no quita grabaciones; solo el Administrador las borra, cuando lo decida. La antigüedad de una grabación cuenta desde la fecha en que se grabó y es solo un dato para el Administrador (por ejemplo, para filtrar las de más de un año). Decisiones del dueño y del humano, 2026-11-11 | M |

### 4.8 Exámenes (DOCS-06)

Requisito del colegio entregado el 2026-12-10 («Prompt para diseñar e implementar el módulo de exámenes»; literal en `docs/trabajo/DOCS-06-requisitos-de-examenes/documento-del-cliente.md`). Sustituye a los requisitos de exámenes de DOCS-04. Las decisiones del humano y las preguntas al colegio están en `docs/trabajo/DOCS-06-requisitos-de-examenes/plan.md`; lo marcado **pendiente por confirmar (PC-xx de DOCS-06)** espera la respuesta del colegio, y ninguna política que afecte calificaciones se programa antes de que el humano la decida. Las medidas disuaden y registran sobre lo que el navegador informa (RN-11); lo que decide el servidor está en RN-13, y lo de las calificaciones, en RN-14. El plan de EXAMENES entrega lo que pide el colegio (DC §5): el flujo por rol; el modelo de datos del banco, el examen publicado, el intento, las respuestas, las incidencias y las notificaciones; las operaciones y los permisos; las reglas de cierre y de recuperación; las pruebas de aceptación (las 16 del colegio) y cómo verificar los flujos desde las pantallas reales.

| ID | Requisito | Prioridad |
|---|---|---|
| RF-72 | **Banco de preguntas (EXAMENES):** cada maestro tiene su propio banco de preguntas, organizado por materia y parcial (RF-78). Admite preguntas abiertas, de opción múltiple y de verdadero o falso, con imágenes en el enunciado y en las opciones; el maestro las crea, edita y borra. Las cerradas llevan su clave de corrección, que se queda en el servidor (RN-13). El Administrador ve todos los bancos, agrega preguntas al banco de un maestro y puede hacer todo lo que el maestro hace con su banco y sus exámenes (RF-73, RF-78 a RF-83, RF-87 y RF-91), también calificar; prepara un examen con el banco de un maestro de la clase, que elige al prepararlo. El banco es del maestro: puede editar o borrar también las preguntas que el Administrador agregó a su banco. **Pendiente por confirmar (PC-01 y PC-06 de DOCS-06):** qué es una materia en la plataforma y si una pregunta de opción múltiple admite varias respuestas correctas | M |
| RF-73 | **Preparar y publicar un examen (EXAMENES):** un maestro de la clase, con su banco, o el Administrador prepara un examen de la clase: su tipo (parcial, final o extraordinario; sin límite de exámenes de cada tipo), cuántas preguntas incluye y cómo se eligen: a mano o con un sorteo sin repeticiones, uno solo para toda la clase. El sorteo se hace al preparar: quien prepara ve las preguntas sorteadas, les pone puntos y puede volver a sortear hasta publicar. Si pide más preguntas de las disponibles, la plataforma dice cuántas faltan. Fija los puntos de cada pregunta para ese examen y el total; no se publica si la suma no coincide. Al publicar, el examen conserva la selección, los enunciados, las opciones, las imágenes, las claves y los puntos de esa versión: editar el banco después no altera un examen publicado, y el alumno lo ve y se le califica sobre la versión publicada. Antes de que empiece la ventana se pueden cambiar la fecha, la hora, la duración y la opción de mostrar el puntaje, o retirar la publicación (vuelve a preparación); las preguntas y los puntos de la versión no se editan. Desde que hay un intento, solo cambia la opción de mostrar el puntaje (y lo que se decida sobre una clave equivocada, PC-07 de DOCS-06). Un examen con intentos solo lo borra el Administrador, con confirmación explícita. Los dos maestros de la clase ven todos sus exámenes, sus intentos y su seguimiento; editar o borrar un examen antes de publicarlo es de su autor y del Administrador. El examen aparece en «Actividades de aprendizaje» (RF-62), sin sección nueva, y en el calendario del alumno y del maestro (RF-20, RF-42); su seguimiento está dentro del examen. Sustituye a "un examen elige preguntas al azar del banco" (DOCS-04) | M |
| RF-74 | **Presentar con la cámara (EXAMENES):** solo se empieza con la cámara activa. Durante el intento, el alumno ve su cámara en una esquina; la imagen se queda en su dispositivo: la plataforma no transmite ni guarda video, audio, fotos ni capturas. "Cámara activa" significa que el navegador recibe una señal de cámara, no que se haya comprobado quién está delante (RN-11). Si al inicio falta el permiso o el dispositivo, el alumno puede reintentar la prueba dentro del horario. Si la cámara se interrumpe durante el intento, se conservan las respuestas, se bloquea su edición, se le muestra cómo reactivarla y se registran la interrupción y la recuperación; el reloj sigue corriendo y, al recuperarse, la edición vuelve solo si el intento sigue abierto. La interrupción de la cámara no consume la advertencia de RF-86. La cámara se libera al terminar el intento. Sustituye a las medidas de DOCS-04, que pasan a RF-74, RF-84 a RF-87 y RN-11. **Pendiente por confirmar (PC-15 de DOCS-06):** qué pasa con un alumno que no tiene cámara | M |
| RF-78 | **Parciales (EXAMENES):** en cada materia, el banco del maestro empieza con un parcial en el ciclo escolar. El botón «Agregar preguntas para el segundo parcial» abre la sección siguiente; su texto cambia para el tercero y así hasta el sexto, que es el último. Un examen parcial usa solo preguntas de su parcial y de su materia; el final y el extraordinario, las de todos los parciales impartidos de esa materia (RF-79). Un parcial impartido es el que el maestro ya abrió en su banco para esa materia; puede dejarlo fuera de un examen con cero preguntas. **Pendiente por confirmar (PC-01 de DOCS-06):** qué son la materia y el ciclo escolar en la plataforma | M |
| RF-79 | **Final y extraordinario (EXAMENES):** el maestro o el Administrador elige las preguntas concretas o cuántas sortear: del banco conjunto de los parciales impartidos o con una cantidad por parcial, que puede ser desigual o cero. Con cantidades por parcial, la plataforma valida que sumen el total pedido y que cada parcial elegido tenga suficientes preguntas; si se sortea, se sortea una sola vez para toda la clase, con esas cantidades (por ejemplo, 3 del primer parcial, 2 del segundo y 0 del tercero: cinco preguntas). El extraordinario lo presentan solo los alumnos que el maestro o el Administrador habilitan uno por uno (RN-13). **Pendiente por confirmar (PC-03 de DOCS-06):** quién presenta el final y cómo cuenta el extraordinario en las calificaciones | M |
| RF-80 | **Orden de las preguntas (EXAMENES):** es una decisión independiente de la selección. Al preparar el examen se elige un orden común, definido en ese momento, o un orden aleatorio por alumno. El orden de cada intento se guarda y sobrevive a recargas y reconexiones; dos alumnos pueden coincidir por azar. La aleatorización acordada es la del orden de las preguntas | M |
| RF-81 | **Horario (EXAMENES):** al crear el examen se fijan la fecha, la hora de inicio y una duración de 40 a 120 minutos, inclusive (39 y 121 se rechazan). El servidor calcula un cierre común para la clase: la hora de inicio más la duración. Antes de entrar, el alumno ve la hora de cierre y el tiempo restante. Solo se empieza dentro de esa ventana, con la cámara activa (RF-74) y tras aceptar el aviso inicial (RF-84). Quien entra tarde dispone del tiempo que queda (en un examen de 12:00 a 12:40, quien inicia a las 12:10 tiene 30 minutos) y, al cierre, nadie más entra. Las pruebas de cámara, la entrada tardía, las recargas y las reconexiones no desplazan el cierre | M |
| RF-82 | **Mostrar el puntaje (EXAMENES):** el panel de creación incluye «Mostrar a cada alumno su puntaje al terminar», desactivada por omisión (como decía RF-73 de DOCS-04). Desactivada, el alumno recibe el acuse de entrega sin puntaje. Activada, ve su puntaje individual cuando el intento esté calificado; si hay respuestas abiertas por revisar, ve el estado pendiente hasta tener la calificación completa. Cada examen tiene su propia opción. La opción controla el puntaje, no la publicación de las claves (PC-09 de DOCS-06). **Pendiente por confirmar (PC-08 de DOCS-06):** si, con la opción desactivada, el puntaje tampoco aparece después en "Calificaciones" del alumno | M |
| RF-83 | **Otro intento y reposición (EXAMENES):** el maestro o el Administrador puede autorizar otro intento a un alumno. Cada intento conserva su entrega y su calificación por separado, y el responsable elige de forma explícita cuál cuenta; el registro de la calificación identifica esa elección. Una reposición posterior al cierre lleva su propio horario, sin extender el examen de los demás. **Pendiente por confirmar (PC-05 de DOCS-06):** qué intento cuenta mientras nadie elige, si la reposición usa las mismas preguntas y cómo se programa su horario | M |
| RF-84 | **Aviso inicial (EXAMENES):** antes de empezar, el alumno lee un aviso que explica las reglas del examen, incluidos el alcance del control de copiar y pegar (RF-85) y lo que cuenta como salida (RF-86), y lo acepta de forma expresa; sin aceptarlo no empieza. El aviso inicial no cuenta como advertencia. **Pendiente por confirmar (PC-14 de DOCS-06):** el aviso de privacidad y el consentimiento para usar la cámara, cuyo texto da el colegio | M |
| RF-85 | **Copiar y pegar (EXAMENES):** dentro de la página del examen se bloquean las acciones habituales de copiar y pegar, incluido el menú contextual (clic derecho). La plataforma no lee ni guarda el contenido del portapapeles. El bloqueo disuade: se salta con herramientas del navegador o del sistema y no impide capturas ni otro dispositivo (RN-11) | M |
| RF-86 | **Salidas de la pantalla del examen (EXAMENES):** cuenta una salida al cambiar de pestaña o minimizar el examen. La plataforma la detecta cuando el navegador informa que la página del examen dejó de estar visible; con esa misma señal el navegador informa también recargar o cerrar la pestaña y, en un teléfono, bloquear la pantalla o recibir una llamada, que no cuentan ni dejan de contar hasta que el colegio responda (PC-10 y PC-11; límites en RN-11). Las señales de un mismo episodio se agrupan: una salida seguida del regreso es un solo evento, aunque el navegador emita varias señales. No consumen la advertencia la pérdida de foco con la página todavía visible (por ejemplo, al atender un permiso), una pérdida de red, una interrupción de la cámara ni el aviso inicial. **Primera salida:** se registra y se avisa (RF-87); al volver, el alumno ve «Se detectó un cambio de pantalla. Esta es tu única advertencia. Si vuelves a salir, se entregarán tus respuestas y se cerrará el examen» y pulsa «Entendido» para continuar. **Segunda salida:** el intento se cierra automáticamente y entrega lo respondido, aunque sean cero respuestas, sin esperar el regreso ni otra confirmación; se registra el motivo, se avisa y se califica lo entregado. **Pendiente por confirmar (PC-10 y PC-11 de DOCS-06):** si recargar o cerrar la pestaña cuenta como salida, y qué pasa al bloquear el teléfono o al recibir una llamada | M |
| RF-87 | **Estado, eventos y avisos del intento (EXAMENES):** los maestros de la clase y el Administrador reciben el estado y los eventos de cada intento. Se avisa del inicio con la cámara activa, de la primera salida y del cierre por la segunda salida, con el alumno, la clase, el examen, la hora y el tipo de evento. Si la red falló, el evento distingue la hora observada en el dispositivo y la hora en que lo recibió el servidor. Los reintentos no duplican avisos. Mientras no exista NOTIFICACIONES, el maestro y el Administrador ven el estado y los eventos en el seguimiento del examen, que es el único canal: ningún aviso le llega a nadie hasta NOTIFICACIONES, y los eventos de antes no se convertirán en avisos. Al cerrar el examen, el seguimiento muestra arriba un resumen: cuántos entregaron, quiénes no presentaron y, destacados, a quiénes se les cerró por la segunda salida. Con NOTIFICACIONES, y cuando el Administrador lo encienda (nace apagado, RF-56), llega además un solo correo por examen a los maestros de la clase al vencer el tiempo (§4.5). **Pendiente por confirmar (PC-13 de DOCS-06):** el canal y los destinatarios de los avisos de administración, y qué fallas técnicas solo quedan en el historial | M |
| RF-88 | **Guardado automático (EXAMENES):** las opciones elegidas y el texto de las respuestas abiertas se guardan solos mientras el alumno escribe. La pantalla distingue «Guardado» (confirmado por el servidor) de «Pendiente de enviar» (solo en ese navegador). Los cambios pendientes se conservan por intento y por alumno, solo hasta que el servidor los confirma, se cierra el intento o el alumno cierra sesión (antes de cerrar sesión con cambios pendientes, se le avisa), y una solicitud atrasada nunca sobrescribe una respuesta más reciente | M |
| RF-89 | **Sin conexión (EXAMENES):** perder internet y reconectarse no consume la advertencia ni reinicia el tiempo: dentro del plazo, el alumno vuelve al mismo intento, con sus respuestas y su orden (en un examen de 10:00 a 10:40, si la red falla y vuelve a las 10:25, sigue con 15 minutos y se sincroniza lo pendiente que el servidor reciba dentro del plazo). Si el intento sigue abierto y la cámara funciona, el alumno puede seguir escribiendo sin internet en el mismo navegador. Si intenta entregar sin red, la pantalla dice que la entrega está pendiente de confirmación y la plataforma la reintenta dentro del plazo; solo la confirma con el acuse del servidor. Sin conexión, la pantalla le dice que al vencer el plazo el intento se cierra con lo que el servidor haya recibido. Recuperar un borrador local depende de usar el mismo navegador y de que su almacenamiento siga disponible; las respuestas confirmadas están en el servidor. Ante una segunda salida sin internet, la edición se bloquea de inmediato y se conservan el evento y las respuestas de ese instante: si hay conexión antes del cierre, se sincronizan la entrega y el aviso; si el servidor ya cerró por tiempo, conserva lo recibido dentro del plazo y registra aparte la salida comunicada tarde | M |
| RF-90 | **Cierre y entrega definitiva (EXAMENES):** al vencer el plazo, el intento se cierra con lo recibido aunque el alumno esté desconectado, tenga la cámara apagada, nunca regrese o tenga el navegador cerrado. La entrega manual, el vencimiento y la segunda salida dan lugar a una sola entrega definitiva: repetir una solicitud, pulsar dos veces o recibir tarde una respuesta de red conserva el resultado, y una entrega al mismo tiempo que el vencimiento tiene un único cierre, con las respuestas confirmadas y el motivo coherentes al volver a consultar. Cerrado el intento, el servidor rechaza toda modificación. Si el alumno vuelve después del vencimiento, ve el estado final y cuántas respuestas se recibieron; el intento no se reabre y un borrador que llegue después del plazo no se incorpora como entregado: la pantalla distingue ese borrador de lo entregado | M |
| RF-91 | **Calificar un examen (EXAMENES):** las preguntas cerradas se califican con su clave; las abiertas las revisa a mano un maestro de la clase o el Administrador y admiten crédito parcial. Cuando corresponda, el intento muestra «Pendiente de revisión» hasta que se califiquen las abiertas. La razón del cierre (entrega manual, vencimiento o segunda salida) se muestra aparte de la calificación. **Pendiente por confirmar (PC-02 a PC-07 y PC-09 de DOCS-06):** cómo cuenta el examen en las calificaciones de la clase, el final y el extraordinario, el alumno que no presenta, qué intento cuenta mientras nadie elige, varias respuestas correctas y su crédito parcial, corregir una clave equivocada y si el alumno revisa sus errores y las claves | M |

## 5. Reglas de negocio

### RN-01 Estado de pago
- Dos valores: **"Deudor"** y **"Al corriente"**. Todo alumno nuevo nace "Al corriente".
- Es un dato **informativo y manual**: solo el Administrador lo cambia, cuando la institución le confirma quién debe. No hay verificación bancaria ni automática.
- Se registra la fecha del último cambio.
- Por sí solo **no bloquea nada**.

### RN-02 Visibilidad del estado de pago
Solo pueden verlo:
- el propio alumno (únicamente el suyo),
- el Maestro (de los alumnos de sus clases),
- el Administrador (de todos).

Ningún alumno puede ver el estado de otro. **La restricción se aplica en el backend**; ocultarlo en la interfaz no es suficiente.

### RN-03 Restricción de acceso
- Función **independiente** del estado de pago: ser "Deudor" no restringe automáticamente, y se puede restringir por otros motivos.
- Solo el Administrador la activa o desactiva. Aplica a estudiantes.
- El alumno restringido **puede iniciar sesión**, pero solo ve una pantalla: "Tu acceso está restringido. Acude a administración", el motivo (si lo hay) y su estado de pago. Todo lo demás queda bloqueado, incluidas clases en vivo y grabaciones.
- El efecto es inmediato. Es reversible y no borra datos.
- El bloqueo se aplica en el backend.

### RN-04 Alta manual de alumnos
- Búsqueda por nombre completo, tolerante a mayúsculas y acentos, por cualquier parte del nombre.
- Solo aparecen alumnos con cuenta registrada.
- Maestro: solo en las clases que imparte. Administrador: en cualquier clase. Los dos también dan de baja. El código de invitación se conserva como otra vía de inscripción (RF-11).
- En el buscador del Maestro, cada alumno aparece con su nombre y su correo enmascarado (hasta los 2 primeros caracteres antes de la `@`, nunca todos, `***` y el dominio). El correo completo solo se ve en la lista de alumnos de su clase, una vez inscrito. El buscador nunca muestra el estado de pago.
- Cada alta manual y cada baja de un alumno quedan registradas, en el orden en que ocurrieron (clase, alumno, quién lo hizo, sea maestro o Administrador, tipo y fecha). El Administrador las consulta (ADMIN).

### RN-05 Calificaciones
- La calificación de una tarea con rúbrica es la suma de los puntos por criterio, escalada a los puntos de la tarea.
- La calificación general de la clase se calcula por categorías ponderadas. Las categorías sin tareas calificadas no cuentan y su peso se redistribuye proporcionalmente.
- Las tareas sin calificar no afectan el promedio.
- Una clase sin categorías califica por puntos. Con categorías, toda tarea nueva o editada lleva una; una tarea sin categoría no cuenta en la calificación general hasta asignarle una (TAREAS-01).
- Dentro de una categoría, por puntos. Una tarea con entregas calificadas no cambia sus puntos ni su rúbrica. Se puede calificar a quien no entregó solo con la entrega cerrada: la fecha límite vencida en una tarea que no acepta entregas con retraso (CALIFICACIONES-01).
- "Alumno en riesgo": promedio general menor a 70 % **o** 3 o más tareas vencidas sin entregar. (Umbrales iniciales, ajustables en configuración; constantes hasta que exista la configuración, RF-56. Una tarea calificada sin entrega no cuenta como vencida sin entregar; CALIFICACIONES-01.)
- Desde FORO-01, el foro es una actividad calificable más: su calificación cuenta en su categoría como la de una tarea, y un foro vencido sin participación principal cuenta entre las actividades vencidas sin entregar (RN-08; DOCS-04). Calificar a quien no participó en un foro sigue la misma regla de cierre que la participación (FORO-01).

### RN-06 Propiedad
- Las clases las crea el Administrador, que les asigna de **uno a dos maestros** y puede agregarlos, quitarlos o reasignarlos en cualquier momento. Una clase nunca queda sin maestro.
- Un maestro solo puede ver y modificar las clases que imparte y lo que cuelga de ellas. No crea clases ni edita su nombre o descripción.
- Un alumno solo accede a las clases en las que está inscrito.
- El Administrador alcanza cualquier clase: la gestiona, inscribe alumnos y entra a su muro.
- Decisión del 2026-10-02 (CLASES-02); antes cada clase tenía un solo maestro, que la creaba.
- Una clase archivada sale de las listas de sus maestros y alumnos (inicio y barra lateral). El Administrador la ve en la lista de clases archivadas y la restaura, y el alumno conserva la lectura de sus calificaciones de esa clase en "Clases anteriores" (RF-69, RN-10). La clase archivada es de solo lectura para todos, y el maestro también consulta sus clases archivadas en solo lectura, incluidas sus calificaciones (P-08 de DOCS-04, decisión del humano, 2026-10-26). Duplicar una clase no copia sus maestros: como una clase nunca queda sin maestro, el Administrador elige de uno a dos al duplicar (DE-03 de DOCS-04, decisión del humano, 2026-10-26; ADMIN-01).
- **Cómo se lee "una clase nunca queda sin maestro" desde ADMIN-01** (P-01 a′, decisión del humano, 2026-11-04): la clase siempre tiene de uno a dos maestros asignados, aunque alguno pueda estar dado de baja. Una clase activa puede quedar solo con maestros dados de baja por dos vías, las dos aceptadas por el humano: restaurar una clase archivada cuyos maestros están todos dados de baja (N-14, 2026-11-04) y quitar al único maestro activo de una clase que tiene otro dado de baja (OA-01e-r1-1, "Aceptarla y anotarla", 2026-11-09). Son las únicas formas en que una clase activa queda sin un maestro que pueda entrar, y se resuelven asignándole uno activo, porque la clase ya es activa.

### RN-07 Autoría
Regla general para todo lo que se publica en una clase: publicaciones y comentarios del muro hoy, y tareas en TAREAS.
- Cada autor borra solo lo suyo. El maestro también borra los comentarios de los alumnos en las clases que imparte; nunca lo que publicó otro maestro de la clase (CLASES-02).
- Borrar una publicación borra también su hilo de comentarios, de quien sea (CLASES-02).
- Un maestro **nunca** borra ni edita lo que publicó el Administrador.
- En las tareas, un maestro de la clase edita y borra también las de un maestro que ya no da la clase (TAREAS-01).
- Un maestro no borra una tarea que ya tiene entregas (entregadas o calificadas): el sistema le dice cuántas tiene y que lo pida a administración. El Administrador sí la borra, con una confirmación explícita; ese borrado se lleva las entregas, sus archivos y los comentarios privados, y no se puede deshacer (ENTREGAS-01).
- El Administrador puede borrar cualquier publicación o comentario de cualquier clase.
- Lo que publica el Administrador se firma "Administración", con un distintivo visible y sin nombre de persona.
- Desde CLASES-03 (DOCS-04): en "Recursos del docente", cada maestro edita y borra lo suyo, nunca lo del otro maestro; el Administrador borra cualquiera. En "Recursos de aprendizaje", solo el Administrador sube, edita, borra y mueve de tema; el maestro no hace nada de eso. En "Dudas", los maestros de la clase y el Administrador marcan "resuelta" y borran las dudas y respuestas de los alumnos; entre maestros rige la regla general (un maestro no borra lo del otro), y cada alumno borra lo suyo (P-07, decisión del humano, 2026-10-26). En un foro, el planteamiento sigue la regla de las tareas; nadie edita las participaciones ni las réplicas y el alumno no borra lo suyo; el Administrador borra cualquiera (una principal, con sus réplicas): si la entrega ya estaba calificada, se conserva, y si no, el alumno vuelve a "sin participar" (FORO-01).
- La regla se aplica en el backend.

### RN-08 Actividades (DOCS-04)
- Una **actividad** es lo que se asigna y se califica en una clase: la tarea, el foro (FORO-01) y, por confirmar, el examen: si cuenta en las calificaciones de la clase como las demás actividades lo responde el colegio y lo decide el humano (PC-02 de DOCS-06; RN-14). "Actividades de aprendizaje" es la sección que las reúne (RF-62).
- Donde RN-05 y los RF-10, RF-17, RF-20, RF-30, RF-37 y RF-42 dicen "tarea" en el sentido de lo que se califica, vence o cuenta en el riesgo, la regla vale para toda actividad calificable desde que ese tipo exista. Donde se habla de entregar archivos o enlaces (RF-13, RF-14, RF-24, RF-34, RF-44), es la tarea.
- **Foro:** se crea igual que una tarea (fecha límite, puntos, rúbrica opcional, tardías sí o no, categoría y tema). "La entrega es participar": el alumno entregó cuando publicó su participación principal; si la publica después de la fecha límite en un foro que acepta tardías, es "con retraso", y si no las acepta, la participación se cierra en la fecha límite, con las reglas de RF-15 y RF-44. Se califica por alumno y pondera en su categoría (RF-68, RN-05). La regla de participación tardía tiene un valor por omisión mientras el cliente decide (RF-67; DH-02 de FORO-01).

### RN-09 Recursos y dudas (DOCS-04)
- Los recursos son los materiales de la clase, en dos bloques (RF-63): "Recursos de aprendizaje", del Administrador, y "Recursos del docente", de cada maestro. El bloque de un recurso es el de su autor al publicarlo; los materiales anteriores a CLASES-03 se reparten por el rol de su autor.
- "Dudas" es pública dentro de la clase (todos los inscritos, sus maestros y el Administrador la leen) y no se califica. No sustituye al hilo privado de una tarea (RF-16).
- Lo que un alumno restringido no ve (RN-03) incluye recursos, dudas y foros.

### RN-10 Clases archivadas, borradas y duplicadas (DOCS-04; ADMIN-01)
- Solo el Administrador archiva, restaura, borra y duplica clases.
- Archivar no borra nada y es reversible. La clase archivada no aparece en el inicio ni en la barra lateral de sus maestros y alumnos; el alumno ve sus calificaciones de esa clase en "Clases anteriores". Es de solo lectura para todos: el maestro consulta sus clases archivadas sin escribir, el Administrador la lee completa y la restaura, el código de invitación no sirve y sus recordatorios no avisan (RF-69; P-08, decisión del humano, 2026-10-26).
- Solo se borra definitivamente una clase archivada, con una confirmación que dice cuántos alumnos, actividades, entregas, calificaciones y archivos se pierden. El borrado no se puede deshacer.
- Duplicar copia solo el nombre, la descripción, los recursos de aprendizaje, las secciones de la clase (los temas, con nombre y orden) y sus categorías ponderadas (son estructura, no datos de alumnos). **No** copia maestros, alumnos, avisos, actividades, recursos del docente ni calificaciones, sin importar quién los publicó. El Administrador elige de uno a dos maestros al duplicar; el nombre es el mismo, editable; y se puede duplicar una clase archivada, cuya copia nace activa (RF-71; P-10 y DE-03, decisiones del humano, 2026-10-26).
- Desde ADMIN-01, la copia tiene sus propios archivos, que se copian en segundo plano. Mientras se copian, descargar uno de ellos avisa "Este archivo todavía se está copiando. Inténtalo en unos minutos.", y ni la clase original ni la copia se borran hasta que terminen. Si alguien quita un archivo que todavía se copia (al borrar su publicación o al editar el recurso), se descarta igual, sin error (M-02).
- La regla se aplica en el backend.

### RN-11 Exámenes: medidas y sus límites (DOCS-04; DOCS-06)
- Las medidas (cámara, salidas de la pantalla del examen y copiar y pegar) actúan sobre lo que el navegador del alumno informa. Disuaden y registran, y la segunda salida cierra el intento (RF-86); no impiden capturas de pantalla, otro dispositivo u otra persona, ni que alguien con conocimientos técnicos altere lo que la página informa.
- La cámara solo se usa en el navegador del alumno: la plataforma no transmite ni guarda video, audio, fotos ni capturas. "Cámara activa" es que el navegador recibe una señal de cámara: no identifica a la persona ni distingue una cámara tapada o una cámara virtual.
- Cuenta una salida al cambiar de pestaña o minimizar el examen (RF-86). La plataforma la detecta cuando el navegador informa que la página del examen dejó de estar visible. Con esa misma señal el navegador informa también recargar o cerrar la pestaña y, en un teléfono, bloquear la pantalla, pasar a otra aplicación o recibir una llamada: si esos casos cuentan como salida está **pendiente por confirmar (PC-10 y PC-11 de DOCS-06)**. No se detecta otra ventana que quede encima mientras el navegador siga dando la página por visible, un segundo monitor ni otro dispositivo; no todos los navegadores tratan igual una ventana tapada por completo. En un teléfono, el aviso de una salida puede no llegar al servidor hasta que el alumno vuelve a la página; si no vuelve, el intento se cierra por tiempo con lo recibido.
- La plataforma no lee el portapapeles.
- La cámara solo funciona en una conexión segura (HTTPS, o la dirección local en desarrollo).
- No se usa ningún servicio externo de supervisión.
- La regla se aplica en el navegador; lo que decide el servidor está en RN-13.

### RN-12 Clases en vivo, grabaciones y clases vinculadas (DOCS-05; ENVIVO)
- La plataforma crea las salas y da a cada persona su entrada a la clase en vivo, con su nombre y su rol; el asistente no escribe su nombre. El alumno restringido no entra ni ve grabaciones (RN-03).
- Una grabación es un solo archivo, copiado a nuestro almacenamiento y ligado a su clase; las clases vinculadas la muestran por referencia (RF-76, RF-77).
- Nada se borra automáticamente. Solo el Administrador borra una grabación.
- Objetivo del cliente (2026-11-11): que archivar o borrar definitivamente una clase no deje a la otra clase del vínculo sin lo que ya recibió. Cómo se cumple lo fija el plan de ENVIVO. Borrar o editar un recurso compartido en la clase de origen no alcanza a la copia de la vinculada, y borrar o archivar la clase de origen tampoco (ENVIVO-01, PB-2 (a)).
- Una clase archivada es de solo lectura (RN-10): no abre clases en vivo.
- La regla se aplica en el backend.

### RN-13 Exámenes: el intento (DOCS-06)
- El servidor manda: calcula el cierre común (RF-81), decide si se puede entrar, guarda las respuestas, cierra el intento al vencer aunque el navegador esté cerrado y rechaza toda modificación después del cierre. Cada intento tiene una sola entrega definitiva (RF-90).
- Solo presenta un examen el alumno inscrito en la clase; el extraordinario y una reposición, además, solo el alumno habilitado de forma individual. El servidor lo verifica en cada petición, también ante otro alumno que intente abrirlo. El alumno con acceso restringido no presenta exámenes (RN-03).
- Las claves de corrección se quedan en el servidor: nunca viajan al navegador durante el intento.
- Un examen publicado conserva su versión: editar el banco no lo altera (RF-73).
- Los plazos se miden con la hora del servidor; la hora observada en el dispositivo se guarda como dato, sin garantía.
- Cuántas sesiones pueden editar un mismo intento: **pendiente por confirmar (PC-12 de DOCS-06)**.
- Un examen es de su clase: las clases vinculadas no lo comparten (RF-76).
- Restringir el acceso o dar de baja de la clase no cierra un intento en curso: sigue en el servidor y se cierra a su hora con lo recibido, sin contar como salida, y el seguimiento lo muestra. Un alumno inscrito después de publicar presenta si entra dentro de la ventana. No se archiva una clase con un examen en curso.
- La regla se aplica en el backend.

### RN-14 Exámenes en las calificaciones (DOCS-06)
- Se califica lo entregado, también un intento con cero respuestas (RF-86, RF-90). Las cerradas, con su clave; las abiertas, a mano y con crédito parcial (RF-91).
- Con otro intento, cada uno conserva su entrega y su calificación, y cuenta el que el responsable elija de forma explícita (RF-83).
- **Pendiente por confirmar con el colegio (PC-02 a PC-09 de DOCS-06):** si el examen cuenta en la calificación general de la clase y cómo; quién presenta el final y cómo cuenta el extraordinario; el alumno que no presenta; qué intento cuenta mientras nadie elige; varias respuestas correctas; corregir una clave; si el puntaje oculto aparece en "Calificaciones"; y si el alumno revisa sus errores y las claves. Ninguna de estas reglas se programa antes de que el colegio la responda y el humano la decida (decisión del humano, 2026-12-10).
- La regla se aplica en el backend.

## 6. Vistas

**Compartidas (3):** Login con panel de anuncios · Registro de estudiante · Panel de notificaciones.
Estado especial: pantalla de acceso restringido.

**Estudiante (10):** Dashboard · Clase (muro) · Detalle de tarea · Mis calificaciones · Modal de cálculo de calificación · Compañeros y maestros · Calendario · Estado de pago · Clase en vivo · Grabaciones.

**Maestro (9):** Dashboard · Clase (muro con publicar) · Crear tarea o material · Calificar entrega · Gradebook · Buscador y alta manual · Alumnos de la clase · Clase en vivo (anfitrión) · Calendario.

**Administrador (6):** Dashboard institucional · Gestión de usuarios · Gestión de clases (lista, crear, maestros, alumnos y muro de cualquier clase) · Analytics · Gestión de estado de pago · Configuración general.

Total: 25 vistas de rol + 3 compartidas ("Crear/editar clase" del Maestro pasó al Administrador el 2026-10-02).

**Desde DOCS-04 (2026-10-26).** Las listas de arriba quedan como estaban; lo que cambia o se suma:
- **Secciones de la clase, en los tres roles (CLASES-03):** Avisos (antes "Clase (muro)") · Actividades de aprendizaje · Foro · Recursos · Dudas · Personas (antes "Compañeros y maestros" del estudiante, "Alumnos de la clase" del maestro y "Alumnos" y "Maestros" del Administrador; RF-60, P-01) · Calificaciones ("Mis calificaciones" del estudiante; "Gradebook" del maestro, que suma "Exportar a Excel", RF-65).
- **Estudiante:** suma "Detalle de un foro" con su participación (FORO-01) y "Clases anteriores" (ADMIN-01).
- **Maestro:** "Crear tarea o material" pasa a "Crear tarea, foro o recurso"; "Calificar entrega" incluye calificar la participación de un alumno en un foro (FORO-01).
- **Administrador:** "Gestión de clases" suma la lista de clases archivadas (restaurar, borrar definitivamente) y duplicar (ADMIN-01).

**Desde FORO-01 (hecho, 2026-11-17).** Lo que quedó en cada rol:
- **Estudiante:** «Foro», la lista de foros de la clase; y el detalle de un foro, con las participaciones de la clase, sus réplicas y «Tu participación» (su estado, su calificación y "Comentarios de tu maestro").
- **Maestro:** «Foro» y el detalle de un foro (crear, editar, borrar y replicar); el foro en «Actividades de aprendizaje»; «Participantes», con los alumnos, su estado y «Ver participación»; y la participación de un alumno, con lo que escribió, el panel de calificación y los comentarios de la devolución.
- **Administrador:** lo mismo que el maestro dentro de «Gestión de clases», salvo replicar y calificar; además borra participaciones y réplicas.

**Desde ADMIN-01 (hecho, 2026-11-10).** Lo que quedó en cada rol:
- **Administrador:** "Dashboard institucional" en `/admin`, con las cifras de alumnos y maestros con cuenta activa y de clases activas, y los accesos a cada sección (RF-50). "Gestión de usuarios" en `/admin/usuarios`: tabla con buscador y filtro por rol, alta de alumno y la ficha de una cuenta (RF-51, RF-55, RF-57, RF-58). "Gestión de estado de pago" en `/admin/estado-pago`, con la columna de acceso, el cambio desde la fila y por lote (RF-54, RF-55). "Movimientos de inscripción" en `/admin/movimientos` (RN-04). "Gestión de clases" con las clases activas y archivadas y duplicar (RF-69 a RF-71). "Analytics" (RF-53) y "Configuración general" (RF-56) no se construyeron: van a ADMIN-02 y NOTIFICACIONES (P-02 a).
- **Estudiante:** "Clases anteriores", la lista de sus clases archivadas y, de cada una, "Mis calificaciones" sin las demás secciones (RF-69).
- **Maestro:** "Clases archivadas", la lista de sus clases archivadas, que abre cada una en su vista de siempre, de solo lectura (RF-69).
- Total previsto: 35 vistas de rol (estudiante 16, maestro 13 y administrador 6, que ve las secciones de la clase dentro de "Gestión de clases"; cada sección cuenta como una vista) + 3 compartidas. Las vistas de examen (DOCS-06) las fija y las cuenta el plan de EXAMENES.
- **Desde DOCS-05 (2026-11-12).** "Clase en vivo (anfitrión)" del maestro pasa a ser la antesala desde la que programa la clase (RF-40) y entra al aula de BigBlueButton; "Clase en vivo" del estudiante, la antesala desde la que entra. El aula, con su video, pantalla compartida y chat, es la de BigBlueButton. La lista de grabaciones sigue donde ya está ("Grabaciones" del estudiante); dónde la ve el maestro lo fija ENVIVO. El Administrador suma sus salas (RF-75). Estas vistas se cuentan cuando el plan de ENVIVO las fije.

**Desde ENVIVO-01 (primera parte, sin grabaciones; hecha, 2026-11-25).** Lo que quedó en cada rol:
- **Estudiante:** «Clases en vivo» de cada clase, con las próximas y las anteriores y «Entrar» (RF-41), y «Próximas clases en vivo» en su inicio. El aula es la de BigBlueButton, en una pestaña nueva.
- **Maestro:** «Clases en vivo» de cada clase, donde programa, edita, cancela e inicia (RF-40, la antigua "Clase en vivo (anfitrión)"), y «Próximas clases en vivo» en su inicio.
- **Administrador:** «Clases en vivo» de cualquier clase dentro de «Gestión de clases», como el maestro, y «En vivo» con sus salas (RF-75): la lista, «Nueva sala» y «Editar sala».
- Las grabaciones (la vista "Grabaciones" del estudiante y su lugar para el maestro) y las clases vinculadas (RF-76 y RF-77) llegan con la segunda parte, y con ella se cuentan las vistas.

## 7. Experiencia y marca

- **Personalidad:** calmada, confiable y cercana, con un toque técnico y moderno. Seriedad educativa sin frialdad corporativa.
- **Referencias de estilo:** Notion (editorial, cálido, tipografía fuerte), Arc Browser (personalidad propia), Linear (orden y jerarquía).
- **Google Classroom es referencia solo de arquitectura de información**, nunca de estilo: prohibido imitar sus colores, logo, tipografía o iconografía.
- **Evitar:** estética genérica de IA/startup/SaaS, degradados morado-azul, maquetas de dashboards flotantes como ilustración, manchas brillantes decorativas, rejillas genéricas de características, texto corporativo vago y palabras como "potencia", "desbloquea", "optimiza", "sin fricciones". El vidrio translúcido solo se usa con las reglas de legibilidad, movimiento y alcance de `docs/DESIGN.md` (dirección D3).
- **Densidad por rol:** Administrador denso y tabular; Estudiante ligero y orientado a tareas; Maestro intermedio.
- **Patrones a conservar:** tarjetas de "Mis clases" en el inicio de cada rol y la lista de clases del usuario en la barra lateral, con las primeras visibles y desplazamiento para el resto (decisión del 2026-10-02 para CLASES-02; sustituye a P-01 de CLASES-01, que la dejó compacta, y resuelve R-01 de DESIGN-01; `docs/DESIGN.md` §7.4 se actualiza en ese encargo); bloque de próximas entregas sobre las tarjetas; detalle de tarea a dos columnas (contenido y rúbrica a la izquierda, "tu trabajo" y comentarios privados a la derecha); roster con profesores separados de alumnos.
- **CTAs en estados vacíos:** "Crea la primera clase" (Administrador) y "Únete con tu código de clase" (Estudiante). El Maestro sin clases no tiene acción: el estado vacío le dice que el Administrador asigna las clases (CLASES-02).
- Biblioteca de componentes consistente (botones, tarjetas, barra de navegación, tablas) en todas las vistas, construida sobre shadcn/ui **reestilizado** con tokens propios; nunca con su aspecto por defecto.
- Solo modo claro durante el piloto.
- Responsive, rápido y con texto humano y específico.

## 8. Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-01 | Soportar 2,000 usuarios simultáneos sin errores ni degradación perceptible (excepto clases en vivo, ver RNF-06) |
| RNF-02 | Las acciones del usuario responden en menos de 1 s en condiciones normales; publicar una tarea no espera al envío de notificaciones |
| RNF-03 | Toda autorización (rol, propiedad, inscripción, estado de pago, restricción) se valida en el backend |
| RNF-04 | Los archivos de los usuarios son privados; solo se accede con enlaces temporales |
| RNF-05 | Responsive desde 360 px de ancho; navegadores modernos (Chrome, Edge, Firefox, Safari) |
| RNF-06 | Clases en vivo: la capacidad depende del plan contratado con el proveedor alojado de BigBlueButton, que se elige por el pico de personas conectadas a la vez (en algunos proveedores, también por las salas a la vez). Hay cupos configurables y, al alcanzarlos, el sistema lo informa en lugar de fallar. El cupo por sala y lo que ve el alumno con la sala llena los decide el plan de ENVIVO (**pendiente por confirmar**, pregunta 20) |
| RNF-07 | Fechas y horas se muestran en la zona horaria del usuario |
| RNF-08 | Accesibilidad básica: contraste AA, navegación por teclado, etiquetas en formularios |
| RNF-09 | Ningún evento de notificación se pierde en silencio: los fallos quedan registrados y generan alerta |
| RNF-10 | **Independencia tecnológica:** sin AWS. Proveedores aprobados: DigitalOcean (servidor), Cloudflare (DNS, frontend y archivos), Resend (correo) y, para las clases en vivo, un proveedor alojado de BigBlueButton que el humano aprueba por escrito al contratarlo, también para el plan gratuito de desarrollo (DOCS-05). Todos deben poder sustituirse cambiando configuración (el de video, con la URL y el secreto de su API), y el núcleo debe poder mudarse a un servidor del colegio restaurando un respaldo |
| RNF-11 | Respaldo diario y cifrado de la base de datos fuera del servidor, con restauración probada antes de abrir a alumnos y después cada trimestre |
| RNF-13 | **Costo acorde a la fase experimental:** un servidor pequeño de costo fijo, pago por uso en archivos y, para el video, un plan mensual por capacidad simultánea que se sube o se baja entre periodos sin cambiar código (DOCS-05). El servidor se redimensiona cuando el uso real lo pida, sin cambiar la arquitectura |
| RNF-12 | Las contraseñas se almacenan únicamente como hash robusto; límite de intentos de inicio de sesión |

## 9. Hitos

| Hito | Contenido |
|---|---|
| **1. Fundación y núcleo educativo** | Login con panel de anuncios, registro, roles y autorización, clases, código de invitación, alta manual de alumnos, muro, materiales, tareas con rúbrica, entregas, calificación, categorías ponderadas, mis calificaciones, estado de pago, restricción de acceso, gestión de usuarios. Desde DOCS-04: las siete secciones de la clase (avisos, actividades de aprendizaje, foro, recursos y dudas; RF-60 a RF-64), exportar calificaciones a Excel (RF-65), el foro como actividad (RF-66 a RF-68) y archivar, borrar y duplicar clases (RF-69 a RF-71) |
| **2. Clases en vivo** | Programar e iniciar clase, sala con video/pantalla/chat, grabación, lista de grabaciones, aviso de clase por comenzar. Desde DOCS-05, con BigBlueButton: salas del Administrador (RF-75) y clases vinculadas con sus grabaciones (RF-76, RF-77) |
| **3. Integraciones y analytics** | Notificaciones, recordatorio de 24 h, aviso de clase por comenzar, calendarios, gradebook con alumnos en riesgo, dashboard y analytics del administrador, configuración general. Desde DOCS-06, exámenes en línea con banco de preguntas por materia y parcial, cámara en el dispositivo y registro de salidas (EXAMENES; RF-72 a RF-74 y RF-78 a RF-91), con preguntas abiertas al colegio (pregunta 16) |

El orden en que se construyen los encargos no sigue los hitos: vive en `docs/ESTADO.md`, sección 2b (hoja de ruta de DOCS-04, 2026-10-26).

Pendiente: actualizar el backlog de Jira con alta manual de alumnos, notificaciones in-app, cuenta única de administrador, restricción de acceso, rúbricas del maestro y panel de anuncios del login; y **retirar** la verificación por código.

## 10. Criterios de éxito del piloto

- Un estudiante nuevo se registra, se une a una clase y entrega su primera tarea en menos de 5 minutos.
- Un maestro califica una entrega con rúbrica en menos de 2 minutos.
- El administrador actualiza el estado de pago de 50 alumnos en menos de 5 minutos.
- Cero incidentes de un alumno viendo el estado de pago de otro.
- Una clase en vivo de 30 personas se imparte y se graba completa sin cortes atribuibles a la plataforma.

## 11. Supuestos y preguntas abiertas

**Requisitos previos a cargo del colegio**
- Un **dominio** registrado a nombre del colegio, con su propio correo y tarjeta. Sin dominio no hay HTTPS, ni sesión entre frontend y API, ni correo. En su DNS se agregan los registros SPF, DKIM y DMARC que pide el servicio de correo. No hace falta que el colegio tenga buzones institucionales.
- Una **tarjeta** para las cuentas de DigitalOcean y Cloudflare, abiertas a nombre del colegio.
- Una **persona responsable** de la cuenta de Administrador.

**Supuestos tomados**
- Los maestros los da de alta el Administrador (al no haber verificación de correo, un registro público de maestros sería un riesgo).
- La restricción de acceso aplica solo a estudiantes.
- Si restringen a un alumno que ya está dentro de una clase en vivo, permanece hasta que la sesión termine.
- Umbrales de "alumno en riesgo" de RN-05: promedio menor a 70 % o 3 o más tareas vencidas sin entregar, como constantes hasta que exista la configuración (RF-56) (CALIFICACIONES-01).
- DOCS-04: "grupo" y "clase" son lo mismo; "Recursos" es el nombre en la interfaz de lo que hoy es un material; con "Avisos: solo anuncios", las tareas y los materiales dejan de salir en esa sección; los alumnos ven los dos bloques de "Recursos" (estos dos últimos, confirmados por el humano el 2026-10-26: P-04 y P-03, pregunta 11).

**Preguntas abiertas**
1. Identidad visual de CMEP Campus Digital: logo, colores institucionales y dirección creativa (define los tokens del sistema de diseño en `docs/DESIGN.md`). La dirección creativa ya se eligió: dirección D3, "Vidrio líquido con fondo flotante" (2026-09-27), que reemplazó a la dirección C (2026-09-26). Siguen abiertos el logo y los colores institucionales.
2. ¿Se necesitará restringir también a maestros?
3. ¿Habrá más de un profesor por clase (co-docencia)? **Resuelta el 2026-10-02:** de uno a dos maestros por clase, asignados por el Administrador (RN-06; CLASES-02).
4. Tamaño máximo de archivo por entrega. Resuelta (ENTREGAS-01): 25 MB por archivo, hasta 5 archivos y 5 enlaces por entrega; para video, enlace.
5. Quién opera el servidor después de la entrega: respaldos, actualizaciones y a quién le llegan las alertas.
6. Quién en administración tendrá la cuenta de Administrador.
7. Cuántas personas hay conectadas a la vez en la hora más cargada: determina el plan del proveedor alojado de BigBlueButton (`docs/trabajo/ENVIVO-investigacion-bigbluebutton.md`, §5). **Pendiente del colegio** (DOCS-05).
8. Qué avisos por correo quiere encender el colegio, y cuándo.
9. Política de retención de grabaciones. **Resuelta el 2026-11-11 (decisión del humano):** no hay plazo; se conservan hasta que el Administrador las borre (RF-77).

**Preguntas abiertas de DOCS-04 (2026-10-26).** Detalle y recomendación en `docs/trabajo/DOCS-04-nuevos-requisitos/plan.md` (P-01 a P-13). El humano cerró el 2026-10-26 las preguntas 10 a 15 y 17 (P-01 a P-13, más DE-03 y R-01); la 16 (exámenes) la resolvió en parte DOCS-06 (abajo), y sigue abierto, de la 11, el bloque de grabaciones (ENVIVO).

10. ¿"Personas" reúne el roster del maestro y los alumnos y maestros del Administrador, para que los tres roles tengan siete secciones? ¿"Foro" aparece desde CLASES-03 o con FORO-01? (RF-60) **Resuelta el 2026-10-26 (decisión del humano):** "Personas" en los tres roles (P-01); "Foro" llega con FORO-01, en tercera posición, y CLASES-03 no la muestra vacía (P-02).
11. ¿Los alumnos ven "Recursos del docente"? ¿Las tareas y los materiales salen de "Avisos"? ¿Los temas organizan también los recursos? ¿Los recursos conservan los comentarios? ¿Cuándo se define el bloque de grabaciones? (RF-61 a RF-63) **Resuelta el 2026-10-26 (decisión del humano), salvo las grabaciones:** los alumnos ven los dos bloques (P-03); tareas y materiales salen de "Avisos" (P-04); los temas organizan también los recursos y en "Recursos de aprendizaje" solo el Administrador mueve de tema (P-05); los recursos conservan los comentarios (P-06). El bloque de grabaciones se define al planear ENVIVO (**pendiente por confirmar**).
12. "Dudas": ¿escribe el Administrador?, ¿cada autor borra lo suyo?, ¿solo texto y sin edición? (RF-64) **Resuelta el 2026-10-26 (decisión del humano, P-07):** el Administrador lee, marca "resuelta" y borra, sin escribir; cada autor borra lo suyo; solo texto, sin adjuntos ni edición; "resuelta" se puede quitar.
13. Foro: ¿el alumno edita o borra su participación?, ¿ve las de los demás antes de publicar?, ¿las réplicas se cierran con la fecha límite?, ¿replican los maestros?, ¿adjuntos? (RF-67) **Resuelta el 2026-10-26 (decisión del humano, P-09):** no edita ni borra; sí ve las de los demás; las réplicas cierran con la misma regla que la principal; los maestros replican y el Administrador lee; solo texto; sin hilo privado. **Sigue abierta (FORO-01, DH-02):** la regla de participación tardía; hoy rige el valor por omisión de RF-67.
14. Clase archivada: ¿solo lectura para todos?, ¿el maestro deja de entrar?, ¿el maestro consulta las calificaciones de sus clases archivadas (por ejemplo, para aclaraciones)?, ¿el código deja de servir? (RF-69). Duplicar: ¿"secciones" son los temas?, ¿se copian las categorías?, ¿el Administrador elige los maestros del duplicado?, ¿se duplica una archivada? (RF-71) **Resuelta el 2026-10-26 (decisión del humano):** solo lectura para todos; el maestro también consulta sus clases archivadas en solo lectura, incluidas sus calificaciones; el código deja de servir y los recordatorios no avisan (P-08). "Secciones" son los temas; se copian las categorías; el Administrador elige de uno a dos maestros al duplicar; se duplica también una archivada, y la copia nace activa (P-10 y DE-03).
15. ¿Avisos (notificaciones) de "Dudas" y del foro? Los decide el plan de NOTIFICACIONES. **Resuelta el 2026-10-26 (decisión del humano, P-11):** los decide el plan de NOTIFICACIONES.
16. Exámenes. **Resuelta en parte por el documento del colegio (DOCS-06, 2026-12-10):** el tiempo límite (de 40 a 120 minutos, RF-81), los intentos (uno, y otros que autorice el maestro o el Administrador, RF-83), quién califica las preguntas abiertas (un maestro de la clase o el Administrador, RF-91) y cuántas preguntas tiene cada examen (las que fije quien lo prepara, RF-73). **Siguen abiertas, con el colegio** (preguntas 1 a 14 de `docs/trabajo/DOCS-06-requisitos-de-examenes/preguntas-para-el-cliente.md`; PC-01 a PC-16 del plan): qué son materia, ciclo escolar y parcial en la plataforma (PC-01); si el examen pondera en una categoría (PC-02); el final y el extraordinario (PC-03); el alumno que no presenta (PC-04); otro intento y reposición (PC-05); varias respuestas correctas (PC-06); una clave equivocada (PC-07); el puntaje oculto (PC-08); la revisión de errores y claves (PC-09); recargar o cerrar la pestaña (PC-10); el teléfono (PC-11); el examen abierto en dos lugares (PC-12); los avisos (PC-13); el aviso de privacidad, el consentimiento para la cámara y cuánto se conserva el registro (PC-14); el alumno sin cámara (PC-15); y más tiempo para un alumno (PC-16).
17. Exportar a Excel: ¿qué identifica al alumno en el archivo (nombre, correo)? ¿Se excluyen el estado de pago y la restricción de acceso? (RF-65) **Resuelta el 2026-10-26 (decisión del humano):** nombre y correo, nunca estado de pago ni restricción (P-13); la API entrega JSON y el navegador arma el .xlsx (R-01).

**Preguntas abiertas de DOCS-05 (2026-11-12).** Las del colegio y las del proveedor se responden antes de contratar; las demás las cierra el plan de ENVIVO con el humano. Detalle en `docs/trabajo/ENVIVO-investigacion-bigbluebutton.md`, §4.7 y §9. La pregunta 7 (el pico de personas a la vez) es del colegio.

18. Colegio: ¿aprueba el gasto mensual del plan? Para salir a producción con clases en vivo hace falta la cuenta del proveedor contratada a nombre del colegio (decisión del humano, 2026-11-11): ¿con un correo institucional y una contraseña propia? ¿Su aviso de privacidad ya cubre grabaciones de voz e imagen con un proveedor externo? ¿Su restricción de trabajar de forma independiente excluye al proveedor candidato?
19. Salas del Administrador: ¿para qué son y quién entra: usuarios de la plataforma elegidos uno por uno, toda una clase o personas externas con un enlace? (RF-75)
20. Aula y grabación: ¿el aula se abre en una pestaña nueva o embebida en la plataforma? ¿La grabación es siempre automática o el maestro la inicia y la detiene? (RF-41) ¿Los alumnos entran en modo webinar, sin cámara ni micrófono, o el maestro puede darles la palabra? ¿Cuál es el cupo por sala y qué ve el alumno cuando la sala está llena? (RNF-06)
21. Clases vinculadas: ¿al vincular, la clase recibe también lo que ya existía o solo lo nuevo? ¿Una clase puede recibir de más de una clase de origen? ¿Quién crea el vínculo y cuándo? ¿Los recursos se comparten como una sola publicación o como copias que se mantienen iguales, y de quién son sus comentarios? ¿Borrar o editar un recurso en la clase de origen alcanza a la vinculada? (RF-76)
22. Proveedor candidato (Aulas en Vivo): ¿entrega la URL y el secreto de la API para una plataforma propia? ¿Dónde están sus servidores y qué versión de BigBlueButton ofrece? ¿Cuál es el máximo de personas por sala, y "usuarios simultáneos" es el total entre todas las salas? ¿Funcionan por API el aviso de grabación lista y la descarga del video en MP4? ¿Cuáles son sus términos de servicio, su política de privacidad y su retención de grabaciones? (RF-77)
