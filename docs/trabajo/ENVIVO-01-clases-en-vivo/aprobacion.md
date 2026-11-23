# ENVIVO-01 · clases en vivo con BigBlueButton — bitácora de aprobaciones

Registro del orquestador: decisiones del humano, entregables de cada agente con su SHA-256 y commits leídos con `git log`. El plan está en `plan.md`; las revisiones del manager, en `revision.md`.

## Arranque (2026-11-17)

- **Encargo:** ENVIVO, clases en vivo con BigBlueButton por su API y un proveedor alojado (PRD §4.7: RF-40 y siguientes, RF-41, RF-75 a RF-77 y RN-12). Hoja de ruta: va después de FORO-01 y antes del retiro de compatibilidad e higiene de pruebas y de DEPLOY (`docs/ESTADO.md`, sección 2b).
- **Indicación del humano (2026-11-17, por escrito):** "dame el PR, debemos arrancar con ENVIVO de una vez, anota la comprobación como pendiente"; y, sobre la comprobación en navegador de FORO-01: "cuando acabemos ENVIVO haremos la comprobación junto a foro". El plan de ENVIVO la incluye en su comprobación humana.
- **FORO-01 fusionado:** PR #40, merge `21de3c3` (leído con `git log origin/main`). El humano lo confirmó: "PR #40 de FORO-01 fusionado con merge commit."
- **Rama:** `feat/envivo-01-clases-en-vivo`, creada por el orquestador por indicación del humano ("Crea la rama de ENVIVO desde main") desde `main` = `21de3c3`. **Base de "No se toca" del encargo: `21de3c3`.**
- **Aprobación del proveedor (regla 11 de `AGENTS.md`), por escrito, literal:** "Apruebo Aulas en Vivo como proveedor alojado de BigBlueButton para desarrollo, con su plan gratuito. Para producción siguen pendientes la aprobación del gasto por el cliente y la cuenta a nombre del colegio; no la doy por aprobada."
  - Alcance: **solo desarrollo, con el plan gratuito.** Producción **no** está aprobada: ningún agente la da por hecha ni propone pasos contra `prod`.
- **Los datos del proveedor:** "BBB_URL y BBB_SECRET de la cuenta de prueba ya están en backend/.env." Los puso el humano. Ningún agente los lee, los pide ni los escribe en ningún archivo del repositorio, en el plan ni en un mensaje; el orquestador se lo recordó al arrancar, como pidió el 2026-11-16.
- **Lo que pidió el humano para el plan:** "Crea la rama de ENVIVO desde main y sigue con el plan. Tráemelo completo, con las decisiones para mí, cuando el manager lo haya revisado."
- **Estado al arrancar:** 312 `*.ataque` en el repositorio. Suites al cierre de FORO-01: frontend, 382 archivos y 9008 casos (2026-11-17); backend, 299 archivos y 3223 casos (2026-11-16, al cierre de FORO-01b; 01c1 a 01e no lo tocaron). `AGENTS.md` en SHA-256 `003d81ba5c8e44eee14295d395aeb64abfdc4d9074bbdb905109ff2d781f960a`, con la regla nueva "Inventarios del plan, por subentrega".
- **Agentes:** el arquitecto trabaja en `plan.md` desde el 2026-11-17 (invocado antes de la fusión, sobre el árbol de `d03368b`, que es el mismo contenido de los paquetes que `21de3c3`). Sigue la revisión del plan por el manager y, con ella, la entrega al humano.

## Plan del arquitecto (2026-11-17): BLOQUEADO en parte

`plan.md`: **906 líneas, SHA-256 `35a4f3c627e17a2df478f5de53c91fd75cc7c707a8fbdb6977188aa1ffada01c`**. Carril **sensible** (migración en 01b; `middleware/` en 01c, con un sexto paso nuevo, `requireInvitacion`; `infra/` en 01a, el retiro de LiveKit; y la restricción de acceso). El arquitecto no ejecutó nada.
- **Estado:** 01a, 01b y 01c, LISTAS; 01d espera PB-1 y el resultado de las tres comprobaciones con la cuenta de prueba; 01e espera PB-2. DH-01 a DH-18 traen opción por omisión y no bloquean.
- **Nueve subentregas, un commit cada una y un solo PR al cerrar 01i:** 01a (retiro de LiveKit, `BBB_*`, el puerto `ProveedorDeAula`, el adaptador de BigBlueButton con su doble y el script `envivo:comprobar`; ~24 más 7 documentos); 01b (la migración, las sesiones en vivo de una clase y su entrada, `CLASE_POR_COMENZAR`; ~27); 01c (salas del administrador y «Próximas»; ~25); 01d (grabaciones; ~30); 01e (clases vinculadas, borrado con grabaciones y recursos compartidos; ~27); 01f a 01i, frontend (~28, ~27, ~28 y ~26). Backend en 01a a 01e (suite del backend); `shared/` en 01b a 01e.
- **Paso cero:** las tres comprobaciones (la versión de BigBlueButton, el aviso de grabación lista y el MP4 por la API) van después del commit de 01a y antes de 01d; para que haya grabación, el humano entra desde su navegador a la sala de prueba 2 o 3 minutos.
- **Preguntas bloqueantes:** PB-1 (cómo llega una grabación a nuestro almacén frente a la regla 6; recomendada: el worker copia en flujo, con una excepción escrita a la regla) y PB-2 (recursos de aprendizaje compartidos con una clase vinculada; recomendada: copia al publicar, sin sincronizar).
- **Prefijo de pruebas:** `VIVO-`. **C-n:** C-1 a C-16, con texto literal.
- **Aviso del arquitecto, registrado como incidente:** una búsqueda suya sobre `infra/` mostró sin querer líneas de `infra/.env` (dice que solo el bloque `LIVEKIT_*`, con los valores fijos del modo de desarrollo, los mismos de `infra/.env.example`); no leyó ni tocó `backend/.env`. El orquestador no lo ha verificado, porque no lee ningún `.env`; se informa al humano.

Sigue la revisión del plan por el manager.

## Revisión del plan por el manager (2026-11-17): CAMBIOS REQUERIDOS (N-01 a N-06)

`revision.md`, "## Revisión del plan — ENVIVO-01 (2026-11-17)": **247 líneas, SHA-256 `6d33f743a0b1858a98ddca7f1bf6a93a6dca218aefabb19a16ad1236083e3d81`**. Por lectura y grep, sin suites y sin leer ningún `.env`. Son correcciones de texto al plan; solo N-05 cambia algo de lo que decide el humano (los límites de PB-1 a).
- **Bloquean:** N-01 (falta en las listas cerradas de 01b a 01e la prueba E6 de `bloqueo-usuario.integracion.test.ts:696`, que cierra la lista de archivos de `adapters/db` con `$queryRaw`; el inventario de las pruebas que leen el código no vio las lecturas asíncronas); N-02 (la comprobación de versión y firma va justo después del commit de 01a, antes de 01b, no "antes de 01d"); N-03 (el enlace de `crear` acabaría en la transcripción de un agente: lo corre solo el humano y los demás subcomandos no imprimen URLs con host ni consulta); N-04 (falta en §D-R0 la regla del incidente con `infra/.env`, y VIVO-1A13 no debe recorrer `infra/`); N-05 (PB-1 a sin dos límites: las redirecciones, por el riesgo de SSRF, y la memoria de `minio.putObject` con tamaño desconocido); N-06 (el sondeo resucitaría una grabación que el administrador borró: decidirlo antes de la PARADA de la migración de 01b).
- **No bloquean:** N-07 a N-18 (entre ellos: un solo orden de bloqueo entre `GRABACION_LISTA` y el borrado de una clase; borrar una sala ya abierta responde `409`; la clase vinculada archivada; cinco pruebas del frontend que 01e rompe y la lista no tiene; `BBB_*` vacías cuentan como ausentes y `test/setup.ts` las borra; la comprobación humana no se puede hacer como está escrita; al cerrar 01a, también la suite completa del frontend; `envivo:comprobar` en "Comandos" de `AGENTS.md`) y N-19 a N-32, detalles (`fast-xml-parser` 5.11.2 ya está en el árbol, porque lo trae `minio`).
- **Comprobado por el manager:** C-1 a C-4 y C-13, la lista cerrada de 01a, los índices de «Próximas»; `requireInvitacion` sí hace falta; dejar la ruta del aviso de grabación lista para DEPLOY es correcto; nueve subentregas se justifican por conteo; los inventarios del frontend en una enmienda de arranque por subentrega son aceptables.
- **Las veinte decisiones, clasificadas:** (i) bloquean PB-1 y PB-2; (ii) decide el humano DH-02, DH-05, DH-07, DH-10, DH-11, DH-12 y DH-15, y confirma DH-01, DH-03, DH-04, DH-06 y DH-08; (iii) técnicas, basta informar la opción tomada: DH-09, DH-13, DH-14, DH-16, DH-17 y DH-18.
- **Regla para §D-R0 por el incidente:** ningún agente lee, busca ni lista `**/.env` ni `**/.env.*`, salvo `.env.example` por su ruta explícita; toda búsqueda los excluye y no usa `--hidden`, `--no-ignore`, `grep -r` ni `find -exec`; ninguna prueba ni script recorre `infra/` ni la raíz; si una salida muestra una línea de un `.env`, el agente no la copia, se detiene y lo reporta.

Copia del plan antes de la enmienda: `scratchpad/envivo01/plan-antes-enmienda-1.md` (906 líneas, SHA-256 `35a4f3c627e17a2df478f5de53c91fd75cc7c707a8fbdb6977188aa1ffada01c`). Vuelve al arquitecto.

## Enmienda 1 del plan (2026-11-17), del arquitecto, tras la revisión del manager

`plan.md` pasa de 906 a **1156 líneas, SHA-256 `4ca5ed2484913e18776325b9bb706978f64edb9376b08ed9bc6b871e5d7e2675`**. La enmienda vive en `## §E1.`, entre el encabezado y el resumen anterior, y manda sobre el resto donde choquen; lo reemplazado queda como historial con la marca "(Enmienda 1; N-xx)". El arquitecto aceptó los 32 hallazgos.
- **Los que bloqueaban:** N-01 (la prueba E6 entra a la lista cerrada de 01c y de 01d; 01b, `salas.ts` y `vinculos.ts` quedan sin SQL propio por regla; el inventario de las pruebas que leen el código, rehecho: 47 en el backend y 48 en el frontend); N-02 (la comprobación 1, de versión y firma, justo después del commit de 01a y antes de 01b; la 2 y la 3, en paralelo con 01b y 01c, antes de 01d); N-03 (`crear` lo corre solo el humano; los demás subcomandos no imprimen ninguna URL); N-04 (la regla de los archivos de entorno, literal, en §E1.4); N-05 (PB-1 a con sus límites: cada redirección se revisa, máximo dos saltos; partes fijas de 16 MiB; contador de bytes; una copia a la vez; corte a los 120 s sin datos); N-06 (una grabación borrada queda como lápida: el estado suma `borrada` y el sondeo deduplica por `record_id`).
- **Cambia el SQL previsto de la migración de 01b (§E1.5):** `estado_grabacion` con `borrada`, y un índice parcial nuevo, `grabaciones_listas_uso_idx`.
- **La comprobación humana, rehecha (§E1.9):** todo en local, 7 puntos y unos 10 minutos después de los 7 de FORO-01, y una segunda parte de unos 3 minutos cuando el proveedor termine de procesar la grabación; la prueba con teléfono y datos móviles y la de 30 personas pasan a la prueba piloto de DEPLOY.
- **Conteos:** 01a ~23 más 8 documentos; 01b 28; 01c 29; 01d ~32 (su enmienda de arranque recuenta y, si pasa de 33, propone partirla); 01e ~31; 01f a 01i, ~26 a 28.
- **Las decisiones, en tres grupos (§E1.3):** bloquean PB-1 y PB-2; el humano decide DH-02, DH-05, DH-07, DH-10, DH-11, DH-12 y DH-15, y confirma DH-01, DH-03, DH-04, DH-06 y DH-08; técnicas ya tomadas, que puede cambiar: DH-09, DH-13, DH-14, DH-16, DH-17 y DH-18. Lo que aprueba por escrito por el carril sensible, en §E1.2.

