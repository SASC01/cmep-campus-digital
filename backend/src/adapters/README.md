# adapters/

Único lugar del backend que importa `@prisma/client`, `@prisma/adapter-pg`, `pg`, el cliente
generado por Prisma (`db/generated/`, no versionado; lo crea `prisma generate`), `pg-boss`, `minio`,
`resend`, `argon2`, `jose` y `fast-xml-parser` (AGENTS.md, regla 1; ESLint lo vigila con
`no-restricted-imports`).

Módulos: `db`, `auth`, `storage`, `notifier`, `queue` (cola y trabajos diferidos de pg-boss, con su única instancia; no hay un módulo `scheduler` aparte, TAREAS-01), `live`. Cada uno traduce los
errores de su proveedor a `AppError`; nadie fuera de `adapters/db` conoce los códigos de Prisma.

## `live` (ENVIVO-01a, §D-0 y §D-6)

BigBlueButton por su API, detrás del puerto `ProveedorDeAula` de `core/envivo/proveedor.ts` (hoy
`abrirSala`, `enlaceDeEntrada` y `estadoDeLaSala`; las grabaciones llegan en 01d). Único importador
de `fast-xml-parser`, con límites de entidades: una bomba de entidades no se expande y `createTime`
solo se acepta como número. `index.ts` (`crearProveedorDeAula`) devuelve, sin la cuenta
(`opcionesDeEnVivo` de `config/envivo.ts` da `null`), un proveedor que responde 503
`ENVIVO_NO_DISPONIBLE` en toda operación (DH-18 a).

- **ENVIVO-01d2a (DH-30 a, DH-60 a y DH-58 a):** `abrirSala` recibe el cupo del grupo más 3 lugares
  para reentradas, con el tope (`cupoDeLaSesion`; el adaptador sigue sumando los 3 lugares de los moderadores en `maxParticipants`) y, opcional,
  `urlDeSalida`: si llega, `create` lleva `logoutURL` al final de sus parámetros, codificado como
  los demás y dentro de la firma; sin ella, la consulta es la de antes, byte por byte. Uno solo por
  aula, el mismo para todos (el /inicio del frontend). La base sale de `URL_PUBLICA_FRONTEND`, que
  valida una sola regla para la API y el worker (`problemaDeUrlPublicaFrontend` y `usaHttps` de
  `config/env.ts`; §E-01d2.T): sin consulta, fragmento, credenciales ni blancos, así que la
  `logoutURL` nunca lleva un usuario ni una clave.

- **Firma:** `${base}/api/${llamada}?${consulta}&checksum=${hash(llamada + consulta + secreto)}`,
  con el algoritmo de `BBB_CHECKSUM`. La consulta se firma tal como se envía: los valores se
  codifican también con `!'()*`, que `encodeURIComponent` deja pasar y que `fetch` o el navegador
  volverían a codificar, y el espacio como `+` (ENVIVO-01c2). `BBB_URL` puede terminar en `/bigbluebutton` o `/bigbluebutton/api`, con o
  sin barra.
- **La entrada (`join`) se firma en local**, sin red, con `createTime` (N-22).
- `pedir` acepta como raíz `response` o `root` (el proveedor de desarrollo responde `getRecordings`
  con `<root>`); cualquier otra forma es 503.
- **Fallas:** red, tiempo agotado (5 s por llamada), HTTP, XML ilegible y `returncode=FAILED` se
  traducen a 503 `ENVIVO_NO_DISPONIBLE`; ni el mensaje ni la causa llevan la URL, el secreto o el
  `checksum`: la causa dice solo la llamada y el `messageKey`. Las llamadas a la API no siguen
  redirecciones (`redirect: "error"`). `notFound` de `getMeetingInfo` es una sala cerrada.
- **Corrección de la ronda 1 (T-01 a T-03):** la causa lleva solo la llamada, un motivo fijo nuestro
  (`FAILED`, `returncode no reconocido`, `HTTP <n>`, `sin respuesta`…) y un `messageKey` con forma
  de identificador camelCase que no repite el secreto ni el host; nunca el `returncode` crudo.
  `getMeetingInfo` exige `running`, `participantCount` y `moderatorCount` legibles (y `createTime` si
  la sala está abierta): si no, 503, nunca una sala vacía. La base se arma con la URL analizada
  (origen y ruta), y `config/env.ts` rechaza una `BBB_URL` con consulta, fragmento, usuario o blancos.
- **Corrección de la ronda 2 (T-05):** el `messageKey` pasa a la causa solo si está en la lista
  cerrada `CLAVES_CONOCIDAS` de `bbb.ts`, y además no repite el secreto, el host ni una firma que el
  cliente mandó (`repiteUnDatoSensible`: sin distinguir mayúsculas, con trozos de 6 y ventanas de 8).
  El script usa la misma lista y la misma barrera, con listas cerradas o formas exactas para cada dato
  que imprime y la ruta por su forma (segmentos conocidos, `recordID`, archivo conocido u «(otro)»).
- `crearComprobacionesBbb` (version, firma, `getRecordings` y `deleteRecordings`) es interna del
  adaptador: la usa solo `scripts/comprobar-bbb.ts` (`npm run envivo:comprobar`), no el puerto.
- Las pruebas nunca llaman al proveedor: `bbb.test.ts` usa un `fetch` falso y las demás, el doble
  `test/proveedor-de-aula-en-memoria.ts`. `test/setup.ts` borra `BBB_URL` y `BBB_SECRET` heredadas.

## `queue` (AUTH-02)

Único importador de `pg-boss`. `iniciarCola`/`detenerCola` son idempotentes, como `inicializarDb`.
El encolado transaccional (`encolar(nombre, datos, { id, sql })`) pasa `sql` (un `EjecutorSql` de
`adapters/db/cliente.ts`, construido con `ejecutorSqlDe(tx)`) como opción `db` de `send`: equivale al
adaptador `fromPrisma` que pg-boss publica (`pg-boss/dist/adapters/prisma.js`). `adapters/queue` no
importa `adapters/db`; solo comparten el tipo `EjecutorSql`.

**`createQueue` es idempotente pero no actualiza la política de una cola que ya existe.** Cambiar
los reintentos, la retención o el `deadLetter` de una cola ya creada en una base exige `updateQueue`,
en un encargo que lo planee explícitamente.

## `notifier` (AUTH-02, regla 12)

Puerto en `core/correo/notifier.ts`. Dos canales: `resend` (único importador de la librería
`resend`, solo con `NODE_ENV=production` y llave presente) y `registro` (HTML en
`backend/tmp/correos/`, para desarrollo y pruebas). Nadie más llama a Resend ni escribe en
`notificaciones`. La librería `resend` lee `RESEND_BASE_URL` del entorno y, si la llave llega vacía,
`process.env.RESEND_API_KEY`; por eso `resend.ts` exige una llave no vacía **antes** de construir el
cliente, y `RESEND_BASE_URL` no se define en ningún entorno del proyecto.

## `db/cliente.ts`: `ejecutorSqlDe` (AUTH-02)

Es el único `$queryRawUnsafe` de `backend/src` (V-13 lo comprueba con una búsqueda de texto).
Ejecuta el SQL que pg-boss entrega a `send`/`createQueue` dentro de la transacción de Prisma en
curso, sin transformar ni el texto ni los valores. `executeSql` solo se invoca dentro de
`adapters/`; `handlers/` y `workers/` reciben la capacidad envuelta en `alGuardar(sql)` y solo la
pasan a `encolar`, nunca la invocan (ESLint, `no-restricted-syntax`).

## Protocolo de bloqueo por usuario (AUTH-02, Enmienda 2)

Cierra T-07, T-08 y T-09 de la ronda 2 del Tester: un deadlock entre `restablecer`/
`establecer-contrasena` y `refrescar`, una revocación en bloque que no veía una sesión rotada
concurrentemente, y un login que creaba una sesión con una contraseña que ya había cambiado.

- **Alcance.** Toda transacción que, sobre un usuario que **ya existe**: (a) inserte una sesión;
  (b) rote una sesión; (c) revoque sesiones en bloque (todas, o todas salvo una); (d) cambie
  `hash_contrasena` o `debe_cambiar_contrasena`; (e) escriba en `tokens_cuenta`.
- **Primero el usuario.** La primera sentencia bloquea la fila de `usuarios` de ese usuario, antes
  de leer para decidir y antes de escribir en `sesiones` o `tokens_cuenta`, con una de estas dos
  funciones de `adapters/db/bloqueo-usuario.ts` (no se reexportan en `index.ts`):
  - `bloquearUsuarioParaSesion(tx, usuarioId)` → `FOR SHARE`. Solo para crear o rotar una sesión
    propia.
  - `bloquearUsuarioParaEscribir(tx, usuarioId)` → `FOR NO KEY UPDATE`. Para revocar en bloque,
    cambiar la contraseña o escribir `tokens_cuenta`.
  - **Única excepción: `corregirCorreo`.** Su primera sentencia, `UPDATE usuarios SET email`, ya
    toma `FOR UPDATE`, porque `email` tiene un índice único. Cumple la regla con un modo más fuerte
    y no llama a ninguna de las dos funciones, porque eso sería una subida de modo.
- **Sin subidas de modo.** Después, la transacción no pide sobre esa fila un modo más fuerte que
  el primero. El `FOR KEY SHARE` que toma la FK al insertar una sesión o un token es más débil que
  los dos bloqueos y no espera; lo cubre el bloqueo propio.
- **Decidir después del bloqueo.** Toda lectura que decide (hash vigente, cuenta activa, token
  vivo, sesión viva) y toda revocación en bloque van en sentencias **posteriores** al bloqueo,
  dentro de la misma transacción.
- **READ COMMITTED**, el aislamiento predeterminado de PostgreSQL y de Prisma, no se cambia en
  estas transacciones: el protocolo depende de que cada sentencia tome su instantánea al empezar.
- **Nada lento dentro:** argon2 y cualquier I/O van antes de abrir la transacción.
- **Quedan fuera del protocolo:** las sentencias que revocan una sola sesión por id o por hash
  (`revocarSesion`, `revocarSesionPorHash`); las transacciones que crean al usuario en ellas mismas
  (`crearUsuarioConSesion`, `crearMaestroInvitado`, `registrarMaestroConEnlace`,
  `invitarMaestrosEnLote`); las lecturas sin bloqueo (`buscar*`, `contar*`).
- **Encargos futuros:** todo encargo que revoque sesiones o cambie credenciales (baja, restricción
  que cierre sesiones, cambio voluntario) cumple estas reglas.
