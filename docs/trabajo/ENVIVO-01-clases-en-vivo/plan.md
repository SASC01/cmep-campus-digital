# Plan — ENVIVO-01 · clases en vivo con BigBlueButton
Estado: **LISTO para 01d (Enmienda de arranque de 01d, 2026-11-30: §E-01d; rama `feat/envivo-02-grabaciones-y-recurrentes` desde `9271877`; orden 01d → 01g2 → 01e → 01i confirmado, sin PARADA; arranca con DH-27 a DH-32 decididas y D-01 aprobado; la PARADA-1 solo si DH-29 es a, y su migración no es de 01d); 01a a 01h2 fusionadas en `main` (PR #41). Antes: LISTO para 01h2 (Enmienda 9, 2026-11-26, corregida con M-01, N-01 y N-02 del manager: §E9, correcciones de la comprobación humana antes del PR; arranca con DH-24, DH-25 y DH-26 decididas, §E9.7; sin PARADA ni textos nuevos); 01h cerrada (`b4e0493`, `2e6f273`). Antes: LISTO para 01h (Enmienda 8, 2026-11-25: §E8; arranca con la aprobación en bloque de S-01 a S-30 y las decisiones DH-21 a DH-23, §E8.8; sin PARADA); 01g1 cerrada (`9ddd0e8`). Grabaciones (§E8.9, decisión del humano del 2026-11-25): 01d, 01e, 01g2 e 01i ya no esperan al proveedor y van después de 01h, con su enmienda de arranque; sin PARADA. Antes: LISTO para 01g1 (Enmienda 7, 2026-11-25: §E7) y 01h; 01f cerrada (`75dc22e`). Antes: LISTO para 01f (§E6.B escrita y corregida con K-01 a K-09), 01g1 y 01h; 01d, 01e, 01g2 y 01i EN ESPERA del proveedor (PARADA de §D-1: la API no lista el MP4; decisiones del humano sobre grabaciones en §E6.8). Enmienda 6 (2026-11-24)**: 01c2 cerrada (`c4b0c03`); comprobación 2 pasa, comprobación 3 no (PARADA; el humano pregunta al proveedor); §E6 manda en lo que toca. Antes: **LISTO, Enmienda 5 (2026-11-23)**: 01c cerrada (`3b70f0f`); la corrección ENVIVO-01c2 (§E5) va antes de 01d; §E5 manda en lo que toca. Antes: **LISTO, Enmienda 4 (2026-11-23)**: 01b cerrada (`601332e`); 01c lista con §E4, que manda sobre §E3, §E2 y §E1 en lo de 01c. Antes: **LISTO, Enmienda 3 (2026-11-18)**: aprobado por escrito por el humano el 2026-11-17 (PB-1 a, PB-2 a y las DH en a); 01a cerrada (`fff958a`); 01b lista con §E3, que manda sobre §E2 y §E1; 01d condicionada a las comprobaciones 2 y 3 (PARADA si fallan). Antes: **BLOQUEADO (parcial), Enmienda 2 (2026-11-17)** (§E2 manda sobre §E1); antes, Enmienda 1 (2026-11-17) sobre la revisión del manager; lo vigente para la aprobación está en §E1.1 a §E1.3. Antes (versión original): ENVIVO-01a, 01b y 01c están **LISTOS** y pueden aprobarse y arrancar ya. ENVIVO-01d espera **PB-1** y el resultado de las tres comprobaciones (§D-1); ENVIVO-01e espera **PB-2**. Las subentregas de frontend (01f a 01i) dependen de las de backend y llevan una enmienda corta de arranque (§D-R0). Las DH-01 a DH-18 traen una opción por omisión y no bloquean: el plan está escrito con la recomendada.
Carril: **sensible** (migración de Prisma en 01b; `middleware/` en 01c, por el sexto paso de las salas; `infra/` en 01a, por el retiro de LiveKit; restricción de acceso: el alumno restringido no obtiene entrada ni grabaciones). Aprobación **explícita y por escrito** del humano.
Requisitos: RF-20 y RF-22 (en parte, abajo), RF-23, RF-40, RF-41, RF-42 (en parte), RF-63 (el bloque de grabaciones), RF-75, RF-76, RF-77; RN-03 (alumno restringido), RN-10 (clase archivada y borrado definitivo), RN-12; RNF-06, RNF-09, RNF-10; PRD §6 (vistas "Desde DOCS-05"); PRD §11, preguntas 7, 9 y 18 a 22 (las que cierra este plan, en "Preguntas bloqueantes" y "Decisiones para el humano").

Rama: `feat/envivo-01-clases-en-vivo`, creada desde `main` = **`21de3c3`** (merge de FORO-01, PR #40). Base de "No se toca": **`21de3c3`**, fuera de los paquetes y, dentro de ellos, para 01a; para las siguientes, dentro de los paquetes, el commit de la subentrega anterior (`AGENTS.md`, "Commits y cierre de subentregas"). El plan se leyó contra el árbol de `d03368b`; los paquetes no cambiaron entre `d03368b` y `21de3c3` (dato del orquestador). `docs/trabajo/DEPLOY-investigacion-vps.md` es del humano y `docs/trabajo/ENVIVO-01-clases-en-vivo/aprobacion.md` es del orquestador: este plan no los toca.

**Proveedor (regla 11), aprobación escrita del humano, literal:** "Apruebo Aulas en Vivo como proveedor alojado de BigBlueButton para desarrollo, con su plan gratuito. Para producción siguen pendientes la aprobación del gasto por el cliente y la cuenta a nombre del colegio; no la doy por aprobada." Así, en este plan Aulas en Vivo está aprobado **solo para desarrollo**. Nada del plan da por aprobada la producción ni propone pasos contra `prod`: la cuenta del colegio, su URL y su secreto en el servidor, el aviso de grabación lista conectado a la URL pública y la grabación de punta a punta son de DEPLOY, como pendientes (§"Documentos a actualizar", fila de `ESTADO.md` §3). `BBB_URL` y `BBB_SECRET` de la cuenta de prueba ya están en `backend/.env`, puestos por el humano; ningún agente los lee, los pide ni los escribe.

Prefijo de los ids de las pruebas: **`VIVO-`** (las del programador, `VIVO-1A01`…; las del tester, `ATQ-VIVO-…`). `rg "\b(ENV|VIVO|EV1)-[0-9A-Z]" backend frontend shared` no da ninguna coincidencia hoy.

Entrada de diseño aprobada: `docs/trabajo/ENVIVO-investigacion-bigbluebutton.md` (citada como "inv. §n"). Decisiones que este plan no reabre: BigBlueButton por su API con un proveedor alojado detrás de `adapters/live` (D-33); LiveKit descartado y retirado en la primera subentrega (DH-03 a de DOCS-05); las grabaciones se copian a nuestro almacenamiento y quedan ligadas a su clase; nada se borra automáticamente y solo el administrador borra grabaciones; la clase vinculada recibe las grabaciones en cuanto están listas; en `dev` no hay URL pública y las grabaciones se recuperan por sondeo; la plataforma sale sin NOTIFICACIONES; fuera de `prod` no sale un correo real y las pruebas nunca llaman al proveedor.

## §E-01d. Enmienda de arranque de 01d (2026-11-30): grabaciones con el reproductor provisional
Rama `feat/envivo-02-grabaciones-y-recurrentes` desde `main` = **`9271877`** (PR #41 fusionado, 01a a 01h2); base de "No se toca": `9271877`. Fuentes: `aprobacion.md`, "Decisiones del humano del 2026-11-30", "Segunda respuesta del proveedor (2026-11-25)", "Respuesta del proveedor sobre el MP4 (2026-11-25)" y "Comprobación humana… (2026-11-26)" (B8, B9 y F); `docs/trabajo/ENVIVO-investigacion-bigbluebutton.md` §11.2 (**§11.2 B, la copia del paquete «Presentación», queda descartada**); §E8.9, §E6.8, §D-3, §D-4, §D-6 y las filas de `docs/ESTADO.md` §3 con destino en 01d. **§E-01d manda sobre lo anterior en lo que toca a 01d, 01g2, 01e e 01i.** La Enmienda 10 (clases recurrentes) no se escribe aquí. Búsquedas con la exclusión de §E1.4. Ningún dato de la cuenta del proveedor, ningún número de ticket ni dominio: «el reproductor del proveedor».

**El orden 01d → 01g2 → 01e → 01i se puede. Sin PARADA por el orden.** Verificado contra el plan y el código de `9271877`:
- 01g2 (el bloque «Grabaciones» de Recursos) solo necesita las rutas 13 y 14, que trae 01d. La tabla `grabaciones_de_clase` y `clases_vinculadas` ya existen desde la migración de 01b (`20261118190710_envivo_01_clases_en_vivo`), y la ruta 13 lista por `grabaciones_de_clase` sin mirar de dónde vino cada referencia.
- 01e suma referencias de una clase vinculada (`copiarReferenciasDeOrigen`, al vincular) y 01d ya las inserta al registrar (§E-01d.2): la lista de 01g2 muestra las de la vinculada **sin cambiar el frontend**.
- 01i (las pantallas del admin) necesita las rutas 15 y 17 (01d) y las de vínculos (19 a 21, 01e): va después de las dos.
- **Lo que vive entre 01d y 01e, aceptado y dicho:** borrar una clase definitivamente (ADMIN-01) todavía no cuenta ni borra sus grabaciones (DH-10 llega con 01e). Sus sesiones se borran en cascada, las grabaciones quedan sin sesión (`SET NULL`) y sin referencias, visibles solo para el admin (ruta 15) y en el proveedor. No pierde datos ni da 500.

| Sub. | Qué trae | Rutas | Qué ve la persona al cerrarla |
|---|---|---|---|
| **01d** (backend) | El sondeo periódico de `getRecordings`, el registro de cada grabación en estado provisional (con sus referencias a la clase y a sus vinculadas), el contrato de reproducción, los puertos del proveedor y del MP4 (este con su adaptador por omisión «no disponible»), la lista y el borrado del admin | 13, 14, 15 y 17 | Nada en pantalla: la API ya responde las grabaciones de cada clase |
| **01g2** (frontend) | El bloque «Grabaciones» en Recursos, con el reproductor del proveedor incrustado y «Abrir en otra pestaña» | (13, 14) | **Aquí se ve por primera vez el reproductor en una clase:** el alumno, el maestro y el admin, en Recursos de la clase que grabó |
| **01e** (backend) | Vínculos (19 a 21), el borrado definitivo con grabaciones (DH-10) y los recursos compartidos (PB-2 a) | 19, 20 y 21 | Con un vínculo hecho por la API, la vinculada ve en su bloque las grabaciones de su origen; el vínculo desde la pantalla llega con 01i |
| **01i** (frontend) | «En vivo» del admin: grabaciones (lista y «Borrar») y clases vinculadas; el conteo del borrado | (15, 17, 19 a 21) | El admin ve todas las grabaciones, las borra y vincula clases |

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | El orden y el alcance (arriba) | — |
| 2 | Diseño de 01d: sondeo, registro, contrato de reproducción, puertos, borrado | §E-01d.1 a §E-01d.3 |
| 3 | El `iframe` (para 01g2): de dónde sale la URL, seguridad, aislamiento, qué se detecta | §E-01d.4 |
| 4 | Las respuestas del proveedor (a a f), B8, cupo por grupo y `logoutURL` | §E-01d.5 |
| 5 | "Se toca" (30), "No se toca", listas cerradas (matriz y E6), C-33 a C-36 y C-34b (el título de `lecturas-fx-r1`), vigiladas, inventarios y las notas de `ESTADO.md` con destino 01d | §E-01d.6 |
| R | Corrección de la revisión del manager (2026-11-30): M-01 (`shared/src/index.ts`, E6, las pruebas que leen el código, `origen`, las notas D-1 a O-19), M-02 (las fallas del sondeo y los logs), M-03 (el orden de bloqueo), N-01 a N-05 y las notas de 01d2 | §E-01d.1 a §E-01d.8 |
| 6 | Autorización, pruebas `VIVO-1D…`, textos, comprobación humana | §E-01d.7 |
| 7 | Decisiones para el humano (DH-27 a DH-32) y la PARADA propuesta (solo si se elige B8) | §E-01d.8 |

**Lo que el humano aprueba, en llano:** 01d es solo del servidor. Cada 10 minutos la plataforma le pregunta al proveedor por las grabaciones de las clases que se abrieron en los últimos 30 días y registra cada una en su clase (y en las clases vinculadas). Al pedir una, el servidor dice cómo reproducirla: hoy, con el reproductor del proveedor; cuando llegue el MP4, con nuestra copia, sin que cambie la pantalla. El reproductor se ve por primera vez en 01g2, en Recursos de cada clase. Nada se borra del proveedor sin copia verificada. Hay seis decisiones (DH-27 a DH-32); una de ellas (B8) pediría una migración nueva, que va como PARADA con su SQL.

### §E-01d.1. El sondeo y el registro (mecanismo principal; decisiones 2 de §E8.9 y a/b del 2026-11-30)
- **Una cola programada, `SONDEO_GRABACIONES`, cada 10 minutos** (`adapters/queue`: un `programar(nombre, cron)` nuevo sobre `schedule` de pg-boss, que sigue viviendo solo en `adapters/queue/index.ts`). El worker la consume con `batchSize` 1 (una corrida a la vez).
- **Qué pregunta:** las sesiones con `abierta_en` en los últimos 30 días (S-08; usa el índice parcial `sesiones_en_vivo_abiertas_idx`), **de clases y de salas** (nota de 01c para 01d), **leídas por páginas de 20 con marcadora (`abierta_en`, `id`)** (N-02, regla 4: ninguna lista sin paginar), y **una llamada por página**, con esos 20 `meetingID`, a un puerto nuevo `ProveedorDeGrabaciones.grabacionesDeReuniones(meetingIds)` (el tope de VIVO-1A09, 50, sigue como límite del adaptador; el sondeo usa 20 para acotar el tamaño de la respuesta, O-06). Por reunión y no por `recordID`: los `recordID` no se conocen hasta que el proveedor los publica, y la consulta por reunión es la de BigBlueButton estándar; la consulta por `recordID` (respuesta a) la usa la reproducción (§E-01d.2).
- **Las fallas del sondeo (M-02; excepción escrita a "en `workers/` un error se deja propagar"):** **solo** el `503 ENVIVO_NO_DISPONIBLE` del proveedor (red, tiempo agotado, respuesta ilegible o demasiado grande) termina la página sin error de trabajo: se registra **un aviso `warn` por página fallida** (`{ llamada: "getRecordings", reuniones: <cuántas> }` y la causa que ya limpia `envivoNoDisponible` de `bbb.ts`: sin la URL de la cuenta, el secreto, la firma, los `meetingID` ni los `recordID`), y el sondeo sigue con la página siguiente. Por qué: la siguiente corrida vuelve a preguntar a los 10 minutos por las mismas reuniones, y un reintento de pg-boss solo duplicaría la llamada; el aviso deja rastro si el proveedor falla días seguidos. **Todo lo demás se propaga** (la base de datos, un error de programación, lo inesperado) y pg-boss reintenta (3 veces, espera exponencial) y lo manda a fallidos, como manda `CLAUDE.md`. Lo fija VIVO-1D07.
- **El aviso de grabación lista** (`meta_bbb-recording-ready-url`): fuera de 01d. Nada depende de él; cuando exista, solo disparará una corrida del sondeo (respuesta b: su firma no está definida).
- **Registrar** (`registrarGrabaciones` en `adapters/db/grabaciones.ts`, una transacción): `createMany … skipDuplicates` por `record_id` de las grabaciones cuya reunión es una sesión nuestra (las demás se ignoran), en estado `pendiente` (el provisional, §E6.8), con `titulo` (el de la sesión), `grabada_en` (el inicio que da el proveedor), `duracion_segundos` y `clave_objeto = grabaciones/{id}.mp4` (fija desde el registro, `schema.prisma`); **y en la misma transacción, las referencias** de `grabaciones_de_clase` para la clase de la sesión y para todas sus vinculadas (activas y archivadas, N-08), con **un** `INSERT … SELECT … ON CONFLICT DO NOTHING`. Las de una sala no llevan referencias (§E1.8: una grabación de sala nunca aparece en una clase). Idempotente: otra corrida con la misma lista no crea nada. Una lápida (`borrada`) no se vuelve a registrar (`record_id` único).
- **Orden de bloqueo (M-03; el principio de T-10: primero la clase, después lo que cuelga de ella):** sin un bloqueo explícito habría un ciclo con el borrado definitivo de una clase: el registro insertaría en `grabaciones` (su llave `sesion_id` bloquea la **sesión**, que cuelga de la clase) y después en `grabaciones_de_clase` (su llave `clase_id` pide la **clase**), mientras el borrado (`adapters/db/borrado-de-clase.ts`) toma la clase `FOR UPDATE` y su cascada pide la sesión. Por eso **`registrarGrabaciones`, al empezar su transacción y antes de insertar nada, toma `FOR SHARE` las clases de las sesiones del grupo y las de sus vinculadas, en orden de `id`, en una sola sentencia** (`SELECT id FROM clases WHERE id = ANY($1::uuid[]) ORDER BY id FOR SHARE`, con las clases leídas antes, sin bloqueo, de `sesiones_en_vivo` y `clases_vinculadas`). La función se llama **`tomarClasesParaRegistrar`** (en `adapters/db/grabaciones.ts`), nunca `bloquearClase`: ese nombre solo se define en `bloqueo-clase.ts` (lo vigila `temas-01a-r1.ataque.test.ts`). **(M-04) Después de tomar los bloqueos, y dentro de la misma transacción, `registrarGrabaciones` vuelve a leer las sesiones del grupo por su `meeting_id` y las vinculadas de las clases bloqueadas**, y escribe solo con esa segunda lectura: una sesión que ya no existe (el borrado definitivo de su clase llegó primero y su cascada la borró) **no lleva `sesion_id`**: su grabación se registra con `sesion_id` nulo y sin referencias, nunca con el id de una sesión borrada, así que no hay error de llave (`23503`) ni reintentos; las referencias van solo a las clases que quedaron bloqueadas. Es el mismo resultado que si el registro hubiera llegado primero (la cascada deja `sesion_id` nulo): **un solo resultado en los dos órdenes**. Esa grabación la ve solo el administrador, en la ruta 15, con `origen: "sin-sesion"`; ninguna clase la muestra; **sigue en el proveedor** (no tiene copia y nada la borra de ahí, DH-28), y el sondeo siguiente ya no pregunta por su reunión (su sesión no existe). Así el registro toma primero al padre, como el borrado: si llega primero el borrado, el registro espera la clase y no ha tocado ninguna sesión; si llega primero el registro, el borrado espera la clase y la cascada encuentra las grabaciones ya escritas (su `sesion_id` pasa a nulo). Se usa `FOR SHARE` y no `FOR KEY SHARE` porque `FOR KEY SHARE` solo vive en `entregas.ts` y `referencias.ts` (lo vigilan `temas-01a-r1.ataque.test.ts:985` y `hilo-01c-r1.ataque.test.ts:718`); `FOR SHARE` choca además con el `FOR NO KEY UPDATE` de `bloquearClase` (programar o editar una clase en vivo), que también toma primero la clase: se serializan unos milisegundos, sin ciclo. Una sesión de sala no tiene clase: solo bloquea su sesión por la llave, y borrar una sala abierta no se puede (N-10). **01e** sigue la misma regla en `copiarReferenciasDeOrigen` (ya toma `bloquearClase` de las dos clases en orden de `id` antes del `INSERT … SELECT`, §D-4). Lo fija VIVO-1D09.
- **La copia** (decisión 4 de §E8.9): el puerto `FuenteDelVideo` (`core/envivo/fuentes-de-grabaciones.ts`) con `disponible: boolean` y `obtenerVideo(recordId)`, y su adaptador por omisión en `adapters/live/index.ts`, `disponible: false`. En cada corrida, **si y solo si `disponible` es verdadero**, el sondeo encola `COPIAR_GRABACION` por cada grabación `pendiente` (todas, también las anteriores: respuesta d). Con el adaptador por omisión no se encola nada. Lo que hace la copia (subir en flujo, verificar tamaño y tipo, marcar `lista`, el borrado en el proveedor N días después) es **DH-27**.

### §E-01d.2. El contrato de reproducción (la misma grabación cambia de reproductor sin tocar la interfaz)
- **La API decide cómo se reproduce; la interfaz no lo deduce.** La ruta 14 cambia de nombre y de respuesta **(corrige §D-3, ruta 14)**: `POST /api/clases/:claseId/grabaciones/:grabacionId/reproduccion` (sin cuerpo) responde `{ reproduccion: { tipo: "reproductor", url } }` mientras la grabación no tiene copia (`pendiente` o `fallida`), y `{ reproduccion: { tipo: "video", url, expiraEn } }` cuando está `lista` (la URL prefirmada de nuestro almacén, como la ruta 14 de §D-3). `shared/src/envivo.ts`: `reproduccionDeGrabacionSchema` es una unión por `tipo`. 01g2 pinta un `iframe` con `tipo: "reproductor"` y un `<video>` con `tipo: "video"`: cuando llegue el MP4, el servidor cambia el tipo y la pantalla no se toca.
- **La descarga:** `POST …/grabaciones/:grabacionId/descarga` **no entra en 01d**: solo tiene sentido con nuestra copia; llega con la subentrega del adaptador (DH-27). La lista dice si hay descarga (`descargable: boolean`, falso mientras no hay copia).
- **La URL del reproductor:** se pide al proveedor por `recordID` en cada petición de la ruta 14 (`ProveedorDeGrabaciones.reproductorDe(recordId)`, que lee el formato `presentation` de `getRecordings`); no se guarda (no hace falta columna, §E6.8) ni se escribe ningún dominio en código o pruebas. El servidor la valida (`https`; `http` solo fuera de production) y responde `Cache-Control: no-store`. **(N-01)** Además rechaza, como `409 GRABACION_NO_DISPONIBLE`, una URL cuyo origen sea el de la propia API (el de la petición): el `sandbox` de §E-01d.4 solo es seguro si el reproductor es de otro origen. La comparación con el origen de la página (`URL_PUBLICA_FRONTEND`) no entra en 01d, porque la API no lee esa variable (`config/` no se toca); va a DEPLOY junto con el origen del reproductor de configuración del `frame-src` (fila de `ESTADO.md` §3). Si el proveedor ya no la lista, `409 GRABACION_NO_DISPONIBLE` (D-01); si el proveedor falla, `503 ENVIVO_NO_DISPONIBLE`.
- **(M-02) La URL del reproductor y el `recordID` nunca van a un log**, ni al de la petición, ni al de una falla, ni al del worker: el handler no registra la respuesta, el adaptador registra solo la llamada (`getRecordings`) y el `messageKey`, y ningún `AppError` los lleva en su mensaje o su causa. Lo fija VIVO-1D05 con el log capturado.
- **La lista de una clase (ruta 13):** `GET /api/clases/:claseId/grabaciones?cursor=&limite=` (cursor con posición `grabadaEn`, como ADMIN-01), las de `grabaciones_de_clase` de esa clase cuyo estado no es `borrada`, de la más reciente a la más antigua (índice `grabaciones_de_clase_clase_id_grabada_en_idx`): `{ id, titulo, grabadaEn, duracionSegundos, provisional: boolean, descargable: boolean }`. Nunca `record_id`, `meeting_id`, `clave_objeto`, `tamano` ni estado de pago.
- **Riesgo aceptado (R-25), escrito:** mientras sea el reproductor del proveedor, la URL que devuelve la ruta 14 no lleva firma, contiene el identificador de la grabación y se puede compartir fuera de la clase; la plataforma solo la entrega a quien pasa la cadena de la ruta, pero no puede retirarla. **Es la única excepción** a «ningún cuerpo lleva `recordId`» de la plantilla de autorización.

### §E-01d.3. Las rutas del admin y el borrado
- **Ruta 15**, `GET /api/admin/grabaciones?antiguedad=todas|mas-de-un-ano&cursor=&cursorGrabadaEn=&limite=`, con **su propia marcadora** (id y `grabada_en` de la última fila; nota de 01c, T-11), nunca el recorrido de otra lista: `{ id, titulo, grabadaEn, duracionSegundos, provisional, clases: {id, nombre}[], origen: "clase" | "sala" | "sin-sesion" }` **(M-01: `origen` reemplaza a `deSala`)**. Cómo se calcula: `"clase"` si su sesión existe y tiene clase; `"sala"` si su sesión existe y no tiene clase; `"sin-sesion"` si `sesion_id` es nulo. Una sala con grabaciones no se puede borrar (solo se borra una sala que no se abrió, N-10, y una sala sin abrir no graba), así que `"sin-sesion"` solo sale del borrado definitivo de una clase antes de 01e (sus sesiones caen en cascada y la llave queda nula): **la nota de 01c sobre `borrarSala` con grabaciones queda resuelta** (no ocurre). Los mensajes de validación de `antiguedad`, `cursor`, `cursorGrabadaEn` y `limite` van **sin prefijo literal** (como `listaDeSesionesConsultaSchema`: `validarParametros` arma «campo: no es válido»), así que no tocan la lista de `errores-ch3-r2` (C-36).
- **Ruta 17**, `DELETE /api/admin/grabaciones/:grabacionId?confirmar=borrar`: lápida (`estado = 'borrada'`, conserva `record_id`, `titulo` y `grabada_en`; §E2.3) y `grabacionDeClase.deleteMany` de sus referencias, en una transacción. **Qué pasa en el proveedor es DH-28** (la advertencia del humano: nada se borra del proveedor sin copia verificada).
- **Rutas 16 (uso) y 18 (reintentar la copia)** **(corrige §D-3)**: hablan de nuestras copias; van con la copia (DH-27).

### §E-01d.4. El `iframe` (diseño fijado para 01g2)
- **La URL:** solo la de la ruta 14 (`tipo: "reproductor"`), que sale de `getRecordings`; ningún dominio en el código ni en las pruebas (las pruebas usan una URL de ejemplo propia).
- **Política de seguridad del frontend hoy:** no hay ninguna (`frontend/index.html` no lleva CSP, no hay `_headers` ni Caddyfile en `infra/`): el `iframe` carga. **Para DEPLOY:** si se agrega una CSP, su `frame-src` debe incluir el origen del reproductor del proveedor (de configuración, no del código); es un cambio de `infra/` o de la configuración de Cloudflare y lo decide el humano entonces (fila nueva de `ESTADO.md` §3).
- **Atributos:** `sandbox="allow-scripts allow-same-origin"`, `allow="fullscreen"` con `allowFullScreen`, `referrerPolicy="no-referrer"`, `loading="lazy"` y `title` («Reproductor de {título}»). Qué rompe cada uno: sin `allow-scripts`, el reproductor (una aplicación de JavaScript) queda en blanco; sin `allow-same-origin`, su origen se vuelve opaco y no puede leer sus propios archivos (diapositivas, audio, video); con los dos, sigue aislado de nuestra página porque es de otro origen. Sin `allow-popups` ni `allow-downloads`: el reproductor no abre ventanas ni descarga (no lo necesita). `no-referrer`: el proveedor no recibe la dirección de la página de la clase.
- **Qué se puede detectar y qué no:** un `iframe` de otro origen dispara `load` también cuando su página es un 403 o una página de error del navegador, y `error` no se dispara por un HTTP de error; su contenido no se puede leer. **No se puede saber de verdad si el reproductor cargó.** Lo que sí se detecta: que el proveedor ya no lista la grabación (la ruta 14 da D-01 antes de pintar el `iframe`) y que la ruta 14 falla (se pinta su error, no el `iframe`). Por eso, **para cumplir «un aviso claro y el enlace, no una caja en blanco»**, el aviso y el enlace **están siempre a la vista**, debajo del `iframe`, no condicionados a un error: «Si el reproductor no carga, ábrelo en otra pestaña.» y «Abrir en otra pestaña» (textos de 01g2).
- **«Abrir en otra pestaña»:** `<a href={url} target="_blank" rel="noopener noreferrer">`. El archivo de 01g2 que lo escriba entra en la lista revisada de `_blank` de `entregas-01d-r1.ataque.test.tsx:896-908` (un C-n de 01g2, como C-26).

### §E-01d.5. Las respuestas del proveedor, B8, el cupo y `logoutURL`
- **(a) Llamada por reunión y por `recordID`:** el sondeo va por reunión y la reproducción por `recordID` (§E-01d.1 y .2). Sin PARADA.
- **(b) Firma del aviso no definida:** el aviso queda fuera de 01d y, cuando exista, solo disparará el sondeo.
- **(c) `BBB_MP4_TOKEN`:** **no entra en 01d** (ningún código lo leería). Entra con el adaptador del MP4, como variable opcional, validada en `config/env.ts`, solo con su nombre vacío en `backend/.env.example` y este comentario, literal: «# Token de la API del MP4 del proveedor (Bearer). Va solo en backend/.env. El proveedor da uno predeterminado y se cambia desde su panel: al cambiarlo, ponlo aquí y reinicia la API y el worker; el anterior deja de servir.» Nunca en código ni pruebas (decisión 6).
- **(d) Copiar también las anteriores:** el diseño no lo impide: la copia se encola sobre **todas** las grabaciones `pendiente` (sin límite de antigüedad) cuando la fuente está disponible (§E-01d.1).
- **(e) Proteger los archivos del reproductor:** se descarta §11.2 B; el `iframe` siempre lleva el aviso y el enlace (§E-01d.4).
- **(f) Cupo por sala = tamaño del grupo + 3:** hoy `ENVIVO_CUPO_POR_SALA` es global (`config/envivo.ts`), `abrirSala` recibe ese cupo y suma 3 para los moderadores (`MODERADORES_POR_ENCIMA_DEL_CUPO`, `adapters/live/bbb.ts:29`), y la regla de sala llena (`decidirEntradaDeAsistente`) usa el mismo cupo. La propuesta: el cupo de cada sesión = alumnos inscritos de la clase (en una sala, las personas invitadas más los alumnos de las clases invitadas), con `ENVIVO_CUPO_POR_SALA` como tope; el proveedor recibe ese cupo + 3. Cambia: una consulta de conteo al entrar como moderador (y al decidir la entrada de un asistente), `core/envivo/entrada.ts` (`cupoDeLaSesion(grupo, tope)`) y los handlers de las rutas 5 y 11 (01b y 01c), sin migración. **No es de 01d** (no toca grabaciones): **DH-30**. Como el límite del proveedor es el total de las reuniones simultáneas, el cupo por sala solo evita que una sala gaste lugares que no necesita.
- **Retención en el proveedor:** con la copia verificada, borrar la del proveedor a los N días: **DH-31**.
- **B8 (la clase terminada sigue en «Próximas»):** con el sondeo, una llamada más por corrida, `getMeetings` (las reuniones que el proveedor tiene en curso, una sola llamada): toda sesión con `abierta_en`, todavía en su horario y que no aparece entre las reuniones en curso, se marca cerrada; «Próximas» y la lista de la clase la pasan a «Anteriores» aunque no haya llegado su hora de fin; «Iniciar» la vuelve a abrir y borra la marca. Pide **una columna nueva** (`termina_en` no se puede adelantar: su `CHECK` lo ata al inicio y la duración) y tocar las consultas de 01b y 01c (lista, cursor y «Próximas»). **DH-29, con la PARADA-1 y su SQL** (§E-01d.8).
- **B9 (`logoutURL`):** **DH-32**.

### §E-01d.6. "Se toca", "No se toca", lista cerrada, C-n, vigiladas e inventarios
**"Se toca": 30 archivos (corregido por M-01 y M-03)** (por `rg -n "grabacion|Grabacion|schedule|COLA_|sesiones-y-cadena|lecturas-fx|TABLA|POLITICAS|queryRaw|readFileSync|readdir" backend/src backend/test shared/src frontend/src/lib --glob '!**/.env' --glob '!**/.env.*'` y lectura de `bbb.ts`, `adapters/queue/index.ts`, `workers/index.ts`, `shared/src/index.ts` y la migración de 01b). Con la recomendada de DH-27 (la copia, fuera). **No se parte:** llega a 30 con `shared/src/index.ts` (los esquemas nuevos se exportan por nombre) y con la lista cerrada E6 (el SQL etiquetado del bloqueo de M-03); de los 30, cuatro son C-n de una línea y dos son listas cerradas de una línea. El único corte posible (el registro y el sondeo por un lado, las rutas por otro) dejaría una subentrega sin nada que la API pueda mostrar y otra que lee lo que la primera escribe; las dos tocarían los mismos `shared/`, `adapters/db/grabaciones.ts` y dobles.
1. `shared/src/envivo.ts` (esquemas de §E-01d.2 y .3; códigos D-01 y `GRABACION_NO_ENCONTRADA`)
2. `backend/src/core/envivo/grabaciones.ts` (nuevo: qué se registra, la ventana del sondeo, el tipo de reproducción por estado, la marcadora)
3. `backend/src/core/envivo/grabaciones.test.ts` (nuevo)
4. `backend/src/core/envivo/fuentes-de-grabaciones.ts` (nuevo: los puertos `ProveedorDeGrabaciones` y `FuenteDelVideo`, separados de `ProveedorDeAula`, que **no cambia**)
5. `backend/src/core/eventos/envivo.ts` (las colas `SONDEO_GRABACIONES` y `COPIAR_GRABACION` y sus datos)
6. `backend/src/core/eventos/envivo.test.ts`
7. `backend/src/adapters/live/bbb.ts` (`grabacionesDeReuniones` y `reproductorDe`, con el mismo lector de `getRecordings` de `listarGrabaciones`)
8. `backend/src/adapters/live/bbb.test.ts` (casos nuevos al final)
9. `backend/src/adapters/live/index.ts` (`crearProveedorDeGrabaciones`; la fuente del video por omisión, `disponible: false`)
10. `backend/src/adapters/db/grabaciones.ts` (nuevo)
11. `backend/src/adapters/db/index.ts`
12. `backend/src/adapters/queue/index.ts` (`programar`)
13. `backend/src/adapters/queue/colas.ts`
14. `backend/src/handlers/envivo/grabaciones.ts` (nuevo: rutas 13, 14, 15 y 17)
15. `backend/src/app.ts`
16. `backend/src/workers/envivo.ts` (nuevo: el sondeo; la copia solo encola si la fuente está disponible)
17. `backend/src/workers/index.ts`
18. `backend/src/worker.ts` (la programación del sondeo)
19. `backend/test/proveedor-de-aula-en-memoria.ts` (los dobles de los dos puertos nuevos)
20. `backend/test/ayudas-envivo.ts`
21. `backend/test/envivo-grabaciones.integracion.test.ts` (nuevo)
22. `backend/test/envivo-grabaciones-autorizacion.integracion.test.ts` (nuevo)
23. `backend/test/worker-envivo-grabaciones.integracion.test.ts` (nuevo)
24. `backend/test/clases-archivadas-matriz.integracion.test.ts` (**lista cerrada**, N-04: en `POLITICAS` se agregan **solo** `GET /api/clases/:claseId/grabaciones` y `POST /api/clases/:claseId/grabaciones/:grabacionId/reproduccion`, las dos `lectura`; el `HEAD` lo deriva la `TABLA` de la línea 132 sola, y agregarlo a mano lo repetiría)
25. `backend/test/sesiones-y-cadena.ataque.test.ts` (**C-33**)
26. `backend/test/lecturas-fx-r1.ataque.test.ts` (**C-34** y **C-34b**)
27. `backend/test/lecturas-fx-r2.ataque.test.ts` (**C-35**)
28. `frontend/src/lib/errores-ch3-r2.ataque.test.ts` (**C-36**)
29. `shared/src/index.ts` (M-01: exporta por nombre `shared/src/envivo.ts`; suma los esquemas, tipos y códigos nuevos)
30. `backend/test/bloqueo-usuario.integracion.test.ts` (**lista cerrada**, E6 de las líneas 697-737: `adapters/db/grabaciones.ts` usa SQL etiquetado (el `FOR SHARE` de M-03 y el `INSERT … SELECT` de las referencias): el título suma «grabaciones.ts» y la lista ordenada suma `"grabaciones.ts",` después de `"gestion-de-usuarios.ts",`, con el comentario «// ENVIVO-01d (§E-01d.1, M-03): grabaciones.ts (el FOR SHARE de las clases en orden de id antes de registrar, y las referencias con un INSERT … SELECT).»)

Más `docs/trabajo/ENVIVO-investigacion-bigbluebutton.md` (entra en el commit, decisión del humano) y las filas de `docs/ESTADO.md`, del orquestador, fuera del conteo.

**"No se toca"** (base `9271877`): `core/envivo/proveedor.ts` (`ProveedorDeAula`), `core/envivo/entrada.ts` y `sesiones.ts`, `handlers/envivo/sesiones.ts` y `salas.ts`, `adapters/db/sesiones-en-vivo.ts`, `salas.ts` y `proximas.ts`, `config/`, `middleware/`, `backend/prisma/` (sin migración en 01d), `infra/`, los `.env*`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, todo `frontend/src` salvo C-36, y toda otra `*.ataque`. Una prueba normal no inventariada en rojo en la ronda 0: **PARADA**.

**C-n (los aplica el tester):**
- **C-33, ronda 0** (texto fijo): `sesiones-y-cadena.ataque.test.ts:606-…`: el título suma «, ENVIVO-01b, ENVIVO-01c y ENVIVO-01d» en lugar de «, ENVIVO-01b y ENVIVO-01c»; la lista ordenada suma exactamente seis entradas, en su lugar alfabético: `"DELETE /api/admin/grabaciones/:grabacionId"`, `"GET /api/admin/grabaciones"`, `"GET /api/clases/:claseId/grabaciones"`, `"HEAD /api/admin/grabaciones"`, `"HEAD /api/clases/:claseId/grabaciones"` y `"POST /api/clases/:claseId/grabaciones/:grabacionId/reproduccion"`; el comentario suma: «ENVIVO-01d, C-33 (§E-01d.2 y .3, rutas 13, 14, 15 y 17): se agregan exactamente las 6 entradas de las grabaciones: GET y HEAD de /api/clases/:claseId/grabaciones; POST de /api/clases/:claseId/grabaciones/:grabacionId/reproduccion; GET y HEAD de /api/admin/grabaciones; DELETE de /api/admin/grabaciones/:grabacionId. Ninguna crea cuentas ni cambia roles y ninguna es pública.».
- **C-34, ronda 0 bis** (la cifra la da el código): `lecturas-fx-r1.ataque.test.ts:805-849`: suma `"adapters/db/grabaciones.ts:<n>",` en su orden (después de `exportacion-de-calificaciones.ts`), con el comentario «ENVIVO-01d, C-34 (§E-01d.6): listarGrabacionesDeClase, leerGrabacionDeClase y listarGrabacionesAdmin corren en la instantánea única. El conteo es del texto del archivo; el número lo declara el programador.».
- **C-34b, texto fijo** (lo aplica el tester antes del cierre de 01d; pedido por el manager en `revision.md`, "Verificación del resumen — ENVIVO-01d"): en `lecturas-fx-r1.ataque.test.ts:758`, el título del caso cambia; **ninguna aserción cambia**. La lista (líneas 805-853, con C-34 aplicada) suma 35 lecturas: 1 + 2 + 1 + 4 + 2 + 4 + 1 + 5 + 2 + **3** + 1 + 2 + 2 + 2 + 1 + 2. Como C-2 y C-6, se cambia solo el texto del título:
  - **Ancla** (aparece una sola vez): «la opción solo se puede activar dentro de adapters/db: ningún archivo fuera de adapters/db nombra enTransaccion, instantaneaUnica o isolationLevel, index.ts no reexporta enTransaccion, isolationLevel solo vive en cliente.ts y la opción solo se pide en las treinta y dos lecturas (cuatro de clases, una de clases archivadas, una del conteo de borrado, dos del muro, dos de tareas, cuatro de entregas, dos de calificaciones, dos de recursos, dos de dudas, una de la exportación, dos de gestión de usuarios, una de movimientos, cinco de foros, una de sesiones en vivo y dos de salas)»
  - **Título nuevo:** «la opción solo se puede activar dentro de adapters/db: ningún archivo fuera de adapters/db nombra enTransaccion, instantaneaUnica o isolationLevel, index.ts no reexporta enTransaccion, isolationLevel solo vive en cliente.ts y la opción solo se pide en las treinta y cinco lecturas (cuatro de clases, una de clases archivadas, una del conteo de borrado, dos del muro, dos de tareas, cuatro de entregas, dos de calificaciones, dos de recursos, dos de dudas, una de la exportación, dos de gestión de usuarios, una de movimientos, cinco de foros, una de sesiones en vivo, dos de salas y tres de grabaciones)»
- **C-35, ronda 0** (texto fijo): `lecturas-fx-r2.ataque.test.ts:976-1008`: el título cambia «sesiones en vivo e invitaciones de sala; nada borra» por «sesiones en vivo, invitaciones de sala y referencias de grabaciones; nada borra», y la lista suma `"grabacionDeClase",` después de `"duda",`, con el comentario «// ENVIVO-01d, C-35 (§E-01d.3): borrar una grabación deja su lápida y borra sus referencias con deleteMany.».
- **C-36, ronda 0** (texto fijo): `frontend/src/lib/errores-ch3-r2.ataque.test.ts:262-266`: suma `"grabacionId",` después de `"salaId",`, con el comentario «// ENVIVO-01d, C-36 (§E-01d.2): el prefijo de grabacionIdSchema de shared/src/envivo.ts; quitarRutaDelMensaje deja texto legible.».

**Vigiladas:** `arquitectura-cuentas-r1.ataque.test.ts:50` y `:100` (pg-boss solo en `adapters/queue/index.ts`; los archivos nuevos de `workers/` y `core/eventos/`, sin `console.` ni `estadoPago`); `higiene-de-pruebas.integracion.test.ts` (ningún `.addHook(` ni `$transaction` nuevos; un bloqueo de tabla en una prueba lleva `NOWAIT`); `muro-c-r1.ataque.test.ts:633` (las colas de aviso no se nombran fuera de sus archivos); `lecturas-fx-r2.ataque.test.ts` (ningún `DELETE FROM`, tampoco en comentarios); `temas-01a-r3.ataque.test.ts:426` (sin `$queryRawUnsafe`); `bbb-01a-r1/r2/r3.ataque` y `bbb-01c2-r1.ataque` (las fallas del proveedor, 503 sin la URL ni el secreto; la firma con `+`); `envivo-salas.integracion.test.ts:740` (VIVO-1C34) y `envivo-sesiones.integracion.test.ts:198` (VIVO-1B06), que leen `handlers/envivo/salas.ts` y `sesiones.ts`: no cambian; el handler nuevo tiene su propia prueba de que todo `encolar` lleva el `sql` de su transacción. ATQ-VIVO-C01 (M-02 de 01c, en `envivo-01c-r1.ataque.test.ts:89`): no se toca; su nota queda para el retiro de compatibilidad. **(M-01) Pruebas que leen el código y ponen reglas al código nuevo** (por `rg -l "readFileSync|import.meta.glob|readdirSync" backend/test backend/src`):
- `calificaciones-estatico.test.ts`, CAL-1A18: `adapters/db/index.ts` no importa `adapters/queue`; los comentarios de `app.ts`, `adapters/db/index.ts` y `adapters/queue/colas.ts` no nombran `DELETE FROM`, `TRUNCATE`, `REPEATABLE READ` ni `instantaneaUnica: true`, y fuera de `adapters/db/` nadie nombra `enTransaccion`, `instantaneaUnica` ni `isolationLevel` (tampoco el worker ni el handler nuevos).
- `foros-estatico.test.ts`, FORO-1A51: en `app.ts`, `forosHandler` sigue después de `calificacionesHandler` (el handler de grabaciones se registra en cualquier lugar que no cambie ese orden); FORO-1A53: las mismas palabras prohibidas en los comentarios de `app.ts` y `adapters/db/index.ts`.
- `envivo-01a-r1.ataque.test.ts`, ATQ-VIVO-30: `core/envivo/` solo importa de `core/` y de `@campus/shared` (vale para `grabaciones.ts` y `fuentes-de-grabaciones.ts`), y `adapters/live/bbb.ts` e `index.ts` no leen `process.env`.
- `temas-01a-r1.ataque.test.ts:985` y `hilo-01c-r1.ataque.test.ts:718`: ningún `FOR KEY SHARE` nuevo (por eso M-03 usa `FOR SHARE`).
- `bloqueo-usuario.integracion.test.ts` (E6): cambia, número 30.
Ninguna de las otras cambia.

**(M-01) Las notas de `ESTADO.md` §3 con destino 01d, una por una:**
- **D-1 (01a):** VIVO-1A09 se queda sobre `listarGrabaciones` (la función interna de lectura de `getRecordings`), y `grabacionesDeReuniones` reutiliza esa misma lectura; VIVO-1D02 suma los casos del método del puerto. Resuelta.
- **D-2 (01a):** el doble de `backend/test/proveedor-de-aula-en-memoria.ts` (número 19) suma grabaciones configurables por reunión, la URL del reproductor por `recordID`, fallas configurables y la fuente del video con `disponible` configurable. Resuelta.
- **O-06 (01a):** `pedir` de `bbb.ts` lee el cuerpo **con tope**: **4 MiB** (por encima, `503 ENVIVO_NO_DISPONIBLE` con la causa «respuesta demasiado grande», sin el cuerpo), y cancela el cuerpo de una respuesta no OK (`body.cancel()`). El tope cabe con holgura en un `getRecordings` de una página del sondeo: 20 reuniones (§E-01d.1), unas pocas grabaciones por reunión y unos pocos KB por grabación (cada una trae sus formatos y metadatos), menos de 1 MiB en el peor caso que se ve hoy; el adaptador conserva su límite de 50 reuniones por llamada (VIVO-1A09), y con 50 el tope sigue sobrando. Caso en VIVO-1D02. Resuelta.
- **O-14 (01a):** `createTimeDe` exige un valor mayor que 0 (`bbb.ts:159-161`), con su caso en VIVO-1D02. Resuelta (`bbb.ts` ya está en "Se toca").
- **O-17 (01a):** cerrada sin cambio: era la regla para leer un `Content-Type` no reconocido en la comprobación 3, que quedó resuelta por decisión del humano (el MP4 no llega por `getRecordings`; §E8.9).
- **O-19 (01a):** cerrada sin cambio: `firmasEnviadas` se queda (la usa el script de comprobaciones y no sale a ningún lado); quitarla no era obligatorio.
- **La de 01c sobre `borrarSala` con grabaciones:** resuelta en §E-01d.3 (`origen`; una sala con grabaciones no se puede borrar).
- **La de 01c sobre el orden «sala, después grabación» (T-10):** resuelta por M-03 (primero la clase).
- **La de 01c sobre VIVO-1C34 y VIVO-1B06:** en "Vigiladas", arriba.
- **La de 01c sobre `GET /admin/grabaciones` con su marcadora (T-11):** resuelta en §E-01d.3.
- **La de 01c sobre ATQ-VIVO-C01 (M-02):** no es de 01d (01d no toca las salas); se reasigna al retiro de compatibilidad.
- **La de 01g1 sobre `proximaClaseEnVivoSchema` como unión:** reasignada (§E-01d.8).
- **Las de las dos respuestas del proveedor y la del 2026-11-30:** resueltas en §E-01d.1 a .5 y §E-01d.8.

**Inventarios:** (1) pruebas que leen el código: las cuatro de los C-n, la matriz de archivadas y E6 (listas cerradas), y las reglas de M-01 en "Vigiladas". (2) Conducta por conteo: el consumidor del sondeo se registra con sus colas como parámetro (como `registrarConsumidores`, N-06), para no competir con `worker-consumidor` ni con `worker-correo-de-cuenta`; las pruebas del sondeo usan el doble y nunca llaman al proveedor. (3) Mutaciones que cambian lo que se ve: registrar (crea filas y referencias), borrar (lápida y referencias fuera); en el frontend, 01g2 e 01i. (4) Claves de caché: ninguna en 01d. (5) Listas paginadas con respuesta de mutación: ninguna. (6) El foco: sin interfaz en 01d.

### §E-01d.7. Autorización, pruebas, textos y comprobación humana
**Autorización (plantilla de §"Pruebas requeridas")**, un caso por ruta y actor (`VIVO-1D20` a `VIVO-1D29`): rutas 13 y 14, estudiante inscrito, maestro de la clase y admin pasan; sin token 401; cambio de contraseña pendiente 403; alumno restringido 403 `ACCESO_RESTRINGIDO`; clase ajena o inexistente 403 `SIN_ACCESO_A_LA_CLASE` con el mismo cuerpo; una grabación de otra clase o de una sala por la ruta de esta clase 404 `GRABACION_NO_ENCONTRADA` («Esa grabación ya no existe.», sin firmar ni preguntar al proveedor); clase archivada según la `TABLA` (`lectura`). Rutas 15 y 17: solo el admin; estudiante y maestro 403 `ROL_NO_PERMITIDO`. Ningún cuerpo lleva `estadoPago`, `accesoRestringido`, `meetingId`, `clave_objeto`, `checksum` ni `BBB_SECRET`; `recordId` solo dentro de la URL del reproductor de la ruta 14 (R-25).

**Pruebas requeridas:**
- **VIVO-1D01** (`core/envivo/grabaciones.test.ts`) La ventana del sondeo (30 días, por `abierta_en`), las páginas de 20 con su marcadora, qué grabaciones se registran (solo las de una reunión nuestra), el tipo de reproducción por estado (`pendiente` y `fallida`: reproductor; `lista`: video; `borrada`: no se reproduce), la marcadora de la ruta 15, el `origen` de una grabación (clase, sala, sin sesión) y el rechazo de una URL del reproductor del mismo origen que la API (N-01).
- **VIVO-1D02** (`bbb.test.ts`) `grabacionesDeReuniones` (varias, una sola, ninguna, con `<root>` y con `<response>`, entidades `&amp;`) y `reproductorDe` (el formato `presentation`; sin él, `null`; una URL que no es `https` en production, rechazada); los fallos dan 503 sin la URL ni el secreto. **O-06:** una respuesta de más de 4 MiB da 503 «respuesta demasiado grande» sin leerla entera; un no-OK cancela su cuerpo (espía de `body.cancel()`); una de 20 reuniones con varias grabaciones cada una cabe. **O-14:** `createTime` 0 se rechaza.
- **VIVO-1D03** (`envivo-grabaciones.integracion.test.ts`) Registrar: crea en `pendiente` con su clave fija y las referencias de la clase y de sus vinculadas (activas y archivadas); una de sala, sin referencias; otra corrida no duplica; una lápida no se vuelve a registrar; una reunión que no es nuestra se ignora.
- **VIVO-1D04** (ídem) La ruta 13: solo las de esa clase, sin las `borradas`, en orden, de 20 en 20 con la marcadora; `provisional` y `descargable` correctos.
- **VIVO-1D05** (ídem) La ruta 14: con el doble, `tipo: "reproductor"` y la URL del doble; `Cache-Control: no-store`; sin el formato, 409 D-01; una URL del doble con el origen de la API, 409 D-01 (N-01); el proveedor caído, 503; una `lista` (armada en la prueba), `tipo: "video"` con URL prefirmada de nuestro almacén. **(M-02)** Con el log de la API capturado (como las pruebas de `logs-*`), ni la URL del reproductor ni el `recordID` aparecen en ninguna línea, ni en la petición que responde 200 ni en la que responde 409 o 503.
- **VIVO-1D06** (ídem) Las rutas 15 y 17: la lista del admin con sus clases y las de sala; borrar deja la lápida, quita las referencias, ya no aparece en la 13 ni en la 15, y en el proveedor hace lo que decida DH-28.
- **VIVO-1D07** (`worker-envivo-grabaciones.integracion.test.ts`) El sondeo de punta a punta con el doble: una sesión abierta hace 2 días con una grabación publicada queda registrada; una abierta hace 31 días no se pregunta; con 45 sesiones, tres páginas y tres llamadas (20, 20 y 5); **(M-02)** el proveedor caído en una página: esa página no registra nada, el trabajo termina sin error, el log tiene **un** aviso `warn` con la llamada y el número de reuniones, sin la URL de la cuenta, el secreto, los `meetingID` ni los `recordID`, y las otras páginas sí se registran; una falla de la base (el doble del adaptador de la base lanza) **se propaga**: el trabajo falla y pg-boss lo reintenta; con la fuente «no disponible» no se encola ninguna copia; con un doble «disponible», se encola una copia por cada `pendiente`, también las de hace más de 30 días.
- **VIVO-1D08** (ídem) La programación: `SONDEO_GRABACIONES` existe con su cron y una sola corrida a la vez.
- **VIVO-1D09** (`envivo-grabaciones.integracion.test.ts`; M-03) El registro y el borrado definitivo de la clase de la sesión, a la vez, **en los dos órdenes de llegada**, con las ayudas de `backend/test/ayudas-concurrencia.ts` y las reglas de `AGENTS.md`, "Bloqueos en las pruebas": (a) el borrado retiene la clase `FOR UPDATE` dentro de una transacción con `timeout` explícito mayor que su espera; el registro se da por formado solo cuando `formadasDetrasDe` lo ve esperando **esa fila** de la clase (`wait_event` `transactionid` o `tuple`), y al soltar, el borrado termina 200 y el registro termina sin error (ni `40P01` ni `23503`), con **un solo resultado (M-04)**: la grabación queda registrada en `pendiente`, con `sesion_id` nulo y sin referencias; la ruta 15 la muestra con `origen: "sin-sesion"`; ninguna ruta 13 la lista; el doble del proveedor no recibió ningún borrado; y una segunda corrida del sondeo no la duplica ni pregunta por esa reunión; (b) el registro retiene su `FOR SHARE` de la clase (el doble del proveedor demora la escritura dentro de la transacción) y el borrado se forma detrás de esa fila; al soltar, los dos terminan, el borrado con 200 y las grabaciones con `sesion_id` nulo. En ninguno de los dos hay `40P01` ni 500 para el administrador. Ningún bloqueo de tabla.
- **VIVO-1D10** (ídem) Cada `encolar` de los handlers y workers nuevos lleva el `sql` de su transacción (como VIVO-1B06).
- **VIVO-1D20 a 1D29:** la autorización, arriba.

**Textos nuevos del servidor, para aprobar** (`shared/src/envivo.ts` o `core/`): **D-01** `GRABACION_NO_DISPONIBLE` 409 «No pudimos abrir esta grabación: el proveedor ya no la tiene.». Ya aprobado: `GRABACION_NO_ENCONTRADA` 404 «Esa grabación ya no existe.» (§D-3). Los de la interfaz («Grabaciones», «Provisional», «Si el reproductor no carga, ábrelo en otra pestaña.», «Abrir en otra pestaña», el vacío) los trae la enmienda de arranque de 01g2. **`DESIGN.md`:** nada en 01d (sin interfaz).

**Comprobación humana:** ninguna en 01d (no hay pantalla). La primera es la de 01g2: una clase en vivo grabada aparece en Recursos y el reproductor se ve incrustado, con el aviso y el enlace.

**Pasos y verificación (N-03; 01d toca `shared/`, `AGENTS.md`, "Si un encargo toca `shared/`"):** (1) el orquestador lleva DH-27 a DH-32 y D-01 al humano; (2) programador, en el orden de `CLAUDE.md`: `shared/src/envivo.ts` e `index.ts` y `npm run build` de `shared/`; `core/` con sus pruebas; `adapters/` (live, db, queue); el handler y `app.ts`; el worker; los dobles y las pruebas de integración; las listas cerradas (matriz y E6); (3) en `backend/` (con Docker Desktop y, antes, la pregunta de "Trabajo en paralelo"), `npm run lint` y `npx vitest run test/envivo test/worker-envivo-grabaciones.integracion.test.ts test/clases-archivadas-matriz.integracion.test.ts test/bloqueo-usuario.integracion.test.ts src/core/envivo src/core/eventos src/adapters/live src/config`; después, en `frontend/`, `npm run lint` y `npx vitest run src/lib src/features/envivo`, una suite detrás de otra; (4) tester: ronda 0 (C-33, C-35 y C-36) y ronda 0 bis (C-34), y ataques; (5) manager: `build` de `shared/` y las **dos suites completas**, la del backend y después la del frontend; commit.

### §E-01d.8. Para el humano: decisiones y la PARADA propuesta
- **DH-27 · ¿La copia del MP4 se construye en 01d o con su adaptador?**
  - **(a) Recomendada: con la subentrega del adaptador del MP4.** 01d deja el puerto, su adaptador «no disponible» y el gancho del sondeo que encola las copias cuando la fuente esté disponible (incluidas las anteriores). La copia (subir en flujo, verificar tamaño y tipo, marcar lista, borrar en el proveedor a los N días, reintentar) y las rutas 16 (uso) y 18 (reintentar) llegan juntas cuando haya API: así no se construye código que hoy no puede correr y 01d queda en 30 archivos. Es la que ya sigue del orden que fijaste (la subentrega del adaptador, cuando llegue la API). **Nota para esa subentrega (N-05):** como el sondeo encola la copia de cada `pendiente` en cada corrida, el id del trabajo de `COPIAR_GRABACION` será el id de la grabación (o una clave única), para no encolarla dos veces mientras se copia.
  - (b) En 01d, ejercida con un doble del puerto: unos 8 archivos más (pasa de 30: habría que partir 01d) y código sin uso real hasta la API.
- **DH-28 · Borrar una grabación provisional (sin copia).** Tu advertencia: nada se borra del proveedor sin copia verificada.
  - **(a) Recomendada: «Borrar» la quita de la plataforma (lápida) y no la borra del proveedor,** donde sigue en su panel. Cuando haya copia, borrar la quita de los dos lados (como E-04).
  - (b) Borrarla también del proveedor (contradice tu advertencia: se perdería sin copia).
  - (c) No dejar borrar una grabación provisional.
- **DH-29 · B8: la clase terminada sale de «Próximas» al terminar el aula, no a su hora de fin.**
  - **(a) Recomendada: sí, en una subentrega corta de backend, «01d2 · ajustes de la sesión en vivo», después de 01i y antes de la Enmienda 10** (las recurrentes tocan las mismas consultas), junto con DH-30 y DH-32 si los apruebas. Pide la migración nueva de la **PARADA-1**. **Ojo: 01d2 agrega un paso al orden que fijaste** (01d → 01g2 → 01e → 01i → **01d2** → Enmienda 10 → adaptador del MP4); por eso va como tu decisión. (Detalle para la enmienda de 01d2: si el grupo cambia después de abrir el aula, el cupo que recibió el proveedor y el que decide la entrada se separan.)
  - (b) Dejarlo como está hasta el encargo de UX (sale de «Próximas» a su hora de fin, como hoy).
- **DH-30 · El cupo de cada sesión = tamaño del grupo + 3 (respuesta f).**
  - **(a) Recomendada: sí, en 01d2,** con `ENVIVO_CUPO_POR_SALA` como tope (sin migración; toca las rutas de entrada de 01b y 01c). Como DH-29, depende del paso nuevo 01d2 en tu orden.
  - (b) Seguir con el cupo global.
- **DH-31 · ¿Cuántos días se conserva la copia del proveedor después de verificar la nuestra?** (Antes, 30; el proveedor cuenta los tres formatos en su almacenamiento.)
  - **(a) Recomendada: 7 días.** Da tiempo a revisar la copia y a volver a copiar si algo falla, y libera pronto el espacio del proveedor. Aplica con el adaptador.
  - (b) 30 días (lo decidido el 2026-11-24). (c) Otro número.
- **DH-32 · `logoutURL` (B9): al terminar el aula, volver a la plataforma.**
  - **(a) Recomendada: en 01d2** (toca `create` del adaptador y la configuración de la API: unos 4 archivos y sus pruebas), junto con las otras dos. **Ojo: esto mueve `logoutURL` fuera de 01d, donde lo pusiste con DH-24 (a) el 2026-11-26**, y depende del paso nuevo 01d2.
  - (b) En 01d, como decidiste con DH-24 (a): suma esos archivos a 01d, que pasaría de 30 y habría que partirla. (c) En el encargo de UX después de ENVIVO.
- **PARADA-1 (solo si DH-29 es a): migración nueva, compatible hacia atrás (solo agrega).** No se aplica nada hasta tu aprobación por escrito:
  ```sql
  -- ENVIVO-01d2 (propuesta; PARADA-1): la hora en que el proveedor dejó de tener en curso el aula de
  -- una sesión que se abrió. NULL mientras está abierta o si nunca se abrió; «Iniciar» la vuelve a NULL.
  ALTER TABLE "sesiones_en_vivo" ADD COLUMN "cerrada_en" TIMESTAMPTZ(3);
  ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_cerrada_tras_abrir"
    CHECK ("cerrada_en" IS NULL OR "abierta_en" IS NOT NULL);
  -- El sondeo busca las abiertas sin cerrar dentro de su horario.
  CREATE INDEX "sesiones_en_vivo_abiertas_sin_cerrar_idx" ON "sesiones_en_vivo"("termina_en")
    WHERE "abierta_en" IS NOT NULL AND "cerrada_en" IS NULL;
  ```
  Con ella, «Próximas» y la lista de una clase usan `termina_en >= ahora AND cerrada_en IS NULL` (y «Anteriores», lo contrario), el cursor de la lista compara con la misma regla, y el puerto `ProveedorDeAula` suma `reunionesEnCurso()` (`getMeetings`), un método nuevo (sus dobles lo implementan). La enmienda de arranque de 01d2 lo detallaría.
- **No hay otra migración en 01d.** El reproductor provisional cabe en el esquema (§E6.8): `pendiente` es el provisional, la clave del objeto es fija desde el registro y la URL del reproductor no se guarda.
- **Notas que siguen en `ESTADO.md` con otro destino:** `proximaClaseEnVivoSchema` como unión por `tipo` (fila de 01g1): no entra en 01d, porque cambiarla obliga a tocar `features/clases`; va a 01g2 si su enmienda lo admite o al retiro de compatibilidad. DH-22 (b) (marcar cada invitado que ya no vale): solo si lo pides.
- **Filas nuevas para `ESTADO.md` §3 que deja esta enmienda** (las escribe el orquestador):
  - **(N-06)** «ENVIVO-01d: si el proveedor responde 503 al sondeo de grabaciones durante horas o días, hoy solo se entera quien lea los logs (un aviso `warn` por página fallida, §E-01d.1). Agregar una alerta (por ejemplo, tras N corridas seguidas fallidas) por el canal de monitoreo que se elija; la alerta distingue las grabaciones descartadas (una reunión que no es nuestra, una sesión ya borrada) de las fallas del proveedor, y no repite el mismo aviso en cada corrida mientras la falla siga | DEPLOY | `plan.md`, §E-01d.1».
- **Para la enmienda de 01g2:** una fila con `duracionSegundos: null` omite la duración (o pone un texto fijo aprobado), nunca «0 min».
- **Para la enmienda de 01e:** un vínculo creado entre la primera lectura del registro y su `FOR SHARE` deja a la vinculada sin la referencia de esa grabación; lo cubre `copiarReferenciasDeOrigen` al vincular (si el registro ya confirmó) o, si no, un caso propio de 01e que lo fije.
  - «ENVIVO-01d: si DEPLOY agrega una CSP al frontend, su `frame-src` incluye el origen del reproductor del proveedor, de configuración; con ese mismo origen, la ruta 14 rechaza también una URL del reproductor con el origen de la página (`URL_PUBLICA_FRONTEND`; N-01) | DEPLOY | `plan.md`, §E-01d.2 y §E-01d.4».
  - «ENVIVO-01d (N-05): en la subentrega del adaptador del MP4, el id del trabajo de `COPIAR_GRABACION` es el de la grabación (o una clave única), porque el sondeo la encola en cada corrida | La subentrega del adaptador del MP4 | `plan.md`, §E-01d.8 (DH-27)».

## §E9. Enmienda 9 (2026-11-26): ENVIVO-01h2, correcciones de la comprobación humana antes del PR
Base: **`2e6f273`** (01h: código en `b4e0493`; ESTADO y bitácora en `2e6f273`). Fuente: `aprobacion.md`, "Comprobación humana en navegador de FORO-01 y ENVIVO-01 (2026-11-26)", partes A y B. **§E9 manda en lo que toca a 01h2**; E (clases recurrentes) será la Enmienda 10 y F la registra el orquestador en `ESTADO.md`. Búsquedas con la exclusión de §E1.4; `backend/.env.example` se leyó solo por su ruta explícita. **Sin PARADA:** nada pide migración; el único archivo de `backend/` es `backend/.env.example` (comentarios y el valor de ejemplo).

**Lo que el humano aprueba, en llano (corregido por M-01):** la barra inferior del administrador, en el teléfono, se podrá deslizar de lado y siempre mostrará el destino en el que estás. La del alumno y la del maestro no cambian en nada (el cambio solo se aplica a la barra del administrador). El formulario de una sala (y el de una clase en vivo) llevará el foco al primer dato que falta, y el error de «Invitados» quedará ligado a su título; el buscador de personas, también. `backend/.env.example` explicará el cupo del plan gratis (27) con tu texto. Lo demás de B va a `ESTADO.md` con su destino. Hay tres decisiones: DH-24 (el `logoutURL`), DH-25 (las correcciones del foro) y DH-26 (el valor de ejemplo del cupo). No hay textos nuevos de la interfaz.

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | A1: la barra inferior del admin | §E9.1 |
| 2 | A2: el cupo en `backend/.env.example` y su fila de `ESTADO.md` | §E9.2 |
| 3 | B3 a B9: diagnóstico y destino de cada uno | §E9.3 |
| 4 | "Se toca" (14), "No se toca", lista cerrada (vacía), C-n (ninguno), vigiladas e inventarios | §E9.4 |
| 5 | `DESIGN.md`, literal | §E9.5 |
| 6 | Pruebas `VIVO-1H2-01` a `VIVO-1H2-10`, comprobación humana y `CLAUDE.md` al cierre | §E9.6 |
| 7 | Para el humano: DH-24, DH-25 y DH-26 | §E9.7 |
| M | Corrección de la revisión del manager (2026-11-26): M-01 (el desplazamiento solo en la barra del administrador, en la `ul`), N-01 (sin `justify-center-safe`), N-02 (el foco del buscador), VIVO-1H2-01 con 576/310, B6 con un solo destino, los textos de `CLAUDE.md` y DH-26 | §E9.1, §E9.2, §E9.4 a §E9.7 |

### §E9.1. A1: la barra inferior del administrador a 360 px
- **Diagnóstico** (`components/layout/barra-navegacion.tsx`): por debajo de 768 px la `nav` es `fixed inset-x-4` (en 360 px le quedan unos 326 px por dentro) con `flex … justify-center`, y su `ul` pone los destinos de 72 px de ancho con 12 px entre ellos (§7.4), sin desplazamiento (`overflow` visible). Con siete destinos la lista mide más que la `nav`, y `justify-center` la desborda **por los dos lados**: por eso «Inicio» queda fuera por la izquierda y «En vivo» por la derecha, sin manera de alcanzarlos. La barra es **compartida por los tres roles**, pero el alumno y el maestro tienen un solo destino y su lista de clases no se pinta por debajo de 768 px (§7.4): para ellos cabe y no cambia nada. El desborde existía ya con seis destinos (ADMIN-01g) si su ancho pasaba de 326 px; jsdom no mide y no se puede afirmar desde las pruebas: lo decide la comprobación humana. El remedio sirve para cualquier número.
- **(a) Recomendada: desplazamiento horizontal con el destino activo a la vista,** el mismo patrón que las secciones de una clase (§7.16, `SeccionesDeClase`, CLASES-03c):
  - **(Corregido por M-01.) Solo en la barra del administrador, y en la `ul`, no en la `nav`.** `overflow-x: auto` convierte también `overflow-y` en `auto` y recorta en los dos ejes: en la `nav` de los tres roles cortaría la sombra de vidrio del destino activo del alumno y del maestro (§7.2, "Contenedor con desplazamiento propio") y, con el anillo por dentro, movería su foco. Por eso **la `nav` no cambia en ningún rol** (su línea queda tal cual, con `justify-center`), y la `ul` suma, **solo cuando `rol === "admin"`** (con `cn`, como el activo de cada enlace), en una sola cadena: `relative min-w-0 sin-sombra-de-vidrio max-md:overflow-x-auto`. La `ul` del alumno y del maestro conserva exactamente su clase de hoy (`flex gap-3 md:flex-col`).
  - **Por qué esta y no la `ul` desplazable para todos (la otra que acepta el manager):** con `sin-sombra-de-vidrio` en la `ul` de los tres roles, el destino activo del alumno y del maestro perdería su sombra (la utilidad la anula en todo su subárbol), que es un cambio visible; sin ella, el recorte de la `ul` (56 px de alto, lo mismo que el enlace) la cortaría. Solo la del administrador puede desplazarse sin cambiar nada que se vea: todo `/admin` es opaco (`CONTEXTO_POR_ROL`), el opaco ya anula `--shadow-glass`, y `sin-sombra-de-vidrio` lo deja escrito como pide §7.2.
  - **H6-1** se cumple: la cadena con `max-md:overflow-x-auto` lleva `relative` en la misma línea (`components/ui/desplazamiento-posicionado-h6.test.ts`). `relative` hace además de la `ul` el ancestro posicionado de sus enlaces, así que su `offsetLeft` ya es relativo al contenedor que desplaza.
  - **N-01, sin `justify-center-safe` ni `mx-auto`:** la `nav` sigue con `justify-center`; la `ul`, como elemento flexible con `min-w-0` y desplazamiento propio, se encoge al ancho de la `nav` y desplaza por dentro desde su inicio, así que no desborda por ningún lado; cuando cabe, mide lo que su contenido y `justify-center` la centra. No depende de `safe center` (Safari 17.6 o más) ni de márgenes automáticos, y la `nav` de los tres roles no cambia.
  - Los enlaces de destino suman `focus-visible:-outline-offset-2` **solo en el administrador** (el anillo va por dentro y el desplazamiento no lo recorta, como en `ListaDeClases`); el alumno y el maestro conservan su anillo donde está.
  - Un gancho nuevo, `useDestinoActivoALaVista(listaRef, pathname)` (`components/layout/hooks.ts`), con la ref de la `ul`: después de cada cambio de ruta, si la `ul` desborda (`scrollWidth > clientWidth`), pone su `scrollLeft` para dejar el enlace activo entero a la vista, con `desplazamientoParaVer`. En el alumno, el maestro y desde 768 px la `ul` no desborda en horizontal y el gancho no hace nada. No usa `scrollIntoView`, que podría mover la página. Con Tab, el navegador ya lleva a la vista el enlace con el foco.
  - `desplazamientoParaVer` vive hoy en `features/clases/lib.ts` y `components/` no puede importar de `features/` (`refactor-01c-r1:419`): **sube tal cual a `lib/desplazamiento-horizontal.ts`**, con sus tipos `MedidaDelPanel` y `MedidaDeOpcion` (regla 5: código de dos lugares); `features/clases/lib.ts` y `features/clases/types.ts` los reexportan con el mismo nombre, y sus pruebas (`lib.test.ts:354-385`, `opcion-en-el-panel-03c1.test.ts`) siguen igual.
  - La barra de desplazamiento queda la del navegador (en un teléfono, superpuesta y fina); un destino cortado en el borde indica que hay más. No se agrega una utilidad para ocultarla.
- **(b) Alternativa: «Más».** Los primeros cuatro destinos y un botón «Más» que abre un menú (popover) con los demás; si el destino activo está dentro, «Más» queda marcado. Cambia en `DESIGN.md` §7.4 un patrón nuevo (el menú de la barra, con su foco: abrir, `Escape`, volver al botón, `aria-expanded`), y textos nuevos («Más»). Pruebas: el reparto de los destinos, el marcado de «Más», el foco del menú y su cierre. Contra: más código, un patrón nuevo y un toque más para llegar a tres pantallas del admin.
- **Cómo se prueba (a):** jsdom no mide, así que las pruebas fijan las medidas de la `ul` y de los enlaces con `Object.defineProperty` (`scrollWidth`, `clientWidth`, `scrollLeft`, `offsetLeft`, `offsetWidth`), como `secciones-03c1.test.tsx:291-322`, y afirman el `scrollLeft` que queda y que `window.scrollTo` no se llamó. Las medidas, después del remedio: la `ul` mide por dentro lo que la `nav` menos su relleno, 326 − 16 = **310 px**, y su contenido, siete enlaces de 72 px con 12 px entre ellos, **576 px**; «En vivo» empieza en 504 y termina en 576, así que su `scrollLeft` es 576 − 310 = **266**; «Inicio», 0. La estructura y las clases se afirman sobre los elementos encontrados por su rol (la `navigation` «Navegación principal», su `list` y sus `link`), con `toHaveClass` y comparando la clase completa de la `nav` y de la `ul` del alumno y del maestro con la de hoy. **Queda para la comprobación humana:** a 360 px, los siete destinos se alcanzan deslizando y el activo se ve al entrar a cada pantalla del admin; en la barra del alumno, la sombra y el anillo de foco del destino activo se ven como antes; desde 768 px, la barra lateral no cambia.

### §E9.2. A2: el cupo por sala del plan gratis (sin código)
- **`backend/.env.example`:** las líneas 65 y 66 (`# Personas por sala (alumnos e invitados); los moderadores entran aunque esté llena.` y `ENVIVO_CUPO_POR_SALA=50`) pasan a una de dos variantes, **según DH-26** (§E9.7). En las dos, el valor por omisión del código (50) no cambia y el comentario lleva la frase literal del humano.
  - **Variante (a), recomendada: el ejemplo pasa a 27**, literal:
    ```
    # Personas por sala (alumnos e invitados); los moderadores entran aunque esté llena: el proveedor
    # recibe el cupo más 3 lugares para ellos. Sin esta variable el cupo es 50 (53 lugares), y el plan
    # gratis del proveedor rechaza la sala: las clases en vivo responden 503.
    # Plan gratis: ENVIVO_CUPO_POR_SALA=27 (27+3=30). Plan de pago: quitarla o ajustarla al límite del
    # plan; preguntar al proveedor si el límite de usuarios es por sala o total.
    ENVIVO_CUPO_POR_SALA=27
    ```
  - **Variante (b): el ejemplo se queda en 50 y el comentario lo dice**, literal:
    ```
    # Personas por sala (alumnos e invitados); los moderadores entran aunque esté llena: el proveedor
    # recibe el cupo más 3 lugares para ellos. Con 50 (53 lugares), el plan gratis del proveedor
    # rechaza la sala y las clases en vivo responden 503: en ese plan, cámbialo a 27.
    # Plan gratis: ENVIVO_CUPO_POR_SALA=27 (27+3=30). Plan de pago: quitarla o ajustarla al límite del
    # plan; preguntar al proveedor si el límite de usuarios es por sala o total.
    ENVIVO_CUPO_POR_SALA=50
    ```
  - **Pruebas que leen el archivo** (por `rg -n "env\.example" backend --glob '!**/.env' --glob '!**/.env.*'`): solo `backend/test/envivo-01a-r2.ataque.test.ts:50-54` (ATQ-VIVO-71: `BBB_URL=` y `BBB_SECRET=` vacías), que no cambia; ninguna fija la lista de variables ni sus valores. `config/env.ts` acepta 27 y 50 (entre 2 y 300).
- **`docs/ESTADO.md` §3, fila nueva** (la escribe el orquestador): «| ENVIVO-01h2 (A2 de la comprobación humana del 2026-11-26), literal: «Plan gratis: ENVIVO_CUPO_POR_SALA=27 (27+3=30). Plan de pago: quitarla o ajustarla al límite del plan; preguntar al proveedor si el límite de usuarios es por sala o total» | DEPLOY, al contratar el plan del colegio (y la pregunta al proveedor) | `docs/trabajo/ENVIVO-01-clases-en-vivo/aprobacion.md`, "Comprobación humana en navegador de FORO-01 y ENVIVO-01 (2026-11-26)" |».

### §E9.3. B3 a B9
| B | Diagnóstico contra el código | Recomendación |
|---|---|---|
| 3 · ninguna sección marcada en `/foros/:id` | Es una decisión escrita: «Foro» queda activa en `…/foro`, no en `…/foros/:foroId` (comentario de `features/clases/data.ts:601-602`, FORO-01c1 §D-8.1), igual que «Actividades de aprendizaje» no lo está en `…/tareas/:tareaId` y como dice `DESIGN.md` §7.16, "No son secciones". `indiceDeSeccionActiva` (`features/clases/lib.ts:119-133`) compara con el segmento de la sección. | **A `ESTADO.md` §3**, destino: un encargo corto de correcciones de FORO-01 (DH-25), donde el humano decida si el detalle de un foro y de una tarea marcan su sección (cambia §7.16 y las pruebas que lo fijan). No es de ENVIVO. |
| 4 · el nombre se corta a media palabra en «Participantes» | La celda del nombre lleva `wrap-anywhere` (`features/tareas/components/tabla-de-entregas.tsx:60`), que deja partir en cualquier punto; es la misma tabla de «Entregas». El remedio probable: `wrap-break-word`, con la tabla desplazable (H6-1). | **A `ESTADO.md` §3**, mismo destino (DH-25): toca `features/tareas` y la tabla de entregas, fuera de ENVIVO. |
| 5 · «Entregado» en la celda del foro y «se escala a los 10 puntos de la tarea» | Textos de FORO-01: el estado viene de `lib/estado-de-entrega.ts` y la frase de `features/tareas/data.ts:88-89`. Cambiarlos pide textos nuevos aprobados por el humano. | **A `ESTADO.md` §3**, mismo destino (DH-25), con los textos para aprobar. |
| 6 · el aviso tapa el `h3` «Participaciones» enfocado a 360 px | La posición de los avisos de `sonner` es una sola para toda la aplicación (`components/ui/sonner.tsx`); el caso puede repetirse en cualquier vista móvil. | **A `ESTADO.md` §3**, destino: el retiro de compatibilidad e higiene antes de DEPLOY (la posición de los avisos en móvil, una decisión de `DESIGN.md`). **Este es su único destino:** no entra en DH-25. |
| 7 · «Invita al menos a una clase o a una persona» sin ligar y el foco en «Crear sala» | `features/envivo/components/selector-de-invitados.tsx:254-258`: el `ErrorDeCampo` va bajo el `h2` «Invitados» sin `aria-describedby` que lo ligue, y `formulario-sala.tsx:156-158` (y `:181`, `:202`) vuelve tras la validación local sin mover el foco. **Hermano:** `formulario-sesion.tsx:166-167`, `:191-192` y `:215-216` hacen lo mismo con «Título», «Fecha y hora» y «Duración». | **Entra ahora (01h2), con su hermano.** Remedio en §E9.4. |
| 8 · la clase o sala terminada sigue en «Próximas» con «Iniciar» hasta su hora de fin | Lo esperado hoy: el servidor no se entera de que el aula terminó (no hay aviso de fin sin URL pública), y «Próximas» filtra por la hora de fin programada (`termina_en >= ahora`, `core/envivo/sesiones.ts:187-194`). «Iniciar» abre el aula otra vez (`create` es idempotente: es otra reunión con el mismo identificador) y el alumno, si el aula ya no existe, lee T-30 (R-22). Sin grabaciones no hay remedio fiable: preguntar al proveedor en cada lista sería una llamada por fila. Con 01d, el sondeo podría marcar terminada una sesión al ver su grabación o el aula desconocida, y con DEPLOY, el aviso de fin (`meta_endCallbackUrl`) cuando haya URL pública; las dos piden una columna nueva (una migración nueva, PARADA en su enmienda). | **A `ESTADO.md` §3**, destino: la enmienda de arranque de 01d (con la decisión de la columna) y DEPLOY. |
| 9 · el proveedor deja a la persona en «La reunion ha finalizado!» | `logoutURL` es un parámetro de `create` (`adapters/live/bbb.ts:313-322`, que hoy no lo manda). La URL sería la de la plataforma (`URL_PUBLICA_FRONTEND`, la raíz, que lleva al inicio del rol; la reunión es una para todos sus participantes, así que no puede ser la página de cada uno), sin escribir dominios. Hoy esa variable solo la valida el worker (`config/correo.ts:44-75`); la API tendría que leerla y validarla (`config/envivo.ts` y su prueba), y `bbb.test.ts` (VIVO-1A05) suma el parámetro. No toca `.env.example` (la variable existe), `middleware/`, `adapters/auth` ni migraciones: carril normal, pero toca `backend/` (01a, cerrada). | **DH-24:** recomendada a la enmienda de arranque de 01d, que ya toca `adapters/live` y `config/`. |

Ninguno de B3 a B9 toca `shared/`. Tocan `backend/` solo B8 y B9 (por eso van fuera de 01h2).

### §E9.4. "Se toca", "No se toca", lista cerrada, C-n, vigiladas e inventarios
**El remedio de B7** (sin textos nuevos):
- `features/envivo/data.ts` suma el orden de los campos de cada formulario (`ORDEN_DE_LOS_CAMPOS_DE_LA_SALA = ["titulo", "inicio", "duracionMinutos", "invitados"]` y `ORDEN_DE_LOS_CAMPOS_DE_LA_SESION = ["titulo", "inicio", "duracionMinutos"]`), y `features/envivo/lib.ts`, `primerCampoConError(errores, orden)` (el primero del orden con texto, o `null`).
- `FormularioSala` y `FormularioSesion`: cuando la validación local **o** un `VALIDACION` del servidor de un campo pintado dejan errores, el foco va al primer campo con error (con un contador de foco como el de `focoAlTitulo`, decidido después del render). En la sala, el destino de «invitados» es el `h2` «Invitados», que suma `tabIndex={-1}` y `aria-describedby` con el id de su `ErrorDeCampo` mientras hay error. Un `MensajeError` general no mueve el foco (el botón sale de la espera, como hoy). Con la vista desmontada, nada se enfoca.
- `SelectorDeInvitados` recibe la ref del `h2` (o la expone) para ese foco; el `h3` «Personas» no cambia.
- **N-02, el hermano del buscador de personas (decidido):** cuando «Buscar» se pulsa y la revisión local rechaza el término (menos de 3 letras, S-21, o más de 120 caracteres, el tope de `shared/`), no se pide nada y **el foco va al campo «Buscar persona por nombre o correo»**, que lleva su `ErrorDeCampo` en el `aria-describedby` (hoy solo con el tope; con el mínimo también, si se muestra como `ErrorDeCampo`): al recibir el foco, el lector de pantalla lee el campo y su error. Es la misma regla de B7 (el foco al campo con error). Con Enter en el campo, el foco ya está ahí y no se mueve.

**"Se toca": 14 archivos** (por `rg -n "desplazamientoParaVer|MedidaDelPanel|MedidaDeOpcion|justify-center|hayErrores\(locales\)|env\.example" frontend/src backend --glob '!**/.env' --glob '!**/.env.*'` y lectura de `barra-navegacion.tsx`, `formulario-sala.tsx`, `formulario-sesion.tsx` y `selector-de-invitados.tsx`). No pasa de 30.
1. `frontend/src/components/layout/barra-navegacion.tsx`
2. `frontend/src/components/layout/hooks.ts` (`useDestinoActivoALaVista`)
3. `frontend/src/lib/desplazamiento-horizontal.ts` (nuevo: `desplazamientoParaVer`, `MedidaDelPanel`, `MedidaDeOpcion`, movidos tal cual)
4. `frontend/src/features/clases/lib.ts` (sale la definición; la reexporta)
5. `frontend/src/features/clases/types.ts` (salen los dos tipos; los reexporta)
6. `frontend/src/features/envivo/components/formulario-sala.tsx`
7. `frontend/src/features/envivo/components/selector-de-invitados.tsx`
8. `frontend/src/features/envivo/components/formulario-sesion.tsx` (el hermano de B7)
9. `frontend/src/features/envivo/lib.ts` (`primerCampoConError`)
10. `frontend/src/features/envivo/data.ts` (los dos órdenes)
11. `frontend/src/components/layout/barra-inferior-01h2.test.tsx` (nuevo)
12. `frontend/src/features/envivo/foco-de-errores-01h2.test.tsx` (nuevo)
13. `backend/.env.example` (§E9.2)
14. `docs/DESIGN.md` (§E9.5; lo transcribe el orquestador)

Más `docs/ESTADO.md` (las filas de A2, B3 a B6, B8 y la de DH-24 o DH-25 según decida el humano), del orquestador, fuera del conteo.

**"No se toca"** (base `2e6f273`): todo `backend/` salvo `backend/.env.example`, `shared/`, `infra/`, los `.env*` (ningún agente los lee), `.claude/`, `AGENTS.md`, `CLAUDE.md`, ESSENTIALS, ARCHITECTURE, PRD; en `frontend/src`, todo lo que no está arriba, en particular `components/layout/data.ts`, `contenedor-rol.tsx`, `lista-de-clases.tsx`, `features/clases/hooks.ts` y `secciones-de-clase.tsx`, `features/tareas/`, `features/envivo/` salvo los cuatro archivos de arriba, y toda prueba existente. Una prueba normal no inventariada en rojo en la ronda 0: **PARADA**.

**Lista cerrada de pruebas normales: vacía. C-n: ninguno.** Por grep:
- Ninguna prueba afirma las clases de la `nav` ni de sus enlaces (`rg -n "justify-center|inset-x-4|h-16" frontend/src --glob '*.test.*'` no da nada). Las que cuentan o nombran destinos (`contenedor-rol.test.tsx:107-136` y `:254-263`, `marco-r1.ataque:333-374`, `registro-maestro-03b-r1.ataque:237-247`, `rutas-02c-r1.ataque:221-259`, `barra-01g-r1.ataque:71-94`, `features/admin/cuentas-view.test.tsx:166-190`) no cambian: los destinos y su orden son los mismos.
- `components/layout/estatico-r1.ataque.test.ts:102-112` (V-16: `fixed` solo en la barra y en el diálogo) y `styles/clases-r1.ataque.test.ts:482-553` (V-07: el vidrio y `data-material`) no cambian. `components/ui/desplazamiento-posicionado-h6.test.ts` (H6-1) se cumple: la cadena con `max-md:overflow-x-auto` (la de la `ul` del administrador, M-01) lleva `relative` en la misma línea. La `nav` no cambia. Las pruebas que leen la clase de otra `ul` de la barra (`lista-de-clases.test.tsx:148` y `marco-r1.ataque:616`, `sin-sombra-de-vidrio` en «Mis clases») no cambian; V-07 no cuenta `sin-sombra-de-vidrio` (su expresión exige «vidrio» sin guion delante).
- `features/clases/lib.test.ts:9` y `:354-385`, `opcion-en-el-panel-03c1.test.ts:3` y `features/clases/hooks.ts:150` importan `desplazamientoParaVer` de `./lib`: la reexportación los mantiene. `secciones-03c1.test.tsx:247-322` y `indicador-03c1-r1/r2.ataque` siguen (el gancho de las secciones no cambia). `refactor-01c-r1:427-471` no tiene esos símbolos en su tabla; su regla de la línea 419 exige que `lib/desplazamiento-horizontal.ts` no importe de `features/` (no lo hace).
- Ninguna prueba de `features/envivo` afirma que el foco se queda en el botón tras un error local (`rg -n "toHaveFocus|activeElement" frontend/src/features/envivo`: los casos de foco son de éxito, de conflicto y de vistas reemplazadas). `formulario-sesion-01f.test.tsx:459` (el foco en «Programar» tras programar con éxito) no cambia. `estatico-01f.test.ts` (`ESPERADOS`) no cambia: no hay archivos de producción nuevos en `features/envivo` ni en `components/en-vivo`.
- `backend/test/envivo-01a-r2.ataque.test.ts:50-54` (ATQ-VIVO-71) sigue: `BBB_URL=` y `BBB_SECRET=` quedan vacías.

**Vigiladas que aplican:** las de §E8.2; además, ningún valor arbitrario nuevo en la barra (V-03 y `estatico-r1`): `max-md:overflow-x-auto`, `min-w-0` y `sin-sombra-de-vidrio` son utilidades sin corchetes (ya no se usa `justify-center-safe`, N-01); `components/layout/hooks.ts` no declara tipos fuera de lo que ya tiene; `lib/desplazamiento-horizontal.ts` no importa de `features/`.

**Inventarios** (`AGENTS.md`): (1) las pruebas que leen el código: las de arriba (H6-1, V-16, V-07, `refactor-01c-r1`, `estatico-01f`), sin cambios. (2) Conducta con la vista desmontada o por conteo: ninguna petición nueva; el gancho de la barra no pide nada. (3) Mutaciones que cambian lo que se ve: ninguna nueva. (4) Claves de caché nuevas: ninguna. (5) Listas paginadas con respuesta de mutación: ninguna. (6) El foco: B7 lo fija (al primer campo con error, nunca a `<body>`); en la barra, el foco no se mueve (solo el desplazamiento). **`VALIDACION` fuera de contrato y frases de recuperación:** los formularios no cambian de campos ni de textos; los casos de VIVO-1F22 y VIVO-1H13 siguen y VIVO-1H2-07 suma el foco de un `VALIDACION` de un campo pintado. Ninguna frase de recuperación nueva.

### §E9.5. `docs/DESIGN.md`, literal (lo transcribe el orquestador con la autorización del humano)
- **(1) §7.4, "Barra lateral",** la viñeta «Por debajo de 768 px pasa a una barra inferior fija de 64 px, de vidrio, con los mismos elementos; propuesta aprobada (2026-09-27).» suma al final: « En la barra del administrador, que es opaca, la lista de destinos se desplaza en horizontal si no cabe (tiene siete), sin mover la página, y al entrar a cada pantalla deja el destino activo entero a la vista; cuando cabe, va centrada. Esa lista no lleva sombra de vidrio (§7.2, "Contenedor con desplazamiento propio") y el foco de sus destinos va por dentro (`-outline-offset-2`), para que el desplazamiento no lo recorte. La barra del alumno y del maestro, con un solo destino, no se desplaza y conserva la sombra y el anillo de foco de siempre (ENVIVO-01h2).»
- **(2) §7.35, al final de la viñeta "Programar (maestro y administrador)",** se agrega: « Si falta un dato al programar, al guardar o al iniciar, el foco va al primer campo con error (ENVIVO-01h2).»
- **(3) §7.35, viñeta "«En vivo» del administrador: salas",** al final: « Si falta un dato, el foco va al primer campo con error; el error de los invitados queda ligado al título «Invitados», que recibe el foco. Si la búsqueda de personas es muy corta o muy larga, «Buscar» no busca y lleva el foco al campo, con su error ligado (ENVIVO-01h2).»

### §E9.6. Pruebas, comprobación humana y pasos
- **VIVO-1H2-01** (`barra-inferior-01h2.test.tsx`) Admin con la `ul` de destinos de 310 px por dentro y 576 px de contenido, y los enlaces de 72 px cada 84 px (medidas fijadas, las de §E9.1): en `/admin/en-vivo`, el `scrollLeft` de la `ul` queda en 266 y «En vivo» entero a la vista; en `/admin`, en 0; de `/admin/en-vivo` a `/admin/usuarios`, se recalcula: «Usuarios» (de 84 a 156) empieza antes del `scrollLeft` de 266, así que queda en 84; `window.scrollTo` no se llama y el `scrollLeft` de la `nav` sigue en 0.
- **VIVO-1H2-02** (ídem) Con contenido que cabe (`scrollWidth` igual a `clientWidth`), el `scrollLeft` no se toca. Alumno y maestro: un destino, el `scrollLeft` no se toca.
- **VIVO-1H2-03** (ídem; M-01) Sobre los elementos encontrados por su rol (la `navigation` «Navegación principal», su `list` de destinos y sus `link`): en los tres roles, la clase completa de la `nav` es la de hoy (`barra-navegacion.tsx:26`, literal en la prueba); en el alumno y el maestro, la de la `ul` es la de hoy (`flex gap-3 md:flex-col`) y los enlaces no llevan `focus-visible:-outline-offset-2`; en el administrador, la `ul` lleva `relative`, `min-w-0`, `sin-sombra-de-vidrio` y `max-md:overflow-x-auto`, y sus enlaces, `focus-visible:-outline-offset-2`.
- **VIVO-1H2-10** (`foco-de-errores-01h2.test.tsx`; N-02) «Buscar» con menos de 3 letras o con más de 120 caracteres: ninguna petición, el foco va al campo «Buscar persona por nombre o correo» y su `aria-describedby` nombra el `ErrorDeCampo`; con Enter en el campo, el foco no se mueve.
- **VIVO-1H2-04** (ídem) `desplazamientoParaVer` de `@/lib/desplazamiento-horizontal` y de `features/clases/lib` es la misma función; se define una sola vez en `src/`.
- **VIVO-1H2-05** (`foco-de-errores-01h2.test.tsx`) Nueva sala sin invitados: el `ErrorDeCampo` de «Invitados» queda en el `aria-describedby` del `h2` «Invitados» y el foco va a ese `h2`; con el título vacío además, el foco va a «Título de la sala»; con `fireEvent.submit` y con «Iniciar ahora».
- **VIVO-1H2-06** (ídem) Editar sala, lo mismo; al corregir y volver a enviar, el `aria-describedby` desaparece con el error.
- **VIVO-1H2-07** (ídem) Un `400 VALIDACION` de un campo pintado (`titulo`, `inicio`, `duracionMinutos`, `invitados`) lleva el foco a ese campo; un `MensajeError` general no lo mueve; con la vista desmontada, nada se enfoca y hay un aviso.
- **VIVO-1H2-08** (ídem) «Programar», «Iniciar ahora» y «Guardar cambios» de `FormularioSesion`: el foco va al primer campo con error (título, fecha y hora, duración, en ese orden).
- **VIVO-1H2-09** (ídem) En ningún caso el foco cae en `<body>` ni se leen dos mensajes del mismo envío.
- **Comprobación humana** (completa la tanda de ENVIVO de 01h; dentro de sus 7 puntos): (1) a 360 px, en la barra del admin se alcanzan los siete destinos deslizando y recorriéndolos con Tab (el anillo de foco se ve entero), y el activo se ve al entrar a «Inicio», «Clases» y «En vivo»; en la barra del alumno, a 360 px, la sombra y el anillo de foco de «Inicio» se ven como antes; desde 768 px, la barra lateral no cambia; (2) con el teclado, en «Nueva sala» sin invitados, «Crear sala» lleva el foco a «Invitados» y el lector de pantalla lee el error; (3) con `ENVIVO_CUPO_POR_SALA=27`, «Iniciar» abre la sala en el plan gratis.
- **`CLAUDE.md` al cerrar 01h2** (en "No se toca" de la subentrega; lo aplica el orquestador con autorización, como en 01h; textos del manager ajustados a M-01):
  - en "Ubicaciones compartidas", después de la viñeta de `lib/vencimiento.ts`: «- `lib/desplazamiento-horizontal.ts` — `desplazamientoParaVer` (el `scrollLeft` que deja una opción entera a la vista) con `MedidaDelPanel` y `MedidaDeOpcion`, compartidos por las secciones de la clase (`features/clases`, que los reexporta) y la barra inferior del marco (`components/layout`; ENVIVO-01h2)»;
  - en la viñeta de `components/layout/`, después de «Incluye la lista de clases de la barra (`ListaDeClases`, con su hook en `components/layout/hooks.ts`).»: «Por debajo de 768 px, en la barra del administrador, la lista de destinos se desplaza en horizontal y `useDestinoActivoALaVista` (`hooks.ts`) deja entero a la vista el destino activo (ENVIVO-01h2).»
- **Pasos:** (1) el orquestador lleva DH-24, DH-25 y DH-26 al humano, transcribe §E9.5 y escribe las filas de `ESTADO.md`; (2) programador: las pruebas primero (en rojo), la subida de `desplazamientoParaVer`, la barra, B7 y `backend/.env.example`; (3) `npm run lint` y `npx vitest run src/components/layout src/features/envivo src/features/clases` en `frontend/`; en `backend/`, `npx vitest run test/envivo-01a-r2.ataque.test.ts src/config` (antes, la pregunta de "Trabajo en paralelo"); (4) tester (ronda 0 sin C-n) y manager con las suites completas; commit; después, la comprobación humana y el PR intermedio (DH-19 a y DH-23 a).

### §E9.7. Para el humano
- **DH-24 · ¿La reunión terminada devuelve a la persona a la plataforma (`logoutURL`, B9)?**
  - **(a) Recomendada: sí, en la enmienda de arranque de 01d.** Al terminar la clase, el proveedor llevaría a la persona a la página de inicio de la plataforma en lugar de su página «La reunión ha finalizado». Pide que el servidor lea la dirección pública de la plataforma (ya existe para los correos) y la mande al crear el aula; 01d ya toca esas piezas.
  - (b) Ahora, en 01h2: suma unos 4 archivos del servidor y sus pruebas a esta corrección antes del PR.
  - (c) No mandarlo: la persona cierra esa pestaña (la de la plataforma sigue abierta donde estaba).
- **DH-25 · Las correcciones del foro (B3 a B5).** (B6, la posición de los avisos, va al retiro de compatibilidad, §E9.3: es de toda la aplicación.)
  - **(a) Recomendada: van a `ESTADO.md` y a un encargo corto de FORO-01 después del PR.** Son de otro módulo y B5 pide textos nuevos; B3 cambia una decisión escrita de diseño (qué sección queda marcada en el detalle de un foro y de una tarea), que tú decidirías ahí.
  - (b) Meter B4 y B5 en 01h2 (B3 aparte): mezcla módulos en la rama de ENVIVO, suma unos 4 archivos, y los textos nuevos los apruebas tú.
- **DH-26 · El valor de ejemplo del cupo en `backend/.env.example` (A2).** Tu indicación fue documentarlo; cambiar el valor de ejemplo va un poco más allá.
  - **(a) Recomendada: el ejemplo pasa de 50 a 27, con tu texto en el comentario** (§E9.2, variante a). Ese archivo es el de desarrollo, que usa el plan gratis: quien lo copie tendrá clases en vivo que funcionan sin tocar nada, como ya tienes tú. Tu `backend/.env` no cambia, y el valor por omisión del código (50) tampoco.
  - (b) El ejemplo se queda en 50 y el comentario dice que en el plan gratis va 27 (§E9.2, variante b): quien copie el archivo tendrá que cambiarlo a mano para el plan gratis.

## §E8. Enmienda 8 (2026-11-25): la enmienda de arranque de 01h («En vivo» del administrador: salas)
Base: **`9ddd0e8`** (01g1 cerrada). **§E8 manda sobre lo anterior en lo que toca a 01h** (§D-5 «"En vivo" del administrador», §E6.1, §E6.B.11, la sección "ENVIVO-01h" de "Subentregas" y la fila «Salas» de la "Matriz"). Búsquedas con la exclusión de §E1.4. 01h es solo frontend y consume las rutas 6 a 11 tal como están en `backend/src/handlers/envivo/salas.ts`: `GET /api/admin/salas?momento=…&limite=…&cursor=…&cursorInicio=…` (6), `POST /api/admin/salas` (7), `GET`, `PUT` y `DELETE /api/admin/salas/:salaId` (8 a 10) y `POST /api/envivo/salas/:salaId/entrada` (11), con los esquemas de `shared/src/envivo.ts` (`crearSalaSchema`, `editarSalaSchema`, `salaSchema`, `listaDeSalasRespuestaSchema`), y para el selector de invitados, `GET /api/admin/clases?estado=activas` y `GET /api/admin/usuarios?q=…` (ADMIN-01), sin cambios. **Nada depende de grabaciones;** «Grabaciones» y «Clases vinculadas» quedan para 01i (después de 01h, §E8.9). **Sin PARADA:** no hace falta tocar `backend/`, `shared/` ni la base; las dos cosas que sí lo pedirían son las decisiones DH-21 y DH-22, recomendadas sin tocarlo.

**Lo que el humano aprueba, en llano:** el administrador tiene un destino nuevo en la barra, «En vivo», con sus salas: las próximas y las anteriores, cada una con cuántas clases y personas invitó, «Iniciar», «Editar» y «Borrar sala» mientras nadie la abrió. «Nueva sala» abre un formulario con título, fecha y hora, duración e invitados (clases activas con casillas y personas con un buscador), y «Crear sala» o «Iniciar ahora». Apruebas sus textos en bloque (§E8.6) y tres decisiones (DH-21 y DH-22, las dos recomendadas sin tocar el servidor, y DH-23, si el PR intermedio va igual al cerrar 01h ahora que el proveedor respondió). Al cerrar 01h toca la revisión en el navegador en dos tandas. Aparte, §E8.9 lleva al plan tus seis decisiones sobre grabaciones; no cambian nada ya hecho.

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | Diseño: destino, rutas, lista, formulario, selector y entrada | §E8.1 |
| 2 | "Se toca" (26), "No se toca", lista cerrada, C-29 a C-32, vigiladas | §E8.2 |
| 3 | Los seis inventarios contra `9ddd0e8` | §E8.3 |
| 4 | Errores, aviso tardío, foco y matriz | §E8.4 |
| 5 | `VALIDACION` fuera de contrato y frases de recuperación | §E8.5 |
| 6 | Textos y `DESIGN.md`, literal | §E8.6 |
| 7 | Pruebas `VIVO-1H01` a `VIVO-1H22`, comprobación humana, cierre y lecciones | §E8.7 |
| 8 | Para el humano: DH-21, DH-22 y DH-23 | §E8.8 |
| 9 | **(Decisión del humano, 2026-11-25)** Grabaciones tras la respuesta del proveedor: las seis decisiones, lo que cambia para 01d, 01e, 01g2 e 01i, el riesgo aceptado R-25 y la comprobación de PARADA (ninguna) | §E8.9 |

### §E8.1. Diseño
- **El destino y las rutas.** `components/layout/data.ts` suma a `DESTINOS_POR_ROL.admin`, después de «Movimientos», `{ etiqueta: "En vivo", ruta: "/admin/en-vivo", icono: Video, coincidencia: "prefijo" }` (los accesos del inicio del administrador se derivan de ahí y lo suman solos). `app/router.tsx`, bajo el marco del admin: `en-vivo` (índice: `SalasView`), `en-vivo/salas/nueva` (`NuevaSalaView`) y `en-vivo/salas/:salaId` (`EditarSalaView`). **Sin control segmentado en 01h** (§D-5): con una sola opción no tiene sentido; la página es «En vivo» con sus salas, y 01i suma «Salas», «Grabaciones» y «Clases vinculadas» cuando llegue (su enmienda lo escribe). Decisión técnica, que §E6.1 dejaba a esta enmienda.
- **Todo vive en `features/envivo`** (el mismo módulo de 01f: se reutiliza sin importar de otro módulo). Reutiliza de su propio `lib.ts`: `estadoDeLaListaDeSesiones` (la regla de K-01: con datos, red o `5xx` conserva; cursor vencido, su frase; otro, el error), `esFalloDeRedOServidor`, `opcionesDeDuracion`, `textoDeDuracion`, `paginaSiguiente`, la conversión de fecha (`@/lib/fecha-local`) y `textoDeFechaDeLaSesion`; de su `hooks.ts`, `useFocoDeLaLista` (las filas de una sala llevan el mismo atributo de fila; una sala es una sesión en vivo sin clase); de `components/en-vivo/`, `BotonEntrar`, `useEntrarAlAula`, `rutaDeEntradaDeSala` y los textos de la entrada a una sala (G-06 a G-09); y de `components/clase/`, `FirmaDelAutor` no aplica. **No reutiliza `FormularioSesion`** (nota de 01f para 01h, `ESTADO.md` §3): la sala suma invitados, se edita en su propia vista (no en la fila) y lee la sala del servidor al abrir; `FormularioSala` es un componente nuevo que aplica desde el principio las lecciones T-12 y T-14 (abajo).
- **`SalasView`** (`/admin/en-vivo`): una `Card` con el `h1` «En vivo» y «Nueva sala» (enlace con forma de botón `primary`, la acción principal de la vista); después dos `Card`, «Próximas salas» y «Salas anteriores» (`h2`, `tabIndex={-1}`), cada una con `ListaDeSalas` (`momento`): una `Table` (§7.9, densa) con las columnas «Sala», «Inicio» (`textoDeFechaDeLaSesion`), «Duración», «Invitados» y «Acciones», de 20 en 20 con «Ver más salas próximas» o «Ver más salas anteriores» (`outline`, `enEspera={isFetching}`, `fetchNextPage({ cancelRefetch: false })`, `useFocoAlCargarMas`), filas unidas con `unirPaginasSinRepetidas`. **«Invitados»** dice el conteo calculado en el cliente (`textoDeInvitados(sala.invitados)`: «2 clases y 5 personas», «1 clase», «3 personas»), nunca la lista (DH-21 a). **Acciones** (`FilaDeSala`): en «Próximas», `BotonEntrar` «Iniciar» (moderador; ruta 11) y, con `puedeGestionar`, «Editar» (enlace `ghost`, `sm`, a `/admin/en-vivo/salas/{id}`) y «Borrar sala» (`ghost`, `sm`, confirmación en línea §7.14: S-16, «Sí, borrar sala» `destructive` con `enEspera`, «No borrar» `outline`; el foco va a «No borrar»). En «Anteriores», sin «Iniciar» (como DH-20) y, si nunca se abrió, solo «Borrar sala» (como O-23).
- **`NuevaSalaView`** y **`EditarSalaView`** (`key={salaId}` en el contenido, `CLAUDE.md` › Componentes): una `Card` con «Volver a En vivo» (enlace, tamaño `enlace`), el `h1` («Nueva sala» o «Editar sala») y `FormularioSala`. La edición lee la sala con `useSala(salaId)` (`GET` ruta 8, `staleTime: 0`, se pide cada vez que se abre) y monta el formulario **solo con esa lectura**; si la sala ya se abrió (`puedeGestionar` falso) no pinta el formulario: dice S-29 con «Volver a En vivo».
- **`FormularioSala`**: «Título de la sala», «Fecha y hora» (`datetime-local`), «Duración» (`NativeSelect` con `opcionesDeDuracion`) y la sección «Invitados» (`SelectorDeInvitados`); al pie, en «nueva», «Crear sala» (`primary`) e «Iniciar ahora» (`outline`: crea con `inicio: null`, decisión 5 de 01c, y entra como moderador, con la pestaña abierta en el clic como «Iniciar ahora» de 01f); en «editar», «Guardar cambios» (`primary`) y «Cancelar» (enlace `ghost` a la lista). `autoComplete="off"` en todo. El error del servidor vive en el estado del formulario (nunca `if (m.isError) m.reset()`).
  - **T-12 desde el principio:** la `version` que manda «Guardar cambios» es la de la lectura con que se abrió el formulario (o la de la recarga tras un conflicto), guardada en el estado del formulario, nunca la de una consulta viva.
  - **T-14 desde el principio:** tras `409 SESION_MODIFICADA`, el formulario dice S-27, vuelve a pedir la sala y, **al llegar esa respuesta**, reemplaza los valores y la versión y lleva el foco a «Título de la sala»; si esa recarga falla, dice S-28 y «Guardar cambios» vuelve a pedir la sala sin `PUT`; si llega `404`, la vista se reemplaza por G-08; si llega abierta, por S-29.
- **`SelectorDeInvitados`** (dentro del formulario; estado local del formulario, sin peticiones de escritura):
  - **Clases:** `useClasesInvitables()` (`useInfiniteQuery`, `GET /api/admin/clases?estado=activas`, de 20 en 20, `staleTime: 0`), una casilla por clase activa con su nombre, «Cargar más clases» (`outline`, `enEspera={isFetching}`). Las clases ya invitadas que no aparecen en lo cargado (porque están más abajo, o porque se archivaron) se listan aparte, arriba, marcadas, para poder quitarlas.
  - **Personas:** «Buscar persona por nombre o correo» con «Buscar» (`outline`, `enEspera`; un `form` anidado no: el campo y el botón no envían el formulario de la sala; el botón es `type="button"` y Enter en el campo busca). `usePersonasInvitables(termino)` (`GET /api/admin/usuarios?q=…&limite=20`, `staleTime: 0`, solo con un término de 3 o más letras: si no, S-21 local sin petición). Resultados: solo cuentas activas de alumno o maestro (el servidor lo exige de todas formas), con el nombre, el rol («Alumno», «Maestro») e «Invitar» (oculto «a {nombre}»); ya invitada, «Invitada» en lugar del botón. Si hay más resultados, S-23. Personas invitadas: una lista con nombre, rol y «Quitar» (oculto «a {nombre}»).
  - **Límites locales** (los de `shared/`): hasta 50 clases y 200 personas (sus textos de `shared/`), y al menos un invitado (`MENSAJE_SIN_INVITADOS`, «Invita al menos a una clase o a una persona», decisión 9 de 01c: el tono se conserva, es un error de campo sin punto, como T-01).
- **La entrada (`BotonEntrar` «Iniciar»):** `mensajeDeError` con `mensajeDeEntradaDeSala(error)` en `features/envivo/lib.ts` (`null` ante los tres códigos que redirigen; si no, `mensajeDeErrorDeApi` con `MENSAJES_DE_LA_ENTRADA.sala` de `components/en-vivo/data.ts` y el genérico T-29); `alEntrar` marca viejas las salas (pasa a abierta: pierde «Editar» y «Borrar sala»); `alFallar`, ante `SESION_NO_ENCONTRADA`, también.
- **Lo que 01h no toca:** «Próximas» de los inicios (01g1): el administrador no la tiene; los invitados la ven renovada por su `staleTime`. G-07 («Avisa a administración.»): la corrección a «Avisa a la administración.» pide tocar `core/envivo/entrada.ts`; va al retiro de compatibilidad, como permite su fila de `ESTADO.md` §3 (01h no toca `backend/`).

### §E8.2. "Se toca", "No se toca", lista cerrada, C-n y vigiladas
**"Se toca": 26 archivos** (por `rg -n "DESTINOS_POR_ROL|\"Movimientos\"|/admin/movimientos|ESPERADOS|inesperadas|enEspera=" frontend/src --glob '!**/.env' --glob '!**/.env.*'` y lectura de las pruebas que montan el marco del admin): 19 del programador (14 de producción y 5 pruebas nuevas), 2 de la lista cerrada, 4 C-n del tester y `docs/DESIGN.md`. No pasa de 30.
1. `frontend/src/components/layout/data.ts` (el destino «En vivo»)
2. `frontend/src/app/router.tsx` (las tres rutas)
3. `frontend/src/services/envivoService.ts` (las claves de §E8.3 (4))
4. `frontend/src/features/envivo/types.ts`
5. `frontend/src/features/envivo/data.ts` (`TEXTOS_SALAS` y la traducción de las salas)
6. `frontend/src/features/envivo/lib.ts` (rutas de las salas, `cuerpoDeCrearSala`, `cuerpoDeEditarSala`, `valoresDeLaSala`, `validarFormularioDeSala`, `textoDeInvitados`, `mensajeDeErrorDeSala`, `mensajeDeEntradaDeSala`)
7. `frontend/src/features/envivo/hooks.ts` (`useSalas`, `useSala`, `useClasesInvitables`, `usePersonasInvitables`, `useCrearSala`, `useEditarSala`, `useBorrarSala` y sus «en vuelo»)
8. `frontend/src/features/envivo/salas-view.tsx` (nuevo)
9. `frontend/src/features/envivo/nueva-sala-view.tsx` (nuevo)
10. `frontend/src/features/envivo/editar-sala-view.tsx` (nuevo)
11. `frontend/src/features/envivo/components/lista-de-salas.tsx` (nuevo)
12. `frontend/src/features/envivo/components/fila-de-sala.tsx` (nuevo)
13. `frontend/src/features/envivo/components/formulario-sala.tsx` (nuevo)
14. `frontend/src/features/envivo/components/selector-de-invitados.tsx` (nuevo)
15. `frontend/src/features/envivo/salas-01h.test.tsx` (nuevo)
16. `frontend/src/features/envivo/formulario-sala-01h.test.tsx` (nuevo)
17. `frontend/src/features/envivo/invitados-01h.test.tsx` (nuevo)
18. `frontend/src/features/envivo/caminos-01h.test.tsx` (nuevo)
19. `frontend/src/features/envivo/lib-01h.test.ts` (nuevo)
20. `frontend/src/components/layout/contenedor-rol.test.tsx` (**lista cerrada**: el caso de las líneas 107-136 pasa de «hay seis enlaces» a «hay siete enlaces», suma `const enVivo = screen.getByRole("link", { name: "En vivo" })` con `href` `/admin/en-vivo` y sin `aria-current`, y el `toEqual` de la línea 135 suma `"En vivo"` al final; el caso de las líneas 254-263 pasa de «solo «Usuarios» y «Clases» son de prefijo» a «solo «Usuarios», «Clases» y «En vivo» son de prefijo» y su lista suma `"En vivo"` al final; el `it.each` de las líneas 236-248 no cambia)
21. `frontend/src/features/envivo/estatico-01f.test.ts` (**lista cerrada**: `ESPERADOS` suma, en su orden, los siete archivos de producción nuevos de 01h (8 a 14), y el título de la precondición pasa de «los trece archivos de producción de 01f y 01g1» a «los veinte archivos de producción de 01f, 01g1 y 01h»; ninguna otra aserción cambia: las reglas (a) a (g) aplican a lo nuevo)
22. `frontend/src/app/marco-r1.ataque.test.tsx` (**C-29**)
23. `frontend/src/app/registro-maestro-03b-r1.ataque.test.tsx` (**C-30**)
24. `frontend/src/app/rutas-02c-r1.ataque.test.tsx` (**C-31**)
25. `frontend/src/styles/clases-r1.ataque.test.ts` (**C-32**)
26. `docs/DESIGN.md` (§E8.6; lo transcribe el orquestador)

**"No se toca"** (base `9ddd0e8`): todo `backend/`, `shared/`, `infra/`, `.env*`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, ESSENTIALS, ARCHITECTURE, PRD; en `frontend/src`, todo lo que no está arriba, en particular `components/en-vivo/`, `components/seccion/`, `components/foco/`, `services/apiClient.ts`, `lib/`, `features/admin/`, `features/clases/`, los componentes y la vista de 01f de `features/envivo` (`formulario-sesion.tsx`, `lista-de-sesiones.tsx`, `fila-de-sesion.tsx`, `en-vivo-view.tsx`) y toda prueba existente salvo las seis de arriba. Una prueba normal no inventariada en rojo en la ronda 0: **PARADA**.

**C-n (los aplica el tester):**
- **C-29, ronda 0:** `app/marco-r1.ataque.test.tsx:333-345`. `destinos` suma `"/admin/en-vivo",` después de `"/admin/movimientos",`; `textos` pasa a `["Inicio", "Usuarios", "Estado de pago", "Clases", "Maestros", "Movimientos", "En vivo"]`; el comentario suma «ENVIVO-01h ronda 0 (C-29, §E8.2): el admin suma «En vivo» (/admin/en-vivo) al final. Sigue protegiendo que cada destino sea una ruta existente y enfocable, en su orden, y que solo el de la ruta actual quede activo.».
- **C-30, ronda 0:** `app/registro-maestro-03b-r1.ataque.test.tsx:237-247`. La lista suma `["En vivo", null],` después de `["Movimientos", null],`, y el comentario suma «ENVIVO-01h ronda 0 (C-30, §E8.2): la nav del admin suma «En vivo» al final. Sigue protegiendo que en /admin/maestros solo "Maestros" lleve aria-current.».
- **C-31, ronda 0:** `app/rutas-02c-r1.ataque.test.tsx:221-259`. La tabla del `it.each` suma `["/admin/en-vivo", ["En vivo"]],` y ``[`/admin/en-vivo/salas/${CLASE_ID}`, ["En vivo"]],`` después de `["/admin/movimientos", ["Movimientos"]],`; la lista de la línea 252 suma `["En vivo", "/admin/en-vivo"],` después de `["Movimientos", "/admin/movimientos"],`; el comentario suma «ENVIVO-01h ronda 0 (C-31, §E8.2): «En vivo» entra al final y queda activo en sus subrutas. Sigue protegiendo que «Clases» quede activo en sus subrutas y que «Inicio» y «Maestros» no queden activos fuera de su ruta.».
- **C-32, ronda 0 bis** (la cifra sale del código): `styles/clases-r1.ataque.test.ts`, V-06. Lo esperado: de 104 a **110** `enEspera=`, con estas filas en `fijos`: `/src/features/envivo/components/lista-de-salas.tsx`: 1; `fila-de-sala.tsx`: 1 («Sí, borrar sala»); `formulario-sala.tsx`: 2 («Crear sala» o «Guardar cambios», un solo botón por modo, e «Iniciar ahora»); `selector-de-invitados.tsx`: 2 («Cargar más clases» y «Buscar»); y las tres vistas en 0. «Iniciar» de la fila es `BotonEntrar` (ya contado). Comentario: «ENVIVO-01h ronda 0 bis (C-32, §E8.2): de 104 a {n} enEspera=. Entran …» con cada archivo y su cifra. Si el código da otra cifra, se escribe la real y el manager la contrasta.
- **No cambian:** C-22 a C-28 (C-23: `features/envivo/lib.ts` ya importa la lista de códigos; C-24: el admin no llama a `perspectivaDeRuta(`; C-26: ningún `_blank` nuevo).

**Vigiladas que aplican a lo nuevo** (además de §D-R0, §E6.B.3 y §E7.2): `_blank` y `window.open(` solo en `components/en-vivo/lib.ts` (C-26, VIVO-1F27 (f)); textos solo en `data.ts`, tipos solo en `types.ts`, sin `fetch(`, `console.`, `?? []`, `disabled`, `target=` ni `rel=` en `features/envivo` (VIVO-1F27, que ahora alcanza los archivos de 01h); toda mutación en un manejador con nombre con su guarda con ref, y la caché de mutaciones donde un clic envía (CH4-01, ATQ-CH4-30 a 33); ningún `isFetchingNextPage` (CH4-04) ni `.refetch(` sin `{ cancelRefetch: false }` (ATQ-CH4-34); ningún `if (m.isError) m.reset()` (`estatico-ch3-r2:173`); nada lee `.message` (`estatico-ch3-r1:96`); los símbolos de `refactor-01c-r1:427` no se declaran de nuevo; toda pantalla del admin, con sus controles dentro del contexto opaco y denso (`contexto-r1.ataque:75-117`); los nombres ocultos de las celdas, dentro de un ancestro posicionado (`table-desplazable-h6.test.tsx`: la tabla usa `Table` de `components/ui/`).

### §E8.3. Los seis inventarios (contra `9ddd0e8`)
1. **Pruebas que leen el código** (las 52 de §E7.3, sin nuevas en 01g1 que lean código): cambian `estatico-01f.test.ts` (lista cerrada) y `styles/clases-r1.ataque.test.ts` (C-32). `components/layout/estatico-r1.ataque.test.ts` no cambia (ningún `CampoContrasena`; ningún «Ocultar»). `features/admin/cuentas-r1.ataque.test.tsx:591` y `maestros-03b-r1.ataque.test.tsx:541` leen solo `features/admin`. El resto aplica sus reglas a lo nuevo ("Vigiladas").
2. **Conducta con la vista desmontada, por conteo o con rutas inesperadas** (la lección de L-01): 01h **no suma ninguna petición a una vista existente**: el destino nuevo es un enlace, y los accesos del inicio del admin (`features/admin/cuentas-view.test.tsx:166-190`, ADM-1F24) se derivan de `DESTINOS_POR_ROL` y exigen que la ruta exista (la existe). Por eso las pruebas que vigilan peticiones inesperadas en el marco del admin (`features/admin/errores-ch3-r1.ataque`, `formularios-ch3`, `rutas-ch3-r1.ataque`, `secuencias-ch3-r2.ataque`, `estado-pago-01g*`, `movimientos-01g`, `maestros-01g-r2/r3.ataque`, `usuarios-01g-r1/r2.ataque`, `redirige-01g`) no cambian: por `rg -l "inesperadas" frontend/src` cruzado con las que montan el marco del admin, ninguna monta `/admin/en-vivo`. Las nuevas fijan con la vista desmontada: crear, guardar o borrar avisan (el error o el éxito) y no navegan; «Iniciar» lleva la pestaña al aula o, si falla, la cierra con un aviso; una recarga fallida no avisa.
3. **Mutaciones que cambian lo que muestran las vistas nuevas:** crear, guardar y borrar una sala, e «Iniciar» (la abre) ⇒ `CLAVE_PREFIJO_DE_SALAS` (las dos listas) y `claveSala(salaId)`; un `404`, `SESION_YA_INICIADA` o `SESION_MODIFICADA` ⇒ lo mismo. **De otros módulos:** archivar o restaurar una clase y dar de baja o reactivar una cuenta (`features/clases`, `features/admin`, el mismo administrador) cambian qué clases y personas se pueden invitar y si una invitación sigue valiendo: la lista de clases invitables y la búsqueda de personas llevan `staleTime: 0` y se piden cada vez que se abre el formulario, y la sala se lee al abrir su edición, así que no hace falta que esos módulos marquen nada (no se tocan). Las listas de salas no muestran nada de eso (solo conteos).
4. **Claves nuevas** (en `services/envivoService.ts`): `CLAVE_PREFIJO_DE_SALAS = ["envivo", "salas"]`, `claveSalas(momento) = ["envivo", "salas", momento]`, `claveSala(salaId) = ["envivo", "sala", salaId]`, `CLAVE_CLASES_INVITABLES = ["envivo", "invitables", "clases"]`, `clavePersonasInvitables(termino) = ["envivo", "invitables", "personas", termino]`; de mutación, `CLAVE_CREAR_SALA = ["envivo", "crear-sala"]`, `claveEditarSala(salaId)`, `claveBorrarSala(salaId)`. Cada id va después de su segmento fijo; `momento` y `termino` también; `"sala"` y `"salas"` son segmentos distintos (el prefijo de las listas no alcanza el detalle). El `salaId` es el de la fila del servidor o el de la ruta en minúsculas (`useParams` pasa tal cual; la vista lo baja a minúsculas al armar la clave, como hace el servidor).
5. **Listas paginadas y respuestas de mutaciones:** ninguna mutación escribe su respuesta en la caché: se marcan viejas y se vuelven a pedir con todas sus páginas; unión con `unirPaginasSinRepetidas`; con páginas pendientes, una sala nueva aparece en su lugar si cae en lo cargado o al pulsar «Ver más». La lista de clases invitables no recibe escrituras.
6. **El foco:** en las listas, `useFocoDeLaLista` (al borrar, al mismo control de la fila vecina, a la vecina o al `h2`; si la sala se abre y pierde «Editar» y «Borrar sala», a su «Iniciar»; si la lista se reemplaza por su error, al `h2`). En el formulario: tras `409 SESION_MODIFICADA`, a «Título de la sala» al llegar la sala nueva; si la vista se reemplaza (`404`, abierta, error de carga), a la raíz de la vista (`tabIndex={-1}`, `useFocoAlPerderseElControl`); en el selector, «Quitar» lleva el foco al «Quitar» de la siguiente persona, de la anterior o al `h3` «Personas»; «Invitar» lleva el foco al texto «Invitada» que lo reemplaza (no al cuerpo). Al crear o guardar con éxito, la vista navega a `/admin/en-vivo` y el foco va al `h1` «En vivo». Nunca a `<body>`. Avisos excluidos: los de `CODIGOS_QUE_REDIRIGE_EL_CLIENTE` (la persona ve la pantalla de `apiClient`).

### §E8.4. Errores, aviso tardío y matriz
- **Traducción** (`features/envivo/data.ts` y `lib.ts`): `mensajeDeErrorDeSala(error, accion)` con `accion` `"guardar" | "borrar"` y `TRADUCCION_DE_ERRORES_SALAS` (códigos fijos, copiados del servidor de 01c: `SESION_YA_INICIADA` → S-29, `SESION_MODIFICADA` → S-27, `SESION_NO_ENCONTRADA` → G-08, `SIN_ACCESO_A_LA_SALA` → G-09, `ENVIVO_NO_DISPONIBLE` → T-32, `ROL_NO_PERMITIDO` → T-38; `textosPorCampo`: `salaId` → G-08; genéricos S-25 y S-26); `mensajeDeConsultaDeSalas(error)` (cursor → S-12; si no, S-10); `mensajeDeEntradaDeSala` (§E8.1). Los `VALIDACION` de los campos pintados (`titulo`, `inicio`, `duracionMinutos`, `invitados`) van a su `ErrorDeCampo` («invitados», bajo la sección «Invitados»); cualquier otro, al `MensajeError` del formulario, sin la ruta.
- **El aviso tardío de una sala** (nota de 01f para 01h): **completo, sin filtro**, como 01g1. Una sala no tiene clase ni contexto de solo lectura; lo que la vuelve inmutable (abierta o borrada) llega como código del servidor (`SESION_YA_INICIADA`, `SESION_NO_ENCONTRADA`), cuyos textos no piden repetir.
- **Matriz de 01h** (el primer resumen del programador la trae completa):

| Disparador | Reemplaza (R) | Redirige (D) | 409 / 404 | 5xx o red | En vuelo a la vez | Vista desmontada |
|---|---|---|---|---|---|---|
| «Próximas salas» / «Salas anteriores», primera carga | el bloque de esa lista: S-10, sin aviso; la otra sigue; las cuatro combinaciones | sin aviso | cursor: S-12 | S-10 | dos listas independientes | — |
| ídem, recarga con datos | otro `4xx`: la lista se reemplaza por su error | sin aviso | cursor: S-12 | conserva; un aviso S-11 por fallo, id único | `cancelRefetch: false` | sin aviso |
| «Ver más» | otro `4xx`: se reemplaza | sin aviso | cursor: S-12 | conserva, un aviso S-11 y el botón | `enEspera={isFetching}` | — |
| La vista montada de nuevo con una lista conservada y su recarga en vuelo | — | — | — | la lista sigue, sin S-10, hasta la respuesta | una recarga | — |
| «Iniciar» (fila) | — | sin aviso; pestaña cerrada | G-08 (la fila sale), T-32; pestaña cerrada | T-29 | una petición | la pestaña recibe el enlace; si falla, se cierra y un aviso |
| «Sí, borrar sala» | — | sin aviso | S-29: aviso, recarga, foco a «Iniciar»; G-08: aviso, la fila sale | un aviso S-26; la confirmación sigue | una petición | un aviso (error) o S-24 (éxito) |
| Lectura de la sala al abrir la edición | la vista: S-30 (error), G-08 (`404`), S-29 (abierta), con «Volver a En vivo» | sin nada | G-08 | S-30 | — | — |
| «Crear sala» / «Guardar cambios» | — | sin aviso | S-27 en el formulario y recarga (T-14); S-29 o G-08: la vista se reemplaza | `MensajeError` S-25 en el formulario; lo escrito se conserva | guarda con ref y caché de mutaciones: una petición | un aviso (error) o S-22/T-25 (éxito); no navega |
| «Iniciar ahora» | — | sin aviso; pestaña cerrada | primer paso como «Crear sala»; entrada como «Iniciar» | ídem | ídem | ídem |
| Clases invitables (y «Cargar más clases») | la sección de clases: S-19, sin aviso | sin aviso | — | S-19; con datos, se conservan y un aviso S-19 | `enEspera={isFetching}` | — |
| «Buscar» persona | — | sin aviso | — | los resultados: S-20, sin aviso | `enEspera` mientras busca | — |

### §E8.5. `VALIDACION` fuera de contrato y frases de recuperación
**`VALIDACION` fuera de contrato** (los dos formularios, «nueva» con sus dos botones y «editar»; `formulario-sala-01h.test.tsx`, VIVO-1H13). En cada caso, un solo mensaje legible (un `ErrorDeCampo` con texto o el `MensajeError` del formulario, nunca los dos ni ninguno), lo escrito (también los invitados) se conserva y el botón sale de la espera:
- (i) campo que el formulario no pinta: `"cuerpo: No es válido"` y `"claseId: …"` → `MensajeError`;
- (ii) mensaje vacío o de solo espacios (`""`, `"   "`, `"titulo: "`) → S-25 (bajo «Título de la sala» si el prefijo lo nombra);
- (iii) prefijo con ruta: `"invitados.claseIds.0: Elige una clase válida"` y `"invitados.usuarioIds.3: Elige una persona válida"` → el texto sin la ruta en el `MensajeError` (un prefijo con ruta nunca cae en un `ErrorDeCampo`, `lib/errores-de-api.ts:23`);
- (iv) campo que se pinta solo en otro modo: en «nueva», `"version: La versión de la clase en vivo no es válida"` → `MensajeError`; en «editar» no hay campo exclusivo del otro modo: se sustituye por el `400` general de 01c («Hay una clase o una persona que ya no se puede invitar.»), que va al `MensajeError` con su texto (DH-22 a);
- (v) un rechazo del servidor seguido de un envío que la validación local rechaza (por ejemplo, el `400` general y luego quitar todos los invitados): se lee solo «Invita al menos a una clase o a una persona».
- `lib-01h.test.ts` recorre `ENTRADAS_FUERA_DE_CONTRATO` con `mensajeDeErrorDeSala` (dos acciones), `mensajeDeConsultaDeSalas` y `mensajeDeEntradaDeSala`.

**Frases de recuperación** (`caminos-01h.test.tsx`, VIVO-1H17; `rutas` de `app/router` y el `QueryClient` de `app/providers.tsx`; en cada camino la acción vuelve a pedir lo prometido y el texto desaparece):
1. **S-10** (lista sin cargar) y **S-12** (cursor vencido, «Vuelve a abrir En vivo…»): (a) pulsar «En vivo» de la barra estando en `/admin/en-vivo` (otra `location.key`; `useRecargarAlPulsarLaSeccion`); (b) ir a «Movimientos» y volver antes de 30 s (`useMarcarViejaSiQuedoEnError`); (c) atrás y adelante. La vista no tiene id: no hay «otra sala y vuelta».
2. **S-27** (`SESION_MODIFICADA`): (a) volver a guardar tras la recarga; (b) «Volver a En vivo» y «Editar» otra vez (lee la sala de nuevo); (c) atrás y adelante.
3. **S-28** (la recarga tras el conflicto falló): (a) repetir «Guardar cambios» (pide la sala, no el `PUT`); (b) «Volver a En vivo» y «Editar» otra vez.
4. **S-30** (la sala no se pudo leer al abrir): (a) «Volver a En vivo» y «Editar» otra vez; (b) atrás y adelante; (c) pulsar «En vivo» y volver a abrirla.
5. **S-19** (clases invitables): (a) «Cargar más clases» si había datos (repite la página); (b) cerrar el formulario con «Volver a En vivo» y abrirlo otra vez (la lista se pide de nuevo, `staleTime: 0`).
6. **S-20** (la búsqueda falló): repetir «Buscar» con el mismo término (`refetch({ cancelRefetch: false })`) o con otro.
7. **S-25, S-26 y T-29** («Inténtalo de nuevo.»): repetir el control que falló; **T-32** («Inténtalo de nuevo en unos minutos.»): repetir «Iniciar» en la fila.
- «Avisa a administración.» (G-07) no aparece en 01h: el administrador modera y nunca recibe `SALA_LLENA`.

### §E8.6. Textos y `DESIGN.md`
**Ya aprobados (se reutilizan):** T-09 (duraciones), T-21 («Iniciar»), T-25 («Cambios guardados.»), T-29, T-32, T-38, G-06 a G-09, y los del servidor de 01c que se copian como fijos: «Escribe el título de la sala», «Invita al menos a una clase o a una persona», «Hay una clase o una persona que ya no se puede invitar.», «La sala se puede programar hasta 366 días adelante.», «Puedes invitar hasta 50 clases», «Puedes invitar hasta 200 personas». **Para aprobar en bloque** (en `features/envivo/data.ts`, `TEXTOS_SALAS`, y la fila del destino en `components/layout/data.ts`):

| Id | Dónde | Texto |
|---|---|---|
| S-01 | Destino de la barra (icono `Video`) | En vivo |
| S-02 | `h1` de la vista | En vivo |
| S-03 | Enlace `primary` | Nueva sala |
| S-04 | `h2` de las listas | Próximas salas · Salas anteriores |
| S-05 | Columnas | Sala · Inicio · Duración · Invitados · Acciones |
| S-06 | Celda «Invitados» | «{n} clases y {m} personas», «1 clase», «1 persona», «{n} clases», «{m} personas» |
| S-07 | Vacíos | No hay salas programadas. · Aún no hay salas anteriores. |
| S-08 | Cargando (cada lista) | Cargando las salas… |
| S-09 | «Ver más» | Ver más salas próximas · Ver más salas anteriores |
| S-10 | Primera carga fallida | No pudimos cargar las salas. Revisa tu conexión e inténtalo de nuevo. |
| S-11 | Recarga fallida con datos | No pudimos actualizar las salas. Mostramos la última versión que tenemos. |
| S-12 | Cursor vencido | Las salas cambiaron mientras las veías. Vuelve a abrir En vivo para verlas completas. |
| S-13 | Botones de la fila (nombre oculto: el título) | Iniciar · Editar · Borrar sala |
| S-14 | Vista de la edición | Volver a En vivo · Nueva sala · Editar sala |
| S-15 | Campo | Título de la sala |
| S-16 | Confirmación en línea | Nadie podrá entrar a esta sala y saldrá de la lista. · Sí, borrar sala · No borrar |
| S-17 | Botones del formulario | Crear sala · Iniciar ahora · Guardar cambios · Cancelar |
| S-18 | Sección de invitados | Invitados · Clases · Personas · Cargar más clases · Clases invitadas que ya no están en la lista · No hay clases activas. |
| S-19 | Clases invitables sin cargar | No pudimos cargar las clases. Revisa tu conexión e inténtalo de nuevo. |
| S-20 | Búsqueda fallida | No pudimos buscar. Revisa tu conexión e inténtalo de nuevo. |
| S-21 | Buscador | Buscar persona por nombre o correo · Buscar · Escribe al menos 3 letras · Invitar (oculto: «a {nombre}») · Invitada · Quitar (oculto: «a {nombre}») · Alumno · Maestro · Personas invitadas |
| S-22 | Éxito al crear | Sala creada. |
| S-23 | Búsqueda con más resultados / sin resultados | Hay más resultados: escribe más letras para encontrar a la persona. · No encontramos a nadie con esa búsqueda. |
| S-24 | Éxito al borrar | Sala borrada. |
| S-25 | Genérico al guardar (crear, iniciar ahora, editar) | No pudimos guardar la sala. Inténtalo de nuevo. |
| S-26 | Genérico al borrar | No pudimos borrar la sala. Inténtalo de nuevo. |
| S-27 | `SESION_MODIFICADA` (del servidor de 01c) | Otra persona cambió esta sala. Revisa los datos y vuelve a guardar. |
| S-28 | Recarga fallida tras el conflicto | No pudimos cargar la sala actual. Revisa tu conexión e inténtalo de nuevo. |
| S-29 | `SESION_YA_INICIADA` y la sala abierta al abrir la edición (del servidor de 01c) | Esta sala ya se abrió: no se puede cambiar ni borrar. |
| S-30 | La sala no se pudo leer al abrir la edición · cargando | No pudimos cargar la sala. Revisa tu conexión e inténtalo de nuevo. · Cargando la sala… |

**`docs/DESIGN.md`, literal (lo transcribe el orquestador con la autorización del humano):**
- **(1) §7.35, al final, una viñeta nueva:**
  > - **«En vivo» del administrador: salas (ENVIVO-01h):** destino «En vivo» de la barra (`/admin/en-vivo`, icono `Video`, activo en sus subrutas), pantalla densa y opaca (§8). Una `Card` con el `h1` «En vivo» y «Nueva sala» (`primary`, la acción principal); debajo, «Próximas salas» y «Salas anteriores», cada una una tabla (§7.9) con «Sala», «Inicio», «Duración», «Invitados» (el conteo: «2 clases y 5 personas»; los invitados se ven al editar) y «Acciones», de 20 en 20 con «Ver más salas próximas» o «Ver más salas anteriores». En «Próximas», «Iniciar» (`outline`, `sm`; abre el aula en una pestaña nueva, como «Entrar»), y mientras nadie la abrió, «Editar» y «Borrar sala» (`ghost`, `sm`; borrar con la confirmación de §7.14: «Nadie podrá entrar a esta sala y saldrá de la lista.», «Sí, borrar sala» y «No borrar»). En «Anteriores», sin «Iniciar»; una que nunca se abrió conserva solo «Borrar sala». «Nueva sala» y «Editar sala» son vistas propias (`/admin/en-vivo/salas/nueva` y `/admin/en-vivo/salas/:salaId`) con «Volver a En vivo», «Título de la sala», «Fecha y hora», «Duración» e «Invitados»: las clases activas con casillas y «Cargar más clases» (las invitadas que ya no están en la lista, aparte y marcadas), y las personas con «Buscar persona por nombre o correo», «Invitar» y la lista de «Personas invitadas» con «Quitar». Al pie, «Crear sala» (`primary`) e «Iniciar ahora» (`outline`), o «Guardar cambios» y «Cancelar». Una sala ya abierta no se edita: la vista dice «Esta sala ya se abrió: no se puede cambiar ni borrar.». Si otra persona la cambió, el formulario dice «Otra persona cambió esta sala. Revisa los datos y vuelve a guardar.», trae los datos nuevos y lleva el foco a «Título de la sala».
- **(2) §7.4, en la viñeta de los destinos del administrador,** el texto «"Maestros" (`/admin/maestros`) y "Movimientos" (`/admin/movimientos`); los demás» pasa a «"Maestros" (`/admin/maestros`), "Movimientos" (`/admin/movimientos`) y "En vivo" (`/admin/en-vivo`, en sus subrutas; ENVIVO-01h); los demás».

### §E8.7. Pruebas, comprobación humana, cierre y lecciones
**Pruebas requeridas** (reloj fijo donde haya fechas; `window.open` falso; `rutas` de `app/router` y la configuración de `app/providers.tsx` en las de vista; ninguna llama a la API):
- **VIVO-1H01** (`salas-01h.test.tsx`) El destino «En vivo» en la barra del admin, al final, activo en `/admin/en-vivo` y en sus subrutas (también con mayúsculas y barra final), y en los accesos del inicio del admin; el estudiante y el maestro no lo tienen.
- **VIVO-1H02** (ídem) La vista: `h1`, «Nueva sala» como única `primary`, las dos tablas con sus columnas; toda la vista dentro del contexto opaco y denso; los nombres ocultos de las celdas dentro de un ancestro posicionado.
- **VIVO-1H03** (ídem) Estados de cada lista (error → cargando → vacío → datos) con S-07, S-08 y S-10; las cuatro combinaciones de la primera carga.
- **VIVO-1H04** (ídem) Las filas: título, inicio en 24 h, duración, el conteo de S-06 en sus seis formas; los controles por momento y `puedeGestionar` (en «Anteriores», sin «Iniciar»; una nunca abierta, solo «Borrar sala»).
- **VIVO-1H05** (ídem) «Ver más» de cada lista con `cursor` y `cursorInicio`; recarga y «Ver más» fallidos: red o `5xx` conservan y avisan una vez (S-11, mismo id), cursor ⇒ S-12, `403`/`404` ⇒ el error; una sala repetida entre páginas aparece una vez; con páginas pendientes, una sala nueva aparece una sola vez.
- **VIVO-1H06** (ídem) «Borrar sala»: confirmación con el foco en «No borrar»; «No borrar» devuelve el foco; «Sí, borrar sala» ⇒ `DELETE`, S-24, la fila sale y el foco va a la vecina o al `h2`; `409 SESION_YA_INICIADA` ⇒ S-29, recarga y foco a «Iniciar»; `404` ⇒ G-08; red ⇒ S-26 y la confirmación sigue.
- **VIVO-1H07** (ídem) «Iniciar»: `POST /api/envivo/salas/{id}/entrada`, la pestaña abierta en el clic con `opener` nulo y el enlace por `location.replace`; con éxito, las listas se piden otra vez y la fila pierde «Editar» y «Borrar sala» con el foco en «Iniciar»; `404` ⇒ G-08 y la fila sale; los que redirigen, sin aviso; con la ventana bloqueada, la misma pestaña.
- **VIVO-1H08** (`formulario-sala-01h.test.tsx`) Crear: el cuerpo es `{ titulo, inicio (UTC), duracionMinutos, invitados: { claseIds, usuarioIds } }`; con éxito, S-22, navega a `/admin/en-vivo` con el foco en el `h1` y las listas se piden otra vez; validación local sin petición: título vacío, fecha pasada, sin invitados, más de 50 clases o 200 personas.
- **VIVO-1H09** (ídem) «Iniciar ahora»: `window.open` antes del primer `fetch`; `inicio: null`; luego la entrada; sin título o sin invitados, ninguna pestaña; si falla un paso, la pestaña se cierra.
- **VIVO-1H10** (ídem) Editar: abre con la lectura del servidor (`GET` ruta 8, una petición por apertura); `PUT` con la `version` **de esa lectura** aunque una recarga de la lista traiga otra (T-12); con éxito, T-25, navega y el foco va al `h1`.
- **VIVO-1H11** (ídem) `409 SESION_MODIFICADA`: S-27, una lectura de la sala, los valores y la versión se reemplazan **al llegar** y el foco va a «Título de la sala»; volver a guardar manda la versión nueva; recarga fallida ⇒ S-28 y «Guardar cambios» pide la sala sin `PUT` (T-14).
- **VIVO-1H12** (ídem) La edición de una sala abierta (`puedeGestionar` falso) ⇒ S-29 sin formulario; `404` ⇒ G-08; error de carga ⇒ S-30; en los tres, «Volver a En vivo» y el foco en la raíz.
- **VIVO-1H13** (ídem) `VALIDACION` fuera de contrato, (i) a (v) de §E8.5, en «nueva» (con los dos botones) y en «editar».
- **VIVO-1H14** (`invitados-01h.test.tsx`) Clases: las activas con casillas, «Cargar más clases», las invitadas fuera de lo cargado aparte y marcadas; quitar y volver a marcar; S-19 y su recuperación.
- **VIVO-1H15** (ídem) Personas: sin pedir con menos de 3 letras (S-21); `GET /api/admin/usuarios?q=…&limite=20`; solo cuentas activas de alumno o maestro; «Invitar» ⇒ «Invitada» con el foco en ese texto; «Quitar» ⇒ el foco al «Quitar» vecino o al `h3`; S-23 en sus dos formas; S-20 y repetir «Buscar»; Enter en el buscador no envía el formulario de la sala.
- **VIVO-1H16** (`formulario-sala-01h.test.tsx` y `salas-01h.test.tsx`) Doble envío con `fireEvent.submit` y `fireEvent.click` reales: «Crear sala», «Iniciar ahora», «Guardar cambios», «Sí, borrar sala», «Iniciar», «Buscar» y «Cargar más clases» ⇒ una petición cada uno; con el control montado de nuevo mientras vuela, una (caché de mutaciones); cada guarda se comprueba quitándola.
- **VIVO-1H17** (`caminos-01h.test.tsx`) Las frases de §E8.5, un caso por camino.
- **VIVO-1H18** (ídem) La vista montada de nuevo (pulsar «En vivo», volver de «Movimientos», el historial) con una lista conservada y su recarga en vuelo: la lista sigue, sin S-10; al soltarla con éxito, la nueva; con otro fallo de red, se queda y un aviso.
- **VIVO-1H19** (`salas-01h.test.tsx`) Vista desmontada (se navega a «Movimientos» con la petición en vuelo): crear, guardar y borrar avisan una vez y no navegan; «Iniciar» lleva la pestaña al aula o la cierra con un aviso.
- **VIVO-1H20** (`editar-sala`, dentro de `formulario-sala-01h.test.tsx`) `key={salaId}`: de la edición de la sala A a la de B (por la URL), el formulario se monta de nuevo con la lectura de B, sin valores de A.
- **VIVO-1H21** (`lib-01h.test.ts`) `textoDeInvitados`, `cuerpoDeCrearSala`, `cuerpoDeEditarSala`, `valoresDeLaSala`, `validarFormularioDeSala`, las rutas; la traducción con `ENTRADAS_FUERA_DE_CONTRATO` (§E8.5); los textos fijos aunque el servidor mande otros.
- **VIVO-1H22** (`salas-01h.test.tsx`) El estudiante y el maestro en `/admin/en-vivo` terminan donde manda la guarda por rol, sin pedir `/api/admin/salas`.

**Comprobación humana:** 01h deja listo el **punto 6** de §E1.9 (el admin, con el teclado: crea una sala invitando a la clase del alumno, «Iniciar» la abre, el alumno la ve en «Próximas» y entra, el admin la cierra; al borrar una sala no abierta, el foco queda en un lugar visible). Con 01f y 01g1, quedan listos los puntos **1 a 6**: con DH-19 (a), aprobada, al cerrar 01h van las **dos tandas** de K-05 (la de FORO-01, 7 puntos, y la de ENVIVO, puntos 1 a 6, cada una de hasta 10 minutos), con los datos previos de §E2.5 (sin la clase 3, que es del punto 7). Los puntos 7 y la segunda parte van con 01i y 01g2.

**El cierre de 01h (DH-19 a, con DH-23):** con DH-23 (a), el PR intermedio a `main` con 01a a 01h (las grabaciones no estarán terminadas aunque el proveedor ya respondió), y los documentos de la primera tanda de §E1.10 que no dependen de grabaciones: `CLAUDE.md` («Ubicaciones compartidas»: `components/en-vivo/`, `services/envivoService.ts`, `lib/fecha-local.ts`; la segunda excepción de `services/navegacion.ts`, `llevarAlAula`, K-08; la fila del módulo `envivo`: la página de la clase, «Próximas» y las salas del admin), ESSENTIALS «Tablas» (las de 01b) y PRD §6 (las vistas nuevas sin grabaciones). Los textos literales los propone el manager en su revisión final y los aplica el orquestador.

**Lecciones de 01f y 01g1, desde el primer paso:** las pruebas se escriben y se ven en rojo antes del código; cada guarda se comprueba quitándola; los dobles envíos con `fireEvent` reales y el `submit` con `fireEvent.submit`; la versión fijada al abrir (T-12) y la recarga tras el conflicto decidida al llegar la respuesta (T-14); el aviso de una respuesta tardía se decide al llegar; ninguna petición nueva en una vista existente sin inventariar las pruebas que vigilan rutas inesperadas (L-01); nada se declara redundante sin la mutación que lo pruebe; la matriz va en el primer resumen.

**Pasos:** (1) el orquestador lleva S-01 a S-30, DH-21 y DH-22 al humano y transcribe §E8.6; (2) programador: claves, `types`, `data`, `lib` y `lib-01h.test.ts`; `hooks`; las vistas y componentes con sus pruebas; el destino y las rutas con la lista cerrada (`contenedor-rol`, `estatico-01f`); (3) `npm run lint` y `npx vitest run src/features/envivo src/components/layout src/app src/features/admin` (antes, la pregunta de "Trabajo en paralelo"); (4) tester: ronda 0 (C-29 a C-31) y ronda 0 bis (C-32), ataques; manager: suite completa y `build`; commit; las dos tandas de la comprobación humana y el PR intermedio (DH-19 a).

### §E8.8. Para el humano
- **DH-21 · Cómo se ve la lista de salas cuando hay muchos invitados (O-28 y decisión 3 de 01c).** Hoy el servidor manda, por cada sala de la lista, todos sus invitados (hasta 250); con 20 salas por página son unos 500 KB en el peor caso.
  - **(a) Recomendada: sin tocar el servidor.** La lista pide 20 salas por página y muestra solo el conteo («2 clases y 5 personas»); los nombres se ven al editar la sala. Es una pantalla del administrador, de uso esporádico.
  - (b) Cambiar el servidor para que la lista mande solo los conteos (una subentrega de backend aparte, con sus pruebas; cambia `shared/`). Más ligera, pero agrega una subentrega.
- **DH-22 · Qué ve el administrador cuando una sala ya no se puede guardar porque una clase invitada se archivó o una persona invitada se dio de baja (O-26, D02c y decisión 6 de 01c).** El servidor responde «Hay una clase o una persona que ya no se puede invitar.» sin decir cuál.
  - **(a) Recomendada: sin tocar el servidor en 01h.** El formulario muestra ese mensaje; el administrador revisa las clases invitadas que aparecen aparte («Clases invitadas que ya no están en la lista», que reúne las archivadas) y las personas, y quita la que no vale. Es un caso raro (alguien archivó o dio de baja entre crear y editar la sala).
  - (b) Que el servidor marque cada invitado que ya no vale (un campo más en la sala; toca `shared/`, `core/` y el adaptador, con pruebas): el formulario diría exactamente cuál quitar. Sería una subentrega de backend aparte (o entraría con 01d, que ya toca `shared/src/envivo.ts`).
- **DH-23 · El PR intermedio al cerrar 01h (DH-19 a), ahora que el proveedor respondió (§E8.9).** DH-19 (a) decía «si para entonces el proveedor no ha respondido». Ya respondió, pero las grabaciones (01d, 01e, 01g2 e 01i) siguen sin construir.
  - **(a) Recomendada: el PR intermedio va igual al cerrar 01h**, con todo lo de clases en vivo sin grabaciones; las grabaciones, en un PR posterior. La condición de DH-19 (a) se lee como «si las grabaciones no están terminadas».
  - (b) Esperar a 01i para un solo PR (DH-16).

### §E8.9. Grabaciones tras la respuesta del proveedor (2026-11-25)
**(Decisión del humano, 2026-11-25.)** Literal en `aprobacion.md`, "Respuesta del proveedor sobre el MP4 (2026-11-25)", y en `docs/ESTADO.md` §4 y §3. Esta sección **no cambia 01h** ni rediseña todavía 01d, 01e, 01g2 e 01i: fija lo que su enmienda de arranque debe aplicar, con marcas mínimas donde el plan decía lo contrario. No se escribe aquí ningún dato de la cuenta ni del ticket del proveedor.

**Lo que respondió el proveedor, en resumen:** su API de BigBlueButton solo expone `presentation`, y `getRecordings` no listará el video en ningún plan; el enlace firmado del MP4 dura 15 minutos; el aviso de grabación lista (`meta_bbb-recording-ready-url`) aún no funciona y será solo para el MP4; prepara una API propia para copiar el MP4 (sin fecha firme); los planes de pago funcionan igual que el gratuito.

**Las seis decisiones, literales:**
> 1. Mantén el orden de la Enmienda 6.
> 2. En la subentrega de grabaciones, la consulta periódica de getRecordings pasa de respaldo a mecanismo principal. El aviso de grabación lista queda como mejora futura; nada depende de él.
> 3. El respaldo provisional (enlace del reproductor, formato presentation) es el comportamiento por defecto hasta que exista la API del MP4. Registra como riesgo aceptado que ese enlace no lleva firma y se puede compartir fuera de la clase.
> 4. La obtención del MP4 va detrás de una pieza propia en core/ (por ejemplo, "obtener el MP4 de una grabación"), sin implementación del proveedor por ahora. Cuando llegue su API se agrega como adaptador aparte, sin tocar la parte estándar de BigBlueButton.
> 5. DEPLOY no depende de esa API: si no está lista, la plataforma sale con el reproductor provisional.
> 6. Todo lo que identifica a la cuenta del proveedor (URL, secreto, número de cuenta y la futura llave de la API del MP4) va en backend/.env, y en backend/.env.example solo el nombre de la variable sin valor. Nada de eso se escribe en el código ni en las pruebas. Pasar de la cuenta de prueba a la del colegio debe ser solo cambiar esos valores.

**Lo que cambia en el plan de las subentregas en espera** (lo escribe su enmienda de arranque; aquí, el qué):
1. **El orden (decisión 1):** 01f → 01g1 → 01h (sin cambio) y después **01d → 01e → 01g2 → 01i** **(Decisión del humano, 2026-11-30: pasa a 01d → 01g2 → 01e → 01i; manda §E-01d)**. **Dejan de esperar al proveedor:** con las decisiones 3 y 4, ninguna necesita su API del MP4; arrancan después de 01h, cada una con su enmienda de arranque. La PARADA de la comprobación 3 (§D-1, §E6.3) queda **resuelta por decisión del humano**: no hay MP4 por `getRecordings`, y el diseño sigue sin él.
2. **01d, el registro de grabaciones (decisión 2):** el sondeo periódico de `getRecordings` (cada 10 minutos, 30 días hacia atrás, S-08) es **el mecanismo principal**, no un respaldo. El aviso de grabación lista (`verificarAvisoDeGrabacion`, ya probada en 01a, y su ruta, que era de DEPLOY por N-32) queda como **mejora futura**: nada lo usa ni depende de él, y DEPLOY no lo conecta.
3. **01d, 01g2 e 01i, el reproductor provisional por omisión (decisión 3, que generaliza la c) del 2026-11-24):** toda grabación registrada se muestra con el enlace del reproductor (`presentation`), marcada como provisional, mientras no tenga MP4 copiado; es el comportamiento normal, no un plan B. El análisis de §E6.8 sigue valiendo: **sin cambiar la migración** (estado `pendiente`, `clave_objeto` fija desde el registro, el enlace pedido a `getRecordings` por `record_id` al abrirla, sin guardarlo). **Riesgo aceptado por el humano (R-25):** el enlace del reproductor no lleva firma y se puede compartir fuera de la clase; quien lo tenga ve la grabación. La plataforma solo lo entrega a quien tiene acceso a la clase (rutas 13 y 14, con la cadena de middleware), pero no puede retirarlo después. Hasta que exista la copia, **no se borra nada en el proveedor** (§E6.8 b: el borrado a 30 días solo corre tras una copia verificada), y la grabación vive solo ahí (si la cuenta se cierra, se pierde: lo sabe el humano desde PB-1).
4. **01d, el MP4 detrás de un puerto propio (decisión 4):** un puerto nuevo en `core/envivo/` (por ejemplo, `FuenteDelVideo` con `obtenerVideo(recordId)`, que devuelve el flujo del MP4 o «no disponible»), **separado de `ProveedorDeAula`**, y **sin implementación del proveedor** por ahora: el adaptador por omisión responde siempre «no disponible», y el worker deja la grabación provisional sin error ni reintento (no es un fallo). La copia de PB-1 (a) (flujo por partes, verificación de tamaño y tipo, borrado a 30 días) queda escrita para cuando exista un adaptador; las pruebas la ejercen con un doble del puerto. Cuando llegue la API del proveedor, se agrega un adaptador aparte (`adapters/live/video-del-proveedor.ts` o similar), **sin tocar `adapters/live/bbb.ts`** ni la parte estándar de BigBlueButton. El host de descargas y la vigencia de 15 minutos son de ese adaptador futuro (§E6.8, puntos 3 y 4, pasan a él).
5. **DEPLOY (decisión 5):** no depende de esa API: si no está lista, la plataforma sale con el reproductor provisional. La fila de DEPLOY de `ESTADO.md` §3 sobre el aviso de grabación lista deja de ser requisito.
6. **La configuración de la cuenta (decisión 6):** `BBB_URL` y `BBB_SECRET` ya cumplen (en `backend/.env`; en `backend/.env.example`, leído por su ruta explícita, solo los nombres con el valor vacío). El número de cuenta y la llave de la API del MP4 serán **variables nuevas del adaptador futuro**, con el mismo trato (nombre sin valor en `backend/.env.example`, validación en `config/env.ts`, nada en código ni pruebas); 01d no las agrega mientras no exista ese adaptador. Pasar de la cuenta de prueba a la del colegio es cambiar esos valores en el `.env` del servidor (DEPLOY), sin cambiar código. Las pruebas siguen sin llamar al proveedor y sin valores de la cuenta.

**Comprobación de PARADA: ninguna.** Contra el árbol de `9ddd0e8`:
- **La migración de 01b** (`20261118190710_envivo_01_clases_en_vivo`) **no cambia:** el reproductor provisional cabe en el esquema actual (§E6.8, análisis de c): `pendiente` como estado provisional, `clave_objeto` fija desde el registro, ninguna columna para el enlace). El valor de enum opcional `sin_video` de §E6.8 sigue siendo opcional y, si la enmienda de 01d lo quisiera, sería una migración **nueva** (solo agrega), no un cambio de la aplicada.
- **01a no cambia:** el puerto `ProveedorDeAula` (`core/envivo/proveedor.ts`) solo tiene `abrirSala`, `enlaceDeEntrada` y `estadoDeLaSala`; el MP4 va en un puerto nuevo, no en este. `config/env.ts` y las variables `BBB_*` ya siguen la decisión 6. `adapters/live/bbb.ts` (las comprobaciones `listarGrabaciones` y `borrarGrabacion`) y el subcomando `envivo:comprobar -- video` siguen como diagnóstico (dirán que no hay formato de video).
- **01b, 01c, 01c2, 01f y 01g1 no cambian:** ninguna toca grabaciones.
- **La decisión c) del 2026-11-24** no se contradice: la decisión 3 la convierte en el comportamiento por defecto.
- **Un detalle para el humano, sin PARADA:** el plan (§E6.8) y `aprobacion.md` nombran los dominios públicos del proveedor (el del reproductor y el de descargas). No identifican la cuenta (la decisión 6 habla de la URL de la cuenta, el secreto, el número de cuenta y la llave), pero si el humano los considera datos de la cuenta, el orquestador los puede generalizar en esos dos documentos.

## §E7. Enmienda 7 (2026-11-25): la enmienda de arranque de 01g1 («Próximas clases en vivo»)
Base: **`75dc22e`** (01f cerrada). **§E7 manda sobre lo anterior en lo que toca a 01g1** (§D-5 «Próximas clases en vivo», §E6.1, §E6.B.11 y la fila «Próximas (01g)» de la "Matriz"). Búsquedas con la exclusión de §E1.4. 01g1 no toca `backend/`, `shared/` ni `infra/`: consume la ruta 12 (`GET /api/envivo/proximas`, roles estudiante y maestro, hasta 20, `proximasRespuestaSchema`) y las entradas de las rutas 5 y 11.

**Lo que el humano aprueba, en llano:** en el inicio del alumno y del maestro aparece «Próximas clases en vivo»: las clases en vivo y las salas de la administración de los próximos 7 días, cada una con su fecha y hora, la marca «En vivo hoy» si es hoy y el botón para entrar (el maestro, «Iniciar» en sus clases). Si no hay ninguna, el bloque no aparece; si no se pudo cargar, lo dice en el bloque. Apruebas sus textos en bloque (§E7.6). No hay decisiones nuevas.

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | Diseño del bloque y lo que se comparte con `features/envivo` | §E7.1 |
| 2 | "Se toca" (19, con L-01), "No se toca", lista cerrada, C-27 y C-28, vigiladas | §E7.2 |
| 3 | Los seis inventarios contra `75dc22e` | §E7.3 |
| 4 | Errores, aviso tardío, foco y matriz | §E7.4 |
| 5 | Frases de recuperación y sus caminos; `VALIDACION` | §E7.5 |
| 6 | Textos y `DESIGN.md`, literal | §E7.6 |
| 7 | Pruebas `VIVO-1G01` a `VIVO-1G15`, comprobación humana y lecciones de 01f | §E7.7 |

### §E7.1. Diseño
- **Dónde vive (regla 9: un módulo no importa de otro).** El bloque es de `features/clases` (`components/proximas-clases-en-vivo.tsx`, como §E6.1), y lo que comparte con `features/envivo` **sube a `components/en-vivo/`**:
  - `components/en-vivo/lib.ts` recibe, movidas tal cual desde `features/envivo/lib.ts`, `esHoy`, `textoDeLaInsignia` y `textoDeFechaDeLaSesion` (con su `FORMATO_DE_HORA` y `horaDe`, privados) y `rutaDeEntradaDeSesion` (que pasa a armar la ruta completa `/api/clases/{claseId}/sesiones-en-vivo/{id}/entrada`), y suma `rutaDeEntradaDeSala(salaId)` (`/api/envivo/salas/{salaId}/entrada`). `features/envivo/lib.ts` las reexporta con el mismo nombre. **Sigue con un solo `_blank`** (C-26 y VIVO-1F27 (f)); ningún comentario lo nombra.
  - `components/en-vivo/data.ts` (nuevo): `TEXTOS_DE_LA_ENTRADA` (`entrar`, `iniciar`, `entrarOculto`, `fechaYHora`, `insignia`, y el genérico T-29), y `MENSAJES_DE_LA_ENTRADA`, un objeto con dos mapas de códigos, `clase` (T-30, T-31, T-32, T-35, T-36, T-37 de §E6.B.7) y `sala` (G-06 a G-09 de §E7.6 y T-32), más los `textosPorCampo` de cada tipo (`claseId` → T-37, `sesionEnVivoId` → T-35; `salaId` → G-08). `features/envivo/data.ts` toma de ahí esos valores (`TEXTOS_EN_VIVO.entrar: TEXTOS_DE_LA_ENTRADA.entrar`, `…MENSAJES_DE_LA_ENTRADA.clase` dentro de `mensajesPorCodigo`, el genérico `entrar`): **los valores no cambian**, solo dónde se escriben.
  - `services/envivoService.ts` no cambia (`CLAVE_PROXIMAS` ya existe).
- **`features/clases`:**
  - `hooks.ts`: `useProximasClasesEnVivo()` (`useQuery`, `queryKey: CLAVE_PROXIMAS`, `GET /api/envivo/proximas`, `schema: proximasRespuestaSchema`); y en `useUnirseAClase`, `onSuccess` marca vieja `CLAVE_PROXIMAS` (`{ cancelRefetch: false }`).
  - `lib.ts`: `mensajeDeEntradaDesdeProximas(error, tipo)` (`null` ante `CODIGOS_QUE_REDIRIGE_EL_CLIENTE`, que el archivo ya importa; si no, `mensajeDeErrorDeApi` con `MENSAJES_DE_LA_ENTRADA[tipo]` y el genérico T-29), `rutaDeEntradaDeProxima(proxima)` (por `tipo`: la de la sesión con `proxima.clase.id`, o la de la sala), `renuevaProximas(error)` (`SESION_NO_ENCONTRADA`, `CLASE_ARCHIVADA`, `SIN_ACCESO_A_LA_CLASE`, `SIN_ACCESO_A_LA_SALA`) y `estadoDeProximas({ data, isError, error })` (`"nada"` cargando o vacío sin haber tenido filas; `"error"` sin datos, o con datos y un error que no es de red ni `5xx`; `"datos"` con filas, también con un fallo de red o `5xx` de la recarga). La regla «red o `5xx`» se escribe en este archivo con la forma de una línea de las demás (`esApiError`, `SIN_CONEXION`, `estado >= 500`; la subida a `lib/` ya tiene su fila en `ESTADO.md` §3).
  - `data.ts`: `TEXTOS_PROXIMAS` (G-01 a G-05). `types.ts`: reexporta `ProximaClaseEnVivo` de `@campus/shared` y declara `EstadoDeProximas`.
  - `components/proximas-clases-en-vivo.tsx`: `ProximasClasesEnVivo` con la prop `rol: "estudiante" | "maestro"`. Una `Card` con una `section` (`aria-labelledby` de su `h2` «Próximas clases en vivo», `tabIndex={-1}` en la `section` para el foco); la lista con divisores de 1 px; cada fila: el título (texto en `--text-body`, peso 700, **no** encabezado), debajo el nombre de la clase o G-02 y `textoDeFechaDeLaSesion` (`--text-small`, `--muted-foreground`), la insignia de evento (`Badge variant="evento"`, `textoDeLaInsignia`) si `esHoy` con `new Date()` del render, y a la derecha (debajo a 360 px) `BotonEntrar` (`outline`, `size="sm"`): «Iniciar» si `rol === "maestro"` y `tipo === "clase"`; «Entrar» en los demás casos (el maestro invitado a una sala entra como asistente). `mensajeDeError={(error) => mensajeDeEntradaDesdeProximas(error, proxima.tipo)}`; `alFallar` marca vieja `CLAVE_PROXIMAS` si `renuevaProximas(error)`; `alEntrar`, con «Iniciar», marca vieja `clavePrefijoDeSesiones(proxima.clase.id)`. El bloque llama `useRecargarAlPulsarLaSeccion(proximas)` y `useMarcarViejaSiQuedoEnError(CLAVE_PROXIMAS)` y `useFocoAlPerderseElControl(seccionRef, clave)` con la clave de los ids de las filas. Sin duración en la fila ni agrupación por fecha (el texto ya lleva la fecha; corrige el «agrupa por fecha local» de N-21, §E1.8: decisión técnica).
  - `inicio-estudiante-view.tsx` e `inicio-maestro-view.tsx`: `<ProximasClasesEnVivo rol=… />` entre `BloqueDestacado` y `PanelMisClases` (§D-5 decía «después de "Próximas entregas"», que no existe). Nada más cambia en las vistas.
- **Sin «Ver más»** (la ruta da hasta 20) **ni botón propio**: no hay `enEspera=` nuevo (V-06 no cambia: `boton-entrar.tsx` sigue en 1).

### §E7.2. "Se toca", "No se toca", lista cerrada, C-n y vigiladas
**"Se toca": 19 archivos** (por `rg -n "useClasesInscritas|useClasesImpartidas|useUnirseAClase|vi\.mock\(\"\./hooks\"|ESPERADOS|esHoy|textoDeLaInsignia|textoDeFechaDeLaSesion|rutaDeEntradaDeSesion" frontend/src` y, por L-01 del manager, `rg -l "inesperadas" frontend/src` cruzado con las pruebas que montan los inicios): 14 del programador, 2 de la lista cerrada, 2 C-n del tester y `docs/DESIGN.md`. No pasa de 30.
1. `frontend/src/components/en-vivo/data.ts` (nuevo)
2. `frontend/src/components/en-vivo/lib.ts`
3. `frontend/src/features/envivo/lib.ts` (las cuatro salen y se reexportan)
4. `frontend/src/features/envivo/data.ts` (los textos de la entrada y de la fecha, desde `components/en-vivo/data.ts`, mismos valores)
5. `frontend/src/features/clases/components/proximas-clases-en-vivo.tsx` (nuevo)
6. `frontend/src/features/clases/hooks.ts`
7. `frontend/src/features/clases/lib.ts`
8. `frontend/src/features/clases/data.ts`
9. `frontend/src/features/clases/types.ts`
10. `frontend/src/features/clases/inicio-estudiante-view.tsx`
11. `frontend/src/features/clases/inicio-maestro-view.tsx`
12. `frontend/src/features/clases/proximas-01g1.test.tsx` (nuevo)
13. `frontend/src/features/clases/caminos-01g1.test.tsx` (nuevo)
14. `frontend/src/features/clases/traduccion-01g1.test.ts` (nuevo)
15. `frontend/src/features/envivo/estatico-01f.test.ts` (**lista cerrada**: `ESPERADOS` suma `"/src/components/en-vivo/data.ts"` en su orden, y el título de la precondición pasa de «los doce archivos de producción de 01f» a «los trece archivos de producción de 01f y 01g1»; ninguna otra aserción cambia)
16. `frontend/src/features/clases/consultas-ch3.test.tsx` (**lista cerrada, L-01**: monta los dos inicios con un `fetch` falso que anota toda ruta sin respuesta preparada en `inesperadas` y afirma que no hay ninguna, líneas 449 y 462, en CH3-B09 de cada inicio; el `GET /api/envivo/proximas` nuevo pondría en rojo 4 casos. **El cambio exacto:** en `respuestaNormal` (línea 86), después de la rama de `/api/clases/impartidas` (líneas 97-103), una rama `if (pathname === "/api/envivo/proximas") return respuestaJson(200, { proximas: [] })`. Con la lista vacía el bloque no se pinta. **No se tocan** las aserciones de las líneas 449 y 462 ni ninguna otra)
17. `frontend/src/features/clases/inicio-sin-datos-02c-r1.ataque.test.tsx` (**C-27**)
18. `frontend/src/features/clases/inicio-sin-datos-r2.ataque.test.tsx` (**C-28**)
19. `docs/DESIGN.md` (§E7.6; lo transcribe el orquestador)

**"No se toca"** (base `75dc22e`): todo `backend/`, `shared/`, `infra/`, `.env*`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, ESSENTIALS, ARCHITECTURE, PRD; en `frontend/src`, todo lo que no está arriba, en particular `components/en-vivo/boton-entrar.tsx` y `hooks.ts`, `services/`, `components/seccion/`, `components/foco/`, `app/`, los componentes y la vista de `features/envivo`, `components/ui/badge.tsx` y toda prueba existente salvo las cuatro de arriba (dos de la lista cerrada y los dos C-n). Una prueba normal no inventariada en rojo en la ronda 0: **PARADA**.

**C-n (los aplica el tester, ronda 0, texto fijo):** los dos inicios montan el bloque, que llama a `useProximasClasesEnVivo` de `./hooks`; estas dos pruebas doblan `./hooks` con una fábrica que no lo trae, y con Vitest 4 leer ese export lanza un error.
- **C-27:** `features/clases/inicio-sin-datos-02c-r1.ataque.test.tsx:32-38`. La fábrica suma, después de `useListaConservadaTrasLaPagina: () => false,`, la línea `useProximasClasesEnVivo: () => ({ data: undefined, error: null, isError: false, isLoading: false, isFetching: false, isStale: false, refetch: () => Promise.resolve() }),`, y el comentario de arriba suma: «ENVIVO-01g1 ronda 0 (C-27, §E7.2): el inicio pinta «Próximas clases en vivo», que llama a useProximasClasesEnVivo de ./hooks; la fábrica suma un doble inerte sin datos ni error (el bloque no se pinta). Ninguna aserción cambia. Sigue protegiendo lo mismo: los inicios sin error, sin carga y sin datos no afirman vacío ni total.».
- **C-28:** `features/clases/inicio-sin-datos-r2.ataque.test.tsx:39-47`, la misma línea después de `useListaConservadaTrasLaPagina: () => false,` y el mismo comentario con «C-28».
- **No cambian:** C-22 (V-06: ningún `enEspera=` nuevo), C-23 (`features/clases/lib.ts` ya importa la lista de códigos), C-24 (los inicios no llaman a `perspectivaDeRuta(`: cada vista sabe su rol), C-25 y C-26 (ningún `_blank` nuevo).

**Vigiladas que aplican a lo nuevo** (además de §D-R0 y de las restricciones de §E6.B.3, que siguen): `_blank` y `window.open(` solo en `components/en-vivo/lib.ts`, una vez (C-26, VIVO-1F27 (f)); `components/en-vivo/` no importa de `features/` (VIVO-1F27 (d), `refactor-01c-r1:419`); textos solo en `data.ts` y `lib.ts`/`hooks.ts` sin frases (VIVO-1F27 (b), que ahora alcanza `components/en-vivo/data.ts`); ningún tipo fuera de `types.ts` (VIVO-1F27 (a), `tareas-01d-r3:391` no aplica); `features/clases` sin `?? []` ni ternarios anidados en JSX (`features/clases/estatico-r1.ataque.test.ts`), sin la expresión de ruta ni `.split(":")` (`errores-ch3-r1.ataque`), sin leer `.puedeBorrar`/`.administracion` ni llamar a `perspectivaDeRuta(` (`estatico-02c-r1`); `features/clases/lib.ts` sigue siendo el único lector de `.message` aprobado del módulo y el bloque no lee `.message` (`estatico-ch3-r1:96`); ningún `isFetchingNextPage` ni `.refetch(` sin `{ cancelRefetch: false }` (CH4-03, CH4-04, ATQ-CH4-34); la mutación de la entrada solo dentro de `BotonEntrar` (ATQ-CH4-31/32). Una sola `primary` por inicio (`inicio-estudiante-view.test.tsx` PR-A18c, `clases-r3.ataque:122-131`): el bloque no tiene ninguna.

### §E7.3. Los seis inventarios (contra `75dc22e`)
1. **Pruebas que leen el código** (las 52: las 49 de antes de 01f más `estatico-01f` y las tres `envivo-01f-r1/r2/r3.ataque`, que no leen código): cambia `estatico-01f.test.ts` (lista cerrada, arriba). Las reglas de C-26 (`entregas-01d-r1:896-908`: `_blank` solo en dos archivos, uno en `components/en-vivo/lib.ts` con `opener` anulado) y de VIVO-1F27 se cumplen con las funciones movidas, que no escriben `_blank`. `features/tareas/entregas-01d-r1:866` y `ver-mas-01e-r3:296-337` leen `features/clases/lib.ts` y `hooks.ts` con reglas sin lista (`?? []`, `disabled`, `console.`, importar de otro módulo de `features`): importar de `@/components/en-vivo/…` no lo es. `features/clases/errores-ch3.test.ts:272-287` (CH3-B15 (4)) no cambia: el bloque no llama a `erroresDeFormularioClases(`. `estatico-03c1-r1:78-82` (CL3-R1-34) sigue: `features/clases/hooks.ts` no declara tipos.
   - **Las que vigilan peticiones con una lista de rutas inesperadas (L-01 del manager).** Por `rg -l "inesperadas" frontend/src` (49 archivos) cruzado con las que montan `InicioEstudianteView`, `InicioMaestroView` o las rutas `/estudiante` y `/maestro`:
     - **`features/clases/consultas-ch3.test.tsx` cambia** (lista cerrada, número 16 de "Se toca"). Su `fetch` falso anota en `inesperadas` toda ruta sin respuesta en `respuestaNormal` (línea 86) y los dos casos CH3-B09 lo afirman vacío (líneas 449 y 462), con los dos inicios entre sus vistas (líneas 395-407): con el bloque, `GET /api/envivo/proximas` caería ahí y pondría en rojo 4 casos. Se suma la rama que responde `{ proximas: [] }`; las aserciones no cambian.
     - **No cambian:** `features/clases/recargas-ch6b-r1.ataque.test.tsx` (monta `/estudiante` y `/maestro`, pero `inesperadas` solo aparece en títulos de ATQ-CH6-44, sin una lista de rutas, y sus conteos filtran por la ruta de cada lista, `deLaLista`, línea 652); `recursos-03d-r1/r2/r3.ataque.test.tsx` (anotan rutas inesperadas, pero no montan los inicios: `/maestro` solo es el valor de `rutaActual` doblado). Las otras 44 no montan los inicios.
2. **Conducta con la vista desmontada o por conteo de peticiones:** las pruebas que montan los inicios (`inicio-estudiante-view.test.tsx`, `inicio-maestro-view.test.tsx`, `consultas-ch3.test.tsx` (que sí cambia, arriba), `clases-r1/r2/r3.ataque`, `ventana-02c-r2.ataque`, `cargar-mas-02c-r2.ataque`, `clase-archivada-01d2-r3.ataque`, `guardas-ch4.test.tsx` de `features/clases` y de `features/auth`, y `app/marco-r1`, `router.ataque`, `fondo-r1`, `fondo-de-la-app`, `contrasena-visible`, `cambiar-contrasena-view`) reciben una petición más, `GET /api/envivo/proximas`, que su `fetch` falso responde con su rama por omisión (un `500` en las que lo revisé). Por eso el error del bloque **no lleva `role="alert"` ni aviso** (G-03 es una nota en línea, como la de los temas de §7.30): `inicio-estudiante-view.test.tsx:178` (`findByRole("alert")`, en singular), `guardas-ch4.test.tsx:327-532` (cuentan `alert`) y los conteos de `aviso.error` siguen igual. Ninguna de esas pruebas cuenta todas las peticiones (`router.ataque:253` cuenta en `/registro`; `marco-r1:444`, solo `/api/auth/logout`). `inicio-maestro-view.test.tsx:100` (`queryAllByRole("button")` vacío) sigue: con el `500`, el bloque no pinta botones.
3. **Mutaciones que cambian lo que muestra el bloque:** programar, «Iniciar ahora», editar y cancelar (01f) ya marcan viejas `CLAVE_PROXIMAS`. **Suma 01g1:** unirse a una clase (`useUnirseAClase`, alumno) ⇒ `CLAVE_PROXIMAS`. La entrada fallida con `SESION_NO_ENCONTRADA`, `CLASE_ARCHIVADA` o `SIN_ACCESO_*` ⇒ `CLAVE_PROXIMAS`; «Iniciar» con éxito ⇒ `clavePrefijoDeSesiones(claseId)`. **No suman (decisión técnica, corrige §E6.B.11):** archivar y restaurar una clase, crear, editar o borrar una sala, inscribir o quitar alumnos, dar de baja o restringir: las hace el administrador (o el maestro sobre otra persona), y el administrador no tiene «Próximas» (la ruta 12 le responde 403); la caché es de quien navega, así que esas acciones nunca tienen esta clave en su caché. La persona afectada la ve renovada por `staleTime` (30 s), por volver al inicio o por la siguiente entrada (que da el código y renueva).
4. **Claves nuevas:** ninguna (`CLAVE_PROXIMAS` y `CLAVE_ENTRADA_AL_AULA` son de 01f).
5. **Listas paginadas que escriben la respuesta de una mutación:** ninguna (no hay paginación ni escritura en la caché).
6. **El foco:** la `section` del bloque lleva `tabIndex={-1}` y `useFocoAlPerderseElControl` con la clave de los ids: si una recarga quita la fila cuyo botón tenía el foco (cancelada, empezó y terminó, `404`), el foco va a la `section`, nunca a `<body>`. Si el bloque se queda sin filas **después de haberlas mostrado en este montaje**, no desaparece: dice G-04 y conserva la `section` (si nunca tuvo filas, no se pinta). Los avisos que se excluyen (los de `CODIGOS_QUE_REDIRIGE_EL_CLIENTE`): la persona ve la pantalla a la que la llevó `apiClient`.

### §E7.4. Errores, aviso tardío y matriz
- **El aviso tardío (nota de las rondas 1 a 3 de 01f):** **aviso completo, sin filtro**, como recomienda el manager. El inicio no vive bajo `ClaseLayout`, no tiene el contexto de solo lectura y casi nunca tiene el detalle de la clase en la caché, y «Próximas» no lista clases archivadas. Si la clase se archivó o el aula ya no existe, el servidor responde `CLASE_ARCHIVADA` o `SESION_NO_ENCONTRADA`, cuyos textos no prometen nada, y la fila sale. No cambia la decisión del humano sobre el aviso sin promesa: esa aplica cuando la página ya sabe que la clase está archivada, y aquí no lo sabe.
- **Matriz de 01g1** (el primer resumen del programador la trae completa y el manager la contrasta):

| Disparador | Reemplaza (R) | Redirige (D) | 409 / 404 / 403 | 5xx o red | En vuelo a la vez | Vista desmontada |
|---|---|---|---|---|---|---|
| Consulta de «Próximas», primera carga | el bloque dice G-03 (nota, sin `alert` ni aviso); el resto del inicio sigue | sin nada; `apiClient` saca a la persona | G-03 | G-03 | una petición (`cancelRefetch: false`) | — |
| ídem, recarga con datos | otro error: G-03 en lugar de las filas | ídem | G-03 | conserva las filas, sin aviso | ídem | sin aviso; al volver, una petición si está vieja |
| «Entrar» / «Iniciar» | — | sin aviso; pestaña cerrada | clase: T-30, T-31, T-35, T-36, T-37; sala: G-06, G-07, G-08, G-09; un aviso, pestaña cerrada; `404`, `CLASE_ARCHIVADA` y `SIN_ACCESO_*` renuevan `CLAVE_PROXIMAS` | T-32 o T-29; pestaña cerrada | la guarda con ref y la caché de mutaciones por ruta: una petición | la pestaña recibe el enlace; si falla, se cierra y un aviso |

### §E7.5. Frases de recuperación y `VALIDACION`
Con `rutas` de `app/router` y el `QueryClient` de `app/providers.tsx` (`caminos-01g1.test.tsx`, VIVO-1G12); en cada camino la acción vuelve a pedir lo prometido y el texto desaparece:
1. **G-03** («Revisa tu conexión e inténtalo de nuevo.»): (a) pulsar «Inicio» de la barra estando en el inicio (otra `location.key`; `useRecargarAlPulsarLaSeccion`); (b) ir a una clase y volver antes de 30 s (`useMarcarViejaSiQuedoEnError`); (c) atrás y adelante del historial. El inicio no tiene id de ruta: no hay «otra clase y vuelta».
2. **T-30, T-32, T-29 y G-06** («Inténtalo en unos minutos.», «Inténtalo de nuevo…»): (a) repetir «Entrar» en la misma fila (otro `POST`); (b) ir a la clase › «Clases en vivo» y pulsar «Entrar» ahí (clases en vivo; las salas no tienen página hasta 01h); (c) ir a otra sección, volver al inicio y pulsar «Entrar». Suma el camino «Entrar desde Próximas» a la frase 4 de §E6.B.6.
3. **T-31 y G-07** («Avisa a tu maestro.», «Avisa a administración.»): sin camino que probar; el caso afirma el texto.
- **`VALIDACION`:** no hay formulario. La entrada puede recibir un `400 VALIDACION` de un id (`sesionEnVivoId`, `salaId`, `claseId`): da el texto fijo del tipo (T-35, G-08, T-37); `traduccion-01g1.test.ts` recorre `ENTRADAS_FUERA_DE_CONTRATO` con `mensajeDeEntradaDesdeProximas` para los dos tipos (un solo aviso legible; `null` solo ante los tres códigos que redirigen).

### §E7.6. Textos y `DESIGN.md`
**Ya aprobados (se reutilizan):** T-20 (fecha y hora, insignia), T-21 («Entrar», «Iniciar», con el nombre oculto), T-29 a T-32 y T-35 a T-37. **Para aprobar en bloque** (en `features/clases/data.ts`, `TEXTOS_PROXIMAS`, y G-06 a G-09 en `components/en-vivo/data.ts`; G-06 a G-09 son los del servidor de 01c, copiados como fijos y nuevos en la interfaz):

| Id | Dónde | Texto |
|---|---|---|
| G-01 | `h2` del bloque | Próximas clases en vivo |
| G-02 | Fila de una sala, en lugar del nombre de la clase | Sala de la administración |
| G-03 | El bloque, si no se pudo cargar (nota en línea) | No pudimos cargar tus próximas clases en vivo. Revisa tu conexión e inténtalo de nuevo. |
| G-04 | El bloque que se quedó sin filas mientras se veía | No tienes clases en vivo en los próximos 7 días. |
| G-05 | Mientras carga | (ningún texto: el bloque no se pinta) |
| G-06 | `CLASE_EN_VIVO_NO_INICIADA` de una sala | La administración todavía no inicia esta sala. Inténtalo en unos minutos. |
| G-07 | `SALA_LLENA` de una sala | La sala está llena. Avisa a administración. |
| G-08 | `SESION_NO_ENCONTRADA` de una sala (y `salaId`) | Esa sala ya no existe. |
| G-09 | `SIN_ACCESO_A_LA_SALA` | No tienes acceso a esta sala. |

**`docs/DESIGN.md`, literal (lo transcribe el orquestador con la autorización del humano):**
- **(1) §7.35, al final, una viñeta nueva:**
  > - **«Próximas clases en vivo» en los inicios (ENVIVO-01g1):** en el inicio del alumno y del maestro, entre el bloque destacado (§7.5) y «Mis clases», una `Card` con el `h2` «Próximas clases en vivo» y las clases en vivo y salas de la administración de hoy y los próximos 7 días (hasta 20), de la más cercana a la más lejana, con divisores de 1 px en `--border`. Cada fila lleva el título (`--text-body`, 700), debajo el nombre de la clase o «Sala de la administración» y la fecha larga con año y la hora en 24 h (`--text-small`, `--muted-foreground`), la insignia de evento de §7.8 si es hoy y, a la derecha (debajo, a 360 px), «Entrar» o, para el maestro en sus clases, «Iniciar» (`outline`, `sm`, el `BotonEntrar` de arriba). Ninguna es la acción principal del inicio. Sin elementos, el bloque no se pinta, y mientras carga, tampoco. Si no se pudo cargar, dice en el bloque «No pudimos cargar tus próximas clases en vivo. Revisa tu conexión e inténtalo de nuevo.» (nota en línea, sin aviso); si se queda sin filas mientras se ve, «No tienes clases en vivo en los próximos 7 días.». Si una fila sale con el foco en su botón, el foco va al bloque, nunca a `<body>`. Los motivos de una sala son los suyos («La administración todavía no inicia esta sala. Inténtalo en unos minutos.», «La sala está llena. Avisa a administración.»).
- **(2) §7.5, "Reglas", al final:** «- Debajo del bloque destacado de los inicios de alumno y maestro va «Próximas clases en vivo», cuando hay alguna (§7.35).»

### §E7.7. Pruebas, comprobación humana y lecciones de 01f
**Pruebas requeridas** (reloj fijo donde haya fechas; `window.open` falso; ninguna llama a la API):
- **VIVO-1G01** (`proximas-01g1.test.tsx`) El bloque en los dos inicios, entre el bloque destacado y «Mis clases», con su `h2`; las filas en el orden del servidor, con título, clase o G-02, fecha y hora, e insignia solo hoy (23:59 y 00:00 locales); ninguna `primary`; el título de la fila no es encabezado.
- **VIVO-1G02** (ídem) Estados: cargando y vacío no pintan nada; error sin datos ⇒ G-03 sin `role="alert"` ni aviso; con datos, una recarga que falla por red o `5xx` conserva las filas sin aviso y una que falla con `403` o `404` pinta G-03; la fila que sale deja G-04 si el bloque se veía.
- **VIVO-1G03** (ídem) Botón y ruta: alumno, clase ⇒ «Entrar» a `…/sesiones-en-vivo/{id}/entrada`; maestro, clase ⇒ «Iniciar» a la misma; alumno y maestro, sala ⇒ «Entrar» a `/api/envivo/salas/{id}/entrada`; la pestaña recibe el enlace, `opener` es `null`; el enlace nunca va al DOM.
- **VIVO-1G04** (ídem) Errores de la entrada por tipo: cada código da su texto de clase o de sala (aunque el servidor mande otro), un solo aviso, la pestaña cerrada; los tres que redirigen, sin aviso.
- **VIVO-1G05** (ídem) `SESION_NO_ENCONTRADA`, `CLASE_ARCHIVADA` y `SIN_ACCESO_*` ⇒ «Próximas» se pide otra vez, la fila sale y el foco va a la `section`; con la última fila, G-04 con el foco en la `section`.
- **VIVO-1G06** (ídem) «Iniciar» con éxito ⇒ la lista de sesiones de esa clase queda vieja: al abrir «Clases en vivo» de la clase antes de 30 s, se pide otra vez.
- **VIVO-1G07** (ídem) Doble clic en «Entrar» ⇒ una petición; con el bloque montado de nuevo mientras vuela ⇒ una (la caché de mutaciones por ruta); la guarda se comprueba quitándola.
- **VIVO-1G08** (ídem) Vista desmontada (se navega a una clase con la entrada en vuelo): la pestaña recibe el enlace; si falla, se cierra y hay un aviso.
- **VIVO-1G09** (ídem) Unirse a una clase pide «Próximas» otra vez (una petición).
- **VIVO-1G10** (`caminos-01g1.test.tsx`) Programar, editar o cancelar en «Clases en vivo» y volver al inicio antes de 30 s ⇒ «Próximas» se pide otra vez.
- **VIVO-1G11** (`traduccion-01g1.test.ts`) La traducción por tipo con `ENTRADAS_FUERA_DE_CONTRATO`; los `VALIDACION` de los ids; `null` solo ante los que redirigen; `estadoDeProximas` por cada combinación; `rutaDeEntradaDeProxima` por tipo; las funciones movidas son la misma desde `@/components/en-vivo/lib` y desde `features/envivo/lib`, y los valores de `features/envivo/data.ts` no cambian (T-21, T-29 a T-32, T-35 a T-37, tomados de `components/en-vivo/data.ts`).
- **VIVO-1G12** (`caminos-01g1.test.tsx`) Las frases de §E7.5, un caso por camino.
- **VIVO-1G13** (`proximas-01g1.test.tsx`) Alumno restringido (`403 ACCESO_RESTRINGIDO` en «Próximas»): sin G-03 ni aviso; `apiClient` lo lleva a la pantalla de acceso restringido.
- **VIVO-1G14** (ídem) El administrador no monta el bloque (su inicio es `InicioAdminView`) y nada pide `/api/envivo/proximas` en `/admin`.
- **VIVO-1G15** (`traduccion-01g1.test.ts`) Estático: `features/clases` no importa de `@/features/envivo`; `esHoy`, `textoDeLaInsignia`, `textoDeFechaDeLaSesion`, `rutaDeEntradaDeSesion` y `rutaDeEntradaDeSala` se definen una sola vez, en `components/en-vivo/lib.ts`; los textos de la entrada se escriben una sola vez, en `components/en-vivo/data.ts`.

**Comprobación humana:** 01g1 deja listos el **punto 2** (el alumno entra desde «Próximas clases en vivo») y la otra mitad del **punto 4** (el bloque a 360 px). Sigue dentro de los 7 puntos de ENVIVO; la tanda va al cerrar 01h (DH-19 a).

**Lecciones de 01f, desde el primer paso:** las pruebas se escriben y se ven en rojo antes del código; cada guarda declarada se comprueba quitándola (mutación real, restaurada); los dobles clics se prueban con `fireEvent` reales, y un `submit` con `fireEvent.submit`; el aviso de una respuesta tardía se decide al llegar la respuesta, nunca con lo capturado al empezar (aquí, completo: §E7.4); la guarda de doble clic lee además la caché de mutaciones; nada se declara redundante sin la mutación que lo pruebe; la matriz va en el primer resumen.

**Pasos:** (1) el orquestador lleva G-01 a G-09 al humano y transcribe §E7.6; (2) programador: la subida a `components/en-vivo/` con sus reexportaciones y la lista cerrada de `estatico-01f`, y corre `npx vitest run src/features/envivo src/components/en-vivo`; (3) `features/clases` (data, types, lib, hooks, el bloque y los dos inicios) con sus tres pruebas y la rama de `consultas-ch3.test.tsx` (L-01); (4) `npm run lint` y `npx vitest run src/features/clases src/features/envivo src/components/en-vivo src/app`, con la pregunta de "Trabajo en paralelo" antes; (5) tester: ronda 0 (C-27 y C-28) y ataques; manager: suite completa y `build`; commit.

## §E6. Enmienda 6 (2026-11-24)

Por la PARADA de la comprobación 3 (el proveedor de prueba no entrega el MP4; `comprobaciones.md` y `aprobacion.md`, "Comprobaciones 2 y 3 del paso cero" y "Decisión del humano sobre la PARADA de la comprobación 3", 2026-11-24) y la decisión del humano, literal: "Preguntar al proveedor y avanzar lo demás (Recomendada)". Base: **`c4b0c03`** (01c2 cerrada). Copia previa: 1625 líneas, `3f61fe34…0ca5`. **§E6 manda sobre lo anterior en lo que toca** (el orden de las subentregas, el reparto de 01g y la nota de Recursos de 01f). **Parte A** (esta pasada): el orden nuevo, lo que espera al proveedor, las salidas de la PARADA, las preguntas al proveedor y la grabación de prueba. **Parte B** (la enmienda de arranque de 01f, con sus inventarios, textos y pruebas) **va en una segunda pasada** (§E6.B), antes de que 01f arranque. Búsquedas con la exclusión de §E1.4.

**Lo que el humano aprueba, en llano:** como el proveedor no entrega las grabaciones en video, seguimos con todo lo que no depende de ellas: primero la página de clases en vivo de cada clase, después «Próximas clases en vivo» en los inicios y luego las salas del administrador. Las grabaciones (y lo que se apoya en ellas: clases vinculadas, el bloque de Recursos y las pantallas del administrador para grabaciones) esperan la respuesta del proveedor. Tu decisión del 2026-11-11 de copiar las grabaciones sigue en pie. Además decides si, al terminar las salas, conviene publicar en `main` lo ya hecho sin esperar a las grabaciones (DH-19).

**Estado del plan:** **LISTO** para 01f (con la parte B, §E6.B, ya escrita; la verifica el manager antes de que arranque), 01g1 y 01h. **01d, 01e, 01g2 y 01i, EN ESPERA del proveedor** (§E6.3). Decisiones para el humano: DH-19 y, de la parte B, DH-20 y los textos de §E6.B.7 en bloque. Corregida con K-01 a K-09 de la verificación del manager (fila K de §E6.B; K-01 con un desacuerdo razonado que decide el manager) y con las decisiones del humano sobre grabaciones (§E6.8, 2026-11-24), que no cambian 01f, 01g1 ni 01h.

| Punto | Qué cambia | Dónde |
|---|---|---|
| A1 | Qué no depende de las grabaciones, verificado contra el código: 01f (rutas 1 a 5 de 01b), 01g1 «Próximas» (ruta 12 de 01c) y 01h (rutas 6 a 11 de 01c) | §E6.1 |
| A2 | 01g se parte en **01g1** (Próximas, ~14) y **01g2** (bloque «Grabaciones» de Recursos, ~15), por dependencia, no por tamaño; la nota «Las grabaciones de esta clase están en Recursos» sale de 01f y va a 01g2 | §E6.1 |
| A3 | El orden nuevo y lo que espera; la condición para reanudar | §E6.2, §E6.3 |
| A4 | Las salidas de la PARADA cuando el proveedor responda, sin decidir | §E6.4 |
| A5 | Las preguntas al proveedor, en un solo texto | §E6.5 |
| A6 | La grabación de prueba: cuándo se borra | §E6.6 |
| A7 | DH-19: PR intermedio o un solo PR | §E6.7 |
| A8 | **(Decisión del humano, 2026-11-24)** El orden se mantiene aunque llegue el MP4; la consulta `state=any` (sin `video`: sigue la PARADA); los hallazgos del panel y las decisiones a) a d) sobre grabaciones (b reemplaza a DH-11 a); el análisis del plan B (no hace falta cambiar la migración) | §E6.2, §E6.3, §E6.4, §E6.8 |
| B | La enmienda de arranque de 01f (segunda pasada, escrita) | §E6.B |

### §E6.1. Qué no depende de las grabaciones (verificado contra `3b70f0f` y `c4b0c03`)
- **01f, «Clases en vivo» de la clase:** consume las rutas 1 a 5 (`/api/clases/:claseId/sesiones-en-vivo…`, 01b: están en `handlers/envivo/sesiones.ts` y en la lista de `sesiones-y-cadena.ataque`) y los esquemas de `shared/src/envivo.ts` de 01b. **No depende de grabaciones**, salvo una frase: la nota final «Las grabaciones de esta clase están en Recursos.» de §D-5, que **sale de 01f** y entra con 01g2 (sin el bloque, la frase diría algo falso).
- **01g se parte por dependencia** (no por tamaño; `AGENTS.md`, "Tamaño de subentregas", no lo prohíbe y cada parte queda bajo 30):
  - **(Enmienda 7: manda §E7, con 19 archivos.)** **01g1 · «Próximas clases en vivo» en los inicios** (ruta 12 `GET /api/envivo/proximas`, de 01c; la entrada a clases y salas con «Entrar» de `components/en-vivo/`, de 01f). Conteo estimado **~14**: `features/clases/components/proximas-clases-en-vivo.tsx`, `features/clases/{hooks,data,types}.ts`, `inicio-estudiante-view.tsx`, `inicio-maestro-view.tsx`, `services/envivoService.ts` (su clave), `docs/DESIGN.md`, dos pruebas nuevas (`proximas-01g1.test.tsx`, `caminos-01g1.test.tsx`), el C-n de V-06 si suma `enEspera=`, y la lista cerrada de las pruebas de los inicios que enumeran sus bloques (`inicio-estudiante-view.test.tsx`, `inicio-maestro-view.test.tsx`, a fijar por grep en su enmienda de arranque).
  - **01g2 · bloque «Grabaciones» de Recursos** (rutas 13 y 14, de 01d). Conteo estimado **~15**: `bloque-de-grabaciones.tsx`, `reproductor-de-grabacion.tsx`, `features/clases/{hooks,data,types,lib}.ts`, `recursos-view.tsx`, la nota de la página de 01f (`features/envivo/en-vivo-view.tsx` y su texto), `services/envivoService.ts`, `docs/DESIGN.md`, pruebas nuevas y sus C-n.
  - **Por qué «Próximas» no viaja con 01f ni con 01h:** 01f (~28) más «Próximas» (~14) pasa de 40; lo mismo 01h (~28). Va sola, entre las dos.
- **(Enmienda 8: manda §E8; sin control segmentado en 01h.)** **01h, «En vivo» del admin: salas:** consume las rutas 6 a 11 (01c) y el «Entrar» de 01f. No depende de grabaciones. **Su control segmentado de §D-5** («Salas», «Grabaciones», «Clases vinculadas») **se pinta en 01h solo con «Salas»** mientras 01i espera; su enmienda de arranque decide si el destino se llama «En vivo» con una sola página o si el control llega completo con 01i.
- **Dependen de las grabaciones** (o de lo que solo tiene sentido con ellas): **01d** (copia, sondeo, listas, reproducción y gestión del admin), **01e** (vínculos, que reparten grabaciones; el borrado con grabaciones y su conteo; y los recursos compartidos de PB-2 a, que no dependen del MP4 pero viajan con los vínculos que los disparan), **01g2** e **01i**.

### §E6.2. El orden nuevo
**(Decisión del humano, 2026-11-30: después de 01h, 01d → 01g2 → 01e → 01i, luego la Enmienda 10 y el adaptador del MP4; manda §E-01d.)**
**01f → 01g1 → 01h**, cada una con su enmienda de arranque (la de 01f es §E6.B), su commit y sus rondas. Después, **en espera** (§E6.3): **01d → 01e → 01g2 → 01i**. El cierre de ENVIVO (documentos, comprobación humana y PR) sigue DH-19.
- **(Decisión del humano, 2026-11-24), literal:** «Mantén el orden de la Enmienda 6, con las pantallas primero, aparezca o no el video: no dependen del MP4 y evita otra enmienda.» Así, **el orden 01f → 01g1 → 01h no cambia aunque el proveedor habilite el MP4 antes**: las grabaciones (01d → 01e → 01g2 → 01i) van después de 01h en cualquier caso.

### §E6.3. Lo que espera y cuándo se reanuda
**(Decisión del humano, 2026-11-25: el proveedor respondió; 01d, 01e, 01g2 e 01i dejan de esperar y van después de 01h, con el reproductor provisional por omisión. Manda §E8.9.)**
- **En espera:** 01d, 01e, 01g2 e 01i.
- **Se reanuda** cuando el proveedor responda (§E6.4) y el humano decida con esa respuesta. Si el proveedor habilita el MP4, antes de 01d se **repite la comprobación 3** (y, si el MP4 vive en otro host, la enmienda de arranque de 01d agrega la lista de hosts admitidos de §D-1). La enmienda de arranque de 01d trae además sus notas pendientes (§E3.4, §E4.7, §E5.4: D-1, D-2, O-06, O-14, O-19, O-17, T-11 y el C-n de M-02).
- **La consulta con `state=any` (2026-11-24; `comprobaciones.md`, "Comprobación 3", y `aprobacion.md`):** una sola llamada a `getRecordings` sobre la grabación de prueba, pedida por el humano. Lista **un solo formato, `presentation`** (el reproductor web, en `player.bmeet.net`, sin firma); **no hay `video` ni `podcast`**, aunque el panel del proveedor los muestra como listos (§E6.8). No es tiempo de procesamiento (publicada, unos 58 s de proceso) ni el filtro de estado: **el MP4 se publica por otra vía que `getRecordings` no expone.** **Sigue la PARADA de §D-1**; el humano redacta la pregunta al proveedor (sustituye o completa la 1 de §E6.5).
- **Mientras tanto, el código de 01b y 01c sigue grabando** (`record=true`, grabación automática): las grabaciones de desarrollo quedan en el proveedor. Nadie las sondea hasta 01d; el sondeo de 01d mira 30 días hacia atrás (S-08).

### §E6.4. Las salidas de la PARADA cuando responda el proveedor (sin decidir por el humano)
**(Decisión del humano, 2026-11-25: resuelta por las seis decisiones de §E8.9: ni MP4 por la API estándar ni otro proveedor por ahora; el MP4, detrás de un puerto propio sin implementación.)**
**(Decisión del humano, 2026-11-24: con la consulta `state=any` y los hallazgos del panel, las salidas se leen con §E6.8.)** El MP4 **existe** en el plan gratuito (lo genera el panel), pero la API no lo lista: la salida 1 pasa a ser «el proveedor documenta la vía de la API para pedir la URL firmada del MP4» (y su host de descargas entra como host admitido por configuración, §E6.8 (d)); la salida 3 ya tiene el plan B del humano para cada grabación sin MP4 (§E6.8 (c)), que no reemplaza la decisión entre PB-1 (c) y otro proveedor si el MP4 nunca llega por la API.
1. **El proveedor habilita el MP4 por la API** (en este plan, en otro, o con una opción de la cuenta): se repite la comprobación 3 con una grabación nueva; si pasa, **sigue PB-1 (a)** tal como el humano la decidió. Si el MP4 vive en otro host del proveedor, la enmienda de arranque de 01d agrega la lista de hosts admitidos (§D-1, fila 3), con los límites de §E1.8. Si el MP4 solo existe en un plan de pago, el gasto es del cliente: entra en la decisión del plan de pago (DEPLOY, pregunta 7 del PRD).
2. **El proveedor ofrece entregar las grabaciones directo a un almacén S3 nuestro:** es PB-1 (b); vuelve al humano como decisión, con sus consecuencias (una credencial nuestra en el proveedor; no es portable).
3. **El proveedor no habilita el MP4 de ninguna forma:** **decisión del humano** entre **PB-1 (c)** (el reproductor web del proveedor: contradice su decisión del 2026-11-11 de copiar, las grabaciones quedan en el proveedor y mueren con la cuenta) y **otro proveedor** (repetir el paso cero completo con la cuenta nueva; el código no cambia, salvo lo que revele su paso cero, como pasó con el espacio y `<root>`). En los dos casos, el arquitecto escribe la enmienda que corresponda; 01d se replanea.

### §E6.5. Preguntas para el proveedor, en un solo texto listo para enviar
> Hola. Estamos integrando nuestra plataforma con su servicio de BigBlueButton por API, con la cuenta de prueba gratuita. Tenemos estas preguntas:
> 1. **Grabaciones en video (MP4):** hoy `getRecordings` solo lista el formato `presentation`. ¿Algún plan, o una opción de la cuenta, habilita el formato `video` (MP4) en las grabaciones? Si es así, ¿cómo se obtiene el archivo por la API (la URL que da `getRecordings` o otra vía documentada), en qué dominio queda y si responde con redirecciones? ¿Se puede generar el MP4 de una grabación que ya existe?
> 2. **Entrega a nuestro almacenamiento:** ¿pueden dejar las grabaciones directamente en un almacén compatible con S3 que nosotros indiquemos?
> 3. **Firma de las llamadas:** notamos que su servicio rechaza la suma de verificación cuando un espacio viaja como `%20` y la acepta como `+`. ¿Es el comportamiento esperado, y hay otros caracteres con alguna regla especial?
> 4. **Formato de respuesta:** `getRecordings` responde con la etiqueta raíz `<root>` en lugar de `<response>`. ¿Será siempre así, y la lista de grabaciones siempre va en `recordings/recording`?
> 5. **Límites del plan gratuito:** ¿cuántas salas y personas a la vez, cuánto espacio para grabaciones y cuánto tiempo se conservan? ¿Algún parámetro de `create` (grabación automática, `maxParticipants`) tiene límites?
> 6. **Para contratar a nombre del colegio:** ¿dónde están sus servidores y qué versión de BigBlueButton ofrecen? ¿Cuál es el máximo de personas por sala, y "usuarios simultáneos" es el total entre todas las salas? ¿Cuáles son sus términos de servicio, su política de privacidad y su política de retención de grabaciones? ¿El aviso automático de grabación lista (`meta_bbb-recording-ready-url`) está disponible?
>
> Gracias.

(Las preguntas 1 y 2 son las de la bitácora y PB-1 (b); la 3 y la 4, las de §E5.5; la 5, los límites del plan gratuito; la 6, la pregunta 22 del PRD. El humano la envía; ningún agente contacta al proveedor.)

### §E6.6. La grabación de prueba
La grabación de la comprobación 2 (`recordID` en `comprobaciones.md`; una presentación de 3 min 52 s, pequeña frente a los 100 MB del plan gratuito) **se conserva hasta que el proveedor responda**: si habilita el MP4 y puede generarlo para una grabación existente, sirve para repetir la comprobación 3 sin crear otra sala. **Se borra** con `npm run envivo:comprobar -- borrar <recordID>` (lo corre el programador; ya se conoce la forma de la lista dentro de `<root>`, que era lo que se esperaba) **en cuanto pase la comprobación 3 repetida, o en cuanto el proveedor responda que no hay MP4** (cualquiera de las dos salidas de §E6.4, 1 o 3). Si el espacio del plan gratuito se acerca al límite antes, se borra ya.

### §E6.7. Para el humano: DH-19 · ¿publicar en `main` lo ya hecho mientras se esperan las grabaciones?
- **Qué se decide.** El plan aprobado dice «un solo PR a `main` al cerrar 01i» (DH-16). Con las grabaciones en espera, 01i podría tardar. Lo ya terminado (01a a 01c2) más las pantallas que siguen (01f, 01g1, 01h) son una parte completa y usable: programar y dar clases en vivo, «Próximas» en los inicios y las salas del administrador.
- **(a) Recomendada: un PR intermedio al cerrar 01h, si para entonces el proveedor no ha respondido.** Entra a `main` todo lo de clases en vivo **sin grabaciones**; las grabaciones (01d, 01e, 01g2, 01i) van en un PR posterior. **Qué ve la persona:** puede programar, entrar y dar clases en vivo, y el admin, sus salas; las grabaciones siguen guardándose en el proveedor, pero todavía no se ven en la plataforma (la página no las menciona). **Qué cuesta:** la revisión en el navegador se hace en dos tandas (K-05): al cerrar 01h, **dos comprobaciones de hasta 7 puntos y 10 minutos cada una** (`AGENTS.md`, "Trabajo visual"), no una de 13: la de FORO-01 (sus 7 puntos) y la de ENVIVO sin grabaciones (los puntos 1 a 6 de §E1.9); y al cerrar 01i, lo que falta de ENVIVO (el punto 7, vincular clases, y la segunda parte, ver una grabación). Los documentos de cierre se escriben también en dos partes. Permite que el retiro de compatibilidad y la preparación de DEPLOY avancen, aunque DEPLOY con clases en vivo sigue esperando las grabaciones (la hoja de ruta las pide) o una decisión tuya de salir sin ellas.
- **(b) Un solo PR al cerrar 01i** (DH-16 tal cual). `main` nunca tiene clases en vivo a medias, pero nada de ENVIVO llega a `main` hasta que el proveedor responda y se terminen las grabaciones.
- **(c) Decidirlo al cerrar 01h**, con lo que haya respondido el proveedor.

### §E6.8. Decisiones del humano sobre grabaciones (2026-11-24)
**(Decisión del humano, 2026-11-25: el plan B (c) pasa a ser el comportamiento por defecto; los puntos 3 y 4 son del adaptador futuro del MP4; manda §E8.9.)**
**(Decisión del humano, 2026-11-24.)** Literal en `aprobacion.md`, "Hallazgos del humano en el panel del proveedor y decisiones sobre grabaciones", y en `docs/ESTADO.md` §4. El humano pidió: «regístralas en el plan de ENVIVO». **No rediseñan nada todavía:** 01d, 01e, 01g2 e 01i siguen en espera (§E6.3), y lo que aquí se anota lo resuelve la enmienda de arranque de cada una.

**Hallazgos del humano en el panel del proveedor** (revisado con la grabación de prueba):
- El plan gratuito **ya genera tres formatos**: Presentación, Video (MP4, 1280x720, con la pantalla compartida) y Podcast (audio); el panel los notificó como listos. La API (`getRecordings`, también con `state=any`, §E6.3) solo lista `presentation`.
- El MP4 vive en un dominio de descargas del proveedor (`download.bmeet.net`), distinto del de la API y del reproductor (`player.bmeet.net`). Su URL tiene una forma fija (la cuenta, el mes, el `recordID` y `video-0.mp4`) y lleva `expires` y `signature`, que genera el panel. Sin firma responde 403; con firma, 200 `video/mp4`, sin redirecciones y con `Accept-Ranges`. **La firma dura minutos.** Los ajustes de API del panel no tienen ninguna opción de formatos. (El plan no copia ninguna URL con la cuenta ni ninguna firma.)
- **Medida:** 4.27 MB en 209 s (unos 70 MB por hora con una pantalla compartida casi quieta; con cámaras, más).

**Las cuatro decisiones, literales:**
- **a)** «Nuestro almacenamiento es el archivo de largo plazo: el MP4 se copia ahí y se conserva al menos 2 años; nada se borra automáticamente y solo el administrador borra (como ya estaba decidido). Las clases vinculadas leen de esa copia.»
- **b)** «La copia del proveedor es un respaldo temporal: una vez copiado y verificado el MP4 (tamaño y tipo), se conserva 30 días en el proveedor y después el worker la borra con deleteRecordings. Esto sí es automático y solo toca la copia del proveedor, nunca la nuestra. Si la copia nuestra falla, no se borra nada en el proveedor.» **b) reemplaza a DH-11 (a)** (confirmado por el humano: «La decisión b) reemplaza a DH-11, como dices.»).
- **c)** «Plan B: si una grabación no tiene MP4 disponible, la clase muestra el enlace del reproductor (formato presentation) mientras tanto, marcado como provisional. Si esto exige cambiar la migración de 01b (hoy grabaciones.clave_objeto es NOT NULL), es PARADA con el SQL propuesto.»
- **d)** «La descarga corre en el worker, por flujo, sin cargar el video en memoria, y usa la URL firmada inmediatamente después de pedirla a la API; si la firma vence, se vuelve a pedir.»
- (a) confirma DH-10 y PB-1 (a); (c) y (d) son nuevas.

**Para DEPLOY (instrucción 3 del humano, literal):** «el volumen de video se dimensiona para acumular 2 años, no para rotar. Estimación inicial de 45 a 300 GB al mes según el contenido; se ajusta con el tamaño medido de las primeras clases reales. Cotizar almacenamiento de objetos para eso.» Va a la fila de DEPLOY de `docs/ESTADO.md` §3 (ya la registró el orquestador) y a "Documentos a actualizar" al cierre.

**Lo que cambia para 01d, 01e, 01g2 e 01i (en espera); lo resuelve su enmienda de arranque:**
1. **El borrado en el proveedor a 30 días (b):** `BORRAR_GRABACION_DEL_PROVEEDOR` deja de encolarse «al terminar» `GRABACION_LISTA` (la tabla de trabajos de §D-4 y DH-11) y pasa a un trabajo diferido a **30 días**, encolado en la misma transacción que marca la grabación `lista` (regla 5), solo después de la verificación del punto 2. Si la copia falla (`fallida`), no se encola. Como `grabaciones` no guarda el id de ese trabajo, el trabajo debe ser idempotente: si el administrador borró antes la grabación (lo que ya borra en el proveedor), el trabajo diferido encuentra la lápida o el `notFound` del proveedor y termina sin error. La enmienda decide si eso basta o si hace falta cancelarlo (regla 8), lo que pediría una columna (PARADA).
2. **La verificación de tamaño y tipo (b):** antes de marcar `lista`, el tamaño subido coincide con el `Content-Length` del proveedor (y con el del objeto en nuestro almacén) y el `Content-Type` es `video/mp4`. Si no, la copia es `fallida` y nada se borra en el proveedor.
3. **El host de descargas (d):** el host del MP4 no es el de `BBB_URL`; entra como **host admitido por configuración** (una variable nueva en `config/env.ts` y en `.env.example`, por ejemplo `BBB_HOSTS_DE_DESCARGA`; carril sensible por `.env.example`), con los límites de §E1.8 (solo `https` en production, sin seguir redirecciones a otro host). Hoy el MP4 responde sin redirecciones.
4. **La URL firmada que caduca (d):** la vía de la API para pedirla **no existe todavía** (§E6.3: PARADA hasta que el proveedor la documente). Cuando exista, el worker la pide justo antes de descargar, no la guarda ni registra su consulta, y si recibe un 403 por vencimiento la vuelve a pedir (con un tope de intentos; con `Accept-Ranges`, la enmienda decide si reanuda con `Range` o empieza de cero). La copia sigue en flujo, por partes de 16 MiB (§E1.8, N-05).
5. **La conservación de 2 años (a) y el borrado definitivo de una clase (DH-10) y la lápida (§E2.3):** «nada se borra automáticamente» se cumple (solo el administrador borra, también al borrar una clase definitivamente, que es su acción). Lo que la enmienda de 01d y 01e debe resolver: si el borrado definitivo de una clase borra una grabación que todavía muestra una **vinculada** (hoy DH-10 a la borra con sus referencias) o solo quita la referencia de esa clase; la lápida sigue igual (conserva `record_id`, `titulo` y `grabada_en` para que el sondeo no la vuelva a traer).
6. **El espacio del proveedor:** con 30 días de respaldo y unos 70 MB por hora, el espacio del plan gratuito se llena pronto (R-24, abajo); en `dev`, las grabaciones de prueba se borran a mano con `envivo:comprobar -- borrar` como hasta ahora.
7. **El plan B (c), con el análisis de abajo:** la lista de una clase (ruta 13), su URL (ruta 14), el bloque de Recursos (01g2) y la tabla del administrador (01i) muestran también la grabación sin MP4, con su enlace al reproductor y la marca «Provisional».

**Análisis de (c): ¿hace falta cambiar la migración de 01b? No.** (verificado contra `backend/prisma/migrations/20261118190710_envivo_01_clases_en_vivo/migration.sql` y `schema.prisma:658-671`):
- `clave_objeto` es `NOT NULL` y única, pero **no depende de que el objeto exista**: es `grabaciones/{id}.mp4`, fija desde que la grabación se registra (§D-4, `schema.prisma:658`). Una grabación provisional se registra igual, con su clave ya asignada y sin objeto en el almacén; no hace falta una clave en blanco (que no cabría, por `NOT NULL` y por la unicidad).
- **El estado provisional ya existe:** es `pendiente` (registrada, sin copia). El `CHECK grabaciones_lista_con_tamano` solo obliga a tener tamaño a una `lista`, y el índice parcial de uso (`grabaciones_listas_uso_idx`) solo cuenta las `lista`: una provisional no ocupa espacio en nuestra cuenta, que es lo correcto.
- **El enlace del reproductor no se guarda:** el formato `presentation` responde sin firma; la ruta 14, ante una grabación `pendiente`, lo pide al proveedor por su `record_id` (`getRecordings`) y lo devuelve marcado como provisional, en lugar de firmar una URL del almacén. Así no hace falta una columna para la URL.
- **Lo que sí cambia es código** (en 01d, 01g2 e 01i, con su enmienda): las referencias de `grabaciones_de_clase` se crean al registrar la grabación (hoy, al marcarla `lista`); las rutas 13 a 16 y la copia de referencias de una vinculada (E-03 de §E2.3) admiten `pendiente` además de `lista`, con la marca provisional en la respuesta (un campo nuevo en `shared/`, sin columna); cuando llega el MP4 y la copia pasa la verificación, la grabación pasa a `lista` y deja de ser provisional; una provisional nunca encola el borrado a 30 días (b), porque la copia del proveedor es la única.
- **Solo si la enmienda de arranque de 01d decide distinguir «sin video del proveedor» de «copiando»** (por ejemplo, para el texto del administrador; con `pendiente` las dos se ven como «Provisional»), haría falta un valor nuevo del enum. Es **PARADA para el humano en el arranque de 01d; no se aplica nada ahora.** SQL propuesto, compatible hacia atrás (solo agrega un valor):
  ```sql
  -- Propuesta para el arranque de 01d (PARADA; no se aplica en ENVIVO-01f):
  -- una grabación registrada para la que el proveedor no ofrece MP4.
  ALTER TYPE "estado_grabacion" ADD VALUE IF NOT EXISTS 'sin_video' BEFORE 'lista';
  ```
  (En PostgreSQL 12 o más, `ADD VALUE` corre dentro de la transacción de la migración, pero el valor nuevo no se puede usar en esa misma transacción; la migración solo lo agrega.) **Recomendación: no hace falta**; con `pendiente` alcanza.

**Riesgo nuevo:**
- **R-24. El respaldo de 30 días llena el espacio del proveedor.** Con unos 70 MB por hora de clase (más con cámaras), el plan gratuito se llena con pocas horas; en producción, el plan de pago lo dimensiona el cliente (DEPLOY, pregunta 7 del PRD). Si se llena, el proveedor puede dejar de grabar: la enmienda de 01d decide si el worker avisa al administrador (por `notifier`) o si basta con el registro.

### §E6.B. Enmienda de arranque de 01f («Clases en vivo» de la clase, frontend)
Segunda pasada de la Enmienda 6 (2026-11-24). Base: el árbol de **`c4b0c03`**. **§E6.B manda sobre §D-5 (primera viñeta y «Entrar»), sobre la sección "ENVIVO-01f" de "Subentregas" y sobre las filas de 01f de "Pruebas requeridas" y de la "Matriz"** en lo que toca a 01f. Búsquedas con la exclusión de §E1.4 (`--glob '!**/.env' --glob '!**/.env.*'`); ninguna lee un `.env`. 01f no toca `backend/`, `shared/` ni `infra/`: consume las rutas 1 a 5 de 01b tal como están en `backend/src/handlers/envivo/sesiones.ts` y los esquemas de `shared/src/envivo.ts`. Sin la nota de Recursos (§E6.1; va con 01g2).

| Punto | Qué fija | Dónde |
|---|---|---|
| B1 | Decisiones y suposiciones de 01f; **DH-20** (qué ofrece «Anteriores») | §E6.B.1 |
| B2 | El diseño de la página, archivo por archivo, y el flujo de cada acción | §E6.B.2 |
| B3 | "Se toca" (31: 25 del programador, 5 C-n del tester y `docs/DESIGN.md`), "No se toca", lista cerrada (vacía), C-22 a C-26 (C-26 por P-01 de la ronda 0, 2026-11-24) y las restricciones vigiladas | §E6.B.3 |
| B4 | Los seis inventarios de `AGENTS.md` | §E6.B.4 |
| B5 | Errores, avisos y foco; las notas acumuladas (O-23, O-24, decisión 5 de 01b, §E3.1, códigos de la entrada, DH-01) | §E6.B.5 |
| B6 | `VALIDACION` fuera de contrato, frases de recuperación con sus caminos y la matriz de 01f | §E6.B.6 |
| B7 | Los textos nuevos, para aprobar en bloque | §E6.B.7 |
| B8 | `DESIGN.md` §7.35 (primera parte) y las remisiones de §7.16, literal | §E6.B.8 |
| B9 | Pruebas `VIVO-1F01` a `VIVO-1F28` | §E6.B.9 |
| K | Correcciones de la verificación del manager (K-01 a K-09, 2026-11-24): K-01 en §E6.B.2 (con desacuerdo razonado), §E6.B.4, §E6.B.5, la matriz y VIVO-1F28; K-02 en T-16, §E6.B.6 (frase 0), §E6.B.8 y VIVO-1F24; K-03 y K-04 en "Restricciones" e inventario (1); K-05 en §E6.7; K-06 en §E6.B.2; K-07 en §E6.B.2 y "Se toca"; K-08 en "No se toca"; K-09 en el inventario (1) | §E6.B y §E6.7 |
| B10 | La comprobación humana que habilita 01f; lo que queda para 01g1, 01g2 y 01h; riesgos R-22 y R-23; pasos | §E6.B.10 a §E6.B.12 |

#### §E6.B.1. Decisiones y suposiciones de 01f
- **DH-20 (nueva, no bloquea; el plan está escrito con (a)). Qué ofrece una clase en vivo de «Anteriores».** «Anteriores» son las que ya terminaron (su hora de fin programada pasó; §E2.2). El servidor no impide entrar a una de ellas, y si el aula ya se cerró el alumno leería «Tu maestro todavía no inicia esta clase en vivo…», que es falso para una clase que ya pasó (el código es el mismo, §E3.1).
  - **(a) Recomendada:** en «Anteriores» no hay «Entrar» ni «Iniciar». Una clase en curso sigue en «Próximas» hasta su hora de fin, con su botón. Si el maestro se pasa de la hora, el aula sigue abierta para quien está dentro; para seguir después de la hora, el maestro usa «Iniciar ahora».
  - (b) «Entrar» e «Iniciar» también en «Anteriores». Contra: el mensaje engañoso de arriba, y veinte botones por página de historia.
  - (c) Solo en las anteriores que terminaron hace menos de 60 minutos. Contra: una regla de reloj en el navegador, con sus pruebas de frontera.
  - Si el humano elige (b) o (c), cambian `fila-de-sesion.tsx`, VIVO-1F05 y un texto; nada más.
- **O-23 (del manager), adoptada:** «Editar» solo en «Próximas»; en «Anteriores», una clase en vivo que nunca se abrió (`puedeGestionar` verdadero) muestra solo «Cancelar clase», para quitarla de la historia. El servidor no lo exige (editar una anterior a una fecha futura sería reprogramarla); es una decisión de la interfaz, sin seguridad en juego.
- **O-24 (del manager), adoptada:** «Programar», «Iniciar ahora», «Guardar cambios», «Sí, cancelar clase», «Entrar» e «Iniciar» llevan la guarda síncrona con ref en un manejador con nombre (`CLAUDE.md` › Componentes) y `enEspera`. «Programar», «Iniciar ahora», «Entrar» e «Iniciar» envían con un solo clic, así que su guarda lee además la caché de mutaciones por su `mutationKey` (el patrón `useGestionEnVuelo` de `features/clases/hooks.ts:574`: `enVuelo` para pintar, `sigueEnVuelo()` en el manejador).
- **Decisión 5 de 01b (la clase archivada), por el contexto de solo lectura:** en una clase archivada, la página no pinta la tarjeta de programar, la nota del aula vacía, «Iniciar», «Editar» ni «Cancelar clase» (`useSoloLecturaDeLaClase`); las dos listas se leen. El enlace «Clases en vivo» del encabezado **sí** sigue en una archivada (es lectura; el servidor responde `GET` como `lectura`, §"Subentregas" de 01b, la matriz de ADM-1A09). El alumno nunca la ve: `ClaseLayout` lo lleva a su clase anterior antes de que la página pida nada.
- **Suposición S-1F1 (corrige el detalle de §D-5): un solo campo «Fecha y hora»** (`Input type="datetime-local"`), no dos. El servidor valida `inicio` con un solo mensaje («Elige la fecha y la hora»), y la única fecha con hora que ya pide la interfaz (la fecha límite de una tarea) usa ese mismo control. La conversión a UTC ISO 8601 (regla 7) es la de tareas: `fechaLocalAIso` e `isoAFechaLocal` **suben** de `features/tareas/lib.ts` a `lib/fecha-local.ts` (regla 5 de `CLAUDE.md`: código de dos módulos), y `features/tareas/lib.ts` las reexporta con el mismo nombre (sus pruebas no cambian).
- **Suposición S-1F2: «Duración» es un `NativeSelect`** con diez opciones (15, 30 y 45 minutos; 1 hora, 1 hora 30 minutos, 2 horas, 2 horas 30 minutos, 3, 4 y 5 horas), 1 hora por omisión. Al editar una clase en vivo cuya duración no está en la lista (otra forma de crearla), la opción de su duración se agrega a la lista (`opcionesDeDuracion(actual)` de `lib.ts`), para no cambiarla sin querer.
- **Suposición S-1F3: «Iniciar ahora» usa el mismo formulario:** toma el título y la duración y no lee «Fecha y hora» (va `inicio: null`). Valida el título y la duración en local, y solo si pasan abre la pestaña (DH-01), programa la clase en vivo y pide la entrada como moderador. Si el título falta, no se abre ninguna pestaña.
- **Suposición S-1F4: la insignia de evento de §7.8** («En vivo hoy · 18:00», fondo `--brand`) se pinta con una sexta variante de `Badge`, `evento` (`bg-brand text-brand-foreground`, 7.9:1), solo en las filas de «Próximas» cuyo inicio cae hoy en la hora local. No es un patrón nuevo (§7.8 ya lo describe); es su primer uso.
- **Suposición S-1F5: avisos de éxito** con `toast.success` («Clase en vivo programada.», «Cambios guardados.», «Clase en vivo cancelada.»), porque la fila nueva o la que sale puede quedar fuera de la vista y el lector de pantalla no la anuncia. «Iniciar ahora» no avisa éxito: la pestaña del aula es la confirmación.
- **Suposición S-1F6: la nota del aula vacía** (§E3.1, primer estado límite) va para el maestro y el administrador, bajo el `h2`, en una clase activa. La comprobación 2 no midió cuánto tarda el proveedor en cerrar un aula vacía (`comprobaciones.md` no lo registra), así que el texto no da una cifra: «Si nadie entra al aula en unos minutos, se cierra sola. Si pasa, vuelve a pulsar «Iniciar».».
- **Suposición S-1F7 (corrige §D-5): «Entrar» e «Iniciar» son siempre `outline`** (`size="sm"`). §D-5 hacía `primary` el «Iniciar» sin formulario y, por analogía, el «Entrar» del alumno; con una fila por clase en vivo serían varias acciones principales en la misma vista (`CLAUDE.md` › Componentes: una sola). La única `primary` de la página es «Programar»; la del alumno no tiene.
- **Suposición S-1F8: el enlace del encabezado no cuenta la página como sección** y se pinta igual en las tres perspectivas; no lleva `aria-current` (como «Editar clase»).

#### §E6.B.2. Diseño de la página
**Archivos y responsabilidad** (estructura de módulos de `CLAUDE.md`; ningún módulo importa de otro):
- `services/envivoService.ts` (nuevo, compartido con 01g1 y 01h): `CLAVE_PREFIJO_EN_VIVO = ["envivo"]`; `clavePrefijoDeSesiones(claseId) = ["envivo", "sesiones", claseId]`; `claveSesiones(claseId, momento) = ["envivo", "sesiones", claseId, momento]`; `CLAVE_PROXIMAS = ["envivo", "proximas"]` (la consulta llega con 01g1; 01f ya la marca vieja); y las claves de mutación `claveProgramarSesion(claseId) = ["envivo", "programar", claseId]`, `claveEditarSesion(sesionEnVivoId) = ["envivo", "editar", sesionEnVivoId]`, `claveCancelarSesion(sesionEnVivoId) = ["envivo", "cancelar", sesionEnVivoId]` y `CLAVE_ENTRADA_AL_AULA = ["envivo", "entrada"]` (la ruta viaja como variable de la mutación; "Flujo", punto 3). Sin consultas: solo claves (como `calificacionesService.ts`).
- `components/en-vivo/` (nuevo, compartido: 01f, 01g1 y 01h):
  - `boton-entrar.tsx`: `BotonEntrar` con props `ruta` (la de la entrada en la API), `texto`, `nombreAccesible`, `variant`, `mensajeDeError: (error: unknown) => string | null` (`null`: no avisar; lo da el módulo, como `AdjuntosDePublicacion` recibe sus mensajes), `alEntrar?: () => void` y `alFallar?: (error: unknown) => void`. Su manejador con nombre `handleEntrar` hace, en orden: guarda (`if (entrandoRef.current || sigueEnVuelo()) return`); toma la ref; **abre la pestaña en el mismo clic** (`abrirPestanaDelAula()` de `lib.ts`, síncrono, antes de cualquier `await`); `await entrar.mutateAsync(ruta)`; con éxito, `llevarAlAula(pestana, url)` y `alEntrar?.()`; con error, `cerrarPestana(pestana)`, `alFallar?.(error)` y, si `mensajeDeError(error)` no es `null`, **un** `toast.error`; en `finally`, suelta la ref y llama `entrar.reset()` (§E6.B.5, DH-01). `enEspera={enVuelo}`. Nunca pinta ni registra la URL.
  - `hooks.ts`: `useEntrarAlAula()` (`useMutation` con `mutationKey: CLAVE_ENTRADA_AL_AULA` y `mutationFn: (ruta: string) => api(ruta, { method: "POST", schema: entradaAlAulaSchema })`, sin cuerpo, por `services/apiClient`; **sin** `onError` ni avisos: los da quien la llama) y `useEntradaEnVuelo(ruta)` (`{ enVuelo, sigueEnVuelo }`, filtrando por la clave **y** por `ruta` como variable: `useIsMutating` y `queryClient.isMutating` con `{ mutationKey: CLAVE_ENTRADA_AL_AULA, predicate: (m) => m.state.variables === ruta }`).
  - `lib.ts`: `abrirPestanaDelAula()` (`window.open("", "_blank")`, el único `_blank` de 01f, revisado por C-26; si no es `null`, `pestana.opener = null`; devuelve la pestaña o `null`), `llevarAlAula(pestana, url)` (con pestaña, `pestana.location.replace(url)`; sin ella, es decir, con la ventana bloqueada, `window.location.assign(url)` en la misma pestaña, DH-01) y `cerrarPestana(pestana)` (`pestana?.close()`).
  - Sin `data.ts` ni `types.ts`: el botón recibe todos sus textos por props (cada módulo los tiene en su `data.ts`) y no declara tipos fuera de sus Props.
- `features/envivo/` (nuevo):
  - `types.ts`: reexporta `SesionEnVivo`, `MomentoDeSesiones`, `ProgramarSesion`, `EditarSesion`, `ListaDeSesionesRespuesta` de `@campus/shared`; `ValoresDelFormularioDeSesion` (`titulo`, `fechaHora` en la forma de `datetime-local`, `duracionMinutos` como texto del select); `ModoDelFormulario = "programar" | "editar"`; `AccionEnVivo = "guardar" | "cancelar" | "entrar"` (§E6.B.5).
  - `data.ts`: `TEXTOS_EN_VIVO` (§E6.B.7), `OPCIONES_DE_DURACION`, `TRADUCCION_DE_ERRORES_EN_VIVO` y `GENERICOS_POR_ACCION` (§E6.B.5), `ID_DEL_AVISO_DE_RECARGA = "envivo-recarga"`, `LIMITE_POR_PAGINA = 20`.
  - `lib.ts`: `mensajeDeErrorEnVivo(error, accion: AccionEnVivo)` (acciones; arma la traducción con el genérico de la acción y llama a `mensajeDeErrorDeApi`; manda §E6.B.5), `mensajeDeConsultaEnVivo(error)` (consultas; envoltorio de `mensajeDeErrorDeConsulta` con el texto fijo de la lista), `mensajeDeEntradaEnVivo(error)` (`null` ante `CODIGOS_QUE_REDIRIGE_EL_CLIENTE`, importada de `@/services/apiClient`; si no, `mensajeDeErrorEnVivo(error, "entrar")`), `erroresDelFormularioDeSesion(error)` (`erroresDeFormularioDeApi` con los campos pintados `titulo`, `inicio`, `duracionMinutos`, y `mensajeDeErrorEnVivo(…, "guardar")`), `validarFormularioDeSesion(valores, modo, ahora)` (el esquema de `shared` más «La fecha y hora deben ser futuras.» con `ahora` explícito; las incidencias de zod pasan por `erroresPorCampo` de `@/lib/errores-de-api`, sin leer `.message` de nada que no sea una incidencia, K-04), `cuerpoDeProgramar(valores, { ahora: boolean })`, `cuerpoDeEditar(valores, version)`, `valoresDeLaSesion(sesion)`, `opcionesDeDuracion(actual)`, `textoDeDuracion(minutos)`, `esHoy(iso, ahora)`, `textoDeLaInsignia(iso)` y `textoDeFechaDeLaSesion(iso)` (fecha larga con año de `lib/format.ts` y la hora en 24 h).
  - `hooks.ts`: `useSesionesEnVivo(claseId, momento)` (`useInfiniteQuery`, `GET /api/clases/{claseId}/sesiones-en-vivo?momento=…&limite=20` y, para la siguiente, `cursor` y `cursorInicio` de la página anterior; `initialPageParam: null`; `getNextPageParam` devuelve `{ cursor, cursorInicio }` o `undefined`); `useProgramarSesion(claseId)`, `useEditarSesion(claseId, sesionEnVivoId)`, `useCancelarSesion(claseId, sesionEnVivoId)` (cada una con su `mutationKey`; en `onSuccess` marcan viejas `clavePrefijoDeSesiones(claseId)` y `CLAVE_PROXIMAS` con `{ cancelRefetch: false }`; en `onError` solo marcan viejo el detalle de la clase ante `CLASE_ARCHIVADA` (como `marcarViejoElDetalleAnteClaseArchivada` de `features/tareas/hooks.ts:266`) y la lista ante `SESION_NO_ENCONTRADA`, `SESION_YA_INICIADA` y `SESION_MODIFICADA`; ningún aviso en los ganchos); `useProgramacionEnVuelo(claseId)`; `useAvisoDeRecargaFallidaDeSesiones(proximas, anteriores, claseId)` (un aviso por fallo nuevo de una recarga con datos, con el id `ID_DEL_AVISO_DE_RECARGA`, uno solo aunque fallen las dos; montar con un fallo ya ocurrido no avisa; con otra `claseId`, empieza de cero). Es propio del módulo, como `useAvisoDeRecargaFallidaDelForo` de `features/tareas`: junta dos consultas en un aviso.
  - `en-vivo-view.tsx`: `EnVivoView` = `<ConClaseDeLaRuta>{(claseId) => <PaginaEnVivo key={claseId} claseId={claseId} />}</ConClaseDeLaRuta>` (CH6-A30 (a): la `key` por `claseId`; todo lo abierto, el formulario, la edición, la confirmación y la memoria del aviso, es de la clase). `PaginaEnVivo` lee la perspectiva con `perspectivaDeRuta(useLocation().pathname)` (de `lib/ruta-de-clase.ts`) y la solo lectura con `useSoloLecturaDeLaClase()`; su raíz es un `div` con `tabIndex={-1}` para `useFocoAlPerderseElControl`; llama `useRecargarAlPulsarLaSeccion(proximas, anteriores)` y `useMarcarViejaSiQuedoEnError` con cada clave; pinta, en este orden: la `Card` del `h2` «Clases en vivo» (con la nota del aula vacía si gestiona y no es de solo lectura), `FormularioSesion` en modo «programar» (si gestiona y no es de solo lectura) y `ListaDeSesiones` dos veces («proximas» y «pasadas»). Gestiona = perspectiva `maestro` o `admin` (el servidor lo exige de todas formas: `requireOwnership` en las rutas 2 a 4).
  - `components/formulario-sesion.tsx`: `FormularioSesion` (modo «programar»: «Título», «Fecha y hora», «Duración», «Programar» `primary` e «Iniciar ahora» `outline`; modo «editar», en la fila: los tres campos, «Guardar cambios» `outline` y «Cancelar» `ghost`). El error del servidor vive en el estado del formulario (`errores` por campo y `errorGeneral`), **nunca** con `if (m.isError) m.reset()` (lista cerrada de `lib/estatico-ch3-r2.ataque.test.ts:173`): cada envío lo reemplaza o lo limpia antes de validar en local. `autoComplete="off"` en los tres campos. «Iniciar ahora» es un botón de `FormularioSesion` (no un `BotonEntrar`): su manejador usa `useProgramarSesion(claseId)` y `useEntrarAlAula()` con la ruta de la sesión recién creada, y las funciones de pestaña de `components/en-vivo/lib.ts` (ver "Flujo", punto 3).
  - `components/lista-de-sesiones.tsx`: `ListaDeSesiones` (`momento`): una `Card` con el `h3` («Próximas» o «Anteriores», `tabIndex={-1}`), los estados de su consulta (error → cargando → vacío → datos), la lista con divisores, «Ver más clases próximas» o «Ver más clases anteriores» (`outline`, `enEspera={isFetching}`, `fetchNextPage({ cancelRefetch: false })`, foco de `useFocoAlCargarMas`) y las filas unidas con `unirPaginasSinRepetidas`. Guarda qué fila se edita (`editandoId`, una a la vez) y cuál se confirma (`confirmandoId`).
  - `components/fila-de-sesion.tsx`: `FilaDeSesion`: título en `h4`, fecha y hora, duración, la insignia de evento (solo «Próximas» y hoy) y los controles de §E6.B.5; la confirmación en línea de cancelar (§7.14) vive aquí.
- `features/clases/components/encabezado-clase.tsx` (cambia): el enlace «Clases en vivo» (`Link` con `buttonVariants({ variant: "link", size: "enlace" })` y el icono `Video` de `lucide-react` con `aria-hidden`) hacia `${baseDeClase(perspectiva, clase.id)}/en-vivo`, en las tres perspectivas y **también en una archivada**, antes de «Editar clase». Su texto en `features/clases/data.ts` (`TEXTOS_CLASE.enVivo`).
- `app/router.tsx` (cambia): `{ path: "en-vivo", element: <EnVivoView /> }` bajo `ClaseLayout` en las tres perspectivas (estudiante, maestro y admin), junto a las demás rutas de la clase. No entra a `SECCIONES_DE_CLASE`: ninguna sección queda activa (§7.16; `indiceDeSeccionActiva` ya da «ninguna» para un segmento que no es de sección).
- `components/ui/badge.tsx` (cambia): la variante `evento: "bg-brand text-brand-foreground"` (S-1F4), con su comentario del porqué.
- `lib/fecha-local.ts` (nuevo) y `features/tareas/lib.ts` (cambia): S-1F1. **(K-07)** `lib/fecha-local.ts` lleva `fechaLocalAIso`, `isoAFechaLocal` y su ayudante privado `dosDigitos` (línea 75 de `tareas/lib.ts`; no se exporta). `features/tareas/lib.ts` las **importa** de `@/lib/fecha-local` para su uso interno (líneas 144 y 270) **y** las reexporta con el mismo nombre (`export { fechaLocalAIso, isoAFechaLocal } from "@/lib/fecha-local"`); si `dosDigitos` tiene otro uso en `tareas/lib.ts`, se queda también ahí (el programador lo dice en su resumen).
- **(K-01) Cuándo una lista con datos se conserva, y por qué basta el estado de la consulta.** `ListaDeSesiones` decide con una función pura de `features/envivo/lib.ts`, `estadoDeLaListaDeSesiones({ data, isError, error })`, que lee **solo** el estado de la consulta en la caché (no el del componente), y por eso da lo mismo con la vista montada de nuevo:
  - sin datos y con error → el error de la lista (T-16, o T-18 si es el cursor);
  - con datos y error por el cursor vencido (`esErrorDeCursor(error, ["cursor", "cursorInicio"])`) → T-18 en lugar de la lista, sin «Ver más»;
  - con datos y error de red o `5xx` (`esFalloDeRedOServidor(error)`: no es un `ApiError`, o su código es `SIN_CONEXION`, o su estado es 500 o más; la misma regla de una línea que `conservaLaListaTrasLaPagina` de `features/clases/lib.ts:745` y `avisoDeRecargaFallidaDelRecurso` de `:734`, y que `features/tareas/lib.ts:321` y `:329` repiten en su módulo) → **se conserva** la lista, con «Ver más» a la vista para repetir; vale para un «Ver más» fallido y para una recarga fallida, también con la vista montada de nuevo mientras una recarga la recupera (el error sigue en la consulta hasta que llega la respuesta);
  - con datos y cualquier otro error (`403`, `404`, `409`, un `4xx` no previsto) → la lista se reemplaza por su error (`mensajeDeConsultaEnVivo`).
  - **Por qué no `useListaConservadaTrasLaPagina`** (la recomendación de K-01; desacuerdo razonado, decide el manager): esa memoria por consulta (`WeakMap`) existe porque las listas de Avisos, Dudas, Foro y Personas **reemplazan** la lista ante el fallo de una recarga y la **conservan** ante el de «Ver más», y la recarga borra la dirección del fallo (`isFetchNextPageError`); sin la memoria, al montarse de nuevo no sabrían cuál de los dos fue. La página de clases en vivo conserva la lista en los dos casos (la fila aprobada de la "Matriz": «recarga con datos: conserva y un aviso por fallo»), como Recursos (`seccion-de-recursos.tsx:66`, que tampoco usa la memoria), así que no tiene nada que recordar fuera de la consulta: `data` y `error` ya son memoria por consulta y sobreviven al montaje. Subir las dos funciones a `components/seccion/` sumaría 4 archivos (34) sin cambiar la conducta. Si el manager prefiere la memoria de todas formas, el cambio es el de su recomendación y el conteo pasa a 34 (corte posible: 01f0 con las seis piezas que suben, 6 archivos, y 01f con 28).

**Flujo de cada acción** (las rutas son las de 01b; `api` de `services/apiClient` en cada gancho):
1. **Listas:** `GET /api/clases/{claseId}/sesiones-en-vivo?momento=proximas|pasadas&limite=20[&cursor=…&cursorInicio=…]` → `listaDeSesionesRespuestaSchema`. «Próximas» ascendente; «Anteriores» descendente (el orden lo da el servidor).
2. **Programar:** validación local → `POST /api/clases/{claseId}/sesiones-en-vivo` con `{ titulo, inicio: <UTC ISO>, duracionMinutos }` → 201 `{ sesion }` → marca viejas las listas y «Próximas» → `toast.success` → el formulario se vacía (duración, a 1 hora) y el foco queda en «Programar».
3. **Iniciar ahora:** validación local del título y la duración → guarda → `abrirPestanaDelAula()` → `POST …/sesiones-en-vivo` con `inicio: null` → con la `sesion`, `POST …/sesiones-en-vivo/{sesion.id}/entrada` → `llevarAlAula`. Si falla el primer `POST`, cierra la pestaña y el error va al formulario como en «Programar». Si falla la entrada, cierra la pestaña y da **un** aviso (`mensajeDeEntradaEnVivo`); la clase en vivo ya existe y aparece en «Próximas» con «Iniciar». En los dos casos el formulario se vacía solo si la clase en vivo se creó. Las dos peticiones viven en el mismo manejador con nombre (`handleIniciarAhora`), con una sola ref; la segunda usa `mutateAsync` de `useEntrarAlAula()` con la ruta armada en `features/envivo/lib.ts` (`rutaDeEntradaDeSesion(claseId, sesionEnVivoId)`). La guarda de «Iniciar ahora» lee `useProgramacionEnVuelo(claseId)`: con la programación en vuelo, un segundo clic (también sobre el formulario montado de nuevo) no hace nada.
4. **Editar:** «Editar» abre el formulario en la fila con los valores de la sesión (`valoresDeLaSesion`) y lleva el foco a «Título»; «Guardar cambios» → validación local → `PUT …/sesiones-en-vivo/{id}` con `{ titulo, inicio, duracionMinutos, version }` → 200 `{ sesion }` → marca viejas las listas y «Próximas» → `toast.success` → cierra el formulario y el foco va a «Editar» de esa fila (o, si la fila ya no lo tiene tras la recarga, a la regla de §E6.B.5). «Cancelar» cierra sin pedir nada y devuelve el foco a «Editar».
5. **Cancelar clase:** «Cancelar clase» abre la confirmación en línea; el foco va a «No cancelar»; «No cancelar» la cierra y devuelve el foco a «Cancelar clase»; «Sí, cancelar clase» → `DELETE …/sesiones-en-vivo/{id}` → 204 → marca viejas las listas y «Próximas» → `toast.success` → la fila sale y el foco sigue §E6.B.5.
6. **Entrar / Iniciar:** `BotonEntrar` con `ruta = rutaDeEntradaDeSesion(claseId, sesion.id)`; `alEntrar`, si `sesion.puedeIniciar` (moderador), marca vieja la lista de la clase (la sesión pasa a abierta y pierde «Editar» y «Cancelar clase»); `alFallar` marca viejo el detalle ante `CLASE_ARCHIVADA` y las listas ante `SESION_NO_ENCONTRADA`.

#### §E6.B.3. "Se toca", "No se toca", lista cerrada, C-n y vigiladas
**Cómo se armó.** Por lectura del árbol de `c4b0c03` y estos greps sobre `frontend/src` (con la exclusión de §E1.4): `rg -n "import\.meta\.glob|readFileSync|\?raw"` (las 48 pruebas que leen el código); `rg -n "toHaveLength\(99\)|enEspera="` (V-06); `rg -n "CODIGOS_QUE_REDIRIGE_EL_CLIENTE"` en pruebas; `rg -n "perspectivaDeRuta\("` en pruebas; `rg -n "badge\.tsx"` en pruebas; `rg -n "AllByRole\(\"link\""` (las pruebas que cuentan enlaces); `rg -n "\"Editar clase\""` en pruebas; `rg -n "fechaLocalAIso|isoAFechaLocal"`; `rg -n "useAvisoDeRecargaFallida\b"` en pruebas; `rg -n "\.tab\(|toMatchSnapshot"` (ninguna).

**"Se toca" de 01f: 31 archivos** (corrección P-01 de la ronda 0, 2026-11-24): 25 del programador (18 de producción y 7 pruebas nuevas), 5 C-n del tester (C-22 a C-26) y `docs/DESIGN.md`, que transcribe el orquestador. K-01 no suma archivos (§E6.B.2: la regla vive en `features/envivo/lib.ts`).
- **No se parte (justificación con el conteo, `AGENTS.md`, "Tamaño de subentregas").** Pasa de 30 por los 5 C-n, que son líneas sueltas de pruebas existentes que aplica el tester, y por `DESIGN.md`, ya transcrito por el orquestador; el programador escribe 25. El único corte con sentido sería **01f0** (`lib/fecha-local.ts` y `features/tareas/lib.ts`: 2 archivos, un movimiento con reexportación y sin pruebas nuevas) y **01f** (29): una ronda completa (tester, manager y commit) para mover dos funciones, sin nada que atacar; y C-26 no se puede separar de 01f, porque lo exige el archivo nuevo `components/en-vivo/lib.ts`. Si el manager prefiere la memoria de K-01 (§E6.B.2, desacuerdo), el conteo pasa a 35 y el corte sería 01f0 con 6 archivos (los dos de arriba más `components/seccion/hooks.ts`, `components/seccion/lib.ts`, `features/clases/hooks.ts` y `features/clases/lib.ts`) y 01f con 29.
1. `frontend/src/services/envivoService.ts` (nuevo)
2. `frontend/src/components/en-vivo/boton-entrar.tsx` (nuevo)
3. `frontend/src/components/en-vivo/hooks.ts` (nuevo)
4. `frontend/src/components/en-vivo/lib.ts` (nuevo)
5. `frontend/src/features/envivo/types.ts` (nuevo)
6. `frontend/src/features/envivo/data.ts` (nuevo)
7. `frontend/src/features/envivo/lib.ts` (nuevo)
8. `frontend/src/features/envivo/hooks.ts` (nuevo)
9. `frontend/src/features/envivo/en-vivo-view.tsx` (nuevo)
10. `frontend/src/features/envivo/components/formulario-sesion.tsx` (nuevo)
11. `frontend/src/features/envivo/components/lista-de-sesiones.tsx` (nuevo)
12. `frontend/src/features/envivo/components/fila-de-sesion.tsx` (nuevo)
13. `frontend/src/features/clases/components/encabezado-clase.tsx` (el enlace)
14. `frontend/src/features/clases/data.ts` (`TEXTOS_CLASE.enVivo`)
15. `frontend/src/app/router.tsx` (la ruta `en-vivo` en las tres perspectivas)
16. `frontend/src/components/ui/badge.tsx` (la variante `evento`)
17. `frontend/src/lib/fecha-local.ts` (nuevo: `fechaLocalAIso` e `isoAFechaLocal`, movidas tal cual)
18. `frontend/src/features/tareas/lib.ts` (las dos salen con `dosDigitos`; se importan para su uso interno y se reexportan de `@/lib/fecha-local`, con el mismo nombre; K-07)
19. `frontend/src/features/envivo/lib-01f.test.ts` (nuevo)
20. `frontend/src/features/envivo/en-vivo-01f.test.tsx` (nuevo)
21. `frontend/src/features/envivo/formulario-sesion-01f.test.tsx` (nuevo)
22. `frontend/src/features/envivo/filas-01f.test.tsx` (nuevo)
23. `frontend/src/features/envivo/caminos-01f.test.tsx` (nuevo)
24. `frontend/src/features/envivo/estatico-01f.test.ts` (nuevo)
25. `frontend/src/components/en-vivo/entrar-01f.test.tsx` (nuevo)
26. `frontend/src/styles/clases-r1.ataque.test.ts` (**C-22**, del tester)
27. `frontend/src/services/apiClient-ch3-r1.ataque.test.ts` (**C-23**, del tester)
28. `frontend/src/features/clases/estatico-02c-r1.ataque.test.ts` (**C-24**, del tester)
29. `frontend/src/components/ui/badge-03b-r1.ataque.test.ts` (**C-25**, del tester)
30. `frontend/src/features/tareas/entregas-01d-r1.ataque.test.tsx` (**C-26**, del tester; P-01 de la ronda 0)
31. `docs/DESIGN.md` (§E6.B.8, literal; lo transcribe el orquestador con la autorización del humano al aprobar los textos)

**"No se toca"** (base: `c4b0c03`): todo `backend/`, `shared/`, `infra/`, `eslint.config.mjs`, los `.env*`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE*.md`, `docs/PRD.md`; en `frontend/src`, todo lo que no está arriba, en particular `services/apiClient.ts`, `services/clasesService.ts`, `app/providers.tsx`, `components/seccion/`, `components/foco/`, `components/clase/`, `components/layout/`, `lib/errores-de-api.ts`, `lib/errores-de-api-fuera-de-contrato.ts`, `lib/unir-paginas.ts`, `lib/format.ts`, el resto de `features/clases/` (incluidos `hooks.ts` y `lib.ts`) y de `features/tareas/`, `features/admin/`, `features/calificaciones/` y toda prueba existente salvo los cuatro C-n. Si hace falta tocar uno, **PARADA** y autorización. `CLAUDE.md` ("Ubicaciones compartidas": `components/en-vivo/`, `services/envivoService.ts`, `lib/fecha-local.ts`, y la fila de `envivo`; y, en `services/navegacion.ts`, «único punto de redirección fuera del router», la segunda excepción: `llevarAlAula` con la ventana bloqueada, como la descarga de `adjuntos`, K-08) se actualiza al cierre de ENVIVO con los documentos de §E1.10, no en 01f.

**Lista cerrada de pruebas normales que el programador puede cambiar: vacía.** Por grep: ninguna prueba llama a una función cuya firma cambie (`fechaLocalAIso` e `isoAFechaLocal` se reexportan con la misma firma desde `features/tareas/lib.ts`: `features/tareas/lib.test.ts:15-51,172`, `editar-tarea-view.test.tsx:10,157` y `tareas-01d-r1.ataque.test.tsx:12,260-276` siguen igual); ningún tipo de `shared/` gana ni pierde campos; ningún texto existente cambia. Las pruebas que cuentan enlaces sobre toda la pantalla de una clase no cuentan los del encabezado (`personas-02d-r1.ataque.test.tsx:125` monta solo la vista; `clase-layout.test.tsx:309,383,425` y `secciones-03c1.test.tsx:159` cuentan dentro de la lista de secciones; `clases-r3.ataque.test.tsx:129` filtra los `primary`, y el enlace es `link`); las que exigen el contexto opaco del administrador (`app/contexto-r1.ataque.test.tsx:75-117`, `clases-admin-02c-r1.ataque.test.tsx:444-478`) siguen en verde porque el enlace vive dentro del mismo `ContenedorRol`. Si una prueba normal no inventariada se pone roja en la ronda 0, **PARADA** (§D-R0).

**C-n (los aplica el tester; ninguno lo toca el programador):**
- **C-22, ronda 0 bis** (la cifra sale del código nuevo): `frontend/src/styles/clases-r1.ataque.test.ts`, V-06. El título y la línea 230 pasan de `99` a `99 + n`, con `n` los `enEspera=` nuevos; se suma el bloque de comentario «ENVIVO-01f ronda 0 bis (C-22, §E6.B.3): de 99 a {99 + n} enEspera=. Entran …» con cada archivo y su cifra, y las filas en `fijos`. **Lo esperado con el diseño de §E6.B.2: `n = 5`, de 99 a 104**: `/src/features/envivo/components/formulario-sesion.tsx`: 2 («Programar» o «Guardar cambios», un solo botón por modo, e «Iniciar ahora»); `/src/features/envivo/components/fila-de-sesion.tsx`: 1 («Sí, cancelar clase»); `/src/features/envivo/components/lista-de-sesiones.tsx`: 1 (el «Ver más» de la lista, uno por instancia); `/src/components/en-vivo/boton-entrar.tsx`: 1; y `/src/features/envivo/en-vivo-view.tsx`: 0. Si el código del programador da otra cifra o otro reparto, el tester lo escribe tal como está y lo dice en su reporte; el manager lo contrasta con este diseño.
- **C-23, ronda 0** (texto fijo): `frontend/src/services/apiClient-ch3-r1.ataque.test.ts:63-88`. El título pasa de «… y solo admin, tareas, calificaciones y clases importan la lista, de @/services/apiClient» a «… y solo admin, tareas, calificaciones, clases y envivo importan la lista, de @/services/apiClient»; la lista `usan` suma, en orden alfabético por ruta, `["/src/features/envivo/lib.ts", true, false],` después de `["/src/features/clases/lib.ts", true, false],`; y el comentario de arriba suma «ENVIVO-01f ronda 0 (C-23, §E6.B.3): features/envivo/lib.ts importa la lista para no avisar de lo que redirige el cliente (mensajeDeEntradaEnVivo). Sigue protegiendo que nadie más la importe, la declare ni copie sus tres códigos.».
- **C-24, ronda 0** (texto fijo): `frontend/src/features/clases/estatico-02c-r1.ataque.test.ts:132-143`. La lista suma `"/src/features/envivo/en-vivo-view.tsx",` entre `"/src/features/clases/trabajo-view.tsx",` y `"/src/features/tareas/hooks.ts",` (orden alfabético), y el comentario suma «ENVIVO-01f ronda 0 (C-24, §E6.B.3): en-vivo-view.tsx la llama como foros-view.tsx, para decidir si pinta el formulario de programar; sus componentes reciben lo que necesitan por props. Sigue protegiendo que nadie más la llame ni compare el pathname con un prefijo.».
- **C-25, ronda 0** (texto fijo): `frontend/src/components/ui/badge-03b-r1.ataque.test.ts:44-65`. El título pasa de «se leyeron las cinco variantes de badge.tsx; institucional es accent-soft con link y el rojo solo está en danger» a «se leyeron las seis variantes de badge.tsx; institucional es accent-soft con link, evento es brand con brand-foreground y el rojo solo está en danger»; la lista ordenada suma `"evento",` entre `"danger",` e `"institucional",`; se suma `expect(variantes.find((v) => v.nombre === "evento")).toEqual({ nombre: "evento", fondo: "brand", texto: "brand-foreground" })`; y el comentario suma «ENVIVO-01f ronda 0 (C-25, §E6.B.3; DESIGN.md §7.8): badge.tsx suma la sexta variante, `evento` = `bg-brand text-brand-foreground` (la insignia «En vivo hoy · 18:00»). No es un estado ni pinta rojo. Sigue protegiendo lo mismo: se leen todas las variantes, el caso siguiente mide el contraste de las seis, y el rojo solo en `danger`.». El caso del contraste no cambia (mide la nueva sola: `--brand-foreground` sobre `--brand` es 7.9:1).
- **C-26, ronda 0** (texto fijo; corrección P-01 de la ronda 0 de 01f, 2026-11-24): `frontend/src/features/tareas/entregas-01d-r1.ataque.test.tsx:896-908`.
  - **Por qué (a) y no (b).** La regla protege que toda apertura de una ventana nueva esté en una lista revisada, con el `opener` cortado. La pestaña del aula **es** una ventana nueva, por decisión del humano (DH-01): tiene que abrirse en el clic, antes de la petición, para que el navegador no la bloquee. Ninguna forma de abrirla sin `_blank` es un diseño distinto: `window.open()` sin argumentos o con otro nombre de destino abre lo mismo y solo esquivaría el texto que busca la prueba. Un `<a target="_blank">` no sirve, porque el enlace no existe hasta que responde la API y nunca se muestra (§D-6). Y abrir el aula en la misma pestaña cambiaría DH-01, que aprobó el humano. Por eso la lista revisada suma el archivo, con la misma protección: `opener` anulado.
  - **El título** pasa de «fetch( solo en services/apiClient.ts y services/almacenService.ts; target=_blank solo en lista-de-enlaces.tsx, en todo src/» a «fetch( solo en services/apiClient.ts y services/almacenService.ts; _blank solo en lista-de-enlaces.tsx y en components/en-vivo/lib.ts, que anula opener, en todo src/».
  - **El cambio, literal** (con el formato de Prettier que dé la herramienta del paquete), en lugar de las líneas 905 a 907:
    ```ts
    // ENVIVO-01f ronda 0 (C-26, §E6.B.3; DH-01): components/en-vivo/lib.ts abre la pestaña del aula
    // en el mismo clic, antes de pedir la entrada, le anula opener y le asigna el enlace con
    // location.replace; no es un enlace con target. Sigue protegiendo lo mismo: cada apertura de una
    // ventana nueva está en esta lista revisada, con el opener cortado, y ningún otro archivo de
    // producción escribe _blank, tampoco en un comentario.
    expect(
      deProduccion
        .filter(([, texto]) => /_blank/.test(texto))
        .map(([ruta]) => ruta)
        .sort(),
    ).toEqual([
      "/src/components/en-vivo/lib.ts",
      "/src/features/tareas/components/lista-de-enlaces.tsx",
    ])
    const pestanaDelAula = fuentes["/src/components/en-vivo/lib.ts"] ?? ""
    expect(pestanaDelAula.match(/_blank/g), "un solo _blank en la pestaña del aula").toHaveLength(1)
    expect(pestanaDelAula).toMatch(/\.opener = null/)
    ```
  - **Qué afirma después:** `_blank` aparece en **exactamente** esos dos archivos de producción (también en comentarios; las pruebas quedan fuera, como antes); en `components/en-vivo/lib.ts`, una sola vez, y ese archivo anula `opener`. Ningún otro archivo de 01f (`boton-entrar.tsx`, `hooks.ts`, `features/envivo/**`, `services/envivoService.ts`) escribe `_blank`. La parte de `fetch(` no cambia.

**Restricciones que vigilan pruebas existentes y aplican a lo nuevo de 01f** (además de §D-R0, "Frontend"):
- Toda mutación se llama como `x.mutate(` o `x.mutateAsync(` (sin desestructurar ni renombrar; `lib/guardas-ch4-r1.ataque.test.ts`, ATQ-CH4-30), dentro de un manejador con nombre a dos espacios del cuerpo del componente (ATQ-CH4-32; nunca en un efecto, un `useCallback`, un `.then` ni una flecha en línea: `lib/guardas-de-doble-clic-estatico.test.ts`, CH4-02), con su guarda `if (<x>Ref.current …) return` antes de tomar la ref (CH4-01) y nunca negada (ATQ-CH4-33). Ninguna mutación se pasa como valor (ATQ-CH4-31).
- Los «Ver más» con `fetchNextPage({ cancelRefetch: false })` y `enEspera={isFetching}` (CH4-03); **ningún archivo de 01f lee `isFetchingNextPage`** (K-03: CH4-04 de `lib/guardas-de-doble-clic-estatico.test.ts:248-263` fija sus tres lectores exactos, y `useFocoAlCargarMas` no lo necesita); ningún `.refetch(` sin `{ cancelRefetch: false }` (ATQ-CH4-34).
- Ningún archivo nuevo lee `.message` de un error ni recorta el mensaje (`lib/errores-de-api-estatico.test.ts` CH3-C07); toda traducción pasa por `lib/errores-de-api.ts`. **(K-04)** `lib/estatico-ch3-r1.ataque.test.ts:96-116` aprueba solo tres lectores de `.message` (`components/adjuntos/lib.ts`, `features/tareas/lib.ts` y `features/clases/lib.ts`); en los demás solo se admite el de una incidencia de zod con la forma `incidencia.message` o `issues[i].message`. `validarFormularioDeSesion` no lee `.message`: pasa las incidencias a `erroresPorCampo`. `esFalloDeRedOServidor` (K-01) lee `codigo` y `estado`, nunca `.message`.
- **(K-04)** `features/clases/refactor-01c-r1.ataque.test.tsx:427-471`: cada símbolo de su tabla se define una sola vez, en su destino, en todo `src/` salvo `features/auth` y `features/admin`. `features/envivo` y `components/en-vivo` no declaran `perspectivaDeRuta`, `baseDeClase`, `BASES_POR_PERSPECTIVA`, `Perspectiva`, `erroresPorCampo`, `esErrorDeCursor`, `ErroresFormulario`, `IncidenciaValidacion`, `clavePublicaciones` ni los demás de esa tabla: los importan de `lib/` o `services/`. La misma prueba (línea 419) exige que nada de `components/`, `lib/` ni `services/` importe de `features/`: vale para `components/en-vivo/`, `lib/fecha-local.ts` y `services/envivoService.ts`.
- Ningún `if (<m>.isError) <m>.reset()` (`lib/estatico-ch3-r2.ataque.test.ts:173`); ningún `disabled` en JSX ni `aria-busy`/`aria-disabled` fuera de `Button` (V-06).
- La vista lleva `key={claseId}` en el render prop de `ConClaseDeLaRuta` (`lib/estado-por-id-estatico-ch6.test.ts`, CH6-A30 (a)).
- Tipos solo en `types.ts` y textos solo en `data.ts` (reglas de `CLAUDE.md`; las vigila `estatico-01f.test.ts`, VIVO-1F27); ningún `?? []`, `fixed`, `animate-`, valor arbitrario entre corchetes, color, tamaño o radio suelto, vidrio suelto ni «Ocultar» en un `.tsx` (`components/layout/estatico-r1.ataque.test.ts`).
- Ninguna prueba nueva compara un texto relativo al día sin fijar el reloj (`features/clases/reloj-01e-r4.ataque.test.tsx` vigila «Vence …»; VIVO-1F06 fija el reloj para «En vivo hoy»).
- El código nuevo no escribe en ningún comentario las palabras prohibidas de §E1.7.
- **(P-01)** `_blank` solo en `components/en-vivo/lib.ts`, una vez, en `abrirPestanaDelAula` (C-26); ningún otro archivo de producción de 01f lo escribe, tampoco en un comentario (los comentarios dicen «pestaña nueva»). `window.open(` solo ahí (VIVO-1F27). Nadie escribe `target=` ni `rel=` (01f no pinta enlaces externos; `features/tareas/tareas-01d-r1.ataque.test.tsx:504-525` lo exigiría con `rel="noopener noreferrer"` en `features/tareas`).
- **(P-01, repaso)** `features/tareas/lib.ts`, que 01f cambia, está en las listas de `features/tareas/estatico-01c.test.ts:43` (CAL-1C13: sus comentarios no dicen «vidrio», «data-material», «disabled», «?? []», «fetch(», «console.», «_blank», «perspectivaDeRuta(», «correo», «estadoPago», «"Sin tema"» ni «"Sin categoría"») y `estatico-01c-r1.ataque.test.ts:28` (CAL-T-94: sin vidrio suelto, escalas anuladas, colores sueltos ni emojis, comentarios incluidos), de `lib/estatico-ch3-r1.ataque.test.ts:99` (sigue siendo lector aprobado de `.message`) y de `features/tareas/entregas-01d-r1.ataque.test.tsx:861` (sin `?? []`, `disabled`, valores por defecto, almacenamiento del navegador ni `console.`): la reexportación y el comentario que la acompañe cumplen todo eso. `app/router.tsx` no nombra «Fondo» ni «orbe» (`components/layout/estatico-r1.ataque.test.ts:93`) y no lleva a `/maestro/clases/nueva` ni a un `/editar` del maestro (`features/clases/estatico-02c-r1.ataque.test.ts:146-167`).

#### §E6.B.4. Los seis inventarios (`AGENTS.md`, "Inventarios del plan, por subentrega")
1. **Pruebas que leen el código** (las 48 de `rg -n "import\.meta\.glob|readFileSync|\?raw" frontend/src`; entre ellas `styles/tokens-r1.ataque.test.ts`, que lee `docs/DESIGN.md`; K-09): cambian solo las cinco de C-22 a C-26. **(P-01)** `features/tareas/entregas-01d-r1.ataque.test.tsx:896-908` recorre todo `src/` de producción y fija la lista exacta de archivos con `_blank` (comentarios incluidos): `components/en-vivo/lib.ts` entra por C-26. Repaso con el mismo criterio, por `rg -n "_blank|window\.open|opener|location\.replace|location\.assign|noreferrer|rel=|target=" frontend/src --glob '*.test.*'` y por las reglas en expresiones de las 48: no hay otra regla que el diseño toque sin inventariar. `window.open`, `opener` y `location.replace` no los vigila ninguna prueba existente; `window.location.assign` solo lo usan como espía `features/clases/adjuntos-de-publicacion.test.tsx:87,145` (precedente, K-08); `target=_blank` con `rel` lo vigilan `features/tareas/tareas-01d-r1.ataque.test.tsx:504-525` (solo `features/tareas`) y `features/clases/refactor-01c-r1.ataque.test.tsx:411` (solo sus doce archivos movidos); `_blank` en comentarios lo vigilan `features/calificaciones/estatico-01d.test.ts:185`, `estatico-02b.test.ts:134,154` y `features/tareas/estatico-01c.test.ts:135`, cada una sobre sus archivos (de ellos, 01f solo toca `features/tareas/lib.ts`, sin `_blank`). `setTimeout` solo aparece en pruebas, como espera; 01f no lo usa en producción. **Suman a las restricciones (K-04):** `lib/estatico-ch3-r1.ataque.test.ts:96` (lectores de `.message`) y `features/clases/refactor-01c-r1.ataque.test.tsx:419` y `:427` (nada de `components/`, `lib/` ni `services/` importa de `features/`; cada símbolo movido, definido una vez). **K-01 no toca ninguna prueba existente** (la regla vive en `features/envivo/lib.ts`). Si el manager eligiera la memoria de `features/clases` (§E6.B.2, desacuerdo), estas son las que leen o importan esas funciones y seguirían en verde por la reexportación, por `rg -n "useListaConservadaTrasLaPagina|conservaLaListaTrasLaPagina|fallosDePaginaConservados|WeakMap" frontend/src`: `features/clases/recargas-ch6.test.tsx:45` (importa de `./hooks`; CH6-B16 (c) y CH6-B18 (e)); `recargas-ch6b-r1.ataque.test.tsx` y `-r2.ataque.test.tsx` (por las vistas); `inicio-sin-datos-02c-r1.ataque.test.tsx:37` e `inicio-sin-datos-r2.ataque.test.tsx:46` (simulan `./hooks`); `estatico-03c1-r1.ataque.test.ts:67-82` (CL3-R1-33: `components/seccion/hooks.ts` sin tipos ni importaciones de `features/`); `ver-mas-01e-r3.ataque.test.tsx:296-337` y `features/tareas/entregas-01d-r1.ataque.test.tsx:866` (reglas sobre `features/clases/{lib,hooks}.ts` sin lista de símbolos). Las que recorren `/src/**` con una regla y sin lista cerrada aplican a lo nuevo (arriba, "Restricciones"). Las que tienen lista cerrada y **no** cambian, con su porqué: `lib/estado-por-id-estatico-ch6.test.ts` (la vista lleva la `key`); `lib/estatico-ch3-r2.ataque.test.ts:173` y `lib/errores-de-api-estatico.test.ts` CH3-C13 (ningún `reset()` condicionado); `lib/guardas-de-doble-clic-estatico.test.ts` (`EXCEPCIONES` no cambia: «Iniciar ahora» toma su ref en el mismo manejador); `lib/guardas-ch4-r1.ataque.test.ts` ATQ-CH4-34 (ningún `.refetch(` sin la opción); `services/apiClient-ch3.test.ts` CH3-B11 (nadie más declara la lista); `components/layout/estatico-r1.ataque.test.ts` (ningún `CampoContrasena`); `features/calificaciones/estatico-01d*.test.ts` y `estatico-02b.test.ts` y `features/clases/estatico-03c1-r1.ataque.test.ts` (sus alcances son de su módulo o de archivos que 01f no toca); `features/tareas/estatico-01c.test.ts` y `estatico-01c-r1.ataque.test.ts` (incluyen `features/tareas/lib.ts`, que 01f cambia: sus reglas van en "Restricciones", P-01, y la reexportación las cumple); `features/tareas/tareas-01d-r3.ataque.test.tsx:391` y `participar-01d.test.tsx:441` (la reexportación no declara tipos); `styles/tokens-r1.ataque.test.ts` (§7.35 no toca las tablas de §3 a §5). Ninguna consulta `alert` sobre todo el documento en una prueba existente monta la página nueva.
2. **Conducta con la vista desmontada, sin observador o por conteo de peticiones:** ninguna prueba existente cambia: el enlace del encabezado no pide nada, y la página solo pide en su ruta. Las nuevas fijan (VIVO-1F16 y VIVO-1F21): guardar, cancelar o programar con la vista desmontada avisa el error (uno) o el éxito y no navega; «Entrar» con la vista desmontada lleva la pestaña al aula y, si falla, la cierra y da **un** aviso; una recarga con la vista desmontada no avisa; con la vista desmontada, las listas marcadas viejas se piden al volver (una petición por lista, contadas). Ninguna de 01f depende de un observador para marcar vieja una clave: `invalidateQueries` marca viejas las inactivas y vuelve a pedir solo las activas.
3. **Mutaciones que cambian lo que muestra la página** (con la clave que marcan viejas y su alcance):
   - De 01f: programar, «Iniciar ahora», editar y cancelar ⇒ `clavePrefijoDeSesiones(claseId)` (las dos listas de esa clase) y `CLAVE_PROXIMAS` (todas las «Próximas»; desde 01g1 la lee el inicio); entrar como moderador ⇒ `clavePrefijoDeSesiones(claseId)`; entrar como alumno ⇒ nada. Un `409 SESION_*` o un `404 SESION_NO_ENCONTRADA` ⇒ `clavePrefijoDeSesiones(claseId)`; un `409 CLASE_ARCHIVADA` ⇒ solo `claveClaseDetalle(claseId)`, exacta.
   - De otros módulos: archivar o restaurar la clase (`features/clases`) cambia la solo lectura por el detalle de la clase, que `ClaseLayout` ya escucha; las listas de sesiones no cambian de contenido (el servidor las da igual en una archivada), así que 01f no suma nada a `features/clases`. Borrar la clase definitivamente: la página la reemplaza `ClaseLayout` con su error de acceso. Quitar a un alumno de la clase, darlo de baja o restringirlo: la siguiente petición del alumno recibe `403` y `apiClient` o `ClaseLayout` lo sacan. **Archivar o restaurar sí cambia «Próximas» (01g1):** lo suma la enmienda de arranque de 01g1, no 01f.
4. **Claves nuevas** (§E6.B.2): todas empiezan por `"envivo"` y un segmento fijo (`"sesiones"`, `"proximas"`, `"programar"`, `"editar"`, `"cancelar"`, `"entrada"`); el id va siempre después de su segmento fijo y nunca en la posición de uno; `momento` es un segmento fijo de valores cerrados (`"proximas"`, `"pasadas"`), después del id. El `claseId` es el que entrega `ConClaseDeLaRuta`, el mismo con que se arma `claveClaseDetalle`; el `sesionEnVivoId` es el `id` de la fila del servidor (minúsculas, `z.uuid()`). `clavePrefijoDeSesiones(claseId)` es prefijo exacto de las dos listas de esa clase y de ninguna de otra clase.
5. **Listas paginadas y respuestas de mutaciones:** ninguna mutación escribe su respuesta en la caché: todas marcan viejas las listas y la recarga trae todas las páginas cargadas (TanStack Query vuelve a pedir cada página desde la primera). Con páginas pendientes («Ver más» sin pulsar), la fila nueva aparece en su lugar si cae dentro de lo cargado y, si cae más allá, al pulsar «Ver más». La unión es `unirPaginasSinRepetidas` (se queda la primera aparición por `id`): una fila que la recarga movió de página aparece una sola vez (VIVO-1F18 y VIVO-1F19). **(K-01)** Con un «Ver más» o una recarga fallidos por red o `5xx`, la lista se conserva (`estadoDeLaListaDeSesiones`, que lee solo el estado de la consulta), también si la vista se monta de nuevo mientras una recarga la recupera. El cursor vencido da T-18; cualquier otro error reemplaza la lista por su error (VIVO-1F28).
6. **El foco cuando un control desaparece** (lo detalla §E6.B.5): al cancelar, al mismo control de la fila vecina, o a la vecina, o al `h3` de su lista; si una recarga o un `409 SESION_YA_INICIADA` quita «Editar» y «Cancelar clase» (la clase en vivo se abrió), a «Iniciar» de esa fila; si un `404` o una recarga saca la fila, al `h3` de su lista; tras un `409 SESION_MODIFICADA`, a «Título» de la edición cuando llegan los datos nuevos; si la clase pasa a solo lectura, al control vecino de la misma lista o al `h1` de la clase (§7.32; `useGeneracionDeSoloLectura` para lo que llega tarde); tras «Ver más», `useFocoAlCargarMas`; si una lista se reemplaza por su error, al `h3` de esa lista. Nunca a `<body>`. Avisos excluidos y lo que la persona ve en su lugar: los de `CODIGOS_QUE_REDIRIGE_EL_CLIENTE` (ve la pantalla a la que la llevó `apiClient`: el login, el acceso restringido o el cambio de contraseña) y, en «Entrar», la pestaña que el navegador bloqueó (la página va al aula en la misma pestaña, sin aviso).

#### §E6.B.5. Errores, avisos y foco; las notas acumuladas
**La traducción del módulo** (`features/envivo/data.ts` y `lib.ts`; envoltorios de una línea de `lib/errores-de-api.ts`):
- `TRADUCCION_DE_ERRORES_EN_VIVO`: `codigosConMensajeDelServidor: []` (todo texto es fijo, copiado de los de 01b, para no depender del servidor); `mensajesPorCodigo`: `CLASE_EN_VIVO_NO_INICIADA`, `SALA_LLENA`, `ENVIVO_NO_DISPONIBLE`, `SESION_YA_INICIADA`, `SESION_MODIFICADA`, `SESION_NO_ENCONTRADA`, `CLASE_ARCHIVADA`, `SIN_ACCESO_A_LA_CLASE` y `ROL_NO_PERMITIDO`, con los textos de §E6.B.7 (T-30 a T-38); `textosPorCampo`: `claseId` → T-37 y `sesionEnVivoId` → T-35. El genérico depende de la acción: `mensajeDeErrorEnVivo(error, accion)`, con `accion` de tipo `AccionEnVivo = "guardar" | "cancelar" | "entrar"` (`types.ts`) y `GENERICOS_POR_ACCION` en `data.ts` (T-27, T-28, T-29): arma la `TraduccionDeErrores` con ese genérico y llama a `mensajeDeErrorDeApi`.
- `mensajeDeConsultaEnVivo(error)`: el cursor vencido (`esErrorDeCursor(error, ["cursor", "cursorInicio"])`) → T-18; cualquier otro, `mensajeDeErrorDeConsulta` con el respaldo T-16 (una consulta nunca muestra texto del servidor: ante `VALIDACION`, T-16).
- `mensajeDeEntradaEnVivo(error)`: `null` si el código está en `CODIGOS_QUE_REDIRIGE_EL_CLIENTE`; si no, `mensajeDeErrorEnVivo(error, "entrar")`.

**Por disparador** (con la vista montada; con la vista desmontada, todo mensaje va en **un** `toast.error` y nada navega ni mueve el foco):
- **Primera carga de una lista:** error → la `Card` de esa lista muestra `MensajeError` con `mensajeDeConsultaEnVivo` (sin aviso); la otra lista sigue. Cargando: T-15. Vacío: T-13 o T-14.
- **Recarga de una lista con datos (K-01):** con red o `5xx`, se conserva lo que se ve y hay **un** aviso por fallo nuevo, T-17, con el id `ID_DEL_AVISO_DE_RECARGA` (si fallan las dos, se ve uno). Con el cursor vencido, la lista se reemplaza por T-18 sin «Ver más». Con cualquier otro error, la lista se reemplaza por su error, sin aviso.
- **«Ver más» (K-01):** con red o `5xx`, la lista se queda, hay un aviso (T-17) y el botón sigue a la vista para repetir; con el cursor vencido, T-18 en lugar de la lista; con otro error, la lista se reemplaza por su error. Si la vista se monta de nuevo mientras una recarga recupera la lista conservada, la lista sigue a la vista (sin T-16) hasta que llega la respuesta; si esa recarga vuelve a fallar por red o `5xx`, se queda y avisa una vez.
- **Programar, «Iniciar ahora» (su primer paso) y «Guardar cambios»:** `VALIDACION` de un campo pintado (`titulo`, `inicio`, `duracionMinutos`) → `ErrorDeCampo` bajo ese campo («Título», «Fecha y hora», «Duración»); cualquier otro `VALIDACION`, red o `5xx` → `MensajeError` dentro del formulario, después de los botones (`errorGeneral`), con `mensajeDeErrorEnVivo(error, "guardar")`. Nunca los dos ni ninguno. Lo escrito se conserva y el botón sale de la espera. El siguiente envío limpia el mensaje antes de validar en local, y la validación local lo reemplaza si falla (un solo mensaje: el del envío que se acaba de hacer).
- **`409 SESION_MODIFICADA` al guardar:** T-34 en el `errorGeneral` del formulario, que sigue abierto; la lista se marca vieja. Cuando llega la fila con otra `version`, los valores del formulario se reemplazan por los del servidor y el foco va a «Título»; T-34 sigue a la vista hasta el siguiente envío. Si esa recarga falla, el mensaje pasa a T-39 y, mientras se ve T-39, «Guardar cambios» **vuelve a pedir la lista** (`refetch({ cancelRefetch: false })`, sin `PUT`); cuando llega, los valores se reemplazan, T-39 desaparece y el foco va a «Título».
- **`409 SESION_YA_INICIADA` al guardar o cancelar:** el formulario o la confirmación se cierran, hay **un** aviso T-33 y la lista se marca vieja; el foco va a «Iniciar» de esa fila (o, si la fila ya no está, al `h3` de su lista).
- **`404 SESION_NO_ENCONTRADA` al guardar, cancelar, entrar o iniciar:** el formulario o la confirmación se cierran, hay **un** aviso T-35, la lista se marca vieja y la fila sale; el foco va al mismo control de la fila vecina, o a la vecina, o al `h3` de su lista.
- **`409 CLASE_ARCHIVADA` en cualquier escritura o entrada:** **un** aviso T-36 y se marca viejo solo el detalle de la clase; al llegar, `ClaseLayout` provee la solo lectura y la página deja de pintar el formulario y los controles; el foco sigue §7.32 (el control vecino o el `h1`); un efecto que llega después no mueve el foco (`useGeneracionDeSoloLectura`).
- **`403 SIN_ACCESO_A_LA_CLASE` o `ROL_NO_PERMITIDO`:** un aviso (T-37 o T-38); nada más (la siguiente lectura de `ClaseLayout` decide).
- **Cancelar (confirmación) con red o `5xx`:** un aviso T-28; la confirmación sigue abierta y «Sí, cancelar clase» sale de la espera, para repetir.
- **Entrar / Iniciar:** con cualquier error, la pestaña se cierra. `CLASE_EN_VIVO_NO_INICIADA` → T-30; `SALA_LLENA` → T-31; `ENVIVO_NO_DISPONIBLE` → T-32; `SESION_NO_ENCONTRADA`, `CLASE_ARCHIVADA`, `SIN_ACCESO_A_LA_CLASE`: arriba; red u otro `5xx` → T-29. Siempre **un** aviso. Los códigos que redirigen el cliente (`ACCESO_RESTRINGIDO` del alumno restringido, `CAMBIO_DE_CONTRASENA_REQUERIDO` y el `401` sin refresco): sin aviso; `apiClient` saca a la persona de la página.
- **Éxitos:** T-24, T-25 y T-26 (`toast.success`); «Iniciar ahora», «Entrar» e «Iniciar» no avisan éxito.
- **Una recarga que quita la fila o un control mientras su formulario o su confirmación están abiertos** (otra persona canceló o abrió la clase en vivo, o terminó su hora): el formulario o la confirmación se cierran sin aviso y el foco sigue §E6.B.4 (6); la persona ve la lista ya renovada.

**Notas acumuladas para 01f:**
- **O-23, O-24 y la decisión 5 de 01b:** §E6.B.1.
- **Los dos estados límite de §E3.1:** (1) el aula vacía se cierra sola: la nota T-10 para quien gestiona, en una clase activa (S-1F6); volver a pulsar «Iniciar» abre el aula otra vez (la apertura es idempotente en el proveedor, VIVO-1A05) y es un camino de VIVO-1F24. (2) El alumno que cae en la página «la reunión terminó» del proveedor: esa página está en la pestaña del aula, que es del proveedor; la interfaz no la ve ni puede actuar sobre ella. La pestaña de la plataforma sigue abierta donde estaba (la entrada abrió otra). Si el alumno vuelve a pulsar «Entrar» y el aula ya no existe, lee T-30 («Tu maestro todavía no inicia…»), que el servidor no distingue de «todavía no empieza» (§E3.1). Queda como conducta conocida (R-22, abajo); cambiarla es del backend (un código propio o el `logoutURL` del proveedor hacia la página de la clase) y no entra en 01f.
- **`CLASE_EN_VIVO_NO_INICIADA`, `SALA_LLENA` y `ENVIVO_NO_DISPONIBLE`:** arriba; sus textos son los de 01b (§E6.B.7, T-30 a T-32), con su frase de recuperación y sus caminos en §E6.B.6.
- **El alumno restringido:** el `403 ACCESO_RESTRINGIDO` de cualquier petición lo redirige `apiClient` a la pantalla de acceso restringido; la página no avisa ni pinta nada propio (VIVO-1F20).
- **DH-01 (la pestaña nueva):** se abre en el clic, antes de cualquier petición (`window.open` síncrono); se le anula `opener`; recibe el enlace con `location.replace` (no queda en su historial la página vacía); si la entrada falla, se cierra; si el navegador la bloqueó (`window.open` devuelve `null`), la página va al aula en la misma pestaña con `window.location.assign`. **El enlace nunca se muestra**: no va al DOM, a un `toast`, a un `title`, a `console` ni a la caché de consultas (la mutación lo devuelve y nadie lo guarda: `useEntrarAlAula` lleva `gcTime: 0` y cada manejador que la usa llama `entrar.reset()` en su `finally`, así el enlace sale de la caché de mutaciones en cuanto se usa, porque es un dato sensible: entra con ese nombre mientras el aula esté abierta, R-05). No se usa `sacarDeLaCacheAlAsentar` de `lib/cache-de-mutaciones.ts`: saca todas las mutaciones de la clave, y las entradas de otras filas en vuelo la comparten.

#### §E6.B.6. `VALIDACION` fuera de contrato, frases de recuperación y la matriz de 01f
**`VALIDACION` fuera de contrato** (dos formularios: programar, con sus dos botones, y editar). Por cada uno, con la vista montada (`formulario-sesion-01f.test.tsx`, VIVO-1F22), y en cada caso: **un solo** mensaje legible (un `ErrorDeCampo` con texto o el `MensajeError` del formulario, nunca los dos ni ninguno), lo escrito se conserva y el botón sale de la espera:
- (i) Un campo que el formulario no pinta: `"cuerpo: No es válido"` y `"claseId: debe ser un identificador válido"` (este, con su texto fijo T-37) → `MensajeError`.
- (ii) Mensaje vacío y de solo espacios (`"   "`, `""`, `"titulo: "`) → el genérico T-27, en `MensajeError` (o bajo «Título» si el prefijo nombra un campo pintado y el resto queda vacío: el genérico bajo ese campo, nunca un `ErrorDeCampo` vacío).
- (iii) Prefijo con ruta: `"titulo.0: Escribe el título de la clase en vivo"`, `"inicio.fecha: Elige la fecha y la hora"` y `"x.1.y: Algo"` → el texto sin la ruta (`quitarRutaDelMensaje`) en el `MensajeError` del formulario, sin marcar ningún campo: `campoDeErrorDeApi` (`lib/errores-de-api.ts:23`) solo reconoce un nombre simple, así que una ruta nunca cae en un `ErrorDeCampo`.
- (iv) Un campo que el formulario pinta solo en otro modo: en «programar», `"version: La versión de la clase en vivo no es válida"` (solo existe al editar) → `MensajeError`, nunca un `ErrorDeCampo` fantasma. En «editar» no hay campo exclusivo del otro modo (los dos pintan título, fecha y hora y duración; «Iniciar ahora» no es un campo): se registra así y el caso se sustituye por `"inicio: La fecha y hora deben ser futuras."` enviado al guardar, bajo «Fecha y hora».
- (v) Un rechazo del servidor seguido de un envío que la validación local rechaza (por ejemplo, `"duracionMinutos: …"` del servidor y luego el título vacío): se lee solo T-01 bajo «Título»; el mensaje del servidor ya no está.
- Además, `lib-01f.test.ts` recorre `ENTRADAS_FUERA_DE_CONTRATO` de `lib/errores-de-api-fuera-de-contrato.ts` con `mensajeDeErrorEnVivo` (las tres acciones), `mensajeDeConsultaEnVivo` y `mensajeDeEntradaEnVivo` (que da `null` solo ante los tres códigos que redirigen).
- «Iniciar ahora» repite (i) a (v) en su primer paso; la pestaña ya abierta se cierra en cada caso (VIVO-1F08).

**Frases de recuperación** (`caminos-01f.test.tsx`, VIVO-1F24; con `rutas` de `app/router` y el `QueryClient` de `app/providers.tsx`, `staleTime` 30 s y `retry` 1; en cada camino, la acción vuelve a pedir lo prometido, sin servir de la caché lo que ya se sabe viejo, y el texto desaparece):
0. **T-16, la primera carga fallida (K-02)** («Revisa tu conexión e inténtalo de nuevo.»), en «Próximas» y en «Anteriores»: (a) pulsar «Clases en vivo» del encabezado estando en la página (`useRecargarAlPulsarLaSeccion` vuelve a pedir la consulta en error); (b) ir a «Avisos» y volver antes de los 30 s (`useMarcarViejaSiQuedoEnError` la dejó vieja); (c) saltar a «Clases en vivo» de otra clase y volver; (d) atrás y adelante del historial. En cada uno, `GET` de la primera página y, con éxito, la lista sin T-16. La otra lista, si estaba bien y fresca, no se vuelve a pedir.
1. **T-18, cursor vencido** («Vuelve a abrir Clases en vivo…»), en «Próximas» y en «Anteriores»: (a) pulsar «Clases en vivo» del encabezado estando en la página (misma ruta, otra `location.key`; `useRecargarAlPulsarLaSeccion`); (b) ir a «Avisos» y volver antes de los 30 s (`useMarcarViejaSiQuedoEnError` la dejó vieja); (c) saltar a «Clases en vivo» de otra clase y volver (la vista va con `key={claseId}`); (d) atrás y adelante del historial. En cada uno, `GET` de la primera página sin `cursor` y la lista vuelve sin T-18.
2. **T-34, `SESION_MODIFICADA`** («Revisa los datos y vuelve a guardar.»): (a) volver a guardar después de la recarga (`PUT` con la `version` nueva; 200; el formulario se cierra); (b) «Cancelar» y volver a abrir «Editar» (abre con los datos de la recarga; T-34 no está); (c) ir a otra sección y volver (el formulario ya no está; la lista se pidió otra vez); (d) pulsar «Clases en vivo» estando en la página (la lista no se vuelve a pedir si está fresca; el formulario sigue con T-34 hasta (a)).
3. **T-39, la recarga tras el conflicto falló** («Revisa tu conexión e inténtalo de nuevo.»): (a) repetir «Guardar cambios» (pide la lista, no el `PUT`; al llegar, valores nuevos y sin T-39); (b) pulsar «Clases en vivo» estando en la página (la lista en error se vuelve a pedir; al llegar, igual); (c) ir a otra sección y volver.
4. **T-30 y T-32** («Inténtalo en unos minutos.», «Inténtalo de nuevo en unos minutos.») y **T-29** («No pudimos abrir el aula. Inténtalo de nuevo.»): (a) repetir «Entrar» o «Iniciar» en la misma fila (otro `POST …/entrada`; nunca una entrada guardada); (b) ir a otra sección, volver y pulsar «Entrar»; (c) pulsar «Clases en vivo» estando en la página y pulsar «Entrar». En cada uno, con éxito, la pestaña nueva recibe el enlace y no hay aviso. «Próximas clases en vivo» del inicio suma su camino en 01g1.
5. **T-10, la nota del aula vacía** («vuelve a pulsar «Iniciar»»): pulsar «Iniciar» otra vez en la misma fila después de una primera entrada asentada pide otra entrada.
6. **T-27 y T-28** («Inténtalo de nuevo.» al guardar o cancelar): repetir «Programar», «Iniciar ahora», «Guardar cambios» o «Sí, cancelar clase» (otra petición; con éxito, el mensaje desaparece).
7. **T-31** («Avisa a tu maestro.») pide una acción fuera de la interfaz: sin camino que probar; el caso afirma el texto (DH-04).

**Matriz de 01f** (la esperada; el primer resumen del programador la trae completa, con lo que se renueva, lo que se anuncia y a dónde va el foco, y el manager la contrasta antes del tester; manda sobre la fila de 01f de la "Matriz" general):

| Disparador | Reemplaza (R) | Redirige (D) | 409 / 404 | 5xx o red | En vuelo a la vez | Vista desmontada |
|---|---|---|---|---|---|---|
| «Próximas» / «Anteriores», primera carga | el bloque de esa lista, T-16, sin aviso; la otra sigue; las cuatro combinaciones (una, otra, las dos, ninguna) | sin aviso | cursor: T-18 | igual que R | dos listas independientes | — |
| ídem, recarga con datos | otro `4xx`: la lista se reemplaza por su error, sin aviso | sin aviso | cursor: T-18, sin «Ver más» | conserva; un aviso T-17 por fallo, id único (uno aunque fallen las dos) | `cancelRefetch: false`: ninguna petición se duplica | sin aviso; al volver, una petición por lista vieja |
| «Ver más» | otro `4xx`: la lista se reemplaza por su error | sin aviso | cursor: T-18 | la lista se queda, un aviso T-17, el botón a la vista | `enEspera={isFetching}` | — |
| La vista se monta de nuevo con la lista conservada y su recarga en vuelo (K-01; pulsar «Clases en vivo», volver de «Avisos», la otra clase y vuelta, el historial) | — | — | — | la lista sigue a la vista, sin T-16, hasta la respuesta; si vuelve a fallar por red o `5xx`, se queda y un aviso T-17 | una sola recarga | — |
| Programar | — | sin aviso | `CLASE_ARCHIVADA`: aviso T-36 y solo lectura | `MensajeError` T-27 en el formulario | guarda con ref y caché de mutaciones: una petición | un aviso (error) o T-24 (éxito); no navega |
| «Iniciar ahora» | — | sin aviso; pestaña cerrada | ídem; en la entrada, los de «Entrar» | primer paso: como Programar; entrada: un aviso T-29; pestaña cerrada | ídem | la pestaña recibe el enlace; si falla, se cierra y un aviso |
| «Guardar cambios» | — | sin aviso | `SESION_MODIFICADA`: T-34 en el formulario, recarga y foco a «Título»; `SESION_YA_INICIADA`: aviso T-33, cierra, foco a «Iniciar»; `404`: aviso T-35, foco a vecina o `h3`; `CLASE_ARCHIVADA`: T-36 | `MensajeError` T-27 | una petición | un aviso; no navega |
| «Sí, cancelar clase» | — | sin aviso | `SESION_YA_INICIADA`: T-33; `404`: T-35; `CLASE_ARCHIVADA`: T-36 | un aviso T-28; la confirmación sigue | una petición | un aviso (error) o T-26 |
| «Entrar» / «Iniciar» | — | sin aviso; pestaña cerrada | `CLASE_EN_VIVO_NO_INICIADA` T-30; `SALA_LLENA` T-31; `404` T-35; `CLASE_ARCHIVADA` T-36; pestaña cerrada | `ENVIVO_NO_DISPONIBLE` T-32; otro T-29; pestaña cerrada | guarda con ref y caché de mutaciones por ruta: una petición | la pestaña recibe el enlace; si falla, se cierra y un aviso |

#### §E6.B.7. Textos nuevos de la interfaz, para aprobar en bloque
Tono de `DESIGN.md` §9 (tuteo, 24 h, verbo y objeto en los botones, qué pasó y qué hacer, sin emojis). Viven en `features/envivo/data.ts` (`TEXTOS_EN_VIVO`, `GENERICOS_POR_ACCION` y la traducción), salvo T-06, en `features/clases/data.ts`. **Ya aprobados** (no se votan): T-01, T-02 y T-04 (`shared/src/envivo.ts`, 01b), T-03, T-05 y T-30 a T-35 (los del servidor de 01b, copiados tal cual), T-36 (§7.32) y T-37 (`TEXTOS_DE_LA_CLASE.sinAcceso`). **Para aprobar:** el resto.

| Id | Dónde | Texto |
|---|---|---|
| T-01 | `ErrorDeCampo` de «Título» | Escribe el título de la clase en vivo |
| T-02 | `ErrorDeCampo` de «Fecha y hora» | Elige la fecha y la hora |
| T-03 | ídem (local y servidor) | La fecha y hora deben ser futuras. |
| T-04 | `ErrorDeCampo` de «Duración» | La duración debe ser de 15 a 300 minutos |
| T-05 | `ErrorDeCampo` de «Título» (servidor) | No puede tener más de 120 caracteres |
| T-06 | Enlace del encabezado de la clase (icono `Video`) | Clases en vivo |
| T-07 | `h2` de la página | Clases en vivo |
| T-08 | `h3` de la tarjeta | Programar clase en vivo |
| T-09 | Etiquetas y opciones | Título · Fecha y hora · Duración; opciones: 15 minutos · 30 minutos · 45 minutos · 1 hora · 1 hora 30 minutos · 2 horas · 2 horas 30 minutos · 3 horas · 4 horas · 5 horas (otra duración: «{n} minutos») |
| T-10 | Nota bajo el `h2` (maestro y admin, clase activa) | Si nadie entra al aula en unos minutos, se cierra sola. Si pasa, vuelve a pulsar «Iniciar». |
| T-11 | Botones del formulario | Programar · Iniciar ahora · Guardar cambios · Cancelar |
| T-12 | `h3` de las listas | Próximas · Anteriores |
| T-13 | Vacío de «Próximas» | No hay clases en vivo programadas. |
| T-14 | Vacío de «Anteriores» | Aún no hay clases en vivo anteriores. |
| T-15 | Cargando (cada lista) | Cargando las clases en vivo… |
| T-16 | Primera carga fallida (cada lista; K-02) | No pudimos cargar las clases en vivo. Revisa tu conexión e inténtalo de nuevo. |
| T-17 | Aviso de recarga fallida con datos | No pudimos actualizar las clases en vivo. Mostramos la última versión que tenemos. |
| T-18 | Cursor vencido (reemplaza la lista) | Las clases en vivo cambiaron mientras las veías. Vuelve a abrir Clases en vivo para verlas completas. |
| T-19 | «Ver más» | Ver más clases próximas · Ver más clases anteriores |
| T-20 | Fila | «{fecha larga con año}, {HH:mm} · {duración}» (por ejemplo, «martes 2 de diciembre de 2026, 18:00 · 1 hora»); insignia «En vivo hoy · {HH:mm}» |
| T-21 | Botones de entrada (nombre oculto tras el visible) | Entrar (oculto: «a {título}») · Iniciar (oculto: «{título}») |
| T-22 | Botones de la fila (nombre oculto tras el visible) | Editar (oculto: «{título}») · Cancelar clase (oculto: «{título}») |
| T-23 | Confirmación en línea | Nadie podrá entrar a esta clase en vivo y saldrá de la lista. · Sí, cancelar clase · No cancelar |
| T-24 | Éxito al programar | Clase en vivo programada. |
| T-25 | Éxito al editar | Cambios guardados. |
| T-26 | Éxito al cancelar | Clase en vivo cancelada. |
| T-27 | Genérico al guardar (programar, iniciar ahora, editar) | No pudimos guardar la clase en vivo. Inténtalo de nuevo. |
| T-28 | Genérico al cancelar | No pudimos cancelar la clase en vivo. Inténtalo de nuevo. |
| T-29 | Genérico al entrar | No pudimos abrir el aula. Inténtalo de nuevo. |
| T-30 | `CLASE_EN_VIVO_NO_INICIADA` | Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos. |
| T-31 | `SALA_LLENA` | La clase en vivo está llena. Avisa a tu maestro. |
| T-32 | `ENVIVO_NO_DISPONIBLE` | Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos. |
| T-33 | `SESION_YA_INICIADA` | Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar. |
| T-34 | `SESION_MODIFICADA` | Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar. |
| T-35 | `SESION_NO_ENCONTRADA` | Esa clase en vivo ya no existe. |
| T-36 | `CLASE_ARCHIVADA` | Esta clase está archivada: solo se puede consultar. |
| T-37 | `SIN_ACCESO_A_LA_CLASE` | No tienes acceso a esta clase. |
| T-38 | `ROL_NO_PERMITIDO` | No tienes permiso para hacer esto. |
| T-39 | Recarga fallida tras `SESION_MODIFICADA` | No pudimos cargar la clase en vivo actual. Revisa tu conexión e inténtalo de nuevo. |

Dos notas para el humano al aprobar: «No cancelar» (T-23) se aparta del «Cancelar» de §7.14 para no poner «Cancelar» junto a «Cancelar clase»; y T-10 no da una cifra porque no se midió (S-1F6).

#### §E6.B.8. `docs/DESIGN.md`: §7.35 (primera parte) y las remisiones, literal
**Patrón nuevo:** la página «Clases en vivo» (tarjeta de programar, dos listas por momento y la entrada en pestaña nueva). La insignia de evento ya está en §7.8: 01f es su primer uso, no un patrón nuevo. Lo transcribe el orquestador tal cual, con la autorización del humano, al aprobar los textos; si el humano cambia un texto de §E6.B.7, se cambia igual aquí. El manager lo verifica en la revisión final (`AGENTS.md`, "Reglas del equipo").

**(1) Nueva sección, después de §7.34 y antes de "## 8. Densidad por rol":**

> ### 7.35 Clases en vivo (propuesta (ENVIVO-01))
>
> Una clase en vivo se da en el aula de BigBlueButton, que se abre en una pestaña nueva. La plataforma la programa, la lista y firma la entrada de cada persona.
> - **La página «Clases en vivo» de una clase (ENVIVO-01f):** `EnVivoView` (`features/envivo/en-vivo-view.tsx`), en `…/clases/:claseId/en-vivo` de las tres perspectivas, bajo el encabezado de la clase y sin sección activa (§7.16). Se llega por el enlace «Clases en vivo» del encabezado. Arriba, una `Card` con el `h2` «Clases en vivo» y, para el maestro y el administrador en una clase activa, la nota «Si nadie entra al aula en unos minutos, se cierra sola. Si pasa, vuelve a pulsar «Iniciar».» (`--text-small`, `--muted-foreground`).
> - **Programar (maestro y administrador):** una `Card` con el `h3` «Programar clase en vivo», los campos «Título», «Fecha y hora» (el control de fecha y hora del navegador, en la hora local) y «Duración» (`NativeSelect`, de 15 minutos a 5 horas, 1 hora por omisión), y debajo «Programar» (`primary`, la acción principal de la página) e «Iniciar ahora» (`outline`), que crea la clase en vivo con la hora actual y abre el aula. El error de un campo va en `ErrorDeCampo`; cualquier otro, en un `MensajeError` dentro de la tarjeta. Un solo mensaje a la vez.
> - **Las listas:** dos `Card`, «Próximas» (de la más cercana a la más lejana; la que está en curso sigue aquí hasta su hora de fin) y «Anteriores» (de la más reciente a la más antigua), cada una con su `h3` y una lista con divisores de 1 px en `--border` (§7.25), de 20 en 20 con «Ver más clases próximas» o «Ver más clases anteriores» (`outline`, `enEspera={isFetching}`, foco de `useFocoAlCargarMas`). Cada fila lleva el título en `h4`; la fecha larga con año, la hora en 24 h y la duración («martes 2 de diciembre de 2026, 18:00 · 1 hora») en `--text-small` y `--muted-foreground`; y, si es hoy, la insignia de evento de §7.8 («En vivo hoy · 18:00»). Los controles van a la derecha y, a 360 px, debajo. En «Próximas»: «Entrar» (alumno) o «Iniciar» (maestro y administrador), `outline` y `size="sm"`, con el título oculto en su nombre; y, mientras nadie la ha abierto, «Editar» y «Cancelar clase» (`ghost`, `sm`). En «Anteriores» no hay «Entrar» ni «Iniciar»; una que nunca se abrió conserva solo «Cancelar clase». Vacíos: «No hay clases en vivo programadas.» y «Aún no hay clases en vivo anteriores.».
> - **Editar:** en la misma fila, el formulario de programar con los datos de la clase en vivo, «Guardar cambios» (`outline`) y «Cancelar» (`ghost`); una fila a la vez. Si otra persona la cambió, el formulario dice «Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.», trae los datos nuevos y lleva el foco a «Título».
> - **Cancelar clase:** la confirmación en línea de §7.14 con «Nadie podrá entrar a esta clase en vivo y saldrá de la lista.», «Sí, cancelar clase» (`destructive`, `enEspera`) y «No cancelar» (`outline`, en lugar de «Cancelar», para no repetir el verbo de la acción). Al pedirla, el foco va a «No cancelar».
> - **«Entrar» (`BotonEntrar`, `components/en-vivo/boton-entrar.tsx`, compartido):** abre una pestaña nueva en el mismo clic y la lleva al aula cuando la plataforma firma la entrada. Si la entrada falla, cierra la pestaña y avisa una vez con el motivo («Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.», «La clase en vivo está llena. Avisa a tu maestro.»). Si el navegador bloquea la pestaña, va al aula en la misma. El enlace del aula nunca se muestra.
> - **Foco:** al cancelar, va al mismo control de la fila vecina, a la vecina o al `h3` de su lista; si la clase en vivo se abre y pierde «Editar» y «Cancelar clase», a su «Iniciar»; si la clase pasa a archivada, §7.32. Nunca a `<body>`.
> - **Errores:** la primera carga fallida de una lista dice «No pudimos cargar las clases en vivo. Revisa tu conexión e inténtalo de nuevo.» en su tarjeta, sin aviso, y la otra lista sigue; vuelve a pedirse al pulsar «Clases en vivo» o al volver a la página. Una recarga o un «Ver más» fallidos por la red o el servidor conservan lo que se ve y avisan una vez «No pudimos actualizar las clases en vivo. Mostramos la última versión que tenemos.»; otro error reemplaza la lista por su mensaje. Si el cursor ya no sirve, la lista dice «Las clases en vivo cambiaron mientras las veías. Vuelve a abrir Clases en vivo para verlas completas.», sin «Ver más».
> - **Clase archivada:** las dos listas se leen, sin la tarjeta de programar, la nota ni ningún control (§7.32).

**(2) §7.16, viñeta "Encabezado", al final** (después de «… y de vuelta a "Regenerar código" al cancelar.»), se agrega: « **Desde ENVIVO-01 (propuesta):** en las tres perspectivas, también en una clase archivada, el enlace «Clases en vivo» (tamaño `enlace`, icono `Video`), antes de "Editar clase" (§7.35).»

**(3) §7.16, viñeta "Secciones (propuesta (DOCS-04)…)",** el texto «las entregas de una tarea y "Editar clase"; "Editar recurso"» pasa a «las entregas de una tarea, "Editar clase" y "Clases en vivo" (§7.35, ENVIVO-01); "Editar recurso"».

**(4) §7.8, viñeta "Insignia de evento",** al final de «… ("En vivo hoy · 18:00").» se agrega: « La pinta la variante `evento` de `Badge` (ENVIVO-01f, §7.35).»

#### §E6.B.9. Pruebas requeridas de 01f (`VIVO-1F01` a `VIVO-1F28`)
Con `rutas` de `app/router` y la configuración de `QueryClient` de `app/providers.tsx` en toda prueba de vista; `fetch` falso (ninguna llama a la API ni al proveedor); `window.open` falso que devuelve una pestaña falsa (`opener`, `location.replace`, `close` espiados) o `null`; reloj fijo en toda prueba que construya fechas o compare «En vivo hoy». Cada caso con al menos una aserción y sin `return` temprano.
- **VIVO-1F01** (`en-vivo-01f.test.tsx`) La ruta `en-vivo` en las tres perspectivas monta la página bajo `ClaseLayout`, con el `h1` de la clase y el `h2` «Clases en vivo»; ninguna sección lleva `aria-current`. El enlace «Clases en vivo» del encabezado está en las tres (también en una archivada, para maestro y admin) y lleva a `{base}/en-vivo`; pulsarlo navega sin pedir nada más que las dos listas.
- **VIVO-1F02** (ídem) Estados de cada lista: error → cargando → vacío → datos, con T-13 a T-16; las cuatro combinaciones de la primera carga (falla «Próximas», falla «Anteriores», fallan las dos, ninguna), cada una con su bloque y sin aviso.
- **VIVO-1F03** (ídem) Alumno: sin la tarjeta de programar ni la nota T-10; «Entrar» en cada fila de «Próximas»; «Anteriores» sin controles (DH-20 a); nunca «Editar», «Cancelar clase» ni «Iniciar»; ninguna `version` en el DOM.
- **VIVO-1F04** (ídem) Maestro y admin: la tarjeta con «Programar» como única `primary` de la página; «Iniciar» `outline` en «Próximas»; «Editar» solo en «Próximas» y con `puedeGestionar`; «Cancelar clase» en las dos listas con `puedeGestionar` (O-23); una abierta, sin los dos; la nota T-10.
- **VIVO-1F05** (ídem) Clase archivada (maestro y admin): las listas se leen; sin tarjeta, nota, «Iniciar», «Editar» ni «Cancelar clase»; nada `disabled`. Alumno en `…/en-vivo` de una archivada: termina en su clase anterior con `replace`, sin pedir las listas (como ADM-1D208).
- **VIVO-1F06** (`lib-01f.test.ts` y `en-vivo-01f.test.tsx`) La insignia «En vivo hoy · HH:MM» con reloj fijo: hoy sí; mañana y ayer no; a las 23:59 y a las 00:00 locales; nunca en «Anteriores». `textoDeFechaDeLaSesion` en 24 h con año; `textoDeDuracion` para cada opción y para una que no está.
- **VIVO-1F07** (`formulario-sesion-01f.test.tsx`) Programar: el cuerpo es `{ titulo, inicio, duracionMinutos }` con `inicio` en UTC ISO 8601 de la hora local escrita; con éxito, las dos listas y «Próximas» se marcan viejas (las activas se piden una vez), T-24, el formulario se vacía y el foco sigue en «Programar». Validación local sin petición: título vacío, de solo espacios o de invisibles (T-01), sin fecha (T-02), fecha pasada (T-03, con `ahora` fijo).
- **VIVO-1F08** (ídem) «Iniciar ahora»: `window.open` se llama antes del primer `fetch`; el primer `POST` lleva `inicio: null`; el segundo es `POST …/{id}/entrada`; la pestaña recibe el enlace con `location.replace` y `opener` es `null`; sin título, ninguna pestaña; si falla el primer paso, la pestaña se cierra y el error va al formulario; si falla la entrada, la pestaña se cierra, hay un aviso y la clase en vivo aparece en «Próximas».
- **VIVO-1F09** (ídem) Editar: abre con los valores de la fila (fecha local) y el foco en «Título»; `PUT` con la `version`; con éxito, T-25, se cierra y el foco va a «Editar» de esa fila; «Cancelar» cierra sin pedir nada y devuelve el foco a «Editar»; abrir «Editar» en otra fila cierra la primera.
- **VIVO-1F10** (ídem) `409 SESION_MODIFICADA`: T-34 en el formulario, la lista se pide una vez, los valores se reemplazan por los nuevos y el foco va a «Título»; volver a guardar manda la `version` nueva. Si la recarga falla: T-39, y «Guardar cambios» pide la lista sin `PUT`.
- **VIVO-1F11** (`filas-01f.test.tsx`) `409 SESION_YA_INICIADA` al guardar y al cancelar: un aviso T-33, la lista se pide, el formulario o la confirmación se cierran y el foco va a «Iniciar» de la fila.
- **VIVO-1F12** (ídem) `404 SESION_NO_ENCONTRADA` al guardar, cancelar, entrar e iniciar: un aviso T-35, la fila sale y el foco va al mismo control de la vecina, a la vecina o al `h3`.
- **VIVO-1F13** (ídem) Cancelar: la confirmación con T-23; el foco va a «No cancelar»; «No cancelar» devuelve el foco a «Cancelar clase»; «Sí, cancelar clase» manda `DELETE`, T-26, la fila sale y el foco va al «Cancelar clase» de la siguiente, de la anterior si era la última, o al `h3`; con red caída, un aviso T-28 y la confirmación sigue.
- **VIVO-1F14** (ídem) `409 CLASE_ARCHIVADA` en programar, «Iniciar ahora», guardar, cancelar y entrar: un aviso T-36, una sola petición del detalle de la clase, la página pasa a solo lectura y el foco va al control vecino o al `h1`; un efecto que llega después no mueve el foco.
- **VIVO-1F15** (`formulario-sesion-01f.test.tsx`, `filas-01f.test.tsx` y `entrar-01f.test.tsx`) Doble clic en «Programar», «Iniciar ahora», «Guardar cambios», «Sí, cancelar clase», «Entrar» e «Iniciar» ⇒ una petición cada uno; para «Programar», «Iniciar ahora» y «Entrar», también con el control montado de nuevo mientras la primera vuela (la caché de mutaciones). Cada guarda se comprueba quitándola (mutación real, restaurada): sin ella, dos peticiones.
- **VIVO-1F16** (`filas-01f.test.tsx` y `entrar-01f.test.tsx`) Vista desmontada (se navega a «Avisos» con la petición en vuelo): guardar, programar y cancelar dan un aviso (el error o el éxito) y no navegan ni mueven el foco; «Entrar» lleva la pestaña al aula y, si falla, la cierra y da un aviso; una recarga fallida no avisa.
- **VIVO-1F17** (`en-vivo-01f.test.tsx`) Recarga con datos: si falla una lista o las dos, un solo aviso T-17 (mismo id) y las listas se conservan; montar con un fallo ya ocurrido no avisa; en A → B → A (otra clase y vuelta), la memoria del aviso empieza de cero.
- **VIVO-1F18** (ídem) «Ver más» de cada lista: pide con `cursor` y `cursorInicio` de la última página; `enEspera` mientras vuela; el foco a la primera fila nueva; si falla por red o `5xx`, la lista se queda, un aviso y el botón a la vista; con el cursor vencido, T-18 sin «Ver más»; con un `403` o un `404`, la lista se reemplaza por su error; una fila repetida entre páginas aparece una vez.
- **VIVO-1F19** (`filas-01f.test.tsx`) Con dos páginas de «Próximas» cargadas, programar una clase en vivo que cae en la primera: la recarga pide las dos páginas y la nueva aparece una sola vez, en su lugar.
- **VIVO-1F20** (`entrar-01f.test.tsx`) El alumno restringido (`403 ACCESO_RESTRINGIDO` en la lista o en «Entrar»): sin aviso, la pestaña se cierra y `apiClient` lo lleva a la pantalla de acceso restringido. Lo mismo con `CAMBIO_DE_CONTRASENA_REQUERIDO`.
- **VIVO-1F21** (ídem) `BotonEntrar`: con `window.open` → `null`, `window.location.assign` recibe el enlace y no hay aviso; el enlace nunca aparece en el DOM, en un `toast` ni en `console` (espías), ni en la caché de mutaciones después de asentarse; `CLASE_EN_VIVO_NO_INICIADA`, `SALA_LLENA`, `ENVIVO_NO_DISPONIBLE` y la red caída: un aviso cada uno (T-30, T-31, T-32, T-29) y la pestaña cerrada; `mensajeDeError` en `null`: sin aviso.
- **VIVO-1F22** (`formulario-sesion-01f.test.tsx`) `VALIDACION` fuera de contrato, (i) a (v) de §E6.B.6, en programar, «Iniciar ahora» y editar.
- **VIVO-1F23** (`lib-01f.test.ts`) La traducción: `mensajeDeErrorEnVivo` (tres acciones), `mensajeDeConsultaEnVivo` y `mensajeDeEntradaEnVivo` recorren `ENTRADAS_FUERA_DE_CONTRATO`; cada código de la tabla da su texto fijo, aunque el servidor mande otro; `mensajeDeEntradaEnVivo` da `null` solo ante los tres códigos que redirigen; `erroresDelFormularioDeSesion` solo marca los tres campos pintados. `fechaLocalAIso` e `isoAFechaLocal` desde `@/lib/fecha-local` y desde `features/tareas/lib` son la misma función.
- **VIVO-1F24** (`caminos-01f.test.tsx`) Las frases de recuperación de §E6.B.6, un caso por camino, desde la 0 (T-16, K-02) hasta la 7.
- **VIVO-1F25** (`en-vivo-01f.test.tsx`) Lo abierto es de la clase: con la edición o la confirmación abiertas en la clase A, ir a «Clases en vivo» de la clase B las cierra; al volver a A, siguen cerradas.
- **VIVO-1F26** (ídem) Administrador: en `/admin/clases/:id/en-vivo`, cada botón, enlace y encabezado está dentro de un solo contexto con `data-material="opaco"` y `data-densidad="densa"` (como `clases-admin-02c-r1.ataque.test.tsx:444-478`).
- **VIVO-1F27** (`estatico-01f.test.ts`) `features/envivo` y `components/en-vivo`: tipos solo en `types.ts` (los componentes, solo sus Props); textos solo en `data.ts` (ningún texto suelto en JSX ni en atributos de texto); sin `fetch(`, `console.`, `?? []`, `disabled`, vidrio, valores arbitrarios ni colores sueltos; `components/en-vivo` no importa de `features/`; ningún archivo de producción nombra `url` en un `toast`, un `title` ni un `aria-`; nadie fuera de `components/en-vivo/lib.ts` llama a `window.open(`; ningún archivo de 01f lee `isFetchingNextPage` (K-03).
- **VIVO-1F28** (`caminos-01f.test.tsx` y `lib-01f.test.ts`; K-01) La lista conservada y la vista montada de nuevo. En `lib-01f.test.ts`, `estadoDeLaListaDeSesiones` por cada combinación: sin datos con error; con datos y cursor vencido; con datos y red caída, `500`, `502`, `503`; con datos y `403`, `404`, `409`, `429`. En `caminos-01f.test.tsx`, con «Próximas» conservada tras un «Ver más» fallido por red: por cada camino (pulsar «Clases en vivo» estando en la página, ir a «Avisos» y volver antes de 30 s, saltar a la misma página de otra clase y volver, atrás y adelante), con la recarga retenida en vuelo, la lista sigue a la vista y T-16 no aparece; al soltarla con éxito, la lista es la nueva; al soltarla con otro fallo de red, la lista se queda y hay **un** aviso T-17; al soltarla con un `403`, la lista se reemplaza por su error. Lo mismo con una recarga fallida (no un «Ver más») como origen.

#### §E6.B.10. La comprobación humana que habilita 01f
La de ENVIVO tiene máximo 7 puntos y 10 minutos (§E1.9), aparte de la de FORO-01; con DH-19 (a), sus puntos 1 a 6 se revisan al cerrar 01h y el 7 con la segunda parte al cerrar 01i (K-05). Con 01f quedan listos: el **punto 1** (maestro: «Clases en vivo» › «Iniciar ahora» abre el aula en una pestaña, como moderador), el **punto 3** (alumno: «Entrar» de una clase en vivo no iniciada dice T-30 y no abre el aula; desde la página «Clases en vivo»), el **punto 5** (el maestro cierra la sala) y la mitad del **punto 4** (la página a 360 px). El **punto 2** (el alumno entra desde «Próximas clases en vivo») y la otra mitad del 4 esperan a 01g1; el **punto 6**, a 01h; el **punto 7** y la segunda parte, a 01i y 01g2 (en espera). Mientras 01g1 no exista, el punto 2 se puede hacer desde la página «Clases en vivo»; no cambia el número de puntos. Nada de 01f abre un navegador: la comprobación la hace el humano.

#### §E6.B.11. Lo que 01f deja para 01g1, 01g2 y 01h
- **01g1 («Próximas clases en vivo») (Enmienda 7: manda §E7; la traducción usa textos compartidos en `components/en-vivo/data.ts` y no se suma la invalidación al archivar y restaurar, §E7.3 (3)):** usa `BotonEntrar` y `useEntrarAlAula` de `components/en-vivo/` y la clave `CLAVE_PROXIMAS` de `services/envivoService.ts` (01f ya la marca vieja al programar, editar y cancelar); su traducción de la entrada va en `features/clases` (no importa de `features/envivo`), con los mismos textos T-29 a T-37; suma el camino «Entrar desde Próximas» a las frases 4 de §E6.B.6; suma la invalidación de `CLAVE_PROXIMAS` al archivar y restaurar una clase (`features/clases/hooks.ts`); y la otra mitad de los puntos 2 y 4.
- **01g2 (bloque «Grabaciones» de Recursos, en espera):** la nota «Las grabaciones de esta clase están en Recursos.» al final de la página de 01f (§E6.1), con su enlace; y §7.35 su parte.
- **01h (salas del admin) (Enmienda 8: manda §E8; formulario propio, no `FormularioSesion`):** `BotonEntrar` con la ruta de la sala y los textos de la sala (los de `TEXTOS[sala]` de `core/envivo/entrada.ts` y `sesiones.ts`); reutiliza el formulario solo si su enmienda de arranque lo decide (las salas suman invitados); §7.35 su parte y la remisión de §7.4.
- **Al cierre de ENVIVO (§E1.10):** `CLAUDE.md`, "Ubicaciones compartidas" (`components/en-vivo/`, `services/envivoService.ts`, `lib/fecha-local.ts`) y la fila del módulo `envivo`.

#### §E6.B.12. Riesgos nuevos y pasos de 01f
- **R-22. «Entrar» después de que el aula terminó:** el alumno lee T-30 («todavía no inicia»), que es falso para una clase que ya terminó. El servidor no distingue los dos casos (§E3.1). Mitigación en 01f: DH-20 (a) quita «Entrar» de «Anteriores». Lo que queda (una clase en curso cuyo maestro cerró el aula antes de la hora de fin) se registra como conducta conocida; cambiarla es del backend y no entra en ENVIVO-01 sin decisión del humano.
- **R-23. `window.open` en navegadores que bloquean:** cubierto por la vuelta en la misma pestaña (DH-01); la persona sale de la plataforma y vuelve con el botón Atrás.

**Pasos (01f):**
1. El orquestador confirma con el humano la aprobación en bloque de §E6.B.7 (con DH-20) y transcribe §E6.B.8 en `docs/DESIGN.md` con su autorización.
2. Programador: `lib/fecha-local.ts` y la reexportación de `features/tareas/lib.ts`; corre `npx vitest run src/features/tareas/lib.test.ts src/features/tareas/editar-tarea-view.test.tsx src/features/tareas/tareas-01d-r1.ataque.test.tsx`.
3. `services/envivoService.ts`; `components/ui/badge.tsx` (variante `evento`).
4. `components/en-vivo/` (`lib.ts`, `hooks.ts`, `boton-entrar.tsx`) y `entrar-01f.test.tsx`.
5. `features/envivo/` (`types.ts`, `data.ts`, `lib.ts` y `lib-01f.test.ts`; `hooks.ts`; los tres componentes; `en-vivo-view.tsx`).
6. `app/router.tsx`, `features/clases/data.ts` y `encabezado-clase.tsx`.
7. Las pruebas de vista (`en-vivo-01f`, `formulario-sesion-01f`, `filas-01f`, `caminos-01f`, `estatico-01f`).
8. `npm run lint` y `npx vitest run src/features/envivo src/components/en-vivo src/features/clases src/features/tareas src/app` en `frontend/` (antes, la pregunta de "Trabajo en paralelo"); el resumen verificable con la matriz de §E6.B.6.
9. Tester: ronda 0 (C-23, C-24, C-25 y C-26) y ronda 0 bis (C-22 con la cifra del código), luego ataques. Manager: verificación con la suite completa del frontend y `build`. Commit de 01f.

## §E5. Enmienda 5 (2026-11-23)

Enmienda corta: **ENVIVO-01c2 · corrección del adaptador de BigBlueButton tras la comprobación 2**, sobre **`3b70f0f`** (01c cerrada), por el diagnóstico de `aprobacion.md` ("Comprobación 2 del paso cero…" hasta "Segunda pasada del guion de diagnóstico", 2026-11-23). Copia previa: 1544 líneas, `fd126ba2…4502`. **§E5 manda sobre lo anterior en lo que toca** (el adaptador, el paso cero y VIVO-1A03/1A04). No cambia el SQL, las rutas, los textos, los códigos, el puerto ni ninguna decisión del humano. Búsquedas con la exclusión de §E1.4.

**Lo que el humano aprueba, en llano:** el proveedor rechaza la firma de una llamada cuando un nombre lleva espacios escritos como `%20`, y la acepta cuando van como `+`; además, su lista de grabaciones viene envuelta en otra etiqueta. Por eso hoy fallaría entrar a cualquier clase en vivo con el proveedor real (las pruebas usan un doble y no lo ven). Esta corrección cambia solo esas dos cosas del adaptador, en un commit propio de 4 archivos, sin decisiones nuevas. Después repites `crear` en tu terminal para confirmar.

**Estado del plan:** **LISTO.** ENVIVO-01c2 arranca cuando el manager verifique esta enmienda y el humano la apruebe. 01d sigue esperando la comprobación 2 y la 3 (§E5.5). Sin decisiones para el humano en esta enmienda.

| Punto | Qué cambia | Dónde |
|---|---|---|
| 1 | Subentrega ENVIVO-01c2, base `3b70f0f`, 4 archivos, un commit | §E5.1 |
| 2 | `codificar`: el espacio sale como `+`; la regla exacta del alfabeto de salida | §E5.2; VIVO-1A03, VIVO-1A04 |
| 3 | `pedir`: la raíz `response` o `root`, en toda llamada; las dos o ninguna, 503; lo de la lista de grabaciones va a 01d | §E5.3 |
| 4 | Lista cerrada (VIVO-1A03 y VIVO-1A04), casos nuevos VIVO-1A30 a VIVO-1A37 y C-21 (ATQ-VIVO-03) | §E5.4 |
| 5 | El paso cero después de la corrección | §E5.5; §D-1 |
| 6 | Riesgo R-21 (un proveedor que se aparta del estándar); la forma `+` sirve también para BigBlueButton estándar | §E5.6 |
| 7 | Documentos: `adapters/README.md` y `comprobaciones.md` | §E5.7 |

### §E5.1. ENVIVO-01c2: alcance, "Se toca" y "No se toca"
**"Se toca" (4 archivos, por grep: `rg -n --glob '!**/.env*' "%20|sin returncode|_\.~%&=|response>" backend/src/adapters/live backend/src/scripts backend/test` y lectura de `bbb.ts`):**
1. `backend/src/adapters/live/bbb.ts` (`codificar`, `pedir` y el comentario de cabecera).
2. `backend/src/adapters/live/bbb.test.ts` (lista cerrada de §E5.4 y los casos nuevos, al final).
3. `backend/src/adapters/live/bbb-01a-r1.ataque.test.ts` (**C-21**, del tester).
4. `backend/src/adapters/README.md` (la línea 22 de la codificación y una de la raíz).

Más `docs/trabajo/ENVIVO-01-clases-en-vivo/comprobaciones.md`, que escribe el programador al cerrar cada comprobación (no cuenta).

**No se toca:** todo lo demás; en particular `core/envivo/proveedor.ts` (el puerto no cambia), `adapters/live/index.ts`, `scripts/comprobar-bbb.ts` (el script usa `firmar` y `pedir` del adaptador: hereda la corrección sin cambiar), el doble, `config/`, `test/setup.ts`, las demás `*.ataque` de `adapters/live/` y `scripts/` (vigiladas, §E5.4) y todo lo de 01b y 01c.

**Un commit propio**, `fix(envivo): ENVIVO-01c2, espacio como + en la firma y raíz <root> de BigBlueButton`. Suites: la del backend completa al cerrar (Docker y red, PA-3); no toca `shared/` ni el frontend.

### §E5.2. `codificar`
- **Regla:** `encodeURIComponent(valor)`, después `!'()*` como `%XX` en mayúsculas (como hoy) y, al final, cada `%20` como `+`. La salida solo tiene `A-Za-z0-9`, `-`, `_`, `.`, `~`, `%XX` con hexadecimales en mayúsculas y `+`.
- **Por qué no hay ambigüedad ni inyección:** un `+` escrito por la persona sale como `%2B` y un `%` como `%25` antes del reemplazo, así que el `+` de la salida solo puede venir de un espacio, y un «%20» escrito por la persona sale como `%2520` (el reemplazo no lo toca). `&` y `=` siguen como `%26` y `%3D`.
- **`!'()*` siguen codificados:** el proveedor los acepta de las dos formas (segunda pasada), y codificados son lo que `fetch` no reescribe; así lo firmado sigue siendo lo enviado.
- **`join` usa el mismo `firmar`:** el enlace de entrada lleva `fullName` con `+`, y el navegador lo envía tal cual.
- **Comentario de cabecera** (líneas 16 y 17 de `bbb.ts`), que pasa a decir: «La consulta se firma exactamente como se envía: los valores se codifican con encodeURIComponent, más los caracteres que deja pasar y que fetch o el navegador volverían a codificar (!'()*), y el espacio como + (ENVIVO-01c2: el proveedor rechaza la firma con %20; la forma + es la de los ejemplos de BigBlueButton y vale también para un servidor estándar).»

### §E5.3. `pedir`: la raíz `response` o `root`
- **Para toda llamada:** de las claves de primer nivel del XML leído, se toma la que sea `response` o `root`. **Exactamente una** de las dos y que sea un nodo (no una lista ni un texto): se usa. **Ninguna, las dos, o repetida** (dos `response`, dos `root`, una de cada): `503` «XML sin returncode», como hoy. Una declaración `<?xml …?>` no cuenta.
- **No se debilita nada:** el `returncode`, el `messageKey` y la causa se leen igual del nodo elegido; la lista cerrada de claves (T-01) y la barrera de lo sensible (T-05) se aplican igual; `redirect: "error"` (T-02) no cambia; los límites de entidades del lector, tampoco.
- **Pendiente para la enmienda de arranque de 01d:** la forma de la lista de grabaciones dentro de `<root>` (si va en `recordings/recording`, como en BigBlueButton estándar). Solo se verá con una grabación real (comprobación 2 y 3). Hasta entonces, `listarGrabaciones` lee `recordings/recording` del nodo elegido, como hoy.

### §E5.4. Pruebas
**Lista cerrada de pruebas normales** (grep de §E5.1; las cambia el programador):
- `bbb.test.ts:123-136` (VIVO-1A03): `CONSULTA_CREATE` y `CONSULTA_JOIN` pasan cada `%20` a `+` (`…name=Matem%C3%A1ticas+%26+F%C3%ADsica+%3D+1+%28O%27Brien%29…` y `…fullName=Jos%C3%A9+P%C3%A9rez…`), y los cuatro valores de `VECTORES` se recalculan **aparte** con `node:crypto` sobre el texto literal nuevo (nunca con `bbb.ts`), con el comando en el resumen.
- `bbb.test.ts:225` (VIVO-1A04): la expresión `/^[A-Za-z0-9\-_.~%&=]+$/` suma `+`: `/^[A-Za-z0-9\-_.~%&=+]+$/`.
- Nada más: `bbb.test.ts:374` («XML sin returncode» con `<otra>cosa</otra>`) sigue dando 503 con la regla nueva.

**Casos nuevos** (al final de `bbb.test.ts`; ids `VIVO-1A30` a `VIVO-1A37`, que no existen hoy):
- **VIVO-1A30** El espacio como `+`, también al principio, al final y doble: `" a  b "` ⇒ `+a++b+`; la consulta enviada es la firmada.
- **VIVO-1A31** Un `+` literal sale como `%2B` y un «%20» escrito por la persona como `%2520`.
- **VIVO-1A32** El valor «José Peña (O'Neil) 3°B» en `name` de `create` y en `fullName` de `join` da la consulta literal `Jos%C3%A9+Pe%C3%B1a+%28O%27Neil%29+3%C2%B0B`, con su checksum calculado aparte.
- **VIVO-1A33** El alfabeto de salida: para una lista de valores con todos los caracteres ASCII imprimibles, acentos y un emoji, `codificar` solo produce `A-Za-z0-9-_.~`, `%XX` en mayúsculas y `+`.
- **VIVO-1A34** `getRecordings` con raíz `<root>` (`SUCCESS`, `noRecordings`) se lee igual que con `<response>`; `getMeetingInfo` con raíz `<root>`, también.
- **VIVO-1A35** Un XML sin `response` ni `root`, con las dos, con dos `root` o con `<root>` de texto ⇒ `503` «XML sin returncode», sin URL, secreto ni firma.
- **VIVO-1A36** Raíz `<root>` con contenido hostil: un `messageKey` fuera de la lista cerrada, uno que repite el secreto o el host y uno con una firma enviada (los centinelas de T-01 y T-05) no pasan a la causa, igual que con `<response>`.
- **VIVO-1A37** `abrirSala` con el nombre que usa el `crear` del script (`comprobar-bbb.ts:229`, «Campus Digital: sala de prueba»; el script no cambia) firma con `+`: la URL que registra el `fetch` falso lleva `name=Campus+Digital%3A+sala+de+prueba`.

**C-21** (lo aplica **el tester, en la ronda 0**; texto fijo): `backend/src/adapters/live/bbb-01a-r1.ataque.test.ts`, ATQ-VIVO-03:
- Líneas 226-227, el comentario pasa a: «// Nombre con espacio, +, &, =, #, %, !'()*, ñ y un emoji. La consulta esperada se escribió a mano: encodeURIComponent más !'()* en %XX y el espacio como + (ENVIVO-01c2, C-21: el proveedor rechaza la firma con %20), y el resto de los parámetros de create en su orden.»
- Línea 230 (`CONSULTA_ESPERADA`) y línea 270 (la consulta de `join`): los tres `%20` del nombre pasan a `+`: `name=a+b%2Bc%26d%3De%23f%25g%21h%27i%28j%29k%2Al+%C3%B1+%F0%9F%98%80` y `fullName=a+b%2Bc%26d%3De%23f%25g%21h%27i%28j%29k%2Al+%C3%B1+%F0%9F%98%80`. Los checksums los calcula la propia prueba con `createHash` sobre ese texto (líneas 246-248 y 271): no cambian de forma. Los cuatro algoritmos siguen cubiertos.
- **No necesitan C-n** (vigiladas): `bbb-01a-r1.ataque.test.ts:162` («XML con dos response», sigue en 503), `bbb-01a-r2` y `-r3` (sus respuestas con `<response>` siguen leyéndose; ninguna fija `%20`), `comprobar-bbb-01a-r1` a `-r4` (ATQ-VIVO-93 recalcula la firma sobre la consulta enviada; ATQ-VIVO-101 «+ contra %20» es sobre la URL del video, no sobre `codificar`), `envivo-01a-r1` y `-r2` (no leen la codificación).
- **El C-n pendiente de M-02** (ATQ-VIVO-C01 de `envivo-01c-r1.ataque.test.ts`, la precondición que se traga el fallo) **no va en esta corrección:** es de 01c y no del adaptador. Va a la enmienda de arranque de 01d, que decide si se arregla o se declara redundante con ATQ-VIVO-D02a.

### §E5.5. El paso cero después de la corrección
**(Manda sobre §D-1 en este orden.)** Con el commit de 01c2:
1. **El humano repite** `npm run envivo:comprobar -- crear` en su terminal.
2. **Si vuelve a fallar con `checksumError`:** PARADA. La inferencia (que `name` de `create` se comporta como `meetingID` de `getMeetingInfo`) era falsa; se diagnostica con el guion temporal de solo lectura, si el humano lo autoriza otra vez.
3. **Si falla con otra clave** (por ejemplo, del plan gratuito: `record=true`, `autoStartRecording` o `maxParticipants=53`): PARADA y **decisión del humano** con las opciones que dé la clave (pedir al proveedor el permiso, o pasar ese parámetro por configuración). No se cambia nada a ciegas.
4. **Si pasa:** sigue la comprobación 2 (el humano entra unos 7 minutos con el enlace de moderador; el programador anota lo de G-04 y si `getRecordings` lista la grabación en `<root>`) y la 3 (el MP4). Después, la enmienda de arranque de 01d.
- **Preguntas al proveedor** (el orquestador por medio del humano, sin bloquear): las de la pregunta 22 del PRD y PB-1 (b) siguen; se suman dos: si su servicio exige la forma `+` del espacio en la consulta firmada, y si `getRecordings` responde siempre con raíz `<root>` y la lista en `recordings/recording`. (En la bitácora no encontré un texto propio de "tres preguntas" del programador; si existe en otro lugar, se agregan tal cual.)

### §E5.6. Riesgo y compatibilidad
- **R-21.** Este proveedor se aparta de BigBlueButton estándar en dos puntos (la firma con el espacio y la raíz de `getRecordings`); otro proveedor podría no hacerlo, o hacerlo de otra forma. **Mitigación:** la forma `+` es la de los ejemplos oficiales de BigBlueButton y un servidor estándar firma la cadena tal como la recibe, así que una sola forma vale para los dos; aceptar `response` o `root` tampoco cambia nada con un servidor estándar. **No hace falta configuración.** Al cambiar de proveedor, el paso cero (comprobaciones 1 a 3) se repite.

### §E5.7. Documentos
- `backend/src/adapters/README.md` (línea 22): la codificación dice también «y el espacio como `+` (ENVIVO-01c2)», y una línea nueva: «`pedir` acepta como raíz `response` o `root` (el proveedor de desarrollo responde `getRecordings` con `<root>`); cualquier otra forma es 503.» Entra en "Se toca".
- `comprobaciones.md`: lo escribe el programador al cerrar cada comprobación (el resultado de `crear` y, después, de la 2 y la 3).
- Ningún documento de `docs/` fuera de `docs/trabajo/` cambia en 01c2.

## §E4. Enmienda 4 (2026-11-23)

Enmienda corta de arranque de **01c** (salas del administrador, `requireInvitacion` y «Próximas»), sobre el árbol de **`601332e`** (01b cerrada) y la revisión final de 01b (`revision.md`, "Revisión final — ENVIVO-01b (2026-11-22)", puntos 5, 6 y 7 (d)). Copia previa: 1432 líneas, SHA-256 `5b76bcdd…e7f6` (`aprobacion.md`). **§E4 manda sobre §E3, §E2, §E1 y el resto del plan en lo de 01c.** No cambia el SQL de §E2.1, ni el puerto, el adaptador o el doble de 01a, ni ninguna decisión del humano. Las búsquedas de esta enmienda excluyeron `**/.env` y `**/.env.*` (§E1.4).

**Lo que el humano aprueba al aprobar esta enmienda, en llano** *(versión del manager, verificación de la Enmienda 4)*: Es el ajuste del plan de la parte de las salas del administrador al código que ya quedó en 01b, sin decisiones nuevas. Las salas se comportan como las clases en vivo de una clase: el administrador las programa, edita y borra, y una sala que ya se abrió no se cambia ni se borra; los invitados entran cuando el administrador ya la abrió, con el cupo de 50. Lo que aprendimos en 01b (cuando editar o borrar coincide con la apertura, el cursor de una lista que se usa en la otra) queda escrito como requisito con su prueba. Se toca un paso de la cadena de permisos (`middleware/`, carril sensible), como ya estaba aprobado; la regla que lo protege exige que toda ruta de salas pase por ese paso. 01c toca **28 archivos**: no se parte.

**Estado del plan:** **LISTO.** 01c puede arrancar cuando el manager verifique esta enmienda. Sin decisiones para el humano en esta enmienda (la de `copiarReferenciasDeOrigen` es de 01e: §E4.7).

| Punto | Qué cambia | Dónde |
|---|---|---|
| 1 | C-5 a C-8 con texto literal contra `601332e`; E6 es prueba **normal** (lista cerrada, la cambia el programador); quién aplica cada C-n y en qué ronda | §E4.1 |
| 2 | Inventarios (1) a (6) de 01c contra `601332e` | §E4.2 |
| 3 | Las tres lecciones de 01b como requisitos y pruebas: el `409` de una sala que se abre a la vez (relectura de T-09), el candado de la sala antes de leer su `trabajo_id` (ATQ-VIVO-B02a) y el cursor de `GET /admin/salas` con el filtro del momento y la pertenencia a «salas» (T-08) | §E4.3; VIVO-1C30 a VIVO-1C34 (los ids 1C09 a 1C2x ya son los de autorización) |
| 4 | La entrada a una sala reutiliza `decidirEntradaDeAsistente` y `exigirSesionAbierta` (con `tipo: "sala"`) y el `modoDeApertura` del doble; `core/envivo/entrada.ts` y `handlers/envivo/sesiones.ts` **no** se tocan; `core/envivo/sesiones.ts` sí (los textos de la sala) | §E4.4 |
| 5 | `middleware/` contra el código real; el texto de ESSENTIALS "Autorización" (§E1.2, 6b) se precisa | §E4.5; §E1.2 |
| 6 | "Se toca" de 01c: 28 archivos (antes ~29), con la lista numerada; lista cerrada y vigiladas | §E4.6 |
| 7 | Los C-n los aplica el tester (ronda 0 y 0 bis); el `meetingID` de una sala lo genera `adapters/db/salas.ts` | §E4.1, §E4.6 |
| 8 | Notas que no son de 01c: 01f, NOTIFICACIONES y la pregunta de 01e | §E4.7 |
| Verificación de la Enmienda 4 | H-01: la guarda copia para `/salas/` las dos reglas de `/clases/` (`segmentoDeSalaInvalido` y `SALAS_COMODIN`), con su caso; el texto de ESSENTIALS, el del manager. H-02: la llave foránea de una clase invitada que se borra en medio da `400 VALIDACION`, no 500 (VIVO-1C35). H-03: trece `*.ataque` de ENVIVO. La nota de 01e, precisada. El párrafo en llano, el del manager | §E4.2, §E4.3, §E4.5, §E4.6, §E4.7; §E1.2 6b |
| Arbitraje de la ronda 1 de 01c (T-10) | Editar una sala reemplaza sus invitaciones por diferencia (con la sala bloqueada: crear primero las que entran, borrar después las que salen); PA-07 en 0; los hermanos con caso. Sin decisión del humano (no cambia rutas, textos, códigos ni esquema). Notas para 01d (T-11), 01e (orden de bloqueo) y 01h (O-28) | §E4.3; §D-4; §E4.7 |

### §E4.1. C-5 a C-8 y E6, con texto literal contra `601332e`, y quién los aplica
Los aplica **el tester**, nunca el programador (§E3.2, G-03). **Ronda 0** (texto fijo, antes de que el programador empiece): C-5, C-7 y C-8. **Ronda 0 bis** (después del primer resumen del programador): C-6, porque su cifra sale del código nuevo, y la comprobación de arranque de §D-R0. **E6 no es `*.ataque`:** es una prueba normal de integración (`bloqueo-usuario.integracion.test.ts`), así que va en la **lista cerrada** y la cambia **el programador**, con el texto de abajo.

- **C-5** `backend/test/sesiones-y-cadena.ataque.test.ts` (ronda 0):
  - Después de la línea 599 (el final del comentario «// ENVIVO-01b, C-1 …ninguna es pública.»), se agrega: «// ENVIVO-01c, C-5 (§D-3, rutas 6 a 12): se agregan exactamente las 10 entradas de las salas del administrador y «Próximas»: GET, HEAD y POST de /api/admin/salas; GET, HEAD, PUT y DELETE de /api/admin/salas/:salaId; POST de /api/envivo/salas/:salaId/entrada; GET y HEAD de /api/envivo/proximas. Ninguna crea cuentas ni cambia roles y ninguna es pública. printRoutes anida /:salaId bajo /api/admin/salas, y /salas y /proximas bajo /api/envivo; el análisis por sangría los reconstruye.»
  - El título del `it` (línea 600): «…FORO-01a, FORO-01b y ENVIVO-01b: ninguna crea admins…» pasa a «…FORO-01a, FORO-01b, ENVIVO-01b y ENVIVO-01c: ninguna crea admins…».
  - La lista ordenada (`[...rutas].sort()`, el orden de JavaScript) suma diez entradas, cada una en su lugar: `"DELETE /api/admin/salas/:salaId"` después de `"DELETE /api/admin/clases/:claseId/maestros/:maestroId"`; `"GET /api/admin/salas"` y `"GET /api/admin/salas/:salaId"` después de `"GET /api/admin/resumen"`; `"GET /api/envivo/proximas"` después de `"GET /api/clases/inscritas"`; `"HEAD /api/admin/salas"` y `"HEAD /api/admin/salas/:salaId"` después de `"HEAD /api/admin/resumen"`; `"HEAD /api/envivo/proximas"` después de `"HEAD /api/clases/inscritas"`; `"POST /api/admin/salas"` después de `"POST /api/admin/maestros/lote"`; `"POST /api/envivo/salas/:salaId/entrada"` después de `"POST /api/clases/unirse"`; `"PUT /api/admin/salas/:salaId"` después de `"PUT /api/admin/clases/:claseId"`.
- **C-6** `backend/test/lecturas-fx-r1.ataque.test.ts` (ronda 0 bis):
  - La lista de la línea 805 suma, entre `"adapters/db/recursos.ts:2",` y el comentario de ENVIVO-01b (línea 842), `"adapters/db/salas.ts:<n>",` con «// ENVIVO-01c, C-6 (§"Acceso a datos"): listarSalas y leerSala corren en la instantánea única. El conteo es del texto del archivo; el número lo declara el programador.».
  - El título (línea 758): «…las treinta lecturas (…cinco de foros y una de sesiones en vivo)» pasa a «…las treinta y `<n>` lecturas (…cinco de foros, una de sesiones en vivo y `<n>` de salas)», con `<n>` en letra (previsto: dos, «treinta y dos»).
- **C-7** `backend/test/lecturas-fx-r2.ataque.test.ts` (ronda 0):
  - La lista de la línea 988 suma, entre `"inscripcion",` (línea 996) y `"maestroDeClase",` (línea 997), `"invitacionDeSala",` con «// ENVIVO-01c, C-7 (§D-4): editar una sala reemplaza sus invitaciones con deleteMany.». Borrar una sala usa `sesionEnVivo.deleteMany`, que ya está en la lista (C-3).
  - El título (línea 976): «…dudas, participaciones de foro y sesiones en vivo; nada borra…» pasa a «…dudas, participaciones de foro, sesiones en vivo e invitaciones de sala; nada borra…».
- **C-8** `frontend/src/lib/errores-ch3-r2.ataque.test.ts` (ronda 0): después de `"sesionEnVivoId",` (línea 264), antes de `])`, se agrega «  // ENVIVO-01c, C-8 (§"Cambios por capa", shared): el prefijo de salaIdSchema de shared/src/envivo.ts; quitarRutaDelMensaje deja texto legible.» y `  "salaId",`.
- **E6** `backend/test/bloqueo-usuario.integracion.test.ts` (lista cerrada, la cambia el programador):
  - Después de la línea 695 (el comentario de ADMIN-01e) se agrega «  // ENVIVO-01c (§D-4, «Próximas»): proximas.ts (una sola consulta con UNION ALL de las clases inscritas, las impartidas y las salas invitadas).»
  - El título (línea 696): «…copias-de-archivos.ts y gestion-de-usuarios.ts usan SQL…» pasa a «…copias-de-archivos.ts, gestion-de-usuarios.ts y proximas.ts usan SQL…».
  - La lista ordenada suma `"proximas.ts",` entre `"invitaciones.ts",` y `"publicaciones.ts",`.
  - **Restricción:** `adapters/db/salas.ts` no usa `$queryRaw` ni `$executeRaw` (el sexto paso es un `findFirst` de Prisma con `some`/`OR`; el candado es un `updateMany`, §E4.3). Si la necesitara, PARADA.

### §E4.2. Inventarios de 01c contra `601332e`
**(1) Las pruebas que leen el código**, contra los archivos nuevos y cambiados de 01c (§E4.6):
- **`envivo-sesiones.integracion.test.ts:201` (VIVO-1B06)** lee `handlers/envivo/sesiones.ts` y fija sus `encolar`/`cancelar` en el orden `["encolar", "cancelar", "encolar", "cancelar"]`. **01c no toca ese archivo:** el handler de las salas es otro (`handlers/envivo/salas.ts`) y comparte solo el tipo `OpcionesDeEnVivo` (`import type` desde `./sesiones.js`). Vigilada. 01c suma su propio caso con la misma regla sobre `handlers/envivo/salas.ts` (VIVO-1C34).
- **C-20 / ATQ-VIVO-30** (`envivo-01a-r1.ataque.test.ts:42`, ya con el texto de C-20): los archivos de producción de `core/envivo/` solo importan de `core/` (rutas relativas que no salen de `core/`) y de `@campus/shared`. **Restricción para `core/envivo/salas.ts`:** importa `AppError` de `../errores.js`, lo que necesite de `@campus/shared` y, de `./sesiones.js` y `./entrada.js`, lo que reutiliza; nada de `node:crypto` (el `meetingID` lo genera `adapters/db/salas.ts`, G-02) ni de `adapters/`.
- **Las trece `*.ataque` de ENVIVO** (once de 01a y `envivo-01b-r1` y `envivo-01b-r2`; H-03: no catorce), más las cinco de otros encargos ya cambiadas por los C-n: las de 01a prueban el adaptador, el script y la configuración (01c no los toca); `envivo-01b-r1` y `-r2` prueban las rutas 1 a 5 por la API (ATQ-VIVO-B04c recorre solo esas cinco). Vigiladas. ATQ-VIVO-30 (`fast-xml-parser`, `process.env`, `console`) y ATQ-VIVO-31/70 (las variables de `test/setup.ts`): 01c no agrega variables ni importaciones de infraestructura.
- **E7** (`bloqueo-usuario.integracion.test.ts:738`): `bloqueo-usuario` solo desde `adapters/db`. Restricción.
- **Las de guarda de `middleware/`:** `guarda-clase-r1.ataque` y `-r2` (corren ESLint con `eslint.config.mjs` sobre rutas sintéticas), `guarda-ch-r1`/`-r2`/`-r3`, `guarda-r2`, `nombres-guarda-r3`, `sexto-paso-02a-r1`, `guarda-todas-las-rutas.integracion`, `guarda-clase.integracion`, `middleware-orden.integracion`, `protegido-clase-archivada.test.ts`, `middleware/index.test.ts:43-57` (las dos marcas de hoy). `rg -n --glob '!**/.env*' "salaId|/salas" backend frontend/src shared/src` → **0**: ninguna registra una ruta con `:salaId`, así que la regla nueva de la guarda no pone ninguna en rojo. Ninguna fija la lista de pasos posibles del sexto lugar (solo `marcaDeLaCadena` de las dos de hoy). Vigiladas. `middleware/index.test.ts` suma casos al final (no cambia los suyos).
- **Las que leen `src/` entero** (§E1.6): `lecturas-fx-r1` y `-r2` (C-6 y C-7), `temas-01a-r1` y `hilo-01c-r1` (ningún `FOR KEY SHARE`; `bloquearClase` solo en `bloqueo-clase.ts`: el candado de la sala se llama `bloquearSala`, vive en `adapters/db/salas.ts` y no es `bloquearClase`), `temas-01a-r3` y `arquitectura-cuentas-r1` (ningún `Unsafe`; `middleware/` sin `obtenerDb(` ni `adapters/db/cliente`: `require-invitacion.ts` usa `buscarDatosDeInvitacion` de `adapters/db/index.js`, como `pertenencia.ts`), `muro-c-r1` (01c no nombra las colas de avisos), `tareas-01b-r1` (nadie escribe en `notificaciones`), `higiene-de-pruebas` (ningún `.addHook(` ni método bloqueado en `require-invitacion.ts`; los bloqueos de tabla de las pruebas nuevas, con `NOWAIT`), `envivo-sin-livekit` (ningún archivo nuevo nombra el servidor de video anterior). Y las de comentarios (§E1.7: CAL-1A18, CAL-1B08, CAL2-A08, FORO-1A53 sobre `app.ts` y `adapters/db/index.ts`): los comentarios nuevos de esos dos archivos no nombran las palabras prohibidas, y `app.ts` conserva literal la línea de `forosHandler` (FORO-1A51); el registro nuevo, `app.register(salasEnVivoHandler, { prefix: "/api", ...envivoDeLaApp })`, va después del de `sesionesEnVivoHandler`.
- **(2) Conducta por conteo o sin observador:** las pruebas nuevas que cuentan trabajos de `pgboss.job` filtran por `data ->> 'sesionEnVivoId'` de la sala de la prueba, nunca cuentan trabajos de toda la base (la lección de ATQ-VIVO-B02b, que era intermitente por eso); y un caso de "no encola nada" afirma también que la acción ocurrió (la fila existe o se borró). Las pruebas de autorización que cuentan escrituras lo hacen sobre las filas de su sala.
- **(3) a (6):** no aplican: 01c no tiene interfaz, claves de caché ni listas que escriban la respuesta de una mutación. Lo que verá el frontend de estas rutas lo inventaría la enmienda de arranque de 01h.

### §E4.3. Las tres lecciones de 01b, como requisitos de 01c
- **El candado de una sala (ATQ-VIVO-B02a y el orden único de bloqueo).** Una sala no tiene clase: la fila que se bloquea es **la de la sala** (`sesiones_en_vivo`, con `clase_id IS NULL`). `adapters/db/salas.ts` define `bloquearSala(tx, salaId)`: un `updateMany` de `actualizado_en` sobre `{ id: salaId, claseId: null }` (toma `FOR NO KEY UPDATE` sin SQL propio, como `bloquearClase`); `count = 0` ⇒ `404 SESION_NO_ENCONTRADA` con el texto de la sala («Esa sala ya no existe.»). **Editar y borrar una sala toman ese candado primero y después leen la fila** (`trabajo_id`, `abierta_en`, `version`). La entrada del admin (`marcarSalaAbierta`, un `updateMany` de `abierta_en` sobre la misma fila) espera ese candado, así que editar, borrar y abrir la misma sala quedan en serie. Orden de bloqueo de las salas: **sala, después invitaciones** (la cascada) y, en 01d, **sala, después grabación**: coherente con "clase, después grabación" (§E1.8), porque una sala ocupa el lugar de la clase.
- **(Arbitraje de la ronda 1 de 01c, 2026-11-23; T-10)** «**Editar reemplaza las invitaciones por diferencia (arbitraje de la ronda 1 de 01c; T-10).** Con la sala ya bloqueada, se leen sus invitaciones actuales (una consulta); se crean **primero** solo las que entran (`createMany`) y **después** se borran solo las que salen (`deleteMany` por sus ids); las que se conservan no se tocan. Así la edición nunca toma la fila de una invitación a una clase y luego pide esa clase por la llave foránea, que es el orden inverso al del borrado definitivo de una clase (la clase primero y después, en cascada, sus invitaciones): no hay ciclo. Si una clase que entra se borró en medio, la llave foránea da el `400 VALIDACION` de H-02. Esto precisa lo que §D-4 decía con «editar: `deleteMany` y `createMany`».»
  - **Por qué no se bloquean las clases invitadas ni se reintenta** (`revision.md`, "Arbitraje de la ronda 1 — ENVIVO-01c", punto 1): tomarlas con `bloquearClase` daría `403 SIN_ACCESO_A_LA_CLASE` (el código equivocado para una sala), movería `actualizado_en` de cada clase, exigiría una consulta por clase dentro de un ciclo (regla 4) o SQL propio (contra §E4.1), y sumaría a las salas el candado de clase que esta sección descartó; reintentar o traducir `P2034` dejaría el interbloqueo en PostgreSQL y un `40P01` en el log cada vez, y escondería el defecto en lugar de quitarlo.
  - **PA-07 queda en 0:** no se admite ningún `40P01` como permitido. Si tras el remedio aparece uno, o un «Error no controlado» de esa carrera, es un hallazgo de la ronda 2. Los permitidos de antes (los `P2028` de `servicio-ocupado` y `cuentas-r3`) no cambian. C-7 no cambia: borrar las que salen sigue siendo `invitacionDeSala.deleteMany`.
  - **Los hermanos, cada uno con su caso** (con `formadasDetrasDe`, un `timeout` explícito y sin contar datos globales; ninguno termina en 500 ni deja un `40P01` en el log): (1) editar con X conservada contra borrar X (ATQ-VIVO-C01): 200, y al terminar X y su invitación ya no existen; (2) editar con X solo en la lista nueva contra borrar X: el `400 VALIDACION` de H-02, la sala y sus invitaciones de antes intactas y nada encolado; (3) editar con X solo en la lista vieja contra borrar X: 200, y el borrado termina después; (4) editar con salida de X y entrada de Y, contra borrar X y contra borrar Y: los resultados de (3) y (2); (5) crear contra borrar X: ya es VIVO-1C35a (400), y se afirma además que no hay `40P01`; (6) dos ediciones de la misma sala a la vez: `bloquearSala` las pone en serie, la segunda calcula la diferencia sobre lo que confirmó la primera (lee las invitaciones después del candado) y quedan exactamente los invitados de la segunda. Sin caso: editar contra dar de baja a una persona invitada (sin ciclo; O-26), borrar la sala contra borrar X (sin ciclo) y la entrada (no pide ninguna clase).
  - **Choques con el resto del plan:** ninguno. VIVO-1C04 («editar una sala reemplaza sus invitaciones») sigue valiendo: el resultado es el mismo conjunto de invitados; cambia solo cómo se escribe. El orden «sala, después invitaciones» de la viñeta anterior se conserva (todo ocurre después de `bloquearSala`).
- **El `409` de una sala que se abre a la vez (la relectura de T-09).** Editar y borrar usan `updateMany`/`deleteMany` condicionados (`abiertaEn: null` y, al editar, la `version`). Con el candado, la condición se cumple siempre que la lectura la vio cumplida; aun así, si la escritura no afecta filas, se relee la sala en la transacción y decide `motivoSinFilasAfectadas(fila, "sala")`: no existe ⇒ `404` («Esa sala ya no existe.»); abierta ⇒ `409 SESION_YA_INICIADA` («Esta sala ya se abrió: no se puede cambiar ni borrar.»); si no ⇒ `409 SESION_MODIFICADA` («Otra persona cambió esta sala. Revisa los datos y vuelve a guardar.»). Se **reutiliza** `motivoSinFilasAfectadas` de `core/envivo/sesiones.ts` con un parámetro nuevo `tipo: TipoDeAula = "clase"` (por omisión, la conducta y los textos de 01b no cambian); lo mismo `decidirEdicion`, `decidirCancelacion`, `errorSesionNoEncontrada`, `errorSesionYaIniciada`, `errorSesionModificada` y `validarSesion` (en una sala, «La sala se puede programar hasta 366 días adelante.»; N-29).
- **El cursor de `GET /admin/salas?momento=` (T-08 y la pertenencia).** `listarSalas` lee la fila del cursor con `{ id: cursor, claseId: null }` (el id de una sesión de clase, como el de una sala inexistente, da `400 VALIDACION` «cursor: no es válido», con el mismo cuerpo) y la pasa por `comprobarPosicionDelCursor({ cursorInicio, momento, ahora })` de `core/envivo/sesiones.ts` (el filtro del momento: una sala de «próximas» no sirve de cursor en «pasadas» ni una que terminó entre dos páginas; T-08). Página con `claseId: null` y `terminaEn` según el momento, en una instantánea única (C-6).
- **Pruebas nuevas:**
  - **VIVO-1C30** Editar una sala con el admin abriéndola a la vez (el doble con `antesDeAbrirSala` retenido; la entrada primero) ⇒ `409 SESION_YA_INICIADA` con el texto de la sala; sin abrir y con otra versión ⇒ `409 SESION_MODIFICADA` con el texto de la sala.
  - **VIVO-1C31** Borrar una sala contra editar su inicio, a la vez (las dos con `timeout` explícito; `formadasDetrasDe` sobre la fila de la sala): después de las dos, la sala no existe y no queda vivo ningún `CLASE_POR_COMENZAR` de ella (contados por su `sesionEnVivoId`); borrar dos veces a la vez ⇒ `204` y `404`.
  - **VIVO-1C32** El cursor: el de «próximas» en «pasadas» ⇒ `400`; una sala del cursor que terminó entre dos páginas ⇒ `400`; el id de una **sesión de clase** como cursor ⇒ `400` con el mismo cuerpo que un id inexistente; recorrer las dos listas con empates de inicio: cada sala una sola vez, en su lista.
  - **VIVO-1C33** `core/envivo/sesiones.ts` con `tipo: "sala"` (en `salas.test.ts`): los seis textos de la sala; con `tipo` omitido, los de 01b (los casos de `sesiones.test.ts` siguen iguales).
  - **VIVO-1C34** Cada `encolar` y `cancelar` de `handlers/envivo/salas.ts` lleva el `sql` de la transacción (la regla de VIVO-1B06, leyendo ese archivo por su ruta).
- **(Verificación de la Enmienda 4; H-02) Invitar una clase que se borra en medio.** Crear o editar una sala valida que las clases invitadas existan y estén activas sin tomar su fila (el adaptador no lleva SQL propio y Prisma no expresa `FOR SHARE`). Si en medio la clase se borra definitivamente, el `createMany` de invitaciones choca con la llave foránea (P2003): `adapters/db/salas.ts` lo pasa por `traducirErrorPrisma(error, { alDuplicar, alFaltarReferencia })` de `adapters/db/errores.ts` (el único lugar que conoce los códigos de Prisma, como hace FORO-01b), con `alFaltarReferencia` ⇒ `400 VALIDACION` «Hay una clase o una persona que ya no se puede invitar.», el mismo texto de la validación previa; nunca un 500, y la transacción no deja ni la sala ni sus invitaciones. Se prefiere a tomar la fila de la clase invitada: no hace falta SQL propio ni sumar un candado de clase a las salas (orden de bloqueo de §E4.3: sala primero). Si la clase solo se archiva en medio, queda invitada una archivada; es inofensivo, porque `evaluarInvitacion` no deja entrar por una clase archivada.
  - **VIVO-1C35** Crear y editar una sala con la clase invitada borrada después de la validación (el borrado inyectado entre la validación y el `createMany` con el `ejecutor` de prueba, como los ganchos de `lecturas-fx-r2`) ⇒ `400 VALIDACION` con ese texto, sin sala nueva ni invitaciones cambiadas, sin trabajo encolado.

### §E4.4. La entrada a una sala (ruta 11)
- `handlers/envivo/salas.ts` repite la forma de la entrada de 01b con `tipo: "sala"`: la sala se lee por su id con `claseId: null` (`leerSalaParaEntrar`); si el sexto paso dio `relacion: "admin"` (moderador): `abrirSala` con el `cupoPorSala` de `OpcionesDeEnVivo`, `marcarSalaAbierta` (si no afecta filas ⇒ `404` sin firmar) y el `createTime` de `abrirSala`; si dio `"invitado"` (asistente): `exigirSesionAbierta(sesion.abiertaEn, "sala")` sin preguntar al proveedor, `estadoDeLaSala` y `decidirEntradaDeAsistente({ abiertaEn, estado, cupo, tipo: "sala" })` (§E3.1: sin exigir `running`; cupo sin moderadores). Nombre: `nombreEnElAula(perfil)` («Administración» para el admin).
- **`core/envivo/entrada.ts` no se toca:** `decidirEntradaDeAsistente`, `exigirSesionAbierta` y sus textos de sala ya existen (`TEXTOS.sala`). El rol en una sala no sale de `rolEnElAula` (que recibe la relación con una clase): `core/envivo/salas.ts` define `rolEnLaSala(relacion: "admin" | "invitado")` ⇒ `"moderador"` o `"asistente"`.
- **`handlers/envivo/sesiones.ts` no se toca** (VIVO-1B06 vigilada).
- **Pruebas:** VIVO-1C06 (§"Pruebas requeridas") usa el doble en `modoDeApertura: "sin-nadie-dentro"` para el invitado que entra después de que el admin abrió la sala, y afirma el `createTime` de la sala en la entrada de los dos roles.

### §E4.5. `middleware/` contra el código real (carril sensible)
- **`middleware/require-invitacion.ts` (nuevo):** `requireInvitacion({ admiteAdmin })` lee `request.params.salaId` (ausente ⇒ `500 SALA_AUSENTE`, error de programación, como `CLASE_AUSENTE`), lo valida con `salaIdParamSchema` de `@campus/shared` (`400 VALIDACION` «salaId: debe ser un identificador válido»), pide `buscarDatosDeInvitacion(salaId, perfil.id)` de `adapters/db/index.js` y decide con `evaluarInvitacion(perfil, datos, admiteAdmin)` de `core/envivo/salas.ts` (`403 SIN_ACCESO_A_LA_SALA` «No tienes acceso a esta sala.»); deja `request.sala = { id, relacion: "admin" | "invitado" }`.
- **`middleware/index.ts`:** `pertenencia` admite `"invitacion"`; `pasoDePertenencia` devuelve `marcarPasoDeLaCadena(requireInvitacion({ admiteAdmin }), "requireInvitacion")`; `comprobarPoliticaDeClaseArchivada` no deja arrancar `enClaseArchivada` con `pertenencia: "invitacion"`; `registrarMiddleware` suma `app.decorateRequest("sala", null)`; se exporta `salaDe`.
- **`middleware/tipos.ts`:** `sala: SalaDeLaRuta | null` en `FastifyRequest` y `salaDe(request)` (`500 SALA_AUSENTE` si falta), como `claseDe`.
- **`middleware/guarda-de-rutas.ts`:** `PasoDeLaCadena` suma `"requireInvitacion"`; `TIENE_SALA_ID = /:salaId(?!\w)/`; una ruta con `:salaId` cuyo sexto paso no es `requireInvitacion` no arranca («tiene :salaId y no pasa por requireInvitacion»); una con `:salaId` y `:claseId` a la vez no arranca. `tienePertenencia` (la regla de `:claseId`) sigue aceptando solo `requireMembership`/`requireOwnership`: `requireInvitacion` no cuenta como pertenencia a una clase.
  - **Como `:claseId` (verificación de la Enmienda 4; H-01):** bajo `/salas/`, el segmento inmediato que empieza con `:` solo puede ser exactamente `:salaId` (otro nombre, otra caja o un parámetro compuesto no arranca: `segmentoDeSalaInvalido`, con la misma forma que `segmentoDeClaseInvalido` de `601332e`: `/\/salas\/(:[^/]*)/` y la captura distinta de `":salaId"` ⇒ «nombra el parámetro de sala distinto de :salaId»), y un comodín bajo `/salas` a cualquier profundidad (`SALAS_COMODIN = /\/salas(?![A-Za-z0-9_]).*\*/`, como `CLASES_COMODIN`) exige `requireInvitacion`. Un segmento estático (`/salas/nueva`, si existiera) no entra en el chequeo.
  - **Lo que sigue arrancando sin el sexto paso:** `GET` y `POST /api/admin/salas` (bajo `/salas`, sin parámetro ni comodín: `segmentoDeSalaInvalido` no encuentra un segmento con `:` y `SALAS_COMODIN` no encuentra `*`) y `GET /api/envivo/proximas` (no está bajo `/salas`). Las tres llevan `protegido` con sus `roles` y sin `pertenencia`.
- **Pruebas** (VIVO-1C02, ampliado): las de §"Pruebas requeridas" más `:salaId?`, `:salaId(regex)`, `:sala-:salaId`, `/api/x/:salaId` con `requireMembership` (no arranca) y una ruta con `:claseId` y `requireInvitacion` (no arranca). **(H-01:)** `/api/x/salas/:id`, `/api/x/salas/:salaid`, `/api/x/salas/:sala_id` y `/api/x/salas/*` sin `requireInvitacion` no arrancan; `/api/x/salas` (`GET` y `POST`, sin parámetro) y `/api/x/proximas` con `protegido()` sin sexto paso **sí arrancan**.
- **ESSENTIALS "Autorización" (§E1.2, 6b): se precisa** (Enmienda 4, con H-01 de su verificación; texto literal del manager): «`requireInvitacion` (ENVIVO-01c): sexto paso de las rutas con `:salaId`; la guarda no deja arrancar una ruta con `:salaId` sin él, ni una ruta bajo `/salas/` que nombre el parámetro de otra forma o use un comodín. Deja pasar al admin si la ruta lo nombra en `roles` y a quien esté invitado directamente o por una clase activa donde esté inscrito o sea maestro; una sala inexistente, ajena o el id de una sesión de una clase responden el mismo `403 SIN_ACCESO_A_LA_SALA`.» Lo transcribe el orquestador con la autorización del humano en el commit de 01c.

### §E4.6. "Se toca" de 01c: 28 archivos (no se parte)
1. `shared/src/envivo.ts` (salas, invitados, «Próximas», `salaIdSchema` con su prefijo) · 2. `shared/src/index.ts`
3. `backend/src/core/envivo/salas.ts` (`validarInvitados`, `evaluarInvitacion`, `rolEnLaSala`) · 4. su prueba
5. `backend/src/core/envivo/sesiones.ts` (el parámetro `tipo` de §E4.3; nuevo en la lista)
6. `backend/src/middleware/require-invitacion.ts` (nuevo) · 7. `middleware/index.ts` · 8. `middleware/tipos.ts` · 9. `middleware/guarda-de-rutas.ts` · 10. `middleware/index.test.ts` (casos al final)
11. `backend/src/adapters/db/salas.ts` (sin SQL propio; `bloquearSala`; genera el `meetingID` con `randomBytes(16).toString("base64url")`, G-02) · 12. `adapters/db/proximas.ts` (`$queryRaw`, E6) · 13. `adapters/db/index.ts`
14. `backend/src/handlers/envivo/salas.ts` (nuevo) · 15. `backend/src/app.ts`
16. `backend/test/ayudas-envivo.ts` (crear salas e invitaciones de prueba)
17. `backend/test/envivo-salas.integracion.test.ts` · 18. `envivo-salas-autorizacion.integracion.test.ts` · 19. `envivo-proximas.integracion.test.ts` · 20. `guarda-sala.integracion.test.ts`
21. C-5 · 22. C-6 · 23. C-7 · 24. C-8 (las cuatro `*.ataque`, del tester)
25. `backend/test/bloqueo-usuario.integracion.test.ts` (E6, lista cerrada, del programador)
26. `backend/src/handlers/README.md` · 27. `backend/src/adapters/README.md` · 28. `backend/src/middleware/README.md`
- **No entran:** `backend/test/proveedor-de-aula-en-memoria.ts` (su `modoDeApertura` ya existe) y `backend/src/core/envivo/sesiones.test.ts` (los casos de sala van en `salas.test.ts`). El texto de ESSENTIALS "Autorización" (§E4.5) lo transcribe el orquestador y no cuenta como archivo de código.
- **Salen** de la lista original de 01c (§"Subentregas" y §E1.7): `core/envivo/entrada.ts` y su prueba (no se tocan, §E4.4).
- **Lista cerrada de pruebas normales** (grep sobre `601332e` con el filtro de §E1.4: `rg -n "salaId|/admin/salas|envivo/proximas|requireInvitacion|proximas\.ts|motivoSinFilasAfectadas|validarSesion\(" backend frontend/src shared/src --glob "*.test.*"`): `bloqueo-usuario.integracion.test.ts` (E6) y nada más. Los casos de `core/envivo/sesiones.test.ts` que llaman a `validarSesion`, `motivoSinFilasAfectadas` y los `error…` lo hacen sin `tipo`: siguen iguales (parámetro con valor por omisión). `middleware/index.test.ts` solo suma casos.
- **Vigiladas** (si una se pone roja, PARADA): las de §E4.2 (1), las trece de ENVIVO (H-03), VIVO-1B06, `clases-archivadas-r1` ADM-T1A09 y `clases-archivadas-matriz` (las rutas de sala no llevan `:claseId`: su `TABLA` no cambia), `gestion-clases-autorizacion` PR-2A24 (`RUTAS_PUBLICAS` sigue en 10) y `movimientos-inscripcion` PR-B16g. Al cerrar, las dos suites completas (toca `shared/`).

### §E4.7. Notas que no son de esta enmienda
- **Enmienda de arranque de 01f:** O-23 («Editar» y «Cancelar clase» en «Anteriores» de una sesión que nunca se abrió), O-24 (la guarda con ref en «Programar» e «Iniciar ahora»), la decisión 5 de 01b (los controles de una archivada, por el contexto de solo lectura) y los dos estados límite de §E3.1.
- **NOTIFICACIONES:** O-25 (una sesión abierta antes de su hora conserva vivo su `CLASE_POR_COMENZAR`), con la fila de `ESTADO.md` §3.
- **(Arbitraje de la ronda 1 de 01c, 2026-11-23.) Enmienda de arranque de 01e:** el orden de bloqueo detrás de T-10. El borrado definitivo de una clase toma la clase y después, en cascada, lo que cuelga de ella (sus invitaciones de sala y, en 01e, sus grabaciones y vínculos); toda escritura que toque filas que cuelgan de una clase y después pida esa clase por llave foránea es un ciclo en potencia. Esa enmienda repasa con este principio el borrado con grabaciones, vincular y las copias de recursos.
- **(Ídem.) Enmienda de arranque de 01d:** `GET /admin/grabaciones` es una lista global: sus pruebas no la recorren completa; parten de una grabación marcadora propia como cursor, con fechas lejanas que ningún otro archivo usa, o recorren solo el tramo de las suyas (la lección de T-11 en VIVO-1C32b).
- **(Ídem.) Enmienda de arranque de 01h:** O-28, el peso de la lista de salas con todos sus invitados (unos 2 MB por página de 100 salas llenas), junto con la decisión 3 de 01c: conteos en la lista e invitados en el detalle.
- **01e, pregunta para el humano al arrancarla:** qué reparte `copiarReferenciasDeOrigen` cuando una clase que recibió grabaciones por un vínculo ya quitado pasa después a ser origen de otra. **Ya está fijado en el plan, aunque implícito:** §D-4 ("Vincular") dice que el `INSERT … SELECT` toma `FROM grabaciones_de_clase WHERE clase_id = origen`, es decir, **todo lo que la clase muestra** (también lo que recibió antes), y §E2.3 lo limita a grabaciones `lista`; DH-12 (a), aprobada, dice «recibe también las grabaciones que ya existían». Se le llevará al humano al arrancar 01e como confirmación, con la alternativa (solo lo grabado en las sesiones propias del origen). **Matiz (verificación de la Enmienda 4):** `copiarReferenciasDeOrigen` copia lo que el origen muestra **en el momento de vincular, una sola vez**. Si ese origen recibió antes grabaciones de una primera clase por un vínculo que ya se quitó, esas pasan a la nueva vinculada en ese momento, pero **las grabaciones nuevas de aquella primera clase ya no llegan**, porque ese vínculo ya no existe. El reparto no es "de un solo nivel" por regla: es "lo que el origen muestra al vincular".

## §E3. Enmienda 3 (2026-11-18)

Enmienda corta antes de 01b, sobre el árbol de `fff958a` (01a cerrada) y el arbitraje del manager (`revision.md`, "Arbitraje de las observaciones del tester (O-01 a O-21)" y "(d) Para el arquitecto"). Copia previa: 1345 líneas, SHA-256 `0e4b55d0…fe968` (`aprobacion.md`). **§E3 manda sobre §E2, §E1 y el resto del plan donde choquen.** No cambia el SQL de §E2.1, ni el puerto ni el adaptador de 01a, ni ninguna decisión del humano. Ningún id de prueba cambia; se suma VIVO-1B20. Las búsquedas de esta enmienda excluyeron `**/.env` y `**/.env.*` (§E1.4).

**Estado del plan:** el humano lo aprobó por escrito el 2026-11-17 ("Apruebo el plan"; PB-1 (a), PB-2 (a) y las doce DH en (a), incluida DH-15). PB-1 y PB-2 ya no bloquean. **01b queda LISTA** con esta enmienda, después de la verificación del manager. 01d sigue condicionada a las comprobaciones 2 y 3 de §D-1 (si fallan, PARADA) y a su enmienda de arranque.

| Punto | Qué cambia | Dónde |
|---|---|---|
| D-3 | El «+ 3» del cupo vive solo en el adaptador (`MODERADORES_POR_ENCIMA_DEL_CUPO`, `adapters/live/bbb.ts`); `core/envivo/entrada.ts` no define `maxParticipantes` | §E3.1; "Cambios por capa" (`core/envivo/entrada.ts`); VIVO-1B11 |
| O-01 | Regla de `decidirEntradaDeAsistente`: el alumno entra si la sesión tiene `abierta_en` y el aula **existe** en el proveedor (`createTime` no nulo), sin exigir que ya haya alguien dentro (`abierta`/`running`). Precisión técnica dentro de DH-06 (a); sin DH nueva. El puerto de 01a alcanza; el doble suma un modo «creada, sin nadie dentro» | §E3.1, §E3.3; VIVO-1B05, VIVO-1B12, VIVO-1B20 |
| O-13 | Asistentes = `max(0, participantes − moderadores)` | §E3.1; VIVO-1B05 |
| O-10 | El adaptador nunca entrega `abierta: true` con `createTime: null` (503); el handler no lo trata | §E3.1 |
| `createTime` | El moderador lo toma de `abrirSala`; el asistente, de `estadoDeLaSala`; la entrada lleva el de la sala | §E3.1; VIVO-1B11, VIVO-1B12 |
| Inventarios de 01b | "Se toca" pasa a 30: suman `config/envivo.ts` (exporta el cupo por omisión) y `backend/test/envivo-01a-r1.ataque.test.ts` (C-20, ATQ-VIVO-30 prohíbe todo `import` en `core/envivo/`); C-1 a C-4 con sus líneas vigentes; las pruebas de 01a que leen el código, revisadas | §E3.2 |
| Notas para 01d | D-1, D-2, O-06, O-14, O-19 y la regla de O-17 | §E3.4 |
| Verificación de la Enmienda 3 (G-01 a G-04) | G-01: C-20 salta los `*.test.ts`; G-02: el `meetingID` lo genera `adapters/db`; G-03: los C-n los aplica el tester (ronda 0: C-1, C-3, C-4 y C-20; ronda 0 bis: C-2); G-04: lo que anota la comprobación 2, y los dos estados límite con su destino (01f) | §E3.1, §E3.2 |

### §E3.1. La entrada al aula (D-3, O-01, O-10, O-13 y `createTime`)
- **`core/envivo/entrada.ts`** (manda sobre la línea de "Cambios por capa"): `rolEnElAula(relacion)`, `nombreEnElAula(perfil)` y `decidirEntradaDeAsistente({ abiertaEn, estado, cupo, tipo })`, donde `estado` es el `EstadoDeLaSala` del puerto (`{ abierta, participantes, moderadores, createTime }`) y `tipo` es `"clase"` o `"sala"`. Devuelve `{ createTime }` para firmar, o lanza el `AppError` que corresponde. **No define `maxParticipantes`:** el cupo que recibe `abrirSala` es el de DH-04 (50), y el «+ 3» de los moderadores lo suma solo el adaptador (`MODERADORES_POR_ENCIMA_DEL_CUPO` en `adapters/live/bbb.ts`, VIVO-1A05). **(Enmienda 3; D-3.)**
- **La regla, en orden** (O-01 y O-13):
  1. `abiertaEn === null` (ningún moderador abrió la sesión): `409 CLASE_EN_VIVO_NO_INICIADA`, con el texto de la clase o de la sala.
  2. `estado.createTime === null` (el proveedor no conoce el aula: `notFound`; se cerró, venció sin que nadie entrara o la terminó el maestro): el mismo `409`.
  3. Asistentes = `max(0, estado.participantes − estado.moderadores)`. Si asistentes `>= cupo`: `409 SALA_LLENA`. Un `moderadores` mayor que `participantes` (lo que no debería pasar) cuenta como cero asistentes: deja entrar, no responde 503, porque los conteos del proveedor pueden ir un instante desfasados y negar la entrada por eso sería un error visible para el alumno.
  4. Si no: `{ createTime: estado.createTime }`.
  - **No exige `estado.abierta`** (`running`): en BigBlueButton, según su documentación (sin verificar contra el proveedor), `running` es `true` solo cuando ya entró alguien. Exigirlo daría un `409` falso entre el `create` del maestro y el momento en que él entra al aula. Así, "abierta para el alumno" significa: un moderador la abrió y el aula existe en el proveedor.
  - **Por qué no es una decisión nueva:** DH-06 (a), aprobada, dice «el alumno entra cuando ya está abierta» y «abren el aula solo [los moderadores]». La regla dice qué es "abierta" en términos de la API; la persona ve lo mismo que se aprobó (entra después de que el maestro inicia; antes, el `409` con «Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.»). La comprobación 2 lo confirma con el proveedor real: el programador anota en `comprobaciones.md`, sin URL, el `running` y el `participantCount` antes y después de que el humano entre a la sala de prueba; **(G-04)** si `getMeetingInfo` trae `createTime` con la sala creada y vacía; y qué responde justo después de que el humano termina la reunión (`SUCCESS` con `createTime` o `notFound`) y por cuánto tiempo.
  - **Dos estados límite, aceptados como conducta del proveedor (verificación del manager, punto 2):**
    1. Justo después de que el maestro termina la reunión, mientras el proveedor todavía la reporta (`SUCCESS` con `createTime`), un alumno que pulsa «Entrar» recibe un enlace a un aula terminada y ve la página de BigBlueButton («la reunión terminó»), no nuestro `409`.
    2. Si el maestro pulsó «Iniciar» y no entró, o todos salieron, el proveedor cierra el aula vacía a los pocos minutos (en BigBlueButton, por omisión, 5 minutos sin que entre nadie y 1 minuto después de que sale el último). Desde entonces el alumno ve «Tu maestro todavía no inicia esta clase en vivo…» aunque `abierta_en` esté puesto, hasta que el maestro vuelva a pulsar «Iniciar».
    - **Destino:** los mide la comprobación 2 (G-04). Con esos datos, la **enmienda de arranque de 01f** decide si la página «Clases en vivo» del maestro lleva una nota («Si el aula se quedó vacía unos minutos, se cierra sola: vuelve a pulsar «Iniciar».»), con su texto para el humano. No van a la comprobación humana (§E1.9), que no los provoca.
- **O-10:** el adaptador de 01a nunca entrega `abierta: true` con `createTime: null` (responde 503). El handler no trata ese caso, y `decidirEntradaDeAsistente` solo mira `createTime` para saber si el aula existe.
- **`createTime`:** el moderador firma con el `createTime` que devuelve `abrirSala`; el asistente, con el de `estadoDeLaSala` (paso 4). Nunca se firma sin `createTime`.
- **El cupo en el handler:** `construirApp` recibe opcionalmente `envivo: { proveedor, cupoPorSala }` (las pruebas pasan el doble y el cupo); sin él, arma `crearProveedorDeAula(opcionesDeEnVivo(env))` y `cupoPorSala: opciones?.cupoPorSala ?? CUPO_POR_SALA_POR_OMISION`, la constante que `config/envivo.ts` exporta (hoy es interna). Sin cuenta, el proveedor responde 503 antes de que el cupo importe.
- **Pruebas (manda sobre el texto de "Pruebas requeridas"):**
  - **VIVO-1B05** `rolEnElAula`, `nombreEnElAula` («Administración») y `decidirEntradaDeAsistente`: (a) `abiertaEn` nulo ⇒ 409 no iniciada (también con el aula existente); (b) `createTime` nulo ⇒ 409 no iniciada; (c) aula creada sin nadie dentro (`abierta: false`, `createTime` puesto, 0 y 0) ⇒ entra con ese `createTime`; (d) 51 participantes con 1 moderador y cupo 50 ⇒ 409 llena; (e) 50 participantes con 1 moderador ⇒ entra; (f) 2 participantes con 5 moderadores ⇒ entra (cero asistentes); (g) el texto de la sala en (a) y (b) cuando `tipo` es `"sala"`.
  - **VIVO-1B11** Entrada de un maestro: el doble recibe `abrirSala` con el `meetingId` de la fila y **`cupo` 50** (el «+ 3» es del adaptador: VIVO-1A05); `abierta_en` queda puesto; `200 { url }` con rol moderador, su nombre y **el `createTime` que devolvió `abrirSala`**; `Cache-Control: no-store`. El admin, moderador «Administración».
  - **VIVO-1B12** Entrada de un alumno: sesión sin `abierta_en` ⇒ 409 sin llamar al proveedor; con `abierta_en` y el aula desconocida para el doble ⇒ 409; **con el doble en modo «creada, sin nadie dentro»** después de que el maestro la abrió ⇒ 200 asistente; llena ⇒ 409 `SALA_LLENA`; con lugar ⇒ 200 asistente con **el `createTime` de `estadoDeLaSala`**; nunca llama a `abrirSala`.
  - **VIVO-1B20 (nuevo)** El doble en modo «creada, sin nadie dentro»: `abrirSala` deja el aula con `abierta: false`, 0 y 0 y un `createTime`; una segunda `abrirSala` devuelve el mismo `createTime`; `estadoDeLaSala` lo informa. En el modo por omisión, la conducta de 01a no cambia (VIVO-1A12 y los tres ATQ-VIVO-07 de `bbb-01a-r1.ataque.test.ts:440-516` siguen verdes).

### §E3.2. Inventarios de 01b contra `fff958a`
**"Se toca" de 01b: 30 archivos** (antes 28):
1. `backend/prisma/schema.prisma` · 2. la migración (PARADA, SQL de §E2.1) · 3. `shared/src/envivo.ts` · 4. `shared/src/index.ts` · 5–6. `core/envivo/sesiones.ts` y su prueba · 7–8. `core/envivo/entrada.ts` y su prueba · 9–10. `core/eventos/envivo.ts` y su prueba · 11. `adapters/db/sesiones-en-vivo.ts` (**G-02:** genera el `meetingID` de cada sesión al insertarla, con `randomBytes(16).toString("base64url")` de `node:crypto`, 128 bits, S-05; nunca en `core/`, que no importa `node:crypto` y lo vigila C-20; en 01c, `adapters/db/salas.ts` hace lo mismo para las salas) · 12. `adapters/db/index.ts` · 13. `adapters/queue/colas.ts` · 14. `handlers/envivo/sesiones.ts` · 15. `app.ts` · 16. **`config/envivo.ts`** (solo exporta `CUPO_POR_SALA_POR_OMISION`; nuevo en la lista) · 17. `backend/test/ayudas-envivo.ts` · 18. `backend/test/proveedor-de-aula-en-memoria.ts` (el modo «creada, sin nadie dentro», con el de hoy por omisión) · 19–22. las cuatro pruebas de integración (`migracion-envivo-01`, `envivo-sesiones`, `envivo-sesiones-autorizacion`, `envivo-entrada`) · 23–26. C-1 a C-4 · 27. **`backend/test/envivo-01a-r1.ataque.test.ts`** (C-20; nuevo) · 28. `clases-archivadas-matriz.integracion.test.ts` (lista cerrada) · 29. `handlers/README.md` · 30. `adapters/README.md`.
- **No entran** (y siguen en "No se toca"): `core/envivo/proveedor.ts`, `adapters/live/bbb.ts`, `adapters/live/index.ts`, `scripts/comprobar-bbb.ts`, `test/setup.ts` y las otras diez `*.ataque` de 01a. 01b no cambia el puerto, el adaptador ni las variables.

**Quién aplica los C-n (G-03; vale para C-1 a C-20 y para toda `*.ataque` de "Se toca" de cualquier subentrega):** **los aplica el tester, nunca el programador** (`AGENTS.md`, "Reglas del equipo": el programador nunca modifica una `*.ataque`), con el mecanismo de FORO-01:
- **Ronda 0**, antes de que el programador empiece: el tester repite los grep de la subentrega y aplica los C-n de **texto fijo**. En 01b: **C-1** (las seis entradas de rutas y el título: no dependen del código nuevo), **C-3** (el modelo `sesionEnVivo`, que fija el nombre de Prisma de §E1.5), **C-4** (`"sesionEnVivoId"`, que fija el prefijo de `shared/src/envivo.ts`) y **C-20** (texto literal de arriba).
- **Ronda 0 bis**, después del primer resumen del programador: aplica los que dependen de una cifra que sale del código nuevo. En 01b: **C-2** (el `<n>` de `instantaneaUnica: true` en `adapters/db/sesiones-en-vivo.ts`, que declara el programador, y la cifra del título). Y hace la comprobación de arranque de §D-R0: lo rojo es exactamente la lista cerrada.
- Las `*.ataque` de "Se toca" (en 01b, los puntos 23 a 27: C-1 a C-4 y C-20) cuentan en los 30 archivos, pero son del tester: el programador no las abre para escribir. La lista cerrada de pruebas **normales** (`clases-archivadas-matriz.integracion.test.ts`) sí la cambia el programador.
- Revisé la clasificación: ninguno de C-1, C-3, C-4 ni C-20 depende de una cifra del código nuevo; solo C-2.

**C-1 a C-4, con sus anclas vigentes en `fff958a` (sin cambio desde la base de la Enmienda 1):** C-1 `backend/test/sesiones-y-cadena.ataque.test.ts:595` (el `it("bajo /api solo existen…` y su lista); C-2 `backend/test/lecturas-fx-r1.ataque.test.ts:805` (la lista de `instantaneaUnica`; el título, en `:758`); C-3 `backend/test/lecturas-fx-r2.ataque.test.ts:976` (el título) y su lista de modelos en `:988`; C-4 `frontend/src/lib/errores-ch3-r2.ataque.test.ts:231` (`INVENTARIO`, con `"sesionEnVivoId"`, N-23). E6 (`bloqueo-usuario.integracion.test.ts:696`) **no cambia** en 01b.

**C-20 (nuevo), `backend/test/envivo-01a-r1.ataque.test.ts:42-51`** (ATQ-VIVO-30 de la ronda 1 de 01a). Hoy prohíbe **todo** `import` en `core/envivo/` (`/\bimport\b|require\(|process\.env|fetch\(/u`), porque en 01a esa carpeta solo tenía el puerto. 01b suma `sesiones.ts` y `entrada.ts`, que importan `AppError` de `core/errores.ts` y `contarCaracteresVisibles` de `@campus/shared`, como el resto de `core/`. Cambio literal: el título no cambia; dentro del `for`, la línea `expect(codigo, ruta).not.toMatch(/\bimport\b|require\(|process\.env|fetch\(/u)` se reemplaza por:
```ts
      if (ruta.endsWith(".test.ts")) continue // las pruebas de core/envivo/ importan vitest; la regla vigila el código de producción
      // ENVIVO-01b, C-20 (§E3.2): core/envivo/ suma la lógica de 01b, que importa AppError de
      // core/errores.ts y la cuenta de caracteres visibles de @campus/shared, como el resto de core/.
      // La regla protege lo mismo: nada de adapters/, de librerías de infraestructura, de process.env
      // ni de fetch; solo importa de core/ (rutas relativas que no salen de core/) y de @campus/shared.
      expect(codigo, ruta).not.toMatch(/require\(|process\.env|fetch\(|import\(|\bimport\s+["']/u)
      const origenes = [...codigo.matchAll(/\bfrom\s+["']([^"']+)["']/gu)].map((m) => m[1] ?? "")
      const fuera = origenes.filter(
        (origen) =>
          origen !== "@campus/shared" &&
          !(/^\.\.?\//u.test(origen) && !/^\.\.\/\.\.\//u.test(origen) && !/adapters\//u.test(origen)),
      )
      expect(fuera, ruta).toEqual([])
```
**(Corrección de la verificación; G-01:** la primera línea del bloque salta los `*.test.ts`, que `fuentesTs()` (líneas 16-22) incluye: `core/envivo/sesiones.test.ts` y `entrada.test.ts` importan `vitest`. El texto anclado es el de `fff958a`: variable `ruta`, sangría de seis espacios dentro del `for`; el bloque reemplaza solo la línea `expect(codigo, ruta).not.toMatch(…)`, después de `const codigo = …`.**)** Lo comprueba el tester con una mutación: un `import { x } from "../../adapters/db/index.js"` o `from "minio"` en un archivo **de producción** (no `*.test.ts`) de `core/envivo/` debe ponerla en rojo.

**Lista cerrada de pruebas normales (grep sobre `fff958a`, con el filtro de §E1.4):** `rg -n "sesiones-en-vivo|sesionEnVivoId|CLASE_POR_COMENZAR|maxParticipantes|decidirEntradaDeAsistente" backend frontend shared --glob "*.test.*"` → 0. Queda solo `clases-archivadas-matriz.integracion.test.ts` (`TABLA`, como §"Subentregas"). `bbb.test.ts:620-709` (VIVO-1A12) y `bbb-01a-r1.ataque.test.ts:440-516` (ATQ-VIVO-07) usan el doble en su modo por omisión: no cambian.

**Las pruebas que leen el código (repaso con las de 01a):**
- `backend/test/envivo-01a-r1.ataque.test.ts` (ATQ-VIVO-30): recorre `backend/src` entero. Fija: `fast-xml-parser` solo en `adapters/live/bbb.ts` (01b no lo importa); `core/envivo/` sin importaciones (**C-20**); ni el script ni `adapters/live/*` ni `config/envivo.ts` leen `process.env` (**restricción**: el cambio de `config/envivo.ts` es solo exportar una constante); el script con `console.error` y `console.log` (no se toca); ningún `package.json` nombra el servidor anterior; ESLint. ATQ-VIVO-31: `BBB_*` no llegan a las pruebas (01b no agrega variables).
- `backend/test/envivo-01a-r2.ataque.test.ts` (ATQ-VIVO-70/71): lee `test/setup.ts`, `backend/.env.example` y `README.md` por ruta; fija las cinco variables que borra `setup.ts`. 01b no agrega variables ni toca esos archivos: vigilada.
- `backend/test/envivo-sin-livekit.test.ts` (VIVO-1A13): recorre `backend/src` y `frontend/src`. **Restricción:** ningún archivo nuevo nombra el servidor de video anterior, tampoco en un comentario.
- Las `*.ataque` de `src/adapters/live/`, `src/scripts/` y `src/config/` (siete) prueban funciones por su interfaz, no leen código: vigiladas (01b no las toca).
- Las 47 de §E1.6: sin cambio para 01b salvo C-1 a C-4 y la lista cerrada; restricciones de §D-R0 y §E1.7 (comentarios, `FOR KEY SHARE`, `bloquearClase`, cola, `.addHook(`, etc.).

**Vigiladas en 01b** (si una se pone roja, PARADA): las de §"Subentregas" 01b, más las once `*.ataque` de 01a, `envivo-sin-livekit.test.ts`, `bbb.test.ts`, `config/envivo.test.ts` y `scripts/comprobar-bbb.test.ts`.

### §E3.3. El doble: modo «creada, sin nadie dentro» (O-01)
`backend/test/proveedor-de-aula-en-memoria.ts` suma la propiedad `modoDeApertura: "con-alguien-dentro" | "sin-nadie-dentro"`, `"con-alguien-dentro"` por omisión (la conducta de 01a, que fijan VIVO-1A12 y ATQ-VIVO-07). En `"sin-nadie-dentro"`, `abrirSala` crea el aula con `abierta: false`, 0 participantes, 0 moderadores y un `createTime`, y una segunda `abrirSala` sobre un aula con `createTime` devuelve ese mismo `createTime` (como el `duplicateWarning` del proveedor). Las pruebas pasan a `abierta: true` con participantes cuando lo necesitan, editando `salas`. Lo cubre VIVO-1B20.

### §E3.4. Notas para la enmienda de arranque de 01d (no son de esta enmienda)
D-1 (VIVO-1A09 se queda sobre la función interna o pasa a `grabacionesPublicadas`, que reutiliza la misma lectura del XML); D-2 (el doble suma grabaciones configurables); O-06 (tope de tamaño del cuerpo de la respuesta, por ejemplo 1 MiB con 503, y `body.cancel()` en los no-OK); O-14 (`createTimeDe` exige un valor mayor que 0); O-19 (quitar `firmasEnviadas` del adaptador de la API si el script es el único que la usa); O-17 (si la comprobación 3 da `Content-Type` «(sin dato legible)» con `206`/`200` y tamaño, se anota «tipo no reconocido» y esa enmienda decide: sumar el tipo o pedirlo al proveedor).

## §E2. Enmienda 2 (2026-11-17)

Atiende la verificación de la Enmienda 1 (`revision.md`, "Verificación de la Enmienda 1 — ENVIVO-01 (2026-11-17)", E-01 a E-06, y lo que el manager dejó para el texto al humano). Copia previa: 1156 líneas, SHA-256 `4ca5ed24…` (`aprobacion.md`). **§E2 manda sobre §E1 y sobre el resto del plan donde choquen.** Ningún id de prueba cambia; se suman VIVO-1A16, VIVO-1B19 y VIVO-1D15. Todas las búsquedas de esta enmienda excluyeron `**/.env` y `**/.env.*` (§E1.4).

| Punto | Qué se decidió | Dónde |
|---|---|---|
| E-01 | Opción (i): columna `termina_en` (`inicio + duracion_minutos`), escrita por `core/` y atada por un `CHECK`; `sesiones-en-vivo.ts` sigue sin SQL propio y **E6 no cambia en 01b**. «Próximas» de 01c usa la misma columna. El SQL completo y final de la migración vive solo en §E2.1 | §E2.1, §E2.2 |
| E-02 | `GRABACION_LISTA` ante una lápida: antes de copiar, termina; después de copiar, encola `BORRAR_OBJETOS` con la clave en la misma transacción que la encuentra `borrada` | §E2.3, VIVO-1D05 |
| E-03 | Toda lista y la URL exigen `estado = 'lista'`; `DELETE` y `reintentar` sobre una lápida responden `404 GRABACION_NO_ENCONTRADA`; vincular solo copia referencias de grabaciones `lista` | §E2.3, VIVO-1D15 |
| E-04 | "Para que lo sepas" sobre la lápida, en el texto al humano | §E1.3 (nota de §E2.4) |
| E-05 | §E1.2 suma ESSENTIALS y ARCHITECTURE de 01a y la ampliación de ESSENTIALS "Autorización" en 01c | §E1.2 |
| E-06 | Los datos previos de la comprobación humana (los prepara el humano con la interfaz, en su entorno local) y el subcomando `borrar` de `envivo:comprobar`, que borra del proveedor la grabación de la comprobación 2 (lo corre el programador justo después de la comprobación 3) | §E2.5, §E1.9 |
| Texto al humano | DH-18 en llano; DH-17 con unos 25 minutos más 3; los 7 minutos en la sala de prueba antes de 01d | §E1.1, §E1.3 |

### §E2.1. El SQL previsto completo y final de la migración de 01b (E-01)
**Este es el único SQL vigente: manda sobre §D-2 y §E1.5.** Es lo que el programador entrega en la PARADA (lo genera con `prisma migrate dev --create-only` y le suma lo marcado «A mano»; si su SQL generado difiere en algo que no sea el orden de las sentencias o los nombres que pone Prisma, lo dice al entregarlo).

```sql
-- ENVIVO-01b: clases en vivo, salas del administrador, grabaciones y clases vinculadas.

-- Estado de una grabación. 'borrada' es la lápida: la fila queda sin video ni referencias para
-- que el sondeo no la vuelva a registrar.
CREATE TYPE "estado_grabacion" AS ENUM ('pendiente', 'lista', 'fallida', 'borrada');

-- Sesiones en vivo: de una clase (clase_id) o salas del administrador (clase_id NULL).
CREATE TABLE "sesiones_en_vivo" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "clase_id" UUID,
  "creado_por" UUID NOT NULL,
  "titulo" TEXT NOT NULL,
  "inicio" TIMESTAMPTZ(3) NOT NULL,
  "duracion_minutos" INTEGER NOT NULL,
  "termina_en" TIMESTAMPTZ(3) NOT NULL,
  "meeting_id" TEXT NOT NULL,
  "abierta_en" TIMESTAMPTZ(3),
  "trabajo_id" TEXT,
  "version" INTEGER NOT NULL DEFAULT 0,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "actualizado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "sesiones_en_vivo_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "sesiones_en_vivo_meeting_id_key" ON "sesiones_en_vivo"("meeting_id");
CREATE INDEX "sesiones_en_vivo_clase_id_inicio_id_idx" ON "sesiones_en_vivo"("clase_id", "inicio" DESC, "id" DESC);
CREATE INDEX "sesiones_en_vivo_clase_id_termina_en_idx" ON "sesiones_en_vivo"("clase_id", "termina_en");
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_creado_por_fkey"
  FOREIGN KEY ("creado_por") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_duracion"
  CHECK ("duracion_minutos" BETWEEN 15 AND 300);
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_termina_en"
  CHECK ("termina_en" = "inicio" + make_interval(mins => "duracion_minutos"));
CREATE INDEX "sesiones_en_vivo_salas_idx" ON "sesiones_en_vivo"("inicio" DESC, "id" DESC)
  WHERE "clase_id" IS NULL;
CREATE INDEX "sesiones_en_vivo_salas_termina_en_idx" ON "sesiones_en_vivo"("termina_en")
  WHERE "clase_id" IS NULL;
CREATE INDEX "sesiones_en_vivo_abiertas_idx" ON "sesiones_en_vivo"("abierta_en")
  WHERE "abierta_en" IS NOT NULL;

-- Invitados de una sala del administrador: una clase completa o una persona.
CREATE TABLE "invitaciones_de_sala" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "sesion_id" UUID NOT NULL,
  "clase_id" UUID,
  "usuario_id" UUID,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "invitaciones_de_sala_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "invitaciones_de_sala_sesion_id_idx" ON "invitaciones_de_sala"("sesion_id");
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_sesion_id_fkey"
  FOREIGN KEY ("sesion_id") REFERENCES "sesiones_en_vivo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_usuario_id_fkey"
  FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_un_destino"
  CHECK (num_nonnulls("clase_id", "usuario_id") = 1);
CREATE UNIQUE INDEX "invitaciones_de_sala_clase_unica" ON "invitaciones_de_sala"("sesion_id", "clase_id")
  WHERE "clase_id" IS NOT NULL;
CREATE UNIQUE INDEX "invitaciones_de_sala_usuario_unico" ON "invitaciones_de_sala"("sesion_id", "usuario_id")
  WHERE "usuario_id" IS NOT NULL;
CREATE INDEX "invitaciones_de_sala_clase_idx" ON "invitaciones_de_sala"("clase_id") WHERE "clase_id" IS NOT NULL;
CREATE INDEX "invitaciones_de_sala_usuario_idx" ON "invitaciones_de_sala"("usuario_id") WHERE "usuario_id" IS NOT NULL;

-- Grabaciones: el archivo, una fila por recordID del proveedor.
CREATE TABLE "grabaciones" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "record_id" TEXT NOT NULL,
  "sesion_id" UUID,
  "titulo" TEXT NOT NULL,
  "grabada_en" TIMESTAMPTZ(3) NOT NULL,
  "duracion_segundos" INTEGER,
  "tamano" BIGINT,
  "clave_objeto" TEXT NOT NULL,
  "estado" "estado_grabacion" NOT NULL DEFAULT 'pendiente',
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "actualizado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "grabaciones_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "grabaciones_record_id_key" ON "grabaciones"("record_id");
CREATE UNIQUE INDEX "grabaciones_clave_objeto_key" ON "grabaciones"("clave_objeto");
CREATE INDEX "grabaciones_grabada_en_id_idx" ON "grabaciones"("grabada_en" DESC, "id" DESC);
CREATE INDEX "grabaciones_sesion_id_idx" ON "grabaciones"("sesion_id");
ALTER TABLE "grabaciones" ADD CONSTRAINT "grabaciones_sesion_id_fkey"
  FOREIGN KEY ("sesion_id") REFERENCES "sesiones_en_vivo"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "grabaciones" ADD CONSTRAINT "grabaciones_lista_con_tamano"
  CHECK ("estado" <> 'lista' OR "tamano" IS NOT NULL);
CREATE INDEX "grabaciones_listas_uso_idx" ON "grabaciones"("grabada_en") INCLUDE ("tamano")
  WHERE "estado" = 'lista';

-- Qué clases muestran cada grabación (por referencia). grabada_en se repite para ordenar con
-- índice; no cambia nunca.
CREATE TABLE "grabaciones_de_clase" (
  "clase_id" UUID NOT NULL,
  "grabacion_id" UUID NOT NULL,
  "grabada_en" TIMESTAMPTZ(3) NOT NULL,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "grabaciones_de_clase_pkey" PRIMARY KEY ("clase_id", "grabacion_id")
);
CREATE INDEX "grabaciones_de_clase_clase_id_grabada_en_idx" ON "grabaciones_de_clase"("clase_id", "grabada_en" DESC, "grabacion_id" DESC);
CREATE INDEX "grabaciones_de_clase_grabacion_id_idx" ON "grabaciones_de_clase"("grabacion_id");
ALTER TABLE "grabaciones_de_clase" ADD CONSTRAINT "grabaciones_de_clase_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "grabaciones_de_clase" ADD CONSTRAINT "grabaciones_de_clase_grabacion_id_fkey"
  FOREIGN KEY ("grabacion_id") REFERENCES "grabaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Clases vinculadas: clase_id recibe de origen_id. Un solo origen por clase (la llave primaria).
CREATE TABLE "clases_vinculadas" (
  "clase_id" UUID NOT NULL,
  "origen_id" UUID NOT NULL,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "clases_vinculadas_pkey" PRIMARY KEY ("clase_id")
);
CREATE INDEX "clases_vinculadas_origen_id_idx" ON "clases_vinculadas"("origen_id");
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_origen_id_fkey"
  FOREIGN KEY ("origen_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_distintas" CHECK ("clase_id" <> "origen_id");
```
- **Compatible hacia atrás:** solo agrega (un tipo, cinco tablas, índices y `CHECK`); no cambia ninguna tabla existente.
- **Prisma** (N-24): `SesionEnVivo` con `terminaEn DateTime @map("termina_en") @db.Timestamptz(3)`; los demás modelos, como §E1.5. Los `CHECK`, los índices parciales y el índice con `INCLUDE` van comentados en `schema.prisma` como escritos a mano.
- **VIVO-1B01 suma (E-01):** un `INSERT` con `termina_en` distinto de `inicio + duracion` falla por el `CHECK`; los índices `sesiones_en_vivo_clase_id_termina_en_idx` y `sesiones_en_vivo_salas_termina_en_idx` existen.

### §E2.2. `termina_en` en el código (E-01)
- **Por qué (i) y no `$queryRaw`:** la lista y «Próximas» comparan la hora de fin con "ahora", que es un dato de una columna contra una constante: Prisma lo expresa sin SQL propio, con índice, y el `CHECK` impide que `termina_en` se desincronice. Con (ii), `sesiones-en-vivo.ts` entraría a E6 y sumaría SQL a un archivo de escrituras.
- **Quién la escribe:** `core/envivo/sesiones.ts` suma `terminaEn(inicio, duracionMinutos)`; el adaptador la escribe al programar y, al editar el inicio o la duración, la recalcula **en la misma transacción** (con el bloqueo de la clase de §D-4). Si cambia solo la duración, el trabajo `CLASE_POR_COMENZAR` no se toca (depende del inicio); si cambia el inicio, se cancela y se recrea (regla 8), como ya decía §D-4.
- **Las consultas:**
  - Próximas de una clase (ruta 1, `momento=proximas`): `WHERE clase_id = ? AND termina_en >= ahora`, orden `(inicio ASC, id ASC)`; índice `(clase_id, termina_en)` para el filtro y el orden se hace sobre la página (una clase tiene pocas próximas; la página es de 1 a 100).
  - Pasadas (`momento=pasadas`): `WHERE clase_id = ? AND termina_en < ahora`, orden `(inicio DESC, id DESC)`; índice `(clase_id, inicio DESC, id DESC)`, con el filtro sobre las filas que recorre.
  - Salas del admin: lo mismo con los dos índices parciales `WHERE clase_id IS NULL`.
  - «Próximas» de 01c (`proximas.ts`, con su `$queryRaw` ya en E6): `termina_en >= ahora AND inicio <= ahora + 7 días`, sobre `(clase_id, termina_en)` para las clases y `sesiones_en_vivo_salas_termina_en_idx` para las salas. Reemplaza la ventana de N-21 de §E1.8 (`inicio >= ahora − 300 min` deja de hacer falta).
- **VIVO-1B19 (nuevo):** editar solo la duración recalcula `termina_en` y no toca el trabajo; editar el inicio recalcula `termina_en` y recrea el trabajo; una sesión en curso (empezó hace 10 minutos, dura 60) sale en próximas, y una que terminó hace un minuto, en pasadas.
- **E6, C-n y conteos:** **no cambian.** 01b sigue en 28 archivos y sin SQL etiquetado; `proximas.ts` ya estaba en E6 en 01c.

### §E2.3. Grabaciones: la lápida en el worker y en las rutas (E-02 y E-03)
**(Decisión del humano, 2026-11-24: con el plan B de §E6.8 c), las rutas y la copia de referencias admitirán también `pendiente` como provisional; lo fija la enmienda de arranque de 01d. La lápida no cambia.)**
- **`GRABACION_LISTA` (E-02), estados y pasos:**
  1. Lee la grabación sin bloqueo. Si no existe o está `lista` o `borrada`: termina sin copiar.
  2. Copia el video (PB-1).
  3. En la transacción (orden de N-08: clase, después grabación `FOR NO KEY UPDATE`): si la encuentra `pendiente`, la marca `lista` y sigue como §D-4. Si la encuentra `borrada` (el admin la borró mientras se copiaba): **encola `BORRAR_OBJETOS` con su `clave_objeto` en esa misma transacción** y termina sin crear referencias. Así el objeto que subió se borra aunque el borrado del admin haya corrido antes de que terminara la subida, y con los reintentos de `BORRAR_OBJETOS`, no del trabajo de la copia.
  4. Si la fila ya no existe (no debería: el borrado deja lápida), encola lo mismo con la clave que leyó en el paso 1.
- **VIVO-1D05 queda:** (a) la grabación pasa a `borrada` antes de que el worker la lea ⇒ no copia nada; (b) pasa a `borrada` mientras se copia ⇒ termina sin referencias y queda un trabajo `BORRAR_OBJETOS` con su clave; (c) repetir el trabajo después de (b) no hace nada.
- **Las rutas y las listas (E-03):** la lista de una clase (ruta 13), la URL (ruta 14), la lista del admin (15) y el uso (16) exigen `estado = 'lista'` además de la referencia; el `INSERT … SELECT` de vincular (`copiarReferenciasDeOrigen`) solo copia referencias de grabaciones `lista`. `DELETE` (17) y `reintentar` (18) sobre una lápida o sobre un id que no existe responden `404 GRABACION_NO_ENCONTRADA` («Esa grabación ya no existe.»), sin escribir ni encolar.
- **VIVO-1D15 (nuevo):** una referencia que apunta a una lápida (armada a mano en la prueba, como la dejaría una carrera entre vincular y borrar) no aparece en la lista de la clase y su URL responde `404` sin firmar; `DELETE` y `reintentar` sobre una lápida responden `404` y no encolan nada; la lista del admin y el uso no la cuentan.

### §E2.4. Texto al humano (E-04, E-05 y lo que pidió el manager)
- **E-04**, se agrega al final de §E1.3 (ii), después de DH-11: «**Para que lo sepas:** cuando el administrador borra una grabación, el video desaparece de nuestro almacén y del proveedor, y nadie la vuelve a ver; en la base queda un registro mínimo que ninguna pantalla muestra (el identificador que le dio el proveedor, el título y la fecha), para que el sistema no la vuelva a traer del proveedor.»
- **E-05:** §E1.2 queda corregido (abajo, en su lugar).
- **DH-18, en llano** (§E1.3 iii): «Sin la cuenta del proveedor, la plataforma arranca igual y las clases en vivo dicen "no disponible". Así se puede salir a producción sin clases en vivo mientras el cliente no apruebe el gasto; DEPLOY pide las dos variables en su lista.»
- **DH-17** (§E1.3 iii): «Las dos comprobaciones (los 7 puntos de FORO-01 y los 7 de ENVIVO) en la misma sesión: unos 25 minutos, más unos 3 cuando el proveedor termine de procesar la grabación. Antes, unos 5 minutos para preparar los datos (§E1.9).»
- **Los 7 minutos** (§E1.1, punto 2): antes de la parte de grabaciones (01d) entras unos 7 minutos a una sala de prueba desde tu navegador; el enlace te lo da el script en tu terminal.

### §E2.5. Comprobación humana: datos previos y la grabación de prueba en el proveedor (E-06)
- **La grabación de la comprobación 2:** el script de 01a suma el subcomando **`borrar <recordID>`** (llama a `deleteRecordings` desde `adapters/live/bbb.ts`, con una función interna del adaptador; el puerto no cambia). No imprime ninguna URL: solo «borrada: sí/no». **Lo corre el programador justo después de terminar la comprobación 3**, con el `recordID` que anotó en `comprobaciones.md`. Así el plan gratuito (100 MB) queda libre para las dos grabaciones de la comprobación humana (la del punto 1 y la de la sala del punto 6), que se copian y se borran del proveedor solas (DH-11). Si `borrar` falla, el humano la borra desde el panel del proveedor. **VIVO-1A16 (nuevo):** con el `fetch` falso, `borrar` firma `deleteRecordings` con el `recordID`, no imprime URL ni `checksum` (centinelas de §E1.7) e informa el `returncode`. 01a no cambia de conteo (mismos archivos).
- **Los datos previos de §E1.9** los prepara **el humano, con la interfaz, en su entorno local** (`campus_dev`; nunca `prod`), unos 5 minutos, antes de empezar y fuera de los 10 minutos. Ningún agente toca `campus_dev` ni sus cuentas. Con la cuenta del admin:
  1. un maestro M y un alumno A (cuentas de prueba, `@pruebas.local`);
  2. la **clase 1**, con M de maestro y A inscrito (puntos 1, 2 y 6);
  3. la **clase 2**, con M y A, y una clase en vivo programada para mañana (punto 3; la programa M en «Clases en vivo»);
  4. la **clase 3**, con M, sin alumnos, para vincular en el punto 7.
- El punto 7 de §E1.9 vincula **la clase 3 a la clase 1** (la 3 recibe).

## §E1. Enmienda 1 (2026-11-17)

Atiende la revisión del manager (`revision.md`, "Revisión del plan — ENVIVO-01 (2026-11-17)", CAMBIOS REQUERIDOS): N-01 a N-06 (bloquean) y N-07 a N-32. Copia previa del plan: 906 líneas, SHA-256 `35a4f3c6…` (`aprobacion.md`). **§E1 manda sobre el resto del plan donde choquen.** Lo reemplazado no se borra: queda como historial, marcado «(Enmienda 1; N-xx)» con remisión a §E1. Ningún id de prueba ya dado cambia, salvo VIVO-1A10, que sale con N-32. Lo que se presenta al humano es **§E1.1 a §E1.3**.

| Hallazgo | Qué cambia | Dónde |
|---|---|---|
| N-01 | El inventario (1) se rehace con lectura síncrona y asíncrona, como lista con nombre. E6 (`bloqueo-usuario.integracion.test.ts:696`) entra a la lista cerrada de 01c (`proximas.ts`) y de 01d (`grabaciones.ts`); 01b y 01e quedan **sin** SQL propio (prohibido por regla) | §E1.6, §E1.7 |
| N-02 | La comprobación 1 va justo después del commit de 01a y **antes de 01b**; la 2 y la 3, en paralelo con 01b y 01c, antes de 01d | §E1.8 (§D-1), "Pasos" |
| N-03 | `crear` lo corre **solo el humano**, con enlace de moderador; los demás subcomandos no imprimen ninguna URL; VIVO-1A14 lo afirma | §E1.8 (§D-1), VIVO-1A14 |
| N-04 | La regla de los archivos de entorno, literal, en §D-R0; VIVO-1A13 lee solo por ruta explícita. El arquitecto la aplicó en esta enmienda | §E1.4 |
| N-05 | PB-1 (a) con redirecciones (`redirect: "manual"` y cada salto validado) y memoria acotada (`partSize` fijo, contador de bytes, una copia a la vez, espera por inactividad); casos en VIVO-1D04; la comprobación 3 registra la redirección | §E1.3 (PB-1), §E1.8 (§D-6), VIVO-1D04 |
| N-06 | Lápida: `estado_grabacion` suma `'borrada'`; borrar una grabación (admin o borrado de clase) conserva la fila sin referencias ni objeto y encola el borrado en el proveedor. **Cambia el SQL de §D-2** (el tipo y un índice parcial). Decisión técnica, sin DH | §E1.5 |
| N-07 | Las pruebas que prohíben palabras en los comentarios, a §D-R0, con sus archivos | §E1.7 |
| N-08 | Un solo orden de bloqueo: clase y después grabación; `GRABACION_LISTA` toma la grabación `FOR NO KEY UPDATE` después de la clase; caso de concurrencia | §E1.8 (§D-4), VIVO-1D13 |
| N-09 | Si el `UPDATE` de `abierta_en` no afecta una fila, `404 SESION_NO_ENCONTRADA` sin firmar | §E1.8 (§D-4), VIVO-1B14 |
| N-10 | Borrar una sala ya abierta responde `409 SESION_YA_INICIADA` | §E1.8, VIVO-1C05 |
| N-11 | Una vinculada archivada recibe las referencias de grabaciones nuevas, no las copias de recursos | §E1.8 (§D-4), VIVO-1D03, VIVO-1E06 |
| N-12 | Los dobles del conteo del frontend que 01e rompe: dos normales a la lista cerrada y tres `*.ataque` con C-17 a C-19 | §E1.7 (01e) |
| N-13 | El puerto de 01a solo declara lo que 01a implementa; 01d suma `abrirVideo` y `borrarGrabacion`, con `proveedor.ts` en su lista | §E1.8, §E1.7 |
| N-14 | `BBB_URL=` y `BBB_SECRET=` vacías cuentan como ausentes; VIVO-1A01 lo afirma | VIVO-1A01 |
| N-15 | `backend/test/setup.ts` borra `BBB_URL` y `BBB_SECRET` antes de la suite; entra a 01a | §E1.7 (01a), VIVO-1A15 |
| N-16 | La comprobación humana, rehecha para el entorno local; el teléfono con datos móviles va a la prueba piloto de DEPLOY | §E1.9 |
| N-17 | Al cerrar 01a, también la suite completa del frontend | §E1.7 |
| N-18 | `npm run envivo:comprobar` en "Comandos" de `AGENTS.md` y en `README.md` | §E1.10 |
| N-19 | «Uso» con un índice parcial `(grabada_en) INCLUDE (tamano) WHERE estado = 'lista'`; cambia el SQL | §E1.5 |
| N-20 | El cupo se compara con `participantCount − moderatorCount` | §E1.3 (DH-04) |
| N-21 | «Próximas»: ventana en UTC, de `ahora − 300 min` (con el fin programado ≥ ahora) a `ahora + 7 días` | §E1.8 |
| N-22 | Se adopta `createTime` en `join`: un enlace reenviado deja de servir cuando el aula se vuelve a crear | §E1.8 (puerto), R-05 |
| N-23 | El parámetro de ruta y su esquema pasan a `:sesionEnVivoId` / `sesionEnVivoIdSchema` (el prefijo literal, `"sesionEnVivoId: …"`); la afirmación del grep se corrige | §E1.8, C-1, C-4 |
| N-24 | Modelos de Prisma fijados: `SesionEnVivo`, `InvitacionDeSala`, `Grabacion`, `GrabacionDeClase`, `ClaseVinculada` | §E1.5 |
| N-25 | Conteos corregidos: 01b 28, 01c 29, 01d ~32 (su enmienda de arranque decide si se parte), 01e ~31 | §E1.7 |
| N-26 | Riesgo nuevo R-16 (grabaciones de lo borrado antes de registrarse quedan en el proveedor) | §E1.11 |
| N-27 | DH-15 dice que `fast-xml-parser` 5.11.2 ya llega con `minio`; versión `^5` y límites de entidades | §E1.3 (DH-15) |
| N-28 | El `README.md` le dice al humano cómo retirar el contenedor huérfano (`--remove-orphans`) | §E1.10 |
| N-29 | Frase de `SESION_MODIFICADA` con sus caminos; textos de sala «esta sala»; el control de «Vincular» lo elige la enmienda de 01i (no `NativeSelect`) | §E1.8 |
| N-30 | DH-08 nombra la frase de PRD §6 y su cambio al cierre | §E1.3 (DH-08), §E1.10 |
| N-31 | Documentos: ESSENTIALS "Tablas" sin `clases_en_vivo`; ARCHITECTURE §11 la fila del bucket; ESSENTIALS "Archivos" la credencial; PRD §6 las vistas | §E1.10 |
| N-32 | `verificarAvisoDeGrabacion` sale de 01a y va entero a DEPLOY con su ruta (sale `adapters/live/aviso.ts` y VIVO-1A10) | §E1.3 (DH-14), §E1.7 |

### §E1.1. Para la aprobación del humano (resumen)
1. **Nueve subentregas, un commit cada una, y un solo PR a `main` al cerrar 01i:**
   - **01a** retira LiveKit, configura `BBB_*`, crea el adaptador de BigBlueButton con su doble y el script de comprobaciones (~23 archivos, más 8 documentos que transcribe el orquestador);
   - **01b** la migración (PARADA con su SQL) y las clases en vivo de una clase: programar, editar, cancelar, entrar (~28);
   - **01c** las salas del administrador y «Próximas clases en vivo» (~29);
   - **01d** las grabaciones: copia, sondeo, lista, reproducción y gestión del admin (~32; espera PB-1 y las comprobaciones; su enmienda de arranque decide si se parte en dos);
   - **01e** clases vinculadas, borrado de una clase con grabaciones y recursos compartidos (~31; espera PB-2);
   - **01f a 01i** las pantallas (~26 a 28 cada una).
2. **Antes de 01b**, el programador comprueba la versión de BigBlueButton y la firma con la cuenta de prueba (segundos, sin navegador). **Antes de la parte de grabaciones (01d)**, tú entras unos 7 minutos a una sala de prueba desde tu navegador (el enlace te lo da el script en tu terminal), para que haya una grabación, y se comprueba que el video MP4 se obtenga por la API. Después, el programador la borra del proveedor. **(Enmienda 2; E-06.)**
3. **Lo que apruebas por escrito** (carril sensible): §E1.2.
4. **Tus decisiones:** dos que bloquean (PB-1 y PB-2), doce que decides o confirmas, y seis técnicas ya tomadas que puedes cambiar (§E1.3).

### §E1.2. Lo que el humano aprueba por escrito (carril sensible)
1. **La migración de 01b, como PARADA:** el programador te muestra el SQL y espera tu confirmación escrita antes de aplicarla. Es aditiva: cinco tablas nuevas, un tipo, restricciones e índices (§D-2 con §E1.5).
2. **`middleware/` en 01c:** un paso nuevo de la cadena de autorización, `requireInvitacion`, para las rutas de las salas (`:salaId`), y la guarda de rutas que lo exige.
3. **`infra/` en 01a:** sale el servicio `livekit` de `infra/docker-compose.yml` y el bloque `LIVEKIT_*` de `infra/.env.example`.
4. **Borrar dos archivos en 01a:** `infra/livekit/livekit.dev.yaml` y `frontend/src/services/liveService.ts`.
5. **La dependencia `fast-xml-parser`** en `backend/` (DH-15), si la confirmas.
6. **Los cambios a `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE-ESSENTIALS.md`, `docs/ARCHITECTURE.md` y `.claude/agents/tester.md`** de 01a (sin LiveKit; `envivo:comprobar` en "Comandos"), con el texto de "Documentos a actualizar" y §E1.10. Los transcribe el orquestador con tu autorización. **(Enmienda 2; E-05: suman ESSENTIALS y ARCHITECTURE.)**
6b. **(Enmienda 2; E-05.)** **(Enmienda 4: el texto vigente es el de §E4.5, que precisa el id de una sesión de clase y las reglas de la guarda, también la de un parámetro con otro nombre o un comodín bajo `/salas/` (H-01).)** **ESSENTIALS "Autorización" se amplía en 01c**: el paso 6 de la cadena suma una tercera variante, `requireInvitacion` (las salas del administrador). Lo transcribe el orquestador con tu autorización en el commit de 01c, con este texto: «`requireInvitacion` (ENVIVO-01c): en las rutas con `:salaId`, deja pasar al admin si la ruta lo nombra y a quien esté invitado directamente o por una clase activa donde esté inscrito o sea maestro; sala inexistente o ajena, el mismo `403 SIN_ACCESO_A_LA_SALA`.».
7. **Si eliges PB-1 (a):** la excepción escrita a la regla 6 de `AGENTS.md`, con sus límites.

### §E1.3. Decisiones para el humano, en tres grupos
**(Enmienda 1; reemplaza para la presentación a "Preguntas bloqueantes" y "Decisiones para el humano" de abajo, que quedan como historial.)**

#### (i) Bloquean su subentrega

**PB-1 · Cómo llega el video de una grabación a nuestro almacén. Bloquea 01d.** *(Enmienda 1; N-05.)*
- **Qué se decide.** Ya decidiste que las grabaciones se copian a nuestro almacenamiento. Pero una regla del proyecto dice que los archivos nunca pasan por nuestro servidor: solo se firman enlaces para que el navegador suba o baje directo al almacén. El almacén (R2 o MinIO) solo sabe copiar desde otro almacén igual, no desde una página web, y BigBlueButton no deja sus videos en un almacén nuestro. Así que alguien tiene que "pasar" el video, y hay que elegir quién.
- **(a) Recomendada: el worker lo pasa en flujo, con límites estrictos.** El proceso de fondo (nunca la API ni una petición de alguien) baja el MP4 del proveedor y lo sube al almacén al mismo tiempo, por pedazos. Límites:
  - solo de una dirección del mismo servidor que `BBB_URL`; si el proveedor redirige a otro lado, cada salto se vuelve a revisar y, si sale de ese servidor, se cancela (como máximo 2 saltos);
  - memoria fija: pedazos de 16 MiB, uno a la vez en memoria; nada se escribe en disco;
  - un contador corta la copia si pasa de `GRABACION_TAMANO_MAXIMO_MB` (4096 por omisión) o del tamaño que el proveedor anunció;
  - una copia a la vez; si no llegan datos en 2 minutos, se corta; una hora como máximo por intento y tres reintentos.
  - **Qué cuesta:** una excepción escrita a la regla 6 ("salvo la copia de grabaciones del proveedor, en el worker, en flujo y con estos límites"), que se anota en `AGENTS.md`, ESSENTIALS y ARCHITECTURE; y tráfico por el servidor del worker (unos 0.5 GB por hora de clase, de bajada y de subida), que DEPLOY dimensiona. Funciona con cualquier proveedor que dé el MP4 por una dirección web. No hace falta una credencial nueva del almacén.
- **(b) Que el proveedor deje los videos directo en nuestro almacén.** No rompe la regla. Pero no sabemos si Aulas en Vivo lo ofrece (hay que preguntarle), una llave de escritura nuestra quedaría en manos del proveedor, y al cambiar de proveedor o pasar a un servidor propio habría que volver a (a). Con (b), 01d espera su respuesta.
- **(c) No copiar: usar el reproductor web del proveedor.** Contradice tu decisión del 2026-11-11: las grabaciones quedarían en el proveedor, con enlaces que se pueden compartir fuera de la plataforma, y morirían con la cuenta. Solo es la salida si la comprobación 3 falla.
- **Si el MP4 no se obtiene por la API (comprobación 3):** PARADA; decides entre otro proveedor o (c).
- Lo que no depende de PB-1: las listas, el sondeo y la gestión del admin; solo cambia el paso "copiar el video".

**PB-2 · Los recursos de aprendizaje de una clase vinculada. Bloquea 01e.** *(Sin cambio de opciones; redacción más llana.)*
- **Qué se decide.** La clase asíncrona recibe los recursos de aprendizaje de su clase de origen (decisión del dueño). Hay que decidir cómo le llegan, de quién son los comentarios y qué pasa si se corrige o se borra uno en la de origen.
- **(a) Recomendada: copia al publicar, sin sincronizar.** Cuando el administrador publica un recurso de aprendizaje en la clase de origen, aparece al mismo tiempo una copia en cada vinculada, con sus adjuntos, y sus alumnos reciben el aviso de recurso nuevo (cuando exista NOTIFICACIONES). Cada clase tiene sus propios comentarios. Borrar o archivar la clase de origen no le quita nada a la vinculada. **Lo que cuesta:** solo llegan los recursos **nuevos** (al vincular no se copian los que ya había: la vinculada suele nacer de "Duplicar clase", que ya los copió); y **si el administrador corrige o borra un recurso en la de origen, tiene que corregir o borrar también la copia**. Una vinculada archivada no recibe copias.
- **(b) Una sola publicación visible en las dos clases.** Lo que se corrige se ve en las dos, pero obliga a separar los comentarios por clase y a decidir qué pasa al borrar la clase de origen (hoy se llevaría el recurso). Es el cambio más grande.
- **(c) Copias que se mantienen iguales.** Como (a), más copiar cada corrección. El doble de trabajo y más casos raros.
- **(d) Fuera de ENVIVO.** Un encargo propio después; mientras, el administrador publica el recurso en las dos clases. 01e queda en unos 22 archivos.

#### (ii) Las decides o confirmas tú

*Decide:*
- **DH-02 · La grabación.** Se decide si el maestro controla la grabación. **(a) Recomendada: automática, sin control**: toda clase se graba completa, como pidió el cliente; se graba también lo que el maestro quisiera omitir; RF-41 se reescribe al cierre. (b) Automática, y el maestro puede pausar: si olvida reanudar, se pierde parte. (c) La inicia y la detiene el maestro, como dice hoy RF-41: contradice al cliente.
- **DH-05 · Las salas del administrador.** Se decide quién entra. **(a) Recomendada: usuarios de la plataforma, por clase completa y por persona**: al crear la sala, el admin elige clases (entran sus alumnos y maestros mientras la clase esté activa) y personas una por una; él modera; las grabaciones de una sala solo las ve él. Sirve para juntas de maestros y conferencias para varios grupos. (b) Solo clases. (c) Solo personas. (d) También personas externas con un enlace: contradice la regla de que nadie escribe su nombre al entrar (RN-12) y abre una puerta sin cuenta; si el colegio lo necesita (por ejemplo, padres), es un encargo propio.
- **DH-07 · Clase archivada.** **(a) Recomendada, la regla de hoy para archivadas**: no se programa ni se entra; el maestro y el admin ven sus clases en vivo y sus grabaciones; **el alumno no** (como hoy, que de una archivada solo ve sus calificaciones); una clase vinculada conserva lo que recibió. (b) El alumno sigue viendo las grabaciones de sus clases archivadas: suma una vista y una regla.
- **DH-10 · Las grabaciones al borrar definitivamente una clase.** **(a) Recomendada: se borran las que solo esa clase muestra; se conservan las que también muestra otra clase**, y el diálogo de borrar dice las dos cifras. (b) Nunca se borran con la clase: quedan "sin clase" en la lista del admin hasta que él las borre (más prudente, pero acumula videos que nadie ve).
- **DH-11 · La copia que queda en el proveedor.** **(Decisión del humano, 2026-11-24: la reemplaza la decisión b) de §E6.8: la copia del proveedor se conserva 30 días después de copiar y verificar el MP4, y luego el worker la borra; si nuestra copia falla, no se borra nada.)** **(a) Recomendada: después de copiar el video y comprobar su tamaño en nuestro almacén, se borra del proveedor.** Tu regla "nada se borra automáticamente" se refiere a **nuestra** copia, que nunca se borra sola. Sin esto, el espacio del proveedor se llena (el plan gratuito tiene 100 MB). Confírmalo. (b) Se conserva en el proveedor y se borra a mano en su panel.
- **Para que lo sepas** *(Enmienda 2; E-04)*: cuando el administrador borra una grabación, el video desaparece de nuestro almacén y del proveedor, y nadie la vuelve a ver; en la base queda un registro mínimo que ninguna pantalla muestra (el identificador que le dio el proveedor, el título y la fecha), para que el sistema no la vuelva a traer del proveedor.
- **DH-12 · Vínculos entre clases.** **(a) Recomendada:** solo el admin los crea y los quita, cuando quiera; una clase recibe de **un** solo origen; sin cadenas; las dos activas al vincular; al vincular, recibe también las grabaciones que ya existían; quitar el vínculo conserva lo recibido. (b) Solo lo nuevo desde el vínculo. (c) Solo al crear o duplicar la clase.
- **DH-15 · Una dependencia para leer las respuestas de BigBlueButton (XML).** **(a) Recomendada: `fast-xml-parser`** (`^5`), solo en el adaptador, con los límites de entidades configurados. **Ya está en el proyecto**: la trae `minio` (versión 5.11.2, `package-lock.json`), así que declararla no trae código nuevo; aun así, `AGENTS.md` pide tu confirmación por ser dependencia directa. (b) Un lector propio, sin dependencia y con más riesgo de errores (las direcciones de las grabaciones traen entidades como `&amp;`).

*Confirma la recomendada (preguntas 19 y 20 del PRD):*
- **DH-01 · El aula se abre en una pestaña nueva** (a). Nuestra página queda abierta; si el navegador bloquea la pestaña, el aula se abre en la misma. Alternativas: misma pestaña (b), embebida (c, no se recomienda: cámara y micrófono suelen fallar en el celular).
- **DH-03 · Los alumnos entran con el micrófono apagado y solo el maestro ve sus cámaras** (a); el maestro les da la palabra desde el aula. Alternativas: modo webinar estricto (b) o abierto (c).
- **DH-04 · Cupo de 50 alumnos o invitados por sala** (a) (`ENVIVO_CUPO_POR_SALA`); **los maestros y el admin no cuentan** (se resta a los moderadores) y siempre entran. Con la sala llena, el alumno lee «La clase en vivo está llena. Avisa a tu maestro.». Alternativa: sin cupo nuestro (b).
- **DH-06 · Programan los maestros de la clase y el admin; el admin entra como «Administración»** (a). Abren el aula solo ellos; el alumno entra cuando ya está abierta; una clase en vivo que ya se dio no se edita ni se cancela. Alternativas: el admin no entra a clases (b); autoría por sesión (c).
- **DH-08 · Las grabaciones, como tercer bloque de «Recursos»** (a). PRD §6 dice hoy «La lista de grabaciones sigue donde ya está ("Grabaciones" del estudiante)»; al cierre dirá que la lista vive en «Recursos» › «Grabaciones», en los tres roles. Alternativa: en la página "Clases en vivo" (b).

#### (iii) Decisiones técnicas tomadas (puedes cambiarlas)
- **DH-09 (a):** la dirección para ver una grabación dura 5 minutos y el reproductor pide otra sola cuando vence. *Razón: no cambia la regla de 5 minutos de ESSENTIALS.*
- **DH-13 (a):** «Próximas clases en vivo» en los inicios; el calendario va al hito 3. *Razón: sin avisos, es como se entera el alumno; el calendario ya está en el hito 3 del PRD.*
- **DH-14 (a):** el aviso de "grabación lista" (su ruta pública **y** la verificación de su firma) va entero a DEPLOY. *Razón: necesita una dirección pública y un lector de formularios que hoy prohíbe una prueba; hasta entonces el sondeo cada 10 minutos lo cubre (N-32).*
- **DH-16 (a):** un solo PR al cerrar 01i. *Razón: `main` nunca tiene medio ENVIVO.*
- **DH-17 (a):** las dos comprobaciones (los 7 puntos de FORO-01 y los 7 de ENVIVO, §E1.9) en la misma sesión, en dos listas: unos 25 minutos, más unos 3 cuando el proveedor termine de procesar la grabación; antes, unos 5 minutos para preparar los datos. *Razón: la regla es por encargo; la de ENVIVO se rehízo para el entorno local (N-16).* **(Enmienda 2.)**
- **DH-18 (a):** sin la cuenta del proveedor, la plataforma arranca igual y las clases en vivo dicen "no disponible". *Razón: permite salir a producción sin clases en vivo mientras el cliente no apruebe el gasto; DEPLOY pide las dos variables (`BBB_URL` y `BBB_SECRET`) en su lista.* **(Enmienda 2.)**

### §E1.4. Archivos de entorno (N-04): regla que se suma a §D-R0, literal
> **Archivos de entorno (incidente del plan, 2026-11-17).**
> - Ningún agente lee, busca ni lista el contenido de `**/.env` ni de `**/.env.*`, salvo `**/.env.example`.
> - Toda búsqueda (Grep, `rg`, `git grep`) sobre la raíz, `infra/`, `backend/`, `frontend/` o `shared/` lleva `--glob '!**/.env' --glob '!**/.env.*'` (o el filtro `glob` equivalente de la herramienta). Nunca usa `--hidden`, `--no-ignore`, `-u`, `-uu`, `grep -r` ni `find … -exec`.
> - Un `.env.example` se lee por su ruta explícita.
> - Ninguna prueba ni script nuevo recorre `infra/` ni la raíz con `readdir`: lee cada archivo por su ruta explícita.
> - Si una salida muestra por accidente una línea de un `.env`, el agente no la copia a ningún archivo ni mensaje, se detiene y lo reporta al orquestador, que avisa al humano.
- **VIVO-1A13** lee solo por ruta explícita `infra/docker-compose.yml`, `infra/.env.example` y `eslint.config.mjs`, y recorre únicamente `backend/src` y `frontend/src`. Afirma además que `infra/livekit/livekit.dev.yaml` no existe (por su ruta, sin listar la carpeta).
- El arquitecto aplicó la regla en esta enmienda: todas sus búsquedas excluyeron `**/.env*`.

### §E1.5. N-06, N-19 y N-24: la lápida de una grabación borrada y el SQL de §D-2
**(Enmienda 2; E-01, E-02 y E-03: el SQL completo y vigente está en §E2.1; lo que hace el worker con una lápida y lo que exigen las rutas, en §E2.3. La frase «`GRABACION_LISTA` termina sin hacer nada si la encuentra `borrada`» vale solo antes de copiar.)**
**Decisión (técnica, sin DH; antes de la PARADA de la migración):** una grabación borrada **no** se elimina de la tabla: queda como **lápida**.
- `estado_grabacion` suma `'borrada'`. Borrarla (ruta 17, o el borrado definitivo de una clase con DH-10 a) hace, en una transacción: `UPDATE grabaciones SET estado = 'borrada', tamano = NULL` (con Prisma), `grabacionDeClase.deleteMany` de sus referencias, `BORRAR_OBJETOS` con su `clave_objeto` y `BORRAR_GRABACION_DEL_PROVEEDOR` con su `record_id`. Conserva `record_id`, `titulo` y `grabada_en`.
- El sondeo registra con `skipDuplicates` por `record_id`: una lápida **impide** que la grabación vuelva a registrarse y copiarse. `GRABACION_LISTA` termina sin hacer nada si la encuentra `borrada`.
- Las listas (de la clase, del admin y «Uso») excluyen `'borrada'`. Nada se muestra de una lápida.
- Se borra también del proveedor (aunque nunca se haya copiado: `fallida` o `pendiente`), así el sondeo deja de verla.
- Consecuencia para los inventarios: **no hay** `grabacion.delete`/`deleteMany` en `backend/src`; el borrado que se suma a `lecturas-fx-r2` (C-11) es `grabacionDeClase` (§E1.7).
- Prueba nueva: **VIVO-1D14** borrar una grabación (lista, `fallida` y `pendiente`) y volver a sondear con el proveedor que todavía la tiene: no se crea fila ni trabajo; la lápida no aparece en ninguna lista; se encoló el borrado en el proveedor.

**Cambios al SQL previsto de §D-2:**
```sql
CREATE TYPE "estado_grabacion" AS ENUM ('pendiente', 'lista', 'fallida', 'borrada');
-- (el CHECK "grabaciones_lista_con_tamano" no cambia: una lápida no tiene tamaño)
-- A mano (N-19): «Uso» suma tamaños solo de las listas, con un recorrido del índice.
CREATE INDEX "grabaciones_listas_uso_idx" ON "grabaciones"("grabada_en") INCLUDE ("tamano")
  WHERE "estado" = 'lista';
```
**Modelos de Prisma (N-24):** `SesionEnVivo` (`@@map("sesiones_en_vivo")`, accesor `sesionEnVivo`), `InvitacionDeSala` (`invitaciones_de_sala`, `invitacionDeSala`), `Grabacion` (`grabaciones`, `grabacion`), `GrabacionDeClase` (`grabaciones_de_clase`, `grabacionDeClase`), `ClaseVinculada` (`clases_vinculadas`, `claseVinculada`); enum `EstadoGrabacion` (`@@map("estado_grabacion")`). C-3, C-7, C-11 y C-16 usan esos accesores.

### §E1.6. N-01: el inventario (1) rehecho (las pruebas que leen el código)
**Comandos** (sobre el árbol de `d03368b`, igual a `21de3c3` en los paquetes; con el filtro de §E1.4):
- Backend: `rg -l --glob '!**/.env' --glob '!**/.env.*' 'readFileSync|readdirSync|readFile\(|readdir\(|fs/promises|import\.meta\.glob|\?raw|new ESLint\(|spawn\(' backend` → 49 archivos; sin `test/global-setup.ts` y `src/adapters/notifier/registro.ts` (no son pruebas): **47 pruebas**.
- Frontend: `rg -l … 'readFileSync|readdirSync|readFile\(|readdir\(|fs/promises|node:fs|from "fs"|import\.meta\.glob|\?raw|spawn\(' frontend/src` → **48 pruebas** (las mismas de §E12.2 del plan de FORO-01).

**Backend, las 47, por grupo** (qué leen, qué fijan, en qué subentrega entran):
| Pruebas | Qué leen | Qué fijan | ENVIVO |
|---|---|---|---|
| `bloqueo-usuario.integracion` **E6** (`:696`) | `readdir`/`readFile` de `src/adapters/db/*.ts` | **lista cerrada** de 19 archivos con `$queryRaw`/`$executeRaw` en código | **Lista cerrada en 01c (`proximas.ts`) y 01d (`grabaciones.ts`)**; 01b, 01c (`salas.ts`) y 01e (`vinculos.ts`) **sin** SQL etiquetado (prohibido; Prisma). `borrado-de-clase.ts` y `publicaciones.ts` ya están en la lista |
| `bloqueo-usuario.integracion` **E7** (`:738`) | `src/` entero | `bloqueo-usuario` solo desde `adapters/db` | Restricción |
| `lecturas-fx-r1.ataque` (`:758`) | `src/` entero | `instantaneaUnica: true` por archivo (lista cerrada); nadie fuera de `adapters/db` nombra `enTransaccion` ni los niveles | **C-2, C-6, C-10, C-15** |
| `lecturas-fx-r2.ataque` (`:918`, `:976`) | `src/` entero | los llamadores de `listarPublicaciones`; los modelos que se borran (lista cerrada); ningún `DELETE FROM`/`TRUNCATE`, comentarios incluidos | **C-3, C-7, C-11, C-16**; restricción |
| `temas-01a-r1.ataque` (`:954`), `hilo-01c-r1.ataque` (`:703`), `entregas-01b-r1.ataque` (`:1003`) | `src/` entero o `entregas.ts` | `FOR KEY SHARE` solo en `entregas.ts` y `referencias.ts`; `bloquearClase` solo en `bloqueo-clase.ts`; reglas de `handlers/tareas/` | Restricción |
| `temas-01a-r3.ataque` (`:405`), `arquitectura-cuentas-r1.ataque` | `src/` entero y los `package.json` | `Unsafe` solo en `cliente.ts`; Prisma, `pg-boss`, `resend` y `notifier` en su lugar; archivos nuevos de `workers/` y `core/eventos/` sin `console.` ni `estadoPago`; dependencias prohibidas | Restricción (`fast-xml-parser` no es prohibida) |
| `muro-c-r1.ataque` (`:633`, `:1127`), `muro-c-r2.ataque` (`:320`) | `src/` entero y `frontend/src` | quién nombra las colas de avisos; ninguna copia de la regla de visibles ni de `normalizarTextoLargo` | Restricción |
| `tareas-01b-r1.ataque` (`:788`) | `src/` entero | nadie escribe en `notificaciones` | Restricción |
| `tareas-01a-r1.ataque` (`:726`), `instantanea-01b-r1.ataque` (`:526`), `alumnos-b-r1.ataque` (`:1151`), `dudas.integracion` (`:741`), `core/entregas/entregas.test.ts` (`:331`) | archivos de tareas, inscripciones, dudas y entregas | reglas de esos archivos | No los toca ENVIVO |
| `calificaciones-estatico` (CAL-1A18, `:36` a `:87`), `calificaciones-lecturas-estatico` (CAL-1B08, `:42` a `:110`), `exportacion-calificaciones-estatico` (CAL2-A08, `:40` a `:131`), `calificaciones-estatico-01a-r1.ataque` (CAL-T-20, CAL-T-21), `calificaciones-estatico-01b-r1.ataque` | `app.ts`, `adapters/db/index.ts`, `entregas.ts`, `tareas.ts`, `calificaciones.ts`, `adapters/queue/colas.ts` y otros por ruta | **palabras prohibidas en los comentarios** (N-07); `adapters/db` no importa `adapters/queue`; SQL de calificaciones | **Restricción en 01b a 01e** (§E1.7) |
| `foros-estatico` (FORO-1A51 a 1A53, `:116` a `:252`) | `handlers/foros.ts`, `app.ts`, `adapters/db/{foros,actividades,tareas,entregas,publicaciones,index}.ts` | el texto exacto `app.register(forosHandler, { prefix: "/api", almacen: almacenDeLaApp })` después de `calificacionesHandler`; palabras prohibidas en comentarios de esos archivos | Restricción: los registros nuevos de `app.ts` van después y no tocan esa línea; 01e (`publicaciones.ts`) y todo cambio en `index.ts` sin esas palabras en comentarios |
| `esquemas-exportacion`, `calificaciones-estatico` (`:76`), `calificaciones-lecturas-estatico` (`:90`), `foros-estatico` (`:226`), `entregas-01b-r1.ataque` (`:1035`) | `shared/src/{calificaciones,entregas,foros}.ts` | sus esquemas son `z.strictObject` | No los toca ENVIVO (`shared/src/clases.ts` de 01e no está entre ellos) |
| `guarda-clase-r1.ataque` (`:89`), `guarda-clase-r2.ataque` (`:177`) | ESLint con `eslint.config.mjs` | reglas de `addHook` y de rutas | Vigiladas en 01a (cambia la lista de librerías) |
| `higiene-de-pruebas.integracion` | `test/` y `src/` | `NOWAIT`; un `$transaction`; `addHook`, métodos bloqueados, `setErrorHandler`; la fábrica de Fastify | Restricción |
| Las 9 de migraciones (`calificaciones-migracion`, `clases-archivadas-migracion`, `migracion-clases-03a`, `-03b`, `migracion-clases03a-r1.ataque`, `migracion-01a-r1.ataque`, `migracion-foro-01`, `migracion-maestros-de-clase`, `sexto-paso-02a-r1.ataque`) | `prisma/migrations/*/migration.sql` hasta la suya | sus migraciones | Vigiladas en 01b: aplican solo hasta la suya; la nueva va después |
| `api-real.ataque`, `arranque-r1.ataque` y los 7 `logs-*.ataque` (`spawn` de `src/server.ts` o de un script) | arrancan la API real con `process.env` | logs y arranque | Vigiladas; por N-15, `test/setup.ts` borra `BBB_*` antes, así no heredan la cuenta |
| `notifier-registro`, `worker-03c-r1.ataque`, `worker-r1.ataque` | `backend/tmp/correos/` | correos escritos | No los toca ENVIVO |

**Frontend, las 48:** la tabla de §E12.2 y §E13.2 del plan de FORO-01, con la misma clasificación. Para ENVIVO entran: `styles/clases-r1.ataque` (V-06, **C-n en 01f a 01i**); `lib/errores-ch3-r2.ataque` (**C-4, C-8, C-12**: prefijos de `shared/src/envivo.ts`); `lib/estatico-ch3-r2.ataque` (**restricción**: ningún formulario nuevo usa `if (<m>.isError) <m>.reset()`); `lib/estado-por-id-estatico-ch6` (CH6-A30 (a), la vista "Clases en vivo" con `key={claseId}`); `lib/guardas-de-doble-clic-estatico` y `lib/guardas-ch4-r1.ataque`; `components/layout/estatico-r1.ataque`; `features/clases/estatico-02c-r1.ataque`, `errores-ch3-r1.ataque`, `estatico-r1.ataque`, `errores-ch3`, `ver-mas-01e-r3.ataque`, `refactor-01c-r1.ataque`, `reloj-01e-r4.ataque` y `estatico-03c1-r1.ataque` (01f, 01g e 01i tocan `features/clases`); `styles/tokens` y `tokens-r1.ataque` (leen `docs/DESIGN.md`: §7.35 no toca la tabla de tokens); las demás, fuera. Cada enmienda de arranque de 01f a 01i trae esta lista con lo que cambia en cada una (revisión del manager, punto 6).

### §E1.7. Por subentrega: lo que cambia con la Enmienda 1
**Restricciones nuevas de §D-R0 (N-07), en 01b a 01e:** ningún comentario de un archivo nuevo o cambiado de `backend/src` nombra `COMENTARIO_CREADO`, `AVISO_FALLIDO`, `PUBLICACION_CREADA`, `MATERIAL_CREADO`, `colaDePublicacion`, `DELETE FROM`, `TRUNCATE`, `REPEATABLE READ`, `RepeatableRead`, `Serializable` ni `instantaneaUnica: true` (y fuera de `adapters/db`, tampoco `enTransaccion`, `instantaneaUnica` ni `isolationLevel`). Lo leen en crudo CAL-1A18 (`app.ts`, `adapters/db/index.ts`, `adapters/queue/colas.ts`), CAL-1B08 y CAL2-A08 (`adapters/db/index.ts`), FORO-1A53 (`app.ts`, `adapters/db/index.ts`, `adapters/db/publicaciones.ts`) y CAL-T-20 (`adapters/queue/colas.ts`, sin `DELETE FROM`, niveles ni `enTransaccion`/`instantaneaUnica`/`isolationLevel`). Además: ningún archivo de `adapters/db` importa `adapters/queue` (CAL-1A18 `:68`; las colas llegan como callbacks); `app.ts` conserva literal la línea de `forosHandler` (FORO-1A51).

**01a** (~23 + 8 documentos):
- Sale de "Se toca": `backend/src/adapters/live/aviso.ts` y `aviso.test.ts` (N-32). Entra `backend/test/setup.ts` (N-15: borra `BBB_URL` y `BBB_SECRET` antes de la suite, con su comentario). El puerto `core/envivo/proveedor.ts` declara solo `abrirSala`, `enlaceDeEntrada` y `estadoDeLaSala` (N-13); con N-22, `abrirSala` devuelve `{ createTime }`, `estadoDeLaSala` devuelve `{ abierta, participantes, moderadores, createTime | null }` y `enlaceDeEntrada` recibe `createTime`. `grabacionesPublicadas` pasa a 01d (lo usa el sondeo).
- Documentos de transición: suman `README.md` y `AGENTS.md` "Comandos" con `envivo:comprobar` (N-18; texto en §E1.10): 8 documentos.
- **Suites al cerrar 01a (N-17):** la del backend completa **y la del frontend completa** (borra `services/liveService.ts`).
- VIVO-1A10 **sale** (N-32). VIVO-1A01 suma: `BBB_URL=` y `BBB_SECRET=` vacías cuentan como ausentes y la API arranca (N-14). **VIVO-1A14 (N-03):** `crear` imprime un solo enlace, de **moderador**, y una línea que dice que es para el navegador del humano; `version`, `firma`, `grabaciones` y `video` no imprimen ninguna URL: con un centinela de host (`centinela-host.prueba`) y de consulta (`?centinela=1`) en las respuestas falsas, su salida no contiene ninguno de los dos; solo imprimen la forma de la ruta sin host ni consulta, «mismo host que `BBB_URL`: sí/no» y «redirección: no / sí, al mismo host / sí, a otro host». **VIVO-1A15 (N-15):** con `BBB_URL` y `BBB_SECRET` puestas en `process.env` antes de cargar `test/setup.ts`, después de cargarlo no existen.
- Lista cerrada: ninguna normal; C-n: ninguno (sin cambio).

**01b** (28; N-25: los dos README cuentan por separado) **(Enmienda 3: pasa a 30, con `config/envivo.ts` y C-20; la lista vigente está en §E3.2)**: sin SQL etiquetado en `adapters/db/sesiones-en-vivo.ts` (la marca `abierta_en` con `updateMany`; el bloqueo con `bloquearClase`). E6 **no cambia**. Con N-23, la ruta usa `:sesionEnVivoId` y C-1 dice `/api/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId` en sus tres entradas; C-4 suma `"sesionEnVivoId"` en lugar de `"sesionId"`. La afirmación del grep queda: «`rg -n "sesiones-en-vivo|sesionEnVivoId|CLASE_POR_COMENZAR" … --glob "*.test.*"` → 0 (`sesionId` sí aparece en `bloqueo-usuario.integracion` y `cuentas-03a-r1.ataque`, por las sesiones de `auth`: por eso el nombre nuevo)».

**01c** (29) **(Enmienda 4: 28; lista vigente en §E4.6)**: suman `backend/test/bloqueo-usuario.integracion.test.ts` (**lista cerrada E6**) y los tres README (`handlers/`, `adapters/`, `middleware/`). **E6, cambio literal:** la lista ordenada suma `"proximas.ts",` entre `"invitaciones.ts",` y `"publicaciones.ts",`; el título del `it` suma `proximas.ts` antes de «y gestion-de-usuarios.ts» con el resto de la enumeración igual; y el bloque de comentarios de arriba suma «// ENVIVO-01c (§D-4, «Próximas»): proximas.ts (una sola consulta con UNION ALL de las clases inscritas, las impartidas y las salas invitadas).». `adapters/db/salas.ts` sin SQL etiquetado (el sexto paso con un `findFirst` de Prisma y filtros `some`).

**01d** (~32): suman `core/envivo/proveedor.ts` (`grabacionesPublicadas`, `abrirVideo`, `borrarGrabacion`; N-13) y `bloqueo-usuario.integracion.test.ts` (**E6**: suma `"grabaciones.ts",` entre `"gestion-de-usuarios.ts",` y `"invitaciones.ts",`, con su comentario «// ENVIVO-01d (§D-4): grabaciones.ts (el FOR SHARE de la clase y el FOR NO KEY UPDATE de la grabación al quedar lista, y el INSERT … SELECT de sus referencias).» y el título). **C-11** pasa a sumar `"grabacionDeClase"` (no `"grabacion"`: §E1.5) con «// ENVIVO-01d, C-11 (§E1.5): borrar una grabación quita sus referencias con Prisma; la fila queda como lápida.». La enmienda de arranque de 01d recuenta y, si pasa de 33, propone partirla en 01d1 (puerto, adaptador, almacén, cola, sondeo y worker) y 01d2 (rutas y sus pruebas).

**01e** (~31): `adapters/db/vinculos.ts` sin SQL etiquetado: el `INSERT … SELECT` de las referencias al vincular vive en `adapters/db/grabaciones.ts` (`copiarReferenciasDeOrigen`), que ya está en E6 desde 01d. E6 **no cambia**. **N-12, lista cerrada y C-n (grep `rg -n --glob '!**/.env*' "archivos: \d+|calificaciones: \d+," frontend/src/features/clases`):**
- lista cerrada (normales): `features/clases/clases-admin-01c.test.tsx` `:82`, `:217`, `:504`, `:508` y `:1403-1409`; `features/clases/clases-admin-01c-rutas.test.tsx:111-118` (cada doble suma `grabacionesQueSeBorran: 0, grabacionesQueSeConservan: 0`);
- **C-17** `clases-admin-01c-r1.ataque.test.tsx:144-150`, **C-18** `clases-admin-01c-r2.ataque.test.tsx:140-146`, **C-19** `clases-admin-01c-r3.ataque.test.tsx:135-141` y `:459-465`: cada doble del conteo suma `grabacionesQueSeBorran: 0,` y `grabacionesQueSeConservan: 0,` después de `archivos: …,`, con «// ENVIVO-01e, C-n (DH-10): el conteo trae las dos cifras de grabaciones; esta clase no tiene ninguna.». La frase del diálogo no cambia hasta 01i. El repaso de arranque de 01e repite el grep por si algún doble más arma el conteo.

### §E1.8. Correcciones de diseño (N-02, N-03, N-05, N-08 a N-11, N-13, N-21, N-22, N-23, N-29)
- **§D-1 (N-02 y N-03):** la comprobación 1 (`version` y `firma`) la corre el programador **justo después del commit de 01a y antes de arrancar 01b**; si falla, PARADA antes de construir 01b. Las comprobaciones 2 y 3 corren en paralelo con 01b y 01c y terminan antes de 01d. **`crear` lo corre solo el humano, en su terminal** (`npm run envivo:comprobar -- crear`); el enlace que imprime es de **moderador**, para que pueda cerrar la sala y el proveedor la procese; ningún agente ve ese enlace. La sala de prueba dura **7 minutos o más** (sirve también para la comprobación humana, §E1.9). La comprobación 3 registra si el MP4 llega con redirección y a qué host (mismo u otro).
- **§D-6, "SSRF en la copia" y "La copia" (N-05):** `abrirVideo` hace `fetch` con `redirect: "manual"`; ante un `3xx`, valida el `Location` contra el host de `BBB_URL` (y `https`, salvo fuera de production) y sigue, con un máximo de 2 saltos; otro host o un tercer salto ⇒ error que pg-boss reintenta y, al final, `fallida`. `subirFlujo` usa un cliente de subida con `partSize` fijo de 16 MiB (memoria acotada a una parte) y un contador de bytes que aborta la subida (multipart abortado) al pasar de `GRABACION_TAMANO_MAXIMO_MB` o del `Content-Length` declarado. El consumidor de `GRABACION_LISTA` trabaja de a uno (`batchSize` 1 y una sola instancia del consumidor en el worker) y corta el flujo si no llegan datos en 120 s. **VIVO-1D04 suma:** una redirección a otro host (se corta sin seguirla), una redirección al mismo host (se sigue), un tercer salto, y una respuesta sin `Content-Length` (el contador corta en el máximo; la memoria no crece con el tamaño: el doble del cliente de subida registra partes de 16 MiB).
- **§D-4, `GRABACION_LISTA` (N-08 y N-11):** un solo orden de bloqueo en todo el encargo: **clase, después grabación**. El worker lee la grabación sin bloqueo para conocer la clase de su sesión, toma la clase `FOR SHARE`, toma la grabación `FOR NO KEY UPDATE` y vuelve a comprobar que siga `pendiente` (no `borrada`) y que su sesión siga en esa clase. El borrado definitivo ya toma la clase `FOR UPDATE` primero. Las referencias se crean para la clase y para **todas** sus vinculadas, también las archivadas (no escriben contenido y al restaurarla las tiene); las copias de recursos (PB-2 a), solo para vinculadas activas. **VIVO-1D13** (nuevo): `GRABACION_LISTA` y `borrarClaseDefinitivamente` a la vez sobre la misma clase, con `formadasDetrasDe` y `timeout` explícito: ninguno se interbloquea y el resultado es uno de los dos órdenes.
- **§D-4, "Entrar (moderador)" (N-09):** si el `updateMany` de `abierta_en` afecta 0 filas (la sesión se canceló mientras se abría el aula), responde `404 SESION_NO_ENCONTRADA` **sin firmar** la entrada. VIVO-1B14 suma ese caso (cancelar con `abrirSala` retenido en el doble).
- **Salas (N-10):** borrar una sala que ya se abrió responde `409 SESION_YA_INICIADA` («Esta sala ya se abrió: no se puede cambiar ni borrar.»), como cancelar una clase en vivo. VIVO-1C05 suma el caso.
- **Puerto (N-13 y N-22):** como en §E1.7, 01a. `createTime` viaja en `join`: un enlace reenviado deja de servir cuando el aula se cierra y se vuelve a crear (mitiga R-05).
- **«Próximas» (N-21)** **(Enmienda 2; E-01: reemplazado por `termina_en >= ahora AND inicio <= ahora + 7 días`, §E2.2)**: la ventana es en UTC: `inicio >= ahora − 300 min` y `inicio + duracion_minutos >= ahora` (las que están en curso) hasta `inicio <= ahora + 7 días`; el frontend agrupa por fecha local.
- **N-23:** el parámetro es `:sesionEnVivoId` en las rutas 3 a 5 y el esquema `sesionEnVivoIdSchema` (`"sesionEnVivoId: debe ser un identificador válido"`); en el texto del plan, donde dice `:sesionId` se lee `:sesionEnVivoId`.
- **N-29:** la frase de recuperación de `SESION_MODIFICADA` («Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.»; en una sala, «Otra persona cambió esta sala. Revisa los datos y vuelve a guardar.») tiene sus caminos: volver a guardar tras la recarga (pide con la versión nueva y el texto desaparece); cerrar y volver a abrir el formulario; salir y volver a la página. Todo texto de una sala dice «esta sala», no «esta clase en vivo». El formulario «Vincular» no usa `NativeSelect` con todas las clases: la enmienda de arranque de 01i elige un control paginado (como el selector de invitados de 01h).

### §E1.9. La comprobación humana nueva (N-16)
**(Enmienda 2; E-06: antes de empezar, los datos previos de §E2.5 (clases 1, 2 y 3, el maestro M y el alumno A), que prepara el humano con la interfaz en su entorno local; el punto 3 usa la clase 2 y el punto 7 vincula la clase 3 a la clase 1. La grabación de la comprobación 2 ya se borró del proveedor con `envivo:comprobar -- borrar`.)**
Se hace en local: API, worker y Vite en `127.0.0.1`, la cuenta de prueba (una sala a la vez). **Primera parte**, máximo 10 minutos, 7 puntos (después de los 7 de FORO-01, DH-17):
1. **Maestro (escritorio):** en una clase, «Clases en vivo» › «Iniciar ahora» abre una pestaña con el aula, con su nombre, como moderador. Habla y comparte pantalla; **deja la sala abierta al menos 7 minutos** mientras sigue con los puntos 2 a 4.
2. **Alumno (otro navegador o ventana privada):** desde «Próximas clases en vivo» de su inicio, «Entrar»: entra con su nombre, como asistente, con el micrófono apagado, y ve la pantalla del maestro.
3. **Alumno, antes:** en otra clase con una clase en vivo programada y no iniciada, «Entrar» dice «Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.» y no abre el aula.
4. **Vista de 360 px (herramientas del navegador, en el escritorio):** la página «Clases en vivo» y «Próximas clases en vivo» caben y se leen.
5. **Maestro:** cierra la sala (termina la reunión desde el aula).
6. **Admin (con el teclado):** en «En vivo» › «Salas», crea una sala invitando a la clase del alumno; «Iniciar» la abre; el alumno la ve en «Próximas» y entra; el admin la cierra. Al borrar una sala **no abierta** (crea otra para eso), el foco queda en un lugar visible.
7. **Admin:** en «En vivo» › «Clases vinculadas», vincula una segunda clase a la primera; en su «Recursos» › «Grabaciones» aparecerá lo de la segunda parte.

**Segunda parte**, cuando el proveedor termine de procesar (de minutos a una hora; el sondeo corre cada 10 minutos), unos 3 minutos, no cuenta en los 7 puntos: la grabación del punto 1 aparece en «Recursos» › «Grabaciones» de las dos clases; «Ver grabación» se reproduce y, adelantando después del minuto 6, sigue (la URL se renovó); a 360 px, el bloque y el reproductor caben.

**Pasa a la prueba piloto de DEPLOY (inv. §8):** la entrada desde un teléfono con datos móviles, 30 personas en una sala y la grabación completa en menos de una hora. En `dev` el teléfono no alcanza `127.0.0.1`, y abrir el entorno a la red cambiaría su postura de seguridad. **No verificado por decisión del humano, cubierto por pruebas automáticas:** cupo y sala llena, clase archivada, cursores y frases de recuperación, `VALIDACION` fuera de contrato, borrar una grabación (y la lápida), el borrado definitivo de una clase con grabaciones, recursos compartidos y el contraste.

### §E1.10. Documentos (N-18, N-28, N-30, N-31)
- **`AGENTS.md`, "Comandos"** (01a), después de `npm run reset:admin`: «`npm run envivo:comprobar -- <version|firma|crear|grabaciones|video>`   # comprobaciones con la cuenta de BigBlueButton (llama al proveedor con BBB_URL y BBB_SECRET de backend/.env; `crear` lo corre solo el humano e imprime un enlace de moderador para su navegador; nunca corre en las pruebas)».
- **`README.md`** (01a): la misma línea en su guía, y: «Si ya tenías el entorno levantado, el contenedor `livekit` queda huérfano: retíralo con `docker compose up -d --remove-orphans` desde `infra/` (no borra volúmenes). Ningún agente lo hace por ti.» (N-28).
- **Al cierre** (se suman a "Documentos a actualizar"): ESSENTIALS "Tablas" **quita** `clases_en_vivo` y suma las cinco (N-31); ARCHITECTURE §11, la fila del bucket: `grabaciones/{claseId}/` → `grabaciones/{grabacionId}.mp4` (N-31); ESSENTIALS "Archivos": «Con la copia en flujo del worker no hace falta una credencial propia del almacén» (si PB-1 a; N-31); PRD §6: la frase de "Grabaciones" del estudiante (N-30) y el conteo de vistas nuevas (N-31: alumno, «Clases en vivo»; maestro, «Clases en vivo»; admin, «En vivo» con Salas, Grabaciones y Clases vinculadas); la excepción a la regla 6 lleva los límites de §E1.8.
- **DEPLOY** (fila de `ESTADO.md` §3): la ruta del aviso de grabación lista **y** `verificarAvisoDeGrabacion` (N-32).

### §E1.11. Riesgos que se suman (N-05, N-06, N-08, N-16, N-26)
| Id | Riesgo | Mitigación |
|---|---|---|
| R-16 | Una sesión o sala que se borra antes de que el sondeo registre su grabación deja el video en el proveedor (DH-11 solo borra lo registrado) (N-26) | No se puede borrar una sesión o sala ya abierta (N-10); el borrado de una clase registra lápidas y borra en el proveedor lo registrado; lo demás se borra a mano en el panel (100 MB en el plan gratuito) |
| R-17 | Redirecciones y memoria en la copia (N-05) | Los límites de §E1.8; VIVO-1D04 |
| R-18 | Una grabación borrada vuelve por el sondeo (N-06) | Lápida, §E1.5; VIVO-1D14 |
| R-19 | Interbloqueo entre la copia y el borrado de una clase (N-08) | Un solo orden, §E1.8; VIVO-1D13 |
| R-20 | La comprobación humana no cubre el teléfono con datos (N-16) | Va a la prueba piloto de DEPLOY |

## Para la aprobación del humano (resumen)

**(Enmienda 1: historial; lo vigente es §E1.1 y §E1.2.)**

1. **Nueve subentregas, un commit cada una, y un solo PR a `main` al cerrar 01i** (DH-16):
   - **01a** retiro de LiveKit, configuración `BBB_*`, el puerto `ProveedorDeAula`, el adaptador de BigBlueButton con su doble, y el script de las tres comprobaciones (~24 archivos, más 7 documentos de transición que transcribe el orquestador);
   - **01b** la migración (PARADA con su SQL), las sesiones en vivo de una clase (programar, editar, cancelar, entrar) y el trabajo diferido `CLASE_POR_COMENZAR` (~27);
   - **01c** las salas del administrador con su sexto paso en `middleware/` y la lista "Próximas clases en vivo" (~25);
   - **01d** las grabaciones: copia al almacén, sondeo, lista de la clase, reproducción y la gestión del administrador (~30; espera PB-1 y las comprobaciones);
   - **01e** clases vinculadas, el borrado definitivo con grabaciones y los recursos de aprendizaje compartidos (~27; espera PB-2);
   - **01f** frontend: la página "Clases en vivo" de la clase (~28);
   - **01g** frontend: el bloque "Grabaciones" en Recursos y "Próximas clases en vivo" en los inicios (~27);
   - **01h** frontend: "En vivo" del administrador, salas (~28);
   - **01i** frontend: grabaciones y clases vinculadas del administrador, y el conteo del borrado (~26).
2. **Una migración de Prisma, en 01b, como PARADA:** el programador entrega el SQL y se espera tu confirmación escrita antes de `prisma migrate dev`. Es aditiva (cinco tablas, un tipo enumerado, índices y CHECK), compatible hacia atrás.
3. **`middleware/` en 01c:** un sexto paso nuevo, `requireInvitacion`, para las rutas con `:salaId`, y la guarda de rutas lo exige como exige hoy el de `:claseId`.
4. **`infra/` en 01a:** sale el servicio `livekit`, `infra/livekit/` y el bloque `LIVEKIT_*` de `infra/.env.example`. Nada más de `infra/` cambia.
5. **Excepción a la regla 6 de `AGENTS.md`, solo si eliges PB-1 (a):** el worker copia el video del proveedor a nuestro almacén en flujo (sin pasar por la API ni por disco). La decides tú.
6. **Una dependencia nueva, solo si eliges DH-15 (a):** `fast-xml-parser` en `backend/` (las respuestas de BigBlueButton son XML).
7. **Borrado de archivos** (lo pide `AGENTS.md`): `infra/livekit/livekit.dev.yaml` y `frontend/src/services/liveService.ts`, en 01a.
8. Tus decisiones: PB-1 y PB-2 (bloquean 01d y 01e) y DH-01 a DH-18 (cada una con su opción por omisión).

## Condiciones previas

- **PA-1. Proveedor aprobado para desarrollo: cumplida** (2026-11-17, texto literal arriba). Cubre el script de comprobaciones de 01a y el desarrollo contra la cuenta de prueba. **No cubre producción.**
- **PA-2. `BBB_URL` y `BBB_SECRET` en `backend/.env`: cumplida** (las puso el humano). El script las lee por `config/env.ts` en tiempo de ejecución, como `STORAGE_*`; ningún agente abre el archivo ni imprime su valor.
- **PA-3. Docker y red para la suite del backend:** en 01a a 01e, el orquestador pregunta al humano cada día si Docker está encendido y si la red es de confianza (`AGENTS.md`, "Pruebas"; mitigación de Ryuk). Sin respuesta, el agente se detiene y la pide.
- **PA-4. Trabajo en paralelo:** antes de cada suite, el orquestador confirma que la otra copia (si la hay) no corre una (`AGENTS.md`, "Trabajo en paralelo").
- **PA-5. El navegador de las comprobaciones lo abre el humano, no un agente.** Para que BigBlueButton grabe algo, alguien tiene que entrar a la sala de prueba unos minutos. El script imprime un enlace de entrada de prueba; lo abre el humano en su navegador. Ningún agente abre navegadores (`AGENTS.md`, "Reglas del equipo").
- **PA-6. Lo que nunca se hace en este encargo:** ningún paso contra `prod` ni contra una cuenta del colegio; ninguna prueba llama al proveedor (todas usan el doble del adaptador); ningún secreto, enlace de entrada ni `checksum` en logs, en `docs/` ni en mensajes.

## Preguntas bloqueantes

**(Enmienda 1: historial. Lo vigente es §E1.3 (i); PB-1 (a) gana los límites de N-05.)**

Solo bloquean su subentrega; 01a, 01b y 01c no dependen de ellas.

**PB-1 · Cómo llega una grabación a nuestro almacén (R-01 de DOCS-05; regla 6 de `AGENTS.md`).** Bloquea 01d.
- **Qué se decide.** La regla 6 dice que los archivos no pasan por Node ni por el servidor: solo URLs prefirmadas. Pero copiar una grabación exige que *alguien* la mueva del proveedor a nuestro almacén. Un almacén S3 (R2 o MinIO) solo copia de otro almacén S3 (`CopyObject`), no de una URL web, y BigBlueButton no sube sus grabaciones a un S3 nuestro por su API; algunos proveedores lo ofrecen como servicio de su panel (no sabemos si Aulas en Vivo). Hay que elegir el mecanismo, y si es (a), autorizar una excepción a la regla 6.
- **(a) Recomendada: el worker copia en flujo.** El trabajo `GRABACION_LISTA` (en el worker, nunca en la API ni en una petición) descarga el MP4 del proveedor y lo sube al almacén al mismo tiempo, por partes (multipart de S3), sin guardarlo en disco ni entero en memoria. Límites: solo URLs del mismo host que `BBB_URL` (contra SSRF), tipo `video/mp4`, tamaño máximo `GRABACION_TAMANO_MAXIMO_MB` (4096 por omisión), una copia a la vez, una hora por intento y tres reintentos. **Consecuencias:** la regla 6 gana una excepción escrita ("salvo la copia de grabaciones del proveedor, en el worker y en flujo"), que se anota en `AGENTS.md`, ESSENTIALS "Archivos" y `ARCHITECTURE.md` §11; el tráfico (unos 0.5 GB por hora de clase, de bajada y de subida) pasa por el servidor del worker, lo que DEPLOY dimensiona; funciona con cualquier proveedor que dé el MP4 por URL. Se puede quitar después sin cambiar datos si un proveedor ofrece entrega directa a S3.
- **(b) El proveedor entrega directo a nuestro S3.** Sin excepción a la regla 6. **Consecuencias:** depende de una función del proveedor que no está verificada (hay que preguntarla a Aulas en Vivo); sus credenciales de escritura en nuestro almacén vivirían en el proveedor (una credencial propia de solo escritura en `grabaciones/`, que define este encargo); y no es portable: al cambiar de proveedor o pasar a un servidor propio, hay que volver a (a). Si eliges (b), 01d espera la respuesta del proveedor.
- **(c) No copiar: el reproductor web del proveedor.** Contradice la decisión del 2026-11-11 (copiar y ligar a la clase) y reabre los riesgos de inv. §7 (enlaces compartibles, grabaciones que mueren con la cuenta). Solo es la salida si la comprobación 3 falla (abajo).
- **Lo que no depende de PB-1:** la tabla `grabaciones` y sus listas, el sondeo, la lista de la clase y la gestión del administrador. Solo cambia el paso "copiar el video" del worker.
- **Y la comprobación 3 (§D-1):** si el MP4 no se obtiene por la API, es **PARADA**: decides entre otro proveedor o (c). En ese caso 01d se replanea.

**PB-2 · Recursos de aprendizaje compartidos con una clase vinculada (RF-76; pregunta 21 del PRD).** Bloquea 01e.
- **Qué se decide.** La clase vinculada recibe los recursos de aprendizaje de su clase de origen (decisión del dueño). Hoy un recurso es una publicación de una sola clase, con sus comentarios, sus archivos y su tema. Hay que decidir cómo llega a la otra clase, de quién son los comentarios y si editar o borrar en la de origen alcanza a la vinculada.
- **(a) Recomendada: copia al publicar, sin sincronizar.** Cuando el administrador publica un recurso de aprendizaje en una clase de origen, en la misma transacción se crea una copia en cada vinculada (mismo título, texto y adjuntos; el tema, si la vinculada tiene uno con el mismo nombre, y si no "Sin tema"); los archivos se copian del lado del almacén con la maquinaria de "Duplicar clase" (`copia_de` y `COPIAR_OBJETOS`, D-32), y la copia avisa a los alumnos de la vinculada con `MATERIAL_CREADO` como cualquier recurso. **Consecuencias:** cada clase tiene sus comentarios; borrar o archivar la clase de origen no toca nada de la vinculada (RN-12); **editar o borrar en la de origen no alcanza a la copia**: el administrador, único autor de estos recursos, edita cada una. Al vincular no se copian los recursos que ya existían (la vinculada suele nacer de "Duplicar clase", que ya los copió; DH-12).
- **(b) Una sola publicación visible en las dos clases.** Exige comentarios por clase (hoy un comentario cuelga de la publicación, sin clase), que la descarga de la vinculada sirva archivos de otra clase, y decidir qué pasa al borrar la clase de origen (hoy la cascada se llevaría la publicación). Es el cambio más grande y toca el código de CLASES-03 en muchos lugares.
- **(c) Copias que se mantienen iguales.** Como (a), más la propagación de cada edición (título, texto, adjuntos, tema) y, si se decide, del borrado. Duplica el trabajo de (a) y suma casos de carrera (editar la copia y el original a la vez).
- **(d) Fuera de ENVIVO.** Un encargo propio después; mientras, el administrador publica el recurso en las dos clases. 01e queda solo con vínculos y borrado (~18 archivos).
- **Recomendación: (a).** Cumple "cuando el grupo en vivo se actualiza, el asíncrono también" para lo nuevo, con piezas que ya existen. Si prefieres no tocar el código de los recursos ahora, (d).

## Decisiones para el humano

**(Enmienda 1: historial. Lo vigente es §E1.3, en tres grupos, con las correcciones de N-20, N-27, N-30 y N-32.)**

Cada una trae su opción por omisión (la recomendada, primero). El plan está escrito con ella; si eliges otra, el arquitecto escribe una enmienda corta antes de la subentrega que la usa (columna "Afecta").

| DH | En corto | Recomendada | Afecta |
|---|---|---|---|
| DH-01 | El aula se abre en pestaña nueva | (a) | 01f, 01g, 01h |
| DH-02 | Grabación automática, sin control del maestro | (a) | 01b |
| DH-03 | Alumnos con micrófono apagado al entrar; el maestro da la palabra | (a) | 01b |
| DH-04 | Cupo de 50 por sala y aviso de sala llena | (a) | 01b, 01c |
| DH-05 | Salas del admin: clases completas y personas una por una | (a) | 01c, 01h |
| DH-06 | Programan e inician los maestros de la clase y el admin | (a) | 01b |
| DH-07 | Clase archivada: no abre; el alumno no ve sus grabaciones | (a) | 01b, 01d |
| DH-08 | Las grabaciones, como tercer bloque de "Recursos" | (a) | 01g |
| DH-09 | Reproducir con URL de 5 min que se renueva sola | (a) | 01d, 01g |
| DH-10 | Borrar una clase borra solo las grabaciones que nadie más muestra | (a) | 01e, 01i |
| DH-11 | Tras copiarla, la grabación se borra del proveedor **(Decisión del humano, 2026-11-24: reemplazada por §E6.8 b), a los 30 días)** | (a) | 01d |
| DH-12 | Vínculos: un origen, sin cadenas, lo hace el admin, recibe lo ya grabado | (a) | 01e, 01i |
| DH-13 | "Próximas clases en vivo" en los inicios; calendario fuera | (a) | 01c, 01g |
| DH-14 | El aviso de grabación lista (la ruta pública) va a DEPLOY | (a) | 01d |
| DH-15 | `fast-xml-parser` para leer las respuestas de BigBlueButton | (a) | 01a |
| DH-16 | Nueve subentregas y un solo PR al final | (a) | todas |
| DH-17 | La comprobación humana de FORO-01 y la de ENVIVO, juntas pero separadas | (a) | cierre |
| DH-18 | `BBB_*` no obligatorias en production; DEPLOY las exige | (a) | 01a |

**DH-01 · Cómo se abre el aula de BigBlueButton (pregunta 20).**
- **Qué se decide.** Al pulsar «Entrar», la API devuelve el enlace firmado del aula y el navegador lo abre. ¿Dónde?
- **(a) Recomendada: en una pestaña nueva.** La pestaña se abre en el mismo clic (vacía) y recibe el enlace cuando la API responde, así ningún bloqueador de ventanas la detiene; se le quita el acceso a nuestra pestaña (`opener`). Si la API falla, la pestaña se cierra y el error se ve en nuestra página. Si el navegador no deja abrir la pestaña, el aula se abre en la misma. Así trabaja hoy el colegio en Moodle. **Consecuencias:** nuestra pestaña queda abierta para ver recursos durante la clase; al terminar, la persona cierra la pestaña del aula.
- **(b) En la misma pestaña.** Más simple en el celular, pero la persona deja la plataforma; para volver al terminar, la API tendría que conocer la URL pública del frontend (`logoutURL`), una variable más en la API.
- **(c) Embebida en nuestra página (iframe).** Depende de que el proveedor permita mostrarse en un marco y de los permisos de cámara y micrófono del marco; no está verificado y en el celular suele fallar. No se recomienda.

**DH-02 · Quién controla la grabación (RF-41; pregunta 20).**
- **Qué se decide.** RF-41 dice que el maestro inicia y detiene la grabación; el cliente pidió que sea automática.
- **(a) Recomendada: automática y sin control** (`record=true`, `autoStartRecording=true`, `allowStartStopRecording=false`). Toda sesión se graba completa, que es el criterio del piloto. **Consecuencia:** se graba también lo que el maestro quisiera omitir (una pausa); RF-41 se reescribe al cierre.
- **(b) Automática, y el maestro puede pausarla y reanudarla.** Más flexible; el riesgo es olvidar reanudarla y perder parte de la clase.
- **(c) La inicia y la detiene el maestro** (RF-41 tal cual). Contradice lo que pidió el cliente.

**DH-03 · Qué pueden hacer los alumnos en el aula (pregunta 20).**
- **(a) Recomendada: entran con el micrófono apagado y solo los moderadores ven sus cámaras** (`muteOnStart=true`, `webcamsOnlyForModerator=true`); pueden encender el micrófono y el maestro, como moderador, los silencia o bloquea desde el aula. Es lo que el colegio conoce de Moodle y ahorra ancho de banda en grupos de 40.
- **(b) Modo webinar estricto:** micrófono y cámara bloqueados para los alumnos (`lockSettingsDisableMic`, `lockSettingsDisableCam`); el maestro desbloquea a quien quiera desde el aula.
- **(c) Abierto:** todos con micrófono y cámaras a la vista de todos. Más ruido y más consumo en celulares con datos.

**DH-04 · Cupo por sala y qué ve el alumno con la sala llena (RNF-06; pregunta 20).**
- **(a) Recomendada:** `ENVIVO_CUPO_POR_SALA` en el `.env` del backend, 50 por omisión (grupos de 40 o menos, más margen), de 2 a 300. Antes de dar la entrada a un alumno o a un invitado, la API pregunta al proveedor cuántos hay; con el cupo lleno responde `409 SALA_LLENA` y la página dice «La clase en vivo está llena. Avisa a tu maestro.» (en una sala del admin, «La sala está llena. Avisa a administración.»). Los moderadores siempre entran: la sala se crea con `maxParticipants` = cupo + 3. **Consecuencia:** hay una carrera (dos alumnos a la vez con un lugar libre); la cierra el propio BigBlueButton con su `maxParticipants`, con su pantalla.
- **(b) Sin cupo nuestro;** solo el límite del plan del proveedor, con su pantalla de error.
- Lo que no se decide aquí: el plan de pago por el pico de personas a la vez (pregunta 7, del colegio) es de DEPLOY.

**DH-05 · Salas del administrador: para qué son y quién entra (RF-75; pregunta 19).**
- **Qué se decide.** El admin crea salas sin depender de un maestro. RN-12 dice que la plataforma da a cada persona su entrada con su nombre y que nadie escribe su nombre.
- **(a) Recomendada: usuarios de la plataforma, elegidos por clase completa y por persona.** Al crear la sala, el admin elige clases (entran sus alumnos inscritos y sus maestros, mientras la clase esté activa) y personas una por una (alumnos o maestros con cuenta activa), al menos un invitado. El admin entra como moderador; los invitados, como asistentes. Sirve para juntas de maestros, conferencias para varios grupos y asesorías. Las grabaciones de una sala solo las ve el admin, en "Grabaciones" (no hay clase donde mostrarlas). **Consecuencia:** un sexto paso nuevo en `middleware/` (`requireInvitacion`).
- **(b) Solo clases completas.** (c) **Solo personas una por una.** Cualquiera de las dos es un subconjunto de (a), con el mismo middleware.
- **(d) Además, personas externas con un enlace.** Contradice RN-12 (el externo escribiría su nombre) y exige una ruta pública que emite entradas sin sesión. No se recomienda; si el colegio lo necesita (por ejemplo, padres de familia), es un encargo propio.

**DH-06 · Quién programa, inicia y entra a una clase en vivo de una clase (RF-40, RF-22).**
- **(a) Recomendada.** Programan, editan y cancelan los maestros de la clase y el admin (todos sobre todas las sesiones de la clase; no hay autoría por sesión: es la agenda de la clase). Abren el aula («Iniciar») solo los moderadores: los maestros de la clase y el admin, que entra a cualquier clase como moderador con el nombre «Administración». Los alumnos inscritos entran como asistentes, solo si un moderador ya la abrió; si no, `409 CLASE_EN_VIVO_NO_INICIADA`, «Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.». «Iniciar ahora» crea una sesión con la hora actual y abre el aula en el mismo clic (RF-40, "o iniciarla en el momento"). Una sesión que ya se abrió no se edita ni se cancela (`409 SESION_YA_INICIADA`): es historia y puede tener grabación.
- **(b) Como (a), pero el admin no entra a las clases en vivo de las clases** (solo a sus salas).
- **(c) Como (a), con autoría:** cada autor edita y cancela lo suyo (la regla de las tareas). Más reglas y textos para una agenda compartida.

**DH-07 · Clases en vivo y grabaciones en una clase archivada (RN-10, RN-12).**
- **(a) Recomendada, la regla de ADMIN-01.** En una archivada no se programa, no se edita, no se cancela y no se entra (`409 CLASE_ARCHIVADA` para todos). Los maestros de la clase y el admin leen sus sesiones y sus grabaciones (y las reproducen); el alumno no (`409`), como hoy con todo lo que no es "Mis calificaciones". Una clase vinculada conserva todo lo que recibió, aunque la de origen se archive. Archivar no cancela los `CLASE_POR_COMENZAR` (como los recordatorios de ADMIN-01): su consumidor, de NOTIFICACIONES, termina sin avisar.
- **(b) Como (a), pero el alumno de una archivada sigue viendo sus grabaciones** (en "Clases anteriores"). Suma una vista y una política nueva de clase archivada para dos rutas.

**DH-08 · Dónde se ven las grabaciones (RF-23, RF-63, PRD §6).**
- **(a) Recomendada: un tercer bloque, "Grabaciones", al final de "Recursos"**, en los tres roles, de la más reciente a la más antigua, con título, fecha, duración, «Ver grabación» y «Descargar». RF-63 lo anticipa, y la clase asíncrona usa "videos y materiales" juntos. La página "Clases en vivo" de la clase dice dónde están y enlaza a "Recursos".
- **(b) En la página "Clases en vivo" de la clase.** Toca menos el código de "Recursos", pero la clase asíncrona tendría una página "Clases en vivo" que solo muestra grabaciones.

**DH-09 · Reproducir una grabación con la regla de 5 minutos (ESSENTIALS "Archivos").**
- **Qué se decide.** Toda URL prefirmada vale 5 minutos. Un video largo se pide por partes mientras se ve; al adelantar después del minuto 5, la URL ya venció.
- **(a) Recomendada: 5 minutos y renovación automática.** El reproductor pide otra URL cuando el video falla por vencimiento y sigue en el segundo donde iba. No cambia la regla. **Consecuencia:** más lógica en el reproductor, con sus pruebas.
- **(b) URL más larga solo para grabaciones** (la duración del video más 30 minutos, máximo 4 horas). Es un desacuerdo con ESSENTIALS que tendrías que aprobar: un enlace reenviado sirve más tiempo.
- **(c) Solo descargar, sin reproducir en la página.** Una descarga empieza dentro de los 5 minutos y termina aunque la URL venza. En el celular, descargar 0.5 GB por hora de clase es pesado.

**DH-10 · Las grabaciones al borrar definitivamente una clase (R-03 de DOCS-05; RN-12).**
- **(a) Recomendada.** Se borran (fila y video) las grabaciones que esa clase muestra y ninguna otra; las que también muestra otra clase (una vinculada) se conservan. El diálogo de borrar dice las dos cifras: «Grabaciones que se borran: n» y «Grabaciones que se conservan porque otra clase las muestra: m». Es lo que dice inv. §4.7.
- **(b) Nunca se borran con la clase.** Quedan "sin clase" en "Grabaciones" del admin hasta que él las borre. Más prudente ("nada se borra automáticamente"), pero acumula videos que nadie ve.
- En los dos casos `LIMPIEZA_DIARIA` nunca toca grabaciones: no viven en `archivos`, que es lo único que recorre (R-03 resuelto por construcción).

**DH-11 · La copia que queda en el proveedor.** **(Decisión del humano, 2026-11-24: reemplazada por §E6.8 b).)**
- **(a) Recomendada: se borra del proveedor después de copiarla y comprobar su tamaño en nuestro almacén**, con un trabajo propio y tres reintentos. El plan gratuito tiene 100 MB y el de pago, 100 a 500 GB; nuestra copia es la fuente. "Nada se borra automáticamente" se refiere a la nuestra.
- **(b) Se conserva en el proveedor.** Se llena su espacio y hay que borrarla a mano en su panel.

**DH-12 · Clases vinculadas: cómo se crean y qué reciben (RF-76; pregunta 21, salvo lo de PB-2).**
- **(a) Recomendada.** Lo crea y lo quita solo el admin, cuando quiera, en "En vivo" › "Clases vinculadas" (eligiendo la clase que recibe y su clase de origen). Una vinculada tiene **un solo** origen; un origen puede tener varias vinculadas; **sin cadenas** (una de origen no puede ser vinculada ni al revés). Las dos deben estar activas al vincular. Al vincular, la vinculada recibe **también las grabaciones que ya existían** del origen (son referencias, no cuestan espacio); los recursos, según PB-2. Quitar el vínculo **conserva** lo recibido.
- **(b) Como (a), pero solo lo nuevo** desde el vínculo.
- **(c) El vínculo solo se elige al crear o duplicar la clase.** Menos flexible y cambia formularios de ADMIN-01.

**DH-13 · Cómo se entera el alumno de una clase en vivo sin NOTIFICACIONES (RF-10, RF-20, RF-42; PRD §4.5).**
- **Qué se decide.** La plataforma sale sin avisos. El PRD pide que el inicio del alumno muestre "las clases en vivo del día". El calendario (RF-20 y RF-42, con FullCalendar) no existe todavía.
- **(a) Recomendada:** un bloque «Próximas clases en vivo» en el inicio del alumno y del maestro: las de hoy y los próximos 7 días (hasta 20), de sus clases activas y de las salas a las que lo invitaron, con «Entrar». El calendario queda fuera, para un encargo propio (hito 3), con su dependencia.
- **(b) Solo la página de cada clase.** El alumno tiene que revisar clase por clase.
- **(c) También el calendario en ENVIVO.** Suma un módulo entero (y FullCalendar, una dependencia) al encargo.

**DH-14 · La ruta del aviso de grabación lista (`meta_bbb-recording-ready-url`).**
- **Qué se decide.** Es una ruta pública que recibe un formulario (`signed_parameters`, un JWT HS256). Fastify no lee formularios: hay que agregar un lector, y la guarda de rutas y una prueba de higiene prohíben agregarlo en `backend/src` después de la cadena. En `dev` no hay URL pública, así que no se puede probar de punta a punta.
- **(a) Recomendada: la ruta va a DEPLOY.** ENVIVO deja hecha y probada la verificación de la firma en el adaptador (`verificarAvisoDeGrabacion`) y el registro de una grabación que comparten el sondeo y el aviso. DEPLOY agrega la ruta, su lector y su URL. El sondeo sigue como respaldo en producción.
- **(b) ENVIVO la construye** con `@fastify/formbody` (dependencia nueva, que lee formularios en todas las rutas) o con un lector propio antes de la cadena (cambia `higiene-de-pruebas` y la lista de rutas públicas). No se puede verificar en `dev`.

**DH-15 · Leer el XML de BigBlueButton (dependencia).**
- **(a) Recomendada: `fast-xml-parser`** (MIT, sin dependencias, muy usado), solo en `backend/src/adapters/live/` y en la lista de la regla 1 y de ESLint. Las URL de las grabaciones traen entidades (`&amp;`) y el XML cambia entre versiones: un lector propio es una fuente de errores.
- **(b) Un lector propio, acotado** a las cinco respuestas que usamos, con pruebas sobre muestras. Sin dependencia; más código nuestro y más riesgo.

**DH-16 · Partición y entrada a `main`.**
- **(a) Recomendada:** las nueve subentregas de "Subentregas" (cada una de unos 30 archivos o menos, con su conteo), un commit por subentrega, y **un solo PR a `main` al cerrar 01i**. `main` nunca tiene medio ENVIVO, y DEPLOY empieza con todo.
- **(b) Dos PR:** uno al cerrar 01e (backend completo, sin pantallas) y otro al cerrar 01i. Adelanta el backend a `main` sin nada que lo use.

**DH-17 · La comprobación humana de FORO-01 y la de ENVIVO (decisión del humano del 2026-11-17: la de FORO-01 se hace al cierre de ENVIVO).**
- **(a) Recomendada: en la misma sesión, como dos listas separadas:** primero los 7 puntos de FORO-01 tal cual (`revision.md` de FORO-01, "Revisión final", punto 11; unos 10 minutos) y después los 7 de ENVIVO ("Comprobación humana", abajo; unos 10 minutos). La regla de 7 puntos y 10 minutos vale por encargo; juntas son unos 20 minutos, con un descanso si quieres.
- **(b) Una sola lista de 7 puntos para los dos encargos.** Cumple la regla al pie de la letra, pero deja fuera puntos que el manager de FORO-01 juzgó necesarios.
- **(c) La de FORO-01 antes, por su cuenta.** Adelanta el cierre de FORO-01; ENVIVO hace la suya al final.

**DH-18 · `BBB_URL` y `BBB_SECRET` en production.**
- **(a) Recomendada: opcionales en todos los entornos, juntas o ninguna.** Sin ellas, la API arranca y las rutas de clases en vivo responden `503 ENVIVO_NO_DISPONIBLE`. DEPLOY las exige en su lista de verificación (la grabación de punta a punta las necesita). No cambia ninguna prueba de ataque de la configuración.
- **(b) Obligatorias en production, como `STORAGE_*`.** Más estricto, pero la prueba de ataque `config/env.ataque.test.ts` ("acepta 32") deja de pasar sin un C-n, y un despliegue sin cuenta del colegio no arrancaría.

## Suposiciones

- **S-01.** Una sesión dura de 15 a 300 minutos (60 por omisión) y se programa hasta 366 días adelante; programar en el pasado responde `400 VALIDACION` («La fecha y hora deben ser futuras.»). La duración es solo un dato de la agenda: no cierra el aula (no se manda `duration` a BigBlueButton).
- **S-02.** Una sesión puede abrirse varias veces (el maestro sale y vuelve); BigBlueButton guarda una grabación por cada apertura. Por eso una sesión tiene de cero a varias grabaciones.
- **S-03.** El título de una sesión: de 1 a 120 caracteres visibles (`contarCaracteresVisibles`, como el título de un material). El de una grabación es una copia del de la sesión al registrarla, con la fecha; no se edita.
- **S-04.** El nombre que ve el aula es el nombre de la cuenta (`usuarios.nombre`); el del admin, «Administración» (como su firma). El `userID` que recibe BigBlueButton es nuestro id de usuario.
- **S-05.** El `meetingID` es nuestro, aleatorio (128 bits, base64url) y único por sesión; no se deriva del id de la fila ni de la clase.
- **S-06.** Duplicar una clase no copia sus sesiones, sus grabaciones ni su vínculo (RF-71 no los nombra).
- **S-07.** Dar de baja una cuenta no toca sus sesiones ni sus invitaciones; una cuenta inactiva no inicia sesión, así que no entra.
- **S-08.** El sondeo corre cada 10 minutos y revisa las sesiones abiertas en los últimos 30 días (`ENVIVO_DIAS_DE_SONDEO`, constante de `core/`). Una grabación que el proveedor publique después de ese plazo no se registra sola (R-08).
- **S-09.** La versión de BigBlueButton del proveedor es 2.6 o posterior (`role` en `join`, paginación en `getRecordings`). La comprobación 1 lo confirma; si no, PARADA (§D-1).
- **S-10.** La entrada (`join`) se firma en local, sin red; solo abrir el aula (`create`) y preguntar su estado (`getMeetingInfo`) llaman al proveedor dentro de una petición, con 5 segundos de tiempo máximo. No es "trabajo pesado" (regla 5): es la acción misma que pide la persona, como firmar una URL del almacén.

## Alcance

**Entra (RF y RN que cubre):**
- Retiro de lo que queda de LiveKit en el repositorio (DH-03 a de DOCS-05; fila de `ESTADO.md` §3) y `BBB_URL`/`BBB_SECRET` en `config/env.ts` y `backend/.env.example` (fila de §3).
- Las tres comprobaciones con la cuenta de prueba (inv. §8), como primer paso, con su script.
- Programar, editar y cancelar una clase en vivo de una clase, e iniciarla en el momento (RF-40); entrar al aula de BigBlueButton con la entrada que firma la API (RF-22, RF-41; RN-12); grabación automática (RF-41, DH-02); cupo y sala llena (RNF-06, DH-04).
- Salas del administrador (RF-75, DH-05) y su entrada.
- «Próximas clases en vivo» en los inicios (DH-13; RF-10 en lo de "clases en vivo del día", RF-20 y RF-42 en parte).
- Grabaciones: copia a nuestro almacén (RF-77, PB-1), sondeo, lista de la clase en "Recursos" (RF-23, RF-63, DH-08), reproducción y descarga (DH-09), y "Grabaciones" del admin: uso total, filtro por antigüedad (más de un año), borrar y reintentar una copia fallida (RF-77).
- Clases vinculadas (RF-76, DH-12) con sus grabaciones por referencia, y los recursos de aprendizaje compartidos (PB-2).
- El borrado definitivo de una clase con grabaciones y su conteo (RN-10, RN-12, DH-10; R-03 de DOCS-05).
- El trabajo diferido `CLASE_POR_COMENZAR` (regla 8; ESSENTIALS "Trabajos diferidos"): se encola al programar y se cancela y recrea al editar o cancelar, sin consumidor.
- RN-03: el alumno restringido no obtiene entrada ni grabaciones (lo hace `withAccess`; pruebas por ruta).

**No entra (con destino):**
- El aviso «clase por comenzar» y su consumidor, el correo de ese aviso y los avisos de grabación lista → **NOTIFICACIONES** (después de DEPLOY).
- La ruta pública del aviso de grabación lista, su URL y la verificación de punta a punta; la cuenta del colegio, su URL y su secreto en el servidor; el plan de pago (pregunta 7 del PRD); el tamaño del volumen para grabaciones que solo crecen; el aviso al admin cerca del límite del almacén → **DEPLOY** (DH-14; filas de `ESTADO.md` §3).
- El calendario (RF-20 y RF-42 completos, con FullCalendar) → **encargo propio** (hito 3; DH-13).
- Personas externas en las salas del admin → **encargo propio, si el colegio lo pide** (DH-05 d).
- Propagar la edición o el borrado de un recurso compartido (PB-2 a) → **encargo propio, si el colegio lo pide**.
- `LIMPIEZA_DIARIA` (construirla) → sigue en su destino de hoy; este plan solo le deja la regla: no toca `grabaciones/` (DH-10).
- Cambiar la vigencia de 5 minutos de las URL (DH-09 b) → solo si el humano la elige.

## Diseño

### §D-0. Piezas y flujo
- **Antesala nuestra, aula de BigBlueButton** (ESSENTIALS "Clases en vivo"). Nuestra interfaz programa, lista, entra y muestra grabaciones; video, pantalla, chat y pizarra son del aula.
- **Puerto en `core/`, `ProveedorDeAula`** (§"Cambios por capa"), que implementa `adapters/live` para BigBlueButton y un doble en memoria para las pruebas. `core/` no conoce BigBlueButton; Zoom sería otra implementación del mismo puerto.
- **Entrar** (`POST …/entrada`): cadena completa → el handler lee la sesión (y si el perfil modera) → si modera: `abrirSala` (el `create` idempotente) y marca `abierta_en`; si no: `estadoDeLaSala` (no abierta ⇒ `409 CLASE_EN_VIVO_NO_INICIADA`; llena ⇒ `409 SALA_LLENA`) → `enlaceDeEntrada` (firma local) → `200 { url }` con `Cache-Control: no-store`. Nada se encola.
- **Programar** (`POST …/sesiones-en-vivo`): valida en `core/`, inserta la sesión y encola `CLASE_POR_COMENZAR` diferido (`inicio − 15 min`, o al instante si ya pasó ese momento) **en la misma transacción**, guardando `trabajo_id`. Editar el inicio cancela y recrea el trabajo con un id nuevo; cancelar la sesión lo cancela (regla 8).
- **Grabaciones**: el sondeo (cron del worker, cada 10 minutos) pide al proveedor las grabaciones publicadas de las sesiones abiertas en los últimos 30 días, registra las nuevas (`pendiente`) y encola `GRABACION_LISTA` en la misma transacción. El worker copia el video (PB-1), lo marca `lista` y crea sus referencias para la clase de la sesión y sus vinculadas en una transacción; después encola el borrado en el proveedor (DH-11). En DEPLOY, el aviso del proveedor llega por la ruta pública y usa la misma función de registro (DH-14).
- **Ver una grabación**: la lista de la clase lee las referencias (`grabaciones_de_clase`); la URL de reproducción o descarga se firma por petición, 5 minutos (DH-09).

### §D-1. Paso cero: las tres comprobaciones con la cuenta de prueba (inv. §8)
**(Enmienda 6: resultado del 2026-11-24: la comprobación 1 cumplida (2026-11-18), la 2 **pasa** y la 3 **no pasa** (el proveedor solo da `presentation`, sin MP4): PARADA. El humano pregunta al proveedor (§E6.5); las salidas, en §E6.4; la grabación de prueba, §E6.6.)**
**(Enmienda 1; N-02 y N-03: la comprobación 1 va antes de 01b; `crear` lo corre solo el humano, con enlace de moderador; ningún otro subcomando imprime URL. Ver §E1.8.)**
Se hacen **después del commit de 01a** y antes de arrancar 01d. 01b y 01c no dependen de su resultado y avanzan mientras tanto. Las corre el script `npm run envivo:comprobar` de 01a (`backend/src/scripts/comprobar-bbb.ts`), que usa el mismo adaptador que la API. Condiciones: PA-1, PA-2 y PA-5. El script nunca imprime `BBB_SECRET`, ni un `checksum`, ni la URL completa de una llamada firmada; solo imprime **un** enlace de entrada de prueba (subcomando `crear`), que es para el navegador del humano.

| # | Qué se comprueba | Subcomando | Quién | Pasa si | Si no pasa |
|---|---|---|---|---|---|
| 1 **(Enmienda 5: después de la comprobación 1, la corrección ENVIVO-01c2 y el orden de §E5.5)** | Versión de BigBlueButton y algoritmo del `checksum` | `version` (la raíz de la API, sin firma) y `firma` (`getMeetings` firmado con `BBB_CHECKSUM`) | El programador | `bbbVersion` ≥ 2.6 y `getMeetings` responde `SUCCESS` con `sha256` | Versión menor: **PARADA** (el plan usa `role` y la paginación de 2.6). Solo `sha1`: el humano decide si se acepta `BBB_CHECKSUM=sha1` en dev (se pide al proveedor `sha256` para producción) |
| 2 | Que `getRecordings` liste la grabación (el aviso se confirma en DEPLOY) | `crear` (crea `campus-prueba-<aleatorio>` con grabación automática e imprime el enlace) → el humano entra 2 o 3 minutos con micrófono y pantalla y cierra la sala → `grabaciones <meetingID>` después de que el proveedor procese (de minutos a una hora) | El humano entra; el programador corre los demás | La grabación aparece con `state=published`, su `recordID`, `startTime`, `endTime` y sus formatos | No aparece en 24 h: **PARADA** (se pregunta al proveedor) |
| 3 | Que el MP4 se obtenga por la API | `video <recordID>`: busca el formato de video en `getRecordings` (tipo `video` u otro que el proveedor declare) y hace un `GET` con `Range: bytes=0-1023`, sin cookies | El programador | Responde `206` o `200`, `Content-Type` de video MP4 y una URL del mismo host que `BBB_URL` | **PARADA, decisión del humano** (otro proveedor, o PB-1 (c)). Si el MP4 está en otro host del proveedor, el plan agrega la lista de hosts admitidos (Enmienda corta) |

El resultado se escribe en `docs/trabajo/ENVIVO-01-clases-en-vivo/comprobaciones.md` (lo escribe el programador; sin secretos, sin URL firmadas, sin el host de la cuenta: solo "mismo host que `BBB_URL`: sí/no"): la versión, el algoritmo, los formatos que lista `getRecordings`, la forma de la URL del MP4 (sin dominio ni consulta) y el tiempo de procesamiento. **Con eso, el arquitecto escribe la Enmienda de arranque de 01d** (la función `abrirVideo` del adaptador, con la forma exacta de la URL, y lo que decidas en PB-1). Además, el orquestador pregunta al proveedor, por medio del humano, si ofrece entregar grabaciones a un S3 propio (PB-1 b), dónde están sus servidores y sus términos (pregunta 22): eso no bloquea 01d si eliges PB-1 (a).

### §D-2. Datos: la migración de 01b (PARADA con su SQL)
**(Enmienda 1; N-06, N-19 y N-24: el tipo `estado_grabacion` suma `'borrada'` (lápida), entra el índice `grabaciones_listas_uso_idx` y quedan fijados los modelos de Prisma. Ver §E1.5; manda sobre el SQL de abajo.)** **(Enmienda 2; E-01: el SQL completo y final de la migración, con `termina_en`, está solo en §E2.1; el de abajo es historial.)**
Una sola migración, `<fecha>_envivo_01_clases_en_vivo`, aditiva. Prisma no expresa los `CHECK` ni los índices parciales: van a mano en el SQL, como en ADMIN-01 y FORO-01, con su comentario en `schema.prisma`. SQL previsto (el programador lo genera con `prisma migrate dev --create-only`, le suma lo escrito a mano y lo entrega antes de aplicarlo):

```sql
-- Sesiones en vivo: de una clase (clase_id) o salas del admin (clase_id NULL).
CREATE TABLE "sesiones_en_vivo" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "clase_id" UUID,
  "creado_por" UUID NOT NULL,
  "titulo" TEXT NOT NULL,
  "inicio" TIMESTAMPTZ(3) NOT NULL,
  "duracion_minutos" INTEGER NOT NULL,
  "meeting_id" TEXT NOT NULL,
  "abierta_en" TIMESTAMPTZ(3),
  "trabajo_id" TEXT,
  "version" INTEGER NOT NULL DEFAULT 0,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "actualizado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "sesiones_en_vivo_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "sesiones_en_vivo_meeting_id_key" ON "sesiones_en_vivo"("meeting_id");
CREATE INDEX "sesiones_en_vivo_clase_id_inicio_id_idx" ON "sesiones_en_vivo"("clase_id", "inicio" DESC, "id" DESC);
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_creado_por_fkey"
  FOREIGN KEY ("creado_por") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_duracion"
  CHECK ("duracion_minutos" BETWEEN 15 AND 300);
CREATE INDEX "sesiones_en_vivo_salas_idx" ON "sesiones_en_vivo"("inicio" DESC, "id" DESC)
  WHERE "clase_id" IS NULL;
CREATE INDEX "sesiones_en_vivo_abiertas_idx" ON "sesiones_en_vivo"("abierta_en")
  WHERE "abierta_en" IS NOT NULL;

-- Invitados de una sala del admin: una clase completa o una persona.
CREATE TABLE "invitaciones_de_sala" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "sesion_id" UUID NOT NULL,
  "clase_id" UUID,
  "usuario_id" UUID,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "invitaciones_de_sala_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "invitaciones_de_sala_sesion_id_idx" ON "invitaciones_de_sala"("sesion_id");
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_sesion_id_fkey"
  FOREIGN KEY ("sesion_id") REFERENCES "sesiones_en_vivo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_usuario_id_fkey"
  FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_un_destino"
  CHECK (num_nonnulls("clase_id", "usuario_id") = 1);
CREATE UNIQUE INDEX "invitaciones_de_sala_clase_unica" ON "invitaciones_de_sala"("sesion_id", "clase_id")
  WHERE "clase_id" IS NOT NULL;
CREATE UNIQUE INDEX "invitaciones_de_sala_usuario_unico" ON "invitaciones_de_sala"("sesion_id", "usuario_id")
  WHERE "usuario_id" IS NOT NULL;
CREATE INDEX "invitaciones_de_sala_clase_idx" ON "invitaciones_de_sala"("clase_id") WHERE "clase_id" IS NOT NULL;
CREATE INDEX "invitaciones_de_sala_usuario_idx" ON "invitaciones_de_sala"("usuario_id") WHERE "usuario_id" IS NOT NULL;

-- Grabaciones: el archivo (uno por recordID del proveedor).
CREATE TYPE "estado_grabacion" AS ENUM ('pendiente', 'lista', 'fallida');
CREATE TABLE "grabaciones" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "record_id" TEXT NOT NULL,
  "sesion_id" UUID,
  "titulo" TEXT NOT NULL,
  "grabada_en" TIMESTAMPTZ(3) NOT NULL,
  "duracion_segundos" INTEGER,
  "tamano" BIGINT,
  "clave_objeto" TEXT NOT NULL,
  "estado" "estado_grabacion" NOT NULL DEFAULT 'pendiente',
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "actualizado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "grabaciones_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "grabaciones_record_id_key" ON "grabaciones"("record_id");
CREATE UNIQUE INDEX "grabaciones_clave_objeto_key" ON "grabaciones"("clave_objeto");
CREATE INDEX "grabaciones_grabada_en_id_idx" ON "grabaciones"("grabada_en" DESC, "id" DESC);
CREATE INDEX "grabaciones_sesion_id_idx" ON "grabaciones"("sesion_id");
ALTER TABLE "grabaciones" ADD CONSTRAINT "grabaciones_sesion_id_fkey"
  FOREIGN KEY ("sesion_id") REFERENCES "sesiones_en_vivo"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "grabaciones" ADD CONSTRAINT "grabaciones_lista_con_tamano"
  CHECK ("estado" <> 'lista' OR "tamano" IS NOT NULL);

-- Qué clases muestran cada grabación (por referencia). grabada_en se repite para ordenar con índice
-- (no cambia nunca).
CREATE TABLE "grabaciones_de_clase" (
  "clase_id" UUID NOT NULL,
  "grabacion_id" UUID NOT NULL,
  "grabada_en" TIMESTAMPTZ(3) NOT NULL,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "grabaciones_de_clase_pkey" PRIMARY KEY ("clase_id", "grabacion_id")
);
CREATE INDEX "grabaciones_de_clase_clase_id_grabada_en_idx" ON "grabaciones_de_clase"("clase_id", "grabada_en" DESC, "grabacion_id" DESC);
CREATE INDEX "grabaciones_de_clase_grabacion_id_idx" ON "grabaciones_de_clase"("grabacion_id");
ALTER TABLE "grabaciones_de_clase" ADD CONSTRAINT "grabaciones_de_clase_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "grabaciones_de_clase" ADD CONSTRAINT "grabaciones_de_clase_grabacion_id_fkey"
  FOREIGN KEY ("grabacion_id") REFERENCES "grabaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Clases vinculadas: clase_id recibe de origen_id. Un solo origen por clase (PK).
CREATE TABLE "clases_vinculadas" (
  "clase_id" UUID NOT NULL,
  "origen_id" UUID NOT NULL,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "clases_vinculadas_pkey" PRIMARY KEY ("clase_id")
);
CREATE INDEX "clases_vinculadas_origen_id_idx" ON "clases_vinculadas"("origen_id");
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_origen_id_fkey"
  FOREIGN KEY ("origen_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_distintas" CHECK ("clase_id" <> "origen_id");
```
- **Compatible hacia atrás:** solo tablas, un tipo y restricciones nuevas; ninguna columna existente cambia. La tabla `clases_en_vivo` del diseño viejo **no existe** en `schema.prisma` (comprobado): no hay nada que borrar ni migrar.
- `grabaciones.clave_objeto` es `grabaciones/{grabacionId}.mp4`, fija desde que se registra (sin clase: una grabación se muestra en varias clases y una sala no tiene clase; ARCHITECTURE §11 punto 10).
- `tamano` es `BIGINT` (un video pasa de 2 GB); en la API viaja como número entero de bytes (cabe en `Number`).
- "Sin cadenas" y "una sala no tiene `clase_id`" no caben en un `CHECK`: los valida `core/` dentro de la transacción, con la fila de la clase bloqueada (§D-4).
- Lo que **no** lleva: `archivos` no cambia (las grabaciones no son archivos de publicación); `publicaciones` no cambia con PB-2 (a) (las copias son publicaciones normales).

### §D-3. Rutas (todas bajo `/api`, con `protegido()`; ninguna pública)
**(Enmienda de arranque de 01d, 2026-11-30: la ruta 14 pasa a `POST /clases/:claseId/grabaciones/:grabacionId/reproduccion`, sin cuerpo, y responde cómo reproducirla; las rutas 16 y 18 van con la copia (DH-27); manda §E-01d.)**
| # | Método y ruta | Roles | Sexto paso | Clase archivada | Sub. |
|---|---|---|---|---|---|
| 1 | `GET /clases/:claseId/sesiones-en-vivo?momento=proximas\|pasadas&cursor=&cursorInicio=&limite=` | estudiante, maestro, admin | inscripción | `lectura` | 01b |
| 2 | `POST /clases/:claseId/sesiones-en-vivo` | maestro, admin | propiedad | cerrada | 01b |
| 3 | `PUT /clases/:claseId/sesiones-en-vivo/:sesionId` | maestro, admin | propiedad | cerrada | 01b |
| 4 | `DELETE /clases/:claseId/sesiones-en-vivo/:sesionId` | maestro, admin | propiedad | cerrada | 01b |
| 5 | `POST /clases/:claseId/sesiones-en-vivo/:sesionId/entrada` | estudiante, maestro, admin | inscripción | cerrada | 01b |
| 6 | `GET /admin/salas?momento=&cursor=&cursorInicio=&limite=` | admin | — | — | 01c |
| 7 | `POST /admin/salas` | admin | — | — | 01c |
| 8 | `GET /admin/salas/:salaId` (con sus invitados) | admin | invitación | — | 01c |
| 9 | `PUT /admin/salas/:salaId` | admin | invitación | — | 01c |
| 10 | `DELETE /admin/salas/:salaId` | admin | invitación | — | 01c |
| 11 | `POST /envivo/salas/:salaId/entrada` | estudiante, maestro, admin | invitación | — | 01c |
| 12 | `GET /envivo/proximas` | estudiante, maestro | — | — | 01c |
| 13 | `GET /clases/:claseId/grabaciones?cursor=&limite=` | estudiante, maestro, admin | inscripción | `lectura` | 01d |
| 14 | `POST /clases/:claseId/grabaciones/:grabacionId/url` (`{ disposicion: "inline" \| "attachment" }`) | estudiante, maestro, admin | inscripción | `lectura` | 01d |
| 15 | `GET /admin/grabaciones?antiguedad=todas\|mas-de-un-ano&cursor=&limite=` | admin | — | — | 01d |
| 16 | `GET /admin/grabaciones/uso` | admin | — | — | 01d |
| 17 | `DELETE /admin/grabaciones/:grabacionId?confirmar=borrar` | admin | — | — | 01d |
| 18 | `POST /admin/grabaciones/:grabacionId/reintentar` | admin | — | — | 01d |
| 19 | `GET /admin/vinculos?cursor=&limite=` | admin | — | — | 01e |
| 20 | `PUT /admin/clases/:claseId/vinculo` (`{ origenId }`) | admin | propiedad | cerrada | 01e |
| 21 | `DELETE /admin/clases/:claseId/vinculo` | admin | propiedad | `gestion` | 01e |
- `GET /admin/clases/:claseId/conteo-de-borrado` (de ADMIN-01) suma `grabacionesQueSeBorran` y `grabacionesQueSeConservan` (01e, DH-10).
- Las rutas con `:salaId` llevan el sexto paso `requireInvitacion` (01c): el admin pasa en toda sala que exista **solo si la ruta lo nombra en `roles`**; los demás, si están invitados directamente o por una clase **activa** donde estén inscritos o sean maestros. Sala inexistente, sesión de clase en lugar de sala o no invitado: el mismo `403 SIN_ACCESO_A_LA_SALA` («No tienes acceso a esta sala.»).
- Las rutas con `:sesionId` y `:grabacionId` bajo una clase buscan la fila **dentro de esa clase** (`404 SESION_NO_ENCONTRADA`, «Esa clase en vivo ya no existe.»; `404 GRABACION_NO_ENCONTRADA`, «Esa grabación ya no existe.»), como hoy las tareas.
- La ruta 21 queda abierta en una archivada (`gestion`, solo admin): quitar un vínculo no escribe en la clase y el admin debe poder hacerlo antes de borrarla.
- `GET /admin/vinculos` (19) lista los vínculos (la vinculada y su origen, con nombres), de 1 a 100.
- Códigos nuevos (mensajes literales): `ENVIVO_NO_DISPONIBLE` 503 «Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos.» (sin configuración, proveedor caído, tiempo agotado o sin salas); `CLASE_EN_VIVO_NO_INICIADA` 409 (clase: «Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.»; sala: «La administración todavía no inicia esta sala. Inténtalo en unos minutos.»); `SALA_LLENA` 409 (textos de DH-04); `SESION_YA_INICIADA` 409 «Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.»; `SESION_MODIFICADA` 409 «Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.»; `SESION_NO_ENCONTRADA` 404; `SIN_ACCESO_A_LA_SALA` 403; `GRABACION_NO_ENCONTRADA` 404; `GRABACION_NO_FALLIDA` 409 «Esta grabación no tiene una copia fallida.»; `VINCULO_EN_CADENA` 409 («Esa clase ya recibe de otra clase: no puede ser clase de origen.» o «Esta clase ya es clase de origen de otra: no puede recibir.»); `CLASE_DE_ORIGEN_NO_ENCONTRADA` 404 «No encontramos esa clase de origen.»; `CLASE_DE_ORIGEN_ARCHIVADA` 409 «La clase de origen está archivada.»; `CONFIRMACION_REQUERIDA` 409 (de ADMIN-01, reutilizado).

### §D-4. Flujos con transacción y bloqueos
**(Enmienda 1; N-06, N-08, N-09, N-11 y N-21: lápida al borrar una grabación; un solo orden de bloqueo, clase y después grabación (`FOR NO KEY UPDATE`); `404` sin firmar si la sesión se canceló al abrirla; referencias también para vinculadas archivadas; ventana UTC de «Próximas»; `sesiones-en-vivo.ts`, `salas.ts` y `vinculos.ts` sin SQL etiquetado. Ver §E1.5, §E1.7 y §E1.8.)**
- **Programar o editar una sesión de clase:** `enTransaccion` → `bloquearClase` (FOR NO KEY UPDATE, el de `bloqueo-clase.ts`) → `core/envivo/sesiones.ts` valida (título, inicio futuro, duración; en editar, la `version` y que no esté abierta) → `INSERT`/`UPDATE` → si cambia el inicio: `cancelar(COLA_CLASE_POR_COMENZAR, trabajoViejo)` y `encolar(…, { id: nuevo, inicio, sql })` → guarda `trabajo_id`. Cancelar: lo mismo con `DELETE` y `cancelar`. Ningún `FOR KEY SHARE` (solo vive en `entregas.ts` y `referencias.ts`, y lo vigilan dos `*.ataque`).
- **Entrar (moderador):** fuera de transacción, `abrirSala` (5 s); después `UPDATE sesiones_en_vivo SET abierta_en = now() WHERE id = $1` (una sentencia). Si `abrirSala` falla, nada se escribe y responde `503`.
- **Sala nueva o editada:** `enTransaccion` → valida en una consulta que las clases invitadas existan y estén activas, y en otra que las personas existan, estén activas y no sean admin (`400 VALIDACION` «Hay una clase o una persona que ya no se puede invitar.») → `INSERT` de la sesión → `createMany` de invitaciones (editar: `deleteMany` y `createMany`, en la misma transacción **(Arbitraje de la ronda 1 de 01c, 2026-11-23; T-10: precisado en §E4.3, «editar reemplaza las invitaciones por diferencia»: con la sala bloqueada, primero se crean las que entran y después se borran solo las que salen)**) → trabajo diferido como arriba. De 1 a 50 clases y de 0 a 200 personas, al menos un invitado.
- **(Enmienda de arranque de 01d, 2026-11-30: el registro deja la grabación `pendiente` con sus referencias desde el principio, y la copia solo se encola con la fuente del video disponible; manda §E-01d.1.)** **Registrar grabaciones (sondeo, y en DEPLOY el aviso):** `registrarGrabaciones(lista)` en `adapters/db`: una transacción, `createMany … skipDuplicates` por `record_id` (de las que tengan sesión nuestra; las demás se ignoran), y `encolarVarios(COLA_GRABACION_LISTA, …)` con el id de cada grabación nueva como id del trabajo. Idempotente: otro sondeo con la misma lista no crea nada.
- **`GRABACION_LISTA` (worker):** lee la grabación (si no existe o ya está `lista`, termina) → copia el video (PB-1) → `enTransaccion`: toma la grabación `FOR UPDATE` (si ya no existe: después de la transacción borra el objeto copiado y termina), toma la clase de su sesión `FOR SHARE` (si la sesión o la clase ya no existen, la grabación queda `lista` sin referencias; solo la ve el admin), marca `lista` con su tamaño y duración, inserta las referencias de la clase y de sus vinculadas con **un** `INSERT … SELECT` (`ON CONFLICT DO NOTHING`), y encola `BORRAR_GRABACION_DEL_PROVEEDOR` (DH-11). La cola de fallidos (`GRABACION_LISTA_FALLIDO`) marca `fallida` si sigue `pendiente` y lo registra en `warn` (RNF-09).
- **Vincular (01e):** `enTransaccion` → `bloquearClase(origen)` y `bloquearClase(vinculada)` en orden de id (sin interbloqueos) → lee las dos, el vínculo actual de cada una y si la vinculada es origen de alguna → `core/envivo/vinculos.ts` decide → `upsert` del vínculo → **un** `INSERT INTO grabaciones_de_clase … SELECT … FROM grabaciones_de_clase WHERE clase_id = origen ON CONFLICT DO NOTHING` (DH-12). El `FOR SHARE` de `GRABACION_LISTA` sobre la clase de origen choca con el `FOR NO KEY UPDATE` de `bloquearClase`: una grabación que se vuelve lista mientras se vincula llega a la vinculada por una de las dos vías, nunca por ninguna.
- **Borrado definitivo (01e, DH-10):** dentro de la transacción de `borrarClaseDefinitivamente`, después de leer las claves de los archivos: lee las grabaciones de la clase que ninguna otra clase muestra (una consulta) y las `pendiente`/`fallida` de sus sesiones; las borra (`deleteMany`, sus referencias caen en cascada); suma sus `clave_objeto` a `BORRAR_OBJETOS`; cancela los `CLASE_POR_COMENZAR` de sus sesiones con `cancelarVarios` (la cola llega como parámetro, como los recordatorios). El conteo usa las mismas dos consultas en su instantánea única.
- **Copias de recursos (01e, PB-2 a):** dentro de la transacción de publicar un material del bloque de aprendizaje (la que ya existe en `adapters/db`), después de confirmar los adjuntos: lee las vinculadas de la clase (una consulta), crea las publicaciones copia y las filas de `archivos` con `copia_de` (un `createMany` por tabla), y llama al callback del handler, que encola `COPIAR_OBJETOS` y `MATERIAL_CREADO` de cada copia con `encolarVarios`.

### §D-5. Frontend: vistas, rutas y claves
- **"Clases en vivo" de la clase** (01f; `features/envivo/en-vivo-view.tsx`), ruta `…/clases/:claseId/en-vivo` en las tres perspectivas, bajo `ClaseLayout` (no es una sección: ninguna queda activa; §7.16). Se llega por el enlace «Clases en vivo» del encabezado de la clase (`EncabezadoClase`, tamaño `enlace`, icono `Video`). Contenido: `h2` «Clases en vivo»; para maestro y admin, `Card` «Programar clase en vivo» (título, fecha, hora, duración; «Programar», `primary`, la acción principal) y «Iniciar ahora» (`outline`); dos listas, «Próximas» (ascendente) y «Anteriores» (descendente), de 20 en 20 con «Ver más». Cada fila: título, fecha y hora local, duración, la insignia de evento de §7.8 «En vivo hoy · 18:00» si es hoy, y «Entrar» (alumno) o «Iniciar» (moderador; `primary` solo si no hay formulario, si no `outline`), «Editar» (en línea, el mismo formulario) y «Cancelar clase» (confirmación en línea §7.14, «Sí, cancelar clase») mientras no se haya abierto. Nota final: «Las grabaciones de esta clase están en Recursos.» con enlace. En una archivada, sin controles de escritura (§7.32).
- **«Entrar»** (`components/en-vivo/`, compartido): abre la pestaña en el clic (DH-01), con la guarda síncrona y `enEspera`; los errores se avisan con un solo `toast` traducido.
- **(Enmienda de arranque de 01d, 2026-11-30: el reproductor es el `iframe` del proveedor mientras no hay copia, con el aviso y «Abrir en otra pestaña» siempre a la vista, y `<video>` cuando la API diga `tipo: "video"`; §E-01d.4.)** **Bloque "Grabaciones" de Recursos** (01g; `features/clases/components/bloque-de-grabaciones.tsx`), tercera `section` con `h2` «Grabaciones», de 20 en 20, con «Ver grabación» (despliega el reproductor en la fila: `<video controls preload="metadata">`, con renovación de la URL al vencer, DH-09) y «Descargar». Vacío: «Aún no hay grabaciones de esta clase.».
- **«Próximas clases en vivo»** (01g; `features/clases/components/proximas-clases-en-vivo.tsx`) en los inicios de alumno y maestro, después de "Próximas entregas" y antes de las tarjetas. Sin elementos, el bloque no se pinta (no hay vacío).
- **"En vivo" del administrador** (01h e 01i; `features/envivo/`), destino nuevo de la barra «En vivo» (`/admin/en-vivo`, `prefijo`, icono `Video`), con un control segmentado de tres opciones (§7.3): «Salas» (`/admin/en-vivo/salas`, índice), «Grabaciones» (`/admin/en-vivo/grabaciones`) y «Clases vinculadas» (`/admin/en-vivo/vinculos`). Pantallas densas y opacas (§8). Salas: tabla (título, inicio, invitados, acciones «Iniciar», «Editar», «Borrar sala»), «Nueva sala» (`/admin/en-vivo/salas/nueva`) y «Editar sala» (`/admin/en-vivo/salas/:salaId`, con `key={salaId}`), con el selector de invitados (clases activas con casillas y «Cargar más»; personas con el buscador de `GET /admin/usuarios?q=`). Grabaciones: cifras «Espacio ocupado» y «Grabaciones de más de un año»; filtro «Todas / Más de un año»; tabla (título, grabada el, duración, tamaño, clases que la muestran, estado con texto: «Lista», «Copiando…», «No se pudo copiar»); «Borrar» con diálogo (§7.11) que nombra las clases que la muestran; «Reintentar copia». Clases vinculadas: tabla (clase que recibe, clase de origen, «Quitar vínculo» con confirmación) y formulario «Vincular» (dos `NativeSelect` de clases activas).
- **Conteo del borrado** (01i; `features/clases/components/dialogo-borrar-clase.tsx` y `lib.ts`): la frase suma las grabaciones (DH-10).
- **Claves de caché nuevas** (`services/envivoService.ts`, compartido): `["envivo", "sesiones", claseId, momento]`, `["envivo", "proximas"]`, `["envivo", "salas", momento]`, `["envivo", "sala", salaId]`, `["envivo", "grabaciones", "clase", claseId]`, `["envivo", "grabaciones", "admin", antiguedad]`, `["envivo", "uso"]`, `["envivo", "vinculos"]`, con prefijo `["envivo"]`. Los ids van en minúsculas (el canónico de la ruta) y ninguno ocupa la posición de un segmento fijo: cada segmento fijo (`"sesiones"`, `"clase"`, `"admin"`) va antes del id.
- **`docs/DESIGN.md`:** §7.35 «Clases en vivo» (nueva, propuesta (ENVIVO-01)) con la página de la clase, «Entrar», el bloque de grabaciones con su reproductor, «Próximas clases en vivo» y "En vivo" del admin; remisiones en §7.16 (el enlace del encabezado y "Clases en vivo" no es sección), §7.30 (el tercer bloque) y §7.4 (el destino «En vivo» del admin). Cada subentrega de frontend escribe su parte.

### §D-6. Seguridad
**(Enmienda 1; N-05, N-22 y N-32: redirecciones y memoria de la copia en §E1.8; `createTime` en `join`; `verificarAvisoDeGrabacion` va a DEPLOY.)**
- **El secreto nunca sale del backend:** `BBB_SECRET` solo en `config/env.ts` y en `adapters/live` (firma y verificación); nunca en una respuesta, en un log, en un `AppError` ni en el frontend. Los errores del proveedor se traducen a `ENVIVO_NO_DISPONIBLE` sin repetir la URL ni el mensaje original (como el almacén). El log de una falla lleva solo la llamada (`create`, `getMeetingInfo`…) y el `messageKey` del proveedor.
- **La entrada:** se firma por persona y por petición, después de toda la cadena; con el nombre y el `userID` del servidor, nunca del cuerpo; `Cache-Control: no-store`; la petición es `POST` sin cuerpo, así la línea del log no lleva nada sensible. El enlace no se muestra en la interfaz: se asigna a la pestaña. Riesgo residual: un enlace reenviado entra con ese nombre mientras la sala esté abierta (R-05).
- **Moderador:** solo los maestros de la clase y el admin (clase), y el admin (sala); lo decide `core/envivo/entrada.ts` con la relación que dejó el sexto paso, nunca el cliente.
- **Alumno restringido o ajeno:** `withAccess` (403 `ACCESO_RESTRINGIDO`) y el sexto paso (403) lo paran antes del handler en todas las rutas; ninguna ruta de en vivo usa `permitirRestringido`.
- **Estado de pago:** ninguna respuesta de este encargo lleva `estadoPago`, `accesoRestringido` ni datos de pago; las pruebas de cada ruta lo afirman.
- **El aviso de grabación lista (DEPLOY)** **(Decisión del humano, 2026-11-25: mejora futura; nada depende de él y DEPLOY no lo conecta; §E8.9):** `verificarAvisoDeGrabacion` exige HS256 con `BBB_SECRET`, `meeting_id` y `record_id` de texto, y rechaza otro algoritmo (`alg: none` incluido); queda probada en 01a.
- **SSRF en la copia:** el worker solo descarga de una URL `https` (o `http` fuera de production) cuyo host es el de `BBB_URL`.
- **`meetingID` no adivinable** (S-05) y nunca en una respuesta de la API (el cliente no lo necesita).

## Cambios por capa

### shared/
- `shared/src/envivo.ts` (nuevo; 01b, 01c, 01d, 01e, cada una suma lo suyo) y su exportación en `shared/src/index.ts`:
  - 01b: `sesionIdSchema` (`"sesionId: debe ser un identificador válido"`), `sesionIdParamSchema`, `momentoDeSesionesSchema` (`proximas | pasadas`), `listaDeSesionesConsultaSchema` (cursor con posición `cursorInicio`, como ADMIN-01), `programarSesionSchema` (`{ titulo, inicio: ISO | null, duracionMinutos }`; `inicio: null` = ahora), `editarSesionSchema` (`{ titulo, inicio, duracionMinutos, version }`), `sesionEnVivoSchema` (`{ id, titulo, inicio, duracionMinutos, abierta: boolean, puedeGestionar, puedeIniciar, version? }` — `version` solo para quien gestiona), `listaDeSesionesRespuestaSchema` (`{ sesiones, siguienteCursor, siguienteCursorInicio }`), `entradaAlAulaSchema` (`{ url }`, `http`/`https`).
  - 01c: `salaIdSchema` (`"salaId: …"`), `salaIdParamSchema`, `invitadosSchema` (`{ claseIds: uuid[] 0..50, usuarioIds: uuid[] 0..200 }`, al menos uno, sin repetidos), `crearSalaSchema`, `editarSalaSchema` (con `version`), `salaSchema` (con invitados: clases `{id, nombre}` y personas `{id, nombre, rol}` — sin correo, sin estado de pago), `listaDeSalasRespuestaSchema`, `proximaClaseEnVivoSchema` (`{ id, tipo: "clase" | "sala", titulo, inicio, duracionMinutos, clase: { id, nombre } | null }`), `proximasRespuestaSchema` (hasta 20).
  - 01d: `grabacionIdSchema` (`"grabacionId: …"`), `grabacionDeClaseSchema` (`{ id, titulo, grabadaEn, duracionSegundos }`), `listaDeGrabacionesDeClaseRespuestaSchema`, `urlDeGrabacionCuerpoSchema` (`{ disposicion }`), `urlDeGrabacionRespuestaSchema` (`{ url }`), `grabacionAdminSchema` (`{ id, titulo, grabadaEn, duracionSegundos, tamano, estado, clases: {id, nombre}[] }`), `antiguedadSchema` (`todas | mas-de-un-ano`), `listaDeGrabacionesAdminRespuestaSchema`, `usoDeGrabacionesSchema` (`{ total, bytes, deMasDeUnAno }`).
  - 01e: `vinculoCuerpoSchema` (`{ origenId }`, mensaje sin prefijo literal), `vinculoSchema`, `listaDeVinculosRespuestaSchema`; en `shared/src/clases.ts`, `conteoDeBorradoRespuestaSchema` suma `grabacionesQueSeBorran` y `grabacionesQueSeConservan` (enteros ≥ 0).
- Cada prefijo literal nuevo de `shared/src` (`sesionId`, `salaId`, `grabacionId`) entra al `INVENTARIO` de `frontend/src/lib/errores-ch3-r2.ataque.test.ts` con su C-n (abajo). Ningún otro mensaje de `shared/src/envivo.ts` empieza con «palabra:».

### backend/core/
- `core/envivo/proveedor.ts` (01a): el puerto, sin implementación.
  ```ts
  export interface ProveedorDeAula {
    abrirSala(o: { meetingId: string; nombre: string; cupo: number }): Promise<void>
    enlaceDeEntrada(o: { meetingId: string; nombreVisible: string; usuarioId: string; rol: "moderador" | "asistente" }): string
    estadoDeLaSala(meetingId: string): Promise<{ abierta: boolean; participantes: number }>
    grabacionesPublicadas(meetingIds: readonly string[], pagina: { desde: number; cuantas: number }): Promise<{ grabaciones: GrabacionDelProveedor[]; hayMas: boolean }>
    abrirVideo(recordId: string): Promise<{ cuerpo: AsyncIterable<Uint8Array>; tipo: string; tamano: number | null }>  // 01d
    borrarGrabacion(recordId: string): Promise<void>  // 01d
    verificarAvisoDeGrabacion(firmado: string): Promise<{ meetingId: string; recordId: string } | null>
  }
  export interface GrabacionDelProveedor { recordId: string; meetingId: string; inicio: Date; fin: Date | null }
  ```
- `core/envivo/sesiones.ts` (01b): `validarSesion({ titulo, inicio, duracionMinutos, ahora })`, `decidirEdicion({ abiertaEn, versionGuardada, versionEnviada })`, `momentoDelAviso(inicio, ahora)` (`inicio − 15 min`, o `ahora` si ya pasó; nunca antes de `ahora`), `cursorDeSesiones` y su comprobación de posición, `MINUTOS_ANTES_DEL_AVISO = 15`.
- `core/envivo/entrada.ts` (01b, 01c): `rolEnElAula(relacion)` (maestro de la clase o admin ⇒ moderador; alumno ⇒ asistente; en sala: admin ⇒ moderador, invitado ⇒ asistente), `nombreEnElAula(perfil)` («Administración» para el admin), `decidirEntradaDeAsistente({ abierta, participantes, cupo, tipo })` ⇒ `null` o el `AppError` de `CLASE_EN_VIVO_NO_INICIADA`/`SALA_LLENA`, `maxParticipantes(cupo) = cupo + 3`. **(Enmienda 3; D-3, O-01 y O-13: manda §E3.1. Sin `maxParticipantes`: el «+ 3» vive solo en el adaptador; la firma es `decidirEntradaDeAsistente({ abiertaEn, estado, cupo, tipo })` y devuelve el `createTime`.)**
- `core/envivo/salas.ts` (01c): `validarInvitados(...)`, `evaluarInvitacion(perfil, datos, admiteAdmin)` ⇒ `AppError | null` (la usa el sexto paso).
- `core/envivo/grabaciones.ts` (01d): `claveDeGrabacion(id) = "grabaciones/" + id + ".mp4"`, `tituloDeGrabacion(tituloDeSesion)`, `esVideoAdmitido(tipo, tamano, maximo)`, `DIAS_DE_SONDEO = 30`, `UN_ANO_MS`, `decidirReintento(estado)`.
- `core/envivo/vinculos.ts` (01e): `decidirVinculo({ vinculada, origen, origenRecibeDeOtra, vinculadaEsOrigen })` ⇒ `AppError | null`.
- `core/eventos/envivo.ts` (01b, 01d): nombres de cola `COLA_CLASE_POR_COMENZAR`, `COLA_GRABACION_LISTA`, `COLA_GRABACION_LISTA_FALLIDO`, `COLA_BORRAR_GRABACION_DEL_PROVEEDOR` (y su fallida), `COLA_SONDEAR_GRABACIONES`, y los esquemas zod estrictos de sus datos (solo ids: `{ sesionId }`, `{ grabacionId }`, `{ recordId }`).
- `core/clases/borrado.ts` (01e): sin cambio de firma; el conteo lo arma el adaptador.
- Todas con pruebas unitarias con dobles en memoria (`*.test.ts` junto a cada archivo).

### backend/adapters/
- `adapters/live/` (01a; nuevo): `bbb.ts` (`crearProveedorBbb(opciones, { fetch, reloj })`: arma `${base}/api/${llamada}?${consulta}&checksum=${hash(llamada + consulta + secreto)}` con `node:crypto` y el algoritmo de `BBB_CHECKSUM`; `fetch` con `AbortSignal.timeout(5000)` en las llamadas de la API; lee el XML (DH-15); traduce `returncode=FAILED`, red y tiempo a `AppError` 503 sin la URL; `notFound` de `getMeetingInfo` ⇒ `{ abierta: false, participantes: 0 }`), `index.ts` (`crearProveedorDeAula(opciones | null)`: sin configuración devuelve una implementación que siempre lanza `ENVIVO_NO_DISPONIBLE`), `aviso.ts` (`verificarAvisoDeGrabacion` con `jose`, HS256 con `BBB_SECRET`). Único importador de `fast-xml-parser` (si DH-15 a).
- `adapters/storage/index.ts` (01d): `AlmacenDeObjetos` suma `subirFlujo(clave, cuerpo, { tipo, maximoBytes }) ⇒ Promise<{ tamano }>` con `putObject` de minio por partes (aborta y lanza si pasa del máximo) y `urlDeGrabacion` reutiliza `urlDeDescarga` con `video/mp4` e `inline` o `attachment`.
- `adapters/queue/` (01b, 01d): `colas.ts` suma las colas de §D-7; `index.ts` suma `programar(nombre, cron)` (el `schedule` de pg-boss; solo el worker).
- `adapters/db/` (nuevos): `sesiones-en-vivo.ts` (01b), `salas.ts` (01c), `proximas.ts` (01c), `grabaciones.ts` (01d), `vinculos.ts` (01e); cambian `index.ts` (exporta), `borrado-de-clase.ts` (01e) y el archivo que publica materiales (01e, PB-2 a). `buscarDatosDeInvitacion(salaId, usuarioId)` para el sexto paso (01c).
- `adapters/README.md` (01a): sale `livekit-server-sdk`; entra `live` y, si DH-15 a, `fast-xml-parser`.

### backend/handlers/
- `handlers/envivo/sesiones.ts` (01b, rutas 1 a 5), `handlers/envivo/salas.ts` (01c, rutas 6 a 12), `handlers/envivo/grabaciones.ts` (01d, rutas 13 a 18), `handlers/envivo/vinculos.ts` (01e, rutas 19 a 21); se registran en `app.ts` con `prefix: "/api"` y reciben el proveedor (`proveedor?: ProveedorDeAula | null` en `construirApp`, como `almacen`). Delgados: validan con zod, llaman a `core/` y `adapters/db`, y encolan en los callbacks del adaptador (como el muro). Sin `$queryRaw`, Prisma, roles comparados a mano ni `notifier`.
- `handlers/admin/clases` o el plugin que hoy sirve `conteo-de-borrado` y el `DELETE` (01e): pasa la cola de `CLASE_POR_COMENZAR` y la de `BORRAR_OBJETOS` al adaptador.

### backend/middleware/ (01c)
- `middleware/require-invitacion.ts` (nuevo): sexto paso de las rutas con `:salaId`; valida el uuid (`400 VALIDACION`), pide `buscarDatosDeInvitacion` y decide con `evaluarInvitacion`; deja `request.sala = { id }`.
- `middleware/index.ts`: `pertenencia` admite `"invitacion"`; `pasoDePertenencia` devuelve `requireInvitacion` marcado; `enClaseArchivada` con `"invitacion"` no deja arrancar; `registrarMiddleware` decora `sala`. `middleware/tipos.ts`: `salaDe(request)`.
- `middleware/guarda-de-rutas.ts`: `PasoDeLaCadena` suma `"requireInvitacion"`; una ruta con `:salaId` sin ese sexto paso no arranca (como `:claseId`); `:salaId` nunca junto a `:claseId`.

### backend/workers/
- `workers/envivo.ts` (01d): `registrarConsumidoresDeEnVivo({ proveedor, almacenDeObjetos, log, reloj })`: `SONDEAR_GRABACIONES` (cron `*/10 * * * *`), `GRABACION_LISTA`, `GRABACION_LISTA_FALLIDO`, `BORRAR_GRABACION_DEL_PROVEEDOR` y su fallida. `CLASE_POR_COMENZAR` sin consumidor (NOTIFICACIONES). `worker.ts` lo registra con el proveedor de la configuración.

### §D-7. Colas
| Cola | Encola | Política | Consumidor |
|---|---|---|---|
| `CLASE_POR_COMENZAR` (diferido) | programar o editar el inicio de una sesión o sala (01b, 01c) | la de los avisos (3 reintentos, 7 días, `AVISO_FALLIDO`) | NOTIFICACIONES; termina sin avisar si la sesión ya no existe, cambió su `trabajo_id` o la clase está archivada |
| `SONDEAR_GRABACIONES` (cron, cada 10 min) | el worker (01d) | sin reintentos | registra grabaciones nuevas |
| `GRABACION_LISTA` | el sondeo; en DEPLOY, el aviso (01d) | 3 reintentos, espera 300 s con crecimiento, `expireInSeconds` 3600, 7 días, `GRABACION_LISTA_FALLIDO` | copia y liga |
| `BORRAR_GRABACION_DEL_PROVEEDOR` | `GRABACION_LISTA` al terminar (DH-11) **(Decisión del humano, 2026-11-24: diferido a 30 días tras la copia verificada; §E6.8 b) y punto 1)** | 3 reintentos, 7 días, su fallida (`warn`) | `deleteRecordings` |
| `BORRAR_OBJETOS` (de ADMIN-01) | borrar una grabación o una clase con grabaciones (01d, 01e) | la de hoy | el de hoy |
| `COPIAR_OBJETOS` (de ADMIN-01) | copiar un recurso a una vinculada (01e, PB-2 a) | la de hoy | el de hoy |

### backend/prisma/
- `schema.prisma` y la migración de §D-2 (01b), con los comentarios de lo escrito a mano.

### infra/ y .env.example (01a)
- `infra/docker-compose.yml`: sale el servicio `livekit`. `infra/livekit/livekit.dev.yaml`: se borra. `infra/.env.example`: sale el bloque `LIVEKIT_*` (líneas 29 a 36). Ningún otro cambio en `infra/`. El `infra/.env` local del humano conserva su bloque `LIVEKIT_*` sin efecto (el humano lo borra si quiere; ningún agente lo toca).
- `backend/.env.example`: bloque nuevo, sin valores reales:
  ```
  # Clases en vivo (BigBlueButton por su API, con un proveedor alojado). La URL del servidor y el secreto
  # los da el proveedor; van solo en backend/.env (nunca en el repositorio ni en el frontend). Sin las
  # dos, la API arranca y las clases en vivo responden 503. Las pruebas nunca llaman al proveedor.
  BBB_URL=
  BBB_SECRET=
  # Algoritmo de la suma de verificación: sha256 (recomendado), sha384, sha512 o sha1.
  BBB_CHECKSUM=sha256
  # Personas por sala (alumnos e invitados); los moderadores entran aunque esté llena.
  ENVIVO_CUPO_POR_SALA=50
  # Tamaño máximo de una grabación que se copia al almacén, en MB.
  GRABACION_TAMANO_MAXIMO_MB=4096
  ```
- `config/env.ts`: `BBB_URL` (URL `https`; `http` solo fuera de production), `BBB_SECRET` (texto de 16 o más caracteres), juntas o ninguna (mensaje sin valores, como `STORAGE_*`); `BBB_CHECKSUM` (enum), `ENVIVO_CUPO_POR_SALA` (2 a 300) y `GRABACION_TAMANO_MAXIMO_MB` (1 a 20480), **opcionales y sin `default` en el esquema**: los valores por omisión los pone `config/envivo.ts` (`opcionesDeEnVivo(env)`), así `env.test.ts` ("acepta el mínimo", `toEqual`) no cambia. No obligatorias en production (DH-18).
- `backend/package.json`: el script `envivo:comprobar` (`tsx --env-file-if-exists=.env src/scripts/comprobar-bbb.ts`) y, si DH-15 a, `fast-xml-parser`. `eslint.config.mjs`: sale `livekit-server-sdk` de `libreriasDeInfraestructura` y, si DH-15 a, entra `fast-xml-parser`.

### frontend/
- 01a: se borra `services/liveService.ts`.
- `features/envivo/` (01f, 01h, 01i): `types.ts`, `data.ts` (textos y `TRADUCCION_DE_ERRORES_ENVIVO`), `lib.ts` (`mensajeDeErrorEnVivo`, envoltorio de `lib/errores-de-api.ts`; agrupar y formatear), `hooks.ts`, `en-vivo-view.tsx`, `salas-view.tsx`, `sala-view.tsx`, `grabaciones-admin-view.tsx`, `vinculos-view.tsx`, `components/` (formulario de sesión, fila de sesión, lista de sesiones, formulario de sala, selector de invitados, navegación de "En vivo", tabla de grabaciones, diálogo de borrar grabación, formulario de vínculo).
- `components/en-vivo/` (01f; compartido por `features/envivo` y `features/clases`): `boton-entrar.tsx`, `hooks.ts` (`useEntrarAlAula`: abre la pestaña y pide la entrada), `data.ts`, `types.ts`.
- `services/envivoService.ts` (01f): claves de §D-5.
- `features/clases/` (01f el enlace del encabezado; 01g el bloque de grabaciones, su reproductor y «Próximas clases en vivo»; 01i el conteo del borrado).
- `components/layout/data.ts` (01h): el destino «En vivo» del admin.
- `app/router.tsx` (01f, 01h, 01i): las rutas de §D-5.

## Acceso a datos

Ninguna consulta dentro de un ciclo; las listas se paginan (máximo 100); el SQL crudo, solo parametrizado con `$queryRaw` (nunca `Unsafe`); ningún `FOR KEY SHARE` ni `DELETE FROM`/`TRUNCATE` crudos (los vigilan `*.ataque`, en "Inventarios").

| Consulta | Tablas | Índice | Paginación | Transacción |
|---|---|---|---|---|
| Sesiones de una clase, próximas | `sesiones_en_vivo` | `(clase_id, inicio DESC, id DESC)` leído hacia atrás, con `inicio >= ahora − 300 min` y el filtro del fin programado | 1–100 (20), cursor `(inicio, id)` con posición `cursorInicio` | `instantaneaUnica` (lee la fila del cursor) |
| Sesiones de una clase, pasadas | ídem | ídem, descendente | ídem | ídem |
| Salas del admin | `sesiones_en_vivo` | parcial `sesiones_en_vivo_salas_idx` | ídem | ídem; los invitados de la página, en **una** consulta con `IN` |
| Una sala con sus invitados | `sesiones_en_vivo`, `invitaciones_de_sala`, `clases`, `usuarios` | PK; `invitaciones_de_sala_sesion_id_idx` | invitados acotados (≤ 250) | `instantaneaUnica` |
| Sexto paso de una sala | `sesiones_en_vivo`, `invitaciones_de_sala`, `inscripciones`, `maestros_de_clase`, `clases` | PK; parciales de invitaciones; PK de `inscripciones` y de `maestros_de_clase` | — | una sola consulta con `EXISTS` |
| «Próximas» del alumno o maestro | `sesiones_en_vivo` + `inscripciones` o `maestros_de_clase` + `invitaciones_de_sala` | `(clase_id, inicio…)`; `inscripciones (usuario_id, …)`; `maestros_de_clase (maestro_id, …)`; parciales de invitaciones | `LIMIT 20`, sin cursor (ventana fija de 7 días) | una `$queryRaw` con `UNION ALL` |
| Sondeo: sesiones abiertas en 30 días | `sesiones_en_vivo` | parcial `sesiones_en_vivo_abiertas_idx` | por bloques de 50 `meetingID` hacia el proveedor (red, no base) | lectura simple |
| Registrar grabaciones | `grabaciones`, `sesiones_en_vivo` | `meeting_id` único; `record_id` único | lote del sondeo | escritura con `encolarVarios` |
| Grabaciones de una clase | `grabaciones_de_clase` + `grabaciones` | `(clase_id, grabada_en DESC, grabacion_id DESC)` | 1–100 (20), cursor `(grabada_en, id)` sin posición (la clave no cambia) | `instantaneaUnica` |
| URL de una grabación | `grabaciones_de_clase` + `grabaciones` | PK `(clase_id, grabacion_id)` | — | lectura simple |
| Grabaciones del admin | `grabaciones`; sus clases en **una** consulta con `IN` | `(grabada_en DESC, id DESC)` | 1–100 (50) | `instantaneaUnica` |
| Uso | `grabaciones` | recorrido de la tabla (cientos o miles de filas; agregado, no contador guardado) | — | lectura simple |
| Vínculos | `clases_vinculadas` + `clases` | PK y `origen_id` | 1–100 (50) | `instantaneaUnica` |
| Referencias al vincular o al quedar lista | `grabaciones_de_clase`, `clases_vinculadas` | PK; `origen_id` | — | un `INSERT … SELECT` en la transacción |
| Conteo y borrado de una clase | `grabaciones_de_clase`, `grabaciones`, `sesiones_en_vivo` | `grabacion_id`; `(clase_id, …)`; `sesion_id` | — | dentro de las transacciones de ADMIN-01 |

Lecturas nuevas con `instantaneaUnica: true` (la cuenta del texto la fija `lecturas-fx-r1.ataque`, C-n abajo): `sesiones-en-vivo.ts` 1 (01b), `salas.ts` 2 (01c), `grabaciones.ts` 2 (01d), `vinculos.ts` 1 (01e), y `borrado-de-clase.ts` sigue en 1. El programador declara el número exacto de cada archivo en su resumen y el C-n se escribe con ese número.

## Autorización

| Ruta (§D-3) | Alumno inscrito | Alumno restringido | Maestro de la clase | Maestro ajeno | Admin | Clase archivada |
|---|---|---|---|---|---|---|
| 1 listar sesiones | sí | 403 `ACCESO_RESTRINGIDO` | sí | 403 `SIN_ACCESO_A_LA_CLASE` | sí | maestro y admin leen; alumno 409 |
| 2–4 programar, editar, cancelar | 403 `ROL_NO_PERMITIDO` | 403 | sí | 403 | sí | 409 para todos |
| 5 entrar a una sesión | sí, asistente, si está abierta | 403 | sí, moderador | 403 | sí, moderador | 409 para todos |
| 6, 7 salas (lista, crear) | 403 | 403 | 403 | — | sí | — |
| 8–10 una sala | 403 | 403 | 403 | — | sí (si existe) | — |
| 11 entrar a una sala | si está invitado (directo o por una clase activa) | 403 | si está invitado | 403 `SIN_ACCESO_A_LA_SALA` | sí, moderador | una clase archivada no invita |
| 12 próximas | las suyas | 403 | las suyas | — | 403 `ROL_NO_PERMITIDO` | no lista sesiones de archivadas |
| 13, 14 grabaciones de una clase | sí | 403 | sí | 403 | sí | maestro y admin; alumno 409 |
| 15–18 grabaciones del admin | 403 | 403 | 403 | — | sí | — |
| 19–21 vínculos | 403 | 403 | 403 | — | sí | 20 cerrada; 21 `gestion` |
- **Campos que se omiten:** nadie recibe `meetingId`, `recordId`, `clave_objeto`, `trabajo_id`, correos, estado de pago ni restricción. El alumno no recibe `version`, `puedeGestionar` ni `puedeIniciar` verdaderos. Las personas invitadas de una sala llevan nombre y rol, nunca correo.
- **Clase inexistente o ajena:** el mismo 403 que hoy, antes del 409 de archivada (ADMIN-01). **Sala inexistente o ajena:** el mismo 403.

## Subentregas

Orden de `CLAUDE.md` (shared → core → migración → adapters → handlers → workers → features). Corte por tamaño (unos 30 archivos, decisión del humano del 2026-11-04), con los archivos de cada una contados abajo. Los de `docs/trabajo/` y los documentos que el orquestador transcribe al cierre no cuentan.

**(Enmienda 6: orden nuevo 01f → 01g1 → 01h; 01g se parte en 01g1 («Próximas») y 01g2 (bloque «Grabaciones»); 01d, 01e, 01g2 y 01i en espera del proveedor. Ver §E6.1 a §E6.3.)**

**(Enmienda 1; N-17 y N-25: conteos vigentes 01a ~23 + 8 documentos, 01b 28, 01c 29, 01d ~32, 01e ~31; al cerrar 01a corren también la suite completa del frontend. Ver §E1.7.)**

| Sub. | Contenido | Archivos | Suite del backend (PA-3) | `shared/` (verificar los dos paquetes) |
|---|---|---|---|---|
| 01a | Retiro de LiveKit, configuración, puerto, adaptador, doble, script | ~24 + 7 documentos de transición | sí | no |
| 01b | Migración, sesiones de una clase, entrada, `CLASE_POR_COMENZAR` | ~27 | sí | **sí** |
| 01c | Salas, sexto paso, «Próximas» | ~25 | sí | **sí** |
| 01d | Grabaciones (espera PB-1 y §D-1) | ~30 | sí | **sí** |
| 01e | Vínculos, borrado con grabaciones, recursos compartidos (espera PB-2) | ~27 | sí | **sí** |
| 01f | "Clases en vivo" de la clase | ~28 | no | no |
| 01g | Bloque "Grabaciones" en Recursos y «Próximas clases en vivo» | ~27 | no | no |
| 01h | "En vivo" del admin: salas | ~28 | no | no |
| 01i | Grabaciones y vínculos del admin; el conteo del borrado | ~26 | no | no |

Por qué no menos cortes: 01b y 01c juntas pasan de 50; 01d y 01e, de 55; el frontend son cuatro vistas grandes, cada una con sus pruebas y sus C-n. Por qué no más: cada una cierra algo usable y probado por sí sola.

### §D-R0. Reglas comunes a todas las subentregas
**(Enmienda 1; N-04 y N-07: se suman la regla de los archivos de entorno, literal en §E1.4, y las palabras prohibidas en los comentarios, §E1.7. Conteos y listas cerradas corregidos en §E1.7 (N-01, N-12, N-13, N-15, N-17, N-25).)**
- **Comprobación de arranque del tester** (ronda 0), como en FORO-01: corre la suite del módulo sobre el árbol del programador y confirma que lo rojo es exactamente lo de la lista cerrada y los C-n. Si una prueba no inventariada se pone roja, **PARADA** y enmienda corta.
- **Enmienda corta de arranque en las subentregas de frontend (01f a 01i) y en 01d:** su base cambia con cada commit y con la Enmienda de §D-1. Antes de que el programador empiece, el arquitecto repasa sus inventarios contra el árbol de ese momento (las 48 pruebas de `frontend/src` que leen el código, los C-n con cifras, la lista cerrada por grep) y fija los textos nuevos para la aprobación del humano (como DH-19 de FORO-01). Lo que este plan ya trae de esas subentregas es el diseño y los inventarios hoy visibles.
- **Restricciones que vigilan pruebas existentes** (cada una con su prueba; aplican a todo archivo nuevo o cambiado):
  - Backend: ningún `FOR KEY SHARE` (`temas-01a-r1.ataque.test.ts:985`, `hilo-01c-r1.ataque.test.ts:718`); `bloquearClase` solo se define en `bloqueo-clase.ts` (ídem); ningún `$queryRawUnsafe`/`$executeRawUnsafe` (`temas-01a-r3.ataque.test.ts:426`, `arquitectura-cuentas-r1.ataque.test.ts:69`); ningún `DELETE FROM` ni `TRUNCATE`, **tampoco en un comentario** (`lecturas-fx-r2.ataque.test.ts:976`, lee el texto crudo); nadie fuera de `adapters/db` nombra `enTransaccion`, `instantaneaUnica`, `isolationLevel` ni `RepeatableRead`, tampoco en comentarios (`lecturas-fx-r1.ataque.test.ts:758`); `handlers/`, `middleware/` y `workers/` no llaman a `obtenerDb(` ni importan `adapters/db/cliente` (`arquitectura-cuentas-r1.ataque.test.ts:82`); `pg-boss` solo en `adapters/queue/index.ts` (`:50`); ningún archivo nuevo de `workers/` o `core/eventos/` usa `console.` ni dice `estadoPago` (`:100`); solo `core/eventos/avisos-de-clase.ts`, `adapters/queue/colas.ts`, `handlers/clases/muro.ts` y `handlers/tareas/hilo-privado.ts` nombran `COLA_PUBLICACION_CREADA`, `COLA_MATERIAL_CREADO`, `COLA_COMENTARIO_CREADO` o `COLA_AVISO_FALLIDO` (`muro-c-r1.ataque.test.ts:633`): `CLASE_POR_COMENZAR` toma `AVISO_FALLIDO` de fallidos **solo** en `colas.ts`, y en 01e las copias de recursos se encolan desde `handlers/clases/muro.ts` con `colaDePublicacion`; nadie escribe en `notificaciones` (`tareas-01b-r1.ataque.test.ts:788`); un solo `.$transaction(` (en `cliente.ts`), ningún `.addHook(` fuera de `app.ts` y la guarda, y ningún `.addContentTypeParser(` ni otro método bloqueado (`higiene-de-pruebas.integracion.test.ts:229`, `:291`, `:305`; por eso DH-14 a); toda prueba nueva que pida un bloqueo de tabla lleva `NOWAIT` (`:122`); ningún mensaje del backend con prefijo sigue con otro nombre en camelCase pegado a dos puntos (`frontend/src/lib/errores-ch3-r2.ataque.test.ts:276`); los mensajes de validación, en español (`muro-c-r1.ataque.test.ts:1080`, por analogía).
  - Frontend: lo de §E9.4 y §E12.2 del plan de FORO-01, que sigue vigente; en particular, ningún formulario nuevo usa `if (<m>.isError) <m>.reset()` (la lista cerrada de `lib/estatico-ch3-r2.ataque.test.ts:173`): el error del servidor vive en el estado del formulario y la validación local lo reemplaza (`CLAUDE.md` › Formularios); ningún `.tsx` escribe «Ocultar», tampoco en un comentario (`components/layout/estatico-r1.ataque.test.ts`); ni `fixed`, `animate-`, valores arbitrarios fuera de su lista, `<a href="…">` literal; `features/clases` no copia la expresión de ruta ni usa `.split(":")` o `new RegExp(`, tampoco en comentarios (`features/clases/errores-ch3-r1.ataque.test.ts`), no lee `.puedeBorrar` ni `.administracion` y no llama a `perspectivaDeRuta(` (`features/clases/estatico-02c-r1.ataque.test.ts`); toda mutación nueva vive en un manejador con nombre y su guarda con ref (`lib/guardas-de-doble-clic-estatico.test.ts`, `lib/guardas-ch4-r1.ataque.test.ts`), los «Ver más» con `fetchNextPage({ cancelRefetch: false })` y `enEspera={isFetching}`, sin leer `isFetchingNextPage`; ningún `.refetch(` sin `{ cancelRefetch: false }`; ninguna vista nueva fija una conducta solo con la vista montada (lo de la vista desmontada va en la matriz).

### ENVIVO-01a · retiro de LiveKit, configuración y adaptador
**Se toca** (24 + documentos):
1. `infra/docker-compose.yml` (sale `livekit`)
2. `infra/livekit/livekit.dev.yaml` (**se borra**)
3. `infra/.env.example` (sale `LIVEKIT_*`)
4. `eslint.config.mjs` (sale `livekit-server-sdk`; entra `fast-xml-parser` con DH-15 a)
5. `README.md` (la guía del entorno: sin LiveKit; cómo se ponen `BBB_URL` y `BBB_SECRET` sin escribirlos en ningún archivo versionado)
6. `backend/.env.example`
7. `backend/package.json` (script `envivo:comprobar`; `fast-xml-parser` con DH-15 a, **dependencia nueva, con confirmación**)
8. `package-lock.json` (solo con DH-15 a)
9. `backend/src/config/env.ts`
10. `backend/src/config/env.test.ts` (solo casos nuevos al final; ningún caso existente cambia)
11. `backend/src/config/envivo.ts` (nuevo)
12. `backend/src/config/envivo.test.ts` (nuevo)
13. `backend/src/core/envivo/proveedor.ts` (nuevo)
14. `backend/src/adapters/live/bbb.ts` (nuevo)
15. ~~`backend/src/adapters/live/aviso.ts` (nuevo)~~ **(Enmienda 1; N-32: sale; va a DEPLOY. Entra `backend/test/setup.ts`, N-15)**
16. `backend/src/adapters/live/index.ts` (nuevo)
17. `backend/src/adapters/live/bbb.test.ts` (nuevo; con muestras XML escritas en la prueba)
18. ~~`backend/src/adapters/live/aviso.test.ts` (nuevo)~~ **(Enmienda 1; N-32: sale)**
19. `backend/src/adapters/README.md`
20. `backend/src/scripts/comprobar-bbb.ts` (nuevo)
21. `backend/src/scripts/comprobar-bbb.test.ts` (nuevo; con `fetch` falso)
22. `backend/test/proveedor-de-aula-en-memoria.ts` (nuevo: el doble)
23. `backend/test/envivo-sin-livekit.test.ts` (nuevo; lee archivos: ver inventario)
24. `frontend/src/services/liveService.ts` (**se borra**)
- **Documentos de transición (DH-03 a de DOCS-05), los transcribe el orquestador con la autorización del humano y van en el commit de 01a:** `AGENTS.md` (regla 1 sin `livekit-server-sdk` y con `fast-xml-parser` si DH-15 a; "Comandos": `docker compose up -d` sin "también levanta el LiveKit…"; "Estructura": `infra/` sin `livekit/`), `CLAUDE.md` (`/infra` y `services/liveService.ts`; lista de `adapters/`), `docs/ARCHITECTURE-ESSENTIALS.md` ("Capas" y la línea de `dev` de "Clases en vivo"), `docs/ARCHITECTURE.md` (§1, §4 "Contenedores", §5, §12 "Desarrollo"), `.claude/agents/tester.md:84`, `docs/ESTADO.md` (§5, la nota del servicio `livekit`; y la fila de §3 que se cierra). El texto literal va en "Documentos a actualizar al cierre", grupo 01a.
- `docs/trabajo/ENVIVO-01-clases-en-vivo/comprobaciones.md` (nuevo, después del commit; §D-1).

**No se toca:** todo lo demás; en particular `backend/src/app.ts`, `server.ts`, `worker.ts`, `middleware/`, `adapters/auth`, `adapters/db`, `schema.prisma`, `shared/`, toda `*.ataque`, `config/env.ataque.test.ts`, `infra/` fuera de los tres archivos, `.claude/` salvo la línea de `tester.md` que transcribe el orquestador.

**Lista cerrada de pruebas normales que cambian:** ninguna (`env.test.ts` solo suma casos). Grep hecho: `rg -n "livekit|LiveKit|liveService" backend frontend shared --glob "*.test.*"` → 0; `rg -n "toEqual\(" backend/src/config/env.test.ts` → las líneas 22, 220, 247, 257, 312 y 339, que no cambian con variables opcionales sin `default` (S: `toEqual` ignora las propiedades `undefined`).

**C-n:** ninguno.

**Vigiladas** (si una se pone roja, PARADA): `config/env.ataque.test.ts` (DH-18 a la deja verde), `config/correo.test.ts`, `api-real.ataque.test.ts`, `arquitectura-cuentas-r1.ataque.test.ts` (la lista de dependencias prohibidas no incluye `fast-xml-parser`), `guarda-clase-r1.ataque.test.ts:89` y `guarda-clase-r2.ataque.test.ts:177` (corren ESLint con `eslint.config.mjs`), `higiene-de-pruebas.integracion.test.ts`, `temas-01a-r3.ataque.test.ts`.

**Inventarios (regla de FORO-01):** (1) Pruebas que leen el código, desde las pruebas: `rg -l "readFileSync|readdirSync|import\.meta\.glob|\?raw" backend frontend/src` da 41 en `backend/` y 48 en `frontend/src`; de ellas, leen `eslint.config.mjs` las dos de `guarda-clase` (vigiladas), leen `backend/src` entero las de la viñeta de restricciones (vigiladas), y ninguna lee `infra/`, `README.md` ni `services/liveService.ts`. La prueba nueva `envivo-sin-livekit.test.ts` lee `infra/docker-compose.yml`, `infra/.env.example`, `eslint.config.mjs`, `backend/src` y `frontend/src` y afirma que no aparece `livekit` (sin distinguir mayúsculas) fuera de `docs/`. (2) a (6): no aplican (sin vistas, sin claves, sin listas paginadas).

### ENVIVO-01b · migración, sesiones de una clase y entrada
**Se toca** (27):
1. `backend/prisma/schema.prisma` · 2. `backend/prisma/migrations/<fecha>_envivo_01_clases_en_vivo/migration.sql` (**PARADA**: SQL a la vista y confirmación escrita antes de `prisma migrate dev`)
3. `shared/src/envivo.ts` (nuevo) · 4. `shared/src/index.ts`
5. `backend/src/core/envivo/sesiones.ts` · 6. su `.test.ts`
7. `backend/src/core/envivo/entrada.ts` · 8. su `.test.ts`
9. `backend/src/core/eventos/envivo.ts` · 10. su `.test.ts`
11. `backend/src/adapters/db/sesiones-en-vivo.ts` · 12. `backend/src/adapters/db/index.ts`
13. `backend/src/adapters/queue/colas.ts` (`CLASE_POR_COMENZAR` con la política de los avisos)
14. `backend/src/handlers/envivo/sesiones.ts` · 15. `backend/src/app.ts` (registra el plugin; `proveedor` opcional en `construirApp`, como `almacen`)
16. `backend/test/ayudas-envivo.ts` · 17. `backend/test/proveedor-de-aula-en-memoria.ts` (si hace falta ampliarlo)
18. `backend/test/migracion-envivo-01.integracion.test.ts` · 19. `backend/test/envivo-sesiones.integracion.test.ts` · 20. `backend/test/envivo-sesiones-autorizacion.integracion.test.ts` · 21. `backend/test/envivo-entrada.integracion.test.ts`
22. `backend/test/sesiones-y-cadena.ataque.test.ts` (C-1) · 23. `backend/test/lecturas-fx-r1.ataque.test.ts` (C-2) · 24. `backend/test/lecturas-fx-r2.ataque.test.ts` (C-3) · 25. `frontend/src/lib/errores-ch3-r2.ataque.test.ts` (C-4)
26. `backend/test/clases-archivadas-matriz.integracion.test.ts` (lista cerrada)
27. `backend/src/handlers/README.md` y `backend/src/adapters/README.md` (las rutas y el adaptador nuevos; cuentan como uno por ser la misma nota)

**No se toca:** `middleware/`, `adapters/auth`, `adapters/db/borrado-de-clase.ts` (01e), `infra/`, el frontend salvo la línea del C-4, toda otra `*.ataque`.

**Lista cerrada de pruebas normales que cambian (grep):**
- `backend/test/clases-archivadas-matriz.integracion.test.ts`, la tabla `TABLA` de ADM-1A09 (a) (`rg -n "const TABLA" backend/test/clases-archivadas-matriz.integracion.test.ts`): suma `GET` y `HEAD /api/clases/:claseId/sesiones-en-vivo` → `lectura`; `POST /api/clases/:claseId/sesiones-en-vivo`, `PUT` y `DELETE …/:sesionId` y `POST …/:sesionId/entrada` → `cerrada`.
- Ninguna otra: `rg -n "sesiones-en-vivo|sesionId|CLASE_POR_COMENZAR" backend frontend shared --glob "*.test.*"` → 0. **(Enmienda 1; N-01 y N-23: la afirmación era falsa para `sesionId` y faltaba E6; 01b queda sin SQL etiquetado y E6 no cambia; el parámetro pasa a `:sesionEnVivoId`. Ver §E1.7.)**

**C-n (texto literal):**
- **C-1** `backend/test/sesiones-y-cadena.ataque.test.ts`: antes de `it("bajo /api solo existen…` se agrega el comentario «// ENVIVO-01b, C-1 (§D-3, rutas 1 a 5): se agregan exactamente las 6 entradas de las sesiones en vivo de una clase: GET y HEAD de /api/clases/:claseId/sesiones-en-vivo; POST de la misma; PUT y DELETE de /api/clases/:claseId/sesiones-en-vivo/:sesionId; POST de /api/clases/:claseId/sesiones-en-vivo/:sesionId/entrada. Ninguna crea cuentas ni cambia roles y ninguna es pública.»; el título del `it` suma «, ENVIVO-01b» a la lista de encargos; y la lista ordenada suma, en su lugar alfabético, `"DELETE /api/clases/:claseId/sesiones-en-vivo/:sesionId"`, `"GET /api/clases/:claseId/sesiones-en-vivo"`, `"HEAD /api/clases/:claseId/sesiones-en-vivo"`, `"POST /api/clases/:claseId/sesiones-en-vivo"`, `"POST /api/clases/:claseId/sesiones-en-vivo/:sesionId/entrada"`, `"PUT /api/clases/:claseId/sesiones-en-vivo/:sesionId"`.
- **C-2** `backend/test/lecturas-fx-r1.ataque.test.ts:805`: la lista suma `"adapters/db/sesiones-en-vivo.ts:<n>"` con el comentario «// ENVIVO-01b, C-2 (§"Acceso a datos"): listarSesiones corre en la instantánea única (lee la fila del cursor). El conteo es del texto del archivo; el número lo declara el programador.», y el título del `it` cambia «veintinueve lecturas» por la cifra nueva con «, una de sesiones en vivo» en la enumeración.
- **C-3** `backend/test/lecturas-fx-r2.ataque.test.ts:988`: la lista suma `"sesionEnVivo"` con «// ENVIVO-01b, C-3 (§D-4): cancelar una clase en vivo borra su fila con Prisma.», y el título suma «sesiones en vivo» a la enumeración.
- **C-4** `frontend/src/lib/errores-ch3-r2.ataque.test.ts:231`: `INVENTARIO` suma `"sesionId"` con «// ENVIVO-01b, C-4 (§"Cambios por capa", shared): el prefijo de shared/src/envivo.ts; quitarRutaDelMensaje deja texto legible.».

**Vigiladas:** `clases-archivadas-r1.ataque.test.ts` ADM-T1A09 (recorre toda ruta con `:claseId`; las cinco nuevas deben dar 403 al ajeno, al restringido y al de cambio pendiente, y 401 sin token), `gestion-clases-autorizacion.integracion.test.ts` PR-2A24 (`RUTAS_PUBLICAS` sigue en 10), `movimientos-inscripcion.integracion.test.ts` PR-B16g, `recursos-autorizacion.integracion.test.ts` CL3-A18, las de migraciones anteriores (aplican hasta la suya), `higiene-de-pruebas`, `arquitectura-cuentas-r1`, `temas-01a-r1`, `temas-01a-r3`, `hilo-01c-r1`, `muro-c-r1`, `tareas-01b-r1`. Y la suite del frontend completa al cerrar (toca `shared/`).

**Inventarios:** (1) las pruebas que leen código: las 41 del backend, por su patrón contra `sesiones-en-vivo.ts`, `handlers/envivo/sesiones.ts`, `core/envivo/*` y `core/eventos/envivo.ts` (resultado: las cuatro de los C-n; las demás, restricciones de §D-R0); `frontend/src/lib/errores-ch3-r2.ataque.test.ts` por `shared/src/envivo.ts` (C-4). (2) Conducta por conteo de peticiones o de filas: `foros-01a-r1-archivada.ataque.test.ts:238` (`escrituras` = 10) cuenta solo escrituras del foro: no le afecta. (3) a (6): sin vistas en 01b.

### ENVIVO-01c · salas del administrador y «Próximas»
**(Enmienda 4: lo vigente de 01c está en §E4: "Se toca" (28), C-5 a C-8 y E6 con texto literal, inventarios, requisitos y pruebas VIVO-1C30 a VIVO-1C34.)**
**Se toca** (25): `shared/src/envivo.ts`, `shared/src/index.ts`; `backend/src/core/envivo/salas.ts` y su prueba; `backend/src/core/envivo/entrada.ts` y su prueba (variantes de sala); `backend/src/middleware/require-invitacion.ts` (nuevo), `middleware/index.ts`, `middleware/tipos.ts`, `middleware/guarda-de-rutas.ts`, `middleware/index.test.ts` (casos nuevos al final); `backend/src/adapters/db/salas.ts`, `adapters/db/proximas.ts`, `adapters/db/index.ts`; `backend/src/handlers/envivo/salas.ts`, `app.ts`; `backend/test/ayudas-envivo.ts`; `backend/test/envivo-salas.integracion.test.ts`, `envivo-salas-autorizacion.integracion.test.ts`, `envivo-proximas.integracion.test.ts`, `guarda-sala.integracion.test.ts` (nuevas); C-5 a C-8 (abajo).

**No se toca:** `adapters/auth`, `with-access.ts`, `require-membership.ts`, `require-ownership.ts`, `pertenencia.ts`, `rutas-publicas.ts`, toda otra `*.ataque`.

**Lista cerrada (Enmienda 1; N-01: entra E6 de `bloqueo-usuario.integracion.test.ts:696`, por `proximas.ts`; §E1.7):** antes decía «ninguna normal» (`rg -n "salaId|/admin/salas|envivo/proximas|requireInvitacion" backend frontend shared --glob "*.test.*"` → 0; `middleware/index.test.ts:55-56` afirma las dos marcas de hoy y no cambia).

**C-n:**
- **C-5** `sesiones-y-cadena.ataque.test.ts`: comentario «// ENVIVO-01c, C-5 (§D-3, rutas 6 a 12): se agregan exactamente las 10 entradas de las salas y «Próximas»: GET, HEAD y POST de /api/admin/salas; GET, HEAD, PUT y DELETE de /api/admin/salas/:salaId; POST de /api/envivo/salas/:salaId/entrada; GET y HEAD de /api/envivo/proximas. Ninguna crea cuentas ni cambia roles y ninguna es pública.»; el título suma «ENVIVO-01c»; la lista suma esas diez entradas en orden.
- **C-6** `lecturas-fx-r1.ataque.test.ts:805`: suma `"adapters/db/salas.ts:<n>"` («// ENVIVO-01c, C-6: listarSalas y leerSala corren en la instantánea única.») y actualiza la cifra del título.
- **C-7** `lecturas-fx-r2.ataque.test.ts:988`: suma `"invitacionDeSala"` («// ENVIVO-01c, C-7 (§D-4): editar una sala reemplaza sus invitaciones con deleteMany.») y el título suma «invitaciones de sala».
- **C-8** `frontend/src/lib/errores-ch3-r2.ataque.test.ts:231`: `INVENTARIO` suma `"salaId"` («// ENVIVO-01c, C-8: el prefijo de shared/src/envivo.ts.»).

**Vigiladas:** todas las de guarda (`guarda-ch-r1`, `-r2`, `-r3`, `guarda-r2`, `guarda-clase-r1`, `-r2`, `nombres-guarda-r3`, `sexto-paso-02a-r1`, `guarda-todas-las-rutas`, `middleware-orden`), `middleware/index.test.ts`, ADM-T1A09 (las rutas de sala no llevan `:claseId`), PR-2A24.

**Inventarios:** (1) las pruebas que leen `middleware/` (`guarda-clase-r1`/`-r2` corren ESLint; `higiene-de-pruebas` lee todo `src/`): restricciones de §D-R0, en especial ningún `.addHook(` en `require-invitacion.ts`. (2)–(6): sin vistas.

### ENVIVO-01d · grabaciones (espera PB-1 y §D-1)
**(Decisión del humano, 2026-11-25: ya no espera; sondeo principal, reproductor provisional por omisión y el MP4 detrás de un puerto propio sin implementación; manda §E8.9 hasta su enmienda de arranque.)** **(Enmienda de arranque de 01d, 2026-11-30: manda §E-01d, con 30 archivos, C-33 a C-36, las rutas 13, 14 (ahora `…/reproduccion`), 15 y 17, y la copia según DH-27.)**
**Se toca** (30, con PB-1 a): `shared/src/envivo.ts`, `shared/src/index.ts`; `core/envivo/grabaciones.ts` y su prueba; `core/eventos/envivo.ts` y su prueba; `core/archivos/objetos.ts` (un puerto **nuevo y separado**, `SubidaDeObjetos`, con `subirFlujo`; `AlmacenDeObjetos` y `ClienteDeObjetos` **no cambian**, porque los dobles de `adapters/storage/objetos-r1.ataque.test.ts` y `-r2` implementan esas interfaces y dejarían de compilar); `adapters/storage/index.ts` (`crearSubidaDeObjetos`) y `adapters/storage/objetos.test.ts` (casos nuevos al final); `adapters/live/bbb.ts` y `bbb.test.ts` (`abrirVideo`, `borrarGrabacion`); `adapters/queue/index.ts` (`programar`) y `colas.ts`; `adapters/db/grabaciones.ts`, `adapters/db/index.ts`; `handlers/envivo/grabaciones.ts`, `app.ts`; `workers/envivo.ts`, `worker.ts`; `backend/test/proveedor-de-aula-en-memoria.ts`, `backend/test/ayudas-envivo.ts`; `backend/test/envivo-grabaciones.integracion.test.ts`, `envivo-grabaciones-autorizacion.integracion.test.ts`, `worker-envivo.integracion.test.ts`; C-9 a C-12; `clases-archivadas-matriz.integracion.test.ts` (lista cerrada: rutas 13 y 14, `lectura`).

**No se toca:** `crearAlmacen`, `crearAlmacenDeObjetos`, `workers/objetos.ts`, `adapters/db/archivos.ts`, `adapters/db/copias-de-archivos.ts`, `middleware/`, toda otra `*.ataque`.

**C-n:** **C-9** `sesiones-y-cadena.ataque` (rutas 13 a 18: GET y HEAD de `/api/clases/:claseId/grabaciones`, POST de `…/grabaciones/:grabacionId/url`, GET y HEAD de `/api/admin/grabaciones` y de `/api/admin/grabaciones/uso`, DELETE de `/api/admin/grabaciones/:grabacionId`, POST de `…/:grabacionId/reintentar`; 9 entradas); **C-10** `lecturas-fx-r1` (`"adapters/db/grabaciones.ts:<n>"`); **C-11** `lecturas-fx-r2` (`"grabacion"`, borrar una grabación); **C-12** `errores-ch3-r2` (`"grabacionId"`). Con el mismo formato de comentario de C-1 a C-8.

**Vigiladas:** `adapters/storage/objetos-r1.ataque.test.ts` y `-r2` (las interfaces no cambian), `objetos-reintento-r2.ataque.test.ts`, `borrado-duplicado-r1`/`-r2`, `worker-r1`/`-r2`/`worker-03c-r1` (las colas de correo no cambian), `logs-*` (ninguna línea nueva lleva URL firmadas).

**Inventarios:** (1) además de las del backend, `arquitectura-cuentas-r1.ataque.test.ts:100` (los archivos nuevos de `workers/` y `core/eventos/`, sin `console.` ni `estadoPago`). (2) Conducta por conteo: las pruebas de `worker-consumidor` y `worker-correo-de-cuenta` usan colas propias (N-06): el consumidor nuevo se registra con sus colas como parámetro, como `registrarConsumidores`, para no competir.

### ENVIVO-01e · clases vinculadas, borrado con grabaciones y recursos compartidos (espera PB-2)
**Se toca** (27, con PB-2 a): `shared/src/envivo.ts`, `shared/src/clases.ts` (`conteoDeBorradoRespuestaSchema`), `shared/src/index.ts`; `core/envivo/vinculos.ts` y su prueba; `core/envivo/recursos-compartidos.ts` y su prueba (el tema de la copia por nombre, con `claveDeNombre`); `adapters/db/vinculos.ts`, `adapters/db/borrado-de-clase.ts`, `adapters/db/grabaciones.ts`, `adapters/db/publicaciones.ts` (las copias, dentro de `crearPublicacion` y solo para un material del bloque de aprendizaje de una clase con vinculadas), `adapters/db/index.ts`; `handlers/envivo/vinculos.ts`, `handlers/clases/gestion.ts` (pasa las dos colas nuevas al borrado), `handlers/clases/muro.ts` (encola `COPIAR_OBJETOS` y `MATERIAL_CREADO` de las copias en su callback), `app.ts`; `backend/test/envivo-vinculos.integracion.test.ts`, `envivo-vinculos-autorizacion.integracion.test.ts`, `envivo-borrado-de-clase.integracion.test.ts`, `envivo-recursos-compartidos.integracion.test.ts`; C-13 a C-16; listas cerradas (abajo).

**Lista cerrada (grep `rg -n "archivos: 1,|conteoDeBorradoRespuestaSchema.parse|calificaciones: \d+, archivos" backend/test frontend/src`):**
- `backend/test/borrado-de-clase.integracion.test.ts:213-219` (`toEqual` del conteo): suma `grabacionesQueSeBorran: 0, grabacionesQueSeConservan: 0`.
- `frontend/src/features/clases/clases-admin-01c.test.tsx:82`, `:504` y `:508` (los dobles del conteo): suman los dos campos con 0 (la frase del diálogo no cambia hasta 01i).
- `backend/test/clases-archivadas-matriz.integracion.test.ts` `TABLA`: `PUT /api/admin/clases/:claseId/vinculo` → `cerrada`; `DELETE` → `gestion`.

**C-n:** **C-13** `borrado-duplicado-r1.ataque.test.ts:251-257`: el `toEqual` suma `grabacionesQueSeBorran: 0,` y `grabacionesQueSeConservan: 0,` después de `archivos: 1,`, con «// ENVIVO-01e, C-13 (DH-10): el conteo distingue las grabaciones que se borran de las que se conservan; esta clase no tiene ninguna.»; **C-14** `sesiones-y-cadena.ataque` (rutas 19 a 21: GET y HEAD de `/api/admin/vinculos`, PUT y DELETE de `/api/admin/clases/:claseId/vinculo`; 4 entradas); **C-15** `lecturas-fx-r1` (`"adapters/db/vinculos.ts:<n>"`; `borrado-de-clase.ts` **sigue en 1**: el conteo nuevo va dentro de la misma lectura); **C-16** `lecturas-fx-r2` (`"claseVinculada"`, quitar un vínculo).

**Vigiladas:** las de borrado y duplicado de ADMIN-01 (`borrado-duplicado-*`, `borrado-de-clase`, `objetos-*`), las de recursos y muro de CLASES-03 (`recursos-clases03a-r1`/`-r2`, `muro-c-r1`/`-r2`, `lecturas-fx-r2:918`, que fija que solo `handlers/clases/muro.ts` llama a `listarPublicaciones` y `listarComentarios` con un argumento: 01e no los llama), las de foros que cuentan el borrado (`foros-admin-01`, `foros-01a-r1-tipo-y-validacion`, `foros-01b-r1-borrado-carreras`: usan `toMatchObject`, no les afecta). Suite del frontend completa al cerrar (toca `shared/`).

**Inventarios:** (3) mutaciones que cambian lo que muestra una vista: publicar un recurso de aprendizaje en una clase de origen cambia "Recursos" de sus vinculadas. En el navegador de quien publica (el admin), la caché de la vinculada se renueva al volver a abrirla (`staleTime` de `app/providers.tsx`); no se agrega invalidación en el frontend en este encargo (R-12).

### ENVIVO-01f · "Clases en vivo" de la clase (frontend)
**(Enmienda 6, parte B: manda §E6.B, con su "Se toca" de 31 archivos, C-22 a C-26 y las pruebas VIVO-1F01 a VIVO-1F28.)**
**Se toca** (~28): `features/envivo/{types,data,lib,hooks}.ts`, `features/envivo/en-vivo-view.tsx`, `features/envivo/components/{formulario-sesion,fila-de-sesion,lista-de-sesiones}.tsx`; `components/en-vivo/{boton-entrar.tsx,hooks.ts,data.ts,types.ts}`; `services/envivoService.ts`; `app/router.tsx` (la ruta `en-vivo` en las tres perspectivas); `features/clases/components/encabezado-clase.tsx` y `features/clases/data.ts` (el enlace y su texto); `docs/DESIGN.md` (§7.35, primera parte, y la remisión de §7.16); pruebas nuevas (`features/envivo/en-vivo-01f.test.tsx`, `formulario-sesion-01f.test.tsx`, `entrar-01f.test.tsx`, `errores-01f.test.ts`, `caminos-01f.test.tsx`); C-n de `styles/clases-r1.ataque.test.ts` (V-06: de 99 a 99 + los `enEspera=` nuevos, con su fila en `fijos`); la lista cerrada que dé el repaso de arranque (las pruebas de `features/clases` que cuentan los enlaces del encabezado).

### ENVIVO-01g · grabaciones en Recursos y «Próximas clases en vivo» (frontend)
**(Enmienda 7: «Próximas» es 01g1 y manda §E7; las grabaciones son 01g2, en espera, §E6.1.)**
**Se toca** (~27): `features/clases/components/{bloque-de-grabaciones,reproductor-de-grabacion,proximas-clases-en-vivo}.tsx`, `features/clases/{hooks,data,types,lib}.ts`, `features/clases/recursos-view.tsx`, `inicio-estudiante-view.tsx`, `inicio-maestro-view.tsx`; `services/envivoService.ts`; `docs/DESIGN.md` (§7.35 y la remisión de §7.30); pruebas nuevas (`grabaciones-01g.test.tsx`, `reproductor-01g.test.tsx`, `proximas-01g.test.tsx`, `caminos-01g.test.tsx`); C-n de V-06; la lista cerrada del repaso (pruebas de Recursos que enumeran los `h2` de la vista; pruebas de los inicios que enumeran sus bloques).

### ENVIVO-01h · "En vivo" del administrador: salas (frontend)
**(Enmienda 8: manda §E8, con 26 archivos, C-29 a C-32 y las pruebas VIVO-1H01 a VIVO-1H22.)** **(Enmienda 9: la sigue ENVIVO-01h2, §E9: la barra inferior, el foco de los errores de los formularios y el cupo en `backend/.env.example`.)**
**Se toca** (~28): `components/layout/data.ts` (destino «En vivo»), `app/router.tsx` (`/admin/en-vivo`, `…/salas`, `…/salas/nueva`, `…/salas/:salaId`), `features/envivo/{salas-view,sala-view}.tsx`, `features/envivo/components/{navegacion-en-vivo,lista-de-salas,formulario-sala,selector-de-invitados}.tsx`, `features/envivo/{hooks,data,types,lib}.ts`, `docs/DESIGN.md` (§7.35 y §7.4); pruebas nuevas (`salas-01h.test.tsx`, `sala-01h.test.tsx`, `invitados-01h.test.tsx`, `caminos-01h.test.tsx`); **lista cerrada** `components/layout/contenedor-rol.test.tsx:111-135` (siete enlaces: suma «En vivo» después de «Movimientos») y `:243`; **C-n** `app/marco-r1.ataque.test.tsx:345`, `app/registro-maestro-03b-r1.ataque.test.tsx:238-246`, `app/rutas-02c-r1.ataque.test.tsx:225-258` (suman «En vivo» y `/admin/en-vivo` en su lugar) y V-06.

### ENVIVO-01i · grabaciones y vínculos del administrador; conteo del borrado (frontend)
**Se toca** (~26): `app/router.tsx` (`…/grabaciones`, `…/vinculos`), `features/envivo/{grabaciones-admin-view,vinculos-view}.tsx`, `features/envivo/components/{tabla-de-grabaciones,uso-de-grabaciones,dialogo-borrar-grabacion,formulario-vinculo,tabla-de-vinculos}.tsx`, `features/envivo/{hooks,data,types,lib}.ts`, `features/clases/components/dialogo-borrar-clase.tsx` y `features/clases/lib.ts` (`consecuenciaDelBorrado` suma las grabaciones), `docs/DESIGN.md`; pruebas nuevas (`grabaciones-admin-01i.test.tsx`, `vinculos-01i.test.tsx`, `borrar-clase-01i.test.tsx`, `caminos-01i.test.tsx`); lista cerrada: `features/clases/clases-admin-01c.test.tsx` (las aserciones de la frase del conteo) y las que dé el repaso; C-n de V-06.

**Inventarios de 01f a 01i (lo que hoy se ve; el repaso de arranque los completa):**
1. **Las 48 pruebas que leen el código** (lista de §E12.2 del plan de FORO-01, con los mismos comandos): cambian por regla `styles/clases-r1.ataque` (V-06, cada subentrega) y, si una vista nueva pinta `ConClaseDeLaRuta` con un render prop de una línea, ninguna (lleva `key={claseId}`; `lib/estado-por-id-estatico-ch6.test.ts` CH6-A30 (a)); las demás son restricciones de §D-R0. La vista de una sala (`/admin/en-vivo/salas/:salaId`) lleva `key={salaId}` en su contenido (`CLAUDE.md` › Componentes); no entra a la lista (c) de CH6-A30, que es de las vistas de la clase.
2. **Conducta con la vista desmontada o por conteo:** «Entrar» con la vista desmontada: la pestaña ya abierta recibe el enlace igual (la persona la pidió) y no hay aviso; si falla, la pestaña se cierra y hay **un** aviso. Guardar o cancelar una sesión con la vista desmontada: avisa y no navega (regla de PA-1 de CHORE-06). Las pruebas que cuentan peticiones de las listas de `features/clases` (por ejemplo, las de `caminos` de Recursos) se repasan en 01g, porque el bloque de grabaciones suma una consulta a la vista.
3. **Mutaciones que cambian lo que muestra una vista nueva:** programar, editar, cancelar e iniciar ahora ⇒ `["envivo", "sesiones", claseId]` (las dos listas) y `["envivo", "proximas"]`; entrar como moderador ⇒ la sesión pasa a «abierta» (se marca vieja la lista de la clase); crear, editar y borrar una sala ⇒ `["envivo", "salas"]`, `["envivo", "sala", salaId]` y `["envivo", "proximas"]`; borrar o reintentar una grabación ⇒ `["envivo", "grabaciones"]` (las de toda clase y las del admin) y `["envivo", "uso"]`; vincular o quitar ⇒ `["envivo", "vinculos"]` y `["envivo", "grabaciones", "clase", vinculada]`; borrar una clase (de ADMIN-01) ⇒ además `["envivo"]` completo. Archivar o restaurar una clase (de ADMIN-01) ⇒ `["envivo", "sesiones", claseId]` y `["envivo", "proximas"]`: lo suma 01g en el gancho de archivar si ese archivo entra a "Se toca"; si no, PARADA y autorización (está en `features/clases`).
4. **Claves de caché nuevas:** las de §D-5, con el id canónico (minúsculas, el de la ruta) y siempre después de su segmento fijo; `momento` y `antiguedad` son segmentos fijos de valores cerrados.
5. **Listas paginadas que escriben la respuesta de una mutación:** ninguna escribe en la caché la respuesta de una mutación: todas se marcan viejas y se vuelven a pedir (sin regla de unión nueva). Las listas con «Ver más» (sesiones, salas, grabaciones, vínculos) unen sus páginas con `unirPaginasSinRepetidas`; la de sesiones y la de salas llevan cursor con posición (`cursorInicio`), como ADMIN-01.
6. **El foco cuando un control desaparece:** al cancelar una sesión o borrar una sala o una grabación, el foco va al mismo control de la fila vecina o a la fila y, sin vecinas, al encabezado de su lista (`h3` «Próximas», `h3` «Anteriores», `h2` «Salas», `h2` «Grabaciones»); si la sesión pasa a abierta por una recarga y desaparecen «Editar» y «Cancelar clase», el foco va a «Iniciar» de esa fila; si la clase pasa a solo lectura, al `h1` de la clase (§7.32); tras un `409 SESION_MODIFICADA`, al campo «Título»; tras un `404`, la fila sale con el aviso «Esa clase en vivo ya no existe.» y el foco al encabezado de su lista. Nunca a `<body>`. Avisos que se excluyen: los de `CODIGOS_QUE_REDIRIGE_EL_CLIENTE` (la persona ya salió de la página); en su lugar ve la pantalla a la que la llevó `apiClient`.

## Pruebas requeridas

Ninguna prueba llama al proveedor: todas usan `backend/test/proveedor-de-aula-en-memoria.ts` o un `fetch` falso. Toda prueba ejecuta al menos una aserción y una precondición faltante la hace fallar. Una prueba que vigila una guarda se comprueba quitando la guarda (mutación real, restaurada; en un archivo de "No se toca", con permiso: `AGENTS.md`, "Pruebas").

**Autorización de cada ruta (plantilla, en cada subentrega con rutas):** para cada ruta de §D-3: sin token 401; maestro con cambio de contraseña pendiente 403 `CAMBIO_DE_CONTRASENA_REQUERIDO`; alumno restringido 403 `ACCESO_RESTRINGIDO` (también inscrito o invitado); rol que la ruta no admite 403 `ROL_NO_PERMITIDO`; clase ajena o inexistente 403 `SIN_ACCESO_A_LA_CLASE` (o sala: `SIN_ACCESO_A_LA_SALA`), con el mismo cuerpo; clase archivada según la tabla de "Autorización"; y que **ningún cuerpo de respuesta** contiene `estadoPago`, `accesoRestringido`, `meetingId`, `recordId`, `clave`, `checksum` ni `BBB_SECRET`. Un caso por ruta y actor, con el id `VIVO-<sub>A<nn>`.

### 01a
- **VIVO-1A01** **(Enmienda 1; N-14: además, `BBB_URL=` y `BBB_SECRET=` vacías cuentan como ausentes y la API arranca.)** `config/env.ts`: `BBB_URL` sin `BBB_SECRET` y al revés fallan con un mensaje por variable, sin valores; las dos juntas pasan; `http://` en production falla; secreto de 15 caracteres falla; `BBB_CHECKSUM` fuera del enum falla; `ENVIVO_CUPO_POR_SALA` 1 y 301 fallan, 2 y 300 pasan; `GRABACION_TAMANO_MAXIMO_MB` 0 falla; ningún mensaje repite el valor (centinela).
- **VIVO-1A02** `config/envivo.ts`: sin `BBB_*`, `null`; con ellas, los valores por omisión (`sha256`, 50, 4096) y los dados.
- **VIVO-1A03** **(Enmienda 5: el espacio va como `+`; manda §E5.4.)** El `checksum` de `create` y de `join` contra un vector escrito en la prueba (calculado aparte, no con el código bajo prueba), en `sha1` y en `sha256`.
- **VIVO-1A04** **(Enmienda 5: el alfabeto de la consulta suma `+`; manda §E5.4.)** La URL de cada llamada es la misma con `BBB_URL` terminada en `/bigbluebutton`, `/bigbluebutton/`, `/bigbluebutton/api` y `/bigbluebutton/api/`; los valores con espacios, acentos, `&` y `=` se codifican igual en la consulta y en el `checksum`.
- **VIVO-1A05** `abrirSala` manda `meetingID`, `name`, `record=true`, `autoStartRecording=true`, `allowStartStopRecording=false`, `muteOnStart=true`, `webcamsOnlyForModerator=true` y `maxParticipants` (DH-02, DH-03, DH-04); es idempotente (un `duplicateWarning` es éxito).
- **VIVO-1A06** `enlaceDeEntrada` firma en local (el `fetch` falso no se llama): `role=MODERATOR` o `VIEWER`, `fullName`, `userID`, `meetingID`.
- **VIVO-1A07** `estadoDeLaSala`: `running` y `participantCount`; `notFound` ⇒ `{ abierta: false, participantes: 0 }`.
- **VIVO-1A08** Fallas: red caída, tiempo agotado (el `AbortSignal` de 5 s, con reloj o señal falsos), HTTP 500, XML ilegible y `returncode=FAILED` ⇒ `AppError` 503 `ENVIVO_NO_DISPONIBLE`; ni su mensaje ni sus propiedades contienen la URL, el secreto ni el `checksum`.
- **VIVO-1A09** `grabacionesPublicadas`: varias, una sola (sin arreglo), ninguna (`noRecordings`), entidades `&amp;` en las URL, `offset` y `limit`, y más de 50 `meetingID` en una llamada ⇒ error de programación.
- **VIVO-1A10** **(Enmienda 1; N-32: retirada; la verificación va a DEPLOY con su ruta.)** `verificarAvisoDeGrabacion`: HS256 válido ⇒ ids; otro secreto, `alg: none`, HS512, sin `record_id` o con números en lugar de texto ⇒ `null`, sin lanzar.
- **VIVO-1A11** `crearProveedorDeAula(null)`: toda operación lanza 503 `ENVIVO_NO_DISPONIBLE`.
- **VIVO-1A12** El doble en memoria cumple el contrato del puerto (registra llamadas; estado, fallas y grabaciones configurables).
- **VIVO-1A13** **(Enmienda 1; N-04: solo por ruta explícita, nunca recorriendo `infra/` ni la raíz; §E1.4.)** `envivo-sin-livekit.test.ts`: `livekit` no aparece en `infra/docker-compose.yml`, `infra/.env.example`, `eslint.config.mjs`, `backend/src` ni `frontend/src`; `infra/livekit/` no existe.
- **VIVO-1A15** **(Enmienda 1; N-15.)** `test/setup.ts` borra `BBB_URL` y `BBB_SECRET` heredadas antes de la suite (§E1.7).
- **VIVO-1A14** **(Enmienda 1; N-03: manda el texto de §E1.7.)** El script: `version` no firma; `crear` imprime un solo enlace y ningún otro `checksum`; ningún subcomando imprime el secreto (centinela en la configuración de la prueba); `video` hace un `GET` con `Range: bytes=0-1023` y rechaza un host distinto del de `BBB_URL`.

### 01b
- **VIVO-1B01** La migración, sobre una base con datos de FORO-01: las cinco tablas, el tipo, los cuatro `CHECK` (duración 14 y 301 fallan; una invitación con clase y persona, o con ninguna, falla; `lista` sin tamaño falla; una clase vinculada a sí misma falla), los índices parciales (en `pg_indexes`) y las FK (borrar una clase borra sus sesiones y sus referencias; borrar una sesión deja la grabación con `sesion_id` nulo).
- **VIVO-1B02** `validarSesion`: título vacío, de solo invisibles y de 121 caracteres; inicio pasado; `null` = ahora; 367 días; duración 14/15/300/301.
- **VIVO-1B03** `momentoDelAviso`: a 2 horas, `inicio − 15 min`; a 10 minutos, ahora.
- **VIVO-1B04** `decidirEdicion`: versión distinta ⇒ 409 `SESION_MODIFICADA`; abierta ⇒ 409 `SESION_YA_INICIADA`.
- **VIVO-1B05** **(Enmienda 3; O-01 y O-13: manda el texto de §E3.1, casos (a) a (g).)** `rolEnElAula`, `nombreEnElAula` («Administración») y `decidirEntradaDeAsistente` (no abierta ⇒ 409 no iniciada; 50 de 50 ⇒ 409 llena; 49 ⇒ `null`).
- **VIVO-1B06** Programar: 201; la fila; un trabajo `CLASE_POR_COMENZAR` con `startAfter` = inicio − 15 min y su id en `trabajo_id`; con el `INSERT` forzado a fallar, no queda trabajo (misma transacción).
- **VIVO-1B07** «Iniciar ahora» (`inicio: null`): inicio ≈ ahora (reloj fijo) y el trabajo inmediato.
- **VIVO-1B08** Editar el inicio cancela el trabajo viejo (`cancelled`) y crea otro con id nuevo en la misma transacción; editar solo el título no toca el trabajo; la versión sube.
- **VIVO-1B09** Cancelar: borra la fila y cancela su trabajo; una abierta ⇒ 409 `SESION_YA_INICIADA` sin borrar.
- **VIVO-1B10** Listas: próximas (ascendente) y pasadas (descendente), de 20 en 20, cursor con `cursorInicio`; cursor ajeno, sin posición o con posición distinta ⇒ `400 VALIDACION` «cursor: no es válido»; el alumno no recibe `version` y sus `puedeGestionar`/`puedeIniciar` son falsos.
- **VIVO-1B11** **(Enmienda 3; D-3 y `createTime`: manda §E3.1; el doble recibe `cupo` 50 y la entrada lleva el `createTime` de `abrirSala`.)** Entrada de un maestro: el doble recibe `abrirSala` con el `meetingId` de la fila y `maxParticipantes` 53; `abierta_en` queda puesto; `200 { url }` con rol moderador y su nombre; `Cache-Control: no-store`. El admin, moderador «Administración».
- **VIVO-1B12** **(Enmienda 3; O-01 y `createTime`: manda §E3.1, con el modo «creada, sin nadie dentro» del doble.)** Entrada de un alumno: no abierta ⇒ 409 sin llamar a `abrirSala`; llena ⇒ 409 `SALA_LLENA`; con lugar ⇒ 200 asistente.
- **VIVO-1B13** Proveedor caído o sin configurar ⇒ 503 `ENVIVO_NO_DISPONIBLE`, sin marcar `abierta_en`.
- **VIVO-1B14** **(Enmienda 1; N-09: suma cancelar la sesión con `abrirSala` retenido en el doble ⇒ `404 SESION_NO_ENCONTRADA` sin firmar.)** Una sesión de otra clase por la ruta de esta ⇒ 404 `SESION_NO_ENCONTRADA`, sin escribir ni encolar.
- **VIVO-1B15** Dos ediciones simultáneas con la misma versión: una 200 y otra 409 (en serie por `bloquearClase`; con `timeout` explícito).
- **VIVO-1B16** Logs: con el registro capturado, ninguna línea de programar, editar o entrar contiene el secreto de prueba, `checksum=` ni la URL de entrada.
- **VIVO-1B17** Validación en español (sin mensajes de zod en inglés) para cuerpos ausentes, tipos equivocados y campos de más.
- **VIVO-1B18 a 1B2x** Autorización de las rutas 1 a 5 (plantilla), incluida la clase archivada.

### 01c
- **VIVO-1C01** `validarInvitados` y `evaluarInvitacion` (directo, por clase activa como alumno y como maestro, por clase archivada ⇒ no, admin con y sin `roles`).
- **VIVO-1C02** El sexto paso: `/api/x/:salaId` sin `requireInvitacion` no arranca; con él, sí; `:salaId` junto a `:claseId` no arranca; `marcaDeLaCadena` da `"requireInvitacion"`.
- **VIVO-1C03** Crear sala: 201, invitaciones y trabajo; clases archivadas o inexistentes, personas inactivas o admin ⇒ `400 VALIDACION` sin escribir; sin invitados ⇒ 400; 51 clases ⇒ 400.
- **VIVO-1C04** Editar una sala reemplaza sus invitaciones y recrea el trabajo si cambia el inicio; versión; abierta ⇒ 409.
- **VIVO-1C05** **(Enmienda 1; N-10: una sala ya abierta ⇒ `409 SESION_YA_INICIADA` sin borrar.)** Borrar una sala: borra invitaciones y cancela el trabajo.
- **VIVO-1C06** Entrar a una sala: el admin modera; el invitado directo y el alumno de una clase invitada entran como asistentes si está abierta; el no invitado, el alumno de una clase invitada **archivada** y el id de una sesión de clase ⇒ 403 `SIN_ACCESO_A_LA_SALA` con el mismo cuerpo que una sala inexistente.
- **VIVO-1C07** «Próximas»: el alumno ve las de sus clases activas y las salas a las que lo invitaron (directo o por clase), hoy y 7 días, hasta 20, ascendente; no ve las de una clase archivada, de una clase ajena ni de una sala sin invitación; el maestro, las de sus clases.
- **VIVO-1C08** Las respuestas de salas no traen correo, estado de pago ni restricción de las personas invitadas.
- **VIVO-1C09 a 1C2x** Autorización de las rutas 6 a 12 (plantilla).

### 01d
- **VIVO-1D01** `core/envivo/grabaciones.ts`: clave, título, `esVideoAdmitido`, `decidirReintento`.
- **VIVO-1D02** Sondeo: con el doble, registra las publicadas de sesiones abiertas en 30 días, no las de 31; dos sondeos seguidos no duplican filas ni trabajos; una grabación de un `meetingID` que no es nuestro se ignora; sin proveedor configurado, termina con un `warn` y sin lanzar.
- **VIVO-1D03** **(Enmienda 1; N-11: también para una vinculada archivada.)** `GRABACION_LISTA`: copia con `subirFlujo` (doble), marca `lista` con tamaño y duración, crea las referencias de la clase **y de sus vinculadas** en una transacción, y encola `BORRAR_GRABACION_DEL_PROVEEDOR`; repetir el trabajo no duplica nada.
- **VIVO-1D04** **(Enmienda 1; N-05: suma redirección a otro host, al mismo host, tercer salto y respuesta sin `Content-Length`; §E1.8.)** El video: tipo que no es MP4, tamaño sobre el máximo (el flujo se corta, nada queda `lista`) y una URL de otro host ⇒ error que pg-boss reintenta; tras los reintentos, `fallida` y un `warn`.
- **VIVO-1D05** **(Enmienda 2; E-02: manda el texto de §E2.3, casos (a) a (c).)** La grabación se borra mientras se copia: el worker borra el objeto copiado y termina sin error.
- **VIVO-1D06** La sesión o su clase ya no existen: `lista` sin referencias.
- **VIVO-1D07** Lista de la clase: solo `lista`, de la más reciente a la más antigua, de 20 en 20; una de otra clase no aparece.
- **VIVO-1D08** URL: `inline` y `attachment` con `video/mp4`, 5 minutos; una grabación no ligada a la clase ⇒ 404 `GRABACION_NO_ENCONTRADA`.
- **VIVO-1D13** **(Enmienda 1; N-08.)** `GRABACION_LISTA` y el borrado definitivo de la misma clase a la vez: sin interbloqueo (§E1.8).
- **VIVO-1D14** **(Enmienda 1; N-06.)** Borrar y volver a sondear no crea nada; la lápida no aparece (§E1.5).
- **VIVO-1D09** **(Enmienda 1; N-06: «borrar» deja la lápida `borrada`, sin referencias, y encola también `BORRAR_GRABACION_DEL_PROVEEDOR`.)** Admin: lista con sus clases (una consulta para la página), filtro `mas-de-un-ano` con reloj fijo, uso (total, bytes, de más de un año), borrar sin `confirmar` ⇒ 409 `CONFIRMACION_REQUERIDA`, con él ⇒ 204, referencias fuera y `BORRAR_OBJETOS` con su clave; reintentar una `lista` ⇒ 409 `GRABACION_NO_FALLIDA`; una `fallida` ⇒ `pendiente` y un trabajo nuevo.
- **VIVO-1D10** `BORRAR_GRABACION_DEL_PROVEEDOR` llama a `borrarGrabacion` con el `recordId`; un error se reintenta.
- **VIVO-1D11** Ningún log del worker contiene la URL del video ni el secreto.
- **VIVO-1D12 a 1D2x** Autorización de las rutas 13 a 18 (plantilla); en una archivada, el maestro y el admin leen y reproducen y el alumno recibe 409, sin firmar nada.

### 01e
- **VIVO-1E01** `decidirVinculo`: la misma clase, origen que ya recibe, vinculada que ya es origen, origen archivada, origen inexistente.
- **VIVO-1E02** Vincular: la vinculada recibe las grabaciones que ya tenía el origen (un `INSERT … SELECT`); cambiar de origen conserva las de antes; quitar el vínculo conserva todo.
- **VIVO-1E03** Carrera: una grabación que se vuelve lista mientras se vincula llega a la vinculada (dos transacciones retenidas con `formadasDetrasDe`, `timeout` explícito).
- **VIVO-1E04** Borrar definitivamente una clase de origen con una grabación compartida y otra propia: la compartida se conserva en la vinculada (fila, referencia y objeto); la propia se borra y su clave va a `BORRAR_OBJETOS`; los `CLASE_POR_COMENZAR` de sus sesiones quedan cancelados; el conteo dice 1 y 1 antes del borrado.
- **VIVO-1E05** Borrar la vinculada no toca nada del origen.
- **VIVO-1E06** **(Enmienda 1; N-11: una vinculada archivada no recibe la copia.)** Recursos compartidos (PB-2 a): publicar un recurso de aprendizaje con adjunto en el origen crea la copia en cada vinculada, con `copia_de`, `COPIAR_OBJETOS` y `MATERIAL_CREADO` en la misma transacción; el tema por nombre y, sin él, "Sin tema"; un recurso del docente, un anuncio o un recurso en una clase sin vinculadas no copian nada; editar o borrar el original no toca la copia.
- **VIVO-1E07 a 1E1x** Autorización de las rutas 19 a 21 (plantilla), y la del conteo con los campos nuevos.

### 01f a 01i (frontend; ids `VIVO-1F…` a `VIVO-1I…`, con el router real de `app/router` y la configuración de TanStack Query de `app/providers.tsx`)
- **Estados de cada vista y bloque nuevo:** error → cargando → vacío → datos, con sus textos.
- **«Entrar» (01f, también en 01g y 01h):** abre la pestaña en el clic (`window.open` falso) y le asigna la URL; le quita `opener`; si la API falla, la cierra y hay **un** aviso traducido; dos clics seguidos ⇒ una sola petición (la guarda con ref, comprobada quitándola); con la vista desmontada, la pestaña recibe la URL y no hay aviso; si `window.open` devuelve `null` (bloqueado), la página navega a la URL en la misma pestaña.
- **Formularios (programar/editar sesión, sala, vínculo):** validación local con `ErrorDeCampo`; `409 SESION_MODIFICADA` ⇒ aviso, descarta lo escrito, recarga y foco a «Título»; `409 SESION_YA_INICIADA` ⇒ aviso y la fila sin «Editar» ni «Cancelar clase»; con la vista desmontada, avisa y no navega.
- **`VALIDACION` fuera de contrato** (por cada formulario: programar sesión, editar sesión, sala nueva, editar sala, vincular): (i) un campo que el formulario no pinta (`"version: …"`, `"cuerpo: …"`), (ii) un mensaje vacío o de solo espacios, (iii) un prefijo con ruta (`"invitados.claseIds.0: …"`, `"titulo.0: …"`), (iv) un campo que el formulario pinta solo en otro modo (en "programar", `version`; en "editar", el campo de «Iniciar ahora» si lo hay), y (v) un rechazo del servidor seguido de un envío que la validación local rechaza. En todos: un solo mensaje legible (un aviso o un `ErrorDeCampo`, nunca los dos ni ninguno), lo escrito se conserva y el botón sale de la espera. La traducción del módulo (`mensajeDeErrorEnVivo`) recorre `ENTRADAS_FUERA_DE_CONTRATO`.
- **Frases de recuperación** (abajo, en la matriz): un caso por camino.
- **El reproductor (01g, DH-09 a):** el video falla por vencimiento ⇒ pide otra URL y sigue en el mismo segundo; falla otra vez seguido ⇒ un aviso «No pudimos cargar la grabación. Inténtalo de nuevo.» y el botón «Ver grabación» vuelve; con la vista desmontada, no pide nada.
- **Densidad y material:** las pantallas del admin con `data-material="opaco"` y `data-densidad="densa"`; sus diálogos (§7.11), también.

## Matriz de avisos y recargas, VALIDACION fuera de contrato y frases de recuperación

**Matriz esperada** (el primer resumen del programador de cada subentrega de frontend la trae completa y el manager la contrasta; `AGENTS.md`, "Matriz de avisos y recargas"). Clases de error: **R** reemplaza la vista o el bloque, **D** redirige (`CODIGOS_QUE_REDIRIGE_EL_CLIENTE`: sin aviso), **409**, **5xx/red**.

| Vista | Disparador | R | 409 | 5xx o red | En vuelo a la vez | Vista desmontada |
|---|---|---|---|---|---|---|
| Clases en vivo (01f) | consulta de próximas / anteriores (primera carga) | el bloque de esa lista: «No pudimos cargar las clases en vivo.» (sin aviso); la otra lista sigue | `CLASE_ARCHIVADA` (alumno): la vista se reemplaza por el texto de §7.32 | igual que R | dos listas independientes: las cuatro combinaciones de fallo en la prueba (una, otra, las dos, ninguna) | — |
| ídem | recarga con datos | conserva y **un** aviso por fallo: «No pudimos actualizar las clases en vivo. Mostramos la última versión que tenemos.» | — | ídem | un solo aviso aunque fallen las dos | sin aviso |
| ídem | «Ver más» | la lista se queda, un aviso y el botón a la vista (DH-02 a de CHORE-06) | cursor vencido: la lista se reemplaza con la frase de recuperación, sin «Ver más» | ídem | — | — |
| ídem | programar / iniciar ahora / editar / cancelar | — | `SESION_MODIFICADA`: aviso, recarga, foco a «Título»; `SESION_YA_INICIADA`: aviso y recarga; `CLASE_ARCHIVADA`: la vista pasa a solo lectura | aviso traducido; lo escrito se conserva | la guarda con ref: una petición | avisa y no navega |
| ídem y «Próximas» (01g) y salas (01h) | «Entrar» / «Iniciar» | — | `CLASE_EN_VIVO_NO_INICIADA` o `SALA_LLENA`: un aviso con su texto, la pestaña se cierra | `ENVIVO_NO_DISPONIBLE`: un aviso, la pestaña se cierra | una petición | la pestaña recibe la URL; si falla, se cierra y hay un aviso |
| Bloque Grabaciones (01g) | consulta y «Ver más» | el bloque: «No pudimos cargar las grabaciones.»; el resto de Recursos sigue | cursor vencido: «Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas.» | ídem | con las listas de Recursos: el aviso de recarga es el de Recursos, uno solo (mismo identificador de §7.30) | sin aviso |
| ídem | «Ver grabación» / «Descargar» (URL) | — | `GRABACION_NO_ENCONTRADA` (404): la fila sale con «Esa grabación ya no existe.» y foco al `h2` | un aviso «No pudimos cargar la grabación. Inténtalo de nuevo.» | una petición | nada |
| Próximas (01g) **(Enmienda 7: manda la matriz de §E7.4; si falla, el bloque dice G-03)** | consulta | el bloque no se pinta (no es bloqueante para el inicio) y no hay aviso | — | ídem | — | — |
| Salas, Grabaciones, Vínculos (01h, 01i) | consultas | la tabla se reemplaza por su error | — | ídem | — | — |
| ídem | crear, editar, borrar sala; borrar o reintentar grabación; vincular, quitar | — | los de §D-3, cada uno con su aviso y recarga | aviso | una petición | avisa y no navega |

**`VALIDACION` fuera de contrato:** los cinco formularios de "Pruebas requeridas" (programar, editar sesión, sala nueva, editar sala, vincular), con los cinco casos cada uno. Función de traducción: `mensajeDeErrorEnVivo` y `mensajeDeConsultaEnVivo` en `features/envivo/lib.ts`, envoltorios de `lib/errores-de-api.ts` sobre `TRADUCCION_DE_ERRORES_ENVIVO` de `features/envivo/data.ts`; el bloque de grabaciones y «Próximas» (en `features/clases`) usan la traducción de `features/clases` con los códigos nuevos agregados a su `TraduccionDeErrores`, sin mostrar texto del servidor en consultas.

**Frases de recuperación** (un caso por camino, con el router real y la configuración de `app/providers.tsx`; en cada uno, la acción vuelve a pedir lo prometido, sin servir de la caché lo que ya se sabe viejo, y el texto desaparece):
1. «Las clases en vivo cambiaron mientras las veías. Vuelve a abrir Clases en vivo para verlas completas.» (cursor vencido de las sesiones). Caminos: pulsar «Clases en vivo» del encabezado estando en ella (otra `location.key`; la página usa `useRecargarAlPulsarLaSeccion`); ir a «Avisos» y regresar antes del `staleTime`; saltar a «Clases en vivo» de otra clase y volver (la vista va con `key={claseId}`); atrás y adelante del historial.
2. «Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas.» Caminos: pulsar «Recursos» estando en ella; ir a otra sección y regresar; saltar a «Recursos» de otra clase y volver; atrás y adelante. La consulta de grabaciones entra en la política de recarga de Recursos (CHORE-06).
3. «… Inténtalo en unos minutos.» y «… Inténtalo de nuevo en unos minutos.» (`CLASE_EN_VIVO_NO_INICIADA`, `ENVIVO_NO_DISPONIBLE`, en avisos). Caminos: repetir «Entrar» en la misma fila (pide otra entrada; nunca se sirve una entrada guardada: la mutación no usa caché); «Entrar» desde «Próximas clases en vivo» del inicio; volver a abrir la página y pulsar «Entrar».
4. «No pudimos cargar la grabación. Inténtalo de nuevo.» Caminos: repetir «Ver grabación» (pide otra URL); «Descargar» (pide otra URL).
5. Las de las tablas del admin («Las salas cambiaron mientras las veías. Vuelve a abrir Salas para verlas completas.», y las equivalentes de Grabaciones y Clases vinculadas). Caminos: pulsar la opción del control segmentado estando en ella; pulsar «En vivo» de la barra; ir a «Movimientos» y regresar; atrás y adelante; en Grabaciones, también cambiar el filtro y volver.
- «Avisa a tu maestro.» y «Avisa a administración.» (`SALA_LLENA`) piden una acción fuera de la interfaz: no tienen camino que probar; el caso afirma que el texto es el de DH-04.

## Puntos de ataque para el Tester

1. **El secreto y la entrada:** buscar `BBB_SECRET`, `checksum=` y la URL de entrada en todo log, error, respuesta y archivo escrito (`backend/tmp/`), incluidos los errores del proveedor con mensajes que repiten la URL (doble que lanza con la URL en el mensaje).
2. **Entrada indebida:** alumno restringido, alumno de una clase archivada, maestro ajeno, cuenta inactiva con un token vivo, alumno dado de baja de la clase entre dos peticiones, `:sesionId` de otra clase o de una sala por la ruta de la clase, `:salaId` de una sesión de clase, mayúsculas en los ids.
3. **Rol en el aula:** que ningún campo del cuerpo ni de la consulta cambie el rol o el nombre; que el admin sea moderador solo donde la ruta lo nombra.
4. **Trabajos diferidos (regla 8):** editar el inicio dos veces seguidas, editar a una hora a menos de 15 minutos, cancelar con el trabajo ya corrido, borrar la clase con sesiones programadas; que nunca quede un trabajo vivo de una sesión que ya no existe o con `trabajo_id` distinto.
5. **Cupo:** carreras de varios alumnos con un lugar libre; moderador con la sala llena; cupo en los bordes.
6. **Cursor con posición:** editar el inicio de la fila del cursor entre dos páginas; posición en otro formato ISO (`Z` frente a `+00:00`); mezclar el cursor de próximas en pasadas.
7. **Grabaciones:** el mismo `recordID` por el sondeo dos veces a la vez; una grabación que se borra mientras se copia; video que miente su tamaño; host distinto; `Content-Type` falso; que una grabación de sala nunca aparezca en una clase; que una de otra clase no se firme por la ruta de esta.
8. **Vínculos y borrado:** cadenas (A←B y luego B←C, o C←A), vincular dos veces a la vez en sentidos contrarios (interbloqueo: el orden por id), borrar el origen con una grabación todavía `pendiente`, conteo frente a borrado con una grabación que se vuelve lista en medio.
9. **Recursos compartidos (PB-2 a):** publicar con un adjunto que todavía se copia; borrar el original mientras se copian los objetos de la copia; la copia en una vinculada archivada; el tema con nombres que solo difieren en acentos.
10. **Sexto paso de salas:** rutas registradas con `:salaId?`, `:salaId(regex)`, `:sala-:salaId` y comodines, como los ataques de `:claseId` de CLASES-a.
11. **Frontend:** «Entrar» con el bloqueador de ventanas, dos pestañas, la vista desmontada, `opener`; el reproductor con vencimientos seguidos; las frases de recuperación por cada camino; los `VALIDACION` fuera de contrato; el foco cuando una fila sale; la clase que pasa a archivada con el formulario abierto.

## Riesgos y desacuerdos

**(Enmienda 1: se suman R-16 a R-20 en §E1.11; R-05 se mitiga además con `createTime`, N-22.)**

| Id | Riesgo | Mitigación |
|---|---|---|
| R-01 | Aulas en Vivo no da el MP4 por la API, o lo da desde otro host | Las comprobaciones de §D-1 antes de 01d; PARADA y decisión del humano; lista de hosts admitidos por enmienda |
| R-02 | La versión del proveedor es anterior a 2.6 | Comprobación 1; PARADA |
| R-03 | El proveedor procesa la grabación en horas; el criterio del piloto pide menos de una hora | El sondeo cada 10 min no agrega demora; la del proveedor se mide en el piloto (DEPLOY) |
| R-04 | Copiar videos pasa tráfico por el servidor del worker (PB-1 a) | Una copia a la vez, flujo sin disco, límite de tamaño; DEPLOY dimensiona la red y el volumen |
| R-05 | Un enlace de entrada reenviado deja entrar a otra persona con el nombre de quien lo pidió mientras la sala está abierta | Se emite al pulsar, no se muestra, `no-store`; riesgo aceptado (inv. §4.4). BigBlueButton no ofrece enlaces de un solo uso por su API |
| R-06 | El plan gratuito tiene una sala y 30 usuarios: una segunda sala de prueba falla | No es defecto nuestro; las pruebas no lo tocan; en dev se prueba de a una sala |
| R-07 | Aulas en Vivo no publica términos ni privacidad y no dice dónde están sus servidores | Pregunta 22; requisito para producción, no para dev (aprobación del humano solo para desarrollo) |
| R-08 | Una grabación publicada después de 30 días no se registra sola | Plazo amplio; si pasa, se ve en el panel del proveedor y se resuelve a mano; el aviso de DEPLOY lo cubre |
| R-09 | Grabaciones que solo crecen (sin borrado automático) | Vista de uso y filtro de más de un año (RF-77); el tamaño del volumen y el aviso cerca del límite, en DEPLOY |
| R-10 | El `meetingID` se reutiliza al reabrir: BigBlueButton guarda varias grabaciones por sesión | Previsto (S-02): una fila por `recordID` |
| R-11 | `sesiones_en_vivo.creado_por` es `RESTRICT`: una prueba que borre usuarios antes que sus clases falla | Las ayudas de prueba borran clases antes que usuarios (como hoy); las salas las crea el admin sembrado |
| R-12 | Con PB-2 (a), editar o borrar un recurso en el origen no alcanza a la copia | Decisión explícita en PB-2; el admin edita cada una; propagar es un encargo propio si el colegio lo pide |
| R-13 | Entre los commits de 01b y 01f, las rutas existen sin pantalla; entre 01f y 01g, las grabaciones no se ven | Un solo PR al final (DH-16 a): `main` nunca tiene medio ENVIVO |
| R-14 | El reproductor renueva la URL al vencer (DH-09 a), con comportamientos distintos entre navegadores | Pruebas con eventos simulados; el punto 5 de la comprobación humana lo mira en el celular |
| R-15 | Una sala del admin invita una clase que luego se archiva: sus alumnos dejan de entrar | Es la regla de DH-07 (una archivada no invita); queda dicho en el texto de la sala |

**Desacuerdos con ESSENTIALS:** ninguno con la opción recomendada. Dos posibles, solo si el humano los elige: DH-09 (b) (vigencia larga de la URL de una grabación) y PB-1 (a) (la excepción a la regla 6, que ESSENTIALS "Archivos" y `AGENTS.md` regla 6 deben recoger al cierre con el texto de "Documentos a actualizar"). PB-1 (a) **sí** es una excepción a una regla que no se rompe: por eso es pregunta bloqueante y la decide el humano.

## Pasos de implementación

**(Enmienda 6: después de 01c2, el orden es 01f (con su enmienda de arranque, §E6.B) → 01g1 → 01h; 01d, 01e, 01g2 y 01i esperan la respuesta del proveedor y la decisión del humano (§E6.3 y §E6.4); el cierre y el PR siguen DH-19 (§E6.7).)**

**(Enmienda 1; N-02 y N-03: entre los pasos 2 y 4, la comprobación 1 (`version`, `firma`) la corre el programador antes de 01b; en el paso 3, `crear` lo corre solo el humano, con la sala abierta 7 minutos o más. N-18: los documentos de 01a suman "Comandos" y `README.md` (§E1.10).)**

1. El humano responde PB-1, PB-2 y DH-01 a DH-18 (puede aprobar 01a a 01c antes de PB-1 y PB-2) y aprueba el plan por escrito (carril sensible). Con DH-15 (a), confirma la dependencia.
2. **01a.** El programador: `config/env.ts`, `config/envivo.ts` y sus pruebas → `core/envivo/proveedor.ts` → `adapters/live/` con sus pruebas (sin red) → el doble → el script y su prueba → retiro de LiveKit (`infra/`, `eslint.config.mjs`, `README.md`, `liveService.ts`) y `backend/.env.example` → `adapters/README.md` → `envivo-sin-livekit.test.ts`. `lint` y la suite de los módulos tocados de backend (PA-3) y `npx vitest run src/services` en frontend. El orquestador transcribe los documentos de transición. Tester, manager, commit.
3. **Comprobaciones (§D-1).** Con 01a en la rama: el programador corre `version` y `firma`; el humano corre (o autoriza correr) `crear` y entra a la sala desde su navegador 2 o 3 minutos; el programador corre `grabaciones` y `video` cuando el proveedor termine; escribe `comprobaciones.md`. Si algo falla, PARADA y decisión del humano.
4. **01b.** `shared/src/envivo.ts` → `core/envivo/sesiones.ts`, `entrada.ts`, `core/eventos/envivo.ts` con sus pruebas → `schema.prisma` y la migración con `--create-only` → **PARADA: el SQL al humano; con su confirmación escrita, `prisma migrate dev`** → `adapters/db/sesiones-en-vivo.ts` y `colas.ts` → `handlers/envivo/sesiones.ts` y `app.ts` → pruebas de integración → C-1 a C-4 y la lista cerrada. `build` de `shared`, suites de backend y frontend de lo tocado. Tester, manager (suites completas de los dos paquetes), commit.
5. **01c.** `shared` → `core/envivo/salas.ts` y `entrada.ts` → `middleware/` (sexto paso y guarda) con sus pruebas → `adapters/db/salas.ts` y `proximas.ts` → `handlers/envivo/salas.ts` → pruebas → C-5 a C-8. Tester, manager, commit.
6. **Enmienda de arranque de 01d** (arquitecto) con el resultado de §D-1 y PB-1; revisión del manager.
7. **01d.** `shared` → `core/envivo/grabaciones.ts`, `core/eventos/envivo.ts` → `core/archivos/objetos.ts` (puerto de subida) → `adapters/storage` (`crearSubidaDeObjetos`), `adapters/live` (`abrirVideo`, `borrarGrabacion`), `adapters/queue` (`programar`, colas) → `adapters/db/grabaciones.ts` → `handlers/envivo/grabaciones.ts` → `workers/envivo.ts` y `worker.ts` → pruebas → C-9 a C-12. Tester, manager, commit.
8. **01e** (con PB-2): `shared` (conteo) → `core/envivo/vinculos.ts` y `recursos-compartidos.ts` → `adapters/db/vinculos.ts`, `borrado-de-clase.ts`, `grabaciones.ts`, `publicaciones.ts` → `handlers/envivo/vinculos.ts`, `handlers/clases/gestion.ts`, `handlers/clases/muro.ts` → pruebas → C-13 a C-16 y listas cerradas. Tester, manager (dos paquetes), commit.
9. **Enmienda de arranque de 01f** (arquitecto: inventarios del árbol y textos para el humano) → **01f** → tester → manager → commit.
10. Igual para **01g**, **01h** y **01i**. `docs/DESIGN.md` se escribe en cada una con la autorización del humano.
11. Cierre: documentos (abajo, con autorización), `docs/ESTADO.md` (orquestador), comprobación humana (DH-17), un solo PR (DH-16).

## Documentos a actualizar al cierre

Los aplica el orquestador con la autorización del humano (los agentes proponen el texto; `docs/ESTADO.md` §4). Los de 01a van en el commit de 01a.

**Con 01a (transición de LiveKit; filas de `ESTADO.md` §3):**
- `AGENTS.md`, regla 1: «… `argon2`, `jose` o `livekit-server-sdk`.» → «… `argon2`, `jose` o `fast-xml-parser`.» (o sin la última, si DH-15 b). "Comandos": «`docker compose up -d     # PostgreSQL y MinIO; también levanta el LiveKit de desarrollo, que ya no se usa y retira ENVIVO`» → «`docker compose up -d     # PostgreSQL y MinIO`». "Estructura": «`infra/         docker-compose, Caddyfile, respaldos (y livekit/, sin uso hasta que ENVIVO lo retire)`» → «`infra/         docker-compose, Caddyfile, respaldos`».
- `CLAUDE.md`: la viñeta de `/infra` sin la frase de `livekit`; `services/liveService.ts` sale de "Ubicaciones compartidas"; `adapters/` dice «live (BigBlueButton por su API)».
- `docs/ARCHITECTURE-ESSENTIALS.md`: "Capas" con la misma lista de la regla 1; "Clases en vivo", la tercera viñeta termina en «…sin llamar al proveedor.» (sale «El servicio `livekit`… lo retira ENVIVO»).
- `docs/ARCHITECTURE.md`: §4 "Contenedores" sin `livekit`; §5 la lista de librerías; §12 "Desarrollo" sin la frase de `infra/livekit/`.
- `.claude/agents/tester.md:84`: `livekit-server-sdk` → `fast-xml-parser` (si DH-15 a).
- `docs/ESTADO.md` §5: la nota del servicio `livekit` dice que se retiró en ENVIVO-01a.

**Al cierre de ENVIVO (texto propuesto; el arquitecto lo ajusta en la enmienda de cierre con lo que decidas):**
- `docs/PRD.md`: RF-41, la marca de pendiente → «La grabación es automática y el maestro no la controla (ENVIVO-01, DH-02).» (o lo elegido); RF-63, «Un bloque de grabaciones se definirá cuando se planee ENVIVO» → «El tercer bloque, "Grabaciones", muestra las grabaciones de la clase y las que recibe de su clase de origen (ENVIVO-01, DH-08).»; RF-75, RF-76 y RF-77 sin «Pendiente por confirmar», con lo decidido (DH-05, DH-12, PB-2, DH-10, DH-11); RNF-06 con el cupo de DH-04; RN-12, la cuarta viñeta con lo de DH-10 y PB-2; §6, las vistas de ENVIVO contadas; §11, las preguntas 19 a 21 «Resueltas el <fecha>» y la 20 con DH-01 a DH-04; la 22 sigue abierta en lo de producción.
- `docs/ARCHITECTURE-ESSENTIALS.md`: "Tablas" (las cinco nuevas, fuera de "Previsto"); "Eventos" (`SONDEAR_GRABACIONES`, `GRABACION_LISTA_FALLIDO`, `BORRAR_GRABACION_DEL_PROVEEDOR`); "Autorización" (el sexto paso `requireInvitacion` de las salas); "Archivos" (la excepción de PB-1 (a), si se elige: «Las grabaciones del proveedor las copia el worker en flujo, sin disco ni API: única excepción a esta regla (PB-1 de ENVIVO-01, decisión del humano)»); "Clases en vivo" (lo de "Abierto" pasa a decidido).
- `AGENTS.md`, regla 6, con la excepción de PB-1 (a), si se elige.
- `docs/ARCHITECTURE.md`: §7 fila `envivo` con las rutas reales; §8 las colas; §10 `CLASE_POR_COMENZAR` hecho; §11 punto 10 con la clave `grabaciones/{grabacionId}.mp4`; §12 completa; §14 modelo de datos; §18 lo que queda para DEPLOY; una decisión nueva D-34 con PB-1, PB-2 y DH-10.
- `CLAUDE.md`: la fila del módulo `envivo` (la página de la clase, las salas, grabaciones y vínculos del admin) y las ubicaciones nuevas (`components/en-vivo/`, `services/envivoService.ts`).
- `docs/DESIGN.md`: §7.35 (cada subentrega de frontend) y sus remisiones.
- `backend/src/handlers/README.md` y `adapters/README.md`: cada subentrega.
- `docs/ESTADO.md` §3, filas nuevas con destino DEPLOY: la ruta del aviso de grabación lista con su lector de formularios (DH-14); la cuenta del colegio, `BBB_URL` y `BBB_SECRET` en el servidor y **la aprobación de producción del proveedor (pendiente: gasto del cliente y cuenta a nombre del colegio)**; el volumen y el tráfico de las copias (R-04, R-09); `BBB_*` en la lista de verificación (DH-18); la grabación de punta a punta. Con destino NOTIFICACIONES: el consumidor de `CLASE_POR_COMENZAR`. Con destino propio: el calendario (DH-13), externos en salas (DH-05 d), propagar ediciones de recursos compartidos (R-12). Se cierran las filas de DOCS-05 con destino ENVIVO.

## Comprobación humana

**(Enmienda 1; N-16: historial. La vigente es §E1.9, ejecutable en local; el teléfono con datos móviles va a la prueba piloto de DEPLOY.)**

DH-17 (a): en la misma sesión, primero los 7 puntos de FORO-01 tal cual (`docs/trabajo/FORO-01-actividad-tipo-foro/revision.md`, "Revisión final — FORO-01e y cierre de FORO-01 (2026-11-17)", punto 11), y después estos 7 de ENVIVO. Máximo 10 minutos cada lista. Necesita la cuenta de prueba (`BBB_*` ya en `backend/.env`), la API, el worker y Vite en marcha, una clase con un maestro y un alumno, y un teléfono. Lo abre el humano; ningún agente.

1. **Maestro, escritorio:** en una clase, «Clases en vivo» → «Iniciar ahora»: se abre una pestaña con el aula de BigBlueButton, con su nombre y como moderador; habla y comparte pantalla un minuto.
2. **Alumno, teléfono con datos móviles:** desde «Próximas clases en vivo» del inicio, «Entrar»: entra sin instalar nada, con su nombre, como asistente y con el micrófono apagado; ve la pantalla del maestro. (Antes de que el maestro inicie, «Entrar» dice «Tu maestro todavía no inicia esta clase en vivo…».)
3. **Al terminar** (el maestro cierra la sala): en menos de una hora, la grabación aparece en «Recursos» › «Grabaciones» de la clase (el sondeo corre cada 10 minutos; el tiempo restante es del proveedor).
4. **Alumno, escritorio:** «Ver grabación» se reproduce; adelantar después de 6 minutos sigue reproduciendo (la URL se renovó).
5. **Alumno, teléfono:** el bloque «Grabaciones» y el reproductor caben a 360 px y la grabación se ve.
6. **Admin:** en «En vivo» › «Clases vinculadas», vincula una segunda clase a la primera: la grabación aparece en «Recursos» de la segunda. En «Grabaciones» ve el espacio ocupado.
7. **Admin, con el teclado:** crea una sala invitando a la segunda clase, la inicia; el alumno de esa clase entra desde su inicio. Al borrar la sala, el foco queda en un lugar visible.

**No verificado por decisión del humano, cubierto por pruebas automáticas:** cupo y sala llena, clase archivada, cursores y frases de recuperación, `VALIDACION` fuera de contrato, borrar una grabación y el borrado definitivo de una clase con grabaciones, recursos compartidos, el aviso de grabación lista (DEPLOY), el contraste (pruebas de tokens).