Sigue la verificación de la enmienda por el manager.

## Verificación de la Enmienda 1 por el manager (2026-11-17): APROBADO PARA EL HUMANO, con dos obligaciones técnicas

`revision.md`, "## Verificación de la Enmienda 1 — ENVIVO-01 (2026-11-17)" (348 líneas en total; SHA-256 `facf10c683a7cb8a3563dc4bd7e262814a76a57a4f142de44d2c33d370469970`). Por lectura. La enmienda atiende los 32 hallazgos y conserva el historial; el cotejo del manager coincide con el del orquestador (265 inserciones, 15 líneas cambiadas, 26 hunks; `4ca5ed24…`).
- **Dado por bueno:** la lápida de N-06 (correcta y suficiente; decisión técnica, que conviene informar al humano en una línea), el SQL nuevo, los límites de PB-1, el inventario rehecho (49 archivos, 47 pruebas, en el backend; 48 en el frontend), los tres grupos de decisiones y la comprobación humana en local. El tamaño de 01d (~32) y 01e (~31) no pide decisión del humano ahora: basta la regla de la enmienda de arranque.
- **Quedan, para una Enmienda 2 corta:** E-01, antes de 01b (la lista de próximas clases en vivo de una clase filtra por `inicio + duracion_minutos >= ahora`, que Prisma no compara: o una columna `termina_en` con su índice en el SQL de la migración, o `$queryRaw` en `sesiones-en-vivo.ts`, y entonces E6 cambia también en 01b); E-02, antes de 01d (`GRABACION_LISTA` ante una grabación ya borrada: si ya copió, borra el objeto o encola `BORRAR_OBJETOS`); E-03 (la URL y las listas exigen `estado = lista`; `DELETE` y `reintentar` sobre una lápida, `404`); E-04 (informar la lápida al humano); E-05 (a §E1.2 le faltan `ARCHITECTURE-ESSENTIALS.md` y `ARCHITECTURE.md` de 01a, y que `requireInvitacion` amplía ESSENTIALS "Autorización"); E-06 (a la comprobación humana le faltan los datos previos y un paso que borre del proveedor la grabación de la comprobación 2, para no pasar de los 100 MB del plan gratuito).
- **Recomendación del manager:** PB-1 (a) y PB-2 (a) (o (d) si el humano prefiere no tocar ahora los recursos); la opción (a) en las doce decisiones del grupo (ii).

Como el humano prefiere aprobar sobre el plan final, el orquestador pide primero la Enmienda 2 (E-01 puede cambiar el SQL previsto y E-05 la lista de lo que aprueba) y presenta el plan cuando el manager la verifique. Copia del plan antes de la Enmienda 2: `scratchpad/envivo01/plan-antes-enmienda-2.md` (1156 líneas, SHA-256 `4ca5ed2484913e18776325b9bb706978f64edb9376b08ed9bc6b871e5d7e2675`).

## Enmienda 2 del plan (2026-11-17), del arquitecto: E-01 a E-06

`plan.md` pasa de 1156 a **1345 líneas, SHA-256 `0e4b55d0bf9bccdbb5b198b4d48c1df16914b44f59810aa37d93b80ae60fe968`**. La enmienda vive en `## §E2.`, antes de §E1, y manda sobre §E1 y el resto donde choquen.
- **E-01:** una columna `termina_en` en `sesiones_en_vivo`, calculada por `core/` y amarrada por la base con un `CHECK` (`termina_en = inicio + make_interval(mins => duracion_minutos)`), con dos índices nuevos (`(clase_id, termina_en)` y `(termina_en) WHERE clase_id IS NULL`); `sesiones-en-vivo.ts` sigue sin SQL propio y E6 no cambia en 01b; «Próximas» de 01c usa el mismo criterio. Prueba nueva VIVO-1B19. **El SQL previsto completo y final de la migración de 01b está en §E2.1** (cinco tablas, un tipo, sus índices, llaves foráneas y seis restricciones a mano); es aditivo.
- **E-02 y E-03:** `GRABACION_LISTA` ante una grabación borrada (termina sin copiar, o encola `BORRAR_OBJETOS` si ya copió); toda lectura exige `estado = lista`; `DELETE` y `reintentar` sobre una lápida, `404`. Prueba nueva VIVO-1D15.
- **E-04 a E-06:** el aviso al humano sobre la lápida; §E1.2 con ESSENTIALS y ARCHITECTURE en 01a y "Autorización" en 01c; la comprobación humana con sus datos previos (los prepara el humano con la interfaz, en `campus_dev`) y el subcomando `borrar <recordID>` del script, que corre el programador tras la comprobación 3 (prueba nueva VIVO-1A16).
- **Sin cambio:** E6 en 01c y 01d, los C-n y los conteos (01a ~23 más 8 documentos, 01b 28, 01c 29, 01d ~32, 01e ~31).

Sigue la verificación de la Enmienda 2 por el manager.

## Verificación de la Enmienda 2 por el manager (2026-11-17): APROBADO PARA EL HUMANO (plan final)

`revision.md`, "## Verificación de la Enmienda 2 — ENVIVO-01 (2026-11-17)" (429 líneas en total; SHA-256 `8974fa52498be5c2d06452c899fb09e593bb7cd08b07e7b65b84b67cd33af99f`). Plan verificado: 1345 líneas, SHA-256 `0e4b55d0bf9bccdbb5b198b4d48c1df16914b44f59810aa37d93b80ae60fe968`. Por lectura; no se corrió ninguna suite ni se aplicó el SQL.
- **El diff:** 197 inserciones y 8 líneas cambiadas, en 12 hunks, todo lo declarado; solo se suman VIVO-1A16, VIVO-1B19 y VIVO-1D15; ningún C-n ni conteo cambia.
- **El SQL de §E2.1:** aditivo y compatible hacia atrás; `sesiones_en_vivo.clase_id` con `CASCADE`, coherente con el borrado de ADMIN-01 y con DH-10; `grabaciones.sesion_id` con `SET NULL`, correcto; `creado_por` con `RESTRICT`, como los autores de publicaciones, tareas y foros; cada consulta del plan tiene su índice y ninguno sobra; los `CHECK` son deterministas (con un intervalo de solo minutos, `timestamptz + interval` no depende de la zona horaria); Prisma representa todo lo que no va a mano.
- **E-02 y E-03:** sin carreras nuevas con el orden único (clase, después grabación).
- **Quedan dos detalles para el programador, que no cambian lo que decide el humano:** F-01, en 01a (`borrar <recordID>` se niega con `NODE_ENV=production` y solo borra grabaciones de una reunión `campus-prueba-*`, con su caso en VIVO-1A16); F-02, en 01b (cada marca "-- A mano:" del SQL dice el porqué, como en la migración de FORO-01).

Se presenta el plan final al humano, con lo que aprueba por escrito, las dos preguntas que bloquean, las doce decisiones que toma o confirma y las seis técnicas ya tomadas.

## Aprobación escrita del plan y decisiones del humano (2026-11-17)

**El humano aprobó por escrito el plan de ENVIVO-01 (carril sensible): "Apruebo el plan"**, sobre `plan.md` de 1345 líneas, SHA-256 `0e4b55d0bf9bccdbb5b198b4d48c1df16914b44f59810aa37d93b80ae60fe968` (con las Enmiendas 1 y 2), con lo que §E1.2 lista:
1. la migración de 01b, **como PARADA:** antes de `prisma migrate dev`, el SQL a la vista y su confirmación escrita;
2. `middleware/` en 01c: el paso nuevo `requireInvitacion`;
3. `infra/` en 01a: sale el servicio `livekit` de `infra/docker-compose.yml` y el bloque `LIVEKIT_*` de `infra/.env.example`;
4. borrar en 01a `infra/livekit/livekit.dev.yaml` y `frontend/src/services/liveService.ts`;
5. los cambios a `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE-ESSENTIALS.md`, `docs/ARCHITECTURE.md` y `.claude/agents/tester.md` de 01a (y ESSENTIALS "Autorización" en 01c), que transcribe el orquestador.

**Decisiones, todas en la opción recomendada:**
- **PB-1, "El proceso de fondo lo copia" (a):** el worker copia el video en flujo, con sus límites (solo desde el servidor de `BBB_URL`, cada redirección revisada y máximo dos saltos; partes de 16 MiB, sin disco; tope de tamaño; una copia a la vez; corte a los 120 s sin datos). **Con ello, la excepción escrita a la regla 6 de `AGENTS.md`,** que se anota en `AGENTS.md`, ESSENTIALS y ARCHITECTURE en la subentrega de grabaciones.
- **PB-2, "Copia al publicar" (a):** los recursos de aprendizaje nuevos de la clase de origen se copian a cada vinculada, sin sincronizar.
- **"Acepto las doce":** DH-02 (a) (grabación automática, sin control del maestro; RF-41 se reescribe al cierre), DH-05 (a) (salas del administrador para usuarios de la plataforma, por clase o por persona), DH-07 (a) (clase archivada: el alumno no ve sus grabaciones), DH-10 (a) (al borrar una clase se borran solo las grabaciones que ninguna otra clase muestra), DH-11 (a) (la copia del proveedor se borra tras copiarla; "nada se borra automáticamente" se refiere a nuestra copia), DH-12 (a) (vínculos solo del administrador; un origen por clase; recibe también las grabaciones que ya había), **DH-15 (a) (la dependencia `fast-xml-parser` en `backend/`, confirmada)**, DH-01 (a) (pestaña nueva), DH-03 (a) (micrófono apagado), DH-04 (a) (cupo de 50; los moderadores no cuentan), DH-06 (a) (programan los maestros de la clase y el administrador) y DH-08 (a) (las grabaciones, tercer bloque de «Recursos»).
- **Técnicas, tomadas con (a) e informadas al humano, que puede cambiarlas:** DH-09, DH-13, DH-14, DH-16, DH-17 y DH-18.
- **Informado:** la lápida de una grabación borrada; la prueba con teléfono y datos móviles pasa a la prueba piloto de DEPLOY; antes de 01d, el humano corre `npm run envivo:comprobar -- crear` en su terminal y entra unos 7 minutos a la sala de prueba.

Con el plan aprobado, las cinco subentregas de backend y las cuatro de pantallas quedan desbloqueadas; 01d espera además las comprobaciones 2 y 3 con la cuenta de prueba. Arranca 01a.

## Arranque de 01a (2026-11-17)