- **AUTH-03b, enlace de registro frente a la revocación (fuera del protocolo por usuario, porque no
  hay ningún usuario existente que bloquear; Enmienda 6, arbitraje T-07):** tanto
  `registrarMaestroConEnlace` como `revocarEnlaceRegistro` toman `FOR NO KEY UPDATE` explícito
  (`$queryRaw` etiquetado) sobre la fila de `enlaces_registro`, antes de crear al usuario o de
  escribir `revocado_en` respectivamente. `revocarEnlaceRegistro` fija `revocado_en` con
  `new Date()` **después** de obtener el bloqueo, nunca antes: así ninguna cuenta puede quedar con
  `creado_en` posterior al `revocado_en` que se fije ahí.
  - **Por qué el mismo modo en los dos (no `FOR SHARE` para el registro):** `FOR NO KEY UPDATE`
    choca consigo mismo. Un registro nuevo que encuentra la fila tomada tiene que dormir, y para
    dormir se forma en la cola de esa tupla, **detrás** de cualquier revocación que ya esperaba: la
    cola es justa entre peticiones del mismo modo. Con `FOR SHARE` (la forma anterior a esta
    enmienda) una petición nueva se concedía de inmediato porque era compatible con el titular
    actual, sin formarse detrás de un `FOR NO KEY UPDATE` en espera; con registros que se
    encadenaban, la revocación podía no obtener nunca el bloqueo. Con el mismo modo en los dos, esa
    ventana se cierra: la revocación entra en la cola en su turno y los registros posteriores a ella
    esperan detrás.
  - **Costo aceptado:** los registros del mismo enlace quedan en serie (uno a la vez, no en
    paralelo). Es aceptable porque argon2 y la generación del token van fuera de la transacción, que
    solo hace dos `INSERT` (usuario y sesión); veinte registros simultáneos esperan en conjunto muy
    por debajo del límite de 5 s de la transacción interactiva, sin riesgo de `P2028`.
  - **Sin subida de modo ni deadlock:** el `FOR KEY SHARE` que toma la FK de
    `usuarios.enlace_registro_id` al insertar es más débil que `FOR NO KEY UPDATE` y no choca con
    él. No hay deadlock: el registro toma solo la fila del enlace y después inserta; la revocación
    solo toma esa misma fila.
  - **La invariante de §D-B5 se mantiene y se refuerza:** un registro que ya tenía la fila confirma
    antes de que la revocación obtenga el bloqueo; uno que llega después vuelve a evaluar
    `revocado_en IS NULL` sobre la versión ya confirmada, no obtiene la fila y responde 400; ningún
    registro confirma después de que la revocación respondió; y ningún `creado_en` es posterior al
    `revocado_en`.

- **AUTH-03c, bloqueo consultivo de la invitación masiva (fuera del protocolo por usuario, porque
  no bloquea ninguna fila de `usuarios`; §D-C3, M-04):** `invitarMaestrosEnLote` toma
  `pg_advisory_xact_lock(CLAVE_BLOQUEO_INVITACIONES_EN_LOTE)` (`$executeRaw` etiquetado; la función
  devuelve `void`, así que `$queryRaw` fallaría al intentar leer una columna) como primera sentencia
  de su transacción. Es una constante `bigint` de uso único en el proyecto. Dos lotes simultáneos
  quedan en serie: el segundo espera hasta que el primero confirme o revierta, así el conteo del
  cupo diario que lee después nunca se calcula sobre datos que el otro lote todavía no confirmó.
  El bloqueo se libera solo al terminar la transacción (`pg_advisory_xact_lock`, no `_lock` a secas),
  así que una excepción (por ejemplo, el cupo insuficiente) lo libera igual al revertir.
  `encolarVarios` (`adapters/queue/index.ts`) hace, dentro de esa misma transacción, un solo
  `insert` de pg-boss con los trabajos como un único parámetro JSON: heredan `retry_limit`,
  `retry_backoff`, `dead_letter` y la retención de la política de la cola (`COALESCE` en
  `pg-boss/dist/plans.js`, función `insertJobs`), igual que si cada uno se hubiera encolado por
  separado con `encolar`.

**Modos de bloqueo de fila de PostgreSQL usados aquí:**