- **Docker y red, respuesta del humano de hoy:** "Docker encendido, red de casa". Vale solo para el 2026-11-17 y esa red; otro día u otra red se vuelve a preguntar antes de correr la suite del backend.
- **Base de 01a:** `21de3c3` (merge del PR #40), rama `feat/envivo-01-clases-en-vivo`. Árbol de partida: `docs/ESTADO.md` modificado y la carpeta del encargo sin commit (van en el commit de 01a); `docs/trabajo/DEPLOY-investigacion-vps.md` queda fuera. Ninguna suite corriendo.
- **V-01 de partida:** 312 `*.ataque`, lista `envivo01/v01-envivo-base.txt` del scratchpad (SHA-256 `e54ab39bcc7492952a5e0352be963ff6d78c4e55efb4c9bbb3f0d3a1399049de`), igual por contenido a la última de FORO-01 (`v01-foro01e-r2.txt`).
- **Hashes de partida de los documentos que 01a cambia por transcripción del orquestador** (autorizados en "Apruebo el plan", §E1.2 punto 6): `AGENTS.md` `003d81ba5c8e44eee14295d395aeb64abfdc4d9074bbdb905109ff2d781f960a`; `CLAUDE.md` `6d03889f4c2816f81db80c7f3cc9069c1ae6484aa7b42afd584488a29ca2deed`; `docs/ARCHITECTURE-ESSENTIALS.md` `06bac3e62dc8fb42980b8fe159605cda4bee2e553c9a8e6915512f060bbd58e9`; `docs/ARCHITECTURE.md` `c086833a004e75eece0128c21d0037937358ded49b8b10d8d78c645a2d06da9a`; `.claude/agents/tester.md` `a309483f43b02743afe99e8140773b9da9dbc446fbfcb8c46532d29d6f1aae44`. `README.md` (`2794c7bc23a01def4d95385faca54098b251ac07b7a5949afcc6ff90ed259bdb`) lo cambia el programador (archivo 5 de "Se toca").
- **Recorrido de 01a:** no tiene C-n ni lista cerrada de pruebas normales, así que no hay ronda 0 previa: el programador implementa; el tester hace la comprobación de arranque sobre su árbol (§D-R0: lo vigilado sigue verde) y ataca; el manager verifica el resumen y cierra con las dos suites completas (backend y frontend, N-17).

## Documentos de transición de 01a (2026-11-17): aplicados por el orquestador

**Autorización:** "Apruebo el plan" (§E1.2, punto 6: `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE-ESSENTIALS.md`, `docs/ARCHITECTURE.md` y `.claude/agents/tester.md`, sin LiveKit y con `envivo:comprobar` en "Comandos") y DH-15 (a) (`fast-xml-parser`).
- **Cómo:** `envivo01/documentos_transicion_01a.py` del scratchpad, de anclas únicas (se detiene si un ancla no aparece exactamente una vez), ensayado antes sin escribir. Copias previas en `envivo01/docs-antes-01a/`. Se aplicaron mientras el programador implementaba; ninguno es archivo suyo.
- **Cotejo** (`git diff -U0 21de3c3`: 17 hunks, uno por ancla; antes → después, SHA-256):
  - `AGENTS.md` (4; 215 líneas): `003d81ba…` → **`0c799f20356b0168deb6dffecae0b9e5778799538a6880fca063a56aa7d80b4b`** (hash de referencia desde ahora). "Comandos": `docker compose up -d` sin la frase de LiveKit y la línea nueva de `npm run envivo:comprobar` después de `reset:admin`, literal de §E1.10; "Estructura": `infra/` sin `livekit/`; regla 1: `fast-xml-parser` en lugar de `livekit-server-sdk`.
  - `CLAUDE.md` (3; 278 líneas): `6d03889f…` → `206a1d7710070772b0117227ad658ce4e6fcee0c3a1404f7d093f001d2fa8338`. `/infra` sin la frase de `livekit`; sale la viñeta de `services/liveService.ts`; `adapters/`: «live (BigBlueButton por su API)».
  - `docs/ARCHITECTURE-ESSENTIALS.md` (2; 158 líneas): `06bac3e6…` → `13e9b26db3c4f3f6e2245e2a5ed755d4065dce3a5af79827419fe732203aaf18`. "Capas" con `fast-xml-parser`; la viñeta de `dev` de "Clases en vivo" termina en «…sin llamar al proveedor.».
  - `docs/ARCHITECTURE.md` (7; 613 líneas): `c086833a…` → `afa5ac89c05f7b39b871555f929dd46c15f890843458fe778884864b4023811a`. §1 (principio 2), §4 "Contenedores" y "Entornos" (la frase del bloque `LIVEKIT_*` de `infra/.env`), §5 (el árbol: `services/` sin `liveService` e `infra/` sin `livekit/`; la regla de capas con `fast-xml-parser`) y §12 "Desarrollo".
  - `.claude/agents/tester.md` (1; línea 84): `a309483f…` → `d15535f196b583a8db8d0e438ab13d229a48d0dea786e35de193df806b3d08bd`.
- **Para el manager (a verificar con el diff):** (1) el plan cita el texto literal de `AGENTS.md` y describe el de los demás; donde describe, se quitó solo la frase de LiveKit, sin redactar nada nuevo. En `ARCHITECTURE.md`, tres hunks no están nombrados uno por uno pero caen en "§4" y "§5 … sin LiveKit": la línea de `infra/.env` de "Entornos" y las dos del árbol de §5. (2) La línea de "Comandos" es la literal de §E1.10, que lista `<version|firma|crear|grabaciones|video>`; el subcomando `borrar` llegó después, con §E2.5, y no está en esa línea. Queda como observación: sumarlo a `AGENTS.md` necesita la autorización del humano.
- Lo que sigue con LiveKit en estos documentos es historia (regla 11 de `AGENTS.md`, D-10 y D-33, ESSENTIALS "Proveedores" y "Previsto"), y la tabla `clases_en_vivo` de ARCHITECTURE §14, que se corrige al cierre de ENVIVO. `docs/ESTADO.md` (§5 y la fila de §3) va con el cierre de 01a.

## Implementación de 01a por el programador (2026-11-17): sin PARADAS

- **Entregó:** `resumen-programador.md` (240 líneas, SHA-256 `b6ee3d87a8c53aa083ce4f5fe760225f21e72b926deff0718b3f3b113c699500`). 23 archivos (11 modificados, 2 borrados, 10 nuevos), los de "Se toca". Declara: `lint` y `build` de backend y frontend en verde; backend, 17 archivos y 196 casos de los módulos tocados y las vigiladas; frontend, `src/services`, 7 archivos y 59 casos; 75 casos nuevos `VIVO-1A`; 15 mutaciones restauradas (14 tumbaron su prueba; la M15 la declara redundante con `exigirIds` del adaptador). Sin verificar todavía por el manager.
- **Comprobado por el orquestador:** `git status` muestra solo los 23 archivos del programador, los cinco documentos de transición, `docs/ESTADO.md` y la carpeta del encargo; V-01 sin cambio (312 `*.ataque`, idénticas a la lista de partida); `package-lock.json` gana una línea; ninguna suite corriendo.
- **Dependencia (DH-15 a):** `fast-xml-parser` 5.11.2, MIT; sus transitivas ya estaban en el lock por `minio`, según el programador.
- **Incidentes que declara el programador:** (1) usó `grep -r` una vez sobre `frontend/src`, limitado a `.ts` y `.tsx`: va contra la regla de §E1.4; dice que no salió ninguna línea de un `.env` y que después usó solo la búsqueda con la exclusión. Se informa al humano. (2) Terminó un `cat` suyo que quedó colgado (procesos que él arrancó).
- **Dudas y decisiones que el plan no fijaba (§6 de su resumen), para el manager:** D-3 (`maxParticipants = cupo + 3` en el adaptador; riesgo de doble definición en 01b), D-4 (`redirect: "error"` en las llamadas a la API), D-5 (endurecimientos del lector XML, `createTime` numérico y codificación de `!'()*`), D-6 (`checksum=` en una prueba suya), D-8 (`borrar` no está en la línea de "Comandos" de `AGENTS.md`), VIVO-1A09 cubierta sobre la función interna del adaptador y VIVO-1A12 sin las grabaciones configurables del doble (01d).
- **No corrió** `envivo:comprobar` ni nada contra el proveedor.

Sigue la verificación del resumen por el manager (con la revisión de los documentos de transición) y, después, la comprobación de arranque y el ataque del tester. Nunca dos suites a la vez: uno después del otro.

## Verificación del resumen de 01a por el manager (2026-11-17): ACEPTADO

- **Entregó:** la sección "Verificación del resumen del programador — ENVIVO-01a (2026-11-17)" de `revision.md` (535 líneas, SHA-256 `9af683ebe5193838202df2674129185baadce71e91d6e64c349fb1dcdb151c62`).
- **Su corrida coincide con el resumen:** backend 17 archivos / 196 casos; frontend `src/services` 7 / 59; 97 casos en los cinco archivos de prueba, 75 `VIVO-1A`; 23 archivos, nada fuera de "Se toca"; 312 `*.ataque` idénticas; `package-lock.json`, una línea. `lint` y `build` de los dos paquetes con salida 0. Además corrió las pruebas que leen el código: backend 12 / 180 y frontend 4 / 124, en verde.
- **En el código:** F-01 cumple sus tres condiciones; solo `crear` imprime una URL; el puerto tiene solo `abrirSala`, `enlaceDeEntrada` y `estadoDeLaSala`; `test/setup.ts` borra `BBB_*`; `fast-xml-parser` solo en `adapters/live`; el script lee la configuración por `config/`; VIVO-1A13 lee por ruta explícita; `infra/` cambia solo en sus tres archivos.
- **Arbitraje:** D-1, D-2, D-4, D-5, D-6, D-7 y la redundancia de M15, aceptadas. **D-3** (`cupo + 3` solo en el adaptador), aceptada con una nota obligatoria antes de 01b: la línea 870 del plan (`core/envivo/entrada.ts` deja de definir `maxParticipantes`) y la 1174 (VIVO-1B11: el doble recibe `cupo` 50) cambian con una enmienda corta del arquitecto, que el manager verifica antes de arrancar 01b. D-1 y D-2, nota para la enmienda de arranque de 01d.
- **Documentos de transición:** los 17 cambios son solo lo autorizado y los hashes coinciden; los tres de `ARCHITECTURE.md` no nombrados uno por uno, aceptados.
- **M-01 (menor):** el bloque de código de `README.md` suma `|borrar`; lo aplica el programador en la ronda del tester.
- **Para el humano:** (1) el manager recomienda sumar `borrar` a la línea de "Comandos" de `AGENTS.md`, con texto exacto en `revision.md`; necesita su autorización. (2) El incidente del `grep -r` no tuvo efecto (limitado a `.ts` y `.tsx` de `frontend/src`); propone llevar la regla de §E1.4 a `AGENTS.md` o a la definición del programador al cierre de ENVIVO.

Sigue la comprobación de arranque y el ataque del tester.

## `AGENTS.md`, "Comandos" con `borrar` (2026-11-17): autorizado por el humano

- **Pregunta del orquestador** (recomendación del manager, `revision.md` línea 522) y **respuesta del humano:** "Autorizo sumarlo (Recomendada)".
- **Aplicado** por transcripción literal (`envivo01/agents_borrar.py`: copia la línea de `revision.md` y reemplaza la única línea de `AGENTS.md` que empieza con `npm run envivo:comprobar -- `). Copia previa `envivo01/AGENTS-antes-borrar.md` (`0c799f20…0b4b`). `git diff --no-index --stat`: una línea cambiada. **`AGENTS.md` queda en SHA-256 `78da2a329beac5d5123770a66d4736c66d63ea6c39e749db92f187e5e118f03a`** (215 líneas): hash de referencia desde ahora.

## Ronda 1 del tester en 01a (2026-11-17): ROTO (T-01 media; T-02, T-03 y T-04 bajas)

- **Comprobación de arranque:** limpia, sin PARADA (backend 17 archivos / 196 casos; frontend `src/services` 7 / 59; `lint` del backend con salida 0).
- **Transcripción con cotejo de `reporte-tester.md`:** la herramienta rechazó que el tester escribiera su reporte («Subagents should return findings as text»). El orquestador lo transcribió con `envivo01/transcribir_reporte.py`, que copia el texto que el tester intentó escribir (la entrada de su `Write`, dos intentos idénticos, tomada de su registro de sesión) sin cambiar contenido, con una nota de transcripción al inicio. SHA-256 del cuerpo: `a5b010e540307c066115bd09227c38eb951c6a011a7b496d67b8e70ade660158` (202 líneas; coincide con `tail -n +3` del archivo). Archivo resultante: 204 líneas, SHA-256 `242a534dd198b3a909a250e4aa8c884cd7a8f9cdaff70cdafbc18ce53a931425`.
- **Sus pruebas:** cuatro `*.ataque` nuevas (`adapters/live/bbb-01a-r1`, `scripts/comprobar-bbb-01a-r1`, `config/envivo-01a-r1` y `test/envivo-01a-r1`), 155 casos: 130 verdes y 25 rojos, que son los hallazgos. **V-01:** 316 `*.ataque` (las 312 de partida, idénticas, y las 4 nuevas); lista `envivo01/v01-envivo-01a-r1.txt` (SHA-256 `59aa661320c0ae510dc9b6f31aee4b8dc3abd188db6661fb4d8b2c7121f962d8`).
- **Hallazgos:** **T-01** (media): el `returncode` crudo del proveedor llega a la causa que se registra en el log y a la salida del script (`detalle: …`); puede traer la URL, la firma o el secreto si el proveedor los repite. **T-02** (baja): `estadoDeLaSala` lee un `participantCount` ausente, ilegible o repetido como 0. **T-03** (baja): `config/env.ts` acepta `BBB_URL` con consulta, fragmento, credenciales o blancos alrededor. **T-04** (baja): `video` trata un `3xx` sin `Location` como redirección al mismo host.
- **Observaciones O-01 a O-11**, para el arbitraje del manager; O-01 (el doble marca la sala abierta al crearla; en BigBlueButton `running` es cierto solo cuando ya entró alguien) interesa al plan de 01b.
- **Mutaciones del tester:** tres, en archivos de "Se toca", restauradas e idénticas. Sin incidentes con la regla de `.env`; no corrió nada contra el proveedor.

Sigue la corrección del programador (T-01 a T-04 y M-01, con hermanos y estados vecinos) y la ronda 2 del tester.

## Corrección de la ronda 1 de 01a por el programador (2026-11-17) y `reporte-tester.md` completado

- **`reporte-tester.md` estaba incompleto (falla del orquestador, corregida):** el texto que el tester intentó escribir llegaba hasta «Atacado sin hallazgos»; faltaban Mutaciones, Conteos, Observaciones (O-01 a O-11) y Veredicto, que venían en su mensaje de entrega. Se agregaron tal cual desde su registro de sesión (líneas 212 a 257 del mensaje; SHA-256 del fragmento `74cb4704b6bdf49e97dae76d5d9d3cebbf1543a268722e34ea6ee791f9bf35f8`), con una segunda nota de transcripción. Las primeras 204 líneas no cambiaron (`cmp`). **Archivo completo: 253 líneas, SHA-256 `ec30c30e0e297b618db4e5d0892583dd45d7260538264c13cd22866aa37301c0`.** Consecuencia: el programador corrigió con el archivo incompleto; las observaciones que tocaban a sus remedios (O-02, O-03, O-04, O-05, O-09, O-10) iban en el mensaje del orquestador y las atendió; O-06, O-07 y O-08 quedan para el arbitraje del manager y O-11 es M-01, ya corregido.
- **El programador entregó** la sección "## Corrección de la ronda 1 — 01a" de `resumen-programador.md` (467 líneas, SHA-256 `29f37052bd4b2d586b89b5332cc6ddbb4ec0817b90c50c2cb00c01d50676ff61`). Sin PARADA. Declara: `lint` y `build` del backend con salida 0; 21 archivos y 389 casos, cero rojos, con los 155 del tester y las ocho vigiladas; 38 casos propios nuevos (135 en sus cinco archivos, 113 `VIVO-1A`); 22 mutaciones restauradas (R12 redundante, declarada).
- **Remedios que declara:** T-01 por lista blanca (motivo fijo en la causa, `messageKey` solo con forma de identificador y sin el secreto ni el host; en el script, todo texto del proveedor con forma permitida o «(sin dato legible)»); T-02, 503 si `running`, `participantCount`, `moderatorCount` o `createTime` no se entienden; T-03, `BBB_URL` con espacios, `?`, `#`, `@` o credenciales se rechaza con mensaje fijo, y la base se arma con la URL analizada; hermanos: `BBB_SECRET` con blancos al borde, cupo y tamaño solo con dígitos; O-05, un `URIError` al firmar es 503; T-04, solo se sigue 301, 302, 303, 307 o 308 con `Location` no vacía a otra URL; M-01, `README.md`; O-02, `test/setup.ts` borra también `BBB_CHECKSUM`, `ENVIVO_CUPO_POR_SALA` y `GRABACION_TAMANO_MAXIMO_MB`.
- **Desviaciones que declara:** 4 de los 38 casos escritos después del código (una mutación mostró que nada vigilaba la guarda); un archivo de prueba temporal creado y borrado en `src/scripts/`; una copia previa en `/tmp` en lugar del scratchpad. Sin incidentes con los `.env`.
- **Dudas para el manager:** un `@` en la ruta de `BBB_URL` queda rechazado por el filtro de credenciales; fuera de 01a, `PORT` e `INVITACIONES_LIMITE_DIARIO` aceptan `0x10`, `1e2` y blancos (solo reportado).
- **Comprobado por el orquestador:** V-01 sin cambio (316, idénticas a `v01-envivo-01a-r1.txt`); `git status` sin archivos fuera de "Se toca", las cuatro `*.ataque` del tester y los documentos; ninguna suite corriendo.

Sigue la ronda 2 del tester.

## Ronda 2 del tester en 01a (2026-11-17): ROTO (T-05 media, T-06 baja)

- **Entregó:** la sección "## Ronda 2 — 01a" de `reporte-tester.md`, escrita por él con `cat >>` (líneas 254 a 445; las 253 transcritas no cambiaron: mismo SHA-256 `ec30c30e…01c0`). Archivo: 445 líneas, SHA-256 `2709c265616990286117f098e7d51db6d707cf88089c75a22899216b037e67df`.
- **T-01 a T-04 y M-01: cerrados** en los casos reportados; sus 155 casos de la r1, en verde sin tocarlos.
- **T-05 (media), vecino de T-01:** la lista blanca deja pasar una firma en hexadecimal (cumple la forma de `messageKey`; el script la admite en `returncode`, `messageKey`, `borrar` y como segmento de una ruta) y el secreto en otra caja (la comparación distingue mayúsculas), a la causa del log y a la salida del script. 8 casos rojos (ATQ-VIVO-40a a 40c, 50a a 50d y 53).
- **T-06 (baja), vecino de T-04:** `video` sigue un `302` a la misma URL con un fragmento, lo informa como «sí, al mismo host» y sale con 0. 1 caso rojo (ATQ-VIVO-52).
- **Cifras del tester:** 111 casos nuevos en cuatro archivos `…-01a-r2.ataque` (102 verdes, 9 rojos); corrida de la ronda, 25 archivos y 500 casos, 9 rojos; `lint` del backend con salida 0; las pruebas que leen `src/` entero, 12 / 180 en verde. Tres mutaciones restauradas. Sin incidentes.
- **V-01:** 320 `*.ataque` (las 316 de antes, idénticas, y las 4 de la r2); lista `envivo01/v01-envivo-01a-r2.txt` (SHA-256 `b80e59e28f5beda95b2e32f1a2b3806262f01bfa92e2bca3086deb8f35b43aa6`).
- **Observaciones nuevas O-12 a O-15** (O-13 y O-14 para 01b; O-15, el `@` en la ruta de `BBB_URL`, para el manager).

Sigue la corrección del programador y la **ronda 3, que es la última** antes de escalar (`AGENTS.md`, "Flujo", paso 6).

## Corrección de la ronda 2 de 01a por el programador (2026-11-17)

- **Entregó** la sección "## Corrección de la ronda 2 — 01a" de `resumen-programador.md` (657 líneas, SHA-256 `c5008da5d50e924fdaaf8d4326ff282dc9cb3cf81bc3afc56a155ba54857bf87`). Sin PARADA; ninguna `*.ataque` tocada (V-01: 320, idénticas a `v01-envivo-01a-r2.txt`).
- **Declara:** `lint` y `build` del backend con salida 0; 25 archivos y 535 casos, cero rojos (los 500 de la ronda y 35 propios nuevos; 170 en sus cinco archivos); 24 mutaciones restauradas (Q3, redundancia declarada).
- **T-05:** ningún texto libre del proveedor llega a la causa ni a la salida. En la causa, el `messageKey` solo pasa si está en una lista cerrada de 13 claves; en el script, `returncode`, `messageKey`, `state`, tipo de formato y `Content-Type` contra listas cerradas, versión solo numérica, `recordID` y `meetingID` solo con su forma exacta, y la ruta impresa por su forma (segmentos clasificados; lo demás, «(otro)»). Segunda barrera: `repiteUnDatoSensible` compara, sin distinguir mayúsculas, contra el secreto, el host y las firmas que mandó el proceso (contenido, trozo de 6 o más, u 8 caracteres seguidos en común).
- **T-06:** `mismoRecurso` compara esquema, host, ruta normalizada y consulta, sin el fragmento; si la `Location` apunta al mismo recurso, «sin destino que seguir» y salida 1, en cualquier salto.
- **Desviaciones que declara:** 4 casos escritos después del código (tres mutaciones no tumbaron nada al principio); ajustó 5 aserciones de su propio `comprobar-bbb.test.ts` porque el remedio cambia lo que se imprime («r-1» no tiene forma de `recordID`).
- **Para la comprobación 3:** un `Content-Type` fuera de la lista cerrada sale como «(sin dato legible)»; si el proveedor sirve el MP4 con un tipo raro, el script no dirá cuál.
- O-13 y O-14 quedan para 01b; O-15, para el manager.
- **Comprobado por el orquestador:** `git status` sin archivos fuera de "Se toca", las ocho `*.ataque` del tester y los documentos; ninguna suite corriendo.

Sigue la ronda 3 del tester, la última.

## Ronda 3 del tester en 01a (2026-11-17): ROTO (T-07 media). Tercera ronda: se escala al humano

- **Entregó:** la sección "## Ronda 3 — 01a" de `reporte-tester.md` (líneas 446 a 598, con `cat >>`; las 445 anteriores no cambiaron, SHA-256 `2709c265…e67df`). Archivo: 598 líneas, SHA-256 `bdc2eae61daa76c3f3c3a801f7ffcc6a1093ff606948ad564ca0b15ba2d6219f`.
- **T-05 y T-06: cerrados.** La lista cerrada de claves y la barrera resisten; el script no imprime firma ni secreto; `borrar`, `crear`, `grabaciones` y `video` siguen sirviendo para §D-1.
- **T-07 (media), creado por el remedio de T-06:** `mismoRecurso` quita la barra final antes de comparar y trata `/x` y `/x/` como el mismo recurso. Ante una redirección de directorio legítima (`301` de `…/<recordID>` a `…/<recordID>/`), `video` dice «sin destino que seguir», no pide el destino y sale con 1: daría una PARADA falsa en la comprobación 3 de §D-1, que decide PB-1. Sin fuga de datos. 2 casos rojos de ATQ-VIVO-90 en `backend/src/scripts/comprobar-bbb-01a-r3.ataque.test.ts`.
- **Cifras del tester:** 50 casos nuevos en dos archivos `…-01a-r3.ataque` (2 rojos); corrida de la ronda, 27 archivos y 585 casos, 2 rojos; `lint` del backend con salida 0; las pruebas que leen `src/` entero, 180 en verde. Cuatro mutaciones restauradas. Sin incidentes.
- **V-01:** 322 `*.ataque` (las 320 de antes, idénticas, y las 2 de la r3); lista `envivo01/v01-envivo-01a-r3.txt` (SHA-256 `4e0ee475e9833cdb98aa8b9b85931c6df60d1d7946d407d0e8218837c5fa8e0c`).
- **Observaciones nuevas O-16 a O-19** (de 01a, sin fuga); O-01, O-13 y O-14 siguen abiertas para 01b; O-15, para el manager.
- **Escalado:** `AGENTS.md`, "Flujo", paso 6: máximo tres rondas; a la tercera se escala. El orquestador lleva la decisión al humano.

## Decisión del humano sobre el escalado de 01a (2026-11-17): ronda 4 acotada a T-07

- **Pregunta del orquestador:** cómo seguir con T-07 tras agotar las tres rondas. **Respuesta del humano:** "Ronda 4 acotada a T-07 (Recomendada)".
- **Alcance:** el programador corrige solo la comparación de URL de `video` (`mismoRecurso`) y sus vecinos; el tester hace una cuarta ronda limitada a ese remedio. Después, la revisión final del manager con las dos suites completas y el commit de 01a.

## Corrección de la ronda 3 de 01a por el programador (2026-11-17): T-07

- **Entregó** la sección "## Corrección de la ronda 3 — 01a" de `resumen-programador.md` (769 líneas, SHA-256 `1a57955886801e5cd817e0598f452ae0fd9ff8b3010ba4705d921f8f1333ae51`). Sin PARADA; solo cambió `scripts/comprobar-bbb.ts` y `comprobar-bbb.test.ts`; ninguna `*.ataque` tocada (V-01: 322, idénticas a `v01-envivo-01a-r3.txt`).
- **Remedio:** `mismoRecurso` ya no quita la barra final y compara la consulta tal como viaja; solo iguala lo que un servidor no distingue (fragmento, caja del esquema y del host, puerto por omisión, «.» y «..», caja de los dígitos de un `%XX` y `%7E` contra `~`). La lista cerrada y la barrera, sin cambio.
- **Declara:** `lint` y `build` del backend con salida 0; 27 archivos y 616 casos, cero rojos; 34 casos nuevos `(T-07)` escritos antes del código; quitó 4 casos suyos de la ronda 2 que fijaban la conducta equivocada; 5 mutaciones restauradas.

Sigue la ronda 4 del tester, acotada a T-07.

## Ronda 4 del tester en 01a, acotada a T-07 (2026-11-17): RESISTE

- **Entregó:** la sección "## Ronda 4 — 01a (acotada a T-07)" de `reporte-tester.md` (líneas 599 a 708; las 598 anteriores no cambiaron, SHA-256 `bdc2eae6…219f`). Archivo: 708 líneas, SHA-256 `9cba13835fa2a9667045cbb95d78e57b1b2a3a017fc9db5ffa6d10ff4927491f`.
- **T-07: cerrado**, sin hallazgos nuevos ni regresiones en lo que depende de `mismoRecurso`. 38 casos nuevos en `backend/src/scripts/comprobar-bbb-01a-r4.ataque.test.ts`, todos verdes; tres mutaciones restauradas.
- **Cifras del tester:** corrida de la ronda, 28 archivos y 654 casos, cero rojos; `lint` del backend con salida 0. Sin incidentes.
- **V-01:** 323 `*.ataque` (las 322 de antes, idénticas, y la de la r4): las 312 de partida más 11 del tester en 01a. Lista `envivo01/v01-envivo-01a-r4.txt` (SHA-256 `36d8e2426991525cb0fb385ed55b6cc42222debd20b584e957400e049e28c502`).
- **Observaciones nuevas O-20 y O-21** (sin efecto en el resultado). Abiertas para el manager: O-06, O-07, O-08, O-15 a O-19; para 01b: O-01, O-10, O-13, O-14 y la nota de D-3.
- **Recorrido de 01a:** cuatro rondas del tester (tres ROTO y la cuarta, autorizada por el humano, RESISTE); siete hallazgos, todos cerrados: T-01 y T-05 (textos del proveedor en el log y en la salida), T-02, T-03, T-04 con sus vecinos T-06 y T-07 (redirecciones de `video`).

Sigue la revisión final del manager, con las suites completas del backend y del frontend (N-17).

## Revisión final de 01a por el manager (2026-11-17): APROBADO. Cierre de 01a

- **Entregó:** la sección "## Revisión final — ENVIVO-01a (2026-11-17)" de `revision.md` (722 líneas, SHA-256 `9194791e8087325db02d238595a19936b62263c55d3d4b5c051fec4150742e48`).
- **Suites completas, una después de la otra (N-17):** backend, 314 archivos y 3756 casos; frontend, 382 y 9008; `lint` y `build` de los dos, en verde. Frente al cierre de FORO-01 (299 / 3223), el backend suma 15 archivos (4 pruebas del programador y 11 `*.ataque` del tester) y 533 casos (179 y 354); el frontend no cambia. PA-07 del backend, limpia (los 5 `P2028` y los 10 «Error no controlado» son los del inventario del cierre de FORO-01).
- **Correcciones del programador (T-01 a T-07 y O-02):** en el código como las describe; sus tablas de hermanos y vecinos coinciden. Cinco mutaciones del manager, una por remedio, restauradas e idénticas. Desviaciones declaradas, aceptadas.
- **"Se toca", `AGENTS.md` (`78da2a32…f03a`) y V-01 (323):** conformes; `infra/` solo en sus tres archivos.
- **Observaciones O-01 a O-21:** cerradas O-02, 04, 05, 09, 10 y 11; aceptadas O-08, 12, 15, 16, 18, 20 y 21; O-17 con regla para leer las comprobaciones (una versión «(sin dato legible)» no es PARADA: el humano la lee en el panel del proveedor; un `Content-Type` fuera de lista lo decide la enmienda de arranque de 01d); O-03 y O-07, filas nuevas de `ESTADO.md` §3; O-01, O-10 y O-13, con D-3, a la enmienda corta de 01b; O-06, O-14 y O-19, con D-1 y D-2, a la enmienda de arranque de 01d.
- **`docs/ESTADO.md`, cierre aplicado por el orquestador** (`envivo01/cierre_estado_envivo01a.py`, de anclas únicas, que copia de `revision.md` los textos del manager; ensayado antes; copia previa `envivo01/ESTADO-antes-cierre-01a.md`, SHA-256 `d3d53eeb544ef71c7ac86a7c78e0b7c946cbe046be6a71fb82e286366e006956`): el encabezado; la sección 2 (01a cerrada, con qué trae, recorrido, cifras y lo que sigue); en la sección 3, las dos filas de DOCS-05 que se cierran y cuatro nuevas; las decisiones de 01a en la sección 4; la nota del servicio `livekit` en la sección 5; y la medición de 01a en la sección 6. Queda en 947 líneas, SHA-256 `7f5d7ed73fda3667f65ad77e0d095ef4e32a43258531aab7927eb54c2eaa74a9`.
- **Propuesta del manager para el cierre de ENVIVO:** llevar a `AGENTS.md` la regla de los archivos de entorno (§E1.4), para todos los agentes. La decide el humano.

Sigue el commit del humano; después, la comprobación 1 (versión y firma) y la enmienda corta de 01b.
- **El commit de 01a:** `git add -n -A -- backend frontend infra eslint.config.mjs README.md package-lock.json AGENTS.md CLAUDE.md .claude/agents/tester.md docs/ARCHITECTURE-ESSENTIALS.md docs/ARCHITECTURE.md docs/ESTADO.md docs/trabajo/ENVIVO-01-clases-en-vivo` da 43 rutas, más los dos borrados que ya están en el índice (`frontend/src/services/liveService.ts` e `infra/livekit/livekit.dev.yaml`): 45 en total (23 del programador, 11 `*.ataque` del tester, 5 documentos de transición, `docs/ESTADO.md` y 5 de la carpeta del encargo). `docs/trabajo/DEPLOY-investigacion-vps.md` queda fuera.

## Commit de 01a (2026-11-18)

- El humano avisó "commit realizado". Leído con `git log`: **`fff958a`** (`feat(envivo): ENVIVO-01a, retiro de LiveKit, configuración BBB_* y adaptador de BigBlueButton`), 45 archivos, sobre `21de3c3`. Árbol limpio salvo `docs/trabajo/DEPLOY-investigacion-vps.md`, que sigue fuera. `fff958a` es la base de 01b dentro de los paquetes.
- **Sigue, en paralelo:** la comprobación 1 de §D-1 (el programador corre `version` y `firma` con la cuenta de prueba y escribe `comprobaciones.md`; es la primera llamada real al proveedor) y la enmienda corta de 01b (Enmienda 3 del arquitecto, con las notas del manager de `revision.md`, "Para el arquitecto"). Copia previa del plan: `envivo01/plan-antes-enmienda-3.md`, SHA-256 `0e4b55d0bf9bccdbb5b198b4d48c1df16914b44f59810aa37d93b80ae60fe968`.

## Docker y red del 2026-11-18, y comprobación 1 de §D-1

- **Docker y red, respuesta del humano de hoy:** "Docker encendido, red de casa". Vale solo para el 2026-11-18 y esa red.
- **Comprobación 1 (versión y firma), corrida por el programador el 2026-11-18** con la cuenta de prueba, una ejecución de cada subcomando, desde `backend/`:
  - `npm run envivo:comprobar -- firma`: salida 0, «firma con sha256: SUCCESS». **Pasa.**
  - `npm run envivo:comprobar -- version`: salida 0, «bbbVersion: (sin dato legible)» y «apiVersion: 2.7». **Abierto:** la versión de BigBlueButton no se pudo leer; `apiVersion` no es la versión de BigBlueButton. Según el arbitraje del manager (O-17) no es PARADA: el humano la lee en el panel del proveedor y confirma que es 2.6 o mayor.
  - Sin 503 ni redirecciones. El programador declara que ninguna salida mostró URL, host, `checksum` ni secreto, que no leyó ningún `.env` y que no corrió `crear`, `grabaciones`, `video` ni `borrar`.
  - Registro: `comprobaciones.md` (nuevo), con las comprobaciones 2 y 3 pendientes.

## Enmienda 3 del plan (2026-11-18), del arquitecto: corta, antes de 01b

- **Entregó:** `plan.md` con la sección `## §E3. Enmienda 3 (2026-11-18)` (líneas 14 a 88), que manda sobre §E2, §E1 y el resto. 1420 líneas, SHA-256 `7a66128df29fb379b0ddfee9ff10a88cd8abcca891522e7165fba2e4af93f04a`. Copia previa: `envivo01/plan-antes-enmienda-3.md` (`0e4b55d0…fe968`, 1345 líneas). Estado del plan: LISTO.
- **Qué resuelve:** D-3 (el «+ 3» del cupo, solo en el adaptador); O-01 (la regla de `decidirEntradaDeAsistente`: sin `abierta_en` o con `createTime` nulo, `409 CLASE_EN_VIVO_NO_INICIADA`; asistentes = `max(0, participantes − moderadores)`; al cupo, `409 SALA_LLENA`; no exige `running`); O-13; O-10; el `createTime` de la entrada; el cupo en `construirApp`; el doble con `modoDeApertura`; VIVO-1B05 con siete casos, VIVO-1B11 y 1B12 reescritas y VIVO-1B20 nueva.
- **Inventarios de 01b contra `fff958a`:** C-1 a C-4 conservan sus anclas; **C-20 nuevo** (`backend/test/envivo-01a-r1.ataque.test.ts:42-51`, ATQ-VIVO-30: la regla que prohíbe todo `import` en `core/envivo/` pasa a admitir solo `AppError` y `@campus/shared`); lista cerrada de pruebas normales: `clases-archivadas-matriz.integracion.test.ts`. "Se toca" de 01b: 30 archivos (antes 28): entran `config/envivo.ts` y esa `*.ataque`.
- **Decisiones para el humano, según el arquitecto:** ninguna (la regla de O-01 precisa DH-06 (a), ya aprobada; el alumno ve lo mismo). No toca el SQL de §E2.1, el puerto ni el adaptador de 01a.
- Notas para la enmienda de arranque de 01d, apuntadas en §E3.4.

Sigue la verificación del manager y, con ella, la aprobación de la Enmienda 3 por el humano.

## Verificación de la Enmienda 3 por el manager (2026-11-18): CAMBIOS REQUERIDOS (G-01), y corrección del arquitecto

- **El manager** (`revision.md`, "## Verificación de la Enmienda 3 — ENVIVO-01 (2026-11-18)"; 795 líneas, SHA-256 `127b2a67a7b9cdedf11af986b0461d015f731446e028ed53174fa5a0f0720581`): el diff contra la copia son solo los 6 hunks de la enmienda; D-3, O-01, O-10, O-13, el `createTime`, el cupo en `construirApp`, el doble y las anclas de C-1 a C-4 y C-20, conformes con el código de 01a; 30 archivos cabe en "unos 30". **G-01 (bloquea 01b):** el texto nuevo de C-20 pondría en rojo las pruebas de `core/envivo/`, que importan `vitest`. G-02 (dónde se genera el `meetingID`), G-03 (decir quién aplica los C-n) y G-04 (qué anota la comprobación 2), notas. Coincide con el arquitecto: ninguna decisión nueva para el humano. Sobre la versión ilegible de la comprobación 1: 01b puede arrancar; su cierre espera la respuesta del humano.
- **Corrección del arquitecto** (copia previa `envivo01/plan-antes-enmienda-3-g.md`, `7a66128d…f04a`, 1420 líneas): 15 inserciones y 3 líneas reemplazadas en 6 hunks, todos dentro de §E3. G-01: la primera línea del bloque de C-20 salta los `*.test.ts`; G-02: el `meetingID` lo genera `adapters/db/sesiones-en-vivo.ts` con `randomBytes` de `node:crypto`, nunca `core/`; G-03: los C-n los aplica el tester, nunca el programador (ronda 0: C-1, C-3, C-4 y C-20; ronda 0 bis: C-2 y la comprobación de arranque); G-04 y los dos estados límite del proveedor, anotados. **`plan.md` queda en 1432 líneas, SHA-256 `5b76bcddc3638053dc589e129c474f979d9bb734915563d82a71347472ffe7f6`.** Estado: LISTO.

Sigue la verificación del diff por el manager y la aprobación de la Enmienda 3 por el humano.

## Verificación de la corrección de la Enmienda 3 por el manager (2026-11-18): APROBADO PARA EL HUMANO

- `revision.md`, "### Verificación de la corrección de la Enmienda 3 (G-01 a G-04)": 831 líneas, SHA-256 `8b90cd1ed48b16820b717db5f724b550903254538ff0898a251a6b2d66222146`. El diff son 15 inserciones y 3 líneas cambiadas en 6 hunks, todos dentro de §E3. G-01 a G-04, cerrados. G-05 (detalle, sin cambio al plan): una línea del bloque de C-20 mide 103 caracteres; el tester formatea solo ese archivo después de aplicarlo y en la ronda 0 se coteja el contenido.
- Plan vigente: `plan.md`, 1432 líneas, SHA-256 `5b76bcddc3638053dc589e129c474f979d9bb734915563d82a71347472ffe7f6` (Enmiendas 1, 2 y 3).

## Aprobación de la Enmienda 3 y versión de BigBlueButton (2026-11-18): respuestas del humano

- **Enmienda 3:** "Apruebo la Enmienda 3 (Recomendada)". Plan vigente y aprobado: `plan.md`, 1432 líneas, SHA-256 `5b76bcddc3638053dc589e129c474f979d9bb734915563d82a71347472ffe7f6`.
- **Versión de BigBlueButton** (pregunta del orquestador: qué versión muestra el panel de Aulas en Vivo; el script solo reportó `apiVersion: 2.7`): "Es 2.6 o mayor". El humano no dio el número exacto. Con esto y con «firma con sha256: SUCCESS», **la comprobación 1 de §D-1 queda cumplida**.

Arranca 01b: ronda 0 del tester (C-1, C-3, C-4 y C-20), programador (con la PARADA de la migración), ronda 0 bis (C-2 y comprobación de arranque), verificación del manager, ataque y revisión final con las dos suites completas (01b toca `shared/`).

## Ronda 0 del tester en 01b (2026-11-18): C-1, C-3, C-4 y C-20 aplicados, sin PARADA

- **Entregó:** la sección "## Ronda 0 — 01b (C-1, C-3, C-4 y C-20)" de `reporte-tester.md` (hasta la línea 789; las 708 anteriores no cambiaron, SHA-256 `9cba1383…491f`). Archivo: 789 líneas, SHA-256 `c032f77d081b7101e712d879fbc958bc5a54dfed2902d80b6ffd7aaad4bafba7`.
- **Grep sobre `fff958a`:** la lista cerrada de pruebas normales sigue siendo solo `clases-archivadas-matriz.integracion.test.ts`; las anclas de C-1, C-3, C-4 y C-20, donde dice el plan y una sola vez.
- **Aplicados con el texto literal:** C-1 (`sesiones-y-cadena.ataque.test.ts`, +12/−1), C-3 (`lecturas-fx-r2.ataque.test.ts`, +3/−1), C-4 (`frontend/src/lib/errores-ch3-r2.ataque.test.ts`, +3) y C-20 (`envivo-01a-r1.ataque.test.ts`, +17/−1, formateado con Prettier solo ese archivo). En C-1 y C-4 usó `:sesionEnVivoId` y `"sesionEnVivoId"`, como mandan §E1.7, §E1.8 (N-23) y §E3.2 sobre el texto viejo de la sección 01b.
- **Estado de partida:** backend, 2 rojos a propósito (C-1: faltan las 6 rutas nuevas; C-3: falta `sesionEnVivo`) y 60 verdes; frontend, `errores-ch3-r2` 85 verdes. `lint` de los dos, salida 0.
- **V-01:** 323 `*.ataque`; cambian solo esas cuatro. Lista `envivo01/v01-envivo-01b-r0.txt` (SHA-256 `814e194d4bc6fd3cd3e9df9f86903733055123f70b7d6ce696cf5b3b66c8e813`).
- **Desviación del orquestador (se informa al humano):** para comprobar C-20 le pedí al tester mutar `backend/src/core/envivo/proveedor.ts`, que en 01b es "No se toca" (§E3.2), sin pedir antes la autorización del humano que exige `AGENTS.md` ("Mutaciones en archivos de «No se toca»") y sin comprobar la lista antes de instruir. El tester hizo seis mutaciones temporales (cuatro `import` prohibidos tumbaron la regla; `AppError` y `@campus/shared` la dejaron verde), restauró desde la copia cada vez y lo señaló en su entrega. Comprobado por el orquestador: `git diff --quiet fff958a -- backend/src/core/envivo/proveedor.ts`, sin diferencias. Queda para la ronda 0 bis el caso de un `*.test.ts` que importa `vitest` (G-01), ya con los archivos de 01b.
- **Incidentes del tester:** un guion suyo perdió las barras invertidas de C-20 y se detuvo antes de escribir; lo aplicó después con la herramienta de edición. Sin lecturas de `.env`.

Sigue el programador de 01b, hasta la PARADA de la migración.

## Interrupción del programador en la fase 1 de 01b (2026-11-18, límite de uso) y reanudación

- El programador de 01b se cortó por el límite de uso mientras editaba `backend/prisma/schema.prisma` (su último mensaje: «Ahora `schema.prisma`: el enum y los cinco modelos, con las relaciones inversas.»). El humano pidió analizar el estado y reanudar.
- **Árbol comprobado por el orquestador (13:06):** rama en `fff958a`; modificados `backend/prisma/schema.prisma` (a medias, sin validar) y `shared/src/index.ts`; nuevos `shared/src/envivo.ts`, `core/envivo/sesiones.ts`, `entrada.ts` y `core/eventos/envivo.ts` con sus pruebas; las cuatro `*.ataque` de la ronda 0, sin más cambios (V-01 idéntico a `v01-envivo-01b-r0.txt`, 323). **Ninguna migración creada** (la última carpeta sigue siendo `20261114224719_foro_01_participaciones`); ningún proceso de `vitest`, `npm` ni `prisma` corriendo. Nada se aplicó a ninguna base.
- Se reanuda al mismo agente para que termine la fase 1 y se detenga en la PARADA de la migración.

## PARADA de la migración de 01b (2026-11-18): el SQL, a la vista del humano

- **El programador terminó la fase 1** (`shared/src/envivo.ts` e `index.ts`; `core/envivo/sesiones.ts`, `entrada.ts` y `core/eventos/envivo.ts` con sus pruebas; `schema.prisma` con el enum y los cinco modelos) y se detuvo. Declara: 38 casos unitarios en verde (4 archivos, con C-20), 30 con id `VIVO-1B`; `lint` del backend y `lint` y `build` de `shared/` con salida 0; `prisma validate` válido.
- **La migración, creada con `--create-only` y sin aplicar:** `backend/prisma/migrations/20261118190710_envivo_01_clases_en_vivo/migration.sql`, 173 líneas, SHA-256 `e73dd7cd7eaadb907d67d386fe28e55590b0ef5efab302f4f5a9287058467eef`. El programador declara que `prisma migrate status` la lista como no aplicada y que antes de crearla la base local estaba al día.
- **Cotejo mecánico del orquestador contra §E2.1** (`envivo01/comparar_sql.py`: quita comentarios, normaliza espacios y compara sentencia por sentencia): 40 sentencias en el plan y 40 en la migración; ninguna solo en el plan, ninguna solo en la migración, ninguna repetida. Las cuatro marcas `-- A mano` llevan el texto de F-02. Diferencias, solo de forma: el orden (Prisma agrupa tipo, tablas, índices y llaves foráneas; lo escrito a mano va al final, por tabla) y los comentarios.
- **Decisiones del programador dentro del plan, para el manager:** el evento `CLASE_POR_COMENZAR` lleva `{ sesionEnVivoId }` (N-23 aplicado también al evento); título de una línea; `momento` obligatorio en la consulta; `sesionEnVivoRespuestaSchema` para programar y editar; `puedeIniciar` y `puedeGestionar` no consideran la clase archivada (las escrituras responden 409).
- Nada se aplicó a ninguna base. Se espera la confirmación escrita del humano para `prisma migrate dev`.

## Confirmación escrita de la migración de 01b (2026-11-18)

- **El humano, por escrito:** "Confirmo la migración envivo_01_clases_en_vivo: aplícala en campus_dev con prisma migrate dev y reanuda al programador con la segunda fase."
- Migración confirmada: `backend/prisma/migrations/20261118190710_envivo_01_clases_en_vivo/migration.sql`, SHA-256 `e73dd7cd7eaadb907d67d386fe28e55590b0ef5efab302f4f5a9287058467eef` (la misma que se le mostró). Solo en la base local de desarrollo; nada contra `prod`.
- **Dos preguntas del humano que no bloquean** (responder con la sección del plan que las cubre, o anotarlas como pendiente con destino): (1) al borrar definitivamente una clase, qué pasa con las grabaciones que ninguna otra clase muestra; (2) en `clases_vinculadas`, dónde se valida un círculo (A recibe de B y B de A) o una cadena (A→B→C), y si una cadena reparte las grabaciones hasta el final o solo un nivel.
- **Fase 2 de 01b:** el orquestador reanudó al programador con la confirmación literal; antes de aplicar comprueba el SHA-256 del archivo, y si Prisma pide reiniciar la base, detecta diferencias o propone otra migración, se detiene.
- **Respuestas a las dos preguntas del humano (secciones del plan):**
  1. **Grabaciones al borrar definitivamente una clase:** cubierto en 01e. DH-10 (a), que el humano eligió (líneas 378 y 645 del plan): se borran las grabaciones que solo esa clase muestra y se conservan las que también muestra otra. Mecánica: "Borrado definitivo (01e, DH-10)" de §D-4 (línea 908) con la lápida de §E1.5 (línea 412): en la misma transacción del borrado, la grabación pasa a `borrada`, sus referencias se quitan, su `clave_objeto` va a `BORRAR_OBJETOS` y su `record_id` a `BORRAR_GRABACION_DEL_PROVEEDOR`; el conteo del diálogo suma las dos cifras (líneas 893 y 917). Prueba: VIVO-1E04. `backend/src/adapters/db/borrado-de-clase.ts` es "Se toca" de 01e.
  2. **Círculos y cadenas en `clases_vinculadas`:** cubierto en 01e. DH-12 (a) (líneas 381 y 655): una vinculada tiene un solo origen (la llave primaria es `clase_id`) y no hay cadenas: una clase de origen no puede ser vinculada, ni al revés; eso rechaza tanto el círculo como la cadena. No cabe en un `CHECK` (línea 866): lo valida `decidirVinculo` de `core/envivo/vinculos.ts` (línea 960) dentro de la transacción, con las filas de las clases bloqueadas en orden por id. Pruebas: VIVO-1E01 y el punto de ataque 8 (línea 1351). Como no hay cadenas, el reparto es de un solo nivel.
  - **Pendiente que el orquestador no encontró fijado en el plan (destino: el arquitecto lo precisa antes de arrancar 01e):** quitar un vínculo conserva lo recibido; si después esa clase pasa a ser origen de otra, `copiarReferenciasDeOrigen` (línea 267) copia las referencias de grabaciones `lista` del origen, y el plan no dice si son solo las grabadas en sus propias sesiones o todas las que muestra (incluidas las que recibió antes). Con lo segundo, las grabaciones llegarían a un segundo nivel con el tiempo.

## Fase 2 de 01b por el programador (2026-11-18): migración aplicada en la base local e implementación entregada

- **Migración:** el programador comprobó el SHA-256 del archivo (`e73dd7cd…7eef`, el confirmado; el orquestador lo volvió a comprobar después) y corrió `npx prisma migrate dev` solo contra la base local. Declara: aplicó únicamente `20261118190710_envivo_01_clases_en_vivo`, sin diferencias detectadas, sin pedir reinicio y sin proponer otra migración («Your database is now in sync with your schema.»); `prisma migrate status`: «Database schema is up to date!».
- **Entregó:** la sección "## ENVIVO-01b — implementación" de `resumen-programador.md` (940 líneas, SHA-256 `916c8ae9ba1aa491c84a01a170be85196661f06a45c20eea6cc9da7b99f66c34`). Sin PARADAS ni incidentes.
- **Declara:** backend, `lint` y `build` con salida 0; 88 archivos y 1386 casos de los módulos tocados y las vigiladas, con 1 rojo esperado (C-2, del tester); C-1, C-3, C-4 y C-20 en verde; 135 casos `VIVO-1B` en sus siete archivos de prueba (60 de la plantilla de autorización); `shared/`, `lint` y `build` con salida 0; frontend, `lint`, `build` y `src/lib` con 296 casos en verde; 17 mutaciones, todas tumbaron una prueba y quedaron restauradas (M05 sobrevivió la primera vez y sumó un caso; no mutó el bloqueo de programar ni el de cancelar: lo declara punto de ataque).
- **Dato para C-2:** `"adapters/db/sesiones-en-vivo.ts:1"` (la prueba cuenta apariciones de `instantaneaUnica: true`, no líneas; una, en `listarSesiones`), entre `"adapters/db/recursos.ts:2",` y `"adapters/db/tareas.ts:2",`; el título pasa de «veintinueve lecturas» a «treinta lecturas» y suma «, una de sesiones en vivo».
- **Decisiones que el plan no fijaba (11 en su resumen), para el manager;** entre ellas: el evento lleva `{ sesionEnVivoId }`; `exigirSesionAbierta` responde 409 sin preguntar al proveedor; una prueba nueva lee el código del handler (entra al inventario de pruebas que leen código); VIVO-1B07 compara contra las horas de antes y después de la petición.
- **Comprobado por el orquestador:** `git status` sin `docs/trabajo/` da 29 archivos, todos de "Se toca" (falta solo `lecturas-fx-r1.ataque.test.ts`, C-2); V-01 idéntico a la lista de la ronda 0 (323); ningún proceso de pruebas ni de Prisma corriendo.

Sigue la ronda 0 bis del tester (C-2, comprobación de arranque y el caso de G-01), después la verificación del resumen por el manager y el ataque.

## Ronda 0 bis del tester en 01b (2026-11-18): C-2 aplicado, arranque limpio, sin PARADA

- **Entregó:** la sección "## Ronda 0 bis — 01b (C-2 y comprobación de arranque)" de `reporte-tester.md` (855 líneas, SHA-256 `9c700bf4b837928468cb071b23178dcc305582b1bb86c5328549920b363a2cf1`).
- **C-2** en `backend/test/lecturas-fx-r1.ataque.test.ts` (+4/−1), tras verificar el dato en el código (una aparición de `instantaneaUnica: true` en `adapters/db/sesiones-en-vivo.ts`, en `listarSesiones`).
- **Comprobación de arranque:** backend, 88 archivos y 1386 casos, cero rojos (coincide con el programador); frontend `src/lib`, 23 archivos y 296 casos; `lint` del backend con salida 0.
- **G-01:** C-20 queda verde con las pruebas de `core/envivo/` que importan `vitest` y sigue vigilando el código de producción (mutaciones en `sesiones.ts` y `entrada.ts`, de "Se toca", restauradas e idénticas; no tocó `proveedor.ts`).
- **V-01:** 323 `*.ataque`; respecto de la ronda 0 cambia solo `lecturas-fx-r1.ataque.test.ts`. Lista `envivo01/v01-envivo-01b-r0bis.txt` (SHA-256 `ba314afc9db99a049d5bde41114eadd3eac1d89c14fa921bf5e9cec48231f6e3`).
- **Incidente de herramienta, sin efecto:** el programador y el tester comparten el scratchpad de la sesión y un guion del tester (`mutar.py`) fue reemplazado por otro del programador; la corrida falló antes de escribir nada. Desde ahora cada agente usa una subcarpeta propia.

Sigue la verificación del resumen por el manager y, después, la ronda 1 de ataque.

## Verificación del resumen de 01b por el manager (2026-11-18): ACEPTADO

- **Entregó:** la sección "## Verificación del resumen del programador — ENVIVO-01b (2026-11-18)" de `revision.md` (943 líneas, SHA-256 `7eeecb4ec501cc7bc5fba510c19edf93c5aee72ea7b2673757ea16a6430efb43`).
- **Su corrida coincide con el resumen:** `build` de `shared/`, `lint` y `build` de backend y frontend y `prisma validate`, con salida 0; backend 88 archivos / 1386 casos, cero rojos; frontend `src/lib` 23 / 296; 135 casos `VIVO-1B`; 30 archivos de "Se toca"; "No se toca" sin cambios frente a `fff958a`; 323 `*.ataque`, con solo las cinco de los C-n cambiadas.
- **Migración y esquema:** las 40 sentencias son las de §E2.1; `prisma migrate diff --from-empty --to-schema` (sin conectarse a ninguna base) genera 27 sentencias, todas en la migración; las otras 13 son las escritas a mano. No comprobó el estado de la base local.
- **Código:** la entrada sigue §E3.1; el cupo, el `meetingID`, las reglas 5 y 8 y la lista cerrada, conformes; ninguna respuesta lleva `meetingId`, `estadoPago` ni `accesoRestringido`.
- **Hallazgos para el tester:** **M-01** (prioridad 1): `listarSesiones` no comprueba que la fila del cursor cumpla el filtro del momento; ESSENTIALS pide `400`. **M-02** (prioridad 2): ninguna prueba vigila `bloquearClase` al programar ni al cancelar (sus mutaciones MB1 y MB2 lo quitaron y nada cayó). Otros puntos: la entrada del moderador contra editar, `abierta_en` reescrito en cada apertura, los bordes de `termina_en`, `momento` ausente o repetido, ids en mayúsculas.
- **Las 11 decisiones del programador:** aceptadas, con notas para 01f (decisión 5), para los inventarios de 01c en adelante (decisión 10) y para la corrección de M-01 (decisión 8).
- **El hueco de 01e** (qué copia `copiarReferenciasDeOrigen` cuando una clase que recibió grabaciones pasa a ser origen): el manager opina que lo coherente es copiar todo lo que esa clase muestra. Como eso deja llegar grabaciones a un segundo nivel con el tiempo y el humano preguntó justamente por los niveles, el orquestador lo lleva al humano como decisión al arrancar 01e, con las opciones que escriba el arquitecto.

Sigue la ronda 1 de ataque del tester.

## Ronda 1 del tester en 01b (2026-11-18): ROTO (T-08 media, T-09 baja)

- **Entregó:** la sección "## Ronda 1 — 01b" de `reporte-tester.md` (963 líneas, SHA-256 `8b5a3a509336e3c3ba51fbca85ab68f23afbdc1ae9b0fa33c617bb2d18f5cde1`) y `backend/test/envivo-01b-r1.ataque.test.ts` (22 casos: 18 verdes y 4 rojos).
- **T-08 (media; M-01 confirmado):** `listarSesiones` no comprueba que la fila del cursor cumpla el filtro del momento: un cursor de «próximas» usado en «pasadas», o una sesión que terminó entre dos páginas, responde 200 con una página que empieza en otro lugar; ESSENTIALS ("Cursor con posición") pide `400`. Rojos: ATQ-VIVO-B01a y B01b.
- **T-09 (baja):** si el maestro abre el aula mientras otra persona edita o cancela la misma sesión, la edición o la cancelación responde `404 SESION_NO_ENCONTRADA` sobre una sesión que existe y quedó abierta; debe ser `409 SESION_YA_INICIADA` (§D-4, DH-06). Rojos: los dos ATQ-VIVO-B03.
- **M-02 no es hallazgo:** el bloqueo de la clase sí hace falta y ahora lo vigilan dos carreras verdes que caen al quitarlo (ATQ-VIVO-B02a, cancelar contra editar: sin él queda vivo un `CLASE_POR_COMENZAR` de una sesión borrada; B02b, programar contra borrar la clase: sin él, `500` en lugar de `403`).
- **Cifras del tester:** 89 archivos y 1408 casos, 4 rojos (los hallazgos); los 1386 de antes, en verde; `lint` del backend con salida 0; dos mutaciones restauradas. Sin incidentes.
- **V-01:** 324 `*.ataque` (las 323 de la ronda 0 bis, idénticas, y la nueva). Lista `envivo01/v01-envivo-01b-r1.txt` (SHA-256 `94445b96c52117a180805ad43e1bb6c83d8d40cf5bf901579d20abe3d4f627dd`).
- **Observaciones:** O-22 (el borde de `termina_en` no se puede fijar sin reloj en `construirApp`), O-23 (se puede editar o cancelar una sesión terminada que nunca se abrió), O-24 (programar no es idempotente); para 01c: la causa de T-09 y la carrera de B02a aplican igual a las salas.

Sigue la corrección del programador (T-08 y T-09, con hermanos y estados vecinos) y la ronda 2.

## Corrección de la ronda 1 de 01b por el programador (2026-11-18)

- **Entregó** la sección "## Corrección de la ronda 1 — 01b" de `resumen-programador.md` (SHA-256 `81ee6f6715f29e880893ed3ff3a2d44991dd35a9f7768146b4f93c04ef1a55bd`). Sin PARADA; no tocó `shared/`, `schema.prisma`, la migración ni ninguna `*.ataque` (V-01 idéntico, 324).
- **T-08:** la fila del cursor debe pertenecer a la lista que se pide (`esDelMomento` en `core/envivo/sesiones.ts`; `comprobarPosicionDelCursor` recibe el momento y la hora); si no, `400` «cursor: no es válido». **T-09:** cuando editar o cancelar no afecta ninguna fila, el adaptador vuelve a leer la sesión en la misma transacción y `motivoSinFilasAfectadas` decide: no existe, 404; abierta, `409 SESION_YA_INICIADA`; sin abrir, `409 SESION_MODIFICADA`.
- **Declara:** 89 archivos y 1411 casos, cero rojos (los 1408 de la ronda y 3 propios nuevos, vistos en rojo antes del código; 138 `VIVO-1B`); `lint` y `build` del backend con salida 0; 6 mutaciones restauradas.
- **Prueba intermitente del tester, según el programador:** ATQ-VIVO-B02b falla a veces en paralelo con otros archivos («expected 9 to be 8»): cuenta los trabajos `CLASE_POR_COMENZAR` de toda la base. No la tocó; propone que cuente solo los de su clase. Se lleva al tester (es su prueba) y lo verifica el manager.
- **Dato para el manager:** si una cancelación le gana al maestro que abre el aula, el maestro recibe 404 pero el aula ya quedó creada en el proveedor; nadie puede entrar y el proveedor la cierra al seguir vacía.
- O-23 y O-24 quedan como observaciones (el plan solo prohíbe editar o cancelar una sesión abierta; el doble clic es del frontend, 01f). Para 01c: T-09, la carrera de B02a y el filtro del momento aplican igual a las salas.

Sigue la ronda 2 del tester.

## Ronda 2 del tester en 01b (2026-11-18): RESISTE

- **Entregó:** la sección "## Ronda 2 — 01b" de `reporte-tester.md` (1062 líneas, SHA-256 `8a7962fdfb4028bb0c1bad4f5af4cbc96e437e73774b7948b59161ceb098a070`) y `backend/test/envivo-01b-r2.ataque.test.ts` (10 casos, todos verdes).
- **T-08 y T-09: cerrados** (sus casos de la r1 en verde; caen al quitar cada remedio). Sin hallazgos nuevos.
- **ATQ-VIVO-B02b era intermitente, como dijo el programador:** contaba los trabajos `CLASE_POR_COMENZAR` de toda la base. El tester la corrigió en su propio archivo (cuenta solo los trabajos de su `inicio`, con milisegundos propios), con el motivo en un comentario; `envivo-01b-r1.ataque.test.ts` pasa de `df348f29…d672` a `57b663df…dd11`. Sigue cayendo al quitar `bloquearClase` en `programarSesion`. El manager lo verifica en la revisión final.
- **Cifras del tester:** la selección completa, tres veces seguidas: 90 archivos y 1421 casos, cero rojos, sin intermitencia; `lint` del backend con salida 0; tres mutaciones restauradas. Sin incidentes (dejó un ciclo de espera propio que solo lee un archivo y termina solo).
- **V-01:** 325 `*.ataque`; respecto de la r1 cambia `envivo-01b-r1` (corrección del propio tester) y se agrega `envivo-01b-r2`. Lista `envivo01/v01-envivo-01b-r2.txt` (SHA-256 `f17317d2118f96da145150c00a6d7564821a942341751bc1c04f3235159baa76`).
- **Observaciones:** O-25 (para NOTIFICACIONES: una sesión abierta antes de su hora conserva vivo su `CLASE_POR_COMENZAR`); O-22 a O-24, sin cambio.
- **Recorrido de 01b:** ronda 0, ronda 0 bis, r1 ROTO (T-08 y T-09) y r2 RESISTE.

Sigue la revisión final del manager, con las suites completas del backend y del frontend (01b toca `shared/`).

## Interrupción de la revisión final de 01b (límite semanal de uso) y reanudación (2026-11-22)

- El manager se cortó el 2026-11-18 por el límite semanal de uso, al arrancar la revisión final de 01b; el tester (que ya había entregado la ronda 2) recibió el mismo corte. El humano pidió el 2026-11-22 analizar el estado y reanudar.
- **Árbol comprobado por el orquestador (2026-11-22, 18:44):** rama `feat/envivo-01-clases-en-vivo` en `fff958a`; 32 archivos fuera de `docs/trabajo/` (los 30 de "Se toca" de 01b y las dos `*.ataque` del tester), sin cambio desde la ronda 2; V-01 idéntico a `v01-envivo-01b-r2.txt` (325); la migración sigue en `e73dd7cd…7eef`; `revision.md` sin cambio desde la verificación del resumen (943 líneas, `7eeecb4e…fb43`): **la sección de la revisión final no llegó a escribirse**; ningún proceso de `vitest`, `npm` ni `prisma` corriendo.
- **Docker Desktop está apagado** (`docker ps` no encuentra el motor). La autorización de Docker y red del 2026-11-18 ya no vale: se pregunta al humano antes de reanudar al manager, que necesita la suite completa del backend.
- **Docker y red, respuesta del humano del 2026-11-22:** "Ya lo encendí, red de casa". Vale solo para ese día y esa red. Se reanuda al manager para la revisión final de 01b.

## Revisión final de 01b por el manager (2026-11-22): APROBADO. Cierre de 01b

- **Entregó:** la sección "## Revisión final — ENVIVO-01b (2026-11-22)" de `revision.md` (1135 líneas, SHA-256 `4b5fd9759d2aecad83bc0dae0471a3cb9ab7e91c089916447b57d695f8acaea7`). Suites corridas de nuevo el día 22, sin reutilizar nada del 18.
- **Suites completas, una después de la otra:** backend, 323 archivos y 3926 casos; frontend, 382 y 9008; `build` de `shared/` y `lint` y `build` de los dos, con salida 0. Frente al cierre de 01a (314 / 3756), el backend suma 9 archivos y 170 casos (138 `VIVO-1B` del programador y 32 `ATQ-VIVO-B` del tester); el frontend no cambia. PA-07 del backend, limpia. `prisma migrate status` contra la base local: «Database schema is up to date!».
- **Correcciones de T-08 y T-09:** en el código como las describe el programador; dos mutaciones del manager, una por remedio, restauradas e idénticas. **La corrección del tester a su ATQ-VIVO-B02b, legítima** (ya no depende de un conteo global y sigue vigilando el bloqueo al programar). El aula que queda creada en el proveedor cuando una cancelación le gana al maestro, aceptable (nota a R-16 y a la comprobación 2).
- **"Se toca" (30 y las 2 `*.ataque` nuevas), "No se toca" frente a `fff958a`, la migración (`e73dd7cd…7eef`), `AGENTS.md` (`78da2a32…f03a`) y V-01 (325):** conformes. Definición de terminado de 01b, cumplida.
- **Observaciones:** O-22 cerrada; O-23 y O-24, aceptadas con notas para la enmienda de arranque de 01f; O-25, fila nueva de `ESTADO.md` §3 con destino NOTIFICACIONES; las tres lecciones para las salas (T-09, la carrera de B02a y el filtro del cursor de T-08), a 01c.
- **Recomendación del manager:** una enmienda corta de arranque de 01c, que él revisa antes de que arranque el programador (anclas de C-5 a C-8 y E6 contra el árbol de 01b; las pruebas nuevas que leen el código; las tres lecciones como requisitos y pruebas; `middleware/` es carril sensible; recontar "Se toca"). Sobre `copiarReferenciasDeOrigen` en 01e: de acuerdo en llevarlo al humano.
- **`docs/ESTADO.md`, cierre aplicado por el orquestador** (`envivo01/cierre_estado_envivo01b.py`, de anclas únicas, que copia de `revision.md` la fila que cambia, dos filas nuevas y la tabla de medición; ensayado antes; copia previa `envivo01/ESTADO-antes-cierre-01b.md`, SHA-256 `7f5d7ed73fda3667f65ad77e0d095ef4e32a43258531aab7927eb54c2eaa74a9`): el encabezado; la sección 2 (commit de 01a, comprobación 1 cumplida, Enmienda 3 aprobada, 01b cerrada con qué trae, recorrido, cifras y lo que sigue); en la sección 3, la fila de las notas de 01a y tres filas nuevas (O-25, las notas para 01c y 01f, y la decisión del humano para 01e, esta última escrita por el orquestador); las decisiones de 01b en la sección 4; y la medición de 01b en la sección 6. Queda en 965 líneas, SHA-256 `08e4d27e267b7ee34e73617ba7597a44565b456c8a7af11a2eb89a896656828a`.
- **El commit de 01b:** `git add -n -A -- backend frontend shared docs/ESTADO.md docs/trabajo/ENVIVO-01-clases-en-vivo` da 39 rutas: 32 de los paquetes (los 30 de "Se toca", con las cinco `*.ataque` de los C-n, y las dos `*.ataque` nuevas del tester), `docs/ESTADO.md` y 6 de la carpeta del encargo (con `comprobaciones.md`, nuevo). `docs/trabajo/DEPLOY-investigacion-vps.md` queda fuera.

Sigue el commit del humano; después, la enmienda corta de arranque de 01c (arquitecto y manager).