| Modo                | Choca con                                      | Uso                                                                | Por qué                                                                                                                                                                                     |
| ------------------- | ---------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FOR KEY SHARE`     | `FOR UPDATE`                                   | Ninguno explícito; lo toma la FK al insertar una sesión o un token | No choca con `FOR NO KEY UPDATE`, así que no espera al escritor                                                                                                                             |
| `FOR SHARE`         | `FOR NO KEY UPDATE`, `FOR UPDATE`              | Crear o rotar una sesión                                           | Modo mínimo que queda en serie con cualquier escritura de credenciales; compatible consigo mismo y con `FOR KEY SHARE`, así que logins y refrescos del mismo usuario no se esperan entre sí |
| `FOR NO KEY UPDATE` | `FOR SHARE`, `FOR NO KEY UPDATE`, `FOR UPDATE` | Revocar en bloque, cambiar contraseña, escribir `tokens_cuenta`    | Modo mínimo que queda en serie con las sesiones (T-08) y con los demás escritores; no choca con el `FOR KEY SHARE` de otras tablas con FK al usuario                                        |
| `FOR UPDATE`        | Todos                                          | Solo `corregirCorreo`, porque lo impone PostgreSQL                 | Se descarta como modo general: choca con `FOR KEY SHARE`, el origen de T-07 frente a cualquier transacción que inserte una fila hija después de bloquear otra                               |

**Por qué no hay deadlock en ninguna combinación (cierra T-07):** toda transacción del protocolo
pide la fila del usuario antes que cualquier otra fila de ese usuario y la retiene hasta el final;
mientras espera, no retiene nada más de ese usuario. Dos transacciones del protocolo solo coexisten
con la fila del usuario si las dos usan `FOR SHARE` (crear o rotar sesión), y esas dos nunca esperan
teniendo algo que la otra necesite. Las sentencias fuera del protocolo retienen como máximo una fila
y nunca esperan teniendo otra. Sin espera circular no puede haber deadlock.

**Por qué se cierra T-08:** las creaciones y rotaciones retienen `FOR SHARE` desde antes de tocar la
sesión hasta su `COMMIT`; las revocaciones en bloque retienen `FOR NO KEY UPDATE` desde antes de su
`UPDATE sesiones`. Los dos modos chocan, así que quedan en serie: si la rotación va primero, la
revocación ve la sesión nueva con una instantánea posterior a su `COMMIT`; si la revocación va
primero, la rotación ve la sesión vieja ya revocada (`count = 0`, no inserta la nueva) y el handler
responde `401`.

**Por qué se cierra T-09:** `crearSesion` lee `hash_contrasena` y `activo` con `SELECT … FOR SHARE`
dentro de su transacción y compara el hash con el que el handler ya verificó con argon2; si un
escritor cambió la contraseña antes, el hash difiere y la sesión no nace.

## `db/cliente.ts`: `enTransaccion` y el `P2028` (CHORE-02)

`enTransaccion` es el único `$transaction` de `backend/src` (lo comprueba
`higiene-de-pruebas.integracion.test.ts`). Al abrir la transacción le agrega
`.catch(traducirErrorDeTransaccion)` (`db/errores.ts`): un `P2028` (la transacción expiró, por
ejemplo esperando la fila de un usuario detrás de otra transacción, o no obtuvo conexión dentro de
su `maxWait`) se lanza como `AppError 503 SERVICIO_OCUPADO` con el error original como `cause`.
Prisma ya revirtió la transacción, así que nada se escribió ni se encoló. Cualquier otro error,
incluido un `AppError` que la función lance a propósito, se relanza tal cual. Un `enTransaccion`
anidado no traduce: lo hace el de afuera. El envoltorio de `handlers/errores.ts` registra ese
`AppError` en `warn` con su causa ("Error controlado del servidor"). La espera de bloqueo no se
acota con `lock_timeout`: en producción ningún flujo retiene la fila de un usuario más que unas
pocas sentencias.

`enTransaccion` acepta `{ maxWait }` para las transacciones que van en serie sobre una fila con
muchos clientes a la vez. Hoy solo la usan `registrarMaestroConEnlace` y `revocarEnlaceRegistro`
(10 s, M-08): cada registro del mismo enlace toma una conexión antes de formarse en la fila, y con
el `maxWait` por defecto (2 s) los últimos de una ráfaga recibían `503`.

`enTransaccion` acepta `{ instantaneaUnica: true }` (FIX-CLASES) para las **lecturas** de varias sentencias cuya respuesta exige una relación obligatoria o una cardinalidad mínima, o que comprueban la fila del cursor en una sentencia y leen la página en otra (con el `cursor` de Prisma, una fila del cursor borrada en medio da una página vacía aunque queden filas detrás: la regla T-18): abre la transacción en REPEATABLE READ, así todas sus sentencias, incluidas las que Prisma usa para resolver cada relación anidada (sin la vista previa `relationJoins`, una por nivel), ven la instantánea de la primera. En READ COMMITTED cada sentencia toma la suya, y un borrado confirmado entre dos deja, por ejemplo, una clase sin maestros (un `500`). Dentro no se escribe: en REPEATABLE READ, una escritura que choca falla con `40001`. Una transacción de solo lectura en ese nivel no falla por serialización ni toma bloqueos de fila, pero ocupa una conexión durante toda la lectura y, sin conexión dentro del `maxWait`, responde `503` como cualquier otra. Anidada en otra transacción, la opción no cambia el aislamiento de la de afuera. Sin opciones, `enTransaccion` sigue abriendo READ COMMITTED, del que depende el protocolo de bloqueo por usuario. Hoy la usan `leerClase`, `listarClasesImpartidas`, `listarClasesInscritas` y `listarClasesAdmin` (`db/clases.ts`); `listarPublicaciones` y `listarComentarios` (`db/publicaciones.ts`); `leerTarea` y `listarTrabajo` (`db/tareas.ts`); `leerMiEntrega`, `listarEntregas`, `leerEntregaDeAlumno` y `listarHiloPrivado` (`db/entregas.ts`); `leerGradebook` y `leerMisCalificaciones` (`db/calificaciones.ts`); `listarRecursos` y `leerRecurso` (`db/recursos.ts`, CLASES-03a), y `listarDudas` y `listarRespuestas` (`db/dudas.ts`, CLASES-03b).

## `db/clases.ts` (CLASES-a, §D-0.1 y §D-A2)

`buscarDatosDePertenencia` es la única consulta del sexto paso de la cadena
(`middleware/pertenencia.ts`): `clases` por PK con `inscripciones` filtradas por el `usuarioId` de
la petición, en una sola llamada a Prisma (que la resuelve con varias sentencias; no necesita una
sola instantánea porque solo decide con la existencia de la clase, su fecha de archivo y dos
conjuntos acotados a un usuario, E-04 de ADMIN-01). Desde ADMIN-01a devuelve además `archivada`, que
el sexto paso decide con la política de la ruta (`enClaseArchivada`, `middleware/README.md`). `crearClaseAdministrada` y `regenerarCodigo` reciben un generador de código
(`() => string`, `node:crypto.randomBytes` + `codigoDesdeBytes` en el handler) y reintentan **una
sola vez** si el primero choca con el índice único de `codigo_invitacion`, detectado con
`traducirErrorPrisma` y su `alDuplicar` (§D-A2), sin tocar `adapters/db/errores.ts`: `alDuplicar`
siempre traduce a `CODIGO_NO_DISPONIBLE` (aparte de la llave primaria, un choque de
`gen_random_uuid()` inviable en la práctica, el único índice único de `clases` es
`codigo_invitacion`, así que no hay otro P2002 posible en esta tabla); si el traducido no es ese código, se relanza sin
reintentar (por ejemplo, el `22021` que `traducirErrorPrisma` ya traduce a `400 VALIDACION`). Si el
segundo intento también choca, `500 CODIGO_NO_DISPONIBLE`. `editarClase`, `leerCodigo` y
`regenerarCodigo` filtran solo por `id` desde CLASES-02 (A-10): la única autorización es el sexto
paso, que deja pasar a los maestros de la clase y al administrador; repetirla aquí sería una segunda
implementación. Si la clase ya no existe, devuelven `null` y el handler responde
`403 SIN_ACCESO_A_LA_CLASE`. `buscarDatosDePertenencia` lee la clase por PK con `maestros_de_clase` e
`inscripciones` filtradas por el usuario (a lo más una fila cada una). `crearClaseAdministrada` valida
a los maestros (rol `maestro`, activos) y crea la clase con sus asignaciones en un solo `create`
anidado. `clases.maestro_id` solo se **escribe** (el primer maestro al crear; el que queda al retirar
al que estaba ahí): ningún código lo lee (P-06 de CLASES-02). `ORDEN_DE_MAESTROS` es la única
definición del orden de los maestros de una clase. `unirseConCodigo` (ADMIN-01a, §D-3; sustituye a
`buscarClasePorCodigo` e `inscribir`) lee la clase por `codigo_invitacion` con `FOR SHARE` (SQL
etiquetado y parametrizado) dentro de su transacción y decide ahí: sin clase o con la clase archivada
devuelve `null` (el handler responde `404 CODIGO_INVALIDO`, el mismo cuerpo que un código
inexistente); si no, un `createMany` con `skipDuplicates`, idempotente, que **no** escribe en
`movimientos_inscripcion` (esa tabla solo registra altas manuales y bajas, S-23). `FOR SHARE` queda
en serie con archivar (`UPDATE`) y con regenerar el código. `editarClase` filtra además
`archivada_en IS NULL` (la ruta ya es cerrada en una archivada; el filtro cubre la carrera). Si su
`updateMany` no cambia ninguna fila, relee la clase por id: devuelve `null` si no existe (el handler
responde `403 SIN_ACCESO_A_LA_CLASE`) y lanza `409 CLASE_ARCHIVADA` si existe, el mismo de la ruta
cerrada (T-01 de la ronda 1 de ADMIN-01a; N-22). `listarClasesImpartidas` y
`listarClasesInscritas` usan `paginar` (`core/paginacion.ts`, §D-A4) para el corte de página y el
cursor siguiente, en vez de repetir esa lógica a mano.

`listarClasesAdmin`, `listarClasesInscritas`, `listarClasesImpartidas` y `leerClase` (también la relectura de `editarClase`) corren con `enTransaccion(…, { instantaneaUnica: true })`, con sus sentencias en serie: la página, sus relaciones, el cursor y el total salen de una sola instantánea (FIX-CLASES).

ADMIN-01a (§D-2): `listarClasesInscritas` y `listarClasesImpartidas` dejan fuera las clases archivadas, también en `total`; `listarClasesAdmin` admite `estado` (`activas` por `clases_activas_idx`, `archivadas` por `(archivada_en DESC, id DESC)` con `clases_archivadas_idx`; sin `estado`, todas, DH-11). En las tres, el cursor sigue siendo un `findUnique` por PK con la fecha de archivo de la clase en el `select` (M-01), y un cursor que no cumple el filtro responde `400 VALIDACION` "cursor: no es válido" (el `skip: 1` de Prisma saltaría una fila ajena; R-04). `ClaseDb` y `ClaseAdminDb` suman `archivadaEn`. Enmienda 5 (§D-2, T-02): con `estado=archivadas`, `listarClasesAdmin` exige `cursorArchivadaEn` junto con `cursor` (y al revés) y la compara como texto con `archivadaEn.toISOString()` de la fila del cursor, leída con el mismo `findUnique`; sin `estado` o con `activas` la posición no se admite. Todo fallo responde `400 VALIDACION` "cursor: no es válido". `siguienteCursorArchivadaEn` es el `archivadaEn` de la última fila con `archivadas` y página siguiente; si no, `null`.

## `db/clases-archivadas.ts` (ADMIN-01a, §D-2)

`archivarClase` y `restaurarClase` hacen un solo `updateMany` condicionado por el estado (`archivada_en IS NULL` o `IS NOT NULL`) que escribe `activa` y `archivada_en` juntos (el `CHECK clases_activa_segun_archivada` los ata); si no cambia ninguna fila, releen por PK y deciden con `core/clases/archivada.ts`: `403 SIN_ACCESO_A_LA_CLASE` si ya no existe, `409 CLASE_YA_ARCHIVADA` o `409 CLASE_NO_ARCHIVADA` sin escribir. No encolan nada (S-02). `listarClasesAnteriores` lee las archivadas del alumno (por `inscripciones`) o del maestro (por `maestros_de_clase`), de la archivada más recientemente a la más antigua (`archivada_en DESC, id DESC`); el cursor es un `claseId` leído por PK que debe ser una archivada del perfil (si no, `400`), y la página sigue por `(archivada_en, id)` menores que los del cursor. Corre en la instantánea única. Enmienda 5 (§D-2, T-02): el cursor viaja con su posición (`cursorArchivadaEn`, obligatoria con él y solo con él), que se compara como texto con `archivadaEn.toISOString()` de la fila del cursor; si la clase se restauró y se volvió a archivar entre dos páginas, `400 VALIDACION` "cursor: no es válido". `siguienteCursorArchivadaEn` es el `archivadaEn` de la última clase de la página cuando hay siguiente; si no, `null`.

## `db/maestros-de-clase.ts` (CLASES-02, §D-2A4)

`asignarMaestro` y `retirarMaestro` corren en una transacción que primero bloquea la fila de la clase
con un `updateMany` de `actualizado_en` (`FOR NO KEY UPDATE`, sin SQL crudo; no choca con los
`FOR KEY SHARE` de las FK), después leen los maestros actuales y deciden con
`core/clases/maestros.ts` (tope de 2, mínimo de 1). Retirar al maestro que está en
`clases.maestro_id` lo reescribe con el que queda, en la misma transacción. `buscarMaestrosCandidatos`
busca sobre `nombre_busqueda` con los comodines escapados, solo maestros activos, y selecciona el
correo completo, que solo ve el administrador.

## `db/inscripciones.ts` (CLASES-b, §D-B1 a §D-B3 bis y §D-B8)

`listarPersonas` y `listarAlumnosDeClase` paginan por conjunto de claves (`nombre_busqueda`,
`usuario_id`) con un `where`, sin el `cursor` de Prisma. Con cursor, una lectura de `usuarios` por PK
trae el `nombre_busqueda` del cursor y solo se rechaza (`400 VALIDACION`) si ese usuario no existe: un
alumno quitado de la clase o desactivado sigue sirviendo, porque su clave de orden sobrevive.
`listarAlumnosDeClase` es la **única** función que selecciona el estado de pago y la restricción de
acceso de un alumno (RN-02), y la única que selecciona el correo completo **junto con** esos datos.
`listarPersonas` selecciona id, nombre y correo de los maestros y de los alumnos de la clase
(CLASES-02, RF-19), nunca el estado de pago ni la restricción. Fuera de este archivo, también
seleccionan correos `buscarMaestrosCandidatos` (`db/maestros-de-clase.ts`, solo maestros, para el
admin) y las funciones de cuentas de AUTH. El orden de los maestros sale de `ORDEN_DE_MAESTROS`
(`db/clases.ts`).
`buscarCandidatos` escapa los comodines de `LIKE` (Prisma no los escapa en `contains`) y selecciona
el correo solo para que el handler lo enmascare con `enmascararCorreo` antes de responder.

`agregarAlumnoManual` y `quitarAlumno` corren en **una transacción** y escriben en
`movimientos_inscripcion` (P-05 g, S-23) solo cuando la inscripción cambia de verdad (un alta con
`yaEstaba` o una baja de alguien no inscrito no escriben nada). El `INSERT` del movimiento es siempre
el **último** paso de la transacción: su `secuencia` (`BIGSERIAL`) se toma después de cualquier espera
por otra transacción, y por eso el orden del registro es `secuencia`, nunca `creado_en` (la hora de
inicio de la transacción). **Ninguna función exportada lee `movimientos_inscripcion`** (el modelo
solo aparece en `.create(`); su pantalla de consulta es de ADMIN.

`agregarAlumnoManual` y `quitarAlumno` reciben `actorId` (el maestro o el administrador que hizo el
cambio) y lo escriben en `maestro_id` (`actorId` en Prisma). Desde CLASES-02a, `buscarMaestrosCandidatos`
(`db/maestros-de-clase.ts`) también selecciona correos completos, de maestros, para el administrador.

## `db/publicaciones.ts` y las colas de avisos (CLASES-c, §D-C2 y §D-C3)

`crearPublicacion` y `crearComentario` abren una transacción, insertan y llaman a
`alGuardar(ejecutorSqlDe(tx))`: el handler pasa `(sql) => encolar(cola, datos, { id, sql })`, así
que el aviso nace con el dato o no nace (si `encolar` lanza, todo se revierte). El `id` lo genera el
handler con `randomUUID()` **antes** de llamar al adaptador y es también el id del trabajo (el
`eventId` idempotente). Los datos del trabajo llevan solo ids, nunca texto, nombres ni correos.
`PUBLICACION_CREADA`, `MATERIAL_CREADO` y `COMENTARIO_CREADO` (con `AVISO_FALLIDO` como cola de
fallidos, creada primero) las crean la API y el worker al arrancar (`adapters/queue/colas.ts`:
3 reintentos, espera de 30 s con retroceso, 300 s de expiración, retención de 7 días) y **no tienen
consumidor** hasta NOTIFICACIONES: los trabajos esperan en la cola.

`crearComentario` lee primero la publicación con
`SELECT id FROM publicaciones WHERE id = … AND clase_id = … FOR SHARE` (`$queryRaw` etiquetado y
parametrizado; la única consulta cruda nueva de c). Sin fila responde `null` (el handler, `404`) y no
inserta. Un borrado simultáneo de la publicación espera a que el comentario confirme y lo borra en
cascada; si el borrado confirma antes, el `FOR SHARE` ya no ve la fila. Toda consulta por
`publicacionId` o `comentarioId` filtra además por la clase de la ruta, y «mis comentarios» pone
`autor_id` dentro de la condición del `deleteMany`. `listarPublicaciones` cuenta los comentarios de
toda la página con una sola consulta agrupada, fuera de cualquier ciclo.

`listarPublicaciones` y `listarComentarios` corren con `enTransaccion(…, { instantaneaUnica: true })` (FIX-CLASES, T-01 y T-02 de su ronda 1): la comprobación del cursor (y, en los comentarios, la de la publicación), la página, el conteo de comentarios y los adjuntos salen de una sola instantánea. Así, si la fila del cursor se borra después de comprobarla, la página devuelve las filas que siguen en lugar de quedar vacía; un cursor que ya no existía responde `400` como siempre. Llamadas con el ejecutor de una transacción externa, corren con el aislamiento de esa transacción; hoy solo las llama `handlers/clases/muro.ts`, sin ejecutor.

El autor se selecciona con su `rol` solo para dos cosas: `firmaDelAutor` (la firma
"Administración") y `puedeBorrar` (`core/autoria.ts`), que se aplica dentro de la transacción de
`borrarPublicacion` y `borrarComentario` (leer la autoría y borrar en la misma transacción; la
autoría no cambia, y `borrarComentario` no toma candado; `borrarPublicacion`, desde CLASES-03a, toma
antes la fila de la publicación `FOR UPDATE`, ver "Recursos y filtros por sección") y por elemento en `listarPublicaciones` y `listarComentarios`, con el
`actor` de la petición. El rol no sale en ninguna respuesta.

## `storage` y `db/archivos.ts` (CLASES-d, §D-D1 a §D-D3)

`storage/index.ts` es el único importador de `minio`. Implementa el puerto `Almacen`
(`core/archivos/almacen.ts`) con tres operaciones: firmar una URL de subida (`PUT`, 300 s), firmar
una URL de descarga (`GET`, 300 s, con `response-content-type` y `response-content-disposition`) y
consultar los metadatos de un objeto (`statObject`; `NotFound` es `null`, cualquier otro error es
`AppError 503 ALMACEN_NO_DISPONIBLE` sin la URL ni las llaves). **La región es fija
(`STORAGE_REGION`)**: con ella `minio` no pregunta al almacén dónde vive el bucket, así que firmar
es un cálculo local y no abre ninguna conexión (R-18; lo comprueba PR-D03a con un endpoint
inalcanzable). Los archivos nunca pasan por Node: el navegador sube y baja directo con la URL
prefirmada. `config/almacen.ts` traduce `STORAGE_*` a las opciones; sin las tres variables el
almacén es `null` y subir o descargar responde `503 ALMACEN_NO_CONFIGURADO`.

`db/archivos.ts` guarda solo metadatos. Una solicitud de subida inserta la fila `pendiente` con la
clave `materiales/{claseId}/{archivoId}` (el nombre del usuario nunca va en la clave). Se confirma
al publicar: `buscarArchivosParaConfirmar` lee los ids en una consulta por PK, acotada a la clase,
al usuario, al estado `pendiente` y a las últimas 24 h; el handler comprueba en el almacén que el
objeto existe y coincide con lo declarado; y `crearPublicacion` inserta la publicación y hace el
`UPDATE` a `confirmado` en la misma transacción, repitiendo esas condiciones. Si el conteo no
coincide, lanza `400 ARCHIVO_INVALIDO` y todo se revierte. `borrarPublicacion` toma primero la fila
de la publicación `FOR UPDATE` (CLASES-03a, T-01 y T-02) y después pasa sus archivos a `descartado` y
les quita la publicación. Dos `CHECK` (a mano en la migración) fijan que el
tamaño es positivo y que un archivo está confirmado si y solo si tiene publicación. Los objetos
descartados o nunca confirmados siguen en el almacén hasta `LIMPIEZA_DIARIA`, prerrequisito de
DEPLOY (P-02): borra el objeto y la fila de cada `pendiente` de más de 24 h y de cada `descartado`.

## `db/bloqueo-clase.ts`, `db/referencias.ts`, `db/temas.ts` y `db/categorias.ts` (TAREAS-01a, §D-2, §D-3 y §D-7)

`bloqueo-clase.ts` guarda `bloquearClase(tx, claseId)`, movido sin cambios desde
`maestros-de-clase.ts` (A-5): el candado de la fila de la clase con un `updateMany` de
`actualizado_en` (`FOR NO KEY UPDATE`, sin SQL crudo). Lo usan las asignaciones de maestros, los temas
y las categorías, y no se reexporta en `index.ts`.

`referencias.ts` tiene las lecturas `FOR KEY SHARE` de un tema y de una categoría: `bloquearTemaParaUsar` y
`bloquearCategoriaParaUsar` (`SELECT id … WHERE id = … AND clase_id = … FOR KEY SHARE`, etiquetadas y
parametrizadas, `false` si no hay fila; no se reexportan). Todo repositorio que usa un tema o una
categoría como referencia dentro de una transacción (`crearPublicacion` con `temaId`, `moverATema` y,
desde 01b, las tareas) la toma con ellas. Desde ENTREGAS-01b hay una sola excepción, sobre la fila de
la tarea: `bloquearTareaParaEntregar` de `db/entregas.ts` (C-9 de la Enmienda 3 de ENTREGAS-01), que
devuelve con lo que decide `core/` y por eso vive en el repositorio de entregas. Nadie más escribe un
`FOR KEY SHARE` (lo fija `temas-01a-r1.ataque`: solo `referencias.ts` y `entregas.ts`). Un borrado o un
guardado de categorías que quita esa fila espera a que la transacción confirme; si confirmó antes, la
lectura no ve la fila y el llamador responde `404`, nunca `P2003` ni `500`.

`temas.ts`: `listarTemas` (temas por `(orden, creado_en, id)` y un solo `groupBy` de `publicaciones`
por `tema_id` para `elementos` y `sinTema`), `crearTema`, `renombrarTema`, `borrarTema`,
`ordenarTemas` y `moverATema`. Crear, renombrar, borrar y ordenar bloquean primero la clase y deciden
con `core/tareas/temas.ts` (tope de 30, nombres repetidos, conjunto exacto del orden); el orden se
escribe con un solo `UPDATE … FROM unnest` (`$executeRaw` etiquetado, con `actualizado_en = now()` a
mano). Borrar un tema pasa sus elementos a «Sin tema» por la FK `SET NULL`. Mover no mira la autoría
(P-02 b): un anuncio es `409 ANUNCIO_SIN_TEMA`.

`categorias.ts`: `listarCategorias` (orden `(creado_en, id)`, `tareas` de un solo `groupBy`) y
`reemplazarCategorias`, que guarda la lista completa (S-06): bloquea la clase, decide con
`core/tareas/categorias.ts`, bloquea `FOR UPDATE` las categorías que se quitan **antes** de contar sus
tareas (con alguna, `409 CATEGORIA_CON_TAREAS`), borra, actualiza solo las que cambian con un
`UPDATE … FROM unnest` y crea las nuevas con `creado_en` distinto por posición para conservar el orden
capturado.

## `db/tareas.ts`, los trabajos diferidos en `queue` y las lecturas de tareas (TAREAS-01b, §D-4 a §D-7 y §D-12)

**Una tarea es una publicación de tipo `tarea` más su fila 1:1 en `tareas` (mismo id).** Solo
`db/tareas.ts` escribe `tipo: "tarea"`. `crearTarea`, `editarTarea` y `borrarTarea` corren en una
transacción con estos bloqueos (§D-7): la categoría y el tema con `bloquearCategoriaParaUsar` y
`bloquearTemaParaUsar` (`FOR KEY SHARE`, `db/referencias.ts`); editar toma `FOR NO KEY UPDATE OF t` sobre
la fila de `tareas` (dos ediciones quedan en serie y cada una cancela el trabajo que dejó la anterior) y
borrar toma `FOR UPDATE OF t` (choca con la edición); los dos comprueban la autoría de
`core/autoria.ts` (`puedeEditarTarea`, `puedeBorrarTarea`) con el autor y su pertenencia a la clase leídos
en la misma transacción. Orden de bloqueo: la fila de `tareas` y después la de `publicaciones`. Editar la
rúbrica reemplaza sus criterios (S-04) y los archivos que salen pasan a `descartado` sin publicación.
Crear y editar responden con `leerTarea(…, tx)`.

**Los trabajos diferidos viven en `queue` (S-15), no en un módulo `scheduler`.** `encolar(nombre, datos,
{ id, sql, inicio })` pasa `startAfter: inicio` cuando viene; `cancelar(nombre, id, { sql })` llama a
`cancel(nombre, id, { db: sql })`: `sql` es obligatorio, no existe la cancelación fuera de una
transacción, y se revierte con ella (comprobado: un trabajo cancelado dentro de una transacción
revertida sigue en `created`). `adapters/db` nunca importa `adapters/queue`: el handler pasa los
callbacks `alGuardar`, `alReprogramar` y `alBorrar`, que reciben el `EjecutorSql` de la transacción.
`TAREA_CREADA` (id del trabajo = id de la tarea) y `RECORDATORIO_24H` (diferido a `fecha_limite − 24 h`;
al editar la fecha se cancela y se recrea con un id nuevo, porque pg-boss ignora un `send` con un id que
ya usó) tienen la política de los avisos del muro y no tienen consumidor hasta NOTIFICACIONES; la
retención de un trabajo diferido se cuenta desde su `start_after`.

**Lecturas de tareas (Enmienda 2, §D-12).** `leerTarea` y `listarTrabajo` corren enteras en una
instantánea única (`enTransaccion` con la opción de solo lectura, REPEATABLE READ), con las sentencias en
serie y sin escribir: la publicación de una tarea es una relación obligatoria (un borrado entre la fila
de la tarea y la de su publicación la dejaría sin título ni autor), y `listarTrabajo` comprueba la fila del
cursor antes de leer la página (si se borra o se mueve de tema en medio, la página saldría con un
elemento de menos). `listarPublicaciones` ya corría en una instantánea (FIX-CLASES): la relación `tarea`
va en el `select` de la página y los maestros de la clase (para el `puedeBorrar` de una tarea) se leen con
`tx`, sin uso nuevo de la opción. Los usos de la opción son `clases.ts` (4), `publicaciones.ts` (2) y
`tareas.ts` (2). Las escrituras siguen en READ COMMITTED; `leerTarea(…, tx)` anidada ignora la opción.
El muro y los comentarios ignoran el tipo `tarea` donde no aplica (S-08): borrar una publicación,
listar comentarios y comentar solo encuentran anuncios y materiales.

## Versión de las tareas y orden de bloqueo (ENTREGAS-01a, §D-0.6, §D-2 y §D-6)

**Edición concurrente (P-05 a′).** `tareas.version` (entero, desde 0, `CHECK >= 0`) es la precondición del
`PUT` de una tarea. `editarTarea` lee `t.version` en su mismo `SELECT … FOR NO KEY UPDATE OF t` y, sin
escribir nada antes, comprueba en este orden: la tarea no existe en la clase (`null`, 404), autoría (403
`EDICION_NO_PERMITIDA`), versión (`exigirVersion` de `core/concurrencia.ts`, 409 `TAREA_MODIFICADA`) y
después fecha, categoría y tema. El `UPDATE` de `tareas` suma `version: { increment: 1 }`. Como la versión
se compara con la fila ya bloqueada, dos guardados con la misma versión quedan en serie y el segundo
recibe 409 (nunca dos 200). `actualizado_en` no sirve de precondición.

**Mover de tema sube la versión.** `moverATema` (`db/temas.ts`), si la publicación es de tipo `tarea`,
hace `tx.tarea.updateMany({ … version: { increment: 1 } })` **antes** de bloquear el tema y de actualizar
`publicaciones.tema_id`; un material no toca `tareas`. Ese `UPDATE` escribe también
`tareas.actualizado_en` (`@updatedAt`); está aceptado (§D-2.3): si algún día se muestra "Editada el …",
se usa una columna propia y nunca `actualizado_en`.

**Orden de bloqueo fijo en todo el encargo: primero la fila de `tareas`, después `publicaciones`,
`entregas` o `archivos`.**

| Operación           | Bloquea, en orden                                                                                                         | Choca con                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Editar tarea        | `tareas` `FOR NO KEY UPDATE`; el tema y la categoría `FOR KEY SHARE`; `publicaciones`, criterios y archivos               | Otra edición (409 por versión), mover de tema, borrar       |
| Mover tarea de tema | `tareas` (el `UPDATE` de `version` toma `FOR NO KEY UPDATE`); el tema `FOR KEY SHARE`; `publicaciones`                    | Edición (en serie; la edición posterior recibe 409), borrar |
| Borrar tarea        | `tareas` `FOR UPDATE`; autoría; conteo de entregas (01b); archivos de entregas y de la publicación; publicación (cascada) | Todo lo que toca la tarea                                   |

Al revés (publicaciones antes que tareas), una edición y un movimiento simultáneos podrían bloquearse en
cruz. Las operaciones de entregas (01b y 01c) siguen el mismo orden: la fila de `tareas` primero.

## `db/entregas.ts` y la entrega de un alumno (ENTREGAS-01b, §D-0, §D-3 y §D-6)

**Una fila de `entregas` por alumno y tarea, creada al primer uso** (S-01): entregar (y, en 01c,
comentar en el hilo privado) la crea con `INSERT … ON CONFLICT (tarea_id, alumno_id) DO NOTHING`
(`$executeRaw` etiquetado) dentro de su transacción; las lecturas no la crean y, sin fila, la entrega
está `asignado` con listas vacías. Toda consulta filtra por la clase de la ruta: la tarea por
`(id, clase_id)`, la entrega por el único `(tarea_id, alumno_id)` de esa tarea, y un archivo por
`(id, clase_id)` más la entrega de esa tarea y ese alumno. Ninguna función selecciona el correo, el
estado de pago ni la restricción (RN-02).

**Entregar y anular** corren en READ COMMITTED con el orden de bloqueo del encargo: primero la fila de
`tareas` con `bloquearTareaParaEntregar` (`FOR KEY SHARE`, la única de este archivo: choca con el
`FOR UPDATE` de `borrarTarea` y no con el `FOR NO KEY UPDATE` de `editarTarea`), después la fila de
`entregas` (`FOR NO KEY UPDATE`: dos entregas, o una entrega y una anulación, del mismo alumno quedan
en serie) y al final los archivos. Decide `core/entregas/entregas.ts` (`decidirEntrega` y
`decidirAnulacion`, con el cierre y el retraso calculados con la tarea bloqueada y `ahora`). Entregar
confirma los archivos con un `UPDATE` que repite las condiciones de la lectura del handler (de la
clase, del alumno, pendientes, sin contexto, de las últimas 24 h y con el prefijo
`entregas/{tareaId}/{alumnoId}/`), escribe la entrega (`entregado`, fecha, retraso, enlaces y
`version + 1`) y llama a `alGuardar(sql, { entregaId, version })`, donde el handler encola
`ENTREGA_REALIZADA`. Anular pasa los archivos a `descartado` sin `entrega_id`, devuelve la fila a
`asignado` sin fecha, retraso ni enlaces, sube la versión y no encola nada (S-09). Si la tarea ya no
existe (un borrado confirmado antes), las dos responden `404 TAREA_NO_ENCONTRADA`, nunca un `P2003`.

**Lecturas.** `leerMiEntrega`, `listarEntregas` y `leerEntregaDeAlumno` corren en una instantánea
única (los usos de la opción pasan a `clases.ts` (4), `publicaciones.ts` (2), `tareas.ts` (2) y
`entregas.ts` (3)). `listarEntregas` pagina a los alumnos con `condicionesDePaginaDeAlumnos`
(exportada sin cambios de `db/inscripciones.ts`: mismo orden y mismo cursor que el roster, que basta
con que el usuario exista, N-04), lee las entregas de la página en una sola consulta y cuenta `total`
(inscritos con cuenta activa) y `entregadas` (entregado o calificado de inscritos activos) en la
misma instantánea. Que `:alumnoId` sea un alumno inscrito con cuenta activa es un filtro de datos (por
la PK de `inscripciones`), con `404 ALUMNO_NO_ENCONTRADO`. `listarTrabajo` (`db/tareas.ts`) recibe
`alumnoId` opcional y, con él, lee las entregas de las tareas de la página en una sola consulta.

**Archivos (§D-3.6).** `buscarArchivosParaConfirmar` exige `prefijo` (el de materiales o el de una
entrega, de `core/archivos/politica.ts`; la comparación no distingue mayúsculas) y `entrega_id` nulo:
un archivo de entrega nunca se confirma en una publicación ni uno de material en una entrega.
`buscarArchivoConfirmado` (la descarga de la clase) solo sirve archivos con publicación; los de una
entrega se descargan con `buscarArchivoDeMiEntrega` y `buscarArchivoDeEntregaDeAlumno`.

**Borrar una tarea con entregas (S-06 modificada, §D-3.8).** `borrarTarea` cuenta, después del
`FOR UPDATE OF t` y de la autoría, las entregas `entregado` o `calificado` de cualquier alumno y
aplica `exigirBorradoConEntregasPermitido` (`core/tareas/tareas.ts`) antes de escribir nada. Si pasa,
descarta primero los archivos de las entregas (la FK `NO ACTION` de `archivos.entrega_id` daría un
`500` si quedara uno) y después los de la publicación, y borra la publicación: la cascada se lleva la
tarea, sus entregas (también las `asignado`) y sus hilos privados. No hay un borrado explícito de
`entregas`.

## El hilo privado en `db/entregas.ts` (ENTREGAS-01c, §D-4)

Los comentarios del hilo son filas de `comentarios` con `entrega_id` y `publicacion_id` nulo (`CHECK`
de un solo contexto); se llega a ellos por la entrega, que se llega por la tarea, que se filtra por la
clase. `listarHiloPrivado` corre en una instantánea única (los usos de la opción en `entregas.ts`
pasan a 4): la tarea, el alumno de la ruta si se pide (rutas de los maestros: inscrito con cuenta
activa), la entrega (sin fila, el hilo está vacío y no se crea; un cursor sin fila es `400`), el cursor
comprobado contra la misma entrega y la página por el índice `(entrega_id, creado_en, id)`, del más
antiguo al más reciente. `comentarEnHiloPrivado` corre en READ COMMITTED: reutiliza
`bloquearTareaParaEntregar` (el único `FOR KEY SHARE` del archivo; choca con el `FOR UPDATE` de
`borrarTarea`, así que un borrado confirmado antes deja el comentario en `404` y uno en curso espera
al comentario y después lo borra en cascada), comprueba el alumno de la ruta si se pide, crea la fila
perezosa de la entrega con `asegurarFilaDeEntrega` sin bloquearla (comentar no cambia ni el estado
ni la versión de la entrega, S-15), inserta el comentario y llama a `alGuardar(sql, { entregaId })`.
La firma del autor (`firmaDelAutor`) y `propio` se arman aquí; el rol del autor nunca sale. Las
lecturas y borrados del muro filtran por `publicacionId` o por `publicacion: { claseId }`, que un
comentario privado nunca cumple.

## Calificar en `db/entregas.ts` y la rúbrica congelada en `db/tareas.ts` (CALIFICACIONES-01a, §D-3, §D-4, §D-5 y §D-9)

**Calificar** (`calificarEntrega`) corre en READ COMMITTED con el orden de bloqueo del proyecto, en
este orden: la fila de `tareas` con `bloquearTareaParaCalificar` (`FOR SHARE`, el único de su modo en
`entregas.ts`; lee `fecha_limite`, `acepta_tardias` y `puntos`), el alumno de la ruta (inscrito con
cuenta activa, `404 ALUMNO_NO_ENCONTRADO`), los criterios de la rúbrica (estables: quien los reemplaza
espera al bloqueo de la tarea), la fila perezosa (`asegurarFilaDeEntrega`), la fila de `entregas`
(`FOR NO KEY UPDATE`), la versión que vio quien califica (`exigirVersion`, `409 ENTREGA_MODIFICADA`) y
las reglas de `core/calificaciones/calificar.ts` (`exigirEntregaCalificable` con P-03 (c′) y
`decidirCalificacion`, que compara también los puntos de la tarea con que se abrió el panel). Antes de
eso la única escritura es la fila perezosa; si algo lanza, se revierte con la transacción. Después:
`puntajeRubrica.deleteMany` y `createMany` (una sentencia cada una), la entrega a `calificado` con la
calificación, la fecha y `version + 1`, el comentario de devolución en el hilo privado (sin aviso
propio) y `alGuardar(sql, { entregaId, version })`, donde el handler encola `CALIFICACION_PUBLICADA`.
Responde con `leerEntregaDeAlumno` en la misma transacción.

| Operación                  | Bloquea, en orden                                                                                                                                                                         | Choca con                                                                                |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Calificar                  | `tareas` `FOR SHARE`; `entregas` `FOR NO KEY UPDATE`; `puntajes_rubrica` (la FK diferida comprueba los criterios, y toma su `FOR KEY SHARE`, al confirmar, no al insertar); `comentarios` | Editar y mover de tema (`FOR NO KEY UPDATE`) y borrar (`FOR UPDATE`) esa tarea: en serie |
| Editar tarea (P-04 a)      | `tareas` `FOR NO KEY UPDATE`; conteo de calificadas y criterios (sin bloqueo); criterios solo si se reemplazan                                                                            | Calificar (la edición posterior ve la calificación: `409 TAREA_CON_CALIFICACIONES`)      |
| Entregar, anular, comentar | `tareas` `FOR KEY SHARE`; `entregas` `FOR NO KEY UPDATE`                                                                                                                                  | Calificar al mismo alumno, en serie sobre su fila de `entregas`                          |

Calificar no choca con entregar, anular, comentar ni con otra calificación de la misma tarea sobre la
fila de `tareas` (modos compatibles con `FOR SHARE`); dos operaciones del mismo alumno quedan en serie
sobre su fila de `entregas` y la segunda decide con lo que dejó la primera. Ninguna operación toma una
fila hija antes que la tarea: no hay ciclos. Un `P2028` responde `503 SERVICIO_OCUPADO`.

**Lecturas de una entrega (§D-5).** `leerMiEntrega` y `leerEntregaDeAlumno` leen además los puntos de
la tarea y, solo si la entrega está calificada, sus puntajes con el texto, el máximo y el orden de cada
criterio (una consulta por petición). Una calificada sin calificación, o al revés, es inalcanzable por
`entregas_calificacion_segun_estado`: error explícito (500), nunca un valor inventado. El `Decimal` de
Prisma sale como `number`.

**Editar una tarea calificada (§D-4, P-04 a con N-02).** `editarTarea` suma `t.puntos` a su
`SELECT … FOR NO KEY UPDATE OF t` y, después de la versión y antes de la fecha, cuenta las entregas
calificadas y lee la rúbrica actual: `exigirRubricaCongelada` responde `409 TAREA_CON_CALIFICACIONES`
sin escribir nada si cambian los puntos o la rúbrica de una tarea calificada. Una rúbrica idéntica
nunca se reemplaza, con o sin calificaciones: sus ids se conservan y los puntajes siguen apuntando a
ellos.

**La FK diferida de `puntajes_rubrica.criterio_id` (Enmienda 1, M-01).** Es `NO ACTION DEFERRABLE
INITIALLY DEFERRED`, escrita a mano en la migración con el mismo nombre (Prisma no la expresa y
`migrate diff` no la ve distinta). Al borrar una tarea o una clase, la cascada se lleva los puntajes
en la misma sentencia y la comprobación corre al confirmar, sin depender del orden de los disparadores.
Si un defecto borrara los criterios de una tarea calificada, la transacción falla al confirmar en lugar
de borrar el desglose en silencio. Por ser diferida, la comprobación de `criterio_id`, y su
`FOR KEY SHARE` sobre los criterios, corre al confirmar, no al insertar ni al borrar (N-16). Tampoco
ahí hay ciclo: quien borra criterios (`editarTarea`, la cascada de una tarea o una clase) espera antes
en la fila de `tareas`, que calificar retiene `FOR SHARE` hasta confirmar.

## El gradebook y "Mis calificaciones" en `db/calificaciones.ts` (CALIFICACIONES-01b, §D-6 y §D-7)

Solo lecturas: ninguna función del archivo escribe ni bloquea filas. `leerGradebook` y
`leerMisCalificaciones` corren cada una en una instantánea única (`enTransaccion` con la opción de solo
lectura), con las sentencias en serie: los cursores se comprueban antes de la página y los agregados
salen de la misma instantánea que las celdas, así que una calificación que llega en medio no deja un
resumen distinto de lo que se ve, y un cursor borrado después de comprobarlo no deja una página vacía.

- **Columnas y "Mis calificaciones"**: `tarea.findMany` por conjunto de claves
  `(fecha_limite DESC, id DESC)` sobre `tareas(clase_id, fecha_limite)`, sin el `cursor` de Prisma. El
  cursor es una tarea de la clase, comprobada por `(id, clase_id)` (`400 VALIDACION` si no lo es); su
  clave sirve aunque la tarea ya no pase el filtro. Los filtros de "Mis calificaciones" van por el
  estado de la entrega del alumno (`EXISTS` por el único `(tarea_id, alumno_id)`): una calificada sin
  entrega está en "calificadas" y no en "asignadas" ni en "sin-entregar".
- **Filas del gradebook**: `condicionesDePaginaDeAlumnos` de `inscripciones.ts` (el roster: inscritos
  con cuenta activa, por `nombre_busqueda` y `usuario_id`).
- **Celdas**: una sola consulta de `entregas` por las tareas de la ventana y los alumnos de la página.
  Sin fila: `asignado`, sin retraso ni calificación.
- **Agregados** (SQL etiquetado y parametrizado; Prisma no agrupa por un campo de otra tabla): lo
  calificado por alumno y categoría en toda la clase (§D-6.5) y las vencidas sin entregar por alumno
  (§D-6.6; una calificada sin entrega no cuenta), y lo calificado del alumno por categoría en "Mis
  calificaciones" (§D-7.4, por `entregas_alumno_id_idx`). La calificación general, el promedio de la
  clase y el riesgo salen de `core/calificaciones/` (`calificacionGeneral`, `promedioDeLaClase`,
  `motivosDeRiesgo`), con la misma suma en los dos lados. Nada se guarda.

El número de sentencias es fijo (siete en el gradebook, nueve con los dos cursores; cuatro en "Mis
calificaciones", cinco con el cursor): ninguna consulta va dentro de un ciclo. Ninguna selecciona el
correo, el estado de pago, la restricción, el rol ni la versión.

## La exportación en `db/exportacion-de-calificaciones.ts` (CALIFICACIONES-02a, §D-2)

Solo lectura, en una instantánea única: el nombre de la clase (PK), la lectura del gradebook de la ventana (`leerGradebookCon` de `calificaciones.ts`, sin cambios: las mismas sentencias, cursores y agregados), el total de actividades (`COUNT` sobre `tareas(clase_id, fecha_limite)`) y los correos de los alumnos de la página (PK de `usuarios`, una consulta con `IN`). De 9 a 12 sentencias, sin SQL crudo y sin consultas dentro de ciclos. Es el único archivo de `adapters/db` que lee el correo para una respuesta de calificaciones: `calificaciones.ts` sigue sin nombrarlo. Ninguna sentencia selecciona el estado de pago, la restricción, el rol ni la versión.

## Recursos y filtros por sección (CLASES-03a, §D-1 a §D-3)

Un recurso es una publicación de tipo `material` con `bloque` (`aprendizaje` o `docente`, columna
nula permitida: solo un material la lleva, `CHECK publicaciones_bloque_solo_material`) y `version`
(`CHECK publicaciones_version_no_negativa`). Los permisos los decide `core/recursos.ts`
(`bloqueAlPublicar`, `bloqueEfectivo`, `puedeEditarRecurso`, `puedeBorrarRecurso`,
`puedeMoverRecurso`) con las personas enteras: ningún adaptador lee ni compara un rol. Un material
con `bloque` nulo (un backend anterior o una inserción a mano) se trata con el bloque del rol de su
autor (`bloqueEfectivo`, la misma regla del reparto de la migración) y no sale en las listas de
Recursos.

- `db/publicaciones.ts`: `crearPublicacion` acepta `bloque` (opcional, `null` por defecto; el handler
  del muro lo pasa siempre). ENVIVO-01e2 (§E-01e2.2 y .3): un recurso de aprendizaje (`material` con
  `bloque = aprendizaje`) va por el camino con copias, tenga o no vinculadas: hasta tres
  transacciones (15 s cada una); en cada una lee las vinculadas del origen, toma `FOR NO KEY UPDATE`
  el origen y esas vinculadas en orden de `id` y en una sentencia (`tomarClasesParaCopiar`; T-48,
  §E-01e2.T: así va en serie con duplicar, con otra publicación del mismo origen y con el registro de
  grabaciones, y duplicar una vinculada nunca lee una copia en curso; sin el origen,
  `403 SIN_ACCESO_A_LA_CLASE` sin escribir), relee las vinculadas y, si aparece una sin tomar,
  revierte y reintenta (agotado, `500 PUBLICACION_SIN_CONVERGER`). Las receptoras salen de la
  relectura (tomadas y no archivadas); sus copias y los archivos copia (`copia_de`) son un
  `createMany` por tabla. El callback recibe `(sql, copias)` con los ids de las copias y de sus
  archivos. Todo lo demás va por el camino de siempre. `listarPublicaciones` acepta `tipo: "anuncio"` ("Avisos"): filtra
  `tipo = 'anuncio' AND tema_id IS NULL` también al comprobar el cursor, por el índice
  `(clase_id, tipo, tema_id, creado_en DESC, id DESC)`. `borrarPublicacion` lee además `tipo` y
  `bloque` con la fila tomada `FOR UPDATE` antes de tocar sus archivos (SQL etiquetado y
  parametrizado, el mismo orden que `borrarTarea`): un material decide con `puedeBorrarRecurso` y un
  anuncio con `puedeBorrar`, como antes. Así editar un recurso, mover y comentar quedan en serie con
  el borrado: si el borrado va segundo, al reanudar ve los archivos que dejó la edición; si va
  primero, la edición y el movimiento ya no encuentran la fila (`404`).
- `db/tareas.ts`: `listarTrabajo` acepta `seccion: "actividades"` (solo tareas, también el cursor) y
  lee además el `bloque` de cada elemento (T-03; no sale en la respuesta), para que el handler decida
  `puedeMover` de un material con la regla de los recursos; `confirmarArchivos` se exporta sin
  cambiar su cuerpo.
- `db/temas.ts`: `listarTemasDeLaSeccion(claseId, seccion)` comparte con `listarTemas` la lectura de los
  temas y solo cambia el filtro del `groupBy` (`tipo = 'tarea'`, o `tipo = 'material'` con el bloque
  de la sección), sin transacción, como `listarTemas`. `moverATema` recibe el `actor`: lee el autor y
  el bloque de la publicación y, si es un material, aplica `puedeMoverRecurso` (`403
MOVER_NO_PERMITIDO` sin escribir) y sube `publicaciones.version` en el mismo `UPDATE` que cambia el
  tema. El orden del cuerpo no cambia: la fila de `tareas` antes que el tema y que `publicaciones`.
- `db/recursos.ts`:
  - `listarRecursos` (instantánea única): el tema, si es un id (`404 TEMA_NO_ENCONTRADO`); el cursor,
    comprobado contra la misma lista (clase, bloque y tema; `400 VALIDACION`); la página por el índice
    `(clase_id, bloque, tema_id, creado_en DESC, id DESC)`; los adjuntos confirmados de la página (una
    consulta) y el conteo de comentarios (un `groupBy`).
  - `leerRecurso` (instantánea única): el material de la clase con su versión y su tema, sus adjuntos
    y su conteo de comentarios; `null` si no es un material de esa clase.
  - `editarRecurso` (READ COMMITTED): `SELECT … FOR NO KEY UPDATE` de la fila del material (SQL
    etiquetado y parametrizado), el autor por PK, `puedeEditarRecurso` con el bloque efectivo (`403
EDICION_NO_PERMITIDA`), `exigirVersion` (`409 RECURSO_MODIFICADO`), el tema con
    `bloquearTemaParaUsar` (`404 TEMA_NO_ENCONTRADO`), el `UPDATE` con `version + 1` y los archivos con
    el algoritmo de `editarTarea` (conservados, descartados y nuevos con `confirmarArchivos`). Nada se
    escribe antes de las tres comprobaciones. Sin evento.

Concurrencia: dos ediciones, o una edición y un movimiento, quedan en serie por la fila de
`publicaciones` y la que va segunda ve la versión nueva (`409`). Comentar un recurso toma `FOR SHARE`
de la publicación, como en el muro. Ningún bloqueo `FOR KEY SHARE` nuevo.

## Dudas en `db/dudas.ts` (CLASES-03b, §D-4 y §D-5)

Una duda es una fila de `dudas` (sin título; `resuelta_en` y `resuelta_por` van juntos, `CHECK
dudas_resuelta_completa`). Sus respuestas son filas de `comentarios` con `duda_id`: un comentario
tiene exactamente un contexto entre publicación, entrega y duda (`CHECK comentarios_un_solo_contexto`,
reemplazado con el mismo nombre). La autoría la decide `puedeBorrar` (`core/autoria.ts`) con el actor
de la petición; quién marcó una duda (`resuelta_por`) nunca se selecciona. Nada de esto encola.

- `listarDudas` (instantánea única): el cursor (una duda de la clase, `400 VALIDACION`), la página
  por el índice `(clase_id, creado_en DESC, id DESC)` y el conteo de respuestas de la página (un
  `groupBy` por `duda_id`).
- `crearDuda`: una sola sentencia.
- `marcarDuda` (READ COMMITTED): un `updateMany` por `id` y `clase_id`. Marcar solo escribe si
  `resuelta_en` es nulo (marcar dos veces no cambia la fecha, que pasa el handler); quitar la marca
  pone las dos columnas en nulo. Después lee la duda con su conteo; `null` si no existe en la clase.
- `borrarDuda` (READ COMMITTED): toma primero la fila de la duda con `SELECT … FOR UPDATE` (SQL
  etiquetado y parametrizado), lee el autor por PK, aplica `puedeBorrar` (`403 BORRADO_NO_PERMITIDO`
  sin escribir) y borra; sus respuestas caen en cascada (DH-05).
- `listarRespuestas` (instantánea única): la duda en la clase (`null` si no), el cursor (una respuesta
  de esa duda) y la página por `(duda_id, creado_en, id)`, de la más antigua a la más reciente.
- `crearRespuesta` (READ COMMITTED): `SELECT id FROM dudas … FOR SHARE` (SQL etiquetado y
  parametrizado); sin fila, `null` sin insertar. Una duda resuelta se sigue respondiendo (S-06).
- `borrarRespuesta` (READ COMMITTED): busca por `id`, `duda_id` y `duda.clase_id`, aplica
  `puedeBorrar` y borra con la misma condición. Toca una sola fila.

Concurrencia: responder (`FOR SHARE`) y borrar la duda (`FOR UPDATE`, antes de borrar) quedan en
serie por la fila de la duda. Si la respuesta va primero, el borrado espera y se la lleva en cascada;
si el borrado va primero, la respuesta ya no encuentra la duda y no inserta (`404`). Marcar contra
borrar: el que va segundo no encuentra la fila (`404`) o borra la fila ya marcada. Aislamiento: las
rutas del muro buscan por `publicacion_id` y «mis comentarios» exige la publicación de la clase, así
que no alcanzan una respuesta; las rutas de respuestas exigen `duda_id`, así que no alcanzan un
comentario del muro ni del hilo privado.

## Borrar y duplicar clases y las copias de archivos (ADMIN-01b, §D-4 a §D-6)

`db/borrado-de-clase.ts`: `contarParaBorrar` (cinco conteos en la instantánea única; de una activa,
`409 CLASE_NO_ARCHIVADA`) y `borrarClaseDefinitivamente` (READ COMMITTED, `timeout` de 30 s, R-12):
toma la clase con `FOR UPDATE` (`bloquearClaseParaBorrar`; queda en serie con unirse, duplicar y toda
escritura que inserte una fila hija), comprueba las copias en curso (de la clase o de otra que apunta a
un archivo de esta) y decide con `decidirBorrado` (`core/clases/borrado.ts`): activa, copias en curso
y falta de confirmación, en ese orden. Después lee las claves de todos los archivos de la clase (en
cualquier estado) y los `trabajo_id` de sus tareas, cancela los recordatorios y encola el borrado de
objetos con las funciones que recibe del handler (sobre `ejecutorSqlDe(tx)`; `adapters/db` no importa
`adapters/queue`), borra los movimientos de inscripción (FK `RESTRICT`, DH-04 a) y al final la clase,
cuya cascada se lleva lo demás.

`db/duplicado-de-clase.ts`: `duplicarClase` (READ COMMITTED, `timeout` de 30 s): la original
`FOR SHARE`, los maestros con `bloquearMaestrosActivos` (`db/bloqueo-maestros.ts`, `FOR SHARE` en orden
de id, N-03; no se reexporta), `409 CLASE_CON_COPIAS_EN_CURSO` si la original tiene copias en curso
(M-02), cuatro lecturas (temas, categorías, recursos de aprendizaje y sus archivos confirmados), el
plan puro de `core/clases/duplicado.ts` y un `createMany` por tabla; si hay archivos, encola
`COPIAR_OBJETOS` con la función del handler. Como en crear, un choque del código de invitación
reintenta una vez la transacción entera.

`db/copias-de-archivos.ts`: `leerCopiasPendientes` (una sola sentencia con la clave del original),
`terminarCopias` y `descartarCopias` (un `updateMany` cada una, por lote). Los descartes de
`borrarPublicacion` (`db/publicaciones.ts`) y de editar un recurso (`db/recursos.ts`) ponen también
`copiaDe: null` (M-02). `buscarArchivoConfirmado` devuelve `copiaDe` para el `409 ARCHIVO_EN_COPIA`.

`cliente.ts`: `enTransaccion` admite `timeout` (sin él, los 5 s de Prisma). `queue/index.ts`:
`cancelarVarios` (un solo `cancel` con la lista, dentro de la transacción), `inicio` por trabajo en
`encolarVarios` y `datos` en `TrabajoFallidoRecibido`. `queue/colas.ts`: `BORRAR_OBJETOS` y
`COPIAR_OBJETOS` con la política de los avisos y sus colas de fallidos. `storage/index.ts`:
`crearAlmacenDeObjetos` (copia y borrado del lado del almacén, sin pasar por Node; `NoSuchKey` del
origen es `origen_inexistente`, cualquier otro fallo, `503 ALMACEN_NO_DISPONIBLE`).

## Gestión de usuarios y movimientos (ADMIN-01e, §D-7 y §D-8)

`db/gestion-de-usuarios.ts`:

- `listarUsuarios` es SQL crudo parametrizado (`$queryRaw` con `Prisma.sql`): el término, ya preparado
  por `core/usuarios/busqueda.ts` (normalizado y con los comodines de `LIKE` escapados), se busca a la
  vez en `nombre_busqueda` y en `email` (GIN de trigramas de los dos), con los filtros opcionales de
  `rol` y `estado_pago`; orden `(nombre_busqueda, id)` por los índices `(nombre_busqueda, id)` y
  `(rol, nombre_busqueda, id)`. El cursor (id) viaja con su posición, `cursorNombre` (Enmienda 5): van
  juntos o ninguno; la fila del cursor se lee por PK con los mismos filtros, en la misma instantánea
  única que la página, y su `nombre` se compara literalmente con `cursorNombre`. Si no existe, ya no
  cumple los filtros o se renombró, `400 VALIDACION` "cursor: no es válido". `siguienteCursorNombre`
  es el nombre de la última fila cuando hay siguiente; si no, `null`. La posición protege solo la fila
  del cursor (R-19).
- `cambiarActivo` y `cambiarAcceso` siguen el protocolo de bloqueo (PB-2, PB-8): primero
  `bloquearUsuarioParaEscribir`, después lecturas sin bloqueo (el rol; para la baja de un maestro, sus
  asignaciones en clases activas) y la decisión de `core/usuarios/` que llega por parámetro. La baja
  revoca las sesiones vivas y los `tokens_cuenta` vivos con `UPDATE` (nunca borra); restringir revoca
  las sesiones; restablecer el acceso y reactivar no restauran nada. Pedir el estado que ya tiene no
  escribe.
- `cambiarEstadoPagoEnLote` toma las filas de los ids con `SELECT … ORDER BY id FOR NO KEY UPDATE`
  (un solo modo por fila, PB-3; el orden fijo evita el ciclo entre dos lotes cruzados) y, si falta
  alguna o alguna no es de un estudiante, responde `400` sin escribir. Solo cambia (con
  `fecha_estado_pago`) las filas cuyo estado cambia. No revoca sesiones (RN-01).
- `crearAlumnoConTemporal` crea al estudiante con el hash de la temporal ya calculado y
  `debe_cambiar_contrasena`; un correo repetido es `409 CORREO_EN_USO`.
- `leerResumenAdmin` hace sus tres conteos en serie en la misma instantánea única. Las lecturas de
  lista y resumen aceptan el `Ejecutor` como último parámetro (E8-4).

`db/movimientos.ts`: `listarMovimientosDeInscripcion`, la única lectura de `movimientos_inscripcion`
(la escritura sigue en `inscripciones.ts`). Sin filtros, por `secuencia DESC` con el índice
`(secuencia DESC)`; el cursor es el id del movimiento, leído por PK en la misma instantánea única que
la página; sin posición, porque `secuencia` no cambia.

**Orden de bloqueos con la baja (§D-7.9, N-03):** asignar toma la clase y después, con
`bloquearMaestrosActivos`, la fila del maestro en modo compartido; crear una clase toma solo las de sus
maestros, en cada intento del código, dentro de su propia transacción; duplicar, la original y después
los maestros. La baja toma solo la fila del usuario para escribir. Sin ciclo: si la baja confirma
primero, la escritura ya no ve al maestro activo y responde `404`; si la escritura confirma primero, la
baja cuenta la clase activa y responde `409 MAESTRO_CON_CLASES`.

**M-18:** `usarTokenYCambiarContrasena` relee `activo` con el bloqueo de escritura del usuario y
rechaza el uso, sin escribir, si la cuenta está inactiva.

**S-16:** `SELECT_MAESTROS_DE_CLASE` y `maestrosDeFilas` (`clases.ts`), y `listarPersonas`
(`inscripciones.ts`, con Prisma), leen `activo` del maestro y agregan `cuentaDesactivada: true` solo
al dado de baja; el campo crudo `activo` nunca sale.

## El foro en `db/foros.ts`, `db/actividades.ts` y el `tipo` de las actividades (FORO-01, §D-3.3, §D-3.4, §D-4 y §D-11)

Un foro es una publicación de tipo `foro` con su fila 1:1 en `tareas` (fecha límite, puntos, rúbrica,
tardías, categoría, tema y `version`) y una fila de `entregas` por alumno; lo que se escribe en él vive
en `participaciones_foro` (la principal de cada alumno, con `principal_id` nulo, y las réplicas).

**`esActividadDeTipo` (`db/actividades.ts`):** una sola lectura por la PK de `publicaciones` que dice si
el id es de esa actividad. Las funciones de `db/tareas.ts` (`leerTarea`, `crearTarea`, `editarTarea` y
`borrarTarea`) y de `db/entregas.ts` (`existeLaTarea`, `leerEntregaDeAlumno`, `listarEntregas`,
`listarHiloPrivado` y `calificarEntrega`) reciben `tipo` (por omisión `"tarea"`); `leerMiEntrega`,
`entregar`, `anularEntrega` y `comentarEnHiloPrivado` solo aceptan una tarea. Así, una ruta de tarea
nunca acepta un foro, ni al revés. En las escrituras, el tipo se comprueba después del bloqueo de la fila
de `tareas` y antes de la autoría y de cualquier escritura. No se reexporta en `index.ts`.

**Lecturas (`listarForos`, `leerMiParticipacion`, `listarParticipaciones`, `listarReplicas` y
`listarParticipacionesDeAlumno`):** en la instantánea única, sin SQL propio y sin consultas en ciclos;
cada lista comprueba su cursor contra la misma lista. Índices: `publicaciones (clase_id, tipo, …)` para
la lista de foros; `participaciones_foro (foro_id, principal_id, creado_en, id)` para las principales;
`(principal_id, creado_en, id)` para las réplicas y la cascada; `(foro_id, autor_id, creado_en, id)` y
el único parcial `participaciones_foro_una_principal` para lo de un alumno.

**Orden de bloqueo:** el de las entregas. Primero la fila de `tareas` del foro (`bloquearTareaParaEntregar`,
de `db/entregas.ts`), después la de `entregas` (`bloquearEntrega`) y al final `participaciones_foro`.

- Publicar la principal: tareas y entrega; dos principales del mismo alumno quedan en serie y la
  segunda responde `409 PARTICIPACION_YA_PUBLICADA` (el índice único parcial es la red de seguridad).
- Replicar: solo la fila de `tareas`; si el admin borró la principal en medio, la llave foránea da un
  `P2003` que `traducirErrorPrisma` traduce con `alFaltarReferencia` a `404 PARTICIPACION_NO_ENCONTRADA`.
- Calificar: `calificarEntrega` con `tipo: "foro"`, sin cambio.

**Borrar una participación (`borrarParticipacion`, FORO-01b, §D-11):** solo el admin
(`puedeBorrarParticipacion`). Toma la fila de `tareas`; si es una principal, la de la entrega de su
autor y vuelve a leer la principal después del bloqueo (dos borrados de la misma principal: el segundo
responde `404` sin tocar la entrega). `efectoDeBorrarPrincipal` (`core/foros/participacion.ts`) decide:
una calificada se conserva entera; una entregada vuelve a `asignado`, sin fecha ni retraso, con la
versión siguiente. Las réplicas caen en cascada con `participacionForo.deleteMany`.

**`alFaltarReferencia` (`db/errores.ts`):** opcional en `traducirErrorPrisma`; traduce un `P2003` (o
`23503` del driver adapter). Sin la opción, el error se relanza como siempre.

**"Actividades", temas y categorías (FORO-01b):** `listarTrabajo` acepta la sección
`"actividades-con-foros"` (de `?seccion=actividades&conForos=si`): tareas y foros, también como cursor.
`TIPOS_CON_TEMA` de `db/temas.ts` suma `foro`: el total sin sección lo cuenta y mover un foro de tema sube
`tareas.version`; la sección `actividades` sigue contando solo tareas. En `db/categorias.ts`, el `409
CATEGORIA_CON_TAREAS` habla de "actividades" si entre ellas hay foros (con solo tareas, el texto de
siempre).

**Gradebook (FORO-01b, §D-6):** `SELECT_TAREA` lee también `publicaciones.tipo` y `ColumnaDelGradebookDb`
gana `tipo` (`"tarea"` o `"foro"`); ninguna consulta cambia.

## Las clases en vivo de una clase en `db/sesiones-en-vivo.ts` y `CLASE_POR_COMENZAR` en `queue` (ENVIVO-01b, §D-4 y §E2.2)

- **Sin SQL propio** (E6 no cambia): programar, editar y cancelar toman la fila de la clase con
  `bloquearClase` (`db/bloqueo-clase.ts`) y después leen la sesión con Prisma dentro de la clase de la
  ruta; una sesión de otra clase es `404 SESION_NO_ENCONTRADA`, sin escribir ni encolar. Con la clase
  bloqueada, dos ediciones con la misma versión quedan en serie: una 200 y otra `409 SESION_MODIFICADA`.
- **`meeting_id`:** lo genera el adaptador al insertar, `randomBytes(16).toString("base64url")` (128
  bits, S-05); nunca sale en una respuesta.
- **`termina_en`:** `core/envivo/sesiones.ts` la calcula (`terminaEn`) y el adaptador la escribe al
  programar y la recalcula al editar, en la misma transacción; la ata el `CHECK`
  `sesiones_en_vivo_termina_en`. Próximas es `termina_en >= ahora` (por inicio e id ascendentes) y
  pasadas, `termina_en < ahora` (descendentes).
- **El trabajo diferido (regla 8):** el adaptador no importa `queue`; el handler pasa callbacks que
  reciben el `sql` de la transacción. Programar encola `CLASE_POR_COMENZAR` (15 minutos antes, o ya si
  ese momento pasó) con su id en `trabajo_id`. Editar el inicio lo cancela y encola otro con un id
  nuevo; editar solo el título o la duración no lo toca. Cancelar borra la fila con `deleteMany` y
  cancela el trabajo vigente. Una sesión abierta no se edita ni se cancela (`409 SESION_YA_INICIADA`).
- **El grupo de una clase (ENVIVO-01d2a, DH-57 a):** `contarGrupoDeLaClase` es un `inscripcion.count`
  con `usuario: { activo: true }` (los alumnos inscritos con cuenta activa, también los restringidos),
  por la llave de `inscripciones` y la de `usuarios`; sin SQL propio. El handler lo pide al abrir el
  aula y al decidir a cada asistente.
- **La entrada:** `leerSesionParaEntrar` (lectura simple dentro de la clase) y, después de que el
  proveedor abrió el aula, `marcarSesionAbierta` (un `updateMany` de `abierta_en`; `false` si la sesión
  ya no existe, y el handler responde `404` sin firmar, N-09).
- **La lista** (`listarSesiones`) corre en la instantánea única: la fila del cursor (con su posición,
  `cursorInicio`, comparada como texto) y la página.
- **`queue/colas.ts`:** `CLASE_POR_COMENZAR` (`core/eventos/envivo.ts`, datos `{ sesionEnVivoId }`)
  con la política de los avisos: 3 reintentos, 7 días y la cola de fallidos de los avisos. Sin
  consumidor hasta NOTIFICACIONES.

## Las salas del administrador en `db/salas.ts` y «Próximas» en `db/proximas.ts` (ENVIVO-01c, §D-4 y §E4.3)

- **`db/salas.ts`, sin SQL propio** (E6 solo suma `proximas.ts`): una sala es una fila de
  `sesiones_en_vivo` con `clase_id` nulo; toda consulta lo exige, así que el id de una sesión de una
  clase no es una sala. El `meeting_id` se genera aquí, `randomBytes(16).toString("base64url")`.
- **El candado de la sala:** `bloquearSala` es un `updateMany` de `actualizado_en` sobre la fila de la
  sala (`FOR NO KEY UPDATE`, como `bloquearClase`). Editar y borrar lo toman **antes** de leer el
  `trabajo_id`, `abierta_en` y la versión; la entrada del admin (`marcarSalaAbierta`) espera ese mismo
  candado, así que editar, borrar y abrir la misma sala quedan en serie. Orden de bloqueo: la sala,
  después sus invitaciones (y en 01d, su grabación). Si el `updateMany` o el `deleteMany`
  condicionado no toca filas, se relee la sala y `motivoSinFilasAfectadas(fila, "sala")` decide.
- **Los invitados:** una consulta cuenta las clases activas y otra las personas activas que no son el
  admin; `validarInvitados` (`core/envivo/salas.ts`) decide. Si una clase invitada se borra entre la
  validación y el `createMany`, la llave foránea se traduce con `traducirErrorPrisma(...,
{ alFaltarReferencia })` al mismo `400 VALIDACION` (H-02). Editar reemplaza las invitaciones por
  diferencia (`reemplazarInvitaciones`, con `diferenciaDeInvitados` de `core/envivo/salas.ts`), en la
  misma transacción y con la sala ya bloqueada: se crean primero las que entran (`createMany`), se
  borran después, por id, las que salen (`deleteMany`), y las que se conservan no se tocan. Así la
  edición nunca toma la fila de una invitación a una clase y después pide esa clase por la llave
  foránea, el orden inverso al del borrado definitivo de una clase (T-10).
- **El sexto paso:** `buscarDatosDeInvitacion(salaId, usuarioId)`, un `findFirst` con filtros de
  relación: la sala con `clase_id` nulo y, si existe, si la persona está invitada directamente o por
  una clase activa donde está inscrita o es maestra.
- **Las lecturas:** `leerSala` (la sala con sus invitados) y `listarSalas` (por momento, con la fila
  del cursor leída con `clase_id` nulo y comprobada con el filtro del momento) corren en la instantánea
  única.
- **`db/proximas.ts`:** `listarProximas` es una sola consulta `$queryRaw` parametrizada con
  `UNION ALL`: las sesiones de las clases activas de la persona (inscrita o maestra) y las salas que la
  invitan (directo o por una de esas clases), con `termina_en >= ahora AND inicio <= ahora + 7 días`,
  ordenadas por inicio e id, con `LIMIT`.
- **El grupo de una sala (ENVIVO-01d2a, DH-57 a):** `contarGrupoDeLaSala` es una sola sentencia
  `$queryRaw` parametrizada (`sentenciaParaContarGrupoDeLaSala`, exportada para su `EXPLAIN`): las
  personas distintas (`UNION`) con cuenta activa que no son administración, entre las invitadas una
  por una, los alumnos de las clases activas invitadas y sus maestros. Llega a `invitaciones_de_sala`
  por un índice que empieza por `sesion_id` y a las demás tablas por su llave, sin consulta por fila
  (VIVO-1D2A-05, §E-01d2.P).

## La clase terminada fuera de «Próximas»: `cerrada_en` y el cierre de aulas (ENVIVO-01d2b, §E-01d2.2 y §E-01d2.3; DH-29 a, con DH-55, DH-56 y DH-59 a)

- **La marca:** `sesiones_en_vivo.cerrada_en` (migración `envivo_01d2_cerrada_en`, con el `CHECK`
  `sesiones_en_vivo_cerrada_tras_abrir` y el índice parcial `sesiones_en_vivo_abiertas_sin_cerrar_idx`
  sobre `(termina_en, id)`). La pone el cierre del worker y la borra la entrada de un moderador:
  `marcarSesionAbierta` y `marcarSalaAbierta` escriben `{ abiertaEn: ahora, cerradaEn: null }` en la
  misma sentencia de antes. `abierta_en` es la última entrada de un moderador, o la hora de la corrida
  del cierre que vio el aula en uso después de la hora de la clase.
- **Las listas:** «Próximas» de los inicios (`proximas.ts`) suma `AND s.cerrada_en IS NULL` en sus
  dos ramas. La lista de una clase y la de las salas usan `filtroDelMomento`
  (`db/sesiones-en-vivo.ts`, el mismo que `esDelMomento` de `core/`): próximas, `termina_en >= ahora`
  y sin cerrar; anteriores, `termina_en < ahora` o cerrada. La fila del cursor se lee con `cerradaEn`:
  una sesión que se cierra entre dos páginas da el `400` del cursor. Los índices de las listas no
  cambian: la condición nueva se lee en la fila. Ninguna respuesta lleva `cerradaEn`.
- **Las candidatas** (`db/grabaciones.ts`, `leerAulasPorCerrar`): una sola sentencia parametrizada
  (`sentenciaParaLeerAulasPorCerrar`, exportada para su `EXPLAIN`, VIVO-1D2B-01): abiertas, sin
  cerrar, con `termina_en >= ahora`, abiertas y empezadas antes del corte, por `(termina_en, id)`
  después de la marcadora, con `LIMIT`. Sale del índice parcial en su orden, sin ordenar.
- **Las dos escrituras** (`cerrarAulas` y `anotarAulasEnUso`, en el mismo archivo): una sentencia
  `UPDATE … WHERE id IN (SELECT … ORDER BY id FOR NO KEY UPDATE SKIP LOCKED)` por página, sin
  transacción alrededor, que vuelve a comprobar sobre la fila tomada lo que decidió la regla: el
  cierre, `cerrada_en IS NULL AND abierta_en < corte AND abierta_en >= inicio`; la anotación,
  `cerrada_en IS NULL AND abierta_en < inicio AND inicio <= corte`. Una fila tomada por otra
  transacción (la entrada de un moderador, el borrado definitivo de su clase) se salta y se revisa en
  la corrida siguiente: nunca esperan. Las dos columnas que escriben no son llave, así que no chocan
  con el `FOR KEY SHARE` de las llaves foráneas del registro de grabaciones.
- **El orden de bloqueo:** cerrar y anotar toman solo las filas de `sesiones_en_vivo` de la página,
  en orden de `id`, sin esperar; no forman ciclo con nadie.
- **Las grabaciones no cambian:** `leerSesionesParaSondeo` sigue leyendo por `abierta_en` en los
  últimos 30 días, cerradas o no.

## Las series de clases en vivo en `db/series-en-vivo.ts` (ENVIVO-01ja, §E10)

- **El modelo:** una serie es una fila de `series_en_vivo` (la clase, los días como mapa de bits con
  el `CHECK series_en_vivo_dias`, la fecha de fin `hasta` como `DATE` local, la zona IANA `zona` con
  que se programó, con `series_en_vivo_zona`, y su `version`). Cada fecha es una fila propia de
  `sesiones_en_vivo` con `serie_id` (`ON DELETE SET NULL`), su `meeting_id`, su trabajo
  `CLASE_POR_COMENZAR`, su entrada y su grabación. El `CHECK sesiones_en_vivo_serie_solo_en_clase`
  impide que una sala tenga serie. La serie cae en cascada con su clase.
- **Programar** (`programarSerie`): `bloquearClase`; `planearSerieNueva` de `core/` (título,
  duración y fechas, en la zona del cuerpo); el `create` de la serie; **un** `createMany` con todas
  las sesiones; y **un** `alGuardar` con todos los avisos, que el handler encola con **un**
  `encolarVarios` y el `sql` de la transacción.
- **Cambiar «esta y las siguientes»** (`editarSiguientes`): `bloquearClase`; el ancla dentro de la
  clase, con su serie, decidida por `decidirOperacionDeCola` (404, `SESION_SIN_SERIE`,
  `SESION_YA_INICIADA`, `SESION_TERMINADA` y `SERIE_MODIFICADA`, en ese orden); las candidatas (de la
  serie, desde el inicio del ancla, sin abrir y sin terminar: `termina_en >= ahora`, el borde de
  «Próximas») y **un** `deleteMany` por esos ids con `abierta_en IS NULL`; las que quedan de la
  serie desde el inicio del día del ancla en su zona; un `planearCola` en la **zona guardada** de
  la serie, con las fechas de las que quedan como ocupadas;
  **un** `createMany`; el `updateMany` de la serie condicionado a la versión leída; y **un**
  `alReprogramar` con los trabajos de las borradas y los avisos nuevos (un `cancelarVarios` y un
  `encolarVarios`).
- **Cancelar «esta y las siguientes»** (`cancelarSiguientes`): lo mismo sin crear; si no se borró
  ninguna (el ancla se abrió en medio), `motivoSinFilasAfectadas` con el ancla releída; la última
  sesión de la serie (`ORDER BY inicio DESC LIMIT 1`) da su nueva `hasta` en la zona de la serie, o
  la serie se borra si no le queda ninguna; y **un** `alCancelar` (un `cancelarVarios`).
- **Las abiertas y las terminadas sin abrir de la cola se conservan** (DH-66 (a); T-54) con su
  trabajo, se cuentan como conservadas, y su fecha no se repite. Una que alguien abre mientras la
  cola espera su fila no la borra el `deleteMany` (vuelve a evaluar `abierta_en IS NULL` sobre la
  fila confirmada) y se cuenta como conservada.
- **Número fijo de sentencias** por operación, sin importar cuántas sesiones toque, y ninguna
  consulta dentro de un ciclo. Sin SQL propio ni `instantaneaUnica`. Las dos lecturas de la cola usan
  `sesiones_en_vivo_serie_id_inicio_idx`.
- **El orden de bloqueo:** la fila de la clase, después las sesiones y después la serie; el mismo del
  borrado definitivo, sin ciclo. `db/sesiones-en-vivo.ts` exporta `nuevoMeetingId` y su
  `SELECT_SESION` trae la serie de cada sesión (`vistaDeSesion` la agrega solo si la hay).
