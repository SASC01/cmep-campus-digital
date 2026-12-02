# Revisión del Manager — ENVIVO-01 · clases en vivo con BigBlueButton — plan

## Revisión del plan — ENVIVO-01 (2026-11-17)

Veredicto: **CAMBIOS REQUERIDOS** (acotados: seis correcciones al texto del plan, ninguna cambia las opciones de las decisiones salvo los límites de PB-1, N-05).
Verificación propia: no corrí suites (revisión de plan; lo pidió el orquestador). Revisé por `rg` y lectura el árbol de `21de3c3` (con `docs/ESTADO.md` y la carpeta del encargo sin commit). Toda búsqueda excluyó `**/.env` y `**/.env.*`; ningún `.env` se leyó ni se imprimió (`git check-ignore` confirma que `infra/.env`, `backend/.env` y `frontend/.env` están ignorados). `plan.md`: 906 líneas, SHA-256 `35a4f3c627e17a2df478f5de53c91fd75cc7c707a8fbdb6977188aa1ffada01c` (coincide con `aprobacion.md`).

**Qué comprobé y cómo.**
- Cobertura: PRD §4.7 (RF-75 a RF-77, RN-12), RF-20 a RF-23, RF-40 a RF-42, RF-63, RNF-06, RNF-10, §6 (nota de DOCS-05), §9 (hitos) y §11 (7, 9, 18 a 22), contra "Alcance" y las DH.
- Reglas que no se rompen, una por una, contra §D-0 a §D-7, "Acceso a datos" y "Autorización".
- Por `rg`: los anclajes de C-1 a C-4 y C-13 (`sesiones-y-cadena.ataque.test.ts:595`, `lecturas-fx-r1.ataque.test.ts:758-805`, `lecturas-fx-r2.ataque.test.ts:976-988`, `errores-ch3-r2.ataque.test.ts:231`, `borrado-duplicado-r1.ataque.test.ts:251-257`); la lista cerrada de 01a (`env.test.ts`, `toEqual` en 22, 220, 247, 257, 312 y 339; con variables opcionales sin `default` siguen verdes); `infra/.env.example:29-36`; `tester.md:84`; `middleware/index.test.ts:43-57`; `clases-archivadas-matriz` ADM-1A09 (a) a (e); las de 01h (`contenedor-rol.test.tsx:111-135`, `:243`; `marco-r1.ataque.test.tsx:345`); `schema.prisma` (no hay `clases_en_vivo`, confirmado); los índices de `inscripciones` y `maestros_de_clase` que usa «Próximas» (existen).
- Las pruebas que leen el código, con un patrón más amplio que el del plan (`readFile(`, `readdir(`, `fs/promises`, `ESLint(`, `spawn(`), además del suyo.
- El código de `minio` 8.0.7 en `node_modules` (`putObject` y `calculatePartSize`) y `package-lock.json` (quién trae `fast-xml-parser`).
- `bloqueo-clase.ts` y `borrado-de-clase.ts` (orden de los bloqueos).

## Problemas que bloquean

### N-01 — Falta en las listas cerradas una prueba normal que 01b a 01e ponen en rojo (E6), y el inventario (1) del backend tiene mal el método y la cifra
Dónde: plan, 01b "Lista cerrada… Ninguna otra"; 01c "Lista cerrada: ninguna normal"; 01d y 01e; "Inventarios" (1) de 01a ("41 en `backend/`").
Por qué importa: `backend/test/bloqueo-usuario.integracion.test.ts:696` (E6) fija con `toEqual` la lista **cerrada** de archivos de `adapters/db` que usan `$queryRaw`/`$executeRaw` (19 archivos). El plan pide SQL etiquetado en archivos nuevos: «Próximas» es «una `$queryRaw` con `UNION ALL`» (`adapters/db/proximas.ts`, 01c), el sexto paso de la sala es «una sola consulta con `EXISTS`» (`salas.ts`, 01c), `GRABACION_LISTA` toma filas `FOR UPDATE`/`FOR SHARE` y hace `INSERT … SELECT` (`grabaciones.ts`, 01d) y vincular hace otro `INSERT … SELECT` (`vinculos.ts`, 01e). E6 se pone roja en 01c seguro, y en 01b si `sesiones-en-vivo.ts` usa SQL. No aparece porque el patrón del inventario (`readFileSync|readdirSync|import.meta.glob|?raw`) no ve las lecturas asíncronas: E6 usa `readdir` y `readFile` de `node:fs/promises`. Con el patrón del plan, el backend da **33** archivos, no 41. Es justo la clase de PARADA que motivó las reglas "lista cerrada por grep" e "Inventarios del plan, por subentrega" (`AGENTS.md`).
Qué se espera: rehacer el inventario (1) del backend con un patrón que incluya `readFile(`, `readdir(` y `fs/promises`, como lista con nombre (no una cifra). Por subentrega, E6 entra a la lista cerrada con el archivo que suma y su comentario literal, o el plan prohíbe SQL etiquetado en ese archivo. Mismo repaso para la familia de comentarios prohibidos de N-07.

### N-02 — La comprobación 1 (versión y firma) va antes de 01b, no "antes de 01d"
Dónde: §D-1 («01b y 01c no dependen de su resultado») y "Pasos", 3.
Por qué importa: 01a (`enlaceDeEntrada` con `role`) y 01b (la entrada de VIVO-1B11 y 1B12) se apoyan en BigBlueButton 2.6 o posterior (S-09) y en el algoritmo de `checksum`. Si el proveedor sirve una versión anterior o solo `sha1`, el diseño de 01b cambia, y el plan diría PARADA después de construirlo.
Qué se espera: `version` y `firma` (segundos, solo el programador, sin navegador) se corren justo después del commit de 01a y antes de arrancar 01b. Las comprobaciones 2 y 3 (necesitan al humano y el tiempo de procesamiento del proveedor) siguen en paralelo con 01b y 01c, y antes de 01d.

### N-03 — El enlace de `crear` acabaría en la transcripción de un agente, contra PA-6; los demás subcomandos no limitan lo que imprimen
Dónde: §D-1 (`crear` imprime el enlace), "Pasos", 3 («el humano corre (o autoriza correr) `crear`»), VIVO-1A14.
Por qué importa: PA-6 dice que ningún enlace de entrada aparece en mensajes. Si `crear` lo corre el programador, el enlace firmado, con su `checksum`, queda en la salida de su herramienta. `grabaciones` y `video` leen URL de reproducción del proveedor, que en BigBlueButton suelen abrirse sin firma (son compartibles), y el plan solo limita lo que escribe `comprobaciones.md`, no lo que imprime el script.
Qué se espera:
- `crear` lo corre **solo el humano**, en su terminal. El enlace es de moderador, para que pueda terminar la sala y se procese la grabación.
- `version`, `firma`, `grabaciones` y `video` no imprimen ninguna URL con host ni consulta: solo la forma, «mismo host que `BBB_URL`: sí/no» y si hubo redirección (N-05).
- VIVO-1A14 lo afirma con un centinela de host y de consulta.

### N-04 — Falta la regla del incidente con `infra/.env`, y VIVO-1A13 podría leer el `.env` del humano
Dónde: §D-R0; 01a (toca `infra/`); VIVO-1A13 (`envivo-sin-livekit.test.ts` «lee `infra/…`»).
Por qué importa: en este encargo ya hubo una búsqueda que mostró líneas de `infra/.env` (bitácora). 01a vuelve a trabajar sobre `infra/`. Además, el plan dice que el `infra/.env` local conserva su bloque `LIVEKIT_*`: si VIVO-1A13 recorre `infra/` con `readdir`, lee un archivo de secretos y falla en la máquina del humano.
Qué se espera: §D-R0 suma, con texto literal, la regla de la sección "Incidente" (abajo), y VIVO-1A13 lee **solo por ruta explícita** `infra/docker-compose.yml`, `infra/.env.example` y `eslint.config.mjs` (más `backend/src` y `frontend/src`, que no tienen `.env`), nunca recorriendo `infra/` ni la raíz.

### N-05 — PB-1 (a) llega al humano sin dos límites que la excepción a la regla 6 necesita: redirecciones y memoria
Dónde: PB-1 (a), §D-6 «SSRF en la copia», `adapters/storage` (`subirFlujo(clave, cuerpo, { tipo, maximoBytes })`), VIVO-1D04.
Por qué importa:
- **Redirecciones.** `fetch` de Node sigue las redirecciones por omisión. Comprobar solo el host de la URL inicial deja pasar un `302` hacia otro host, por ejemplo el servicio de metadatos del Droplet en `169.254.169.254`. Es la falla típica de SSRF.
- **Memoria.** Con un flujo de tamaño desconocido, `minio.putObject` toma el tamaño máximo de un objeto (5 TiB) y calcula partes de unos 528 MiB, que guarda en memoria una por una (`client.js:1380-1404`, `calculatePartSize`). Con tamaño conocido y menor que una parte, lee el flujo entero a un `Buffer`. Así, «sin guardarlo entero en memoria» no está garantizado.
- El humano autoriza una excepción a una regla que no se rompe: su texto tiene que traer los límites completos.
Qué se espera: en PB-1 (a) y en §D-6:
- `redirect: "manual"` (o `"error"`): cada salto se vuelve a validar contra el host de `BBB_URL`, con a lo sumo uno o dos saltos.
- Un cliente de subida con `partSize` fijo (por ejemplo, 16 o 64 MiB), así la memoria queda acotada a una parte.
- Un contador de bytes que corta el flujo al pasar de `GRABACION_TAMANO_MAXIMO_MB` o del `Content-Length` declarado.
- Una copia a la vez en el worker (`localConcurrency`/`batchSize` 1) y un tiempo de espera por inactividad.
- VIVO-1D04 suma un caso con redirección a otro host y uno sin `Content-Length`.
- La comprobación 3 registra si el MP4 llega con redirección y a qué host (mismo/otro).

### N-06 — El sondeo resucita una grabación que el administrador borró, y el remedio toca la migración de 01b
Dónde: §D-4 «Registrar grabaciones» (`createMany … skipDuplicates` por `record_id`), DH-11, ruta 17 (`DELETE /admin/grabaciones/:grabacionId`), §D-2.
Por qué importa: el sondeo registra toda grabación publicada de las sesiones abiertas en los últimos 30 días cuyo `record_id` no exista. Si el administrador borra una grabación (fila y objeto) mientras el proveedor todavía la tiene, el siguiente sondeo vuelve a crearla y a copiarla. Pasa si el borrado en el proveedor de DH-11 falló, todavía no corre, o la grabación había quedado `fallida` (DH-11 solo borra después de copiar). "Solo el administrador borra grabaciones" (RN-12) dejaría de cumplirse.
Qué se espera: un mecanismo que lo impida, decidido **antes de la PARADA de la migración de 01b**, porque probablemente toca el esquema. Por ejemplo, conservar la fila como lápida (`estado` suma `'borrada'`, sin objeto ni referencias y fuera de las listas) y encolar `BORRAR_GRABACION_DEL_PROVEEDOR` al borrar. Con su prueba en 01d: borrar y volver a sondear no crea nada.

## Problemas que no bloquean

Se corrigen en la misma enmienda o, donde se indica, en la enmienda de arranque de su subentrega.

- **N-07 — Falta en §D-R0 la familia de pruebas que prohíben palabras en los comentarios** de `app.ts`, `adapters/db/index.ts`, `adapters/db/publicaciones.ts` y `adapters/queue/colas.ts`. Son CAL-1A18 (`calificaciones-estatico.test.ts:87`), CAL-1B08 (`calificaciones-lecturas-estatico.test.ts:110`), CAL2-A08 (`exportacion-calificaciones-estatico.test.ts:130`), FORO-1A53 (`foros-estatico.test.ts:252`) y CAL-T-20 (`calificaciones-estatico-01a-r1.ataque.test.ts:22`); prohíben nombrar `MATERIAL_CREADO`, `AVISO_FALLIDO`, `colaDePublicacion`, `instantaneaUnica: true` y otras. FORO-1A51 fija además el texto exacto del registro de `forosHandler` en `app.ts`. Remedio: sumarlas a §D-R0 como restricciones de 01b a 01e.
- **N-08 — Orden de bloqueos con riesgo de interbloqueo (01d y 01e).** `GRABACION_LISTA` toma la grabación `FOR UPDATE` y después la clase `FOR SHARE`. `borrarClaseDefinitivamente` toma la clase `FOR UPDATE` primero (`borrado-de-clase.ts:63`) y después borra las grabaciones; la cascada de la clase también pone `sesion_id` en nulo en esas filas. Remedio: un solo orden, clase y después grabación (leer la grabación sin bloqueo para conocer su clase, bloquear la clase, bloquear la grabación y volver a comprobar), con su caso de concurrencia (`formadasDetrasDe`, `timeout` explícito).
- **N-09 — Entrar como moderador contra cancelar (01b).** `abrirSala` corre fuera de la transacción y después un `UPDATE … SET abierta_en`. Si un «Cancelar clase» confirma en medio, el `UPDATE` afecta 0 filas y el handler firmaría la entrada a un aula cuya grabación nunca se registrará. Remedio: si el `UPDATE` no afecta una fila, `404 SESION_NO_ENCONTRADA` sin firmar; un caso en VIVO-1B14 o en los puntos de ataque.
- **N-10 — Hermano de `SESION_YA_INICIADA` en las salas (01c).** VIVO-1C04 impide editar una sala abierta, pero VIVO-1C05 deja borrarla. Si se borra antes de que el sondeo registre su grabación, la grabación se pierde: su `meeting_id` ya no es nuestro. Remedio: borrar una sala abierta responde `409 SESION_YA_INICIADA`, como cancelar una sesión de clase, o el plan dice explícitamente lo contrario y sus consecuencias.
- **N-11 — Una vinculada archivada (01d y 01e).** El plan no dice si una vinculada archivada recibe referencias de grabaciones nuevas ni copias de recursos (PB-2 a); el punto de ataque 9 lo nombra sin regla. Remedio: fijar la regla en la enmienda de 01d y 01e. Mi sugerencia: recibe las referencias (no escriben contenido de la clase y al restaurarla las tiene), no las copias de recursos.
- **N-12 — Las listas de 01e no incluyen los dobles del conteo en el frontend.** `conteoDeBorradoRespuestaSchema` es `z.object` con campos obligatorios y el frontend lo parsea (`features/clases/hooks.ts:593-594`). Los dobles de cinco archivos responden sin los dos campos nuevos, así que el diálogo pasaría a «No pudimos contar…»:
  - `clases-admin-01c.test.tsx`, además de las líneas que el plan nombra: `:217` y `:1403-1409`;
  - `clases-admin-01c-rutas.test.tsx:111-118`;
  - tres `*.ataque` sin C-n: `clases-admin-01c-r1.ataque.test.tsx:144-150`, `-r2:140-146` y `-r3:135-141` y `:459-465`.

  El grep de la lista cerrada (`archivos: 1,|…`) no las alcanza. Remedio: rehacer ese grep en la enmienda de 01e y dar C-n a las tres `*.ataque`, o hacer los campos nuevos opcionales solo si se justifica (CLAUDE.md desaconseja ocultar datos faltantes).
- **N-13 — El puerto de 01a declara métodos que se implementan en 01d.** `abrirVideo` y `borrarGrabacion` están en `ProveedorDeAula` desde 01a («// 01d»), pero `bbb.ts` y el doble de 01a tienen que implementarlos para compilar, y 01d no tiene `core/envivo/proveedor.ts` en "Se toca". Remedio: decir cuál de las dos. O 01a los implementa (y VIVO-1A los prueba), o el puerto los suma en 01d, con `proveedor.ts` en su lista.
- **N-14 — Las variables vacías cuentan como ausentes** (`BBB_URL=` y `BBB_SECRET=` de `.env.example`). `env.ts` ya lo hace para `STORAGE_*` (`vacioComoAusente`). VIVO-1A01 debe afirmarlo; si no, quien copie `.env.example` no arranca la API.
- **N-15 — Las pruebas no deben heredar `BBB_*` de la terminal.** `construirApp` arma el almacén desde la configuración cuando no se le pasa, y el plan repite ese patrón con el proveedor. `test/setup.ts` sobrescribe variables pero no borra `BBB_*`, y `api-real` y `logs-*` arrancan la API con `process.env`. Remedio: `test/setup.ts` borra `BBB_URL` y `BBB_SECRET` (o detiene la suite si están), así "las pruebas nunca llaman al proveedor" queda por construcción. Va en 01a o 01b, con el archivo en "Se toca".
- **N-16 — La comprobación humana no se puede hacer como está escrita.**
  - Los puntos 2 y 5 piden un teléfono con datos móviles, pero en `dev` la API y Vite escuchan en `127.0.0.1`: el teléfono no los alcanza, y abrirlos a la red cambia la postura de seguridad del entorno.
  - El punto 4 adelanta "después de 6 minutos" una grabación de un minuto (punto 1).
  - El punto 3 espera hasta una hora dentro de una lista de 10 minutos.
  - El plan gratuito da una sala a la vez (el punto 7 abre otra).

  Remedio en la enmienda de cierre: la clase del punto 1 dura 7 minutos o más; el punto 3 va en una segunda sesión corta, cuando el proveedor termine; los puntos de teléfono pasan a la vista de 360 px en el escritorio y la prueba con datos móviles va a la prueba piloto (inv. §8) o a DEPLOY; la sala del punto 7, con la del punto 1 ya cerrada.
- **N-17 — Suites al cerrar 01a.** 01a borra `frontend/src/services/liveService.ts`, y 48 pruebas del frontend recorren todo `src/`. Al cerrar 01a, el manager corre también la suite completa del frontend (`AGENTS.md`, "Suites por ronda": la de cada paquete tocado), no solo `src/services`. Corregir la tabla de "Subentregas".
- **N-18 — `AGENTS.md` "Comandos" y `README.md` deben sumar `npm run envivo:comprobar`,** con la nota de que llama al proveedor, que `crear` lo corre el humano y que nunca corre en pruebas («Mantener esta sección al día es parte de cualquier cambio que los altere»). Va en los documentos de transición de 01a.

## Detalles menores (agrupados)

- **N-19** «Uso» (`GET /admin/grabaciones/uso`) recorre toda la tabla; la regla 4 pide filtrar por una columna indexada. Decláralo como agregado acotado (como los KPI de ESSENTIALS) o cúbrelo con un índice que permita un recorrido solo del índice (`(grabada_en) INCLUDE (tamano)`).
- **N-20** El cupo (DH-04) compara contra `participantCount`, que cuenta también a los moderadores: con el maestro dentro entran 49 alumnos, no 50. Restar `moderatorCount` o decirlo en DH-04.
- **N-21** «Próximas clases en vivo»: fijar la ventana en UTC (desde ahora menos la duración, para incluir las que están en curso, hasta ahora más 7 días). "Hoy" no está definido en el servidor.
- **N-22** R-05: BigBlueButton admite `createTime` en `join`. Pasarlo hace que un enlace reenviado deje de servir cuando el aula se cierra y se vuelve a crear. Es una mitigación barata, no exigida.
- **N-23** `sesionId`: la afirmación «`rg … sesionId … --glob "*.test.*"` → 0» es falsa (aparece en `bloqueo-usuario.integracion` y `cuentas-03a-r1`, por las sesiones de autenticación). No rompe nada, pero el nombre choca con `sesiones` de `auth`. Corregir la afirmación y considerar `:sesionEnVivoId`, o dejar escrito que no hay colisión.
- **N-24** Los nombres de los modelos de Prisma de los que dependen C-3, C-7, C-11 y C-16 (`sesionEnVivo`, `invitacionDeSala`, `grabacion`, `claseVinculada`) no están fijados en §D-2: escribirlos.
- **N-25** Conteos de archivos: 01b cuenta dos README como uno (son 28); a 01c le faltan `handlers/README.md`, `adapters/README.md` y `middleware/README.md` (unos 28). Siguen bajo 30; con E6 (N-01), 01d puede pasar de 30, y su enmienda de arranque decide si se parte.
- **N-26** Las grabaciones de una sesión o sala que se borra antes de registrarlas se quedan en el proveedor: DH-11 solo borra después de copiar. Anotarlo como riesgo (ocupan el espacio del plan gratuito, 100 MB).
- **N-27** DH-15: `fast-xml-parser` 5.11.2 **ya está en el árbol**, porque lo trae `minio` (`package-lock.json:10938` y `:12228`). Es el mejor argumento de (a): declararlo directo no trae código nuevo. Fijar una versión compatible con la de `minio` (`^5`) y configurar los límites de entidades.
- **N-28** Al salir el servicio `livekit` de `docker-compose.yml`, el contenedor que ya corre en la máquina del humano queda huérfano. La guía del `README.md` le dice al humano que lo retire él (`docker compose up -d --remove-orphans`, que no borra volúmenes); ningún agente lo detiene.
- **N-29** Frontend: a las frases de recuperación les falta `SESION_MODIFICADA` («…vuelve a guardar.»), con sus caminos. En una sala, el texto debe decir «esta sala», no «esta clase en vivo». Los dos `NativeSelect` de «Vincular» con todas las clases activas no son una lista corta y chocan con la paginación: la enmienda de 01i elige otro control.
- **N-30** DH-08 debe nombrar la frase de PRD §6 («La lista de grabaciones sigue donde ya está ("Grabaciones" del estudiante)») y su cambio al cierre, porque el bloque en «Recursos» la sustituye.
- **N-31** Documentos al cierre, lo que falta:
  - ESSENTIALS "Tablas": quitar `clases_en_vivo`, no solo sumar las cinco.
  - ARCHITECTURE §11: la fila del bucket (`grabaciones/{claseId}/` pasa a `grabaciones/{grabacionId}.mp4`).
  - ESSENTIALS "Archivos": la credencial (con PB-1 a no hace falta una propia; decirlo).
  - PRD §6: contar las vistas.
- **N-32** `verificarAvisoDeGrabacion` en 01a es código que no usa nadie hasta DEPLOY. Es aceptable por ser pequeño y estar probado, pero también podría ir entero a DEPLOY ("No sobreconstruyas"). Que el arquitecto lo diga en DH-14.

## Sobre lo que pidió revisar el orquestador

**1. Cobertura.**
- Cubiertos: RF-40, RF-22, RF-41 (con DH-02), RF-23, RF-63 (bloque), RF-75 (DH-05), RF-76 (DH-12 y PB-2), RF-77, RN-12, RNF-06 (DH-04) y RN-03.
- Fuera, con destino: RF-20 y RF-42 completos (el calendario) van al hito 3, que el PRD ya pone ahí (§9: «calendarios»); el aviso «por comenzar» va a NOTIFICACIONES. Está bien.
- «Próximas clases en vivo» no es invento: PRD línea 157 pide «las clases en vivo del día» en el dashboard del estudiante. (a) lo amplía a 7 días y al maestro.
- Lo nuevo que nadie pidió está todo como DH (cupo, salas por clase o por persona, borrar del proveedor). Bien.

**2. Reglas que no se rompen.**
- Capas: bien. `fast-xml-parser` y `jose` solo en `adapters/live`; el script importa el adaptador; `core/envivo/proveedor.ts` es un puerto sin I/O.
- Autorización: bien, con N-09 y N-10.
  - `requireInvitacion` **sí hace falta** para la ruta 11 (alumnos y maestros invitados). La alternativa, comprobar la invitación en el handler, rompe la regla 2.
  - En las rutas 8 a 10, que son solo del admin, `requireRole` alcanzaría, pero exigir el sexto paso en toda ruta con `:salaId` es la misma garantía de construcción que `:claseId`, y lo acepto.
  - Extiende ESSENTIALS "Autorización" (que hoy nombra solo dos variantes): está en "Para la aprobación", punto 3, y en los documentos de cierre. Correcto.
- Estado de pago: ninguna respuesta lo lleva y las pruebas lo afirman; el alumno restringido se detiene en `withAccess`.
- Consultas: índices correctos para cada lista y ningún N+1. Faltan N-19 y N-21.
- Cola: el sondeo, la copia y el borrado en el proveedor van por el worker; `CLASE_POR_COMENZAR` se encola en la transacción. Abrir el aula dentro de la petición (S-10) es razonable: es la acción misma, con 5 s de tope.
- Regla 6: ver PB-1 abajo.
- UTC: bien.
- Regla 8: bien (programar, editar, cancelar, borrar la sala y borrar la clase cancelan y recrean en la transacción; archivar no cancela, igual que ADMIN-01).
- Secretos: bien, con N-03, N-15 y la nota de la sección "Incidente".
- `infra/`: solo los tres archivos de 01a.
- Regla 11: solo desarrollo, nada contra `prod`.
- Reglas 12 y 13: no se tocan.

**3. Seguridad.**
- Entrada: emitida por persona, después de toda la cadena, `no-store`, sin mostrarse. R-05 es un riesgo aceptado; N-22 lo mitiga.
- Moderador: lo decide `core/`, nunca el cliente.
- `checksum`: con vector externo (VIVO-1A03) y normalización de la URL base (VIVO-1A04).
- DH-14: dejar la ruta pública para DEPLOY **es correcto**. Necesita un lector de formularios que `higiene-de-pruebas` prohíbe, cambiar `rutas-publicas.ts` (`middleware/`) y una URL pública que en `dev` no existe.
- Copia: N-05 (SSRF por redirección, memoria) y N-06 (resurrección).
- Salas: sin personas externas (DH-05 d excluida por RN-12; correcto). Clase archivada: cerrada.
- Script: N-03.

**4. Migración.**
- Aditiva y compatible hacia atrás: cinco tablas, un tipo, CHECK e índices parciales escritos a mano, como en ADMIN-01 y FORO-01.
- Los `ON DELETE` están bien pensados: la clase arrastra sesiones, referencias e invitaciones; la sesión deja la grabación con `sesion_id` nulo; los vínculos caen con cualquiera de las dos clases.
- Con el borrado definitivo de ADMIN-01: DH-10 lo resuelve en 01e. Entre 01d y 01e solo cambia el estado de la rama, no `main` (DH-16).
- `LIMPIEZA_DIARIA` no toca grabaciones por construcción (no viven en `archivos`).
- Es PARADA con el SQL a la vista (paso 4). **Falta** decidir N-06 antes de esa PARADA.

**5. Subentregas.** Nueve se justifican por conteo:
- 01a + 01b ≈ 51; 01b + 01c ≈ 53; 01d + 01e ≈ 57.
- El frontend, unos 109 archivos, no cabe en tres.
- 01d en unos 30 más los inventarios es justo: su enmienda de arranque decide si se parte (N-25).
- El orden respeta `CLAUDE.md`. Las suites, bien, salvo N-17.
- R-13 (rutas sin pantalla hasta 01f) queda cubierto por un solo PR.

**6. Por subentrega.**
- C-1 a C-4 y C-13: verificados contra el texto real.
- La lista cerrada de 01a: verificada.
- Faltan E6 (N-01), la familia de comentarios (N-07) y los dobles del conteo del frontend (N-12).
- Que el inventario del frontend se complete en una "enmienda corta de arranque" por subentrega **es aceptable**, porque la base cambia con cada commit. Cada una debe traer, como mínimo:
  - la lista con nombre de las 48 pruebas que leen el código, con lo que cambia en cada una;
  - las consultas de `alert` sobre todo el documento de las pruebas vigiladas (01g suma un bloque a «Recursos», que ya tiene dos: la matriz pasa de cuatro combinaciones de fallo a ocho, o da su razón);
  - las pruebas que cuentan peticiones de «Recursos» y de los inicios;
  - las mutaciones de otros módulos que invalidan (archivar y restaurar; borrar la clase);
  - los textos nuevos para el humano;
  - y la matriz. Lo que hoy trae el plan para 01h está verificado.

**7. Paso cero.** Bien ubicado en lo esencial, con dos correcciones: la comprobación 1 va antes de 01b (N-02) y `crear` lo corre el humano (N-03).
- Al humano le pide lo mínimo: entrar 2 o 3 minutos, como moderador, y cerrar la sala.
- Ninguna prueba llama al proveedor.
- Cada resultado tiene salida: versión menor de 2.6, PARADA; solo `sha1`, decide el humano; sin grabación en 24 h, PARADA; sin MP4 por la API, PARADA y decisión del humano (otro proveedor o PB-1 c); MP4 en otro host, enmienda con la lista de hosts.

**9. Riesgos.** Los importantes están, con mitigación y destino. Faltan: la resurrección (N-06), el interbloqueo (N-08), la memoria y las redirecciones de la copia (N-05), las grabaciones de lo borrado que quedan en el proveedor (N-26) y la comprobación humana inviable en `dev` (N-16).

## Las decisiones para el humano (punto 8)

Todas están bien planteadas: se entienden solas y traen opciones reales con sus consecuencias. Las recomendaciones del arquitecto son correctas en las veinte. Con N-05, PB-1 (a) debe llevar los límites completos. Las agrupo para no cargarle veinte preguntas.

**(i) Bloquean (cada una, su subentrega)**
- **PB-1, cómo llega el video a nuestro almacén. Bloquea 01d. Recomiendo (a)**, con los límites de N-05.
  - Ninguna alternativa cumple la regla 6 al pie de la letra. (b) depende de una función que el proveedor no ha confirmado, deja una credencial de escritura nuestra en el proveedor y no se puede llevar a otro proveedor. (c) contradice la decisión del 2026-11-11.
  - Herramientas fuera de Node (`rclone` o un Worker de Cloudflare) también pasan el video por un servidor, o agregan una pieza nueva sin equivalente en `dev`.
  - Una copia en flujo dentro del worker, solo desde el host de `BBB_URL`, sin disco y con memoria acotada, es la excepción más estrecha posible. Se puede quitar sin cambiar datos.
- **PB-2, recursos compartidos con una clase vinculada. Bloquea 01e. Recomiendo (a)**, con la advertencia en claro: solo llegan los recursos **nuevos**, y si el administrador corrige uno en la clase de origen, tiene que corregir también la copia. Si prefiere no tocar ahora el código de los recursos, (d) es una salida digna.

**(ii) Conviene que las decida él (cambian lo que ven las personas, o cuestan dinero o riesgo)**
- *Decide de verdad:*
  - **DH-02 (a)**, grabación automática sin control del maestro. Es lo que pidió el cliente; RF-41 se reescribe al cierre, como el propio PRD ya anticipa.
  - **DH-05 (a)**, salas para usuarios de la plataforma, por clase completa y por persona. (d) contradice RN-12.
  - **DH-07 (a)**, en una clase archivada el alumno no ve las grabaciones (la regla de ADMIN-01).
  - **DH-10 (a)**, borrar una clase borra solo las grabaciones que nadie más muestra, y el diálogo da las dos cifras.
  - **DH-11 (a)**, borrar la copia del proveedor tras copiarla. Hay que confirmar que «nada se borra automáticamente» se refiere a **nuestra** copia; sin esto se llena el plan.
  - **DH-12 (a)**, vínculos: un solo origen, sin cadenas, los hace el administrador y reciben lo ya grabado.
  - **DH-15 (a)**, la dependencia `fast-xml-parser`. `AGENTS.md` exige su confirmación; ya viene dentro de `minio` (N-27).
- *Preguntas del PRD (18 a 22) donde basta confirmar la recomendada:*
  - **DH-01 (a)**, el aula en una pestaña nueva.
  - **DH-03 (a)**, micrófono apagado al entrar y el maestro da la palabra.
  - **DH-04 (a)**, cupo de 50 y aviso de sala llena (con N-20).
  - **DH-06 (a)**, programan los maestros de la clase y el admin, y el admin entra como «Administración».
  - **DH-08 (a)**, «Grabaciones» como tercer bloque de «Recursos» (con N-30).

**(iii) Técnicas: basta informarle la opción tomada**
- **DH-09 (a)**: URL de 5 minutos que se renueva sola. No cambia ESSENTIALS; (b) sí lo cambiaría.
- **DH-13 (a)**: el calendario va al hito 3, donde ya lo pone el PRD. `CLAUDE.md` lo lista en la pila, pero no lo exige en ENVIVO.
- **DH-14 (a)**: la ruta del aviso de grabación lista va a DEPLOY.
- **DH-16 (a)**: un solo PR al final.
- **DH-17 (a)**: las dos comprobaciones en la misma sesión, pero la de ENVIVO hay que rehacerla (N-16).
- **DH-18 (a)**: `BBB_*` opcionales en production. Además permite salir a producción sin clases en vivo mientras el cliente no apruebe el gasto, que hoy es el caso.

## Incidente con `infra/.env` (punto 10): regla que el plan debe llevar en §D-R0 (texto propuesto, literal)

> **Archivos de entorno (incidente del plan, 2026-11-17).**
> - Ningún agente lee, busca ni lista el contenido de `**/.env` ni de `**/.env.*`, salvo `**/.env.example`.
> - Toda búsqueda (Grep, `rg`, `git grep`) sobre la raíz, `infra/`, `backend/`, `frontend/` o `shared/` lleva `--glob '!**/.env' --glob '!**/.env.*'` (o el filtro `glob` equivalente de la herramienta). Nunca usa `--hidden`, `--no-ignore`, `-u`, `-uu`, `grep -r` ni `find … -exec`.
> - Un `.env.example` se lee por su ruta explícita.
> - Ninguna prueba ni script nuevo recorre `infra/` ni la raíz con `readdir`: lee cada archivo por su ruta explícita.
> - Si una salida muestra por accidente una línea de un `.env`, el agente no la copia a ningún archivo ni mensaje, se detiene y lo reporta al orquestador, que avisa al humano.

Por qué así: en mi revisión, `rg` sin opciones no mostró ninguna línea de `.env` porque respeta `.gitignore` (`.env` y `.env.*` están ignorados). El incidente sale de una opción o una herramienta que incluye lo ignorado, y por eso la regla las nombra. No verifiqué el incidente (no leí `infra/.env`). Si el arquitecto vio solo el bloque `LIVEKIT_*` con los valores fijos del modo de desarrollo, iguales a los de `infra/.env.example`, no hay nada que rotar; el humano puede confirmarlo él mismo.

## Documentos a actualizar (punto 11)
- La lista del plan está completa salvo N-18 (`AGENTS.md` "Comandos" y `README.md`) y N-31 (ESSENTIALS "Tablas" sin `clases_en_vivo`, la tabla de buckets de ARCHITECTURE §11 y las vistas de PRD §6).
- El texto de la excepción a la regla 6 (PB-1 a) debe incluir los límites de N-05.
- La comprobación humana se rehace (N-16), separada de los 7 puntos de FORO-01, que van tal cual.

## Desacuerdos arbitrados
Ninguno: no hay Programador ni Tester todavía.

## Qué debe hacer el arquitecto (enmienda corta, antes de presentar el plan para aprobación)
1. Las seis correcciones que bloquean (N-01 a N-06), con PB-1 reescrita según N-05 y la decisión de N-06 reflejada en el SQL de §D-2.
2. N-07 a N-18 en el texto de su subentrega. N-08, N-11 y N-12 pueden quedar como obligaciones escritas de las enmiendas de arranque de 01d y 01e.
3. Los detalles N-19 a N-32, a su criterio, con una línea cada uno.

Las decisiones PB-1, PB-2 y DH-01 a DH-18 pueden presentarse al humano ya. Ninguna corrección cambia sus opciones, salvo que PB-1 (a) gana los límites de N-05.

## Para el humano (lo que solo él decide)
- PB-1 y PB-2, y la confirmación de las DH del grupo (ii).
- La aprobación por escrito del carril sensible: la migración de 01b, `middleware/` en 01c, `infra/` en 01a, el borrado de `infra/livekit/livekit.dev.yaml` y de `frontend/src/services/liveService.ts`, la dependencia de DH-15 y los cambios a `AGENTS.md`, `CLAUDE.md` y `.claude/agents/tester.md` en 01a.
- Que la prueba con un teléfono con datos móviles no se puede hacer contra el entorno local: va a la prueba piloto o a DEPLOY (N-16).

## Lo que no pude verificar
- No corrí ninguna suite: es una revisión de plan y así lo pidió el orquestador.
- No leí ningún `.env` y no verifiqué el incidente.
- No pude comprobar el comportamiento real del proveedor ni de BigBlueButton: la versión, `role` en `join`, la paginación de `getRecordings`, `createTime`, si el MP4 llega con redirección, ni `participantCount`. Lo cubren las comprobaciones de §D-1.
- Lo de `minio` lo leí en su código (`node_modules/minio/dist/main/internal/client.js`), sin ejecutarlo.
- De 01d a 01i solo verifiqué por muestreo: C-13, la lista cerrada de 01e (con lo que encontré en N-12) y las líneas de 01h. Los C-n con cifras se fijan en sus enmiendas.

## Verificación de la Enmienda 1 — ENVIVO-01 (2026-11-17)

Veredicto: **APROBADO PARA EL HUMANO**, con dos obligaciones (E-01 y E-02) que el arquitecto cierra en una Enmienda 2 corta **antes de arrancar 01b**. Las dos son técnicas y ninguna cambia lo que decide el humano. E-01 decide si la migración de 01b suma una columna; el humano la verá de todos modos en la PARADA del SQL.
Verificación propia: no corrí suites (revisión de plan). Comparé contra la copia previa con `git diff --no-index -U0`: copia `35a4f3c627e17a2df478f5de53c91fd75cc7c707a8fbdb6977188aa1ffada01c`, 906 líneas; plan `4ca5ed2484913e18776325b9bb706978f64edb9376b08ed9bc6b871e5d7e2675`, 1156 líneas. Son 265 inserciones y 15 líneas cambiadas, en 26 hunks: coincide con el cotejo del orquestador. Toda búsqueda excluyó `**/.env` y `**/.env.*`.

### 1. El diff contra la copia previa
- **Hunks.** Uno grande (§E1, líneas 14 a 241) y 25 marcas de remisión. Las líneas cambiadas son: el estado (línea 2), conserva lo anterior como «Antes (versión original)»; los puntos 15 y 18 de 01a, tachados y con el texto original; la afirmación del grep de 01b y la lista cerrada de 01c, con su texto viejo dentro; y VIVO-1A01, 1A10, 1A13, 1A14, 1B14, 1C05, 1D03, 1D04, 1D09 y 1E06, cada uno con su nota «(Enmienda 1; N-xx…)» delante del texto original. VIVO-1A15, 1D13 y 1D14 son nuevos. **Ninguna línea perdió su historial.**
- **Los 32 hallazgos.** Los 32 están atendidos como los pedí, con dos salvedades que van abajo (E-01 y E-02):
  - N-01 a N-06, en §E1.3 a §E1.8;
  - N-07, en §E1.7;
  - de N-08 a N-11, N-13, N-21 a N-23 y N-29, en §E1.8;
  - N-12, con C-17 a C-19 y la lista cerrada, en §E1.7;
  - N-14 y N-15, con VIVO-1A01 y 1A15;
  - N-16, en §E1.9;
  - N-17 y N-25, en §E1.7;
  - N-18, N-28, N-30 y N-31, en §E1.10;
  - N-19, N-24 y N-06, en §E1.5;
  - N-20 y N-27, en §E1.3;
  - N-26, en §E1.11;
  - N-32: `verificarAvisoDeGrabacion` va entero a DEPLOY. Era una de las dos opciones que di.
- **Nada del diseño aprobado cambió sin motivo.** Los cambios tienen su hallazgo: el bloqueo de la grabación pasa de `FOR UPDATE` a `FOR NO KEY UPDATE` después de la clase (N-08); `grabacionesPublicadas` sale de 01a y va a 01d (N-13); `createTime` en el puerto (N-22); `:sesionEnVivoId` (N-23).

### 2. N-06: la lápida
- **Es correcta y suficiente** frente a lo que pediste revisar:
  - **«Solo el administrador borra grabaciones»:** sigue igual. La lápida nace solo de la ruta 17 (admin) o del borrado definitivo de una clase (admin, con conteo).
  - **El conteo de DH-10:** sale bien por construcción. Una lápida no tiene referencias ni está `pendiente`/`fallida`, así que ninguna de las dos consultas del conteo la cuenta dos veces.
  - **Las vinculadas:** al borrar se quitan las referencias en todas las clases (el diálogo las nombra). El `INSERT … SELECT` de vincular copia referencias y una lápida no tiene, así que no se propaga.
  - **RF-77 («nada se borra automáticamente»):** no cambia. La lápida no borra nada solo: es lo que queda de un borrado del admin.
  - **El sondeo:** deduplica por `record_id` y no la vuelve a registrar.
  - **El proveedor:** recibe además el borrado, también de una `fallida` o una `pendiente`, así la grabación sale de su lista.
- **¿Técnica o del humano?** Técnica. Lo que queda (`record_id`, título, fecha y la clave) no se ve en ninguna pantalla y no guarda video ni datos de personas: el título es el que escribió quien programó.
  - Aun así, recomiendo **informarle en una línea** (lo hago en el texto para el humano), porque "borrar" deja un registro mínimo en la base para que la grabación no regrese.
- **El SQL nuevo está bien.**
  - El tipo nace con los cuatro valores, así que no hace falta `ALTER TYPE`.
  - El índice parcial `grabaciones_listas_uso_idx ("grabada_en") INCLUDE ("tamano") WHERE "estado" = 'lista'` sirve justo a «Uso»: `COUNT` y `SUM(tamano)` de las listas, y el `FILTER` de más de un año sobre `grabada_en`. Permite un recorrido solo del índice.
  - El `CHECK` de lista con tamaño sigue siendo válido.
  - Va escrito a mano, como los parciales de ADMIN-01 y FORO-01.
- **Dos huecos (E-02 y E-03, abajo).**

### 3. N-05 y PB-1 reescrita
- **Los límites son los que pedí, y alguno más:**
  - `redirect: "manual"`, cada salto validado contra el host de `BBB_URL`, con un máximo de 2;
  - `partSize` fijo de 16 MiB, así la memoria queda acotada a una parte;
  - un contador que aborta el multipart al pasar del máximo o del `Content-Length`;
  - `batchSize` 1 y una sola instancia del consumidor;
  - corte a los 120 s sin datos, y una hora por intento.
- **Las pruebas cubren los casos** (VIVO-1D04 con cuatro), y la comprobación 3 registra la redirección.
- **El texto para el humano** (§E1.3, PB-1) es claro y completo:
  - explica por qué la regla no se puede cumplir al pie de la letra;
  - enumera los límites en lenguaje llano;
  - dice lo que cuesta: la excepción escrita y el tráfico;
  - y aclara que no hace falta una credencial nueva.

### 4. N-01 y §E1.6
- **El inventario rehecho está completo.**
  - Repetí su comando del backend y salen **49** archivos: 47 pruebas, más `global-setup.ts` y `notifier/registro.ts`.
  - Crucé los 49 nombres contra la tabla de §E1.6: todos tienen su fila. Los siete `logs-*` y `migracion-clases-03b` aparecen agrupados.
  - Frontend: **48**, coincide.
  - Un patrón aún más amplio (`execSync`, `createReadStream`, `statSync`, `existsSync`) no agrega ninguna prueba que lea código de producción nuevo.
  - Las posiciones de E6 son alfabéticas: `proximas.ts` va entre `invitaciones.ts` y `publicaciones.ts`; `grabaciones.ts`, entre `gestion-de-usuarios.ts` e `invitaciones.ts`.
- **«Sin SQL propio por regla» se puede cumplir en `salas.ts` y `vinculos.ts`.**
  - El sexto paso de la sala cabe en un `findFirst` de Prisma con filtros `some`/`OR`, que Prisma convierte en `EXISTS`: es una sola consulta.
  - En `vinculos.ts`, los bloqueos son `bloquearClase` (Prisma) y el `INSERT … SELECT` vive en `grabaciones.ts`, que ya está en E6.
- **No se puede cumplir en `sesiones-en-vivo.ts`** (01b): ver E-01.

### 5. §E1.3 y §E1.2
- **§E1.3 está bien.**
  - Cada decisión es autocontenida, en lenguaje llano, con la recomendada primero, su razón y las alternativas con su costo.
  - Los grupos: dos en (i), doce en (ii) (siete «decide» y cinco «confirma») y seis en (iii).
  - El título de (iii) dice «Decisiones técnicas tomadas (puedes cambiarlas)» y cada una trae su razón.
- **§E1.2 está casi completa.** Le faltan dos menciones (E-05): los cambios a `docs/ARCHITECTURE-ESSENTIALS.md` y `docs/ARCHITECTURE.md` que el orquestador transcribe en 01a, y que el sexto paso nuevo amplía la lista de ESSENTIALS "Autorización". Las dos piden autorización igual que `AGENTS.md`.

### 6. §E1.9, la comprobación humana
- **Se puede ejecutar en local con una sala a la vez.**
  - La sala del maestro (punto 1) queda abierta mientras se hacen los puntos 2 a 4.
  - El punto 3 no crea sala: solo pregunta su estado.
  - La sala del admin (punto 6) se abre después de cerrar la primera (punto 5).
  - Con 7 minutos de grabación, la segunda parte puede adelantar después del minuto 6.
  - El teléfono con datos va a la prueba piloto.
- **Tiempo.** Son unos 10 a 12 minutos, más 3 de la segunda parte. Junto con los 7 puntos de FORO-01 cabe en una sesión de unos 25 minutos, como pide DH-17.
- **Le faltan dos cosas (E-06):**
  - **Los datos previos:** el maestro y el alumno en una clase; otra clase del alumno con una clase en vivo programada y no iniciada (punto 3); y una segunda clase para vincular (punto 7).
  - **El espacio del plan gratuito, 100 MB.** La grabación de la comprobación 2 (7 minutos o más; unos 55 MB a 0.48 GB por hora) nunca se copia, así que DH-11 no la borra. Sumada a las dos de la comprobación humana, pasa de 100 MB. Hace falta un paso que la borre del proveedor antes de la comprobación humana, con el panel o con un subcomando del script.

### 7. 01d (~32) y 01e (~31)
No hace falta una decisión del humano ahora. «Unos 30» admite 31 o 32, y la regla de la enmienda de arranque de 01d (recontar y proponer partirla si pasa de 33) basta. En CHORE-06b el humano decidió dos veces no partir con 38 a 43 archivos (`ESTADO.md` §4). Basta con informarle en una línea.

### Hallazgos que quedan
- **E-01 (obligación antes de 01b).** La lista «Próximas» de una clase filtra por el fin programado (`inicio + duracion_minutos >= ahora`), según "Acceso a datos" (línea 755) y la ventana de N-21. Prisma no compara expresiones entre columnas, así que eso no se puede hacer en `sesiones-en-vivo.ts` «sin SQL etiquetado», como ahora exige §E1.7.
  - Remedio, a elegir por el arquitecto antes de la PARADA de la migración:
    - **(a)** una columna `termina_en` que escribe `core/` al programar y al editar, en el SQL de §D-2, con el índice que use la lista;
    - **(b)** `$queryRaw` en `sesiones-en-vivo.ts`, y entonces E6 cambia también en 01b (entre `entregas.ts` y `gestion-de-usuarios.ts`, con su comentario).
- **E-02 (obligación antes de 01d, en su enmienda de arranque).** §E1.5 dice que `GRABACION_LISTA` «termina sin hacer nada» si encuentra la grabación `borrada`. VIVO-1D05 (sin cambio) pide borrar el objeto ya copiado, y es lo correcto: si el admin borró mientras se copiaba, el borrado de objetos pudo correr antes de que terminara la subida.
  - Remedio: si la encuentra `borrada` antes de copiar, termina; si ya copió, borra el objeto (o encola `BORRAR_OBJETOS` con su clave).
- **E-03 (detalle, 01d).** La URL de una grabación (ruta 14) y las listas deben exigir `estado = 'lista'`, no solo que exista la referencia. Si vincular corre a la vez que un borrado, puede quedar una referencia de una lápida. Además, `DELETE` y `reintentar` sobre una lápida responden `404 GRABACION_NO_ENCONTRADA`.
- **E-04 (texto para el humano).** Una línea informativa sobre la lápida (abajo, en el texto para el humano).
- **E-05 (§E1.2).** Sumar ESSENTIALS y ARCHITECTURE (01a) y la ampliación de ESSENTIALS "Autorización" (01c, al cierre).
- **E-06 (§E1.9 y §D-1).** Los datos previos de la comprobación humana, y el paso que borra del proveedor la grabación de la comprobación 2 antes de la comprobación humana.

Mi recomendación: el orquestador presenta ya el plan al humano con §E1.1 a §E1.3 y el texto de la respuesta; el arquitecto escribe la Enmienda 2 (E-01 a E-06) en paralelo, y yo la verifico antes de que arranque 01b.

## Verificación de la Enmienda 2 — ENVIVO-01 (2026-11-17)

Veredicto: **APROBADO PARA EL HUMANO** (plan final). No queda nada que bloquee. Dejo dos detalles (F-01 y F-02) para que el programador los aplique en 01a y 01b; no cambian nada de lo que decide el humano.
Verificación propia: no corrí suites (revisión de plan).
- `plan.md`: 1345 líneas, SHA-256 `0e4b55d0bf9bccdbb5b198b4d48c1df16914b44f59810aa37d93b80ae60fe968` (coincide con `aprobacion.md`).
- Copia previa: `4ca5ed2484913e18776325b9bb706978f64edb9376b08ed9bc6b871e5d7e2675`.
- Diff (`git diff --no-index -U0`): 197 inserciones y 8 líneas cambiadas, en 12 hunks.
- Toda búsqueda excluyó `**/.env` y `**/.env.*`.

### 1. El diff: solo lo declarado
- §E2 entra entero antes de §E1 (líneas 14 a 197).
- Las 8 líneas cambiadas son exactamente las declaradas:
  - el estado del plan;
  - §E1.1, punto 2 (los 7 minutos y el borrado de la grabación de prueba);
  - §E1.2, punto 6 (suma ESSENTIALS y ARCHITECTURE);
  - DH-17 y DH-18 en §E1.3 (iii);
  - la ventana de «Próximas» de §E1.8;
  - la remisión del SQL viejo;
  - VIVO-1D05.
- Se suman cuatro líneas nuevas: el 6b de §E1.2, la nota sobre la lápida en (ii), la remisión de §E1.5 y la de los datos previos de §E1.9.
- Las líneas cambiadas conservan el texto anterior con su marca «(Enmienda 2…)». Las que cambian el sentido (la ventana de «Próximas», el SQL viejo y VIVO-1D05) dicen qué las sustituye.
- Ningún id de prueba cambia. Se suman VIVO-1A16, VIVO-1B19 y VIVO-1D15. Los C-n y los conteos no cambian.

### 2. El SQL de §E2.1, línea por línea
- **Es aditivo y compatible hacia atrás:** un tipo, cinco tablas, sus índices y sus `CHECK`. No toca ninguna tabla existente. Las columnas son `UUID`, `TEXT`, `INTEGER`, `BIGINT` y `TIMESTAMPTZ(3)`, como el resto del esquema, y la nulabilidad cuadra con el diseño:
  - `clase_id` es nulo solo en una sala;
  - `abierta_en` y `trabajo_id` son nulos hasta que existen;
  - en `grabaciones`, `sesion_id` es nulo si la sesión ya no existe; `duracion_segundos` y `tamano`, mientras está pendiente o es una lápida;
  - `termina_en` no admite nulo.
- **Cada `ON DELETE` está bien:**
  - **`sesiones_en_vivo.clase_id CASCADE`** es coherente con ADMIN-01 y DH-10. `borrarClaseDefinitivamente` toma la clase `FOR UPDATE`, convierte en lápidas las grabaciones que nadie más muestra y cancela los `CLASE_POR_COMENZAR` leyendo las sesiones **antes** de borrar la clase. La cascada se lleva después las sesiones, sus invitaciones (`sesion_id CASCADE`), las referencias y los vínculos. Además, no suma nada a `lecturas-fx-r2`, que solo cuenta los borrados explícitos.
  - **`grabaciones.sesion_id SET NULL`** es correcto: una grabación compartida o una lápida sobreviven a su sesión. La puesta en nulo bloquea las filas de `grabaciones` después de la fila de la clase, en el mismo orden único (clase, después grabación).
  - **`creado_por RESTRICT`** sigue el precedente de los autores (`publicaciones.autor_id`, `tareas`, `participaciones_foro`: todos `Restrict`). Dar de baja es `activo = false` y nada borra usuarios (lo fija `lecturas-fx-r2`), así que nunca dispara. Solo las ayudas de prueba borran usuarios (`ayudas-auth.ts:95`): está cubierto por R-11.
  - **`invitaciones_de_sala.usuario_id CASCADE`** sigue el precedente de `inscripciones`.
  - **`clases_vinculadas`**, `CASCADE` por los dos lados: borrar cualquiera de las dos clases quita el vínculo y conserva lo recibido (RN-12).
- **Índices: cada consulta tiene el suyo y ninguno sobra.**
  - `meeting_id` único: el sondeo.
  - `(clase_id, inicio DESC, id DESC)`: las pasadas, y las sesiones que lee el borrado de una clase.
  - `(clase_id, termina_en)`: las próximas de una clase y «Próximas».
  - Los dos parciales de salas: sus pasadas y sus próximas.
  - `abiertas`: el sondeo.
  - En `invitaciones_de_sala`, `sesion_id` (cascadas y la sala con sus invitados), los dos únicos parciales y los dos parciales por clase y por persona (sexto paso y «Próximas»).
  - En `grabaciones`, `record_id` único (el sondeo y la lápida), `clave_objeto` único, `(grabada_en DESC, id DESC)` (la lista del admin), `sesion_id` (el borrado de una clase) y el de «Uso».
  - En `grabaciones_de_clase`, `(clase_id, grabada_en DESC, grabacion_id DESC)` (la lista de la clase) y `grabacion_id` (las clases de una grabación y las cascadas).
  - En `clases_vinculadas`, `origen_id`.
  - En las próximas, el orden por `inicio` se resuelve sobre las filas que ya filtró `termina_en >= ahora`. Una clase tiene pocas sesiones futuras: es aceptable y está dicho.
- **Los `CHECK`:**
  - `num_nonnulls` es inmutable y existe desde PostgreSQL 9.6.
  - `make_interval(mins => …)` es inmutable. El operador `timestamptz + interval` está declarado `STABLE`, porque con días o meses depende de la zona horaria. Con un intervalo de solo minutos el resultado no depende de la zona, así que el `CHECK` es determinista. PostgreSQL acepta una expresión `STABLE` en un `CHECK`, aunque no en una columna generada: por eso un `CHECK` y no `GENERATED ALWAYS`, y está bien.
  - La precisión cuadra: `inicio(3)` más minutos, comparado con `termina_en(3)`; `core/` calcula en milisegundos.
  - `grabaciones_lista_con_tamano` sigue siendo válido con la lápida (`borrada` y sin tamaño).
- **Prisma.** Prisma puede representar todo lo que no va a mano: tablas, FK con `onDelete`/`onUpdate`, `@@unique`, los `@@index` de dos y tres columnas con orden (sus nombres generados son los del SQL), el enum con `@@map` y `terminaEn`. Lo que va a mano (cinco `CHECK`, siete índices parciales y el de `INCLUDE`) está marcado «-- A mano:», como en ADMIN-01 y FORO-01, y `schema.prisma` lo comenta. Prisma no compara esos índices al buscar deriva, como dice el comentario de `schema.prisma:194-197`.

**F-02 (detalle, 01b).** Las marcas «-- A mano:» del SQL no dicen el porqué, como sí lo hace la migración de FORO-01. Remedio: el programador escribe cada marca así: `-- A mano (ENVIVO-01b, §E2.1; Prisma no expresa CHECK ni índices parciales o con INCLUDE):`. No cambia nada del esquema.

### 3. E-02 y E-03: ninguna carrera nueva
- **`GRABACION_LISTA`** toma la clase `FOR SHARE` y después la grabación `FOR NO KEY UPDATE`.
- **El borrado del admin (ruta 17)** no bloquea clases: actualiza la grabación y borra sus referencias, que no bloquean la fila de la clase. Así no forma ciclo con el worker: el worker espera la fila de la grabación, ve `borrada` después de que el admin confirma, y encola `BORRAR_OBJETOS` en su transacción. Es el caso (b) de VIVO-1D05.
- **El borrado definitivo** toma la clase `FOR UPDATE` primero: es el mismo orden.
- **Vincular** toma las dos clases en orden de id. Su `INSERT … SELECT` toma `KEY SHARE` sobre las grabaciones, compatible con el `FOR NO KEY UPDATE` del admin. La carrera puede dejar una referencia a una lápida, pero las rutas 13 a 16 la ignoran porque exigen `estado = 'lista'`; lo cubre VIVO-1D15.
- **Una sala no tiene clase:** el worker no toma ningún bloqueo de clase, así que el orden no aplica.

### 4. E-06: el subcomando `borrar`
- No imprime URL ni `checksum` y lo afirma VIVO-1A16.
- Llama a `deleteRecordings`, que es destructivo y acepta **cualquier** `recordID` de la cuenta configurada. Hoy es la cuenta de prueba, pero `backend/.env` tendrá un día la del colegio.

**F-01 (detalle, 01a; recomendado).** `borrar` debe:
- negarse con `NODE_ENV=production`;
- antes de borrar, comprobar con `getRecordings` que el `recordID` pertenece a una reunión cuyo `meetingID` empieza con `campus-prueba-` (las que crea `crear`);
- si no, terminar sin borrar e imprimir «borrada: no (no es una grabación de prueba)».

VIVO-1A16 suma ese caso. Con esto, el script no puede borrar una grabación real de una clase.

### 5. Los datos previos de la comprobación humana
Los prepara el humano con la interfaz en `campus_dev`: el maestro M, el alumno A y las clases 1, 2 y 3, en unos 5 minutos. Ningún agente toca esa base. Cubren los puntos 1 a 7, una sala a la vez. La grabación de la comprobación 2 se borra antes (con F-01 aplicado, solo puede borrar esa). Ejecutable.

### Qué cambia del texto para el humano
- En "Qué apruebas": la grabación de prueba la crea él con un comando en su terminal (`npm run envivo:comprobar -- crear`, que le da el enlace); después, el programador la borra del proveedor.
- En DH-17: antes de las dos comprobaciones, unos 5 minutos para preparar en su entorno local un maestro, un alumno y tres clases.
- El "Para que lo sepas" sobre la lápida ya está en el plan con el mismo sentido que el mío.

## Verificación del resumen del programador — ENVIVO-01a (2026-11-17)

Veredicto: **resumen ACEPTADO; el tester puede atacar.** Cada cifra del resumen coincide con mi corrida, cada prueba requerida vigente tiene su caso, los archivos coinciden con "Se toca" y no hay ningún hallazgo que devuelva el resumen.
- Hay una nota al plan que el orquestador debe registrar antes de arrancar 01b (D-3, abajo).
- Hay dos textos que el humano decide (la línea de "Comandos" con `borrar` y la del `README.md`).

Archivos: `resumen-programador.md` `b6ee3d87a8c53aa083ce4f5fe760225f21e72b926deff0718b3f3b113c699500`; plan `0e4b55d0…fe968`, sin cambio.

Condiciones de la corrida:
- Docker encendido y red de casa, con la autorización del humano de hoy, transmitida por el orquestador.
- Nadie más corría pruebas. Nunca corrieron dos suites a la vez: primero todo el backend, después todo el frontend.
- No corrí `envivo:comprobar` ni nada contra el proveedor.
- Todas mis búsquedas excluyeron `**/.env` y `**/.env.*`.

### Comandos y últimas líneas (mi corrida)
| Qué | Comando (carpeta) | Salida | Última línea |
|---|---|---|---|
| lint backend | `npm run lint` (`backend/`) | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| build backend | `npm run build` (`backend/`) | 0 | `> tsc -p tsconfig.json` |
| test backend, la selección del resumen | `npx vitest run src/config src/adapters/live src/scripts test/envivo-sin-livekit.test.ts test/api-real.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/guarda-clase-r1.ataque.test.ts test/guarda-clase-r2.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/temas-01a-r3.ataque.test.ts` | 0 | `Test Files  17 passed (17)` · `Tests  196 passed (196)` |
| test backend, las que leen `src/` entero (mi elección) | `npx vitest run test/lecturas-fx-r1.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts test/temas-01a-r1.ataque.test.ts test/hilo-01c-r1.ataque.test.ts test/muro-c-r1.ataque.test.ts test/muro-c-r2.ataque.test.ts test/tareas-01b-r1.ataque.test.ts test/bloqueo-usuario.integracion.test.ts test/logs-r2.ataque.test.ts test/arranque-r1.ataque.test.ts test/calificaciones-estatico.test.ts test/foros-estatico.test.ts` | 0 | `Test Files  12 passed (12)` · `Tests  180 passed (180)` |
| lint frontend | `npm run lint` (`frontend/`) | 0 | `> tsc -b` |
| build frontend | `npm run build` (`frontend/`) | 0 | `✓ built in 792ms` |
| test frontend, la selección del resumen | `npx vitest run src/services` | 0 | `Test Files  7 passed (7)` · `Tests  59 passed (59)` |
| test frontend, las que leen `backend/src` o todo `src/` (mi elección) | `npx vitest run src/lib/errores-ch3-r2.ataque.test.ts src/lib/estatico-ch3-r1.ataque.test.ts src/components/layout/estatico-r1.ataque.test.ts src/styles/clases-r1.ataque.test.ts` | 0 | `Test Files  4 passed (4)` · `Tests  124 passed (124)` |

Las dos selecciones extra cubren las pruebas de §E1.6 que leen archivos que 01a crea o cambia: `adapters/live/*` pasa por las listas de `errores-ch3-r2`, `lecturas-fx-r2` y `arquitectura-cuentas-r1`, y `test/setup.ts` afecta a las que arrancan la API real. La suite completa de los dos paquetes va en mi revisión final al cerrar 01a (N-17).

### Cifras: resumen contra mi corrida
| Cifra | Resumen | Mi corrida |
|---|---|---|
| Backend, módulos tocados y vigiladas | 17 archivos / 196 casos | 17 / 196 |
| Frontend, `src/services` | 7 / 59 | 7 / 59 |
| `vitest list` de los 5 archivos de pruebas nuevos o con casos nuevos | 97 casos; 75 `VIVO-1A` | 97; 75 (`grep -ac`) |
| Por archivo | `env.test` 34, `envivo.test` 3, `bbb.test` 37, `comprobar-bbb.test` 18, `envivo-sin-livekit` 5 | 34, 3, 37 (55 − 18 de `comprobar-bbb`, porque el grep coincide con los dos nombres), 18, 5 |
| Por id | 1A01 12, 02 3, 03 4, 04 2, 05 3, 06 1, 07 2, 08 12, 09 8, 11 2, 12 3, 13 3, 14 11, 15 2, 16 7 | iguales; 1A10, 0 (retirada) |
| Archivos tocados | 23 (11 M, 2 D, 10 nuevos) | 23. `git status` muestra, además, los 5 documentos del orquestador, `docs/ESTADO.md`, la carpeta del encargo y `docs/trabajo/DEPLOY-investigacion-vps.md`, del humano y ajeno al encargo. Nada más |
| `*.ataque` | ninguna tocada | 312, idénticas a la lista V-01 (`e54ab39b…49de`) |
| `package-lock.json` | 1 línea | 1 inserción: `"fast-xml-parser": "^5.11.2"` |

### Contraste con el código
- **Pruebas requeridas.** VIVO-1A01 a 1A09 y 1A11 a 1A16 tienen cada una su caso con el título exacto del resumen, sacado de `vitest list`; 1A10 está retirada (N-32). Las condiciones de §E1.7 y §E2.5 están en los casos: vacías como ausentes; centinelas de host, consulta y secreto; enlace de moderador; redirecciones; F-01.
- **F-01, `borrar`:**
  - con `NODE_ENV=production` se niega **antes** de cualquier llamada;
  - lee la grabación con `getRecordings`, exige el `recordID` exacto (M14 lo vigila) y que la reunión empiece con `campus-prueba-`;
  - si no, imprime «borrada: no (no es una grabación de prueba)» y sale sin borrar.

  Las tres condiciones están en `comprobar-bbb.ts:190-208`, vigiladas por M10 a M12 y M14.
- **N-03 / VIVO-1A14.** Ninguna salida lleva el secreto ni `checksum=`. `grabaciones` y `video` imprimen solo `pathname`, si es el mismo host y el tipo filtrado a «tipo/subtipo». Solo `crear` imprime el enlace (`comprobar-bbb.ts:102-110`). La causa de un fallo se imprime como `detalle:` y solo dice la llamada y un `messageKey` filtrado.
- **N-13 / N-22.** El puerto (`core/envivo/proveedor.ts`) tiene solo `abrirSala → { createTime }`, `enlaceDeEntrada({…, createTime})` y `estadoDeLaSala → { abierta, participantes, moderadores, createTime | null }`. No importa nada.
- **N-15.** `test/setup.ts` borra `BBB_URL` y `BBB_SECRET` después de la guarda de la base y antes de poner las variables de prueba. VIVO-1A15 lo comprueba volviendo a importar el módulo, y M13 lo vigila.
- **Capas.**
  - `fast-xml-parser` se importa solo en `adapters/live/bbb.ts`, y ESLint lo prohíbe fuera de `adapters/`.
  - Ningún archivo nuevo lee `process.env`. El script lee la configuración con `cargarEnv()` de `config/env.ts` y `opcionesDeEnVivo()` de `config/envivo.ts`. `tsx --env-file-if-exists=.env` carga `backend/.env` al ejecutar, como `seed:admin`. Sin `console.` fuera del script, que ESLint permite en `src/scripts/`.
- **VIVO-1A13.** Lee `infra/docker-compose.yml`, `infra/.env.example` y `eslint.config.mjs` por ruta explícita. Recorre solo `backend/src` y `frontend/src`, descarta nombres que empiezan con `.env` y el cliente generado, y comprueba `infra/livekit` con `existsSync` por ruta, sin listar `infra/`. Cumple §E1.4.
- **`infra/`.** Solo cambian los tres archivos: el servicio `livekit` (16 líneas), el bloque `LIVEKIT_*` (9) y `livekit.dev.yaml` borrado. Nada más de `infra/` cambia.
- **`backend/.env.example`** es el bloque literal del plan. En `env.ts`, juntas o ninguna, `https` en production, vacías como ausentes y sin `default` en el esquema, así que el caso «acepta el mínimo» de `env.test.ts` no cambió.
- **`package-lock.json`.** Una sola línea en las dependencias del workspace `backend`. `fast-xml-parser` 5.11.2 era la misma versión que ya traía `minio`.
- **Mutaciones.** 15, todas en archivos de "Se toca". M15 queda redundante, y lo acepto: el mismo filtro de ids vive en `exigirIds` de `bbb.ts` y lanza antes de cualquier `fetch`; lo vigilan M7 y VIVO-1A09.

### Hallazgos
No hay hallazgos que devuelvan el resumen. Dejo un detalle para el programador dentro de 01a, que puede hacerlo en la ronda del tester:
- **M-01 (detalle).** El bloque de código del `README.md` lista `<version|firma|crear|grabaciones|video>`, pero el texto de abajo ya explica `borrar`. Remedio: `<version|firma|crear|grabaciones|video|borrar>` en ese bloque. El `README.md` es de "Se toca", así que no hace falta autorización.

### Arbitraje de las decisiones que el plan no fijaba (§6 del resumen)
- **D-1, VIVO-1A09 sobre `crearComprobacionesBbb().listarGrabaciones`:** aceptada. Es lo único que se puede probar en 01a sin poner `grabacionesPublicadas` en el puerto (N-13). **Nota para la enmienda de arranque de 01d:** `grabacionesPublicadas` reutiliza la misma lectura del XML, y VIVO-1A09 se queda donde está o se mueve al método del puerto; lo decide esa enmienda.
- **D-2, el doble sin grabaciones configurables:** aceptada; llegan con el puerto en 01d. Va en la misma nota para 01d.
- **D-3, `maxParticipants = cupo + 3` en el adaptador:** aceptada, **con una nota obligatoria al plan antes de arrancar 01b.**
  - El puerto recibe `cupo`, que es el concepto de negocio de DH-04 (alumnos e invitados). Cada proveedor traduce el cupo a su propio mecanismo: en BigBlueButton, `maxParticipants` cuenta también a los moderadores, de ahí el `+ 3`.
  - Esa traducción es del adaptador y debe existir **una sola vez**. Por lo tanto, `core/envivo/entrada.ts` **no** define `maxParticipantes(cupo)`.
  - Las líneas del plan que cambian:
    - §"Cambios por capa", `core/envivo/entrada.ts` (línea 870): sale «`maxParticipantes(cupo) = cupo + 3`».
    - VIVO-1B11 (línea 1174): «el doble recibe `abrirSala` con el `meetingId` de la fila y `cupo` 50 (el `+ 3` es del adaptador: VIVO-1A05)», en lugar de «`maxParticipantes` 53».
  - La nota la registra el orquestador en `aprobacion.md` como arbitraje del manager. Si el arquitecto prefiere una enmienda de dos líneas, la verifico.
  - Corregirlo ahora en 01a no hace falta, porque el puerto ya es el correcto.
- **D-4, `redirect: "error"` en las llamadas a la API:** aceptada y recomendada. Si se siguiera una redirección, la consulta firmada se reenviaría a otro host. Si el proveedor redirige la raíz (por ejemplo, de `http` a `https`), la comprobación 1 lo mostrará y el humano corrige su `BBB_URL`. No hace falta enmienda.
- **D-5, endurecimientos:**
  - límites de entidades: aceptados (el caso de miles de `&amp;` lo justifica);
  - `createTime` solo de 1 a 20 dígitos: aceptado, porque viaja en el enlace de entrada;
  - codificar también `!'()*`: aceptado. Se firma exactamente lo que se envía. La prueba real es el `crear` del humano, con «Campus Digital: sala de prueba» (dos puntos y espacios).
- **D-6, la causa del 503 limitada a la llamada y un `messageKey` filtrado, y `checksum=` en su propia prueba:** aceptadas. `checksumError` es un `messageKey` legítimo, y las pruebas del tester buscan lo que quieran.
- **D-7, la ubicación de VIVO-1A11, 1A12 y 1A15:** aceptada. "Se toca" no trae archivos propios para ellos.
- **D-8, `borrar` en "Comandos":** ver abajo, punto (b).
- **D-9:** sin observaciones.

### Los documentos de transición del orquestador
- **Cotejo.** Las copias de `docs-antes-01a/` son idénticas a `21de3c3` (`cmp` contra `git show`). Faltaba la de `tester.md`, así que la verifiqué contra `21de3c3`. `git diff -U0 21de3c3` da 17 hunks: `AGENTS.md` 4, `CLAUDE.md` 3, ESSENTIALS 2, ARCHITECTURE 7 y `tester.md` 1. Los SHA-256 de los cinco archivos coinciden con `aprobacion.md`; el de `AGENTS.md` es `0c799f20…0b4b`.
- **Lo que hace cada hunk.** Cada uno quita solo la frase de LiveKit o cambia `livekit-server-sdk` por `fast-xml-parser`. La excepción es la línea nueva de "Comandos" de `AGENTS.md`, que es la literal de §E1.10. No hay redacción nueva.
- **Lo que queda de LiveKit en esos documentos es historia:** la regla 11, ESSENTIALS "Proveedores" y "Previsto", D-10 y D-33. Lo de ARCHITECTURE §14 se corrige al cierre.
- **(a) Los tres hunks de `ARCHITECTURE.md` que el plan no nombra uno por uno** (la línea de `infra/.env` en "Entornos" y las dos del árbol de §5): **se aceptan.** Caen dentro de "§4 … §5 … sin LiveKit" del plan, solo quitan lo que dejó de ser cierto con este commit (el bloque `LIVEKIT_*`, `liveService` e `infra/livekit/`) y no agregan nada.
- **(b) `borrar` en la línea de "Comandos": recomiendo sumarlo**, porque es un subcomando que llama al proveedor y borra. Texto exacto propuesto para el humano, que reemplaza la línea actual:
  > `npm run envivo:comprobar -- <version|firma|crear|grabaciones|video|borrar>   # comprobaciones con la cuenta de BigBlueButton (llama al proveedor con BBB_URL y BBB_SECRET de backend/.env; `crear` lo corre solo el humano e imprime un enlace de moderador para su navegador; `borrar <recordID>` borra del proveedor solo una grabación de una sala de prueba y se niega con NODE_ENV=production; nunca corre en las pruebas)`
- **El `README.md` del programador contra §E1.10:** cumple.
  - La frase del contenedor huérfano es la literal.
  - La línea del comando está en un bloque `powershell`, con su explicación.
  - Dice dónde van `BBB_URL` y `BBB_SECRET` sin escribirlos en ningún archivo versionado.
  - Las secciones de LiveKit salieron completas (la tabla, `logs` y `curl`).
  - Solo le falta `borrar` en el bloque (M-01).

### El incidente del programador (`grep -r` sobre `frontend/src`)
- Va contra §E1.4, pero no tuvo efecto: limitado a `--include=*.ts --include=*.tsx`, no puede mostrar un `.env`. `frontend/src` no tiene archivos `.env*`; el `.env` del frontend vive en `frontend/`, fuera de esa carpeta.
- El programador lo declaró por su cuenta y después usó solo la búsqueda con la exclusión.
- Basta con informarlo al humano. No pide rotar nada ni otra acción.
- Recomiendo que la regla de §E1.4 quede, al cerrar ENVIVO, en la definición del programador (`.claude/agents/programador.md`) o en `AGENTS.md`, como propuesta para el humano. Dos agentes distintos (el arquitecto y el programador) la rozaron en el mismo encargo.
- El otro incidente (terminó dos procesos de `bash` que él mismo había arrancado) cumple la regla de no terminar procesos ajenos.

## Revisión final — ENVIVO-01a (2026-11-17)

Veredicto: **APROBADO.** No hay nada que bloquee el commit de 01a. Quedan notas para la enmienda corta de 01b y para la de arranque de 01d (abajo, "Para el arquitecto"), filas nuevas de `ESTADO.md` §3 y una propuesta para el humano al cierre de ENVIVO.

Verificación propia: las dos suites completas, una después de la otra (primero el backend, después el frontend). Docker encendido y red de casa, con la autorización del humano de hoy, transmitida por el orquestador; nadie más corría suites. No corrí nada contra el proveedor y ninguna búsqueda tocó un `.env`.

Archivos de trabajo:
- `reporte-tester.md`: 708 líneas, `9cba1383…491f`.
- `resumen-programador.md`: 769 líneas, `1a579558…ae51`.
- `aprobacion.md`: `c0fddba6…7353`.
- `plan.md`: `0e4b55d0…fe968`, sin cambio.

### 1. Suites completas (N-17)
| Qué | Comando (carpeta) | Salida | Última línea |
|---|---|---|---|
| test backend | `npm run test` (`backend/`) | 0 | `Test Files  314 passed (314)` · `Tests  3756 passed (3756)` · `Duration  210.81s` |
| lint backend | `npm run lint` (`backend/`) | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| build backend | `npm run build` (`backend/`) | 0 | `> tsc -p tsconfig.json` |
| lint frontend | `npm run lint` (`frontend/`) | 0 | `> tsc -b` |
| build frontend | `npm run build` (`frontend/`) | 0 | `✓ built in 1.27s` |
| test frontend | `npm run test` (`frontend/`) | 0 | `Test Files  382 passed (382)` · `Tests  9008 passed (9008)` · `Duration  508.94s` |

**La diferencia con el cierre de FORO-01** (backend 299 / 3223; frontend 382 / 9008):
- **Backend: +15 archivos y +533 casos.**
  - Los 15 archivos son las 4 pruebas nuevas del programador (`config/envivo.test.ts`, `adapters/live/bbb.test.ts`, `scripts/comprobar-bbb.test.ts` y `test/envivo-sin-livekit.test.ts`) y las 11 `*.ataque` del tester.
  - El desglose sale de `npx vitest list` de esos 15 archivos más `env.test.ts`, que da 555 casos. De ellos, 22 son los de siempre de `env.test.ts`; quedan 533 nuevos:
    - 179 del programador: `env.test` +17, `envivo.test` 3, `bbb.test` 58, `comprobar-bbb.test` 95 y `envivo-sin-livekit` 6;
    - 354 del tester (`grep -ac "ataque"`).
  - 3223 + 533 = 3756.
- **Frontend: sin cambio.** 01a borró `services/liveService.ts`, que no era una prueba ni la importaba ninguna, y no agregó pruebas al frontend.

**PA-07 sobre la salida completa del backend:**
- Conteo: `40P01` 0 · `deadlock detected` 0 · `could not serialize` 0 · `too many clients` 0 · `"Error no controlado"` 10 · `"code":"P2028"` 5.
- **Control positivo:** están los tres `P2028` deterministas de `servicio-ocupado`, atribuidos por app (pid y `requestId`):
  - `POST /api/auth/cambiar-contrasena` (`tx.sesion.findFirst`);
  - `POST /api/auth/refrescar` (`tx.sesion.updateMany`);
  - `POST /api/clases/:claseId/publicaciones/:publicacionId/comentarios` (`$queryRawUnsafe` de pg-boss en la transacción).
- Los otros dos son los permitidos de `cuentas-r3`: `POST /api/auth/login` (`tx.sesion.create`) y `POST /api/auth/restablecer` (`tx.tokenCuenta.updateMany`). Ningún `P2028` queda fuera de la lista.
- **Los 10 «Error no controlado»** son exactamente el inventario del cierre de FORO-01:
  - `POST /api/auth/login` ×6 (5 «fallo simulado de la base en la búsqueda» y 1 «al crear la sesión»);
  - `POST …/archivos` y `POST …/archivos/:archivoId/descarga` (`ZodError` de la URL);
  - `GET …/publicaciones` (`ZodError`);
  - `GET /api/prueba/error-comun` («boom»).
- **PA-07 limpia.**

### 2. Las cifras del programador y del tester contra mi corrida
- La última cifra del programador (27 / 616) y la del tester con su archivo de la r4 (28 / 654) son corridas de la selección de módulos. Las dos están dentro de la suite completa, en verde.
- Sus conteos por archivo cuadran con `vitest list`: `comprobar-bbb.test.ts` tiene 95 casos (el programador declaró 95), y las 11 `*.ataque` suman 354 (155 + 111 + 50 + 38 en el reporte del tester).

### 3. Las correcciones del programador, contra el código
- **T-01 / T-05** (`adapters/live/bbb.ts` y `scripts/comprobar-bbb.ts`):
  - A la causa solo pasan un motivo fijo (`MotivoDeFallo`) y un `messageKey` de `CLAVES_CONOCIDAS` (13 claves de la API), y además pasan por `repiteUnDatoSensible` contra el secreto, el host y las últimas 32 firmas. Un `returncode` que no es `SUCCESS` ni `FAILED` da «returncode no reconocido».
  - En el script, cada texto del proveedor va por lista cerrada (`returncode`, claves, `state`, tipo de formato, `Content-Type`) o por forma exacta (versión numérica, `recordID` `<sha1>-<13 dígitos>`, `meetingID` de `crear`, ruta por segmentos), más la barrera.
  - **Sigue cumpliendo §D-6:** la causa dice la llamada, un motivo nuestro y una clave conocida.
  - **Sirve para §D-1:** ATQ-VIVO-93 fija la salida de `grabaciones`, `video`, `version` y `borrar` con una respuesta como la de BigBlueButton 2.7. Los dos bordes (versión de preestreno y `Content-Type` fuera de lista) quedan con su regla en O-17.
- **T-02:** en `estadoDeLaSala`, `running` distinto de `true`/`false`, `participantCount` o `moderatorCount` ausentes, ilegibles o repetidos, un `createTime` ilegible, o una sala abierta sin `createTime` dan 503 «respuesta no reconocida». `notFound` solo cierra la sala con `FAILED` (`bbb.ts:325-347`).
- **T-03:** `config/env.ts` rechaza en `BBB_URL` blancos, `?`, `#`, `@` y credenciales, con un mensaje fijo, y `BBB_SECRET` con blancos al borde. El cupo y el tamaño admiten solo dígitos. `baseDeLaApi` arma la base con `origin` y la ruta analizada (`bbb.ts:137-142`).
- **T-04 / T-06 / T-07:**
  - solo se siguen 301, 302, 303, 307 y 308 con una `Location` no vacía;
  - `mismoRecurso` compara esquema, `host`, la ruta normalizada solo en lo que RFC 3986 §6.2.2 declara equivalente y la consulta cruda; ya no quita la barra final;
  - el mismo recurso da «sin destino que seguir» con salida 1, y otro recurso se sigue hasta 2 saltos.
  La tabla de estados vecinos de la corrección 3 coincide con el código.
- **O-02:** `test/setup.ts` borra las cinco variables (`BBB_URL`, `BBB_SECRET`, `BBB_CHECKSUM`, `ENVIVO_CUPO_POR_SALA` y `GRABACION_TAMANO_MAXIMO_MB`) antes de `Object.assign(process.env, variablesDeEntorno(entorno))`, y nada más.
- **Hermanos y estados vecinos.** Contrasté sus tablas con el código:
  - T-01/T-05, campo por campo y variante por variante del dato sensible;
  - T-02, campo por campo;
  - T-03, forma por forma;
  - T-04/T-06/T-07, código por salto.

  Cada fila dice lo que hace el código. Las de la tabla de T-06 que hablaban de la barra final y de «?» quedaron corregidas por la tabla de la corrección 3, que es la vigente.

**Mis mutaciones, una por remedio.** Todas en archivos de "Se toca", con copia previa en el scratchpad, un ancla que aparece una sola vez y restauración desde la copia. `filecmp` byte a byte dio «idéntico» en las cinco; nunca usé `git checkout`, `restore` ni `stash`. Guion: `scratchpad/mut-manager/mutar.py`.

| Id | Remedio | Ancla → cambio | Qué cayó |
|---|---|---|---|
| MM1 | T-01/T-05 (la barrera) | `bbb.ts`: `const dato = sensible.toLowerCase()` → `const dato = sensible` | «VIVO-1A08 (T-05): una clave conocida que es un trozo del secreto no pasa a la causa…» y «VIVO-1A14 (T-05): un valor de 6 o 7 caracteres que es un trozo del secreto no se imprime» (2 de 400) |
| MM2 | T-02 | `bbb.ts`: `moderadores === null \|\|` → `false \|\|` | «VIVO-1A07 (T-02): SUCCESS sin moderatorCount ⇒ 503» y «…con moderatorCount que no es un número ⇒ 503» (2 de 170) |
| MM3 | T-03 | `config/env.ts`: `/[\s?#@]/u` → `/[\s?#]/u` | ATQ-VIVO-60 «BBB_URL con usuario vacío y @ se rechaza sin el valor», en development y en production (2 de 176). El filtro de `username` no basta para el usuario vacío: el `@` del patrón no es redundante |
| MM4 | T-06/T-07 (`mismoRecurso`) | `scripts/comprobar-bbb.ts`: `NO_RESERVADO` sin `~` | ATQ-VIVO-91 (`%7E` por `~`), ATQ-VIVO-100 (`%7e`) y «VIVO-1A14 (T-07): …%7E contra ~ es el mismo recurso» (3 de 230) |
| MM5 | O-02 | `test/setup.ts`: quitar la línea `"ENVIVO_CUPO_POR_SALA",` | ATQ-VIVO-70 y «VIVO-1A15 (O-02): BBB_CHECKSUM, ENVIVO_CUPO_POR_SALA y GRABACION_TAMANO_MAXIMO_MB heredadas…» (2 de 19) |

Un incidente de proceso, sin efecto en el código: mi primera tanda de mutaciones corrió `vitest` desde Python con la unidad en minúscula (`c:/…`). Así, Vitest cargó dos copias de sí mismo y cada archivo falló al cargarse («Cannot read properties of undefined»), con mutación o sin ella. Esa tanda no vale como prueba de nada. Los cinco archivos quedaron restaurados idénticos en las dos tandas, y la segunda (con `C:/…`) es la de la tabla.

**Las desviaciones que declara el programador:**
- **Casos escritos después del código:** 4 en la corrección 1 y 4 en la corrección 2. Se aceptan: los agregó porque una mutación suya no tumbaba nada, y desde entonces la guarda está vigilada (R3b, R15b, Q2, Q6, Q21). Es la regla de `AGENTS.md` aplicada, no una violación. En la corrección 3 escribió los 34 antes del código.
- **El archivo temporal en `src/scripts/` y la copia en `/tmp`:** se aceptan con nota. El archivo se creó y se borró en la misma ronda, `git status` no lo muestra, y la copia en `/tmp` se restauró con `cmp` idéntico. La regla es usar el scratchpad, y lo declaró.
- **Las 5 aserciones suyas ajustadas en la corrección 2 y los 4 casos suyos retirados en la 3:** se aceptan.
  - Eran pruebas propias (no del tester) que fijaban la salida vieja o la equivalencia equivocada de T-06.
  - Las variantes retiradas las cubren ahora casos con la conducta correcta.
  - Ninguna `*.ataque` cambió (V-01).

### 4. "Se toca", "No se toca" y V-01
- **`git status`:** los 23 archivos del programador; las 11 `*.ataque` del tester (3 en `adapters/live/`, 2 en `config/`, 4 en `scripts/` y 2 en `test/`); los 5 documentos de transición; `docs/ESTADO.md`; la carpeta del encargo; y `docs/trabajo/DEPLOY-investigacion-vps.md`, del humano, que **queda fuera del commit**. Nada más.
- **`infra/`:** `git diff 21de3c3 --stat` da solo los tres archivos. La única otra ruta de "No se toca" con diferencias es `frontend/src/services/liveService.ts`, que se borra a propósito. `app.ts`, `server.ts`, `worker.ts`, `middleware/`, `adapters/auth`, `adapters/db`, `prisma/` y `shared/` no tienen diferencias.
- **`AGENTS.md`:** `78da2a32…f03a`, igual al hash de referencia. Contra su copia previa cambia una sola línea, la de "Comandos" con `borrar`, literal de mi texto autorizado.
- **Los otros cuatro documentos de transición:** sin cambio desde mi verificación (`206a1d77…`, `13e9b26d…`, `afa5ac89…` y `d15535f1…`).
- **V-01:** 323 `*.ataque`. La lista es idéntica a `v01-envivo-01a-r4.txt` (`36d8e242…c502`), y las 312 de partida (`e54ab39b…49de`) están todas, sin cambio.

**Lo que no pude verificar:**
- La conducta real del proveedor (`running`, versión, redirecciones, tipos): la mostrarán las comprobaciones 1 a 3, después del commit.
- La regla de §E1.4 en las sesiones de los otros agentes: solo tengo lo que ellos declaran.

### Arbitraje de las observaciones del tester (O-01 a O-21)
| Obs. | Qué es | Arbitraje |
|---|---|---|
| O-01 | El doble marca la sala abierta en cuanto se crea. En BigBlueButton, `running` es `true` solo cuando ya entró alguien | **Nota para la enmienda de 01b.** El plan decide qué es «abierta» para el alumno. Mi recomendación: el alumno entra si el moderador ya abrió la sesión (`abierta_en` puesto) y `getMeetingInfo` no es `notFound`, sin exigir `running=true`; así no hay un `409` falso entre el `create` del maestro y el momento en que entra. El doble suma un modo «creada, sin nadie dentro» para probarlo. La comprobación 2 (el humano entra a la sala de prueba) confirma la conducta real; el programador anota en `comprobaciones.md` el `running` antes y después de que entre el humano, sin URL |
| O-02 | `test/setup.ts` borraba solo la cuenta | **Cerrada** (borra las cinco variables; VIVO-1A15 y ATQ-VIVO-70) |
| O-03 | `z.coerce` aceptaba `0x10`, `1e2`, blancos | **Cerrada** en las dos variables de 01a. Lo mismo en `PORT` e `INVITACIONES_LIMITE_DIARIO` (anterior a ENVIVO) → **fila nueva de `ESTADO.md` §3**, destino: el retiro de compatibilidad e higiene de pruebas |
| O-04 | Blancos al borde del secreto | **Cerrada** |
| O-05 | `URIError` al firmar | **Cerrada** (503 «parámetro no codificable») |
| O-06 | `respuesta.text()` sin límite de tamaño; el cuerpo de un 4xx o 5xx no se cancela | **Nota para la enmienda de arranque de 01d**, que toca el adaptador. El remedio es un tope de tamaño del cuerpo (por ejemplo, 1 MiB) con 503 al pasarlo, y `body.cancel()` en los no-OK. Hoy el riesgo está acotado por los 5 s de la señal y por un proveedor aprobado |
| O-07 | La regla `paths` de ESLint no cubre subrutas (`fast-xml-parser/…`) | **Aceptada como está en 01a** (patrón anterior, común a todas las librerías; ATQ-VIVO-30 lo cubre con un grep) → **fila nueva de `ESTADO.md` §3**, destino: el retiro de compatibilidad e higiene de pruebas (sumar `patterns` con `<librería>/*`) |
| O-08 | `video` acepta `http` del mismo host también con `produccion` | **Aceptada como está.** El script es de desarrollo y solo lee con un `Range` de 1 KiB. La copia real de 01d ya exige `https` en production (§D-6 y §E1.8) |
| O-09 | `pathname` impreso tal cual | **Cerrada** (forma por segmentos, T-05) |
| O-10 | `running=true` sin `createTime` | **Cerrada** en el adaptador (503). **Nota para 01b:** el handler nunca recibe `abierta: true` con `createTime: null` |
| O-11 | M-01 | **Cerrada** |
| O-12 | El lector recorta los blancos de los valores | **Aceptada** |
| O-13 | `moderadores` mayor que `participantes` | **Nota para la enmienda de 01b:** `decidirEntradaDeAsistente` usa `max(0, participantes − moderadores)` o responde 503 ante el absurdo. Lo decide el arquitecto, con su caso en VIVO-1B05 |
| O-14 | `createTime` igual a `0` se acepta | **Nota para la enmienda de arranque de 01d** (`bbb.ts` vuelve a "Se toca" en 01d): `createTimeDe` exige un valor mayor que 0. BigBlueButton nunca da 0; 01b no lo necesita |
| O-15 | Un `@` en la ruta de `BBB_URL` se rechaza | **Aceptada como está.** Ningún proveedor conocido lo usa, falla cerrado al arrancar con un mensaje claro, y permitirlo abre la puerta a confundir credenciales. Si un proveedor lo necesitara, es un cambio de una línea con su caso |
| O-16 | Falso positivo de la barrera si el host contiene una palabra de la ruta | **Aceptada** (solo se pierde forma en la salida; sin fuga). Si pasa en la comprobación 2 o 3, el programador lo anota y no es PARADA |
| O-17 | Una `bbbVersion` de preestreno o con `v` sale «(sin dato legible)» | **Aceptada, con una regla para la comprobación 1:** si `version` imprime «(sin dato legible)», no es PARADA automática. El programador lo anota y el humano lee la versión en el panel del proveedor; el criterio (≥ 2.6) se decide con ese dato. **Lo mismo para el `Content-Type` de la comprobación 3:** si sale «(sin dato legible)» con estado `206`/`200` y tamaño, se anota «tipo no reconocido» y lo decide la enmienda de arranque de 01d (sumar el tipo a la lista o pedirlo al proveedor). `video/mp4` sí está en la lista |
| O-18 | La barrera no reconoce el secreto transformado (invertido, base64, otro algoritmo) | **Aceptada fuera de amenaza.** §D-6 protege de repetir lo que enviamos; un proveedor que transforma nuestro secreto ya lo tiene. Además, a la causa solo pasan claves de la lista cerrada, así que la barrera es la segunda defensa |
| O-19 | `firmasEnviadas` guarda en memoria las últimas 32 firmas, también las de `join` | **Aceptada.** No sale a ningún lado. Nota para 01b: como a la causa solo pasan claves de la lista (Q3, redundancia declarada), el arquitecto puede pedir quitar `firmasEnviadas` del adaptador de la API en la enmienda de 01d (la usa el script); no es obligatorio |
| O-20 | La normalización de `%XX` no se aplica a la consulta | **Aceptada** (a lo más, una petición de más) |
| O-21 | Un host con punto final se informa como «a otro host» | **Aceptada** (falla cerrado) |

**La regla de §E1.4 (archivos de entorno) al cierre de ENVIVO.** La mantengo como propuesta para el humano, con destino el cierre de ENVIVO: sumarla a "Reglas del equipo" de `AGENTS.md`, porque aplica a todos los agentes y ya la rozaron dos, el arquitecto y el programador. Texto propuesto, para el cierre (no ahora):
> «**Archivos de entorno.** Ningún agente lee, busca ni lista `**/.env` ni `**/.env.*` (salvo un `.env.example`, por su ruta explícita). Toda búsqueda lleva la exclusión `--glob '!**/.env' --glob '!**/.env.*'` y nunca usa `--hidden`, `--no-ignore`, `-u`, `-uu`, `grep -r` ni `find … -exec`. Ninguna prueba ni script recorre `infra/` ni la raíz con `readdir`. Si una salida muestra una línea de un `.env`, el agente no la copia, se detiene y lo reporta. Motivo: ENVIVO-01 (el incidente del plan y el `grep -r` de 01a). Decisión del humano (<fecha>).»

### Para el cierre: textos listos para copiar

#### (a) `docs/ESTADO.md`

**§3, filas que se cierran con 01a.** En cada una se reemplaza solo la celda de "Destino" por el texto de abajo. La primera y la tercera columna no cambian.

1. Fila que empieza con «| DOCS-05: retirar lo que queda de LiveKit en el repositorio:». Destino nuevo:
> **Hecho en ENVIVO-01a (2026-11-17):** sin el servicio `livekit` de `infra/docker-compose.yml`, sin `infra/livekit/` y sin el bloque `LIVEKIT_*` de `infra/.env.example`; `fast-xml-parser` en lugar de `livekit-server-sdk` en `eslint.config.mjs`, la regla 1 de `AGENTS.md`, ESSENTIALS "Capas", `ARCHITECTURE.md` §5, `.claude/agents/tester.md:84` y `backend/src/adapters/README.md`; `frontend/src/services/liveService.ts` borrado; guía de `README.md` y frases de transición de los documentos, sin LiveKit

2. Fila que empieza con «| DOCS-05: `BBB_URL` y `BBB_SECRET` (nombres previstos)». Destino nuevo:
> **Hecho en ENVIVO-01a (2026-11-17):** `BBB_URL`, `BBB_SECRET` (juntas o ninguna; opcionales en todos los entornos, DH-18 a), `BBB_CHECKSUM`, `ENVIVO_CUPO_POR_SALA` y `GRABACION_TAMANO_MAXIMO_MB` en `config/env.ts` y `backend/.env.example`; `backend/test/setup.ts` las borra antes de las pruebas, que usan un doble o un `fetch` falso

**§3, filas nuevas** (al final de la tabla; formato «| Pendiente | Destino | Dónde está anotado |»):
> | ENVIVO-01a (O-03 del tester): `PORT` e `INVITACIONES_LIMITE_DIARIO` aceptan `0x10`, `1e2` y blancos al borde por `z.coerce` (anterior a ENVIVO; las variables de 01a ya solo aceptan dígitos) | El retiro de compatibilidad e higiene de pruebas, antes de DEPLOY | `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Revisión final — ENVIVO-01a", O-03 |
> | ENVIVO-01a (O-07 del tester): la regla `paths` de `no-restricted-imports` de `eslint.config.mjs` no cubre las subrutas de una librería de infraestructura (`fast-xml-parser/…`, `minio/…`); hoy lo cubre un grep de prueba | El retiro de compatibilidad e higiene de pruebas, antes de DEPLOY | ídem, O-07 |
> | ENVIVO-01a: la regla de los archivos de entorno (§E1.4 del plan de ENVIVO-01: ningún agente lee, busca ni lista `.env*`; búsquedas con exclusión; nunca `grep -r`), como regla de `AGENTS.md` para todos los agentes; la rozaron el arquitecto y el programador en este encargo | El cierre de ENVIVO (propuesta del manager, decisión del humano) | ídem, "La regla de §E1.4" |
> | ENVIVO-01a: en `docs/trabajo/ENVIVO-01-clases-en-vivo/`, las notas para el plan de 01b (D-3, O-01, O-10, O-13) y para la enmienda de arranque de 01d (D-1, D-2, O-06, O-14, O-19) | La enmienda corta de 01b y la enmienda de arranque de 01d | ídem, "Para el arquitecto" |

**§5, la nota del servicio `livekit`.** En la viñeta que empieza con «- Infra (`infra/docker-compose.yml`, proyecto `campus-dev`), verificado el 2026-09-24:», reemplazar la frase «El servicio sigue en `infra/docker-compose.yml` y `docker compose up -d` lo levanta hasta que ENVIVO lo retire (§3); no estorba.» por:
> El servicio se retiró en ENVIVO-01a (2026-11-17): ya no está en `infra/docker-compose.yml` ni en `infra/.env.example`, y `infra/livekit/` no existe. Si el contenedor `livekit` seguía levantado, quedó huérfano: el humano lo retira con `docker compose up -d --remove-orphans` desde `infra/` (no borra volúmenes; `README.md`). El bloque `LIVEKIT_*` del `infra/.env` local queda sin efecto.

#### (b) Mensaje de commit propuesto
```
feat(envivo): ENVIVO-01a, retiro de LiveKit, configuración BBB_* y adaptador de BigBlueButton

Retira el servicio livekit de infra/, infra/livekit/ y services/liveService.ts. Agrega BBB_URL,
BBB_SECRET y las opcionales de clases en vivo (config/env.ts, config/envivo.ts y .env.example),
el puerto ProveedorDeAula (abrirSala, enlaceDeEntrada y estadoDeLaSala, con createTime), el
adaptador adapters/live con fast-xml-parser (DH-15 a), el doble en memoria y el script
envivo:comprobar (version, firma, crear, grabaciones, video y borrar, solo de salas de prueba).
test/setup.ts borra BBB_* antes de las pruebas. Documentos de transición sin LiveKit (AGENTS,
CLAUDE, ESSENTIALS, ARCHITECTURE y tester.md). Cuatro rondas del tester: T-01 a T-07 cerrados.
```

#### (c) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01a, cerrada (manager: APROBADO).**
> 1. LiveKit salió del repositorio: el servicio de `infra/`, su configuración y `liveService.ts`. Si tu contenedor `livekit` sigue levantado, retíralo con `docker compose up -d --remove-orphans` desde `infra/` (no borra datos).
> 2. Llegaron la configuración de BigBlueButton (`BBB_URL` y `BBB_SECRET` solo en tu `backend/.env`), el adaptador que firma las llamadas y lee las respuestas, el doble para las pruebas y el script `npm run envivo:comprobar`.
> 3. Ninguna prueba llama al proveedor: las pruebas borran la cuenta antes de correr.
> 4. El tester hizo cuatro rondas (la cuarta la autorizaste tú) y se cerraron siete hallazgos. Los más importantes: ningún texto del proveedor llega a los logs ni a la salida del script (podría repetir la firma o el secreto), y el script ya no daría una PARADA falsa ante una redirección legítima del video.
> 5. Suites completas en verde: backend 314 archivos y 3756 casos; frontend 382 y 9008. `lint` y `build` de los dos, en verde.
> 6. Siguiente paso, ya con el commit: el programador corre la comprobación 1 (versión y firma) contra la cuenta de prueba, antes de 01b. Si la versión sale «(sin dato legible)», la lees tú en el panel del proveedor.
> 7. Antes de 01b, el arquitecto escribe una enmienda corta (dónde vive el «+ 3» del cupo y cuándo cuenta una sala como abierta), que reviso yo.
> 8. Para el cierre de ENVIVO te propondré llevar la regla de no leer archivos `.env` a `AGENTS.md`, para todos los agentes.

#### (d) Para el arquitecto: la enmienda corta de 01b (y lo que va a la de arranque de 01d)
**Enmienda corta de 01b (antes de arrancar 01b; la verifica el manager):**
1. **D-3:**
   - §"Cambios por capa", `core/envivo/entrada.ts` (línea 870): quitar «`maxParticipantes(cupo) = cupo + 3`». El `+ 3` es la traducción del adaptador de BigBlueButton (`MODERADORES_POR_ENCIMA_DEL_CUPO` en `adapters/live/bbb.ts`) y existe una sola vez.
   - VIVO-1B11 (línea 1174) queda así: «el doble recibe `abrirSala` con el `meetingId` de la fila y `cupo` 50 (el `+ 3` es del adaptador: VIVO-1A05)».
2. **O-01, qué es «abierta» para el alumno.** En BigBlueButton, `running` es `true` solo cuando ya entró alguien. Decidir y escribir la regla de `decidirEntradaDeAsistente`. Mi recomendación: el alumno entra si la sesión tiene `abierta_en` y `getMeetingInfo` no responde `notFound`, sin exigir `running`. Con su caso en VIVO-1B05 y VIVO-1B12, y el doble con un modo «creada, sin nadie dentro». Si el arquitecto prefiere exigir `running`, debe decir qué ve el alumno mientras tanto (el `409 CLASE_EN_VIVO_NO_INICIADA`, con su frase de recuperación).
3. **O-13:** `decidirEntradaDeAsistente` con `moderadores > participantes`: usar `max(0, participantes − moderadores)` o responder 503. Con su caso.
4. **O-10:** anotar que el adaptador nunca entrega `abierta: true` con `createTime: null` (503). El handler no necesita tratarlo.
5. **El puerto de 01a ya trae `createTime`:** el moderador lo toma de `abrirSala` y el asistente, de `estadoDeLaSala`. VIVO-1B11 y VIVO-1B12 afirman que la entrada lleva el `createTime` de la sala.

**Notas para la enmienda de arranque de 01d:** D-1 (VIVO-1A09 se queda sobre la función interna o se mueve a `grabacionesPublicadas`, que reutiliza la misma lectura del XML), D-2 (el doble suma grabaciones configurables), O-06 (tope de tamaño del cuerpo y `body.cancel()` en los no-OK), O-14 (`createTime` > 0), O-19 (quitar `firmasEnviadas` del adaptador de la API si no hace falta), y las reglas de O-17 para leer la comprobación 3 (`Content-Type` no reconocido).

## Verificación de la Enmienda 3 — ENVIVO-01 (2026-11-18)

Veredicto: **CAMBIOS REQUERIDOS, solo uno y de una línea (G-01), en el texto literal de C-20.** El resto de la enmienda está bien. Lo que el humano aprueba no depende de G-01, así que la enmienda puede presentársele ya. G-01 se corrige antes de arrancar 01b; lo transcribe el arquitecto o el orquestador y yo verifico el diff.

Verificación propia: por lectura y `git show fff958a:` del árbol de 01a. Sin suites y sin nada contra el proveedor; búsquedas con la exclusión de §E1.4.
- `plan.md`: 1420 líneas, `7a66128df29fb379b0ddfee9ff10a88cd8abcca891522e7165fba2e4af93f04a`.
- Copia previa: `0e4b55d0…fe968`.

### 1. El diff contra la copia previa
`git diff --no-index -U0` da 81 inserciones y 6 líneas cambiadas, en 6 hunks:
- el estado del plan (línea 2), que conserva el anterior como «Antes:»;
- §E3 entero (líneas 14 a 88);
- la nota de 01b en §E1.7 (vieja 380);
- `core/envivo/entrada.ts` en "Cambios por capa" (vieja 870);
- VIVO-1B05, VIVO-1B11 y VIVO-1B12 (viejas 1168 y 1174-1175).

Cada línea cambiada conserva su texto original, con la marca «(Enmienda 3; …)» delante o detrás. **Nada más cambió:** el SQL de §E2.1, las decisiones del humano (§E1.3), §E1.2 y el resto del plan quedan idénticos a la copia.

### 2. §E3 contra el código de 01a (`fff958a`)
- **D-3:** atendido. `core/envivo/entrada.ts` no define `maxParticipantes`. El `+ 3` vive solo en `MODERADORES_POR_ENCIMA_DEL_CUPO` (`adapters/live/bbb.ts`, VIVO-1A05). VIVO-1B11 pide `cupo` 50 al doble.
- **O-01, la regla de `decidirEntradaDeAsistente`:** correcta. Contra el adaptador tal como quedó tras T-02:
  - **Sala creada y sin nadie dentro** (`running=false`): `estadoDeLaSala` devuelve `abierta: false`, sus conteos y el `createTime`. Solo admite que falte `createTime` con la sala cerrada, y lo exige con `running=true` (`bbb.ts:333-347`). Así, «el aula existe» equivale a `createTime` no nulo, y el alumno entra.
  - **Sala que BigBlueButton ya olvidó** (`FAILED` + `notFound`): `{ abierta: false, 0, 0, createTime: null }`, así que da el `409`.
  - **Respuesta ilegible:** 503. El alumno no entra y no ve una sala vacía.
  - **Los dos estados límite que quedan,** sin fuga ni acceso indebido:
    - (i) Justo después de que el maestro termina la reunión, si el proveedor todavía la reporta (`SUCCESS` con `createTime`) antes de olvidarla, el alumno recibe un enlace a un aula terminada y ve la página de BigBlueButton («la reunión terminó»), no nuestro `409`.
    - (ii) Si el maestro pulsó «Iniciar» pero no entró, o todos salieron, BigBlueButton cierra el aula vacía a los pocos minutos (sus valores por omisión: 5 minutos sin que entre nadie, 1 minuto después de que sale el último). Desde ese momento el alumno ve «Tu maestro todavía no inicia…» aunque `abierta_en` esté puesto, hasta que el maestro pulse «Iniciar» otra vez.

    Los dos se aceptan como conducta del proveedor (G-04: medirlos en la comprobación 2).
- **O-13:** **acepto contar cero asistentes y dejar entrar.** Un conteo desfasado no debe negar la entrada, y el propio BigBlueButton corta en `maxParticipants` (cupo + 3).
- **O-10:** coincide con el código (`bbb.ts:343`).
- **`createTime`:** coincide. El puerto de 01a lo da en `abrirSala` y en `estadoDeLaSala`, y lo pide `enlaceDeEntrada`.
- **El cupo en `construirApp`:** `envivo: { proveedor, cupoPorSala }` opcional, y sin él `opcionesDeEnVivo(env)` y `CUPO_POR_SALA_POR_OMISION` de `config/envivo.ts`. Respeta «solo `config/` lee `process.env`»: `app.ts` ya arma así el almacén con `opcionesDeAlmacen`. Tampoco toca `app.ts` más de lo que 01b ya preveía (registrar el plugin y recibir el proveedor). En `config/envivo.ts` solo cambia `export`, y ATQ-VIVO-30 sigue verde (no lee `process.env`).
- **El doble con `modoDeApertura`:** con `"con-alguien-dentro"` por omisión, que es la conducta de 01a, VIVO-1A12 (`bbb.test.ts:620-709`) y ATQ-VIVO-07 (`bbb-01a-r1.ataque.test.ts:440-516`) no cambian. VIVO-1B20 fija el modo nuevo.

### 3. Los inventarios de 01b contra `fff958a`
- **C-1 a C-4:** las anclas siguen donde dice el plan.
  - `sesiones-y-cadena.ataque.test.ts:595` (el `it`);
  - `lecturas-fx-r1.ataque.test.ts:758` (título) y `:805` (lista);
  - `lecturas-fx-r2.ataque.test.ts:976` (título) y `:988` (lista);
  - `frontend/src/lib/errores-ch3-r2.ataque.test.ts:231` (`INVENTARIO`).
- **C-20** (`backend/test/envivo-01a-r1.ataque.test.ts:42`, el `it` de ATQ-VIVO-30 sobre `core/envivo/`): el cambio es necesario, porque 01b importa `AppError` y `@campus/shared` en `core/envivo/`. El texto nuevo vigila lo mismo que antes: nada de `adapters/`, de librerías de infraestructura, de `process.env`, de `fetch` ni de `import()` o `import "x"`; solo rutas relativas dentro de `core/` y `@campus/shared`. **Pero tiene un defecto: G-01.**
- **Quién aplica C-20:** el plan no dice que lo haga el tester. C-20 está en "Se toca" de 01b (punto 27), igual que C-1 a C-4, que son `*.ataque` de otros encargos y aplica el programador con el texto literal aprobado. Ese es el mecanismo de siempre: el programador transcribe el C-n tal cual y el tester comprueba en la ronda 0 que solo cambió eso. **Remedio (G-03):** que el plan lo diga de forma explícita para C-20, por ser una `*.ataque` de este mismo encargo. Si el orquestador prefiere que la cambie el tester en su ronda 0, entonces sale de "Se toca" del programador y el plan lo escribe así. Las dos opciones valen; lo que no vale es dejarlo implícito.
- **La lista cerrada:** el grep de §E3.2 es correcto. Solo queda `clases-archivadas-matriz.integracion.test.ts`.
- **"Se toca" en 30:** sigue dentro de «unos 30» y no hay que partir.
- **Las vigiladas:** completas (las once `*.ataque` de 01a y sus cuatro pruebas propias).

### Hallazgos
- **G-01 (bloquea 01b, una línea): C-20 pondría en rojo las pruebas nuevas de `core/envivo/`.**
  - El problema: `fuentesTs()` de `envivo-01a-r1.ataque.test.ts` (líneas 16-22) incluye los `*.test.ts`. 01b agrega `core/envivo/sesiones.test.ts` y `entrada.test.ts` ("Se toca", puntos 6 y 8), que importan `from "vitest"`. El texto nuevo de C-20 cuenta `vitest` como origen prohibido, así que ATQ-VIVO-30 quedaría en rojo y habría una PARADA en 01b.
  - Remedio, con el texto literal: en el bloque de reemplazo de C-20 (§E3.2), agregar como **primera línea**, antes del comentario «// ENVIVO-01b, C-20 (§E3.2)…»:
    ```ts
          if (ruta.endsWith(".test.ts")) continue // las pruebas de core/envivo/ importan vitest; la regla vigila el código de producción
    ```
  - Y la frase de la mutación del tester queda: «…en un archivo **de producción** (no `*.test.ts`) de `core/envivo/`…».
- **G-02 (nota para 01b): dónde se genera el `meetingID`.** S-05 pide 128 bits aleatorios. Ningún archivo de producción de `core/` importa `node:crypto`, y C-20 lo prohíbe en `core/envivo/`. El plan debe decir que el aleatorio lo da `adapters/db/sesiones-en-vivo.ts` (o el handler) con `randomBytes`, o que `core/` lo recibe inyectado, como el código de clase. Así el programador no lo pone en `core/` y no choca con C-20.
- **G-03:** quién aplica C-20 (arriba).
- **G-04 (nota para la comprobación 2):** además del `running` y del `participantCount`, el programador anota si `getMeetingInfo` trae `createTime` con la sala creada y vacía, y qué responde justo después de que el humano termina la reunión (`SUCCESS` o `notFound`, y por cuánto tiempo), sin URL. Eso confirma la regla de O-01 y los dos estados límite.

### 4. ¿Decide algo el humano?
**Coincido con el arquitecto:** la Enmienda 3 no trae decisiones nuevas. La regla de O-01 precisa DH-06 (a) («el alumno entra cuando un moderador ya la abrió») en términos de la API. Lo que ve la persona es lo aprobado.

**El texto para el humano** (lo que aprueba al aprobar la Enmienda 3):
> Es un ajuste técnico antes de la parte de las clases en vivo de cada clase (01b), sin decisiones nuevas. El alumno puede entrar en cuanto el maestro pulsa «Iniciar», aunque el maestro todavía no aparezca dentro del aula; antes de eso ve «Tu maestro todavía no inicia esta clase en vivo». El cupo de 50 cuenta solo a alumnos e invitados, y si el proveedor reporta conteos raros, se deja entrar en lugar de negar la entrada. Si el aula se queda vacía unos minutos, el proveedor la cierra y el maestro solo tiene que volver a pulsar «Iniciar». 01b toca 30 archivos, como estaba previsto.

### 5. La versión ilegible de la comprobación 1
Mantengo que **01b puede arrancar** mientras el humano lee la versión en el panel, por tres razones:
- `firma` pasó con sha256;
- `apiVersion` es 2.7;
- 01b se desarrolla y se prueba solo contra el doble.

**Condición:** el cierre de 01b (mi revisión final y su commit) espera esa respuesta. Si la versión fuera menor de 2.6, es PARADA en ese momento, como dice el plan; el impacto se limitaría al parámetro `role` de la entrada y a `createTime`, que están en el adaptador de 01a.

### Verificación de la corrección de la Enmienda 3 (G-01 a G-04)

Veredicto: **APROBADO PARA EL HUMANO.** La Enmienda 3, con su corrección, queda lista; 01b puede arrancar cuando el humano la apruebe. Queda un detalle de formato (G-05) que no cambia nada.

**El cotejo.** `plan.md` tiene 1432 líneas, SHA-256 `5b76bcddc3638053dc58…`. Contra la copia previa (`7a66128d…f04a`), `git diff --no-index -U0` da 15 inserciones y 3 líneas cambiadas, en 6 hunks, todos dentro de §E3:
- la fila de la tabla (línea 29);
- O-01, con G-04 y los dos estados límite (39 a 43);
- el punto 11 de "Se toca" (55);
- el párrafo de quién aplica los C-n (58 a 63);
- la primera línea del bloque de C-20 (68);
- la nota de la mutación (82).

Nada fuera de §E3 cambió.

**G-01: cerrado.** La línea nueva usa la variable `ruta` del `for`, va con la sangría de seis espacios del archivo real y queda después de `const codigo = …` (`envivo-01a-r1.ataque.test.ts:47-49` en `fff958a`). El bloque reemplaza solo la línea del `expect` y queda bien formado: el `continue` está dentro del `for` y la precondición `deCore.length > 0` se conserva. Sigue vigilando el código de producción de `core/envivo/`, y la mutación del tester queda acotada a un archivo de producción.

**G-02: cerrado.** `randomBytes(16).toString("base64url")` da 22 caracteres `[A-Za-z0-9_-]`:
- es un `meetingID` válido para BigBlueButton (sin comas);
- pasa `ID_SIN_SEPARADORES` de `adapters/live/bbb.ts`, que usará el sondeo de 01d;
- ni el script ni la barrera lo imprimen; la forma `campus-prueba-…` es solo de `crear`.

Ninguna prueba vigilada prohíbe `node:crypto` en `adapters/db` (hoy lo usan `adapters/auth` y tres handlers). `core/` queda sin él, como pide C-20.

**G-03: cerrado, y sin contradicción con el resto del plan.**
- Los C-n los aplica el tester: en la ronda 0, los de texto fijo (C-1, C-3, C-4 y C-20); en la ronda 0 bis, C-2, cuya cifra declara el programador como ya decía su texto.
- Eso cumple `AGENTS.md` (el programador nunca modifica una `*.ataque`).
- Mueve la comprobación de arranque de §D-R0 a la ronda 0 bis, y §E3 manda sobre §D-R0.
- Revisé el plan buscando un texto que le asigne un C-n al programador, y no hay ninguno.
- La clasificación es correcta: C-4 solo agrega un nombre al `INVENTARIO` (no lo pone rojo antes del código), y C-1 y C-3 quedan rojos hasta que el programador implemente, como se espera.

**G-04: cerrado.** La comprobación 2 anota, sin URL, el `createTime` con la sala vacía y la respuesta justo después de terminar la reunión, con su duración. Los dos estados límite quedan descritos, aceptados como conducta del proveedor y con destino en la enmienda de arranque de 01f (una nota posible para el maestro en «Clases en vivo»). Es correcto que no vayan a la comprobación humana, porque esa comprobación no los provoca.

**G-05 (detalle, sin cambio al plan).** La línea 78 del bloque de C-20 (`!(/^\.\.?\//u.test(origen) && …)`) mide 103 caracteres, y el `printWidth` de Prettier es 100, así que `prettier --check` la reformatearía. El tester formatea con Prettier solo ese archivo después de aplicar C-20, como hace con sus archivos. El cotejo de C-20 en la ronda 0 se hace por contenido, no por la forma de esa línea.

**El texto para el humano** de la verificación anterior **no cambia**.

## Verificación del resumen del programador — ENVIVO-01b (2026-11-18)

Veredicto: **resumen ACEPTADO; el tester puede atacar.** Cada cifra coincide con mi corrida, cada prueba requerida tiene su caso y los archivos coinciden con "Se toca". Dejo dos hallazgos para el ataque (M-01 y M-02), con prioridad, y notas para las subentregas siguientes.

Verificación propia:
- Docker encendido y red de casa, con la autorización del humano de hoy (2026-11-18), transmitida por el orquestador. Nadie más corría pruebas; corrí una suite después de la otra (primero el backend, después el frontend).
- No corrí nada contra el proveedor ni contra la base local.
- Mis búsquedas excluyeron `**/.env` y `**/.env.*`.

Archivos: `resumen-programador.md` `916c8ae9…6c34` (sección "ENVIVO-01b — implementación", líneas 771-940); `plan.md` `5b76bcdd…e7f6`; migración `e73dd7cd…7eef`.

### Comandos y últimas líneas
| Qué | Comando (carpeta) | Salida | Última línea |
|---|---|---|---|
| build `shared` | `npm run build` (`shared/`) | 0 | `> tsc -p tsconfig.json` |
| lint backend | `npm run lint` (`backend/`) | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| build backend | `npm run build` (`backend/`) | 0 | `> tsc -p tsconfig.json` |
| `prisma validate` | `npx prisma validate` (`backend/`) | 0 | `The schema at prisma\schema.prisma is valid` |
| suite backend, módulos tocados y vigiladas | `npx vitest run src/core/envivo src/core/eventos src/config src/adapters/live src/scripts` + 62 archivos de `test/` (lista en `scratchpad/sel-01b.txt`, armada con las categorías del resumen) | 0 | `Test Files  88 passed (88)` · `Tests  1386 passed (1386)` |
| lint frontend | `npm run lint` (`frontend/`) | 0 | `> tsc -b` |
| build frontend | `npm run build` (`frontend/`) | 0 | `✓ built in 825ms` |
| test frontend | `npx vitest run src/lib` (`frontend/`) | 0 | `Test Files  23 passed (23)` · `Tests  296 passed (296)` |

PA-07 en la salida del backend: los seis términos en 0 (es la suite del módulo: el control positivo va en la corrida completa del cierre).

### Cifras: resumen contra mi corrida
| Cifra | Resumen | Mi corrida |
|---|---|---|
| Backend, selección | 88 archivos / 1386 casos (1 rojo, C-2, antes de la ronda 0 bis) | 88 / 1386, cero rojos (C-2 ya aplicado por el tester) |
| Frontend `src/lib` | 23 / 296 | 23 / 296 |
| `VIVO-1B` en `vitest list` | 135 | 135 |
| Por archivo | `sesiones.test` 19, `entrada.test` 10, `eventos/envivo.test` 2, `migracion-envivo-01` 8, `envivo-sesiones` 22, `envivo-entrada` 14, `envivo-sesiones-autorizacion` 60 | iguales |
| Archivos de "Se toca" | 29 suyos + C-2 del tester = 30 | 30: 15 modificados y 15 nuevos (sin contar `docs/`) |
| `*.ataque` | solo las de los C-n | 323. Frente a `fff958a` cambian exactamente cinco: C-1, C-2, C-3, C-4 y C-20. La lista es idéntica a `v01-envivo-01b-r0bis.txt` |

### Contraste con el código
- **"No se toca":** `git diff --quiet fff958a` sin cambios en `core/envivo/proveedor.ts`, `adapters/live`, `scripts`, `test/setup.ts`, `middleware/`, `adapters/auth`, `adapters/db/borrado-de-clase.ts`, `infra/`, `server.ts` y `worker.ts`. En `frontend/` cambia solo la línea de C-4.
- **La migración contra §E2.1 y contra `schema.prisma`:**
  - Las 40 sentencias de la migración (sin comentarios y con espacios normalizados) son las 40 de §E2.1. La única diferencia de texto es un espacio después de una coma en la llave primaria de `grabaciones_de_clase`, que no cambia nada.
  - Las cuatro marcas «A mano» llevan el porqué que pedí en F-02.
  - **El esquema contra la migración, sin conectarme a ninguna base:** `npx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script` genera 27 sentencias para las cinco tablas y el tipo, y **las 27 están en la migración**. Las otras 13 son las escritas a mano (5 `CHECK`, 7 índices parciales y el de `INCLUDE`), que Prisma no expresa.
  - No comprobé el estado de la base local: `migrate status` lo declaró el programador.
- **Pruebas requeridas:** VIVO-1B01 a 1B20 tienen su caso, con el título del resumen.
  - VIVO-1B05 cubre de (a) a (g) de §E3.1, más (h), que es `exigirSesionAbierta`.
  - VIVO-1B18 es la plantilla de autorización: 60 casos, uno por ruta y actor (sin token, cambio pendiente, restringido, rol, clase ajena o inexistente con el mismo cuerpo, archivada y el actor con acceso). Cada uno afirma que el cuerpo no trae ninguna de estas palabras: `estadoPago`, `accesoRestringido`, `meetingId`, `recordId`, `clave`, `checksum`, `BBB_SECRET`, `trabajoId` y `terminaEn`.
- **`decidirEntradaDeAsistente` y `exigirSesionAbierta`** (`core/envivo/entrada.ts`): siguen §E3.1 al pie de la letra:
  - sin `abierta_en`, `409`;
  - `createTime` nulo, el mismo `409`;
  - asistentes = `max(0, participantes − moderadores)`, y si llegan al cupo, `409 SALA_LLENA`;
  - si no, el `createTime` del aula;
  - no exige `running`, y los textos de la clase y de la sala son los de §D-3 y DH-04.

  El handler pide `exigirSesionAbierta` antes de preguntar al proveedor y nunca llama a `abrirSala` para el alumno.
- **El cupo en `construirApp`:** `envivo?: { proveedor, cupoPorSala }`, y sin él `crearProveedorDeAula(opcionesDeEnVivo(env))` con `CUPO_POR_SALA_POR_OMISION`. `config/envivo.ts` solo cambia `export`, y la línea de `forosHandler` sigue intacta.
- **`meetingID`:** `randomBytes(16).toString("base64url")`, en `adapters/db/sesiones-en-vivo.ts` (G-02). `core/` no usa `node:crypto`.
- **El bloqueo de la clase:** `bloquearClase` corre al programar, al editar y al cancelar. Al editar, el `updateMany` repite la versión y `abiertaEn: null`; al cancelar, el `deleteMany` repite `abiertaEn: null`. La entrada marca `abierta_en` con un `updateMany` fuera de transacción y responde 404 si no tocó ninguna fila (N-09).
- **Regla 8 y regla 5:**
  - **Al programar,** `encolar` recibe el `sql` de la transacción.
  - **Al editar,** si cambia el inicio, `cancelar` del trabajo viejo y `encolar` del nuevo con un id nuevo, en la misma transacción. Si solo cambia la duración o el título, el trabajo no se toca.
  - **Al cancelar,** `cancelar` del trabajo, también en la transacción.
  - La entrada no encola nada.
- **Lo que sale en las respuestas:**
  - La vista de una sesión es un `z.strictObject` sin `meetingId`, `trabajoId` ni `terminaEn`. El alumno no recibe `version` y sus permisos son `false`.
  - La entrada responde solo `{ url }`, con `Cache-Control: no-store`.
  - Nada lleva estado de pago ni restricción.
- **La lista cerrada:** `clases-archivadas-matriz` suma las cinco rutas (la del `GET` como «lectura»; su `HEAD` la deriva la prueba) y queda en verde.
- **Las restricciones de §D-R0 y §E1.7:** en verde dentro de la corrida.
  - Ningún SQL propio en `sesiones-en-vivo.ts`, así que E6 no cambia.
  - El único `instantaneaUnica: true` está en código (C-2).
  - Ningún `DELETE FROM`, `FOR KEY SHARE` ni palabra prohibida en los comentarios: lo confirman las pruebas estáticas de calificaciones y de foros, `lecturas-fx` y `higiene-de-pruebas`, todas en la corrida.
- **Capas:** el handler no toca Prisma ni compara roles a mano; el rol en el aula lo decide `core/` con la relación del sexto paso. `adapters/db` no importa la cola: recibe callbacks.

### Mis mutaciones (en "Se toca", guion propio en `scratchpad/manager-01b-mut/`, restauradas idénticas)
| Id | Ancla → cambio en `adapters/db/sesiones-en-vivo.ts` | Resultado |
|---|---|---|
| MB1 | quitar `await bloquearClase(tx, claseId)` de `programarSesion` | **nada cayó** (`Tests  116 passed`): no hay prueba que lo vigile |
| MB2 | quitar `await bloquearClase(tx, claseId)` de `cancelarSesion` | **nada cayó** (116 en verde) |

El programador ya lo había declarado. Va como M-02, para el tester.

### Hallazgos
- **M-01 (para el tester, prioridad 1): la fila del cursor no se comprueba contra el filtro del momento.**
  - El problema: `listarSesiones` comprueba que la fila del cursor sea de la clase y que su `inicio` coincida con `cursorInicio`, pero no que la fila cumpla el filtro de la lista (`termina_en >= ahora` en próximas, `< ahora` en pasadas). ESSENTIALS, "Cursor con posición", pide 400 «cursor: no es válido» también «si la fila no cumple el filtro».
  - Hoy, un cursor de próximas usado en pasadas, o una sesión del cursor que terminó entre dos páginas, responde `200`, con una página que empieza en otro lugar (es el punto de ataque 6 del plan).
  - Remedio esperado: el 400 de siempre, con su caso.
- **M-02 (para el tester, prioridad 2): `bloquearClase` al programar y al cancelar no lo vigila ninguna prueba.** Lo confirman MB1 y MB2.
  - **Al programar,** el candado pone en serie la escritura con el archivado de la clase y con otras escrituras de la misma clase (§D-4).
  - **Al cancelar,** con editar.
  - El tester escribe la carrera que lo exija, con `formadasDetrasDe`. Puede ser un programar retenido detrás de un archivado, que debe terminar en `409 CLASE_ARCHIVADA` sin dejar una sesión en la archivada; o un cancelar contra un editar. Si no encuentra efecto visible, el programador declara la redundancia con su mecanismo (regla de `AGENTS.md`).

**Más puntos de ataque, en orden:**
1. La entrada del moderador contra cancelar y editar al mismo tiempo (N-09 ya tiene un caso con `abrirSala` retenido; falta editar).
2. `abierta_en` reescrito en cada apertura (decisión 6) contra `SESION_YA_INICIADA`.
3. Los bordes de `termina_en` (exactamente `ahora`) en las dos listas.
4. `momento` ausente o repetido en la consulta.
5. Ids en mayúsculas en la ruta y en el cursor.

### Arbitraje de las 11 decisiones que el plan no fijaba
1. **`{ sesionEnVivoId }` en los datos de `CLASE_POR_COMENZAR` (N-23):** aceptada. **Nota para NOTIFICACIONES:** el consumidor lee ese nombre.
2. **El título de una sola línea, recortado en `core/`:** aceptada.
3. **`momento` obligatorio y el cursor en minúsculas:** aceptada.
4. **`{ sesion }` en 201 y 200, y 204 al cancelar:** aceptada.
5. **`puedeIniciar` sigue en verdadero para el moderador después de abrir, y ninguno de los dos permisos mira si la clase está archivada:** aceptada. **Nota para 01f:** en una archivada, la página «Clases en vivo» no pinta «Iniciar», «Editar» ni «Cancelar clase», por el contexto de solo lectura (`useSoloLecturaDeLaClase`) y no por los permisos. Las escrituras y la entrada ya responden `409`. Entra al inventario (6) de la enmienda de arranque de 01f.
6. **`abierta_en` con la hora de la última apertura:** aceptada; coincide con §D-4 y le sirve al sondeo de 01d. **Nota para 01d:** el sondeo usa esa hora.
7. **`exigirSesionAbierta` aparte:** aceptada.
8. **`comprobarPosicionDelCursor` devuelve la fila:** aceptada, pero al corregir M-01 debe comprobar también el filtro del momento.
9. **VIVO-1B07 con las horas de antes y de después, no con un reloj fijo:** aceptada. `construirApp` no recibe reloj y la ventana es suficiente.
10. **La prueba de VIVO-1B06 que lee el código de `handlers/envivo/sesiones.ts` por su ruta:** aceptada. **Nota para los inventarios (1) de 01c a 01i:** es una prueba normal que lee código. Cualquier cambio a `handlers/envivo/sesiones.ts` (por ejemplo, en 01c, si se comparte la entrada con las salas) la revisa.
11. **Las palabras prohibidas se buscan en todo el cuerpo salvo en el valor de `url`:** aceptada; la entrada lleva por fuerza el `meetingID` y la firma.

**La duda del orquestador para 01e** (qué copia `copiarReferenciasDeOrigen` cuando una clase que recibió grabaciones pasa después a ser origen). DH-12 prohíbe las cadenas solo mientras los vínculos existen. Si B fue vinculada de A, se quitó el vínculo (B conserva lo recibido) y después B se hace origen de C, el `INSERT … SELECT` de §D-4 copia a C todo lo que B muestra, incluidas las grabaciones de A. **Mi opinión:** es lo coherente con «la vinculada recibe lo que muestra su origen», porque para los alumnos de B esas grabaciones son de B. Pero es una consecuencia que nadie ha escrito. **Remedio:** que la enmienda de arranque de 01e la escriba como regla (y como caso de VIVO-1E02), y que se la presente al humano como dato, no como pregunta, salvo que el arquitecto proponga copiar solo lo grabado en las sesiones de B.

## Revisión final — ENVIVO-01b (2026-11-22)

Veredicto: **APROBADO.** Nada bloquea el commit de 01b. Hay notas para 01c (recomiendo una enmienda corta de arranque), 01d, 01f y NOTIFICACIONES, y filas para `ESTADO.md` §3.

**Verificación propia:**
- Empecé de cero el 2026-11-22, sin reutilizar ninguna salida del día 18.
- Docker encendido y red de casa, con la autorización del humano de hoy; nadie más corría suites.
- Corrí `build` de `shared/` y después las suites completas, una después de la otra: primero el backend y luego el frontend.
- No corrí nada contra el proveedor. Contra la base local corrí solo `prisma migrate status`, sin copiar la URL: «22 migrations found in prisma/migrations» y «Database schema is up to date!».
- Mis búsquedas excluyeron `**/.env` y `**/.env.*`.

### 1. Suites completas
| Qué | Comando (carpeta) | Salida | Última línea |
|---|---|---|---|
| build `shared` | `npm run build` (`shared/`) | 0 | `> tsc -p tsconfig.json` |
| test backend | `npm run test` (`backend/`) | 0 | `Test Files  323 passed (323)` · `Tests  3926 passed (3926)` · `Duration  289.98s` |
| lint backend | `npm run lint` (`backend/`) | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| build backend | `npm run build` (`backend/`) | 0 | `> tsc -p tsconfig.json` |
| lint frontend | `npm run lint` (`frontend/`) | 0 | `> tsc -b` |
| build frontend | `npm run build` (`frontend/`) | 0 | `✓ built in 1.85s` |
| test frontend | `npm run test` (`frontend/`) | 0 | `Test Files  382 passed (382)` · `Tests  9008 passed (9008)` · `Duration  570.86s` |

**La diferencia con el cierre de 01a** (backend 314 / 3756; frontend 382 / 9008):
- **Backend: +9 archivos y +170 casos.**
  - Los 7 archivos de pruebas nuevos del programador son `core/envivo/sesiones.test.ts`, `entrada.test.ts`, `core/eventos/envivo.test.ts`, `migracion-envivo-01`, `envivo-sesiones`, `envivo-sesiones-autorizacion` y `envivo-entrada`. Los 2 restantes son las `*.ataque` del tester (`envivo-01b-r1` y `-r2`).
  - Con `npx vitest list` de esos 9 archivos: 170 casos, que son 138 `VIVO-1B` y 32 `ATQ-VIVO-B` (22 + 10). 3756 + 170 = 3926.
  - Los cinco C-n y la lista cerrada cambian líneas, no la cantidad de casos.
- **Frontend: sin cambio.** 01b solo agrega `"sesionEnVivoId"` al `INVENTARIO` de `errores-ch3-r2` (C-4), que no suma casos.

**PA-07 sobre la salida completa del backend:**
- Conteo: `40P01` 0 · `deadlock detected` 0 · `could not serialize` 0 · `too many clients` 0 · `"Error no controlado"` 10 · `"code":"P2028"` 5.
- **Control positivo:** están los tres de `servicio-ocupado` (cambiar contraseña, refrescar y comentar en una publicación), atribuidos por proceso y `requestId`.
- Los otros dos `P2028` son los permitidos de `cuentas-r3` (login y restablecer).
- Los 10 «Error no controlado» son exactamente el inventario: login ×6, `archivos` ×2, `publicaciones` ×1 y «boom».
- **PA-07 limpia.**

### 2. Las correcciones T-08 y T-09, contra el código
- **T-08** (`core/envivo/sesiones.ts`):
  - `esDelMomento` aplica el mismo corte que el filtro de la página: en próximas, `termina_en >= ahora`; en pasadas, `<`.
  - `comprobarPosicionDelCursor(fila, { cursorInicio, momento, ahora })` responde 400 en tres casos: si la fila no es de la clase, si no es del momento o si su `inicio` es otro.
  - El adaptador lee `terminaEn` con la fila del cursor y le pasa el mismo `ahora` que filtra la página, dentro de la misma instantánea.
  - La tabla de hermanos coincide con el código: el cursor de una lista en la otra, una sesión que terminó, se canceló o se editó entre páginas, un id de otra tabla, el borde exacto y otro formato ISO.
- **T-09:**
  - Al editar o cancelar, cuando el `updateMany` o el `deleteMany` condicionado no toca filas, el adaptador vuelve a leer la sesión en la misma transacción (`errorSinFilasAfectadas`).
  - `motivoSinFilasAfectadas` decide, en el orden de `decidirEdicion`: 404 si ya no existe, `409 SESION_YA_INICIADA` si está abierta, y `409 SESION_MODIFICADA` en otro caso.
  - La tabla de hermanos coincide con el código: cada escritura y cada causa de 0 filas, más las dos carreras inversas con la entrada del moderador. `marcarSesionAbierta` no necesita la relectura, porque su única causa de 0 filas es que la sesión ya no existe.
- **Mis mutaciones**, una por remedio, en archivos de "Se toca": copia previa en `scratchpad/manager-01b-final/`, ancla única y restauración. `filecmp` byte a byte dio «idéntico» en las dos.

  | Id | Ancla → cambio | Qué cayó |
  |---|---|---|
  | MF1 | `adapters/db/sesiones-en-vivo.ts`: la comprobación del cursor con `ahora: new Date(0)`, otro corte para el filtro | 3: VIVO-1B10h, ATQ-VIVO-B01b y ATQ-VIVO-B11e |
  | MF2 | `core/envivo/sesiones.ts`: en `motivoSinFilasAfectadas`, una sesión abierta da `SESION_MODIFICADA` | 3: VIVO-1B04e y los dos ATQ-VIVO-B03 (editar y cancelar) |

- **La corrección del tester a su propia ATQ-VIVO-B02b** (`df348f29…` → `57b663df…`): **es legítima.**
  - Antes contaba los `CLASE_POR_COMENZAR` de toda la base, y otro archivo que programaba a la vez lo hacía fallar.
  - Ahora el `inicio` lleva milisegundos propios y la prueba cuenta solo los trabajos con su `start_after` exacto. Además sigue afirmando el 403 `SIN_ACCESO_A_LA_CLASE` y que no queda ninguna sesión.
  - Sigue vigilando el candado al programar: el tester lo comprobó quitando `bloquearClase` y la prueba cayó.
  - Es su archivo y su prueba, y el motivo quedó escrito en un comentario. El programador no la tocó.
  - V-01 registra el cambio.
- **El aula que queda creada en el proveedor cuando una cancelación le gana al maestro:** aceptable.
  - No se firma ninguna entrada, así que nadie entra.
  - Sin nadie dentro no hay grabación (`autoStartRecording` empieza cuando alguien entra).
  - El proveedor la cierra sola al seguir vacía (estado límite 2 de §E3.1).
  - Va como nota al riesgo R-16 y a la comprobación 2 (G-04 ya mide cuánto tarda el proveedor en cerrar un aula vacía).

### 3. "Se toca", "No se toca", migración, `AGENTS.md` y V-01
- **`git status`** sin `docs/trabajo/`: 32 archivos, que son los 30 de "Se toca" de 01b y las dos `*.ataque` nuevas del tester. `docs/trabajo/DEPLOY-investigacion-vps.md` sigue fuera del commit.
- **"No se toca":** `git diff --quiet fff958a` sin cambios en:
  - `core/envivo/proveedor.ts`, `adapters/live`, `scripts`, `test/setup.ts`;
  - `middleware/`, `adapters/auth`, `adapters/db/borrado-de-clase.ts`, `infra/`;
  - `server.ts`, `worker.ts`, `backend/.env.example`, `README.md`, `eslint.config.mjs`, `package-lock.json` y `backend/package.json`.

  En `frontend/` cambian solo las 3 líneas de C-4.
- **La migración:** `e73dd7cd…7eef`, igual al hash confirmado por el humano. Sus 40 sentencias son las de §E2.1; lo verifiqué en mi verificación del resumen y desde entonces no cambió.
- **`AGENTS.md`:** `78da2a32…f03a`, igual al hash de referencia.
- **V-01:** 325 `*.ataque`, idénticas a `v01-envivo-01b-r2.txt`. Frente a `fff958a` cambian solo las cinco de los C-n (C-1 a C-4 y C-20); las otras dos son las nuevas del tester.

### 4. Definición de terminado de 01b
- **Cumple el requisito:** RF-40 (programar, o iniciar ahora) y RF-22/RF-41 en lo de entrar, con la regla de §E3.1 (DH-04, DH-06). Las rutas 1 a 5 están completas.
- **Capas y middleware:** las cinco rutas van con `protegido()`, con su rol, su sexto paso y su política de clase archivada (lectura en la 1, cerrada de la 2 a la 5). Ninguna verificación a mano en el handler. Las pruebas de autorización por ruta y actor son VIVO-1B18 (60 casos) y la lista cerrada de la matriz de archivadas.
- **Regla 3:** ninguna respuesta lleva `estadoPago` ni `accesoRestringido`. VIVO-1B18 lo afirma en cada caso, junto con `meetingId`, `trabajoId` y `terminaEn`.
- **Regla 4:** cada consulta nueva encaja en un índice de la migración.
  - Próximas: `(clase_id, termina_en)`.
  - Pasadas: `(clase_id, inicio DESC, id DESC)`.
  - La fila del cursor, editar, cancelar, entrar y marcar abierta: la llave primaria.
  - La lista se pagina de 1 a 100.
  - Sin SQL propio (E6 no cambia), así que no hay SQL crudo sin parámetros.
- **Reglas 5 y 8:** `CLASE_POR_COMENZAR` se encola al programar con el `sql` de la transacción. Al editar el inicio, se cancela y se recrea con un id nuevo en la misma transacción; al cancelar, se cancela en la transacción. Lo fijan VIVO-1B06, 1B08, 1B09 y 1B19, y ATQ-VIVO-B02a.
- **Regla 7:** el `inicio` entra en ISO con zona, se guarda como `timestamptz` y sale con `toISOString()`.
- **`lint`, `build` y `test`:** en verde (arriba).
- **La migración:** incluida, aditiva y compatible hacia atrás. Prisma representa todo lo que no va a mano.
- **Documentos:** `handlers/README.md` y `adapters/README.md` describen las rutas, el candado, `termina_en`, el `meetingID`, el trabajo diferido y la entrada. ESSENTIALS "Tablas" y PRD van al cierre de ENVIVO, como dice el plan.

### 5. Arbitraje de O-22 a O-25 y de lo pendiente
| Obs. | Qué es | Arbitraje |
|---|---|---|
| O-22 | El borde exacto de `termina_en` no se puede fijar por la API sin reloj en `construirApp` | **Cerrada como está.** Lo fija `core/` con reloj fijo (VIVO-1B10g); la decisión 9 está aceptada |
| O-23 | Se puede editar o cancelar una sesión que ya terminó sin abrirse | **Aceptada.** DH-06 (a) y §D-4 solo prohíben tocar una sesión abierta. **Nota para la enmienda de arranque de 01f:** decidir si «Anteriores» muestra «Editar» y «Cancelar clase» en una sesión que nunca se abrió (`puedeGestionar` es verdadero). Mi sugerencia: solo «Cancelar clase», y «Editar» solo en «Próximas» |
| O-24 | Programar no es idempotente (dos clics, dos sesiones) | **Aceptada en el backend.** **Nota para 01f:** la guarda síncrona con ref de `CLAUDE.md` › Componentes es obligatoria en «Programar» e «Iniciar ahora», y la vigila `guardas-de-doble-clic-estatico` |
| O-25 | Una sesión que se abre antes de su hora conserva vivo su `CLASE_POR_COMENZAR` | **Fila nueva de `ESTADO.md` §3, destino NOTIFICACIONES:** el consumidor decide si avisa «por comenzar» de una sesión ya abierta. Mi sugerencia: no avisar, o avisar «ya empezó». Va junto a las condiciones de §D-7 (la sesión ya no existe, cambió su `trabajo_id` o la clase está archivada) |
| El aula creada sin sesión | La cancelación le gana a la apertura | **Nota para R-16** y para la comprobación 2 (arriba) |
| **Para 01c** | La causa de T-09, la carrera de ATQ-VIVO-B02a (leer el `trabajo_id` después del candado) y el filtro del momento en el cursor | Aplican igual a las salas (`GET/PUT/DELETE /admin/salas…`, `?momento=`). Van a la enmienda de arranque de 01c (abajo) |
| La fila de `ESTADO.md` §3 de las notas de 01a | Las de 01b (D-3, O-01, O-10 y O-13) quedaron resueltas en la Enmienda 3 y en el código | Se actualiza (abajo); las de 01d siguen |

### 6. ¿01c necesita una enmienda de arranque?
**Sí; la recomiendo,** corta y verificada por mí antes de que arranque el programador, como la Enmienda 3. Motivos concretos:
- **Las anclas de C-5 a C-8 se escribieron contra `d03368b` y cambiaron con 01b:**
  - el título de `sesiones-y-cadena` ya nombra «ENVIVO-01b» y su lista tiene seis entradas más;
  - `lecturas-fx-r1` ya dice «treinta lecturas» e incluye `sesiones-en-vivo.ts:1`;
  - `lecturas-fx-r2` ya incluye `sesionEnVivo`;
  - `errores-ch3-r2` ya incluye `"sesionEnVivoId"`.
  El texto literal de los C-n de 01c tiene que partir de ahí, y E6 de `proximas.ts` también.
- **Hay pruebas nuevas que leen el código y entran al inventario (1):**
  - la prueba de VIVO-1B06 que lee `handlers/envivo/sesiones.ts` (si 01c comparte o mueve la entrada, cambia);
  - C-20 sobre `core/envivo/` (`salas.ts` debe importar solo `core/` y `@campus/shared`);
  - las catorce `*.ataque` de ENVIVO, con ATQ-VIVO-30.
- **El doble ya tiene `modoDeApertura`:** las pruebas de la entrada a una sala lo usan.
- **Las tres notas de 01b para las salas** (la de T-09, la de B02a y el filtro del momento) tienen que quedar como requisitos y pruebas, no solo como notas.
- **`middleware/` es carril sensible** (el sexto paso `requireInvitacion` y la guarda de rutas): su lista cerrada de pruebas normales y las vigiladas de guarda conviene repasarlas contra el árbol de 01b.
- **"Se toca" de 01c** se estimó en 29. Con E6, los tres README y lo anterior puede pasar de 30: la enmienda recuenta.

Sobre la duda de `copiarReferenciasDeOrigen` para 01e: llevarla al humano al arrancar 01e me parece bien. Es la regla que ya describí (copiar todo lo que muestra el origen), presentada como dato con la alternativa.

### 7. Para el cierre: textos listos para copiar

#### (a) `docs/ESTADO.md` §3
**Fila que cambia.** En la fila que empieza con «| ENVIVO-01a: en `docs/trabajo/ENVIVO-01-clases-en-vivo/`, las notas para el plan de 01b», se reemplaza la celda de "Destino" por:
> **01b, hecho (Enmienda 3 y ENVIVO-01b, 2026-11-22):** D-3, O-01, O-10 y O-13 resueltas. **Siguen** las de la enmienda de arranque de 01d (D-1, D-2, O-06, O-14 y O-19)

**Filas nuevas** (al final de la tabla):
> | ENVIVO-01b (O-25 del tester): una clase en vivo que se abre antes de su hora conserva vivo su trabajo `CLASE_POR_COMENZAR`; el consumidor debe decidir si avisa «por comenzar» de una sesión ya abierta (sugerencia del manager: no avisar, o avisar «ya empezó»), junto con las condiciones de §D-7 del plan de ENVIVO-01 | NOTIFICACIONES | `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Revisión final — ENVIVO-01b", O-25 |
> | ENVIVO-01b: notas para la enmienda de arranque de 01c (las anclas de C-5 a C-8 y E6 contra el árbol de 01b; la prueba de VIVO-1B06 que lee `handlers/envivo/sesiones.ts`; C-20; el `modoDeApertura` del doble; para las salas, la relectura de T-09, el candado antes de leer el `trabajo_id` de ATQ-VIVO-B02a y el filtro del momento en el cursor de T-08) y para la de 01f (O-23: «Editar» y «Cancelar clase» en «Anteriores»; O-24: la guarda con ref en «Programar» e «Iniciar ahora»; la decisión 5 de 01b: los controles de una archivada, por el contexto de solo lectura) | La enmienda de arranque de 01c y la de 01f | ídem, "Para el arquitecto" |

#### (b) Mensaje de commit propuesto
```
feat(envivo): ENVIVO-01b, clases en vivo de una clase: programar, editar, cancelar y entrar

Migración envivo_01_clases_en_vivo (sesiones_en_vivo, invitaciones_de_sala, grabaciones con su
lápida, grabaciones_de_clase y clases_vinculadas; termina_en con CHECK), confirmada por el humano.
Rutas 1 a 5 bajo /api/clases/:claseId/sesiones-en-vivo: lista de próximas y pasadas con cursor
con posición, programar e «Iniciar ahora», editar con versión, cancelar y la entrada al aula
firmada (moderador para los maestros de la clase y el admin; el alumno entra si un moderador ya la
abrió y el aula existe, con cupo de 50). CLASE_POR_COMENZAR se encola, se cancela y se recrea en la
transacción de la sesión. Esquemas en shared/src/envivo.ts. Dos rondas del tester: T-08 (cursor
fuera de su lista) y T-09 (editar o cancelar mientras se abre el aula) cerrados.
```

#### (c) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01b, cerrada (manager: APROBADO).**
> 1. Ya existe la base de datos de las clases en vivo (la migración que confirmaste) y las cinco rutas de la clase: ver las próximas y las anteriores, programar o «Iniciar ahora», editar, cancelar y entrar al aula.
> 2. El maestro y el administrador entran como moderadores; el alumno entra cuando un moderador ya abrió el aula, con cupo de 50 que no cuenta a los moderadores.
> 3. El aviso «por comenzar» queda programado 15 minutos antes y se mueve o se cancela con la clase. Lo enviará NOTIFICACIONES.
> 4. Ninguna respuesta lleva datos de pago ni el identificador interno del aula.
> 5. El tester hizo dos rondas y se cerraron dos hallazgos. Una lista paginada aceptaba un cursor de la otra lista. Editar o cancelar mientras el maestro abría el aula decía «ya no existe» en lugar de «ya se impartió».
> 6. Suites completas en verde: backend 323 archivos y 3926 casos; frontend 382 y 9008. `lint` y `build` de los dos, también.
> 7. Antes de 01c (salas del administrador, con un paso nuevo de la cadena de permisos), recomiendo una enmienda corta del arquitecto para ajustar su plan al código de 01b; la reviso yo.
> 8. Aún no hay pantallas: llegan en 01f. Por eso no hay comprobación en el navegador en esta parte.

#### (d) Para el arquitecto (enmienda de arranque de 01c) y la medición de la subentrega
**Notas para la enmienda de arranque de 01c:**
1. Rehacer los textos literales de C-5 a C-8 contra el árbol de 01b, que ya trae los C-1 a C-4 aplicados (títulos, cifras y listas), y el cambio de E6 por `proximas.ts`.
2. Repasar el inventario (1):
   - la prueba de VIVO-1B06 que lee `handlers/envivo/sesiones.ts`;
   - C-20 (las dependencias de `core/envivo/salas.ts`);
   - las catorce `*.ataque` de ENVIVO;
   - ATQ-VIVO-30 y E7;
   - las vigiladas de guarda de `middleware/`.
3. Escribir como requisitos y pruebas de 01c:
   - borrar o editar una sala que se abre a la vez da `409 SESION_YA_INICIADA` (`motivoSinFilasAfectadas`, con el texto de la sala);
   - el borrado de una sala toma el candado antes de leer el `trabajo_id` (la carrera de ATQ-VIVO-B02a);
   - el cursor de `GET /admin/salas?momento=` comprueba el filtro del momento (T-08).
4. Las pruebas de la entrada a una sala usan el `modoDeApertura` del doble.
5. Recontar "Se toca" (hoy, 29 estimados) y decir si pasa de 30.

**Medición en ENVIVO-01b** (para `docs/ESTADO.md` §6):

| Concepto | Valor |
|---|---|
| Rondas del tester | r0 (C-1, C-3, C-4 y C-20) + r0 bis (C-2 y comprobación de arranque limpia) + r1 **ROTO** (T-08 media, T-09 baja) + r2 **RESISTE**: 2 rondas de ataque |
| Rondas extra por hermanos o estados vecinos | 0. T-08 era M-01 del manager, marcado como punto de ataque; T-09 fue un hallazgo nuevo de la r1. La corrección no produjo vecinos en la r2 |
| Resúmenes devueltos | 0 de 2 (la implementación y la corrección de la r1) |
| Paradas | 1, la PARADA prevista de la migración: el SQL a la vista y la confirmación escrita del humano |
| Decisiones llevadas al humano | la aprobación de la Enmienda 3; la versión de BigBlueButton («Es 2.6 o mayor», con la regla de O-17); la confirmación de la migración; Docker y red, los días 18 y 22; y dos preguntas del humano respondidas con el plan (DH-10 y DH-12) |
| Enmiendas del plan | 1 antes de la subentrega (Enmienda 3, con su corrección G-01 a G-04); ninguna durante |
| Interrupciones | el límite de uso cortó al programador el día 18 y, después, al tester y al manager (mi revisión final de ese día quedó sin escribir y se rehízo de cero el 22, sin reutilizar salidas) |
| Desviaciones de proceso | **del orquestador, en la ronda 0:** pidió al tester mutar `core/envivo/proveedor.ts` ("No se toca") sin la autorización del humano (`AGENTS.md`, "Mutaciones en archivos de 'No se toca'"); quedó idéntico a `fff958a` y se informó al humano. **Del tester:** corrigió su propia ATQ-VIVO-B02b (intermitente) en la r2, con el motivo escrito; es legítimo (arriba) |
| Incidentes | un guion de mutaciones de un agente reemplazó el de otro en el scratchpad (sin efecto; desde entonces, cada agente usa su subcarpeta) |

### Lo que no pude verificar
- La conducta real del proveedor con las sesiones de 01b: no se llama al proveedor. Queda para las comprobaciones 2 y 3 y para la comprobación humana del cierre.
- El estado de la base local, más allá de lo que dice `prisma migrate status`.

## Verificación de la Enmienda 4 — ENVIVO-01 (2026-11-23)

Veredicto: **CAMBIOS REQUERIDOS: uno (H-01), de dos frases y un caso de prueba, en la guarda de rutas de `middleware/`.** Lo demás de la enmienda está bien y verificado contra `601332e`.
- H-01 cambia el texto de ESSENTIALS que el humano autoriza transcribir: abajo va el texto corregido, para presentárselo ya.
- La corrección del plan la escribe el arquitecto (o la transcribe el orquestador) y yo verifico el diff antes de que arranque 01c.

Verificación propia: por lectura y `git show 601332e:` de cada ancla, sin suites y sin nada contra el proveedor; búsquedas con la exclusión de §E1.4.
- `plan.md`: 1530 líneas, `4759be3690a91f9eed24ab40ecc7fef60daaca4b409c57e0bafedb463f873ce3`.
- Copia previa: `5b76bcdd…e7f6`.

### 1. El diff contra la copia previa
`git diff --no-index -U0` da 101 inserciones y 3 líneas cambiadas, en 5 hunks:
- el estado del plan (línea 2), que conserva el anterior como «Antes:»;
- §E4 entero (líneas 14 a 110);
- la marca de §E1.2 6b («el texto vigente es el de §E4.5»), con el texto original detrás;
- la marca de 01c en §E1.7 («28; lista vigente en §E4.6»), con el texto original detrás;
- una línea de remisión en "Subentregas".

**Nada más cambió:** el SQL de §E2.1, las decisiones del humano, §E3 y el resto del plan quedan idénticos a la copia.

### 2. Mis notas de "Para el arquitecto (01c)", contra §E4 y contra `601332e`
- **C-5 a C-8 y E6: las anclas y el texto literal son correctos.**
  - **C-5:** el comentario de ENVIVO-01b termina en la línea 599 y el título del `it` está en la 600. Cada vecina de la lista ordenada existe donde la plan la nombra: `"DELETE /api/admin/clases/:claseId/maestros/:maestroId"` (628), `"GET /api/admin/resumen"` (646), `"GET /api/clases/inscritas"` (685), `"HEAD /api/admin/resumen"` (694), `"HEAD /api/clases/inscritas"` (733), `"POST /api/admin/maestros/lote"` (745), `"POST /api/clases/unirse"` (780) y `"PUT /api/admin/clases/:claseId"` (783). Comprobé que cada entrada nueva cae entre esa vecina y la siguiente con el orden de `sort()` de JavaScript.
  - **C-6:** el título en la 758 («las treinta lecturas (… cinco de foros y una de sesiones en vivo)»), `"adapters/db/recursos.ts:2"` en la 841 y el comentario de ENVIVO-01b en la 842. `salas` va antes que `sesiones-en-vivo`.
  - **C-7:** el título en la 976, `"inscripcion"` en la 996 y `"maestroDeClase"` en la 997. `invitacionDeSala` cae entre las dos.
  - **C-8:** `"sesionEnVivoId",` en la 264, antes de `])`.
  - **E6:** el comentario de ADMIN-01e en la 695, el título en la 696, y `"invitaciones.ts"` y `"publicaciones.ts"` en la 728 y la 729.
  - **La clasificación es correcta:** C-5, C-7 y C-8 son de texto fijo (ronda 0); C-6 depende de la cifra del programador (ronda 0 bis).
  - **E6 la cambia el programador:** coincido. Es una prueba normal (`*.integracion`, no `*.ataque`), y las pruebas normales que fija el plan por grep van en la lista cerrada del programador (`AGENTS.md`, "Reglas del equipo"). Lo mismo hizo 01b con `clases-archivadas-matriz`.
- **El inventario (1):** completo para lo que 01c pone en rojo. Revisé VIVO-1B06 (`envivo-sesiones.integracion.test.ts:201`, que lee solo `handlers/envivo/sesiones.ts`), C-20, las de ENVIVO, E7, las de guarda y las que leen `src/` entero.
  - Ninguna registra hoy una ruta con `:salaId`, así que la regla nueva de la guarda no pone ninguna en rojo.
  - **Un detalle (H-03):** son **trece** `*.ataque` de ENVIVO, no catorce: once de 01a y dos de 01b. El error viene de mi propia revisión final de 01b.
- **Las tres lecciones (VIVO-1C30 a 1C34):**
  - **`bloquearSala` con `updateMany`:** bloquea de verdad. Un `UPDATE` toma `FOR NO KEY UPDATE` sobre la fila hasta el final de la transacción, igual que `bloquearClase`. Cumple las restricciones vigiladas: no es SQL propio (E6), no es `FOR KEY SHARE` y no se llama `bloquearClase`. Tampoco suma un borrado a `lecturas-fx-r2`.
  - **El orden de bloqueo** (sala, después invitaciones; en 01d, sala, después grabación) es coherente con el orden único: una sala ocupa el lugar de la clase, y la entrada del admin (`marcarSalaAbierta`) queda en serie detrás del candado.
  - **`motivoSinFilasAfectadas` con `tipo` por omisión `"clase"`:** no rompe nada. Las llamadas de 01b, sus casos y las `*.ataque` del tester (que prueban por la API, con los textos de la clase) quedan iguales.
  - **El cursor de `GET /admin/salas`:** reutiliza `comprobarPosicionDelCursor({ cursorInicio, momento, ahora })` con la fila leída con `claseId: null`. Un id de sesión de clase da el mismo 400 que uno inexistente. Está bien.
- **La entrada a una sala (§E4.4):** se puede hacer con las firmas reales de 01b. `exigirSesionAbierta(abiertaEn, tipo)` y `decidirEntradaDeAsistente({ abiertaEn, estado, cupo, tipo })` ya reciben `TipoDeAula` (`"clase" | "sala"`) y traen los textos de la sala. `nombreEnElAula(perfil)` sirve tal cual. `rolEnLaSala` va aparte, porque `rolEnElAula` recibe la relación con una clase. Así, `entrada.ts` y `handlers/envivo/sesiones.ts` no se tocan.
- **`middleware/` (§E4.5):** coincide con el código de `601332e`.
  - `pertenencia` hoy es `"inscripcion" | "propiedad"`; `pasoDePertenencia(pertenencia, admiteAdmin, enClaseArchivada)`; `comprobarPoliticaDeClaseArchivada`; `registrarMiddleware` con `decorateRequest`; y `tienePertenencia` acepta solo las dos marcas. El sexto paso va en la misma posición de la cadena (después de `requireRole`), así que el alumno restringido sigue parándose en `withAccess`.
  - Se conservan las garantías: el mismo `403` para una sala ajena, inexistente o una sesión de clase; el admin solo si la ruta lo nombra (`admiteAdmin` sale de `roles`); `400 VALIDACION` para un id mal formado.
  - Ninguna ruta existente queda afectada.
  - **Falta un hermano: H-01.**
- **"Se toca", 28 archivos:** la lista numerada da 28 y no hay que partir. La lista cerrada (solo E6) sale del grep, con las razones de que los demás casos no cambian.

### 3. Hallazgos
- **H-01 (bloquea el arranque de 01c; dos frases y un caso): la guarda de `:salaId` no tiene el hermano de `segmentoDeClaseInvalido` ni el de `CLASES_COMODIN`.**
  - Para `:claseId`, `guarda-de-rutas.ts` no se conforma con buscar el nombre del parámetro: bajo `/clases/`, el segmento inmediato tiene que ser **exactamente** `:claseId`. Con otro nombre (`:id`, `:claseid`, `:clase_id`, `:claseId2`) la ruta no arranca. Tampoco arranca un comodín bajo `/clases` (líneas 66-84 en `601332e`).
  - §E4.5 solo pide `TIENE_SALA_ID = /:salaId(?!\w)/`. Una ruta escrita por error como `/api/envivo/salas/:id/entrada`, o `/api/admin/salas/*`, con `protegido({ roles: […] })` y sin sexto paso, **arrancaría** y atendería salas sin `requireInvitacion`. Eso deja una garantía de seguridad en manos de nombrar bien el parámetro.
  - Remedio, a agregar en §E4.5, viñeta de `guarda-de-rutas.ts`: «**Como `:claseId`:** bajo `/salas/`, el segmento inmediato que empieza con `:` solo puede ser exactamente `:salaId` (otro nombre, otra caja o un parámetro compuesto no arranca: `segmentoDeSalaInvalido`), y un comodín bajo `/salas` a cualquier profundidad (`SALAS_COMODIN = /\/salas(?![A-Za-z0-9_]).*\*/`) exige `requireInvitacion`. Un segmento estático (`/salas/nueva`, si existiera) no entra en el chequeo.»
  - Caso, en VIVO-1C02: «`/api/x/salas/:id`, `/api/x/salas/:salaid`, `/api/x/salas/:sala_id` y `/api/x/salas/*` sin `requireInvitacion` no arrancan».
- **H-02 (nota para el tester y para VIVO-1C03, no bloquea): la carrera entre invitar una clase y borrarla o archivarla.**
  - Crear o editar una sala valida que las clases invitadas existan y estén activas, pero sin tomar su fila (el adaptador no lleva SQL propio).
  - Si en medio se borra definitivamente la clase, el `createMany` de invitaciones choca con la llave foránea: Prisma lanza P2003 y la respuesta sería un 500.
  - Si la clase se archiva en medio, queda invitada una archivada. Es inofensivo, porque `evaluarInvitacion` no deja entrar por una clase archivada.
  - Remedio esperado: que no haya 500. Basta traducir esa llave foránea, en `adapters/db`, a `400 VALIDACION` «Hay una clase o una persona que ya no se puede invitar.». Lo deja escrito el arquitecto como requisito o lo ataca el tester.
- **H-03 (detalle de texto):** «catorce» pasa a «trece» `*.ataque` de ENVIVO en §E4.2 (1).

### 4. ¿Decide algo el humano?
No. Coincido con el arquitecto: la Enmienda 4 ajusta el plan al código de 01b y no reabre ninguna decisión. Lo que sí aprueba el humano es la transcripción del texto de ESSENTIALS "Autorización", que H-01 precisa.

**El texto de ESSENTIALS "Autorización", corregido con H-01:**
> «`requireInvitacion` (ENVIVO-01c): sexto paso de las rutas con `:salaId`; la guarda no deja arrancar una ruta con `:salaId` sin él, ni una ruta bajo `/salas/` que nombre el parámetro de otra forma o use un comodín. Deja pasar al admin si la ruta lo nombra en `roles` y a quien esté invitado directamente o por una clase activa donde esté inscrito o sea maestro; una sala inexistente, ajena o el id de una sesión de una clase responden el mismo `403 SIN_ACCESO_A_LA_SALA`.»

**El párrafo en llano para el humano (líneas 18 a 20):** está bien. Lo doy completo, con una frase más:
> Es el ajuste del plan de la parte de las salas del administrador al código que ya quedó en 01b, sin decisiones nuevas. Las salas se comportan como las clases en vivo de una clase: el administrador las programa, edita y borra, y una sala que ya se abrió no se cambia ni se borra; los invitados entran cuando el administrador ya la abrió, con el cupo de 50. Lo que aprendimos en 01b (cuando editar o borrar coincide con la apertura, el cursor de una lista que se usa en la otra) queda escrito como requisito con su prueba. Se toca un paso de la cadena de permisos (`middleware/`, carril sensible), como ya estaba aprobado; la regla que lo protege exige que toda ruta de salas pase por ese paso. 01c toca 28 archivos: no se parte.

### 5. 01e y `copiarReferenciasDeOrigen`
**Coincido con el arquitecto.** §D-4, "Vincular", fija la sentencia: `INSERT INTO grabaciones_de_clase … SELECT … FROM grabaciones_de_clase WHERE clase_id = origen`. Copia **todo lo que la clase de origen muestra**, también lo que recibió antes por un vínculo ya quitado; §E2.3 lo limita a grabaciones `lista`. DH-12 (a) permite que una clase que fue vinculada sea origen después de quitarle el vínculo (las cadenas se prohíben solo entre vínculos vivos).

Hay una consecuencia que conviene decirle al humano: lo que el origen recibió antes pasa a la nueva vinculada **una sola vez, al vincular**. Las grabaciones nuevas de aquella primera clase ya no llegan, porque ese vínculo ya no existe. El reparto, entonces, no es «de un solo nivel» por regla; es «lo que el origen muestra en el momento de vincular». Llevarlo como confirmación al arrancar 01e, con la alternativa (solo lo grabado en las sesiones propias del origen), me parece bien.

### Verificación de la corrección de la Enmienda 4 (H-01 a H-03)

Veredicto: **APROBADO PARA EL HUMANO.** La Enmienda 4, con su corrección, queda lista; 01c puede arrancar cuando el humano la apruebe.

**El cotejo.** `plan.md` tiene 1535 líneas, SHA-256 `d72f8676421dfda2f1ca36f1bff9a12296b1a2fe98777b27bc79e6eac14bd1dc` (coincide con `aprobacion.md`). Contra la copia previa (`4759be36…3ce3`), `git diff --no-index -U0` da 12 inserciones y 7 líneas cambiadas, todas dentro de §E4 y en la marca de §E1.2 6b:
- el párrafo en llano;
- la fila de la tabla;
- H-03;
- H-02 con VIVO-1C35;
- H-01 y VIVO-1C02;
- el texto de ESSENTIALS;
- las vigiladas;
- la nota de 01e;
- la marca de 6b.

Nada más cambió.

- **H-01: cerrado.**
  - `segmentoDeSalaInvalido` (`/\/salas\/(:[^/]*)/`, con la captura distinta de `":salaId"`) y `SALAS_COMODIN` (`/\/salas(?![A-Za-z0-9_]).*\*/`) tienen la misma forma que `segmentoDeClaseInvalido` y `CLASES_COMODIN` de `guarda-de-rutas.ts` en `601332e` (líneas 66-84).
  - `GET`/`POST /api/admin/salas` no tienen un segmento con `:` bajo `/salas/` ni un `*`, y `GET /api/envivo/proximas` no está bajo `/salas`: las tres siguen arrancando sin sexto paso.
  - VIVO-1C02 suma `:id`, `:salaid`, `:sala_id` y `*` (no arrancan), además de los casos que sí arrancan.
  - Ninguna ruta existente se ve afectada: `git grep "/salas" 601332e -- backend/src frontend/src shared/src` no da nada.
- **H-02: cerrado.**
  - `traducirErrorPrisma(error, { alDuplicar, alFaltarReferencia })` existe así en `adapters/db/errores.ts`. `alFaltarReferencia` es opcional y traduce P2003 y 23503; lo usa FORO-01b.
  - VIVO-1C35 pide `400 VALIDACION` con el mismo texto de la validación previa, sin sala, sin invitaciones cambiadas y sin trabajo.
  - La razón para no bloquear la clase invitada es correcta: evita SQL propio y un segundo candado que alteraría el orden «sala primero» de §E4.3. La clase archivada en medio queda descrita como inofensiva.
- **H-03: cerrado** («trece», en las dos menciones).
- **La nota de 01e:** recoge mi matiz al pie de la letra (lo que el origen muestra **al vincular, una sola vez**; las grabaciones nuevas de la primera clase ya no llegan).
- **El texto de ESSENTIALS "Autorización"** (§E4.5) **y el párrafo en llano** (línea 18) son los míos, literales. Lo comprobé con un cotejo de cadenas contra mi sección anterior.

## Verificación del resumen del programador — ENVIVO-01c (2026-11-23)

Veredicto: **resumen ACEPTADO; el tester puede atacar** (primero repite el arranque y corre el frontend, como estaba previsto). Cada cifra coincide con mi corrida, que hice dos veces y sin intermitencia; cada prueba requerida tiene su caso; los archivos coinciden con "Se toca"; y `middleware/` cumple §E4.5 y H-01. Dejo un hueco de pruebas (M-01) y puntos de ataque con prioridad.

**Verificación propia:**
- Docker encendido y red de casa, con la autorización del humano de hoy; nadie más corría pruebas. Corrí una suite después de la otra: primero el backend (dos veces) y después el frontend.
- No corrí nada contra el proveedor ni contra la base local; 01c no lleva migración y `backend/prisma` no cambia frente a `601332e`.
- Mis búsquedas excluyeron `**/.env` y `**/.env.*`.
- `resumen-programador.md`: 1366 líneas, `11ae7724…` (sección "ENVIVO-01c — implementación" y "Corrección del arranque — 01c (VIVO-1C31)").

### Comandos y últimas líneas
| Qué | Comando (carpeta) | Salida | Última línea |
|---|---|---|---|
| build `shared` | `npm run build` (`shared/`) | 0 | `> tsc -p tsconfig.json` |
| lint backend | `npm run lint` (`backend/`) | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| build backend | `npm run build` (`backend/`) | 0 | `> tsc -p tsconfig.json` |
| selección backend, corrida 1 | `npx vitest run src/core/envivo src/core/eventos src/config src/adapters/live src/scripts src/middleware` + los 75 archivos de `scratchpad/programador-01c/lista-suite.txt` (`178b4745…`) | 0 | `Test Files  103 passed (103)` · `Tests  1723 passed (1723)` |
| selección backend, corrida 2 | el mismo comando | 0 | `Test Files  103 passed (103)` · `Tests  1723 passed (1723)` |
| lint frontend | `npm run lint` (`frontend/`) | 0 | `> tsc -b` |
| build frontend | `npm run build` (`frontend/`) | 0 | `✓ built in 813ms` |
| test frontend | `npx vitest run src/lib` (`frontend/`) | 0 | `Test Files  23 passed (23)` · `Tests  296 passed (296)` |

PA-07 en las dos corridas de la selección: los seis términos en 0 (sin control positivo: no es la suite completa).

### Cifras: resumen contra mi corrida
| Cifra | Resumen | Mi corrida |
|---|---|---|
| Selección backend | 103 / 1723, cero rojos (tres corridas tras la corrección del arranque) | 103 / 1723, cero rojos, dos corridas |
| Frontend `src/lib` | 23 / 296 | 23 / 296 |
| `VIVO-1C` en `vitest list` | 112 | 112 |
| Por archivo | `salas.test` 11, `middleware/index.test` 3, `guarda-sala` 8, `envivo-salas` 20, `envivo-salas-autorizacion` 66, `envivo-proximas` 4 | iguales |
| Archivos fuera de `docs/trabajo/` | 28 | 28 |
| `*.ataque` | solo las cuatro de los C-n | frente a `601332e` cambian exactamente `sesiones-y-cadena`, `lecturas-fx-r1`, `lecturas-fx-r2` y `errores-ch3-r2` (C-5 a C-8) |

### VIVO-1C31 (la corrección del arranque)
- **El diagnóstico es correcto.** Con una retenedora que hace `UPDATE`, la fila cambia de versión. Al confirmarse, las dos peticiones que esperaban vuelven a buscar la versión nueva (el re-chequeo de READ COMMITTED) y no conservan el orden de la cola. Con `SELECT … FOR UPDATE`, la fila no cambia de versión: la primera en espera la toma mientras todavía tiene el candado de tupla, y la segunda queda formada detrás de ella. Así el orden de llegada se conserva, igual que en `conFilaRetenida` y en las carreras de 01b del tester.
- **Cumple las reglas de pruebas.** `FOR UPDATE` en `test/` no es un bloqueo de tabla (el `NOWAIT` es para `LOCK TABLE`) ni el `FOR KEY SHARE` que se vigila en `src/`. La transacción lleva `timeout` explícito (30 s, mayor que la espera de 10 s) y `formadasDetrasDe` sobre esa fila. Lo confirman `higiene-de-pruebas` y la selección, en verde.
- **¿Orden fijo o invariante para cualquier orden?** **Se acepta el orden fijo.** La mutación S10 (borrar sin candado) solo produce el defecto cuando la edición va primero: el borrado leería el `trabajo_id` viejo y dejaría vivo el nuevo. Afirmar solo el invariante dejaría la mutación sin un camino determinista que la tumbe. Para el otro orden (borrar primero), el resultado `204` y `404` es trivialmente correcto, y la segunda parte del caso lo cubre con «borrar dos veces a la vez». Si el tester quiere, puede sumar el orden inverso como caso propio.
- **S11 y S12 (el candado y la relectura al editar), redundancia declarada: se acepta.** En una sala, a diferencia de una clase, el candado y el dato son la **misma** fila. El `updateMany` condicionado de la edición ya espera la fila que tiene la apertura, así que un candado previo y la relectura posterior se cubren entre sí. VIVO-1C30 los vigila como par (cae con los dos quitados), y el plan pide los dos (§E4.3). Al borrar, el candado sí es necesario por sí solo, y lo vigila S10 con VIVO-1C31.

### Contraste con el código
- **`middleware/` (carril sensible):**
  - **`require-invitacion.ts`:** `:salaId` ausente da `500 SALA_AUSENTE`; mal formado, `400 VALIDACION` «salaId: debe ser un identificador válido». Después llama a `buscarDatosDeInvitacion` (una sola consulta: `findFirst` con `claseId: null` y las invitaciones filtradas por invitación directa o por una clase con `archivadaEn: null`, donde la persona está inscrita o es maestra). Decide `evaluarInvitacion(perfil, datos, admiteAdmin)` y deja `request.sala = { id, relacion }`.
  - **El mismo `403 SIN_ACCESO_A_LA_SALA`** para una sala inexistente, ajena o el id de una sesión de clase: los fija S02, S06 y VIVO-1C13.
  - **El admin solo pasa si la ruta lo nombra:** `admiteAdmin` sale de `roles` (S03).
  - **`index.ts`:** `pertenencia: "invitacion"` y el paso con su marca; `enClaseArchivada` con `invitacion` lanza al construir; `decorateRequest("sala")`; `salaDe` exportado.
  - **`tipos.ts`:** `salaDe` lanza `500 SALA_AUSENTE`.
  - **`guarda-de-rutas.ts`:** `requireInvitacion` en `PasoDeLaCadena`; `tienePertenencia` sigue aceptando solo las dos marcas de clase; `TIENE_SALA_ID`, `segmentoDeSalaInvalido` y `SALAS_COMODIN` con la forma de H-01.
  - **El orden de la cadena:** el sexto paso queda en la misma posición, después de `requireRole`, así que el alumno restringido se detiene en `withAccess`.
  - **`requireMembership`, `requireOwnership`, `pertenencia.ts`, `with-access.ts` y `rutas-publicas.ts`:** sin cambios frente a `601332e`. `index.test.ts` solo suma tres casos.
- **Las siete rutas:**
  - 6 y 7 (`GET`/`POST /admin/salas`): `protegido({ roles: ["admin"] })`, sin sexto paso.
  - 8 a 10: `roles: ["admin"]` con `pertenencia: "invitacion"`.
  - 11: los tres roles con `invitacion`.
  - 12 (`GET /envivo/proximas`): estudiante y maestro, sin sexto paso.

  El handler no compara roles a mano: el rol en el aula sale de `rolEnLaSala(relacion)`, con la relación que dejó el sexto paso.
- **"No se toca":** `git diff --quiet 601332e` sin cambios en `core/envivo/entrada.ts`, `proveedor.ts`, `sesiones.test.ts`, `handlers/envivo/sesiones.ts`, `adapters/db/sesiones-en-vivo.ts`, el doble, `backend/prisma`, `adapters/live`, `scripts`, `test/setup.ts`, `adapters/auth`, `infra/` y los archivos de `middleware/` de antes. En `frontend/` cambian solo las 2 líneas de C-8.
- **Las tres lecciones de 01b (§E4.3):**
  - editar y borrar toman `bloquearSala` (un `updateMany` de `actualizado_en`) **antes** de leer `trabajo_id`, `abierta_en` y la versión;
  - si la escritura condicionada no toca filas, se relee y decide `motivoSinFilasAfectadas(fila, "sala")`;
  - el cursor de `GET /admin/salas` lee la fila con `claseId: null` y pasa por `comprobarPosicionDelCursor` con el momento.
- **H-02 (VIVO-1C35):** el `createMany` de invitaciones va por `traducirErrorPrisma(..., { alDuplicar, alFaltarReferencia })` y da `400 VALIDACION` con el texto de la validación. La transacción no deja nada, y lo vigila S16.
- **`proximas.ts`:** un `$queryRaw` etiquetado y parametrizado con `UNION ALL`, en E6.
  - Las clases del usuario salen de `inscripciones (usuario_id, …)` y de `maestros_de_clase (maestro_id, …)`, solo activas.
  - Las sesiones de clase usan `(clase_id, termina_en)`; las salas, el parcial `…_salas_termina_en_idx`, con un `EXISTS` sobre `invitaciones_de_sala (sesion_id)`.
  - `LIMIT 20`, sin consultas en un ciclo, y `termina_en >= ahora` con `inicio <= ahora + 7 días` (§E2.2).
- **Regla 3 y lo que sale en las respuestas:** ninguna respuesta lleva estado de pago, restricción, correo, `meetingId` ni `trabajoId` (VIVO-1C08b, VIVO-1C14, S17 y S18). Los invitados llevan nombre y rol.
- **Las restricciones vigiladas y C-20:** en verde en la selección.
  - `core/envivo/salas.ts` solo importa de `core/` y de `@campus/shared` (ATQ-VIVO-30).
  - `adapters/db/salas.ts` no tiene SQL propio (E6 suma solo `proximas.ts`).
  - Ningún `.addHook(` en `require-invitacion.ts`.
  - C-6 dice «treinta y dos» lecturas, con `salas.ts:2`.
- **Las pruebas requeridas:** VIVO-1C01 a 1C08 y 1C30 a 1C35 tienen su caso con el título del resumen, y la plantilla 1C09 a 1C15 tiene 66 casos por ruta y actor.

### Mis mutaciones (en "Se toca"; guion propio en `scratchpad/manager-01c-mut/`; restauradas idénticas con `filecmp`)
| Id | Ancla → cambio | Resultado |
|---|---|---|
| MC1 | `adapters/db/proximas.ts`: quitar `AND c.archivada_en IS NULL` de la rama de `maestros_de_clase` | **nada cayó** (`Tests  4 passed (4)`): M-01 |
| MC2 | `adapters/db/salas.ts`: quitar la invitación por una clase donde la persona es **maestra** (`{ maestros: { some: … } }`) | cayeron VIVO-1C06a y VIVO-1C14 ruta 11 (el maestro) |

### Hallazgos
- **M-01 (hueco de prueba, para el tester).** VIVO-1C07a prueba que el alumno no ve las clases en vivo de una clase archivada, pero ningún caso lo prueba para el **maestro**. MC1 quita el filtro de clase activa en la rama de `maestros_de_clase` y los 4 casos de `envivo-proximas` siguen en verde. Con eso, un maestro vería en «Próximas» las sesiones de su clase archivada y las salas que invitan a esa clase, aunque no pueda entrar (la clase archivada no invita y la ruta 5 está cerrada).
  - El código hoy es correcto; falta el caso que lo vigile: «el maestro no ve las de su clase archivada ni las salas que la invitan».

**Puntos de ataque, en orden:**
1. **Editar una sala que invita a la clase X mientras se borra definitivamente X.**
   - La edición toma la sala y borra sus invitaciones (incluida la de X), y al crear las nuevas pide `KEY SHARE` sobre X.
   - El borrado toma X `FOR UPDATE` y, en cascada, quiere borrar las invitaciones a X que la edición tiene tomadas.
   - Es un posible interbloqueo (`40P01`) que acabaría en 500 en una de las dos. Esperado: ningún 500. Es vecino de H-02, que cubre el orden «validar, después borrar», no este.
2. **M-01:** el maestro y una clase archivada en «Próximas».
3. **La lista de salas con sus invitados completos** (decisión 3): una página de 100 salas, cada una con hasta 250 invitados. Medir que no hay N+1 y que la respuesta sigue siendo válida.
4. **Editar una sala con una clase invitada que se archivó** (decisión 6): `400` con el texto de la validación, sin escribir nada.
5. **La guarda:**
   - `/Salas/:id` y `/SALAS/*`: find-my-way distingue mayúsculas, y las expresiones de H-01, igual que las de `/clases/`, no;
   - `/salas/:salaId-:x`;
   - una ruta con `:salaId` bajo otro prefijo que no sea `/salas/`.
6. **La entrada a una sala:** el maestro de una clase invitada que se archiva entre dos peticiones; un alumno dado de baja de la clase invitada entre dos peticiones.
7. **VIVO-1C31 en el orden inverso** (borrar primero), como caso propio del tester, si quiere fijarlo.

### Arbitraje de las 11 decisiones
1. **`evaluarInvitacion` devuelve `AppError | null` y la relación sale aparte (`relacionConLaSala`):** aceptada; es el mismo reparto que en las clases.
2. **`buscarDatosDeInvitacion` devuelve `{ invitado }` o `null`, con `take: 1`:** aceptada.
3. **La lista de salas trae los invitados completos:** aceptada.
   - El tamaño está acotado: cada sala tiene como máximo 250 invitados (50 clases y 200 personas), la página es de 1 a 100 (20 por omisión) y Prisma resuelve la relación con un `IN` por página, sin N+1.
   - **Nota para la enmienda de arranque de 01h:** si la tabla solo muestra cuántos invitados hay, conviene que la lista devuelva conteos y que el detalle (ruta 8) traiga los invitados. Lo decide 01h con su tabla; hoy no es un problema.
4. **`salaSchema` lleva siempre `version` y `puedeIniciar: true`:** aceptada (solo lo ve el admin).
5. **«Iniciar ahora» también en una sala:** aceptada; es la misma regla de RF-40 y de §D-4. **Nota para 01h:** el formulario de la sala lleva «Iniciar ahora», como el de la clase.
6. **Editar vuelve a validar todos los invitados:** aceptada. Es lo seguro: no quedan guardadas invitaciones inválidas. **Nota para 01h:** si falla por una clase que se archivó, la pantalla debe decir cuál quitar. La API devuelve el texto general de §D-4; 01h decide si basta.
7. **«`:salaId` junto a `:claseId`» sin código propio:** aceptada. Una ruta lleva un solo sexto paso, cada regla exige uno distinto y VIVO-1C02g lo fija para los tres sextos pasos.
8. **`enClaseArchivada` con `invitacion` lanza al construir:** aceptada.
9. **Los textos de «sin invitados» y «repetido» en `shared/`:** aceptada. Nota de estilo, sin cambio ahora: «Invita al menos a una clase o a una persona» va sin punto final; el tono de `DESIGN.md` §9 se revisa en 01h con el formulario.
10. **«Próximas» mapea las filas en el handler:** aceptada.
11. **Los ids de la plantilla, de 1C09 a 1C15:** aceptada.

**Lo que el programador deja para 01d** (el orden sala y después grabación, el sondeo que incluye las salas, y `borrarSala` con grabaciones, que quedan sin sesión por el `SET NULL`) y **VIVO-1C34** (que lee `handlers/envivo/salas.ts`): van al inventario de la enmienda de arranque de 01d.

## Arbitraje de la ronda 1 — ENVIVO-01c (2026-11-23)

Por lectura de `reporte-tester.md` (líneas 1198-1310) y del código de `adapters/db/salas.ts` y `bloqueo-clase.ts`, sin correr suites.

### 1. El remedio de T-10: opción (c), reemplazar las invitaciones por diferencia (no (a) ni (b))
**La causa.** La edición toma la fila de la invitación a X (`deleteMany` de **todas** las invitaciones) y después pide X por la llave foránea (`createMany`). El borrado definitivo toma X primero y después, en cascada, sus invitaciones. Es un orden inverso, y forma un ciclo.

**El remedio elegido (c).** Con la sala ya bloqueada (`bloquearSala`), se leen sus invitaciones actuales, en una consulta, y:
1. se crean **primero** solo las que entran (`createMany`);
2. se borran **después** solo las que salen (`deleteMany` por sus ids);
3. las que se conservan **no se tocan**.

**Por qué no hay ciclo en ningún caso:**
- **X se conserva** (el caso de ATQ-VIVO-C01): la edición no toca la invitación a X ni pide X. El borrado avanza sin esperar a la edición, y la edición responde 200. Al confirmarse el borrado, la cascada se lleva esa invitación.
- **X solo entra:** la edición pide X (`KEY SHARE`) **antes** de tomar ninguna fila de invitación. Si el borrado tiene X, la edición espera; al confirmarse el borrado, la llave foránea falla y responde el `400 VALIDACION` de H-02. Si la edición tomó X primero, es el borrado el que espera, y su cascada se lleva después la invitación nueva. En ningún caso un lado espera algo que el otro tiene.
- **X solo sale:** la edición toma la invitación a X, pero ya no pide X. El borrado espera esa fila, la edición confirma y el borrado sigue.
- **Sale X y entra Y, con X e Y borrándose a la vez:** el orden «crear primero» es el que lo salva. La edición espera Y sin tener todavía ninguna fila de X, así que el borrado de X no la espera.

**Por qué no (a)** (tomar las clases invitadas con `bloquearClase`, ordenadas):
- `bloquearClase` responde `403 SIN_ACCESO_A_LA_CLASE` si la clase ya no existe (`bloqueo-clase.ts:20`): es el código equivocado para una sala.
- Además mueve `actualizado_en` de cada clase invitada.
- Tomar hasta 100 clases exige una consulta por clase dentro de un ciclo (prohibido por la regla 4) o un `SELECT … ORDER BY id FOR SHARE` con SQL propio, contra «`salas.ts` sin SQL propio» de §E4.1.
- Suma a las salas un candado de clase que §E4.3 descartó a propósito.

**Por qué no (b)** (reintentar o traducir `P2034`): el interbloqueo seguiría ocurriendo en PostgreSQL, dejaría un `40P01` en el log cada vez, y esconde el defecto en lugar de quitarlo.

**¿Cambia el plan?** Una línea de enmienda, técnica y sin decisión del humano: no cambia nada que el humano aprobó (ni rutas, ni textos, ni códigos, ni el esquema). Hoy §D-4, "Sala nueva o editada", dice «editar: `deleteMany` y `createMany`». C-7 no cambia: borrar las invitaciones que salen sigue siendo `invitacionDeSala.deleteMany`.

**El texto exacto para §E4.3**, como viñeta nueva después de la del candado (lo lleva el orquestador al arquitecto):
> «**Editar reemplaza las invitaciones por diferencia (arbitraje de la ronda 1 de 01c; T-10).** Con la sala ya bloqueada, se leen sus invitaciones actuales (una consulta); se crean **primero** solo las que entran (`createMany`) y **después** se borran solo las que salen (`deleteMany` por sus ids); las que se conservan no se tocan. Así la edición nunca toma la fila de una invitación a una clase y luego pide esa clase por la llave foránea, que es el orden inverso al del borrado definitivo de una clase (la clase primero y después, en cascada, sus invitaciones): no hay ciclo. Si una clase que entra se borró en medio, la llave foránea da el `400 VALIDACION` de H-02. Esto precisa lo que §D-4 decía con «editar: `deleteMany` y `createMany`».»

**Los hermanos que el programador debe cubrir.** Cada uno lleva su caso, con `formadasDetrasDe`, un `timeout` explícito y sin contar datos globales. Ninguno termina en 500 ni deja un `40P01` en el log.
1. **Editar con X conservada contra borrar X** (ATQ-VIVO-C01): 200. Al terminar, X y su invitación ya no existen.
2. **Editar con X solo en la lista nueva contra borrar X:** el `400 VALIDACION` de H-02. La sala y sus invitaciones de antes quedan intactas, y no se encola nada.
3. **Editar con X solo en la lista vieja contra borrar X:** 200, y el borrado termina después.
4. **Editar con salida de X y entrada de Y**, contra borrar X y contra borrar Y: los resultados de los casos 3 y 2, respectivamente.
5. **Crear contra borrar X:** ya es VIVO-1C35a (400). Solo se afirma, además, que no hay `40P01`.
6. **Dos ediciones de la misma sala a la vez:** `bloquearSala` las pone en serie. La segunda calcula la diferencia sobre lo que confirmó la primera, porque lee las invitaciones **después** del candado. Al final quedan exactamente los invitados de la segunda.
7. **Editar contra dar de baja a una persona invitada:** sin ciclo. La baja es un `UPDATE` de `activo`, compatible con el `KEY SHARE` de la llave foránea. La cascada por `usuario_id` solo existe al borrar un usuario, y en producción no se borran usuarios. La diferencia se aplica igual a las personas. No hace falta caso; ver O-26.
8. **Borrar la sala contra borrar X:** sin ciclo, como vio el tester. No hace falta caso.
9. **La entrada:** escribe en su propia fila y no pide ninguna clase. No le aplica.
10. **Nota para 01e:** el borrado con grabaciones y vínculos sigue el mismo principio: la clase primero y después lo que cuelga de ella. Toda escritura que toque filas que cuelgan de una clase y después pida esa clase por llave foránea es un ciclo en potencia. Va a la enmienda de arranque de 01e.

### 2. PA-07: debe quedar en 0
Con (c) no hay interbloqueo: **no se admite ningún `40P01`** como permitido. ATQ-VIVO-C01 sigue provocando la misma carrera, pero ya sin ciclo, y la edición responde 200.
- Si tras el remedio aparece un `40P01` o un «Error no controlado» de esa carrera, es un hallazgo de la ronda 2.
- La lista de permitidos de PA-07 (los `P2028` de `servicio-ocupado` y `cuentas-r3`) no cambia.

### 3. T-11: va al programador
VIVO-1C32b es su prueba. Recorre la lista global de `GET /admin/salas`, así que depende de lo que otros archivos escriben al mismo tiempo, contra §E4.2 (2). La conducta del código (`400` ante un cursor que cambió) es la correcta.
- **Remedio:** la prueba parte de una sala marcadora propia como cursor, con inicios lejanos que ningún otro archivo usa (como ATQ-VIVO-C03 y C07), o recorre solo el tramo de sus propias salas. Lo que afirma no cambia: cada sala suya aparece una sola vez, en su lista y en su orden.
- **Hermanos:**
  - VIVO-1C32a (el cursor de próximas): se revisa que use solo salas propias como cursor y que no dependa de la página global.
  - VIVO-1C14, ruta 6: lee una página global y debe afirmar solo campos, nunca la presencia de sus salas. Se revisa.
  - En 01b no hay recorridos globales: sus listas son por clase.
  - **Para 01d:** `GET /admin/grabaciones` es otra lista global. Su enmienda de arranque pide la misma regla: una marcadora, nunca el recorrido completo.

### 4. O-26 a O-28
- **O-26** (la persona invitada se da de baja a media edición y queda invitada): **aceptada**. Una cuenta inactiva no inicia sesión, y la próxima edición la rechaza al validar.
- **O-27** (la guarda distingue mayúsculas en `/salas/`): **aceptada como patrón previo**, porque `/clases/` hace lo mismo. Es pendiente con destino: el retiro de compatibilidad e higiene antes de DEPLOY (comparar las dos rutas sin distinguir mayúsculas, con su caso).
- **O-28** (≈ 2 MB por página de 100 salas llenas): **nota para la enmienda de arranque de 01h**, junto con la decisión 3: conteos en la lista e invitados en el detalle. El tamaño ya está acotado por los límites de invitados y de página.

## Revisión final — ENVIVO-01c (2026-11-23)

Veredicto: **CAMBIOS REQUERIDOS**, por un solo problema que bloquea y es de documentación: **M-01**, una viñeta desactualizada en `backend/src/adapters/README.md`.
- El código, las pruebas, las dos suites completas, el plan, ESSENTIALS y "No se toca" están bien.
- Cuando el programador corrija M-01, verifico solo ese diff y el `lint` del backend, sin repetir las suites. Con eso, 01c queda **APROBADO** y los textos del cierre (punto 7) sirven tal cual.
- Hay un problema que no bloquea (M-02, la precondición de ATQ-VIVO-C01) y resolví O-29.

**Verificación propia:**
- Docker encendido y red de casa, con la respuesta del humano de hoy (2026-11-23); nadie más corría suites (sin procesos de `vitest` antes de cada corrida).
- Corrí una suite después de la otra, nunca a la vez:
  1. `build` de `shared/`;
  2. el backend completo;
  3. las comprobaciones puntuales de O-29 y mis mutaciones;
  4. el frontend completo.
- No corrí nada contra el proveedor. Contra la base local corrí solo `prisma migrate status`.
- §E1.4: no leí, busqué ni listé ningún `.env*`.
- La sonda de O-29 leyó solo el PostgreSQL desechable de Testcontainers (etiqueta `org.testcontainers`), nunca el de `infra/`.

### 1. Suites completas
| Qué | Comando (carpeta) | Salida | Última línea |
|---|---|---|---|
| build `shared` | `npm run build` (`shared/`) | 0 | `> tsc -p tsconfig.json` |
| lint backend | `npm run lint` (`backend/`) | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| build backend | `npm run build` (`backend/`) | 0 | `> tsc -p tsconfig.json` |
| test backend | `npm run test` (`backend/`) | 0 | `Test Files  330 passed (330)` · `Tests  4072 passed (4072)` · `Duration  241.03s` |
| lint frontend | `npm run lint` (`frontend/`) | 0 | `> tsc -b` |
| build frontend | `npm run build` (`frontend/`) | 0 | `✓ built in 1.11s` |
| test frontend | `npm run test` (`frontend/`) | 0 | `Test Files  382 passed (382)` · `Tests  9008 passed (9008)` · `Duration  514.88s` |

**La diferencia con el cierre de 01b** (backend 323 / 3926; frontend 382 / 9008):
- **Backend: +7 archivos y +146 casos.**
  - Los archivos nuevos son cinco del programador (`core/envivo/salas.test.ts`, `guarda-sala`, `envivo-salas`, `envivo-salas-autorizacion` y `envivo-proximas`) y las dos `*.ataque` del tester (`envivo-01c-r1` y `-r2`).
  - Lo cuenté con `npx vitest list` de esos siete archivos y de `middleware/index.test.ts`: 119 `VIVO-1C` (12 + 3 + 8 + 26 + 66 + 4), 13 `ATQ-VIVO-C` y 14 `ATQ-VIVO-D`, que suman 146. 3926 + 146 = 4072.
  - `middleware/index.test.ts` ya existía y suma 3 casos.
  - Los C-n y E6 cambian líneas, no cuántos casos hay.
- **Frontend: sin cambio.** 01c solo agrega dos líneas al `INVENTARIO` de `errores-ch3-r2` (C-8), que no suman casos.

**PA-07 sobre la salida completa del backend:**
- **Conteo:** `40P01` 0 · `deadlock detected` 0 · `could not serialize` 0 · `too many clients` 0 · `"Error no controlado"` 10 · `"code":"P2028"` 5. Es igual que en 01b, también en cómo se reparten los mensajes. **Ningún `40P01` nuevo.**
- **Control positivo:** están los tres `P2028` de `servicio-ocupado` (`POST /api/auth/cambiar-contrasena`, `/refrescar` y comentar en una publicación), atribuidos por proceso y `requestId` a su petición.
- Los otros dos `P2028` son los permitidos de `cuentas-r3` (`login` y `restablecer`).
- Los 10 «Error no controlado» son el inventario: `login` ×6, `archivos` ×2, `publicaciones` ×1 y «boom» (`/api/prueba/error-comun`).
- **PA-07 limpia.**

### 2. Las correcciones de T-10 y T-11, contra el código

**T-10: el remedio es el del arbitraje.**
- `reemplazarInvitaciones` (`adapters/db/salas.ts`) corre después de `bloquearSala` y del `updateMany` condicionado de la sala, así que el orden «sala, después invitaciones» se conserva. Hace cuatro pasos:
  1. lee las invitaciones actuales en una consulta (índice `invitaciones_de_sala_sesion_id_idx`);
  2. calcula la diferencia con `diferenciaDeInvitados` (`core/envivo/salas.ts`, pura, sin importaciones nuevas, en verde con ATQ-VIVO-30);
  3. crea **primero** solo las que entran, con `crearInvitaciones`, que no hace nada si la lista viene vacía y conserva la traducción de H-02;
  4. borra **después**, por id y con `sesionId`, solo las que salen.
- Las que se conservan no se tocan. No hay SQL propio ni bloqueo de las clases invitadas, y no se captura `P2034`.
- Los conjuntos están acotados: 50 clases y 200 personas por sala.
- **El «gancho» no es código de producción.** `ejecutorConGancho` vive en `backend/test/ayudas-envivo.ts` y entra por el parámetro `ejecutor` que los adaptadores ya aceptaban. Los handlers nunca lo pasan. Coincido con el tester.

**T-11:** VIVO-1C32b parte de una sala marcadora propia en cada lista (inicios al azar entre 400 y 700 días). Afirma lo mismo que antes: cada sala propia aparece una sola vez, en su lista y en su orden.

| # | Hermano (arbitraje, §E4.3) | Caso que lo cubre | Comprobado |
|---|---|---|---|
| 1 | Editar con X conservada contra borrar X | **ATQ-VIVO-D02a «X conservada»** (r2): la edición responde 200 con X tomada `FOR UPDATE`; después X se borra y las invitaciones quedan exactas. ATQ-VIVO-C01 ya no ejerce la carrera (M-02, abajo) | Sí |
| 2 | X solo en la lista nueva | VIVO-1C36a y D02a «entra»: `400 VALIDACION` de H-02; la sala, sus invitaciones, su versión y su trabajo quedan intactos | Sí |
| 3 | X solo en la lista vieja | VIVO-1C36b (gancho después del `deleteMany`: el borrado espera esa fila) y D02a «sale» | Sí |
| 4 | Sale X y entra Y | VIVO-1C36c (contra borrar X), VIVO-1C36d (contra borrar Y, y con las dos borradas en la misma transacción) y D02b en los dos órdenes | Sí; mi MF1 (borrar antes de crear) tumba 1C36d y los dos D02b |
| 5 | Crear contra borrar X | VIVO-1C35a afirma `codigo` `VALIDACION` y el texto de H-02, así que un `P2034` lo pondría en rojo | Sí |
| 6 | Dos ediciones de la misma sala | VIVO-1C36e y D03a/D03b. La MT-6 del tester (sin `bloquearSala`) tumba D03b | Sí |
| 7 | Editar contra dar de baja a una persona | Sin caso. La baja es un `UPDATE` de `activo`, compatible con el `KEY SHARE` | Razón válida (O-26) |
| 8 | Borrar la sala contra borrar X | D02d (204, el tester lo escribió de todos modos) | Sí |
| 9 | La entrada | No aplica. Escribe `abierta_en` en su propia fila y no pide ninguna clase | Leído en el código |
| 10 | Nota para 01e | §E4.7 del plan | Sí |

**Mis mutaciones** (en "Se toca"; guion en `scratchpad/manager-01c-final-mut/`; copia, ancla única, restauración comprobada con `filecmp`; SHA-256 de `adapters/db/salas.ts` `2269feee…e064` y de `core/envivo/salas.ts` `b1f766e3…1ab7`, iguales antes y después):

| Id | Ancla y cambio | Cayó |
|---|---|---|
| MF1 | `adapters/db/salas.ts`: borrar las que salen **antes** de crear las que entran | VIVO-1C36d y los dos ATQ-VIVO-D02b (`3 failed`) |
| MF2 | `core/envivo/salas.ts`: las clases que entran son todas las pedidas, sin descontar las conservadas | VIVO-1C36g, 1C04b, 1C31, 1C36e, 1C36f, D01a, D01b, D01d y D03b (`9 failed`) |
| MF3 | `adapters/db/salas.ts`, cursor de `listarSalas`: `{ inicio, id: { gt: id } }` pasa a `gte` (repite la fila del cursor en un empate) | VIVO-1C32b (`1 failed`): la prueba de T-11 sigue vigilando el orden con empates |

**O-29: lo resolví, y la lectura del tester no era correcta.**
- **Con X conservada, la edición no espera a nadie.** No toca la fila de X ni la invitación a X, y no pide X por ninguna llave foránea:
  - la sala tiene `clase_id` nulo y su `updateMany` no cambia llaves;
  - no se crea ninguna invitación a X.
- **El borrado de X tampoco espera a la edición.** Su cascada solo toma las invitaciones a X, y borrar una fila hija no toma la fila de la sala.
- **No hay ciclo posible en ningún orden.**
- **Evidencia de tres fuentes:**
  - Corrí ATQ-VIVO-C01 sola con `--reporter=verbose`: tarda **10 519 ms**, y la edición responde 200 en **64 ms** (log de la petición). ATQ-VIVO-D02a «X conservada» tarda 753 ms.
  - Una sonda de solo lectura sobre el PostgreSQL desechable de esa corrida (`pg_stat_activity` cada ~30 ms, unas 700 muestras) no vio ningún proceso en espera de un bloqueo.
  - El bucle de la retenedora de C01 agota sus 10 s sin ver a nadie formado. Su `expect(formada…).toBe(true)` falla **dentro** de la transacción. El `.catch(() => undefined)` de esa transacción se traga el fallo: la retenedora hace rollback y **X nunca se borra**. La prueba solo afirma «no 500», y pasa.
- El tester leyó el verde como «la edición queda formada». No es así: con el código corregido la precondición falla en silencio. Ver M-02.
- **C01 conserva su valor como guarda de regresión.** Con el remedio deshecho (MT-4 del tester), la edición sí espera X, la carrera ocurre y vuelve el 500.

### 2b. Verificación del resumen de la corrección de la ronda 1 (no se hizo antes del ataque)
El resumen de la corrección pasó al tester sin mi verificación, y `manager.md` la pide antes de cada ataque (la registro en la medición). La hago aquí, contra mi corrida:

| Cifra | Resumen | Mi verificación |
|---|---|---|
| Casos `VIVO-1C` | 119 (112 + 7) | 119 en `npx vitest list` de los seis archivos (`salas.test` 12, `middleware/index.test` 3, `guarda-sala` 8, `envivo-salas` 26, `envivo-salas-autorizacion` 66, `envivo-proximas` 4) |
| Casos nuevos | VIVO-1C36a a 1C36g | Existen con el título exacto del resumen (seis en `envivo-salas`, uno en `salas.test`) |
| Selección | 104 / 1743 | Cuadra: 103 / 1723 de mi verificación anterior, más la `*.ataque` de la r1 (13) y los 7 nuevos. La suite completa los incluye en verde |
| Mutación T10a | cae 1C36d | Mi MF1, equivalente, tumba 1C36d |
| Archivos | 29, con 4 cambiados | Los 4 que dice, dentro de "Se toca" |

### 3. El plan, ESSENTIALS, `AGENTS.md`, "Se toca", "No se toca" y V-01

**`plan.md`:**
- 1544 líneas, SHA-256 `fd126ba2…4502`.
- `git diff --no-index` contra `envivo01/plan-antes-arbitraje-t10.md` (`d72f8676…bd1dc`, 1535 líneas) da 4 hunks:
  - la fila de la tabla de §E4;
  - la viñeta de §E4.3 con cuatro subviñetas;
  - tres notas de §E4.7;
  - la marca en la frase de §D-4 "Sala nueva o editada" (1 línea reemplazada).
- La viñeta de §E4.3 es **mi texto literal** del arbitraje.
- Las subviñetas y las notas resumen fielmente mis puntos 1 a 4: por qué no (a) ni (b), PA-07 en 0, los hermanos con su caso, las notas para 01d, 01e y 01h, y «sin choques».
- Nada más cambia: **solo el arbitraje**.

**`docs/ARCHITECTURE-ESSENTIALS.md`:**
- 159 líneas, SHA-256 `667a8d4d…1803`.
- Contra `envivo01/ESSENTIALS-antes-01c.md` (`13e9b26d…af18`, idéntica a la de `601332e`), 2 hunks:
  - la viñeta nueva, con **el texto autorizado, literal**, después de la de `requireMembership`;
  - en la línea de la cadena, `6. requireMembership / requireOwnership / requireInvitacion`.
- Ese segundo cambio no es texto literal, pero es la forma mínima y correcta de decir «el paso 6 suma una tercera variante» (§E1.2, 6b, aprobado). Lo acepto.

**El resto:**
- **`AGENTS.md`:** `78da2a32…f03a`, el hash esperado.
- **"Se toca" (28) y "No se toca" contra `601332e`:** frente a `601332e` cambian 18 archivos versionados de los paquetes y hay 12 nuevos. Son exactamente:
  - los 28 de §E4.6;
  - las dos `*.ataque` nuevas del tester.

  Fuera de los paquetes solo cambia ESSENTIALS; `docs/trabajo/DEPLOY-investigacion-vps.md` es del humano y no entra.
- **Sin cambios** frente a `601332e` (`git diff --quiet`): `backend/prisma`, `infra/`, `.claude/`, `frontend/src/features`, los `package.json`, `package-lock.json`, `CLAUDE.md`, `docs/DESIGN.md`, `PRD.md`, `ARCHITECTURE.md` y `ESTADO.md`.
- **No se tocaron** `adapters/auth`, `with-access.ts`, `require-membership.ts`, `require-ownership.ts`, `pertenencia.ts`, `rutas-publicas.ts` ni `core/envivo/entrada.ts`.
- **`prisma migrate status`** (base local, solo lectura, sin copiar la URL): «22 migrations found in prisma/migrations» y «Database schema is up to date!».
- **V-01:** 327 `*.ataque`, con mi lista (`scratchpad/final-01c/v01-manager.txt`) idéntica a `envivo01/v01-envivo-01c-r2.txt` (`7cdba0d6…ab63`).
  - En `601332e` había **325**. Frente a esa base cambian exactamente las cuatro de los C-n (`sesiones-y-cadena` +17/−1, `lecturas-fx-r1` +4/−1, `lecturas-fx-r2` +3/−1 y `errores-ch3-r2` +2), y se suman las dos del tester (`envivo-01c-r1` y `-r2`).
  - Quedan 321 idénticas: el «323» del mensaje del orquestador es un desliz de conteo, sin efecto.
  - El programador no modificó, saltó ni borró ninguna `*.ataque`.

### 4. Definición de terminado de 01c (carril sensible)
- **Cumple el requisito (RF-75, las salas del administrador, con la opción (a) de quién entra; y «Próximas», DH-13 a).**
  - Las siete rutas (6 a 12) están completas:
    - crear, leer, listar, editar y borrar una sala;
    - la entrada (moderador el admin, asistentes los invitados, con el cupo);
    - «Próximas» de alumno y maestro.
  - Una sala abierta no se cambia ni se borra.
- **Capas y middleware:**
  - Las siete rutas llevan `protegido()` con la cadena completa:
    - 6 y 7 (`GET` y `POST /admin/salas`): `roles: ["admin"]`, sin sexto paso;
    - 8 a 10: admin más `requireInvitacion`;
    - 11: los tres roles más `requireInvitacion`;
    - 12: estudiante y maestro, sin sexto paso.
  - Ninguna verificación de rol, propiedad o invitación se escribe a mano: el rol en el aula sale de `rolEnLaSala(relacion)`.
  - Las pruebas de autorización son los 66 casos de la plantilla (VIVO-1C09 a 1C15, por ruta y actor: rol incorrecto, sala ajena, alumno restringido, sin campos prohibidos), más VIVO-1C13 y la guarda.
  - `core/envivo/salas.ts` solo importa de `core/` y `@campus/shared`.
- **`requireInvitacion` y la guarda (H-01):**
  - el mismo `403 SIN_ACCESO_A_LA_SALA` para una sala inexistente, ajena o el id de una sesión de clase;
  - el admin pasa solo si la ruta lo nombra;
  - `TIENE_SALA_ID`, `segmentoDeSalaInvalido` y `SALAS_COMODIN`, con sus casos en `guarda-sala` y en `middleware/index.test.ts`.
- **`requireMembership`, `requireOwnership` y toda ruta existente conservan su conducta.**
  - Sus archivos no cambian.
  - `tienePertenencia` sigue aceptando solo las dos marcas de clase.
  - En verde en la suite completa: las vigiladas de §E4.6 (`clases-archivadas-r1` ADM-T1A09, `clases-archivadas-matriz`, `gestion-clases-autorizacion` PR-2A24 con `RUTAS_PUBLICAS` en 10 y `movimientos-inscripcion` PR-B16g), las trece de ENVIVO y C-5.
- **Regla 3:** ninguna respuesta lleva `estadoPago`, `accesoRestringido`, correo, `meetingId` ni `trabajoId` (VIVO-1C08b, VIVO-1C14 y las r1 del tester).
- **Regla 4:**
  - **`listarSalas`:** índices parciales de salas (`inicio DESC, id DESC` y `termina_en`), página de 1 a 100 y cursor con posición.
  - **`leerSala`, editar y borrar:** llave primaria.
  - **Invitaciones:** `sesion_id`, sin N+1 (Prisma resuelve la relación con un `IN` por página).
  - **`proximas.ts`:** un `$queryRaw` etiquetado y parametrizado, con `(clase_id, termina_en)`, `invitaciones_de_sala (sesion_id)` y `LIMIT 20`.
  - **`buscarDatosDeInvitacion`:** una consulta con `take: 1`.
  - **Las escrituras compuestas** van en una transacción.
- **Reglas 5 y 8:** crear, editar (si cambia el inicio) y borrar encolan o cancelan `CLASE_POR_COMENZAR` con el `sql` de la transacción, y el trabajo se lee después del candado (VIVO-1C30, 1C31 y 1C04b).
- **Regla 7:** el `inicio` entra en ISO con zona y sale con `toISOString()`.
- **`lint`, `build` y `test`:** en verde, arriba.
- **Sin migración:** `backend/prisma` sin cambio.
- **Sin cambios de infraestructura ni de configuración:** `infra/` y los `.env.example` no cambian.
- **Documentos:** ESSENTIALS "Autorización" está aplicado. De los tres README, `middleware/README.md` y `handlers/README.md` están al día. **`adapters/README.md` describe todavía la edición de antes de T-10** (M-01, abajo).

### Problemas que bloquean
#### M-01: `adapters/README.md` describe todavía la edición anterior a T-10
- **Dónde:** `backend/src/adapters/README.md`, sección «Las salas del administrador en `db/salas.ts`…», viñeta «Los invitados»: «Editar reemplaza las invitaciones (`deleteMany` y `createMany`) en la misma transacción.».
- **Por qué importa:** el arbitraje de T-10 es justo una regla de orden de bloqueo. Este README es donde la leerán 01d y 01e (las grabaciones de una sala y el borrado con vínculos, §E4.7). Hoy dice lo contrario de lo que hace el código y de lo que fijan §E4.3 y §D-4. La definición de terminado pide los documentos al día, y el archivo es de "Se toca".
- **Qué se espera:** el texto debe decir lo que hace `reemplazarInvitaciones`:
  - con la sala bloqueada, crea primero solo las invitaciones que entran;
  - borra después, por id, solo las que salen;
  - no toca las que se conservan;
  - así no forma un ciclo con el borrado definitivo de una clase invitada (T-10).

  Lo corrige el programador. Basta con `npm run lint` del backend (Prettier revisa los `.md`; ninguna prueba lee ese README). Yo verifico el diff y el `lint`, sin repetir las suites.
- **Hermanos que revisé:**
  - el comentario de `editarSala` en `salas.ts` («reemplaza las invitaciones») es genérico y correcto;
  - `handlers/README.md` y `middleware/README.md` no hablan del orden de escritura;
  - ESSENTIALS y `ARCHITECTURE.md` no cambian en 01c.

### Problemas que no bloquean
#### M-02: ATQ-VIVO-C01 ya no ejerce la carrera y se traga su precondición
- **Dónde:** `backend/test/envivo-01c-r1.ataque.test.ts:104-139`. `expect(formada, "Precondición…").toBe(true)` va dentro de la transacción de la retenedora, y esa transacción termina en `.catch(() => undefined)`.
- **Por qué importa:**
  - Con el código corregido, la edición no espera X (O-29). La precondición falla sin decirlo y la retenedora hace rollback sin borrar X. La prueba gasta 10 s y solo afirma «no 500».
  - Va contra `AGENTS.md`, "Pruebas": una precondición que falta hace fallar la prueba, con su mensaje.
  - No bloquea por tres razones:
    1. el hermano 1 lo cubre ATQ-VIVO-D02a «X conservada», que sí borra X y afirma el resultado;
    2. C01 sigue tumbándose con el remedio deshecho (MT-4);
    3. la prueba es una `*.ataque`, del tester, y ya no se puede cambiar en esta subentrega sin otra ronda.
- **Qué se espera:** un C-n con texto literal en la enmienda de arranque de 01d, que aplica el tester en su ronda 0. Hay dos salidas válidas:
  - **Arreglar C01:** que no se trague la precondición. Por ejemplo, con el patrón de D02a: deja de esperar cuando la edición terminó, borra X después y afirma el resultado.
  - **Declararla redundante con D02a**, con su mecanismo.

  Elige el arquitecto.

### 5. Arbitraje de O-26 a O-29 y de lo pendiente
| Obs. | Qué es | Arbitraje |
|---|---|---|
| O-26 | Queda invitada una persona que se dio de baja a media edición | **Aceptada.** Una cuenta inactiva no inicia sesión. **Nota para 01h** (con D02c, abajo): la próxima edición de esa sala responde el `400` general de la validación hasta que el admin quite al invitado que ya no vale. El detalle de la sala (ruta 8) y el formulario deben dejar ver cuál es. Va con la decisión 6 |
| D02c (dato del tester) | Editar contra archivar X: X queda invitada estando archivada | **Aceptada, inofensiva:** `buscarDatosDeInvitacion` no deja entrar por una clase archivada. Misma nota para 01h que O-26 |
| O-27 | La guarda compara `/salas/` y `/clases/` distinguiendo mayúsculas | **Aceptada como patrón previo.** Fila nueva de `ESTADO.md` §3, destino: el retiro de compatibilidad e higiene antes de DEPLOY |
| O-28 | Unos 2 MB por página de 100 salas llenas | **Nota para la enmienda de arranque de 01h**, ya en §E4.7, con la decisión 3: conteos en la lista e invitados en el detalle |
| O-29 | ¿Qué espera la edición detrás de X? | **Resuelta (§2):** nada. La edición no espera, no hay ciclo en ningún orden, y C01 ya no ejerce la carrera. Se corrige la lectura del tester y se abre M-02 |
| Decisiones 3, 5, 6 y 9 de 01c | Notas para 01h | Siguen: conteos en la lista; «Iniciar ahora» en el formulario de la sala; decir qué invitado quitar; el tono del texto «Invita al menos a una clase o a una persona» |
| Lo que el programador dejó para 01d | Orden «sala, después grabación»; el sondeo que incluye las salas; `borrarSala` con grabaciones (quedan sin sesión por el `SET NULL`); VIVO-1C34 lee `handlers/envivo/salas.ts` | **Al inventario de la enmienda de arranque de 01d** (abajo) |
| §E4.7 | 01e: el principio de orden de bloqueo detrás de T-10 | Sigue en el plan; fila de `ESTADO.md` §3 con destino en la enmienda de arranque de 01e |

### 6. 01d: qué puede adelantar el arquitecto y qué debe esperar
**Debe esperar al commit de 01c.** Los textos literales de los C-n y de E6 se escriben contra ese árbol.

**Lo puede adelantar después de ese commit, sin las comprobaciones 2 y 3:**
1. **El recuento de "Se toca".** Hoy hay unos 32 estimados, y la regla de §"Subentregas" manda partirla en 01d1 y 01d2 si pasa de 33.
2. **Los inventarios de `AGENTS.md`** ("Inventarios del plan"):
   - **las pruebas que leen el código:**
     - VIVO-1C34 lee `handlers/envivo/salas.ts`, y VIVO-1B06 lee `handlers/envivo/sesiones.ts`;
     - ATQ-VIVO-30 y C-20 sobre `core/envivo/`;
     - C-6, que hoy dice «treinta y dos lecturas»: `grabaciones.ts` sumará las suyas;
     - E6, que suma `grabaciones.ts`;
     - C-11 con `grabacionDeClase`;
     - las quince `*.ataque` de ENVIVO, con las dos de 01c;
   - **las pruebas por conteo de peticiones;**
   - **las claves;**
   - **las listas paginadas.**
3. **Los C-9 a C-12 y E6** con texto literal contra el árbol de 01c, más el **C-n de M-02** (C01).
4. **Las notas de §E3.4 que no dependen del proveedor:**
   - D-1 (VIVO-1A09);
   - D-2 (el doble con grabaciones configurables);
   - O-06 (tope del cuerpo y `body.cancel()`);
   - O-14 (`createTimeDe > 0`);
   - O-19 (`firmasEnviadas`).
5. **El orden de bloqueo de las grabaciones, con la lección de T-10:**
   - en una clase, la clase y después la grabación (§E1.8); en una sala, la sala y después la grabación;
   - nunca tomar una fila que cuelga y después pedir su padre por llave foránea;
   - cómo toma `GRABACION_LISTA` el `FOR SHARE` cuando la grabación es de una sala (sin clase).
6. **`borrarSala` con grabaciones:** el `SET NULL` deja la grabación sin sesión. Hay que decir qué ve el admin y que no se encole nada huérfano.
7. **El sondeo incluye los `meetingID` de las salas.**
8. **La regla de T-11 para `GET /admin/grabaciones`:** una grabación marcadora propia, nunca el recorrido completo de la lista global (ya en §E4.7).

**Lo que debe esperar a las comprobaciones 2 y 3** (el humano corre `crear` y entra 7 minutos o más):
1. **La forma exacta de `abrirVideo`:**
   - la forma de la URL del MP4;
   - si llega con redirección y a qué host;
   - el `Content-Type`, con la regla de O-17.
2. **Los formatos que lista `getRecordings`.**
3. **El tiempo de procesamiento,** del que dependen el intervalo y el tope del sondeo.
4. **La confirmación práctica de PB-1 (a),** la copia en flujo.
5. **El subcomando `borrar`,** que corre el programador justo después de la comprobación 3.

Si una de las dos comprobaciones falla, es PARADA (§D-1). Recomiendo que el arquitecto escriba la enmienda completa en un solo documento: lo de la primera lista ya cerrado y la sección de `abrirVideo` marcada como pendiente de las comprobaciones. Que no se apruebe ni arranque 01d hasta tenerlas. Así no hay dos enmiendas de arranque.

### 7. Para el cierre: textos listos para copiar (valen en cuanto M-01 quede verificado)

#### (a) `docs/ESTADO.md` §3
**Fila que cambia.** En la fila que empieza con «| ENVIVO-01b: notas para la enmienda de arranque de 01c», la celda de "Destino" pasa a ser:
> **01c, hecho (Enmienda 4 y ENVIVO-01c, 2026-11-23):** las anclas de C-5 a C-8 y E6, VIVO-1B06, C-20, el `modoDeApertura` y las tres lecciones de 01b para las salas. **Siguen** las de la enmienda de arranque de 01f (O-23, O-24 y la decisión 5 de 01b)

**Filas nuevas** (al final de la tabla):
> | ENVIVO-01c (O-27 del tester): la guarda de rutas (`middleware/guarda-de-rutas.ts`) compara `/clases/` y `/salas/` distinguiendo mayúsculas; una ruta `/Salas/:id` no la vería (no podría leer `salaDe` ni `claseDe`, pero no pasaría por el sexto paso). Hacer las dos comparaciones insensibles a mayúsculas, con su caso | El retiro de compatibilidad e higiene de pruebas, antes de DEPLOY | `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Revisión final — ENVIVO-01c", O-27 |
> | ENVIVO-01c: notas para la enmienda de arranque de 01d: el orden «sala, después grabación» con la lección de T-10 (nunca tomar una fila que cuelga y después pedir su padre por llave foránea); `borrarSala` con grabaciones (el `SET NULL` las deja sin sesión); el sondeo con los `meetingID` de las salas; VIVO-1C34 y VIVO-1B06 en el inventario de pruebas que leen el código; `GET /admin/grabaciones` con una marcadora propia, nunca el recorrido de la lista global (T-11); y el C-n de ATQ-VIVO-C01 (M-02: no tragarse la precondición, o declararla redundante con ATQ-VIVO-D02a) | La enmienda de arranque de 01d | ídem, "Revisión final — ENVIVO-01c", puntos 5 y 6 y M-02 |
> | ENVIVO-01c: notas para la enmienda de arranque de 01h: conteos en la lista de salas e invitados en el detalle (decisión 3 y O-28, unos 2 MB por página de 100 salas llenas); «Iniciar ahora» en el formulario de la sala (decisión 5); decir qué invitado quitar cuando editar responde el `400` general porque una clase se archivó o una persona se dio de baja (decisión 6, O-26 y ATQ-VIVO-D02c); el tono del texto «Invita al menos a una clase o a una persona» (decisión 9) | La enmienda de arranque de 01h | ídem, punto 5 |
> | ENVIVO-01c (T-10): el principio de orden de bloqueo: el borrado definitivo de una clase toma la clase y después, en cascada, lo que cuelga de ella; toda escritura que toque filas que cuelgan de una clase y después pida esa clase por llave foránea es un ciclo en potencia. Repasar con él el borrado con grabaciones, vincular y las copias de recursos | La enmienda de arranque de 01e | `plan.md`, §E4.7; `revision.md`, "Arbitraje de la ronda 1 — ENVIVO-01c" |

#### (b) Mensaje de commit propuesto
```
feat(envivo): ENVIVO-01c, salas del administrador, requireInvitacion y «Próximas»

Rutas 6 a 12: GET y POST /admin/salas; GET, PUT y DELETE /admin/salas/:salaId; la entrada a
una sala (POST /envivo/salas/:salaId/entrada) y GET /envivo/proximas. Sexto paso nuevo de la
cadena, requireInvitacion, y la guarda de rutas que lo exige para :salaId y bajo /salas/;
ESSENTIALS "Autorización" con el texto autorizado por el humano. Una sala se bloquea antes de
leerla; editarla reemplaza sus invitaciones por diferencia (crea primero las que entran y borra
después las que salen), sin interbloqueo con el borrado de una clase invitada (T-10). «Próximas»:
una consulta parametrizada con UNION ALL y LIMIT 20. Esquemas en shared/src/envivo.ts. Sin
migración. Tester: r1 ROTO (T-10 y T-11), r2 RESISTE.
```

#### (c) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01c, cerrada (manager: APROBADO tras una corrección de una línea en un README).**
> 1. El administrador ya puede crear, ver, editar y borrar salas en vivo propias (juntas, conferencias), invitando clases completas o personas, y entrar como moderador; los invitados entran cuando él ya abrió la sala.
> 2. Alumnos y maestros tienen «Próximas»: sus clases en vivo y sus salas de hoy y de los próximos 7 días.
> 3. La cadena de permisos ganó un paso, `requireInvitacion`, con el texto de ESSENTIALS que autorizaste. Ninguna regla de permisos que ya existía cambió.
> 4. El tester encontró que editar una sala mientras se borraba una clase invitada podía trabar la base y responder un error interno. Se corrigió y ya no ocurre en ningún orden.
> 5. Suites completas en verde: backend 330 archivos y 4072 casos; frontend 382 y 9008. `lint` y `build`, también.
> 6. Aún no hay pantallas: llegan en 01f y 01h. Por eso no hay comprobación en el navegador en esta parte.
> 7. Para 01d (grabaciones) falta tu parte: correr `crear` y entrar 7 minutos a la sala de prueba (comprobaciones 2 y 3). El arquitecto puede adelantar lo demás de la enmienda.

#### (d) Para el arquitecto (enmienda de arranque de 01d) y la medición de la subentrega
**Notas para la enmienda de arranque de 01d:** las del punto 6, la fila de §3 de arriba y las de §E3.4 que siguen (D-1, D-2, O-06, O-14, O-17 y O-19).

**Medición en ENVIVO-01c** (para `docs/ESTADO.md` §6):

| Concepto | Valor |
|---|---|
| Rondas del tester | r0 (C-5, C-7 y C-8); r0 bis (C-6 y comprobación de arranque, con PARADA por VIVO-1C31); arranque repetido limpio; r1 **ROTO** (T-10 media, T-11 baja); r2 **RESISTE**. Son 2 rondas de ataque |
| Rondas extra por hermanos o estados vecinos | 0. T-10 era mi punto de ataque 1 y T-11 fue un hallazgo nuevo de la r1. La r2 no encontró vecinos |
| Resúmenes devueltos | 0 de 3 (la implementación, la corrección del arranque y la corrección de la r1) |
| PARADAS | 1, la de la r0 bis: VIVO-1C31 intermitente, una prueba nueva del programador que fijaba un orden que no estaba garantizado; se corrigió sin tocar producción |
| Decisiones llevadas al humano | la aprobación de la Enmienda 4 y del texto de ESSENTIALS; Docker y red del día; la reanudación tras el límite de uso. El ajuste del plan por el arbitraje de T-10 se le informó, sin decisión suya |
| Enmiendas del plan | la Enmienda 4, antes de la subentrega, con su corrección H-01 a H-03; durante la subentrega, el ajuste por el arbitraje de T-10 (una viñeta en §E4.3, una fila en la tabla, tres notas en §E4.7 y la marca en §D-4) |
| Interrupciones | el límite de uso del día 23 cortó al programador y al arquitecto al arrancar la corrección de la r1; no quedó nada a medias y se reanudaron con el mismo encargo |
| Desviaciones de proceso | **Del orquestador:** el resumen de la corrección de la r1 pasó al tester sin la verificación del manager (`manager.md`). Lo verifiqué en esta revisión y las cifras coinciden, sin efecto. **Del tester:** la lectura de O-29 («la edición queda formada») no era correcta; su precondición de C01 se traga el fallo (M-02) |
| Incidentes | el programador terminó un `cat` suyo que esperaba entrada (un proceso que arrancó él); sin efecto |

### Lo que no pude verificar
- La conducta real del proveedor con las salas: no se le llama. Queda para las comprobaciones 2 y 3 y para la comprobación humana del cierre de ENVIVO.
- El estado de la base local, más allá de lo que dice `prisma migrate status`.
- **La sonda de O-29 es una muestra:** mira `pg_stat_activity` cada ~30 ms. Lo concluyente es la duración: la edición tarda 64 ms y el bucle de la retenedora agota sus 10 s sin ver a nadie formado. Las dos cosas son consistentes con el análisis del código.

### Verificación de M-01 y veredicto final — ENVIVO-01c
Veredicto final: **APROBADO.** M-01 queda corregido. No hay nada más que bloquee; M-02 sigue como nota para la enmienda de arranque de 01d, como quedó escrito.

**El diff, contra lo que revisé:**
- **`backend/src/adapters/README.md`, viñeta «Los invitados»:** ahora dice que editar reemplaza las invitaciones por diferencia, en la misma transacción y con la sala ya bloqueada:
  - crea primero las que entran;
  - borra después, por id, las que salen;
  - no toca las que se conservan;
  - y así nunca toma la fila de una invitación y después pide su clase (T-10).

  Coincide con el código y con §E4.3.
- **`backend/src/adapters/db/salas.ts`:** frente a la copia que guardé antes de mis mutaciones (`2269feee…e064`, la versión que revisé), `diff` da **solo el comentario de `editarSala`** (2 líneas pasan a 3). No cambia código ejecutable.
  - El comentario no usa ninguna palabra de las restricciones de §E1.6 y §E1.7: ni `FOR KEY SHARE`, ni `bloquearClase`, ni colas de avisos, ni `notificaciones`, ni `.addHook(`.
  - `instantaneaUnica: true` sigue apareciendo 2 veces (C-6 no cambia).
  - SHA-256 nuevo: `32659fd5…af6f`.
- **`core/envivo/salas.ts`:** sin cambio (`b1f766e3…1ab7`).
- **Las `*.ataque`:** V-01 es idéntica a mi lista de la revisión final (327). Ninguna prueba cambió.
- **`git status` sin `docs/trabajo/`:** 31 entradas, es decir, los 28 de "Se toca", las dos `*.ataque` del tester y ESSENTIALS.

**Corridas:**

| Qué | Comando (`backend/`) | Salida | Última línea |
|---|---|---|---|
| lint | `npm run lint` | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| las del programador | `npx vitest run src/core/envivo test/lecturas-fx-r1.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts test/envivo-01a-r1.ataque.test.ts` | 0 | `Test Files  6 passed (6)` · `Tests  94 passed (94)` (coincide con el resumen) |
| las que leen `src/` entero (§E1.6) y la del archivo | `npx vitest run` de `temas-01a-r1`, `temas-01a-r3`, `hilo-01c-r1`, `arquitectura-cuentas-r1`, `higiene-de-pruebas`, `envivo-sin-livekit`, `muro-c-r1`, `tareas-01b-r1` y `envivo-salas` | 0 | `Test Files  9 passed (9)` · `Tests  151 passed (151)` |

- **No repetí las suites completas**, a propósito: el cambio es solo de un comentario y del README.
- Las del backend (330 / 4072) y del frontend (382 / 9008) de esta revisión final siguen valiendo.

**Los textos de cierre del punto 7 sirven tal cual:** las filas de `ESTADO.md` §3, el mensaje de commit, el resumen para el humano y la medición. Al resumen, que ya decía «APROBADO tras una corrección de una línea en un README», solo le añado un dato para la medición:
- **Resúmenes devueltos:** sigue siendo 0. M-01 salió de la revisión final, no de la verificación de un resumen.
- **La corrección de M-01** cuenta como una vuelta al programador, de documentación, sin ronda del tester.

## Verificación de la Enmienda 5 — ENVIVO-01 (2026-11-23)
Veredicto: **APROBADO PARA EL HUMANO.**
- Nada bloquea. El remedio es correcto contra el código real; los inventarios están completos y sus líneas son exactas; C-21 es exacto y basta.
- Dejo una mejora recomendada para el paso cero (J-01) y dos detalles.
- No corrí suites ni nada contra el proveedor. Solo lectura, con la exclusión de §E1.4.

### 1. El diff contra la copia previa
- `plan.md` mide 1625 líneas, SHA-256 `3f61fe34…0ca5`.
- `git diff --no-index` contra `envivo01/plan-antes-enmienda-5.md` (`fd126ba2…4502`, 1544 líneas) da 85 inserciones y 4 eliminaciones en 4 hunks:
  - la línea de estado (antepone «LISTO, Enmienda 5…» y conserva el historial);
  - la sección §E5 entera (81 líneas, de la 14 a la 94);
  - la marca en la fila 1 de la tabla de comprobaciones de §D-1;
  - las marcas en VIVO-1A03 y VIVO-1A04.
- Nada más cambia: **solo la enmienda y sus marcas.**

### 2. El remedio, contra `backend/src/adapters/live/bbb.ts` (en `3b70f0f`)
**`codificar` (línea 125): `%20` → `+` al final.**
- **Sin ambigüedad.** La salida de `encodeURIComponent` solo tiene caracteres no reservados o tripletes `%XX`. Un `%` siempre abre un triplete, así que la subcadena `%20` solo puede ser un espacio.
  - Un `+` de la persona sale como `%2B` y un `%` como `%25`: un «%20» escrito por ella sale como `%2520`, que no contiene `%20`.
  - El reemplazo de `!'()*` produce `%21`, `%27`, `%28`, `%29` y `%2A`, nunca `%20`.
  - El orden de los dos reemplazos no importa.
- **Sin inyección:** `&` y `=` siguen como `%26` y `%3D`.
- **`new URL` y `fetch` dejan intacto el `+`:** el conjunto de codificación de la consulta del estándar WHATWG no incluye `+`. Las aserciones existentes `new URL(url).href === url` (ATQ-VIVO-03) y `new URL(url).search.slice(1) === consulta` (VIVO-1A04) lo seguirán comprobando con el `+`.
- **El `join`:**
  - `URLSearchParams` y BigBlueButton (que decodifica la consulta como un formulario) leen `+` como espacio, así que el `fullName` se ve bien en la sala.
  - El navegador envía el enlace tal cual.
  - En un BigBlueButton estándar, el `checksum` se calcula sobre la consulta cruda recibida, y la forma `+` es la de los ejemplos oficiales.
- **La segunda pasada ya probó `~`** (en sus dos formas) y el resto de los caracteres: el único rechazo es `%20`.

**`pedir` (líneas 263 a 272): una raíz `response` o `root`.**
- **En toda llamada es correcto, y mejor que limitarlo a `getRecordings`.** `deleteRecordings`, de la misma familia de la API de grabaciones, que usan el subcomando `borrar` y 01d, probablemente responde también con `<root>`, y nadie lo probó. Limitarlo obligaría a declarar la raíz por llamada sin ganar seguridad, porque el nodo elegido pasa por las mismas validaciones.
- **No debilita nada:**
  - **T-01** (la lista cerrada de `messageKey`) y **T-05** (`repiteUnDatoSensible`) se aplican al nodo elegido, sea cual sea su nombre: VIVO-1A36 lo fija con `<root>`;
  - **T-02** (`redirect: "error"`) y los límites de entidades del lector no cambian.
- **Las pruebas que fijan raíces hostiles siguen en 503:**
  - «XML con dos response» (`bbb-01a-r1:162`): el lector convierte dos hermanos iguales en una lista, que no es un nodo;
  - `<otra>cosa</otra>` (`bbb.test.ts:374`);
  - las variantes nuevas de VIVO-1A35 (las dos, dos `root`, `<root>` de texto).

### 3. Los inventarios
- **"Se toca" (4) es completo:**
  - `comprobar-bbb.ts` no codifica ni lee XML: llama a `crearProveedorBbb` y a `crearComprobacionesBbb` del adaptador, así que hereda la corrección;
  - sus pruebas no fijan `%20` (`comprobar-bbb-01a-r3:313` recalcula el checksum del `join` sobre la consulta enviada);
  - el doble no firma;
  - `comprobaciones.md` es de `docs/trabajo/` y no cuenta;
  - el frontend no arma URL de BigBlueButton.
- **La lista cerrada, con las líneas comprobadas:**
  - `bbb.test.ts:123-136` (VIVO-1A03): `CONSULTA_CREATE` en las líneas 123 y 124, con cinco `%20`; `CONSULTA_JOIN` en las 125 y 126, con uno; `VECTORES` de la 127 a la 136.
  - `bbb.test.ts:225` (VIVO-1A04): la expresión regular sin `+`.
  - Nada más.
- **Mi grep de `%20` en el backend:** fuera de los tres archivos del adaptador y del script, todas las coincidencias son de archivos y entregas (nombres de objetos), ajenas a `codificar`. En `adapters/live` y `scripts` aparecen solo:
  - `bbb.test.ts:124` y `:126`;
  - `bbb-01a-r1:230` y `:270`;
  - `comprobar-bbb-01a-r4:111`, que es ATQ-VIVO-101: compara dos URL de video para la redirección, no `codificar`.
- **Mi grep de la raíz:** en ninguna prueba aparecen `<root` ni `root` como raíz, y las respuestas con `<response>` de `bbb-01a-r2` y `-r3`, de `comprobar-bbb-*` y de las pruebas normales siguen leyéndose igual.
- **Las demás:** de las trece `*.ataque` de ENVIVO más las dos de 01c, ninguna otra se pondría roja. `envivo-01a-r1` solo vigila quién importa `fast-xml-parser` y quién lee `process.env`.
- **C-21 es exacto y basta:**
  - el comentario está en las líneas 226 y 227;
  - `CONSULTA_ESPERADA` en la 230 y la consulta del `join` en la 270, con los tres `%20` del nombre («a b», «l ñ» y el que va antes del emoji) pasados a `+` en el texto de §E5.4;
  - los checksums los calcula la propia prueba con `createHash` sobre ese literal (líneas 246 a 248 y 271), así que no hay vectores que recalcular;
  - los cuatro algoritmos siguen cubiertos.
- **VIVO-1A30 a 1A37** no existen hoy. VIVO-1A37 usa el nombre real de `comprobar-bbb.ts:229`.

### 4. El paso cero y R-21
- **De acuerdo con §E5.5:**
  - repetir `crear`;
  - un `checksumError` es PARADA;
  - otra clave del plan gratuito es PARADA y decisión del humano, sin cambiar nada a ciegas;
  - si pasa, siguen las comprobaciones 2 y 3.
- **De acuerdo con R-21:** la forma `+` vale para un BigBlueButton estándar, que firma la consulta cruda y cuyos ejemplos la usan, y aceptar `root` no cambia nada con un servidor estándar. Sin configuración nueva.

### 5. Hallazgos
- **J-01 (recomendada, no bloquea): que la comprobación 2 confirme también el `join`.**
  - El enlace de moderador que imprime `crear` lleva `fullName` «Prueba de Campus Digital» (`comprobar-bbb.ts:239`), con espacios. Al entrar, el humano comprueba la firma del `join` con `+`, que es justo la parte que §E5.4 deja como inferencia.
  - Basta con sumar a §E5.5, punto 4, que el humano anote si su nombre en la sala se ve «Prueba de Campus Digital», con espacios y sin `+`, y si el título del aula es «Campus Digital: sala de prueba».
  - Lo puede agregar el arquitecto, o el orquestador en `comprobaciones.md`, sin nueva verificación.
- **J-02 (detalle):** §E5.7 dice «línea 22» de `adapters/README.md`. La frase de la codificación ocupa las líneas 20 a 23. Sin efecto.
- **J-03 (detalle):** las tres preguntas para el proveedor que §E5.5 no encontró están en `aprobacion.md`, sección "Enmienda 5…", con el texto del programador del diagnóstico. Coinciden con las dos que suma §E5.5, más la del plan gratuito. Se mandan esas tres.

### 6. ¿Decide algo el humano?
Solo aprobar la enmienda. No hay decisiones de producto. **Mi versión del párrafo en llano:**
> El proveedor de prueba rechaza la firma de una llamada cuando un nombre lleva espacios escritos como `%20`, y la acepta cuando van como `+`, que es la forma de los ejemplos oficiales de BigBlueButton. Además, responde la lista de grabaciones con otra etiqueta raíz. Por eso hoy no se podría abrir ni entrar a ninguna clase en vivo con el proveedor real; las pruebas no lo veían porque usan un simulador. La corrección cambia solo esas dos cosas del adaptador, en un commit propio de 4 archivos, sin decisiones nuevas. Después repites `crear` en tu terminal y, al entrar a la sala, revisas que tu nombre se vea con espacios.

### 7. El recorrido de 01c2
- **De acuerdo con el recorrido completo y corto:**
  1. ronda 0 del tester (C-21, texto fijo; no hace falta ronda 0 bis);
  2. el programador;
  3. mi verificación del resumen;
  4. una ronda de ataque acotada a los dos remedios: la codificación, con sus bordes, y la raíz, con sus formas hostiles;
  5. mi revisión final;
  6. el commit;
  7. el humano repite `crear`.
- **Basta la suite completa del backend,** con PA-07: 01c2 no toca `shared/` ni el frontend.
- **Un ajuste:** que el programador traiga en su resumen las mutaciones de las dos guardas, y que yo las repita en la verificación:
  - `codificar` sin el reemplazo debe tumbar VIVO-1A30 a 1A32, 1A37 y ATQ-VIVO-03;
  - `pedir` solo con `response` debe tumbar VIVO-1A34;
  - `pedir` sin la regla de «exactamente una» debe tumbar VIVO-1A35.

## Verificación del resumen del programador — ENVIVO-01c2 (2026-11-23)
Veredicto: **resumen ACEPTADO; el tester puede atacar.**
- Cada cifra coincide con mi corrida, y los vectores de firma los recalculé por mi cuenta.
- El código cumple §E5.2 y §E5.3, y cada prueba requerida de §E5.4 tiene su caso.
- Mis cuatro mutaciones reproducen las del programador.
- Sobre VIVO-1A31, tiene razón el programador: mi lista estaba mal (abajo).

**Verificación propia:**
- Docker encendido y red de casa, con la respuesta del humano de hoy; nadie más corría pruebas (sin procesos de `vitest`).
- Nada contra el proveedor. Búsquedas con la exclusión de §E1.4.
- `resumen-programador.md` tiene 1700 líneas; la sección de 01c2 empieza en la 1512.

### Comandos y últimas líneas (`backend/`)
| Qué | Comando | Salida | Última línea |
|---|---|---|---|
| lint | `npm run lint` | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| build | `npm run build` | 0 | `> tsc -p tsconfig.json` |
| la selección del resumen | `npx vitest run src/adapters/live src/scripts src/config src/core/envivo test/envivo-sin-livekit.test.ts test/envivo-01a-r1.ataque.test.ts test/envivo-01a-r2.ataque.test.ts test/lecturas-fx-r1.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/temas-01a-r3.ataque.test.ts test/guarda-clase-r1.ataque.test.ts test/guarda-clase-r2.ataque.test.ts` | 0 | `Test Files  32 passed (32)` · `Tests  747 passed (747)` |
| conteo | `npx vitest list src/adapters/live` | 0 | 183 casos; `bbb.test.ts` 71 |

### Cifras: resumen contra mi corrida
| Cifra | Resumen | Mi corrida |
|---|---|---|
| Selección | 32 / 747 | 32 / 747 |
| `src/adapters/live` | 183 | 183 |
| `bbb.test.ts` | 71 | 71 |
| Por id | VIVO-1A03 4, VIVO-1A04 2, VIVO-1A30 a 1A34 1 cada uno, VIVO-1A35 6, VIVO-1A36 1, VIVO-1A37 1; ATQ-VIVO-03 7 | iguales |
| Vectores de VIVO-1A03 | `2ffc26f5…`, `27f43b5b…`, `d61a21c7…`, `8cdc8781…` | iguales: recalculados con `sha1sum` y `sha256sum` de coreutils sobre el literal de la prueba |
| Vectores de VIVO-1A32 | `0add272f…`, `1b73ac15…` | iguales: recalculados con `hashlib` sobre la consulta literal de la prueba |
| Archivos | 4 de "Se toca" | 4: `bbb.ts`, `bbb.test.ts`, `bbb-01a-r1.ataque.test.ts` (C-21) y `adapters/README.md` |
| V-01 | 327; frente a `3b70f0f` cambia solo C-21 | mi lista es idéntica a `envivo01/v01-envivo-01c2-r0.txt`; frente a `3b70f0f` cambia solo `bbb-01a-r1` |

### Contraste con el código
- **Comentario de cabecera:** es el texto literal de §E5.2.
- **`codificar`:** primero `encodeURIComponent`, después `!'()*` como `%XX` y al final `.replace(/%20/gu, "+")`. El comentario corto explica el porqué.
- **`raizDe`:**
  - cuenta, con `Object.hasOwn`, las claves `response` y `root` del documento;
  - si hay exactamente una y es un nodo, la usa;
  - si no, devuelve `null`, que es el 503 «XML sin returncode»;
  - la declaración `?xml` no cuenta.
- **Lo que sigue igual:**
  - el nodo elegido pasa por el mismo `returncode`, `messageKey` y `claveRegistrable` (T-01 y T-05);
  - `fetch` no cambia (`redirect: "error"`, T-02);
  - los límites del lector no cambian.
- **Las seis variantes de VIVO-1A35 dan 503 con la causa exacta:** ninguna raíz, las dos, dos `root`, dos `response`, `<root>` de texto con URL y secreto, y `<root/>` vacía.
- **VIVO-1A36** fija con `<root>` los centinelas de T-01 y T-05: una clave desconocida, el secreto o un trozo, el host, una URL con `checksum` y la firma enviada en sha1 y sha512.
- **C-21:** el texto es el de §E5.4. El comentario, envuelto en dos líneas, dice lo mismo; en las líneas 230 y 270 los tres `%20` pasan a `+`.
- **"No se toca"** frente a `3b70f0f`: fuera de esos 4 archivos, nada cambia en `backend/`, `shared/`, `frontend/`, `infra/` ni `.claude/`.
- **Las pruebas requeridas de §E5.4:** cada una tiene su caso con el título del resumen (VIVO-1A03, 1A04 y 1A30 a 1A37).
- **`adapters/README.md`:** la frase del espacio como `+` y la línea de la raíz (§E5.7).
- **`comprobaciones.md`:** la nota trae las dos tablas del guion, con códigos, raíces y tamaños. No hay URL, host, firma ni secreto: busqué `https?://`, `checksum=` y hexadecimales de 32 o más caracteres, y no hay ninguno.
- **Los hermanos del resumen, contrastados:**
  - `join`, `version`, `firma`, `listarGrabaciones` y `borrarGrabacion` pasan todos por `firmar`/`codificar` y `pedir`;
  - el script no codifica;
  - `core/archivos/politica.ts` (para `Content-Disposition`) no es un hermano, porque RFC 5987 no admite `+` como espacio.

### Mis mutaciones (en "Se toca"; guion en `scratchpad/manager-01c2-mut/`; restauradas idénticas, `filecmp` y `cmp`; SHA-256 de `bbb.ts` `d461fad3…3282`, igual antes y después)
Cada una se corrió con `npx vitest run src/adapters/live src/scripts`.

| Id | Cambio | Resultado | Cayó |
|---|---|---|---|
| N1 | quitar `.replace(/%20/gu, "+")` | `13 failed` | ATQ-VIVO-03 ×5, VIVO-1A03 ×4, 1A30, 1A32, 1A33 y 1A37 |
| N1b | el reemplazo también se come el «%20» de la persona (`/%(?:25)?20/gu`) | `2 failed` | VIVO-1A31 y 1A33 |
| N2 | `RAICES` solo con `response` | `3 failed` | VIVO-1A34, 1A35 «con response y root» y 1A36 |
| N3 | sin «exactamente una» | `1 failed` | VIVO-1A35 «con response y root» |

Son las mismas cifras que en el resumen.

**Arbitraje de VIVO-1A31: el programador tiene razón y se corrige mi lista de la verificación de la Enmienda 5.**
- Con o sin el reemplazo, «a+b%20c» sale como `a%2Bb%2520c`, así que VIVO-1A31 no puede caer con N1.
- Su guarda es otra: que el reemplazo no toque el `+` ni el «%20» que escribe la persona. Esa guarda la vigila N1b, que es su mutación.
- Lo que yo esperaba de N1 lo cubren VIVO-1A30, 1A32 y 1A37 y ATQ-VIVO-03.
- Sobre N3: que solo caiga «con response y root» es correcto. Las repetidas ya las rechaza el lector, que las vuelve lista y no nodo, y lo declara.

### Hallazgos
Ninguno que devuelva el resumen.
- **Detalle:** en `adapters/README.md`, la línea de la frase de la codificación pasa de 100 columnas. Prettier no la marca, porque conserva los saltos de línea del texto (`proseWrap` en modo `preserve`). Se puede ajustar al cerrar, si el programador vuelve a tocar el archivo.
- **El `npx prettier --write` del programador** fue acotado a un solo archivo del paquete, como pide `AGENTS.md`.

### Puntos de ataque, acotados a los dos remedios
1. **`codificar`:**
   - valores donde un `%XX` del reemplazo de `!'()*` queda junto a «20» (`(20`, `*20`, `!20`);
   - `+20`, `%2520`;
   - solo espacios y cadenas vacías;
   - un nombre de 256 o más caracteres con espacios;
   - en todos, que lo firmado sea lo enviado y que `searchParams` devuelva el valor original.
2. **Otros blancos de Unicode:** tabulador, salto de línea, NBSP (U+00A0, que llega al pegar un nombre) y espacios anchos. Deben seguir como `%XX` y nunca como `+`. No sabemos si el proveedor los acepta, porque el diagnóstico solo probó el espacio. Si el tester lo confirma en el adaptador, va como pregunta al proveedor y como nota para §E5.5, no como hallazgo del código.
3. **`raizDe`, formas hostiles:**
   - `<ROOT>` o `<Response>` en otra caja;
   - `<root>` con atributos, con espacio de nombres (`<bbb:root>`), con BOM o comentarios antes;
   - `<root>` que envuelve un `<response>`;
   - `<root>` con un hermano `<otra>`;
   - `returncode` repetido o como lista dentro de `<root>`;
   - una bomba de entidades dentro de `<root>`.

   En cada caso: un 503 limpio, o una lectura igual a la de `<response>`, sin ninguna lectura a medias.
4. **El script con `<root>`:** `grabaciones` y `borrar` (`deleteRecordings`) con respuestas `<root>` del `fetch` falso. Sus salidas deben seguir sin URL, firma ni secreto.

Al cerrar 01c2, en mi revisión final, corro la suite completa del backend con PA-07.

## Revisión final — ENVIVO-01c2 (2026-11-23)
Veredicto: **APROBADO.** Nada bloquea el commit de 01c2.
- **Suite:** como acordamos, basta la del backend completa. 01c2 no toca `shared/` ni el frontend, así que no corrí la suite del frontend; la última, del cierre de 01c, dio 382 / 9008 en verde.
- **Lo que no se probó:** la corrección no se probó contra el proveedor. Lo confirma el humano con `crear` (§E5.5).

**Verificación propia:**
- Docker encendido y red de casa, con la respuesta del humano de hoy; nadie más corría pruebas (sin procesos de `vitest`).
- Nada contra el proveedor. Búsquedas con la exclusión de §E1.4.

### 1. La suite completa del backend
| Qué | Comando (`backend/`) | Salida | Última línea |
|---|---|---|---|
| lint | `npm run lint` | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| build | `npm run build` | 0 | `> tsc -p tsconfig.json` |
| test | `npm run test` | 0 | `Test Files  332 passed (332)` · `Tests  4139 passed (4139)` · `Duration  235.93s` |

**La diferencia con el cierre de 01c** (330 / 4072): **+2 archivos y +67 casos.**
- Los dos archivos son las `*.ataque` del tester (`bbb-01c2-r1` con 50 casos y `comprobar-bbb-01c2-r1` con 4).
- Los otros 13 casos son los nuevos del programador en `bbb.test.ts`, de VIVO-1A30 a 1A37 (`vitest list`: 13).
- 54 + 13 = 67. C-21 y la lista cerrada cambian líneas, no cuántos casos hay.

**PA-07:**
- **Conteo:** `40P01` 0 · `deadlock detected` 0 · `could not serialize` 0 · `too many clients` 0 · `"Error no controlado"` 10 · `"code":"P2028"` 5.
- **Atribución por proceso y `requestId`:** es el mismo reparto que al cierre de 01c.
  - El control positivo son los tres `P2028` de `servicio-ocupado`: cambiar contraseña, refrescar y comentar en una publicación.
  - Los otros dos `P2028` son los permitidos de `cuentas-r3` (login y restablecer).
  - Los 10 «Error no controlado» son el inventario: `login` ×6, `archivos` ×2, `publicaciones` ×1 y «boom».
- **PA-07 limpia.**

### 2. Verificación final
- **"Se toca":** fuera de `docs/trabajo/` cambian exactamente los 4 archivos y se suman las dos `*.ataque` nuevas del tester.
  - `bbb.ts` sigue en `d461fad3…3282`, el mismo de mi verificación del resumen. El programador no entregó nada después.
- **"No se toca":** `git diff --stat 3b70f0f` sobre `backend/`, `shared/`, `frontend/`, `infra/`, `.claude/`, `CLAUDE.md`, ESSENTIALS, `DESIGN.md`, PRD, ARCHITECTURE y `ESTADO.md` da solo los 4 archivos de "Se toca".
- **El plan:** 1625 líneas, `3f61fe34…0ca5`, sin cambio desde la Enmienda 5.
- **`AGENTS.md`:** `78da2a32…f03a`.
- **V-01:** 329 `*.ataque`. Mi lista es idéntica a `envivo01/v01-envivo-01c2-r1.txt`. Frente a `3b70f0f` cambia solo `bbb-01a-r1` (C-21), y frente a la ronda 0 de 01c2 solo se suman las dos nuevas.
- **`comprobaciones.md`:** 139 líneas. Busqué `https?://`, `checksum=` y hexadecimales de 32 o más caracteres: 0 coincidencias.
- **La definición de terminado:**
  - cumple §E5;
  - capas: solo `adapters/live` y el comentario de la cabecera;
  - `lint`, `build` y `test` en verde;
  - sin endpoint nuevo, sin migración y sin cambio de infraestructura;
  - documentos: `adapters/README.md` está al día.
- **Ninguna `*.ataque` modificada por el programador.**

### 3. Arbitraje
| Punto | Arbitraje |
|---|---|
| **O-30** (`raizDe` responde 503 ante `<Response>` o `<ns:root>`) | **Aceptada.** Falla cerrado, que es lo correcto. Si otro proveedor responde así, se ve en el paso cero (R-21) y se corrige con su enmienda |
| **Otros blancos** (NBSP, tabulador, salto de línea, espacio ideográfico, U+2028) | **Pregunta al proveedor**, con las demás, a cargo del humano antes de DEPLOY. En el adaptador salen como `%XX` y la firma corresponde a lo enviado (ATQ-VIVO-E02): no es un defecto nuestro. Si el proveedor los rechaza, el remedio sería normalizar esos blancos a espacio en los nombres que se firman, y lo decide la enmienda que lo atienda. El riesgo es real, porque una NBSP llega al copiar y pegar un nombre, pero no se puede medir sin llamar al proveedor |
| **Cómo se ve un `fullName` firmado con `+`** | **Lo confirma el humano en la comprobación 2** (J-01): al entrar con el enlace de moderador, su nombre debe verse «Prueba de Campus Digital», con espacios y sin `+`. Si se viera con `+`, es PARADA y vuelve el diagnóstico |
| **La línea larga del README** | **Se queda.** Prettier no la marca (`proseWrap` en modo `preserve`) y el texto es correcto. Se ajusta la próxima vez que alguien toque esa sección |
| **El alcance del guion de diagnóstico** | Se preguntó al humano por «cinco llamadas de solo lectura». La primera pasada hizo 11 y la segunda, 38, al amparo de esa misma autorización y avisándole. Todas fueron de solo lectura, sin sala creada, sin datos sensibles impresos y con el guion borrado. Sin efecto, pero lo registro en la medición. **Sugerencia para el humano:** que una autorización de llamadas a un proveedor diga cuántas y de qué tipo, y que una segunda pasada se pida aparte |

### 4. Para el cierre: textos listos para copiar

#### (a) `docs/ESTADO.md` §3
**Antes que estas filas:** las del cierre de 01c ("Revisión final — ENVIVO-01c", punto 7 (a)), si todavía no se aplicaron. Hoy la fila de «ENVIVO-01b: notas para la enmienda de arranque de 01c» conserva su destino viejo. M-02 (ATQ-VIVO-C01) ya viaja en la fila «ENVIVO-01c: notas para la enmienda de arranque de 01d» de ese cierre, así que no se repite aquí.

**Filas nuevas** (al final de la tabla):
> | ENVIVO-01c2 (R-21): el proveedor de desarrollo se aparta de BigBlueButton estándar en dos puntos (rechaza la firma con el espacio como `%20`; responde `getRecordings` con la raíz `<root>`). El adaptador usa la forma `+` y acepta `response` o `root`, que valen también para un servidor estándar. Al contratar el proveedor de producción, o al cambiar de proveedor, se repite el paso cero (comprobaciones 1 a 3) contra esa cuenta | DEPLOY | `docs/trabajo/ENVIVO-01-clases-en-vivo/plan.md`, §E5.6; `revision.md`, "Revisión final — ENVIVO-01c2" |
> | ENVIVO-01c2: preguntas al proveedor (sin bloquear): si su servicio vuelve a codificar la consulta antes de revisar la firma y qué forma espera para el espacio y para otros blancos (tabulador, salto de línea, NBSP, espacio ideográfico, U+2028: un nombre con NBSP pegado podría dar `checksumError`); si `getRecordings` responde siempre con `<root>` y la lista en `recordings/recording`; y, en el plan gratuito, si `create` acepta `record=true`, `autoStartRecording=true`, `allowStartStopRecording=false` y `maxParticipants`, y qué responde cuando una opción no está disponible | El humano, antes de DEPLOY (las que respondan antes ayudan a la enmienda de arranque de 01d) | `aprobacion.md`, "Enmienda 5…"; `reporte-tester.md`, "Ronda 1 — 01c2" |
> | ENVIVO-01c2: la forma de la lista de grabaciones dentro de `<root>` (si va en `recordings/recording`, como en BigBlueButton estándar). Hoy `listarGrabaciones` lee `recordings/recording` del nodo elegido; se confirma con una grabación real (comprobaciones 2 y 3) | La enmienda de arranque de 01d | `plan.md`, §E5.3 |

#### (b) Mensaje de commit propuesto
```
fix(envivo): ENVIVO-01c2, espacio como + en la firma y raíz <root> de BigBlueButton

El proveedor de desarrollo rechaza la firma cuando un valor lleva el espacio como %20 y la acepta
con +, la forma de los ejemplos de BigBlueButton; además responde getRecordings con la raíz <root>.
codificar manda el espacio como + (un + o un % de la persona siguen como %2B y %25) y pedir acepta
como raíz exactamente una de response o root; las dos, una repetida, de texto o ninguna siguen en
503. Lo encontró el paso cero (crear) y lo confirmó un guion temporal de solo lectura autorizado
por el humano. Sin cambios en el puerto, el script ni otra capa. Tester: r1 RESISTE.
```

#### (c) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01c2, cerrada (manager: APROBADO).**
> 1. El error de `crear` era nuestro adaptador frente a este proveedor: firmaba los espacios como `%20` y el proveedor solo acepta `+`. Además, la lista de grabaciones del proveedor viene con otra etiqueta raíz. Se corrigieron las dos cosas, sin tocar nada más.
> 2. Suite completa del backend en verde: 332 archivos y 4139 casos. El frontend no cambió.
> 3. Nada se probó todavía contra el proveedor después de la corrección: eso lo haces tú, después del commit.
> 4. **Qué hacer:** en `backend/`, corre `npm run envivo:comprobar -- crear`.
>    - **Si funciona,** imprime un enlace de moderador. Entra con él unos 7 minutos y anota dos cosas: que tu nombre se vea «Prueba de Campus Digital», con espacios y sin `+`, y que la sala se llame «Campus Digital: sala de prueba». Después siguen las comprobaciones de la grabación y del video.
>    - **Si vuelve a decir `checksumError`:** paramos. Haría falta otro diagnóstico de solo lectura, con tu permiso.
>    - **Si dice otro error** (por ejemplo, del plan gratuito: grabación o cupo): paramos y te traemos opciones para que decidas.
>    - **Si tu nombre se ve con `+`:** paramos y se diagnostica.
> 5. Para el proveedor quedan unas preguntas, sin urgencia: cómo trata otros espacios (por ejemplo, el que se cuela al copiar y pegar un nombre), la etiqueta de las grabaciones y los límites del plan gratuito.
> 6. Sugerencia: cuando autorices llamadas a un proveedor, di cuántas y de qué tipo. La segunda pasada del diagnóstico (38 llamadas) se hizo con tu primera autorización y se te avisó.

#### (d) La medición de la subentrega (para `docs/ESTADO.md` §6)
| Concepto | Valor |
|---|---|
| Cómo se encontró | **El paso cero, no las pruebas:** el `crear` del humano. Las pruebas usan un doble o un `fetch` falso por diseño y no pueden ver lo que hace el proveedor. El diagnóstico se hizo con un guion temporal de solo lectura autorizado por el humano, en dos pasadas (11 y 38 llamadas), borrado al terminar y sin imprimir nada sensible |
| Rondas del tester | r0 (C-21, texto fijo) y r1 **RESISTE**, sin hallazgos: 1 ronda de ataque |
| Rondas extra por hermanos o estados vecinos | 0 |
| Resúmenes devueltos | 0 de 1 |
| PARADAS | 1, la del paso cero: la comprobación 2 falló con `checksumError` antes de la subentrega, y por eso existe 01c2 |
| Decisiones llevadas al humano | corregir antes de avanzar («tratemos de corregir este error antes de avanzar»); autorizar el guion temporal; aprobar la Enmienda 5; Docker y red del día |
| Enmiendas del plan | 1, la Enmienda 5, antes de la subentrega; ninguna durante |
| Interrupciones | ninguna |
| Desviaciones de proceso | **Del orquestador:** la segunda pasada del guion (38 llamadas) se lanzó con la autorización de la primera, que se había pedido para «cinco llamadas», y se le avisó al humano. Sin efecto: solo lectura y nada impreso que sea sensible. **Mía, ya corregida:** mi lista de mutaciones de la Enmienda 5 esperaba que VIVO-1A31 cayera sin el reemplazo; el programador mostró por qué no puede caer |
| Incidentes | ninguno. La primera corrida de MT-1 del tester no se aplicó por el filtro `-t`; la repitió sin efecto en el archivo |

### Lo que no pude verificar
- **La corrección contra el proveedor:** nada se probó contra él después de la corrección. Lo confirman el `crear` del humano y su entrada a la sala (§E5.5 y J-01).
- **La inferencia de que `name` (en `create`) y `fullName` (en `join`) se comportan como el `meetingID` del diagnóstico,** y si el proveedor acepta otros blancos de Unicode: quedan para ese `crear` y para las preguntas al proveedor.
- **La forma de la lista de grabaciones dentro de `<root>`:** solo se verá con una grabación real.

## Verificación de la Enmienda 6 — ENVIVO-01 (2026-11-24)
Veredicto: **CAMBIOS REQUERIDOS (al arquitecto), por dos puntos que bloquean y son cortos (K-01 y K-02).**
- La parte A (el orden, la espera del proveedor, las salidas de la PARADA, las preguntas, la grabación de prueba y DH-19) está bien y no la cambiaría.
- La parte B está muy completa. Su diseño, sus inventarios, sus C-n, su matriz y sus pruebas siguen el código real de `c4b0c03`, con dos excepciones:
  - **K-01:** falta el mecanismo que conserva la lista tras un «Ver más» fallido cuando la vista se monta de nuevo. Es la regla de `CLAUDE.md` que costó las rondas de CHORE-06b, y todas las listas paginadas de `features/clases` lo usan.
  - **K-02:** T-16 no dice qué hacer, contra §9 de `DESIGN.md`. Es un texto que todavía no aprueba el humano, así que conviene corregirlo antes de llevárselo, junto con sus caminos.
- Lo demás son detalles que el arquitecto puede corregir en la misma pasada.
- Con K-01 y K-02 corregidos, verifico solo el diff de la corrección y queda **APROBADO PARA EL HUMANO**.

**Cómo lo verifiqué:**
- Solo lectura sobre `c4b0c03`, sin suites ni nada contra el proveedor.
- Búsquedas con la exclusión de §E1.4.
- `plan.md` mide 2008 líneas, SHA-256 `34d86212…30aa1`.

### 1. El diff contra la copia previa
`git diff --no-index` contra `envivo01/plan-antes-enmienda-6.md` (`3f61fe34…0ca5`, 1625 líneas) da 384 inserciones y 1 eliminación, en 6 hunks:
- la línea de estado, que antepone la Enmienda 6 y conserva el historial;
- la sección §E6 entera, de la línea 14 a la 390;
- 4 marcas de una línea: en §D-1 (el resultado de las comprobaciones), en "Subentregas" (el orden nuevo), en la sección de 01f (manda §E6.B) y en "Pasos".

No cambian el SQL, las decisiones aprobadas (PB-1 (a), PB-2 (a), DH-01 a DH-18) ni §E1 a §E5. **Solo §E6 y sus marcas.**

### 2. Parte A
**El orden (01f → 01g1 → 01h), contra el código de `c4b0c03`, es correcto:**
- 01f consume las rutas 1 a 5 (`handlers/envivo/sesiones.ts`, con los esquemas de `shared/src/envivo.ts`: `listaDeSesionesRespuestaSchema`, `programarSesionSchema`, `editarSesionSchema` y `entradaAlAulaSchema`);
- 01g1 consume la ruta 12 (`proximasRespuestaSchema`) y la entrada a clases y salas (rutas 5 y 11);
- 01h consume las rutas 6 a 11.

Las tres existen en `c4b0c03`, y ninguna de las tres pantallas usa una tabla, una ruta o un dato de 01d o 01e.

**El corte de 01g es correcto:** sale de la página de 01f la única frase que dependía de las grabaciones («Las grabaciones de esta clase están en Recursos.»), y el corte es por dependencia, no por tamaño. Cada parte queda bajo 30.

**Las dependencias reales entre las tres:** 01g1 y 01h usan `BotonEntrar` de 01f, así que el orden es necesario.

**§E6.4 respeta PB-1 (a) sin decidir por el humano.** Si el proveedor da el MP4, sigue (a). Una entrega directa a S3 vuelve a ser PB-1 (b) y la decide el humano. Si no hay MP4, el humano elige entre (c) y otro proveedor.

**DH-19 está bien planteada,** con lo que se ve y lo que cuesta en cada opción. Le falta precisar una cosa (K-05).

**§E6.5 y §E6.6, de acuerdo.** El texto para el proveedor junta en un solo mensaje las preguntas pendientes de §E5.5 y de la ronda 1 de 01c2.

### 3. Parte B, contra `frontend/src` en `c4b0c03`

**Lo que comprobé y está bien:**
- **Los 48 lectores de código** (`import.meta.glob|readFileSync|?raw`, mi lista coincide).
  - Las cuatro anclas de los C-n existen tal como dice el plan:
    - **C-22:** `styles/clases-r1.ataque.test.ts:223` y `:230`, `toHaveLength(99)`, y `fijos` en la `:237`;
    - **C-23:** `services/apiClient-ch3-r1.ataque.test.ts:63-88`, con los cuatro importadores de hoy;
    - **C-24:** `features/clases/estatico-02c-r1.ataque.test.ts:132-143`, con los diez lectores de `perspectivaDeRuta(`;
    - **C-25:** `components/ui/badge-03b-r1.ataque.test.ts:44-65`; la expresión de variantes lee `evento: "bg-brand text-brand-foreground"`.
  - El caso de contraste mide la variante nueva sola: `#ffffff` sobre `#1d5b4b` da **7.92:1**.
- **Las pruebas que recorren todo el árbol o todos los enlaces** no se ponen rojas con el enlace del encabezado:
  - Las que cuentan enlaces lo hacen dentro de una lista o de la barra (`clase-layout`, `secciones-03c1`, `barra-02d`, `contenedor-rol`) o montan solo la vista (`personas-02d-r1`, `gradebook-01d`, CAL-1D01).
  - `clases-admin-view.test.tsx:144` filtra los `primary`.
  - `rutas-02c-r1` prohíbe nombres con «crear», «editar» o «nueva clase», y «Clases en vivo» no coincide.
  - `contexto-r1` y `clases-admin-02c-r1:444-478` exigen el contexto opaco, y el enlace vive dentro de `ContenedorRol`.
  - La tabla de foco de una archivada, `clase-archivada-01d1-r1:645`, solo exige «dentro de la clase, nunca `<body>`».
  - Ninguna prueba recorre el árbol del router.
  - Ninguna consulta de enlaces con una expresión regular choca con «Clases en vivo».
- **`window.location.assign` hacia una URL externa** ya tiene precedente en `components/adjuntos/adjuntos-de-publicacion.tsx:71`, y ninguna prueba lo prohíbe (K-08, para el documento).
- **Las piezas compartidas que nombra el plan existen con esa forma:**
  - `useRecargarAlPulsarLaSeccion(...consultas)`, `useMarcarViejaSiQuedoEnError(queryKey)`, `useFocoAlCargarMas(ids, enfocarFila, enfocarEncabezado)` (no necesita `isFetchingNextPage`), `useGestionEnVuelo` (`features/clases/hooks.ts:574`), `indiceDeSeccionActiva` (da −1 para `en-vivo`) y `staleTime` 30 s con `retry` 1 en `app/providers.tsx`;
  - `marcarViejoElDetalleAnteClaseArchivada` existe en `features/tareas/hooks.ts:266` como función local. Se copia el patrón, no se importa.
- **`fechaLocalAIso` e `isoAFechaLocal` (S-1F1):** subirlas a `lib/` es **necesario** (regla 9: `features/envivo` no puede importar de `features/tareas`) y **seguro**.
  - Sus usuarios son `features/tareas/lib.ts` (líneas 144 y 270) y tres pruebas que las importan de `./lib`. Las tres siguen igual si `tareas/lib.ts` las importa para su uso interno y las reexporta con el mismo nombre.
  - Las reglas de las `*.ataque` de tareas que leen `tareas/lib.ts` (`entregas-01d-r1`, `-01d-r3`, `-01e-r1`, `aviso-calificar-01c-r3`, `estatico-01c*`) prohíben `disabled`, `?? []`, `fetch(` e importar de otro **módulo**, y `@/lib/` no es un módulo.
  - `isoAFechaLocal` usa `dosDigitos` (línea 75), que viaja con ella (K-07).
- **La variante `evento` de `Badge`** cumple el contraste. §7.8 ya describe la insignia, así que no es un patrón nuevo.

### 4. Hallazgos
**Bloquean (al arquitecto):**

**K-01. La lista conservada tras un «Ver más» fallido, cuando la vista se monta de nuevo.**
- **Dónde:** §E6.B.2 (`lista-de-sesiones.tsx`), §E6.B.4 (5) y (6), §E6.B.5 («Ver más»), la matriz y VIVO-1F18 y 1F24.
- **Por qué importa:** `CLAUDE.md` › Componentes dice: «Lo que una lista debe recordar de su consulta más allá del montaje de la vista (por ejemplo, que un fallo de página la conservó) va en memoria por consulta (`WeakMap`…)». Las listas paginadas de `features/clases` (diez usos) lo hacen con `useListaConservadaTrasLaPagina` (`features/clases/hooks.ts:1367`) y `conservaLaListaTrasLaPagina` (`features/clases/lib.ts:745`), con las pruebas de CHORE-06b (`recargas-ch6`, `recargas-ch6b-r1` y `-r2`).
  - El plan describe la conducta («si falla, la lista se queda»), pero no el mecanismo. Tampoco cubre el estado vecino que costó T-04 y T-05 de CHORE-06b: la vista se monta de nuevo (volver de otra sección, pulsar el enlace, la otra clase y vuelta) con la recuperación en vuelo, y la consulta sigue en error con datos. Sin la memoria por consulta, la lista se reemplaza por T-16 mientras se recupera.
  - Además, el plan conserva la lista ante **cualquier** fallo de «Ver más». La regla de la plataforma la conserva solo ante red o `5xx`: un cursor vencido da T-18, y otro error reemplaza la lista.
  - `features/envivo` no puede importar de `features/clases` (regla 9). Copiar las dos funciones sería duplicar código entre módulos (regla 5).
- **Qué se espera:**
  - **El mecanismo, con su lugar.** Recomiendo subir `useListaConservadaTrasLaPagina` y `conservaLaListaTrasLaPagina` a `components/seccion/`, junto a la política de recarga. Desde ahí las usarían también 01g1 y 01h, y `features/clases` las reexportaría con el mismo nombre, como hace con `focoPerdido`.
  - **El recuento de "Se toca" con lo que sume.** Suben `components/seccion/hooks.ts` y `lib.ts`, y `features/clases/hooks.ts` y `lib.ts` reexportan. El conteo pasa de 30, así que la justificación del no-corte o el corte va con el conteo, según la regla de tamaño.
  - **La regla de qué error conserva la lista:** red o `5xx`, sí; cursor vencido, T-18; otro, se reemplaza.
  - **En la matriz y en VIVO-1F18 y 1F24,** los casos de la vista montada de nuevo con la recuperación en vuelo, por cada camino: pulsar «Clases en vivo», volver de «Avisos», la otra clase y vuelta, y el historial.
  - **El inventario de las pruebas que leen o importan esas funciones,** que siguen en verde por la reexportación.

**K-02. T-16 no dice qué hacer, y su frase de recuperación necesita sus caminos.**
- **Dónde:** §E6.B.7 (T-16) y §E6.B.6.
- **Por qué importa:** §9 de `DESIGN.md` dice que los errores dicen qué pasó **y qué hacer**. Todas las primeras cargas fallidas de la plataforma lo dicen: «No pudimos cargar las clases. Revisa tu conexión e inténtalo de nuevo.», «… tus clases anteriores…», «… los alumnos…». T-16 es de los textos «para aprobar», así que se corrige antes de llevárselo al humano.
- **Qué se espera:**
  - T-16 con el qué hacer, por ejemplo «No pudimos cargar las clases en vivo. Revisa tu conexión e inténtalo de nuevo.».
  - Según la regla de las frases de recuperación de `AGENTS.md`, sus caminos en §E6.B.6 y VIVO-1F24: los cuatro de T-18 (pulsar «Clases en vivo» estando en la página, volver de «Avisos» antes de 30 s, la otra clase y vuelta, y el historial). En cada uno, la lista en error se vuelve a pedir y T-16 desaparece.
  - El mismo texto en §E6.B.8, en la viñeta «Errores».

**No bloquean** (el arquitecto los corrige en la misma pasada):
- **K-03. `isFetchingNextPage` tiene lista cerrada.** `lib/guardas-de-doble-clic-estatico.test.ts` (CH4-04) fija sus tres lectores exactos.
  - §E6.B.3, en «Restricciones», dice «nadie lee `isFetchingNextPage` salvo para efectos de foco», así que un archivo de 01f que lo leyera para el foco pondría CH4-04 en rojo sin estar inventariado.
  - Se debe escribir: «ningún archivo de 01f lee `isFetchingNextPage`», porque `useFocoAlCargarMas` no lo necesita.
- **K-04. Dos pruebas que leen el código y faltan en el inventario (1):**
  - `lib/estatico-ch3-r1.ataque.test.ts:96`: solo tres archivos leen el `.message` de un error. Los demás solo pueden leer el de una incidencia de zod local, con la forma `incidencia.message` o `issues[i].message`. `validarFormularioDeSesion` debe seguir esa forma.
  - `features/clases/refactor-01c-r1.ataque.test.tsx:427-470`: cada símbolo movido se define en un solo archivo, y su alcance es todo `src/` salvo `auth` y `admin`. `features/envivo` no puede declarar `ErroresFormulario`, `IncidenciaValidacion`, `erroresPorCampo`, `Perspectiva`, `baseDeClase` ni los demás de esa lista. Usa los de `lib/`.
  - Los dos van a «Restricciones» y al inventario (1).
- **K-05. DH-19 y la comprobación humana.** §E6.7 (a) junta, al cerrar 01h, «los 7 puntos de FORO-01 y los de §E1.9 que no dependen de grabaciones (puntos 1 a 6)». Son dos comprobaciones de hasta 7 puntos cada una (`AGENTS.md`, "Trabajo visual"), no una de 13: conviene escribirlo así.
- **K-06. La firma de la traducción no coincide entre secciones.**
  - §E6.B.2 dice `mensajeDeErrorEnVivo(error)`, y `types.ts` no trae `AccionEnVivo`.
  - §E6.B.5 dice `mensajeDeErrorEnVivo(error, accion)`, con `AccionEnVivo` en `types.ts` y `GENERICOS_POR_ACCION` en `data.ts`.
  - Manda §E6.B.5; §E6.B.2 debe decir lo mismo.
- **K-07.** `lib/fecha-local.ts` lleva también `dosDigitos` (privada, línea 75 de `tareas/lib.ts`). `tareas/lib.ts` importa las dos funciones para su uso interno (líneas 144 y 270) además de reexportarlas.
- **K-08. Para los documentos del cierre de ENVIVO (§E1.10).** `CLAUDE.md` dice que `services/navegacion.ts` es el «único punto de redirección fuera del router». `llevarAlAula` (`window.location.assign` hacia el aula, con la ventana bloqueada) es una segunda excepción, como la descarga de `adjuntos`, y se anota en la misma línea al cierre.
- **K-09 (detalle).** §E6.B.4 (1) dice «las 48 … más `styles/tokens-r1.ataque.test.ts`», pero `tokens-r1` ya es una de las 48.

### 5. Los textos (§E6.B.7) y `DESIGN.md` (§E6.B.8)
- **El tono sigue §9:**
  - tuteo y 24 h, sin emojis ni palabras prohibidas;
  - los errores dicen qué pasó y qué hacer, salvo T-16 (K-02);
  - los ya aprobados de 01b (T-01 a T-05 y T-30 a T-35) y T-36 y T-37 están copiados literalmente.
- **«No cancelar» (T-23)** está bien justificado. Por §7.14 es `outline`; conviene decirlo en §7.35.
- **T-10 sin cifra** es lo honesto, porque no se midió.
- **§E6.B.8 se puede transcribir literalmente:**
  - las tres anclas existen una vez cada una en `DESIGN.md`: `y de vuelta a "Regenerar código" al cancelar.`, `las entregas de una tarea y "Editar clase"; "Editar recurso"` y `("En vivo hoy · 18:00").`;
  - §7.35 no existe todavía y va después de §7.34 (línea 953).
  - Con K-02, la viñeta «Errores» de §7.35 cambia igual.

### 6. DH-20, S-1F1 y S-1F7
- **DH-20 está bien planteada,** con el motivo real (T-30 mentiría en una clase terminada) y la recomendada (a), que coincide con R-22. Basta con aprobarla en bloque con los textos.
- **S-1F1 (un solo campo «Fecha y hora» en lugar de dos) y S-1F7 («Iniciar» y «Entrar» siempre `outline`)** son correcciones técnicas de §D-5, no decisiones de producto:
  - la S-1F1 usa el control que la plataforma ya usa para la fecha límite, con la misma conversión a UTC;
  - la S-1F7 cumple la regla de una sola acción principal por vista, que §D-5 rompía con una fila por clase en vivo.

  Como cambian lo que el humano leyó en §D-5, conviene ponerlas a la vista en el párrafo en llano (abajo), sin pedirle una decisión aparte.

### 7. Para el humano, en llano (máximo 8 líneas; vale con K-01 y K-02 corregidos)
> Como el proveedor no entrega las grabaciones en video, seguimos con lo que no depende de ellas: primero la página «Clases en vivo» de cada clase, luego «Próximas clases en vivo» en los inicios y después las salas del administrador. Las grabaciones, las clases vinculadas y sus pantallas esperan la respuesta del proveedor, y tu decisión de copiar las grabaciones sigue en pie. La página de una clase tendrá: programar una clase en vivo (título, fecha y hora en un solo campo, y duración) o «Iniciar ahora»; las próximas y las anteriores; y «Entrar» o «Iniciar», que abren el aula en una pestaña nueva. Ningún botón de fila será la acción principal; la única es «Programar». Apruebas además los textos nuevos, en bloque. **DH-20:** recomendamos que las clases anteriores no tengan «Entrar» ni «Iniciar». **DH-19:** recomendamos publicar en `main` lo hecho al terminar las salas, si para entonces el proveedor no ha respondido; tu revisión en el navegador se haría en dos tandas.

### Lo que no verifiqué
- **La conducta en un navegador real** (la pestaña nueva, el bloqueo de ventanas emergentes, 360 px): no abro navegadores. La cubren las pruebas con `window.open` falso y la comprobación humana.
- **La forma exacta de la recarga de una consulta infinita en TanStack Query 5.103.2** (vuelve a pedir las páginas con el cursor recalculado): la doy por lo que sé de la librería, sin comprobarla en su código ni correrla. VIVO-1F18 y 1F24 la fijan.

### Verificación de la corrección de la Enmienda 6 (K-01 a K-09) y arbitraje de K-01
Veredicto: **APROBADO PARA EL HUMANO.**
- **K-01:** decido a favor del diseño del arquitecto. Es correcto contra TanStack Query 5.103.2 (lo leí en el código de la librería). No hace falta la memoria por consulta ni el corte 01f0/01f, y "Se toca" sigue en 30.
- **K-02 a K-09:** atendidos.
- **§E6.8:** las decisiones están literales. Dejo una nota para la enmienda de arranque de 01d sobre el plan B (K-10), que hoy no pide nada al humano.

**Cómo lo verifiqué:**
- Solo lectura, sin suites ni nada contra el proveedor. Búsquedas con la exclusión de §E1.4.
- `plan.md` mide 2067 líneas, SHA-256 `2ed5a116…cc15`.

**1. El diff contra la copia previa** (`envivo01/plan-antes-enmienda-6-k.md`, `34d86212…0aa1`, 2008 líneas): 91 inserciones y 32 eliminaciones, en 34 hunks. Cada uno es de uno de estos grupos:
- **K-01 a K-09** (§E6.B.2, "Se toca", "No se toca", «Restricciones», inventarios (1) y (5), §E6.B.5, frase 0, matriz, T-16, §7.35, VIVO-1F18, 1F24 y 1F27, VIVO-1F28 nueva, §E6.B.10 y §E6.7);
- **el orden confirmado** (§E6.2);
- **el resultado de `state=any`** (§E6.3 y §E6.4);
- **las decisiones sobre grabaciones** (§E6.8 nueva; las marcas en §E2.3, en DH-11 en sus tres lugares y en la fila de `BORRAR_GRABACION_DEL_PROVEEDOR`);
- **el estado y las tablas.**

No cambian el SQL de §E2.1 ni ninguna decisión aprobada, salvo DH-11, que se marca como reemplazada por b) por decisión literal del humano. `docs/ESTADO.md` también cambió (§4, del orquestador), fuera de mi cotejo.

**2. Arbitraje de K-01: el diseño del arquitecto.** Leí `node_modules/@tanstack/query-core` (5.103.2):
- **Cuando una recarga falla, la lista se conserva.** Un `refetch` fallido de una consulta con datos los deja intactos y pone `error` y `status: 'error'` (`query.ts:865-879`).
- **Cuando la recarga empieza, el error no se limpia.** Una recarga que arranca, y también la vista que se monta de nuevo con una recarga, pasa por `fetchState(state.data, …)`. Esa función limpia `error` y `status` **solo si `data === undefined`** (`query.ts:907-925`; en el observador, `queryObserver.ts:587-600`). Con datos, mientras la recarga vuela, la consulta sigue en `error` con el **mismo** `error`, y solo cambia `fetchMeta`.
- **Lo que sí cambia es la dirección del fallo.** `isFetchNextPageError` sale de `fetchMeta.fetchMore.direction` (`infiniteQueryObserver.ts:220-222`), así que pasa a `false` en cuanto arranca una recarga. Por eso `features/clases` necesita la memoria por consulta (CHORE-06b, T-04 y T-05): sus listas **distinguen** el «Ver más» (conservan) de la recarga (reemplazan, DH-02 a), y la recarga borra la dirección del fallo.
- **`estadoDeLaListaDeSesiones` lee solo `data` y `error`,** con la misma regla para los dos orígenes, así que da lo mismo antes y después del montaje:
  - con la vista montada de nuevo y la recarga en vuelo, la persona ve la lista conservada (sin T-16);
  - si esa recarga vuelve a fallar por red, el `error` nuevo sube `errorUpdateCount`, la lista se queda y llega un aviso T-17;
  - si falla con un `403` (`SIN_ACCESO_A_LA_CLASE`), se reemplaza por su error. Un `403 ACCESO_RESTRINGIDO` lo redirige `apiClient`, sin aviso;
  - si tras un «Ver más» fallido una recarga falla con `404` o con el cursor vencido, se reemplaza por su error o por T-18.
- **Recursos es un precedente válido.** `seccion-de-recursos.tsx:65-66` decide solo con `isError`, `filas` y `esErrorDeCursor`, sin la memoria por consulta. La regla de 01f es más estricta: conserva solo ante red o `5xx`, como `conservaLaListaTrasLaPagina`.
- **VIVO-1F28 cubre lo que yo pedía:** cada camino, con la recarga retenida, y su desenlace con éxito, con red y con `403`, desde los dos orígenes.
- **Consecuencia:** no hay corte 01f0/01f.
- **Nota que no bloquea:** el predicado «red o `5xx`» ya vive en `features/clases/lib.ts` y en `features/tareas/lib.ts`, y 01f lo repite en un tercer módulo. Subirlo a `lib/errores-de-api.ts` (que es de "No se toca") queda como pendiente para un `chore` de higiene. Es una línea y no cambia conducta.

**3. K-02 a K-09:**
- **K-02:** T-16 dice «No pudimos cargar las clases en vivo. Revisa tu conexión e inténtalo de nuevo.». La frase 0 de §E6.B.6 tiene sus cuatro caminos, y VIVO-1F24 va de la 0 a la 7. La viñeta «Errores» de §7.35 cambia igual.
- **K-03:** «ningún archivo de 01f lee `isFetchingNextPage`», también en VIVO-1F27.
- **K-04:** los dos lectores están en «Restricciones» y en el inventario (1), y `validarFormularioDeSesion` pasa las incidencias a `erroresPorCampo`.
- **K-05:** son dos comprobaciones de hasta 7 puntos.
- **K-06:** las firmas y `AccionEnVivo` coinciden.
- **K-07:** `dosDigitos`, más la importación y la reexportación.
- **K-08:** en "No se toca", para el cierre.
- **K-09:** el conteo, corregido.
- **«No cancelar»** en §7.35 queda como `outline`.

**4. §E6.8:**
- **Las decisiones a) a d), el orden y la instrucción para DEPLOY coinciden literalmente** con `aprobacion.md`: busqué cada frase y aparece una vez.
- **El análisis de (c) es correcto en lo que dice.**
  - `clave_objeto` (`grabaciones/{id}.mp4`) es fija desde el registro y no exige que el objeto exista. `pendiente` ya existe en el enum.
  - El `CHECK grabaciones_lista_con_tamano` y el índice de uso solo atan a `lista`.
  - La lápida (`borrada`) no cambia.
  - El sondeo registra por `record_id`.
  - El enlace del reproductor no se guarda.

  No choca con la migración.
- **K-10 (para la enmienda de arranque de 01d; no bloquea ni pide nada al humano ahora): el plan B tal como está no cubre un caso.**
  - Con el flujo de §D-4, una grabación sin MP4 no se queda en `pendiente`. `GRABACION_LISTA` intenta copiarla, falla tres veces y la cola de fallidos la marca `fallida`.
  - Así, «con `pendiente` alcanza» solo es cierto si 01d cambia ese flujo: por ejemplo, no encolar la copia hasta que haya MP4, o tratar `fallida` sin MP4 como provisional.
  - Esa enmienda debe decidir cuál de las dos. Si necesita distinguir «sin video» de «copiando» o de «falló», vuelve la pregunta del valor `sin_video`, con su PARADA, como ya prevé §E6.8.
- **Los dos temas que deja para el arranque de 01d también están bien ubicados:** cancelar o no el borrado a 30 días (regla 8), y si borrar una clase borra la grabación que muestra una vinculada. El segundo puede terminar en una decisión del humano en ese arranque.
- **Hoy no hay ninguna decisión nueva para el humano en §E6.8.**

**5. Para el humano** (en llano; reemplaza el texto de la verificación anterior):
> Como el proveedor no entrega las grabaciones en video por la API, seguimos con lo que no depende de ellas, en este orden aunque el video aparezca antes: la página «Clases en vivo» de cada clase, luego «Próximas clases en vivo» en los inicios y después las salas del administrador. Tus decisiones sobre grabaciones (archivo de 2 años en nuestro almacén, respaldo de 30 días en el proveedor, reproductor provisional si no hay video y descarga por flujo) quedan escritas para cuando se retomen. La página de una clase permitirá programar una clase en vivo (título, fecha y hora en un solo campo, y duración) o «Iniciar ahora», ver las próximas y las anteriores, y «Entrar» o «Iniciar», que abren el aula en una pestaña nueva; la única acción principal es «Programar». Apruebas además los textos nuevos en bloque. **DH-20:** recomendamos que las clases anteriores no tengan «Entrar» ni «Iniciar». **DH-19:** recomendamos publicar en `main` lo hecho al terminar las salas, si el proveedor no ha respondido; tu revisión en el navegador sería en dos tandas de hasta 7 puntos.

**Los textos que debe ver el humano:** T-06 a T-29, T-38 y T-39 de §E6.B.7, con el T-16 nuevo («No pudimos cargar las clases en vivo. Revisa tu conexión e inténtalo de nuevo.»). Los demás ya están aprobados (T-01 a T-05, T-30 a T-37). Junto con ellos, sus dos notas: «No cancelar» y T-10 sin cifra.

### Verificación de la corrección de P-01 (C-26) — ENVIVO-01f
Veredicto: **APROBADO.** Sigue la ronda 0 del tester, con C-23 a C-26.
- No corrí suites; solo leí, con la exclusión de §E1.4.
- `plan.md` mide 2094 líneas, SHA-256 `27e55c57…39d0`.

1. **El diff contra `envivo01/plan-antes-p01.md`** (`2ed5a116…cc15`): 8 hunks, todos de P-01.
   - La fila B3 de la tabla y la línea de `abrirPestanaDelAula` en §E6.B.2 («el único `_blank` de 01f, revisado por C-26»).
   - "Se toca" pasa a 31, con su justificación, y el archivo 30, que es C-26.
   - El texto de C-26, en las líneas 240 a 263.
   - Dos viñetas de «Restricciones».
   - El inventario (1).
   - El paso 9 y la marca de "Subentregas".

   No cambia nada más: ni DH-01, ni los textos aprobados, ni §7.35, ni ninguna otra sección.

2. **El texto literal de C-26, contra el archivo real** (`features/tareas/entregas-01d-r1.ataque.test.tsx`):
   - **El ancla es correcta:** las líneas 905 a 907 son exactamente el `expect` de `_blank`, dentro del caso de la línea 896, y `fuentes` ya existe (línea 847).
   - **La sintaxis vale:** `fuentes["/src/components/en-vivo/lib.ts"] ?? ""` sobre una cadena, `.match(/_blank/g)` y `toHaveLength(1)`. Si el archivo no existe o no tiene `_blank`, `match` da `null` y el caso falla con su mensaje, sin un `return` temprano.
   - **Sigue vigilando lo mismo:**
     - la lista **exacta** de archivos de producción con `_blank`, comentarios incluidos (ahora ordenada: `/src/components/…` antes de `/src/features/…`);
     - el archivo nuevo, una sola vez y con `opener` anulado.
   - **Es coherente con el diseño de §E6.B.2:** `abrirPestanaDelAula` hace `window.open("", "_blank")` una vez, y después `pestana.opener = null`, que coincide con `/\.opener = null/`.
   - Los comentarios de 01f dicen «pestaña nueva», nunca `_blank`.

3. **Descartar (b) está bien argumentado.** `window.open()` sin argumentos o con otro destino abre lo mismo, así que esquivaría el texto que busca la prueba sin cambiar la conducta. Un `<a target="_blank">` no sirve, porque el enlace no existe hasta la respuesta y nunca se muestra (§D-6). Abrir el aula en la misma pestaña cambiaría DH-01. Con (a), la protección se conserva: cada ventana nueva está en una lista revisada y con `opener` cortado.

4. **El repaso de las demás reglas está completo.** Repetí la búsqueda de `_blank`, `window.open`, `opener`, `location.replace`, `noreferrer`, `rel=` y `target=` en todas las pruebas.
   - `tareas-01d-r1:504-525` solo mira `features/tareas` y cuatro archivos nombrados.
   - `refactor-01c-r1:411` solo mira sus doce archivos movidos.
   - `estatico-01c:135`, `calificaciones/estatico-01d:185` y `estatico-02b:134,154` solo miran sus archivos. De ellos, 01f solo toca `features/tareas/lib.ts`, que no tendrá `_blank`.
   - `entregas-01d(-r1)` 556 y 720 prueban el enlace de una entrega, no el código.
   - No hay otra regla que 01f ponga en rojo.

5. **"Se toca" en 31 sin partir: de acuerdo.** El programador escribe 25. Los 5 C-n son líneas sueltas del tester, y `DESIGN.md` ya lo transcribió el orquestador. C-26 no se puede separar del archivo que lo exige.

6. **Nada cambia lo que el humano aprobó:** ni DH-01 (la pestaña nueva en el clic, con `opener` anulado), ni los textos, ni DH-19 o DH-20.

## Verificación del resumen del programador — ENVIVO-01f (2026-11-24)
Veredicto: **DEVUELTO, solo por una cifra (M-01).** Todo lo demás coincide con mi corrida y con el código.
- Cuando el programador corrija esa línea, la verifico sin repetir las corridas y el resumen queda **ACEPTADO**: el tester ataca.
- Lo devuelvo porque `manager.md` no me deja dar por buena una cifra que no coincide ni corregirla a mano.

**Verificación propia:**
- Nadie más corría pruebas (sin procesos de `vitest`).
- Sin backend: 01f no lo toca, y `backend/`, `shared/`, `infra/` y `.claude/` no cambian frente a `c4b0c03`.
- Sin navegador, sin API real ni proveedor. Búsquedas con la exclusión de §E1.4.

### Comandos y últimas líneas (`frontend/`)
| Qué | Comando | Salida | Última línea |
|---|---|---|---|
| lint | `npm run lint` | 0 | `> tsc -b` |
| build | `npm run build` | 0 | `✓ built in 891ms` |
| la selección del resumen | `npx vitest run src/features/envivo src/components/en-vivo src/components/ui src/features/clases src/features/tareas src/services src/lib src/app src/styles src/components/layout/estatico-r1.ataque.test.ts src/features/admin/cuentas-r1.ataque.test.tsx src/features/admin/maestros-03b-r1.ataque.test.tsx src/features/calificaciones/estatico-01d-r1.ataque.test.ts src/features/calificaciones/estatico-01d.test.ts src/features/calificaciones/estatico-02b.test.ts` | 0 | `Test Files  292 passed (292)` · `Tests  6556 passed (6556)` |
| conteo | `npx vitest list src/features/envivo src/components/en-vivo`, contado con `grep -ac "VIVO-1F"` | 0 | 224 |

### Cifras: resumen contra mi corrida
| Cifra | Resumen | Mi corrida |
|---|---|---|
| Selección | `1 failed \| 6555 passed (6556)`, 292 archivos; el rojo era V-06 antes de C-22 | 292 / 6556, cero rojos (C-22 ya aplicado) |
| `VIVO-1F` | 224 en 7 archivos: 29, 35, 47, 25, 62, 8 y 18 | iguales; los 28 ids de 1F01 a 1F28 tienen caso |
| `enEspera=` | de 99 a 104: 2, 1, 1, 1 y 0 | coincide con C-22, en verde |
| Archivos del programador | 25 | 25, todos de "Se toca"; con los 5 C-n son 30 en `frontend/`, más `DESIGN.md` (`b6f6af4a…26c5`): 31 |
| **«Nuevos de producción (14)»** | **14** | **13**: los que enumera el propio resumen (1 + 3 + 5 + 3 + 1). 13 + 5 + 7 = 25 (M-01) |
| V-01 | 329 | 329, idéntica a `envivo01/v01-envivo-01f-r0bis.txt`; frente a `c4b0c03` cambian solo los cinco C-n |

### Contraste con el código
- **Estructura (`CLAUDE.md`):**
  - tipos en `types.ts`, textos en `data.ts` (lo vigila VIVO-1F27);
  - `components/en-vivo/` no importa de `features/`;
  - `features/envivo` solo importa de `components/`, `lib/` y `services/`;
  - todo pasa por `services/apiClient`;
  - la vista lleva `key={claseId}` en el render prop de `ConClaseDeLaRuta`, y su raíz tiene `tabIndex={-1}`;
  - `useRecargarAlPulsarLaSeccion` y `useMarcarViejaSiQuedoEnError` se aplican a las dos listas.
- **Los textos son los literales de §E6.B.7,** con el T-16 nuevo.
- **Las guardas:** cada una está en un manejador con nombre y se comprueba antes de tomar la ref (`handleProgramar`, `handleGuardar`, `handleIniciarAhora`, `handleCancelarClase` y `handleEntrar`). `enEspera` sale de la caché (`entrada.enVuelo`).
- **La pestaña del aula:** `_blank` y `window.open` aparecen solo en `components/en-vivo/lib.ts`, con `pestana.opener = null` y `location.replace`.
- **El enlace del aula nunca se muestra:**
  - `useEntrarAlAula` tiene `gcTime: 0`;
  - `entrar.reset()` se llama en el `finally` de `BotonEntrar` y de «Iniciar ahora»;
  - el enlace no llega al DOM, a un aviso ni a la caché de consultas.
- **Lo que no hay:** ningún `fixed`, valor arbitrario, «Ocultar», `isFetchingNextPage`, `target=` ni `rel=` en 01f (los vigilan las 49 pruebas que leen el código, en verde).
- **`estadoDeLaListaDeSesiones`** es la regla de K-01: sin datos, error o cargando; con cursor vencido, error; con datos, conserva la lista ante red o `5xx` y la reemplaza ante cualquier otro error.
- **Lo que se reutiliza:** `features/tareas/lib.ts` importa y reexporta las dos funciones de fecha desde `@/lib/fecha-local`. La variante `evento` de `Badge`, el enlace del encabezado y la ruta en las tres perspectivas siguen §E6.B.2.
- **La matriz del resumen coincide con el código** en cada disparador y clase de error (`destinoDelErrorAlGuardar`, `destinoDelErrorAlCancelar`, `avisoConLaVistaDesmontada`, el `catch` de «Iniciar ahora» y el de `BotonEntrar`).

### Mis mutaciones (en "Se toca"; guion en `scratchpad/manager-01f-mut/`; copia, ancla única, restauración comprobada con `filecmp` y con el SHA-256 de antes)
| Id | Cambio | Cayó |
|---|---|---|
| F1 | `esFalloDeRedOServidor`: `estado >= 500` pasa a `> 500` | VIVO-1F28 (lib, c) «con datos y un 500, la lista se conserva» |
| F2 | sin la guarda de «Sí, cancelar clase» (`if (cancelandoRef.current) return`) | VIVO-1F15 (Sí, cancelar clase): «dos clics seguidos mandan un solo DELETE» |
| F3 | sin `cerrarPestana(pestana)` en `BotonEntrar` | 9: VIVO-1F21 (d) ×5 y (e), VIVO-1F16 (Entrar, b) y VIVO-1F20 (a) |
| F4 | sin `pestana.opener = null` | 3: VIVO-1F21 (a), VIVO-1F08 (a) y C-26 (`entregas-01d-r1`) |

### Arbitraje
- **La redundancia declarada de la ref en «Entrar», «Programar» e «Iniciar ahora» se acepta.**
  - La comprobé en `@tanstack/query-core` 5.103.2: `MutationObserver.mutate` construye la mutación y llama a `execute`, que despacha `pending` (con sus `variables`) **antes** de su primer `await` (`mutation.ts:316-324`).
  - Así, `queryClient.isMutating(filtro)` ya la cuenta en el mismo clic, y cada mitad de la guarda basta para el doble clic.
  - `CLAUDE.md` pide la ref de todas formas y el código la tiene. La regla de las pruebas de guardas se cumple: está declarada con su mecanismo.
  - En «Guardar cambios» y «Sí, cancelar clase», la ref sí es la única guarda: la vigilan VIVO-1F15 y mi F2.
- **La desviación de orden** (cuatro archivos de pruebas escritos después de sus componentes) **se acepta.**
  - Las mutaciones del programador y las mías muestran que esas pruebas vigilan lo que dicen.
  - Reescribir VIVO-1F15 con `fireEvent.submit`, porque en jsdom dos `click` sobre un `submit` mandan un solo `submit`, es justo lo que pide la regla de las guardas.
  - Queda en la medición.
- **La duda T-39 junto a T-17: es aceptable y no pide corrección.**
  - Hay **un solo aviso** (T-17, el `toast` de la lista, con su id). T-39 es el estado del formulario, no un aviso, y los dos dicen lo mismo sin contradecirse.
  - Callar T-17 mientras el formulario muestra T-39 acoplaría la lista al formulario, sin que el plan lo pida.
  - El tester debe comprobar que el `toast` sale una sola vez y que T-39 desaparece al recuperar.
- **La decisión 9 (sin `useGeneracionDeSoloLectura`) se acepta,** con su razón: en solo lectura, `useFocoDeLaLista` no mueve el foco, y el único manejador que lo mueve es el de «Editar» tras guardar. Va como punto de ataque.
- **La decisión 3 (la fila que sale se oculta enseguida, en `salieron`) se acepta.** Es estado de la lista, que la `key` por `claseId` reinicia.

### Hallazgos
- **M-01 (cifra; devuelve el resumen):** «Nuevos de producción (14)» enumera 13 archivos. El total de 25 sí es correcto (13 + 5 + 7). Se corrige esa cifra en el resumen; no cambia el código ni las pruebas.

### Puntos de ataque para el tester (en orden)
1. **La entrada:**
   - el `409` del aula y el resto de los códigos, uno por uno;
   - `window.open` que devuelve `null` (el bloqueo de ventanas emergentes: va al aula en la misma pestaña, sin aviso);
   - la pestaña que el usuario cierra antes de la respuesta (`location.replace` sobre una pestaña cerrada);
   - el doble clic y el botón montado de nuevo con la entrada en vuelo (la caché por ruta: dos filas, dos rutas);
   - que el enlace no quede en la caché de mutaciones ni en el DOM tras asentarse, también con la vista desmontada.
2. **«Iniciar ahora»:**
   - la pestaña abierta solo si la validación local pasa;
   - el fallo del primer paso frente al de la entrada;
   - la clase en vivo creada que aparece en «Próximas»;
   - dos clics y el formulario montado de nuevo.
3. **Las frases de recuperación, por cada camino:** T-16 (frase 0), T-18, T-34, T-39, T-29, T-30 y T-32, y T-10. Cada una con pulsar «Clases en vivo» estando en la página, volver de «Avisos» antes de 30 s, la otra clase y vuelta, y el historial.
4. **La lista conservada (K-01):**
   - la vista montada de nuevo con la recarga en vuelo, en los cuatro caminos;
   - una recarga fallida después de un «Ver más» fallido, con red, con `403`, con `404` y con el cursor vencido;
   - T-17 una sola vez aunque fallen las dos listas en renders distintos.
5. **Los `VALIDACION` fuera de contrato,** (i) a (v), en programar, «Iniciar ahora» y editar: un solo mensaje, lo escrito se conserva y el botón sale de la espera.
6. **El `409 SESION_MODIFICADA`:**
   - los valores nuevos y el foco en «Título»;
   - T-39 con un solo `toast` T-17;
   - «Guardar cambios» que pide la lista sin `PUT`.
7. **La clase archivada:** el foco y una respuesta que llega tarde (un guardado con éxito o un `409 CLASE_ARCHIVADA` que llega después de que la clase pasó a solo lectura), sin `useGeneracionDeSoloLectura`.
8. **El administrador a 360 px y en el contexto opaco (VIVO-1F26),** y la insignia «En vivo hoy» en los bordes del día.

### Verificación de M-01 — ENVIVO-01f
Veredicto: **ACEPTADO.** El tester ataca.
- **La línea corregida está bien.** La línea 1708 de `resumen-programador.md` dice ahora «Nuevos de producción (13; …)», con la misma lista. Mi `git status --short --untracked-files=all frontend | grep '^??' | grep -v '\.test\.' | wc -l` da **13**, y con las pruebas, 20 (13 + 7). Así cuadran los 25 del programador: 13 nuevos + 5 cambiados + 7 pruebas.
- **Nada más cambió.** Desde mi verificación no se modificó ningún archivo de `frontend/src`: comprobé que ningún archivo es más reciente que mi sección. En `docs/` solo cambiaron `aprobacion.md`, `resumen-programador.md` y este archivo. `git status` muestra el mismo árbol, y V-01 sigue idéntica (329).
- **No repetí las corridas.** Siguen valiendo las de la verificación: `lint` y `build` con salida 0, y la selección con 292 archivos y 6556 casos, sin rojos.

## Verificación de la corrección de la ronda 1 — ENVIVO-01f (2026-11-24)
Veredicto: **ACEPTADO; el tester puede atacar la ronda 2.**
- Las cifras coinciden con mi corrida.
- Los dos remedios son correctos contra el código y sus tablas de hermanos y vecinos están completas.
- Mis dos mutaciones caen.
- **Recomendación:** que el orquestador le lleve al humano la pregunta del punto 3 (un texto para los errores tardíos en una clase archivada) **antes** de lanzar la ronda 2. Si elige (b), es un cambio pequeño, y conviene que el tester ataque ya con él.

**Verificación propia:**
- Nadie más corría pruebas (sin procesos de `vitest`).
- Sin backend, sin API real ni proveedor, sin navegador. Búsquedas con la exclusión de §E1.4.
- El árbol de `frontend/` sigue siendo el de "Se toca", más la `*.ataque` del tester.

### Comandos y cifras (`frontend/`)
| Qué | Comando | Salida | Última línea | Resumen |
|---|---|---|---|---|
| lint | `npm run lint` | 0 | `> tsc -b` | igual |
| build | `npm run build` | 0 | `✓ built in 865ms` | igual (el tiempo varía) |
| selección más `envivo-01f-r1.ataque` | el mismo comando del resumen (la `*.ataque` vive en `src/features/envivo`) | 0 | `Test Files  293 passed (293)` · `Tests  6593 passed (6593)` | igual (lo corrió dos veces) |
| conteos | `npx vitest list src/features/envivo src/components/en-vivo` | 0 | 235 `VIVO-1F`, 11 casos nuevos de esta ronda, 26 `ATQ-VIVO-F` | 235 y 11 |

### T-12 contra el código (`formulario-sesion.tsx`)
**Lo que la edición tomaba de la fila viva:**
- `versionEditada` se fija al montar la edición (`useState(sesion.version)`) y solo cambia en el bloque `llegoOtraVersion`, es decir, cuando el formulario toma los valores del servidor tras un `409`.
- El `PUT` manda `cuerpoDeEditar(valores, versionEditada)` (línea 198), y el conflicto anota esa misma versión.
- Los valores ya eran del montaje.
- Las duraciones salen ahora de lo escrito.
- La ruta usa `sesion.id`, que no cambia.
- No quedó nada más que el `PUT` tome de la fila viva.

**«Cancelar clase» no manda ninguna condición que deba fijarse.** La ruta 4 (`DELETE`) no lleva cuerpo ni versión, y el servidor solo exige que la clase en vivo no esté abierta. Cancelar una clase en vivo que otra persona acaba de cambiar la cancela igual: es la conducta del plan aprobado (§D-3), no un hermano de T-12.

**Los disparadores de recarga con la edición abierta llegan todos por la prop `sesion`,** y la tabla del resumen los cubre.

### T-13 contra el código
- **La generación cubre los siete manejadores:** `handleProgramar`, `handleGuardar`, los dos pasos de `handleIniciarAhora`, `handleCancelarClase` y la entrada de «Entrar» e «Iniciar».
  - La entrada pasa por `mensajeDeLaEntrada` con la generación del render del clic. Ese cierre lee `sigueVigente` de `ListaDeSesiones`, que sigue montada aunque la fila ya no pinte el botón.
  - Las recargas solo pueden dar T-17, que no promete nada, y con la página desmontada no avisan.
- **`CODIGOS_SIN_PROMESA` está bien elegido.**
  - **Hablan:** T-33, T-35, T-36, T-37 y T-38 dicen qué pasó y no piden repetir. T-31 («Avisa a tu maestro.») pide algo fuera de la interfaz, sin repetir una acción de la página.
  - **Callan:** T-30 («Inténtalo en unos minutos»), T-32 («Inténtalo de nuevo en unos minutos»), T-34 («vuelve a guardar»), T-27, T-28 y T-29 prometen repetir algo que una clase archivada ya no ofrece.
- **Los vecinos del mecanismo** (archivada en vuelo, archivada antes, archivada y restaurada en vuelo, recarga sin cambio, otra clase con `key`) están razonados. Coinciden con `useGeneracionDeSoloLectura` de `components/clase/hooks.ts`, que solo sube al entrar en solo lectura.

### Mis mutaciones (en "Se toca"; guion `scratchpad/manager-01f-mut/mutar_01f_r1.py`; restauradas idénticas con `filecmp` y con el SHA-256 de antes)
| Id | Cambio | Cayó |
|---|---|---|
| G1 (T-12) | el `PUT` con la versión viva (`sesion?.version ?? 0`) | ATQ-VIVO-F01 ×2 y VIVO-1F10 (c) |
| G2 (T-13) | `avisoTrasLaSoloLectura` avisa todo (sin el filtro) | ATQ-VIVO-F07 ×2 y los siete VIVO-1F14 (tardío) |

### Arbitraje
**La duda del programador (un error tardío por la red calla del todo en una clase archivada) es una decisión del humano.** Recomiendo (b).
- **El precedente de la plataforma no es callar.** Las otras vistas con `useGeneracionDeSoloLectura` siguen avisando cuando ya no hay dónde pintar el error: `features/tareas/components/acciones-de-la-tarea.tsx:94` avisa el mensaje del servidor, y en `editar-recurso-view.tsx` el gancho sigue avisando aunque la vista ya no navegue.
- **Callar deja a la persona sin saber si su cambio se guardó.** La lista de solo lectura muestra lo que hay en el servidor, pero nada le dice que mire.
- **(a) Como está:** callar todo lo que promete repetir. Sin texto nuevo.
- **(b) Recomendada:** en lugar de callar, avisar con la **primera oración** del genérico de cada acción, que dice qué pasó sin pedir que se repita:
  - al guardar (programar, «Iniciar ahora» en su primer paso y «Guardar cambios»): «No pudimos guardar la clase en vivo.»;
  - al cancelar: «No pudimos cancelar la clase en vivo.»;
  - al entrar (también la entrada de «Iniciar ahora»): «No pudimos abrir el aula.».

  Vale para los errores que hoy callan: la red, los `5xx`, T-30, T-32 y T-34. Los códigos de `CODIGOS_SIN_PROMESA` no cambian. Es texto nuevo, aunque sale de los ya aprobados (T-27 a T-29), así que lo aprueba el humano. Si elige (b), cambian `data.ts` (tres textos), `avisoTrasLaSoloLectura` y los siete casos VIVO-1F14 (tardío). ATQ-VIVO-F07 («a lo sumo un aviso, ninguno que pida volver a guardar») sigue valiendo.

**La observación del tester, la pestaña del aula cerrada antes de la respuesta, se acepta como está.**
- La cerró la persona, y no hay nada que avisarle.
- Si era un moderador («Iniciar»), el servidor sí abrió el aula. Si nadie entra, se cierra sola: es el estado límite que cubre la nota T-10.
- Si quiere entrar, vuelve a pulsar «Entrar» y la entrada es otra.
- Se anota como conducta conocida, sin decisión del humano.

### Hallazgos
Ninguno que devuelva la corrección.

### Puntos de ataque para la ronda 2 (acotados a los dos remedios y sus vecinos)
1. **T-12:**
   - dos conflictos seguidos (un `409`, los datos nuevos, otra persona cambia otra vez antes de volver a guardar);
   - un `409` con la recarga fallida (T-39) y después una recarga que sí llega;
   - guardar con éxito y volver a abrir «Editar» (la versión nueva);
   - la fila que se mueve de página o sale y vuelve mientras se edita;
   - la edición abierta en la clase A, saltar a B y volver.
2. **T-13, por cada uno de los siete manejadores:**
   - archivar con la petición en vuelo y responder cada código (los de `CODIGOS_SIN_PROMESA` hablan una vez; los demás callan, o la primera oración si el humano elige (b));
   - archivar y restaurar en vuelo;
   - el éxito tardío (T-24 a T-26 siguen saliendo);
   - la vista desmontada además de archivada;
   - la entrada con la fila ya desmontada por la solo lectura.
3. **Que con la clase activa nada cambie:** las frases de recuperación de §E6.B.6 siguen avisando igual.

### Verificación del aviso tardío sin promesa — ENVIVO-01f
Veredicto: **ACEPTADO.** El tester ataca la ronda 2. Queda una propuesta para `DESIGN.md`, que va al humano y no bloquea.

1. **Mis corridas coinciden con el resumen.**
   - `npm run lint` (`frontend/`): salida 0, última línea `> tsc -b`.
   - La selección más `envivo-01f-r1.ataque`: `Test Files  293 passed (293)` · `Tests  6596 passed (6596)`. Son 6593 más 3 casos nuevos.
2. **Los textos son los aprobados y no hay otros.** `GENERICOS_SIN_PROMESA` (`features/envivo/data.ts:123-127`) trae exactamente «No pudimos guardar la clase en vivo.», «No pudimos cancelar la clase en vivo.» y «No pudimos abrir el aula.», la decisión literal del humano. No se agregó ningún texto más.
3. **Cada acción usa su texto.** Lo comprobé en las llamadas:
   - `formulario-sesion.tsx:128`, `mostrarErrorDelEnvio`, que usan programar, «Guardar cambios» y el primer paso de «Iniciar ahora»: `"guardar"`;
   - `formulario-sesion.tsx:241`, la entrada de «Iniciar ahora»: `"entrar"`;
   - `fila-de-sesion.tsx:99`, «Entrar» e «Iniciar»: `"entrar"`;
   - `fila-de-sesion.tsx:111`, cancelar: `"cancelar"`.

   Mi mutación H1 (toda acción con el texto de guardar) tumba 4 casos: VIVO-1F23 (g) y los tardíos «cancelar, 500», «"Iniciar", red caída» y «"Iniciar ahora", 500 en la entrada». Quedó restaurada idéntica con `cmp`.
4. **Arbitraje de los dos casos que decidió el programador:**
   - **Un `5xx` tardío avisa como la red: se acepta.** Es la misma clase de fallo de K-01 (`esFalloDeRedOServidor`). La persona sabe que no se guardó, o que no entró.
   - **El `503 ENVIVO_NO_DISPONIBLE` calla: se acepta.**
     - Ese código solo puede llegar en la entrada (programar, guardar y cancelar no llaman al proveedor), así que no deja a nadie con la duda de si algo se guardó.
     - En una clase archivada, la persona ya no puede volver a entrar. Lo que ve es que la pestaña nueva se cierra.
     - Cabe en la decisión literal del humano, que habla del error de red.
     - Si el tester lo encuentra confuso, cambiar a «No pudimos abrir el aula.» es un ajuste de una línea, sin texto nuevo.
   - **Siguen callando, dentro de la decisión del humano:** T-30, que no es un fallo de la red, y T-34, el conflicto, que en una clase ya archivada no se puede resolver.
5. **`DESIGN.md` §7.35: recomiendo mencionarlo**, porque es una conducta visible con textos nuevos y §11 pide documentar lo que crea el encargo. Es un cambio a lo que el humano autorizó transcribir, así que se lo lleva el orquestador. El texto exacto: la viñeta «**Clase archivada:**» de §7.35, que hoy dice

   > - **Clase archivada:** las dos listas se leen, sin la tarjeta de programar, la nota ni ningún control (§7.32).

   pasa a

   > - **Clase archivada:** las dos listas se leen, sin la tarjeta de programar, la nota ni ningún control (§7.32). Si una acción que estaba en curso falla por la red o el servidor después de que la clase se archivó, el aviso dice solo lo que pasó, sin pedir que se repita: «No pudimos guardar la clase en vivo.», «No pudimos cancelar la clase en vivo.» o «No pudimos abrir el aula.».

## Verificación de la corrección de la ronda 2 — ENVIVO-01f (2026-11-25)
Veredicto: **ACEPTADO; el tester puede atacar la ronda 3.**
- Las cifras coinciden con mi corrida y mis dos mutaciones caen.
- El mecanismo queda cerrado: el aviso se decide **al llegar la respuesta**, con el estado de la clase en la misma caché de la que `ClaseLayout` saca la solo lectura.
- El límite que declara el programador se acepta como riesgo, sin decisión del humano (abajo).

**Verificación propia:**
- Nadie más corría pruebas (sin procesos de `vitest`).
- Sin backend, API real, proveedor ni navegador. Búsquedas con la exclusión de §E1.4.
- `git status` muestra el mismo árbol de "Se toca" más las dos `*.ataque` del tester.

### Comandos y cifras (`frontend/`)
| Qué | Salida | Última línea | Resumen |
|---|---|---|---|
| `npm run lint` | 0 | `> tsc -b` | igual |
| `npm run build` | 0 | `✓ built in 944ms` | igual (el tiempo varía) |
| la selección de siempre, más `envivo-01f-r1` y `-r2.ataque` | 0 | `Test Files  294 passed (294)` · `Tests  6626 passed (6626)` | igual (lo corrió dos veces) |

### Contraste con el código
**T-14:**
- `fallosDeLaListaRef` se pone al día en cada render (`formulario-sesion.tsx:75-78`).
- El conflicto anota los fallos **al llegar el `409`** (`:152`), así que T-39 solo sale si falla la recarga que pidió ese `409`.
- La tabla de T-14 del resumen es correcta, también la fila de una recarga en vuelo que se une a la del `409` (`cancelRefetch: false`).

**T-15 y T-16:**
- `useClaseEnSoloLecturaAhora` (`hooks.ts:135-141`) lee `claveClaseDetalle(claseId)` en el momento de llamarla. La caché guarda `ClaseRespuesta` (`useClase` hace `select`), y `.clase.archivadaEn` no nula es la misma regla de `estaArchivada`, con la que `ClaseLayout` provee el contexto.
- Las dos funciones puras deciden con ese dato, y cada manejador lo consulta cuando ya llegó la respuesta:
  - el formulario, `:130-135` y `:235`;
  - la fila, `:91` y `:102-108`.
- Su tabla de estados vecinos (A, B, C y D, por vista montada o desmontada y por cada desenlace) coincide con el código.

**S5 (`soloLectura ||` en el formulario):** se acepta la redundancia, porque con el contexto en solo lectura el formulario deja de pintarse en el mismo render (`conControles` y `gestionable`). Hace bien en conservar la condición: la caché se actualiza antes de que React vuelva a pintar, así que en ese hueco `montado.current` sigue en verdadero y la condición es la única que lo ve.

**Quitar `useGeneracionDeSoloLectura` de 01f no rompe ninguna garantía.** En las demás vistas, esa función solo impide que un efecto asíncrono que llega tarde reinicie, navegue o mueva el foco. En 01f:
- ningún manejador navega;
- los formularios ya están desmontados en solo lectura, así que no hay nada que reiniciar;
- el foco lo deciden `useFocoDeLaLista`, que no lo mueve en solo lectura, y `ClaseLayout` (VIVO-1F14 lo comprueba a los 300 ms).

Es una desviación del texto de §E6.B.4 (6), que la nombraba. Cumple su propósito y queda anotada para la medición.

### Mis mutaciones (en "Se toca"; `scratchpad/manager-01f-mut/mutar_01f_r2.py`; restauradas idénticas con `filecmp` y con el SHA-256 de antes)
| Id | Cambio | Cayó |
|---|---|---|
| J1 (T-14) | el conflicto con los fallos del clic (`fallosDeLaLista`) | ATQ-VIVO-G04, VIVO-1F10 (d) y (e) |
| J2 (T-15 y T-16) | `avisoFueraDeLaVista` con la clase en solo lectura da el aviso completo | 12, entre ellos ATQ-VIVO-G05 ×2, ATQ-VIVO-F07 ×2 y los VIVO-1F14 tardíos |

### Arbitraje del límite declarado
**El caso:** la persona salió de la clase, el administrador (el único que archiva) la archivó mientras la petición volaba, y nadie volvió a pedir el detalle. Entonces la caché dice «activa» y el aviso tardío sale completo, con «Inténtalo de nuevo».
- **No contradice la decisión del humano.** La decisión dice «con la clase ya archivada» y presupone que la interfaz lo sabe. Aquí no lo sabe, como no lo sabría en ninguna otra vista.
- **Es poco probable.** Necesita, a la vez, que la persona deje la clase con la petición en vuelo, que el administrador la archive en esos segundos y que la petición falle por la red.
- **Se corrige solo.** Si la persona lo intenta de nuevo, el servidor responde `409 CLASE_ARCHIVADA`, que da T-36 y pasa la página a solo lectura. Si vuelve a la clase, `ClaseLayout` pide el detalle y ve la archivada.
- **Las dos formas de cerrarlo no convienen.** Pedir el detalle antes de avisar agrega una petición en un camino de error para un caso raro. El `409 CLASE_ARCHIVADA` ya se usa cuando el servidor alcanzó a verlo.
- **Decisión:** se acepta como riesgo, sin decisión del humano. Va como observación al cierre.

### Hallazgos
Ninguno que devuelva la corrección.
- **Observación para el cierre:** tras un `409`, si la recarga falla con un `403`, el formulario dice T-39 («Revisa tu conexión…») y la lista se reemplaza por su error. El texto habla de la conexión cuando no lo es. El plan no distingue el tipo de error de esa recarga, y quien ve el `403` ya está perdiendo el acceso a la clase. No pide cambio.

### Puntos de ataque para la ronda 3 (la última; acotados al mecanismo de la ronda 2)
1. **El hueco entre la caché y el render:** que el detalle de la clase llegue archivado en el mismo momento que el error de la acción, con el formulario todavía montado. Debe salir el aviso sin promesa, no el `MensajeError` del formulario.
2. **Archivar y restaurar con dos acciones en vuelo** (guardar en una fila y cancelar en otra), y el aviso de cada una según el estado al llegar.
3. **T-14 con dos `409` seguidos y una recarga ajena que falla entre los dos.** T-39 solo si falla la recarga de un `409`.
4. **La entrada** («Entrar», «Iniciar» y la de «Iniciar ahora») con la fila desmontada por la solo lectura y la clase restaurada antes de la respuesta: el aviso completo.
5. **Que con la clase activa todo siga igual** (las frases de recuperación de §E6.B.6).

## Revisión final — ENVIVO-01f (2026-11-25)
Veredicto: **APROBADO.** Nada bloquea el commit de 01f.

**Verificación propia:**
- Nadie más corría pruebas (sin procesos de `vitest`).
- Sin navegador, sin API real ni proveedor. Búsquedas con la exclusión de §E1.4.
- **No corrí el backend.** 01f no lo toca: `git diff --stat c4b0c03` sobre `backend/`, `shared/`, `infra/` y `.claude/` sale vacío, y no veo motivo para correrlo.

### 1. Suite completa del frontend
| Qué | Comando (`frontend/`) | Salida | Última línea |
|---|---|---|---|
| lint | `npm run lint` | 0 | `> tsc -b` |
| build | `npm run build` | 0 | `✓ built in 859ms` |
| test | `npm run test` | 0 | `Test Files  392 passed (392)` · `Tests  9313 passed (9313)` · `Duration  555.88s` |

**La diferencia con el cierre de 01c2** (382 / 9008) son **+10 archivos y +305 casos**, contados con `npx vitest list src/features/envivo src/components/en-vivo`:
- Las 7 pruebas del programador suman 251 casos: `lib-01f` 30, `en-vivo-01f` 35, `formulario-sesion-01f` 51, `filas-01f` 47, `caminos-01f` 62, `estatico-01f` 8 y `entrar-01f` 18.
- Las 3 `*.ataque` del tester suman 54: `envivo-01f-r1` 26, `-r2` 17 y `-r3` 11.
- 9008 + 305 = 9313.
- Los cinco C-n cambian líneas, no la cantidad de casos.

### 2. Verificación final
- **"Se toca" (31):**
  - 25 del programador: 13 nuevos de producción, 5 cambiados y 7 pruebas;
  - los 5 C-n: C-22 a C-26;
  - `docs/DESIGN.md`.

  Las 3 `*.ataque` del tester se suman fuera de la lista, como en 01c. `git status --short --untracked-files=all frontend` da **33** entradas (25 + 5 + 3). El «32» de tu mensaje es un desliz de conteo, sin efecto.
- **"No se toca":** frente a `c4b0c03` no cambian `backend/`, `shared/`, `infra/`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, ESSENTIALS, `ARCHITECTURE.md`, `PRD.md`, `package-lock.json` ni `frontend/package.json`. En `frontend/` solo cambian los archivos de "Se toca". `docs/ESTADO.md` es del orquestador.
- **`AGENTS.md`:** `78da2a32…f03a`.
- **Plan:** `27e55c57…39d0`, sin cambio desde P-01.
- **V-01:** 332 `*.ataque`, con mi lista idéntica a `envivo01/v01-envivo-01f-r3.txt`.
  - Frente a `c4b0c03` cambian exactamente las cinco de los C-n (`clases-r1`, `apiClient-ch3-r1`, `estatico-02c-r1`, `badge-03b-r1` y `entregas-01d-r1`), y se suman las tres del tester.
  - El programador no modificó, saltó ni borró ninguna.
- **`docs/DESIGN.md` (`251dc938…a740`):** frente a `c4b0c03` cambian la remisión de §7.8 (la variante `evento`), las dos de §7.16 (el enlace del encabezado; «Clases en vivo» no es sección) y §7.35 nueva. Su viñeta «Clase archivada» trae el aviso tardío que aprobó el humano.
  - **El texto coincide con el código:** extraje por programa los 34 textos entre «» de §7.35 y los busqué en `features/envivo/data.ts` y `features/clases/data.ts`. Están todos, salvo los dos ejemplos armados: «En vivo hoy · 18:00» y la fecha de ejemplo.
  - Las variantes y los tamaños de §7.35 (`primary` solo en «Programar», `outline` y `sm` en «Entrar» e «Iniciar», `ghost` en «Editar» y «Cancelar clase», `destructive` en «Sí, cancelar clase» y `outline` en «No cancelar») coinciden con los componentes.

### 3. Definición de terminado de 01f
- **El requisito:** RF-40 en la interfaz. La página «Clases en vivo» de la clase deja programar, «Iniciar ahora», editar y cancelar, ver «Próximas» y «Anteriores», y entrar al aula con DH-01 y DH-20. Usa las rutas 1 a 5 de 01b sin tocar el backend.
- **Estructura de `CLAUDE.md`:** `features/envivo/{types,data,lib,hooks}.ts`, `components/` y la vista.
  - Lo compartido vive en `components/en-vivo/`, `services/envivoService.ts` y `lib/fecha-local.ts`.
  - Ningún módulo importa de otro. Lo vigilan `refactor-01c-r1:419` y `estatico-01f`.
  - Solo hay interfaces de Props en los componentes.
- **Los textos son los aprobados, literales:** T-01 a T-39 con el T-16 nuevo, y los tres del aviso sin promesa.
- **Tokens:** ningún valor suelto, `fixed`, «Ocultar», vidrio suelto ni escala anulada (V-02 a V-07, V-16 y `estatico-01f` en verde). La variante `evento` mide 7.9:1.
- **Componentes:**
  - Hay una sola `primary` («Programar»).
  - `enEspera` cuenta 104, en V-06 con C-22.
  - La guarda con ref está en un manejador con nombre, más la caché de mutaciones donde un clic reenviaría.
  - Ningún `disabled`.
  - La vista lleva `key={claseId}`.
- **Formularios:** `ErrorDeCampo` y `MensajeError`, un solo mensaje y `autoComplete="off"`. Los `VALIDACION` fuera de contrato, (i) a (v), están en VIVO-1F22, y `ENTRADAS_FUERA_DE_CONTRATO` en VIVO-1F23.
- **Errores:** pasan por `lib/errores-de-api.ts` (`mensajeDeErrorDeApi` y `mensajeDeErrorDeConsulta`). Nada lee `.message` y nada avisa de lo que redirige `apiClient`.
- **El foco:** nunca va a `<body>`. Sigue §7.14 y §7.32 con `useFocoDeLaLista`, `useFocoAlCargarMas` y la raíz con `tabIndex={-1}`.
- **La solo lectura:** se lee del contexto. El aviso tardío se decide al llegar la respuesta.
- **La matriz y las frases de recuperación:** la matriz se contrastó en mi verificación del resumen. Las frases 0 a 7 tienen sus caminos en `caminos-01f` (62 casos), con `rutas` y la configuración de `providers`.
- **DH-01:** la pestaña se abre en el clic, con `opener` anulado y `location.replace`; si la ventana está bloqueada, se entra en la misma pestaña. El enlace nunca se muestra ni queda en la caché. C-26 lo vigila.
- **DH-20:** sin «Entrar» ni «Iniciar» en «Anteriores».
- **`lint`, `build` y `test`:** en verde.
- **Sin endpoint, sin migración y sin cambio de infraestructura.**
- **`DESIGN.md` está al día con §7.35.** `CLAUDE.md` se actualiza al cierre de ENVIVO (K-08 y §E1.10).

### 4. Arbitraje de lo pendiente
| Pendiente | Arbitraje y destino |
|---|---|
| Ronda 1: «Programar» se pinta en espera y «Iniciar ahora» no, con el formulario montado de nuevo durante el primer paso de «Iniciar ahora» | **Se acepta.** Es solo visual y nada se manda dos veces. Sin destino |
| Ronda 1: una recarga en vuelo antes del `409` trae la versión vieja y el siguiente guardado recibe otro `409` | **Se acepta** como conducta conocida: se recupera en un paso. Sin destino |
| Ronda 1: la pestaña del aula que la persona cierra antes de la respuesta | **Se acepta como está.** La cerró ella, y si era «Iniciar» el aula vacía se cierra sola (T-10). Sin decisión del humano |
| Rondas 1 a 3, «Para 01g1»: la traducción de la entrada en `features/clases` (`null` solo ante lo que redirige); el aviso tardío fuera de `ClaseLayout`, con el detalle de la clase casi nunca en la caché | **A la enmienda de arranque de 01g1** (punto 5) |
| Rondas 1 a 3, «Para 01h»: la versión de T-12 y T-14 si las salas reutilizan el formulario; el aviso tardío de una sala, que no tiene clase | **A la enmienda de arranque de 01h** (fila de `ESTADO.md` §3) |
| Ronda 2: dos acciones en vuelo dan dos avisos sin promesa | **Se acepta:** son dos fallos de dos acciones |
| Ronda 3: S5 no es redundante (el tester corrige la nota del programador) | **Se acepta.** El código ya conserva la condición, y la nota queda corregida por el reporte del tester |
| Mi observación: T-39 tras un `403` | **Cerrada.** El tester mostró que la lista se reemplaza por T-37 y que el formulario se desmonta en ese mismo render |
| Mi observación: `useGeneracionDeSoloLectura` | **Desviación del texto del plan** (§E6.B.4 (6)), aceptada en la verificación de la ronda 2. Va a la medición |
| El límite aceptado: la persona salió de la clase y la clase se archivó sin que nadie volviera a pedir su detalle | **Riesgo aceptado** (se corrige solo con el `409 CLASE_ARCHIVADA`). Sin destino |
| El predicado «red o `5xx`», ahora en tres módulos (`clases`, `tareas` y `envivo`) | **Fila de `ESTADO.md` §3**, con destino el retiro de compatibilidad e higiene antes de DEPLOY (subirlo a `lib/errores-de-api.ts`) |
| `CLAUDE.md`: «Ubicaciones compartidas» (`components/en-vivo/`, `services/envivoService.ts`, `lib/fecha-local.ts`), la segunda excepción de `navegacion.ts` (`llevarAlAula`, K-08) y la fila del módulo `envivo` | **Al cierre de ENVIVO** (documentos de §E1.10, o la primera tanda si DH-19 (a) se cumple al cerrar 01h). Fila de `ESTADO.md` §3 |

**La comprobación humana** (§E6.B.10 y K-05). Con DH-19 (a), la tanda de ENVIVO se hace al cerrar 01h, con hasta 7 puntos y 10 minutos, aparte de la de FORO-01. 01f deja listos:
- el **punto 1** (maestro: «Clases en vivo» › «Iniciar ahora» abre el aula en una pestaña nueva, como moderador);
- el **punto 3** (alumno: «Entrar» de una clase en vivo no iniciada dice «Tu maestro todavía no inicia esta clase en vivo…» y no abre el aula);
- el **punto 5** (el maestro cierra la sala);
- la mitad del **punto 4** (la página a 360 px).

Si 01g1 no llega antes, el punto 2 (el alumno entra) también se puede hacer desde la página.

Sugiero además, dentro de esos puntos y sin sumar ninguno, que el humano mire en el punto 1 que la pestaña nueva no muestre la página vacía más de un momento, y que con el bloqueador de ventanas activo entre en la misma pestaña.

### 5. ¿Enmienda de arranque para 01g1? Sí, corta, como prevé §D-R0
Debe escribirse sobre el commit de 01f y traer:
1. **El recuento de "Se toca"** (unos 14, según §E6.1) y la lista cerrada de pruebas normales sacada por grep: las de los inicios que enumeran sus bloques (`inicio-estudiante-view.test.tsx`, `inicio-maestro-view.test.tsx` y las que cuenten enlaces o botones del inicio).
2. **Los seis inventarios contra el árbol de 01f,** con las 52 pruebas que leen el código (las 49 más las 3 de 01f).
   - **V-06 (C-22):** cuánto suma `enEspera=`. Si «Próximas» solo reutiliza `BotonEntrar`, suma 0 y no hay C-n.
   - **C-24:** si los inicios llaman a `perspectivaDeRuta(`.
   - **C-23 y C-26:** no deberían cambiar si la traducción vive en `features/clases/lib.ts` (que ya importa la lista de códigos) y no se abre otra pestaña.
   - **`estatico-01f`:** su alcance si 01g1 toca `services/envivoService.ts`.
   - **CH4-04:** sin `isFetchingNextPage`.
3. **Lo que dejó 01f en §E6.B.11:**
   - `BotonEntrar` y `useEntrarAlAula`, con la ruta de la clase en vivo o la de la sala (ruta 11);
   - la consulta de `CLAVE_PROXIMAS` en `envivoService`;
   - la traducción de la entrada en `features/clases`, que da `null` solo ante los tres códigos que redirigen;
   - el camino «Entrar desde Próximas» en las frases de T-29, T-30 y T-32;
   - marcar vieja `CLAVE_PROXIMAS` al archivar y restaurar una clase (`features/clases/hooks.ts`).
4. **Los textos de las salas:** la entrada de una sala ya tiene sus textos en el servidor («La administración todavía no inicia esta sala. Inténtalo en unos minutos.», «La sala está llena. Avisa a administración.»). La enmienda los copia como fijos y los lleva al humano si son nuevos en la interfaz.
5. **El aviso tardío en «Próximas»** (observaciones de las rondas 2 y 3):
   - el inicio vive fuera de `ClaseLayout` y casi nunca tiene el detalle de la clase en la caché;
   - tampoco tiene un contexto de solo lectura: «Próximas» no lista clases archivadas;
   - recomiendo el aviso completo, sin filtro. Si el aula ya no existe o la clase se archivó, reintentar da el código del servidor (`CLASE_ARCHIVADA` o `SESION_NO_ENCONTRADA`), que no promete nada.

   La enmienda lo decide y lo escribe en la matriz.
6. **Los estados del bloque:** §D-5 dice que sin elementos el bloque no se pinta; la enmienda debe fijar qué se ve mientras carga y si falla, con su texto y su frase de recuperación (los caminos desde el inicio).
7. **Lo aprendido en 01f, como reglas del plan:**
   - las pruebas se escriben y se ven en rojo antes del código;
   - en jsdom, dos `click` seguidos sobre un `submit` mandan un solo `submit`: las guardas de un formulario se prueban con `fireEvent.submit`;
   - cada guarda declarada se comprueba quitándola;
   - el aviso de una respuesta tardía se decide al llegar la respuesta, nunca con lo capturado al empezar.

### 6. Para el cierre: textos listos para copiar

#### (a) `docs/ESTADO.md` §3
**Filas que cambian:**
- En la fila que empieza con «| ENVIVO-01b: notas para la enmienda de arranque de 01c», la celda de "Destino" pasa a ser:
  > **01c y 01f, hechos:** 01c (Enmienda 4 y ENVIVO-01c, 2026-11-23): las anclas de C-5 a C-8 y E6, VIVO-1B06, C-20, el `modoDeApertura` y las tres lecciones de 01b para las salas; 01f (Enmienda 6, §E6.B, y ENVIVO-01f, 2026-11-25): O-23, O-24 y la decisión 5 de 01b
- En la fila que empieza con «| ENVIVO-01c2: la forma de la lista de grabaciones dentro de `<root>`», la celda de "Destino" pasa a ser:
  > **Hecho (comprobación 2, 2026-11-24):** dentro de `<root>`, la lista va en `recordings/recording`, como en BigBlueButton estándar

**Filas nuevas** (al final de la tabla):
> | ENVIVO-01f: notas para la enmienda de arranque de 01g1: «Próximas» reutiliza `BotonEntrar` y `useEntrarAlAula` (la ruta de la clase en vivo o la de la sala) y `CLAVE_PROXIMAS`; la traducción de la entrada en `features/clases` da `null` solo ante los tres códigos que redirigen; los textos de la entrada a una sala; el camino «Entrar desde Próximas» en las frases de recuperación; marcar vieja `CLAVE_PROXIMAS` al archivar y restaurar; los estados del bloque al cargar y si falla; el aviso tardío fuera de `ClaseLayout` (recomendado: el completo, sin filtro); V-06 y las pruebas que leen el código contra el árbol de 01f | La enmienda de arranque de 01g1 | `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Revisión final — ENVIVO-01f", punto 5 |
> | ENVIVO-01f: notas para la enmienda de arranque de 01h: si la edición de una sala reutiliza el formulario de 01f, hereda la versión fijada al abrir (T-12) y los fallos de la lista al llegar el `409` (T-14); el aviso tardío de una sala no tiene clase en la caché y necesita su propio dato de «ya no se puede» (la sala cancelada o abierta); `BotonEntrar` con la ruta y los textos de la sala | La enmienda de arranque de 01h | ídem, punto 4 |
> | ENVIVO-01f: el predicado «fallo de la red o del servidor» (no es un `ApiError`, `SIN_CONEXION` o un estado de 500 o más) vive repetido en `features/clases/lib.ts`, `features/tareas/lib.ts` y `features/envivo/lib.ts`; subirlo a `lib/errores-de-api.ts` (hoy de "No se toca") con sus pruebas | El retiro de compatibilidad e higiene de pruebas, antes de DEPLOY | ídem, punto 4 |
> | ENVIVO-01f: `CLAUDE.md` al cierre de ENVIVO: en "Ubicaciones compartidas", `components/en-vivo/` (`BotonEntrar`, la pestaña del aula), `services/envivoService.ts` (claves) y `lib/fecha-local.ts`; en `services/navegacion.ts`, «único punto de redirección fuera del router», la segunda excepción: `llevarAlAula` con la ventana bloqueada, como la descarga de `adjuntos` (K-08); y la fila del módulo `envivo` en la tabla de módulos (la página «Clases en vivo» de la clase) | El cierre de ENVIVO (documentos de §E1.10); con DH-19 (a), la primera tanda al cerrar 01h | `plan.md`, §E6.B.11 y K-08 |

#### (b) Mensaje de commit propuesto
```
feat(envivo): ENVIVO-01f, la página «Clases en vivo» de la clase

Ruta en-vivo bajo ClaseLayout en las tres perspectivas, con el enlace «Clases en vivo» del
encabezado (también en una archivada). Programar, «Iniciar ahora», editar y cancelar una clase en
vivo, «Próximas» y «Anteriores» de 20 en 20, y «Entrar» o «Iniciar» con BotonEntrar
(components/en-vivo): la pestaña del aula se abre en el clic con opener anulado, con vuelta a la
misma pestaña si el navegador la bloquea; el enlace nunca se muestra ni queda en la caché. La
edición manda la versión con que se abrió; el aviso de una respuesta tardía se decide al llegar,
con la clase en solo lectura sin pedir repetir. Variante evento de Badge; fechaLocalAIso e
isoAFechaLocal suben a lib/fecha-local.ts. DESIGN.md §7.35 y remisiones de §7.8 y §7.16.
C-22 a C-26. Tester: r1 ROTO (T-12, T-13), r2 ROTO (T-14 a T-16), r3 RESISTE.
```

#### (c) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01f, cerrada (manager: APROBADO).**
> 1. Cada clase tiene ya su página «Clases en vivo», con un enlace en el encabezado. El maestro y el administrador programan, editan o cancelan clases en vivo, o pulsan «Iniciar ahora». El alumno ve las próximas y entra.
> 2. «Entrar» e «Iniciar» abren el aula en una pestaña nueva. Si el navegador la bloquea, se entra en la misma. El enlace del aula nunca se muestra.
> 3. Las clases anteriores no tienen «Entrar» ni «Iniciar», como decidiste (DH-20).
> 4. En una clase archivada, la página solo se lee. Si algo falla justo cuando se archiva, el aviso dice solo lo que pasó, como decidiste.
> 5. El tester hizo tres rondas. Encontró que guardar podía pisar el cambio de otra persona y que algunos avisos llegaban mal en una clase archivada. Todo quedó corregido.
> 6. Suite completa del frontend en verde: 392 archivos y 9313 casos. `lint` y `build`, también. El backend no cambió.
> 7. Tu revisión en el navegador de esta página va en la tanda que se hará al cerrar las salas (01h), junto con la de FORO-01.
> 8. Sigue «Próximas clases en vivo» en los inicios (01g1), con su enmienda corta de arranque.

#### (d) La medición de la subentrega (para `docs/ESTADO.md` §6)
| Concepto | Valor |
|---|---|
| Rondas del tester | r0 (C-23 a C-25, con PARADA P-01), r0 repetida (C-23 a C-26), r0 bis (C-22 y arranque limpio), r1 **ROTO** (T-12 alta, T-13 baja), r2 **ROTO** (T-14 media, T-15 y T-16 bajas) y r3 **RESISTE**. Son 3 rondas de ataque |
| Rondas extra por hermanos o estados vecinos | **1:** la r2. T-14, T-15 y T-16 eran estados vecinos de los remedios de T-12 y T-13 (la versión y el aviso tardío). La r3 no encontró nada |
| Resúmenes devueltos | **1 de 4** (la implementación, por la cifra M-01: «Nuevos de producción (14)» eran 13). Las correcciones de las rondas 1 y 2 y el aviso tardío, aceptados |
| PARADAS | **1: P-01.** La ronda 0 se detuvo porque `entregas-01d-r1` exigía que solo un archivo tuviera `_blank`. Se resolvió con C-26, corrección del plan |
| Decisiones llevadas al humano | La Enmienda 6 con los textos en bloque, DH-19 (PR al cerrar las salas si el proveedor no responde) y DH-20 (sin entrar en «Anteriores»). El aviso tardío sin promesa (opción (b)) y su texto en `DESIGN.md` §7.35 |
| Enmiendas del plan | La Enmienda 6 (parte A y parte B), con sus correcciones K-01 a K-09 y P-01 (C-26) |
| Interrupciones | El límite de uso cortó al tester a media ronda 1 (2026-11-24); se reanudó sin cambios a medias. Antes, el corte de la sesión del orquestador durante la Enmienda 6 |
| Desviaciones de proceso | **Del programador:** escribió `formulario-sesion-01f`, `filas-01f`, `caminos-01f` y `estatico-01f` después de sus componentes (declarado; las mutaciones muestran que vigilan). Quitó `useGeneracionDeSoloLectura`, que el texto del plan nombraba en §E6.B.4 (6), y la cumplió por otra vía (aceptado). Declaró redundante una condición (S5) que no lo era (lo corrigió el tester; el código la conservaba). |
| Incidentes | Un comentario del programador puso en rojo `estatico-02c-r1` y lo corrigió en el comentario. Reescribió VIVO-1F15, que pasaba sin la guarda. El tester tuvo un error de tipos en su archivo de la r2, corregido sin cambiar aserciones. |

### Lo que no pude verificar
- **Lo que exige un navegador:** la página a 360 px, la apertura real de la pestaña nueva (y con el bloqueador activo), el foco con teclado y lo que se ve del aula. Va a la comprobación humana del cierre de 01h (puntos 1, 3, 4 y 5).
- **La conducta del proveedor al entrar:** las pruebas usan un `fetch` falso y no llaman a la API real.

## Verificación de la Enmienda 7 — ENVIVO-01 (2026-11-25)
Veredicto: **CAMBIOS REQUERIDOS (al arquitecto), por un punto de inventario que pondría en rojo una prueba normal no listada (L-01).** La corrección es corta.
- El diseño, las decisiones técnicas, los textos y el texto de `DESIGN.md` están bien.
- Con L-01 corregido, verifico solo ese diff y queda **APROBADO PARA EL HUMANO**.
- Lo verifiqué solo leyendo, sin suites, con la exclusión de §E1.4.
- `plan.md` mide 2222 líneas, SHA-256 `f8a8e454…dc4b`, sobre `75dc22e`.

### 1. El diff contra la copia previa
`git diff --no-index` contra `envivo01/plan-antes-arranque-01g1.md` (`27e55c57…39d0`, 2094 líneas) da 132 inserciones y 4 eliminaciones:
- la línea de estado;
- §E7 entera (líneas 14 a 140);
- 4 marcas: §E6.1 (01g1), §E6.B.11 (01g1), "Subentregas" y la fila «Próximas (01g)» de la "Matriz".

**Solo §E7 y sus marcas.**

### 2. El diseño contra `75dc22e`
- **La ruta 12:** `protegido({ roles: ["estudiante", "maestro"] })`, así que el administrador recibe `403 ROL_NO_PERMITIDO`. `proximaClaseEnVivoSchema` trae `id`, `tipo`, `titulo`, `inicio`, `duracionMinutos` y `clase` (`{ id, nombre }` o `null` en una sala), con un máximo de 20. El diseño usa `clase.id` y `tipo`, que existen.
- **Subir funciones y textos a `components/en-vivo/`:** `esHoy`, `textoDeLaInsignia`, `textoDeFechaDeLaSesion` y `rutaDeEntradaDeSesion` (que ya armaba la ruta completa) pasan a `lib.ts`, y un `data.ts` nuevo recibe los textos. Lo comprobé:
  - **C-26 sigue en verde** si `lib.ts` conserva un solo `_blank` y ningún comentario lo nombra, como pide §E7.1.
  - **`estatico-01f` es la única prueba que se rompe por la lista de archivos (`ESPERADOS`),** y entra a la lista cerrada.
  - **`refactor-01c-r1:427` no se afecta:** su tabla no incluye esos símbolos.
  - **Las `*.ataque` del tester de 01f** importan de `features/envivo/lib`, y la reexportación conserva los nombres.
  - **VIVO-1G11 y 1G15** fijan que la función es la misma y que se define una sola vez.

### 3. Las decisiones técnicas
- **(a) El aviso completo, sin filtro, en los inicios: es técnica.** No contradice la decisión del humano («aviso sin pedir repetir»), que aplica cuando la página ya sabe que la clase está archivada. El inicio no lo sabe: no tiene contexto de solo lectura y «Próximas» no lista archivadas. Si la clase se archivó, reintentar da `409 CLASE_ARCHIVADA` (T-36) y la fila sale.
- **(b) No marcar vieja «Próximas» al archivar o restaurar: es técnica, y correcta.**
  - El administrador es el único que archiva, y su caché no tiene esa clave (la ruta 12 le responde 403).
  - Cada pestaña tiene su propio `QueryClient`, así que invalidar en la del administrador no llegaría a la del maestro ni a la del alumno, ni siquiera en el mismo navegador.
  - No hay maestros con permisos de administrador: el rol es único.
  - La persona afectada ve la lista renovada con `staleTime` (30 s; `refetchOnWindowFocus` está en `false`) al volver al inicio o al pulsar «Inicio». Si intenta entrar antes, recibe T-36 o T-35 y la fila sale (`renuevaProximas`).
  - Corrige §E6.B.11, que sugería sumarlo.
- **(c) Quitar la duración y la agrupación por fecha (N-21): lo acepto.** El texto de cada fila ya lleva la fecha larga con año y la hora, y el bloque tiene hasta 20 filas, de la más cercana a la más lejana. La duración vive en la página de la clase. Es un ajuste de diseño de un bloque de resumen y queda escrito en el texto de `DESIGN.md` que aprueba el humano.

### 4. Inventarios, frases de recuperación y matriz
- **(1) Pruebas que leen el código:** correcto. Solo cambia `estatico-01f`, más C-27 y C-28 por los dobles de `./hooks`.
- **(2) Conducta con la vista desmontada o por conteo de peticiones: falta una prueba (L-01, abajo).** Las demás que montan los inicios reciben un `500` por omisión, y el bloque responde con G-03 sin `role="alert"` ni aviso. Comprobé que ninguna afirma un texto que coincida con G-03 ni tiene una consulta `getBy` que choque con él.
- **(3) Mutaciones de otros módulos:**
  - las de 01f (programar, «Iniciar ahora», editar y cancelar) ya marcan viejo `CLAVE_PROXIMAS`;
  - unirse a una clase lo suma 01g1;
  - las salas de 01h, inscribir, dar de baja y restringir las hace otra persona, en otra caché (punto 3 (b)).

  La lista es correcta.
- **(4) a (6):** sin claves nuevas y sin paginación. El foco va a la `section` y nunca a `<body>`. G-04 se recuerda por montaje, a propósito: si la vista se monta de nuevo sin filas, el bloque no se pinta.
- **Las frases de recuperación tienen sus caminos:** G-03 (pulsar «Inicio», volver antes de 30 s y el historial) y los de la entrada.
- **La matriz y los `VALIDACION` de los ids** son coherentes con 01f.

### 5. Textos y `DESIGN.md`
- **G-01 a G-04 siguen el tono de §9.** G-03 tiene la misma forma que T-16, y G-04 dice el dato.
- **G-06 a G-09 son literales los del servidor de 01c:** `core/envivo/entrada.ts` y el `403` de `requireInvitacion`.
- **Detalle para el humano:** G-07 («La sala está llena. Avisa a administración.») suena mejor con artículo: «Avisa a la administración.». Si lo cambia, el texto de la interfaz se aparta del del servidor. Da igual, porque la interfaz usa sus textos fijos.
- **El texto de `DESIGN.md` se puede transcribir literalmente:** la viñeta nueva al final de §7.35 y la regla de §7.5. No contradice nada de §7.35: usa el mismo `BotonEntrar`, la misma insignia y la misma fecha.

### 6. Hallazgos
**Bloquea:**
- **L-01. `features/clases/consultas-ch3.test.tsx` no está en el inventario y se pondría en rojo.**
  - Monta `InicioEstudianteView` e `InicioMaestroView` (las listas «"Ver más clases" del inicio», líneas 393 a 410) con un `fetch` falso que anota en `inesperadas` toda ruta que su `respuestaNormal` (línea 86) no conoce.
  - Afirma `expect(inesperadas).toEqual([])` en las líneas 449 y 462. El `GET /api/envivo/proximas` nuevo es una inesperada, así que **caen 4 casos de CH3-B09** (dos por inicio).
  - Es una prueba normal: va a la **lista cerrada**, y "Se toca" pasa a 19.
  - El cambio literal que se espera: en `respuestaNormal`, una rama `if (pathname === "/api/envivo/proximas") return respuestaJson(200, { proximas: [] })`, con un comentario de ENVIVO-01g1. Las demás aserciones no cambian.
  - La afirmación de §E7.3 (2) («ninguna de esas pruebas cuenta todas las peticiones») debe nombrarla.

**No bloquean:** el detalle de G-07 (arriba).

### 7. Para el humano, en llano (vale con L-01 corregido)
> En el inicio del alumno y del maestro aparece «Próximas clases en vivo»: las clases en vivo y las salas de la administración de hoy y los próximos 7 días, cada una con su fecha y hora, la marca «En vivo hoy» y el botón para entrar (el maestro, «Iniciar» en sus clases). Si no hay ninguna, el bloque no aparece; si no se pudo cargar, lo dice en el bloque. Apruebas sus textos en bloque. No hay decisiones nuevas.

**Los textos que debe ver:** G-01 a G-04 y G-06 a G-09, con la nota de G-07 (si prefiere «Avisa a la administración.»).

## Verificación de la corrección L-01 — ENVIVO-01 (2026-11-25)
Veredicto: **APROBADO.** Con esto, la Enmienda 7 queda **APROBADA PARA EL HUMANO**: el texto en llano y la lista de textos de mi verificación anterior siguen valiendo.

- **El cotejo:**
  - Copia previa: `f8a8e454…dc4b`.
  - `plan.md`: 2226 líneas, SHA-256 `ca50cc67…be36`.
  - `git diff --no-index -U0`: **7 hunks**, todos de L-01:
    - la tabla de §E7, con 19 archivos;
    - el conteo de "Se toca" con su `rg`;
    - la lista, con `consultas-ch3.test.tsx` como número 16 y C-27, C-28 y `DESIGN.md` renumerados;
    - "No se toca" («las cuatro de arriba»);
    - los inventarios (1) y (2);
    - el paso (3) de §E7.7;
    - la marca de §E6.1 de «18» a «19», con la autorización del orquestador.

  Nada más cambia. La cuenta da: 14 del programador, 2 de la lista cerrada, 2 C-n y `DESIGN.md` = 19.
- **El cambio de `consultas-ch3.test.tsx` es exacto y basta.** Agrega una rama `GET /api/envivo/proximas` → `200 { proximas: [] }` en `respuestaNormal` (línea 86), después de la de `/api/clases/impartidas`, sin tocar las aserciones de las líneas 449 y 462. Con la lista vacía, el bloque no se pinta y ninguna petición queda como inesperada.
- **Mi propio cruce coincide con el del arquitecto.**
  - Busqué `inesperadas` en `frontend/src`, con la exclusión de §E1.4, y da **49 archivos**.
  - De ellos, solo 5 nombran los inicios o las rutas `/estudiante` y `/maestro`:
    - **`consultas-ch3`:** es el único que monta los inicios y exige la lista vacía.
    - **`recargas-ch6b-r1.ataque`:** monta `/estudiante` y `/maestro`, pero `inesperadas` solo aparece en los títulos de ATQ-CH6-44, y sus conteos filtran por la ruta de cada lista (`deLaLista`, línea 652).
    - **`recursos-03d-r1`, `-r2` y `-r3.ataque`:** `/maestro` es solo el valor que devuelve `rutaActual` en el doble; no montan los inicios.
  - Los `*-ch3` de `features/auth` que exigen `inesperadas` vacío montan solo los formularios, o el router real con `/api/me` de administrador (que termina en `/admin`, sin «Próximas»).
  - No hay otro archivo con el mismo patrón.

## Verificación del resumen — ENVIVO-01g1 (2026-11-25)
Veredicto: **APROBADO para el ataque.** Las cifras coinciden con mi corrida, el mapeo está completo, la matriz coincide con el código y los dos puntos que deja el programador se aceptan.
- Nadie más corría pruebas (sin procesos de `vitest`).
- Sin backend, navegador ni API real. Búsquedas con la exclusión de §E1.4.

### Comandos y cifras (`frontend/`)
| Qué | Salida | Última línea | Resumen |
|---|---|---|---|
| `npm run lint` | 0 | `> tsc -b` | igual |
| `npm run build` | 0 | `✓ built in 873ms` | igual (el tiempo varía) |
| `npx vitest run src/features/clases src/features/envivo src/components/en-vivo src/app` | 0 | `Test Files  181 passed (181)` · `Tests  4177 passed (4177)` | igual |
| `npx vitest list` de los tres archivos nuevos, con `grep -ac "VIVO-1G"` | 0 | 76: `traduccion-01g1` 13, `proximas-01g1` 44, `caminos-01g1` 19; los 15 ids tienen caso | igual |

### Contraste
- **"Se toca":** los 18 archivos de `frontend/` que hay coinciden con §E7.2 (19 con `DESIGN.md`, que transcribe el orquestador).
  - El programador cambió 16: 5 nuevos, 9 cambiados y las 2 pruebas de la lista cerrada.
  - Las otras 2 son C-27 y C-28, del tester: 13 líneas cada una, porque Prettier partió la línea literal en varias. Es la observación de la ronda 0, sin efecto.
- **"No se toca":** `git diff --quiet 75dc22e` sobre `components/en-vivo/boton-entrar.tsx` y `hooks.ts`, `services/`, `components/seccion/`, `components/foco/`, `app/` y `components/ui/` sale sin cambios. Backend, `shared/` e `infra/` tampoco cambian.
- **Las dos pruebas de la lista cerrada traen exactamente lo previsto:**
  - `consultas-ch3`: la rama de `/api/envivo/proximas`, sin tocar las aserciones;
  - `estatico-01f`: la entrada en `ESPERADOS` y el título.
- **`components/en-vivo/lib.ts` sigue con un solo `_blank`.**
- **El código del bloque sigue §E7.1:**
  - el título es un `p` en negrita, no un encabezado;
  - la clase o G-02 van en una línea y la fecha en otra;
  - la insignia sale solo hoy;
  - es «Iniciar» solo para el maestro en una clase, y «Entrar» en una sala;
  - G-03 y G-04 son notas sin `alert`;
  - `useRecargarAlPulsarLaSeccion`, `useMarcarViejaSiQuedoEnError` y `useFocoAlPerderseElControl` llevan la clave de los ids;
  - cada manejador tiene nombre.
- **La matriz del resumen coincide con el código,** también el foco cuando una fila desaparece: va a la `section` con `tabIndex={-1}`, y con la última fila sale G-04 en la `section`.
- **Mi mutación K1** («Iniciar» para el maestro también en una sala) tumba VIVO-1G03 (maestro, Sala 2). Quedó restaurada idéntica con `cmp`.

### Los dos puntos del programador
1. **La guarda de `BotonEntrar`: basta lo de 01f; no hace falta mutarla ni pedir autorización.**
   - El archivo es idéntico a `75dc22e`, que es de "No se toca".
   - Esa misma guarda ya se comprobó quitándola en 01f: VIVO-1F15 cae sin ella, y mi propia F-serie lo confirmó.
   - VIVO-1G07 es una prueba de uso: una petición con el doble clic y con el bloque montado de nuevo. La redundancia queda declarada con su mecanismo, como pide la regla.
2. **Las renovaciones como funciones de `hooks.ts` que reciben el `QueryClient`, y `useQueryClient()` dentro del componente de la fila: se acepta, sin C-n.**
   - `useQueryClient` es un gancho de la librería, no un `fetch` ni un gancho propio en línea (las reglas 4 y 8 de `CLAUDE.md` no lo prohíben).
   - Evita un tercer C-n en dos `*.ataque` solo por una forma de organizar el código.
   - Las mutaciones G1 a G3 y G6 del programador muestran que las renovaciones están vigiladas.

### Hallazgos
Ninguno que devuelva el resumen.
- **Observación para el tester:** según la matriz, con filas ya mostradas, una recarga que responde un código que redirige deja G-04 («No tienes clases en vivo en los próximos 7 días.») mientras `apiClient` saca a la persona. Es un instante y no hay nada que hacer en la página, pero conviene verlo.

### Puntos de ataque para el tester (acotados a 01g1)
1. **G-04 y la memoria del montaje:** la última fila que sale por una recarga, por un `404` de la entrada o por un código que redirige; montar de nuevo sin filas (no se pinta); y una recarga con filas después de G-04.
2. **El foco:** una fila sale con el foco en su botón, con el foco fuera del bloque y con dos filas que salen a la vez.
3. **La entrada por tipo:** los códigos de sala y de clase sin cruzarse; «Iniciar» frente a «Entrar» por rol y tipo; el doble clic en dos filas distintas (dos rutas).
4. **Las invalidaciones:** unirse a una clase; programar, editar o cancelar en «Clases en vivo» y volver; «Iniciar» con éxito y las listas de la clase.
5. **G-03 y sus caminos** (pulsar «Inicio», ir a una clase y volver, el historial) y que el resto del inicio siga a la vista.
6. **El aviso completo sin filtro** (§E7.4): una clase archivada mientras la entrada vuela da T-36 y la fila sale.

## Verificación de la corrección de T-40 — ENVIVO-01g1 (2026-11-25)
Veredicto: **APROBADO para la ronda 2.**

- **Cifras (`frontend/`, una corrida a la vez):** coinciden con el resumen.

  | Qué | Salida | Última línea |
  |---|---|---|
  | `npm run lint` | 0 | `> tsc -b` |
  | `npx vitest run src/features/clases src/features/envivo src/components/en-vivo src/app` | 0 | `Test Files  182 passed (182)` · `Tests  4201 passed (4201)` |

  4177 + 21 de `proximas-01g1-r1.ataque` + 3 nuevos = 4201, y la `*.ataque` tiene 21 casos.
- **El remedio** (`features/clases/lib.ts:940-951`):
  - un código que redirige (`errorQueRedirigeElCliente`) no cuenta como error;
  - sin datos da `"nada"`;
  - con datos, el estado de las filas guardadas.

  Así nunca sale G-03 ni un G-04 que el código no dijo, y la clave del foco (los ids) no cambia. La tabla de hermanos y estados vecinos coincide con el código:
  - G-03 sin datos desaparece;
  - G-03 con datos por un `4xx` vuelve a las filas;
  - G-04 sigue, porque lo dijo la respuesta anterior;
  - la entrada es otro mecanismo y ya da `null`;
  - también para `NO_AUTENTICADO`.
- **Mi mutación** (la rama del error con datos sin excluir lo que redirige) tumba 3 casos: VIVO-1G11 (f2) y VIVO-1G13 (b) ×2. ATQ-1G-01 no cae con ella, porque con esa mutación sale G-03 y no G-04; lo vigila la M1 del programador. Quedó restaurada idéntica con `cmp`.
- **La `*.ataque` del tester no cambió:** `proximas-01g1-r1.ataque.test.tsx` sigue en `6966f869…944f`.
- **Nada fuera de "Se toca" cambió.**
  - `git diff --quiet 75dc22e` sobre `components/en-vivo/boton-entrar.tsx` y `hooks.ts`, `services/`, `components/seccion/`, `components/foco/`, `app/`, `components/ui/`, `backend/`, `shared/`, `infra/` y `.claude/` sale sin cambios.
  - En `frontend/` están los mismos 16 archivos del programador, C-27, C-28 y la `*.ataque` del tester.

## Arbitraje de T-41 — ENVIVO-01g1 (2026-11-25)
Decisión: **(b), no es hallazgo.** La conducta del código se acepta, y ATQ-1G-09 pide más de lo que fijan el plan y el remedio de T-40.

**Por qué:**
- **`irA` es una recarga completa** (`services/navegacion.ts`: `window.location.assign`, «limpia todo el estado en memoria»). Con un código que redirige, la página entera se reemplaza. Lo que el bloque pinta en ese instante dura lo que tarda el navegador en salir.
  - En T-40 el defecto era real: el bloque **afirmaba algo falso** (G-04, «No tienes clases en vivo…») y **movía el foco**.
  - En T-41 vuelven las filas que la API dio en su última respuesta con datos, sin aviso, sin G-04 y sin mover el foco. Si alguien alcanza a pulsar «Entrar» en ese instante, la entrada recibe el mismo código y `apiClient` vuelve a redirigir. No hay nada falso ni nada que se pierda.
- **§E7.4, «Redirige: sin nada; `apiClient` saca a la persona»,** pide que el bloque no agregue un aviso ni un error propio. No pide conservar G-03.
- **El remedio de T-40 (con datos, el estado de las filas guardadas)** está escrito así a propósito en la tabla de hermanos del programador, y lo aprobé.
- **Lo que pide ATQ-1G-09 cuesta y no da nada.** Conservar «lo que el bloque decía antes» exige una memoria del último estado pintado, por montaje o por consulta, solo para un instante antes de una recarga completa. Sería la tercera ronda sobre el mismo mecanismo, sin beneficio para la persona.

**Quién ajusta la prueba y cómo.** El programador no toca una `*.ataque`. La ajusta **el tester, en su archivo `proximas-01g1-r2.ataque.test.tsx`, al empezar la ronda 3**, con el motivo escrito en su reporte. Ese archivo es suyo y la ronda 2 ya cerró; es el mismo mecanismo con que el tester corrigió su ATQ-VIVO-B02b en 01b.

**Qué debe afirmar ATQ-1G-09 (los dos códigos)** después del `404` (G-03) y del código que redirige:
- `irA` se llama **una vez**, con su destino;
- **ningún aviso** (`toast`);
- **ni G-03 nuevo ni G-04** con un texto propio del código que redirige: el bloque no dice «No tienes clases en vivo…»;
- el foco **no va a `<body>`**.

No debe afirmar que G-03 se queda ni que las filas no vuelven. El título queda, por ejemplo: «ATQ-1G-09 (%s): un código que redirige no agrega aviso ni G-04, irA una vez y el foco nunca en body».

**La ronda 3** (la última) ataca con ese ajuste y con lo demás de 01g1. Si sale RESISTE, sigue mi revisión final.

## Revisión final — ENVIVO-01g1 (2026-11-25)
Veredicto: **APROBADO.** Nada bloquea el commit de 01g1.

**La corrida:**
- Hice `lint`, `build` y la suite completa una sola vez, antes del corte por el límite de uso. La suite terminó y su salida quedó guardada (abajo), así que no hacía falta repetir nada.
- No quedó ninguna mutación mía a medias: en esta revisión no muté nada, y mi última mutación (la de T-40) se restauró y se comparó con `cmp`.
- Sin backend, navegador ni API real. Búsquedas con la exclusión de §E1.4.

### 1. Cifras (`frontend/`)
| Qué | Salida | Última línea |
|---|---|---|
| `npm run lint` | 0 | `> tsc -b` |
| `npm run build` | 0 | `✓ built in 951ms` |
| `npm run test` (suite completa) | 0 | `Test Files  397 passed (397)` · `Tests  9432 passed (9432)` · `Duration  568.26s` |

**La diferencia con el cierre de 01f** (392 / 9313) son **+5 archivos y +119 casos**:
- los tres del programador: `proximas-01g1`, `caminos-01g1` y `traduccion-01g1`;
- las dos `*.ataque` del tester: `proximas-01g1-r1` y `-r2`.

`npx vitest list` de esos cinco archivos da 119. C-27, C-28 y la lista cerrada cambian líneas, no la cantidad de casos.

### 2. Verificación final
- **Backend, `shared/`, `infra/` y `.claude/`:** sin cambios. `git diff --stat 75dc22e` sale vacío.
- **"Se toca" (19):** 18 archivos de `frontend/` más `docs/DESIGN.md`. En `git status` hay 20 entradas de `frontend/`: los 18 y las 2 `*.ataque` del tester. Nada fuera de la lista.
- **`*.ataque`:** son **334**, las 332 en git más r1 y r2 sin seguimiento. Los SHA-256 coinciden: r1 `6966f869…944f`, r2 `4e7eec76…693f`, C-27 `9296ed6e…0e7a` y C-28 `06e8f189…2f53`. Frente a `75dc22e`, solo cambian C-27 y C-28.
- **El formato de C-27 y C-28 se acepta como desviación de forma.** La línea literal del plan medía más de 100 columnas, y el tester corrió `prettier --write` solo sobre esos dos archivos, dentro del paquete y con el contenido igual (13 líneas cada uno).
- **`docs/DESIGN.md`** (`bb73bea6…569f`, 1056 líneas): frente a `75dc22e` tiene 2 hunks, la regla al final de "Reglas" de §7.5 y la viñeta al final de §7.35. Las dos son **el texto literal de §E7.6**: lo comprobé por programa contra el plan.
  - El patrón nuevo (el bloque de los inicios) queda documentado.
  - El texto de G-07 en `DESIGN.md` y en `components/en-vivo/data.ts` es el aprobado «… Avisa a administración.».
- **El ajuste del tester a ATQ-1G-09 (`irA` dos veces) se acepta, y corrige el «una vez» de mi arbitraje.**
  - Con `retry: 1` de `app/providers.tsx`, la consulta se pide dos veces y `apiClient` llama a `irA` en cada intento.
  - En el navegador, el primer `window.location.assign` ya sacó a la persona antes del segundo intento, así que no se nota.
  - El tester afirma lo que ocurre y deja el motivo en el comentario del caso.
  - Su mutación K5 muestra que el caso sigue vigilando T-40.
- **Las mutaciones que no se hicieron por ser de "No se toca"** (la guarda de `BotonEntrar` y `if (consulta.isFetching) continue` de `useRecargarAlPulsarLaSeccion`) ya están cubiertas: la primera en 01f (VIVO-1F15) y la segunda en CHORE-06b. No hace falta pedir autorización.

### 3. Definición de terminado de 01g1
- **El requisito:** «Próximas clases en vivo» en los inicios del alumno y del maestro (ruta 12), con la entrada a clases y salas (rutas 5 y 11).
- **Estructura:**
  - el bloque vive en `features/clases`;
  - lo compartido subió a `components/en-vivo/` (`lib.ts` y `data.ts`), con reexportación en `features/envivo`;
  - ningún módulo importa de otro (VIVO-1G15 y `refactor-01c-r1`).
- **Textos:** G-01 a G-04 y G-06 a G-09, aprobados en bloque. Los de 01f se reutilizan con el mismo valor.
- **Tokens y `DESIGN.md`:** al día. No hay `primary` nueva, la insignia es la `evento` y no hay `enEspera=` nuevo (V-06 sin cambio).
- **Errores, foco y matriz:**
  - G-03 y G-04 son notas sin `alert`, y el foco va a la `section` y nunca a `<body>`.
  - Un código que redirige no agrega nada (T-40, cerrado).
  - El aviso de la entrada es el completo (§E7.4).
  - La matriz se contrastó en la verificación del resumen.
- **Frases de recuperación:** las de G-03 tienen sus caminos, para el alumno (VIVO-1G12) y para el maestro (ATQ-1G-14), y la entrada tiene los suyos.
- **`lint`, `build` y `test`:** en verde. Sin endpoint, sin migración y sin cambio de infraestructura.

### 4. Arbitraje de lo pendiente
| Pendiente | Arbitraje y destino |
|---|---|
| G-07 «Avisa a administración.» | Decisión del humano (2026-11-25): queda así en pantalla y en el servidor, y se corrigen juntos más adelante. Fila de `ESTADO.md` §3 |
| `proximaClaseEnVivoSchema` no ata `tipo` con `clase` (`tipo: "clase"` con `clase: null` mandaría la entrada a la ruta de la sala) | El servidor nunca lo manda (`handlers/envivo/salas.ts` arma `clase` desde `claseId`). Fila de `ESTADO.md` §3: convertirlo en una unión por `tipo` la próxima vez que se toque `shared/src/envivo.ts` (01d) |
| «En vivo hoy» con el inicio abierto al pasar la medianoche | Se recalcula en el siguiente render, que llega con cualquier recarga o al volver al inicio. Conducta conocida. Fila de `ESTADO.md` §3, de baja prioridad |
| `retry: 1` global con códigos que redirigen (`irA` dos veces) | Es anterior a 01g1, de toda la app y sin efecto visible. Fila de `ESTADO.md` §3: no reintentar ante `CODIGOS_QUE_REDIRIGE_EL_CLIENTE` |
| `cancelRefetch: false` al unirse a una clase con «Próximas» en vuelo | La respuesta anterior queda fresca hasta 30 s. La ventana es estrecha, y es la convención del proyecto (CHORE-04) que fija §E7.1. Se acepta, sin destino |
| T-41 | No es hallazgo (arbitraje). ATQ-1G-09 quedó ajustada |

**La comprobación humana:** 01g1 deja listos el **punto 2** (el alumno entra desde «Próximas clases en vivo») y la otra mitad del **punto 4** (el bloque a 360 px), para la tanda que se hará al cerrar 01h (DH-19 a).

### 5. Para el cierre: textos listos para copiar

#### (a) `docs/ESTADO.md` §3
**Fila que cambia.** En la fila que empieza con «| ENVIVO-01f: notas para la enmienda de arranque de 01g1», la celda de "Destino" pasa a ser:
> **01g1, hecho (Enmienda 7 y ENVIVO-01g1, 2026-11-25):** el bloque usa `BotonEntrar`, `useEntrarAlAula` y `CLAVE_PROXIMAS`; la traducción de la entrada vive en `features/clases` y da `null` solo ante lo que redirige; los textos de la sala y sus estados (G-01 a G-09); el aviso completo, sin filtro; los caminos de G-03 y de la entrada; V-06 sin cambio. Archivar y restaurar **no** marcan viejo «Próximas» (§E7.3 (3): lo hace el administrador, que no tiene «Próximas»)

**Filas nuevas** (al final de la tabla):
> | ENVIVO-01g1 (G-07, decisión del humano del 2026-11-25): «La sala está llena. Avisa a administración.» queda así en pantalla y en el servidor (`core/envivo/entrada.ts`); corregir los dos juntos a «Avisa a la administración.» | La enmienda que vuelva a tocar los textos de la entrada a una sala (01h) o el retiro de compatibilidad antes de DEPLOY | `docs/trabajo/ENVIVO-01-clases-en-vivo/aprobacion.md`; `revision.md`, "Revisión final — ENVIVO-01g1" |
> | ENVIVO-01g1 (observación del tester): `proximaClaseEnVivoSchema` (`shared/src/envivo.ts`) no ata `tipo` con `clase`; con `tipo: "clase"` y `clase: null`, la interfaz mandaría la entrada a la ruta de la sala. El servidor nunca lo manda. Convertirlo en una unión por `tipo` | La próxima subentrega que toque `shared/src/envivo.ts` (01d) | ídem |
> | ENVIVO-01g1 (observación del tester): la insignia «En vivo hoy» se calcula en cada render; con el inicio abierto al pasar la medianoche no cambia hasta el siguiente render (una recarga o volver al inicio) | El retiro de compatibilidad e higiene antes de DEPLOY, de baja prioridad | ídem |
> | ENVIVO-01g1 (observación del tester): `retry: 1` de `app/providers.tsx` reintenta una consulta que respondió un código de `CODIGOS_QUE_REDIRIGE_EL_CLIENTE`, y `apiClient` llama a `irA` dos veces. Sin efecto visible, porque el primero ya recarga la página; no reintentar ante esos códigos | El retiro de compatibilidad e higiene antes de DEPLOY | ídem |

#### (b) Mensaje de commit propuesto
```
feat(envivo): ENVIVO-01g1, «Próximas clases en vivo» en los inicios

El bloque en los inicios del alumno y del maestro (ruta 12): las clases en vivo y las salas de hoy
y los próximos 7 días, con la fecha, la insignia «En vivo hoy» y «Entrar» o «Iniciar» con
BotonEntrar. G-03 si no se pudo cargar, G-04 si se queda sin filas, sin aviso; un código que
redirige no agrega nada. Lo compartido con features/envivo sube a components/en-vivo (lib y data,
reexportados). Unirse a una clase marca vieja «Próximas». DESIGN.md §7.35 y §7.5. C-27 y C-28;
consultas-ch3 y estatico-01f en la lista cerrada. Tester: r1 ROTO (T-40), r2 ROTO (T-41, no es
hallazgo por arbitraje), r3 RESISTE.
```

#### (c) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01g1, cerrada (manager: APROBADO).**
> 1. Los inicios del alumno y del maestro muestran «Próximas clases en vivo»: clases en vivo y salas de hoy y los próximos 7 días, con «Entrar» (o «Iniciar» para el maestro en sus clases).
> 2. Si no hay ninguna, el bloque no aparece; si no se pudo cargar, lo dice en el bloque.
> 3. El tester hizo tres rondas. Encontró un caso en que el bloque decía «No tienes clases en vivo…» mientras la plataforma sacaba a la persona; quedó corregido.
> 4. Suite completa del frontend en verde: 397 archivos y 9432 casos. El backend no cambió.
> 5. «Avisa a administración.» queda como aprobaste; se corrige junto con el servidor más adelante.
> 6. Tu revisión en el navegador de este bloque va en la tanda que se hará al cerrar las salas (01h).
> 7. Sigue 01h, las salas del administrador, con su enmienda corta de arranque.

#### (d) La medición de la subentrega (para `docs/ESTADO.md` §6)
| Concepto | Valor |
|---|---|
| Rondas del tester | r0 (C-27 y C-28, con `prettier --write` sobre esos dos archivos), r1 **ROTO** (T-40 media), r2 **ROTO** (T-41 baja, que el arbitraje declaró no hallazgo) y r3 **RESISTE**. Son 3 rondas de ataque |
| Rondas extra por hermanos o estados vecinos | 0. T-41 tocaba el mismo mecanismo de T-40, pero no fue hallazgo; la r3 solo ajustó esa prueba y atacó caminos nuevos |
| Resúmenes devueltos | 0 de 2 (la implementación y la corrección de T-40) |
| PARADAS | 0 |
| Decisiones llevadas al humano | la Enmienda 7 y los textos G-01 a G-09 en bloque («Apruebo tal cual»), con G-07 a corregir con el servidor más adelante; la transcripción de `DESIGN.md` §7.35 y §7.5 |
| Enmiendas del plan | la Enmienda 7, con su corrección L-01 (`consultas-ch3` en la lista cerrada; "Se toca" pasó de 18 a 19) |
| Interrupciones | el límite de uso cortó al manager durante la suite completa de esta revisión; la suite ya había terminado y no se perdió nada |
| Desviaciones de proceso | **Del tester:** el formato de C-27 y C-28 (forma, no contenido). **Del manager:** mi arbitraje de T-41 decía «`irA` una vez»; el tester afirmó dos, por `retry: 1`, y lo dejó explicado |
| Incidentes | ninguno |

### Lo que no pude verificar
- **Lo que exige un navegador:** el bloque a 360 px, la pestaña nueva real y el foco con teclado. Va a la comprobación humana del cierre de 01h (puntos 2 y 4).
- **Las dos guardas de "No se toca"** (`BotonEntrar` y `useRecargarAlPulsarLaSeccion`) no se mutaron en 01g1. Ya estaban vigiladas en 01f y en CHORE-06b.

## Revisión de la Enmienda 8 — ENVIVO-01 (2026-11-25)
Veredicto: **APROBADO PARA EL HUMANO.** No encontré hallazgos que bloqueen. Solo leí, sin suites, con la exclusión de §E1.4. Leí `backend/.env.example` por su ruta, solo las líneas de `BBB_*`, y ningún otro `.env*`.

### 1. El cotejo
- **El plan:** 2462 líneas, SHA-256 `09fed5f5…f89b`. Contra `envivo01/plan-antes-e8.md` (`ca50cc67…be36`) da **10 hunks** y 240 inserciones con 4 eliminaciones:
  - la línea de estado;
  - §E8 entera (líneas 14 a 244);
  - 8 marcas de una línea: §E6.1 (01h), §E6.2 y §E6.3 (el proveedor respondió), §E6.4, §E6.8, §E6.B.11 (01h), §D-6 (el aviso de grabación lista) y las secciones «ENVIVO-01d» y «ENVIVO-01h» de "Subentregas".

  Las marcas solo anteponen la decisión; no reescriben lo de antes. **Solo §E8 y sus marcas.**

### 2. 01h contra `9ddd0e8`
- **Las rutas que consume existen tal como dice el plan:**
  - rutas 6 a 11 en `handlers/envivo/salas.ts`;
  - `GET /admin/clases` con `estado` (`handlers/clases/gestion.ts`);
  - `GET /admin/usuarios` con `q`, que pide 3 letras o más y si no responde `BUSQUEDA_MUY_CORTA`. El plan valida en local y no pide.
  - El nombre de la ruta `en-vivo` no choca con las de la clase: `/admin/clases/:claseId/en-vivo` es otra ruta.
- **La lista cerrada y los C-n, contra mi grep** (`"Movimientos"`, `/admin/movimientos"`, `ACCESOS_DEL_INICIO`, `DESTINOS_POR_ROL` y los conteos de enlaces en las pruebas). Lo que nombra el plan es justo lo que hay:
  - `contenedor-rol.test.tsx`: líneas 111 a 135 y 254 a 263, en la lista cerrada;
  - `marco-r1:333-345` (C-29), `registro-maestro-03b-r1:237-247` (C-30) y `rutas-02c-r1:221-259` (C-31).
- **Las demás que nombran los destinos del administrador no cambian:**
  - `barra-01g-r1:71-84` solo afirma el activo de las rutas que lista;
  - `contenedor-rol.test.tsx:236-248` y `table-desplazable-h6:216-222` recorren sus rutas;
  - `cuentas-view.test.tsx:166-190` (ADM-1F24) deriva los accesos de `DESTINOS_POR_ROL`;
  - las de `features/admin` que pulsan «Movimientos» lo buscan por nombre;
  - `marco-r1` comprueba que cada destino sea una ruta existente con `matchRoutes`, sin navegar ni pedir.
- **Lo de L-01 está bien inventariado.** El destino nuevo es un enlace y no pide nada al montar el marco. Ninguna prueba con `inesperadas` monta `/admin/en-vivo`.
- **`estatico-01f` y C-32** quedan bien descritos, con 7 archivos nuevos en `ESPERADOS` y de 104 a 110 `enEspera=`. El tester escribe la cifra real.
- **El diseño aplica desde el principio lo aprendido:**
  - T-12 (la versión de la lectura al abrir) y T-14 (decidir al llegar la recarga);
  - la regla de K-01 y el aviso completo, como en 01g1;
  - la confirmación §7.14 y DH-20 y O-23 en «Anteriores»;
  - `key={salaId}`;
  - un formulario propio en lugar de `FormularioSesion`, como pedía la nota de 01f.
- **Matriz, `VALIDACION` (i) a (v), frases de recuperación y VIVO-1H01 a 1H22:** completos y coherentes.
- **Textos S-01 a S-30:** siguen el tono de §9. Los que vienen del servidor de 01c se copian literales. El texto de `DESIGN.md` se puede transcribir tal cual, y el ancla de §7.4 existe una sola vez.
- **Dejar G-07 fuera de 01h es correcto.** Corregirlo exige tocar `core/envivo/entrada.ts`, y la fila de `ESTADO.md` §3 admite el retiro de compatibilidad como destino. Además, el administrador nunca recibe `SALA_LLENA`.

### 3. §E8.9: las grabaciones
- **Las seis decisiones del humano están literales.** Cotejé cada una, por programa, contra `aprobacion.md`, "Respuesta del proveedor sobre el MP4".
- **Lo que se deriva no se aparta de ellas:**
  - el orden se mantiene y las cuatro subentregas dejan de esperar;
  - el sondeo pasa a ser el mecanismo principal;
  - el reproductor provisional es lo de siempre, con el riesgo R-25 registrado;
  - un puerto `FuenteDelVideo` separado de `ProveedorDeAula` y sin implementación;
  - DEPLOY no depende del MP4;
  - las variables de la cuenta, sin valor en `.env.example`.
- **Las marcas son coherentes** en §D-6 (el aviso pasa a mejora futura), §E6.2 a §E6.4, §E6.8 y «ENVIVO-01d».
- **La comprobación de PARADA (ninguna) es correcta.**
  - La migración `20261118190710_envivo_01_clases_en_vivo` no cambia: `pendiente`, la `clave_objeto` fija y ninguna columna para el enlace, como ya analicé en §E6.8.
  - `ProveedorDeAula` (01a) solo tiene sus tres métodos, y el MP4 va en un puerto nuevo.
  - `backend/.env.example` trae `BBB_URL=` y `BBB_SECRET=` sin valor.
  - Ninguna subentrega cerrada (01a a 01g1) cambia.
- **Datos de la cuenta:** no hay ningún número de ticket en el plan; `aprobacion.md` dice expresamente que no lo escribe. El plan nombra dos dominios públicos del proveedor (el del reproductor y el de descargas), que no identifican la cuenta. El arquitecto lo deja al humano y estoy de acuerdo: si los quiere generalizar, lo hace el orquestador en el plan y en `aprobacion.md`.

### 4. Para el humano, en llano
> En 01h el administrador tiene en la barra un destino nuevo, «En vivo», con sus salas: las próximas y las anteriores en tablas, con cuántas clases y personas invitó cada una, «Iniciar» (abre el aula en una pestaña nueva) y, mientras nadie la abrió, «Editar» y «Borrar sala». «Nueva sala» abre una pantalla con el título, la fecha y hora, la duración y los invitados (las clases activas con casillas y las personas con un buscador), y «Crear sala» o «Iniciar ahora». Una sala ya abierta no se edita. Apruebas sus textos en bloque (S-01 a S-30) y tres decisiones:
> - **DH-21 (recomendada (a)):** la lista muestra solo cuántos invitados hay; los nombres se ven al editar. No se toca el servidor.
> - **DH-22 (recomendada (a)):** si una clase invitada se archivó o una persona se dio de baja, al guardar sale «Hay una clase o una persona que ya no se puede invitar.» y el administrador la quita a mano (las clases archivadas aparecen aparte). No se toca el servidor.
> - **DH-23 (recomendada (a)):** el PR a `main` se hace igual al cerrar 01h, con todo lo de clases en vivo sin grabaciones, porque las grabaciones todavía no están construidas aunque el proveedor ya respondió.
>
> Además, el plan recoge tus seis decisiones sobre grabaciones tal como las escribiste; no cambian nada de lo ya hecho. Al cerrar 01h te tocan las dos revisiones en el navegador (FORO-01 y clases en vivo).

**Los textos que debe ver:** S-01 a S-30 de §E8.6.

## Verificación del resumen — ENVIVO-01h (2026-11-25)
Veredicto: **APROBADO para el ataque.** Las cifras coinciden con mi corrida, el mapeo está completo, la matriz y los `VALIDACION` coinciden con el código, y acepto la decisión del programador y sus redundancias.
- Nadie más corría pruebas (sin procesos de `vitest`).
- Sin backend, navegador ni API real. Búsquedas con la exclusión de §E1.4.

### Comandos y cifras (`frontend/`)
| Qué | Salida | Última línea | Resumen |
|---|---|---|---|
| `npm run lint` | 0 | `> tsc -b` | igual |
| `npm run build` | 0 | `✓ built in 887ms` | igual (el tiempo varía) |
| `npx vitest run src/features/envivo src/components/en-vivo src/components/layout src/app src/features/admin src/styles/clases-r1.ataque.test.ts` | 0 | `Test Files  97 passed (97)` · `Tests  2411 passed (2411)` | 2410 en verde más V-06, que el resumen esperaba en rojo antes de C-32 |
| `npx vitest list` de los cinco archivos nuevos, con `grep -ac "VIVO-1H"` | 0 | 132: `salas-01h` 34, `formulario-sala-01h` 50, `invitados-01h` 11, `caminos-01h` 27, `lib-01h` 10; los 22 ids tienen caso | igual |

### Contraste
- **"Se toca" (26):** `git status --short --untracked-files=all frontend` da 25 entradas. Son los 21 archivos del programador (14 de producción, 5 pruebas y 2 de la lista cerrada) y las 4 `*.ataque` de C-29 a C-32. `DESIGN.md` lo transcribe el orquestador. El conteo de `enEspera=` (de 104 a 110) coincide con el reparto que prevé §E8.2.
- **"No se toca":** `git diff --quiet 9ddd0e8` sobre `components/en-vivo/`, `components/seccion/`, `components/foco/`, `services/apiClient.ts`, `lib/`, `features/admin/`, `features/clases/`, las vistas de 01f, `backend/`, `shared/`, `infra/` y `.claude/` sale sin cambios.
- **Las tres vistas siguen la matriz del resumen y la de §E8.4:**
  - la lista con la regla de K-01 y su aviso con su propio id;
  - la fila con «Iniciar» solo en «Próximas»;
  - la confirmación de §7.14 en la celda «Acciones»;
  - la edición que se reemplaza por S-30, G-08 o S-29;
  - el formulario con T-12 y T-14;
  - el selector con S-19 y S-20 sin `alert`.

  Los `VALIDACION` (i) a (v) siguen lo que fija §E8.5.
- **Mi mutación L1** («Iniciar» también en «Anteriores») tumba VIVO-1H04 (b). Quedó restaurada idéntica con `cmp`.

### La decisión y las redundancias del programador
- **`lecturaAlAbrir` con `isFetchedAfterMount`: la acepto.** Es lo que ya pide §E8.1 (montar el formulario «solo con esa lectura»), ahora escrito sin ambigüedad. Si el formulario tomara la sala de la caché, cargaría la versión vieja de una visita anterior, un vecino de T-12. Lo vigilan VIVO-1H17 (S-28, volver y editar) y la mutación H9.
- **H1c y H5 (redundancias declaradas, con su mecanismo): las acepto.**
  - En H1c, la mutación pasa a `pending` de forma síncrona y la caché basta; es el mismo caso de 01f.
  - En H5, el segundo clic del mismo tic no cambia el término y los siguientes los ignora `enEspera`. La rama solo corre al repetir un término ya respondido, y VIVO-1H17 la ejerce.
- **La guarda de «Iniciar»** vive en `BotonEntrar`, que es de "No se toca" y no cambió. Basta lo de 01f (VIVO-1F15), como en 01g1.

### Hallazgos
Ninguno que devuelva el resumen.
- **Detalle de forma:** el resumen abrevia el SHA-256 del plan como `09fed5f5…d89b`. El correcto termina en `…f89b`. Es una errata en una abreviatura, no una cifra de archivos, casos ni salidas, y no lo devuelvo por eso. Se corrige en el siguiente resumen.

### Puntos de ataque para el tester (acotados a 01h)
1. **La edición (T-12 y T-14):**
   - abrir con una sala ya en la caché;
   - dos `409` seguidos;
   - la sala que se abre o se borra con el formulario abierto;
   - `key={salaId}` de A a B por la URL.
2. **El selector:**
   - las invitadas que ya no están en la lista (archivadas) y desmarcarlas;
   - los límites de 50 clases y 200 personas;
   - menos de 3 letras;
   - Enter en el buscador;
   - el foco de «Invitar» y «Quitar»;
   - S-19 con y sin datos;
   - una búsqueda que vuela mientras cambia el término.
3. **La lista:** la recarga y «Ver más» por cada error; el cursor vencido; la vista montada de nuevo; el foco al borrar y al abrir una sala.
4. **«Iniciar» e «Iniciar ahora»:** la pestaña, los códigos, la ventana bloqueada, el doble clic y la vuelta a la lista aunque la entrada falle.
5. **El destino «En vivo» y la vista densa y opaca:** el activo en las subrutas, con mayúsculas y con barra final; los nombres ocultos de la tabla dentro de un ancestro posicionado.
6. **Los `VALIDACION` (i) a (v) y las frases de recuperación, por cada camino.**

## Verificación de la corrección de T-42 y T-43 — ENVIVO-01h (2026-11-25)
Veredicto: **APROBADO para la ronda 2.** Mis cifras coinciden con el resumen y los remedios corrigen T-42 y T-43. Acepto la resolución de la PARADA y el cambio de conducta. La prueba del tester no se tocó.
- Antes de correr comprobé que no había ningún `vitest` en marcha.
- Corrí una suite a la vez y no abrí navegadores.

### Comandos y cifras (`frontend/`)
| Qué | Mi corrida | Resumen |
|---|---|---|
| `npm run lint` | exit 0, `> tsc -b` | igual |
| `npx vitest run src/features/envivo src/components/en-vivo src/components/layout src/app src/features/admin src/styles/clases-r1.ataque.test.ts` | exit 0, `Test Files  98 passed (98)` · `Tests  2440 passed (2440)` | igual (2420 del tester más 20 casos nuevos) |
| `npx vitest list` de `lib-01h`, `invitados-01h` y `formulario-sala-01h`, con `grep -acE "T-42\|T-43\|ronda 1\|PARADA"` | 20 | 12 más 8 |
| `npx vitest list src/features/envivo` con `grep -ac "VIVO-1H\|ATQ-1H"` | 161 | 132 más 20 más los 9 del tester |
| SHA-256 de `salas-01h-r1.ataque.test.tsx` | `684d8762…085f` | igual |
| SHA-256 de las `*.ataque` de C-29 a C-32 | sin cambio respecto a las rondas 0 y 0 bis | — |
- **"No se toca":** `git diff --quiet 9ddd0e8` sobre `shared`, `backend`, `infra`, `.claude`, `lib/`, `components/{en-vivo,seccion,foco}`, `features/{admin,clases}` y `services/apiClient.ts` termina con exit 0.
- **El árbol:** `frontend/` tiene 26 entradas: las 25 de antes más el archivo del tester. Los ocho archivos de esta corrección ya estaban en "Se toca".
- **Mi mutación N1:** en `selector-de-invitados.tsx`, cambié `setSinPedir(revision === "sin-pedir")` por `setSinPedir(false)`. Con ella falla «VIVO-1H15 (h)» (`1 failed | 19 passed (20)`) y el archivo quedó restaurado idéntico (`cmp`).

### Las cinco preguntas
1. **La regla viene de `shared/` y el texto se copia: lo acepto.**
   - `revisarBusquedaDePersonas` (`lib.ts`) llama a `estadoDeTerminoDeBusqueda` de `shared/`. Los límites y la normalización no se copian.
   - `features/envivo` no importa de `features/admin`, así que la regla 9 se cumple.
   - El texto «La búsqueda no puede tener más de 120 caracteres» ya aparece como `muyLargo` en `features/admin/data.ts:127` y dos veces en `features/clases/data.ts` (266 y 494). La regla de `CLAUDE.md` pone los textos fijos en el `data.ts` de cada módulo.
   - "No dupliques datos entre módulos" se refiere al estado y a los datos del servidor, no a los textos de la interfaz, que este precedente ya copia.
   - El carácter nulo se arma con `String.fromCharCode(0)`, igual que en `features/admin/lib.ts:113`.
2. **El carácter nulo muestra S-23: encaja con la decisión del humano.** La decisión dice «el carácter inválido no se envía», y no se envía. «Igual que en usuarios» se cumple: `features/admin` hace lo mismo con `vacioSinPedir`, que no pide nada y muestra el vacío de búsqueda (`usuarios-view.tsx:105`). Ninguna cuenta guardada tiene ese carácter, así que «No encontramos a nadie» es verdad. No hace falta un texto nuevo.
3. **Ocultar los resultados ante un rechazo local: lo acepto.**
   - Es la secuencia que `AGENTS.md` pide inventariar: un rechazo del servidor (S-20) seguido de un envío que la validación local rechaza deja un solo mensaje, el del último envío.
   - Ocultar también los resultados correctos de la búsqueda anterior es más que lo que pide la regla, pero lo hace igual `features/admin` (sin `q`, se ve la lista sin búsqueda) y no pierde nada: las personas ya invitadas siguen en «Personas invitadas».
   - Queda una arista menor en los detalles.
4. **Las tablas de hermanos coinciden con el código.**
   - **T-42:**
     - `destinoDelErrorDeLaSala` da «reemplaza» con texto solo en el modo editar y para `CODIGOS_QUE_REEMPLAZAN_LA_SALA`, que son `SESION_NO_ENCONTRADA` y `SESION_YA_INICIADA` (`data.ts:177`).
     - `mostrarErrorDelEnvio` limpia los errores de campo y pinta el texto. Si la recarga llega bien, la vista se reemplaza y el formulario se desmonta. Si falla, el texto se queda.
     - Con la vista desmontada, `avisoConLaVistaDesmontadaDeSala` avisa salvo ante lo que redirige.
     - «Sí, borrar sala» avisa antes de mirar `montado` (`fila-de-sala.tsx:74-79`).
     - «Crear sala» y «Iniciar ahora» no pasan por «reemplaza» porque el modo no es editar. Esos «no aplica» están razonados.
   - **T-43:**
     - `salaQueNoExiste` usa `campoDeErrorDeApi`, que solo responde ante un `VALIDACION`, y va antes de la guarda de `lecturaAlAbrir`. Así, el `400` de `salaId` al abrir da G-08.
     - Los demás `VALIDACION` de las tres vistas los arma el cliente con constantes, o son el cursor (S-12), o son el término de búsqueda, que ya revisa el cliente.
   - Los estados vecinos de la recarga están cubiertos por casos: correcta, red, `500`, otro código y la vista desmontada.
5. **Enter con una búsqueda en vuelo: es correcto que no cambie.**
   - Con el mismo término, `refetch({ cancelRefetch: false })` no cancela ni duplica la petición (lo vigilan ATQ-1H-07 y ATQ-1H-08).
   - Con otro término, se pide la clave nueva y la respuesta tardía del término anterior no se pinta (ATQ-1H-05).
   - La nota de H5 quedó corregida en el resumen.

### Observación del tester (corregida sin pedirla)
- **Clases invitadas mientras la lista carga o falla.** Las invitadas se pintan con su casilla, pero la frase «ya no están en la lista» solo sale con la lista cargada. No es un texto nuevo y va en la dirección correcta. La vigilan VIVO-1H14 (e, carga) y (e, falla).

### Detalles menores (no bloquean)
- **Los resultados vuelven al borrar el exceso.** Con «largo», borrar letras hasta que el término deja de serlo quita el tope y vuelven a verse los resultados de la búsqueda anterior, que son de otro término. Sigue la conducta previa (los resultados son del último término buscado) y no mezcla dos mensajes.
- **«Buscar» en espera.** Mientras una búsqueda está en vuelo, el botón no deja buscar otro término y Enter sí. Es coherente con §E8.4 («`enEspera` mientras busca»); solo queda la asimetría.

### Para la ronda 2 (aristas sugeridas)
1. El tope de búsqueda junto con S-20 y S-23 en todas las secuencias (servidor, luego local, luego válido).
2. Pegar un término con el carácter nulo y otro con más de 1000 caracteres crudos.
3. T-42 con la recarga en vuelo mientras la persona vuelve a enviar.
4. T-43 por la barra de direcciones con un id que pasa de inválido a válido (`key={salaId}`).

## Revisión final — ENVIVO-01h (2026-11-25)
Veredicto: **APROBADO.** Nada bloquea el commit de 01h ni la preparación del PR intermedio. Antes del PR, el orquestador aplica los documentos de 5 (e), y el humano hace las dos tandas de 5 (f).

**La corrida:**
- Ejecuté `lint`, `build` y la suite completa del frontend una sola vez cada uno, uno después de otro. Antes comprobé que no había ningún `vitest` en marcha.
- No corrí la suite del backend: 01h no toca `backend/` ni `shared/`, y el backend no cambia desde `c4b0c03`, cuya suite completa fue 332 / 4139.
- Sin navegador ni API real. Las búsquedas, con la exclusión de §E1.4.

### 1. Cifras (`frontend/`)
| Qué | Salida | Última línea |
|---|---|---|
| `npm run lint` | 0 | `> tsc -b` (antes, `All matched files use Prettier code style!`) |
| `npm run build` | 0 | `✓ built in 968ms`, con el aviso de Vite sobre el tamaño de un fragmento (advertencia, no error) |
| `npm run test` (suite completa) | 0 | `Test Files  404 passed (404)` · `Tests  9602 passed (9602)` · `Duration  593.72s` |

**La diferencia con el cierre de 01g1** (397 / 9432) es de **+7 archivos y +170 casos**:
- 168 son de los siete archivos nuevos: los cinco del programador (`salas-01h`, `formulario-sala-01h`, `invitados-01h`, `caminos-01h` y `lib-01h`) y las dos `*.ataque` del tester (r1 y r2). Los conté con `npx vitest list` de esos siete archivos;
- 2 son las filas nuevas del `it.each` de C-31 (`rutas-02c-r1`: `/admin/en-vivo` y la ruta de una sala).

C-29, C-30, C-32 y la lista cerrada (`contenedor-rol` y `estatico-01f`) cambian líneas o títulos, no la cantidad de casos.

### 2. Verificación final
- **Backend, `shared/`, `infra/` y `.claude/`:** sin cambios. `git diff --quiet 9ddd0e8` sobre los cuatro sale en 0 y `git status` no muestra nada en ellos.
- **Fuera de `frontend/`** solo cambian `docs/DESIGN.md`, `docs/ESTADO.md` y `docs/trabajo/ENVIVO-01-clases-en-vivo/`.
  - `docs/trabajo/DEPLOY-investigacion-vps.md`, sin seguimiento, no es de 01h (es la investigación de DEPLOY; su actualización tiene su propia fila en `ESTADO.md` §3, DOCS-05, DH-04 d). **No va en el `git add` de 01h.**
- **"Se toca" (26):** son 25 archivos de `frontend/` más `docs/DESIGN.md`. `git status` muestra 27 entradas en `frontend/`: los 25 y las dos `*.ataque` del tester. Nada queda fuera de la lista.
- **`*.ataque`:** son **336**, las 334 de git más r1 y r2 sin seguimiento. Los SHA-256 coinciden:
  - r1 `684d8762…085f` y r2 `fba8aa45…d5a1`;
  - C-29 `cf523f48…9288`, C-30 `53e78d2a…2b20`, C-31 `f4365980…8ec8` y C-32 `4841e87e…8ef5`.

  Frente a `9ddd0e8` solo cambian C-29 a C-32 (+13/−1, +3, +6 y +18/−2). Ninguna línea quitada borra un caso, y no hay `.skip`, `.only` ni `.todo`. La única línea de caso que cambia es el título de V-06 (de 104 a 110), por C-32.
- **`docs/DESIGN.md`** (`97b93144…c6f7`, 1057 líneas): tiene 2 hunks frente a `9ddd0e8`. Los comprobé por programa contra §E8.6 (plan, líneas 170 y 171):
  - la viñeta nueva es idéntica a la cita del plan y queda como última viñeta de §7.35 (línea 999), justo antes de «## 8. Densidad por rol»;
  - el cambio de §7.4 reemplaza el ancla, que aparece una sola vez, con el texto del plan;
  - el archivo resultante es igual, byte por byte, a la base con esos dos cambios.

  El patrón nuevo queda documentado.
- **La corrección del tester a ATQ-1H-09 se acepta.** La primera versión afirmaba «el foco no cae en `<body>`» sin haber puesto el foco en un control, y el foco ya estaba en `<body>`. Ahora el foco está en «Guardar cambios» antes de enviar, como lo haría la persona, y no cambió ninguna otra aserción.
  - La comprobé con mi mutación: cambié la llamada a `useFocoAlPerderseElControl(raizRef, estado)` de `editar-sala-view.tsx` por `void raizRef` (ancla única).
  - Los dos casos de ATQ-1H-09 fallan en la línea 534 (`document.activeElement` es `<body>`), con `2 failed | 5 skipped (7)`.
  - El archivo quedó restaurado idéntico (`cmp`). Con eso, la aserción vigila el foco de verdad.
- **Mis mutaciones de esta subentrega** fueron tres: L1, N1 y la del foco. Todas sobre archivos de "Se toca" y restauradas idénticas.
- **El plan** sigue con 2462 líneas y `09fed5f5…f89b`.

### 3. Definición de terminado de 01h
- **El requisito (RF-75, §E8):**
  - El administrador tiene «En vivo» en la barra.
  - Sus salas próximas y anteriores muestran el conteo de invitados (DH-21 a), «Iniciar», «Editar» y «Borrar sala».
  - «Nueva sala» y «Editar sala» traen los invitados (clases y personas), «Crear sala» e «Iniciar ahora».
  - El `400` general por un invitado que ya no vale sale como mensaje general (DH-22 a).
  - Están VIVO-1H01 a 1H22.
  - No agrega nada fuera del plan. Los dos cambios de conducta (el estado vecino del selector y ocultar resultados ante un rechazo local) los acepté en la verificación de la corrección.
- **Capas y módulos:**
  - Todo vive en `features/envivo`, y lo compartido se toma de `components/en-vivo/`, `services/envivoService.ts` y `lib/`.
  - Ningún módulo importa de otro. La regla de búsqueda viene de `shared/`, y el texto del tope es una copia aprobada, con su precedente.
- **Sin endpoint nuevo ni migración:** 01h consume las rutas de 01c sin tocar `backend/` ni `shared/`.
- **Tokens y `DESIGN.md`:**
  - El patrón nuevo («En vivo» del administrador) queda documentado en §7.35 y §7.4.
  - «Nueva sala» es la única `primary` de la vista.
  - La pantalla es densa y opaca.
  - Hay seis `enEspera=` nuevos (V-06 pasó a 110 con C-32).
- **Errores, foco y matriz:**
  - La matriz se contrastó en la verificación del resumen y en la de la corrección.
  - T-42 (un solo mensaje cuando la recarga falla) y T-43 (`salaId` mal formado ⇒ G-08) están corregidos y vigilados por ATQ-1H-01, 02, 09 y 10.
  - El foco nunca cae en `<body>`. Mi mutación sobre `useFocoAlPerderseElControl` lo demuestra.
- **`VALIDACION` fuera de contrato y frases de recuperación:**
  - Los casos (i) a (v) están en «nueva» y en «editar».
  - La búsqueda revisa el término antes de pedir, por la decisión del humano, así que la interfaz nunca provoca el `400` de `q`.
  - Las frases tienen sus caminos (VIVO-1H17 y ATQ-1H-10 a 12).
- **`lint`, `build` y `test`:** en verde.
- **Documentos:**
  - `DESIGN.md` está al día.
  - Los de la primera tanda de §E1.10 (`CLAUDE.md`, ESSENTIALS «Tablas» y PRD §6) van con sus textos literales en el punto 5 (e), para que el orquestador los aplique antes del PR.

### 4. Arbitraje de lo pendiente
| Pendiente | Arbitraje y destino |
|---|---|
| Al borrar letras hasta salir del tope, reaparecen los resultados (o S-20) del término buscado antes | Los resultados son del último término buscado. Es la conducta de antes y no mezcla mensajes. Fila de `ESTADO.md` §3, de baja prioridad |
| «Buscar» en espera no deja buscar otro término; Enter sí | Es coherente con §E8.4, y `cancelRefetch: false` impide duplicados. La asimetría queda en la fila de `ESTADO.md` §3, de baja prioridad |
| La lista de salas manda los invitados completos de cada sala (O-28; hasta unos 500 KB por página de 20 en el peor caso) aunque la interfaz solo pinta el conteo (DH-21 a) | Decisión del humano. Fila de `ESTADO.md` §3: DH-21 (b) si el uso real lo pide |
| El `400` general no dice qué invitado quitar (DH-22 a) | Decisión del humano. Fila de `ESTADO.md` §3: DH-22 (b) entraría con 01d, que ya toca `shared/src/envivo.ts`, si el humano lo pide |
| G-07 «Avisa a administración.» | 01h no lo toca: el administrador nunca recibe `SALA_LLENA` (§E8.1). Cambia el destino de su fila al retiro de compatibilidad, como dice el plan |
| El SHA-256 abreviado del plan en el resumen (`…d89b`) | Errata de una abreviatura, sin efecto. Ya registrada |
| La nota de redundancia H5 del programador, que acepté en la verificación del resumen | Era inexacta: Enter no pasa por `enEspera`. El tester lo mostró (J5 y ATQ-1H-08) y el programador corrigió la nota. Queda como desviación mía en la medición |

### 5. Para el cierre: textos listos para copiar

#### (a) `docs/ESTADO.md` §3
**Filas que cambian (solo la celda de "Destino"):**

En la fila que empieza con «| ENVIVO-01c: notas para la enmienda de arranque de 01h», la celda de "Destino" pasa a ser:
> **01h, hecho (Enmienda 8 y ENVIVO-01h, 2026-11-25):**
> - la lista de salas muestra solo el conteo de invitados, y los nombres se ven al editar (DH-21 a; lo que pesa la respuesta queda en su fila);
> - «Iniciar ahora» está en el formulario de la sala;
> - el `400` general por un invitado que ya no vale sale como mensaje general, junto a las clases invitadas que ya no están en la lista (DH-22 a; decir cuál queda en su fila);
> - el texto «Invita al menos a una clase o a una persona» quedó aprobado en el bloque S-01 a S-30.

En la fila que empieza con «| ENVIVO-01f: notas para la enmienda de arranque de 01h», la celda de "Destino" pasa a ser:
> **01h, hecho (Enmienda 8 y ENVIVO-01h, 2026-11-25):** la edición de una sala tiene su propio formulario (`FormularioSala`), que hereda las dos lecciones:
> - la versión de la lectura hecha al abrir (`lecturaAlAbrir` con `isFetchedAfterMount`, T-12);
> - la recarga tras el conflicto decidida al llegar (S-27 y S-28, T-14).
>
> La sala abierta o borrada reemplaza la vista (S-29 o G-08). Si esa recarga falla, el formulario conserva el texto (T-42). Un `salaId` mal formado da G-08 (T-43). El aviso con la vista desmontada se decide al llegar la respuesta. «Iniciar» e «Iniciar ahora» usan `BotonEntrar` y `llevarAlAula` con la ruta y los textos de la sala.

En la fila que empieza con «| ENVIVO-01f: `CLAUDE.md` al cierre de ENVIVO», la celda de "Destino" pasa a ser (solo si el orquestador aplica los textos de 5 (e) antes del PR):
> **Hecho al cerrar 01h (2026-11-25):** con los textos de `revision.md`, "Revisión final — ENVIVO-01h", 5 (e). Las grabaciones y las clases vinculadas suman lo suyo al cerrar 01i.

En la fila que empieza con «| ENVIVO-01g1 (G-07», la celda de "Destino" pasa a ser:
> El retiro de compatibilidad e higiene antes de DEPLOY (01h no lo tocó: el administrador nunca recibe `SALA_LLENA` y 01h no toca `backend/`; §E8.1)

**Filas nuevas** (al final de la tabla):
> | ENVIVO-01h (detalle menor aceptado por el manager): en el buscador de personas de «Nueva sala» y «Editar sala», al borrar letras hasta salir del tope de 120 caracteres reaparecen los resultados (o S-20) del término buscado antes, con otro término en el campo | El retiro de compatibilidad e higiene antes de DEPLOY, de baja prioridad | `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Verificación de la corrección de T-42 y T-43" y "Revisión final — ENVIVO-01h" |
> | ENVIVO-01h (detalle menor aceptado por el manager; observación del tester): mientras una búsqueda de personas está en vuelo, «Buscar» (en espera) no deja buscar otro término y Enter sí. Es coherente con §E8.4; solo es asimétrico | ídem, de baja prioridad | ídem |
> | ENVIVO-01h (DH-21 a, decisión del humano): la lista de salas (`GET /api/admin/salas`) manda todos los invitados de cada sala (hasta 250), aunque la interfaz solo pinta el conteo; en el peor caso, unos 500 KB por página de 20. Si el uso real lo pide, DH-21 (b): que el servidor mande solo los conteos (cambia `shared/`) | DEPLOY o cuando el uso lo pida | `plan.md`, §E8.8; `aprobacion.md` |
> | ENVIVO-01h (DH-22 a, decisión del humano): guardar una sala con una clase archivada o una persona dada de baja responde el `400` general sin decir cuál quitar. Si el humano lo pide, DH-22 (b): que el servidor marque cada invitado que ya no vale | 01d (ya toca `shared/src/envivo.ts`), solo si el humano lo pide | ídem |

#### (b) Mensaje de commit propuesto
```
feat(envivo): ENVIVO-01h, «En vivo» del administrador: sus salas

El destino «En vivo» del administrador (/admin/en-vivo, en sus subrutas), en una pantalla densa y opaca:
«Próximas salas» y «Salas anteriores» de 20 en 20, con el conteo de invitados (DH-21 a), «Iniciar»
con BotonEntrar, «Editar» y «Borrar sala» con su confirmación. «Nueva sala» y «Editar sala» con los
invitados (clases activas y personas con buscador), «Crear sala», «Iniciar ahora» y «Guardar cambios»;
la edición lee la sala al abrir (T-12) y recarga tras el conflicto (T-14). El buscador revisa el
término antes de pedir, como en usuarios (decisión del humano). DESIGN.md §7.4 y §7.35. C-29 a C-32;
contenedor-rol y estatico-01f en la lista cerrada. Tester: r1 ROTO (T-42 y T-43), r2 RESISTE.
```

#### (c) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01h, cerrada (manager: APROBADO).**
> 1. El administrador tiene «En vivo» en la barra, con sus salas próximas y anteriores: cuántas clases y personas invitó, «Iniciar», «Editar» y «Borrar sala».
> 2. «Nueva sala» pide título, fecha y hora, duración e invitados (clases con casillas y personas con un buscador), y tiene «Crear sala» o «Iniciar ahora».
> 3. Una sala ya abierta no se puede editar. Si otra persona la cambió, el formulario trae los datos nuevos.
> 4. El tester hizo dos rondas y encontró dos casos, los dos corregidos:
>    - al guardar una sala que alguien abrió o borró, sin conexión no salía ningún mensaje;
>    - un enlace de edición mal escrito prometía «Revisa tu conexión».
> 5. Tu decisión «Igual que en usuarios» quedó aplicada: el buscador avisa del tope de 120 caracteres y no busca.
> 6. Suite completa del frontend en verde: 404 archivos y 9602 casos. El backend no cambió en 01h.
> 7. Siguen las dos revisiones en el navegador (FORO-01 y ENVIVO, 10 minutos cada una), los documentos y el PR a `main` sin grabaciones.

#### (d) La medición de la subentrega (para `docs/ESTADO.md` §6)
| Concepto | Valor |
|---|---|
| Rondas del tester | r0 (C-29 a C-31), r0 bis (C-32, tras el conteo del programador), r1 **ROTO** (T-42 media y T-43 baja) y r2 **RESISTE**. Son 2 rondas de ataque |
| Rondas extra por hermanos o estados vecinos | 0. El hermano de T-43 que el programador encontró al buscar los hermanos (el término largo o con el carácter nulo) se resolvió con una PARADA antes de la r2. La r2 no encontró vecinos |
| Resúmenes devueltos | 0 de 2: la implementación, y la corrección de T-42 y T-43 con la PARADA resuelta |
| PARADAS | **1, la de la búsqueda:** el programador la levantó en la corrección de la r1. Con un término de más de 120 letras o con el carácter nulo, el servidor respondía `400 VALIDACION`, y la vista decía S-20, que promete un reintento que no lo resuelve. Decisión del humano: «Igual que en usuarios (Recomendada)», sin texto nuevo |
| Decisiones llevadas al humano | la Enmienda 8, con S-01 a S-30 en bloque, DH-21 (a), DH-22 (a), DH-23 (a) y §E8.9 (grabaciones); la PARADA de la búsqueda; la transcripción de `DESIGN.md` §7.4 y §7.35 |
| Enmiendas del plan | la Enmienda 8, sin correcciones del manager |
| Interrupciones | ninguna |
| Desviaciones de proceso | **Del manager:** en la verificación del resumen acepté como redundante la guarda de «Buscar» (H5) por «`enEspera`». Enter no pasa por el botón, y el tester lo mostró (J5 y ATQ-1H-08). **Del programador:** la misma nota, que corrigió. **Del tester:** ninguna. Corrigió ATQ-1H-09 antes de entregarlo (el foco no estaba en un control); lo verifiqué con una mutación |
| Incidentes | ninguno |

#### (e) Los documentos de la primera tanda de §E1.10 (plan, §E8.7, «El cierre de 01h»; los aplica el orquestador antes del PR)
Son tres: `CLAUDE.md`, `docs/ARCHITECTURE-ESSENTIALS.md` y `docs/PRD.md`.
- Los tres están en la lista "No se toca" de las subentregas, y el plan los manda actualizar al cierre. El orquestador anota el SHA-256 resultante de cada uno en `aprobacion.md`.
- Los cotejé contra el código de `HEAD` y del árbol de trabajo: `git grep`, la migración de 01b y `app/router.tsx`.
- **Una precisión al plan:** §E8.7 pone «Próximas» en la fila del módulo `envivo`, pero el bloque vive en `features/clases` (01g1, §E7.1). Lo pongo en la fila de `clases`, y la de `envivo` remite a él.

**`CLAUDE.md`**
1. En la tabla de módulos, la fila de `envivo` completa pasa a ser:
> | `envivo` | «Clases en vivo» de una clase (ENVIVO-01f; `…/clases/:claseId/en-vivo` en las tres perspectivas, enlazada desde el encabezado de la clase; no es una sección): las próximas y las anteriores, y, para maestro y administrador, programar, editar, cancelar e «Iniciar ahora»; «Entrar» o «Iniciar» abre el aula de BigBlueButton en una pestaña nueva con el enlace que firma la API (`BotonEntrar`, de `components/en-vivo/`). «En vivo» del administrador (`/admin/en-vivo`; ENVIVO-01h, RF-75): sus salas próximas y anteriores con el conteo de invitados, «Iniciar», «Editar» y «Borrar sala», y «Nueva sala» y «Editar sala» con los invitados (clases activas y personas con buscador). «Próximas clases en vivo» de los inicios vive en `clases`. Las grabaciones y las clases vinculadas llegan con las subentregas de grabaciones | Estudiante, Maestro, Administrador |
2. En la fila de `clases`, en la celda "Contenido", justo antes de « | Estudiante, Maestro, Administrador |», se agrega:
> ; «Próximas clases en vivo» en los inicios del alumno y del maestro (ENVIVO-01g1): las clases en vivo y las salas de hoy y de los próximos 7 días, con «Entrar» o «Iniciar» (`BotonEntrar`)
3. En "Ubicaciones compartidas", después de la viñeta de `components/seccion/`, una viñeta nueva:
> - `components/en-vivo/` — la entrada al aula de BigBlueButton, compartida por `features/envivo` y `features/clases` (ENVIVO-01f y 01g1): `BotonEntrar` (`boton-entrar.tsx`: abre la pestaña en el mismo clic, con `opener` nulo, pide la entrada y le pone el enlace firmado; si el navegador bloquea la ventana, va al aula en la misma pestaña), `useEntrarAlAula` y `useEntradaEnVuelo` (`hooks.ts`), la pestaña (`abrirPestanaDelAula`, `llevarAlAula`, `cerrarPestana`), las rutas de la entrada y las fechas de «Próximas» (`lib.ts`), y los textos y mensajes de la entrada (`data.ts`). `features/envivo` reexporta lo que subió desde ahí
4. En "Ubicaciones compartidas", después de la viñeta de `services/calificacionesService.ts`, una viñeta nueva:
> - `services/envivoService.ts` — las claves de clases en vivo: las de una clase (`claveSesiones`), «Próximas» (`CLAVE_PROXIMAS`), la entrada al aula (`CLAVE_ENTRADA_AL_AULA`) y las salas del administrador con sus invitables (`claveSalas`, `claveSala`, `CLAVE_CLASES_INVITABLES`, `clavePersonasInvitables`), compartidas por `features/envivo`, `features/clases` (que marca viejo «Próximas» al unirse a una clase) y `components/en-vivo`
5. En "Ubicaciones compartidas", después de la viñeta de `lib/vencimiento.ts`, una viñeta nueva:
> - `lib/fecha-local.ts` — `fechaLocalAIso` e `isoAFechaLocal`: la conversión entre el control `datetime-local` (la hora del navegador) y UTC ISO 8601, compartida por `features/tareas` (la fecha límite, que la reexporta) y `features/envivo` (el inicio de una clase en vivo o de una sala; ENVIVO-01f)
6. En la viñeta de `services/navegacion.ts`, el texto «(lo usa `apiClient` al perder la sesión o ante `403 ACCESO_RESTRINGIDO` o `403 CAMBIO_DE_CONTRASENA_REQUERIDO`)» pasa a ser:
> (lo usa `apiClient` al perder la sesión o ante `403 ACCESO_RESTRINGIDO` o `403 CAMBIO_DE_CONTRASENA_REQUERIDO`). Dos excepciones van a una URL externa con `window.location.assign`: la descarga de `components/adjuntos` y `llevarAlAula` de `components/en-vivo/lib.ts`, que lleva al aula en la misma pestaña cuando el navegador bloqueó la nueva (ENVIVO-01f, K-08)

**`docs/ARCHITECTURE-ESSENTIALS.md`, "Tablas"**
1. En la lista de tablas, «`notificaciones` · `clases_en_vivo` · `anuncios_login`» pasa a ser:
> `notificaciones` · `sesiones_en_vivo` · `invitaciones_de_sala` · `grabaciones` · `grabaciones_de_clase` · `clases_vinculadas` (ENVIVO-01) · `anuncios_login`
2. El párrafo que empieza con «**Previsto (DOCS-05), sin migrar; lo decide el plan de ENVIVO:**» se reemplaza completo por:
> **Hecho en ENVIVO-01b** (migración `20261118190710_envivo_01_clases_en_vivo`, que solo agrega). `clases_en_vivo` no llegó a migrarse.
> - `sesiones_en_vivo` guarda la clase en vivo de una clase y, con `clase_id` nulo, la sala del administrador.
>   - `duracion_minutos` va de 15 a 300 y `termina_en` es `inicio` más la duración, los dos por `CHECK`.
>   - `meeting_id` es único, y `version` permite editar sin pisar otro cambio.
>   - Tiene índices parciales para las salas (`clase_id IS NULL`) y para las abiertas.
> - `invitaciones_de_sala` guarda cada invitado de una sala: una clase completa o una persona, nunca las dos ni ninguna (`CHECK`), sin repetidos por sala (índices únicos parciales).
> - `grabaciones` (el archivo, con `record_id` y `clave_objeto` únicos y su estado), `grabaciones_de_clase` (qué clases la muestran) y `clases_vinculadas` (una clase y su origen, distintos por `CHECK`) existen desde 01b. El código de la aplicación no las usa hasta las subentregas de grabaciones.

**`docs/PRD.md`, §6 "Vistas"**
Al final de la viñeta que empieza con «**Desde DOCS-05 (2026-11-12).**», después de «Estas vistas se cuentan cuando el plan de ENVIVO las fije.», se agrega un párrafo nuevo, al mismo nivel que «**Desde ADMIN-01 (hecho, 2026-11-10).**»:
> **Desde ENVIVO-01 (primera parte, sin grabaciones; hecha, 2026-11-25).** Lo que quedó en cada rol:
> - **Estudiante:** «Clases en vivo» de cada clase, con las próximas y las anteriores y «Entrar» (RF-41), y «Próximas clases en vivo» en su inicio. El aula es la de BigBlueButton, en una pestaña nueva.
> - **Maestro:** «Clases en vivo» de cada clase, donde programa, edita, cancela e inicia (RF-40, la antigua "Clase en vivo (anfitrión)"), y «Próximas clases en vivo» en su inicio.
> - **Administrador:** «Clases en vivo» de cualquier clase dentro de «Gestión de clases», como el maestro, y «En vivo» con sus salas (RF-75): la lista, «Nueva sala» y «Editar sala».
> - Las grabaciones (la vista "Grabaciones" del estudiante y su lugar para el maestro) y las clases vinculadas (RF-76 y RF-77) llegan con la segunda parte, y con ella se cuentan las vistas.

#### (f) La comprobación humana en navegador, al cerrar 01h (DH-19 a con DH-23 a; K-05)
Son **dos tandas separadas**, cada una de hasta 7 puntos y 10 minutos.

**La primera, la de FORO-01:**
- Sus 7 puntos están en `docs/trabajo/FORO-01-actividad-tipo-foro/plan.md`, §E13.13 («La comprobación humana única»).
- Su fila pendiente es la de `docs/ESTADO.md` §3 que empieza con «| FORO-01: la comprobación humana única en el navegador».
- Se hace en esta rama, que ya contiene `main` con FORO-01 (`21de3c3`).

**La segunda, la de ENVIVO.** Son los puntos 1 a 6 de §E1.9; el 7 y la segunda parte, las grabaciones y las clases vinculadas, van al cerrar 01i.
- Se hace en local: API, worker y Vite en `127.0.0.1`, con la cuenta de prueba del proveedor, que admite una sala a la vez.
- Antes, fuera de los 10 minutos, el humano prepara los datos de §E2.5 con la interfaz en `campus_dev`: el maestro M, el alumno A, la clase 1 con los dos, y la clase 2 con una clase en vivo programada para mañana. La clase 3 no hace falta, porque es del punto 7.

Qué mirar en cada punto:
1. **Maestro, en escritorio:** en la clase 1, «Clases en vivo» › «Iniciar ahora».
   - Mirar: se abre una sola pestaña con el aula, con su nombre y como moderador.
   - Deja la sala abierta mientras sigue con los puntos 2 a 4.
2. **Alumno, en otra ventana privada:** en su inicio, «Próximas clases en vivo» › «Entrar».
   - Mirar: entra con su nombre, como asistente y con el micrófono apagado, y ve al maestro.
3. **Alumno, en la clase 2:** «Entrar» en la clase programada para mañana.
   - Mirar: sale «Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.» y no se abre ninguna pestaña.
4. **A 360 px, con las herramientas del navegador:** «Clases en vivo» de una clase y «Próximas clases en vivo» del inicio.
   - Mirar: caben sin desplazamiento lateral y se leen.
5. **Maestro:** termina la reunión desde el aula.
   - Mirar: la reunión termina para los dos.
   - También libera la cuenta de prueba, que admite una sala a la vez, para el punto 6.
6. **Administrador, solo con el teclado:** en «En vivo», «Nueva sala» invitando a la clase 1; «Iniciar».
   - Mirar: el alumno la ve en «Próximas» y entra; el administrador la cierra.
   - Después crea otra sala, sin abrirla, y la borra con «Borrar sala» › «Sí, borrar sala».
   - Mirar: el foco queda en un control visible (la fila vecina o el título de la lista), nunca perdido.

**Avisos de la tanda de ENVIVO:**
- Si el aula graba, las grabaciones de los puntos 1 y 6 se quedan en el proveedor: la copia y el borrado automático (DH-11) llegan con 01d. Si el plan gratuito se llena, el humano las borra desde el panel del proveedor.
- Lo demás queda «no verificada por decisión del humano, cubierta por pruebas automáticas», como lista §E1.9.
- La entrada desde un teléfono y las 30 personas pasan a la prueba piloto de DEPLOY.

#### (g) Borrador de la descripción del PR a `main` (DH-23 a)
Título propuesto: `feat(envivo): ENVIVO-01a a 01h, clases en vivo con BigBlueButton (sin grabaciones)`

```markdown
## Qué entra
Clases en vivo con BigBlueButton (proveedor alojado, aprobado para desarrollo), **sin grabaciones**. Siete subentregas, un commit cada una:
- **01a**: retiro de LiveKit, configuración `BBB_*` (opcional en todos los entornos) y el adaptador de BigBlueButton (`adapters/live/bbb.ts`), con `npm run envivo:comprobar`. Quita LiveKit de `infra/`: quien tenga el entorno levantado retira el contenedor huérfano con `docker compose up -d --remove-orphans` (README).
- **01b**: migración (solo agrega cinco tablas, un tipo, índices y CHECK). Programar, editar, cancelar y entrar a una clase en vivo de una clase. El trabajo diferido «por comenzar» se programa y se sincroniza en la misma transacción; el aviso que lo consume llega con NOTIFICACIONES.
- **01c**: salas del administrador, el middleware `requireInvitacion` y «Próximas» en la API.
- **01c2**: la firma con el espacio como `+` y la raíz `<root>` de las respuestas del proveedor.
- **01f**: la página «Clases en vivo» de cada clase (alumno, maestro y administrador) y `BotonEntrar`, que abre el aula en una pestaña nueva.
- **01g1**: «Próximas clases en vivo» en los inicios del alumno y del maestro.
- **01h**: «En vivo» del administrador: sus salas, «Nueva sala» y «Editar sala» con los invitados.

## Qué queda fuera (PR posterior)
- Las grabaciones: 01d registro y sondeo de `getRecordings`, 01e, 01g2 e 01i. Se guardan en el proveedor, pero la plataforma todavía no las muestra ni las menciona.
- Las clases vinculadas (RF-76 y RF-77).
- Las decisiones del 2026-11-25 sobre grabaciones están en el plan, §E8.9.
- Producción con clases en vivo: la cuenta del colegio y la prueba piloto van con DEPLOY.

## Cómo se probó
- **Backend** (sin cambios desde 01c2): suite completa con Testcontainers en el cierre de 01c2, `Test Files 332 passed (332)` · `Tests 4139 passed (4139)`. Las pruebas nunca llaman al proveedor.
- **Frontend**: suite completa en el cierre de 01h, `Test Files 404 passed (404)` · `Tests 9602 passed (9602)`; `lint` y `build` en verde.
- **Cada subentrega**: ataque del tester hasta RESISTE y revisión final del manager con APROBADO (`docs/trabajo/ENVIVO-01-clases-en-vivo/`).
- **Contra el proveedor de desarrollo**: el paso cero con `envivo:comprobar`, que corre el humano. La comprobación 2 pasa tras 01c2. La 3 (el MP4 por `getRecordings`) no pasa; es una limitación del proveedor, resuelta por decisión del humano (§E8.9).
- **En navegador**: la tanda de FORO-01 (7 puntos) y la de ENVIVO (puntos 1 a 6 de §E1.9), por el humano. {RESULTADO DE LAS DOS TANDAS}

## Migración
`20261118190710_envivo_01_clases_en_vivo`: solo agrega y no cambia tablas existentes. Revertir el código no rompe la base.
```
(El orquestador llena `{RESULTADO DE LAS DOS TANDAS}` con lo que diga el humano y agrega las líneas de atribución de PR que correspondan.)

### Lo que no pude verificar
- **Lo que exige un navegador:** las vistas a 360 px, la pestaña real del aula, el foco con teclado y el lector de pantalla. Van a las dos tandas del humano (5 (f)).
- **La guarda de `BotonEntrar` y `useFocoAlPerderseElControl`** son de "No se toca" y no se mutaron en 01h. La primera está vigilada desde 01f (VIVO-1F15). La segunda la ejercí sin tocarla, mutando su llamada en `editar-sala-view.tsx`, que es de "Se toca".
- **El estado de `main` en GitHub:** no hice `git fetch`. La base local de `main` es `21de3c3`. Si `origin/main` avanzó, el PR necesita su verificación después de unir.

## Revisión de la Enmienda 9 — ENVIVO-01 (2026-11-26)
Veredicto: **CAMBIOS REQUERIDOS** (regresa al arquitecto).
- Hay un problema que bloquea (M-01) y su corrección es pequeña. Lo demás de §E9 está bien planteado y verificado contra el código.
- Solo leí, sin suites. Las búsquedas fueron con la exclusión de §E1.4.
- Leí `backend/.env.example` por su ruta y solo sus líneas 60 a 70. No leí ningún otro `.env*`.

**El cotejo:**
- La copia previa coincide: `09fed5f5…f89b`, 2462 líneas.
- El plan nuevo coincide: `615580ed…2a51`, 2578 líneas.
- Hay **3 hunks** de `git diff --no-index`:
  - la línea 2 (el estado), que antepone «LISTO para 01h2» y deja intacto todo lo anterior;
  - §E9 completa, en las líneas 14 a 129, sin borrar nada;
  - la línea 2357, que suma la marca de la Enmienda 9 junto a la de la 8.
- La base `2e6f273` solo agrega `ESTADO.md` y `aprobacion.md` sobre `b4e0493`. `git diff --stat 2e6f273` sale vacío en `frontend/`, `backend/`, `shared/`, `infra/`, `.claude/`, `DESIGN.md`, `CLAUDE.md` y `AGENTS.md`.

### Problemas que bloquean
#### M-01 — El desplazamiento de la barra recorta la sombra del destino activo del alumno y del maestro (§7.2), y la Enmienda dice que a ellos «no les cambia nada»
**Dónde:** §E9.1 (a), primera viñeta: `max-md:overflow-x-auto` en la `nav`, para los tres roles. También la frase en llano de §E9, la viñeta (1) de §E9.5 y VIVO-1H2-03.

**Por qué importa:**
- En CSS, `overflow-x: auto` convierte `overflow-y` en `auto`. Así la `nav` recorta en los dos ejes todo lo que pinta su contenido, aunque nada desborde.
- La `nav` mide 64 px de alto y el enlace 56 px: quedan 4 px arriba y abajo.
- El destino activo y el que está bajo el cursor llevan `vidrio-fuerte`, cuya sombra es `--shadow-glass` (`0 8px 32px`). En el contexto de vidrio del alumno y del maestro esa sombra es real.
- La sombra se cortaría en seco en el borde de la barra. Es lo que prohíbe `DESIGN.md` §7.2, «Contenedor con desplazamiento propio»: las superficies de vidrio dentro de un contenedor con `overflow` propio no llevan sombra (`sin-sombra-de-vidrio`), y la sombra la da un panel que no está dentro de ningún recorte.
- Aquí el panel y el contenedor que desplaza serían el mismo elemento. No se arregla poniéndole `sin-sombra-de-vidrio` a la `nav`, porque esa utilidad redefine `--shadow-glass` en todo su subárbol, incluida la sombra de la propia `nav`.
- En el administrador no se nota: todo `/admin` es opaco (`CONTEXTO_POR_ROL`), y el opaco anula `--shadow-glass`.
- Con `focus-visible:-outline-offset-2` para todos, el anillo de foco del alumno y del maestro también cambia de lugar.
- Ninguna prueba existente lo detectaría: `marco-r1` solo vigila la regla en `/login` y `/registro`. Y la comprobación humana pide «la barra del alumno y del maestro se ve igual que antes», cuando el plan cambia dos cosas que se ven.

**Qué se espera:**
- La barra del alumno y del maestro de verdad no cambia: ni el recorte de la sombra ni el lugar del anillo de foco. O, si algo cambia, el plan lo dice y el humano lo decide.
- El arquitecto elige el remedio. Dos que cumplen:
  - el desplazamiento y su anillo por dentro solo en la barra del administrador, que es opaca;
  - o el desplazamiento en un contenedor interior (la `ul`) con `sin-sombra-de-vidrio`, de modo que la `nav` siga dando su sombra sin recorte, como `ListaDeClases`.

  Con cualquiera de los dos, el gancho mide en las coordenadas del contenedor que desplaza, y H6-1 se sigue cumpliendo (`relative` o `fixed` en la línea que desplaza).
- VIVO-1H2-03 lo afirma.
- La viñeta (1) de §E9.5 lo dice.
- El punto 1 de la comprobación humana mira la sombra y el anillo del destino activo del alumno a 360 px.

### Los seis puntos del encargo
1. **El diagnóstico de A1 es correcto, y lo comprobé con números.**
   - `barra-navegacion.tsx:26` es la `nav` (`fixed inset-x-4`, `flex justify-center`, `px-2`). La `ul` lleva siete enlaces `w-18` con `gap-3`: 504 más 72 son 576 px.
   - Dentro de los 310 px de contenido, `justify-center` reparte por igual a cada lado lo que sobra: 133 px.
   - El borde derecho queda en 8 + 310 + 133 = **451**, el `scrollWidth` que midió el asesor. El `clientWidth` es 360 − 32 − 2 = **326**.
   - El alumno y el maestro tienen un solo destino, y `ListaDeClases` es `hidden md:flex`: para ellos cabe.
   - `offsetLeft` de los enlaces es relativo a la `nav`, porque la `nav` está posicionada (`fixed`, y desde `md` `sticky`) y ni la `ul` ni los `li` lo están. Por eso no hace falta la corrección de `opcionEnElPanel` de las secciones.

   **Las pruebas que leen el código o cuentan destinos:** las revisé una por una contra el cambio, y la lista cerrada sale vacía, como dice la Enmienda.
   - H6-1 (`desplazamiento-posicionado-h6.test.ts`) se cumple: su `DESPLAZA` admite `max-md:overflow-x-auto` y la línea lleva `fixed`.
   - V-16 (`estatico-r1:102-112`) no cambia.
   - La regla de los valores arbitrarios no se afecta: `justify-center-safe` y `-outline-offset-2` no llevan corchetes.
   - V-07 y `marco-r1`, que vigila el recorte de la sombra solo en `/login` y `/registro`, no cambian.
   - Tampoco cambian `contenedor-rol`, `rutas-02c-r1`, `registro-maestro-03b-r1` y `barra-01g-r1`, porque los destinos son los mismos.
   - De las pruebas que leen el código (unas 50, con `import.meta.glob`, `readFileSync` o `?raw`), ninguna tiene una lista cerrada de archivos de `lib/` que el archivo nuevo rompa:
     - `refactor-01c-r1:401-402` lista sus doce archivos movidos, y su regla de la línea 419 solo prohíbe importar de `features/`;
     - `entregas-01d-r1:873` y `estatico-01c:38` son listas de archivos revisados, sin `lib/desplazamiento-horizontal.ts`;
     - `estatico-02b` fija solo `lib/xlsx.ts`.

   Con el remedio de M-01 hay que repetir este repaso, sobre todo H6-1, si el contenedor que desplaza pasa a la `ul`.
2. **Subir `desplazamientoParaVer` no rompe `features/clases`.**
   - La importan de `./lib` `lib.test.ts:9`, `opcion-en-el-panel-03c1.test.ts:3` y `hooks.ts:150`. Ninguna prueba lee su definición del texto del archivo.
   - Los tipos se quedan en uso dentro de `features/clases/lib.ts` (`medidaDelIndicador` y `opcionEnElPanel` usan `MedidaDeOpcion`), así que la reexportación de `types.ts` hace falta. Tiene precedente: `export type { VarianteDeClase } from "@/lib/variante-de-clase"` (`types.ts:170`).
   - También hay tipos en `lib/` (`Perspectiva`, `ErroresFormulario`).
   - VIVO-1H2-04 vigila que la función se defina una sola vez.
3. **B7 y su hermano están bien inventariados.**
   - Las líneas citadas coinciden: `selector-de-invitados.tsx:254-258`, `formulario-sala.tsx:156-158`, `:181` y `:202`, y `formulario-sesion.tsx`.
   - El orden de los campos sigue el orden visual.
   - «Iniciar ahora» valida antes de abrir la pestaña, así que un error local no abre nada.
   - El conflicto (`SESION_MODIFICADA`) limpia los errores y conserva su foco en «Título de la sala»: no hay dos focos.
   - **Los `VALIDACION` fuera de contrato:**
     - si el campo no se pinta, el mensaje es general y el foco no se mueve;
     - si se pinta, el foco va a ese campo (VIVO-1H2-07);
     - los formularios pintan los mismos campos en cada modo, así que no hay campo «pintado solo en otro modo».
   - **Las pruebas existentes con foco** las revisé contra el remedio y ninguna cambia: las 50 aserciones de `toHaveFocus` o `activeElement` en `features/envivo` y `components/en-vivo` son de éxito, conflicto, vista reemplazada, vista desmontada (VIVO-1F16) o T-42 (ATQ-1H-09, mensaje general).
   - Queda un hermano sin decidir (N-02).
4. **La exclusión de B3 a B6 y B8 está bien razonada.** Lo comprobé en el código:
   - B3 es una decisión escrita (`features/clases/data.ts:601-602`; `DESIGN.md` §7.16).
   - B4 es `wrap-anywhere` en `tabla-de-entregas.tsx:60`.
   - B5 son textos de `features/tareas/data.ts:88-89` y pide textos nuevos.
   - B6 es la posición global de `sonner` (`position="top-right"`).
   - B8 es el corte por `termina_en` (`core/envivo/sesiones.ts:185-194`). No tiene remedio fiable sin el sondeo de 01d o el aviso de fin, y los dos piden columna.
   - B9 (`logoutURL`) no se manda hoy en `create` (`bbb.ts:313-322`). Va como DH-24, con su costo real en `backend/`.

   Ninguno toca `shared/`. Meterlos mezclaría módulos o tocaría el servidor cerrado: la recomendación es correcta.
5. **A2 está bien.**
   - Las líneas 65 y 66 de `backend/.env.example` son las que cita el plan.
   - El texto lleva la frase literal del humano, partida en dos líneas de comentario, y la fila de `ESTADO.md` la lleva entera.
   - Las cifras cuadran con el código: `MODERADORES_POR_ENCIMA_DEL_CUPO = 3` (`bbb.ts:29`) y `CUPO_POR_SALA_POR_OMISION = 50` (`config/envivo.ts:17`). `config/env.ts:162` acepta de 2 a 300.
   - **Solo una prueba lee el archivo**, por mi búsqueda de `env\.example` en `backend/` con la exclusión: ATQ-VIVO-71 (`test/envivo-01a-r2.ataque.test.ts:50-54`, `readFileSync`), y no cambia. Las demás menciones son comentarios o el literal de `JWT_SECRET`, y ninguna configuración de Vitest carga el archivo.
   - Cambiar el valor de ejemplo de 50 a 27 va un poco más allá de «documentarlo». Es razonable, porque `backend/.env.example` es el entorno de desarrollo y el humano ya usa 27, y lo dejo en el texto llano.
6. **`DESIGN.md` y la comprobación humana:**
   - Las tres anclas de §E9.5 existen tal cual: `DESIGN.md:433`, `:990` y `:999` (1057 líneas, `97b93144…c6f7`, sin cambios desde `2e6f273`).
   - Los textos (2) y (3) son correctos.
   - El texto (1) tiene que ajustarse a M-01.
   - En la comprobación, el punto 1 suma lo de M-01, y conviene recorrer los destinos con Tab a 360 px para ver el anillo entero.
   - El punto 3 repite lo que el humano ya verificó con 27. Sirve como confirmación de que el ejemplo funciona y no sobra.

### Problemas que no bloquean
- **N-01 · `justify-center-safe`.** Tailwind 4.3.3 la genera como `justify-content: safe center`. Según mi lectura de MDN, Safari la soporta desde la 17.6; no lo verifiqué aquí.
  - En un navegador sin soporte, la declaración se descarta y la barra queda alineada al inicio. El único destino del alumno y del maestro dejaría de estar centrado.
  - La alternativa de soporte universal son los márgenes automáticos en la lista (`mx-auto` con `justify-start` en la `nav`): centran cuando cabe y, al desbordar, no empujan nada a la izquierda.
  - El arquitecto elige y lo deja escrito.
- **N-02 · Hermano de B7 sin decidir: el tope del buscador de personas.** Con «Buscar» pulsado y más de 120 caracteres, el `ErrorDeCampo` del tope queda ligado al campo, pero el foco se queda en el botón. `ErrorDeCampo` no anuncia nada (no es región viva), así que un lector de pantalla no lo lee.
  - Con Enter el foco ya está en el campo.
  - El plan debe decir si «Buscar» lleva el foco al campo cuando la revisión local rechaza, o por qué no.

### Detalles menores
- VIVO-1H2-01 fija 451 px de contenido, la medida de antes del remedio. Con el centrado seguro, el contenido mide 8 + 576 + 8 = 592. Conviene usar la medida real después del cambio, para que el `scrollLeft` esperado de «En vivo» (258) sea el del navegador.
- **B6 tiene dos destinos en el plan.** §E9.3 lo manda al retiro de compatibilidad, pero DH-25 (a) y (b) de §E9.7 lo cuentan dentro de «las correcciones del foro (B3 a B6)». Hay que dejar uno; el de §E9.3 es el razonado, porque la posición de los avisos es de toda la aplicación. Mi texto llano ya lo escribe así.
- En la frase en llano, «tienen un solo destino» vale para la barra inferior. En escritorio, el alumno y el maestro tienen además la lista de clases, que no cambia.

### Documentos a actualizar
- **`CLAUDE.md`, "Ubicaciones compartidas"**, al cerrar 01h2. Está en "No se toca" de la subentrega, y el orquestador lo aplica con autorización, como en 01h. Después de la viñeta de `lib/vencimiento.ts`:
  > - `lib/desplazamiento-horizontal.ts` — `desplazamientoParaVer` (el `scrollLeft` que deja una opción entera a la vista) con `MedidaDelPanel` y `MedidaDeOpcion`, compartidos por las secciones de la clase (`features/clases`, que los reexporta) y la barra inferior del marco (`components/layout`; ENVIVO-01h2)

  Y en la viñeta de `components/layout/`, después de «Incluye la lista de clases de la barra (`ListaDeClases`, con su hook en `components/layout/hooks.ts`).»:
  > Por debajo de 768 px, `useDestinoActivoALaVista` (`hooks.ts`) deja entero a la vista el destino activo cuando los destinos no caben (ENVIVO-01h2).

  Si el remedio de M-01 cambia dónde se desplaza, el texto se ajusta.

### Para el humano (texto llano, listo para cuando M-01 quede corregido)
> **ENVIVO-01h2, las correcciones de tu revisión en el navegador antes del PR.**
> - La barra de abajo del administrador, en el teléfono, se podrá deslizar de lado y siempre mostrará la pantalla en la que estás. La del alumno y la del maestro se verán igual que antes.
> - En «Nueva sala», «Editar sala» y «Programar clase en vivo», si falta un dato, el cursor va al primer campo con el error. El error de «Invitados» quedará ligado a ese título, para que el lector de pantalla lo lea.
> - El archivo de ejemplo de la configuración explicará el cupo del plan gratis (27) con tu texto, y su valor de ejemplo pasa de 50 a 27. Tu archivo propio no cambia.
> - Lo demás que vio tu asesor queda anotado en el registro de pendientes, con su destino:
>   - que una clase terminada siga en «Próximas» hasta su hora de fin es lo esperado por ahora, y se resuelve con las grabaciones (01d) o al publicar;
>   - la posición de los avisos en el teléfono va a la limpieza antes de publicar.
>
> **Dos decisiones:**
> - **DH-24. Al terminar la clase en vivo, ¿el aula lleva a la persona de vuelta a la plataforma en lugar de su página «La reunión ha finalizado»?**
>   - **(a) Recomendada: sí, pero en la subentrega de grabaciones (01d),** que ya toca esas piezas del servidor.
>   - (b) Ahora: suma unos 4 archivos del servidor a esta corrección y retrasa el PR.
>   - (c) No: la persona cierra esa pestaña, y la de la plataforma sigue donde estaba.
> - **DH-25. Las tres observaciones del foro:**
>   - ninguna pestaña marcada dentro de un foro;
>   - el nombre cortado a media palabra en «Participantes»;
>   - los textos «Entregado» y «se escala a los 10 puntos».
>
>   - **(a) Recomendada: van a un encargo corto de FORO-01 después del PR.** Son de otro módulo, una pide textos nuevos y otra cambia una decisión de diseño que tú tomarías ahí.
>   - (b) Meter dos de ellas (el nombre y los textos) ahora en la rama de clases en vivo: unos archivos más, mezclando módulos, y los textos nuevos los apruebas tú.

## Verificación de la corrección de M-01 — Enmienda 9 (2026-11-26)
Veredicto: **APROBADO PARA EL HUMANO.** M-01 queda resuelto de verdad, y N-01, N-02, B6 y los textos de `CLAUDE.md` también. Queda una precisión de lectura sobre S-21 que no bloquea (abajo).
- Solo leí, sin suites. Las búsquedas fueron con la exclusión de §E1.4.
- En esta verificación no hice ninguna mutación.
- La corté por el límite de uso y la reanudé el 2026-11-30. El árbol no cambió en ese tiempo: solo documentos, sin código. `revision.md` seguía en 3686 líneas (`1aabda49…c037`) y el plan en `d6d292e8…7e84`.

**El cotejo:**
- La copia previa coincide: `615580ed…2a51`, 2578 líneas.
- El plan nuevo coincide: `d6d292e8…7e84`, 2600 líneas.
- Hay **17 hunks** de `git diff --no-index`, todos en la línea 2 (el estado, que solo cambia su primera frase) y dentro de §E9 (de la línea 17 a la 150).
- No se borra nada fuera de lo que corrige. Las demás secciones no cambian.

### M-01: comprobado contra el código
- **El alumno y el maestro quedan intactos.**
  - La `nav` no cambia en ningún rol: su línea de `barra-navegacion.tsx:26` queda tal cual.
  - La `ul` del alumno y del maestro conserva `flex gap-3 md:flex-col`, y sus enlaces no ganan `-outline-offset-2`.
  - Así no hay ningún contenedor nuevo con `overflow` alrededor de su destino activo: la sombra de `vidrio-fuerte` y el anillo de foco quedan como hoy.
  - VIVO-1H2-03 compara la clase completa de la `nav` (tres roles) y de su `ul` con la de hoy.
- **En el administrador, el recorte no corta nada visible.**
  - La `ul` mide 56 px de alto, igual que el enlace.
  - Todo `/admin` es opaco (`CONTEXTO_POR_ROL`): `--shadow-glass` y `--glass-highlight` ya son transparentes, y `sin-sombra-de-vidrio` lo deja escrito, como pide §7.2.
  - El activo es `bg-accent-soft` con su borde de 1 px dentro de la caja, y el `hover` es `bg-muted`.
  - El anillo va por dentro (`-outline-offset-2`).
  - Con Tab, el navegador lleva a la vista el enlace enfocado dentro del contenedor que desplaza. El punto 1 de la comprobación humana lo mira.
- **N-01 resuelto sin `safe center`.**
  - La `nav` sigue con `justify-center`. La `ul` del administrador, con `min-w-0`, se encoge hasta el ancho de contenido de la `nav` (310 px) y desplaza por dentro desde su inicio, así que no se sale por ningún lado.
  - Cuando cabe, mide lo que su contenido y queda centrada.
  - En el administrador la `ul` es el único hijo de la `nav`, porque `ListaDeClases` no se pinta.
- **Las cuentas cuadran.**
  - El ancho por dentro es 326 (el `clientWidth` medido, sin bordes) − 16 (`px-2`) = **310**.
  - El contenido son siete enlaces de 72 px con 12 px entre ellos: 7 × 72 + 6 × 12 = **576**.
  - Con `relative`, la `ul` es el `offsetParent` de los enlaces: «Inicio» en 0, cada destino 84 px después y «En vivo» de 504 a 576.
  - `desplazamientoParaVer` da 576 − 310 = **266**, que es también el máximo (576 − 310).
  - De ahí a «Usuarios» (de 84 a 156): como 84 < 266, devuelve **84**.
- **H6-1 se sigue cumpliendo.** La cadena con `max-md:overflow-x-auto` lleva `relative` en la misma línea: su `DESPLAZA` admite el `:` delante y `POSICIONADO` encuentra `relative`. Es una sola cadena literal, que Prettier no parte.
- **Ninguna prueba que lee clases de la barra cambia.**
  - Ninguna afirma clases de la `nav` ni de su lista de destinos: `justify-center`, `inset-x-4`, `h-16`, `flex gap-3` y `md:flex-col` no aparecen en pruebas. Las que buscan la `navigation` por su nombre (`barra-02d-r1`, `foco-barra-02d-r2`, `foco-pestana-02d-r3`, `marco`, `registro-maestro-03b-r1`, `rutas-02c-r1`, `barra-01g-r1` y `contenedor-rol`) cuentan o nombran enlaces, no clases.
  - `sin-sombra-de-vidrio` solo se afirma sobre «Mis clases» (`lista-de-clases.test.tsx:146-148`, `marco-r1:616`), que no se pinta en el administrador.
  - V-07 no cuenta `sin-sombra-de-vidrio`: su expresión es `(?<![\w-])vidrio(?![\w-])` y `\bvidrio-fuerte\b`.
  - No hay valores arbitrarios nuevos.
  - `-outline-offset-2` no tiene pruebas que lo cuenten: `button.test.tsx:77` fija el `-4` del botón, que no cambia.

### Lo demás de la corrección
- **N-02 (el foco del buscador) está bien decidido,** con su caso VIVO-1H2-10 y el texto (3) de §E9.5.
  - **Precisión de lectura (no bloquea):** §E9.4 dice «con el mínimo también, si se muestra como `ErrorDeCampo`», pero VIVO-1H2-10 pide que, con menos de 3 letras, el `aria-describedby` del campo nombre el `ErrorDeCampo`. Hoy S-21 tras el rechazo es un `<p>` atenuado sin ligar.
  - La lectura que vale para el programador, porque la piden el caso, el texto de `DESIGN.md` («con su error ligado») y `CLAUDE.md` («El error de un campo usa `ErrorDeCampo`»): **tras «Buscar» con menos de 3 letras, S-21 se pinta como `ErrorDeCampo`, ligado al campo**, igual que el tope. El texto no cambia, solo su presentación.
  - No rompe pruebas: `invitados-01h` y ATQ-1H-11 buscan S-21 por su texto. Los `mensajesDe` que juntan `[id$="-error"]` (`formulario-sala-01h:458`, `salas-01h-r2:428`) no lo verían si su id sale de `useId`, como el del tope (`selector-de-invitados.tsx:48`).
  - Va en el texto llano, porque se ve.
- **B6 tiene ahora un solo destino** (§E9.3 y la nota de §E9.7), y DH-25 queda en B3 a B5 con su (b) en B4 y B5.
- **VIVO-1H2-01** usa ya las medidas de después del remedio (310 / 576 / 266 / 84).
- **`CLAUDE.md`:** los dos textos están ajustados a M-01 y son correctos.
- **DH-26** está bien planteada: las dos variantes de `backend/.env.example` llevan la frase literal del humano, y `config/env.ts` acepta 27 y 50.

### Detalles menores
- **La barra de desplazamiento clásica.** En un navegador de escritorio con barras que ocupan espacio, la de la `ul` del administrador se suma a su alto (56 más unos 15 px) dentro de la `nav` de 64 px, y se sale por abajo. Pasa con una ventana de menos de 768 px, no en un teléfono ni en la emulación de dispositivo, que usan barras superpuestas. Si el humano lo ve, es un ajuste visual por el carril trivial.
- **El costo de DH-25 (b) cambió:** antes decía «unos 6 archivos» y ahora «unos 4», al salir B6. Es coherente.

### Para el humano (texto llano actualizado; reemplaza al de la revisión de la Enmienda 9)
> **ENVIVO-01h2, las correcciones de tu revisión en el navegador antes del PR.**
> - **La barra del administrador:** la de abajo, en el teléfono, se podrá deslizar de lado y siempre mostrará la pantalla en la que estás. La del alumno y la del maestro no cambian en nada.
> - **Los formularios:** en «Nueva sala», «Editar sala» y «Programar clase en vivo», si falta un dato, el cursor va al primer campo con el error. El error de «Invitados» quedará ligado a ese título, para que el lector de pantalla lo lea.
> - **El buscador de personas:** si buscas con menos de 3 letras o con más de 120 caracteres, no busca y lleva el cursor al campo con su aviso. «Escribe al menos 3 letras» se verá como el error de un campo, con su fondo, en lugar de texto gris.
> - **El cupo:** el archivo de ejemplo de la configuración explicará el cupo del plan gratis con tu texto. Tu archivo propio no cambia.
> - **Lo demás de la revisión** queda anotado en los pendientes, con su destino:
>   - que una clase terminada siga en «Próximas» hasta su hora de fin es lo esperado por ahora, y se resuelve con las grabaciones (01d) o al publicar;
>   - la posición de los avisos en el teléfono va a la limpieza antes de publicar.
>
> **Tres decisiones:**
> - **DH-24. Al terminar la clase en vivo, ¿el aula lleva a la persona de vuelta a la plataforma en lugar de su página «La reunión ha finalizado»?**
>   - **(a) Recomendada: sí, pero en la subentrega de grabaciones (01d),** que ya toca esas piezas del servidor.
>   - (b) Ahora: suma unos 4 archivos del servidor a esta corrección y retrasa el PR.
>   - (c) No: la persona cierra esa pestaña, y la de la plataforma sigue donde estaba.
> - **DH-25. Las tres observaciones del foro** (ninguna pestaña marcada dentro de un foro; el nombre cortado a media palabra en «Participantes»; los textos «Entregado» y «se escala a los 10 puntos»):
>   - **(a) Recomendada: van a un encargo corto de FORO-01 después del PR.** Son de otro módulo, una pide textos nuevos y otra cambia una decisión de diseño que tú tomarías ahí.
>   - (b) Meter el nombre y los textos ahora en la rama de clases en vivo: unos 4 archivos más, mezclando módulos, y los textos nuevos los apruebas tú.
> - **DH-26. El valor de ejemplo del cupo en el archivo de configuración de ejemplo:**
>   - **(a) Recomendada: pasa de 50 a 27, con tu texto.** Quien copie el archivo tendrá clases en vivo que funcionan en el plan gratis sin tocar nada, como ya tienes tú. El valor que usa el servidor cuando no hay variable (50) no cambia.
>   - (b) Se queda en 50, y el comentario dice que en el plan gratis va 27: quien lo copie tendrá que cambiarlo a mano.

## Verificación del resumen — ENVIVO-01h2 (2026-11-30)
Veredicto: **APROBADO para el ataque.** Las cifras coinciden con mi corrida, el mapeo está completo, y M-01, B7, N-02 y A2 están en el código como los fijó el plan. Acepto el remedio de VIVO-1F27 (b), pero registro dos desviaciones de proceso del programador.
- No había ningún `vitest` en marcha. Las suites corrieron una a la vez.
- No corrí nada del backend (ATQ-VIVO-71 queda para la revisión final, con Docker autorizado). Sin navegador.
- Leí `backend/.env.example` solo por su ruta. Ningún otro `.env*`.
- Contraste con el plan: 2600 líneas, `d6d292e8…7e84`, con DH-24 (a), DH-25 (a) y DH-26 (a).

### Comandos y cifras (`frontend/`)
| Qué | Mi corrida | Resumen |
|---|---|---|
| `npm run lint` | exit 0, `> tsc -b` (antes, `All matched files use Prettier code style!`) | igual |
| `npm run build` | exit 0, `✓ built in 830ms` | igual (785 ms; el tiempo varía) |
| `npx vitest run src/components/layout src/features/envivo src/features/clases src/app src/lib` | exit 0, `Test Files  224 passed (224)` · `Tests  4998 passed (4998)` | igual |
| H6-1 aparte (`npx vitest run src/components/ui/desplazamiento-posicionado-h6.test.ts`) | `Tests  3 passed (3)` | él la corrió con la barra: 15 = 12 + 3, coincide |
| `npx vitest list` de los dos archivos nuevos, con `grep -ac "VIVO-1H2-"` | 32 | igual (12 de la barra y 20 de foco) |

**El árbol y "No se toca":**
- **"Se toca":** hay 13 archivos frente a `2e6f273`, los mismos que listaste (10 modificados y 3 nuevos). `docs/DESIGN.md` queda para tu transcripción.
- **"No se toca" sin cambios** (`git diff --quiet 2e6f273`): `shared`, `infra`, `.claude`, `CLAUDE.md`, `AGENTS.md`, `docs/DESIGN.md`, `components/{en-vivo,seccion,foco}`, `components/layout/{data.ts,lista-de-clases.tsx,contenedor-rol.tsx}`, `services/`, `app/`, `features/{admin,tareas}`, `features/clases/{hooks.ts,components}` y `features/envivo/types.ts`. En `backend/` solo cambia `backend/.env.example`.
- **Pruebas:** no cambió ninguna prueba con seguimiento (`git diff --name-only 2e6f273 -- 'frontend/**/*.test.*'` sale vacío). Las `*.ataque` siguen en 336.
- **Mi mutación P1:** en `components/layout/hooks.ts`, el gancho busca el primer enlace (`'a'`) en lugar del activo (`'[aria-current="page"]'`). Con ella fallan los dos casos de VIVO-1H2-01 (`2 failed | 10 passed (12)`). El archivo quedó restaurado idéntico (`cmp`).

### La desviación del programador (VIVO-1F27 (b) en rojo)
**Primero, la prueba.** VIVO-1F27 (b) (`estatico-01f.test.ts:81-87`) busca texto de la interfaz escrito en JSX con `>([^<>{}=();]*\p{L}[^<>{}=();]*)<`. En `SelectorDeInvitadosProps`, la prop nueva `tituloRef: RefObject<…>` quedaba después de `=> void`, y la expresión tomaba « void tituloRef: RefObject» como si fuera texto. Era un falso positivo: un tipo de TypeScript, no un texto para la persona.

**El remedio final es aceptable y no es un rodeo.**
- La prop va primera en la interfaz, con un comentario que dice por qué. Sin un `>` antes que abra la coincidencia, y con el `(` de `alCambiarClases` después, el tipo ya no parece texto.
- No esconde ningún texto de la interfaz, que es lo que la prueba vigila.
- No toca la prueba, y es el único remedio dentro de "Se toca": un alias del tipo tendría que vivir en `features/envivo/types.ts`.
- Si alguien reordena las props, la prueba vuelve a fallar a la vista, nunca en silencio.
- El `if` por campo, en lugar de un mapa tipado, es la consecuencia de no poder declarar el tipo en `types.ts`. Es legible y cada `if` está vigilado por su mutación.

**Lo que no es aceptable es el camino. Queda registrado como desviación, sin devolver el resumen:**
- **(a) No se detuvo.** §E9.4 manda «Una prueba normal no inventariada en rojo en la ronda 0: **PARADA**», y la lista cerrada estaba vacía. Ante una prueba existente en rojo, el programador debía detenerse y avisar por el orquestador. No le tocaba resolverlo y seguir.
- **(b) Editó un archivo de "No se toca".** Movió el tipo a `features/envivo/types.ts` sin autorización y después lo deshizo. Lo comprobé: `git diff --quiet 2e6f273 -- frontend/src/features/envivo/types.ts` sale idéntico.

No lo devuelvo: el resultado cumple el plan, está dentro de "Se toca" y lo verifiqué. Pero las dos desviaciones van a la medición de §6. Es la segunda vez que este falso positivo aparece (la primera fue en 01h), así que la expresión de VIVO-1F27 (b) debería ignorar el cuerpo de las interfaces de props. Va como fila nueva de `ESTADO.md` §3, para una subentrega que la incluya en su lista cerrada.

### Contraste con el código
- **M-01 en el código:**
  - La `nav` no cambia: su `className` es idéntico al de `2e6f273`.
  - La `ul` suma con `cn`, **solo si `rol === "admin"`**, la cadena `relative min-w-0 sin-sombra-de-vidrio max-md:overflow-x-auto`. En el alumno y el maestro sigue siendo `flex gap-3 md:flex-col`.
  - `focus-visible:-outline-offset-2` va solo en los enlaces del administrador.
  - El gancho mide la `ul` (su `offsetParent`, por `relative`), busca el enlace con `aria-current="page"` y no hace nada si no desborda. No usa `scrollIntoView` ni mueve la página.
- **La subida a `lib/`:**
  - `lib/desplazamiento-horizontal.ts` tiene la función y los dos tipos tal cual y no importa de `features/`.
  - `features/clases/lib.ts` y `types.ts` los reexportan con el mismo nombre; el segundo con `export type { … } from`, con precedente.
- **B7 y su hermano:**
  - `primerCampoConError` recorre el orden de `data.ts`.
  - Los tres envíos de cada formulario y el destino «campos» llevan el foco con un contador que se decide después del render.
  - El `h2` «Invitados» lleva `tabIndex={-1}` y `aria-describedby` solo mientras hay error.
  - Con la vista desmontada, `mostrarErrorDelEnvio` avisa y sale antes de llegar al destino, así que nada se enfoca.
  - La matriz de foco y avisos del resumen coincide con el código.
- **N-02:**
  - Si «Buscar» rechaza el término (corto o largo), el foco va al campo, que lleva `aria-invalid` y `aria-describedby` hacia el `ErrorDeCampo`.
  - S-21 pasa de `<p>` a `ErrorDeCampo` con el mismo texto, como dice la precisión de mi verificación.
- **`backend/.env.example`** (leído solo por su ruta): las seis líneas nuevas (65 a 70) son **idénticas, línea por línea**, a la variante (a) de §E9.2 (lo comprobé por programa). Antes y después, el archivo es igual al de `2e6f273`. `BBB_URL=` y `BBB_SECRET=` siguen vacías, que es lo que afirma ATQ-VIVO-71. No corrí nada del backend.
- **El mapeo de VIVO-1H2-01 a 10:** cada viñeta tiene archivo y título, y los títulos existen.
  - **VIVO-1H2-09 basta tal como está.** Es un invariante, no un caso. La ayuda `unSoloMensajeYFocoEnLaVista` afirma que el foco no está en `<body>`, que no hay ningún `alert` y que no hubo aviso de error, y la llaman 12 casos de error de campo de 05 a 08 (`grep -c` da 12).
  - El caso «(general)» afirma un solo `MensajeError`, con el foco en «Guardar cambios», y «(desmontada)», un solo aviso.
  - Los casos de 10 no llaman a la ayuda, pero afirman el foco en el campo y ninguna petición. La regla de un solo mensaje en la búsqueda la vigilan ATQ-1H-11 y VIVO-1H15 (j).
  - VIVO-1H2-04 en el archivo de la barra me parece bien: es donde tiene sentido.
- **La redundancia declarada** (el caso «(Enter)» de VIVO-1H2-10 pasa sin el `focus()`) es correcta y está explicada: los dos casos de «Buscar» vigilan el foco al campo.

### Detalles menores
- En `features/envivo/data.ts`, el comentario «Los campos que pinta el formulario de una sala.» quedó encima de los dos órdenes nuevos, separado de `CAMPOS_PINTADOS_DE_LA_SALA`, que es a quien describe. Hay que devolverlo a su constante.
- `useDestinoActivoALaVista` usa `useEffect`. Con `useLayoutEffect`, el `scrollLeft` se pondría antes de pintar, sin un cuadro con el activo fuera de la vista. Es solo visual y el humano lo puede ver en el punto 1; no lo exijo.

### Fila nueva para `docs/ESTADO.md` §3 (la escribe el orquestador)
> | ENVIVO-01h2 (desviación del programador, segunda vez tras 01h): VIVO-1F27 (b) de `features/envivo/estatico-01f.test.ts` toma por texto de JSX lo que queda entre el `>` de un tipo (`=> void`) y el `<` de otro (`RefObject<…>`) dentro de una interfaz de props; hoy se esquiva poniendo `tituloRef` primera en `SelectorDeInvitadosProps`. Que la expresión ignore el cuerpo de las interfaces | La próxima subentrega que toque `features/envivo` con `estatico-01f` en su lista cerrada (01g2 o el retiro de compatibilidad) | `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Verificación del resumen — ENVIVO-01h2" |

## Revisión final — ENVIVO-01h2 (2026-11-30)
Veredicto: **APROBADO.** Nada bloquea el commit de 01h2. Después siguen los tres puntos del humano de 5 (e) y el PR intermedio de 5 (f), revisando antes si `origin/main` avanzó.

**Las corridas:**
- Corrí las suites una después de otra, nunca dos a la vez. Antes comprobé que no había ningún `vitest` en marcha.
- Backend: con la autorización del humano de hoy («docker encendido red de casa») y su respuesta a "Trabajo en paralelo" («No hay otra corriendo»). Leí `backend/.env.example` solo por su ruta; ningún otro `.env*`.
- No hice ninguna mutación en esta revisión.

### 1. Cifras
| Qué | Salida | Última línea |
|---|---|---|
| `frontend/`: `npm run lint` | 0 | `> tsc -b` (antes, `All matched files use Prettier code style!`) |
| `frontend/`: `npm run build` | 0 | `✓ built in 811ms` |
| `frontend/`: `npm run test` (suite completa) | 0 | `Test Files  408 passed (408)` · `Tests  9650 passed (9650)` · `Duration  560.07s` |
| `backend/`: `npx vitest run test/envivo-01a-r2.ataque.test.ts src/config` (§E9.6 (3)) | 0 | `Test Files  11 passed (11)` · `Tests  181 passed (181)`. Incluye los dos casos de ATQ-VIVO-71, «backend/.env.example deja BBB_URL y BBB_SECRET vacías» entre ellos |
| `backend/`: `npm run lint` | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |

**Frente al cierre de 01h** (404 / 9602) hay **4 archivos y 48 casos más**: los dos del programador (`barra-inferior-01h2` y `foco-de-errores-01h2`) y las dos `*.ataque` del tester (`barra-01h2-r1` y `foco-01h2-r1`). `npx vitest list` de esos cuatro da 48 (32 + 16).

**La suite completa del backend no hace falta.** `git diff --stat 2e6f273 -- backend shared infra` da solo `backend/.env.example | 8 ++++++--`, y su única prueba (ATQ-VIVO-71) y la de la configuración corrieron arriba. La última suite completa del backend es la del cierre de 01c2 (332 / 4139), y después no cambió nada más del backend.

### 2. Verificación final
- **"Se toca" (14):**
  - 13 archivos de código y pruebas, más `docs/DESIGN.md`.
  - `git status` muestra además las dos `*.ataque` del tester y `CLAUDE.md`, que el plan manda al cierre (§E9.6) y el humano autorizó.
  - Nada fuera de la lista.
  - "No se toca" está intacto contra `2e6f273`, como en la verificación del resumen; `features/envivo/types.ts` también.
- **`*.ataque`: son 338,** las 336 de git más r1 (`barra-01h2-r1`, `6718498e…6d10`) y r1 (`foco-01h2-r1`, `64c40195…d8b7`). Los dos SHA-256 coinciden. Ningún `*.ataque` con seguimiento cambió.
- **`docs/DESIGN.md`** (1057 líneas, `a1228e2c…6568`): tiene 3 hunks frente a `2e6f273`, en las líneas 433, 990 y 999. Lo comprobé por programa: la base con los tres textos de §E9.5 agregados al final de sus tres anclas es **igual** al archivo.
- **`CLAUDE.md`** (282 líneas, `ee986922…1689`): tiene 2 hunks, en la línea 70 (la viñeta de `components/layout/`) y la 85 (`lib/desplazamiento-horizontal.ts`, después de `lib/vencimiento.ts`). Lo comprobé por programa: la base con los dos textos de §E9.6 es **igual** al archivo.
- **Las observaciones del tester** quedan sin hallazgo, con su destino en el punto 4.
- **El ataque es bueno:** 7 mutaciones, todas atrapadas, todas restauradas. Cubre lo que pedí: los `VALIDACION` fuera de contrato (ATQ-1H2-06), el rechazo del servidor seguido de uno local (ATQ-1H2-05 y 07) y el historial de la barra (ATQ-1H2-01).

### 3. Definición de terminado de 01h2
- **El requisito:** son las correcciones A1, A2 y B7 de la comprobación humana del 2026-11-26 (§E9), con DH-24 (a), DH-25 (a) y DH-26 (a).
  - **A1:** solo el administrador gana el desplazamiento, con el destino activo a la vista. La barra del alumno y del maestro no cambia (M-01).
  - **B7 y su hermano:** el foco va al primer campo con error, y el error de «Invitados» queda ligado.
  - **N-02:** el foco va al buscador tras un rechazo local.
  - **A2:** `backend/.env.example` lleva la variante (a), con la frase del humano.
  - Nada fuera del plan.
- **Capas y módulos:** `desplazamientoParaVer` subió a `lib/` con reexportación. Ningún módulo importa de otro, y `components/` y `lib/` no importan de `features/`.
- **Sin endpoint, migración ni infraestructura.** `backend/.env.example` cambia solo en sus comentarios y en el valor de ejemplo; `config/env.ts` acepta 27.
- **`DESIGN.md` y `CLAUDE.md`** están al día con los textos del plan.
- **Errores y foco:**
  - Un solo mensaje por envío, y el foco nunca en `<body>` con la vista montada (VIVO-1H2-09 y ATQ-1H2-04 a 07).
  - Los `VALIDACION` fuera de contrato los cubre ATQ-1H2-06: ruta en el prefijo, campo de otro modo, campo no pintado y mensaje vacío.
- **`lint`, `build` y `test`:** en verde en los dos paquetes que tocan sus archivos.

### 4. Arbitraje de lo pendiente
| Pendiente | Arbitraje y destino |
|---|---|
| Observación del tester: al pasar de 768 px o más a menos sin cambiar de ruta, el destino activo no se recoloca (se alcanza deslizando) | El plan pide recalcular al cambiar de ruta, no al redimensionar. En un teléfono el ancho no cruza los 768 px, y en escritorio basta con navegar. Fila de `ESTADO.md` §3, de baja prioridad. Si el humano lo nota en el punto 1, es un ajuste del carril trivial |
| Observación del tester: tras «Buscar» con un término corto, S-21 y `aria-invalid` siguen mientras se escribe, hasta el siguiente «Buscar» o Enter; el tope, en cambio, se va al escribir | Es la conducta normal de un error de envío (como `ErrorDeCampo` en los formularios) y el plan no pide otra. La asimetría con el tope viene de la PARADA de 01h («Igual que en usuarios»). Fila de `ESTADO.md` §3, de baja prioridad |
| Mi detalle: el comentario «Los campos que pinta el formulario de una sala.» quedó encima de los órdenes nuevos, separado de `CAMPOS_PINTADOS_DE_LA_SALA` (`features/envivo/data.ts:161`) | Sigue así. No cambia nada que se ejecute. Fila de `ESTADO.md` §3, para la próxima vez que se toque el archivo |
| Mi detalle: `useDestinoActivoALaVista` usa `useEffect` (puede verse un cuadro con el activo fuera de la vista) | Es solo visual. Va al punto 1 de la comprobación; si se nota, carril trivial (`useLayoutEffect`). Sin fila aparte |
| Mi detalle: con barras de desplazamiento clásicas, en una ventana de escritorio de menos de 768 px, la barra de la lista del administrador se sale unos px por debajo de la `nav` | No pasa en un teléfono. Si se nota, carril trivial. Sin fila aparte |
| La desviación de VIVO-1F27 (b) | Remedio aceptado y dos desviaciones registradas (punto 6 de la medición). La corrección de la expresión va a su fila |

### 5. Para el cierre: textos listos para copiar

#### (a) `docs/ESTADO.md` §3
**Destino que cambia.** En la fila que empieza con «| FORO-01: la comprobación humana única en el navegador», la celda de "Destino" pasa a ser:
> **Hecha el 2026-11-26, con la tanda de ENVIVO (`aprobacion.md` de ENVIVO-01, "Comprobación humana en navegador de FORO-01 y ENVIVO-01 (2026-11-26)"):** pasó salvo B3 a B6, que tienen su propia fila (B3 a B5, el encargo corto de FORO-01 por DH-25 a; B6, el retiro de compatibilidad). La revisión de la marca de origen de §7.34 va con ese encargo corto.

**Filas nuevas** (al final de la tabla, una por línea):
> | ENVIVO-01h2 (A2 de la comprobación humana del 2026-11-26), literal: «Plan gratis: ENVIVO_CUPO_POR_SALA=27 (27+3=30). Plan de pago: quitarla o ajustarla al límite del plan; preguntar al proveedor si el límite de usuarios es por sala o total» | DEPLOY, al contratar el plan del colegio (y la pregunta al proveedor) | `docs/trabajo/ENVIVO-01-clases-en-vivo/aprobacion.md`, "Comprobación humana en navegador de FORO-01 y ENVIVO-01 (2026-11-26)" |
> | FORO-01 (B3 a B5 de la comprobación humana del 2026-11-26; DH-25 a): (B3) en `…/foros/:foroId` y `…/foros/:foroId/participantes` ninguna sección queda marcada, como en `…/tareas/:tareaId` (decisión escrita de FORO-01c1 §D-8.1 y `DESIGN.md` §7.16, que el humano decide si cambia); (B4) en «Participantes» a 360 px el nombre se corta a media palabra (`wrap-anywhere` en `features/tareas/components/tabla-de-entregas.tsx:60`; probable `wrap-break-word`); (B5) los textos «Entregado» en la celda del foro y «se escala a los 10 puntos de la tarea» (`lib/estado-de-entrega.ts`, `features/tareas/data.ts:88-89`), con textos nuevos para aprobar | Un encargo corto de FORO-01 después del PR intermedio de ENVIVO | `docs/trabajo/ENVIVO-01-clases-en-vivo/plan.md`, §E9.3 y §E9.7 (DH-25); `aprobacion.md`, "Comprobación humana en navegador de FORO-01 y ENVIVO-01 (2026-11-26)" |
> | Toda la app (B6 de la comprobación humana del 2026-11-26): en el teléfono, el aviso de `sonner` (una sola posición para toda la aplicación, `position="top-right"` en `components/ui/sonner.tsx`) tapa el título enfocado («Participaciones» tras «Esa participación ya no existe.»); decidir en `DESIGN.md` la posición de los avisos en móvil | El retiro de compatibilidad e higiene antes de DEPLOY | `docs/trabajo/ENVIVO-01-clases-en-vivo/plan.md`, §E9.3 |
> | ENVIVO-01 (B8 de la comprobación humana del 2026-11-26): una clase en vivo o una sala terminada sigue en «Próximas» con «Iniciar» hasta su hora de fin programada (`termina_en >= ahora`, `core/envivo/sesiones.ts:185-194`), porque el servidor no se entera de que el aula terminó; «Iniciar» la abre de nuevo y el alumno, si ya no existe, lee T-30. Remedio posible: con 01d, el sondeo marca terminada la sesión al ver su grabación o el aula desconocida; con DEPLOY, el aviso de fin (`meta_endCallbackUrl`) con URL pública. Los dos piden una columna nueva (migración nueva, PARADA en su enmienda) | La enmienda de arranque de 01d (con la decisión de la columna) y DEPLOY | `docs/trabajo/ENVIVO-01-clases-en-vivo/plan.md`, §E9.3 |
> | ENVIVO-01 (B9 de la comprobación humana del 2026-11-26; DH-24 a): al terminar la reunión, el proveedor deja a la persona en su página «La reunion ha finalizado!». Mandar `logoutURL` en `create` (`adapters/live/bbb.ts:313-322`) con la raíz de la plataforma (`URL_PUBLICA_FRONTEND`, que hoy solo valida el worker en `config/correo.ts`; la API tendría que leerla y validarla en `config/envivo.ts`, con su prueba y VIVO-1A05) | La enmienda de arranque de 01d | `docs/trabajo/ENVIVO-01-clases-en-vivo/plan.md`, §E9.3 y §E9.7 (DH-24) |
> | ENVIVO-01h2 (desviación del programador, segunda vez tras 01h): VIVO-1F27 (b) de `features/envivo/estatico-01f.test.ts` toma por texto de JSX lo que queda entre el `>` de un tipo (`=> void`) y el `<` de otro (`RefObject<…>`) dentro de una interfaz de props; hoy se esquiva poniendo `tituloRef` primera en `SelectorDeInvitadosProps`. Que la expresión ignore el cuerpo de las interfaces | La próxima subentrega que toque `features/envivo` con `estatico-01f` en su lista cerrada (01g2 o el retiro de compatibilidad) | `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Verificación del resumen — ENVIVO-01h2" |
> | ENVIVO-01h2 (observación del tester): `useDestinoActivoALaVista` recoloca el destino activo de la barra del administrador al cambiar de ruta, no al redimensionar; si la ventana pasa de 768 px o más a menos estando en «En vivo», el activo queda fuera por la derecha hasta deslizar o navegar | El retiro de compatibilidad e higiene antes de DEPLOY, de baja prioridad (o el carril trivial si el humano lo nota) | `docs/trabajo/ENVIVO-01-clases-en-vivo/reporte-tester.md`, "ENVIVO-01h2 · Ronda 1"; `revision.md`, "Revisión final — ENVIVO-01h2" |
> | ENVIVO-01h2 (observación del tester): tras «Buscar» con un término corto, S-21 («Escribe al menos 3 letras») y `aria-invalid` siguen en el buscador de personas mientras se escribe, hasta el siguiente «Buscar» o Enter; el tope de 120 caracteres, en cambio, se va al escribir. Es la conducta de un error de envío; solo es asimétrico | El retiro de compatibilidad e higiene antes de DEPLOY, de baja prioridad | ídem |
> | ENVIVO-01h2 (detalle menor del manager): en `frontend/src/features/envivo/data.ts:161`, el comentario «Los campos que pinta el formulario de una sala.» quedó encima de `ORDEN_DE_LOS_CAMPOS_DE_LA_SALA`, separado de `CAMPOS_PINTADOS_DE_LA_SALA`, que es a quien describe | La próxima subentrega que toque `features/envivo/data.ts` | `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Revisión final — ENVIVO-01h2" |

#### (b) Mensaje de commit propuesto
```
fix(envivo): ENVIVO-01h2, correcciones de la comprobación humana antes del PR

La barra inferior del administrador desplaza en horizontal por debajo de 768 px, con el destino
activo a la vista (la lista de destinos, solo en el administrador; la nav y la barra del alumno y
del maestro no cambian). desplazamientoParaVer sube a lib/desplazamiento-horizontal.ts. «Nueva
sala», «Editar sala» y el formulario de una clase en vivo llevan el foco al primer campo con error
(el h2 «Invitados», ligado a su error); el buscador de personas, al campo tras un rechazo local,
con S-21 como ErrorDeCampo. backend/.env.example explica el cupo del plan gratis y su ejemplo pasa
a 27 (DH-26 a). DESIGN.md §7.4 y §7.35; CLAUDE.md. Tester: r1 RESISTE.
```

#### (c) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01h2, cerrada (manager: APROBADO).**
> 1. La barra de abajo del administrador, en el teléfono, se desliza de lado y muestra siempre la pantalla en la que estás. La del alumno y la del maestro no cambió.
> 2. En «Nueva sala», «Editar sala» y «Programar clase en vivo», el cursor va al primer dato que falta. El error de «Invitados» queda ligado a su título.
> 3. El buscador de personas lleva el cursor al campo cuando el término es muy corto o muy largo.
> 4. El archivo de configuración de ejemplo explica el cupo del plan gratis con tu texto, y su ejemplo es 27.
> 5. El tester atacó una ronda sin encontrar nada. Dejó dos observaciones menores, anotadas en pendientes.
> 6. El programador siguió adelante en un punto donde el plan pedía detenerse. El resultado quedó bien y lo verifiqué; queda registrado.
> 7. Pruebas en verde: el frontend completo (408 archivos y 9650 casos) y la del cupo en el backend.
> 8. Lo de B que no entró quedó en pendientes con su destino: el foro (encargo corto), los avisos en el teléfono, la clase terminada en «Próximas» y la vuelta a la plataforma al salir del aula (01d).
> 9. Siguen tus tres puntos en el navegador (abajo) y el PR a `main` de 01a a 01h2, sin grabaciones.

#### (d) La medición de la subentrega (para `docs/ESTADO.md` §6)
| Concepto | Valor |
|---|---|
| Rondas del tester | r1 **RESISTE**, sin hallazgos (sin ronda 0: no hubo C-n). Una ronda de ataque |
| Rondas extra por hermanos o estados vecinos | 0. El hermano de B7 (el buscador, N-02) lo levantó el manager en la revisión del plan y entró antes de programar |
| Resúmenes devueltos | 0 de 1 |
| PARADAS | 0 levantadas. Hubo una que el plan mandaba (VIVO-1F27 (b) en rojo) y el programador no la levantó: ver desviaciones |
| Decisiones llevadas al humano | la Enmienda 9, con DH-24 (a), DH-25 (a) y DH-26 (a); la autorización para transcribir `DESIGN.md` y `CLAUDE.md` («Autorizo los dos (Recomendada)»); Docker y red del día («docker encendido red de casa»; «No hay otra corriendo») |
| Enmiendas del plan | la Enmienda 9, con su corrección por M-01 (bloqueante: el desplazamiento en la `nav` recortaba la sombra del alumno y del maestro), N-01 y N-02 |
| Interrupciones | 2: el corte de la sesión del programador (reanudó sin mutaciones a medias) y el límite semanal de uso del manager durante la verificación de la corrección de M-01 (reanudó el 2026-11-30, sin cambios a medias) |
| Desviaciones de proceso | **Del programador, 2:** (a) siguió ante VIVO-1F27 (b) en rojo, donde §E9.4 mandaba PARADA; (b) editó `features/envivo/types.ts`, de "No se toca", sin autorización, y lo deshizo (idéntico a `2e6f273`). El remedio final se aceptó. **Del manager:** en la verificación del resumen dejé en segundo plano una espera activa que ocupó CPU durante la suite; solo pudo afectar el tiempo, no el resultado |
| Incidentes | ninguno |

#### (e) Los tres puntos de la comprobación humana que completan la tanda de 01h (§E9.6)
Se hacen en local: API, worker y Vite en `127.0.0.1`, con `ENVIVO_CUPO_POR_SALA=27` en tu `backend/.env`. Son 3 puntos y unos 5 minutos.
1. **La barra a 360 px**, con las herramientas del navegador.
   - Como administrador: se alcanzan los siete destinos deslizando y recorriéndolos con Tab, y el anillo de foco se ve entero.
   - El activo se ve al entrar a «Inicio», «Clases» y «En vivo».
   - Como alumno: la sombra y el anillo de foco de «Inicio» se ven como antes.
   - Desde 768 px, la barra lateral no cambia.
   - Si al entrar a una pantalla se ve un instante el activo fuera de la vista, anótalo: es un ajuste del carril trivial.
2. **Con el teclado, en «Nueva sala» sin invitados:** «Crear sala» lleva el foco a «Invitados» y el lector de pantalla lee «Invita al menos a una clase o a una persona».
3. **Con `ENVIVO_CUPO_POR_SALA=27`:** «Iniciar» de una sala abre el aula en el plan gratis.

#### (f) Borrador actualizado de la descripción del PR a `main` (DH-23 a; reemplaza al de la revisión final de 01h)
Título propuesto: `feat(envivo): ENVIVO-01a a 01h2, clases en vivo con BigBlueButton (sin grabaciones)`

```markdown
## Qué entra
Clases en vivo con BigBlueButton (proveedor alojado, aprobado para desarrollo), **sin grabaciones**. Ocho subentregas, un commit cada una (01h lleva un segundo commit con documentos):
- **01a**: retiro de LiveKit, configuración `BBB_*` (opcional en todos los entornos) y el adaptador de BigBlueButton (`adapters/live/bbb.ts`), con `npm run envivo:comprobar`. Quita LiveKit de `infra/`: quien tenga el entorno levantado retira el contenedor huérfano con `docker compose up -d --remove-orphans` (README).
- **01b**: migración (solo agrega cinco tablas, un tipo, índices y CHECK). Programar, editar, cancelar y entrar a una clase en vivo de una clase. El trabajo diferido «por comenzar» se programa y se sincroniza en la misma transacción; el aviso que lo consume llega con NOTIFICACIONES.
- **01c**: salas del administrador, el middleware `requireInvitacion` y «Próximas» en la API.
- **01c2**: la firma con el espacio como `+` y la raíz `<root>` de las respuestas del proveedor.
- **01f**: la página «Clases en vivo» de cada clase (alumno, maestro y administrador) y `BotonEntrar`, que abre el aula en una pestaña nueva.
- **01g1**: «Próximas clases en vivo» en los inicios del alumno y del maestro.
- **01h**: «En vivo» del administrador: sus salas, «Nueva sala» y «Editar sala» con los invitados.
- **01h2**: las correcciones de la comprobación en navegador.
  - La barra inferior del administrador desplaza en horizontal con el destino activo a la vista.
  - El foco va al primer campo con error en los formularios de sala y de clase en vivo, y al buscador de personas tras un rechazo local.
  - `backend/.env.example` explica el cupo del plan gratis (`ENVIVO_CUPO_POR_SALA=27`).

## Qué queda fuera (PR posterior o pendientes)
- Las grabaciones: 01d registro y sondeo de `getRecordings`, 01e, 01g2 e 01i. Se guardan en el proveedor, pero la plataforma todavía no las muestra ni las menciona. Las decisiones del 2026-11-25 sobre grabaciones están en el plan, §E8.9.
- Las clases vinculadas (RF-76 y RF-77).
- Las clases en vivo recurrentes: un encargo nuevo, después de este PR.
- **Con la enmienda de arranque de 01d:**
  - volver a la plataforma al terminar la reunión (`logoutURL`, DH-24);
  - que una clase terminada deje «Próximas» antes de su hora de fin (B8).
- Las tres observaciones del foro (B3 a B5): un encargo corto de FORO-01 (DH-25).
- Producción con clases en vivo: la cuenta del colegio, el cupo del plan de pago y la prueba piloto van con DEPLOY.

## Cómo se probó
- **Backend:**
  - suite completa con Testcontainers en el cierre de 01c2: `Test Files 332 passed (332)` · `Tests 4139 passed (4139)`;
  - después solo cambió `backend/.env.example` (01h2), con su prueba (ATQ-VIVO-71) y `src/config` en verde en el cierre de 01h2;
  - las pruebas nunca llaman al proveedor.
- **Frontend:** suite completa en el cierre de 01h2: `Test Files 408 passed (408)` · `Tests 9650 passed (9650)`. `lint` y `build` en verde.
- **Cada subentrega:** ataque del tester hasta RESISTE y revisión final del manager con APROBADO (`docs/trabajo/ENVIVO-01-clases-en-vivo/`).
- **Contra el proveedor de desarrollo:** el paso cero con `envivo:comprobar`, que corre el humano. La comprobación 2 pasa tras 01c2. La 3 (el MP4 por `getRecordings`) no pasa; es una limitación del proveedor, resuelta por decisión del humano (§E8.9).
- **En navegador, el 2026-11-26, por el asesor del humano con cuentas de prueba:** las tandas de FORO-01 (7 puntos) y de ENVIVO (puntos 1 a 6). Todo pasó salvo esto:
  - la barra inferior del administrador a 360 px y el cupo del plan gratis, corregidos en 01h2;
  - el foco y el error de «Invitados», corregido en 01h2;
  - lo demás, en pendientes con su destino (arriba).
- **Los tres puntos de 01h2:** {RESULTADO DE LOS TRES PUNTOS DE 01h2}

## Migración
`20261118190710_envivo_01_clases_en_vivo`: solo agrega y no cambia tablas existentes. Revertir el código no rompe la base.
```
El orquestador llena `{RESULTADO DE LOS TRES PUNTOS DE 01h2}` con lo que diga el humano. Antes del PR, revisa si `origin/main` avanzó desde `21de3c3` (orden D del humano) y agrega las líneas de atribución que correspondan.

### Lo que no pude verificar
- **Lo que exige un navegador:** la barra a 360 px con el dedo, la sombra del alumno, el anillo con Tab y el lector de pantalla. Son los puntos 1 y 2 de 5 (e).
- **`useFocoAlPerderseElControl` y `BotonEntrar`** no se tocaron en 01h2 y siguen vigilados por sus pruebas de 01f y 01h.
- **`origin/main`:** no hice `git fetch`.

## Revisión de la enmienda de arranque de 01d — ENVIVO-01 (2026-11-30)
Veredicto: **CAMBIOS REQUERIDOS** (regresa al arquitecto).
- Hay tres problemas que bloquean. Los tres se corrigen en el plan, sin cambiar el diseño ni las decisiones del humano.
- Lo demás está bien planteado: el orden, el contrato de reproducción, R-25, las respuestas (a) a (f), DH-27 a DH-32 y PARADA-1.
- Solo leí, sin suites. Las búsquedas fueron con la exclusión de §E1.4. No leí ningún `.env*`.

**El cotejo:**
- La copia previa coincide: `d6d292e8…7e84`, 2600 líneas.
- El plan nuevo coincide: `e3d9782f…0359`, 2768 líneas.
- Hay **8 hunks**:
  - la línea 2 (el estado);
  - §E-01d entera (líneas 14 a 179);
  - cinco marcas de una línea que remiten a §E-01d, en §E8.9 (el orden), en la nota de §E6.3, en §D-3 (la ruta 14), en §D-4 (el registro) y en §D-6 (el bloque de 01g2);
  - la marca de la Enmienda 9 en la nota de los cortes.
- Cada línea cambiada conserva su texto original con la marca delante. No se borra nada.
- La sección nueva no trae ningún dominio, número de ticket ni dato de la cuenta. Los dos dominios del proveedor que siguen en el plan son de §E6.8 (líneas 718 y 756), anteriores.

### Problemas que bloquean
#### M-01 — "Se toca" e inventarios incompletos: un archivo que falta, pruebas que leen el código sin inventariar y notas con destino 01d sin resolver
**Dónde:** §E-01d.6 ("Se toca", "Inventarios" (1), "Vigiladas") y §E-01d.1 a .3.

**Por qué importa:** `AGENTS.md`, "Inventarios del plan" y "Tamaño de subentregas": lo que no está inventariado acaba en una PARADA o en una desviación. Es lo que pasó en 01h2, con `estatico-01f`.

**Lo que encontré:**
1. **Falta `shared/src/index.ts` en "Se toca".** Exporta `shared/src/envivo.ts` por nombre (líneas ~150 a 205: `CODIGOS_ENVIVO`, `programarSesionSchema`…, sin `export *`). Los esquemas nuevos de §E-01d.2 y .3 (`reproduccionDeGrabacionSchema`, la lista, `grabacionIdSchema`…) no llegan al backend ni al frontend sin tocarlo. Con él son 29, sin pasar de 30.
2. **Pruebas que leen el código y no están inventariadas** (por `rg -l "readFileSync|import.meta.glob|readdirSync" backend/test backend/src`, con los archivos que 01d toca). No deberían fallar, pero ponen reglas que el código nuevo tiene que cumplir:
   - `calificaciones-estatico.test.ts`, CAL-1A18:
     - `adapters/db/index.ts` no importa `adapters/queue`;
     - los comentarios de `app.ts`, `adapters/db/index.ts` y `adapters/queue/colas.ts` no nombran `DELETE FROM`, `TRUNCATE`, `REPEATABLE READ`, `instantaneaUnica: true`, ni (fuera de `adapters/db/`) `enTransaccion`, `instantaneaUnica` o `isolationLevel` (N-01).
   - `foros-estatico.test.ts`:
     - FORO-1A51: en `app.ts`, `forosHandler` va después de `calificacionesHandler`;
     - FORO-1A53: las mismas palabras prohibidas en los comentarios de `app.ts` y `adapters/db/index.ts`.
   - `envivo-01a-r1.ataque.test.ts`, ATQ-VIVO-30: `core/envivo/` solo importa de `core/` y de `@campus/shared` (vale para `grabaciones.ts` y `fuentes-de-grabaciones.ts`); `adapters/live/bbb.ts` e `index.ts` no leen `process.env`.
   - `frontend/src/lib/errores-ch3-r2.ataque.test.ts`: C-36 suma solo `grabacionId`. Cualquier otro mensaje con prefijo literal nuevo en `shared/src/envivo.ts` (por ejemplo, `antiguedad:` o `cursorGrabadaEn:`, de la ruta 15) también lo rompería. Hay que fijarlo: o no se escriben con prefijo, o entran en C-36.
3. **Filas de `ESTADO.md` §3 con destino «la enmienda de arranque de 01d» que §E-01d no resuelve ni reasigna:**
   - **Las notas de 01a** (fila de la línea 571; `revision.md`, "(d) Para el arquitecto", y la revisión final de 01c, punto 6):
     - D-1: VIVO-1A09 sobre la función interna o sobre `grabacionesDeReuniones`;
     - D-2: el doble con grabaciones configurables (el punto 19 de "Se toca" parece cubrirla; que lo diga);
     - **O-06:** `respuesta.text()` sin tope de tamaño y sin `body.cancel()` en los no-OK. Sigue así en `bbb.ts:272`, y ahora pesa más: el sondeo pide `getRecordings` de hasta 50 reuniones por llamada cada 10 minutos. El tope tiene que caber en esa respuesta; uno de 1 MiB podría cortar el sondeo;
     - O-14: `createTimeDe` acepta 0 (`bbb.ts:159-161`);
     - O-17: cómo leer un `Content-Type` no reconocido (era para la comprobación 3, ya resuelta por decisión del humano: se puede cerrar diciéndolo);
     - O-19: `firmasEnviadas`.
   - **La de 01c** (fila de la línea 576): `borrarSala` con grabaciones (el `SET NULL` las deja sin sesión). La ruta 15 devuelve `deSala: boolean`, pero el plan no dice cómo se calcula para una grabación sin sesión. Entre 01d y 01e, la de una sala borrada y la de una clase borrada quedan iguales: sin sesión y sin referencias.

**Qué se espera:**
- `shared/src/index.ts` en "Se toca".
- Las pruebas de 2 en "Vigiladas", con su regla.
- Cada nota de 3 resuelta en §E-01d (con su caso) o reasignada con un destino escrito.
- La regla de `deSala` (o de lo que la reemplace) para una grabación sin sesión.

#### M-02 — El sondeo se traga la falla del proveedor sin decir que la registra, y nada dice que la URL del reproductor no va a los logs
**Dónde:** §E-01d.1 («Si el proveedor falla (503), la corrida termina sin error de trabajo») y §E-01d.2 (la URL del reproductor).

**Por qué importa:**
- `CLAUDE.md`, "Manejo de errores en el backend": en `workers/` un error se deja propagar para que pg-boss reintente, y **nunca se traga un error en silencio**.
- Terminar la corrida sin error puede estar justificado, porque la siguiente corrida pregunta a los 10 minutos y un reintento solo duplicaría la llamada. Pero el plan no lo justifica como excepción ni dice que la falla quede en el log. Si el proveedor falla días seguidos, nadie se entera.
- De la URL del reproductor, el plan dice que no se guarda y que va con `no-store`, pero no que nunca se escribe en un log. R-25 la hace compartible: en un log, cualquiera con acceso a él puede ver la grabación. Lo pediste revisar en el punto 3 del encargo.

**Qué se espera:**
- La excepción escrita y justificada: qué fallas terminan la corrida sin error (solo el `503` del proveedor) y cuáles se propagan (la base de datos y lo inesperado).
- Un aviso en el log por cada corrida fallida, sin la URL de la cuenta ni el secreto, que ya limpia `fallo()` de `bbb.ts`, con su caso en VIVO-1D07.
- La regla «la URL del reproductor y el `recordID` nunca van a un log», con su caso en VIVO-1D05 (por ejemplo, el log capturado de la petición no la contiene).

#### M-03 — El registro y el borrado definitivo de la clase pueden interbloquearse: el plan dice que no
**Dónde:** §E-01d.1, «Orden de bloqueo», y VIVO-1D09.

**Por qué importa:** la regla de T-10 está en `ESTADO.md` §3 (fila «ENVIVO-01c (T-10): el principio de orden de bloqueo»): ninguna escritura toma una fila que cuelga de una clase y después pide esa clase. El registro hace justo eso.
- **El registro:** primero inserta en `grabaciones` (la llave foránea `sesion_id` toma `FOR KEY SHARE` sobre la **sesión**, que cuelga de la clase). Después inserta en `grabaciones_de_clase`, y su llave `clase_id` pide `FOR KEY SHARE` sobre la **clase**.
- **El borrado definitivo** (`adapters/db/borrado-de-clase.ts:62-63` y `:129`): toma la clase `FOR UPDATE` y al final borra la clase, y la cascada borra sus sesiones, para lo que tiene que bloquear la sesión.
- **Con los dos a la vez:** el registro tiene la sesión y espera la clase; el borrado tiene la clase y espera la sesión. Es un ciclo.
  - PostgreSQL aborta a uno con `40P01`. Si aborta el borrado, el administrador recibe un 500.
  - La frase del plan («nunca hay un ciclo (no toma una fila que cuelga y después pide su padre)») no es cierta para este orden.
- **No hay ciclo** con cancelar una sesión ni con borrar una sala: `bloquearClase` toma `FOR NO KEY UPDATE`, que es compatible con `KEY SHARE`, y las grabaciones de una sala no llevan referencias.

**Qué se espera:**
- Un orden de bloqueo que no forme ciclo, escrito en el plan. Por ejemplo: al empezar la transacción, tomar `FOR KEY SHARE` sobre las clases de las sesiones y de sus vinculadas, en orden de `id`, antes de insertar. Así el registro toma primero al padre, como el borrado. O el diseño que el arquitecto prefiera.
- VIVO-1D09 con los dos órdenes de llegada, `formadasDetrasDe` y `timeout`. Ninguno termina en 500 ni en `40P01` para el administrador, y el registro, si pierde, se reintenta en la corrida siguiente.
- La misma regla anotada para `copiarReferenciasDeOrigen` de 01e.

### Los siete puntos del encargo
1. **El orden 01d → 01g2 → 01e → 01i se puede, sin PARADA.** Lo comprobé contra la migración de 01b y el código de `9271877`.
   - Las cinco tablas existen desde 01b.
   - 01g2 solo pide las rutas 13 y 14, y la 13 lista por `grabaciones_de_clase` sin mirar el origen de la referencia.
   - 01i pide la 15 y la 17 (01d) y de la 19 a la 21 (01e).
   - **Entre 01d y 01e, borrar definitivamente una clase no da error de llave ni pierde datos.** Las llaves de la migración de 01b son:
     - `sesiones_en_vivo.clase_id`, `grabaciones_de_clase.clase_id` y `clases_vinculadas.*`: `ON DELETE CASCADE`;
     - `grabaciones.sesion_id`: `ON DELETE SET NULL`.

     La grabación queda sin sesión y sin referencias. La ve el administrador (ruta 15), y en el proveedor sigue intacta. Las referencias de las vinculadas no existen todavía: nada crea vínculos antes de 01e.
   - Lo que sí puede dar 500 en ese tramo es el interbloqueo de M-03, que no depende del orden.
2. **Las decisiones del humano están recogidas sin desviarse:**
   - el reproductor del proveedor incrustado, con «Abrir en otra pestaña»;
   - el contrato `{ tipo: "reproductor" | "video" }`, que la API decide y la interfaz solo pinta;
   - nada se borra del proveedor sin copia verificada (DH-28 (a) y DH-31);
   - R-25 escrito;
   - las respuestas (a) a (f), cada una con su destino;
   - sin datos de la cuenta.
   - **El aviso si el `iframe` no carga es un límite técnico que hay que decirle al humano, no algo que el plan resuelva del todo.** Un `iframe` de otro origen no avisa si su contenido falla. Con el aviso y el enlace siempre a la vista, la persona nunca se queda sin salida, pero si el proveedor bloquea sus archivos **la caja sí puede verse en blanco**, con el aviso debajo. Cumple la intención («no una caja en blanco sin salida»), no la letra. El texto llano lo dice.
3. **Seguridad de la ruta de reproducción:**
   - La cadena (rol, inscripción, alumno restringido y clase archivada con `lectura`) está en VIVO-1D20 a 29, con el mismo cuerpo para una clase ajena o inexistente. La grabación de otra clase o de una sala da 404 sin preguntar al proveedor, y ningún cuerpo lleva `estadoPago` ni datos del proveedor.
   - La excepción de `recordId` dentro de la URL del reproductor está bien acotada (R-25).
   - **`sandbox="allow-scripts allow-same-origin"` con un origen ajeno es aceptable.** Esa combinación solo es peligrosa cuando el contenido es del **mismo** origen que la página, porque entonces podría quitarse el `sandbox`. De otro origen, queda aislado por la política de mismo origen, y sin `allow-top-navigation`, `allow-popups` ni `allow-forms` no puede mover nuestra página ni abrir ventanas. Ver N-01.
   - Los logs: M-02.
4. **Consultas y colas:**
   - El sondeo usa el índice parcial de las abiertas.
   - Las llamadas al proveedor van en grupos de 50, sin N+1 en la base: un `createMany` y un `INSERT … SELECT` por grupo.
   - Hay una corrida a la vez (VIVO-1D08).
   - El registro va en una transacción, y cada `encolar` lleva su `sql` (VIVO-1D10).
   - Faltan M-02 (la falla del proveedor y el reintento) y M-03 (el orden de bloqueo). La consulta de las sesiones de 30 días: ver N-02.
5. **"Se toca" y lo demás:**
   - "Se toca" debe pasar a 29 por `shared/src/index.ts` (M-01).
   - La lista cerrada (la `TABLA` de la matriz de archivadas) es correcta, con una precisión (N-04).
   - Las anclas de C-33 a C-36 existen tal cual: `sesiones-y-cadena.ataque.test.ts:606`, `lecturas-fx-r1.ataque.test.ts:805-849` (con `exportacion-de-calificaciones.ts:1` en la 827), `lecturas-fx-r2.ataque.test.ts:976` y `frontend/src/lib/errores-ch3-r2.ataque.test.ts:262-266`.
   - Las pruebas de autorización VIVO-1D20 a 29 siguen la plantilla.
   - **Falta escribir los pasos y la verificación** de una subentrega que toca `shared/`: el `build` de `shared/`, `lint` y las suites de los módulos de los dos paquetes, y las dos suites completas al cerrar (`AGENTS.md`, "Si un encargo toca `shared/`"). Los pide C-36 en el frontend. Ver N-03.
6. **PARADA-1 es compatible hacia atrás.**
   - Agrega una columna que acepta nulos; el `CHECK` se cumple en las filas existentes (todas con `cerrada_en` nulo), y el índice es parcial.
   - Si se revierte el código, la columna queda sin uso y nada se rompe.
   - **01d2 sí altera el orden que fijó el humano:** agrega una subentrega que él no pidió entre 01i y la Enmienda 10. El arquitecto lo justifica bien (las recurrentes tocan las mismas consultas), pero va como decisión expresa del humano.
   - DH-32 (a) **mueve `logoutURL` de 01d, donde lo puso DH-24 (a), a 01d2.** Eso también hay que decírselo; el texto llano lo dice.
7. **DH-27 a DH-32 están completas y bien razonadas.** Cada una tiene al menos dos opciones y su recomendación. Dos precisiones van en el texto llano:
   - DH-27 (a) es la que ya sigue del orden del humano;
   - DH-28 (b) contradice su advertencia, y está bien que aparezca solo para que se vea completa.

### Problemas que no bloquean
- **N-01 · Que el reproductor sea siempre de otro origen.** La seguridad del `sandbox` depende de que la URL nunca sea del origen de nuestra página ni de la API.
  - El servidor ya exige `https`. Conviene que además rechace una URL cuyo origen sea el de `URL_PUBLICA_FRONTEND` o el de la API.
  - O, en DEPLOY, que la valide contra el origen del reproductor de configuración, el mismo que irá en `frame-src`.
  - Es barato y cierra el único caso en que esa combinación sería peligrosa.
- **N-02 · La lectura de las sesiones de 30 días.** `AGENTS.md` (regla 4) pide paginar toda lista. El sondeo puede leerlas por páginas de 50 con marcadora (`abierta_en`, `id`), una por grupo de llamada, o declarar su cota, como los KPI.
- **N-03 · Pasos y verificación de 01d**, como en §E9.6:
  - el `build` de `shared/`;
  - en `backend/`, `lint` y las suites de `test/envivo*`, `src/core/envivo`, `src/adapters/live` y `src/config`, con Docker y la pregunta de "Trabajo en paralelo";
  - en `frontend/`, `lint` y `npx vitest run src/lib src/features/envivo`;
  - al cerrar, las dos suites completas, una después de otra.
- **N-04 · La lista cerrada de la matriz.** En `POLITICAS` se agregan el `GET` de la ruta 13 y el `POST` de la 14. El `HEAD` lo deriva `TABLA` sola; si se agrega a mano, queda repetido.
- **N-05 · La copia, para la subentrega del adaptador:** encolar «cada `pendiente`» en cada corrida, cada 10 minutos, necesita que el id del trabajo sea el de la grabación (o una clave única), para no encolarla dos veces mientras se copia. Va con DH-27.

### Detalles menores
- §E-01d.5 (f) dice «una consulta de conteo al entrar como moderador (y al decidir la entrada de un asistente)». Si el grupo cambia después de abrir el aula, el cupo que recibió el proveedor y el que decide la entrada se separan. Es para la enmienda de 01d2, no para 01d.

### Para el humano (texto llano, listo para cuando M-01 a M-03 queden corregidos)
> **Grabaciones con el reproductor del proveedor: cuatro subentregas, en el orden que pediste.**
> - **01d (solo servidor):** cada 10 minutos, la plataforma le pregunta al proveedor por las grabaciones de las clases y salas abiertas en los últimos 30 días, y registra cada una en su clase (y en las clases vinculadas). Al pedir una grabación, el servidor dice cómo reproducirla: hoy, con el reproductor del proveedor; cuando llegue el MP4, con nuestra copia, sin cambiar la pantalla. El administrador ya puede listarlas y borrarlas por la API. **No hay nada nuevo que ver todavía.**
> - **01g2 (pantalla):** el bloque «Grabaciones» en Recursos de cada clase, con el reproductor del proveedor dentro de la página y «Abrir en otra pestaña». **Aquí lo ves por primera vez**, como alumno, maestro o administrador.
> - **01e (servidor):** las clases vinculadas, que muestran las grabaciones de su origen, y el borrado definitivo de una clase con sus grabaciones.
> - **01i (pantalla):** en «En vivo» del administrador, la lista de todas las grabaciones con «Borrar», y vincular clases.
>
> **Un límite que debes conocer:** si el proveedor bloquea su reproductor, la plataforma no puede saberlo (el navegador no lo avisa). Por eso, debajo del reproductor siempre habrá un aviso («Si el reproductor no carga, ábrelo en otra pestaña.») y el enlace. La persona nunca se queda sin salida, pero el recuadro podría verse en blanco con el aviso debajo.
>
> **Decisiones:**
> - **DH-27. ¿La copia del MP4 se construye ahora o cuando llegue la API del proveedor?**
>   - **(a) Recomendada: cuando llegue la API,** en la subentrega del adaptador, como ya pediste en tu orden. 01d deja todo listo para que la copia empiece sola, incluidas las grabaciones anteriores.
>   - (b) Ahora, con una simulación: 01d se partiría en dos y tendría código que no se usa hasta entonces.
> - **DH-28. Borrar una grabación que todavía no tiene copia:**
>   - **(a) Recomendada: se quita de la plataforma y se queda en el proveedor,** como pediste («nada se borra del proveedor sin copia verificada»).
>   - (b) Borrarla también del proveedor: se perdería.
>   - (c) No dejar borrarla.
> - **DH-29. Que la clase terminada salga de «Próximas» al cerrar el aula, no a su hora de fin:**
>   - **(a) Recomendada: sí, en una subentrega corta nueva («01d2»), después de 01i y antes de las clases recurrentes.** Agrega un paso a tu orden y pide una migración pequeña que solo agrega una columna. Va como PARADA con su SQL, y no se aplica sin tu aprobación por escrito.
>   - (b) Dejarlo como hoy hasta el encargo de UX.
> - **DH-30. El cupo de cada aula = el tamaño del grupo + 3** (respuesta f del proveedor), con el cupo actual como tope:
>   - **(a) Recomendada: sí, en 01d2.**
>   - (b) Seguir con el cupo único de hoy.
> - **DH-31. Días que se conserva la grabación en el proveedor después de verificar nuestra copia:**
>   - **(a) Recomendada: 7.**
>   - (b) 30, como se decidió el 24 de noviembre.
>   - (c) Otro número.
> - **DH-32. Volver a la plataforma al terminar el aula (`logoutURL`).** El 26 de noviembre lo pusiste en 01d (DH-24); el arquitecto propone moverlo:
>   - **(a) Recomendada: en 01d2,** junto con DH-29 y DH-30.
>   - (b) En 01d, como decidiste antes.
>   - (c) En el encargo de UX.

## Verificación de la corrección — enmienda de arranque de 01d (2026-11-30)
Veredicto: **CAMBIOS REQUERIDOS, solo uno y de una precisión (M-04), en el remedio de M-03.**
- M-01, M-02 y M-03 quedan resueltos en lo que pedí, y N-01 a N-05 y el punto de 01d2 y `logoutURL` están bien.
- M-04 es lo que el remedio de M-03 deja sin decir: con él, la prueba VIVO-1D09 (a) obligaría al programador a adivinar.
- El texto llano para el humano va al final, listo. No depende de M-04.
- Solo leí, sin suites. Las búsquedas fueron con la exclusión de §E1.4. No leí ningún `.env*`.

**El cotejo:**
- La copia previa coincide: `e3d9782f…0359`, 2768 líneas.
- El plan nuevo coincide: `67da2eb0…afb`, 2796 líneas.
- Hay **19 hunks**: 18 dentro de §E-01d (de la línea 36 a la 191) y la marca de los cortes (línea 2541, de «28» a «30»).
- Cada cambio corrige lo señalado. No se borra nada fuera de §E-01d, y la sección no trae dominios ni datos de la cuenta.

### Lo que comprobé
- **M-01:**
  - `shared/src/index.ts` entra en "Se toca" (29).
  - Las pruebas que leen el código están en "Vigiladas" con su regla: CAL-1A18, FORO-1A51 y 1A53, ATQ-VIVO-30, y `temas-01a-r1:985` con `hilo-01c-r1:718` para `FOR KEY SHARE`.
  - `origen` (`clase` | `sala` | `sin-sesion`) reemplaza a `deSala` con su regla. Que «una sala con grabaciones no se puede borrar» se sigue de N-10: solo se borra una sala que nunca se abrió.
  - Cada nota de `ESTADO.md` con destino 01d está resuelta o reasignada, una por una (D-1, D-2, O-06, O-14, O-17, O-19 y las de 01c y 01g1).
  - C-36 no crece: los mensajes de `antiguedad`, `cursor`, `cursorGrabadaEn` y `limite` van sin prefijo literal.
  - **La lista cerrada E6** (`bloqueo-usuario.integracion.test.ts:697-737`) existe tal cual. `"grabaciones.ts"` va después de `"gestion-de-usuarios.ts"` y antes de `"invitaciones.ts"` en orden alfabético, como dice el plan.
- **O-06:** el tope de 4 MiB y las páginas de 20 reuniones son coherentes, y el adaptador conserva su límite de 50. Tiene su caso en VIVO-1D02, con `body.cancel()` en los no-OK.
- **30 archivos sin partir:** la regla de `AGENTS.md` parte una subentrega cuando **pasa** de unos 30, y esta llega justo a 30. La justificación para no partir es aceptable: el único corte dejaría el registro sin rutas y las rutas leyendo lo que escribe la otra mitad, con `shared/`, `adapters/db/grabaciones.ts` y los dobles compartidos. Seis de los 30 son cambios cortos en pruebas: las cuatro C-n y las dos listas cerradas.
- **M-02:**
  - Es una excepción escrita y acotada: solo el `503` del proveedor termina la página sin error, con un `warn` por página que no lleva la URL de la cuenta, el secreto, los `meetingID` ni los `recordID`.
  - Lo demás (la base de datos, un error de programación) se propaga y pg-boss lo reintenta. VIVO-1D07 lo fija con una falla de la base que se propaga.
  - La regla «la URL del reproductor y el `recordID` nunca van a un log» tiene su caso con el log capturado (VIVO-1D05).
  - **¿Alguien se entera si el proveedor da 503 durante horas?** Solo quien lea los logs: un `warn` cada 10 minutos por página. No hay alerta. Las grabaciones no se pierden mientras la falla dure menos que la ventana de 30 días: siguen en el proveedor y la corrida siguiente las registra. Es suficiente para el piloto, y la alerta va a DEPLOY (N-06).
- **M-03, `FOR SHARE` sobre `clases` en orden de `id` antes de insertar. Comprobé que no forma ciclo:**
  - **Con el borrado definitivo** (`borrado-de-clase.ts`: `FOR UPDATE` de la clase, después la cascada): los dos toman primero la clase. Gana quien llega primero, y el otro espera sin tener nada que el primero necesite.
  - **Con `bloquearClase`** (`FOR NO KEY UPDATE`, programar, editar, cancelar, publicar…): choca con `FOR SHARE` y se forman en fila. El otro lado nunca pide algo que el registro tenga, porque el registro toma las clases antes que cualquier sesión.
  - **Con dos clases a la vez** (la de la sesión y sus vinculadas, o `copiarReferenciasDeOrigen` de 01e, que toma `bloquearClase` de las dos en orden de `id`): el orden por `id` es el mismo en los dos lados.
  - **Con una sala:** sin clase; una sala abierta no se borra.
  - **Ninguna prueba estática lo impide.**
    - Solo se vigila `FOR KEY SHARE`: `temas-01a-r1.ataque.test.ts:985` y `hilo-01c-r1.ataque.test.ts:718` exigen que viva solo en `entregas.ts` y `referencias.ts`, y por eso el remedio usa `FOR SHARE`.
    - `enlaces-03b-r2` prueba los dos modos en su archivo, y las demás pruebas de bloqueos son de integración sobre sus propias tablas.
    - **Detalle:** la misma prueba de `temas-01a-r1:985` exige que `bloquearClase` se defina solo en `bloqueo-clase.ts`. La función nueva de `grabaciones.ts` debe llamarse de otra forma; conviene que el plan lo diga junto a esa vigilada.
- **N-01 en parte es suficiente para 01d.**
  - Rechazar una URL del origen de la API cierra el caso de desarrollo, en el que la página y la API comparten origen por el proxy de Vite (`/api`), y el de una API servida desde el mismo dominio.
  - En producción, la página vive en Cloudflare Pages y la API en el Droplet. Que el proveedor devuelva una URL del dominio de la página exigiría un proveedor comprometido, y ese caso lo cierra en DEPLOY el `frame-src` con el origen del reproductor de configuración, que ya tiene su fila.
- **N-02 a N-05** están adoptados como pedí.
- **01d2 y `logoutURL`:** DH-29, DH-30 y DH-32 dicen que 01d2 es un paso nuevo en el orden del humano, y DH-32 dice que mueve `logoutURL` fuera de 01d, donde lo puso DH-24 (a).

### Problemas que bloquean
#### M-04 — Si el borrado de la clase gana, el registro inserta con una sesión que ya no existe
**Dónde:** §E-01d.1, «Orden de bloqueo» («las que ya no existen se descartan, y sus grabaciones se registran sin referencias»), y VIVO-1D09 (a) («la grabación queda sin referencias o no se registra»).

**Por qué importa:**
- **Cómo pasa:** el registro lee las sesiones y sus clases **antes** de tomar los bloqueos, sin bloquear. Si el borrado definitivo llega primero, el registro espera la clase. Cuando la obtiene, la clase y sus sesiones ya no existen, porque la cascada las borró.
- **Qué dice el plan:** que sus grabaciones «se registran sin referencias».
- **Qué pasaría:** el `createMany` de `grabaciones` lleva el `sesion_id` leído antes, y la llave `grabaciones_sesion_id_fkey` lo rechaza (`23503`). `skipDuplicates` solo omite conflictos de unicidad, no de llave.
- **El resultado:** la transacción entera falla y el trabajo se reintenta. No hay interbloqueo ni 500 para el administrador, pero tampoco termina «sin error», como el plan da a entender.
- **El problema:** VIVO-1D09 (a) acepta dos resultados con un «o», y el programador tendría que adivinar cuál es el bueno.
- **El único caso:** una sesión abierta solo desaparece por el borrado definitivo de su clase, porque no se edita ni se cancela (`core/envivo/sesiones.ts:127-151`).

**Qué se espera:**
- Que el plan diga qué pasa con las grabaciones de una sesión que desapareció mientras el registro esperaba. Por ejemplo:
  - después de tomar las clases, el registro vuelve a leer las sesiones del grupo y solo inserta las que siguen existiendo;
  - o el `INSERT` filtra por las sesiones existentes.
- Un solo resultado en VIVO-1D09 (a): por ejemplo, ninguna grabación de esa sesión, la página registra las demás y el trabajo termina sin error.
- Si el arquitecto prefiere dejar que falle y se reintente, que lo escriba y que la prueba afirme el reintento.

### Problemas que no bloquean
- **N-06 · La falla sostenida del proveedor no avisa a nadie.** Con M-02 queda en el log, pero solo alguien que lo lea se entera. Y si una falla durara más que la ventana de 30 días desde `abierta_en`, el sondeo dejaría de preguntar por esas sesiones y sus grabaciones nunca se registrarían, aunque sigan en el proveedor.
  - Va a `ESTADO.md` §3 para DEPLOY: una alerta sobre los `warn` del sondeo, o la hora del último sondeo con éxito a la vista del administrador.
  - Conviene, además, que la enmienda de 01i decida si el administrador ve esa hora.

### Detalles menores
- **El nombre de la función nueva:** `temas-01a-r1.ataque.test.ts:985` exige que `bloquearClase` se defina solo en `bloqueo-clase.ts`. La función del `FOR SHARE` en `grabaciones.ts` lleva otro nombre. Conviene escribirlo junto a esa vigilada.

### Para el humano (texto llano actualizado; reemplaza al de la revisión anterior)
> **Grabaciones con el reproductor del proveedor: cuatro subentregas, en el orden que pediste.**
> - **01d (solo servidor):** cada 10 minutos, la plataforma le pregunta al proveedor por las grabaciones de las clases y salas abiertas en los últimos 30 días, y registra cada una en su clase (y en las clases vinculadas). Al pedir una grabación, el servidor dice cómo reproducirla: hoy, con el reproductor del proveedor; cuando llegue el MP4, con nuestra copia, sin cambiar la pantalla. El administrador ya puede listarlas y borrarlas por la API. Si el proveedor falla, queda anotado en el registro del servidor y se vuelve a preguntar a los 10 minutos. **Todavía no hay nada nuevo que ver.**
> - **01g2 (pantalla):** el bloque «Grabaciones» en Recursos de cada clase, con el reproductor del proveedor dentro de la página y «Abrir en otra pestaña». **Aquí lo ves por primera vez**, como alumno, maestro o administrador.
> - **01e (servidor):** las clases vinculadas, que muestran las grabaciones de su origen, y el borrado definitivo de una clase con sus grabaciones.
> - **01i (pantalla):** en «En vivo» del administrador, la lista de todas las grabaciones con «Borrar», y vincular clases.
>
> **Un límite que debes conocer:** si el proveedor bloquea su reproductor, la plataforma no puede saberlo (el navegador no lo avisa). Por eso, debajo del reproductor siempre habrá un aviso («Si el reproductor no carga, ábrelo en otra pestaña.») y el enlace. La persona nunca se queda sin salida, pero el recuadro podría verse en blanco con el aviso debajo.
>
> **Un texto nuevo para aprobar (D-01):** cuando el proveedor ya no tiene una grabación, la persona lee «No pudimos abrir esta grabación: el proveedor ya no la tiene.».
>
> **Decisiones:**
> - **DH-27. ¿La copia del MP4 se construye ahora o cuando llegue la API del proveedor?**
>   - **(a) Recomendada: cuando llegue la API,** en la subentrega del adaptador, como ya pediste en tu orden. 01d deja todo listo para que la copia empiece sola, incluidas las grabaciones anteriores.
>   - (b) Ahora, con una simulación: 01d se partiría en dos y tendría código que no se usa hasta entonces.
> - **DH-28. Borrar una grabación que todavía no tiene copia:**
>   - **(a) Recomendada: se quita de la plataforma y se queda en el proveedor,** como pediste («nada se borra del proveedor sin copia verificada»).
>   - (b) Borrarla también del proveedor: se perdería.
>   - (c) No dejar borrarla.
> - **DH-29. Que la clase terminada salga de «Próximas» al cerrar el aula, no a su hora de fin:**
>   - **(a) Recomendada: sí, en una subentrega corta nueva, «01d2», después de 01i y antes de las clases recurrentes.** Agrega un paso a tu orden: 01d → 01g2 → 01e → 01i → **01d2** → clases recurrentes → adaptador del MP4.
>   - (b) Dejarlo como hoy hasta el encargo de UX.
>
>   Con (a) hace falta esta migración (PARADA-1, aquí sin los comentarios del plan). Solo agrega y no se aplica sin tu aprobación por escrito:
>   ```sql
>   ALTER TABLE "sesiones_en_vivo" ADD COLUMN "cerrada_en" TIMESTAMPTZ(3);
>   ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_cerrada_tras_abrir"
>     CHECK ("cerrada_en" IS NULL OR "abierta_en" IS NOT NULL);
>   CREATE INDEX "sesiones_en_vivo_abiertas_sin_cerrar_idx" ON "sesiones_en_vivo"("termina_en")
>     WHERE "abierta_en" IS NOT NULL AND "cerrada_en" IS NULL;
>   ```
>   Es una columna nueva, vacía, para la hora en que el aula dejó de estar en curso. Si se revierte el código, la columna se queda sin uso y nada se rompe.
> - **DH-30. El cupo de cada aula = el tamaño del grupo + 3** (respuesta f del proveedor), con el cupo actual como tope:
>   - **(a) Recomendada: sí, en 01d2.**
>   - (b) Seguir con el cupo único de hoy.
> - **DH-31. Días que se conserva la grabación en el proveedor después de verificar nuestra copia:**
>   - **(a) Recomendada: 7.**
>   - (b) 30, como se decidió el 24 de noviembre.
>   - (c) Otro número.
> - **DH-32. Volver a la plataforma al terminar el aula (`logoutURL`).** El 26 de noviembre lo pusiste en 01d (DH-24); el arquitecto propone moverlo:
>   - **(a) Recomendada: en 01d2,** junto con DH-29 y DH-30.
>   - (b) En 01d, como decidiste antes: 01d pasaría de 30 archivos y habría que partirla.
>   - (c) En el encargo de UX.

## Verificación de la corrección de M-04 — enmienda de arranque de 01d (2026-11-30)
Veredicto: **APROBADO PARA EL HUMANO.** M-04 queda cerrado y no queda nada que bloquee la enmienda de arranque de 01d. Solo leí: sin suites ni ningún `.env*`.

**El cotejo:**
- La copia previa coincide: `67da2eb0…3afb`, 2796 líneas.
- El plan nuevo coincide: `667174de…25e7`, 2800 líneas.
- Hay **3 hunks**, todos dentro de §E-01d, y no se borra nada fuera de lo corregido:
  - la viñeta «Orden de bloqueo» (línea 49);
  - VIVO-1D09 (línea 163);
  - las tres filas nuevas para `ESTADO.md` §3 (líneas 207 a 210).

**Lo que comprobé:**
- **El esquema admite el resultado.**
  - En la migración de 01b, `grabaciones.sesion_id` es `UUID` sin `NOT NULL`, con `ON DELETE SET NULL`.
  - En `schema.prisma`, el modelo de la grabación tiene `sesionId String?` con `onDelete: SetNull` (líneas 666 y 675).
  - Así, registrar con `sesion_id` nulo es válido y es el mismo estado en que la cascada deja una grabación ya escrita.
- **La segunda lectura cierra el `23503`.**
  - En `READ COMMITTED`, cada sentencia ve lo confirmado al empezar. La relectura de las sesiones, hecha después de obtener el `FOR SHARE` de las clases, ya no ve las que borró la cascada, y se registran sin `sesion_id`.
  - Mientras dura la transacción, ninguna sesión que quedó puede desaparecer:
    - su clase está tomada `FOR SHARE`, y eso impide el `FOR UPDATE` del borrado;
    - una sesión abierta no se cancela ni se edita (`core/envivo/sesiones.ts:127-151`);
    - una sala abierta no se borra (N-10).
- **Un solo resultado en los dos órdenes**, sin duplicados:
  - la grabación queda en `pendiente`, sin sesión ni referencias, y solo la ve el administrador con `origen: "sin-sesion"`;
  - sigue en el proveedor (DH-28);
  - la segunda corrida no la duplica (el `record_id` es único) y ya no pregunta por su reunión.

  VIVO-1D09 (a) afirma ese único resultado, con «ni `40P01` ni `23503`».
- **La función se llama `tomarClasesParaRegistrar`, no `bloquearClase`,** como exige `temas-01a-r1.ataque.test.ts:985`.
- **Las filas nuevas de `ESTADO.md` §3** (N-06, el `frame-src` con el origen de la página para N-01, y N-05) recogen lo que pedí. Cada una lleva su destino.

**Detalle (no bloquea):** el remedio solo funciona si `registrarGrabaciones` corre en `READ COMMITTED`, el nivel por omisión. Con la instantánea única (`instantaneaUnica`, `REPEATABLE READ`), la relectura no vería el borrado y el `FOR SHARE` sobre una fila borrada daría un error de serialización. El plan no lo dice; conviene una línea en la viñeta, o que el programador lo deje en el comentario de la función. C-34 solo pone en la instantánea las tres lecturas, así que el plan no la pide para el registro.

**El texto llano para el humano** de mi verificación anterior (`revision.md`, línea 4257, «Para el humano (texto llano actualizado; reemplaza al de la revisión anterior)») **sigue valiendo tal cual**. M-04 no cambia nada de lo que el humano decide ni de lo que ve.

## Verificación del resumen — ENVIVO-01d (2026-11-30)
Veredicto: **APROBADO para el ataque.** Mis cifras coinciden con las del resumen, el mapeo está completo y el código cumple las reglas y el plan. Arbitro las decisiones del programador abajo; ninguna devuelve el resumen.
- Corrí una cosa a la vez, nunca dos suites juntas. Antes comprobé que no había ningún `vitest` en marcha.
- Docker, con la autorización del humano de hoy («Sí: Docker, red de casa, nada más corre»).
- Ninguna llamada al proveedor. Leí `backend/.env.example` solo para comprobar que no cambió; ningún otro `.env*`.
- Contraste con el plan: 2800 líneas, `667174de…25e7`.

### Comandos y cifras
| Qué | Mi corrida | Resumen |
|---|---|---|
| `shared/`: `npm run build` | exit 0, `> tsc -p tsconfig.json` | igual |
| `backend/`: `npm run lint` | exit 0, `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` (antes, Prettier sin cambios) | igual |
| `backend/`: `npm run build` | exit 0, `> tsc -p tsconfig.json` | igual |
| `backend/`: la selección literal del resumen (22 rutas: `test/envivo` … `src/config`) | exit 0, `Test Files  56 passed (56)` · `Tests  1063 passed (1063)` | el resumen: 1 rojo (C-34, esperado) y 1062 en verde. Con C-34 aplicado, todo en verde: 1062 + 1 = 1063 |
| `frontend/`: `npm run lint` | exit 0, `> tsc -b` | igual |
| `frontend/`: `npm run build` | exit 0, `✓ built in 802ms` | igual (1.12 s; el tiempo varía) |
| `frontend/`: `npx vitest run src/lib src/features/envivo src/components/en-vivo` | exit 0, `Test Files  42 passed (42)` · `Tests  800 passed (800)` | igual |
| `npx vitest list` de los seis archivos, con `grep -ac "VIVO-1D"` | 85 | igual |

Los 85 casos se reparten así:

| Ids | Casos |
|---|---|
| 1D01 | 14 |
| 1D02 | 11 |
| 1D03 | 2 |
| 1D04 | 1 |
| 1D05 | 4 |
| 1D06 | 2 |
| 1D07 | 5 |
| 1D08 | 3 |
| 1D09 | 2 |
| 1D10 | 1 |
| 1D20 a 1D29 | 40 |

**Archivos:**
- **Los tocados son 25 de los 30 de "Se toca".**
  - **No tocar `workers/index.ts` es correcto.** El consumidor vive en `workers/envivo.ts` y lo registra `worker.ts`, como `workers/objetos.ts`. Los otros cuatro que faltan son los C-n del tester.
  - `git status` no muestra nada fuera de la lista.
- **"No se toca" está intacto** (`git diff --quiet 9271877`): `backend/prisma`, `infra`, `backend/src/config`, `backend/src/middleware`, `core/envivo/{proveedor,entrada,sesiones}.ts`, `handlers/envivo/{sesiones,salas}.ts`, `adapters/db/{sesiones-en-vivo,salas,proximas}.ts`, `workers/index.ts`, `.claude`, `AGENTS.md`, `CLAUDE.md`, `docs/DESIGN.md` y `backend/.env.example`.
  - En `frontend/` solo cambia C-36.
  - De las `*.ataque`, solo cambian las cuatro de los C-n, y sus SHA-256 coinciden con los cotejados en `aprobacion.md`: C-33 `b3066d7e…de7a`, C-34 `499c89b9…3f17`, C-35 `91a5f563…77cf` y C-36 `864cf1c6…e0f8`.
- **El mapeo de VIVO-1D01 a 1D10 y 1D20 a 1D29 está completo:** cada viñeta tiene archivo y título, y los títulos existen en `npx vitest list`.
  - La autorización cubre rol incorrecto (1D28), clase ajena o inexistente con el mismo cuerpo (1D23), alumno restringido (1D22 y 1D27), cambio de contraseña pendiente, clase archivada y la ausencia de campos prohibidos (1D25 y 1D29).
  - El estado de pago se cubre por la lista de palabras prohibidas en todos los cuerpos de respuesta.

### El código contra las reglas y las tablas del resumen
- **Capas:** `core/envivo/grabaciones.ts` y `fuentes-de-grabaciones.ts` solo importan de `core/` y de `@campus/shared` (ATQ-VIVO-30 en verde). El handler pasa por `protegido()` y `claseDe(request)` y no verifica nada a mano.
- **Consultas:**
  - Sin N+1: los ciclos del registro solo arman arreglos, y las referencias van en un `INSERT … SELECT FROM unnest(…)` parametrizado.
  - Todas filtran por índice: el sondeo por `abierta_en` (índice parcial), `meeting_id` único, `origen_id`, y en la ruta 13 `grabaciones_de_clase` por clase y fecha.
  - Las listas 13 y 15 van paginadas, con `take: limite + 1` y su marcadora.
  - La excepción es `encolarCopiasDePendientes` (decisión 6, abajo).
- **La cola en la misma transacción:** el encolado de las copias usa el `sql` de su transacción (VIVO-1D10); los handlers no encolan.
- **M-03 y M-04 en el código:**
  - `tomarClasesParaRegistrar` hace `FOR SHARE … ORDER BY id`, se llama así y no `bloquearClase`;
  - la segunda lectura de las sesiones va después del bloqueo;
  - con `sesion_id` nulo, la grabación no lleva referencias;
  - el comentario de `READ COMMITTED` está en la función.
  - Las mutaciones M1 y M2 del programador muestran que VIVO-1D09 vigila las dos cosas.
- **M-02:**
  - En el sondeo, solo `ENVIVO_NO_DISPONIBLE` termina la página sin error, con un `warn` que trae la llamada, el número de reuniones y la causa limpia; lo demás se relanza.
  - El handler no registra nada.
  - VIVO-1D05 y 1D07 tienen sus casos, y M7, M11, M12 y M13 los vigilan.
- **Sin dominios ni datos de la cuenta:** en el código y las pruebas nuevas solo hay URL de prueba (`*.prueba`, `localhost`, `almacen-en-memoria.test`). Ninguna prueba llama al proveedor.
- **Las tablas del resumen coinciden con el código:** la de rutas × errores con el handler y `core/envivo/grabaciones.ts`, y la de sondeo × fallas con `workers/envivo.ts`.

### Arbitraje de las decisiones del programador
1. **El texto «Confirma el borrado de la grabación.»** (`409 CONFIRMACION_REQUERIDA`, ruta 17) **lo aprueba el humano en el cierre de 01d, sin esperar a 01i.** Recomiendo aprobarlo tal cual: sigue el modelo del texto ya aprobado de ADMIN-01 («Confirma el borrado definitivo de la clase.»). No bloquea el ataque. La interfaz de 01i siempre manda `confirmar=borrar` después de su propio diálogo, así que el texto solo sale ante un cliente que no confirma.
2. **Una URL que no es `https` en producción ⇒ 503: correcto.** Es una configuración rota del proveedor, no «el proveedor ya no la tiene» (D-01). `soloHttps` sale de `env.NODE_ENV` cargado por `config/` en `app.ts` y `worker.ts`, sin `process.env` fuera de `config/`.
3. **N-01 por nombre de host: aceptado.** Es más estricto que comparar el origen y no depende de `trustProxy`. VIVO-1D01j cubre otro puerto, otro esquema y las mayúsculas.
4. **Las colas: aceptadas.**
   - La política `singleton` cumple «una corrida a la vez» (VIVO-1D08).
   - `SONDEO_GRABACIONES_FALLIDO` sin consumidor sigue lo que manda `CLAUDE.md` («la manda a la cola de fallidos»): el trabajo queda para revisarlo, y la alerta va a DEPLOY (fila N-06).
   - `COPIAR_GRABACION` sin cola de fallidos ni consumidor no corre en 01d. Va a la subentrega del adaptador, como fila de `ESTADO.md`.
5. **N-05 adelantado: aceptado.** Es inocuo con la fuente «no disponible» y evita encolar dos veces la misma copia.
6. **El registro: aceptado, con una fila para `ESTADO.md`.**
   - Las referencias solo de las recién creadas, con `createManyAndReturn`: una grabación ya registrada no vuelve a tomar referencias, y las de un vínculo posterior las pone 01e.
   - El tope `abierta_en <= ahora`, solo las `published` con `startTime` (las que se publiquen después las toma otra corrida) y el `timeout` de 15 s también son correctos.
   - `encolarCopiasDePendientes` filtra `estado` sin índice. **No es hallazgo:** nunca corre en 01d. Va como fila para la subentrega del adaptador: un índice parcial `WHERE estado = 'pendiente'`, o declarar su cota. Esa decisión pide migración y PARADA allí.
7. **El cambio en `conGancho` de `ayudas-envivo.ts` no afecta a otros encargos.** `entregas-lecturas`, `instantanea-01b-r1.ataque`, `lecturas-consistentes`, `lecturas-fx-r1.ataque` y `lecturas-fx-r2.ataque` tienen su propia copia de `conGancho`. La de `ayudas-envivo.ts` solo la usan las pruebas de ENVIVO, y siguen en verde.
8. **VIVO-1D09 (b) con la pausa en el adaptador de la base: aceptado.** El registro llama al proveedor fuera de la transacción, así que el doble no puede retenerla. La frase del plan era imprecisa; lo que vigila es lo mismo. Llamar a `borrarClaseDefinitivamente` directamente, y no por la ruta, mide la concurrencia igual.

**Las dos precisiones del tester sobre C-34:**
- **El lugar alfabético de la entrada es el correcto.** El caso compara `[...usos].sort()`, así que `"adapters/db/grabaciones.ts:3"` va entre `gestion-de-usuarios.ts:2` y `movimientos.ts:1`. El «después de `exportacion-de-calificaciones.ts`» del plan era aproximado.
- **El título del caso quedó viejo.** Dice «treinta y dos lecturas (… una de sesiones en vivo y dos de salas)», y la suma de la lista ya es 35. Los C-n anteriores actualizaban ese título (así entraron «una de sesiones en vivo y dos de salas»). El plan no lo pidió, así que no es una falta del tester. Propongo una C-34b de texto fijo para antes del cierre de 01d, que la escribe el arquitecto y la aplica el tester: «treinta y cinco lecturas (… dos de salas y tres de grabaciones)».

### Para 01e (fila de `ESTADO.md` §3 o nota para su enmienda)
- **Una carrera que solo existe con 01e:** si un vínculo se crea entre la primera lectura de `registrarGrabaciones` y su `FOR SHARE`, la vinculada no queda bloqueada y la nueva grabación no le pone referencia (`tomadas.has(v.claseId)`).
  - `copiarReferenciasDeOrigen` ya corrió antes de que la grabación existiera, así que esa vinculada no la verá nunca.
  - Remedio posible: tomar también las vinculadas que aparezcan en la segunda lectura, en orden de `id`, o repetir la lectura hasta que no cambie.
  - Hoy no se puede atacar: no hay ruta de vínculos.

### Puntos de ataque para el tester (ronda 1)
1. **Concurrencia del registro:**
   - con el borrado definitivo, en los dos órdenes;
   - con `bloquearClase` (programar o editar una clase en vivo de la misma clase);
   - con la ruta 17 sobre una grabación recién registrada;
   - con vínculos insertados directo en la base (activas y archivadas).

   En ningún caso `40P01`, `23503` ni 500 para el administrador, y sin referencias que se pierdan.
2. **El sondeo:**
   - páginas justas de 20 y 40, y empates de `abierta_en` en el borde de la marcadora;
   - el límite exacto de 30 días;
   - el mismo `recordID` en dos páginas, y la misma reunión abierta dos veces con dos grabaciones;
   - una grabación no publicada que se publica después;
   - el proveedor que falla solo en algunas páginas, o que tarda;
   - más de 4 MiB, XML ilegible y el `body.cancel()` en cada llamada, no solo en `getRecordings`.
3. **La ruta 14:** la validación de la URL con mayúsculas, otro puerto, `user@host`, IPv6, nombres de dominio internacionales, `javascript:` y `data:`.
   - El `Cache-Control: no-store` también en los errores.
   - Ni la URL ni el `recordID` en ningún log, tampoco en los de validación.
   - El 404 para una grabación de sala, de otra clase o una lápida, sin preguntar al proveedor.
   - El alumno de una clase archivada.
4. **Las rutas 13 y 15:** cursores manipulados (sin posición, de otra clase, de una lápida, fuera del filtro), `limite` en sus bordes, `antiguedad` en el borde de 365 días y `HEAD`.
5. **La ruta 17:** `confirmar` en variantes (mayúsculas, vacío, repetido), un doble borrado, y una lápida que la corrida siguiente no vuelve a registrar.
6. **Autorización:** un alumno deudor sin restricción (pasa, sin `estadoPago` en el cuerpo), el maestro de otra clase y el administrador en una clase archivada.
7. **Las colas:** dos trabajos del sondeo a la vez (`singleton`) y una falla de la base que termina en `SONDEO_GRABACIONES_FALLIDO` tras los tres reintentos.

## Verificación de la corrección de T-44 — ENVIVO-01d (2026-11-30)
Veredicto: **APROBADO para la ronda 2.** Las cifras coinciden con las del resumen, el remedio cierra T-44 y la tabla de 13 hermanos coincide con el código.
- No había ningún `vitest` vivo; el `cat` del programador no es una suite.
- Docker, con la autorización del humano de hoy. Ninguna llamada al proveedor y ningún `.env*`.

### Comandos y cifras (`backend/`)
| Qué | Mi corrida | Resumen |
|---|---|---|
| `npm run lint` | exit 0, `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` | igual |
| `npm run build` | exit 0, `> tsc -p tsconfig.json` | igual |
| La selección de la línea 3463 del resumen (con `test/grabaciones-01d-r1.ataque.test.ts`) | exit 0, `Test Files  57 passed (57)` · `Tests  1089 passed (1089)` | igual (1084 del tester más 5 nuevos) |
| PA-07 sobre esa salida | `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, «Error no controlado» **0**, `"code":"P2028"` 0 | «Error no controlado»: 0, igual |
| SHA-256 de la prueba del tester | `9d11a043…851d`, sin cambio | igual |

El árbol tiene los mismos archivos que antes, más el del tester. La corrección toca solo los seis de "Se toca" que declara el resumen; `shared/` y el frontend no cambian en esta corrección.

### Lo que me pediste revisar
- **`core/` importa un esquema de `shared/`, y no rompe las capas.**
  - La regla 1 de `AGENTS.md` prohíbe en `core/` las librerías de infraestructura y `adapters/`. `@campus/shared` no es ninguna de las dos: ya lo importaban `core/` (`contarCaracteresVisibles`) y ATQ-VIVO-30, que lo admite por nombre y está en verde.
  - `adapters/live/bbb.ts` importa de `core/`, que es la dirección permitida.
  - Partir del esquema de salida es el remedio correcto: un solo criterio, y toda URL admitida pasa la validación de la respuesta, así que la ruta ya no puede dar 500 por un dato externo.
- **El criterio** (`urlDelReproductorValida`) aplica el esquema a la URL **tal cual se entrega**, después el analizador de WHATWG, sin credenciales, y `https` (`http` solo fuera de production). `urlDelReproductorAdmitida` le suma N-01. Tanto el adaptador (503) como la ruta (409) lo usan.
- **`fecha()`, compartida con `envivo:comprobar`, no cambia la conducta del script.** `fechaLegible` (`scripts/comprobar-bbb.ts:172`) ya escribía «(sin dato)» para `null` y para `Invalid Date`, y ahora le llega `null`.
- **Descartar en silencio una grabación publicada con un `recordID` o un `startTime` imposibles: no bloquea, pero debe quedar rastro (N-01, abajo).** Una grabación así se descartaría en cada corrida, para siempre, sin que nadie se entere, aunque siga en el proveedor. Con BigBlueButton real es improbable (sus `recordID` son un hash y una marca de tiempo, y `startTime` son milisegundos). Que una sin publicar no se registre todavía es lo normal y no necesita rastro: la toma una corrida posterior.
- **La tabla de hermanos coincide con el código:**
  - el filtro de `recordID` con el mismo `ID_SIN_SEPARADORES` de `exigirIds` (`bbb.ts:99` y `:471`);
  - `fecha()` que lee `Invalid Date` como sin fecha (`bbb.ts:177-181`), sin inicio ⇒ fuera y sin fin ⇒ duración nula;
  - las credenciales, rechazadas en el criterio;
  - `Cache-Control: no-store` antes de la búsqueda, así que también va en el 404;
  - los «no aplica» están razonados: el video firmado por nuestro almacén, `expiraEn` del servidor, las rutas 13 y 15 desde la base, y el enlace de entrada firmado en local con `BBB_URL`.

  Las seis mutaciones del programador vigilan cada pieza.

### No bloquea
- **N-01 · Rastro de las grabaciones descartadas por datos imposibles.** Que el sondeo cuente las publicadas que el adaptador descarta (por `recordID` o por `startTime`) y lo sume a su `info` o a un `warn`, solo con la cifra, sin ids. Hoy el adaptador no lo informa: haría falta que `grabacionesDeReuniones` devuelva la cifra o que el sondeo la calcule. Puede entrar en una corrección de esta subentrega, si la ronda 2 trae otra, o ir como fila de `ESTADO.md` §3 para el retiro de compatibilidad. Recomiendo lo primero solo si hay otra corrección; no justifica una ronda propia.

### Aristas para el tester (ronda 2)
1. **El criterio de la URL:**
   - variantes que el analizador de WHATWG normaliza y el esquema rechaza (o al revés): `https:/x`, `https:\x`, tabulador o salto de línea dentro de la URL, espacios al borde, mayúsculas en el esquema (`HTTPS://`), punto final en el host, puerto `:443` explícito;
   - IPv6 (`https://[::1]/`) contra la API servida en IPv6;
   - un host internacional (punycode) y un `#fragmento`.

   En todos los casos 409 o 503, `no-store` y nunca 500.
2. **Credenciales:** `https://@host`, `https://:@host` y `https://usuario@host` codificado.
3. **El `recordID` límite:** 256 caracteres, 257, con `:` y con `.`, y uno que pase el filtro pero el proveedor no devuelva al pedirlo de vuelta.
4. **Fechas:** `startTime` de 0, negativo y enorme (`8.64e15` y uno más), y `endTime` anterior a `startTime` (duración nula).
5. **El 404 con `no-store`:** para una lápida, otra clase, una sala y un `grabacionId` válido que no existe. La ruta 13 y los 400 de validación, ¿llevan el encabezado? (no lo pide el plan; solo verificar que nada cambió en la 13).

## Verificación de la corrección de T-45 — ENVIVO-01d (2026-11-30)
Veredicto: **APROBADO para la ronda 3.** Las cifras coinciden con las del resumen, el remedio cierra T-45 y la matriz cubre todas las columnas que un dato del proveedor puede tocar. Ninguna parte del remedio se traga un error de la base.
- No había ningún `vitest` vivo.
- Docker, con la autorización del humano de hoy. Ninguna llamada al proveedor y ningún `.env*`.
- No hice mutaciones.

### Comandos y cifras (`backend/`)
| Qué | Mi corrida | Resumen |
|---|---|---|
| `npm run lint` | exit 0, `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` | igual |
| `npm run build` | exit 0, `> tsc -p tsconfig.json` | igual |
| La selección literal de la sección (con las dos `*.ataque` de 01d) | exit 0, `Test Files  58 passed (58)` · `Tests  1117 passed (1117)` | igual (1109 del tester más 8 nuevos) |
| PA-07 sobre esa salida | `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, «Error no controlado» 0, `"code":"P2028"` 0 | «Error no controlado»: 0, igual |
| SHA-256 de r1 y r2 | `9d11a043…851d` y `50f749bc…db51`, sin cambio | igual |

**El árbol:**
- Hay 31 entradas en `backend/`, `shared/` y `frontend/`: las 30 de antes más r2.
- **"No se toca" está intacto** contra `9271877`: `core/envivo/proveedor.ts`, `entrada.ts` y `sesiones.ts`, `backend/prisma`, `config/`, `middleware/`, `infra/` y `scripts/`.

### Lo que me pediste revisar
1. **La matriz contra la migración de 01b y `schema.prisma`: está completa.**
   - **`grabaciones`:**
     - `id`, `clave_objeto` (con su único), `estado` y `titulo` los pone el servidor (`titulo` es el de nuestra sesión);
     - `creado_en` y `actualizado_en` van por omisión;
     - `tamano` no se escribe en 01d;
     - `sesion_id` sale de la segunda lectura (M-04), con su FK `SET NULL`.
   - **Los cuatro datos que vienen del proveedor tienen su regla:**
     - `record_id` (`NOT NULL`, único): forma, `\u0000` y longitud de 256, que cabe en el índice;
     - `grabada_en` (`NOT NULL`): fecha guardable, del año 0 al 9999;
     - `duracion_segundos` (`INTEGER`, admite nulo): el tope de 2 147 483 647 y nunca negativa;
     - `meetingID`, que no se escribe pero se consulta: forma y `\u0000`.
   - **El único de `record_id`:**
     - la misma grabación dos veces en una respuesta, incluso con dos reuniones, cuenta una vez (`grabacionesParaRegistrar`, la primera aparición);
     - una ya registrada, o una lápida, no se toca (`skipDuplicates`).
   - **`CHECK grabaciones_lista_con_tamano`:** `pendiente` siempre lo cumple.
   - **`grabaciones_de_clase`:**
     - `clase_id` sale de las clases tomadas (M-03 y M-04);
     - `grabada_en` es la de la grabación;
     - la llave `(clase_id, grabacion_id)` repetida se absorbe con `ON CONFLICT DO NOTHING`.
   - No queda ningún `CHECK`, único ni FK que un dato del proveedor pueda violar.
2. **El tipo del puerto (`inicio: Date | null`) vive en `core/envivo/fuentes-de-grabaciones.ts`, de "Se toca".** No toca `proveedor.ts` (`ProveedorDeAula`).
   - El script `envivo:comprobar` usa su propia lectura (`listarGrabaciones`), sin cambios: `scripts/` está igual a `9271877`, y `fechaLegible` ya aceptaba `null`.
   - Los dobles compilan con el tipo nuevo (`lint` y `build` en verde).
3. **El `warn` lleva solo `{ evento: "grabaciones_descartadas", descartadas }`**, sin ids ni URL (`workers/envivo.ts`).
   - **Si la misma grabación mala sigue ahí, sale un aviso cada 10 minutos durante 30 días** (unos 4 300 por página afectada). Es aceptable para el piloto: es un evento propio, distinto de `sondeo_de_grabaciones_fallido`, y sin datos sensibles.
   - Pero el ruido debe pesar en la alerta de DEPLOY (N-06), así que va como precisión de esa fila de `ESTADO.md` §3: «la alerta distingue `grabaciones_descartadas` de `sondeo_de_grabaciones_fallido` y no repite el aviso de una misma cifra por página en cada corrida».
4. **«Se vuelve nulo» solo pasa con la duración y con el fin, y no esconde nada que 01g2 necesite.**
   - El contrato de la ruta 13 ya admite `duracionSegundos: null` (`shared/src/envivo.ts`: `z.number().int().min(0).nullable()`), igual que cuando el proveedor no da fin.
   - **Para la enmienda de 01g2:** decir qué muestra la fila de una grabación sin duración (omitirla o un texto fijo, nunca «0 min»).
5. **Nada se traga un error de la base.**
   - El `try` del sondeo envuelve solo `grabacionesDeReuniones` y relanza todo lo que no sea `ENVIVO_NO_DISPONIBLE`.
   - La depuración es pura, en `core/`.
   - `registrarGrabaciones` queda fuera del `try`, sin `catch`.
   - La mutación del programador que agrega un `.catch` hace fallar dos casos.

**`FORMA_DE_ID_DEL_PROVEEDOR`** es una sola regla en `core/`. `bbb.ts` la importa (`ID_SIN_SEPARADORES = FORMA_DE_ID_DEL_PROVEEDOR`), así que lo que se pide al proveedor y lo que se registra siguen el mismo criterio.

### Aristas para el tester (ronda 3, la última)
1. **Fechas en el borde:**
   - el último milisegundo de 9999 y el primero de 10000;
   - 0 y -1;
   - un `startTime` con decimales, con espacios o en notación científica;
   - `endTime` igual a `startTime` (duración 0) y un milisegundo antes (nula).
2. **La duración:** exactamente 2 147 483 647 s y uno más; un fin no guardable con un inicio válido.
3. **Los ids:**
   - 256 y 257 caracteres;
   - letras parecidas en Unicode (`ａ`), un `\u0000` en el `meetingID`;
   - un `meetingID` de una sesión nuestra que no estaba en esa página (otra página o fuera de la ventana);
   - la misma grabación en dos páginas con dos reuniones.
4. **Una página toda mala seguida de una falla de la base en la siguiente:** el `warn` de descartadas y la propagación en la misma corrida, sin registros a medias.
5. **`registrarGrabaciones` llamado directo** con todo descartable: devuelve 0, sin abrir una transacción que bloquee clases.
6. **Las rutas 13 a 15** con una grabación sin duración y otra con `grabada_en` en 1970: el orden, la marcadora y la respuesta según su esquema.

## Revisión final — ENVIVO-01d (2026-11-30)
Veredicto: **APROBADO.** Nada bloquea el commit de 01d.

**Las corridas:**
- Hice todo una cosa a la vez, nunca dos suites juntas. Antes comprobé que no había ningún `vitest` vivo.
- Docker, con la autorización del humano de hoy («Sí: Docker, red de casa, nada más corre»).
- Ninguna llamada al proveedor. No leí ningún `.env*`; de `backend/.env.example` solo comprobé que no cambió.
- No hice mutaciones en esta revisión.

### 1. Cifras
| Qué | Salida | Última línea |
|---|---|---|
| `shared/`: `npm run build` | 0 | `> tsc -p tsconfig.json` |
| `backend/`: `npm run lint` | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` (antes, `All matched files use Prettier code style!`) |
| `backend/`: `npm run build` | 0 | `> tsc -p tsconfig.json` |
| `backend/`: `npm run test` (suite completa) | 0 | `Test Files  339 passed (339)` · `Tests  4282 passed (4282)` · `Duration  241.15s` |
| `frontend/`: `npm run lint` | 0 | `> tsc -b` |
| `frontend/`: `npm run build` | 0 | `✓ built in 869ms` |
| `frontend/`: `npm run test` (suite completa) | 0 | `Test Files  408 passed (408)` · `Tests  9650 passed (9650)` · `Duration  565.58s` |

**El backend frente a su última suite completa** (cierre de 01c2, 332 / 4139): **+7 archivos y +143 casos.**
- Los siete archivos nuevos dan 127 casos (`npx vitest list`):

| Archivo | Casos |
|---|---|
| `core/envivo/grabaciones.test` | 21 |
| `envivo-grabaciones.integracion` | 13 |
| `envivo-grabaciones-autorizacion.integracion` | 40 |
| `worker-envivo-grabaciones.integracion` | 8 |
| `grabaciones-01d-r1.ataque` | 21 |
| `grabaciones-01d-r2.ataque` | 20 |
| `grabaciones-01d-r3.ataque` | 4 |

- 14 más en `bbb.test.ts` (de 71 a 85) y 2 en `core/eventos/envivo.test.ts` (de 2 a 4).
- 127 + 14 + 2 = 143.

**El frontend** queda igual que al cierre de 01h2 (408 / 9650). C-36 suma un nombre a un inventario, no casos.

**PA-07 sobre la suite completa del backend:**
- **Conteo:** `40P01` 0 · `deadlock detected` 0 · `could not serialize` 0 · `too many clients` 0 · «Error no controlado» 10 · `"code":"P2028"` 5. Es el mismo reparto que al cierre de 01c2.
- **El control positivo:** los `P2028` de `servicio-ocupado` (cambiar contraseña en `usuarios.ts`, refrescar en `sesiones.ts` y comentar). Los otros dos son los permitidos de `cuentas-r3`: el inicio de sesión y restablecer.
- **Los 10 «Error no controlado» son el inventario conocido:**
  - el inicio de sesión ×6, por `intentos-r2.ataque` (`handlers/auth/index.ts`);
  - `archivos` ×2;
  - el muro ×1;
  - «boom» ×1, de `salud`.
- Ninguno viene de las grabaciones. **PA-07 limpia.**

### 2. Verificación final
- **"No se toca" está intacto** (`git diff --quiet 9271877`):
  - en `backend/`: `prisma`, `src/config`, `src/middleware`, `.env.example`, `src/scripts` y `src/workers/index.ts`;
  - de `core/envivo/`: `proveedor.ts`, `entrada.ts` y `sesiones.ts`;
  - de `handlers/envivo/`: `sesiones.ts` y `salas.ts`;
  - de `adapters/db/`: `sesiones-en-vivo.ts`, `salas.ts` y `proximas.ts`;
  - `infra`, `.claude`, `AGENTS.md`, `CLAUDE.md`, `docs/DESIGN.md`, `docs/PRD.md`, `docs/ARCHITECTURE.md` y `docs/ARCHITECTURE-ESSENTIALS.md`.

  En `frontend/` solo cambia C-36.
- **"Se toca" (30):** 25 archivos del programador más las 4 C-n. `workers/index.ts` no hizo falta, como acepté en la verificación del resumen. `git status` muestra 32 entradas en los paquetes: esas 29 más r1, r2 y r3 del tester. Nada fuera de la lista.
- **`*.ataque`: son 341,** las 338 de git más r1, r2 y r3. Los SHA-256 coinciden:
  - r1 `9d11a043…851d`, r2 `50f749bc…db51` y r3 `a881806a…71fb`;
  - C-33 `b3066d7e…de7a`, C-34 con C-34b `e59f706b…fc0f`, C-35 `91a5f563…77cf` y C-36 `864cf1c6…e0f8`.

  Las únicas líneas de caso que cambian frente a `9271877` son los tres títulos de C-33, C-34b y C-35. No hay `.skip`, `.only` ni `.todo`.
- **El diff del plan** (`667174de…25e7` → `b9654cef…bc8a`, 2805 líneas, **4 hunks**):
  - la tabla de puntos y el número 26 de "Se toca" nombran C-34b;
  - el texto de C-34b, con su ancla y el título nuevo;
  - la fila de la alerta de DEPLOY (N-06) se precisa;
  - las dos notas nuevas, para 01g2 (duración nula) y para 01e (la carrera del vínculo).

  No se borra nada fuera de lo corregido. Detalle de redacción en el punto 4.
- **C-34b se aplicó tal cual.** El título nuevo del plan aparece una vez en `lecturas-fx-r1.ataque.test.ts:758` y el ancla vieja ya no está. La lista del caso suma 35, que es lo que dice el título.

### 3. Definición de terminado de 01d
- **El requisito (§E-01d, RF-41 y las decisiones del humano del 2026-11-25 y del 2026-11-30):**
  - el sondeo cada 10 minutos como mecanismo principal;
  - el registro provisional con referencias a la clase y a sus vinculadas;
  - el contrato de reproducción, que la API decide (`reproductor` o `video`);
  - los puertos `ProveedorDeGrabaciones` y `FuenteDelVideo` (este «no disponible», DH-27 a);
  - las rutas 13, 14, 15 y 17, con la lápida sin tocar el proveedor (DH-28 a);
  - D-01 y el texto de la ruta 17, aprobados por el humano.
  - Nada fuera del plan. N-05 se adelantó y es inocuo.
- **Capas y middleware:**
  - `core/` sin infraestructura (ATQ-VIVO-30);
  - las rutas por `protegido()` y `claseDe`, con su autorización (VIVO-1D20 a 1D29);
  - ningún estado de pago en las respuestas.
- **Consultas sanas:**
  - todas por índice, las listas paginadas con marcadora y sin N+1;
  - el SQL etiquetado y parametrizado;
  - la excepción conocida, `encolarCopiasDePendientes`, no corre en 01d y tiene su fila.
- **Lo lento va por cola:** el sondeo es un trabajo programado, y la copia se encola en la misma transacción. La excepción de M-02 está escrita y probada.
- **Los archivos no pasan por Node:** en 01d no se copia nada, y la reproducción entrega una URL.
- **Secretos y proveedor:** sin dominios ni datos de la cuenta en el código ni en las pruebas; ninguna prueba llama al proveedor; nada del reproductor va a los logs.
- **Sin migración, sin cambios en `infra/` ni en `config/`.** `backend/.env.example` no cambia.
- **`lint`, `build` y `test`:** en verde en los dos paquetes y en `shared/`. PA-07 limpia.
- **Documentos:** ver el punto 5 (e).

### 4. Arbitraje de lo pendiente
| Pendiente | Arbitraje y destino |
|---|---|
| La fila de la alerta de DEPLOY (§E-01d.8) dice que las grabaciones descartadas son «una reunión que no es nuestra, una sesión ya borrada». En el código, `grabaciones_descartadas` cuenta los datos imposibles del proveedor y las reuniones que no se pidieron; una sesión borrada (M-04) se **registra** sin sesión, no se descarta | Detalle de redacción. La fila nueva del punto 5 (a) lo dice bien |
| La carrera del vínculo para 01e | Fila del punto 5 (a), para la enmienda de 01e |
| La duración nula en 01g2 | Fila del punto 5 (a), para la enmienda de 01g2 |
| `COPIAR_GRABACION` sin consumidor ni cola de fallidos, y `encolarCopiasDePendientes` sin índice por estado | Filas del punto 5 (a), para la subentrega del adaptador del MP4 |
| La «Sin abrir una transacción» de ATQ-1D-13, que el tester no vigiló con una mutación | El código devuelve antes de `enTransaccion` (`adapters/db/grabaciones.ts:148`). No pide fila: el resultado está probado y la transacción vacía no bloquearía nada, porque `tomarClasesParaRegistrar` no corre sin clases |

### 5. Para el cierre: textos listos para copiar

#### (a) `docs/ESTADO.md` §3
**Destinos que cambian** (solo la celda de "Destino" de cada fila, que se identifica por su inicio; un texto por línea):
- Fila «| ENVIVO-01a: en `docs/trabajo/ENVIVO-01-clases-en-vivo/`, las notas para el plan de 01b»:
> **01b, hecho (Enmienda 3 y ENVIVO-01b, 2026-11-22):** D-3, O-01, O-10 y O-13. **01d, hecho (2026-11-30):** D-1, D-2, O-06 (tope de 4 MiB y `body.cancel()` en cada llamada) y O-14 (`createTime` mayor que 0); O-17 y O-19, cerradas sin cambio (§E-01d.6)
- Fila «| ENVIVO-01c: notas para la enmienda de arranque de 01d»:
> **01d, hecho (2026-11-30):** el orden de bloqueo (M-03: `FOR SHARE` de las clases en orden de `id` antes de registrar; M-04: la segunda lectura de las sesiones); `origen` (`clase`, `sala`, `sin-sesion`) en lugar de `deSala`; el sondeo con las salas; la marcadora propia de la ruta 15; VIVO-1C34 y VIVO-1B06 en las vigiladas. ATQ-VIVO-C01 (M-02 de 01c) pasa al retiro de compatibilidad e higiene antes de DEPLOY
- Fila «| ENVIVO-01g1 (observación del tester): `proximaClaseEnVivoSchema`»:
> Reasignada en la enmienda de 01d (§E-01d.8): la enmienda de arranque de 01g2, si la admite (toca `features/clases`), o el retiro de compatibilidad e higiene antes de DEPLOY
- Fila «| ENVIVO-01h (DH-22 a, decisión del humano)»:
> Sin destino mientras el humano no lo pida (no entró en 01d; §E-01d.8)
- Fila «| ENVIVO-01 (segunda respuesta del proveedor, 2026-11-25)»:
> **01d, hecho en lo que le toca (2026-11-30):** el aviso del MP4 solo dispara el sondeo (mejora futura) y la reproducción va por `recordID`. `BBB_MP4_TOKEN` (con su rotación en `backend/.env.example`), la limpieza en el proveedor tras la copia verificada (DH-31: 30 días) y la PARADA si su API no da el enlace por id van con la subentrega del adaptador del MP4
- Fila «| ENVIVO-01 (indicación del humano del 2026-11-26, para la enmienda de arranque de 01d, no antes)»:
> **01d, hecho en el servidor (2026-11-30):** el contrato de reproducción (`tipo: "reproductor"` con la URL del proveedor, `no-store`, N-01 y R-25); §11.2 B descartada. El `iframe` con «Abrir en otra pestaña» y el aviso siempre a la vista los pinta 01g2 (§E-01d.4)
- Fila «| ENVIVO-01 (B8 de la comprobación humana del 2026-11-26)»:
> 01d2 (DH-29 a, decisión del humano del 2026-11-30), con la migración de PARADA-1, que se le muestra completa al llegar y confirma por escrito; el aviso de fin (`meta_endCallbackUrl`), en DEPLOY
- Fila «| ENVIVO-01 (B9 de la comprobación humana del 2026-11-26; DH-24 a)»:
> 01d2 (DH-32 a, decisión del humano del 2026-11-30, que reemplaza a DH-24 a)
- Fila «| ENVIVO-01d (decisión del humano, 2026-11-30): las grabaciones con el reproductor provisional desde 01d»:
> **01d, hecho en el servidor (2026-11-30):** el sondeo, el registro provisional con sus referencias, el contrato de reproducción que cambiará a nuestra copia sin tocar la interfaz, R-25 y nada se borra del proveedor sin copia verificada (DH-28 a). Se ve en 01g2
- Fila «| ENVIVO-01d (respuestas del proveedor del 2026-11-26»:
> **01d, hecho (2026-11-30):** (a) el sondeo por reunión y la reproducción por `recordID`; (b) el aviso solo dispara; (e) §11.2 B descartada. (f) el cupo por grupo pasa a 01d2 (DH-30 a). (c) y (d), con la subentrega del adaptador del MP4 (la copia de las anteriores ya la encola el sondeo cuando la fuente esté disponible)
- Fila «| ENVIVO (para confirmar con el humano): `logoutURL`»:
> Decidido el 2026-11-30: 01d2 (DH-32 a)

**Filas nuevas** (al final de la tabla, una por línea):
> | ENVIVO-01d (N-06): si el proveedor responde 503 al sondeo de grabaciones durante horas o días, hoy solo se entera quien lea los logs (un `warn` `sondeo_de_grabaciones_fallido` por página fallida). Además, una grabación con datos imposibles repite cada 10 minutos el `warn` `grabaciones_descartadas` (solo la cifra) mientras siga en la ventana de 30 días. Agregar una alerta (por ejemplo, tras N corridas seguidas fallidas) que distinga los dos eventos y no repita el mismo aviso en cada corrida | DEPLOY | `docs/trabajo/ENVIVO-01-clases-en-vivo/plan.md`, §E-01d.1 y §E-01d.8; `revision.md`, "Revisión final — ENVIVO-01d" |
> | ENVIVO-01d (N-01): si DEPLOY agrega una CSP al frontend, su `frame-src` incluye el origen del reproductor del proveedor, tomado de la configuración; con ese mismo origen, la ruta 14 rechaza también una URL del reproductor con el origen de la página (`URL_PUBLICA_FRONTEND`). Hoy solo rechaza el host de la API | DEPLOY | `plan.md`, §E-01d.2 y §E-01d.4 |
> | ENVIVO-01d (DH-27 a): la copia del MP4. `COPIAR_GRABACION` ya existe, sin consumidor ni cola de fallidos (`COPIAR_GRABACION_FALLIDO`). El id de su trabajo ya es el de la grabación (N-05), así que el sondeo no la encola dos veces. Falta: subir en flujo, verificar tamaño y tipo, marcar `lista` y borrarla del proveedor 30 días después de verificarla (DH-31); `BBB_MP4_TOKEN` en `config/env.ts` y en `backend/.env.example` con su rotación; y las rutas 16 (uso) y 18 (reintentar) | La subentrega del adaptador del MP4 | `plan.md`, §E-01d.1, §E-01d.5 y §E-01d.8; `aprobacion.md`, decisiones del 2026-11-30 |
> | ENVIVO-01d (decisión 6 del programador): `encolarCopiasDePendientes` recorre las grabaciones por la llave primaria y filtra `estado = 'pendiente'` sin índice. Nunca corre mientras la fuente del MP4 no esté disponible. Decidir un índice parcial `WHERE estado = 'pendiente'` (migración nueva, PARADA con su SQL) o declarar su cota | La subentrega del adaptador del MP4 | `revision.md`, "Verificación del resumen — ENVIVO-01d" |
> | ENVIVO-01d (para la enmienda de 01g2): una fila con `duracionSegundos: null` (el proveedor no dio fin, o la duración no cabe) omite la duración o pone un texto fijo aprobado, nunca «0 min» | La enmienda de arranque de 01g2 | `plan.md`, §E-01d.8 |
> | ENVIVO-01d (para la enmienda de 01e): un vínculo creado entre la primera lectura de `registrarGrabaciones` y su `FOR SHARE` deja a la vinculada sin la referencia de esa grabación (no queda bloqueada, y `copiarReferenciasDeOrigen` ya corrió). Fijarlo con un caso propio: tomar también las vinculadas que aparezcan en la segunda lectura, en orden de `id`, o repetir la lectura | La enmienda de arranque de 01e | `plan.md`, §E-01d.8; `revision.md`, "Verificación del resumen — ENVIVO-01d" |
> | ENVIVO-01d2 (decisiones del humano del 2026-11-30): subentrega corta después de 01i y antes de la Enmienda 10, con DH-29 (la clase terminada sale de «Próximas» al cerrar el aula, con `getMeetings` en el sondeo), DH-30 (el cupo de cada aula es el tamaño del grupo + 3, con `ENVIVO_CUPO_POR_SALA` como tope) y DH-32 (`logoutURL` a la raíz de la plataforma). DH-29 pide la migración de PARADA-1 (`sesiones_en_vivo.cerrada_en`, su `CHECK` y un índice parcial; solo agrega), que no está aprobada: se le muestra completa al humano al llegar | La enmienda de arranque de 01d2 | `plan.md`, §E-01d.5 y §E-01d.8; `aprobacion.md`, "Aprobación de la enmienda de arranque de 01d por el humano" |
> | ENVIVO-01d: documentos que se actualizan al cierre del tramo de grabaciones (01i): ESSENTIALS, "Archivos" (la credencial de la copia, si hace falta) y "Abierto" de "Clases en vivo" (cerrar lo ya decidido); la frase de "Tablas" «El código de la aplicación no las usa hasta las subentregas de grabaciones»; ARCHITECTURE §11, la fila del bucket (`grabaciones/{grabacionId}.mp4`); PRD §6, las vistas de grabaciones y de clases vinculadas | El cierre de 01i | `plan.md`, §E1.10; `revision.md`, "Revisión final — ENVIVO-01d", 5 (e) |

#### (b) Mensaje de commit propuesto
```
feat(envivo): ENVIVO-01d, grabaciones: sondeo, registro y reproducción provisional

El worker pregunta a BigBlueButton cada 10 minutos por las grabaciones de las sesiones abiertas en
los últimos 30 días (SONDEO_GRABACIONES, páginas de 20, una llamada por página) y registra cada una
en estado pendiente, con sus referencias a la clase y a sus vinculadas, tomando primero las clases
FOR SHARE (sin ciclo con el borrado definitivo). Lo que el proveedor da y no cabe en la base se
descarta o se normaliza antes de escribir. Rutas 13 (lista de la clase), 14 (cómo reproducirla:
reproductor del proveedor o nuestra copia), 15 (lista del admin) y 17 (lápida, sin tocar el
proveedor). Puertos ProveedorDeGrabaciones y FuenteDelVideo («no disponible», DH-27 a). O-06 y O-14
en el adaptador. Sin migración. C-33 a C-36 y C-34b; listas cerradas de la matriz y E6. Tester: r1
ROTO (T-44), r2 ROTO (T-45), r3 RESISTE.
```

#### (c) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01d, cerrada (manager: APROBADO).**
> 1. El servidor ya registra las grabaciones: cada 10 minutos le pregunta al proveedor por las de las clases y salas de los últimos 30 días.
> 2. Cada grabación queda en su clase (y en sus clases vinculadas, cuando existan). Al pedirla, el servidor dice cómo verla: hoy, con el reproductor del proveedor; cuando llegue el MP4, con nuestra copia, sin cambiar la pantalla.
> 3. El administrador ya puede listarlas y borrarlas por la API. Borrar la quita de la plataforma y la deja en el proveedor, como decidiste.
> 4. Todavía no hay nada que ver: el reproductor aparece en Recursos con la siguiente subentrega, 01g2.
> 5. El tester hizo tres rondas y encontró dos casos, los dos corregidos:
>    - un enlace del proveedor con una forma rara daba un error del servidor;
>    - una grabación con una duración imposible trababa el registro de las demás.
> 6. Pruebas completas en verde: el servidor (339 archivos y 4282 casos) y la pantalla (408 archivos y 9650 casos), sin interbloqueos ni errores no controlados nuevos.
> 7. No hubo migración ni cambios de configuración. Lo pendiente quedó anotado con su destino: 01g2, 01e, 01d2, el adaptador del MP4 y DEPLOY.
> 8. Sigue la enmienda de arranque de 01g2, en la que verás el reproductor.

#### (d) La medición de la subentrega (para `docs/ESTADO.md` §6)
| Concepto | Valor |
|---|---|
| Rondas del tester | r0 (C-33, C-35 y C-36), r0 bis (C-34), r1 **ROTO** (T-44 media), r2 **ROTO** (T-45 media), r3 **RESISTE**, y C-34b de texto fijo antes del cierre. Son 3 rondas de ataque |
| Rondas extra por hermanos o estados vecinos | **1: la r2.** T-45 era un estado vecino del mecanismo de T-44: un dato del proveedor que no cabe en lo que la plataforma valida o escribe. La tabla de hermanos de T-44 revisó `startTime` y `endTime` imposibles, pero no la duración derivada contra el `INTEGER` de la columna. La r3 no encontró nada |
| Resúmenes devueltos | 0 de 3: la implementación, T-44 y T-45 |
| PARADAS | 0 |
| Decisiones llevadas al humano | la enmienda de arranque de 01d, con D-01, DH-27 (a), DH-28 (a), DH-29 (a), DH-30 (a), DH-31 («30 días», no la recomendada) y DH-32 (a), y con la PARADA-1 sin aprobar hasta 01d2; el texto de la ruta 17; C-34b; Docker y red del día |
| Enmiendas del plan | la enmienda de arranque de 01d, con tres correcciones (M-01 a M-03, M-04, y C-34b con las dos notas de §E-01d.8) |
| Interrupciones | el límite de uso cortó al programador a media corrección de T-45. Reanudó sin ninguna mutación en curso (lo registró en el resumen y el orquestador en `aprobacion.md`) |
| Desviaciones de proceso | **Del programador:** dejó colgado en segundo plano un `cat > /tmp/x` suyo (no era una suite); lo cerró a pedido del orquestador, sin efecto en ninguna corrida. **Del plan:** el lugar de la entrada de C-34 («después de `exportacion`») era aproximado; el tester la puso en su lugar alfabético, que es el que exige el caso |
| Incidentes | ninguno |
| Nota | El `programador` de backend era un agente nuevo (`opus`, esfuerzo `medium`): 0 resúmenes devueltos y una ronda extra por estados vecinos (T-45) |

#### (e) Documentos al cierre de 01d
**Propongo actualizar ahora un solo documento, `docs/ARCHITECTURE-ESSENTIALS.md`, en dos puntos.** Hoy contradice lo que 01d implementó, y es el documento que todo agente lee al empezar. Las enmiendas de 01g2 y de 01e lo leerán antes de 01i.
- **Su viñeta «Grabaciones» de "Clases en vivo".** Dice que el aviso de grabación lista «se conecta en DEPLOY» y que el sondeo es solo un respaldo, y no menciona el reproductor provisional ni R-25.
- **La lista de "Eventos".** No tiene las colas nuevas.

El resto (ESSENTIALS "Archivos", "Abierto" y "Tablas"; ARCHITECTURE §11; PRD §6) va al cierre del tramo de grabaciones (01i), como manda §E1.10 y dice la fila nueva de 5 (a). `CLAUDE.md`, `AGENTS.md`, `ARCHITECTURE.md` y PRD **no** cambian en 01d: 01d no agrega ubicaciones del frontend, comandos ni vistas.

ESSENTIALS está en "No se toca" de la subentrega: lo aplica el orquestador con la autorización del humano, como en 01h.
1. En "Clases en vivo", la viñeta que empieza con «- Grabaciones (decisiones del humano y del dueño, 2026-11-11):» se reemplaza completa por:
> - Grabaciones (decisiones del humano y del dueño, 2026-11-11, 2026-11-25 y 2026-11-30): el worker pregunta al proveedor cada 10 minutos (`SONDEO_GRABACIONES`, `getRecordings` por reunión, de las sesiones abiertas en los últimos 30 días) y registra cada grabación en su clase y en sus clases vinculadas, por referencia (ENVIVO-01d). Mientras no hay copia, la ruta de reproducción entrega el enlace del reproductor del proveedor, que la interfaz incrusta con «Abrir en otra pestaña» (riesgo aceptado R-25: el enlace no lleva firma y se puede compartir); cuando el proveedor entregue el MP4 por su API, el worker lo copiará a nuestro almacenamiento (`grabaciones/`, `COPIAR_GRABACION`) y la misma ruta entregará nuestra copia, sin cambiar la interfaz. Nada se borra del proveedor sin copia verificada (se conserva 30 días después); en la plataforma solo el admin borra, y deja una lápida. El aviso de grabación lista queda como mejora futura: nada depende de él.
2. En "Asíncrono y notificaciones", en la viñeta «- Eventos:», el texto «`GRABACION_LISTA` · `LIMPIEZA_DIARIA`» pasa a:
> `GRABACION_LISTA` (mejora futura) · `SONDEO_GRABACIONES` (cada 10 minutos; ENVIVO-01d) · `COPIAR_GRABACION` (con el adaptador del MP4) · `LIMPIEZA_DIARIA`

Si el humano prefiere no tocar ESSENTIALS hasta 01i, estos dos textos se suman a la fila de documentos de 5 (a), y la enmienda de 01g2 debe leer §E-01d antes que ESSENTIALS.

### Lo que no pude verificar
- **La conducta real del proveedor con `getRecordings` por reunión y el reproductor `presentation`:** no se le llama; todo se probó con dobles. Queda para la primera comprobación humana de 01g2.
- **`origin/main`:** no hice `git fetch`. La rama sale de `9271877`.

## Revisión de la enmienda de arranque de 01g2 — ENVIVO-01 (2026-11-30)
Veredicto: **APROBADO PARA EL HUMANO.** Nada bloquea. Abajo van tres precisiones que no bloquean y el texto llano.
- Solo leí, sin suites. Las búsquedas fueron con la exclusión de §E1.4. No leí ningún `.env*`.
- Desde `2d0cb34` no cambió nada en `frontend/`, `backend/`, `shared/` ni `docs/DESIGN.md`.

**El cotejo:**
- La copia previa coincide: `b9654cef…bc8a`, 2805 líneas.
- **El plan nuevo tiene 3067 líneas**, SHA-256 `2a6ba36c1da5e793adc9d309596d4a437fff5037817f55e69382be970558cdd9`, y **7 hunks**. Coincide con lo que anotaste en `aprobacion.md`. Los hunks son:
  - la línea 2 (el estado);
  - §E-01g2 entera (líneas 14 a 275);
  - cinco marcas de una línea que remiten a §E-01g2: en §D-5 (el bloque), en la nota de los cortes, en «El reproductor (01g, DH-09 a)», en la fila «Bloque Grabaciones (01g)» de la matriz y en la frase 4 de recuperación.
- Cada línea cambiada conserva su texto original con la marca delante. No se borra nada.
- La sección nueva no trae dominios ni datos de la cuenta.

### Los siete puntos del encargo
1. **Las decisiones del humano del 2026-11-30 están recogidas sin desviarse.**
   - El reproductor del proveedor va incrustado, con «Abrir en otra pestaña» siempre a la vista (GR-12 y GR-13).
   - El límite («puede verse en blanco») está dicho en el texto llano, en el punto 2 de la comprobación y en R-26.
   - R-25 se mantiene: la URL va en el DOM por diseño, nunca en un aviso, un `title`, un `aria-*`, el almacenamiento ni la caché.
   - El MP4 llega sin tocar la interfaz: la fila pinta según `tipo`, y DH-33 (a) deja la rama `video` construida.
   - Los atributos del `iframe` son los de §E-01d.4, en `ATRIBUTOS_DEL_REPRODUCTOR` (VIVO-1G2-04 y 1G2-18).
2. **La lista cerrada por grep es correcta. La contrasté con mi propio grep:**
   - **Las que afirman `inesperadas` vacío y montan Recursos** son exactamente tres: `recursos-03d.test.tsx` (lista cerrada, línea 494, la única aserción), `formularios-ch3-r1.ataque` (C-37) y `formularios-ch3-r2.ataque` (C-38).
     - En `r1` hay tres aserciones (489, 568 y 740), no solo la 489 que cita el plan; las tres usan `respuestaNormal`, así que C-37 las cubre.
   - **Las 34 que montan Recursos** responden por omisión 500 «no esperada» a la ruta nueva. El bloque pinta GR-04 como nota, sin `role="alert"` ni aviso, así que ninguna cuenta de alertas ni de avisos cambia.
     - Ninguna afirma que en el documento no aparezca «No pudimos…».
     - Las que cuentan encabezados lo hacen por nivel dentro de su bloque (`recursos-03d:476-484`) o cuentan `h4` (`recursos-03d-r1:1023` y `:1041`); las filas nuevas son `h3` en su propia `section`.
   - **`_blank`:**
     - las listas de `entregas-01d-r1:896-921` (C-39) y de `estatico-01f` (f) solo miran sus archivos;
     - `tareas-01d-r1:504`, `refactor-01c-r1:411` y las estáticas de `calificaciones` y `tareas` también;
     - el nuevo vive en `features/clases`.
   - **`enEspera=`:** V-06 pasa de 110 a 112 con C-40, ronda 0 bis.
   - **VIVO-1F27 (e) no estorba.** En todo `src/` solo prohíbe la URL en un aviso, un `title` o un `aria-*`; «url en el DOM» solo mira `DE_01F` (`features/envivo` y `components/en-vivo`). El reproductor en `features/clases`, con `src` y `href`, lo cumple.
   - **VIVO-1F27 (b) no se debilita.** Vaciar el cuerpo de una interfaz de primer nivel, conservando las líneas, solo quita tipos, que nunca son JSX. El caso de control (un `<p>Texto suelto</p>` junto a la interfaz) debe seguir viendo el texto, y se comprueba quitando `sinInterfaces`.
   - **Las anclas de C-37 a C-40 existen tal cual:**
     - el bloque de tres líneas de `respuestaNormal` aparece una vez en cada archivo (`r1:96-98` y `r2:118-120`, con dos espacios de sangría, que es la del bloque de código del plan);
     - el título de C-39 aparece una vez, y su lista ordenada admite la entrada nueva entre `components/en-vivo/lib.ts` y `features/tareas/…`;
     - V-06 dice «110 enEspera» en el título y `toHaveLength(110)`, y las entradas de ENVIVO-01h terminan en la línea 438;
     - la rama de `recursos-03d` va después de `${API}/recursos` (líneas 251-264).
   - **Tres anclas de `DESIGN.md`** aparecen una sola vez: la viñeta de 01h, «vuelve a pulsar «Iniciar».» y «El bloque de grabaciones queda para ENVIVO.».
3. **Los seis inventarios, la matriz, el foco, las frases y las reglas de `CLAUDE.md` están completos:**
   - la matriz cubre cada disparador por cada clase de error, con las columnas «en vuelo a la vez» y «vista desmontada»;
   - dos grabaciones abiertas son independientes (DH-38 a, VIVO-1G2-06);
   - el foco va a la vecina o al `h2`, nunca a `<body>`, también desde el `iframe` (por el `blur` de `window`);
   - las frases GR-04, GR-05, GR-14 y GR-15 tienen sus caminos, y GR-12 su único camino;
   - la guarda con ref más la caché por ruta están en un manejador con nombre;
   - `enEspera={isFetching}` y `fetchNextPage({ cancelRefetch: false })`;
   - `key` de la fila por `${claseId}:${id}` con la vista de Recursos conservada (CH6-A30 no cambia);
   - los errores pasan por `lib/errores-de-api.ts` y recorren `ENTRADAS_FUERA_DE_CONTRATO`;
   - quien recibe un código que redirige no avisa.
4. **La URL de un solo uso:**
   - La ruta 14 es una mutación con `gcTime: 0`, y `reset()` en el `finally` quita al observador. Con eso, TanStack Query saca la mutación de su caché en el tic siguiente.
   - No se usa `sacarDeLaCacheAlAsentar`, con una razón correcta: quitaría la mutación en vuelo de otra fila y su guarda.
   - VIVO-1G2-05 lo afirma sobre las dos cachés y el almacenamiento. Debe esperar el tic con `waitFor`, no afirmarlo en el mismo instante.
   - Con `expiraEn` vencido en la rama `video`, el `<video>` falla en su siguiente petición de rango y la fila renueva desde el mismo segundo (DH-09 a). Sin reloj, y con el doble fallo que cierra el reproductor.
5. **La seguridad del `iframe` está bien.**
   - `sandbox="allow-scripts allow-same-origin"` con un origen ajeno, que 01d garantiza: rechaza el host de la API y exige `https` en production.
   - Sin `allow-popups`, `allow-downloads`, `allow-forms` ni `allow-top-navigation`.
   - `referrerPolicy="no-referrer"`, `allow="fullscreen"`, `loading="lazy"` y un `title` con el nombre de la grabación.
   - El enlace lleva `target="_blank"` y `rel="noopener noreferrer"` en el mismo elemento (C-39 lo fija).
6. **La comprobación humana se puede hacer.**
   - La espera de hasta 20 minutos (la publicación del proveedor más una corrida del sondeo) va fuera de los 10 minutos, y son 7 puntos.
   - Tiene instrucciones si la grabación no llega: anotarla como «no verificada» con la hora y revisar el log del worker sin datos de la cuenta.
   - Queda «no verificada»: la rama `video` (no hay datos hasta el adaptador; va en su fila, R-28), y los errores, el foco, la paginación y la URL que no se guarda, cubiertos por pruebas.
7. **DH-33 a DH-38 están completas y razonadas.**
   - **Los textos GR-01 a GR-18 siguen §9 de `DESIGN.md`:** tuteo, verbo y objeto en los botones, el error dice qué pasó y qué hacer, mayúscula inicial y horas en 24 h. GR-07 usa `textoDeFechaDeLaSesion`, que ya da «miércoles 2 de diciembre de 2026, 18:00». GR-08 nunca dice «0 minutos».

### Problemas que no bloquean
- **N-01 · El ajuste del `iframe` tras la comprobación no es un cambio visual.** §E-01g2.7 dice que, si el punto 2 falla y el 3 pasa, cambiar un atributo «va por el carril trivial». Pero `sandbox` y `referrerpolicy` son controles de seguridad. Que vaya con la decisión del humano, como ya dice el plan, **y con la verificación del manager del cambio y de su prueba**, no como ajuste trivial sin revisión.
- **N-02 · La escucha de `blur` en `window`** para el foco dentro del `iframe` debe quitarse al desmontar el bloque y no actuar sobre un bloque de otra clase. Va como arista para el tester; el plan ya lo cubre en VIVO-1G2-12.
- **N-03 · Precisión de C-37:** `formularios-ch3-r1` afirma `inesperadas` vacío en las líneas 489, 568 y 740. C-37 cubre las tres porque las tres usan el mismo doble; vale decirlo en el motivo.

### Para el humano (texto llano)
> **ENVIVO-01g2: «Grabaciones» en Recursos de cada clase.** Aquí ves por primera vez una grabación dentro de la plataforma.
> - **Qué verás:** al final de Recursos, «Grabaciones», con las clases en vivo grabadas de la más reciente a la más antigua, cada una con su fecha y su duración.
>   - «Ver grabación» abre el reproductor del proveedor dentro de la página y, siempre debajo, «Si el reproductor no carga, ábrelo en otra pestaña.» con el enlace «Abrir en otra pestaña».
>   - **El límite que ya conoces:** si el proveedor bloquea su reproductor, el recuadro puede verse en blanco; el aviso y el enlace siempre están ahí.
>   - El enlace no lleva firma y se puede compartir (R-25, ya aceptado).
>   - Cuando llegue el MP4, la misma fila mostrará nuestro video sin cambiar la pantalla.
>   - La página «Clases en vivo» dirá dónde están las grabaciones, con un enlace a Recursos.
> - **Textos para aprobar en bloque** (GR-01 a GR-18, en el plan, §E-01g2.5). Entre ellos: «Grabaciones», «Aún no hay grabaciones de esta clase.», «Ver grabación» y «Ocultar grabación», «Abrir en otra pestaña», «No pudimos cargar las grabaciones. Revisa tu conexión e inténtalo de nuevo.», «No pudimos abrir la grabación. Inténtalo de nuevo.» y «Las grabaciones de esta clase están en Recursos.».
> - **Decisiones:**
>   - **DH-33. Nuestro video (cuando haya copia), ¿se construye ya?** **(a) Recomendada: sí, completo,** para que la pantalla no cambie cuando llegue el MP4 (hoy no se puede ver). (b) Solo el lugar.
>   - **DH-34. «Descargar».** **(a) Recomendada: llega con el adaptador del MP4,** porque hoy no hay archivo propio que descargar. (b) Ahora, tocando el servidor.
>   - **DH-35. ¿Marcar «Provisional» en cada fila?** **(a) Recomendada: no;** todas lo serían y no ayuda a la persona. (b) Sí, con una insignia.
>   - **DH-36. Una grabación sin duración conocida.** **(a) Recomendada: se omite la duración,** nunca «0 minutos». (b) «Duración no disponible».
>   - **DH-37. Un ajuste técnico de la lista «Próximas» que no se ve.** **(a) Recomendada: no ahora,** al final, en la limpieza antes de publicar. (b) Ahora, con unos 5 archivos más.
>   - **DH-38. ¿Varias grabaciones abiertas a la vez?** **(a) Recomendada: sí,** cada una la suya. (b) Una a la vez.
> - **Tu revisión en el navegador:** 7 puntos en 10 minutos, después de grabar una clase de prueba y esperar hasta 20 minutos a que el proveedor la publique y la plataforma la registre. Si el reproductor no se ve pero el enlace sí funciona, se anota y el arquitecto te propone el ajuste.

## Verificación de la corrección por la PARADA — ENVIVO-01g2 (2026-11-30)
Veredicto: **APROBADO PARA EL HUMANO.** La corrección cierra la PARADA sin debilitar CH3-B01. Mi propio repaso coincide con el del arquitecto: no entra ninguna otra prueba. (i) no esconde un defecto nuevo, y (ii) no rompe la matriz.
- Corrí una sola suite, la selección que indicaste, sin otro `vitest` vivo. Sin backend ni navegador.

**El cotejo:**
- La copia previa coincide: `2a6ba36c…cdd9`, 3067 líneas.
- El plan nuevo coincide: 3093 líneas, SHA-256 `730f5dd3a601ab502d7e30fee9c9d364f36ba4fb528402fef8d482d79fc3072e`.
- Hay **12 hunks**: 11 dentro de §E-01g2 (líneas 27 a 299) y la marca de los cortes (2868, de «22» a «23»).
- Las 10 líneas que salen son reemplazos con el texto corregido; no se pierde contenido. La sección no trae dominios ni datos de la cuenta.

**La selección con el código del programador sin commit** (`npx vitest run src/features/clases src/features/envivo src/features/tareas src/components/en-vivo src/services src/lib src/app src/styles/clases-r1.ataque.test.ts`): `Test Files  2 failed | 295 passed (297)` · `Tests  2 failed | 6779 passed (6781)`. Los dos rojos son exactamente los esperados:
- **CH3-B01** (`errores-ch3.test.ts:97`): las claves de `MENSAJES_POR_CODIGO_DE_CLASES` ganan `GRABACION_NO_ENCONTRADA`, 13 contra 12;
- **V-06**: 112 contra 110, que es C-40, de la ronda 0 bis.

### Lo que comprobé
- **La lista cerrada (número 23).**
  - El ancla `  RESPUESTA_NO_ENCONTRADA: "Esa respuesta ya no existe.",` aparece **una vez** en `errores-ch3.test.ts`.
  - Sumar `GRABACION_NO_ENCONTRADA: "Esa grabación ya no existe."` a `TEXTOS_FIJOS_DE_SIEMPRE` **no debilita** CH3-B01: la comparación de claves sigue siendo exacta (línea 97), y el ciclo de la línea 100 exige además que `mensajeDeErrorClases` dé ese texto para el código.
  - El texto es el del servidor (`core/envivo/grabaciones.ts:28`), ya aprobado en §D-3.
- **Mi propio repaso, por grep, de las pruebas que fijan conjuntos exactos** (de claves, códigos, textos, campos, exportaciones o claves de caché) de los archivos que 01g2 cambia:
  - `Object.(keys|entries|values)(MENSAJES_|TEXTOS_|TRADUCCION_|CODIGOS_|CAMPOS_|ATRIBUTOS_…)` y `toEqual(` sobre esos mapas;
  - `textosPorCampo` en las pruebas;
  - las que importan `services/envivoService`.

  **Resultados:**
  - Las de igualdad exacta de mapas son de sus propios módulos (`features/admin/errores-ch3:111`, `features/auth/errores-ch3:57`, `reexportaciones-01c:139` sobre `MENSAJES_POR_CODIGO_DE_ARCHIVO`, que 01g2 no toca) y CH3-B01.
  - `textosPorCampo` exacto solo se fija para `admin`, `auth` y `TRADUCCION_DE_ERRORES_EN_VIVO` (`traduccion-01g1:240`). El de `TRADUCCION_DE_ERRORES_CLASES`, que gana `grabacionId`, no lo fija ninguna; y `RUTAS_FUERA_DE_CONTRATO` no tiene `grabacionId`, así que el recorrido de `ENTRADAS_FUERA_DE_CONTRATO` en CH3-B01 no cambia.
  - Ninguna prueba enumera las exportaciones de `services/envivoService.ts` ni de `types.ts` y `hooks.ts`; las nuevas cumplen las reglas de `estatico-01f`.
  - La corrida lo confirma: fuera de CH3-B01 y V-06, todo en verde.
- **(i) El foco en `<body>` al saltar con el historial a otra clase sin su detalle en la caché es anterior a 01g2 y ajeno a él.**
  - `ClaseLayout` (`features/clases/clase-layout.tsx:68-69`) pinta `<Cargando />` mientras `useClase` carga. Eso desmonta todo el `Outlet`, con los bloques de Recursos incluidos, y el foco que estaba dentro se pierde.
  - Con el detalle en la caché, la vista se conserva y el bloque lleva el foco al `h2`, que es lo que 01g2 sí controla. El caso de VIVO-1G2-10 que siembra el detalle lo prueba; las pruebas de clase archivada ya siembran así (`clase-archivada-01d2-vista:1059` y `:2377`).
  - Arreglarlo es de `ClaseLayout`, que es "No se toca". La fila nueva de `ESTADO.md` lo deja con destino y con el porqué.
- **(ii) El aviso desde el estado no rompe la matriz.** `estadoDeLasGrabaciones` (`lib.ts:1037-1051`) devuelve `"datos"` con filas ante un fallo de la red o del servidor y ante un código que redirige; devuelve `"error"` ante el cursor, `SIN_ACCESO`/`CLASE_ARCHIVADA` o un `VALIDACION` fuera de contrato.
  - Así, la condición `estado === "datos" && !errorQueRedirigeElCliente(error)` da:
    - **un** aviso cuando la recarga falla por red o 5xx con filas, que siguen;
    - ninguno con un código que redirige (T-40);
    - ninguno junto a una nota.
  - Es más simple que la condición anterior y sale de la misma función que decide qué se pinta. VIVO-1G2-02 suma el caso de `limite`.
  - El código del árbol todavía tiene la condición vieja (`cargadas.length > 0 && …`): el programador la cambia al seguir.
  - Con una lista vacía, una recarga fallida por red deja el vacío sin aviso, como antes: la matriz habla de «recarga con filas».

### Lección para `AGENTS.md`
**Sí conviene sumarla.** Esta PARADA es de una clase que ni el arquitecto ni yo buscamos en la revisión de la enmienda. Mi revisión dio la lista cerrada por correcta con el grep de rutas, `inesperadas`, `_blank` y `enEspera=`, y no buscó las igualdades exactas de mapas. **Desviación del manager, registrada.**

Texto propuesto para "Inventarios del plan, por subentrega", como punto (7) después del (6); lo aplica el orquestador con la autorización del humano:
> (7) las pruebas que fijan el conjunto exacto de claves, códigos, textos, campos o exportaciones de un mapa o un archivo que el encargo cambia (`Object.keys(…)`/`Object.entries(…)` con `toEqual`, listas de códigos con `toHaveLength(n)`, `textosPorCampo` exactos), buscadas por grep sobre los nombres de los mapas que cambian.

Motivo: la PARADA del programador de ENVIVO-01g2 (CH3-B01) vino de una prueba de esa clase que ningún inventario buscaba.

### Para el humano (texto llano)
> - El programador de 01g2 se detuvo, como debía, porque una prueba existente que fija la lista exacta de mensajes de error de las clases se ponía en rojo con «Esa grabación ya no existe.», un texto que ya aprobaste.
> - El plan la suma a la lista de pruebas que esta subentrega puede ajustar, y el arquitecto y yo revisamos que no hubiera otras así: no hay.
> - De paso quedan dos precisiones: el aviso de recarga ya no puede salir junto a la nota de error, y un detalle del foco al cambiar de clase, que viene de antes y no es de 01g2, queda anotado en pendientes.
> - Propongo sumar esta clase de prueba a los inventarios de `AGENTS.md`.

## Verificación del resumen — ENVIVO-01g2 (2026-11-30)
Veredicto: **APROBADO para el ataque.** Las cifras coinciden con mi corrida, el mapeo está completo, la matriz coincide con el código y las tres pruebas de la lista cerrada cambian como dice el plan. Acepto las redundancias declaradas y los dos casos nuevos.
- Corrí una cosa a la vez, desde `frontend/`, sin Docker y sin otro `vitest` vivo.
- Contraste con el plan: 3093 líneas, `730f5dd3…072e`.

### Comandos y cifras
| Qué | Mi corrida | Resumen |
|---|---|---|
| `npm run lint` | exit 0, `> tsc -b` (antes, `All matched files use Prettier code style!`) | igual |
| `npm run build` | exit 0, `✓ built in 853ms` | igual (825 ms) |
| `npx vitest run src/features/clases src/features/envivo src/features/tareas src/components/en-vivo src/services src/lib src/app src/styles/clases-r1.ataque.test.ts` | exit 0, `Test Files  297 passed (297)` · `Tests  6785 passed (6785)` | 1 rojo (V-06, antes de C-40) y 6784 en verde. Con C-40, todo en verde: 6784 + 1 |
| `npx vitest list` de los cuatro archivos nuevos, con `grep -ac "VIVO-1G2-"` | 113 | igual (19 + 26 + 39 + 29) |

**Archivos:**
- **El árbol:** `git status` da 22 entradas en `frontend/`, `backend/`, `shared/` e `infra/`. Son los 18 del programador (11 de producción, 4 pruebas nuevas y las 3 de la lista cerrada) más los 4 C-n. `docs/DESIGN.md` lo transcribes tú. Coincide con los 23 de "Se toca".
- **"No se toca" está intacto contra `2d0cb34`:** `backend`, `shared`, `infra`, `.claude`, `CLAUDE.md`, `docs/DESIGN.md`, `frontend/src/{components,lib,app}`, `services/apiClient.ts`, `seccion-de-recursos.tsx` y `elemento-de-recurso.tsx`.
- **Los C-n coinciden con lo cotejado:** C-37 `defdd404…ca8b`, C-38 `2d16cfbb…f816`, C-39 `2253a061…0fba` y C-40 `aea31ed1…d3bd`.
- **La lista cerrada, con exactamente lo que dice el plan:**
  - `errores-ch3.test.ts`: las dos líneas de comentario y `GRABACION_NO_ENCONTRADA` debajo del ancla;
  - `recursos-03d.test.tsx`: la rama de `${API}/grabaciones` con su comentario (Prettier la partió en líneas);
  - `estatico-01f.test.ts`: `sinInterfaces` y `textosSueltosEnJsx` con la expresión del plan (solo cambia el formato de Prettier), (b) las usa y el caso de control; `ESPERADOS` no cambia.

  Ninguna aserción existente cambia.

### El código
- **La matriz coincide con el código:**
  - `estadoDeLasGrabaciones` (`lib.ts:1037-1051`) decide la nota, el vacío o las filas.
  - **La condición nueva del aviso** es `estado === "datos" && !errorQueRedirigeElCliente(error)` (`bloque-de-grabaciones.tsx`). Da un aviso con filas ante red o 5xx, y ninguno junto a una nota ni ante un código que redirige. M18 y M19 la vigilan.
  - «Ver más» lleva `enEspera={isFetching}` y `fetchNextPage({ cancelRefetch: false })`.
  - Pulsar la sección recarga y marca vieja.
  - El aviso usa el id de Recursos.
- **El foco cuando una fila sale:**
  - `useFilaEnFoco("data-grabacion-id")` más un efecto que lleva el foco al «Ver grabación» de la vecina (`data-ver-grabacion`) o al `h2`.
  - Al cambiar de clase, al `h2`.
  - Con el doble fallo del video, la fila lleva el foco a su botón.
  - **N-02 cumplido:** la escucha de `blur` en `window` se quita en la limpieza del efecto y solo anota filas que están dentro de `bloqueRef`.
- **La URL fuera de la caché:**
  - `useReproducirGrabacion` con `gcTime: 0` y `reproducir.reset()` en el `finally` de `handleVer` y de `handleRenovar`. M04 y M05 hacen fallar VIVO-1G2-05, que espera con `waitFor`.
  - La URL solo vive en el estado `abierta` de la fila.
- **El `iframe`** lleva los atributos de `ATRIBUTOS_DEL_REPRODUCTOR` (`sandbox` exacto, `allow`, `allowFullScreen`, `referrerPolicy`, `loading`) y un `title` con el nombre. **El enlace** lleva `target="_blank" rel="noopener noreferrer"` en ese orden, el icono `aria-hidden` y el título oculto.
- **La rama `video`:** `onLoadedMetadata` retoma el segundo y, si seguía, `play()` (si se rechaza, queda en pausa sin aviso). `onError` renueva con la misma guarda. El doble fallo antes de `playing` cierra con GR-14. `playing` reinicia `renovada`.
- **Las reglas de `CLAUDE.md`:**
  - la guarda con ref (`pidiendoRef`) más la caché por ruta (`sigueEnVuelo`), en manejadores con nombre (`handleVer`, `handleRenovar`);
  - `enEspera` del botón desde la caché de mutaciones;
  - la `key` de la fila es `${claseId}:${grabacion.id}`;
  - los errores pasan por `mensajeDeReproduccion` y `mensajeDeConsultaDeGrabaciones`;
  - nada se avisa ante un código que redirige (M29), ni con la fila desmontada (M06).

### Redundancias y casos nuevos
- **M01 y M02** (cada guarda de «Ver grabación» por separado): **aceptadas.** El mecanismo es el mismo que acepté en 01f y 01h (H1c):
  - con el doble clic, `mutateAsync` deja la mutación en la caché en el mismo tic y `sigueEnVuelo()` la ve;
  - con la fila montada de nuevo, `enEspera` sale de la caché desde el primer render, y el botón en espera no dispara.

  Sin las dos, VIVO-1G2-07 (a) falla (M01b). Las dos se quedan porque `CLAUDE.md` pide las dos.
- **M17** (la línea «si la fila sigue, no hace nada»): **aceptada.** El efecto de la fila corre antes que el del bloque, así que el foco ya está en su botón y `focoPerdido` es falso. Es una defensa escrita.
- **M21** (`useMarcarViejaSiQuedoEnError`): **aceptada.** Es la garantía escrita que documenta `CLAUDE.md`, «components/seccion»: con TanStack Query 5.103.2, la consulta en error ya queda invalidada.
- **M26 y M27** (las ramas de `errorQuitaLaVista` y del cursor en `estadoDeLasGrabaciones`): **aceptadas.** Los dos casos no son fallos de la red ni del servidor, y la rama `!esFalloDeRedOServidor` ya les da «error». Quedan porque el plan las nombra y explican el porqué. No hace falta reescribir las pruebas: el resultado que vigilan está probado por la rama general.
- **VIVO-1G2-11 (j)** (una sola renovación con dos errores seguidos) y **VIVO-1G2-12 (iframe sin `focusin`)**: **aceptados.** Vigilan una guarda (M03) y un camino del foco (M16) que antes ninguna prueba tumbaba; con ellos, las dos mutaciones fallan. No cambian el plan: lo cumplen mejor.
- **Desviación menor del programador:** no corrió `reproductor-01g2.test.tsx` en rojo antes de los componentes, aunque lo escribió antes, y escribió `caminos-01g2.test.tsx` después del código, como le permitía el paso 3. Las 31 mutaciones cubren lo que vigilan, así que no lo devuelvo. Queda registrado.

### Puntos de ataque para el tester
1. **«Ocultar grabación» mientras una renovación del video está en vuelo:** `handleRenovar` hace `setAbierta(...)` al llegar la respuesta, así que el reproductor podría volver a abrirse después de ocultarlo. Mirar también «Ocultar» y luego «Ver grabación» con esa renovación todavía en vuelo.
2. **La escucha de `blur` en `window` (N-02):**
   - que no quede activa al desmontar el bloque (ir a «Avisos», cambiar de clase);
   - que no anote filas de otra clase;
   - que funcione con dos filas con `iframe`.
3. **La URL:**
   - en el DOM tras «Ocultar» y tras desmontar la fila;
   - en la caché de mutaciones después de un error y de una renovación;
   - en la caché de consultas, el almacenamiento, los avisos y los `title` o `aria-*`.
4. **Peticiones a la vez:**
   - dos filas con respuestas cruzadas y una de las dos con error;
   - la fila montada de nuevo con el `POST` en vuelo y luego un error;
   - el doble clic en «Ver grabación» con la fila recién montada.
5. **El `404`:**
   - con páginas pendientes y la fila en la página 2;
   - un `404` mientras otra fila tiene su reproductor abierto (el foco y el estado de la otra fila);
   - el cursor vencido entre dos «Ver más».
6. **Los códigos que redirigen** en la lista, en «Ver más», en «Ver grabación» y en la renovación.
7. **La clase archivada** para el maestro y el administrador (reproducir), y el `409 CLASE_ARCHIVADA` en medio de una renovación.
8. **VIVO-1F27 (b) nueva:**
   - una interfaz con una llave de cierre que no está al inicio de la línea;
   - un `type X = { … }` con `=> void` y `<…>` (no se vacía: ¿da un falso positivo?);
   - JSX justo debajo de una interfaz sin línea en blanco.

   En ninguno debe esconder un texto suelto real.
9. **«Clases en vivo»:** el enlace a Recursos en las tres perspectivas y en una clase archivada, dentro del contexto opaco del administrador.

## Verificación de la corrección por T-46 y arbitraje de C-41 — ENVIVO-01g2 (2026-11-30)
Veredicto: **CAMBIOS REQUERIDOS** (regresa al arquitecto). Hay un problema que bloquea (M-01), y propongo un remedio más pequeño y más sólido que lo resuelve por completo. C-41 queda arbitrado: es aceptable.
- Solo leí, sin suites. Las búsquedas fueron con la exclusión de §E1.4.

**El cotejo:**
- La copia previa coincide: `730f5dd3…072e`, 3093 líneas.
- **El plan nuevo tiene 3141 líneas**, SHA-256 `0a9196b51230a3e59c81d2733f0e20b7a1f2cc42ce467370e882f2d1aa4841ad`, y **7 hunks**:
  - la tabla de puntos (27);
  - el encabezado de "Se toca" (90);
  - el número 17 reescrito y los números 24 y 25 (107);
  - "No se toca" y C-41 (124);
  - el inventario (159);
  - una nota en las vigiladas (178);
  - la marca de los cortes (2916).
- No se borra nada fuera de lo corregido.

### Problemas que bloquean
#### M-01 — La función nueva puede tomar por declaración el `type` de un `import` y vaciar código que no es un tipo
**Dónde:** §E-01g2.3, número 24 («Dónde empieza una declaración» y «La llave del cuerpo»), y la lista de casos de control.

**Por qué importa:**
- `INICIO_DE_TIPO` (`(?<![\w$.])(?:interface|type)\s+[A-Za-z_$][\w$]*`) también reconoce los imports y exports de solo tipo: `import { useEffect, …, type FormEvent } from "react"`, `import type X from "…"` y `export { type X }`.
- **Están en los mismos archivos que revisa VIVO-1F27 (b).** Lo comprobé con `rg`: `formulario-sala.tsx:1`, `formulario-sesion.tsx:1`, `lista-de-salas.tsx:1`, `lista-de-sesiones.tsx:1`, `editar-sala-view.tsx:1` y `selector-de-invitados.tsx:6-8`.
- **El plan no dice qué pasa en ese caso.**
  - Para un `type`, solo dice que «después del `=` de primer nivel solo puede haber blancos y una `{`», y que la llave del cuerpo es «la primera `{` fuera de los genéricos».
  - Con `type FormEvent } from "react"` no hay `=`. Según cómo se lea, la búsqueda llega a la primera `{` que sigue (el `import` siguiente, el cuerpo de una interfaz o **el del componente**) o al primer `=` de más adelante, cruzando llaves.
  - En los dos casos podría vaciar un tramo que no es un tipo y esconder un texto suelto real del JSX. Es la misma clase de defecto que T-46.
- Ningún caso de control cubre un `type` dentro de un `import`.

**Qué se espera** (el arquitecto elige):
- **(a) Recomendado, más pequeño y más sólido: leer el JSX con el analizador de TypeScript en lugar de contar llaves.**
  - VIVO-1F27 (b) busca los nodos `JsxText` con letras (`ts.createSourceFile` con `ScriptKind.TSX` y un recorrido de nodos). No necesita vaciar nada: las interfaces, los `type`, los imports, las cadenas y los genéricos nunca son `JsxText`.
  - Ya hay precedente en el repositorio: `features/clases/estatico-r1.ataque.test.ts:1` importa `typescript` y usa `createSourceFile`. `typescript` es dependencia de desarrollo de la raíz (`package.json:30`).
  - No hace falta dependencia nueva ni el módulo de `lib/` (número 24). Los diez casos de control se reducen a unos pocos, y ya no hay un analizador propio que mantener ni límites aceptados (la cadena con `interface Nombre {` deja de ser un problema).
  - Para el texto de los atributos ya existe la otra regla de (b), que no cambia.
  - C-41 seguiría haciendo falta, con otro texto: el ataque correría la misma función de la regla, la de recorrer nodos, desde donde viva.
- **(b) Si se conserva la función de llaves:**
  - escribir que en un `type`, después del nombre y de sus genéricos, tiene que venir `=`; con cualquier otra cosa (`,`, `}`, `from`, `;`, un salto de línea), no es una declaración y no se vacía nada;
  - sumar un caso de control 11: `import { useState, type ReactNode } from "react"` y `import type X from "y"`, seguidos del componente con «Texto suelto»;
  - comprobarlo quitando la exigencia del `=`.

### Los otros puntos del encargo
1. **¿El remedio cierra T-46 sin debilitar VIVO-1F27 (b)?** Sí, en los casos que nombra, sin contar M-01:
   - contar llaves resuelve la interfaz de una línea y la de llave sangrada (los casos 2 y 3);
   - no vaciar nada si falta la pareja (caso 9) impide esconder todo hasta el final;
   - saltar las cadenas (caso 8) evita cerrar en una llave dentro de un texto.

   **El límite aceptado** (una cadena de código con `interface Nombre {`) es tolerable: en los `.tsx` de `DE_01F` los textos viven en `data.ts`, y lo vigila la propia (b). Pero M-01 no es un límite raro: ocurre hoy en seis archivos.
2. **El lugar del archivo nuevo (`lib/`, solo para pruebas): aceptable, si se conserva.**
   - Tiene el precedente de `lib/lector-xlsx-de-prueba.ts` y un caso propio que fija que solo lo importan pruebas.
   - Contrasté las pruebas que leen todo `src/` como producción (34 archivos con `import.meta.glob("/src/**/*.{ts,tsx}")`):
     - `errores-de-api-estatico` CH3-C07: cuenta archivos de `lib/` con `toBeGreaterThan(3)`, así que uno más no cambia nada; el archivo no manipula `.message` ni contiene la expresión de ruta (`/\/\^\[…\]\+:\\s\*\//`);
     - `guardas-de-doble-clic-estatico` y `guardas-ch4-r1`: sin mutaciones;
     - `refactor-01c-r1:419`: sin imports de `features/`;
     - `entregas-01d-r1` (`fetch(` y `_blank` en todo `src/`, también en comentarios): el archivo no debe nombrarlos;
     - `components/layout/estatico-r1` (valores arbitrarios `-\[…\]` en todo lo que no es `ui/`): sus expresiones regulares no deben llevar `-[`;
     - V-06, V-07 y H6-1 solo miran JSX o clases que el archivo no tiene;
     - `estatico-02b` CAL2-B15 solo vigila el lector de xlsx.

     Ninguna cambia. Conviene que el plan sume a sus vigiladas los dos cuidados de texto (`entregas-01d-r1`: ni `fetch(` ni `_blank`; `estatico-r1` de layout: ningún `-[`). Con el remedio (a) el archivo no existe y esto sobra.
3. **C-41: aceptable.**
   - El tester ajusta su propia `*.ataque` de esta ronda porque la regla que atacaba cambió de forma. No cambian los casos, los títulos, los ejemplos ni las aserciones.
   - Tiene precedentes: ATQ-1G-09 en 01g1 y ATQ-VIVO-B02b en 01b.
   - **Las anclas existen tal cual en `estatico-01g2-r1.ataque.test.ts`** (`64c5b9fe…5324`):
     - `import estatico01f from "./estatico-01f.test.ts?raw"` una vez (línea 6);
     - la línea 3 del comentario, literal;
     - el bloque de las líneas 9 a 21, del comentario a `texto.replace(extraer(), …)`.
   - La precondición nueva (`estatico01f.includes("vaciarCuerposDeTipos(sinComentarios(texto))")`) depende de que Prettier no parta esa llamada. Es una cadena corta y no debería, pero conviene decirle al programador que la escriba así.
   - Con el remedio (a), C-41 se reescribe con la función nueva.
4. **¿Es proporcionado? No del todo.** Un analizador de llaves propio, con diez casos de control, cinco mutaciones y un archivo nuevo, es mucho para un hallazgo bajo en una regla de prueba, y aun así deja M-01. El remedio (a) es más pequeño y elimina la clase entera de problema.
5. **25 archivos no obligan a partir la subentrega:** la regla parte por encima de unos 30. Con el remedio (a), "Se toca" vuelve a 24 (sin el número 24).

### Para el humano (texto llano)
> - El tester encontró que la regla nueva de una prueba podía dejar de revisar el texto de un componente entero. Es un defecto de la prueba, no de lo que ves en pantalla.
> - El arquitecto propuso corregirla con un lector propio de código. Le pido algo más simple y más seguro: usar el lector de TypeScript que ya usamos en otra prueba. No necesita nada nuevo ni toca la pantalla.

## Verificación de la segunda corrección por T-46 — ENVIVO-01g2 (2026-11-30)
Veredicto: **APROBADO PARA EL HUMANO.** La corrección adopta el remedio (a) y cierra T-46 y mi M-01 sin debilitar la regla. **Corrí la regla nueva sobre los archivos reales y no encuentra ningún texto suelto**, así que el alcance no cambia.
- Solo leí y corrí guiones en el scratchpad, sin tocar el repositorio ni correr suites.

**El cotejo:**
- **Contra la copia previa de esta corrección** (`0a9196b5…41ad`, 3141 líneas): **13 hunks**.
- **Contra el plan que aprobó el humano** (`730f5dd3…072e`, 3093 líneas): **8 hunks**.
- **El plan nuevo tiene 3183 líneas**, SHA-256 `6a19fb2ca488f672f018c0deb9767888615e7edf9c22e1be050b0fc14a80dc10`.
- El módulo `lib/cuerpos-de-tipos-de-prueba.ts` de la primera corrección sale. No se borra nada fuera de lo corregido.

### Lo que comprobé
1. **Cierra T-46 y M-01 sin debilitar la regla.**
   - VIVO-1F27 (b) ya no vacía nada: busca los nodos `JsxText` con alguna letra, con el analizador de TypeScript, de la misma forma que `features/clases/estatico-r1.ataque.test.ts`.
   - Una interfaz (de una línea o con la llave sangrada), un `type`, un `import { …, type X }`, una cadena o un genérico nunca son `JsxText`, así que la clase entera de T-46 y de M-01 desaparece.
   - Todo texto entre dos etiquetas es un `JsxText`, así que la regla no deja de ver ningún texto real. Ve de más el texto junto a una expresión (`<p>Hola {nombre}</p>`) y con signos.
   - La regla de los atributos de (b) no cambia.
   - Los ocho casos de control y las dos mutaciones (sin el filtro de letras; `TSX` → `TS`) la vigilan.
2. **La regla nueva sobre los archivos reales: ningún texto suelto.**
   - El guion temporal `scratchpad/verif-01h/jsxtext.cjs` importa `typescript` del `node_modules` de la raíz, arma `DE_01F` con el mismo criterio que `estatico-01f.test.ts` (no-pruebas de `features/envivo/` y `components/en-vivo/`, más `services/envivoService.ts`) y recorre cada `.tsx` con `createSourceFile(…, ScriptKind.TSX)`, la misma función del plan.
   - Sobre el árbol de hoy, con el código de 01g2 del programador incluido: `archivos de DE_01F: 20; .tsx revisados: 12; textos sueltos: 0`.
   - **Control positivo del guion** (`jsxctl.cjs`):
     - un `import { useState, type ReactNode }` seguido de `<div><p>Texto suelto</p></div>` da `["Texto suelto"]`;
     - `interface P { t: string }` seguido de `<p>Hola {n}</p>` da `["Hola"]`;
     - `<p>{"Texto"}</p>` da `[]`.

     Así que el guion sí detecta lo que debe.
   - El programador no debería encontrar PARADA por esta causa.
3. **El lugar, `src/test/`:**
   - Ninguna prueba enumera `src/test/` ni lo nombra (`rg "/src/test/|test/setup|src/test"` en las pruebas no da nada).
   - Las que leen todo `src/` como producción lo filtran solo por el sufijo `.test.`, así que el archivo nuevo cuenta como «producción» para ellas, igual que `src/test/setup.ts` hoy. No contiene nada que esas reglas prohíban: ni `fetch(`, `_blank`, `-[`, `url`, `window.open(`, mutaciones, `.message`, la expresión de ruta ni imports de `features/`. Sus conteos son mínimos (`toBeGreaterThan`), así que uno más no los mueve.
   - **`tsc -b`:** `tsconfig.app.json` incluye todo `src` (`"include": ["src"]`, `noEmit`, `paths` `@/*`), así que ya compila las pruebas y `setup.ts`. El archivo nuevo compila igual que `estatico-r1.ataque.test.ts`, que ya importa `import ts from "typescript"`.
   - **El alias `@/test/…`** lo resuelven Vite y Vitest (`resolve.alias` `@` → `./src`) y `tsc` (`paths`).
   - **`npm run build`** no lo empaqueta: Vite solo incluye lo que alcanza desde `main.tsx`, y nadie de producción lo importa (lo fija el caso «solo lo importan pruebas»).
   - **ESLint** no restringe importar `typescript` en `frontend/` (`eslint.config.mjs` solo restringe librerías de infraestructura del backend y los imports entre módulos de `features/`).
4. **C-41, con sus anclas contra el archivo `64c5b9fe…5324`:** las tres existen tal cual.
   - `import estatico01f from "./estatico-01f.test.ts?raw"`, una vez, en la línea 6.
   - La línea 3 del comentario, literal.
   - El bloque de las líneas 9 a 25, desde «  // La expresión de sinInterfaces…» hasta el cierre `    )` de `textosSueltos` (línea 25, cuatro espacios), con `extraer` y `sinInterfaces` en medio.
   - El reemplazo conserva el nombre `textosSueltos`, que usan los tres `it`. La precondición busca `textosSueltosEnJsx(ruta, texto)`, que el número 17 (iii) obliga a escribir en una sola pieza.
   - Los títulos, ejemplos y aserciones no cambian.
   - Sigue siendo aceptable que el tester ajuste su propia `*.ataque` de la ronda, como arbitré antes.
5. **El conteo y la dependencia.**
   - "Se toca" son 25: 22 de la enmienda, `errores-ch3.test.ts`, el archivo de `src/test/` y C-41. No obligan a partir la subentrega.
   - **No hay dependencia nueva:** `typescript` ya está en las de desarrollo de la raíz (`package.json:30`) y ya lo importa una prueba del frontend.
   - `src/test/` entra en "No se toca", salvo el archivo nuevo.

### Para el humano (texto llano)
> - La prueba que revisa que no haya textos sueltos en el código de las pantallas ahora usa el lector de TypeScript que ya usamos en otra prueba. Ya no se confunde con la forma de escribir los tipos.
> - La corrí sobre los archivos reales: no encuentra nada que mover, así que el trabajo de 01g2 no cambia. No hay nada nuevo que instalar.

## Verificación de la corrección de T-46 — ENVIVO-01g2 (2026-11-30)
Veredicto: **APROBADO para la ronda 2 del tester.**
Verificación propia, desde `frontend/`, una corrida a la vez, sin Docker. Antes de empezar comprobé que no corría ningún `vitest`: el único `node.exe` era ajeno al repositorio.
- **lint:** `npm run lint`, código 0. Última línea: `> tsc -b`.
- **build:** `npm run build`, código 0. Última línea: `✓ built in 849ms`.
- **test:** la selección del resumen dio `Test Files  299 passed (299)` y `Tests  6800 passed (6800)`, código 0.
- Plan vigente: 3183 líneas, `6a19fb2ca488f672f018c0deb9767888615e7edf9c22e1be050b0fc14a80dc10`.

| Cifra | Resumen | Mi corrida |
|---|---|---|
| `npm run lint` | código 0, `> tsc -b` | código 0, `> tsc -b` |
| `npm run build` | código 0, `✓ built in 1.33s` | código 0, `✓ built in 849ms` (solo cambia el tiempo) |
| Selección (archivos y casos) | 299 y 6800 | 299 y 6800 |
| `npx vitest list src/features/envivo/estatico-01f.test.ts \| grep -ac "b, control"` | 9 | 9 |
| ATQ-1G2-04 en `vitest list` | 3, en verde | 3: «(interfaz en una sola línea)», «(llave de cierre sangrada)» y «(control)». En verde dentro de la selección |
| Textos sueltos en los 20 archivos de `DE_01F` | 0 | 0: VIVO-1F27 (b) está en verde con la regla nueva |
| Mutaciones (filtro de letras; `TSX` → `TS`) | 7 y 10 en rojo, restauradas | No las repetí. El archivo mutado (número 24) quedó igual al literal del plan, y en `src/` no queda ninguna copia `.t46.antes`: la restauración es correcta |

### Contra el plan
- **Número 24, `src/test/textos-sueltos-en-jsx.ts`:** es idéntico al literal del plan, comentario incluido.
  - Prettier dejó la línea de `createSourceFile` en una sola pieza, como la escribe el plan.
  - No hay dependencia nueva: `typescript` ya estaba en la raíz, y `estatico-r1.ataque` ya lo importa.
- **Número 17, `estatico-01f.test.ts`:** el diff contra `2d0cb34` es exactamente (ii), (iii) y (iv), más el caso de «solo lo importan pruebas».
  - (i) se cumple porque ni `sinInterfaces` ni la función local quedan en el archivo. Contra `2d0cb34` no aparecen porque nunca se registraron en un commit.
  - `sinComentarios` se queda.
  - La llamada `textosSueltosEnJsx(ruta, texto)` va en una pieza, en la línea 86.
  - La regla de los atributos, el título de (b), `ESPERADOS` y la precondición no cambian.
  - El `import` lleva el comentario literal del plan, en su grupo.
- **El caso de «solo lo importan pruebas»:** recorre `deProduccion` (todo `src/` sin `*.test.ts(x)`, así que incluye `src/test/`), excluye el propio archivo y afirma que existe.
- **El build no empaqueta `src/test/`:** un `grep -rlE "textos-sueltos|textosSueltosEnJsx|createSourceFile|JsxText" frontend/dist` no encuentra nada (código 1). Ningún archivo de producción lo importa, así que Vite no lo alcanza; `tsc -b` solo lo revisa, por `noEmit`.
- **Ya no quedan restos de la regla vieja:** un grep de `p\{L\}\[^<>`, `interface\s+\w+[^{`, `sinInterfaces` y `cuerpos-de-tipos-de-prueba` sobre `frontend/src` solo encuentra el comentario de la línea 2 de C-41, que es del tester y describe el hallazgo.
- **Detalle sin consecuencia:** el plan es inconsistente en el caso 6.
  - La regla general dice que «del 1 al 6» terminan con el componente de varias líneas.
  - La lista literal del caso 6 dice `return <p>Texto suelto</p>`, en una sola línea.
  - El programador siguió la regla general, que es la que hace notar la mutación del filtro de letras: el caso 6 está entre los 7 rojos.
  - Lo acepto. No requiere enmienda.

### "Se toca" y "No se toca" (base `2d0cb34`)
- **`git diff --stat 2d0cb34` y los archivos sin seguimiento:** en `frontend/` solo hay archivos de "Se toca": los del programador, las tres de la lista cerrada, los cinco C-n, el número 24 y las dos `*.ataque` del tester.
  - Esta corrección agregó solo `src/test/textos-sueltos-en-jsx.ts` y cambió `estatico-01f.test.ts` y `traduccion-01g2.test.ts`.
  - No tocó `backend/`, `shared/`, `infra/`, `.claude/` ni ningún `.env*`.
- **Hashes:**
  - `AGENTS.md`: `33a8ec0758ac8cf2c9adc3d3168c94cbdc0d37a2c1aaac23db9b23cc75f35f29`, el que registra `aprobacion.md` (el punto (7) de los inventarios).
  - C-41 (`estatico-01g2-r1.ataque.test.ts`): `170e7474ef361e4419ae0c7f2deb50b10ab6f61f6a99210e91c337957856c8b7`.
  - `grabaciones-01g2-r1.ataque.test.tsx`: `2df2b331fbcba7f906c9bfb1f2a6e60c80baab09bf5f7be6a4fc65742c6b15aa`.
  - Los tres coinciden con lo esperado: el programador no tocó ninguna `*.ataque`.
- **`docs/trabajo/DEPLOY-investigacion-vps.md`** sigue sin seguimiento y fuera del encargo, como en las verificaciones anteriores.

### Decisiones
1. **El hermano en `traduccion-01g2.test.ts`, VIVO-1G2-18 (f): se acepta. No es PARADA.**
   - El archivo es el número 15 de "Se toca": una prueba nueva del propio programador en esta subentrega, no una prueba existente de la lista cerrada.
   - Usaba la misma expresión que vaciaba interfaces y la de `>…<`. La regla de los hermanos (`AGENTS.md`, "Resúmenes verificables del programador") obliga a aplicarle el remedio. Dejarla con la debilidad de T-46 sí habría devuelto el resumen.
   - El cambio es mínimo: solo la mitad de JSX de (f), con `textosSueltosEnJsx(ruta, …)`. La de los atributos se queda igual.
   - `NUEVOS` son los tres `.tsx` nuevos, así que leerlos como TSX es correcto.
   - Está comprobado por mutación en `reproductor-de-grabacion.tsx`: 1 en rojo y el archivo restaurado idéntico.
   - Una PARADA corresponde a una prueba existente fuera de "Se toca"; esta no lo es.
   - Al cerrar la subentrega, el orquestador anota en `aprobacion.md` que el número 15 recibió el remedio de T-46.
2. **El vecino `sinComentarios`: va como fila de `ESTADO.md` §3, no ahora.**
   - El plan manda expresamente que `sinComentarios` se quede (número 17 (i)).
   - Su debilidad es otra clase: puede tapar el resto de una sola línea si un `//` cae dentro de una cadena o de una expresión regular. No se traga un componente entero, como T-46.
   - Hoy no tapa nada: (a) y (c) a (g) están en verde, y la regla de JSX ya no la usa.
   - Corregirla ahora cambiaría reglas que el plan no reabre.
   - La fila propuesta por el programador es correcta, con su destino (el retiro de compatibilidad e higiene antes de DEPLOY). La transcribe el orquestador al cerrar.

### Aristas para el tester (ronda 2)
- **La regla de `JsxText`:**
  - el texto entre dos expresiones (`{a} y {b}`);
  - `{" "}` junto a un texto;
  - las entidades (`&nbsp;`, `&amp;`), que llegan sin decodificar en `nodo.text` pero tienen letras;
  - el texto dentro de un fragmento `<>…</>`;
  - el JSX dentro de un atributo (`icono={<span>Hola</span>}`);
  - el texto de un `.tsx` con un error de sintaxis. `createSourceFile` es tolerante: confirmar que un error no esconde el JSX que sigue.
- **`src/test/` fuera de producción:** el caso de «solo lo importan pruebas» busca el nombre del archivo como texto. Que un `import` con ruta relativa o con alias también lo vea, y que `dist/` siga sin la función.
- **El hermano (f) de `traduccion-01g2.test.ts`:** que siga viendo un texto suelto real en los tres `.tsx` nuevos, junto a una interfaz de una línea.
- **Lo que quedó de mi verificación del resumen de 01g2:**
  - «Ocultar» durante la renovación y el oyente de `blur` de N-02;
  - la URL firmada en la caché de consultas y de mutaciones;
  - las respuestas cruzadas al cambiar de grabación o de clase;
  - el `404` con páginas pendientes;
  - los `CODIGOS_QUE_REDIRIGE_EL_CLIENTE` sin aviso;
  - la clase archivada.
- **No repetir lo resuelto:** las tres de ATQ-1G2-04 ya están en verde. Romperlas exige un ejemplo nuevo, no los de C-41.

## Revisión final — ENVIVO-01g2 (2026-11-30)
Veredicto: **CAMBIOS REQUERIDOS (M-01).** La suite completa del frontend tiene un rojo, en una prueba de ataque de otro encargo que lee todo `src/`. El remedio es cambiar un comentario de un archivo de "Se toca". Lo demás está conforme, y los textos de cierre (punto 5) quedan listos para cuando M-01 se cierre.

**Las corridas:**
- Todo desde `frontend/`, una cosa a la vez. Antes comprobé que no había ningún `vitest` vivo.
- Sin Docker ni backend: `git diff --stat 2d0cb34 -- backend shared infra` no da nada, y `git status` tampoco muestra cambios ahí.
- No leí ningún `.env*`, no llamé al proveedor y no hice mutaciones.

### Problemas que bloquean
#### M-01 — La suite completa del frontend está en rojo: V-17 de `components/layout/estatico-r1.ataque.test.ts`
- **Dónde:** `frontend/src/features/clases/components/fila-de-grabacion.tsx:30`. El comentario de cabecera dice: «// reproductor debajo; el mismo botón dice «Ocultar grabación» y lo cierra sin pedir nada, con el foco en».
- **Qué falla:** V-17 («0 type="password" literal; "password" solo en campo-contrasena.tsx; 0 "Ocultar"», de DESIGN-01b, línea 256) busca `Ocultar` línea por línea en todo `.tsx` de producción, **también en los comentarios**. La salida:
  - `Test Files  1 failed | 415 passed (416)`
  - `Tests  1 failed | 9791 passed (9792)`
  - con la única línea recibida `"/src/features/clases/components/fila-de-grabacion.tsx:30: // reproductor debajo; el mismo botón dice «Ocultar grabación» …"`.

  Es la única aparición en producción: el texto GR-10 vive en `data.ts`, que es `.ts`.
- **Por qué importa:**
  - La definición de terminado pide `test` en verde.
  - Una `*.ataque` no se toca ("Reglas del equipo"), así que lo que cambia es el código.
- **Por qué nadie lo vio antes:** la selección de las rondas (la del plan, paso 4 de §E-01g2.7, y la de las correcciones) no incluye `src/components/layout`, `src/components/ui` ni `src/features/calificaciones`. Ahí viven 6 de las 36 pruebas que leen todo `src/` con `import.meta.glob("/src/**…")`. El inventario (1) de §E-01g2.4 contrastó con esas pruebas lo que el plan escribía literal (el número 24), no los comentarios libres del programador. Está dentro de lo previsto: la suite completa corre una vez, al cierre, y para eso está.
- **Qué se espera:**
  - **El programador** reescribe ese comentario sin la palabra «Ocultar». Por ejemplo, «el mismo botón cambia a su texto de abierta (GR-10) y lo cierra…»; la redacción es suya. No cambia nada más.
  - **Sus hermanos:** busca `Ocultar` y los demás literales que prohíben esas 36 pruebas en los comentarios de los 3 `.tsx` nuevos y de los `.tsx` cambiados (`recursos-view.tsx` y `en-vivo-view.tsx`), y lista uno por uno qué encontró.
  - **Su corrida:** corre `npm run lint` y la selección del plan más `src/components/layout`, `src/components/ui` y `src/features/calificaciones`, y en su resumen da la última línea de cada una.
- **Después:** vuelvo a correr la suite completa. No pido ronda del tester: el cambio es un comentario, sin conducta. El orquestador puede pedirla si lo prefiere.

### 1. Cifras
| Qué | Salida | Última línea |
|---|---|---|
| `frontend/`: `npm run lint` | 0 | `> tsc -b` |
| `frontend/`: `npm run build` | 0 | `✓ built in 789ms`. `dist/` no trae `textos-sueltos`, `createSourceFile` ni `JsxText` (`grep -rlcE` da código 1) |
| `frontend/`: `npm run test` (suite completa) | **1** | `Test Files  1 failed \| 415 passed (416)` · `Tests  1 failed \| 9791 passed (9792)` · `Duration  592.23s` |

**Frente al cierre de 01d (408 / 9650): +8 archivos y +142 casos.** Las cifras cuadran:
- Los 8 archivos nuevos dan 133 casos (`npx vitest list`):

| Archivo | Casos |
|---|---|
| `caminos-01g2` | 29 |
| `grabaciones-01g2` | 26 |
| `reproductor-01g2` | 39 |
| `traduccion-01g2` | 19 |
| `grabaciones-01g2-r1.ataque` | 4 |
| `grabaciones-01g2-r2.ataque` | 4 |
| `estatico-01g2-r1.ataque` | 3 |
| `estatico-01g2-r2.ataque` | 9 |

- Las 113 VIVO-1G2 coinciden con la verificación del resumen.
- `estatico-01f.test.ts` suma 9: los ocho casos de control y el de «solo lo importan pruebas».
- 133 + 9 = 142. `errores-ch3.test.ts`, `recursos-03d.test.tsx` y C-37 a C-40 no suman casos.

### 2. Verificación final
- **"No se toca" está intacto frente a `2d0cb34`** (`git diff --quiet` da 0): `backend/`, `shared/`, `infra/`, `.claude/`, `CLAUDE.md`, `docs/ARCHITECTURE-ESSENTIALS.md`, `docs/ARCHITECTURE.md` y `docs/PRD.md`.
- **Los dos documentos que cambió el orquestador con autorización, cada uno contra su hash:**
  - `AGENTS.md`: `33a8ec0758ac8cf2c9adc3d3168c94cbdc0d37a2c1aaac23db9b23cc75f35f29`, el de `aprobacion.md` (el punto (7)).
  - `docs/DESIGN.md`: `7074b2c54371aba6c67aab691cd9192e0d3117430a3bd6d9c1bac2c04eec6990`, 1058 líneas, **3 hunks** frente a `2d0cb34`, en las líneas 920, 989 y 1000. Coinciden con el plan (3183 líneas, `6a19fb2c…dc10`):
    - (1) La viñeta nueva de la línea 1000 es igual, byte a byte, a la del plan sin su `  > `. Queda al final de §7.35, después de la de las salas (ENVIVO-01h) y antes de «## 8. Densidad por rol».
    - (2) La frase sobre Recursos aparece una vez en el plan y una vez en `DESIGN.md`, detrás del ancla de la nota del aula.
    - (3) «Al final va el bloque «Grabaciones» (§7.35, ENVIVO-01g2).» reemplaza a «El bloque de grabaciones queda para ENVIVO.», que ya no aparece.
- **"Se toca" (25):** en `frontend/`, `git diff --stat 2d0cb34` y los archivos sin seguimiento dan solo números de la lista.
  - 11 de producción: `services/envivoService.ts`; de `features/clases`, `types.ts`, `data.ts`, `lib.ts`, `hooks.ts`, `recursos-view.tsx` y los 3 componentes nuevos; de `features/envivo`, `data.ts` y `en-vivo-view.tsx`.
  - Las 4 pruebas nuevas.
  - Las 3 de la lista cerrada: `recursos-03d`, `estatico-01f` y `errores-ch3`.
  - C-37 a C-40 y C-41.
  - `src/test/textos-sueltos-en-jsx.ts`.
  - `docs/DESIGN.md`.

  `docs/trabajo/DEPLOY-investigacion-vps.md` sigue sin seguimiento y fuera del commit.
- **`*.ataque`: son 345**, las 341 de git más las 4 nuevas, todas sin seguimiento:
  - r1: `grabaciones-01g2-r1` `2df2b331…15aa` y `estatico-01g2-r1` (con C-41) `170e7474…c8b7`;
  - r2: `estatico-01g2-r2` `dd76bda7…adc7` y `grabaciones-01g2-r2` `81983774…123f`.

  Las únicas `*.ataque` de git que cambian frente a `2d0cb34` son las cuatro C-n, y sus hashes coinciden: C-37 `defdd404…ca8b`, C-38 `2d16cfbb…f816`, C-39 `2253a061…0fba` y C-40 `aea31ed1…d3bd`. El programador no tocó ninguna `*.ataque`.
- **El plan** sigue en 3183 líneas, `6a19fb2c…dc10`.

### 3. Definición de terminado de 01g2
- **El requisito (§E-01g2 y DH-33 a DH-38, todas en a):**
  - «Grabaciones» al final de Recursos para las tres perspectivas, también en una clase archivada;
  - de 20 en 20 con «Ver más grabaciones»;
  - la duración sin «0 minutos» (DH-36 a);
  - el reproductor del proveedor con el aviso y «Abrir en otra pestaña» siempre a la vista;
  - la rama `video`, con su renovación (DH-33 a);
  - varias abiertas a la vez (DH-38 a);
  - la nota y el enlace en «Clases en vivo»;
  - sin «Provisional» (DH-35 a) y sin «Descargar» (DH-34 a).

  No hay nada fuera del plan. El comentario de `features/envivo/data.ts:161` quedó en su lugar.
- **Capas y seguridad:**
  - solo frontend;
  - ningún `fetch`: las peticiones van por `apiClient` dentro de `hooks.ts`;
  - la URL de reproducción no queda en la caché de consultas ni en la de mutaciones (verificación del resumen; ATQ de la r1);
  - el `iframe` lleva `sandbox="allow-scripts allow-same-origin"`, `allow="fullscreen"`, `referrerPolicy="no-referrer"` y `loading="lazy"`, desde `ATRIBUTOS_DEL_REPRODUCTOR`;
  - el enlace lleva `rel="noopener noreferrer"`;
  - ningún texto del servidor llega a la persona (`codigosConMensajeDelServidor: []`).
- **Sin migración, sin cambios en `infra/` ni en `.env.example`, sin dependencias nuevas.** `typescript` ya estaba.
- **`lint` y `build`** en verde. **`test` en rojo** por M-01.
- **Documentos:** `DESIGN.md` transcrito y verificado. `AGENTS.md` con el punto (7). `CLAUDE.md` en el punto 5 (e).

**La lista de diseño:**
- Lo pintado coincide con la viñeta nueva de §7.35: el `h2` «Grabaciones», la `Card` con divisores en `--border`, el `h3` en `--text-body` 700, el detalle en `--text-small` y `--muted-foreground`, «Ver grabación» en `outline` y `sm`, y el reproductor en `aspect-video`, con `rounded-row` y `border-border`.
- El enlace usa `buttonVariants({ variant: "link", size: "enlace" })` con `ExternalLink`.
- Solo tokens: ningún valor suelto en las clases de los tres componentes.
- Componentes de `components/ui/`.
- El estado nunca va solo con color: las notas son texto.
- Una sola acción principal: el bloque no agrega ninguna `primary`.
- A 360 px, el botón va debajo (`sm:flex-row`); el título usa `wrap-anywhere`.
- El foco tiene su raíz en el `h2` (`tabIndex={-1}`) y nunca va a `<body>` desde el bloque, salvo la fila de ESTADO de `ClaseLayout`.
- Los textos son GR-01 a GR-18, aprobados, sin emojis.
- Lo que solo un navegador puede ver va en la comprobación humana (5 (f)).

### 4. Arbitraje de lo pendiente
| Pendiente | Arbitraje y destino |
|---|---|
| M-01 | Bloquea. Al programador, con sus hermanos; después, mi corrida completa |
| El hermano de T-46 en `traduccion-01g2.test.ts`, VIVO-1G2-18 (f) | Aceptado en la verificación de la corrección de T-46: era un hermano, no PARADA |
| `sinComentarios` y el texto entre llaves que no es `JsxText` | Dos filas de 5 (a), para el retiro de compatibilidad e higiene |
| El foco en `<body>` al saltar a otra clase sin el detalle en la caché | Fila de 5 (a). Es anterior a 01g2 y está en `ClaseLayout` ("No se toca") |
| N-01 (el ajuste de un atributo del `iframe`) | Fila de 5 (a) y regla para la comprobación humana (5 (f)) |
| Las erratas de los hashes abreviados del tester (C-39 «…0aba»; el plan «…c8bc8a») | Sin efecto: los archivos tienen el hash correcto. Va en la medición |

### Para el humano
- **Una propuesta de regla, para que M-01 no se repita** (la decides tú): en toda subentrega que agrega o cambia archivos de producción del frontend, la selección de las rondas suma las pruebas que leen todo `src/`. Hoy son 36, buscadas por grep de `import.meta.glob("/src/**`. Con eso, la suite completa del cierre deja de ser el primer lugar donde se ve un comentario o un literal que una prueba de otro encargo prohíbe. El costo son unos segundos por ronda: son pruebas estáticas.

### 5. Para el cierre: textos listos para copiar

#### (a) `docs/ESTADO.md` §3
**Destinos que cambian.** Se cambia solo la celda de "Destino" de cada fila, que se identifica por su inicio. Va un texto por línea.
- Fila «| ENVIVO-01d (para la enmienda de 01g2): una fila con `duracionSegundos: null`»:
> **01g2, hecho (DH-36 a, decisión del humano del 2026-11-30):** sin duración conocida, la fila dice solo «Grabada el {fecha larga con año}, {hora}», nunca «0 minutos» (GR-07 y GR-08; `detalleDeLaGrabacion` y `textoDeDuracionDeGrabacion`, VIVO-1G2-17 (a) y (b))
- Fila «| ENVIVO-01g1 (observación del tester): `proximaClaseEnVivoSchema`»:
> El retiro de compatibilidad e higiene antes de DEPLOY (DH-37 a, decisión del humano del 2026-11-30: no entró en 01g2; tocaría `shared/`, el servidor y los inicios, con las dos suites)
- Fila «| ENVIVO-01h2 (desviación del programador, segunda vez tras 01h): VIVO-1F27 (b)»:
> **01g2, hecho (2026-11-30):** VIVO-1F27 (b) lee los nodos `JsxText` con el analizador de TypeScript (`textosSueltosEnJsx`, de `frontend/src/test/textos-sueltos-en-jsx.ts`; T-46 y M-01), con ocho casos de control; ya no toma por texto lo que hay dentro de una interfaz, un `type`, un `import` o un genérico, y VIVO-1G2-18 (f) usa la misma función. El orden de `SelectorDeInvitadosProps` ya no hace falta; no se tocó
- Fila «| ENVIVO-01h2 (detalle menor del manager): en `frontend/src/features/envivo/data.ts:161`»:
> **01g2, hecho (2026-11-30):** el comentario «Los campos que pinta el formulario de una sala.» quedó encima de `CAMPOS_PINTADOS_DE_LA_SALA`, a quien describe

**Filas nuevas.** Van al final de la tabla, una por línea.
> | ENVIVO-01g2 (R-28): la rama `video` del reproductor (nuestra copia, con la renovación de DH-09 a) solo se probó con eventos simulados en jsdom; ninguna grabación tendrá copia hasta el adaptador del MP4. Esa subentrega trae su punto de comprobación humana: un video que pasa de 5 minutos y se pausa más de 5 minutos | La subentrega del adaptador del MP4 | `docs/trabajo/ENVIVO-01-clases-en-vivo/plan.md`, §E-01g2.7 |
> | ENVIVO-01g2 (DH-34 a, decisión del humano del 2026-11-30): «Descargar» en la fila de una grabación con copia (`descargable`), con su ruta (`POST …/grabaciones/:grabacionId/descarga`) en el servidor y en `shared/`; es el único cambio de pantalla de esa subentrega | La subentrega del adaptador del MP4 | `plan.md`, §E-01g2.8 |
> | ENVIVO-01g2 (R-27): las grabaciones no tienen subtítulos ni transcripción, ni con el reproductor del proveedor ni con el `<video>` de nuestra copia; quien no oye no tiene alternativa. El PRD no lo pide | El encargo de UX | `plan.md`, §E-01g2.7 |
> | ENVIVO-01g2 (observación (i) del programador): al saltar con el historial a una sección de otra clase cuyo detalle no está en la caché, `ClaseLayout` pinta «Cargando», la sección se monta de nuevo y el foco que estaba dentro de ella (en Recursos: los bloques de recursos y el de grabaciones) cae en `<body>`. Con el detalle en la caché, la vista se conserva y el foco va al `h2` del bloque (VIVO-1G2-10 (c)). Es anterior a 01g2; arreglarlo toca `ClaseLayout` | El encargo de UX (foco al navegar con teclado) o el retiro de compatibilidad e higiene antes de DEPLOY | `plan.md`, §E-01g2.6 (VIVO-1G2-10); `revision.md`, "Verificación de la corrección por la PARADA — ENVIVO-01g2" |
> | ENVIVO-01g2 (T-46, vecino): `sinComentarios` de `frontend/src/features/envivo/estatico-01f.test.ts` (la usan VIVO-1F27 (a) y (c) a (g) y los atributos de (b)) puede tapar el resto de una línea si un `//` cae dentro de una cadena o de una expresión regular que no va detrás de `:` ni de comillas. Hoy no tapa nada. Leer los comentarios con el analizador de TypeScript, como los textos del JSX | El retiro de compatibilidad e higiene antes de DEPLOY | `revision.md`, "Verificación de la corrección de T-46 — ENVIVO-01g2" |
> | ENVIVO-01g2 (observación del tester, ronda 2): VIVO-1F27 (b) no ve un texto escrito como cadena dentro de llaves en el JSX (`<p>{"Texto"}</p>`), porque no es `JsxText`; la expresión anterior tampoco lo veía. Si se quiere cerrar, que la regla cuente también la cadena con letras que es hija directa de una expresión de JSX, con su caso de control | El retiro de compatibilidad e higiene antes de DEPLOY | `reporte-tester.md`, "ENVIVO-01g2 · Ronda 2" |
> | ENVIVO-01g2 (N-01 del manager, aprobado por el humano el 2026-11-30): si la comprobación humana muestra que el reproductor del proveedor no tolera un atributo del `iframe` (`sandbox="allow-scripts allow-same-origin"` o `referrerPolicy="no-referrer"`, en `ATRIBUTOS_DEL_REPRODUCTOR` de `features/clases/data.ts`), el arquitecto propone el ajuste con su riesgo, lo decide el humano y lo verifica el manager; no va por el carril trivial. Quitar el `sandbox` o mandar el referrer cambia lo que el proveedor puede hacer o saber desde la página | La comprobación humana de 01g2; si queda pendiente, la enmienda de arranque de 01e | `plan.md`, §E-01g2.7; `revision.md`, "Revisión de la enmienda de arranque de 01g2" (N-01) |
> | ENVIVO-01g2 (para la enmienda de 01i): la lista de grabaciones del administrador cuelga del mismo prefijo `CLAVE_PREFIJO_DE_GRABACIONES` (`services/envivoService.ts`) con su propio segmento fijo (no `"clase"`), para que la lápida de una grabación invalide de una vez la lista del administrador y la de cada clase, y para que ningún id ocupe la posición de un segmento fijo (inventario (4)) | La enmienda de arranque de 01i | `services/envivoService.ts` (comentario de 01g2); `revision.md`, "Revisión final — ENVIVO-01g2" |

#### (b) Mensaje de commit propuesto
```
feat(envivo): ENVIVO-01g2, «Grabaciones» en Recursos con el reproductor del proveedor

Recursos de cada clase termina con «Grabaciones» para las tres perspectivas, también en una clase
archivada: las clases en vivo grabadas, de la más reciente a la más antigua y de 20 en 20, con la
fecha y la duración (sin duración conocida, solo la fecha; DH-36 a). «Ver grabación» pide a la API
cómo reproducirla: el reproductor del proveedor dentro de la página (iframe con sandbox y sin
referrer) con «Abrir en otra pestaña» siempre a la vista, o nuestra copia en <video> con la
renovación de la dirección al vencer (DH-33 a; sin datos reales hasta el adaptador del MP4). La URL
no queda en la caché. «Clases en vivo» remite a Recursos. Solo frontend: sin backend, shared ni
migración. VIVO-1F27 (b) lee el JSX con el analizador de TypeScript (src/test/textos-sueltos-en-jsx.ts;
T-46). Lista cerrada: recursos-03d, errores-ch3 (PARADA) y estatico-01f; C-37 a C-41. AGENTS.md:
el punto (7) de los inventarios. DESIGN.md: §7.30 y §7.35. Tester: r1 ROTO (T-46), r2 RESISTE.
```

#### (c) Resumen para el humano (máximo 15 líneas; para usar cuando M-01 quede cerrado y mi corrida completa lo confirme)
> **ENVIVO-01g2, lista para tu comprobación y el commit.**
> 1. En Recursos de cada clase aparece al final «Grabaciones»: las clases en vivo grabadas, de la más reciente a la más antigua, con su fecha y su duración.
> 2. «Ver grabación» abre el reproductor del proveedor dentro de la página. Debajo siempre están el aviso y «Abrir en otra pestaña», por si el recuadro se ve en blanco.
> 3. Lo ven el alumno, el maestro y el administrador, también en una clase archivada. Se pueden abrir varias a la vez.
> 4. La página «Clases en vivo» dice que las grabaciones están en Recursos y lleva ahí con «Ir a Recursos».
> 5. Cuando llegue el MP4, la misma fila mostrará nuestro video sin cambiar la pantalla. Ya está construido, pero no se puede ver en tu navegador hasta entonces.
> 6. El programador se detuvo una vez, como manda el plan, por una prueba que el plan no había previsto. Por eso se agregó a `AGENTS.md` el punto (7) de los inventarios, con tu autorización.
> 7. El tester hizo dos rondas. Encontró un caso, en una regla de las pruebas (no en la pantalla), y quedó corregido. La segunda ronda no encontró nada.
> 8. Pruebas completas de la pantalla en verde: 416 archivos y 9792 casos. El servidor no cambió.
> 9. Falta tu comprobación en el navegador: 7 puntos con una grabación real. Cuenta hasta 20 minutos de espera antes, fuera de los 10 minutos de la comprobación.
> 10. Lo pendiente quedó anotado con su destino: el adaptador del MP4 («Descargar» y la prueba del video), el encargo de UX (subtítulos y el foco) y la limpieza antes de DEPLOY.

#### (d) La medición de la subentrega (para `docs/ESTADO.md` §6)
| Concepto | Valor |
|---|---|
| Rondas del tester | r0 (C-37, C-38 y C-39), r0 bis (C-40), r1 **ROTO** (T-46, baja), C-41 (el tester ajusta su propia `*.ataque` de la r1 a la corrección del plan, sin cambiar casos, títulos ni aserciones; no es ronda de ataque) y r2 **RESISTE**. Son 2 rondas de ataque |
| Rondas extra por hermanos o estados vecinos | **0.** T-46 no era vecino de un hallazgo anterior: era la expresión literal del plan. Su vecino (el `type` de un `import`, M-01) lo detecté yo en la corrección del plan, antes de que el programador la aplicara. El hermano en el código (VIVO-1G2-18 (f)) lo corrigió el programador en la misma corrección. La r2 no encontró nada |
| Resúmenes devueltos | 0 de 2 (la implementación y la corrección de T-46). **La revisión final, devuelta una vez (M-01):** un comentario con «Ocultar» rompe V-17 de `components/layout/estatico-r1.ataque`, que no estaba en la selección de las rondas |
| PARADAS | **1, del programador:** CH3-B01 de `errores-ch3.test.ts` fija el conjunto exacto de claves de `MENSAJES_POR_CODIGO_DE_CLASES`, y la prueba no estaba en la lista cerrada. Se corrigió el plan: número 23, opción (a) |
| Decisiones llevadas al humano | La enmienda de arranque, con GR-01 a GR-18 en bloque, DH-33 a DH-38 (todas las recomendadas) y el texto de `DESIGN.md`. La corrección por la PARADA, con el punto (7) de los inventarios en `AGENTS.md`. La segunda corrección por T-46 |
| Enmiendas del plan | La enmienda de arranque (3067 líneas) y tres correcciones: por la PARADA (3093); por T-46 (3141, devuelta con M-01); y por T-46 y M-01 (3183, `6a19fb2c…dc10`) |
| Interrupciones | **2 hoy por el límite de uso.** En 01g2, el tester antes de C-41: se reanudó sin ninguna edición a medias, y el orquestador lo comprobó con los hashes. La otra, el programador a media corrección de T-45, es de 01d y ya está en su fila |
| Desviaciones de proceso | **Del programador:** `reproductor-01g2.test.tsx` no se vio en rojo antes de los componentes; lo cubren las mutaciones. **Del tester:** erratas en los hashes abreviados de sus reportes (C-39 «…0aba» en la r0 bis; el plan «…c8bc8a» en la r2), sin efecto en los archivos. **Del plan:** el caso de control 6 se contradice con la regla general de los casos 1 a 6; se siguió la regla general. **Mías:** en la revisión de la enmienda di por buena la lista cerrada sin buscar las pruebas que fijan el conjunto exacto de un mapa, y de ahí vino la PARADA. Tampoco probé la expresión literal de VIVO-1F27 (b) con una interfaz de una línea ni con la llave sangrada, y de ahí vino T-46 |
| Cambio de reglas | `AGENTS.md`, "Inventarios del plan, por subentrega", punto (7): las pruebas que fijan el conjunto exacto de claves, códigos, textos, campos o exportaciones de un mapa que el encargo cambia, buscadas por grep. Viene de la PARADA de esta subentrega (`33a8ec07…5f29`) |
| Incidentes | ninguno |

#### (e) `CLAUDE.md` al cierre de 01g2 (§E-01g2.8)
`CLAUDE.md` está en "No se toca": lo aplica el orquestador con la autorización del humano, con anclas que aparecen una sola vez (comprobado con `grep -c` sobre `ee986922…1689`). `ESSENTIALS`, `ARCHITECTURE` y PRD no cambian hasta el cierre de 01i (§E1.10).
1. **La fila del módulo `clases`.** El texto «Recursos (de aprendizaje y del docente, por tema, con comentarios, adjuntos y edición)» pasa a:
> Recursos (de aprendizaje y del docente, por tema, con comentarios, adjuntos y edición; al final, «Grabaciones»: las clases en vivo grabadas, de 20 en 20, con el reproductor del proveedor dentro de la página y «Abrir en otra pestaña», o nuestra copia en `<video>`; ENVIVO-01g2)
2. **`services/envivoService.ts`.** Después de «y las salas del administrador con sus invitables (`claveSalas`, `claveSala`, `CLAVE_CLASES_INVITABLES`, `clavePersonasInvitables`)» se agrega:
> , las grabaciones de una clase y su prefijo (`CLAVE_PREFIJO_DE_GRABACIONES`, `claveGrabacionesDeClase`) y la reproducción de una grabación (`CLAVE_REPRODUCCION_DE_GRABACION`; ENVIVO-01g2)
3. **Una ubicación para `src/test/`.** Una viñeta nueva en "Ubicaciones compartidas", justo antes de la que empieza con «- `app/` — rutas, layouts, guardas por rol»:
> - `test/` — el apoyo de las pruebas, que la aplicación nunca importa: `setup.ts` (la preparación de Vitest) y `textos-sueltos-en-jsx.ts` (`textosSueltosEnJsx`: los textos sueltos de un `.tsx`, los nodos `JsxText` con alguna letra, leídos con el analizador de TypeScript; la usan `features/envivo/estatico-01f.test.ts`, `features/clases/traduccion-01g2.test.ts` y sus ataques; ENVIVO-01g2)
4. **La fila del módulo `envivo`.** Esta no la pide §E-01g2.8, pero desde 01g2 su última frase es falsa. El texto «Las grabaciones y las clases vinculadas llegan con las subentregas de grabaciones» pasa a:
> La página «Clases en vivo» remite a «Grabaciones», que vive en `clases` (al final de Recursos; ENVIVO-01g2); las clases vinculadas y las grabaciones del administrador llegan con sus subentregas

#### (f) La comprobación humana de 01g2 (§E-01g2.7)
Son 7 puntos y máximo 10 minutos. La hace el humano en su navegador, con la cuenta de prueba del proveedor, aprobada solo para desarrollo. Ningún agente abre un navegador ni llama al proveedor. Es lo único que las pruebas no pueden ver, porque todas usan dobles: la primera grabación real del proveedor dentro de la plataforma.

**Antes, y fuera de los 10 minutos:**
- **Datos.** En `campus_dev`, una clase activa con un maestro y un alumno inscrito (las cuentas de prueba de siempre).
- **Servidores.** Los levanta el humano, en una sola copia de trabajo: los servicios de `infra/` (`docker compose up -d`), la API (`npm run dev` en `backend/`), el worker (`npm run dev:worker`, que corre el sondeo cada 10 minutos) y el frontend (`npm run dev` en `frontend/`).
- **La grabación.** Como maestro, en «Clases en vivo» de esa clase, «Iniciar ahora». El aula graba sola desde que empieza (`autoStartRecording`). En el aula, hablar o compartir pantalla unos 2 minutos y terminar la reunión.
- **La espera.** El proveedor publica la grabación en unos 4 minutos, y el sondeo la registra en su siguiente corrida. **Cuenta hasta 20 minutos entre terminar la reunión y empezar la comprobación.**
- La rama `video` no se comprueba: no hay datos posibles hasta el adaptador del MP4 (R-28).

**Los 7 puntos:**
1. Como maestro, en Recursos de la clase: al final aparece «Grabaciones» con una fila. La fila lleva el título de la clase en vivo y «Grabada el …» con la fecha y la hora correctas, y una duración creíble (nunca «0 minutos»).
2. «Ver grabación»: el reproductor del proveedor aparece dentro de la página, y la grabación se ve y se oye. Debajo están el aviso «Si el reproductor no carga, ábrelo en otra pestaña.» y «Abrir en otra pestaña».
3. «Abrir en otra pestaña»: la misma grabación se abre en una pestaña nueva y se reproduce.
4. La pantalla completa desde el reproductor incrustado funciona (el `iframe` lleva `allow="fullscreen"`).
5. Como alumno inscrito: ve la misma fila, y «Ver grabación» se reproduce.
6. A 360 px de ancho (o en el celular): el reproductor cabe a lo ancho sin desplazamiento horizontal, el botón va debajo del título y el enlace se lee.
7. En «Clases en vivo» de la clase: la nota «Las grabaciones de esta clase están en Recursos.» y el enlace «Ir a Recursos», que lleva a Recursos.

**Si la grabación no llega:**
- **No aparece en el panel del proveedor:** a los 30 minutos, se espera más o se graba otra. No es una falla de 01g2.
- **Aparece en el panel, pero no en Recursos:** si el worker está encendido y a los 10 minutos más la grabación no está en Recursos, se detiene la comprobación y se anota «no verificada: la grabación no llegó a la plataforma», con la hora. El orquestador revisa el log del worker (`sondeo_de_grabaciones_fallido` o `grabaciones_descartadas`, sin datos de la cuenta) y lo lleva al arquitecto antes del commit.

**Si el reproductor no se ve:**
- **El punto 2 da un recuadro en blanco o un error del proveedor:** se anota tal cual (la página no lo puede detectar) y se sigue con el punto 3.
- **El 2 falla y el 3 pasa:** el reproductor del proveedor no tolera algún atributo del `iframe` (`sandbox` o `referrerpolicy`). Nadie lo cambia por su cuenta. Por N-01, aprobado por el humano, el arquitecto propone el ajuste con su riesgo, lo decide el humano y lo verifica el manager; no va por el carril trivial. Si el humano no lo quiere resolver en 01g2, el commit sale igual, porque el enlace a la otra pestaña ya da la grabación, y queda la fila N-01 de 5 (a).
- **El 2 y el 3 fallan:** es del proveedor o de la grabación, no del `iframe`. Se anota y se lleva al arquitecto antes del commit.

**Lo demás queda «no verificado por decisión del humano, cubierto por pruebas automáticas»:** los errores, el foco, la paginación, dos grabaciones abiertas, la URL que no se guarda, el administrador y la clase archivada.

### Lo que no pude verificar
- **El reproductor real del proveedor dentro de un `iframe` con `sandbox` y sin referrer:** es la comprobación humana (f). Las pruebas usan dobles.
- **`origin/main`:** no hice `git fetch`. La rama sale de `9271877`, con 01d en `2d0cb34`.

## Revisión final (segunda) — ENVIVO-01g2 (2026-11-30)
Veredicto: **APROBADO.** M-01 está cerrado y nada bloquea la comprobación humana ni el commit de 01g2.

**Las corridas.** Las hice desde `frontend/`, una a la vez, sin Docker. Antes comprobé que no había ningún `vitest` vivo. No leí ningún `.env*` ni llamé al proveedor.

| Qué | Salida | Última línea |
|---|---|---|
| `npm run lint` | 0 | `> tsc -b` |
| `npm run build` | 0 | `✓ built in 853ms`. `dist/` sigue sin `textos-sueltos`, `createSourceFile` ni `JsxText` |
| `npm run test` (suite completa) | 0 | `Test Files  416 passed (416)` · `Tests  9792 passed (9792)` · `Duration  592.63s` |

Las cifras son las mismas que en mi primera corrida: 416 archivos y 9792 casos. Ahora V-17 está en verde.

**La corrección de M-01:**
- **El cambio.** Lo comparé contra la copia previa del programador (`programador-01f/fila.m01.antes`, hecha después de mi revisión). El `diff` da una sola línea, la 30 de `fila-de-grabacion.tsx`: «Ocultar grabación» pasa a `TEXTOS_GRABACIONES.ocultar`. En producción ya no queda ningún `Ocultar` en un `.tsx`.
- **Nada más cambió.** Desde mi revisión anterior, el único archivo modificado en `frontend/src`, `docs/DESIGN.md`, `AGENTS.md` y `CLAUDE.md` es `fila-de-grabacion.tsx` (`find -newer` contra mi copia de aquel momento).
- **Hashes, iguales a los de la primera revisión:**
  - `DESIGN.md` `7074b2c5…6990`, `AGENTS.md` `33a8ec07…5f29` y el plan `6a19fb2c…dc10` (3183 líneas);
  - `src/test/textos-sueltos-en-jsx.ts` `927fdf07…1959`;
  - las 4 `*.ataque` nuevas (`2df2b331…15aa`, `170e7474…c8b7`, `dd76bda7…adc7`, `81983774…123f`) y las 4 C-n (`defdd404…ca8b`, `2d16cfbb…f816`, `2253a061…0fba`, `aea31ed1…d3bd`);
  - `*.ataque`: 345, las 341 de git más las 4 nuevas.
  - `components/layout/estatico-r1.ataque.test.ts` sigue idéntico a `2d0cb34`: se corrigió el código, no la prueba.
- **"No se toca" sigue intacto:** `git diff --quiet 2d0cb34` sobre `backend`, `shared`, `infra`, `.claude`, `CLAUDE.md`, ESSENTIALS, ARCHITECTURE y PRD da 0. En `frontend/` siguen los mismos 15 archivos modificados de git y los mismos sin seguimiento.
- **Los hermanos del programador** (su tabla contra las pruebas que leen todo `src/`):
  - coinciden con el código: ningún otro literal prohibido en los archivos de 01g2;
  - V-06 sigue en 112, el número que fija C-40;
  - su selección ampliada (359 archivos y 7857 casos) es un subconjunto de mi corrida completa, en verde.
  - No hizo falta ronda del tester: el cambio es un comentario y no cambia la conducta.

**Los textos de cierre de la sección anterior siguen valiendo tal cual, con una sola cifra que cambia:**
- **5 (a), `ESTADO.md` §3:** sin cambio.
- **5 (b), mensaje de commit:** sin cambio. No lleva cifras, y M-01 no cambia nada de lo que describe.
- **5 (c), resumen para el humano:** sin cambio. Sus «416 archivos y 9792 casos» quedan confirmados.
- **5 (d), medición:** cambia la fila "Resúmenes devueltos". Queda así:
> | Resúmenes devueltos | 0 de 3 (la implementación, la corrección de T-46 y la de M-01). **La revisión final, devuelta una vez (M-01):** un comentario con «Ocultar» rompía V-17 de `components/layout/estatico-r1.ataque`, que no estaba en la selección de las rondas; se corrigió con una línea y la segunda revisión final quedó en verde, sin ronda del tester |
- **5 (e), `CLAUDE.md`, y 5 (f), comprobación humana:** sin cambio.
- **La propuesta de regla de "Para el humano"** (sumar a la selección de cada ronda las 36 pruebas que leen todo `src/`) sigue en pie. La decide el humano.

## Revisión de la enmienda de arranque de 01e — ENVIVO-01 (2026-12-01)
Veredicto: **CAMBIOS REQUERIDOS (M-01 y M-02).**
- M-01 es de fondo y su remedio es pequeño: dos borrados definitivos a la vez pueden dejar una grabación huérfana.
- M-02 es la selección del backend.
- Lo demás está bien hecho: el orden de bloqueo de vincular, quitar y registrar, la carrera de 01d, el corte a 01e2, la autorización, el acceso a datos y las listas cerradas con sus anclas.

**Verificación propia**
- **El plan:** 3638 líneas, SHA-256 `40a610bcd1cf75ed238c2da69b36dacf158a7eaed2d0ee7fd53a123b3208c33e`. Frente a la copia previa (`6a19fb2c…dc10`, 3183 líneas), `git diff --no-index -U0` da **8 hunks**, iguales a los de `aprobacion.md`:
  - la línea de estado;
  - §E-01e (líneas 14 a 465);
  - seis marcas de una línea que remiten a §E-01e: la nota de §E-01d.8, la pregunta de 01e, §D-3, §D-4, la subentrega 01e y las pruebas requeridas.

  Fuera de §E-01e no se borra nada.
- **El código:** lo leí en `e615c70` (HEAD): `bloqueo-clase.ts`, `borrado-de-clase.ts`, `grabaciones.ts` (`registrarGrabaciones`, `tomarClasesParaRegistrar`, `borrarGrabacion`), `clases-archivadas.ts`, `duplicado-de-clase.ts`, `workers/envivo.ts`, `enTransaccion` y `traducirErrorDeTransaccion`, la migración de 01b y `schema.prisma`.
- No corrí suites: es revisión de plan.

### Problemas que bloquean
#### M-01 — El borrado definitivo decide «se conserva» sin tomar las grabaciones: dos borrados a la vez dejan una huérfana, y con la ruta 17 puede formarse un ciclo
**Dónde:** §E-01e.4 («Borrado», pasos 1 y 4, y `clasificarGrabacionesDeClase`) y la tabla «quién toma qué» de §E-01e.3.

**El caso, en `READ COMMITTED`:**
- La grabación G la muestran X e Y; por ejemplo, el origen y su vinculada, archivadas las dos al cerrar el ciclo.
- El administrador borra X e Y casi a la vez, en dos pestañas o seguidas. Cada borrado puede durar hasta 30 s.
- El borrado de X solo toma la fila de X (`FOR UPDATE`) y el de Y solo la de Y, así que no se esperan.
- Cada uno clasifica G antes de su cascada y ve la referencia de la otra clase, todavía sin borrar: los dos dicen «se conserva».
- Las dos cascadas quitan las dos referencias. G queda `pendiente`, sin referencias y, si su sesión era de X o de Y, con `sesion_id` nulo.
- Es justo la «sin sesión» huérfana que §E-01e.4 promete que no queda («Ninguna "sin sesión" huérfana de más») y la última aserción de VIVO-1E09.
- Con una `lista`, además, su objeto nunca iría a `BORRAR_OBJETOS`.
- Es un sesgo de escritura clásico: ningún bloqueo del plan lo impide.

**El vecino del mismo mecanismo, la ruta 17 contra el borrado:**
- `borrarGrabacion` toma G (`updateMany`) y después borra las referencias de G en todas las clases.
- La cascada del borrado de X borra la referencia (X, G) y, por `ON DELETE SET NULL` de `grabaciones.sesion_id`, actualiza G cuando G es de una sesión de X y se conserva.
- El plan no fija el orden entre esos dos efectos de la cascada. Si el borrado bloquea (X, G) y después espera G mientras la ruta 17 tiene G y espera (X, G), se forma un ciclo: `40P01`, que es un 500.
- La tabla de §E-01e.3 no incluye la ruta 17.

**Por qué importa:**
- DH-10 (a) dice «se borra la que ninguna otra clase muestra».
- §E-01e.4 dice que no queda ninguna grabación huérfana.
- Los puntos de ataque piden «ningún 500, `40P01` ni `23503`» (PA-07).
- El carril es sensible.

**Qué se espera:**
- Cada borrado toma **las filas de las grabaciones de la clase** (las de sus referencias y las de sus sesiones, sin lápidas) en **orden de `id`**, en **una** sentencia con `ORDER BY id FOR NO KEY UPDATE`, justo después de la fila de la clase y antes de clasificar y de la cascada.
  - La lectura de las «compartidas» (el paso 3 de la clasificación) es una sentencia posterior, así que el segundo borrado ve la referencia que el primero ya quitó y vuelve lápida a G.
  - No debe ser un `updateMany`, porque no fija el orden de las filas.
  - `FOR NO KEY UPDATE` no choca con los `FOR KEY SHARE` de las llaves foráneas de la copia del vínculo y del registro.
  - Con las grabaciones tomadas antes de tocar las referencias, la ruta 17 y la cascada ya no pueden cruzarse.
- La tabla «quién toma qué» suma la ruta 17: toma G y después las referencias, y no toma clases.
- Un caso nuevo, por ejemplo VIVO-1E15, con `formadasDetrasDe` sobre la fila de G:
  - dos borrados de X e Y que comparten G, en los dos órdenes: G queda como lápida, sin referencias, y sin `40P01`;
  - la ruta 17 y el borrado de la clase de la sesión de G, compartida con su vinculada, en los dos órdenes: un solo resultado, sin `40P01` ni 500.
- El inventario (1) revisa la sentencia nueva contra E6 de `bloqueo-usuario`, que no cambia si vive en `grabaciones.ts` o en `borrado-de-clase.ts`, y contra `temas-01a-r1:985` (no es `FOR KEY SHARE`).
- La forma exacta la decide el arquitecto. El resultado es el que pido arriba.

#### M-02 — La selección del backend deja fuera pruebas que el propio plan nombra como vigiladas
**Dónde:** §E-01e.8, «Pasos», 4 (la línea de `backend/`) contra «Vigiladas que aplican a lo nuevo» de §E-01e.6.

**El problema:** las vigiladas incluyen pruebas que la selección no corre:
- `calificaciones-estatico` (CAL-1A18);
- `foros-estatico` (FORO-1A51 y 1A53);
- `muro-c-r1.ataque` (la línea 633);
- `arquitectura-cuentas-r1.ataque`.

Las cuatro leen `src/`, y la selección no las alcanza: empieza por `test/envivo`, `test/borrado` y una lista de archivos. De las 45 pruebas del backend que leen el código (`readdirSync`, `readFileSync` o `printRoutes`), **32 quedan fuera** de la selección. Es la misma clase de omisión que M-01 de la revisión final de 01g2: la suite completa del cierre sería el primer lugar donde se ve.

**Qué se espera:** la selección del backend suma, como mínimo, las vigiladas que el plan nombra. Lo mejor es que sume las 45, buscadas por grep, con el mismo criterio que la regla nueva de "Suites por ronda" para el frontend. La regla de `AGENTS.md` habla del frontend; extenderla al backend lo decide el humano ("Para el humano").

### Problemas que no bloquean
- **N-01 · La tabla «quién toma qué» de §E-01e.3 debe nombrar a todos los que escriben en una clase, para que «ningún par forma ciclo» quede escrito.** Lo revisé en el código y no hay ciclo:
  - `archivarClase` y `restaurarClase` son un solo `UPDATE` de la fila de la clase (`FOR NO KEY UPDATE` implícito) y no toman nada más.
  - El duplicado toma la original `FOR SHARE` y después cuentas de maestros. No toca vínculos ni grabaciones.
  - Unirse con código toma la clase `FOR SHARE`.
  - Toda escritura de contenido toma solo su clase con `bloquearClase`.
  - Ninguno toma una segunda clase ni una grabación.

  Que la tabla los sume en una fila («una sola clase, nada después»), junto con la ruta 17 de M-01.
- **N-02 · El cuarto intento lanza un `Error` simple.**
  - Se propaga bien: en `workers/envivo.ts` el registro está fuera del `try`, que solo atrapa `ENVIVO_NO_DISPONIBLE`, así que pg-boss reintenta el sondeo.
  - No deja nada a medias: la marca se lanza antes del `createManyAndReturn`, `traducirErrorDeTransaccion` la deja pasar y la transacción se revierte.
  - Las páginas anteriores ya confirmadas son idempotentes (`skipDuplicates` y `ON CONFLICT DO NOTHING`).
  - Aun así, `CLAUDE.md` pide que `adapters/` lance `AppError`. Lo que se espera es un `AppError` con su código (por ejemplo, `REGISTRO_SIN_CONVERGER`, 500), sin datos de la cuenta en el mensaje, o la razón escrita en el plan.
- **N-03 · DH-40 (a) dice «Así 01e queda completa, como en tu orden (01e → 01i)».** No es exacto: el corte **cambia el orden que fijó el humano** (01d → 01g2 → 01e → 01i → 01d2 → Enmienda 10).
  - Con (a) queda 01e → **01e2** → 01i.
  - Con (b), 01e → 01i → **01e2** → 01d2.

  El texto llano de abajo ya lo dice así. Que el arquitecto corrija la frase de §E-01e.9.
- **N-04 · VC-01:** «Una clase no puede recibir de sí misma.» dice qué pasó, pero no qué hacer (DESIGN.md §9). Sugiero «Una clase no puede recibir de sí misma. Elige otra clase de origen.». VC-02 está bien. Los dos van en tuteo y sin tecnicismos. Lo decide el humano al aprobarlos.

### Lo que revisé y está bien (los siete puntos del encargo)
1. **Orden de bloqueo y carreras.** Todos toman primero las clases, en orden de `id`:
   - vincular, con `bloquearClase` de las dos;
   - quitar, solo la que recibe;
   - el registro, `FOR SHARE`, en una sentencia ordenada;
   - el borrado, `FOR UPDATE`.

   Lo comprobé caso por caso:
   - **Las cadenas a la vez** (A→B con B→C, A→B con C→A, A→B con B→A) comparten una clase y quedan en serie. La segunda relee con sus clases tomadas y responde `VINCULO_EN_CADENA`.
   - **Un `PUT` que cambia de origen** sin tomar el viejo no forma ciclo con el borrado del viejo: la cascada vuelve a evaluar la fila del vínculo.
   - **La carrera de 01d queda cerrada en sus dos órdenes:**
     - en (a), el `PUT` espera a O y su copia ve a G confirmada;
     - en (b), la segunda lectura ve a V sin tomar y el registro reintenta.

     El reintento no escribe nada antes de revertir.
   - **El nivel:** todo sigue en `READ COMMITTED`, salvo la lista 19 y el conteo, que van en la instantánea única.
   - **La sesión que desaparece** da un solo resultado en los dos órdenes, también con vinculadas.
2. **El borrado contra la migración de 01b:**
   - Las referencias caen en cascada por `clase_id`. `sesion_id` pasa a nulo (`SET NULL`).
   - El `CHECK` `estado <> 'lista' OR tamano IS NOT NULL` deja pasar la lápida con `tamano` nulo.
   - Se cumplen DH-10 (a), DH-28 (a) y la decisión del 2026-11-30: no se llama al proveedor y solo nuestra copia va a `BORRAR_OBJETOS`.
   - La cola va en la misma transacción. `cancelarVarios` con `{ sql }` ya existe.
   - El conteo trae dos cifras y la confirmación no cambia (`decidirBorrado` solo pide `confirmado`).
   - El cambio a VIVO-1D09 es coherente con DH-10: en los dos órdenes queda una lápida.
   - Lo único que falta es M-01.
3. **El corte a 01e2:**
   - Son 30 archivos sin los recursos compartidos y unos 38 con ellos: más de 30 por conteo, no por tema.
   - 01e queda coherente: no deja nada a medias en el código, y 01e no depende de 01e2.
   - El cambio de orden va en N-03 y en el texto llano.
4. **Autorización:**
   - Las rutas 19 a 21 van por `protegido()`, con la cadena completa y solo para el administrador.
   - Los casos son 401, la contraseña pendiente, el alumno restringido, el estudiante y el maestro (`ROL_NO_PERMITIDO`), la clase inexistente con el mismo cuerpo que una ajena, el `:claseId` mal formado, y la archivada (`PUT` cerrado y `DELETE` abierto).
   - Ningún cuerpo lleva `estadoPago`, `accesoRestringido` ni datos del proveedor.
   - La matriz de archivadas valida el cuerpo dentro del manejador, después del sexto paso, como `PUT /api/admin/clases/:claseId`.
5. **Consultas sanas:**
   - Cada consulta nueva encaja en un índice de la migración de 01b, una por una (tabla de §E-01e.7).
   - `clases_vinculadas` va por llave primaria y por `origen_id`.
   - `grabaciones_de_clase` va por llave primaria `(clase_id, …)` y por `grabacion_id`.
   - `sesiones_en_vivo` va por `clase_id`, y `grabaciones` por `sesion_id` y por llave primaria.
   - No hay N+1. La lista 19 se pagina por llave.
   - Las dos lecturas sin paginar son de una sola clase, con R-12. La sentencia que pido en M-01 va por llave primaria.
   - **No hace falta índice nuevo, así que no hay PARADA.**
6. **Listas cerradas, C-n e inventarios, con mi propio grep:**
   - Todas las anclas aparecen una vez y en las líneas que dice el plan: `      archivos: 1,` en `borrado-de-clase` y en `borrado-duplicado-r1` (256); `sinCola`, `comprobarSinSesion` y sus dos llamadas (759 y 803); la línea 65 de la matriz; `archivos: 5,` en r1 (150), r2 (146) y r3 (141 y 465, con la de dos líneas que la distingue); `archivos: 2,` (118); y las de C-42, C-43 y C-44.
   - Las cuatro entradas de C-42 caen en su lugar alfabético: comprobé la línea siguiente de cada ancla.
   - Los dobles del conteo del frontend son los cinco archivos del plan. Las demás respuestas del conteo en `clases-admin-01c.test.tsx` son errores.
   - Las llamadas directas a `borrarClaseDefinitivamente` son solo las de VIVO-1D09.
   - Inventario (7): ninguna prueba fija las claves de `CODIGOS_ENVIVO` ni las exportaciones de `shared/src/index.ts`, y ningún mapa del frontend tiene tipo exhaustivo `Record<CodigoEnVivo, …>`. `AppError.codigo` es `string`.
   - La selección del frontend suma las 36 que leen `src/`, como manda la regla nueva. La del backend es M-02.
7. **DH-39 y DH-40:**
   - Las opciones están completas y la recomendación está razonada.
   - El ejemplo de DH-39 es correcto: como se prohíben las cadenas, (a) y (b) solo difieren en un vínculo ya quitado.
   - VC-01 y VC-02 siguen el tono, con la sugerencia de N-04.

### Para el humano
- **Extender al backend la regla de "Suites por ronda" de 01g2:** que la selección de cada ronda sume las pruebas del backend que leen el código (hoy 45, por grep de `readdirSync`, `readFileSync` y `printRoutes`). Viene de M-02. Lo decides tú.
- **El texto llano de abajo está listo.** Las correcciones de M-01 y M-02 no lo cambian: son internas.

### Texto llano para el humano (para cuando el arquitecto corrija M-01 y M-02)
**Qué trae 01e**
- El administrador podrá **vincular** una clase a una clase de origen y **quitar** ese vínculo. Por ahora solo con la API: la pantalla llega con 01i.
- **Al vincular,** la clase que recibe ve las grabaciones que el origen ya muestra. Después, cada grabación nueva del origen le llega sola.
- **Al quitar el vínculo,** conserva lo que ya recibió, pero lo nuevo ya no le llega.
- **Al borrar definitivamente una clase,** se quitan de la plataforma las grabaciones que solo ella muestra. Se conservan las que otra clase también muestra. **Nada se borra del proveedor.**
- No hay migración ni cambios de configuración.

**Qué no se ve todavía**
- No hay pantalla nueva. Si existe un vínculo, la clase que recibe ya ve en Recursos › «Grabaciones» lo del origen.
- El aviso de «Borrar definitivamente» no menciona las grabaciones hasta 01i, aunque ya las trata así.
- No hay comprobación en tu navegador en 01e. La primera es la de 01i.

**Los dos textos de error que apruebas (los verá el administrador en 01i)**
- VC-01: «Una clase no puede recibir de sí misma.» Sugiero agregar «Elige otra clase de origen.».
- VC-02: «Esta clase no recibe de ninguna clase de origen.»

**DH-39 · Qué recibe una clase al vincularla**
- El ejemplo: «Historia A» recibió grabaciones de «Historia B» mientras estuvieron vinculadas; luego quitaste ese vínculo. Hoy vinculas «Historia C» a «Historia A».
- **(a) Recomendada:** C recibe todo lo que A muestra hoy: lo grabado en A y lo que A recibió de B. Es lo que ya dice el plan aprobado («recibe lo ya grabado»), y C ve lo mismo que ve A.
- **(b):** C recibe solo lo grabado en las clases en vivo de A.
- En los dos casos, lo que A grabe después le llega a C.

**DH-40 · Cuándo van los recursos compartidos** (lo que publicas en la clase de origen y aparece también en sus vinculadas). Para no pasar de 30 archivos, salen de 01e a una subentrega propia, 01e2. **Esto cambia el orden que fijaste** (01d → 01g2 → 01e → 01i → 01d2):
- **(a) Recomendada: 01e → 01e2 → 01i → 01d2.** Así, cuando llegue la pantalla de vínculos (01i), los vínculos ya reparten grabaciones y recursos.
- **(b): 01e → 01i → 01e2 → 01d2.** Ves antes la pantalla de vínculos; los recursos compartidos llegan después.
- **(c): sin recursos compartidos.** El administrador publica el recurso en las dos clases. Cambia una decisión que ya aprobaste; solo si lo prefieres.

## Verificación de la corrección — enmienda de arranque de 01e (2026-12-01)
Veredicto: **CAMBIOS REQUERIDOS (M-03 y M-04).** Son dos arreglos literales y pequeños.
- **Cerrados:** M-01 (el diseño del bloqueo, comprobado par por par contra el código), M-02 (el criterio de la selección) y N-01 a N-04.
- **Lo que falla es la forma literal de dos cosas:**
  - la sentencia nueva no puede usar índices sobre `grabaciones` tal como está escrita (M-03);
  - los comandos de la selección no funcionan en PowerShell 5.1, y ahí fallan sin avisar (M-04).
- **La siguiente verificación:** basta con revisar esos dos hunks.

**El plan:** 3718 líneas, SHA-256 `adc8ec4cad472d774648ee439d4312fc326b513c78d8fb1fae8f41771f21874e`. `git diff --no-index -U0` contra la copia previa (`40a610bc…c33e`, 3638 líneas) da **26 hunks**, como en `aprobacion.md`.
- Todos están en la línea de estado, en §E-01e (ahora en las líneas 14 a 544) y en dos marcas de una línea fuera de ella: la de la subentrega y la de las pruebas requeridas, que ahora nombran VIVO-1E15.
- Fuera de lo corregido no se borra nada.

### M-01: cerrado en el diseño, par por par contra el código de `e615c70`
- **Dos borrados de X e Y que comparten G.** Cada uno toma primero su clase y después sus grabaciones, en una sola sentencia ordenada.
  - El segundo espera la fila de G.
  - En `READ COMMITTED`, al recibirla, la condición `estado <> 'borrada'` se vuelve a evaluar sobre la versión nueva.
  - El conjunto de grabaciones de la clase no puede crecer mientras se espera: la clase está tomada `FOR UPDATE`, y toda referencia o sesión nueva necesita su `FOR KEY SHARE`.
  - La clasificación, en sentencias posteriores, ya no ve la referencia que quitó el primero, así que G queda como lápida.
  - Con varias grabaciones compartidas, las dos sentencias las toman en orden de `id`, sin ciclo.
- **El caso que me faltaba revisar:** X vinculada a Y, borradas a la vez. Las dos cascadas quieren la misma fila de `clases_vinculadas`. Es una sola fila compartida, así que una espera y no hay ciclo. Las grabaciones de las sesiones de Y que X recibió están en los dos conjuntos, y ahí ya se ponen en serie.
- **La ruta 17 contra el borrado** (`borrarGrabacion`: el `updateMany` de G y después el `deleteMany` de sus referencias; no toma clases). Como el borrado toma G antes que su cascada, ninguno espera lo que el otro ya tiene. Los dos órdenes de §E-01e.3 son correctos, y el 404 cuando G ya es lápida también.
- **El registro** (`tomarClasesParaRegistrar` y después `createManyAndReturn` con `skipDuplicates`) solo crea filas nuevas. Su `FOR KEY SHARE` por las llaves foráneas no choca con `FOR NO KEY UPDATE`.
- **Vincular y quitar** solo toman clases. La copia toma `FOR KEY SHARE` de G y es compatible.
- **Archivar, restaurar, duplicar, unirse y el contenido** toman una sola clase y nada más (`clases-archivadas.ts`, `duplicado-de-clase.ts` y `clases.ts:552`).
- **Nadie pide una clase después de una grabación. No queda ningún ciclo.**
- **VIVO-1E15** cubre las dos carreras en los dos órdenes, con la mutación de la guarda.
- **Lo demás:**
  - "Se toca" sigue en 30 (la lista termina en el número 30).
  - `tomarGrabacionesDeClase` vive en `grabaciones.ts`, que ya está en E6. Como es `FOR NO KEY UPDATE`, `temas-01a-r1:985` y `hilo-01c-r1:718` no cambian.
  - Ningún remedio pide migración.

### Problemas que bloquean
#### M-03 — La sentencia nueva no usa índices sobre `grabaciones`: el `OR` de dos `IN (subconsulta)` recorre toda la tabla
**Dónde:** §E-01e.4, paso 0 (el SQL literal de `tomarGrabacionesDeClase`), y su fila en «Acceso a datos» de §E-01e.7, que dice «llave primaria de `grabaciones`».

**Qué pasa:**
- PostgreSQL solo convierte un `IN (subconsulta)` en semiunión cuando está en el nivel superior de un `AND`. Bajo un `OR`, las dos quedan como subplanes de filtro (`= ANY(SubPlan)`), que no son condiciones de índice.
- El plan sale entonces como un recorrido secuencial de `grabaciones`, que filtra fila por fila con las dos subconsultas. Las subconsultas sí usan sus índices; la tabla de afuera, no.
- Hoy la tabla es chica, pero la regla 4 pide que toda consulta filtre por columna indexada, y crece con cada clase en vivo grabada de la institución.

**Qué se espera:**
- Una sola sentencia que llegue a `grabaciones` por su llave primaria, con el mismo conjunto, el mismo orden y el mismo modo de bloqueo. Por ejemplo, la unión dentro de un único `IN`, que sí se vuelve semiunión:
  ```sql
  SELECT g.id::text AS id
  FROM grabaciones g
  WHERE g.id IN (
          SELECT gc.grabacion_id FROM grabaciones_de_clase gc WHERE gc.clase_id = $claseId::uuid
          UNION
          SELECT g2.id FROM grabaciones g2
          JOIN sesiones_en_vivo s ON s.id = g2.sesion_id
          WHERE s.clase_id = $claseId::uuid
        )
    AND g.estado <> 'borrada'
  ORDER BY g.id
  FOR NO KEY UPDATE OF g
  ```
  `OF g` deja escrito que solo se bloquean las filas de `g`. La forma final la decide el arquitecto.
- **La prueba del índice**, con el precedente de PR-B05 (`alumnos.integracion.test.ts:641`): un caso con `SET LOCAL enable_seqscan = off` y `EXPLAIN (FORMAT JSON)` de la sentencia que afirma `grabaciones_pkey` y ningún `Seq Scan` sobre `grabaciones`.
  - Con el `OR` de hoy, ese caso falla aunque se desactive el recorrido secuencial, porque `= ANY(SubPlan)` no puede usar el índice. Así que el caso distingue las dos formas.
  - Puede ir dentro de VIVO-1E15, en el mismo archivo, sin sumar archivos.
- **La fila de «Acceso a datos»** dice cómo se llega a cada tabla.

#### M-04 — Los comandos de la selección están rotulados «PowerShell», pero en PowerShell 5.1 fallan sin avisar
**Dónde:** §E-01e.8, «Pasos», 4 (los dos bloques de código). Comprobado en este equipo, con PowerShell 5.1.26100 y Git Bash.

**`rg` no existe en PowerShell.**
- En Git Bash de los agentes, `rg` es una **función** que da Claude Code (`type rg`: «rg is a function», que llama al ripgrep integrado). No es un programa instalado: `Get-Command rg` en PowerShell no encuentra nada.
- En PowerShell 5.1, `$(rg …)` escribe el error, **pero el comando sigue con los argumentos que quedan y sale con código 0**. Lo probé con un comando inexistente dentro de `$()`.
- Resultado: la ronda correría sin las pruebas que leen el código, que es lo que M-02 quería evitar.

**El patrón del frontend llega mal en PowerShell 5.1.**
- PowerShell 5.1 quita las comillas dobles internas al pasar argumentos a un programa nativo. Lo comprobé imprimiendo `process.argv`.
- `'import\.meta\.glob[^"]*"/src/\*\*'` llega como `import\.meta\.glob[^]*/src/\*\*`, otra expresión que no encuentra lo mismo.
- El patrón del backend llega intacto.

**En Git Bash sí funcionan:**
- el grep del backend da **48** archivos y el del frontend **36**, las cifras del plan;
- las 14 vigiladas que nombra el plan entran por el grep: las comprobé una por una;
- `rg` escribe las rutas con `\`, y Vitest las acepta como filtro: lo comprobé con `npx vitest list 'src\lib\cache-de-mutaciones.test.ts'`, que da sus 2 casos.

**No pueden leer un `.env`:** `-g '*.test.ts'` deja solo pruebas, ripgrep salta los archivos ocultos y los de `.gitignore`, y las dos exclusiones quedan de respaldo.

**Qué se espera:**
- Los dos bloques se rotulan **Git Bash, la herramienta Bash de los agentes**, donde `rg` existe, y dicen que no se corren en PowerShell.
- **Una guarda antes de correr:** el agente guarda la salida del grep en una variable, para si el grep falla o da 0 archivos, y escribe en su resumen la cifra (hoy 48 y 36). Por ejemplo: `lectores=$(rg …) && [ -n "$lectores" ] && npx vitest run … $lectores`.
- Si se quiere también una forma para PowerShell, que use `Get-ChildItem … | Select-String -List`, no `rg`. No es obligatoria.

### N-01 a N-04: cerrados
- **N-01:** la tabla «quién toma qué» tiene ahora las filas de la ruta 17 y de las escrituras de una sola clase.
- **N-02:** el registro lanza el `AppError` `REGISTRO_SIN_CONVERGER`, con estado 500. Su mensaje es interno y no lleva datos. Se propaga a pg-boss, porque `workers/envivo.ts` solo atrapa `ENVIVO_NO_DISPONIBLE`. Ningún archivo de prueba inventaría los códigos de `AppError`: `codigo` es `string`.
- **N-03:** DH-40 ya dice que el corte cambia el orden del humano, con el orden de cada opción.
- **N-04:** VC-01 recomendado: «Una clase no puede recibir de sí misma. Elige otra clase de origen.».
- **DH-41:** está bien planteada. (a) se recomienda con razón y deja en manos del humano la oración nueva de `AGENTS.md`.

### Texto llano final para el humano
Reemplaza al de la revisión anterior. Sigue valiendo, con DH-41 y el VC-01 recomendado. M-03 y M-04 no lo cambian: son internos.

**Qué trae 01e**
- El administrador podrá **vincular** una clase a una clase de origen y **quitar** ese vínculo. Por ahora solo con la API: la pantalla llega con 01i.
- **Al vincular,** la clase que recibe ve las grabaciones que el origen ya muestra. Después, cada grabación nueva del origen le llega sola.
- **Al quitar el vínculo,** conserva lo que ya recibió, pero lo nuevo ya no le llega.
- **Al borrar definitivamente una clase,** se quitan de la plataforma las grabaciones que solo ella muestra. Se conservan las que otra clase también muestra. **Nada se borra del proveedor.** Esto vale también si borras dos clases a la vez.
- No hay migración ni cambios de configuración.

**Qué no se ve todavía**
- No hay pantalla nueva. Si existe un vínculo, la clase que recibe ya ve en Recursos › «Grabaciones» lo del origen.
- El aviso de «Borrar definitivamente» no menciona las grabaciones hasta 01i, aunque ya las trata así.
- No hay comprobación en tu navegador en 01e. La primera es la de 01i.

**Los dos textos de error que apruebas (los verá el administrador en 01i)**
- VC-01 (recomendado): «Una clase no puede recibir de sí misma. Elige otra clase de origen.»
- VC-02: «Esta clase no recibe de ninguna clase de origen.»

**DH-39 · Qué recibe una clase al vincularla**
- El ejemplo: «Historia A» recibió grabaciones de «Historia B» mientras estuvieron vinculadas; luego quitaste ese vínculo. Hoy vinculas «Historia C» a «Historia A».
- **(a) Recomendada:** C recibe todo lo que A muestra hoy: lo grabado en A y lo que A recibió de B. Es lo que ya dice el plan aprobado («recibe lo ya grabado»), y C ve lo mismo que ve A.
- **(b):** C recibe solo lo grabado en las clases en vivo de A.
- En los dos casos, lo que A grabe después le llega a C.

**DH-40 · Cuándo van los recursos compartidos** (lo que publicas en la clase de origen y aparece también en sus vinculadas). Para no pasar de 30 archivos, salen de 01e a una subentrega propia, 01e2. **Esto cambia el orden que fijaste** (01d → 01g2 → 01e → 01i → 01d2):
- **(a) Recomendada: 01e → 01e2 → 01i → 01d2.** Así, cuando llegue la pantalla de vínculos (01i), los vínculos ya reparten grabaciones y recursos.
- **(b): 01e → 01i → 01e2 → 01d2.** Ves antes la pantalla de vínculos; los recursos compartidos llegan después.
- **(c): sin recursos compartidos.** El administrador publica el recurso en las dos clases. Cambia una decisión que ya aprobaste; solo si lo prefieres.

**DH-41 · Las pruebas de cada ronda del servidor.** Viene de lo que pasó en el cierre de 01g2. Desde 01g2, cada ronda del frontend corre también las pruebas que revisan el código de toda la aplicación. La pregunta es si el servidor (backend) hace lo mismo siempre (hoy son 48 pruebas).
- **(a) Recomendada: sí, en todo encargo.** El orquestador agrega una oración a `AGENTS.md`, con tu autorización. Cuesta unos minutos por ronda y evita que un detalle se vea por primera vez al cierre.
- **(b): solo en 01e,** que ya lo pide.

## Verificación de M-03 y M-04 — enmienda de arranque de 01e (2026-12-01)
Veredicto: **APROBADO PARA EL HUMANO.** M-03 y M-04 están cerrados y nada bloquea.

**El plan:** 3746 líneas, SHA-256 `84126df879d9a77c37d756c9e1ea641c08318733ead0c4227c1e118f401a91f5`. Frente a la copia previa (`adc8ec4c…874e`, 3718 líneas) hay **9 hunks**, como dice `aprobacion.md`. Tocan solo:
- la línea de estado;
- el paso 0 de §E-01e.4 (el SQL y sus viñetas);
- la fila de «Acceso a datos»;
- VIVO-1E15 (c);
- los comandos de §E-01e.8, paso 4.

No se borra nada más.

**M-03, cerrado.**
- **El SQL es válido en PostgreSQL 17.** La imagen de `infra/` es `postgres:17.11-trixie`.
  - PostgreSQL no admite un `FOR … UPDATE` sobre una `UNION` en el nivel donde se aplica el bloqueo. Aquí la `UNION` va dentro de una subconsulta de `IN`, así que no hay restricción.
  - `FOR NO KEY UPDATE OF g` nombra una tabla del `FROM` de afuera.
- **Usa los índices.** El `IN` está en el nivel superior de un `AND` y no depende de la consulta de afuera. PostgreSQL lo vuelve semiunión, y la fila de `g` se alcanza por `grabaciones_pkey`.
- **Los cuatro índices existen en la migración de 01b:**
  - `grabaciones_de_clase_pkey`, por su prefijo `clase_id`;
  - `sesiones_en_vivo_clase_id_inicio_id_idx`;
  - `grabaciones_sesion_id_idx`;
  - `grabaciones_pkey`.
- **No es un N+1:** es una sola sentencia.
- **`estado <> 'borrada'` no deja fuera nada que la clasificación necesite:**
  - la clasificación ya excluye las lápidas en sus pasos 3 y 4;
  - nadie cambia una lápida: la ruta 17 responde 404 y el registro la salta con `skipDuplicates`;
  - el `SET NULL` de la cascada sobre una lápida no espera a nadie;
  - una grabación que otra transacción vuelve lápida mientras el borrado la espera se vuelve a evaluar y queda fuera, como dice §E-01e.3.
- **Con `$queryRaw` va parametrizada:** es una plantilla etiquetada con `${claseId}::uuid`, como `tomarClasesParaRegistrar`.
- **VIVO-1E15 (c) distingue la forma correcta de la anterior.** Con el `OR`, el plan no puede usar el índice aunque `enable_seqscan` esté apagado. Además:
  - usa el precedente PR-B05;
  - `EXPLAIN` sin `ANALYZE` no toma filas;
  - la mutación de la forma anterior es real y se restaura.
- **Queda abierto para el programador** cómo saca la prueba la sentencia del adaptador sin copiarla. Es aceptable si el texto sale del código. Una forma es exportar el fragmento `Prisma.sql` desde `adapters/db/grabaciones.ts` y anidarlo en `EXPLAIN`. Debe decirlo en su resumen.

**M-04, cerrado.** Corrí los dos comandos en Git Bash, tal como están escritos, hasta el `echo`, sin lanzar Vitest:
- el backend dio «pruebas que leen el código: 48» y salió con 0;
- el frontend dio «pruebas que leen todo src/: 36» y salió con 0;
- **la guarda funciona:** con un patrón que no encuentra nada, `[ -n "$lectores" ]` sale con 1 y no corre lo que sigue;
- **no pueden leer un `.env`:** ninguna ruta de las dos listas nombra `.env`. Además, `-g '*.test.ts'` y `-g '*.test.{ts,tsx}'` dejan solo pruebas, ripgrep salta los archivos ocultos, y las dos exclusiones quedan de respaldo;
- `$lectores` va sin comillas a propósito, para que cada ruta sea un argumento. Ninguna ruta tiene espacios;
- los bloques ya dicen que no se corren en PowerShell y por qué;
- la variante sin `rg`, con la herramienta Grep del agente, respeta §E1.4 y pide PARADA si la lista sale vacía.

**El texto llano final** de mi sección anterior (línea 5763) **sigue valiendo tal cual.** M-03 y M-04 son internos y no cambian nada de lo que decide el humano.

## Verificación del resumen — ENVIVO-01e (2026-12-01)
Veredicto: **APROBADO para el ataque.**
- No hay nada que bloquee. Las cifras coinciden con mi corrida y el código hace lo que pide §E-01e.
- Arbitré las seis decisiones del programador. Una de ellas corrige un error mío.

**Mis corridas.** Una cosa a la vez. Antes comprobé que no hubiera ningún `vitest` vivo. Usé Docker con la autorización escrita del humano de hoy. No leí ningún `.env*` y no llamé al proveedor.

| Qué | Resumen | Mi corrida |
|---|---|---|
| `shared/`: `npm run build` | 0, `> tsc -p tsconfig.json` | 0, `> tsc -p tsconfig.json` |
| `backend/`: `npm run lint` | 0 | 0, `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` (antes, «All matched files use Prettier code style!») |
| `backend/`: `npm run build` | 0 | 0, `> tsc -p tsconfig.json` |
| `backend/`: la selección literal de §E-01e.8 (Git Bash) | 48 que leen el código; 73 archivos; 1 rojo (C-43) y 1012 en verde | «pruebas que leen el código: 48»; `Test Files  73 passed (73)` · `Tests  1013 passed (1013)`. Con C-43 ya aplicado, todo en verde |
| PA-07 en esa salida | 0 | `Error no controlado` 0 · `40P01` 0 · `23503` 0 · `deadlock detected` 0 · `"code":"P2028"` 0 |
| `frontend/`: `npm run lint` | 0 | 0, `> tsc -b` |
| `frontend/`: `npm run build` | 0, `✓ built in 1.18s` | 0, `✓ built in 884ms` (solo cambia el tiempo) |
| `frontend/`: la selección literal | 36; 171 archivos; 3860 casos | «pruebas que leen todo src/: 36»; `Test Files  171 passed (171)` · `Tests  3860 passed (3860)` |
| `npx vitest list` de los 5 archivos, contados con `grep -ac` | 59 VIVO-1E (4, 24, 8, 25 y 19 por archivo) | 59 VIVO-1E; por archivo 4, 24, 8, 25 y 19 |

**Archivos y "No se toca"** (base `e615c70`):
- **"Se toca".** `git status` muestra los 23 archivos del programador, todos en la lista de los 30, más los 7 C-n del tester.
- **Los C-n.** Sus hashes coinciden con `aprobacion.md`:
  - C-42 `c9ee109b…1260`;
  - C-43 `0a407d3a…6533`;
  - C-44 `91c8fd3b…7791`;
  - C-45 `4f7f0be1…f13d`;
  - C-46 `9e8eb5bd…84a4`;
  - C-47 `3c27dd39…dc98`;
  - C-48 `9ff23f47…1b9e`.

  Acepto que el tester partiera en dos líneas el comentario de C-46 a C-48. Es la forma del literal de C-45.
- **"No se toca" sigue intacto.** `git diff --quiet e615c70` da 0 para `prisma/`, `infra/`, `config/`, `middleware/`, `workers/`, `backend/.env.example`, `bloqueo-clase.ts`, `sesiones-en-vivo.ts`, `salas.ts`, `proximas.ts`, `publicaciones.ts`, los tres handlers de envivo de 01d, `handlers/clases/muro.ts`, `CLAUDE.md` y `.claude/`.
- **`AGENTS.md`** es `153b72a2…8ca5`. Lo cambió el orquestador con autorización (DH-41).
- **Las cinco listas cerradas** cambian solo lo que dicta el plan:
  - `borrado-de-clase`: dos líneas.
  - La matriz: tres líneas.
  - `envivo-grabaciones`: (i) a (iii). `comprobarLapida` afirma `borrada`, `sesionId: null`, sin referencias y ausente de la ruta 15.
  - Los dos archivos del frontend: los dos campos en cada objeto. Prettier expandió los objetos de una línea, y ninguna frase esperada cambió.
- **El mapeo de VIVO-1E01 a 1E15:** cada viñeta tiene su archivo y su título, y los casos existen en la lista de Vitest. VIVO-1E13 tiene 24 casos por ruta y actor, más el del conteo.

**El código contra §E-01e.** Lo leí en el árbol de trabajo.
- **El orden de bloqueo real coincide con la tabla «quién toma qué».**
  - `vincularClase` toma las dos clases con `bloquearClase` en orden. Las dos son ids canónicos en minúsculas: `claseDe(request).id` y el `origenId` transformado. El `sort()` de cadenas da el mismo orden que el `ORDER BY id` de `uuid`.
  - `quitarVinculo` toma solo la que recibe.
  - El registro no cambia sus bloqueos. Suma el reintento antes de escribir.
  - El borrado sigue este orden: `FOR UPDATE` de la clase, `decidirBorrado`, la lectura de las claves y los recordatorios, `tomarGrabacionesDeClase`, la clasificación, las lápidas, las sesiones con trabajo, los callbacks con la conexión de la transacción y, al final, la cascada.
  - La ruta 17 no cambia.
- **Capas:** `core/envivo/vinculos.ts` solo importa `AppError`. `adapters/db` no importa la cola: `cancelarClasesEnVivo` llega como parámetro desde `handlers/clases/gestion.ts`. `handlers/envivo/vinculos.ts` no encola nada ni verifica a mano rol, propiedad o inscripción: usa `protegido()` y `claseDe`.
- **Consultas:**
  - Todas van por índice. La lista 19 se pagina por llave.
  - `clasificarGrabacionesDeClase` hace cuatro lecturas por índice; los ids van en una sola consulta con `in`, no una por fila.
  - El único ciclo con consultas es el de `vincularClase` sobre exactamente dos clases, que el plan prescribe. No crece con los datos.
  - El SQL va en plantillas etiquetadas, parametrizado.
  - `tomarGrabacionesDeClase` es la forma de M-03.
- **Cola y proveedor:** las claves de las lápidas `lista` van en el mismo `encolarBorrados` y en la misma transacción. No hay ninguna llamada al proveedor ni datos de la cuenta.
- **Autorización:** las tres rutas van solo para el administrador, con la cadena completa. La 20 está cerrada en una archivada y la 21 queda abierta (`gestion`). La clase inexistente responde con el mismo cuerpo que una ajena. `sinCamposProhibidos` revisa que no haya palabras prohibidas, correos ni claves de objeto.
- **La tabla de rutas × errores y la de carreras × resultado** coinciden con el código y con los textos aprobados. VC-01 es el recomendado y VC-02 está tal cual.
- **La sesión de una sala que desaparece** (`destinoDeUnaSesionPerdida` con `claseId: null`) da una lápida. Revisé si eso hace que el resultado dependa del orden de llegada, y no: `borrarSala` solo borra salas que no se abrieron (`abiertaEn: null`), y solo una sesión abierta tiene grabaciones. Ese camino no se alcanza.

### Arbitraje de las decisiones del programador
1. **VIVO-1E15 (c) reforzado: correcto, se acepta.**
   - Tal como lo dicta el plan, el caso pasaba también con la forma vieja. Con `enable_seqscan` apagado, PostgreSQL recorre `grabaciones_pkey` entero con un filtro: el plan nombra el índice y no tiene ningún `Seq Scan`.
   - La aserción que sumó lo distingue: el nodo de `g` usa `grabaciones_pkey` **con un `Index Cond`**. Lo comprobó con la mutación de la forma vieja: 1 caso en rojo.
   - **Desviación del plan, registrada:** el caso no distinguía las formas.
   - **Desviación mía, registrada:** en la verificación de M-03 afirmé que «VIVO-1E15 (c) sí distingue la forma correcta de la anterior», y no era cierto. Pensé en el `Seq Scan` y no en el recorrido completo de un índice.
   - El programador no cambió nada de lo que el plan fija: solo agregó una aserción a una prueba nueva suya.
2. **`sentenciaParaTomarGrabacionesDeClase(claseId): Prisma.Sql`, exportada: se acepta.** Es la forma que yo mismo sugerí: el texto sale del código y la prueba lo anida en `EXPLAIN`. Vive en `grabaciones.ts`, que ya está en E6, y `lint` y E6 están en verde.
3. **El reintento: conforme con el plan y con N-02.**
   - La marca privada `ReintentoDelRegistro` es lo único que atrapa el ciclo.
   - Se lanza antes de escribir, y la transacción se revierte. `traducirErrorDeTransaccion` la deja pasar.
   - Son 3 intentos. Después sale el `AppError` `REGISTRO_SIN_CONVERGER` con estado 500, sin ids.
   - El sondeo lo propaga, porque `workers/envivo.ts` solo atrapa `ENVIVO_NO_DISPONIBLE`.
4. **`clasificarGrabacionesDeClase` lee el estado de toda la unión: se acepta y mejora el plan.** Una lápida con una referencia de otra clase (R-29) ya no cuenta como «se conserva». `grabacionesDelBorrado` salta las lápidas antes de mirar las compartidas. Sigue siendo una lectura por llave primaria.
5. **VIVO-1E03 y VIVO-1E11 llaman al adaptador directo, y uno de los órdenes de VIVO-1E11 va en serie: se acepta.**
   - Por HTTP, el sexto paso filtra antes la archivada. El caso prueba la defensa dentro de la transacción, que es la que cubre «archivada en medio».
   - «El `PUT` primero» no puede correr a la vez con éxito: una clase archivada no se vincula, y el borrado exige una archivada. En serie cubre el resultado que importa: lo copiado se conserva.
6. **El orden de `id` de `vincularClase` sin prueba propia: basta con el tester en esta ronda, con una condición, y lo registro como desviación del programador.**
   - El paso 3 del plan pide que «cada orden de bloqueo declarado» se compruebe quitándolo. El programador no lo hizo, pero lo declaró abiertamente.
   - El código es correcto: el `sort()` está y los ids son canónicos.
   - Devolverlo solo para agregar el caso costaría una ronda. El plan ya pone esa carrera como punto de ataque.
   - **La condición:** el tester ataca exactamente eso, con la mutación (abajo). Si el caso falla, es un hallazgo normal.

### Detalles menores (no bloquean)
- `vincularClase` lanza dos `Error` simples para estados imposibles: «La clase tomada no se leyó.» y «El vínculo recién escrito no se leyó.». `CLAUDE.md` prefiere `AppError` en `adapters/`. Como no se alcanzan, no pido cambio. Se puede tomar en la limpieza.

### Puntos de ataque para el tester (01e, ronda 1)
- **El orden de `id` de `vincularClase` (decisión 6):**
  - dos `PUT` cruzados a la vez, A→B y B→A, con `ejecutorConPausa` después de tomar la primera clase. El resultado esperado: uno da 200, el otro `409 VINCULO_EN_CADENA`, sin `40P01`;
  - **la mutación de quitar el `.sort()`** (en "Se toca", restaurada con `cmp`) debe dar `40P01`.
- **Las cadenas por los dos lados:** A→B con B→C, y A→B con C→A. También el mismo `PUT` dos veces a la vez, y quitar dos veces a la vez.
- **`origenId`:**
  - igual a `:claseId` con mayúsculas;
  - el id de una sala (404);
  - una clase archivada o inexistente;
  - el origen borrado en medio.
- **Cambiar de origen mientras el registro reparte desde el origen viejo**, en los dos órdenes.
- **El reintento:** vínculos que aparecen y desaparecen entre intentos; que nada quede escrito a medias y que el sondeo propague `REGISTRO_SIN_CONVERGER`.
- **El borrado:**
  - dos borrados con varias grabaciones compartidas y una `lista`;
  - una grabación que se vuelve lápida mientras el borrado la espera;
  - el borrado del origen mientras se registra una grabación para su vinculada;
  - el conteo y el borrado con los datos cambiando entre los dos;
  - que no quede ninguna grabación con `clases: []` que no sea lápida en la ruta 15.
- **La ruta 17 en medio de una copia del vínculo (R-29):** la referencia a la lápida no se ve en ninguna lista ni se cuenta.
- **VIVO-1E15 (c):** que el caso siga en rojo con otras formas que recorren el índice sin condición.
- **Las respuestas:** ninguna con estado de pago, acceso restringido, correos, `recordId`, `meetingId` ni `clave_objeto`, incluidos los errores.
- **PA-07:** ningún 500, `40P01` ni `23503`.
- **La selección de cada ronda:** la literal de §E-01e.8, con la cifra del grep (48 y 36) en el reporte.

## Verificación de la corrección por T-47 — ENVIVO-01e (2026-12-01)
Veredicto: **APROBADO PARA EL HUMANO**, con la precisión N-01 sobre la opción (b) de DH-42.
- La regla nueva cierra T-47 en los tres órdenes y no abre otro hueco.
- Repasé los hermanos con mi propia lectura del código.
- «Nace como lápida» es coherente con DH-28, con la decisión del 2026-11-30 y con lo ya aprobado para una clase sin vinculadas.
- "Se toca" sigue en 30 y no hay migración.
- **Desviación mía, registrada:** di por buena la regla anterior («las vinculadas de la primera lectura que siguen tomadas») en la revisión de la enmienda y en la verificación del resumen. No vi que, borrado el origen, sus vínculos caen en cascada y la primera lectura ya no dice quién sigue vinculado.

**El plan:** 3778 líneas, SHA-256 `ed7e61bcada70bee4294a7f972e403badaf782f684baf968c3e7225468d22b12`. Frente a la copia previa (`84126df8…91f5`, 3746 líneas) hay **12 hunks**:
- la línea de estado y la tabla de puntos;
- el texto llano de lo que se aprueba;
- §E-01e.3 (la regla, los tres órdenes y los hermanos);
- §E-01e.4 (las vinculadas que la muestran);
- VIVO-1E02, VIVO-1E08 y VIVO-1E12;
- el paso 1;
- DH-42.

No se borra nada fuera de lo corregido.

### 1. La regla cierra T-47 sin abrir otro hueco
- **Orden 1, el registro primero:** reparte con la relectura. El borrado conserva G, porque V la muestra.
- **Orden 2, el borrado primero:** en la relectura la sesión ya no está, y G nace lápida.
- **Orden 3, quitar o cambiar el vínculo y el borrado en medio (T-47):** igual que el orden 2.
- **ATQ-1E-21, el control sin borrado:** la relectura ya no ve el vínculo y G queda solo en O.
- Leí las tres `*.ataque`. ATQ-1E-20 afirma `clases: []` y `estado: "borrada"`; ATQ-1E-22 afirma `clases: []`. Con la (a), las tres pasan tal como están, sin C-n.
- **Una grabación ya registrada o `lista` no se toca.** El destino solo decide el `estado` de las filas **nuevas** del `createManyAndReturn`. Una `record_id` que ya existe se salta (`skipDuplicates`) y nunca cambia. Una `lista` no puede nacer en el registro.
- **Lo que nace como lápida no deja objetos sin borrar:** no tiene copia nuestra, así que no va a `BORRAR_OBJETOS`. Conserva `record_id`, así que el sondeo no la vuelve a traer.
- **Salas:** sin cambio y sin hueco. Una sesión de sala con grabación no puede desaparecer: `borrarSala` solo borra salas con `abiertaEn: null`, y solo una sesión abierta tiene grabaciones. Lo mismo pasa con cancelar una clase en vivo. La única forma de que una sesión con grabación desaparezca es el borrado definitivo de su clase.

### 2. Los hermanos, con mi propia lectura del código
Revisé `grabaciones.ts`, `vinculos.ts`, `borrado-de-clase.ts` y `core/envivo/grabaciones.ts`. Cada decisión tomada después de los bloqueos usa datos de después:
- **`registrarGrabaciones`:**
  - `grabacionesParaRegistrar` usa la primera lectura solo para saber si la reunión es nuestra, y eso no cambia;
  - `tomarClasesParaRegistrar` sale de la primera lectura por necesidad, y el reintento corrige lo que falte;
  - las vinculadas de la relectura se leen para las clases de la primera lectura que siguen tomadas. Para una sesión que existe en la relectura es la misma clase, porque una sesión no cambia de clase;
  - el destino de una sesión que existe usa `segunda` y `vinculadas`, las dos de la relectura;
  - **el único lugar que usaba la primera lectura para decidir un destino** es `destinoDeUnaSesionPerdida` (`primera.get(…)?.claseId` y `vinculadasAntes`), que es justo lo que corrige el plan.
- **`vincularClase`:** las reglas de cadena, el `upsert` y la copia se leen después de `bloquearClase`.
- **`quitarVinculo`:** borra después de tomar la clase.
- **`borrarClaseDefinitivamente`:** las claves, los recordatorios, las grabaciones tomadas, la clasificación y las sesiones con trabajo se leen después del `FOR UPDATE`.
- **`borrarGrabacion`:** el `updateMany` y después el `deleteMany`.
- **El conteo** es una instantánea sin bloqueos, solo para el aviso.

**Ninguna otra regla decide con datos de antes de sus bloqueos.**

### 3. DH-28, la decisión del 2026-11-30 y la corrección M-04 de 01d
- **Nada se borra del proveedor.** La lápida es solo de la plataforma: la grabación sigue en el proveedor, y su `record_id` evita que vuelva. No contradice DH-28 (a) ni la decisión del 2026-11-30.
- **Frente a M-04 de 01d:**
  - En 01d, con el origen borrado antes del registro, la grabación quedaba `pendiente`, sin sesión, visible para el administrador como `sin-sesion`.
  - Eso **ya lo cambió** la enmienda de 01e aprobada (DH-10 y «nace como lápida» sin vinculadas), con VIVO-1D09 en la lista cerrada (`comprobarLapida`).
  - T-47 no lo vuelve a cambiar para una clase sin vinculadas: en los dos órdenes sigue la lápida, y **VIVO-1D09 no cambia**. Lo único que cambia es el caso con vinculadas en el orden 2.

### 4. DH-42: bien planteada, con una precisión sobre (b)
- La (a) está completa y es coherente.
- La (b) **es, en el fondo, la conducta de 01d (M-04) que el humano ya conoce:** `pendiente`, sin sesión ni referencias, visible solo para el administrador como `sin-sesion`.
- **N-01 (no bloquea):** el texto de la (b) solo describe el caso con vinculadas. Como la regla nueva ya no lee la primera lectura, `destinoDeUnaSesionPerdida` no puede distinguir «tenía vinculadas» de «no tenía». Con la (b), la regla vale para **toda** sesión perdida, también sin vinculadas. Eso trae tres consecuencias que el plan no escribe:
  - VIVO-1D09 (lista cerrada) vuelve a la comprobación de 01d;
  - ATQ-1E-20 necesita un C-n, porque afirma `estado: "borrada"`;
  - una clase sin vinculadas pierde el «un solo resultado en los dos órdenes» de DH-10: con el registro primero queda lápida, y con el borrado primero, `sin-sesion`.
- Si el humano elige la (b), el arquitecto escribe esa enmienda corta antes de la corrección del programador. Con la (a) no hace falta nada. El texto llano de abajo ya lo dice.
- La opción que falta («que le siga llegando a la vinculada») está bien descartada: pediría guardar los vínculos de una clase borrada, con una migración, por un caso raro.

### 5. "Se toca" y migración
- La lista de §E-01e.6 sigue con 30 entradas (la última es la 30, C-48).
- Lo corregido vive en archivos que ya están en la lista: `core/envivo/grabaciones.ts` y su prueba, `adapters/db/grabaciones.ts` y `envivo-borrado-de-clase.integracion.test.ts`.
- No hace falta migración, índice ni C-n con la (a).

### Texto llano de DH-42 para el humano
**DH-42 · La última grabación de una clase de origen que se borra antes de que la plataforma la registre**
- **El ejemplo:** «Historia A» tiene una clase vinculada, «Historia A asíncrona». Termina la última clase en vivo de «Historia A». La plataforma registra cada grabación unos 15 minutos después (unos 4 del proveedor y hasta 10 de la revisión periódica). Si en esos minutos archivas y borras definitivamente «Historia A», al registrar esa grabación su clase ya no existe.
- **El problema de fondo:** al borrar «Historia A» se borran también sus vínculos. La plataforma ya no puede saber si «Historia A asíncrona» seguía vinculada o se había desvinculado justo antes. Si se la diera, podría dársela a una clase que ya no está vinculada (lo que encontró el tester).
- **Es raro:** una clase se archiva antes de borrarse, y el borrado es lo último de su ciclo. Si la grabación se registra antes del borrado, la vinculada siempre se la queda.
- **(a) Recomendada: esa grabación queda borrada de la plataforma** y no llega a la vinculada.
  - Sigue en el proveedor; nada se borra de ahí.
  - Es lo mismo que ya decidiste para lo que solo muestra la clase que se borra.
- **(b) Esa grabación queda visible solo para el administrador, como «sin clase»,** y no llega a la vinculada.
  - Es lo que hacía la plataforma antes de 01e con cualquier clase borrada.
  - Con (b) vale para **toda** grabación así, aunque su clase no tuviera vinculadas. El resultado dependería de qué llegó primero: si el registro llega primero, la grabación queda borrada; si el borrado llega primero, queda «sin clase».
  - Necesita una corrección corta del plan antes de seguir.

## Verificación de la corrección de T-47 — ENVIVO-01e (2026-12-01)
Veredicto: **APROBADO para la ronda 2 del tester.** El remedio es exactamente la regla nueva de §E-01e.3 y §E-01e.4 con DH-42 (a), que el humano decidió hoy. Las cifras coinciden y nada fuera de "Se toca" cambió.

**Cómo corrí.** Una cosa a la vez. Antes comprobé que no hubiera ningún `vitest` vivo. Docker, con la autorización del humano de hoy. No leí ningún `.env*` ni llamé al proveedor.

| Qué | Resumen | Mi corrida |
|---|---|---|
| `backend/`: `npm run lint` | 0 | 0, «All matched files use Prettier code style!» y `tsc` de `src` y de las pruebas |
| `backend/`: `npm run build` | 0 | 0, `> tsc -p tsconfig.json` |
| La selección literal de §E-01e.8 más `vinculos-01e-r1` y `borrado-01e-r1` | 48; 75 archivos; 1037 casos | «pruebas que leen el código: 48»; `Test Files  75 passed (75)` · `Tests  1037 passed (1037)` |
| PA-07 sobre esa salida | 0 | `Error no controlado` 0 · `40P01` 0 · `23503` 0 · `deadlock detected` 0 · `"code":"P2028"` 0 · `REGISTRO_SIN_CONVERGER` 0 |

`shared/` no cambió desde la implementación, así que el frontend no hace falta en esta ronda: lo cubre la suite completa del cierre.

**El remedio contra el plan:**
- `destinoDeUnaSesionPerdida` (`core/envivo/grabaciones.ts:301`) queda sin parámetros y devuelve siempre `{ estado: "borrada", clases: [] }`. Ya no puede recibir datos de la primera lectura. El plan admitía conservarla así o quitarla.
- `intentarRegistro` la llama sin argumentos (línea 189). `vinculadasAntes` solo se usa para armar el conjunto que se toma (línea 173), que es su único uso legítimo.
- El reparto de una sesión que existe sigue saliendo de `segunda` y de las vinculadas de la relectura.
- Los títulos nuevos existen tal como dice el resumen: VIVO-1E02b (T-47), VIVO-1E08 (a) (T-47, DH-42 a) y VIVO-1E08 (b).
- VIVO-1D09 y VIVO-1E12 no se tocaron desde mi verificación del resumen.
- Los tres órdenes y los dos controles de su tabla coinciden con §E-01e.3. Las `*.ataque` ATQ-1E-20, 21 y 22 pasan tal como están.

**La tabla de hermanos, contra el código.** Las once filas coinciden. Una precisión sobre la fila del título: el título sale de la sesión de la primera lectura, y es seguro por dos razones:
- una sesión abierta ya no se edita: la edición exige `abiertaEn: null`, y solo una sesión abierta tiene grabaciones;
- si la sesión desapareció, la grabación nace lápida y el título solo queda como registro.

**Las dos mutaciones:**
- volver a repartir por la primera lectura tumba ATQ-1E-20, ATQ-1E-22 y VIVO-1E08 (a);
- el destino en `pendiente` tumba VIVO-1E02b, VIVO-1E08 (a) y VIVO-1D09 (a).

Las dos vigilan lo que dicen, y los archivos quedaron restaurados idénticos.

**Archivos:**
- Desde mi verificación del resumen (`find -newer`) solo cambiaron los cuatro de esta corrección: `core/envivo/grabaciones.ts` y su prueba, `adapters/db/grabaciones.ts` y `envivo-borrado-de-clase.integracion.test.ts`. A eso se suman las dos `*.ataque` del tester y el cliente generado de Prisma, que regenera el `build` y no está en git.
- `adapters/db/vinculos.ts` tiene fecha nueva por la mutación del `.sort()` que hizo el tester en la ronda 1, restaurada idéntica, según su reporte. El programador no lo tocó.
- Las `*.ataque` de 01e no cambiaron: `vinculos-01e-r1` `f62ac4ff…17b3` y `borrado-01e-r1` `b726e783…c95f`.
- `git status` sigue con 32 entradas en los paquetes: los 23 del programador, los 7 C-n y las 2 `*.ataque`.
- "No se toca" frente a `e615c70`: `git diff --quiet` da 0, también para `workers/`, los tres handlers de envivo de 01d, `CLAUDE.md` y `.claude/`.

### Aristas para el tester (ronda 2)
- **Las variantes de T-47 que la ronda 1 no cubrió:**
  - el borrado del origen en medio **sin** quitar el vínculo antes: la vinculada no la recibe, y es DH-42 (a);
  - el borrado en medio con dos vinculadas, una de ellas archivada;
  - el borrado de una clase **vinculada** (no el origen) en medio del registro de una grabación de su origen: el origen la conserva, y no hay `23503` al insertar la referencia de la clase que ya no existe.
- **El registro con dos sesiones en la misma página:** una sesión desaparece y la otra existe. La que desaparece nace lápida y la otra se reparte. También el reintento cuando hay una sesión perdida.
- **Una grabación que ya existe y cuya sesión desaparece** antes de un segundo registro: el `skipDuplicates` no la toca ni la vuelve lápida.
- **El conteo frente al borrado** de un origen cuya última grabación nace lápida en medio: el aviso puede diferir, pero no queda nada a medias.
- **PA-07 y la selección:** la literal de §E-01e.8 con la cifra 48 en el reporte, más las `*.ataque` de 01e.

## Revisión final — ENVIVO-01e (2026-12-01)
Veredicto: **APROBADO.** Nada bloquea el commit de 01e.

**Las corridas:**
- Una cosa a la vez, nunca dos suites juntas. Antes comprobé que no hubiera ningún `vitest` vivo.
- Docker, con la autorización escrita del humano de hoy.
- No hice ninguna llamada al proveedor. No leí ningún `.env*`. De `backend/.env.example` solo comprobé, con `git diff`, que no cambió.
- No hice mutaciones en esta revisión.

### 1. Cifras
| Qué | Salida | Última línea |
|---|---|---|
| `shared/`: `npm run build` | 0 | `> tsc -p tsconfig.json` |
| `backend/`: `npm run lint` | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` (antes, «All matched files use Prettier code style!») |
| `backend/`: `npm run build` | 0 | `> tsc -p tsconfig.json` |
| `backend/`: `npm run test` (suite completa) | 0 | `Test Files  346 passed (346)` · `Tests  4376 passed (4376)` · `Duration  280.31s` |
| `frontend/`: `npm run lint` | 0 | `> tsc -b` |
| `frontend/`: `npm run build` | 0 | `✓ built in 948ms` |
| `frontend/`: `npm run test` (suite completa) | 0 | `Test Files  416 passed (416)` · `Tests  9792 passed (9792)` · `Duration  620.11s` |

**El backend frente a su última suite completa** (cierre de 01d, 339 archivos y 4282 casos; 01g2 no lo tocó): **+7 archivos y +94 casos.** Las cifras cuadran:
- `core/envivo/vinculos.test` 4;
- `envivo-vinculos.integracion` 8;
- `envivo-vinculos-autorizacion.integracion` 25;
- `envivo-borrado-de-clase.integracion` 19;
- `vinculos-01e-r1.ataque` 15;
- `borrado-01e-r1.ataque` 9;
- `borrado-01e-r2.ataque` 11;
- 3 más en `core/envivo/grabaciones.test` (VIVO-1E02, de 21 a 24).
- Total: 4 + 8 + 25 + 19 + 15 + 9 + 11 + 3 = 94.

Los C-n, las listas cerradas y la matriz no suman casos.

**El frontend** queda igual que al cierre de 01g2 (416 archivos y 9792 casos). 01e solo agrega campos a los dobles del conteo, no casos.

**PA-07 sobre la suite completa del backend** (`grep -ac`):
- **Conteo:**
  - `40P01` 0 · `deadlock detected` 0 · `could not serialize` 0 · `too many clients` 0;
  - «Error no controlado» 10 · `"code":"P2028"` 5;
  - `23503` como código, 0;
  - `REGISTRO_SIN_CONVERGER` 0.

  La búsqueda simple de «23503» encuentra 2 líneas, pero son marcas de tiempo y tiempos de respuesta que contienen esos dígitos. Con el código entre comillas o «foreign key constraint», 0.
- **Control positivo:** los 5 `P2028` son «Error controlado del servidor» (`SERVICIO_OCUPADO`), el mismo reparto que al cierre de 01d.
- **Los 10 «Error no controlado» son el inventario conocido de 01d:**
  - 6 fallos simulados de la base en el inicio de sesión: 5 «en la búsqueda» y 1 «al crear la sesión»;
  - 3 `ZodError` de formato de URL;
  - «boom» ×1.
- Ninguno viene de los vínculos ni del borrado. **PA-07 limpia.**

### 2. Verificación final
- **"No se toca" sigue intacto** (`git diff --quiet e615c70` da 0):
  - `backend/prisma`, `infra`, `src/config`, `src/middleware`, `backend/.env.example` y `src/workers`;
  - `bloqueo-clase.ts`, `sesiones-en-vivo.ts`, `salas.ts`, `proximas.ts` y `publicaciones.ts`;
  - los tres handlers de envivo de 01d y `handlers/clases/muro.ts`;
  - `CLAUDE.md`, `.claude`, `docs/ARCHITECTURE-ESSENTIALS.md`, `docs/ARCHITECTURE.md`, `docs/PRD.md` y `docs/DESIGN.md`.
- **`AGENTS.md`** es `153b72a2…8ca5`, el de DH-41.
- **"Se toca" (30):** `git status` da 33 entradas en los paquetes: los 23 archivos del programador, los 7 C-n y las 3 `*.ataque` del tester. Nada fuera de la lista. En `frontend/` solo cambian los 5 archivos de prueba del conteo.
- **`*.ataque`: son 348**, las 345 de git más las 3 nuevas.
  - **Las nuevas:** `vinculos-01e-r1` `f62ac4ff…17b3`, `borrado-01e-r1` `b726e783…c95f` y `borrado-01e-r2` `20d2a32e…20c8`.
  - **Los C-n:** C-42 `c9ee109b…1260`, C-43 `0a407d3a…6533`, C-44 `91c8fd3b…7791`, C-45 `4f7f0be1…f13d`, C-46 `9e8eb5bd…84a4`, C-47 `3c27dd39…dc98` y C-48 `9ff23f47…1b9e`.
  - Todos los hashes coinciden.
  - De las `*.ataque` de git solo cambian esas 7 frente a `e615c70`. No hay `.only`, `.skip` ni `.todo` en las pruebas nuevas.
- **Los dos archivos que mutó el tester quedaron restaurados:** `grabaciones.ts` es `880cea51…4286`, igual que el hash completo de su reporte, y `vinculos.ts` es `cefbc2af…a4f4`.
- **El plan** sigue en 3778 líneas, `ed7e61bc…2b12`.

### 3. Definición de terminado de 01e
- **El requisito** (§E-01e con DH-39 a DH-42, todas en (a)):
  - las rutas 19 a 21, solo para el admin, sin cadenas;
  - la copia al vincular;
  - quitar conserva lo recibido;
  - el reintento del registro;
  - el borrado con lápidas y conservadas, sin tocar el proveedor, con la cola en la transacción y los `CLASE_POR_COMENZAR` cancelados;
  - el conteo con dos cifras;
  - T-47 cerrado.

  Los recursos compartidos van a 01e2 por decisión del humano. No hay nada fuera del plan.
- **Capas y middleware:**
  - `core/` sin infraestructura;
  - `adapters/db` no importa la cola;
  - las rutas usan `protegido()` y `claseDe`, sin verificaciones a mano, y ningún handler encola.
- **Estado de pago:** fuera de toda respuesta (VIVO-1E13, `sinCamposProhibidos`).
- **Consultas sanas:**
  - todas por índice, la sentencia de M-03 incluida y fijada por VIVO-1E15 (c) reforzado;
  - sin N+1;
  - la lista 19 se pagina por llave;
  - el SQL va etiquetado y parametrizado.
- **Sin migración ni cambios en `infra/` o `config/`.** `.env.example` no cambia.
- **`lint`, `build` y `test`:** en verde en los dos paquetes y en `shared/`. PA-07 limpia.
- **Pruebas de autorización:** incluidas para las tres rutas y el conteo.
- **Documentos:** ver el punto 5 (e).

### 4. Arbitraje de lo pendiente
| Pendiente | Arbitraje y destino |
|---|---|
| Los dos `Error` simples de `vincularClase` | Detalle menor, sin efecto. Fila del punto 5 (a), para la limpieza antes de DEPLOY |
| R-29, R-30 y R-31 | Aceptados en el plan. R-29 y R-31 quedan como filas; R-30 ya está cubierto, porque pg-boss reintenta el sondeo |
| La errata «…6286» de `aprobacion.md` | Sin efecto: el archivo coincide con el hash completo del tester. Va en la medición |

### 5. Para el cierre: textos listos para copiar

#### (a) `docs/ESTADO.md` §3
**Destinos que cambian** (solo la celda de "Destino"; cada fila se identifica por su inicio; un texto por línea):
- Fila «| ENVIVO-01 (pregunta del humano del 2026-11-18 sobre los niveles de `clases_vinculadas`)»:
> **Decidida y hecha en 01e (DH-39 a, decisión del humano del 2026-12-01):** al vincularse, la clase recibe todo lo que su origen muestra en ese momento, también lo que el origen recibió por un vínculo ya quitado (`copiarReferenciasDeOrigen`, un solo `INSERT … SELECT`; VIVO-1E03)
- Fila «| ENVIVO-01c (T-10): el principio de orden de bloqueo»:
> **01e, hecho para vincular, quitar, el registro y el borrado definitivo (2026-12-01):** la tabla «quién toma qué» de §E-01e.3. Primero las clases, en orden de `id`; después las grabaciones, en orden de `id` (el borrado, con `tomarGrabacionesDeClase`); al final lo que cuelga de ellas. Nadie toma una clase después de una grabación. Las copias de los recursos compartidos lo repasan en la enmienda de 01e2
- Fila «| ENVIVO-01h (DH-22 a, decisión del humano)»:
> Sin destino mientras el humano no lo pida (no entró en 01d ni en 01e; §E-01e.9)
- Fila «| ENVIVO-01d (para la enmienda de 01e)»:
> **01e, hecho (2026-12-01):** si la relectura trae una vinculada que no tomó, el registro revierte sin escribir y vuelve a empezar, hasta 3 intentos; después lanza el `AppError` `REGISTRO_SIN_CONVERGER` y pg-boss reintenta el sondeo. VIVO-1E07 fija los dos órdenes de llegada

**Filas nuevas** (al final de la tabla, una por línea):
> | ENVIVO-01e2 (DH-40 a, decisión del humano del 2026-12-01): los recursos de aprendizaje compartidos con las vinculadas (PB-2 (a)), separados de 01e por conteo (unos 38 archivos juntos). Orden vigente: 01e → 01e2 → 01i → 01d2 → Enmienda 10 → adaptador del MP4. Su enmienda de arranque repasa el orden de bloqueo de §E-01e.3, las colas de avisos (`muro-c-r1:633`) y las pruebas del muro y de Recursos | La enmienda de arranque de 01e2 | `docs/trabajo/ENVIVO-01-clases-en-vivo/plan.md`, §E-01e y §E-01e.9; `aprobacion.md`, "Aprobación de la enmienda de arranque de 01e por el humano" |
> | ENVIVO-01e (R-31): lo que la plataforma vuelve lápida (al borrar una grabación con la ruta 17 o una clase definitivamente) sigue en el proveedor mientras no tenga copia nuestra (DH-28 (a)), y su espacio cuenta en el plan del proveedor. Si hace falta liberarlo, se borra en su panel. Con el adaptador del MP4, decidir si una lápida sin copia se borra también del proveedor | DEPLOY y la subentrega del adaptador del MP4 | `plan.md`, §E-01e.8 |
> | ENVIVO-01e (para la enmienda de 01i): (1) la lista de vínculos (ruta 19) va en orden de `clase_id`, no alfabético; con pocos vínculos la tabla pide `limite=100`, y un orden por nombre pediría un índice (migración, con PARADA); (2) las grabaciones «sin sesión» que dejó en `campus_dev` el tramo entre 01d y 01e se borran desde la pantalla de 01i (ruta 17); (3) el aviso de «Borrar definitivamente» todavía no nombra las grabaciones: 01i agrega a la frase las dos cifras (`grabacionesQueSeBorran` y `grabacionesQueSeConservan`), con texto aprobado por el humano; (4) vincular, quitar y el borrado invalidan las claves de grabaciones de la clase y la lista de vínculos (inventario (3)) | La enmienda de arranque de 01i | `plan.md`, §E-01e.1, §E-01e.3, §E-01e.4 y §E-01e.7 |
> | ENVIVO-01e (DH-42 a, decisión del humano del 2026-12-01; T-47): si una clase de origen se borra definitivamente antes de que la plataforma registre su última grabación (unos 15 minutos después de la clase en vivo), esa grabación nace como lápida y no llega a sus vinculadas. Sigue en el proveedor. Que llegue pediría guardar los vínculos de una clase borrada (migración) | Sin destino mientras el humano no lo pida | `plan.md`, §E-01e.3 y §E-01e.9; `revision.md`, "Verificación de la corrección por T-47 — ENVIVO-01e" |
> | ENVIVO-01e (R-29): la carrera entre la copia de un vínculo y la lápida de la ruta 17 puede dejar en `grabaciones_de_clase` una referencia a una lápida. No se ve en ninguna lista ni se cuenta (la clasificación del borrado la salta). Si un día se quiere limpiar, con una tarea de mantenimiento | Sin destino (riesgo aceptado) | `plan.md`, §E-01e.3 y §E-01e.8 |
> | ENVIVO-01e (detalle menor del manager): `vincularClase` (`backend/src/adapters/db/vinculos.ts`) lanza dos `Error` simples para estados imposibles («La clase tomada no se leyó.» y «El vínculo recién escrito no se leyó.»); `CLAUDE.md` prefiere `AppError` en `adapters/` | El retiro de compatibilidad e higiene antes de DEPLOY | `revision.md`, "Verificación del resumen — ENVIVO-01e" |

#### (b) Mensaje de commit propuesto
```
feat(envivo): ENVIVO-01e, clases vinculadas y el borrado definitivo con grabaciones

Solo el administrador vincula una clase a su clase de origen y quita el vínculo (rutas 19 a 21:
GET /api/admin/vinculos y PUT/DELETE /api/admin/clases/:claseId/vinculo), sin cadenas y con las dos
clases activas al vincular. Al vincularse, la clase recibe todo lo que el origen muestra (DH-39 a);
después el registro le reparte cada grabación nueva y reintenta si un vínculo aparece en medio (hasta
3 intentos, REGISTRO_SIN_CONVERGER); quitar conserva lo recibido. El borrado definitivo toma la clase
y sus grabaciones en orden de id, vuelve lápida lo que solo ella muestra y conserva lo que otra clase
muestra (DH-10 a), manda a BORRAR_OBJETOS solo nuestra copia, nunca borra del proveedor (DH-28 a) y
cancela sus CLASE_POR_COMENZAR; el conteo trae las dos cifras. La sesión que desaparece antes del
registro deja una lápida (T-47, DH-42 a). Sin migración. VC-01 y VC-02. C-42 a C-48; listas cerradas
del conteo, VIVO-1D09 y POLITICAS. AGENTS.md: suites por ronda también en el backend (DH-41).
Tester: r1 ROTO (T-47), r2 RESISTE.
```

#### (c) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01e, cerrada (manager: APROBADO).**
> 1. El administrador ya puede vincular una clase a su clase de origen y quitar el vínculo. Por ahora solo con la API; la pantalla llega con 01i.
> 2. Al vincularse, la clase recibe las grabaciones que el origen ya muestra, y después le llega cada grabación nueva. Quitar el vínculo conserva lo recibido.
> 3. Si hay un vínculo, la clase que recibe ya ve esas grabaciones en Recursos › «Grabaciones», sin cambios en la pantalla.
> 4. Borrar definitivamente una clase quita de la plataforma las grabaciones que solo ella muestra y conserva las que otra clase también muestra. Nada se borra del proveedor. El aviso de borrar las nombrará desde 01i.
> 5. Decidiste DH-39 (qué recibe una clase), DH-40 (los recursos compartidos van en 01e2, antes de 01i), DH-41 (la regla de pruebas también en el servidor) y DH-42 (la última grabación de un origen que se borra antes de registrarse queda borrada).
> 6. El tester hizo dos rondas. Encontró un caso raro en el que una grabación llegaba a una clase ya desvinculada; se corrigió con DH-42, y la segunda ronda no encontró nada.
> 7. Pruebas completas en verde: el servidor, 346 archivos y 4376 casos, sin interbloqueos ni errores nuevos; la pantalla, 416 archivos y 9792 casos.
> 8. No hubo migración ni cambios de configuración. Lo pendiente quedó anotado: 01e2, 01i, DEPLOY y el adaptador del MP4.
> 9. Sigue la enmienda de arranque de 01e2 (los recursos compartidos).

#### (d) La medición de la subentrega (para `docs/ESTADO.md` §6)
| Concepto | Valor |
|---|---|
| Rondas del tester | r0 (C-42 y C-44 a C-48), r0 bis (C-43), r1 **ROTO** (T-47, media) y r2 **RESISTE**. Son 2 rondas de ataque |
| Rondas extra por hermanos o estados vecinos | **0.** T-47 no era vecino de un hallazgo anterior: era un hueco del plan, en la regla de la sesión que desaparece. La corrección revisó a todos sus hermanos (las decisiones tomadas después de los bloqueos) y la r2 no encontró nada |
| Resúmenes devueltos | 0 de 2 (la implementación y la corrección de T-47) |
| PARADAS | 0 |
| Correcciones de la enmienda antes de aprobarla | **2 vueltas, con 4 hallazgos del manager:** M-01 y M-02 (el borrado sin tomar las grabaciones y la selección del backend) y M-03 y M-04 (la sentencia sin índice y los comandos en PowerShell). Después, en el ataque, **1 corrección por T-47**, con DH-42. El plan pasó de 3183 a 3638, 3718, 3746 y 3778 líneas |
| Decisiones llevadas al humano | La enmienda, con VC-01 y VC-02. DH-39 (a), DH-40 (a), DH-41 (a) y DH-42 (a), todas las recomendadas. Docker y red del día |
| Reglas nuevas | `AGENTS.md`, "Suites por ronda", extendida al backend (DH-41; `153b72a2…8ca5`): la selección de cada ronda suma las pruebas que leen el código, por grep. Viene de M-02 de esta enmienda y de M-01 de la revisión final de 01g2 |
| Interrupciones | ninguna |
| Desviaciones de proceso | **Mías (3):** (1) en la verificación de M-03 afirmé que VIVO-1E15 (c) distinguía la forma vieja del `OR`, y no era así: con el escaneo secuencial apagado, PostgreSQL recorre el índice entero. El programador lo vio y reforzó el caso. (2) y (3) di por buena dos veces la regla de la sesión que desaparece con la primera lectura, en la revisión de la enmienda y en la verificación del resumen: ese fue el hueco de T-47. **Del programador:** dejó sin prueba propia el orden de `id` de `vincularClase`, que el paso 3 pedía comprobar quitándolo; lo vigilan ATQ-1E-01, 02 y 07 del tester. **Del tester:** guardó por error la salida del lint en un archivo temporal fuera del repositorio, en la carpeta Documentos del humano, y lo borró enseguida; el repositorio no se tocó. **Del plan:** la aserción de VIVO-1E15 (c) no distinguía las formas, y la regla de §E-01e.3 tenía el hueco de T-47. **Del orquestador:** errata en un hash abreviado de `aprobacion.md`: `grabaciones.ts` es `880cea51…4286`, no «…6286», sin efecto en el archivo |
| Incidentes | ninguno |

#### (e) Documentos al cierre de 01e
**Propongo actualizar ahora `docs/ARCHITECTURE-ESSENTIALS.md`, en tres puntos.** Desde 01e dice cosas que ya no son ciertas, y es lo primero que leen la enmienda de 01e2 y la de 01i. Está en "No se toca": lo aplica el orquestador con la autorización del humano, como en 01d. Comprobé que las tres anclas aparecen una sola vez.
1. En "Clases archivadas, borradas y duplicadas", la oración que empieza con «Con clases vinculadas (DOCS-05; RN-12), el objetivo del cliente es que» y termina con «distinguir lo que se borra de lo que se conserva.» se reemplaza completa por:
> Con clases vinculadas (DOCS-05; RN-12; ENVIVO-01e): archivar no quita el vínculo ni lo recibido; borrar definitivamente una clase vuelve lápida las grabaciones que solo ella muestra y conserva las que otra clase también muestra (DH-10 a), nunca borra nada del proveedor (DH-28 a), y su conteo trae las dos cifras (`grabacionesQueSeBorran` y `grabacionesQueSeConservan`); si un origen se borra antes de que se registre su última grabación, esa grabación nace como lápida y no llega a sus vinculadas (DH-42 a).
2. En "Clases en vivo", después de la viñeta que empieza con «- Grabaciones (decisiones del humano y del dueño, 2026-11-11, 2026-11-25 y 2026-11-30):», una viñeta nueva:
> - Clases vinculadas (ENVIVO-01e; DH-12 a y DH-39 a): solo el admin vincula una clase a su clase de origen y quita el vínculo (`GET /api/admin/vinculos`, `PUT` y `DELETE /api/admin/clases/:claseId/vinculo`), sin cadenas (un origen no recibe de otra clase y una clase que recibe no es origen de otra) y con las dos activas al vincular. Al vincularse, la clase recibe todo lo que el origen muestra en ese momento; después, el registro le reparte cada grabación nueva del origen; quitar el vínculo conserva lo recibido. Orden de bloqueo: primero las clases, en orden de `id`; después las grabaciones, en orden de `id`; al final lo que cuelga de ellas. Los recursos compartidos con las vinculadas llegan con ENVIVO-01e2.
3. En "Tablas", la oración «El código de la aplicación no las usa hasta las subentregas de grabaciones.» pasa a:
> Las usan desde ENVIVO-01d (el registro y la reproducción) y ENVIVO-01e (los vínculos y el borrado definitivo).

Si el humano prefiere esperar a 01i, estos tres textos se suman a la fila «ENVIVO-01d: documentos que se actualizan al cierre del tramo de grabaciones (01i)», y la enmienda de 01e2 debe leer §E-01e antes que ESSENTIALS. Si se aplican ahora, de esa fila sale la frase de "Tablas"; sigue en ella lo demás: "Archivos", el "Abierto" de "Clases en vivo" (que todavía nombra «las preguntas de clases vinculadas»), ARCHITECTURE §11 y PRD §6.

**No cambian en 01e:**
- `CLAUDE.md`: 01e no agrega ubicaciones del frontend ni dominios del backend; los vínculos viven en el dominio `envivo`.
- `AGENTS.md`: ya cambió con DH-41.
- `docs/ARCHITECTURE.md`, PRD y `docs/DESIGN.md`: van al cierre de 01i (§E1.10). En 01e no hay interfaz.

### Lo que no pude verificar
- **La conducta del proveedor:** no se le llama; todo se probó con dobles.
- **`origin/main`:** no hice `git fetch`. La rama sigue desde `9271877`, con 01d en `2d0cb34` y 01g2 en `e615c70`.

## Revisión de la enmienda de arranque de 01e2 — ENVIVO-01 (2026-12-01)
Veredicto: **CAMBIOS REQUERIDOS (M-01).** Hay un solo hallazgo que bloquea: la selección de cada ronda deja fuera pruebas de la ruta que cambia. El remedio es pequeño.
- El diseño está bien: el alcance contra PB-2 (a), el orden de bloqueo par por par, las reglas 4 a 6, los avisos, la lista cerrada vacía y «sin C-n».
- Los cinco detalles que no bloquean van abajo y se pueden corregir en la misma vuelta.

**Verificación propia:**
- **El plan:** 4365 líneas, SHA-256 `28229f07cac2441a59a5a477c3ffcc8c50de424dc5f84ed1f88eef7299c1d303`. Frente a la copia previa (`ed7e61bc…2b12`, 3778 líneas), `git diff --no-index --numstat` da 591 inserciones y 4 eliminaciones, en **6 hunks**:
  - la línea de Estado;
  - §E-01e2 (líneas 14 a 599);
  - cuatro notas de una línea «(Enmienda de arranque de 01e2…)»: §D-4 «Copias de recursos», la subentrega 01e, la `VIVO-1E06` de antes y el punto de ataque 9.

  Las 4 eliminaciones son esas mismas líneas, reescritas con su nota al frente. Fuera de eso no se borra nada.
- **El árbol:** HEAD es `523c16d`. Solo cambiaron `plan.md` y `aprobacion.md`; `DEPLOY-investigacion-vps.md` sigue fuera del encargo.
- **El código, leído en `523c16d`:**
  - `crearPublicacion` y el muro: `publicaciones.ts:124-187` y `muro.ts:90-135`;
  - las llamadas directas a `crearPublicacion` en las pruebas;
  - lo que se reutiliza: `bloqueo-clase.ts`, `temas.ts`, `vinculos.ts`, `grabaciones.ts`, `clases-archivadas.ts`, `duplicado-de-clase.ts`, `core/clases/duplicado.ts` (tipos), `core/archivos/politica.ts`, `core/eventos/objetos.ts` y `avisos-de-clase.ts`, `core/clases/borrado.ts` (`partirEnLotes`) y `gestion.ts` (`encolarVarios` de duplicar);
  - las migraciones: los índices de `archivos`, el `CHECK` `archivos_copia_solo_confirmado` y `publicaciones_tema_id_fkey` con `SET NULL`;
  - y las pruebas que retienen filas.
- No corrí suites: es una revisión de plan, sin Docker.

### Problemas que bloquean
#### M-01 — La selección de cada ronda no corre todas las pruebas de la ruta que cambia
**Dónde:** §E-01e2.8, «Pasos», 4 (el comando del backend) y el inventario (2) de §E-01e2.7.

**Qué pasa:**
- Con 01e2, **todo** recurso de aprendizaje que publica el administrador por `POST /api/clases/:claseId/publicaciones` va por el camino con copias:
  - toma `FOR SHARE` del origen;
  - tiene dos lecturas más;
  - corre con su propio `timeout` y su reintento.

  Pasa aunque la clase no tenga vinculadas.
- La selección cubre las pruebas cuyo nombre empieza por `test/muro`, `test/recursos` o `test/archivos`, más las 48 que leen el código. Pero las pruebas de esa ruta no siguen esos prefijos.
- Un grep de las pruebas que tocan la ruta o llaman a `crearPublicacion` (`rg -l -g '*.test.ts' 'publicaciones`|crearPublicacion\(|/publicaciones"' src test`) da **47**. De ellas, **22 quedan fuera** de la selección, y **tres publican recursos de aprendizaje como administrador**, es decir, van por el camino nuevo:
  - `admin-muro-02b-r1.ataque`, con 7 materiales y el token del admin;
  - `autoria-02b-r1.ataque`;
  - `logs-02b-r1.ataque`.
- Es la misma clase de omisión que M-01 de la revisión final de 01g2 y M-02 de esta misma enmienda de 01e: la suite completa del cierre sería el primer lugar donde se vería un rojo.

**Qué se espera:**
- La selección del backend suma, por grep en cada corrida, las pruebas que tocan la ruta de publicar o llaman a `crearPublicacion` (hoy 47).
- La guarda de lista no vacía y la cifra en el resumen van igual que para las 48 lectoras.
- Como mínimo, la selección nombra las tres de arriba, y el inventario (2) las cuenta entre las que ahora van por el camino con copias.
- La forma exacta la decide el arquitecto.

### Problemas que no bloquean (corregir en la misma vuelta)
- **N-01 · R-33 dice «más allá, 500 sin escribir».**
  - Pasado el `timeout` de 15 s, Prisma responde `P2028`, y `traducirErrorDeTransaccion` (`adapters/db/errores.ts:84`) lo vuelve `503 SERVICIO_OCUPADO`, no 500.
  - El caso típico es esperar detrás del borrado definitivo de una vinculada archivada, que puede durar hasta 30 s: esa vinculada se toma aunque no vaya a recibir nada.
  - Que el texto de R-33 y la fila de `ESTADO.md` digan `503 SERVICIO_OCUPADO`. Que PA-07 cuente ese `P2028` como esperado solo si una prueba lo provoca.
- **N-02 · `planDeCopiasDeRecurso` desestructura `{ ahora, generarId }: DatosDeLaCopia`, pero `DatosDeLaCopia` (`core/clases/duplicado.ts:72`) exige `claseId`.**
  - Con varias receptoras, ese `claseId` no significa nada.
  - Que el plan diga `Omit<DatosDeLaCopia, "claseId">` o `Pick<…, "ahora" | "generarId">`, para que el programador no invente un `claseId` de relleno.
- **N-03 · Los avisos y `configuracion`.** §E-01e2.4 no lo nombra. Que diga que el `MATERIAL_CREADO` de cada copia sigue los mismos interruptores que cualquier otro: el consumidor de NOTIFICACIONES los aplica, y 01e2 no cambia nada.
  - Sobre el doble aviso (un alumno inscrito en el origen y en la vinculada): la explicación del plan basta. Sugiero una fila de `ESTADO.md` para el encargo de NOTIFICACIONES, por si quiere agruparlos.
- **N-04 · Los documentos del cierre.** `docs/ARCHITECTURE-ESSENTIALS.md:124` («Clases vinculadas», aplicado al cierre de 01e) termina con «Los recursos compartidos con las vinculadas llegan con ENVIVO-01e2.». Al cerrar 01e2 esa frase ya no es cierta.
  - Que §E-01e2.9 proponga su reemplazo. Por ejemplo: «Los recursos de aprendizaje que el admin publica en el origen llegan como copias a cada vinculada activa (ENVIVO-01e2, PB-2 (a)).».
- **N-05 · VIVO-1E2-09 (b)** («la publicación retiene O y el borrado se forma detrás: `409 CLASE_CON_COPIAS_EN_CURSO`») solo responde 409 si la publicación lleva **un adjunto**: sin archivos no hay `copia_de` y el borrado sigue. Que el caso lo diga.

### Lo que revisé y está bien (los nueve puntos del encargo)
1. **Alcance contra RF-76, RN-12 y PB-2 (a).** La tabla de §E-01e2.1 cubre cada evento: publicar, editar o mover, borrar, comentar, vincular, quitar o cambiar de origen, archivar y restaurar las dos clases, borrar definitivamente y duplicar.
   - Coincide con PB-2 (a), aprobada: copia al publicar, sin sincronizar, cada clase con sus comentarios, al vincular no se copia lo anterior y borrar el origen no toca la vinculada.
   - Coincide también con N-11 (una archivada no recibe) y con DH-12 (a) (quitar conserva lo recibido).
   - La diferencia con DH-39 (a), que trae las grabaciones al vincular, está explicada y es la que aprobó PB-2 (a).
   - RN-12 deja abierto «si borrar o editar alcanza a la vinculada»: lo cierra PB-2 (a), y §E-01e2.9 propone el texto.
   - El único hueco era restaurar una vinculada archivada, y es DH-43.
2. **El orden de bloqueo, contra el código.**
   - Hoy `crearPublicacion` no toma la clase: solo las llaves foráneas toman `FOR KEY SHARE`.
   - El camino nuevo toma `FOR SHARE` del origen y de las vinculadas en una sentencia ordenada, **antes** de escribir. Después toma el tema (`FOR KEY SHARE`), las filas nuevas y los archivos del original. No hay **ningún ascenso** sobre las filas de clase: lo que viene después es más débil, `FOR KEY SHARE` por las llaves foráneas.
   - Lo comprobé par por par:
     - **Vincular:** `PUT` V→O toma V y O en orden de `id`, igual que P. No hay ciclo en ninguno de los dos órdenes.
     - **Quitar:** toma V con `FOR NO KEY UPDATE`, que choca con `FOR SHARE`, así que van en serie.
     - **Archivar y restaurar:** un `UPDATE` de la fila de la clase, que choca con `FOR SHARE`.
     - **Registro de grabaciones y duplicar:** los dos son `FOR SHARE`, compatibles.
     - **Borrado definitivo:** `FOR UPDATE`, en serie con P.
     - **Temas y categorías:** `temas.ts`, `categorias.ts` y `maestros-de-clase.ts` toman `bloquearClase` antes de lo suyo, así que el tema que coincide no cambia mientras P tiene la clase. `publicaciones_tema_id_fkey` es `SET NULL`.
     - **Ruta 17 y `COPIAR_OBJETOS`:** no toman clases.
   - Nadie toma una clase después de algo que cuelga de ella. La regla de la relectura repite la lección de T-47.
3. **Reglas 4, 5 y 6.**
   - **Índices:** cada lectura nueva usa uno existente:
     - `clases_vinculadas` por `origen_id`;
     - `clases` por llave primaria;
     - `temas` por llave primaria y por `(clase_id, orden, id)`, con tope de 30;
     - `archivos` por `publicacion_id` (`archivos_publicacion_id_idx`), con hasta 5.
   - **Sin ciclos:** las copias se escriben con un `createMany` por tabla, y VIVO-1E2-12 fija que el número de sentencias no cambia con 1, 2 o 5 vinculadas.
   - **Cola:** los trabajos se encolan en la misma transacción, por el callback de `muro.ts`, que ya importa `encolar`. `encolarVarios`, `partirEnLotes`, `COLA_COPIAR_OBJETOS`, `MAXIMO_COPIAS_POR_TRABAJO` y `COLA_MATERIAL_CREADO` ya existen.
   - **Archivos:** la copia de objetos es del lado del almacén, con el worker de ADMIN-01 sin cambios. No se pide nada nuevo de `adapters/storage`.
   - **Las copias en curso:** quitar un adjunto en copia ya pone `copiaDe: null` al descartarlo (`recursos.ts:265`, `publicaciones.ts:339`), así que el `CHECK` no se rompe.
4. **Avisos:** un `MATERIAL_CREADO` por copia, con su id, en la misma transacción. El doble aviso al alumno inscrito en las dos clases está explicado. `muro-c-r1:633` no cambia, porque las colas de avisos se nombran solo en `muro.ts`. Falta N-03.
5. **Inventarios, lista cerrada y C-n, con mi grep.**
   - Las seis llamadas directas a `crearPublicacion` van por el camino sin copias: anuncios, o un material sin `bloque` (`archivos.integracion:452` y `recursos.integracion:309`). Sus callbacks de cero o un parámetro siguen compilando. **La lista cerrada vacía es correcta.**
   - `SIN_CONVERGER` solo aparece en lo de 01e. Ninguna prueba fija el conjunto de códigos del backend: `AppError.codigo` es `string`. `PUBLICACION_SIN_CONVERGER` no entra en `CODIGOS_ENVIVO` ni en ningún mapa del frontend. **«Sin C-n» es correcto.**
   - `temas-01a-r1:985` solo admite `FOR KEY SHARE` en `referencias.ts` y `entregas.ts`, y la toma nueva es `FOR SHARE`.
   - Las retenciones de la fila de la clase (`clases-archivadas-r1` ADM-T1A04, que publica un **anuncio**, y `duplicado-de-clase`) no publican recursos de aprendizaje.
   - "Se toca" son 10: los dos `README` existen y ninguna prueba los lee.
6. **La selección.**
   - Los comandos son los de 01e, en Git Bash, con la guarda de lista no vacía. Los archivos que nombra existen.
   - En el frontend, la única prueba que lee `backend/src` es `lib/errores-ch3-r2.ataque`. Lo comprobé por grep: las otras coincidencias son comentarios. Como no cambia ningún archivo del frontend ni de `shared/`, basta con ella.
   - Falta M-01.
7. **Pruebas requeridas:**
   - Autorización: rol incorrecto, el maestro de otra clase, el alumno de O fuera de V, el alumno restringido y `PALABRAS_QUE_NUNCA_SALEN` con `estadoPago`.
   - Carreras con "Bloqueos en las pruebas", en los dos órdenes.
   - Una mutación por guarda: el reintento, el filtro de archivadas, la toma, el origen tomado y las dos sentencias.
   - Falta N-05.
8. **DH-43 y RC-01.** La pregunta se entiende sola, con el ejemplo de julio a septiembre, y las opciones son honestas: la (b) pide una migración o fechas frágiles. RC-01 tiene el tono de §9.
   - No falta ninguna decisión del humano.
   - Conviene que el humano **sepa**, sin decidir nada, dos cosas: que publicar un recurso puede esperar hasta 15 s (R-33) y que el alumno inscrito en las dos clases recibirá dos avisos.
9. **El carril** sigue siendo el sensible del encargo, con aprobación por escrito. Los documentos del cierre son correctos (PRD RN-12 y RF-76, ESSENTIALS «Archivos», ARCHITECTURE §8), y falta N-04.

### Para el humano (después de la corrección)
- **DH-43 · Restaurar una vinculada archivada: ¿recibe los recursos que su clase de origen publicó mientras estuvo archivada?** Ejemplo: «Historia A asíncrona» se archiva en julio. En agosto publicas «Guía de la unidad 3» en «Historia A». En septiembre restauras la asíncrona.
  - **(a) Recomendada: no la recibe.** Conserva lo que ya tenía y recibe lo que publiques desde que la restauras. Si quieres esa guía ahí, la publicas en la asíncrona. Es la misma regla que al vincular: solo llega lo que se publica mientras la vinculada puede recibirlo.
  - **(b) Al restaurarla, recibe lo que se publicó mientras estuvo archivada.** Hace falta guardar a quién no le llegó cada recurso (una migración) o calcularlo por fechas, que falla si se archiva y se restaura varias veces.
- **RC-01**, un texto del servidor que la pantalla no muestra: «No pudimos publicar el recurso. Inténtalo de nuevo.»
- **Para que lo sepas** (no lo decides):
  - publicar un recurso de aprendizaje puede esperar hasta 15 segundos si alguien está cambiando su clase o una vinculada en ese momento;
  - un alumno inscrito en la clase de origen y en la vinculada recibirá dos avisos del mismo recurso, uno por clase, cuando existan los avisos.

## Verificación de la propuesta de la comprobación de 01g2 (2026-12-01)
Veredicto: **LISTA PARA EL HUMANO.** Nada bloquea llevarla al humano.
- Las tres soluciones recomendadas (A1, B1 y C1) se pueden hacer con el código de `523c16d`, sin romper pruebas existentes, sin C-n y con la lista cerrada vacía.
- Los cinco puntos de abajo no cambian ninguna decisión. Dos de ellos (N-01 y N-02) cambian un poco lo que el humano debe leer en DH-45 y DH-46. Lo demás lo pasa el arquitecto a la enmienda de arranque de 01g2b, si el humano la elige.

**La propuesta:** `propuesta-comprobacion-01g2.md`, 319 líneas, SHA-256 `20bfb003aefb1d68fb4c8a4538caf6ea3b1968d1f38ae37bf246bc5ae78d8280`. Las tres observaciones coinciden con `aprobacion.md`, "Resultado de la comprobación humana de 01g2". No cotejé `plan.md`, como pidió el orquestador. No corrí suites.

### Lo que comprobé contra el código de `523c16d`
1. **A1 genera CSS con nuestros tokens.**
   - `tokens.css` anula colores, tamaños de letra, fuentes, pesos, radios, sombras y desenfoques (líneas 103-112). No anula `--spacing`, `--breakpoint-*` ni `--aspect-*`.
   - Por eso `h-105` (105 × 0.25 rem = 420 px, DESIGN.md §5: «la escala es la de Tailwind… `--spacing: 0.25rem`»), `max-h-svh`, `aspect-auto` y la variante `max-sm:` generan CSS. `max-sm:` ya se usa 5 veces en `src/`.
   - Sin corchetes, la lista exacta de valores arbitrarios (`components/layout/estatico-r1.ataque:138`) no cambia.
   - **El orden:** ninguna prueba de 01g2 fija el orden del DOM. Solo usan `closest("section")`, `closest("li")`, `closest("[id]")` y `closest('[data-…]')`, ni en `reproductor-01g2`, ni en `caminos-01g2`, ni en `grabaciones-01g2`, ni en las dos `*.ataque` de 01g2.
   - VIVO-1G2-04 (`iframe?.closest("[id]")`) sigue si el `id` queda en el `div` exterior, como dice la propuesta.
   - Mover la nota y el enlace antes del `iframe` deja el orden del DOM, el visual y el del foco iguales. No usa `order-*`.
2. **B1, la pantalla completa:**
   - Que nuestra página ponga en pantalla completa su propio `iframe` no depende del `sandbox`. `allow="fullscreen"` y `allowFullScreen` solo gobiernan lo que pide el contenido de dentro, así que la propuesta acierta.
   - No es una mutación, así que no la alcanzan ni `enEspera` ni `guardas-de-doble-clic-estatico` (busca `.mutate(` y `.mutateAsync(`). La guarda con ref de la propuesta es de más y no estorba.
   - `clases-r1.ataque` V-06 cuenta `enEspera=` por archivo (`reproductor-de-grabacion.tsx`: 0) y prohíbe `disabled`. El botón no lleva ninguno de los dos: se oculta con `fullscreenEnabled`, así que la cuenta no cambia.
   - El manejo de errores (`try/catch/finally` con un solo aviso y `useMontado`) sigue `CLAUDE.md`.
   - La prueba con `Object.defineProperty`, un espía en `HTMLIFrameElement.prototype` y `fullscreenchange` es la forma correcta sin la API en jsdom.
3. **C1, el estado de la navegación:**
   - `location.state` ya tiene precedente: `features/auth/login-view.tsx:17`.
   - El `hash` lo lee `features/auth/hooks.ts:218` para el token, así que evitarlo es correcto.
   - `lib/ruta-de-clase.ts` lo comparten los dos módulos, así que la regla 9 se cumple. `refactor-01c-r1.ataque:420` («ningún archivo de `lib/` importa de `features/`») y `:429` (dónde se define cada símbolo movido) no cambian con dos exportaciones nuevas.
   - Llegar desde «Clases en vivo» es otra ruta, así que Recursos se monta de nuevo y `useAlPulsarLaSeccionActiva` no lo toma como pulsar la sección.
   - El `h2` se pinta desde el primer render (`bloque-de-grabaciones.tsx:177-180`).
   - Los ganchos de foco del bloque (líneas 98-125) solo actúan con el foco perdido o al cambiar de clase.
   - VIVO-1G2-15 (`caminos-01g2:503-530`) solo afirma el `href` y que aparece el `h2`.
4. **Las 36 pruebas que leen todo `src/`, contra los 11 archivos.** Las que nombran alguno de ellos son 13. Todas siguen en verde con lo propuesto:
   - `clases-r1` (cuenta `enEspera=`);
   - `estatico-01f` (VIVO-1F27 (c) prohíbe en `en-vivo-view.tsx` `target=`, `rel=` y «Ocultar»; `state=` no);
   - `layout/estatico-r1` (V-17);
   - `estatico-02c-r1` (quién llama a `perspectivaDeRuta`);
   - `refactor-01c-r1`;
   - `entregas-01d-r1` (`_blank` una vez);
   - `ver-mas-01e-r3` y `estatico-03c1-r1`, sobre `features/clases/hooks.ts`: sin tipos fuera de `types.ts` y ciertos ganchos exportados;
   - `apiClient-ch3-r1`, `estatico-ch3-r1` y `guardas-ch4-r1`: líneas fijas que no cambian;
   - `traduccion-01g2`;
   - `barra-inferior-01h2`.

   **Lista cerrada vacía y sin C-n: correcto.**
5. **Los conteos:** A1 = 3, B1 = 7, C1 = 7, y juntas 11. Son los archivos que comparten A1 y B1 (la prueba nueva y DESIGN.md) y B1 y C1 (`hooks.ts`, DESIGN.md y `CLAUDE.md`). **Cuadran.**
   - **El carril:** normal para B1 y C1, que son conducta. Trivial si va solo A1, porque no toca `*.ataque` ni lógica (`AGENTS.md`, "Trabajo visual").
6. **Decisiones y textos:**
   - DH-44 a DH-47 se entienden solas, con ejemplo y opciones honestas. Ninguna promete lo que no se sabe: A1′ queda condicionada al punto 2.
   - GR-19 («Ver en pantalla completa») lleva verbo y objeto, y GR-20 dice qué pasó y qué hacer, como pide §9.
   - Los textos para `DESIGN.md` §7.35 y para `CLAUDE.md` coinciden con lo propuesto.
   - La comprobación humana trae 7 puntos y se limita a lo que jsdom no ve.

### Puntos para la enmienda de 01g2b (no bloquean llevarla al humano)
- **N-01 · C1: falta decir qué pasa al recargar, y «una vez por `location.key`» no sobrevive a un montaje nuevo.**
  - React Router guarda `state` y `key` en `history.state`. Recargar esa página, o volver a ella con atrás después de haber subido, vuelve a llevar el foco y la página a «Grabaciones».
  - Atrás y adelante los da por buenos la propuesta. Recargar no lo menciona.
  - Una ref en el componente se pierde si el bloque se monta de nuevo con la misma `key`.
  - Lo que se espera:
    - fijar la conducta al recargar (lo natural es que también vuelva a «Grabaciones»), con su caso en `caminos-01g2b`;
    - decir dónde vive la memoria de las llaves ya atendidas. Con una ref basta si se justifica que no hay remontaje con la misma `key`; si no, en memoria fuera del componente, como pide `CLAUDE.md` para lo que debe durar más que el montaje.
  - Que **no** se limpie el estado con `navigate(…, { replace: true })`: crea otra `location.key` en la misma ruta y `useRecargarAlPulsarLaSeccion` lo tomaría como pulsar la sección.
  - DH-46 (a) debe decir en llano que atrás y recargar vuelven a llevar a «Grabaciones».
- **N-02 · B1: el momento de la llamada y el iPad.**
  - `requestFullscreen()` necesita la activación del clic. El manejador la llama antes de cualquier `await`, con la guarda síncrona primero. Que el plan lo diga, y que la prueba lo vigile: la llamada ocurre en el mismo turno del clic.
  - En iPad (iPadOS 16.4 y después) `fullscreenEnabled` es verdadero y el botón aparece. DH-45 (a) debe decir «en computadora, Android y iPad sí; en iPhone no».
- **N-03 · A1: el salto de 640 px contra los 768 px del marco.**
  - Entre 640 y 767 px el marco ya está en modo de teléfono (barra inferior), pero el reproductor vuelve a 16:9: a unos 700 px de ancho son unos 390 px de alto, casi lo mismo que 420.
  - No cambia la recomendación. Que la enmienda diga por qué `sm` y no `md`: es el mismo salto que la fila de la grabación, `sm:flex-row`.
- **N-04 · La selección de cada ronda de 01g2b suma `src/lib`.** C1 cambia `lib/ruta-de-clase.ts`, así que se suma esa carpeta a `src/features/clases`, `src/features/envivo` y las 36 que leen todo `src/`.
- **N-05 · Recordatorios para el programador, por las 36 pruebas:**
  - ningún «Ocultar» en un `.tsx`, tampoco en comentarios (V-17, la lección de 01g2);
  - ningún tipo nuevo en `hooks.ts` ni en `lib.ts` (van en `types.ts`);
  - el botón de B1 se oculta, nunca lleva `disabled`;
  - los dos textos van en `data.ts`.

### Qué cambia de lo que lleva el orquestador al humano
- **DH-45 (a):** «aparece en computadora, en Android y en iPad; en iPhone no». La propuesta dice solo «en computadora y en Android sí; en iPhone no».
- **DH-46 (a):** agregar «Si vuelves a esa página con atrás o la recargas, también te lleva a «Grabaciones».».
- Lo demás (DH-44, DH-47, GR-19, GR-20 y la comprobación de 7 puntos) va tal cual.

## Verificación de la corrección — enmienda de arranque de 01e2 (2026-12-01)
Veredicto: **APROBADO PARA EL HUMANO.** M-01 queda cerrado, y N-01 a N-05 también.
- Corrí el comando literal del plan, solo la parte que arma la lista: da las cifras que declara el arquitecto, y la guarda se detiene con una lista vacía.
- Recomiendo la regla nueva para `AGENTS.md`, con un ajuste opcional.

**El plan:** 4405 líneas, SHA-256 `fe10162cc3e97d888e2cd5bb880d662a6663508a86f83291694cafcde8e66796`. Frente a la copia que revisé (`plan-antes-01e2-c1.md`, `28229f07…d303`, 4365 líneas), `git diff --no-index` da **50 inserciones y 10 eliminaciones en 17 hunks**:
- la línea de Estado;
- 16 hunks dentro de §E-01e2. El último es §E-01e2.R, que va de la línea 619 a la 639; §E-01e empieza en la 640.

No cambia nada fuera de §E-01e2 ni se borra nada fuera de lo corregido.

### M-01: cerrado
- **El comando del paso 4**, en Git Bash desde `backend/`, hasta el `echo` y sin Vitest, imprime: «pruebas que leen el código: 48; pruebas de publicar: 47; unión: 83». Sale con 0.
  - Las dos listas comparten 12 archivos (`uniq -d`). Ninguna ruta nombra `.env`.
- **La guarda funciona:** con un patrón que no encuentra nada, `rg` sale con 1 y la cadena `&&` se detiene. Con la variable vacía, `[ -n "$publicadoras" ]` sale con 1.
- **Las tres pruebas del camino nuevo** existen y van nombradas en el comando: `admin-muro-02b-r1.ataque`, `autoria-02b-r1.ataque` y `logs-02b-r1.ataque`.
- **El inventario (2)** las cuenta, y si alguna que cuenta sentencias, transacciones o líneas de log queda en rojo, es PARADA. Es lo correcto.
- **Lo demás está bien:**
  - el patrón con el acento grave va entre comillas simples, así que es literal en Git Bash;
  - `sort -u` une sin repetidos las rutas con `\` que escribe `rg`, y Vitest las acepta (lo comprobé en 01e);
  - el tester usa la misma selección.
- **Hermanos:** `crearPublicacion` es la única función de producción con un camino nuevo, y las pruebas del borrado, de duplicar y de `COPIAR_OBJETOS` ya estaban en la selección. Coincide con mi lectura de 01e2.

### N-01 a N-05: cerrados
- **N-01:** R-33 y su fila de `ESTADO.md` dicen `503 SERVICIO_OCUPADO`, con el caso típico y la nota para PA-07.
- **N-02:** la firma lleva `Omit<DatosDeLaCopia, "claseId">`.
- **N-03:** el `MATERIAL_CREADO` de cada copia sigue los interruptores de `configuracion`, que aplica el consumidor de NOTIFICACIONES. Hay fila de `ESTADO.md` por el doble aviso.
- **N-04:** la oración de ESSENTIALS:124 tiene su reemplazo en §E-01e2.9.
- **N-05:** VIVO-1E2-09 (b) lleva un adjunto y una vinculada activa, más el control sin adjunto. El par de §E-01e2.3 dice lo mismo.

### La regla propuesta para `AGENTS.md`
- **Es correcta y no se pisa con lo que ya dice la viñeta.** "Suites por ronda" ya pide la suite del módulo tocado, las pruebas que el plan nombre y, desde 01g2 y 01e, las que leen el código. La oración nueva suma un cuarto grupo, las que ejercitan la ruta o llaman a la función cuyo camino cambia, buscadas por grep. Ninguna parte contradice a otra.
- **El motivo es real:** son tres omisiones de la misma clase seguidas (M-01 de 01g2, M-02 de 01e y M-01 de 01e2).
- **La recomiendo.** Dos ajustes opcionales, que decide el humano:
  - decir que vale en los dos paquetes: en el frontend, «la ruta» es la URL de la API o la de la pantalla, y «la función», el gancho o el componente;
  - decir que si el grep reúne casi toda la suite (por ejemplo, porque cambia `enTransaccion` o `apiClient`), la ronda corre la suite completa del paquete.
- El texto lleva `<fecha>`: se llena con la de la autorización.

### Lo que lleva el orquestador al humano
- **DH-43 · Restaurar una vinculada archivada: ¿recibe lo que su origen publicó mientras estuvo archivada?** Va con el ejemplo de julio a septiembre de §E-01e2.9 y en mi revisión anterior.
  - **(a) Recomendada: no lo recibe.** Conserva lo que tenía y recibe lo que se publique desde la restauración.
  - **(b) Al restaurarla, lo recibe.** Hace falta una migración o un cálculo por fechas, que es frágil.
- **RC-01**, un texto del servidor que la pantalla no muestra: «No pudimos publicar el recurso. Inténtalo de nuevo.»
- **La regla de `AGENTS.md`:** el texto de §E-01e2.R, con mis dos ajustes opcionales si los quiere.
- **Para que lo sepa** (no decide nada):
  - publicar un recurso de aprendizaje puede esperar hasta 15 s si alguien cambia en ese momento su clase o una vinculada; más allá, la publicación no se hace y la pantalla pide intentarlo de nuevo;
  - un alumno inscrito en las dos clases recibirá dos avisos del mismo recurso cuando existan los avisos.

## Revisión de la enmienda de arranque de 01g2b — ENVIVO-01 (2026-12-01)
Veredicto: **CAMBIOS REQUERIDOS (M-01).** Hay un solo hallazgo que bloquea: con dos grabaciones abiertas, la salida de la pantalla completa puede llevar el foco al botón de la otra fila. El remedio es pequeño.
- El resto cumple lo que el humano aprobó en DH-44 a DH-46, y el `WeakSet` por objeto `location` funciona con la versión de React Router del proyecto.
- La selección da las cifras que declara el arquitecto, y las anclas de los documentos existen una sola vez.

**Verificación propia (sin suites ni Vitest; el backend está corriendo las rondas de 01e2):**
- **El plan:** 4802 líneas, SHA-256 `9c4260bce08b8d75086dca41c81236dea81e6f9952ad93c5d2f23637b7757d43`. Frente a la copia previa (`fe10162c…6796`, 4405 líneas), `git diff --no-index` da 398 inserciones y 1 eliminación, en **3 hunks**:
  - la línea de Estado;
  - §E-01g2b (líneas 14 a 409);
  - una nota de una línea bajo «### §E-01g2.1. Diseño», en la línea 1651.
- **§E-01e2 no cambió ni un byte:** sus 626 líneas, la 14 a la 639 de la copia y la 410 a la 1035 de hoy, dan el mismo SHA-256 (`d7f085f0…`).
- **`AGENTS.md`:** `0f4948a7…5422`, el que registró el orquestador.
- **El código:** lo leí en el árbol de hoy (`523c16d`; 01e2 no toca `frontend/`):
  - el reproductor, el bloque, `useFocoAlTituloDeLaClase` y `useFocoAlPerderseElControl`;
  - `main.tsx`, que usa `StrictMode` y `RouterProvider` con `createBrowserRouter`;
  - `react-router` 7.18.4: el `<Router>` interno arma el objeto `location` con `useMemo` sobre `[basename, pathname, search, hash, state, key, navigationType, mask]` (`node_modules/react-router/dist/development/chunk-OB3PAWPO.mjs:7168-7184`).

### Problemas que bloquean
#### M-01 — Con dos grabaciones abiertas, la salida de la pantalla completa puede mover el foco al botón de la otra fila
**Dónde:** §E-01g2b.2, «Salir» (`usePantallaCompleta(botonRef)`), y VIVO-1G2B-05.

**Qué pasa:**
- DH-38 (a) permite varias grabaciones abiertas a la vez, y cada `ReproductorDeGrabacion` monta su propio gancho, que escucha `fullscreenchange` en `document`.
- Al salir de la pantalla completa de la fila 1 con el foco perdido, **todos** los ganchos montados ven `fullscreenElement === null` y `focoPerdido(document)`, y cada uno enfoca su botón.
- El foco termina en el botón del último que escuchó, que puede ser el de la fila 2, no el de la fila desde la que la persona entró.
- La firma propuesta ni siquiera recibe el `iframe`, así que el gancho no puede saber si era el suyo.
- El plan lo nombra como punto de ataque («dos grabaciones abiertas a la vez y la pantalla completa de una»), pero el diseño no lo resuelve: sería una ronda segura del tester.

**Qué se espera:**
- El gancho recibe también la ref del `iframe` y actúa solo en el reproductor cuyo `iframe` estuvo en pantalla completa. Por ejemplo, al entrar (`fullscreenchange` con `document.fullscreenElement === iframeRef.current`) se recuerda en una ref de ese gancho; al salir, solo ese mueve el foco, a su botón, y olvida.
- VIVO-1G2B-05 suma el caso con dos filas abiertas: salir de la pantalla completa de la segunda con el foco perdido lleva el foco al botón de la segunda, y la primera no se mueve, en los dos órdenes de apertura. Va con su mutación: sin esa memoria, el caso falla.
- La forma exacta la decide el arquitecto.

### Problemas que no bloquean (en la misma vuelta)
- **N-01 · VIVO-1G2B-08, «recargar», no necesita `vi.resetModules`, y conviene evitarlo.**
  - La llave del `WeakSet` es el **objeto** `location`, no su `key`. Un router nuevo (`createMemoryRouter` con la entrada y su `state`) arma un objeto nuevo que el `WeakSet` nunca vio, así que el caso ya cubre la recarga con la memoria del módulo de siempre.
  - `vi.resetModules` con importaciones dinámicas puede cargar otra copia de React y de `react-router` distinta de la de `@testing-library`, y fallar por razones ajenas.
  - Que el plan diga «un router nuevo, sin reiniciar módulos», y que el caso afirme que la memoria del módulo sí tiene la llegada anterior: el remontaje sin navegar no enfoca (VIVO-1G2B-10).
- **N-02 · La guarda de B1 compara `document.fullscreenElement !== null`.**
  - En jsdom, y en un navegador con la API solo prefijada, la propiedad es `undefined`, y la guarda cortaría siempre. Hoy no importa: el botón solo se pinta con `fullscreenEnabled === true`, y las pruebas definen el getter.
  - Que diga `(document.fullscreenElement ?? null) !== null`, o `!= null`, y lo mismo en la salida.
- **N-03 · C1: decir dónde corre lo del `WeakSet`.** Marcar la llegada y enfocar van **en un efecto** (`useEffect` sobre `location`), nunca durante el render.
  - En `StrictMode` el render corre dos veces. Con el efecto, la segunda pasada del efecto encuentra la llegada ya marcada y no hace nada, que es lo correcto.
  - Que VIVO-1G2B-10 monte bajo `StrictMode` (como `contrasena-r1.ataque`), además del componente que monta el gancho dos veces.

### Lo que revisé y está bien
1. **Lo que aprobó el humano.**
   - **DH-44 (A1):** las clases, el orden (nota, línea con el enlace y el botón, y después el `iframe`), el `id` en el `div` exterior y la rama `video` en 16:9 sin cambios.
   - **DH-45 (B1):** el botón aparece en computadora, Android y iPad, y no en iPhone; se oculta, nunca `disabled`. Los textos son GR-19 y GR-20, y `ATRIBUTOS_DEL_REPRODUCTOR` no cambia.
   - **DH-46 (C1):** «atrás», «adelante» y recargar llevan a «Grabaciones», y «Recursos» de la barra no lleva estado. Todo coincide con el texto de §E-01g2b.
2. **El `WeakSet` por objeto `location` funciona** con React Router 7.18.4:
   - el objeto sale del `useMemo` del `<Router>`, así que es el mismo entre renders sin navegar (un remontaje no roba el foco) y nuevo en cada navegación;
   - volver a la misma entrada con «atrás» o «adelante» pasa por otra página antes, así que el objeto es nuevo;
   - recargar crea un router nuevo, con objeto nuevo y memoria nueva.
   - **`StrictMode`:** ver N-03.
   - **`key={claseId}`:** no aplica. Llegar desde «Clases en vivo» es otra ruta, así que Recursos se monta de nuevo, y saltar a otra clase no lleva estado.
   - **Recursos en carga, en error o sin grabaciones:** el `h2` existe en todos esos estados (`bloque-de-grabaciones.tsx:177-180`).
   - **Si la vista se reemplaza por un mensaje:** el bloque no se monta y el estado se ignora.
   - **Al recargar no se pisan los focos:** `useFocoAlTituloDeLaClase` solo actúa si el foco está en la raíz de la vista, y `useFocoAlPerderseElControl` solo si se perdió un control. Ninguno de los dos quita el foco del `h2`. Los efectos del hijo corren antes que los de `ClaseLayout`.
3. **B1:**
   - la llamada en el mismo turno, dentro del `try`, y su afirmación sin esperar en VIVO-1G2B-03;
   - un solo aviso, ninguno desmontado;
   - el foco al salir (salvo M-01);
   - `sandbox` y `allow` sin cambios;
   - la regla de errores del frontend.
4. **Inventarios, lista cerrada y C-n**, con mi grep de la revisión anterior y las vigiladas de §E-01g2b.6:
   - V-06 (`enEspera=`), los valores arbitrarios, VIVO-1F27 (c) en `en-vivo-view.tsx`, VIVO-1G2-18 (c), (d) y (f), `_blank` (`entregas-01d-r1:896`), `estatico-02c-r1`, `refactor-01c-r1`, `ver-mas-01e-r3:314` (tipos en `hooks.ts`; `WeakSet<object>` es un argumento de tipo, no una declaración) y VIVO-1G2-15.
   - Ninguna fija el orden del DOM, las llaves de `TEXTOS_GRABACIONES` ni el `state` del enlace.
   - **Lista cerrada vacía y sin C-n: correcto. "Se toca" (11): correcto.**
5. **La selección.** Corrí en Git Bash, desde `frontend/`, el comando literal hasta el `echo`, sin Vitest:
   - imprime «pruebas que leen todo src/: 36; pruebas de las pantallas: 63; unión: 96» y sale con 0;
   - las dos listas comparten 3 archivos: `barra-inferior-01h2`, `traduccion-01g1` y `estatico-01f`;
   - ninguna ruta nombra `.env`;
   - con un patrón que no encuentra nada, la guarda sale con 1.
6. **Pruebas, comprobación y carril.**
   - Las pruebas usan el router real y `app/providers.tsx`. La matriz de §E-01g2b.4 está completa. GR-20 tiene sus dos caminos probados, y hay una mutación por guarda: la ref, el orden del clic, el `WeakSet` y la API.
   - La comprobación humana trae 7 puntos y se limita a lo que jsdom no ve.
   - El carril es normal. La regla 9 se cumple con `lib/ruta-de-clase.ts`.
7. **Los textos de §E-01g2b.5** describen lo que se construye, incluidos el iPad, «atrás» y recargar. Comprobé que sus anclas aparecen **una sola vez**:
   - en `DESIGN.md`, la oración «Abierta, debajo de la fila va el reproductor…» y «el enlace «Ir a Recursos» (tamaño `enlace`; ENVIVO-01g2)»;
   - en `CLAUDE.md`, la frase de la fila de `clases` y la línea 82 de `lib/ruta-de-clase.ts`.

### Lo que lleva el orquestador al humano
**No hay decisiones nuevas.** Después de la corrección de M-01 y de N-01 a N-03, internas, el humano solo autoriza las dos transcripciones de §E-01g2b.5: `docs/DESIGN.md` §7.35 y las dos líneas de `CLAUDE.md`.

## Verificación de la corrección — enmienda de arranque de 01g2b (2026-12-01)
Veredicto: **APROBADO PARA EL HUMANO.** M-01 y N-01 a N-03 quedan cerrados. No hay hallazgos nuevos que bloqueen; queda una observación sin cambio (O-01).

**El plan:** 4858 líneas, SHA-256 `6523a92a328c1cec6a70f1a8784a0d9980010b746a503e841fecc5d135b8e1f0`.
- Frente a la copia que revisé (`plan-antes-01g2b-c1.md`, `9c4260bc…7d43`, 4802 líneas), `git diff --no-index` da **75 inserciones y 19 eliminaciones en 16 hunks**: la línea de Estado y 15 dentro de §E-01g2b. El último es §E-01g2b.R, de la línea 439 a la 465; §E-01e2 empieza en la 466.
- **§E-01e2 sigue idéntica:** sus 626 líneas (466 a 1091) dan el mismo SHA-256 de antes (`d7f085f0…`).
- No corrí suites ni Vitest.

### M-01: cerrado
- **El gancho `usePantallaCompleta(iframeRef, botonRef)` con su `entroRef`**:
  - al entrar, cuando `fullscreenElement` es su `iframe` (y no `null`), recuerda que entró;
  - al salir, solo él lleva el foco perdido a **su** botón, y lo olvida;
  - un reproductor que no entró nunca mueve el foco.
- **Lo revisé caso por caso:**
  - **Dos filas abiertas, en los dos órdenes de escucha:** solo la que entró tiene `entroRef` en verdadero, así que el orden de las escuchas no cambia el resultado. VIVO-1G2B-05 (b) lo fija con una escucha de `focus` en el botón de la otra fila, y con la mutación sin `entroRef`.
  - **El `fullscreenchange` con la fila ya desmontada:** la escucha se quita al desmontar.
    - Si el evento llegara antes de esa limpieza (el navegador sale de la pantalla completa en su siguiente cuadro), `botonRef.current` ya es `null` y no se enfoca nada desmontado. Además, si el bloque ya pasó el foco a la vecina o al `h2`, `focoPerdido` es falso.
    - En los dos órdenes, el resultado es el de §7.35. VIVO-1G2B-05 (c) lo fija.
  - **La regla de los ganchos:** se llama al principio del componente, antes de elegir la rama. En la rama `video` las dos refs son `null`, y la condición «`actual === iframeRef.current` y no es `null`» nunca marca nada, aunque el `<video>` use su propia pantalla completa.
  - **Entrar en A, que otra pantalla completa quede encima y salir de las dos:**
    - Al apilarse otra, A olvida que entró y no mueve nada.
    - Si se sale primero de la de encima y el navegador vuelve a A, A la marca otra vez y, al salir, lleva el foco a su botón.
    - Si se sale de las dos a la vez, nadie mueve el foco. Es la observación O-01.
  - **Pedir en una fila con otra en pantalla completa:** la guarda no pide (VIVO-1G2B-03). **El rechazo con dos filas:** un solo aviso, del manejador de la fila pulsada (VIVO-1G2B-04 (b)). **La pantalla completa de otro elemento:** nadie mueve el foco (VIVO-1G2B-05 (d)).
- **La matriz de §E-01g2b.4** ya lo dice.

### N-01 a N-03: cerrados
- **N-01:** VIVO-1G2B-08 recarga con un router nuevo, sin `vi.resetModules`, y afirma además que la memoria del módulo conserva la llegada anterior.
- **N-02:** `(document.fullscreenElement ?? null)` en la guarda del clic y en el gancho. Tiene su caso (la propiedad sin definir) y su mutación (`!== null` a secas).
- **N-03:** marcar la llegada y enfocar van en `useEffect` sobre `location`, nunca en el render. VIVO-1G2B-10 suma la llegada bajo `<StrictMode>`, con un solo enfoque.
  - El arquitecto no propone una mutación para «va en el efecto», y estoy de acuerdo: no hay una que lo vigile de forma fiable.
  - **Lo reviso en el código** en la verificación del resumen del programador: que `WeakSet.add` y `focus()` estén dentro del `useEffect` y que el cuerpo del componente no los llame.

### Observación (sin cambio)
- **O-01 · Salir de dos pantallas completas apiladas a la vez deja el foco sin atender.**
  - En nuestra página no se puede llegar a ese estado: ningún otro código de `src/` pide pantalla completa (`rg requestFullscreen` no da nada). La guarda no deja pedir una segunda. Con un `iframe` en pantalla completa no se puede pulsar nada de la página. La pantalla completa que pida el contenido del `iframe` se ve, desde nuestra página, como la del propio `iframe`.
  - Si un día existiera otra fuente, bastaría con no olvidar al apilarse. No hace falta cambiar nada ahora.

### Lo que no cambia, y lo que lleva el orquestador al humano
- "Se toca" sigue en 11, y la selección en 36, 63 y 96: lo comprobé en la revisión anterior y el comando no cambió.
- La lista cerrada sigue vacía y sin C-n.
- Los textos de §E-01g2b.5 no cambian. Ya decían «si el foco se perdió, vuelve al botón», que ahora es el de ese reproductor, y sus anclas en `docs/DESIGN.md` y `CLAUDE.md` aparecen una sola vez.
- **Al humano:** no hay decisiones nuevas. Solo autoriza las dos transcripciones de §E-01g2b.5: `docs/DESIGN.md` §7.35 y las dos líneas de `CLAUDE.md`.

## Verificación de la corrección del plan por la PARADA de 01e2 (2026-12-01)
Veredicto: **CAMBIOS REQUERIDOS (M-01).**
- El diagnóstico es correcto. El `Merge Join` no es un problema de producción.
- Pero el remedio (b) **no deja la prueba determinista**: R-41 no se limita a una tabla diminuta, y hay una tercera forma legítima del plan que la aserción rechaza.
- El remedio de M-01 es pequeño y cabe en el mismo caso y en la misma lista cerrada.

**El plan:** 4950 líneas, SHA-256 `23da9c896b54b1136c5818c426001b5ee2f013c469502635c3298240f414c177` (igual al de `aprobacion.md`). Frente a la copia previa (`6523a92a…e1f0`, 4858 líneas), `git diff --no-index` da **93 inserciones y 1 eliminación en 3 hunks**:
- la línea de Estado;
- el aviso de una línea en §E-01e2.6 (línea 738);
- §E-01e2.P (líneas 1093 a 1183).

Nada más cambia. **§E-01g2b sigue idéntica:** da el mismo SHA-256 antes y ahora (`2997ebfd…`).

No corrí el archivo. Solo con él, la base de la corrida es diminuta y el caso pasa, así que no reproduce la base grande de la selección. No sirve para decidir el punto 2.

### 1. Diagnóstico: correcto, y sin problema de producción
- La sentencia (`sentenciaParaTomarGrabacionesDeClase`: un solo `IN` con `UNION` y `FOR NO KEY UPDATE OF g`) se vuelve semiunión. Una vez hecha la semiunión, el método de unión lo elige el costo, que depende de las estimaciones.
- Con `enable_seqscan = off` y una base grande, el `Merge Join` sobre `grabaciones_pkey` recorrido en orden, que además ya entrega el `ORDER BY g.id`, es una elección legítima.
- **Para la regla 4 es aceptable:** cada tabla se lee por índice y la condición sobre `g` es por su llave. El bloqueo de `LockRows` va encima de la unión, así que solo se toman las filas que la unión devuelve, nunca toda la tabla.
- En producción, con estadísticas al día y pocas filas por clase, gana el bucle anidado.
- **No veo un problema de producción que se esté descartando.**

### Problemas que bloquean
#### M-01 — El remedio (b) sigue dependiendo de las estimaciones: la aserción rechaza formas legítimas del bucle anidado
**Dónde:** §E-01e2.P, 2 (b), y R-41.

**Qué pasa:** con `enable_seqscan`, `enable_mergejoin` y `enable_hashjoin` apagados quedan tres formas legítimas de plan, y la aserción de hoy (el nodo con alias `g` es un `Index Scan` de `grabaciones_pkey` con `Index Cond` que nombra `id`) solo acepta la primera:
1. **El bucle anidado con la subconsulta por fuera y `g` por dentro, con `Index Cond`.** Es la que pide la prueba.
2. **El bucle anidado con `g` por fuera,** un `Index Scan` completo y en orden de `grabaciones_pkey` (gratis para el `ORDER BY g.id`), y la subconsulta materializada por dentro, con un `Join Filter` sobre `g.id`.
   - Su costo crece con (filas de `g`) × (filas estimadas de la subconsulta) × el costo de CPU por fila. El de la forma 1 crece con las filas estimadas × el costo de una búsqueda por índice.
   - Así, la forma 2 gana cuando la tabla es **mediana** y la subconsulta se estima **grande**. Es justo el régimen que llevó al `Merge Join` en la selección de 01e2, no solo «una tabla diminuta», como dice R-41.
3. **El `Bitmap Heap Scan` de `g`** sobre un `Bitmap Index Scan` de `grabaciones_pkey`. El nodo con alias `g` lleva `Recheck Cond`, no `Index Cond`, y el `Index Name` queda en el nodo hijo, que no tiene alias. `enable_bitmapscan` sigue prendido.

La prueba podría volver a reprobar en la suite completa del cierre sin que nada esté mal, y eso cuesta una vuelta.

**Qué se espera:** que la aserción fije **la propiedad de la sentencia, sin depender del orden de la unión ni del método de acceso**, y que el control demuestre que la comprobación sigue distinguiendo las formas malas. Por ejemplo:
- ningún nodo con `"Parent Relationship": "SubPlan"` (la forma del `OR`);
- ningún `Seq Scan` sobre `grabaciones`;
- `g` se lee por `grabaciones_pkey`: un `Index Scan` con ese índice, o un `Bitmap Heap Scan` cuyo hijo es un `Bitmap Index Scan` de ese índice;
- la condición que une `g` con la subconsulta compara **la columna `id` sola**, sin conversión ni función. La condición puede estar en `Index Cond`, `Recheck Cond`, `Join Filter`, `Merge Cond` o `Hash Cond`; ahí aparece como `(id = …)` o `(g.id = …)`, y nunca como `((g.id)::text …)` ni dentro de una función;
- **el control en el mismo caso**, sobre la misma función de comprobación: la forma anterior con el `OR` (falla por el `SubPlan`) y la de `g.id::text IN …` (falla por la conversión) deben reprobarla;
- las tres `SET LOCAL` se pueden conservar para reducir la variación; con la comprobación nueva dejan de ser necesarias.

Con esto, R-41 desaparece. La forma exacta y las expresiones de la condición las fija el arquitecto. La lista cerrada sigue con ese solo caso, con la aserción del `Index Cond` reemplazada por la comprobación nueva.

### Lo demás está bien
- **2 · `SET LOCAL`** vive y muere con la transacción de la prueba, que se revierte con la marca, así que no se fuga a otros casos del archivo ni a otros archivos. Sin `ANALYZE`, como dice el plan: correcto.
- **3 · El control sustituye bien a la mutación.** La sentencia que se explica sigue saliendo del código (`sentenciaParaTomarGrabacionesDeClase(objetivo)`). Si alguien vuelve en producción al `OR` o a una forma sin índice, el plan de producción reprueba la misma función que el control demuestra que distingue esas formas.
  - Es lo que pide `AGENTS.md`: la prueba que vigila la guarda se comprueba con la guarda quitada, aquí en la forma de la sentencia, sin mutar `adapters/db/grabaciones.ts`, que está en "No se toca".
- **4 · Hermanos:** con `rg "EXPLAIN|Index Cond|enable_seqscan|enable_\w+join|Merge Cond|Hash Cond"` salen las mismas cinco pruebas de la tabla de §E-01e2.P. Las otras cuatro (PR-B05, `alumnos-b-r1:1000`, `migracion-foro-01:303` y ADM-1E16) son consultas de una tabla, sin unión, y solo afirman que no hay `Seq Scan` o que aparece un índice, así que no tienen este riesgo.
- **5 · "Se toca" (11) y la lista cerrada:** solo ese caso, con lo que enumera el plan (más el cambio de M-01). El resto del archivo, el escenario y la sentencia de producción no cambian. La selección no cambia, porque el archivo entra por `test/envivo`, y no hay C-n: ninguna `*.ataque` afirma un plan.
- **6 · Las dos diferencias del programador**, aceptadas como dice el plan:
  - la copia vista por el alumno en la lista «Recursos». La precisión de `403 ROL_NO_PERMITIDO` en el detalle, porque el rol se comprueba antes que la pertenencia, es correcta;
  - el espía `ejecutorQueAnotaLlamadas`, con la condición que **compruebo en el código** al verificar su resumen: en `publicaciones.ts` ningún SQL etiquetado va dentro de un ciclo, y los dos del camino con copias son fijos.

### Lo que lleva el orquestador al humano
**Nada que decidir:** es un caso de prueba normal de un encargo anterior, sin código de producción, y lo arbitra el manager. Cuando el arquitecto corrija M-01 lo verifico, y el programador sigue.

## Verificación de la corrección de §E-01e2.P (2026-12-01)
Veredicto: **CAMBIOS REQUERIDOS (M-02).** M-01 queda casi cerrado:
- `fallasDelPlan` con sus reglas «subplan», «secuencial», «conversión» y «sin la unión por id» es determinista con el texto de PostgreSQL 17;
- el control distingue las dos formas malas.

Falta una cosa: la regla 3, «sin la llave», todavía exige `grabaciones_pkey` en formas del plan donde `g` se recorre entera y el índice lo elige el costo. Es un ajuste de una regla.

**El plan:** 4988 líneas, SHA-256 `86ae1e6dd44354cbe0ea8e86f96ba42bf76e48c61c4420f5618c9d1a27f23ee9`, igual al de `aprobacion.md`.
- Frente a la copia que revisé (`23da9c89…c177`, 4950 líneas) hay **61 inserciones y 23 eliminaciones en 5 hunks**: la línea de Estado y 4 dentro de §E-01e2.P, que ahora va de la línea 1093 a la 1221. Nada más cambia.
- **§E-01g2b sigue idéntica** (`2997ebfd…`).
- No corrí el archivo: corrido solo, su base es diminuta y saldría la forma 1, que no sirve para decidir.

### Lo que está bien, regla por regla, contra lo que imprime PostgreSQL 17
- **La semiunión** sale de `g.id IN (… UNION …)` con la subconsulta como `"ANY_subquery"` y su columna `grabacion_id`, que es la del primer brazo.
- **Cómo se ven las condiciones de cada forma:**
  - **La forma 1** imprime `Index Cond: (id = "ANY_subquery".grabacion_id)`. En las condiciones de un nodo de lectura, PostgreSQL no califica la columna.
  - **La forma 2** imprime `Join Filter: (g.id = "ANY_subquery".grabacion_id)`.
  - **La forma 3** imprime `Recheck Cond` en el nodo `g` y la misma `Index Cond` en su `Bitmap Index Scan`.
  - **El `Merge Join` y el `Hash Join`** imprimen `Merge Cond` y `Hash Cond` con `g.id`, en cualquiera de los dos lados de la igualdad.
  - Con eso, **la regla 5** (`(id = `, `= id)`, `(g.id = ` y `= g.id)`) encuentra la unión en todas las formas legítimas.
  - No cuenta como unión una columna de `g` cuyo nombre termina en `id`: `(sesion_id …`, `= sesion_id)` y `(grabacion_id` no coinciden, porque delante de `id` hay `_`.
- **No hay otra forma con la unión escondida:**
  - PostgreSQL no empuja una condición de unión como parámetro dentro de una subconsulta con `UNION` (no hay `LATERAL`). Ningún plan deja la unión solo en un `Index Cond` de `gc` o de `g2`.
  - Un nodo `Memoize`, si aparece, envuelve a `g` sin cambiar su `Index Cond`.
- **La regla 4,** `/\((?:g\.)?id\)::|\b\w+\((?:g\.)?id\)/`:
  - toma `((g.id)::text …)` en un `Hash Cond` o en un `Merge Cond`, y `((id)::text …)` en el `Filter` de `g` cuando `g` va por dentro del bucle;
  - también toma una función sobre la columna sola, como `lower(id)`, o sobre una conversión, como `md5((g.id)::text)`;
  - **no da falsos positivos** con lo legítimo: ni `(id = "ANY_subquery".grabacion_id)`, ni `(estado <> 'borrada'::estado_grabacion)`, ni `"ANY_subquery".grabacion_id`, ni `id` de otra tabla, que sale calificado (`g2.id`, `s.id`). Además, la regla solo mira las condiciones de `g` y las uniones que nombran `g.` (`(?<![\w.])g\.` deja fuera `g2.`).
- **El control es determinista:**
  - la forma con `OR` siempre deja nodos con `"Parent Relationship": "SubPlan"` (también el `hashed SubPlan`), así que da «subplan»;
  - la de `g.id::text IN …` no tiene índice por el que unir y siempre deja la conversión en la condición de la unión o en el `Filter` de `g`, así que da «conversión».
- **La regla 2** («secuencial») se cumple siempre con `enable_seqscan = off`: `g` tiene llave, así que hay un camino por índice. Es la de hoy.
- **El resto:** sin `SET LOCAL` nuevas, sin `ANALYZE`, y `SET LOCAL` muere con la transacción revertida. La lista cerrada es la del mismo caso, con lo que puede cambiar bien delimitado. "Se toca" son 11, la selección no cambia y no hay C-n.

### Problemas que bloquean
#### M-02 — La regla 3 exige `grabaciones_pkey` también cuando `g` se recorre entera, y ahí el índice lo elige el costo
**Dónde:** §E-01e2.P, 2 (b), regla 3 («sin la llave»).

**Qué pasa:**
- En las formas sin condición de índice sobre `g` (el `Hash Join`, y el bucle anidado con `g` por fuera), `g` se recorre entera. Con `enable_seqscan = off`, el planificador usa como recorrido completo **el índice más barato de `grabaciones`**, no necesariamente la llave.
- La tabla tiene otros cuatro índices de árbol B que cubren todas las filas: `grabaciones_sesion_id_idx`, `grabaciones_grabada_en_id_idx`, `grabaciones_record_id_key` y `grabaciones_clave_objeto_key`. El de `sesion_id` (un `uuid`) mide casi lo mismo que la llave.
- Solo el `Merge Join` necesita el orden de `id`, y aun ese puede leer otro índice y ordenar después.
- Así, una forma legítima puede salir con `Index Scan using grabaciones_sesion_id_idx on grabaciones g` y una `Hash Cond: (g.id = …)`, y la regla 3 la rechazaría. Es el mismo tipo de dependencia de las estimaciones que M-01 quería quitar.

**Qué se espera:** que la regla 3 fije la llave **solo donde el plan la usa para unir**:
- si el nodo `g`, o su `Bitmap Index Scan`, lleva una condición de índice (`Index Cond` o `Recheck Cond`), esa condición es sobre `grabaciones_pkey` y nombra `id` sola;
- si no la lleva (`g` recorrida entera), basta con que se lea por algún índice (`Index Scan` o `Bitmap Heap Scan`; nunca `Seq Scan`, que ya cuida la regla 2), y la unión por `id` sin conversión la cuidan las reglas 4 y 5.

Lo demás de la función no cambia. Que el plan lo diga junto a las reglas y que el control siga igual.

### Lo que lleva el orquestador al humano
**Nada que decidir.** Es un caso de prueba normal de un encargo anterior, sin código de producción. Cuando el arquitecto ajuste la regla 3, lo verifico, y el programador sigue.

## Verificación de la segunda corrección de §E-01e2.P (2026-12-01)
Veredicto: **APROBADO PARA EL HUMANO.** M-02 queda cerrado, y con él la PARADA de 01e2.
- `fallasDelPlan` es determinista: acepta cada forma legítima del plan y rechaza las dos del control.

**El plan:** 5016 líneas, SHA-256 `2e1f5e48d9f985cf367d905b35d33f3ee90471ea8e75cb85176f0fe03947e295`, igual al de `aprobacion.md`.
- Frente a la copia que revisé (`86ae1e6d…3ee9`, 4988 líneas) hay **34 inserciones y 6 eliminaciones en 5 hunks**:
  - la línea de Estado;
  - la regla 3;
  - la tabla nueva del punto 2 (b);
  - el título del caso en la lista cerrada;
  - la nota de la corrección.
- Todo cae dentro de §E-01e2.P (líneas 1093 a 1249).
- **§E-01g2b sigue idéntica** (`2997ebfd…`).
- No corrí nada.

### M-02: cerrado
- **La regla 3 nueva** exige `grabaciones_pkey`, con la condición comparando `id` sola, solo cuando `g` lleva una condición de índice:
  - un `Index Scan` o `Index Only Scan` con `Index Cond`;
  - o un `Bitmap Heap Scan`, que siempre viene de una condición, con un `Bitmap Index Scan` de la llave debajo.
- Si `g` se recorre entera (un recorrido por índice sin `Index Cond`), basta cualquier índice. Si no hay nodo `g`, o es de otro tipo, falla.
- **Es lo que pedí, y queda determinista:**
  - `g` no tiene otro índice sobre `id`, así que una `Index Cond` sobre `g` solo puede ser de la llave.
  - La consulta no une `g` por `sesion_id` (eso lo hace `g2`), así que ninguna forma legítima lleva una `Index Cond` de `g` sobre otra columna.
  - `estado <> 'borrada'` no se puede usar como condición de índice, y el índice parcial de las `lista` no sirve.
- **La tabla de las cinco reglas contra las seis formas y el control coincide con mi análisis:**
  - **Las formas legítimas:** el bucle con `g` por dentro (con o sin `Memoize`), con `g` por fuera, el `Bitmap Heap Scan`, el `Merge Join` (por la llave o por otro índice más un `Sort`) y el `Hash Join` (con cualquier índice) dan `[]`.
  - **El `Index Only Scan`** no lo elige el planificador, porque `FOR NO KEY UPDATE OF g` necesita la fila, y si saliera se trata como un `Index Scan`.
  - **La forma con `OR`** da «subplan». Es lo único que el control le exige.
  - **La de `id::text`** da «conversión» (y «sin la unión por id»).
- **No cambian:** el título del caso en la lista cerrada (ya no exige la llave en todas las formas), la única `SET LOCAL`, el control, "Se toca" (11) y la selección. Siguen sin C-n.

### Para el humano, en llano
> El programador va a cambiar una prueba automática que ya existía, de la subentrega anterior. Esa prueba revisa que una búsqueda en la base de datos pueda usar su índice, pero exigía una forma exacta de hacerlo que la base de datos elige según cuántos datos tenga, así que podía fallar sin que nada estuviera mal. Ahora revisa lo que importa (que la búsqueda puede usar el índice y que no vuelve a la forma lenta de antes) y acepta las demás formas correctas. Solo cambia esa prueba, no el programa: es seguro.

Con la autorización del humano, el programador cambia solo ese caso, como dice la lista cerrada de §E-01e2.P.

## Verificación del resumen — ENVIVO-01e2 (2026-12-01)
Veredicto: **APROBADO para la ronda 1 del tester.** Las cifras coinciden con mi corrida, el código cumple §E-01e2 con §E-01e2.R y §E-01e2.P, y lo que dejé pendiente para el código está bien.

**Mis corridas:**
- Una cosa a la vez, con Docker autorizado hoy (red de casa).
- Antes comprobé que no hubiera ningún `vitest` vivo.
- **Hay servidores de desarrollo encendidos del humano:** la API (`src/server.ts`), el worker (`src/worker.ts`) y Vite, de su comprobación de 01g2. No son una suite; no los toqué ni los terminé. Las pruebas del backend usan su propio PostgreSQL de Testcontainers, no `campus_dev`.
- No leí ningún `.env*` ni llamé al proveedor. No hice mutaciones.

| Qué | Resumen | Mi corrida |
|---|---|---|
| `backend/`: `npm run lint` | 0, `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` | 0, la misma; antes, «All matched files use Prettier code style!» |
| `backend/`: `npm run build` | 0, `> tsc -p tsconfig.json` | 0, la misma |
| La selección literal de §E-01e2.8, paso 4 (el texto del plan, ejecutado tal cual) | «48; 49; unión: 85»; `Test Files  130 passed (130)` · `Tests  1701 passed (1701)` | «pruebas que leen el código: 48; pruebas de publicar: 49; unión: 85»; `Test Files  130 passed (130)` · `Tests  1701 passed (1701)` · `Duration  124.36s` |
| PA-07 sobre esa salida | `40P01` y `23503` en 0; 3 «Error no controlado» | `40P01` 0 · `deadlock detected` 0 · `"code":"P2028"` 0 · `"23503"` 0 · `foreign key constraint` 0 · «Error no controlado» 3. Los tres son `ZodError` de formato de URL, los del inventario conocido de las pruebas de archivos |
| `frontend/`: `npx vitest run src/lib/errores-ch3-r2.ataque.test.ts` | 85 de 85 | `Test Files  1 passed (1)` · `Tests  85 passed (85)` |
| `npx vitest list` de los cuatro archivos, contados con `grep -a -c "VIVO-1E2"` | 36 | 36 |

**Sobre la nota de la ejecución con `.`:**
- En Git Bash de los agentes, `rg` es una **función** del shell. Un `bash archivo.sh` hijo no la ve, y su `$(rg …)` daría vacío: la guarda pararía la cadena, sin correr nada a medias.
- Yo ejecuté el texto literal del plan en el mismo shell de la herramienta Bash, sin archivo intermedio, y funcionó.
- Que el tester haga lo mismo: pegar el comando tal cual, o `. archivo`, nunca `bash archivo`.
- Propongo sumarlo como una línea a "Dónde se corren" en las próximas enmiendas: «se pega en la herramienta Bash, o con `.`; un `bash` hijo no ve la función `rg`». No hace falta cambiar este plan.

**Archivos y "No se toca"** (base `523c16d`):
- `git status` muestra en los paquetes exactamente los 11 de "Se toca": los 10 de §E-01e2.6 más `envivo-borrado-de-clase.integracion.test.ts`.
- `git diff --quiet 523c16d` da 0 sobre lo que no debe cambiar:
  - `prisma/`, `infra/`, `config/`, `middleware/`, `workers/`, `app.ts` y `backend/.env.example`;
  - de `adapters/db/`: `index.ts`, `grabaciones.ts`, `vinculos.ts`, `bloqueo-clase.ts`, `referencias.ts`, `recursos.ts`, `temas.ts`, `archivos.ts`, `copias-de-archivos.ts`, `duplicado-de-clase.ts` y `borrado-de-clase.ts`;
  - `adapters/queue/` y `adapters/storage/`;
  - de `core/`: `envivo/grabaciones.ts`, `clases/`, `recursos.ts`, `archivos/` y `eventos/`;
  - `shared/`, `frontend/`, `CLAUDE.md` y `.claude/`.
- `AGENTS.md` es `0f4948a7…5422`, el registrado.
- `*.ataque`: son **348**, todas en git y sin cambio, porque 01e2 no tiene C-n.
- **`envivo-borrado-de-clase.integracion.test.ts`:** los 9 hunks frente a `523c16d` caen entre la línea 760 (el comentario del porqué, justo encima del caso) y el final del caso, en la 928. Lo que cambia es lo que permite la lista cerrada:
  - el título;
  - las tres variables del plan y de los dos controles;
  - los dos `EXPLAIN` del control dentro de la misma transacción revertida, con su `FOR NO KEY UPDATE OF g`;
  - `fallasDelPlan`, con las cinco reglas de §E-01e2.P tal como las aprobé, incluida la regla 3 corregida por M-02;
  - las tres aserciones.

  No cambian el escenario, `sentenciaParaTomarGrabacionesDeClase(objetivo)`, la única `SET LOCAL enable_seqscan = off` (sin `ANALYZE`), la marca `REVERTIR`, el `timeout` ni el `maxWait`. El resto del archivo tampoco cambia.

**El código contra el plan:**
- **«Quién toma qué»** coincide con `publicaciones.ts`.
  - El camino sin copias es la misma transacción de siempre, con `escribirOriginal`.
  - El camino con copias sigue este orden:
    1. la primera lectura de vinculadas, sin bloqueo;
    2. `tomarClasesParaCopiar`, con `FOR SHARE` sobre el origen y las vinculadas, en orden de `id` y en una sentencia;
    3. el `403` si el origen ya no está;
    4. la relectura;
    5. `ReintentoDeLaPublicacion` si la relectura trae una vinculada sin tomar;
    6. las receptoras, que salen de la relectura (`vinculadasQueReciben`: tomadas y no archivadas);
    7. el original, con el tema `FOR KEY SHARE`, el `create` y la confirmación de sus archivos;
    8. las copias, con dos `createMany`;
    9. `alGuardar(sql, copias)`.
  - El ciclo atrapa solo la marca, tres intentos, y después `errorPublicacionSinConverger()`.
  - Ningún paso toma una clase después de algo que cuelga de ella.
- **El SQL etiquetado no va dentro de un ciclo:** las dos sentencias del camino con copias son fijas, `tomarClasesParaCopiar` y `bloquearTemaParaUsar`, dentro de `escribirOriginal`. El único ciclo es el de los intentos, que repite la transacción entera, no una consulta por dato.
- **`Omit<DatosDeLaCopia, "claseId">`:** está en la firma de `planDeCopiasDeRecurso` (`core/envivo/recursos-compartidos.ts:79`).
- **`muro.ts`:** `encolarLoDeLaPublicacion` encola, con el `sql` de la transacción:
  - el aviso del original, con el mismo id de siempre;
  - un `encolarVarios` de `MATERIAL_CREADO`, con un trabajo por copia, cuyo id es el de la copia y cuyos datos son solo ids;
  - un `encolarVarios` de `COPIAR_OBJETOS` en lotes de `MAXIMO_COPIAS_POR_TRABAJO`.
- **Las reglas:**
  - **Regla 1:** `core/envivo/recursos-compartidos.ts` solo importa de `core/` y de `@campus/shared`, y `adapters/db` no importa la cola.
  - **Regla 4:** cada lectura nueva va por índice (`origen_id`, la llave de `clases`, `(clase_id, …)` de `temas` y `publicacion_id` de `archivos`), y las copias se escriben sin ciclo (VIVO-1E2-12 y su mutación).
  - **Regla 5:** los eventos van en la misma transacción.
  - **Regla 6:** los objetos se copian del lado del almacén, con el worker de siempre.
- **Pruebas requeridas:** VIVO-1E2-01 a 12 tienen archivo y título exacto en el resumen, y los casos existen en la lista de Vitest. Suman 36.
  - VIVO-1E2-11 tiene la precisión que acepté: `SIN_ACCESO_A_LA_CLASE` en la lista y `ROL_NO_PERMITIDO` en el detalle.
  - VIVO-1E2-09 (b) lleva el adjunto y su control sin adjunto (N-05).
- **Mutaciones:** cinco, en archivos de "Se toca", restauradas con `cmp`. Vigilan el reintento, el `403` del origen, el filtro de archivadas, la toma con la relectura y las copias sin ciclo. La sentencia de `grabaciones.ts` la vigilan los controles de VIVO-1E15 (c).
- **La matriz de avisos y la tabla de hermanos:** no aplican. No hay interfaz y no es una corrección.

### Puntos de ataque para el tester (ronda 1)
- **La selección:** el comando literal de §E-01e2.8, en el mismo shell de la herramienta Bash, con sus tres cifras en el reporte.
- **Carreras:**
  - cadenas de vínculos y publicaciones a la vez;
  - publicar mientras se vincula, se quita, se cambia de origen, se archiva o se restaura una vinculada;
  - el borrado definitivo del origen o de una vinculada en medio;
  - el reintento con vínculos que aparecen y desaparecen.

  En todos los casos, sin `40P01`, `23503` ni 500 fuera de RC-01.
- **El tema:** nombres que solo difieren en acentos, mayúsculas, espacios o invisibles; temas creados, renombrados o borrados en medio.
- **Los adjuntos:** 5 adjuntos con muchas vinculadas (lotes de `COPIAR_OBJETOS`); borrar o editar el original con la copia en curso; quitar o descargar un adjunto de la copia todavía en copia.
- **La autorización:** el maestro de la vinculada contra la copia, un alumno restringido y un alumno del origen fuera de la vinculada. Ninguna respuesta lleva datos de pago, y los datos de los trabajos no llevan textos ni correos.
- **Llaves de más** en el cuerpo de publicar.
- **El camino con copias sin vinculadas**, en las pruebas existentes de la ruta: `admin-muro-02b-r1`, `autoria-02b-r1` y `logs-02b-r1` siguen verdes en esta selección.

## Verificación de la corrección del plan por T-48 — ENVIVO-01e2 (2026-12-01)
Veredicto: **APROBADO.** El remedio (a) cierra T-48 en los dos órdenes y no forma ningún ciclo. (b), (c) y (d) están bien descartadas, y C-49 conserva lo que el ataque demuestra. Quedan dos precisiones que no bloquean (N-01 y N-02).

**El plan:** 5127 líneas, SHA-256 `90648bc42f1a979fc7b9fe6e4cf8338ad1f2128c4b51ad0feb6e9203b14a3cef`, igual al de `aprobacion.md`.
- Frente a la copia previa (`2e1f5e48…e295`, 5016 líneas) hay **115 inserciones y 4 eliminaciones en 5 hunks**:
  - la línea de Estado;
  - la nota del paso 2 de §E-01e2.2 (línea 586);
  - las dos notas de §E-01e2.3 (líneas 652 y 689);
  - §E-01e2.T (líneas 1250 a 1360).
- Nada más cambia. **§E-01g2b sigue idéntica** (`2997ebfd…`).
- ATQ-1E2-01 es `137f061e…a004`.
- No corrí suites. Leí el código de hoy, con la implementación de 01e2 en el árbol: `publicaciones.ts:216-227`, `duplicado-de-clase.ts:53-130`, `clases.ts:550-552`, `grabaciones.ts:120-130` y `borrado-de-clase.ts:78`. También el reporte de la ronda 1 y ATQ-1E2-01.

### 1. El remedio choca con duplicar, y M-02 corre después del bloqueo
- `duplicarEn` toma la original con `SELECT … FOR SHARE` (`:66-67`), después los maestros, y **después** comprueba `copiaDe: { not: null }` (`:75-79`). La comprobación es una sentencia aparte, en READ COMMITTED.
- `FOR NO KEY UPDATE` choca con `FOR SHARE`, así que la publicación y duplicar quedan en serie sobre la fila de V1:
  - **La publicación primero:** duplicar espera la fila. Cuando la recibe, su comprobación ve la copia confirmada con `copia_de` y responde `409 CLASE_CON_COPIAS_EN_CURSO` sin escribir.
  - **Duplicar primero:** la publicación espera la fila de V1, porque V1 está en su conjunto; si no estaba, la relectura la trae y el reintento la toma. Duplicar lee V1 sin la copia y confirma; después la publicación deja su copia.
  - **El duplicado que ya leyó y no ha confirmado cuando la publicación confirma** ya no puede ocurrir: mientras duplicar tiene V1, la publicación no puede confirmar nada que dependa de V1.

### 2. Los efectos del modo nuevo sobre todo lo demás
- **Las llaves foráneas:** `FOR NO KEY UPDATE` **no** choca con `FOR KEY SHARE`. Siguen sin esperar las inscripciones, las publicaciones de maestros, los comentarios y las entregas de las clases tomadas, que solo toman `FOR KEY SHARE` de la clase.
- **El camino sin copias** (anuncios, recursos del docente) no toma la fila de la clase: no cambia.
- **Lo que ya chocaba con `FOR SHARE` sigue igual:** `bloquearClase`, incluidos los temas, vincular y quitar, archivar y restaurar, que son un `UPDATE`, y el borrado definitivo (`FOR UPDATE`).
- **Lo que ahora queda en serie con la publicación**, sobre las clases que comparten: otra publicación del mismo origen, el registro de grabaciones (`FOR SHARE`, `grabaciones.ts:130`), duplicar (`FOR SHARE`, `:67`) y **unirse con código** (`FOR SHARE`, `clases.ts:552`). Este último no está en la tabla de §E-01e2.T: es N-01.
- **Sin ascensos:** después de su toma, la publicación solo pide cosas más débiles o de otras filas. Toma `FOR KEY SHARE` por las llaves foráneas de las clases ya tomadas, del tema del origen y del autor, y bloquea filas nuevas o los archivos del original.
- **Sin ciclos:**
  - la publicación, el registro y vincular toman sus clases en orden de `id`, antes que cualquier otra fila. Los dos primeros lo hacen con una sola sentencia ordenada, así que nunca se esperan en cruz;
  - duplicar, unirse, archivar, restaurar, quitar y el borrado toman una sola clase;
  - después de su clase, duplicar toma `usuarios` `FOR SHARE`, que es compatible con el `FOR KEY SHARE` del autor que toma la publicación;
  - nadie pide una clase después de una fila que la publicación tenga.
- **Las pruebas estáticas no fijan el modo:** E6 de `bloqueo-usuario` mira archivos, no modos. `temas-01a-r1:985` busca `FOR\s+KEY\s+SHARE`, que `FOR NO KEY UPDATE` no cumple. No hay otra regla sobre `NO KEY UPDATE`.
- **Ninguna retención de fila de clase en las pruebas existentes es `FOR SHARE` con una publicación de recurso de aprendizaje encima.** Las retenciones son `FOR UPDATE` sobre duplicar o borrar.

### 3. La proporción de R-33
- La publicación de un recurso de aprendizaje ahora también espera al registro (que es breve), a duplicar (hasta su `timeout` de 30 s), a unirse (breve) y a otra publicación.
- Con un solo administrador, publicar y duplicar a la vez solo pasa con dos pestañas. El sondeo espera, como mucho, la duración de una publicación, que es corta.
- Pasados 15 s, `503 SERVICIO_OCUPADO` sin escribir, ya registrado. **Es proporcional y no pide decisión del humano.**

### 4. Hermanos y alternativas
- **Mi búsqueda** (`rg "CLASE_CON_COPIAS_EN_CURSO|ARCHIVO_EN_COPIA|copiaDe|copia_de"` sobre `adapters/`, `handlers/`, `workers/` y `core/`) da los mismos lugares que la tabla de §E-01e2.T: duplicar (M-02), el borrado (`copiaPropia` y `originalDeOtra`, después de `FOR UPDATE`), la descarga (`ARCHIVO_EN_COPIA`), los descartes al borrar o editar (que ponen `copiaDe: null`) y el worker.
  - **Solo duplicar** tiene el patrón «comprobar y después leer para copiar».
- **El descarte silencioso del worker no puede volver por otro camino.**
  - Una fila de copia nace solo en dos lugares: en duplicar, que ahora nunca lee una copia en curso, y en la publicación con copias.
  - La publicación copia solo los archivos del original recién confirmados. Son subidas nuevas cuyo objeto comprueba `archivosParaPublicar`, nunca una copia en curso. Eso vale también si el origen nació de un duplicado que todavía copia: sus recursos viejos no se copian al publicar uno nuevo.
  - Sin cadenas (DH-12 (a)), una copia no se vuelve a copiar.
  - El worker solo descarta cuando el original de verdad no tiene objeto: R-05 de ADMIN-01, que queda así.
- **(b) y (c)** tocan código cerrado de ADMIN-01, que está en "No se toca". (a) cierra lo mismo dentro de 01e2.
- **(d)** solo estrecha la ventana, porque la cola de fallidos descartaría igual. Toca el worker cerrado.
- **Descartarlas es correcto.**

### 5. Las pruebas y el arbitraje de C-49
- **VIVO-1E2-09** («dos publicaciones a la vez») se reescribe con `formadasDetrasDe`. Es correcto: con el modo nuevo, la forma de hoy, con la primera en pausa esperando a la segunda, quedaría esperando hasta su `timeout`.
  - Lo demás de 01e2 no hace convivir dos publicaciones, o una publicación con el registro o con duplicar (lo revisé por grep en el archivo de carreras), así que no cambia.
- **VIVO-1E2-13** cubre los dos órdenes con duplicar, con su mutación (con `FOR SHARE`, (a) no se forma y el duplicado copia desde una copia en curso). **VIVO-1E2-14** cubre los dos órdenes con el registro. Las dos siguen "Bloqueos en las pruebas": `formadasDetrasDe` sobre esa fila, pausas y `timeout` explícito.
- **C-49 se acepta:**
  - el ataque sigue afirmando lo mismo: las aserciones de las líneas 159-190 y el control ATQ-1E2-02 no cambian;
  - solo cambia cómo lanza la carrera: la publicación sin esperarla, y el gancho vuelve cuando la publicación se forma detrás de V1 o cuando termina, lo que pase primero;
  - con el modo anterior la publicación termina sin formarse, duplicar lee la copia y el caso vuelve a fallar como hoy. **No lo ablanda.**
  - El ancla (`      titulo = (await publicarDirecto(…)).titulo`, línea 136) aparece una vez.
- **N-02 (para el tester, en C-49):** `formadasDetrasDe` necesita el `pid` de **la transacción de duplicar**, y el gancho de `ejecutorConGancho` corre dentro de esa transacción. Antes de lanzar la publicación, el gancho debe obtener el `pid` por el mismo ejecutor (por ejemplo, `SELECT pg_backend_pid()`). Si el gancho no puede consultar con esa transacción, es PARADA del tester, no una espera por tiempo.

### Precisiones (no bloquean)
- **N-01:** la tabla de §E-01e2.T y R-33 deben nombrar también **unirse con código** (`FOR SHARE`, `clases.ts:552`), que ahora queda en serie con la publicación sobre la clase a la que se une el alumno. Es breve y no forma ciclo, porque toma una sola clase y después inscribe.
- **N-02:** el `pid` de duplicar en el gancho de C-49 (arriba).

### Lo que lleva el orquestador al humano
**Ninguna decisión.** Solo para que lo sepa: después de publicar un recurso con adjuntos en una clase de origen, duplicar su vinculada puede responder «Esta clase tiene archivos que todavía se están copiando. Inténtalo en unos minutos.» hasta que terminan las copias de los adjuntos.

## Verificación del resumen — ENVIVO-01e2 — corrección de T-48 (2026-12-01)
Veredicto: **APROBADO para la ronda 2 del tester.**
- El cambio de producción es el que pide §E-01e2.T.
- Las cifras del resumen coinciden con las mías.
- El rojo de CL3a-r2-05 está diagnosticado: no lo causa 01e2, no viene de una limpieza ajena y no afecta a nadie.
- Quedan dos detalles que no bloquean.

**Mis cifras frente a las del resumen**
| Qué | Resumen | Mía |
|---|---|---|
| `npm run lint` (backend) | salida 0, `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` | salida 0, la misma línea |
| `npm run build` (backend) | salida 0, `> tsc -p tsconfig.json` | salida 0, la misma línea |
| Selección (literal de §E-01e2.8, paso 4) | «48; 50; unión: 86» | «48; 50; unión: 86» |
| Selección, 1.ª corrida | `Tests  1 failed \| 1708 passed (1709)` (CL3a-r2-05) | `Test Files  131 passed (131)` · `Tests  1709 passed (1709)` (271,68 s) |
| Selección, 2.ª corrida | `Test Files  131 passed (131)` · `Tests  1709 passed (1709)` | `Test Files  131 passed (131)` · `Tests  1709 passed (1709)` (169,09 s) |
| PA-07, sobre su 2.ª corrida | `40P01` 0 · `23503` 0 · `P2028` 0 (`-w`) | en las dos: `40P01` 0 · `23503` 0 · `P2028` 0 (`-w`); 3 respuestas `500`, las tres `ZodError` «Invalid URL format» deliberadas de la URL del almacén (subida, descarga y adjuntos), las de siempre |
| Frontend, `src/lib/errores-ch3-r2.ataque.test.ts` | `Tests  85 passed (85)` | `Test Files  1 passed (1)` · `Tests  85 passed (85)`, después de las del backend |
| Casos del archivo de carreras | 21 (eran 18) | 21 (13 (a), 13 (b) y 14 son nuevos; la 09 «dos publicaciones» se reescribió) |

**El árbol**
- **"Se toca" son 11 archivos, los de §E-01e2.6 más el número 11.** Además está la `*.ataque` del tester.
- **"No se toca" sigue intacto frente a `523c16d`.** `git diff --quiet` da limpio en:
  - `shared/`, `frontend/`, `backend/prisma/`, `middleware/`, `config/`, `infra/`, `workers/`, `app.ts`, `adapters/queue` y `adapters/storage`;
  - `CLAUDE.md` y `.claude/`.
- **`AGENTS.md`** es `0f4948a7…5422`, el registrado.
- **Las `*.ataque` versionadas** no cambian frente a `523c16d`.
- **La del tester** es `45ea9583…9bcd`, la que dejó C-49.
- **`DEPLOY-investigacion-vps.md`** sigue sin seguimiento y fuera del encargo.
- **El cambio de producción** (`publicaciones.ts`, `876015c1…`):
  - comparado con la copia previa de la mutación, es la palabra de la toma (`FOR SHARE` pasa a `FOR NO KEY UPDATE`) y su comentario;
  - `duplicado-de-clase.ts`, `grabaciones.ts`, `clases.ts`, `recursos.ts` y el worker no cambian;
  - el párrafo de `adapters/README.md` dice ahora `FOR NO KEY UPDATE`, con el porqué.

### 1. CL3a-r2-05: diagnóstico
**Lo que dice la salida.** La salida guardada de la primera corrida del programador (`sel-t48.txt`, líneas 11413 a 11430) da:
```
- Expected  + Received
  [ "200", - "201", + "404 PUBLICACION_NO_ENCONTRADA", "204" ]
```
- **El borrado del caso respondió `204`.** Cuando el borrado tomó la fila, la publicación existía; el comentario la buscó después y ya no estaba.
- La borró el `DELETE` del propio caso, que se adelantó al comentario. Ninguna prueba de otro archivo la borró: si otra la hubiera borrado, el borrado del caso habría respondido `404`, no `204`.

**Ninguna limpieza nueva alcanza datos ajenos.** Revisé las limpiezas de las pruebas nuevas de 01e2, de la `*.ataque` del tester y de `ayudas-envivo.ts`:
- todas van por los ids propios de cada archivo: `borrarMovimientosYClasesDePrueba(idsClases)`, `borrarUsuariosDePrueba(idsUsuarios)` y `archivo.updateMany` con `claseId: { in: idsClases }`;
- las grabaciones se borran por `recordId: { startsWith: marca }`, y la marca es `carreras-1e2-<8 de un UUID>`, propia del archivo. Lo mismo vale en `envivo-borrado-de-clase`;
- la búsqueda de VIVO-1E2-13 (b) por nombre usa un nombre con un UUID (`Copia de V1, VIVO-1E2-13 (b) <8>`). Además, solo registra para la limpieza; no borra;
- no hay ningún `deleteMany` sin acotar, ni ninguna limpieza por título.

**Ninguno de los tres caminos cambió en 01e2.**
- **Editar** (`recursos.ts`) no se toca desde ADMIN-01b.
- **Comentar y borrar** (`crearComentario` y `borrarPublicacion`, `publicaciones.ts:456-580`) quedan fuera de los hunks de 01e2, que están todos en `crearPublicacion`.
- **Sus handlers en `muro.ts`** tampoco cambian: el diff de `muro.ts` solo agrega `encolarLoDeLaPublicacion` y cambia el callback de publicar.
- **El recurso del caso es del docente:** no pasa por `tomarClasesParaCopiar` y no toma ninguna clase.

**El mecanismo es de PostgreSQL y de la forma del caso.** Una transacción de la prueba retiene la fila de la publicación con `FOR UPDATE`. Las tres operaciones se forman detrás en este orden:
- editar, con `FOR NO KEY UPDATE` y después un `UPDATE` de la fila;
- comentar, con `FOR SHARE`;
- borrar, con `FOR UPDATE`.

Al soltar la retención pasa esto:
1. Editar toma la fila.
2. Comentar recibe el candado de la tupla y espera a que editar confirme. Borrar sigue en la cola de ese candado.
3. **El `UPDATE` de editar deja una versión nueva de la fila.**
4. Cuando editar confirma, comentar despierta, ve la tupla actualizada, suelta el candado de la versión vieja y va a tomar la versión nueva.
5. En ese instante, borrar recibe el candado de la versión vieja, ve lo mismo y también va a la versión nueva.
6. **Sobre la versión nueva ya no hay cola:** la toma quien llegue primero. Casi siempre es comentar, que ya estaba corriendo. Con el equipo cargado, puede ser borrar. Entonces el borrado confirma y el `FOR SHARE` de comentar ya no ve la fila: `404`.

El caso supone que el orden de la cola (FIFO) se conserva a través de un `UPDATE`, y PostgreSQL no lo garantiza. Las otras carreras del archivo no tienen un `UPDATE` entre los que esperan, y por eso no les pasa.

Nada de esto depende de 01e2: el modo nuevo solo toma filas de `clases`, y este caso no toma ninguna. **No lo reproduje en un caso dirigido:** el mecanismo sale de la salida (el `204`), del código y de cómo PostgreSQL bloquea una fila que cambió de versión.

**Clasificación (criterio del humano del 2026-10-02: el efecto sobre la persona y si se reproduce en una corrida limpia):**
- **Sobre la persona, ningún efecto.** Las dos respuestas son orden válido de la misma carrera. El alumno comenta en el mismo instante en que la administración borra el recurso. Recibe «Esa publicación ya no existe.», que es cierto. No hay `500`, ni comentario huérfano, ni dato perdido: un comentario que hubiera ganado habría caído en cascada con el borrado.
- **En una corrida limpia, no se reproduce:** pasó sola 3 de 3 (programador), en su segunda corrida y en mis dos.
- **No es un defecto de producción ni lo destapa 01e2:** es una prueba que fija un orden que el motor no garantiza.
- **Destino propuesto:** `docs/ESTADO.md` §3, como pendiente de pruebas de prioridad baja, del dueño de CLASES-03a (o del siguiente chore de pruebas). El caso debería aceptar, para el comentario, `201` o `404 PUBLICACION_NO_ENCONTRADA`, con editar `200`, borrar `204` y sin huérfanos; o partirse en dos carreras sin un `UPDATE` entre los que esperan.
- **No se toca en 01e2:** es una `*.ataque` de otro encargo, en "No se toca".

### 2. Mis dos corridas de la selección
- Las dos corridas fueron en Git Bash, una después de otra, con el comando literal. Cada una imprimió «pruebas que leen el código: 48; pruebas de publicar: 50; unión: 86».
- **Primera corrida:** `Test Files  131 passed (131)` · `Tests  1709 passed (1709)`, en 271,68 s.
- **Segunda corrida:** `Test Files  131 passed (131)` · `Tests  1709 passed (1709)`, en 169,09 s.
- **Ningún rojo,** ni de CL3a-r2-05 ni de otra prueba. No hubo salida de fallo que guardar.
- Las salidas quedaron en el directorio temporal de la sesión (`m-sel1-t48c.txt` y `m-sel2-t48c.txt`).
- **Los 21 casos del archivo de carreras** salen de leer el archivo: 15 `it(` directos, más la plantilla de VIVO-1E2-09 (tema de la vinculada) sobre seis casos.

### 3. Hermanos y estados vecinos, contra el código
- **La tabla del resumen coincide con el código.** La búsqueda de toda toma de una fila de `clases` en `adapters/db` da cinco:
  - `clases.ts:552`, unirse, `FOR SHARE`;
  - `borrado-de-clase.ts:78`, `FOR UPDATE`;
  - `duplicado-de-clase.ts:67`, `FOR SHARE`;
  - `grabaciones.ts:130`, el registro, `FOR SHARE`;
  - la propia `publicaciones.ts:229`.
- **De esas cinco, las tres de `FOR SHARE`, más otra publicación, son las únicas que el modo nuevo pone en serie.** Las cuatro están en la tabla.
- **Los demás `UPDATE` de la fila** (`bloquearClase`, archivar, restaurar, y además `clases.ts:224` y `:275`, y `maestros-de-clase.ts:98`) ya chocaban con `FOR SHARE`. El modo nuevo no les cambia nada. La tabla no nombra los tres últimos: es un detalle, porque están en la misma fila de «ya chocaba».
- **Unirse con código, sin caso propio: lo acepto.**
  - `unirseConCodigo` toma una sola clase como primera sentencia y después inserta la inscripción (`FOR KEY SHARE`, compatible).
  - No hay ciclo.
  - Nada de lo que lee (`archivada_en`, el código) lo escribe la publicación, y la inscripción no decide copias.
  - Lo único que cambia es una espera tan breve como la publicación: un caso solo podría afirmar que esperó, no un resultado distinto.
- **Los estados vecinos** (quién llega primero, con adjunto y sin él, el reintento y el origen que desaparece) están en 09, 13 y 14, en los dos órdenes.
- **Los casos nuevos siguen "Bloqueos en las pruebas":**
  - la pausa da el `pid` de la transacción retenedora (`ejecutorConPausa`, después de la llamada);
  - `esperarFormada` cuenta solo esperas de fila, con un límite de 10 s que falla como precondición;
  - cada caso tiene `timeout` explícito (60 s), por encima de las transacciones (15 s y 30 s).
- **VIVO-1E2-13 (a) pausa después de `archivo.findFirst`,** es decir, después de M-02, que es el punto de T-48.
- **La mutación del programador** a `FOR SHARE` reprueba 09, 13 (a), 13 (b), 14 y ATQ-1E2-01, con su texto. La restauración es idéntica: la copia `copia-t48-for-share-3` es igual byte a byte al archivo de hoy.

### 4. Desviaciones
Las tres se aceptan:
- **El párrafo de `adapters/README.md`:** el archivo ya era de "Se toca", y sin el cambio el párrafo diría algo falso.
- **La marca y la limpieza de grabaciones en el archivo de carreras:** VIVO-1E2-14 las necesita, y la marca es propia del archivo.
- **VIVO-1E2-13 (b) registra toda clase con su nombre:** el nombre lleva un UUID y solo alimenta `idsClases`.

### Detalles (no bloquean)
- `adapters/README.md` y la tabla de R-33 nombran la serie con duplicar, otra publicación y el registro, pero no la de unirse con código (N-01 de la revisión del plan). La tabla del resumen sí la nombra. Puede ir en el commit de 01e2 o quedarse así.
- La tabla de hermanos no lista `clases.ts:224` y `:275`, ni `maestros-de-clase.ts:98`, aunque caben en «ya chocaba».

### Para el humano
**Ninguna decisión.** CL3a-r2-05 va a `ESTADO.md` §3 como pendiente de pruebas de prioridad baja, si el orquestador lo acepta.

## Revisión final — ENVIVO-01e2 (2026-12-01)
Veredicto: **APROBADO.** Nada bloquea el commit de 01e2.

**Las corridas:**
- Una cosa a la vez, nunca dos suites juntas, entre las 17:51 y las 18:01.
- Docker, con la autorización escrita del humano de hoy (red de casa).
- Antes comprobé que no hubiera ningún `vitest` vivo. Los `node.exe` que había son de otra aplicación del equipo, ajenos al repositorio, y no los toqué.
- No hice mutaciones. No leí ningún `.env*` y no hice ninguna llamada al proveedor ni a un almacén real.

### 1. Cifras
| Qué | Salida | Última línea |
|---|---|---|
| `backend/`: `npm run lint` | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| `backend/`: `npm run build` | 0 | `> tsc -p tsconfig.json` |
| `backend/`: `npm run test` (suite completa) | 0 | `Test Files  352 passed (352)` · `Tests  4429 passed (4429)` · `Duration  301.38s` |
| `backend/`: `npx vitest list` (contado con `grep -a`) | 0 | 352 archivos y 4429 casos |
| `frontend/`: `npx vitest run src/lib/errores-ch3-r2.ataque.test.ts` | 0 | `Test Files  1 passed (1)` · `Tests  85 passed (85)` |

**El backend frente a la suite completa del cierre de 01e** (346 archivos y 4376 casos): **+6 archivos y +53 casos.** Las cifras cuadran, por `npx vitest list`:
- `core/envivo/recursos-compartidos.test` 6;
- `envivo-recursos-compartidos.integracion` 6;
- `envivo-recursos-compartidos-carreras.integracion` 21;
- `envivo-recursos-compartidos-autorizacion.integracion` 6;
- `recursos-01e2-r1.ataque` 5;
- `recursos-01e2-r2.ataque` 9.
- Total: 6 + 6 + 21 + 6 + 5 + 9 = 53.

VIVO-1E15 (c) cambió dentro de su caso (§E-01e2.P), sin sumar casos.

**El frontend: basta `errores-ch3-r2.ataque`.** No corrí la suite completa. Las razones:
- 01e2 no toca `frontend/` ni `shared/`: `git diff --quiet 523c16d` da limpio en los dos.
- El frontend es el mismo con que pasó su suite completa al cerrar 01e (416 archivos y 9792 casos).
- Lo único que cambió de lo que el frontend lee es `backend/src`, y la única prueba del frontend que lo lee es `src/lib/errores-ch3-r2.ataque.test.ts`. Lo comprobé por grep de `?raw` e `import.meta.glob` fuera de `/src/`.
- Las pruebas que nombran `AGENTS.md` o `CLAUDE.md` solo los citan en comentarios y títulos, no los leen.
- Es lo que manda el plan aprobado (§E-01e2.8, pasos, 6).

**PA-07 sobre el log completo del backend** (`grep -a -c -F`):
- **Conteo:**
  - `40P01` 0 · `deadlock detected` 0 · `could not serialize` 0 · `too many clients` 0;
  - `PUBLICACION_SIN_CONVERGER` 0 · `REGISTRO_SIN_CONVERGER` 0;
  - `"23503"` 0 · `foreign key constraint` 0 (también `23503` con `-w`, 0);
  - «Error no controlado» 10 · `"code":"P2028"` 6.
- **Los 10 «Error no controlado» son el inventario conocido** (el mismo que al cierre de 01d y de 01e):
  - 5 «fallo simulado de la base en la búsqueda» y 1 «al crear la sesión», en el inicio de sesión;
  - 3 `ZodError` de formato de URL, en `…/archivos`, `…/descarga` y `…/publicaciones`;
  - «boom» ×1.
- **Los 6 `P2028`** son todos «Error controlado del servidor» (`warn`, `SERVICIO_OCUPADO`):
  - los 5 del cierre de 01e, en las mismas rutas: `cambiar-contrasena`, `login`, `refrescar`, `restablecer` y los comentarios;
  - **más 1 nuevo, el que provoca a propósito ATQ-1E2-09:** `POST /api/clases/:claseId/publicaciones`, en `tx.claseVinculada.findMany()`, la relectura después de la toma. Es R-33, traducido a `503`.
- **Las 11 respuestas `500`** son las 10 de arriba más 1 `DELETE …/foros/:foroId/participaciones/:participacionId` sin registro de error: un `AppError` de estado 500 sin causa, que el envoltorio no registra (`handlers/errores.ts`). Está igual en el log del cierre de 01e, así que es anterior a 01e2 y no lo toca.
- **PA-07 limpia.**
- **CL3a-r2-05 pasó.** Ninguna intermitencia, así que no hubo salida de fallo que guardar. El log quedó en el directorio temporal de la sesión (`f-suite-be.txt`).

### 2. Verificación final del árbol
- **"No se toca" sigue intacto frente a `523c16d`.** `git diff --quiet` da 0 en:
  - `shared/`, `frontend/`, `backend/prisma`, `backend/.env.example`, `infra/`, `src/config`, `src/middleware` y `src/workers`;
  - `app.ts`, y los adaptadores `queue`, `storage`, `auth`, `live` y `notifier`;
  - `CLAUDE.md` y `.claude/`;
  - `docs/ARCHITECTURE-ESSENTIALS.md`, `docs/ARCHITECTURE.md`, `docs/PRD.md`, `docs/DESIGN.md` y `docs/ESTADO.md`.
- **De `adapters/db` solo cambia `publicaciones.ts`.**
- **`AGENTS.md`** es `0f4948a7…5422`, el de la regla de la ruta o la función cuyo camino cambia.
- **"Se toca" (11):** el árbol tiene exactamente esos 11 archivos y las dos `*.ataque` del tester.
  - Cada SHA-256 coincide con lo último que declaró el programador: los de la implementación y, para `publicaciones.ts`, la prueba de carreras y `adapters/README.md`, los de la corrección de T-48.
  - `ayudas-envivo.ts` solo agrega líneas.
  - `envivo-borrado-de-clase` cambia solo dentro de VIVO-1E15 (c), líneas 760 a 928.
- **`*.ataque`: 348 versionadas, sin cambio frente a `523c16d`, más las 2 nuevas, 350 en el árbol.**
  - Las nuevas: `recursos-01e2-r1` es `45ea9583…9bcd` (con C-49) y `recursos-01e2-r2` es `a197bcbd…af4a`. Coinciden con el reporte.
  - No hay `.only`, `.skip` ni `.todo` en las pruebas de 01e2.
  - Sus limpiezas van por los ids propios y por la marca de grabaciones propia de cada archivo.
- **`publicaciones.ts`**, que el tester mutó en la ronda 2, quedó en `876015c1…c97c`, igual que lo que dicen el reporte y el resumen.
- **`resumen-programador.md` y `reporte-tester.md` coinciden con el árbol:** hashes, conteos (21 casos en carreras, 5 y 9 en las `*.ataque`) y el modo de la toma.
- **El plan** sigue en 5127 líneas, `90648bc4…3cef`.

### 3. Definición de terminado de 01e2
- **El requisito** (RF-76 y RN-12, con PB-2 (a), N-11, DH-12 (a) y DH-43 (a)):
  - un recurso de aprendizaje que se publica en una clase de origen llega como copia a cada vinculada activa, en la misma transacción, con sus adjuntos (filas propias con `copia_de` y `COPIAR_OBJETOS` del lado del almacén) y sus propios comentarios;
  - el recurso del docente y el anuncio no se copian;
  - una vinculada archivada no recibe, y al restaurarse no recupera lo de mientras estuvo archivada (DH-43 (a));
  - editar o borrar el original no alcanza a la copia;
  - el reintento ante un vínculo que aparece en medio, con RC-01 «No pudimos publicar el recurso. Inténtalo de nuevo.» (`PUBLICACION_SIN_CONVERGER`, `core/envivo/recursos-compartidos.ts:19-20`) al agotarse;
  - T-48 cerrado: la toma es `FOR NO KEY UPDATE`, en serie con duplicar.
  - No hay nada fuera del plan.
- **Capas (regla 1):** `core/envivo/recursos-compartidos.ts` solo importa de `core/` y de `@campus/shared`. `adapters/db/publicaciones.ts` no importa la cola. Prisma solo vive en `adapters/db`.
- **Middleware (regla 2):** ninguna ruta nueva. `POST …/publicaciones` conserva su cadena; solo cambia el callback.
- **Estado de pago (regla 3):** ningún esquema ni respuesta cambia.
- **Consultas sanas (regla 4):**
  - las tomas y lecturas van por llave primaria o por índice;
  - sin consultas dentro de un ciclo: las copias son dos `createMany`;
  - el SQL va etiquetado y parametrizado.
- **La cola (regla 5):** el `MATERIAL_CREADO` de cada copia y `COPIAR_OBJETOS` en lotes se encolan en la misma transacción, por `encolarLoDeLaPublicacion`. Ningún handler crea avisos.
- **Los archivos (regla 6):** los objetos se copian en el almacén (`copyObject`), nunca por Node.
- **Avisos (regla 12):** solo por la cola hacia `notifier`; `notifier` no cambia.
- **Sin migración, sin `infra/` ni `config/`.** `.env.example` no cambia.
- **`lint`, `build` y `test`:** en verde; PA-07 limpia.
- **Pruebas de autorización:** VIVO-1E2-11 (6 casos):
  - rol incorrecto;
  - clase ajena, en publicar y en «Recursos»;
  - alumno restringido;
  - el maestro de la vinculada no edita, mueve ni borra la copia;
  - sin datos de pago, correos ni claves en los cuerpos.
- **El proveedor y el almacén real:**
  - las pruebas de 01e2 y las dos `*.ataque` construyen la app con `construirAppDeGrabaciones` (almacén en memoria y doble del proveedor);
  - ningún agente declara haber corrido `envivo:comprobar`, ni en los resúmenes, ni en los reportes, ni en `aprobacion.md`;
  - no hay rastro de lo contrario.
- **Documentos:** ver el punto 5.

### 4. Arbitraje de lo pendiente
| Pendiente | Arbitraje y destino |
|---|---|
| CL3a-r2-05 (CLASES-03a), intermitente | Diagnosticado en "Verificación del resumen — ENVIVO-01e2 — corrección de T-48". No afecta a nadie, no se reproduce en una corrida limpia (pasó en las dos corridas de la selección y en esta suite completa) y es anterior a 01e2. Fila del punto 5 (a), como pendiente de pruebas de prioridad baja |
| N-01 de la revisión de T-48: `adapters/README.md` y R-33 no nombran la serie con unirse con código | Detalle menor. ATQ-1E2-10 lo cubre en los dos órdenes. La fila de R-33 del punto 5 (a) ya lo nombra |
| La tabla de hermanos no lista tres `UPDATE` que ya chocaban | Sin efecto: caben en la fila de «ya chocaba» |
| El `500` de `DELETE …/participaciones` sin registro | Anterior a 01e2 (está en el log de 01e). Es un `AppError` de estado 500 sin causa, que el envoltorio no registra por diseño. No va a `ESTADO.md` |

### 5. Para el cierre: textos listos para copiar
Cada ancla la comprobé contra el `docs/ESTADO.md` de hoy (`git diff --quiet 523c16d` limpio): aparece una sola vez. Un texto por cita.

#### (a) `docs/ESTADO.md`
**Línea «Última actualización»** (dos reemplazos):
- El ancla «plan aprobado por escrito el 2026-11-17 y enmendado hasta el 2026-12-01 (3778 líneas, SHA-256 `ed7e61bc…`, con las Enmiendas 1 a 9 y las enmiendas de arranque de 01d, de 01g2 y de 01e)» pasa a:
> plan aprobado por escrito el 2026-11-17 y enmendado hasta el 2026-12-01 (5127 líneas, SHA-256 `90648bc4…`, con las Enmiendas 1 a 9 y las enmiendas de arranque de 01d, de 01g2, de 01e, de 01e2 y de 01g2b)
- El ancla «01e (clases vinculadas y el borrado definitivo con grabaciones) cerrada el 2026-12-01 con la revisión final del manager, APROBADO**» pasa a:
> 01e cerrada, commit `523c16d`; 01e2 (los recursos de aprendizaje compartidos con las clases vinculadas) cerrada el 2026-12-01 con la revisión final del manager, APROBADO; sigue 01g2b**

**Sección 2, párrafo de ENVIVO** (dos reemplazos):
- El ancla «**La comprobación humana de 01g2 en navegador (7 puntos, con la primera grabación real del proveedor) sigue pendiente del humano** (`revision.md`, "Revisión final — ENVIVO-01g2", 5 (f)).» pasa a:
> **La comprobación humana de 01g2 en navegador se hizo el 2026-12-01**, con la grabación real del 26 de noviembre: pasan los puntos 1, 2, 3, 5 y 7 (el `iframe` carga y reproduce con sus atributos de hoy, sin ajuste); los puntos 4 y 6 y una observación menor (A, B y C) se corrigen en la subentrega 01g2b, por DH-44 a DH-47 (`aprobacion.md`, "Resultado de la comprobación humana de 01g2").
- El ancla «**Orden vigente:** 01e → 01e2 (recursos compartidos) → 01i → 01d2 → Enmienda 10 (clases recurrentes) → adaptador del MP4 → cierre y PR final. **Sigue:** con el commit de 01e, la enmienda de arranque de 01e2.» pasa a:
> 01e tiene commit: `523c16d` (41 archivos). **Enmienda de arranque de 01e2, aprobada por el humano el 2026-12-01** (sección `§E-01e2` del plan; el manager pidió una vuelta de corrección, M-01; RC-01 y DH-43 (a): una vinculada restaurada no recibe lo que su origen publicó mientras estuvo archivada), con dos correcciones aprobadas después: por una PARADA del programador (VIVO-1E15 (c), una prueba de 01e que dependía de las estadísticas de la base; §E-01e2.P) y por el hallazgo T-48 (§E-01e2.T). **01e2 cerrada el 2026-12-01 con la revisión final del manager, APROBADO** (solo servidor, sin migración): un recurso de aprendizaje que la administración publica en una clase de origen llega como copia a cada vinculada activa, con sus adjuntos copiados del lado del almacén y sus propios comentarios; editar o borrar el original no alcanza a la copia; una vinculada archivada no recibe. Recorrido: sin ronda 0, una PARADA del programador, r1 ROTO (T-48, media: duplicar una vinculada mientras su origen publicaba dejaba al duplicado sin un adjunto, en silencio; era un hueco del plan, corregido con la toma `FOR NO KEY UPDATE`, que pone la publicación en serie con duplicar), C-49 y r2 RESISTE. Suite completa del manager: backend 352 archivos y 4429 casos, `lint` y `build` en verde, ningún interbloqueo en el log; en el frontend, la única prueba que lee el servidor (85 de 85); 350 `*.ataque`. Ningún agente llamó al proveedor ni a un almacén real; no hay pantalla nueva. Con autorización del humano: `AGENTS.md` (la regla de sumar a cada ronda las pruebas de la ruta o la función cuyo camino cambia). **Enmienda de arranque de 01g2b, aprobada por el humano el 2026-12-01** (sección `§E-01g2b`; una vuelta de corrección, M-01; solo frontend, 11 archivos; los textos de `docs/DESIGN.md` §7.35 y de `CLAUDE.md` ya autorizados para su cierre). **Orden vigente:** 01e2 → 01g2b → 01i → 01d2 → Enmienda 10 (clases recurrentes) → adaptador del MP4 → cierre y PR final. **Sigue:** con el commit de 01e2, la implementación de 01g2b.

**§3, destinos que cambian** (solo la celda de "Destino"; cada fila se identifica por su inicio):
- Fila «| ENVIVO-01e2 (DH-40 a, decisión del humano del 2026-12-01):»:
> **Hecho en 01e2 (2026-12-01), commit de 01e2:** las copias al publicar, con la toma de §E-01e2.3 corregida por T-48 (`FOR NO KEY UPDATE`); las colas de avisos y las pruebas del muro y de Recursos, repasadas en la enmienda (`plan.md`, §E-01e2)
- Fila «| ENVIVO-01g2 (N-01 del manager, aprobado por el humano el 2026-11-30):»:
> **Cerrada en la comprobación humana de 01g2 (2026-12-01):** el `iframe` carga y reproduce con `sandbox="allow-scripts allow-same-origin"` y `referrerpolicy="no-referrer"`; sin ajuste

**§3, filas nuevas** (al final de la tabla, una por línea):
> | ENVIVO-01g2, comprobación humana (2026-12-01): (A) a 360 px el reproductor del proveedor queda en 277×155 y no se ve la presentación; (B) su botón de pantalla completa no usa la del navegador; (C) «Ir a Recursos» llega arriba y «Grabaciones» está al final. Decididas con DH-44 a DH-47, todas (a): más alto en pantallas angostas con el enlace antes; un botón nuestro «Ver en pantalla completa» (GR-19 y GR-20); llevar a «Grabaciones»; subentrega 01g2b antes de 01i | 01g2b (se cierra con su commit) | `aprobacion.md`, "Resultado de la comprobación humana de 01g2"; `plan.md`, §E-01g2b |
> | ENVIVO-01e2 (para la enmienda de 01i): la comprobación humana de 01i suma, si cabe en sus 7 puntos: publicar en la clase de origen un recurso de aprendizaje con un adjunto, verlo en «Recursos» de la vinculada con «Administración» y descargar su adjunto unos minutos después | La enmienda de arranque de 01i | `plan.md`, §E-01e2.8 |
> | ENVIVO-01e2 (R-33, crecido por T-48): publicar un recurso de aprendizaje espera las escrituras de su clase y de sus vinculadas (bloquear la clase, vincular, quitar, archivar, restaurar y el borrado definitivo) y, desde T-48, también otra publicación del mismo origen, el registro de grabaciones, duplicar una de esas clases (hasta 30 s) y unirse con código; más allá de 15 s, `503 SERVICIO_OCUPADO` sin escribir (ATQ-1E2-09). Al revés, duplicar una vinculada justo después de publicar en su origen puede responder `409 CLASE_CON_COPIAS_EN_CURSO` hasta que terminan las copias de los adjuntos | DEPLOY (medir en el piloto) | `plan.md`, §E-01e2.8 y §E-01e2.T |
> | ENVIVO-01e2: un alumno inscrito en una clase de origen y en su vinculada recibirá dos `MATERIAL_CREADO` del mismo recurso, uno por clase; el consumidor puede agruparlos. Los dos siguen los interruptores de `configuracion` | NOTIFICACIONES | `plan.md`, §E-01e2.4 |
> | CLASES-03a (pruebas; diagnóstico del manager en ENVIVO-01e2): CL3a-r2-05 de `backend/test/recursos-clases03a-r2.ataque.test.ts` falló una vez con el equipo cargado (`["200", "404 PUBLICACION_NO_ENCONTRADA", "204"]`). El caso forma detrás de una fila retenida editar, comentar y borrar; el `UPDATE` de editar deja una versión nueva de la fila, y sobre ella PostgreSQL ya no conserva el orden de la cola, así que a veces borrar gana a comentar. Sin efecto sobre la persona (las dos respuestas son un orden válido) y sin reproducirse en corrida limpia. Remedio: que el caso acepte `201` o `404 PUBLICACION_NO_ENCONTRADA` para el comentario, o partirlo en dos carreras sin un `UPDATE` entre los que esperan | El siguiente chore de pruebas (prioridad baja) | `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Verificación del resumen — ENVIVO-01e2 — corrección de T-48" |
> | ENVIVO-01e2 (nota de ejecución): el comando de la selección de cada ronda se pega tal cual en la herramienta Bash o se ejecuta con `.` (source). En Git Bash, `rg` es una función del shell que un `bash` hijo no ve, y un `bash script.sh` falla sin correr la selección | Cada enmienda que escriba un comando de selección | `aprobacion.md`, "ENVIVO-01e2 · Verificación del resumen por el manager" |

Las dos filas que §E-01g2b.9 deja para el cierre de 01g2b (su comprobación humana y R-39) se agregan con ese commit, no con este.

**§4, decisiones** (sub-viñeta nueva, después de la que empieza con «  - **Enmienda de arranque de 01e y 01e (2026-12-01), por escrito:**»):
>   - **Enmienda de arranque de 01e2, 01e2 y la comprobación de 01g2 (2026-12-01), por escrito:** «Apruebo enmienda y texto (Recomendada)» (la enmienda y RC-01, «No pudimos publicar el recurso. Inténtalo de nuevo.»; el humano quedó enterado de la espera de hasta 15 s al publicar y del doble aviso); DH-43 «No los recibe (Recomendada)»; la regla nueva de "Suites por ronda" en `AGENTS.md` (la ruta o la función cuyo camino cambia), «Sí, con los dos ajustes (Recomendada)» (`0f4948a7…5422`); DH-44 «Más alto y el enlace arriba (Recomendada)»; DH-45 «Sí, botón nuestro (Recomendada)», con GR-19 «Ver en pantalla completa» y GR-20 «No pudimos mostrar la grabación en pantalla completa. Ábrela en otra pestaña.»; DH-46 «Llevar a «Grabaciones» (Recomendada)»; DH-47 «Subentrega 01g2b antes de 01i (Recomendada)»; la enmienda de 01g2b, «Apruebo la enmienda (Recomendada)», y sus textos de `docs/DESIGN.md` §7.35 y `CLAUDE.md`, «Autorizo los dos (Recomendada)»; la corrección del plan por la PARADA de 01e2, «Autorizo el cambio (Recomendada)»; la corrección por T-48, «Apruebo la corrección (Recomendada)»; y Docker y red para las rondas de 01e2, «Sí: Docker, red de casa, nada más corre», solo para el 2026-12-01.

**§6, medición** (bloque nuevo, antes de la línea que empieza con «**Medición en ENVIVO-01e** (»):
> **Medición en ENVIVO-01e2** (datos del manager en `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Revisión final — ENVIVO-01e2 (2026-12-01)"). `programador` en `opus`, esfuerzo `medium` (el agente de backend de 01d y 01e).
>
> | Concepto | Valor |
> |---|---|
> | Rondas del tester | r1 **ROTO** (T-48, media), C-49 (el tester ajusta su propia `*.ataque` de la r1 a la corrección del plan) y r2 **RESISTE**, sin hallazgos. Sin ronda 0 ni 0 bis. Son 2 rondas de ataque |
> | Rondas extra por hermanos o estados vecinos | **0.** T-48 no era vecino de un hallazgo anterior: era un hueco del plan (§E-01e2.3 daba por inocuo «publicar y duplicar»). La corrección revisó a sus hermanos (toda operación que toma esas clases) y la r2 no encontró nada |
> | Resúmenes devueltos | 0 de 2 (la implementación y la corrección de T-48). La verificación de la corrección diagnosticó un rojo intermitente de otro encargo (CL3a-r2-05), sin devolverla |
> | PARADAS | **1, del programador:** VIVO-1E15 (c), una prueba de 01e que fijaba el plan de una consulta y dependía de las estadísticas de la base, quedó en rojo en la selección; la corrección del plan (§E-01e2.P) se devolvió dos veces (M-01 y M-02) antes de aprobarse |
> | Correcciones del plan | La enmienda de arranque, **1 vuelta** (M-01: la selección dejaba fuera pruebas de la ruta que cambia; N-01 a N-05). Después, §E-01e2.P con 3 versiones y §E-01e2.T aprobada a la primera (N-01 y N-02 sin bloquear). El plan pasó de 4365 a 4405 líneas; con 01g2b en medio, a 5016 (§E-01e2.P) y a 5127 (§E-01e2.T) |
> | Decisiones llevadas al humano | La enmienda, con RC-01 y DH-43 (a); la regla de `AGENTS.md`; la PARADA; la corrección por T-48; Docker y red del día. En la misma tanda, DH-44 a DH-47 con GR-19 y GR-20, y la enmienda de 01g2b con sus textos. Todas las recomendadas |
> | Reglas nuevas | `AGENTS.md`, "Suites por ronda": la selección de cada ronda suma por grep las pruebas de la ruta o la función cuyo camino cambia, en los dos paquetes, y si el grep reúne casi toda la suite, se corre completa (`0f4948a7…5422`). Viene de M-01 de esta enmienda, M-02 de la de 01e y M-01 de la revisión final de 01g2 |
> | Interrupciones | **1, por el límite de uso:** el manager, en la verificación de la corrección por T-48, antes de escribir; se reanudó sin nada a medias |
> | Desviaciones de proceso | **Mías (2):** (1) aprobé §E-01e2.3 en la revisión de la enmienda sin ver que duplicar comprueba y después lee, y que dos `FOR SHARE` no se esperan: ese fue el hueco de T-48; (2) tampoco lo vi en la verificación del resumen. **Del programador:** en la corrección de T-48 dio por «carga» el rojo de CL3a-r2-05 sin diagnosticarlo; el orquestador lo pidió y el manager lo hizo. **Del plan:** el hueco de T-48 en §E-01e2.3, y una prueba de 01e que dependía de las estadísticas, que la lista cerrada no podía prever (la PARADA) |
> | Incidentes | ninguno. Los servidores de desarrollo del humano estuvieron encendidos durante la implementación; nadie los tocó |

#### (b) Documentos que el humano autoriza ahora
Están en "No se toca": los aplica el orquestador con la autorización del humano, como en 01d y 01e. Comprobé que cada ancla aparece una sola vez.

**`docs/ARCHITECTURE-ESSENTIALS.md`** (dos puntos). Este documento ya habla de modos de bloqueo (unirse toma la clase `FOR SHARE`, línea 142), así que el primer texto incluye el de T-48.
1. En "Clases en vivo", viñeta de «Clases vinculadas» (línea 124), la oración «Los recursos compartidos con las vinculadas llegan con ENVIVO-01e2.» pasa a:
> Los recursos de aprendizaje que el admin publica en una clase de origen llegan como copias a cada vinculada activa, con sus adjuntos copiados del lado del almacén y sus propios comentarios; editar o borrar el original no alcanza a la copia, y una vinculada archivada no recibe ni recupera al restaurarse lo publicado mientras estuvo archivada (ENVIVO-01e2, PB-2 (a), DH-43 a). Al publicar, la transacción toma el origen y sus vinculadas `FOR NO KEY UPDATE`, en orden de `id`, y relee los vínculos; así va en serie con duplicar, que ve la copia en curso y responde `409 CLASE_CON_COPIAS_EN_CURSO` (T-48).
2. En "Archivos", al final de la viñeta que empieza con «- Duplicar y borrar una clase (ADMIN-01; DH-03 y DH-04):», después de «sin cola (R-01 de DOCS-04, decisión del humano, 2026-10-26).», se agrega:
> Los recursos de aprendizaje compartidos con las clases vinculadas (ENVIVO-01e2, PB-2 (a)) usan la misma maquinaria: al publicar en una clase de origen, la misma transacción crea en cada vinculada activa la publicación copia y sus filas de `archivos` con `copia_de`, y encola `COPIAR_OBJETOS`.

**`docs/PRD.md`** (dos puntos):
1. En RN-12, la oración «Si borrar o editar un recurso compartido en la clase de origen alcanza a la vinculada sigue abierto (RF-76, pregunta 21).» pasa a:
> Borrar o editar un recurso compartido en la clase de origen no alcanza a la copia de la vinculada, y borrar o archivar la clase de origen tampoco (ENVIVO-01, PB-2 (a)).
2. En RF-76, la parte de recursos, con dos cambios en la misma celda:
   - Después de «los recursos del docente no se comparten. Decisiones del dueño, 2026-11-11.» (ancla: «Decisiones del dueño, 2026-11-11. **Pendiente por confirmar (pregunta 21):**», una vez), se inserta, antes de «**Pendiente por confirmar (pregunta 21):**»:
> Los recursos de aprendizaje llegan como copias al publicarse: cada vinculada activa recibe la suya, con sus adjuntos y sus propios comentarios; corregir o borrar el original no alcanza a la copia; al vincular no se copian los que ya existían, y una vinculada archivada no recibe copias ni las recupera al restaurarse (ENVIVO-01, PB-2 (a), N-11 y DH-43).
   - Y el fragmento «; cómo se comparten los recursos (una sola publicación visible en las dos clases o copias que se mantienen iguales al editarse) y de quién son sus comentarios; y si borrar o editar un recurso en la clase de origen alcanza a la vinculada» (una vez) se quita, porque ya está decidido.
   - Lo demás de «Pendiente por confirmar» (que ya decidió 01e) y la pregunta 21 de §6 siguen para la reescritura completa de RF-76 al cierre de ENVIVO, como dice el plan.
   - Si el humano prefiere no partir RF-76, este punto 2 entero va a esa reescritura, con el texto de arriba.

**`docs/ARCHITECTURE.md` §8** (dos filas; el modo de bloqueo no va: la tabla de eventos no habla de ese nivel de detalle):
1. La fila «| `PUBLICACION_CREADA`, `MATERIAL_CREADO`, `TAREA_CREADA` | Aviso a cada alumno de la clase |» pasa a:
> | `PUBLICACION_CREADA`, `MATERIAL_CREADO`, `TAREA_CREADA` | Aviso a cada alumno de la clase (también el de cada copia de un recurso compartido, a los alumnos de su vinculada; ENVIVO-01e2) |
2. En la fila de `COPIAR_OBJETOS`, la oración «Lo encola duplicar una clase con recursos de aprendizaje: un trabajo por cada 100 archivos nuevos (`{ archivoIds }`).» pasa a:
> Lo encola duplicar una clase con recursos de aprendizaje, y publicar un recurso de aprendizaje con adjuntos en una clase de origen, para los adjuntos de sus copias en las vinculadas (ENVIVO-01e2): un trabajo por cada 100 archivos nuevos (`{ archivoIds }`).

**No cambian en 01e2:** `CLAUDE.md` (ni ubicaciones del frontend ni dominios nuevos: `core/envivo/` ya existe) y `docs/DESIGN.md` (sin interfaz). Los README de `adapters/` y `handlers/` ya van en el commit. R-12 (propagar ediciones de recursos compartidos) sigue en "Documentos a actualizar al cierre" del plan.

#### (c) Mensaje de commit propuesto
Van las 20 entradas del árbol (todas menos `docs/trabajo/DEPLOY-investigacion-vps.md`, que sigue fuera del encargo), más `docs/ESTADO.md` y los documentos que autorice el humano.
```
feat(envivo): ENVIVO-01e2, recursos de aprendizaje compartidos con las clases vinculadas

Un recurso de aprendizaje que la administración publica en una clase de origen llega, en la misma
transacción, como copia a cada vinculada activa (PB-2 a): sus adjuntos son filas propias con
copia_de que COPIAR_OBJETOS copia del lado del almacén, cada copia tiene sus comentarios y su
MATERIAL_CREADO, y editar o borrar el original no la alcanza. Una vinculada archivada no recibe ni
recupera al restaurarse (DH-43 a). La publicación toma el origen y sus vinculadas FOR NO KEY UPDATE
en orden de id, relee los vínculos y reintenta hasta 3 veces (PUBLICACION_SIN_CONVERGER, RC-01);
así va en serie con duplicar, que ve la copia en curso y responde 409 (T-48). Sin migración ni
cambios de pantalla. VIVO-1E15 (c) ya no depende de las estadísticas (PARADA, §E-01e2.P).
AGENTS.md: cada ronda suma las pruebas de la ruta o la función cuyo camino cambia.
Tester: r1 ROTO (T-48), C-49, r2 RESISTE.
```

#### (d) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01e2, cerrada (manager: APROBADO).**
> 1. Lo que la administración publica como recurso de aprendizaje en una clase de origen ya llega a cada clase vinculada activa, con sus adjuntos y sus propios comentarios. Solo cambia el servidor; la pantalla es la de siempre.
> 2. Corregir o borrar el original no toca las copias, y una vinculada archivada no recibe ni recupera al restaurarse lo que se publicó mientras estuvo archivada (DH-43).
> 3. El tester encontró un caso raro: duplicar una vinculada justo mientras su origen publicaba dejaba al duplicado sin un adjunto, sin avisar. Se corrigió: ahora la publicación y la duplicación van una después de otra. Su segunda ronda no encontró nada.
> 4. Lo que vas a notar: duplicar una vinculada justo después de publicar en su origen puede pedir «Inténtalo en unos minutos», y publicar puede esperar unos segundos si hay una duplicación en curso.
> 5. Pruebas completas en verde: el servidor, 352 archivos y 4429 casos, sin interbloqueos ni errores nuevos.
> 6. Sin migración ni cambios de configuración. Lo pendiente quedó anotado: la comprobación con un recurso compartido (01i), los tiempos de espera (DEPLOY) y el doble aviso del alumno inscrito en las dos clases (NOTIFICACIONES).
> 7. Te pido autorizar los textos de `ARCHITECTURE-ESSENTIALS.md`, `PRD.md` y `ARCHITECTURE.md` (punto 5 (b)).
> 8. Sigue la implementación de 01g2b, ya aprobada: las tres correcciones de tu comprobación de «Grabaciones».

### Lo que no pude verificar
- **La conducta del proveedor y del almacén real:** no se les llama; todo se probó con dobles.
- **Las ventanas de T-48 contra una base cargada de verdad:** se probaron con pausas dirigidas y una ráfaga de 60 operaciones, no con el tráfico del piloto (R-33 va a DEPLOY).
- **`origin/main`:** no hice `git fetch`. La rama sigue desde `9271877`, con 01d en `2d0cb34`, 01g2 en `e615c70` y 01e en `523c16d`.

## Verificación de la corrección del plan por la PARADA de 01g2b (2026-12-01)
Veredicto: **APROBADO.**
- El remedio (i) conserva exactamente la conducta de M-01.
- ATQ-CH4-33 sigue protegiendo lo que protege, y ninguna otra regla estática alcanza a la forma nueva.
- La precisión sobre §E-01g2b.3 es coherente con DH-46.
- No queda nada que decida el humano.

**El plan:** 5196 líneas, SHA-256 `805c99b4704bc792ce598e58c40f62d2a2bbf17875e7b6aa1593bccaad3a0307`, igual al de `aprobacion.md`.
- Frente a la copia previa (`90648bc4…3cef`, 5127 líneas; `envivo01/plan-antes-01g2b-parada.md`) hay **72 inserciones y 3 eliminaciones en 4 hunks**:
  - la línea de Estado;
  - la nota de §E-01g2b.2 (línea 102);
  - la cifra de la unión en §E-01g2b.8 (línea 393);
  - §E-01g2b.P (líneas 466 a 534).
- Nada más cambia. **§E-01e2 sigue idéntica**: sus líneas en la copia y en el plan dan el mismo SHA-256, `66b9fb7b…80b9`. Lo mismo vale desde §E-01e hasta el final (`23819a29…0c84`).
- **El árbol:**
  - la base es `fa4ea20` (el commit de 01e2);
  - el programador tocó 9 archivos: 7 de producción y las dos pruebas nuevas. `docs/DESIGN.md` y `CLAUDE.md` los transcribe el orquestador al cierre, y suman los 11 de "Se toca";
  - `guardas-ch4-r1.ataque.test.ts` está intacto frente a `fa4ea20`.
- **No corrí suites.** Sí corrí el comando de la selección sin Vitest: «36; 65; unión: 98», como dice el plan.

### 1. (i) conserva la conducta de M-01, y ATQ-CH4-33 sigue protegiendo lo suyo
**La conducta.** El gancho de hoy (`features/clases/hooks.ts:2360-2387`) cambia solo en la marca: pasa de `false`/`true` a `null`/el `iframe`.
- La marca solo se lee como «es nula o no» (`if (entro === null) return`). Nunca se compara con otro elemento. «No nula» equivale a `true` y «nula», a `false`, en todos los caminos.
- Recorrí cada estado contra los dos códigos:
  - **Dos filas abiertas, entra A y sale:** A guarda su `iframe` y B queda en `null`. Al salir, B devuelve sin mover nada y A enfoca su botón si el foco se perdió. Igual que hoy.
  - **Entrar en A, otra pantalla completa encima y salir:** con `actual` igual al otro elemento, A ve su marca no nula, la vuelve nula y devuelve por `actual !== null`. Igual que hoy, que la volvía `false`. Al salir de la de encima, A ya tiene la marca nula y no hace nada. O-01 sigue como estaba.
  - **Encima está el `iframe` de B:** al salir de B, la pantalla vuelve a A, que guarda otra vez su `iframe`, igual que hoy volvía a `true`. B, con marca no nula y `actual` igual a A, devuelve sin mover el foco. Al salir de A, A enfoca su botón. Igual que hoy.
  - **El evento con la fila desmontada:** la escucha se quita al desmontar y la marca muere con el componente. Igual que hoy.
  - **La rama `video`:** con `iframeRef.current` nulo, la primera condición no se cumple y la marca sigue nula, así que devuelve. Igual que hoy, con `false`.
- **La mutación de VIVO-1G2B-05 (b)** sigue vigilando lo mismo: sin `if (entro === null) return`, el reproductor que no entró actúa al salir.
- Guardar el elemento no lo retiene más allá del componente: la ref vive y muere con él.

**No es solo otra forma de esquivar la expresión.** `=== false` (a) sería la misma marca booleana escrita para no coincidir con la expresión. (i) cambia lo que la marca dice: «qué `iframe` está en pantalla completa». Ya no hay un booleano «tomado» que se lee negado, que es justo la ambigüedad que la regla persigue.

**Lo comprobé en memoria**, sin tocar el árbol. `sim-ch4-33.cjs`, en el directorio temporal de la sesión, aplica la regla literal de ATQ-CH4-33 (copiada de `guardas-ch4-r1.ataque.test.ts:97-106`):
- sobre `hooks.ts` de hoy da `["if (!entroRef.current) return"]`, el rojo de la PARADA;
- sobre el mismo texto con los tres cambios de (i), cada ancla una vez, da `[]` y no queda ningún `entroRef`.

**La regla no pierde nada.** Sigue intacta y sigue rechazando toda guarda negada sobre una ref booleana que se toma. Descartar (iii), el C-n que la limitaba a las refs junto a `mutate`, es correcto: dejaría pasar una guarda invertida en una subida o una descarga.

### 2. Ninguna otra regla estática alcanza a la forma nueva
Busqué en las 36 pruebas que leen todo `src/` toda expresión sobre `.current`, `useRef`, `=== null`, `Ref\b`, `WeakSet` o `focus()`. Solo cuatro miran refs:
- **ATQ-CH4-33:** sin la forma negada, en `[]` (arriba).
- **`guardas-de-doble-clic-estatico` (CH4-01 a 04):**
  - `REF_TOMADA` (`\b(\w+Ref)\.current = (?!false|null)`) **sí** coincide con `iframeEnPantallaCompletaRef.current = iframe`, igual que hoy con `entroRef.current = true`;
  - pero esa lista solo sirve para **aceptar** la guarda de una llamada a `mutate` en el mismo manejador. Nunca produce una falla por sí misma;
  - en `hooks.ts` no hay ningún `mutate` ni `mutateAsync` después del gancho, y la marca no tiene ninguna `if (… iframeEnPantallaCompletaRef.current …) return` que pueda dar por guardada una llamada ajena.
  - Sin efecto.
- **`errores-de-api-estatico` y `estatico-ch3-r2`:** las reglas de `Ref.current) return` solo se aplican a los diez formularios de T-05 (`DIEZ` y `CON_REF`), no a `hooks.ts`. La forma nueva tampoco las cumple: lee un `const` local.
- **`ver-mas-01e-r3:314`:** «tipo fuera de types.ts» busca `type X =` o `interface`. `useRef<HTMLIFrameElement | null>(null)` es un argumento de tipo y no coincide (lo probé con la regla literal), como los `useRef<…>` que ya hay en `features/envivo/hooks.ts` y `components/foco/hooks.ts`.

Las demás (CH6-A30, V-06 y `estatico-03c1-r1`) no miran refs ni comparaciones con `null`. La tabla de hermanos de §E-01g2b.P coincide con el código.

### 3. La precisión sobre §E-01g2b.3, contra DH-46
- **Lo que aprobó el humano en DH-46 (a)**, con el ajuste del manager: «Ir a Recursos» lleva a «Grabaciones»; con «atrás» o al recargar, también; un remontaje sin navegar no roba el foco.
- **La precisión dice que montar de nuevo el `RouterProvider` arma otro objeto `location`, que cuenta como llegada nueva.**
  - En producción, `RouterProvider` se monta una sola vez, en `main.tsx`, con el `router` del módulo `app/router.tsx`. Eso solo pasa al recargar, y entonces el `WeakSet` también empieza vacío.
  - Recargar lleva a «Grabaciones», que es justo lo aprobado.
  - Dentro de la app, un remontaje sin navegar ve el mismo objeto y no roba el foco.
- **VIVO-1G2B-08 (c)** prueba las dos cosas:
  - un router nuevo con la entrada y su estado lleva el foco al `h2`, que es el «recargar»;
  - después, `resetQueries` del detalle de la clase monta de nuevo Recursos bajo la misma `location`, y el foco no vuelve al `h2`.
- **Coherente con DH-46.** No cambia nada de lo aprobado.

### 4. Para el humano
**Nada que decidir.** El cambio es interno:
- solo `hooks.ts`, ya en "Se toca";
- sin C-n, con la lista cerrada vacía;
- sin tocar la `*.ataque` de CHORE-04;
- el botón, sus textos y su conducta no cambian.

El orquestador puede reanudar al programador sin pasar por el humano. Si quiere dejar constancia, basta una línea informativa en `aprobacion.md`.

### Precisiones (no bloquean)
- **N-01 (al programador):**
  - el comentario del gancho (`hooks.ts:2360-2363`) dice «Cada reproductor recuerda si entró»; con (i) debe decir que recuerda su `iframe` mientras está en pantalla completa;
  - las notas de §E-01g2b.2 y §E-01g2b.R que siguen nombrando `entroRef` se leen con el nombre nuevo, como dice §E-01g2b.P;
  - el resumen debe traer la mutación de VIVO-1G2B-05 (b) con el ancla nueva, `if (entro === null) return`, que aparece una sola vez.
- **N-02:** el método corregido del inventario (1) (por cada `it`, y en cada corrección que agrega código) es la lección de esta PARADA. Lo llevo a la medición de 01g2b; no pide una regla nueva en `AGENTS.md`, porque el punto (1) de "Inventarios del plan" ya lo pide.

## Verificación del resumen — ENVIVO-01g2b (2026-12-01)
Veredicto: **APROBADO para la ronda 1 del tester.**
- Cada cifra del resumen coincide con la mía.
- El código hace lo que dicen el plan (§E-01g2b con .R y .P) y la matriz.
- Lo que dejé para revisar en el código se cumple.
- Queda un detalle que no bloquea (N-01) y que paso al tester.

**Corridas:** solo frontend, sin Docker, entre las 19:01 y las 19:09, una cosa a la vez. Ningún navegador, ningún `.env*` y ninguna mutación.

| Qué | Resumen | Mía |
|---|---|---|
| `npm run lint` | salida 0, `> tsc -b` | salida 0, `> tsc -b` |
| Selección literal de §E-01g2b.8 | «36; 65; unión: 98»; `Test Files  218 passed (218)` · `Tests  4928 passed (4928)` | «36; 65; unión: 98»; `Test Files  218 passed (218)` · `Tests  4928 passed (4928)` (349.71 s) |
| `npm run build` | salida 0, `✓ built in 1.33s` | salida 0, `✓ built in 885ms` (con el aviso de tamaño de los trozos, el mismo de antes) |
| `npx vitest list` de las dos nuevas (`grep -ac`) | 39; 19 en `reproductor-01g2b`; 20 en `caminos-01g2b` | 39; 19; 20 |
| SHA-256 de los 9 archivos | la lista del resumen | iguales, los 9 |

**El árbol**
- **"Se toca":** los 9 archivos del programador, y nada más en `frontend/`. `docs/DESIGN.md` (`7074b2c5…6990`) y `CLAUDE.md` (`512421c1…3ec0`) siguen sin tocar, para el cierre.
- **"No se toca" sigue intacto frente a `fa4ea20`:** `shared/`, `backend/`, `infra/`, `.claude/`, `AGENTS.md` (`0f4948a7…5422`), `CLAUDE.md` y los documentos de `docs/`.
- **`*.ataque`:** 350 versionadas, sin cambio frente a `fa4ea20`, y ninguna nueva sin versionar. `guardas-ch4-r1` está intacta y en verde.
- **Pruebas requeridas:** cada viñeta de VIVO-1G2B-01 a 11 tiene en el resumen su archivo y su título, y cada caso existe en el listado de `vitest`. Para 05 (c), ver N-01.

### Lo que dejé para revisar en el código
- **N-03 de la enmienda:** `WeakSet.add` y `focus()` van dentro del `useEffect` de `useIrAGrabacionesAlLlegar` (`hooks.ts:2401-2409`), sobre `[location, encabezadoRef]`. El render no escribe en el `WeakSet` ni toca el foco.
  - El `h2` del bloque se pinta siempre, fuera de `contenido()` (`bloque-de-grabaciones.tsx:181`), así que en carga, en error, vacío y con datos la ref existe cuando corre el efecto.
- **`requestFullscreen()` antes de cualquier `await`:** en `handlePantallaCompleta` (`reproductor-de-grabacion.tsx:49-62`), el orden es:
  1. la guarda síncrona;
  2. sin `iframe`, nada;
  3. toma la ref;
  4. ya dentro del `try`, `const pedida = iframe.requestFullscreen()` como primera sentencia, y después `await pedida`;
  5. en el `catch`, `toast.error(GR-20)` solo si `montado.current`;
  6. el `finally` suelta la ref.
  - Un error síncrono cae en el mismo `catch`. M2 del programador lo vigila.
- **La marca nueva (§E-01g2b.P) y su comentario (N-01):** `iframeEnPantallaCompletaRef` guarda el `iframe` al entrar; al salir, `const entro = …`, `if (entro === null) return` y la vuelve `null`. Es exactamente lo verificado en la sección anterior. El comentario dice que cada reproductor recuerda qué `iframe` suyo entró.
- **El botón:** se pinta solo si `pantallaCompletaDisponible(document)`.
  - `Button` `ghost` `sm` `type="button"`, con `Maximize` `aria-hidden`, GR-19 y el título en `sr-only`.
  - Sin `disabled`, `enEspera` ni `aria-label`.
  - La guarda va en el manejador con nombre, y el `onClick` solo lo llama.
- **Las reglas de módulos:**
  - `features/envivo` no importa de `features/clases`: lo compartido va en `lib/ruta-de-clase.ts`, regla 9;
  - el único tipo nuevo (`EstadoHaciaGrabaciones`) vive en `lib/ruta-de-clase.ts`, junto a `Perspectiva`, como dice el plan. `hooks.ts`, `lib.ts` y `data.ts` no declaran tipos (los `useRef<…>` son argumentos);
  - GR-19 y GR-20 viven solo en `data.ts`, literales e iguales a lo aprobado.
- **§7.35 y los tokens:**
  - el contenedor del `iframe` lleva `aspect-video w-full overflow-hidden rounded-row border border-border max-sm:aspect-auto max-sm:h-105 max-sm:max-h-svh`, sin corchetes;
  - el orden del DOM dentro del `div` con `id` es la nota, la línea `flex flex-wrap items-center gap-2` con el enlace (un solo `_blank`) y el botón, y el contenedor del `iframe`;
  - la rama `video` no cambia (16:9, sin nota, enlace ni botón);
  - coincide con el texto de §7.35 que el humano ya autorizó para el cierre.
- **Lo que aprobó el humano:**
  - DH-44: más alto en pantallas angostas, con el enlace arriba;
  - DH-45: el botón nuestro, solo donde el navegador lo ofrece, con GR-19 y GR-20;
  - DH-46: «Ir a Recursos» con `state={ESTADO_HACIA_GRABACIONES}`, el `href` igual y el estado nunca limpiado; «atrás» y recargar vuelven a «Grabaciones», y un remontaje sin navegar no roba el foco.
  - Todo está en el código.

### La matriz, contra el código
- **El clic:** una llamada en el mismo turno; con la ref tomada, ninguna más; con cualquier pantalla completa puesta (`?? null`), ninguna.
- **El rechazo:** un solo aviso GR-20, del `catch` de la fila pulsada; el foco no se mueve y el enlace sigue a la vista. Con el reproductor desmontado, ninguno (`useMontado`).
- **Dos filas:** cada una tiene su gancho y su marca. Solo la que entró actúa al salir; el rechazo de una no toca a la otra.
- **Salir:** solo con `actual === null` y el foco perdido, a **su** botón. Desmontada, la escucha ya se quitó.
- **La llegada:** el foco va al `h2` en los cuatro estados de la lista. Si Recursos se reemplaza por un mensaje, el bloque no se monta y lo atiende `ClaseLayout`.
  - «En vuelo a la vez»: bajo StrictMode, un solo enfoque.
  - «Con la vista desmontada»: un remontaje sin navegar no enfoca.
  - C1 no dispara ninguna petición, y el resumen dice bien que no hay aviso nuevo de recarga.
- **La matriz del resumen coincide con el código fila por fila.**

### Problemas que no bloquean
- **N-01, VIVO-1G2B-05 (c), incompleto frente a §E-01g2b.8.** El plan pide también los dos casos de abajo; el caso solo cubre la vecina.
  - **«o se desmonta estando en pantalla completa»:** cerrar la fila o cambiar de clase con el `iframe` en pantalla completa.
  - **«sin ella, al `h2`»:** la lista queda sin vecina.
  - El mecanismo del `h2` es de 01g2 (VIVO-1G2-12 «la única», en verde) y el gancho nuevo no interviene en él: la fila que sale ya quitó su escucha, y las demás no entraron. Por eso no devuelvo el resumen.
  - Va como punto de ataque 3, para que el tester lo cubra en su `*.ataque` o diga que no aplica.

### Puntos de ataque para el tester (ronda 1)
1. **La llegada con Recursos todavía en carga:** los bloques de recursos crecen por encima del `h2` ya enfocado. Que ningún gancho de foco de Recursos (las secciones, las filas o el `h2` de Recursos) se lo quite.
2. **La llegada con `ClaseLayout` en error y su recuperación:** si el bloque se monta cuando la clase vuelve, la llegada se atiende entonces. ¿Le roba el foco a lo que la persona pulsó para recuperar («Reintentar» o la sección)?
3. **La salida de la pantalla completa en los estados de N-01:**
   - la fila sale de la lista sin vecina (el foco debe ir al `h2`);
   - cerrar la fila o saltar a Recursos de otra clase con el `iframe` en pantalla completa;
   - la fila sale en medio de la petición pendiente.
4. **El clic contra el rechazo:**
   - `requestFullscreen` que lanza de forma síncrona;
   - un rechazo que llega después de que otra fila entró en pantalla completa;
   - doble clic con la promesa pendiente y después el rechazo: un solo aviso y la ref suelta.
   - Y `fullscreenchange` sin `requestFullscreen` (el `iframe` pide la suya): debe tratarse como nuestra (§E-01g2b.2).
5. **La memoria de llegadas:**
   - «Ir a Recursos» pulsado dos veces seguidas;
   - atrás y adelante varias veces;
   - una llegada a Recursos de otra clase con el estado (el historial);
   - la clase archivada del alumno («Clases anteriores» no tiene Recursos);
   - que el estado nunca se limpie, sin recargas de más (CHORE-06).
6. **El orden de tabulación y los nombres:** «Ocultar grabación», «Abrir en otra pestaña», «Ver en pantalla completa» y el reproductor. El nombre accesible del botón con el título; `aria-controls` sigue nombrando el `div` exterior.
7. **Las reglas estáticas que leen todo `src/`:** ya están en la selección, pero el tester puede mirar las formas nuevas (la marca con elemento, el `WeakSet` de módulo y `useLocation` en `hooks.ts`) contra reglas que no viven en esos 36 archivos.

Lo que exige un navegador real (el alto a 360 px, la pantalla completa real, iPad o iPhone, el anclaje de desplazamiento en Safari, R-37 y R-38) queda para la comprobación humana. Ningún agente abre un navegador.

## Revisión final — ENVIVO-01g2b (2026-12-01)
Veredicto: **APROBADO.** Nada bloquea el commit de 01g2b. Después sigue la comprobación humana de 5 (c).

**Las corridas:**
- Solo frontend, sin Docker, una cosa a la vez, entre las 19:26 y las 19:45.
- Ningún navegador, ningún `.env*` y ninguna mutación.

### 1. Cifras
| Qué | Salida | Última línea |
|---|---|---|
| `frontend/`: `npm run lint` | 0 | `> tsc -b` |
| `frontend/`: `npm run build` | 0 | `✓ built in 831ms` |
| `frontend/`: `npm run test` (suite completa) | 0 | `Test Files  419 passed (419)` · `Tests  9844 passed (9844)` · `Duration  624.64s` |
| `frontend/`: `npx vitest list` (contado con `grep -a`) | 0 | 419 archivos y 9844 casos |

**Frente al cierre de 01g2** (416 archivos y 9792 casos; 01e y 01e2 no sumaron casos al frontend): **+3 archivos y +52 casos.** Por `npx vitest list` son `reproductor-01g2b.test` 19, `caminos-01g2b.test` 20 y `grabaciones-01g2b-r1.ataque` 13: 19 + 20 + 13 = 52.

**El backend no cambió** (`git diff --quiet fa4ea20 -- backend shared` da 0) y no lo corrí. Tres de sus pruebas recorren `frontend/src`:
- `envivo-sin-livekit` (VIVO-1A13) busca el nombre del servidor de video retirado;
- `muro-c-r1.ataque` busca `Default_Ignorable_Code_Point`, U+2800, U+1D159, `contarCaracteresVisibles =` y `CARACTER_VISIBLE`;
- `muro-c-r2.ataque` busca `normalizarTextoLargo =` y `\r\n|\r`.

Comprobé sus patrones con `grep` en los 10 archivos nuevos o cambiados del frontend: **ninguno aparece**. Ninguna prueba del backend lee `CLAUDE.md` ni `docs/DESIGN.md`. Las del frontend que leen `DESIGN.md` (`styles/tokens.test` y `tokens-r1.ataque`) están en la suite completa, en verde. No hace falta correr el backend.

### 2. Verificación final del árbol
- **"Se toca" (11):**
  - los 7 de producción y las dos pruebas nuevas, con los mismos SHA-256 que en la verificación del resumen;
  - `docs/DESIGN.md` (`c359f395…d3b6`) y `CLAUDE.md` (`177844b4…7269`);
  - además, la `*.ataque` del tester (`f78f00cf…fcf5`).
  - Nada más cambia en los paquetes.
- **"No se toca" sigue intacto frente a `fa4ea20`:** `shared/`, `backend/`, `infra/`, `.claude/`, `AGENTS.md` (`0f4948a7…5422`) y los demás documentos de `docs/`.
- **`*.ataque`:** 350 versionadas sin cambio frente a `fa4ea20`, más la nueva: 351.
  - `guardas-ch4-r1` está intacta. Las tres mutaciones del tester quedaron restauradas: `reproductor-de-grabacion.tsx` `8c2987d7…77bd` y `hooks.ts` `96587829…1768`, los de la verificación del resumen.
- **Los dos documentos, cotejados de forma mecánica contra los textos literales de §E-01g2b.5** (líneas 186 a 193): un script en el directorio temporal aplica los reemplazos a la versión de `fa4ea20`, con cada ancla una sola vez, y el resultado es **igual byte a byte** a los archivos de hoy.
  - En `DESIGN.md`: la oración del reproductor abierto y el agregado a «Ir a Recursos».
  - En `CLAUDE.md`: la fila de `clases` y la línea de `lib/ruta-de-clase.ts`.
- **Los dos documentos describen lo construido:**
  - el orden (la nota, la línea con el enlace y el botón, y el reproductor);
  - `ghost`, `sm` y `Maximize`;
  - el botón solo donde el navegador lo ofrece;
  - GR-20 literal;
  - 16:9 desde 640 px y `h-105` sin pasar del alto de la ventana por debajo;
  - la rama `video` sin nota, enlace ni botón;
  - «Ir a Recursos» con «atrás» y recargar, y «Recursos» de la barra al principio;
  - el estado compartido en `lib/ruta-de-clase.ts`.
  - **Todo patrón visual nuevo quedó en `DESIGN.md`** en este encargo.

### 3. Definición de terminado de 01g2b
- **Lo que aprobó el humano:**
  - DH-44 (a): más alto en pantallas angostas, con el enlace arriba;
  - DH-45 (a): el botón nuestro, con GR-19 «Ver en pantalla completa» y GR-20 literales en `data.ts`;
  - DH-46 (a): «Ir a Recursos» lleva a «Grabaciones», también con «atrás» y al recargar, y un remontaje sin navegar no roba el foco;
  - DH-47 (a): la subentrega antes de 01i.
  - Todo está en el código.
- **`DESIGN.md`, tokens y componentes:**
  - solo utilidades de la escala (`max-sm:aspect-auto max-sm:h-105 max-sm:max-h-svh`), sin corchetes ni colores sueltos;
  - el `Button` de `components/ui/` (`ghost`, `sm`) y el enlace con `buttonVariants`;
  - sin `disabled` ni `enEspera` (no hay petición a la API); el botón no disponible no se pinta;
  - el estado no se comunica solo con color;
  - una sola acción principal por vista: el botón es `ghost`.
- **Errores del frontend:**
  - el manejador asíncrono usa `try/catch/finally` con un solo aviso de `sonner` y ninguno con el componente desmontado;
  - ningún texto del servidor llega a la persona (no hay petición);
  - nada se lanza fuera de TanStack Query.
- **Módulos (`CLAUDE.md`):**
  - `features/envivo` no importa de `features/clases` (regla 9): lo compartido va en `lib/ruta-de-clase.ts`;
  - el único tipo nuevo vive ahí, junto a `Perspectiva`;
  - `hooks.ts`, `lib.ts` y `data.ts` no declaran tipos;
  - los textos van en `data.ts`;
  - los ganchos van en `hooks.ts` y la función pura en `lib.ts`;
  - la memoria que dura más que el montaje (el `WeakSet`) vive fuera del componente.
- **`lint`, `build` y `test` en verde.** Sin endpoints, sin migración, sin `infra/` ni configuración.
- **Documentos:** `DESIGN.md` y `CLAUDE.md` ya están. `docs/ESTADO.md` va en el punto 5.

### 4. Arbitraje de lo pendiente
| Pendiente | Arbitraje y destino |
|---|---|
| N-01 de la verificación del resumen (VIVO-1G2B-05 (c) sin dos sub-casos) | **Cerrado** por el tester: ATQ-1G2B-03 (la única fila sale con su `iframe` en pantalla completa, y el foco va al `h2`) y ATQ-1G2B-04 (saltar a otra clase en pantalla completa), en verde |
| Las 9 pruebas que leen código fuera de las 36 (observación del tester) | No es un defecto de 01g2b: pasaron. Es una pregunta sobre la regla de "Suites por ronda" del frontend. Fila nueva de §3, para el humano |
| R-37 y R-38 (el desplazamiento al llegar en Safari y al recargar) | Riesgos aceptados en el plan. Van a la comprobación humana, puntos 5 y 6, y, si quedan sin verificar, a DEPLOY (fila nueva) |
| O-01 (salir de dos pantallas completas apiladas a la vez) | Sin cambio: ese estado no se alcanza en la página |

### 5. Para el cierre: textos listos para copiar
Cada ancla la comprobé contra el `docs/ESTADO.md` de hoy y aparece una sola vez. Un texto por cita.

#### (a) `docs/ESTADO.md`
**Línea «Última actualización»** (dos reemplazos):
- El ancla «(5127 líneas, SHA-256 `90648bc4…`, con las Enmiendas 1 a 9 y las enmiendas de arranque de 01d, de 01g2, de 01e, de 01e2 y de 01g2b)» pasa a:
> (5196 líneas, SHA-256 `805c99b4…`, con las Enmiendas 1 a 9 y las enmiendas de arranque de 01d, de 01g2, de 01e, de 01e2 y de 01g2b)
- El ancla «01e2 (los recursos de aprendizaje compartidos con las clases vinculadas) cerrada el 2026-12-01 con la revisión final del manager, APROBADO; sigue 01g2b**» pasa a:
> 01e2 cerrada, commit `fa4ea20`; 01g2b (las correcciones de la comprobación humana de 01g2) cerrada el 2026-12-01 con la revisión final del manager, APROBADO; siguen su comprobación humana y la enmienda de arranque de 01i**

**Sección 2, párrafo de ENVIVO** (un reemplazo):
- El ancla «**Orden vigente:** 01e2 → 01g2b → 01i → 01d2 → Enmienda 10 (clases recurrentes) → adaptador del MP4 → cierre y PR final. **Sigue:** con el commit de 01e2, la implementación de 01g2b.» pasa a:
> 01e2 tiene commit: `fa4ea20` (24 archivos). **01g2b cerrada el 2026-12-01 con la revisión final del manager, APROBADO** (solo frontend, 11 archivos, sin C-n): en Recursos › «Grabaciones», la nota y «Abrir en otra pestaña» van antes del reproductor del proveedor, que por debajo de 640 px mide 420 px de alto sin pasar del alto de la ventana (DH-44 a); «Ver en pantalla completa», solo donde el navegador la ofrece, pone el reproductor en la pantalla completa del navegador y, al salir, devuelve el foco perdido a su botón (DH-45 a, GR-19 y GR-20); y «Ir a Recursos» de «Clases en vivo» lleva a «Grabaciones» con el foco en su título, también con «atrás» y al recargar (DH-46 a). Recorrido: sin ronda 0; una PARADA del programador (ATQ-CH4-33, una regla de CHORE-04 que rechazaba la marca booleana del gancho de pantalla completa; corrección del plan §E-01g2b.P, sin C-n y sin decisión del humano: la marca guarda el propio `iframe`) y r1 RESISTE, sin hallazgos. Suite completa del manager: frontend 419 archivos y 9844 casos, `lint` y `build` en verde; el backend no cambió; 351 `*.ataque`. Con autorización del humano: `docs/DESIGN.md` §7.35 y `CLAUDE.md`. **La comprobación humana de 01g2b (7 puntos) queda pendiente del humano** (`revision.md`, "Revisión final — ENVIVO-01g2b", 5 (c)). **Orden vigente:** 01g2b → 01i → 01d2 → Enmienda 10 (clases recurrentes) → adaptador del MP4 → cierre y PR final. **Sigue:** con el commit de 01g2b, la comprobación humana de 01g2b y la enmienda de arranque de 01i.

**§3, destinos que cambian** (solo la celda de "Destino"):
- Fila «| ENVIVO-01g2, comprobación humana (2026-12-01):»:
> **Hecho en 01g2b (2026-12-01), commit de 01g2b:** A1, B1 y C1 construidas como se decidieron; su comprobación en navegador es la fila «ENVIVO-01g2b: su comprobación humana»

**§3, filas nuevas** (al final de la tabla, una por línea):
> | ENVIVO-01g2b: su comprobación humana (7 puntos, `revision.md`, "Revisión final — ENVIVO-01g2b", 5 (c)), después del commit. Sin iPhone, el punto 4 en iPhone y el 5 en Safari de iPhone quedan no verificados | El humano | `plan.md`, §E-01g2b.8 |
> | ENVIVO-01g2b (R-37 y R-38): al llegar a «Grabaciones» mientras cargan los bloques de arriba, Safari puede no mantener el título a la vista (anclaje de desplazamiento), y al recargar el navegador puede restaurar después su propio desplazamiento; el foco sigue en «Grabaciones» y el código no vuelve a desplazar la página | La comprobación humana de 01g2b; si queda sin verificar, DEPLOY (piloto) | `plan.md`, §E-01g2b.8 |
> | ENVIVO-01g2b (R-39): en pantalla completa, el diseño interno del reproductor es del proveedor; en un ancho que le parezca angosto puede seguir con su sección lateral | DEPLOY (piloto) | `plan.md`, §E-01g2b.8 |
> | Inventarios del plan (lección de la PARADA de ENVIVO-01g2b): el inventario (1) de las pruebas que leen el código se hace por cada `it` y por regla, contra cada construcción nueva (refs con sus asignaciones y guardas, efectos, escuchas, memoria de módulo, `enEspera`, textos y valores arbitrarios), no por archivo, y se repite en cada corrección que agrega código | Cada enmienda de arranque (el arquitecto); si vuelve a fallar, una regla en `AGENTS.md` que decide el humano | `plan.md`, §E-01g2b.P |
> | Suites por ronda en el frontend (observación del tester de ENVIVO-01g2b): la selección suma las 36 pruebas que leen todo `src/` con `import.meta.glob("/src/**…")`, pero quedan fuera otras 9 que leen código con `?raw`, `import.meta.glob` de otras rutas o `readFileSync` (`app/fondo-r1.ataque`, `components/ui/badge-03b-r1.ataque`, `features/admin/cuentas-r1.ataque` y `maestros-03b-r1.ataque`, `features/tareas/como-se-entrega-01a`, `participar-01d` y `tareas-01d-r3.ataque`, `styles/tokens-r1.ataque` y `tokens.test`). En 01g2b las sumó el tester y pasaron. Decidir si la regla de `AGENTS.md` ("Suites por ronda") amplía su patrón a esas formas, como la del backend | El humano (regla de `AGENTS.md`) | `reporte-tester.md`, "ENVIVO-01g2b · Ronda 1" |

**§4, decisiones** (sub-viñeta nueva, después de la que empieza con «  - **Enmienda de arranque de 01e2, 01e2 y la comprobación de 01g2 (2026-12-01), por escrito:**»):
>   - **01g2b (2026-12-01):** la enmienda, DH-44 a DH-47 con GR-19 y GR-20, y los textos de `docs/DESIGN.md` §7.35 y `CLAUDE.md` ya están en la sub-viñeta de arriba. La corrección del plan por la PARADA del programador (§E-01g2b.P: la marca del gancho de pantalla completa guarda el propio `iframe`, sin C-n) no pidió decisión del humano: es interna, no sale de "Se toca" ni cambia nada de lo aprobado; la aprobó el manager y el orquestador se la informó al humano.

No hace falta mover ni repetir nada de la sub-viñeta de 01e2: ya registra la enmienda de 01g2b, DH-44 a DH-47, GR-19, GR-20 y la autorización de los dos documentos.

**§6, medición** (bloque nuevo, antes de la línea que empieza con «**Medición en ENVIVO-01e2** (»):
> **Medición en ENVIVO-01g2b** (datos del manager en `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Revisión final — ENVIVO-01g2b (2026-12-01)"). `programador` en `opus`, esfuerzo `medium` (el agente de frontend de 01g2).
>
> | Concepto | Valor |
> |---|---|
> | Rondas del tester | r1 **RESISTE**, sin hallazgos (sin ronda 0: no hubo C-n). Una ronda de ataque |
> | Rondas extra por hermanos o estados vecinos | **0** |
> | Resúmenes devueltos | 0 de 1 |
> | PARADAS | **1, del programador:** ATQ-CH4-33 (CHORE-04) rechazaba la marca booleana del gancho de pantalla completa (`if (!entroRef.current) return`), que entró con M-01 de la enmienda; el inventario (1) no la vio. La corrección del plan (§E-01g2b.P) se aprobó a la primera, sin C-n |
> | Correcciones del plan | La propuesta del arquitecto (verificada con N-01 a N-05); la enmienda de arranque, **1 vuelta** (M-01: con dos grabaciones abiertas, todos los reproductores enfocaban su botón al salir de la pantalla completa); §E-01g2b.P. El plan pasó de 4405 a 4802 y 4858 líneas, y a 5196 con §E-01g2b.P (con §E-01e2 en medio) |
> | Decisiones llevadas al humano | DH-44 a DH-47 con GR-19 y GR-20 (todas las recomendadas), la enmienda y los textos de `DESIGN.md` y `CLAUDE.md`. La PARADA no pidió decisión |
> | Reglas nuevas | ninguna. Dos filas de §3: el método del inventario (1), por cada `it` y en cada corrección, y la propuesta de ampliar el patrón de "Suites por ronda" del frontend |
> | Interrupciones | ninguna |
> | Desviaciones de proceso | **Mías (1):** en la verificación de la corrección de la enmienda aprobé la marca de M-01 sin contrastarla con las reglas estáticas de refs; ese fue el origen de la PARADA. **Del arquitecto:** el inventario (1) por archivo, no por regla (corregido en §E-01g2b.P). **Del programador y del tester:** ninguna; el tester corrigió una prueba suya antes de entregarla (el `blur` de `window` al enfocar el `iframe`) |
> | Incidentes | ninguno |

#### (b) Otros documentos
**Ninguno.** `docs/DESIGN.md` §7.35 y `CLAUDE.md` ya quedaron (punto 3). `ARCHITECTURE-ESSENTIALS.md`, `ARCHITECTURE.md` y `PRD.md` no hablan de este nivel de la pantalla (§E-01g2b.5), y `AGENTS.md` solo cambiaría si el humano decide la fila de "Suites por ronda" de arriba.

#### (c) La comprobación humana de 01g2b
Son 7 puntos y máximo 10 minutos. La hace el humano en su navegador, después del commit; ningún agente abre un navegador. La grabación del 26 de noviembre («Prueba en vivo ahora», 1:12) ya está en `campus_dev`, en Recursos de su clase de prueba, así que no hace falta grabar otra.

**Antes, y fuera de los 10 minutos:** el humano levanta, en una sola copia de trabajo:
- los servicios de `infra/` (`docker compose up -d`, desde `infra/`);
- la API (`npm run dev` en `backend/`);
- el frontend (`npm run dev` en `frontend/`, en `http://127.0.0.1:5173`).

El worker no hace falta: la grabación ya está registrada. Entra con la cuenta de maestro de prueba.

**Los 7 puntos:**
1. **A unos 360 px** (el modo de dispositivo del navegador o el celular), en Recursos › «Grabaciones», «Ver grabación»:
   - la nota «Si el reproductor no carga, ábrelo en otra pestaña.» y «Abrir en otra pestaña» se ven **arriba** del reproductor;
   - el reproductor mide unos 420 px de alto, con la sección lateral del proveedor entera;
   - al tocar su flecha, la presentación se ve.
2. **A 1280 px:** el reproductor sigue en 16:9, con la nota, el enlace y «Ver en pantalla completa» encima.
3. **En Chrome o Edge, «Ver en pantalla completa»:**
   - la grabación ocupa toda la pantalla;
   - Esc sale;
   - con Tab, el foco sigue en el botón, no al principio de la página.
4. **Android o iPad, si tienes uno a mano (opcional):** el botón aparece y funciona. **iPhone (opcional):** el botón no aparece y queda el enlace. Sin el aparato, se anota «no verificado».
5. **En «Clases en vivo» de la clase, «Ir a Recursos»:**
   - llegas con «Grabaciones» a la vista, aunque los recursos de arriba terminen de cargar después;
   - Tab avanza de «Grabaciones» a «Ver grabación» de la fila.
6. **En esa página, recarga (F5)** y llegas otra vez a «Grabaciones». **Después ve a «Avisos» y vuelve con «atrás»:** otra vez a «Grabaciones».
7. **Pulsa «Recursos» en la barra de la clase:** la página va al principio de Recursos, no a «Grabaciones».

**Si un punto falla:**
- **1 o 2** (el alto o el orden): se anota con el ancho y una captura. Lo propone el arquitecto como ajuste visual del carril trivial (`AGENTS.md`, "Trabajo visual"), sin tocar pruebas `*.ataque`.
- **3:**
  - si el botón no hace nada o sale el aviso «No pudimos mostrar la grabación en pantalla completa. Ábrela en otra pestaña.», se anota el navegador y su versión. El enlace sigue dando la grabación, así que no bloquea;
  - si el foco no vuelve al botón, se anota y va al arquitecto.
- **5 y 6:**
  - si el foco está en «Grabaciones» pero la página quedó más arriba, es R-37 o R-38: se anota con el navegador, y la fila de §3 la lleva a DEPLOY;
  - si el foco no va a «Grabaciones», va al arquitecto.
- **7:** si lleva a «Grabaciones», es un defecto (el estado no debería ir en ese enlace) y va al arquitecto antes del PR.

**Lo demás queda «no verificado por decisión del humano, cubierto por pruebas automáticas»:**
- el orden del DOM y del foco;
- la guarda del botón y el aviso de rechazo;
- el foco al salir con dos grabaciones abiertas;
- cada camino del estado de la navegación;
- la clase archivada;
- la rama `video`.

#### (d) Mensaje de commit propuesto
Van las 11 de "Se toca" (los 7 de producción, las dos pruebas nuevas, `docs/DESIGN.md` y `CLAUDE.md`), la `*.ataque` del tester y los archivos del encargo en `docs/trabajo/ENVIVO-01-clases-en-vivo/`, más `docs/ESTADO.md`. `docs/trabajo/DEPLOY-investigacion-vps.md` sigue fuera.
```
feat(envivo): ENVIVO-01g2b, correcciones de la comprobación humana de «Grabaciones»

En Recursos › «Grabaciones», la nota y «Abrir en otra pestaña» van antes del reproductor del
proveedor, que por debajo de 640 px mide 420 px de alto sin pasar del alto de la ventana (DH-44 a).
«Ver en pantalla completa» pone el iframe en la pantalla completa del navegador, solo donde la
ofrece; la petición va en el mismo turno del clic, un rechazo da un aviso (GR-20) y, al salir, solo
el reproductor que entró devuelve el foco perdido a su botón (DH-45 a, M-01, §E-01g2b.P). «Ir a
Recursos» de «Clases en vivo» lleva a «Grabaciones» con el foco en su título, también con «atrás» y
al recargar, sin limpiar el estado (DH-46 a). Solo frontend. DESIGN.md §7.35 y CLAUDE.md.
Tester: r1 RESISTE.
```

#### (e) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01g2b, cerrada (manager: APROBADO).**
> 1. Las tres observaciones de tu comprobación de «Grabaciones» quedaron construidas como las decidiste.
> 2. En el celular, el reproductor del proveedor ahora es más alto (unos 420 px) y el enlace «Abrir en otra pestaña» va arriba.
> 3. Hay un botón nuestro, «Ver en pantalla completa», que usa la pantalla completa del navegador, en computadora, Android y iPad; en iPhone no aparece y queda el enlace.
> 4. «Ir a Recursos» de «Clases en vivo» te deja en «Grabaciones», también si recargas o vuelves con «atrás».
> 5. El programador se detuvo una vez por una regla de pruebas de otro encargo. Se resolvió sin cambiar nada de lo que aprobaste, y el tester no encontró nada.
> 6. Pruebas de la pantalla completas y en verde: 419 archivos y 9844 casos. El servidor no cambió.
> 7. Queda tu comprobación en navegador: 7 puntos y 10 minutos, con la grabación del 26 de noviembre, que ya está en tu base (punto 5 (c)).
> 8. Anoté para que decidas cuando quieras si la regla de pruebas de la pantalla debe sumar 9 pruebas que hoy solo sumó el tester por su cuenta.
> 9. Sigue la enmienda de arranque de 01i: la pantalla de vínculos y las grabaciones del administrador.

### Lo que no pude verificar
- **Todo lo que exige un navegador real:** el alto a 360 px, la pantalla completa real, iPad e iPhone, y el desplazamiento al llegar y al recargar (R-37 y R-38). Va a la comprobación humana (5 (c)).
- **Las tres pruebas del backend que recorren `frontend/src`:** no las corrí, porque no hay Docker y el backend no cambió. Comprobé a mano sus patrones contra los 10 archivos nuevos o cambiados, y no aparecen.
- **`origin/main`:** no hice `git fetch`.

## Revisión de la enmienda de arranque de 01g2c — ENVIVO-01 (2026-12-01)
Veredicto: **CAMBIOS REQUERIDOS (M-01 y M-02).**
- El diagnóstico es correcto.
- El remedio va en la dirección buena: sostener el destino y soltarlo cuando la persona actúa.
- Pero tiene dos huecos que harían fallar otra vez los puntos 5 y 6:
  - **M-01:** el fin «por la carga» puede llegar antes de que la página termine de crecer;
  - **M-02:** en desarrollo, que es donde el humano comprueba, `StrictMode` apaga el sostén.
- Lo demás está bien, con detalles al final.
- No corrí suites ni Vitest. Sí corrí el comando de la selección sin Vitest.

**El plan:** 5525 líneas, SHA-256 `84ff743759f22d07d28a63fd0f72936db104c01151c8f5c06067f1b700b64bf1`, igual al de `aprobacion.md`.
- Frente a la copia previa (`805c99b4…0307`, 5196 líneas) hay **332 inserciones y 3 eliminaciones en 4 hunks**:
  - la línea de Estado;
  - §E-01g2c (líneas 14 a 342);
  - la nota de §E-01g2b.3 («Mientras carga lo de arriba»);
  - la nota de R-37 y R-38.
- Nada más cambia.

**El árbol:** HEAD es `01516fd`. Solo cambian `plan.md` y `aprobacion.md`; `DEPLOY-investigacion-vps.md` sigue fuera.

### 1. El diagnóstico, contra el código de `01516fd`
- **No hay restauración propia.** `rg "ScrollRestoration|scrollRestoration|scrollTo\(|scrollBy\(|scroll-behavior" frontend/src` no da nada.
- **La ventana es la que desplaza en todos los anchos.**
  - `ContenedorRol` (`contenedor-rol.tsx:35`) es `min-h-svh p-4 pb-24`, sin `overflow`.
  - Entre el `h2` y el documento no hay ningún contenedor con desplazamiento: `ClaseLayout` es `flex flex-col gap-5` y pinta el `Outlet` directo, y `RecursosDeLaClase` y la `section` del bloque tampoco lo tienen.
  - El único `overflow-x-auto` de la clase es el panel de las secciones, que no es ancestro del `h2`. El fondo con orbes es `fixed` y está fuera del flujo.
- **La barra superior no es fija ni pegajosa:** es un `header` en el flujo (`barra-superior.tsx:24`). Con el título arriba, nada lo tapa, así que `scroll-mt-5` basta.
- **Por debajo de 768 px, la barra de navegación es fija abajo** (`fixed inset-x-4 bottom-4 h-16`): su borde de arriba queda a 80 px del borde inferior.
  - Las cifras del asesor a 360 px cuadran con una ventana de 740 de alto: la barra en el 660 y el `h2` en el 633, pegado a ella.
  - Desde 768 px, la barra es `md:sticky` en la columna izquierda y no tapa el contenido.
- **El mecanismo explica los cuatro síntomas:** un solo `focus()` temprano con desplazamiento mínimo; listas que crecen después por encima del destino; y, en «atrás», la restauración del navegador recortada sobre una página corta.
  - La corrección sobre R-37 es razonable: el anclaje fija un nodo cerca del borde de arriba, no el elemento enfocado.
- **Un dato del código que el diagnóstico no usa y que importa para el remedio:** la carga de Recursos es **en cascada**.
  - `BloqueDeRecursos` pide los temas (`useTemasDeLaSeccion`).
  - Solo cuando llegan, pinta un `SeccionDeRecursos` por tema (`recursos-view.tsx:130-150`).
  - Cada uno pide **después** su lista (`useRecursos`, `seccion-de-recursos.tsx:51`).
  - Los recursos pintan además las vistas previas de sus imágenes (`AdjuntosDePublicacion`, `<img … className="max-h-80 …">`, sin alto reservado). Esas cargan cuando la consulta ya terminó.

### Problemas que bloquean
#### M-01 — El fin «por la carga» puede terminar la llegada antes de que la página deje de crecer
**Dónde:** §E-01g2c.2, «Cuándo termina la llegada», 3, y VIVO-1G2C-04.

**Por qué importa:** es justo el fallo de los puntos 5 y 6. Si la llegada termina antes de que crezca lo de arriba, el `h2` vuelve a quedar fuera, y DH-46 no se cumple.

Hay tres huecos:
1. **La cascada temas → recursos deja la cuenta en 0 entre las dos etapas.**
   - Cuando los temas terminan, la consulta pasa a «sin pedir» al instante.
   - Pero sus observadores se enteran en un `setTimeout(0)`, el planificador de `notifyManager` de TanStack Query 5.103.2.
   - Después React pinta las secciones, y cada `useRecursos` se suscribe, y empieza a pedir, en un efecto pasivo, que en una actualización que no viene de un evento corre después de pintar.
   - En ese hueco, «0 y se mantiene así un cuadro» puede cumplirse. La llegada termina con los temas, y los recursos, que son casi todo el crecimiento (las listas de 5 en 5), llegan después sin nadie que sostenga el título.
   - El plan no lo prevé, y VIVO-1G2C-04 («al soltar las consultas») no lo vería si suelta todo junto.
2. **Hay crecimiento sin consulta:**
   - las imágenes de los adjuntos (`max-h-80`, sin alto reservado) cargan después de que la lista de recursos terminó;
   - las fuentes pueden cambiar alturas (el plan mismo cita `hooks.ts:2319`, que espera `document.fonts.ready`).
   - Después del «último `llevarArriba()`», ya nada las sigue.
3. **Cómo lee el efecto la cuenta no está definido.**
   - `useIsFetching` es un valor del render.
   - El estado de la llegada vive «en variables locales del efecto», y ese efecto no puede volver a correr con cada cambio de la cuenta sin limpiarse, y la limpieza termina la llegada.
   - El programador tendría que adivinar: una ref con la cuenta, que es justo lo que el plan quiere evitar por ATQ-CH4-33, o suscribirse a la caché dentro del efecto.

**Qué se espera:**
- Un fin que no llegue antes de que la página deje de crecer por lo que carga encima del `h2`: las dos etapas de la cascada y lo que crece sin consulta. O ningún fin por la carga, con su justificación: con la persona quieta, volver a llevar el título arriba en cada cambio de altura no le quita nada, porque ya está ahí. Lo decide el arquitecto.
- Que el plan diga exactamente cómo se lee la señal dentro del efecto (por ejemplo, `queryClient.isFetching({ predicate })` a partir de una suscripción a la caché de consultas), sin refs con guardas negadas.
- Casos requeridos, con su mutación:
  - los temas se sueltan primero, pasan cuadros y tareas, y después se sueltan los recursos: el `scrollIntoView` llega después de los recursos;
  - una imagen de un adjunto que crece después de que terminó su consulta (un disparo del `ResizeObserver` falso después del fin de las consultas): si hay fin por la carga, que no se haya dado antes; si no lo hay, que sí desplace.
- Si se conserva el fin por la carga, el texto de `DESIGN.md` y la matriz lo dicen así.

#### M-02 — En desarrollo, `StrictMode` apaga el sostén
**Dónde:** §E-01g2c.2, «Al empezar» y «Dónde vive el estado»; VIVO-1G2C-08.

**Por qué importa:**
- `main.tsx` envuelve la app en `<StrictMode>`.
- En desarrollo, que es como el humano hace la comprobación (`npm run dev`), React monta el efecto, lo limpia y lo vuelve a montar.
- **Lo que pasa con el plan:**
  - la primera pasada marca la `location` en el `WeakSet`, enfoca y arranca el sostén;
  - la limpieza termina la llegada (quita las escuchas y desconecta el observador);
  - la segunda pasada ve la `location` ya atendida y sale.
- **Resultado:** en desarrollo nada sostiene el título, y los puntos 1 a 5 de la comprobación fallarían igual que hoy, aunque en producción funcionara.
- VIVO-1G2C-08 lo fija al revés: solo pide un `focus` y que «la limpieza de la primera pasada desconecta su observador».

**Qué se espera:**
- La segunda pasada retoma el sostén sin volver a enfocar: un solo anuncio.
- Un remontaje real sin navegar, después de que la persona actuó o de que la llegada terminó, no lo retoma (DH-46: «un remontaje sin navegar no roba el foco», y tampoco debe robar el desplazamiento).
- Por ejemplo, la memoria por `location` distingue «enfocada» de «terminada». Lo decide el arquitecto.
- VIVO-1G2C-08 afirma, bajo `StrictMode`, que después de la segunda pasada un disparo del `ResizeObserver` falso **sí** desplaza, con un solo `focus`, con su mutación.
- Lo mismo para el remontaje con `resetQueries` del detalle de la clase antes de que la persona actúe (VIVO-1G2B-08 (c) es el camino), diciendo qué hace.

### Problemas que no bloquean
- **N-01, «arriba» y DH-46.**
  - Dejar el título arriba, a 20 px, es fiel a lo aprobado («con la página desplazada hasta ella») y a lo que pidió el humano («llevarlo a la vista»): es lo que hace un ancla. En el teléfono, además, resuelve la fila tapada.
  - No hace falta una decisión.
  - El resumen al humano debe decir lo que va a ver: el título arriba, con el encabezado de la clase fuera de la ventana.
- **N-02, «atrás» y R-43: R-43 puede quedarse como riesgo.**
  - En Chromium, la restauración de una navegación dentro del mismo documento ocurre al cambiar de entrada (el `popstate`), antes de que React pinte la ruta. La llegada desplaza después, así que gana de forma determinista en el caso medido.
  - Lo que queda a la suerte es un navegador que restaure más tarde. Lo miran los puntos 3 y 4.
  - `history.scrollRestoration = "manual"` no hace falta ahora. Si un punto falla, se lleva al humano con su enmienda, como dice el plan.
- **N-03, DH-48 (a) debe decir qué no cambia, y su efecto con dos filas.**
  - Lo que vio el asesor (ni promesa ni eventos) queda igual con (a). El texto lo dice en una viñeta, pero el título de la decisión lo presenta como el problema que se resuelve. Una oración: «(a) no cambia lo que pasó en el navegador del asesor».
  - Además, `fullscreenerror` y `fullscreenchange` son del documento: el evento que provoca una fila suelta también la guarda de otra con su petición pendiente.
    - Esa otra puede volver a pedir con la primera viva, y, si las dos se rechazan, salen dos avisos GR-20 de la misma fila.
    - VIVO-1G2C-10 lo da por bueno («suelta la guarda de cada fila»). Que el plan lo diga como conducta aceptada (es un estado raro) o lo acote.
  - DH-49 (a) es honesta y autocontenida.
- **N-04, los fines por la persona, en detalle:**
  - `pointerdown` no llega a la página al arrastrar la barra de desplazamiento en todos los navegadores. Si no llega, la llegada solo volvería a desplazar con un cambio de altura. La comprobación puede sumar «arrastrar la barra» al punto 6, o el plan lo deja como riesgo.
  - Las escuchas van con `{ capture: true, passive: true }` (`wheel` y `touchstart` pasivas), y se quitan con el mismo `capture`.
  - `keydown` con Tab termina la llegada y lleva el foco a «Ver grabación», que está justo debajo: el punto 7 se cumple.
  - El `keydown` de Enter con que se pulsó «Ir a Recursos» ocurre antes de que existan las escuchas.
- **N-05, el `ResizeObserver` real dispara una vez al observar.** Será una llamada más de las que cuentan las pruebas con el doble. El plan puede decirlo, para que nadie lo tome por un fallo en el navegador.
  - **No hay bucle:** `scrollIntoView` no cambia el tamaño de `body`.
- **N-06, las cifras de la selección.** Corrí el comando literal sin Vitest: «36; 66; 9; unión: 107». El plan dice 65 hoy, porque no contó la `*.ataque` de 01g2b, y estima unas 106 con las nuevas. Con las dos nuevas serán unas 68 y 109. Vale la del comando.
  - De las 18 lectoras fuera de las 36, las 9 sumadas y las 9 descartadas están bien elegidas. Revisé lo que leen las descartadas: otros módulos, `shared/`, el backend o `tokens.css`.

### Lo demás, correcto contra el código
- **Lista cerrada vacía y sin C-n:**
  - las pruebas que producen una llegada (`caminos-01g2`, `caminos-01g2b`, `grabaciones-01g2b-r1.ataque` y `reproductor-01g2b`) ya simulan `Element.prototype.scrollIntoView` en un `beforeAll`;
  - ninguna prueba fija la clase del `h2`, su `tabIndex`, la cuenta de `scrollIntoView` ni `pidiendoRef`;
  - `allowfullscreen` solo lo fija `reproductor-01g2.test.tsx:347`, que con DH-49 (a) no cambia;
  - la llamada de `caminos-01g2b.test.tsx:514` compila con el `claseId` opcional.
- **Inventario (1):** las reglas que alcanza lo nuevo son las de la tabla, y ninguna se dispara:
  - ATQ-CH4-33, porque `pidiendoRef.current = false` queda excluida;
  - `REF_TOMADA` solo acepta guardas;
  - V-04, V-06, V-15 y V-16;
  - `ver-mas-01e-r3:314`, porque `scroll-mt-5` es de la escala, sin corchetes.
- **"Se toca" (8), módulos y tokens:** `scroll-mt-5` es de la escala de espaciado. Es sin animación, así que cumple `prefers-reduced-motion`. Las constantes van en `data.ts` y el predicado puro en `lib.ts`.
- **El texto de `DESIGN.md`** describe la conducta. Se ajusta si M-01 cambia el fin.
- **La comprobación humana:** repite los caminos y las medidas del asesor (1024×768, 1280×800, F5, «atrás», 360 px, la rueda y Tab). Con M-02 resuelto, tiene sentido en desarrollo.

### Para el humano
**Nada todavía.** Con M-01 y M-02 corregidos, se le llevan DH-48 y DH-49, la autorización del texto de `DESIGN.md` y la nota de N-01 (el título queda arriba).

## Verificación de la corrección — enmienda de arranque de 01g2c (2026-12-01)
Veredicto: **APROBADO PARA EL HUMANO.**
- M-01 y M-02 están cerrados. N-01 a N-06 están atendidos.
- Quedan dos precisiones de texto que no bloquean (P-01 y P-02).
- No corrí suites ni Vitest.

**El plan:** 5611 líneas, SHA-256 `215bfc45df2318e16b01bbc9a9581ebefc2c5e814edc6dffafa78953c7bd2d9d`.
- Frente a la copia previa (`84ff7437…64bf1`, 5525 líneas) hay **165 inserciones y 79 eliminaciones**.
- Todos los hunks están en la línea 2 (Estado) o entre las líneas 38 y 428, dentro de §E-01g2c.
- Desde §E-01g2b hasta el final, el texto es idéntico: las líneas 343 a 5525 de la copia y 429 a 5611 del plan dan el mismo SHA-256, `075f73cc…6218`.

**El árbol:** HEAD es `01516fd`. Solo cambian `plan.md`, `aprobacion.md` y `revision.md`.

### 1. El sostén sin fin por la carga (M-01)
**Lo que cierra:** ya no hay una señal de «terminó» que pueda llegar entre los temas y los recursos, ni antes de las imágenes o las fuentes.
- El `ResizeObserver` sobre `document.body` ve por igual la cascada, las imágenes (`max-h-80` sin alto reservado) y las fuentes.
- Ya no hace falta leer la caché, y `lib.ts` sale.
- VIVO-1G2C-02 (los temas primero, la cuenta en 0, y después los recursos) y VIVO-1G2C-03 (crecer sin consulta) lo fijan con su mutación, y la del 02 es justo el fin de la versión anterior.

**¿Molesta a quien solo lee?** Contra el código, poco.
- El sostén solo actúa cuando cambia la altura del cuerpo. Llama siempre a `scrollIntoView`, sin comparar la posición. Pero si la persona no se movió, el título ya está arriba, y la vista no cambia.
- Después de la carga inicial, la altura casi no cambia sola:
  - `app/providers.tsx` tiene `refetchOnWindowFocus: false` y `staleTime: 30_000`, así que volver a la pestaña no recarga;
  - «Ver más», abrir una grabación, la campana o un formulario son clics, y terminan la llegada;
  - los avisos de `sonner` son fijos y no cambian la altura;
  - la barra lateral tiene altura fija (`md:h-[calc(100svh-3rem)]`), y la de abajo es fija.
- Un cambio que no altere la altura total (algo crece arriba y algo encoge abajo en el mismo cuadro) no dispararía el observador. No encontré un caso real: lo que crece arriba alarga la página.

**Sin bucle:** `scrollIntoView` no cambia el tamaño de `body`. En el teléfono, la barra del navegador no lo cambia tampoco: `ContenedorRol` usa `min-h-svh`, que no se mueve con ella.

**Sin `ResizeObserver`:** solo el desplazamiento del efecto y el del cuadro siguiente, con resguardo (VIVO-1G2C-08).

**R-44 y R-45 son riesgos aceptables y no piden decisión**, porque después de la carga inicial casi nada cambia la altura. Pero su texto se queda corto (P-01).

### 2. El `WeakMap` y `StrictMode` (M-02)
- **Las dos memorias se separan:** `enfocada` vive en el `WeakMap` del módulo, por objeto `location`, y la limpieza no marca `terminada`.
  - La segunda pasada de `StrictMode` retoma el sostén sin volver a enfocar. VIVO-1G2C-07 lo fija con su mutación (un solo `WeakSet` de «atendida»).
  - En desarrollo, la comprobación humana vale.
- **Las pruebas de 01g2b siguen pasando como están:**
  - **VIVO-1G2B-10 (b):** el segundo montaje encuentra la llegada `enfocada` y no enfoca.
  - **VIVO-1G2B-10 (c):** un solo `focus` bajo `StrictMode`.
  - **VIVO-1G2B-08 (c):** antes del remontaje, la prueba enfoca «Ver grabación». El `focusout` del `h2` hacia un elemento conectado marca `terminada`, y el remontaje con `resetQueries` no retoma nada: el foco no vuelve al `h2`.
  - **ATQ-1G2B-10 y 11:** cada `POP` es otro objeto `location`, así que es otra llegada.
  - **ATQ-1G2B-01:** nadie quita el foco del `h2`.
- **Por grep:**
  - ninguna prueba nombra `llegadasAtendidas`, `WeakSet` ni `WeakMap` de la llegada; el único `WeakMap` es un comentario de `recargas-ch6b-r2`;
  - ninguna prueba de llegada dispara `keydown`, `pointerdown`, `wheel` ni `touchstart`, ni usa `userEvent`, así que nada termina la llegada sin querer;
  - la lista cerrada vacía es correcta.
  - La mutación M5 de 01g2b (una ref del componente en lugar de la memoria del módulo) seguiría cayendo en VIVO-1G2B-08 (c) y 10 (b).
- **DH-46 se cumple:**
  - «atrás» y F5 son llegadas nuevas, con un `focus`;
  - un remontaje sin navegar no vuelve a enfocar;
  - un remontaje antes de que la persona actúe solo sigue sosteniendo el título;
  - un remontaje después no hace nada.
- **El `focusout` que no cuenta** (el `h2` sale del documento) y el que se resuelve en el cuadro siguiente cuando `relatedTarget` es `null`: al cambiar de pestaña, `document.activeElement` sigue siendo el `h2`, así que no se termina.

### 3. N-03: los eventos de «su» `iframe`
- Según la especificación, `fullscreenerror` se dispara **en el elemento** que pidió la pantalla completa, si sigue conectado, y burbujea al documento. `fullscreenchange` se dispara en el elemento que entra o sale.
- La condición del plan (`target === iframe` para el error; `(document.fullscreenElement ?? null) === iframe` para la entrada) identifica la fila en los cuatro órdenes con dos filas pendientes:
  - **A entra:** se suelta solo A;
  - **B falla:** se suelta solo B;
  - **B entra con A pendiente:** A no se suelta;
  - **A falla con B dentro:** se suelta solo A.
- Un `iframe` ya desconectado recibe el error en el documento y no suelta nada, pero su fila ya no existe.
- VIVO-1G2C-10 fija lo esencial con su mutación.
- **DH-48 (a) es honesta:** dice que no cambia lo que pasó en el navegador del asesor. **DH-49 (a)** no cambia.

### 4. Lo demás
- **N-04:** las escuchas van con `capture` y `passive`, y VIVO-1G2C-04 lo afirma con un espía. Que no se escuche `scroll` está justificado: el anclaje y la restauración del navegador también mueven `scrollY`. VIVO-1G2C-05 lo fija.
- **N-05:** el primer aviso del observador se cuenta aparte en las pruebas.
- **N-06:** «36; 66; 9; unión: 107» hoy, la misma cifra que corrí en la revisión.
- **"Se toca" son 7:** la lista conserva el número 2 tachado (`lib.ts`); se leen 7.
- **Inventario (1):** suma el `WeakMap` con su argumento de tipo. No lo alcanza la regla de `ver-mas-01e-r3:314`, y tiene precedente en `features/envivo/hooks.ts:251` y `:326`.
- **La comprobación humana:**
  - en desarrollo, con `StrictMode`;
  - las medidas y caminos del asesor (1024×768, 1280×800, F5, «atrás» y 360 px);
  - el punto 6, con la rueda y con arrastrar la barra;
  - Tab.
  - Son 7 puntos.
- **El texto de `docs/DESIGN.md`:** ya no dice «mientras termina de cargar». Ver P-02.

### Precisiones (no bloquean)
- **P-01, R-44 y R-45 dicen «un salto más» y «de una sola vez», y no es así.**
  - Después de un arrastre de la barra sin otro gesto, o con el cursor virtual de un lector de pantalla, la llegada **sigue viva**.
  - Cada cambio de altura posterior vuelve a llevar el título arriba, hasta que llega un toque, una rueda o una tecla.
  - En la práctica es raro, porque la altura casi solo cambia durante la carga inicial (punto 1). El texto de los riesgos y lo que se le dice al humano deben decirlo así.
- **P-02, el texto de `DESIGN.md` dice «cada vez que cambia la altura de lo que está encima».**
  - El código reacciona a cualquier cambio de altura de la página, también debajo del título.
  - A la vista da lo mismo (el título ya está arriba), pero el texto puede decir «cada vez que cambia la altura de la página», para que describa lo construido.

### Para el humano
**Lo que decide:**
- la aprobación de la enmienda;
- DH-48, con la recomendada (a);
- DH-49, con la recomendada (a);
- la autorización del texto de `docs/DESIGN.md` §7.35, con P-02 si se acepta.

**Lo que va a ver**, en llano:
- Al pulsar «Ir a Recursos», al recargar en esa página o al volver con «atrás», la página salta a «Grabaciones» con el título arriba de la ventana, a 20 px del borde.
- El encabezado de la clase queda fuera de la vista, arriba.
- Si lo de arriba todavía está cargando, la página salta una o dos veces más para dejar el título arriba.
- En el celular, el título queda arriba y la fila de la grabación entera, sin la barra de abajo encima.
- En cuanto toca, desplaza con la rueda o el dedo, pulsa una tecla o mueve el foco, la página ya no se mueve sola.

**Los riesgos que quedan:**
- **R-44:** quien arrastra la barra de desplazamiento sin tocar nada más puede ver que la página vuelve a «Grabaciones» si algo de arriba cambia de alto. En la práctica, solo mientras carga.
- **R-45:** lo mismo con un lector de pantalla en modo de lectura.
- **R-43:** otro navegador podría restaurar la posición de «atrás» más tarde. En Chromium no pasa.
- **R-42:** en un navegador que no responde a la pantalla completa, el botón sigue sin hacer nada, como en el del asesor. Queda «Abrir en otra pestaña».

## Verificación del resumen — ENVIVO-01g2c (2026-12-02)
Veredicto: **APROBADO para la ronda 1 del tester.**
- El cotejo de P-01 y P-02 está bien.
- Cada cifra del resumen coincide con la mía.
- El código hace lo que dicen §E-01g2c y su matriz.
- Los tres puntos a arbitrar no bloquean.

**Corridas:** solo frontend, sin Docker, una cosa a la vez, el 2026-12-02, de las 09:05 a las 09:15. Ningún navegador, ningún `.env*` y ninguna mutación.

### 1. El cotejo de P-01 y P-02 en el plan
- **El plan:** 5611 líneas, `4f21775b…58fa`.
- **Frente a la copia aprobada** (`215bfc45…2d9d`) hay exactamente **5 hunks de una línea**: 270, 341, 344, 383 y 418, todos dentro de §E-01g2c.
  - **P-02, línea 270:** el texto de `DESIGN.md` dice ahora «cada vez que cambia la altura de la página».
  - **P-01, líneas 341 (R-44), 344 (R-45), 383 (lo que ve el humano) y 418 (la respuesta a N-04):** dicen que la llegada sigue viva y que **cada** cambio de altura vuelve a subir el título hasta un toque, la rueda o una tecla.
- **Las líneas 111 y 399 pueden quedarse:**
  - la 111 («Si lo de arriba crece…») describe la causa típica dentro de «Lo que vería la persona»;
  - la 399 («una recarga en segundo plano que cambie la altura de arriba…») es un ejemplo del costo.
  - Ninguna promete un límite que el código no tenga.

### 2. Cifras
| Qué | Resumen | Mía |
|---|---|---|
| `npm run lint` | salida 0, `> tsc -b` | salida 0, `> tsc -b` |
| Selección literal de §E-01g2c.5 | «36; 68; 9; unión: 109»; `Test Files  208 passed (208)` · `Tests  4906 passed (4906)` | «36; 68; 9; unión: 109»; `Test Files  208 passed (208)` · `Tests  4906 passed (4906)` (316.47 s; con el mismo aviso de `tr`) |
| `npm run build` | salida 0, `✓ built in 2.29s` | salida 0, `✓ built in 1.42s` |
| `npx vitest list` de las dos nuevas (`grep -ac`) | 22; 18 en `llegada-01g2c`; 4 en `pantalla-completa-01g2c` | 22; 18; 4 |
| SHA-256 de los 6 archivos | la lista del resumen | iguales, los 6 |

**El árbol**
- **"Se toca":** son 6 de 7 (`hooks.ts`, `data.ts`, `bloque-de-grabaciones.tsx`, `reproductor-de-grabacion.tsx` y las dos pruebas nuevas). `docs/DESIGN.md` sigue en `c359f395…d3b6`, para el cierre.
- **"No se toca" sigue intacto frente a `01516fd`:**
  - `shared/`, `backend/`, `infra/`, `.claude/`, `AGENTS.md` (`0f4948a7…5422`), `CLAUDE.md` y los documentos de `docs/`;
  - y, en el frontend, `features/clases/lib.ts`, `recursos-view.tsx`, `features/envivo/`, `lib/`, `components/`, `app/` y `styles/`.
- **`*.ataque`:** 351 versionadas, sin cambio frente a `01516fd`.

### 3. El código y la matriz
**La llegada** (`hooks.ts`, `useIrAGrabacionesAlLlegar`):
- **El foco:** uno solo, con `focus({ preventScroll: true })`, solo si la llegada no estaba `enfocada`.
- **Nada en el render:** `WeakMap.set`, `focus()`, `scrollIntoView()`, las escuchas y el observador viven dentro del `useEffect`.
- **La limpieza (`limpiar`) no marca la llegada:** quita las cuatro escuchas de `window` con `{ capture: true }` (se pusieron con `capture` y `passive`) y la de `focusout` del `h2`, desconecta el observador y cancela los cuadros o temporizadores pendientes, **sin tocar `terminada`**.
  - Solo `terminar` la marca: los cuatro eventos y el foco que pasa a otro elemento.
  - `terminar` llama a `limpiar`, y la limpieza del efecto la repite después. Es inofensivo: quitar dos veces una escucha o desconectar dos veces no hace nada.
- **Las escuchas no quedan vivas por ningún camino:** el fin, el desmontaje, otra `location` y la limpieza de `StrictMode` pasan todos por `limpiar`.
- **Sin bucle:** el observador mira `document.body`, y `scrollIntoView` no cambia su tamaño. Sin `ResizeObserver`, el observador es `null`, con el resguardo de siempre.
- **`StrictMode`:** la segunda pasada encuentra la llegada `enfocada` y no `terminada`, y retoma el sostén sin enfocar. Un remontaje después de que la persona actuó sale por `terminada`. W1 y W2 lo vigilan.

**La guarda** (`usePantallaCompleta`):
- Se suelta con `fullscreenchange` cuando `(document.fullscreenElement ?? null)` es su `iframe` (junto con la marca de entrada), y con `fullscreenerror` cuyo `target` es su `iframe`. G1, G2 y G3 lo vigilan.
- El aviso GR-20 sigue saliendo solo del `catch` del manejador. Las dos escuchas se quitan al desmontar.
- **¿Un segundo aviso?** En un navegador que sigue la especificación, la promesa se rechaza antes de que el evento salga (los eventos de pantalla completa se despachan en el siguiente cuadro), así que el `catch` avisa y el `finally` suelta antes del evento.
  - Solo un navegador que mandara el evento y rechazara la promesa **después** dejaría pedir otra vez en medio, y podría dar dos avisos. Va como punto de ataque 5.
- **`pidiendoRef` compartida:**
  - el componente la toma con `= true` en su manejador y la comprueba en positivo (`if (pidiendoRef.current || …) return`);
  - el gancho solo le asigna `false`.
  - ATQ-CH4-33 no la alcanza (excluye `= false`), y `REF_TOMADA` de `guardas-de-doble-clic-estatico` solo ve la toma del componente, como en 01g2b.
  - Los dos pasaron en la selección.
  - El parámetro `RefObject<boolean>` es una anotación, no una declaración de tipo.

**La matriz del resumen coincide con el código, fila por fila:**
- el inicio;
- crecer (con la cascada y sin consulta);
- los cuatro fines y el del foco;
- lo que no termina (el `h2` que sale del documento y un `scroll` solo);
- la consulta que falla;
- `StrictMode` y los remontajes;
- «atrás» y F5;
- el desmontaje y la falta de `ResizeObserver`;
- las cinco filas de la guarda.

**Tokens, módulos y `DESIGN.md`:**
- `scroll-mt-5` es de la escala de espaciado, sin corchetes.
- Sin `behavior: "smooth"` ni ninguna animación (§6).
- La constante va en `data.ts`.
- No hay tipos declarados en `hooks.ts`: el `WeakMap<object, { … }>` es un argumento de tipo, con precedente en `features/envivo/hooks.ts`.
- No se importa de otro módulo.

### 4. Arbitrajes
- **F7 (`if (!destino.isConnected) return`), que sobrevive: la redundancia es real, pero el mecanismo declarado no es el exacto.**
  - El programador dice que la cubre la exclusión de `<body>` y que la deja «como defensa para un navegador que entregue un `relatedTarget` desconectado».
  - En realidad es inalcanzable en cualquier navegador: el `relatedTarget` de un `focusout` es el elemento que recibe el foco, y un elemento desconectado no puede recibirlo. `document.activeElement`, que se lee en el camino diferido, nunca es un elemento desconectado: si el enfocado sale del documento, pasa a `<body>`, que ya se excluye.
  - **La línea sobra:**
    - que salga en la próxima corrección que toque `hooks.ts`;
    - si no hay ninguna, queda como está (es inofensiva) y se registra en la revisión final;
    - no bloquea.
  - El mecanismo bueno va en el resumen de esa corrección.
- **El `setTimeout(…, 0)` es una forma legítima de diferir, no una espera por tiempo.**
  - Solo se usa cuando no hay `requestAnimationFrame`, como el «cuadro siguiente» de la comprobación del foco.
  - Se guarda en `cuadros` y `limpiar` lo cancela con `clearTimeout`.
  - Con `requestAnimationFrame`, que es el caso de los navegadores, se usa el cuadro.
- **El aviso de `tr` sí conviene corregirlo para las rondas siguientes.**
  - La herramienta Bash de los agentes junta `'\\'` en una sola barra, y `tr` avisa. La cifra sale bien, porque GNU `tr` toma la barra final como literal.
  - Con `tr '\134' '/'` (la barra invertida en octal) no hay aviso y el resultado es el mismo. Lo probé con rutas con barras reales.
  - Va como nota para el tester y el programador en esta subentrega (pueden usar la forma octal sin cambiar la selección) y para el arquitecto en las próximas enmiendas. No hace falta tocar `plan.md` ahora.

### Puntos de ataque para el tester (ronda 1)
1. **El sostén con la cascada real:** temas, después recursos, después imágenes de adjuntos. Que cada crecimiento devuelva el título arriba, sin un segundo `focus` ni anuncio.
2. **Los fines:**
   - cada evento por separado, y el foco movido por código de otra parte (los ganchos de Recursos con foco perdido) frente al movido por la persona;
   - que después de terminar no quede ninguna escucha ni observador (espías de `addEventListener` y `removeEventListener` con sus opciones, y `disconnect`).
3. **`StrictMode` y remontajes:**
   - el remontaje con `resetQueries` del detalle de la clase **antes** de que la persona actúe retoma el sostén, y el de VIVO-1G2B-08 (c), **después**, no;
   - «atrás» y adelante varias veces, cada uno con su estado.
4. **El `focusout` con `relatedTarget` nulo:** cambiar de pestaña (`activeElement` sigue en el `h2`) no termina; hacer clic en una zona no enfocable termina por el `pointerdown`.
5. **La guarda:**
   - el evento de su `iframe` antes del rechazo de la promesa: ¿dos peticiones vivas y dos GR-20?;
   - el de otra fila;
   - `fullscreenchange` de salida;
   - dos filas en los cuatro órdenes;
   - que ATQ-CH4-33 y `guardas-de-doble-clic-estatico` sigan en verde.
6. **F7:** si el tester encuentra un camino en que `destino.isConnected` decida algo, la redundancia cae y el programador la prueba. Si no, queda como inalcanzable.
7. **Las reglas estáticas que leen el código, con las formas nuevas:** el `WeakMap` del módulo, la constante en `data.ts`, la asignación `= false` desde el gancho y `scroll-mt-5`.

Lo que exige un navegador real (la posición final del título, 360 px, «atrás» frente a la restauración, arrastrar la barra y el lector de pantalla) queda para la comprobación humana de §E-01g2c.6, en desarrollo con `StrictMode`.

## Revisión final — ENVIVO-01g2c (2026-12-02)
Veredicto: **APROBADO.** Nada bloquea el commit de 01g2c. Después sigue la comprobación humana de 5 (c).

**Las corridas:**
- Solo frontend, sin Docker, una cosa a la vez, el 2026-12-02, de las 09:29 a las 09:45.
- Ningún navegador, ningún `.env*` y ninguna mutación.

### 1. Cifras
| Qué | Salida | Última línea |
|---|---|---|
| `frontend/`: `npm run lint` | 0 | `> tsc -b` |
| `frontend/`: `npm run build` | 0 | `✓ built in 1.04s` |
| `frontend/`: `npm run test` (suite completa) | 0 | `Test Files  422 passed (422)` · `Tests  9882 passed (9882)` · `Duration  577.05s` |
| `frontend/`: `npx vitest list` (contado con `grep -a`) | 0 | 422 archivos y 9882 casos |

**Frente al cierre de 01g2b** (419 archivos y 9844 casos): **+3 archivos y +38 casos.** Por `npx vitest list`: `llegada-01g2c.test` 18, `pantalla-completa-01g2c.test` 4 y `llegada-01g2c-r1.ataque` 16; 18 + 4 + 16 = 38.

**El backend no cambió** (`git diff --quiet 01516fd -- backend shared` da 0) y no lo corrí. Repetí el contraste de las tres pruebas suyas que recorren `frontend/src` con los 7 archivos nuevos o cambiados del frontend:
- `envivo-sin-livekit` busca el nombre del servidor retirado;
- `muro-c-r1.ataque` busca `Default_Ignorable_Code_Point`, U+2800, U+1D159, `contarCaracteresVisibles =` y `CARACTER_VISIBLE`;
- `muro-c-r2.ataque` busca `normalizarTextoLargo =` y `\r\n|\r` en los de producción.
- **Ninguno aparece.** Ninguna prueba del backend lee `docs/DESIGN.md`.

### 2. El árbol
- **"Se toca" (7) más la `*.ataque` del tester:**
  - `hooks.ts` (`7264e2c1…64c0`, el mismo después de las cinco mutaciones del tester), `data.ts`, `bloque-de-grabaciones.tsx`, `reproductor-de-grabacion.tsx` y las dos pruebas nuevas, con los SHA-256 del resumen;
  - `docs/DESIGN.md` (`c851315e…025c`);
  - `llegada-01g2c-r1.ataque.test.tsx` (`b8a0c83e…afa5`).
  - Nada más cambia en `frontend/`.
- **"No se toca" sigue intacto frente a `01516fd`:**
  - `shared/`, `backend/`, `infra/`, `.claude/`, `AGENTS.md` (`0f4948a7…5422`) y `CLAUDE.md` (`177844b4…7269`);
  - los demás documentos de `docs/`;
  - y, en el frontend, `features/clases/lib.ts`, `recursos-view.tsx`, `features/envivo/`, `lib/`, `components/`, `app/` y `styles/`.
- **`*.ataque`:** 351 versionadas sin cambio frente a `01516fd`, más la nueva: 352.
- **El plan** sigue en 5611 líneas, `4f21775b…58fa`.
- **`docs/DESIGN.md`, cotejado de forma mecánica:**
  - la inserción literal de `plan.md` §E-01g2c.5 (línea 270, con P-02), aplicada después del ancla «…sigue llevando al principio (ENVIVO-01g2b)» a la versión de `01516fd`, da un archivo **igual byte a byte** al de hoy, con un solo hunk;
  - el texto describe lo construido: el título arriba a 20 px (`scroll-mt-5`), sin animación, vuelto a dejar arriba con cada cambio de altura de la página, y el fin con un toque, la rueda o el dedo, una tecla o el foco en otro control;
  - el patrón visual nuevo queda en `DESIGN.md` en este encargo.

### 3. Definición de terminado de 01g2c
- **Lo que aprobó el humano:**
  - **DH-46**, ahora cumplida en Chromium por construcción: «Ir a Recursos», F5 y «atrás» dejan el foco una vez en el título y la página desplazada hasta él, sostenida mientras la persona no actúa. Lo verá la comprobación humana.
  - **DH-48 (a):** la guarda se suelta con los eventos de su `iframe`, sin temporizador ni segundo aviso.
  - **DH-49 (a):** `allowFullScreen` no se toca.
  - **El texto de `DESIGN.md`**, transcrito y cotejado.
- **Reglas de `CLAUDE.md`:**
  - **Tokens:** `scroll-mt-5` es de la escala, sin corchetes ni colores.
  - **§6 de `DESIGN.md`:** sin `behavior: "smooth"`, así que nada se anima.
  - **Módulos:** la constante va en `data.ts` y el gancho en `hooks.ts`, sin tipos declarados (el argumento del `WeakMap` tiene precedente) y sin importar de otro módulo.
  - **La memoria que dura más que el montaje** vive en el módulo, por objeto `location`.
  - **Errores:** ningún manejador nuevo, y GR-20 sigue en el `catch` con `useMontado`.
  - **Guardas:** `pidiendoRef` se toma en positivo y el gancho solo le asigna `false`.
- **`lint`, `build` y `test` en verde.** Sin endpoints, sin migración, sin `infra/` ni configuración.

### 4. Arbitrajes
- **F7 (`if (!destino.isConnected) return`) y ATQ-1G2C-04: se quedan los dos tal cual, y se registra.**
  - La línea es inalcanzable en un navegador. El tester lo confirma: solo se llega forzando un `activeElement` desconectado.
  - ATQ-1G2C-04 fija lo que la línea hace si se llegara a ese estado: la llegada no termina. No es una prueba falsa, es un caso forzado, y su título lo dice.
  - Quitar la línea ahora pediría un cambio de código, un C-n y otra ronda, sin ninguna ganancia para la persona. No lo pido antes del commit.
  - **El día que se quiera quitar** (por ejemplo, en la próxima corrección que toque `hooks.ts`):
    - el plan de esa subentrega lleva un C-n para que el tester retire o reescriba ATQ-1G2C-04;
    - el resumen declara el mecanismo correcto: el `relatedTarget` siempre está conectado, y `activeElement` cae a `<body>`.
  - Fila nueva en §3.
- **`removeEventListener` sin `{ capture: true }`: basta con ATQ-1G2C-01, y queda registrado como desviación del programador.**
  - VIVO-1G2C-04 dice en su título que las escuchas «se quitan», y no lo vigila de verdad: solo mira el nombre del evento, así que con la fuga sigue en verde.
  - Es justo lo que la regla de CHORE-04 manda detectar (una prueba que dice vigilar algo y pasa sin ello), y lo detectó el tester con su mutación.
  - ATQ-1G2C-01 cuenta las escuchas por objetivo, tipo, función y captura, y cae con la fuga en los cinco fines. Esa protección es de una `*.ataque`, que el programador no puede tocar, así que es más firme que la de una prueba normal.
  - No pido reescribir VIVO-1G2C-04 antes del commit. Va a la medición como desviación del programador, y a §3 como nota para el programador: en una prueba que dice vigilar una limpieza, la mutación debe ser la de la limpieza.
- **La observación del tester sobre el orden de `fullscreenerror`:** la especificación lo excluye (la promesa se rechaza en una microtarea, antes de que se despachen los eventos pendientes al actualizar la representación). ATQ-1G2C-05 fija el orden correcto. Fila de §3, sin destino: si el humano ve alguna vez dos avisos GR-20 de una misma grabación, esa es la causa.
- **El aviso de `tr`:** el tester ya usó `tr '\134' '/'`, sin aviso y con la misma unión. Fila de §3 para las próximas enmiendas.

### 5. Para el cierre: textos listos para copiar
Cada ancla la comprobé contra el `docs/ESTADO.md` de hoy y aparece una sola vez. Un texto por cita.

#### (a) `docs/ESTADO.md`
**Línea «Última actualización»** (dos reemplazos):
- El ancla «(5196 líneas, SHA-256 `805c99b4…`, con las Enmiendas 1 a 9 y las enmiendas de arranque de 01d, de 01g2, de 01e, de 01e2 y de 01g2b)» pasa a:
> (5611 líneas, SHA-256 `4f21775b…`, con las Enmiendas 1 a 9 y las enmiendas de arranque de 01d, de 01g2, de 01e, de 01e2, de 01g2b y de 01g2c)
- El ancla «01g2b (las correcciones de la comprobación humana de 01g2) cerrada el 2026-12-01 con la revisión final del manager, APROBADO; siguen su comprobación humana y la enmienda de arranque de 01i**» pasa a:
> 01g2b cerrada, commit `01516fd`; 01g2c («Ir a Recursos» sostiene «Grabaciones» a la vista) cerrada el 2026-12-02 con la revisión final del manager, APROBADO; siguen su comprobación humana y la enmienda de arranque de 01i**

**Sección 2, párrafo de ENVIVO** (un reemplazo):
- El ancla «**La comprobación humana de 01g2b (7 puntos) queda pendiente del humano** (`revision.md`, "Revisión final — ENVIVO-01g2b", 5 (c)). **Orden vigente:** 01g2b → 01i → 01d2 → Enmienda 10 (clases recurrentes) → adaptador del MP4 → cierre y PR final. **Sigue:** con el commit de 01g2b, la comprobación humana de 01g2b y la enmienda de arranque de 01i.» pasa a:
> 01g2b tiene commit: `01516fd` (18 archivos). **La comprobación humana de 01g2b se hizo el 2026-12-01**, en Chromium: pasan los puntos 1, 2, 3 y 7; el 4 queda sin verificar, por falta de aparatos; **fallan el 5 y el 6**: al llegar a «Grabaciones» con «Ir a Recursos», con F5 o con «atrás», el foco quedaba en el título, pero las listas de arriba cargaban después y lo empujaban fuera de la ventana, y a 360 px quedaba pegado a la barra inferior (`aprobacion.md`, "Commit de 01g2b y resultado de su comprobación humana"). **Enmienda de arranque de 01g2c, aprobada por el humano el 2026-12-01** (sección `§E-01g2c`; el manager pidió una vuelta de corrección: M-01, el fin «por la carga» se cortaba entre los temas y los recursos, y M-02, `StrictMode` apagaba el sostén en desarrollo; DH-48 (a) y DH-49 (a)). **01g2c cerrada el 2026-12-02 con la revisión final del manager, APROBADO** (solo frontend, 7 archivos, sin C-n ni PARADA): al llegar, el foco va una vez al título «Grabaciones», sin desplazar, y la página lo deja arriba, a 20 px, y lo vuelve a dejar ahí cada vez que cambia la altura de la página, hasta que la persona toca, desplaza, pulsa una tecla o mueve el foco; «Ver en pantalla completa» vuelve a responder cuando el navegador avisa que esa grabación entró o falló. Recorrido: sin ronda 0, r1 RESISTE, sin hallazgos. Suite completa del manager: frontend 422 archivos y 9882 casos, `lint` y `build` en verde; el backend no cambió; 352 `*.ataque`. Con autorización del humano: `docs/DESIGN.md` §7.35. **La comprobación humana de 01g2c (7 puntos) queda pendiente del humano** (`revision.md`, "Revisión final — ENVIVO-01g2c", 5 (c)). **Orden vigente:** 01g2c → 01i → 01d2 → Enmienda 10 (clases recurrentes) → adaptador del MP4 → cierre y PR final. **Sigue:** con el commit de 01g2c, su comprobación humana y la enmienda de arranque de 01i.

**§3, destinos que cambian** (solo la celda de "Destino"; cada fila por su inicio):
- Fila «| ENVIVO-01g2b: su comprobación humana (7 puntos»:
> **Hecha el 2026-12-01:** pasan 1, 2, 3 y 7; 5 y 6 fallaron en Chromium y se corrigieron en 01g2c (su comprobación, fila «ENVIVO-01g2c: su comprobación humana»); el 4, sin aparatos (fila «ENVIVO-01g2b, punto 4»)
- Fila «| ENVIVO-01g2b (R-37 y R-38):»:
> **Ocurrió en Chromium en la comprobación de 01g2b y se corrigió en 01g2c** (§E-01g2c): la llegada sostiene el título; lo que queda son R-43 a R-45 (filas de 01g2c)
- Fila «| Suites por ronda en el frontend (observación del tester de ENVIVO-01g2b):»:
> El humano (regla de `AGENTS.md`). Mientras no decida, cada plan las suma a mano, como §E-01g2c.5 (las que leen lo que cambia; en 01g2c, 9 de las 18)

**§3, filas nuevas** (al final de la tabla, una por línea):
> | ENVIVO-01g2c: su comprobación humana (7 puntos, `revision.md`, "Revisión final — ENVIVO-01g2c", 5 (c)), en desarrollo con `StrictMode` y en Chromium, después del commit, con las medidas del asesor de 01g2b | El humano | `plan.md`, §E-01g2c.6 |
> | ENVIVO-01g2b, punto 4 de su comprobación: «Ver en pantalla completa» en Android e iPad (aparece y funciona) y en iPhone (no aparece y queda el enlace) sigue sin verificar, por falta de aparatos | DEPLOY (piloto) | `plan.md`, §E-01g2b.8 |
> | ENVIVO-01g2c (R-43): si en otro navegador «atrás» restaurara el desplazamiento más tarde y ya sin cambios de altura, «Grabaciones» quedaría fuera; en Chromium la restauración ocurre antes de pintar la ruta. La salida sería `history.scrollRestoration = "manual"` en toda la app, que cambiaría «atrás» en todas las páginas | Decisión del humano, si pasa | `plan.md`, §E-01g2c.6 |
> | ENVIVO-01g2c (R-44 y R-45): arrastrar la barra de desplazamiento (en algunos navegadores) o leer con el cursor virtual de un lector de pantalla no da un evento a la página: la llegada sigue viva, y **cada** cambio de altura de la página que venga después vuelve a subir el título, hasta un toque, la rueda o una tecla. En la práctica, solo mientras carga lo de arriba | La comprobación humana de 01g2c (punto 7); después, DEPLOY (piloto) | `plan.md`, §E-01g2c.6 |
> | ENVIVO-01g2c (R-42, DH-48 a): en un navegador que no contesta la petición de pantalla completa ni da sus eventos (el del asesor de 01g2b), «Ver en pantalla completa» sigue sin hacer nada; queda «Abrir en otra pestaña» al lado | Sin destino (riesgo aceptado) | `plan.md`, §E-01g2c.3 y §E-01g2c.7 |
> | ENVIVO-01g2c (DH-49 a): la consola de Chromium avisa «Allow attribute will take precedence over 'allowfullscreen'», porque el `iframe` del reproductor lleva `allow="fullscreen"` y `allowFullScreen`; es informativo y el atributo viejo queda de respaldo | Sin destino (decidido: no se cambia) | `plan.md`, §E-01g2c.3 (b) |
> | ENVIVO-01g2c (F7): en `useIrAGrabacionesAlLlegar` (`features/clases/hooks.ts`), `if (!destino.isConnected) return` es inalcanzable en un navegador (el `relatedTarget` siempre está conectado y `activeElement` cae a `<body>`); ATQ-1G2C-04 lo fija forzando un `activeElement` desconectado. Si se quita, el plan de esa subentrega lleva un C-n para que el tester retire o reescriba ATQ-1G2C-04 | La próxima corrección que toque ese gancho | `revision.md`, "Revisión final — ENVIVO-01g2c", 4 |
> | ENVIVO-01g2c (observación del tester): si un navegador despachara `fullscreenerror` antes de rechazar la promesa de `requestFullscreen()`, un clic entre las dos cosas daría dos peticiones y dos avisos GR-20 de la misma grabación. La especificación lo excluye, y ATQ-1G2C-05 fija su orden | Sin destino (si el humano ve dos avisos, esa es la causa) | `reporte-tester.md`, "ENVIVO-01g2c · Ronda 1" |
> | Pruebas que dicen vigilar una limpieza (lección de ENVIVO-01g2c): VIVO-1G2C-04 afirmaba que las escuchas «se quitan», pero solo miraba el nombre del evento y pasaba con `removeEventListener` sin `{ capture: true }`; lo cubre ATQ-1G2C-01. La mutación de una prueba así debe ser la de la limpieza misma | El programador, en las próximas subentregas | `reporte-tester.md`, "ENVIVO-01g2c · Ronda 1" |
> | Comandos de selección (lección de ENVIVO-01g2c): `tr '\\' '/'` hace que `tr` avise en la herramienta Bash de los agentes, que junta las dos barras; `tr '\134' '/'` da lo mismo sin aviso | Las próximas enmiendas (el arquitecto) | `revision.md`, "Verificación del resumen — ENVIVO-01g2c" |

**§4, decisiones** (sub-viñeta nueva, después de la que empieza con «  - **01g2b (2026-12-01):**»):
>   - **Enmienda de arranque de 01g2c y 01g2c (2026-12-01 y 2026-12-02), por escrito:** el resultado de la comprobación de 01g2b, con la instrucción «pido que lo vea el arquitecto antes del PR»; la enmienda, aprobada con las precisiones P-01 y P-02 del manager; DH-48 (a), el botón vuelve a responder con los avisos del navegador de esa grabación, sin temporizador; DH-49 (a), `allowFullScreen` se queda; el texto de `docs/DESIGN.md` §7.35 («…cada vez que cambia la altura de la página…»), autorizado; y Docker y red del 2026-12-02, «docker encedido y red de casa», que 01g2c no usó (solo frontend).

**§6, medición** (bloque nuevo, antes de la línea que empieza con «**Medición en ENVIVO-01g2b** (»):
> **Medición en ENVIVO-01g2c** (datos del manager en `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Revisión final — ENVIVO-01g2c (2026-12-02)"). `programador` en `opus`, esfuerzo `medium` (el agente de frontend de 01g2 y 01g2b).
>
> | Concepto | Valor |
> |---|---|
> | Rondas del tester | r1 **RESISTE**, sin hallazgos (sin ronda 0: no hubo C-n). Una ronda de ataque |
> | Rondas extra por hermanos o estados vecinos | **0** |
> | Resúmenes devueltos | 0 de 1 |
> | PARADAS | 0 |
> | Correcciones del plan | La enmienda de arranque, **1 vuelta** (M-01: el fin «por la carga» se cortaba en la cascada temas → recursos y no veía las imágenes; M-02: `StrictMode` apagaba el sostén en desarrollo; N-01 a N-06), y después P-01 y P-02, de texto. El plan pasó de 5196 a 5525 y 5611 líneas |
> | Decisiones llevadas al humano | La enmienda, DH-48 (a), DH-49 (a) y el texto de `DESIGN.md`, todas las recomendadas. Docker y red del día, sin usar |
> | Reglas nuevas | ninguna. Filas de §3: la mutación de una prueba que dice vigilar una limpieza, y `tr '\134'` en los comandos de selección |
> | Interrupciones | **1, por el límite de uso:** el manager, en la verificación del resumen, antes de escribir; se reanudó sin nada a medias |
> | Desviaciones de proceso | **Mías (1):** en la revisión de la enmienda de 01g2b di por bueno R-37 (el anclaje del navegador sostendría el título), y la comprobación humana mostró que en Chromium no. **Del programador (1):** VIVO-1G2C-04 decía vigilar que las escuchas se quitan y no lo hacía (solo el nombre del evento); lo vio el tester con su mutación. Además, F7, una línea inalcanzable, declarada con un mecanismo inexacto. **Del tester:** ninguna; corrigió dos errores de su prueba antes de entregarla |
> | Incidentes | ninguno |

#### (b) Otros documentos
**Ninguno.** `docs/DESIGN.md` §7.35 ya quedó (punto 2). `CLAUDE.md` no cambia: no hay ubicaciones nuevas, y la fila de `clases` ya describe «Grabaciones». `ARCHITECTURE-ESSENTIALS.md`, `ARCHITECTURE.md` y `PRD.md` no bajan a este nivel de la pantalla.

**La fila de las 9 pruebas que leen código fuera de las 36** sigue sin decidir. En 01g2c el plan las sumó a mano. Por eso propongo, arriba, que su destino lo diga: «mientras no decida, cada plan las suma a mano».

#### (c) La comprobación humana de 01g2c
Son 7 puntos y máximo 10 minutos, en desarrollo (que lleva `StrictMode`) y en un navegador Chromium, después del commit. La hace el humano; ningún agente abre un navegador.

La grabación del 26 de noviembre («Prueba en vivo ahora») ya está en `campus_dev`. **Para que se note lo que se corrige**, la clase de prueba debería tener en Recursos, encima de «Grabaciones», algunos recursos de aprendizaje o del docente (con un tema o dos y, si se puede, un adjunto de imagen), como cuando el asesor midió.

**Antes, y fuera de los 10 minutos:** el humano levanta, en una sola copia de trabajo:
- los servicios de `infra/` (`docker compose up -d`, desde `infra/`);
- la API (`npm run dev` en `backend/`);
- el frontend (`npm run dev` en `frontend/`, `http://127.0.0.1:5173`).

El worker no hace falta. Entra como maestro de prueba.

**Los 7 puntos:**
1. **1024×768** (el modo de dispositivo del navegador), Recursos sin abrir antes en esa pestaña. En «Clases en vivo» de la clase, «Ir a Recursos»:
   - «Grabaciones» queda arriba de la ventana, a unos 20 px del borde;
   - **sigue ahí** cuando terminan de cargar los recursos de arriba: el asesor midió el título en 781 de 768, y ahora debe quedar cerca de 20.
2. **1280×800,** lo mismo: el asesor midió 857 de 800.
3. **En esa página, F5:** «Grabaciones» queda arriba otra vez.
4. **Ir a «Avisos» y volver con «atrás»:** «Grabaciones» queda arriba. El asesor midió `scrollY` 87 y el título en 1380.
5. **360 px:** el título queda arriba y la fila de la grabación se ve entera, sin la barra de abajo encima.
6. **Durante la llegada** (con la red lenta del navegador, si se puede: «Slow 4G»), **la rueda:** después de girarla, la página ya no salta sola aunque termine de cargar lo de arriba. **Después de llegar, Tab** va a «Ver grabación» y la página no salta.
7. **Otra llegada con la red lenta, ahora arrastrando la barra de desplazamiento sin tocar nada más** (R-44): se anota qué pasa. Lo esperado es que, mientras carga lo de arriba, la página pueda volver a «Grabaciones». En cuanto termina de cargar, o en cuanto se toca la página, deja de hacerlo.

**Si un punto falla:**
- **1 a 4:** se anota la medida (el `top` del título y `scrollY`, como el asesor) y el navegador. Va al arquitecto antes del PR. Si solo falla el 4 (y no el 1 ni el 3), es R-43: la decisión del humano sería `history.scrollRestoration = "manual"`, con su propia enmienda.
- **5:** se anota el ancho y una captura. Si es solo el margen, es un ajuste visual del carril trivial.
- **6:** si la página salta después de la rueda o de Tab, es un defecto: va al arquitecto.
- **7:** no es una falla si se comporta como se espera. Si sigue saltando mucho después de que todo cargó, se anota y va a DEPLOY (R-44).

**Lo demás queda «no verificado por decisión del humano, cubierto por pruebas automáticas»:**
- el número de llamadas y el fin por cada gesto;
- `StrictMode` y los remontajes;
- la guarda de la pantalla completa con sus eventos, y las dos filas;
- la consulta que falla.

#### (d) Mensaje de commit propuesto
Van las 7 de "Se toca" (4 de producción, las dos pruebas nuevas y `docs/DESIGN.md`), la `*.ataque` del tester y los archivos del encargo en `docs/trabajo/ENVIVO-01-clases-en-vivo/`, más `docs/ESTADO.md`. `docs/trabajo/DEPLOY-investigacion-vps.md` sigue fuera.
```
fix(envivo): ENVIVO-01g2c, «Ir a Recursos» sostiene «Grabaciones» a la vista

Al llegar a Recursos con «Ir a Recursos», con F5 o con «atrás», el foco va una sola vez al título
«Grabaciones» sin desplazar, y la página lo deja arriba (scroll-mt-5, sin animación) y lo vuelve a
dejar ahí con cada cambio de altura de la página (ResizeObserver), hasta que la persona toca,
desplaza, pulsa una tecla o mueve el foco (M-01: sin fin por la carga). El estado de cada llegada
vive por objeto location, así que StrictMode y un remontaje antes de actuar retoman el sostén sin
volver a enfocar (M-02). «Ver en pantalla completa» suelta su guarda también con los eventos de su
propio iframe (DH-48 a); allowFullScreen se queda (DH-49 a). Solo frontend. DESIGN.md §7.35.
Tester: r1 RESISTE.
```

#### (e) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01g2c, cerrada (manager: APROBADO).**
> 1. Corrige los puntos 5 y 6 de tu comprobación de 01g2b. Al llegar a «Grabaciones» con «Ir a Recursos», al recargar o al volver con «atrás», la página deja el título arriba, a unos 20 px del borde, y lo mantiene ahí mientras carga lo de arriba.
> 2. En cuanto tocas, desplazas, pulsas una tecla o mueves el foco, la página deja de moverse sola.
> 3. En el celular, la fila de la grabación queda entera, sin la barra de abajo encima.
> 4. «Ver en pantalla completa» vuelve a responder cuando el navegador avisa que esa grabación entró o falló (DH-48). En un navegador que no avisa, como el de tu asesor, sigue igual y queda «Abrir en otra pestaña».
> 5. El aviso de la consola sobre `allowfullscreen` se queda, como decidiste (DH-49).
> 6. El tester no encontró nada. Dejó registradas dos cosas menores: una línea de defensa que nunca se usa, y una prueba del programador que vigilaba menos de lo que decía y que ahora cubre la suya.
> 7. Pruebas de la pantalla, completas y en verde: 422 archivos y 9882 casos. El servidor no cambió.
> 8. Queda tu comprobación: 7 puntos y 10 minutos, en desarrollo y en Chromium, con las medidas de tu asesor (punto 5 (c)). Conviene que la clase tenga recursos encima de «Grabaciones».
> 9. Riesgos que quedan: si arrastras la barra de desplazamiento sin tocar nada más, la página puede volver a «Grabaciones» mientras carga (R-44); lo mismo con un lector de pantalla (R-45); y otro navegador podría restaurar «atrás» más tarde (R-43).
> 10. Sigue la enmienda de arranque de 01i.

### Lo que no pude verificar
- **Dónde queda de verdad el título**, quién gana frente a la restauración de «atrás», el arrastre de la barra, el lector de pantalla y la pantalla completa real. Las pruebas solo fijan qué se llama y cuándo. Va a la comprobación humana (5 (c)).
- **Las tres pruebas del backend que recorren `frontend/src`:** no las corrí, sin Docker y con el backend sin cambios. Solo comprobé sus patrones con `grep`.
- **`origin/main`:** no hice `git fetch`.

## Revisión de la enmienda de arranque de 01i — ENVIVO-01 (2026-12-02)
Veredicto: **CAMBIOS REQUERIDOS (M-01).**
- El plan es sólido y lo contrasté con el código de `f67daa8`. Las rutas y los esquemas alcanzan sin servidor, las claves y sus marcas son proporcionales, y los inventarios, la lista cerrada, C-50, C-51 y la selección cuadran.
- Bloquea una sola cosa: una suposición que es una decisión del humano.
- Hay detalles que conviene corregir en la misma vuelta.
- No corrí suites ni Vitest. Sí corrí el comando de la selección sin Vitest.

**El plan:** 6108 líneas, SHA-256 `e9f275b8da11b69f6e4f3dedc57204524bb199255790c914a638e509ac0d71ca`, igual al de `aprobacion.md`.
- Frente a la copia previa (`4f21775b…58fa`) hay **501 inserciones y 4 eliminaciones en 8 hunks**:
  - la línea de Estado;
  - §E-01i (líneas 14 a 506);
  - las notas en §D-3, §D-4 y §D-5 (dos líneas: «"En vivo" del administrador» y «Conteo del borrado»);
  - la de la subentrega «ENVIVO-01i»;
  - la de las pruebas «01f a 01i»;
  - la del punto 6 de la comprobación humana.
- Nada más cambia.

**El árbol:** HEAD es `f67daa8`. Solo cambian `plan.md` y `aprobacion.md`.

### Lo que comprobé contra el código
- **El servidor alcanza** (`shared/src/envivo.ts` y `clases.ts`):
  - **la ruta 15** da por grabación `titulo`, `grabadaEn`, `duracionSegundos`, `provisional`, `clases` (id y nombre) y `origen` (`clase`, `sala` o `sin-sesion`). Pagina con `cursor` y `cursorGrabadaEn`, y filtra con `antiguedad`;
  - **la ruta 19** da `clase` y `origen` con `id`, `nombre` y `archivada`. Pagina por `cursor`, con `limite` de 1 a 100;
  - **`GET /api/admin/clases`** acepta `estado=activas` y `limite` hasta 100 (`paginacionSchema`);
  - **`CONFIRMAR_BORRADO_DE_GRABACION`** existe.
  - No hace falta servidor, migración ni índice. Con más de 100 vínculos, la ruta pagina, y R-47 lo dice.
- **Lo que 01d, 01e y 01e2 dejaron «para 01i» en `ESTADO.md` §3 está todo:**
  - la clave del administrador bajo el prefijo, con su segmento `"admin"`;
  - el orden de la lista (DH-50);
  - las «sin sesión» de `campus_dev` (punto 2 de la comprobación);
  - la frase del borrado con las dos cifras (EI-33, DH-51);
  - las marcas al vincular, quitar y borrar;
  - el punto de 01e2 (el 4).
- **Lo que se difiere está bien diferido:** el tamaño, el estado de la copia, «Reintentar copia» y el espacio dependen de la copia del MP4 (DH-27; hoy toda grabación es `provisional`). RF-77 no pide más que la lista, el filtro por antigüedad y el borrado por el administrador.
- **La ruta de diseño:**
  - entra en la rama `en-vivo` del administrador de `app/router.tsx`, dentro de su guarda por rol;
  - el índice, `salas/nueva` y `salas/:salaId` no cambian de camino;
  - el destino «En vivo» de la barra es por prefijo.
  - **Las pruebas de 01h que miré** no se rompen: `activos()` y los enlaces se buscan dentro de la `nav`; el `h1` «En vivo» sigue; los controles siguen en el contexto opaco; ninguna busca una lista, un enlace o un encabezado sin nombre en toda la página que el control nuevo cambie. Si una cae, es PARADA del programador, como dice el plan.
- **Las marcas de `["envivo"]` desde `features/clases`** son proporcionales:
  - son cuatro gestiones del administrador, poco frecuentes;
  - las consultas inactivas solo quedan viejas;
  - la entrada al aula es una mutación, no una consulta;
  - en `/admin/clases` no hay ninguna consulta de en vivo activa, así que no se pide nada de más.
  - Dejarlas fuera del `Promise.all` evita que archivar espere las listas de en vivo.
- **C-50 y C-51:**
  - hoy `rg -o "enEspera="` da **112** en producción, la cifra de V-06;
  - V-07 lista hoy 6 archivos con `data-material` o `data-densidad`, y el diálogo nuevo hace 7;
  - `estatico-01f` fija 30 rutas en `ESPERADOS`, y su precondición, la lista exacta;
  - la lista cerrada (solo `estatico-01f`) y los dos C-n son los únicos conjuntos exactos que lo nuevo alcanza.
- **La selección**, el comando literal sin Vitest: «36; 100; 10; unión: 142».
  - Con los dos módulos completos, la unión es de **216 de 422** archivos de prueba (51 %). No es «casi toda la suite», así que se corre la selección.
  - El umbral de «más de dos tercios» del plan es suyo, no de `AGENTS.md`, pero es razonable y queda escrito.
- **S-I3 (`VINCULO_EN_CADENA` con el texto del servidor):**
  - respeta la regla de `CLAUDE.md`, porque pasa por `codigosConMensajeDelServidor` de `lib/errores-de-api.ts`, que es parte del contrato, con `textoVisibleOGenerico` para el vacío;
  - los dos textos están aprobados desde §D-3.
- **Los textos EI-01 a EI-33:**
  - siguen el tono de §9;
  - EI-16 dice la verdad de DH-28 («No se puede deshacer. En el proveedor de clases en vivo sigue guardada.»);
  - EI-20 dice lo de DH-39 (a) y PB-2 (a): las grabaciones, las que ya tiene y las nuevas, y los recursos solo desde ahora;
  - EI-33 maneja bien el singular y el 0.
- **El diálogo de borrar una grabación** es la confirmación destructiva que §D-5 ya aprobó (2026-11-17). Quitar un vínculo, en línea, como «Borrar sala».

### Problemas que bloquean
#### M-01 — «Vincular» una clase que ya recibe de otra le cambia el origen sin aviso: es una decisión del humano, no una suposición (S-I2)
**Dónde:** §E-01i.1, «Vincular una clase», «con éxito» (S-I2).

**Por qué importa:**
- El `PUT` es un `upsert` (§E-01e.1, 5): lo decidió el plan de 01e para la API, no para la pantalla.
- En la pantalla, un administrador que elige como «Clase que recibe» una clase que ya recibe de A, y como origen B, **deja de mandarle lo nuevo de A sin que nadie se lo diga**. La tabla se lo muestra solo después.
- Es una conducta visible para la persona y una consecuencia difícil de notar (lo nuevo de A deja de llegar). Así que es una pregunta para el humano, como manda el modo plan («¿hay suposiciones que deberían ser preguntas?»).

**Qué se espera:** una DH nueva, autocontenida, con ejemplo y recomendación. Por ejemplo:
- (a) si la clase ya recibe de otra, una confirmación en línea antes de mandar el `PUT` («{clase} recibe hoy de {origen actual}. Si sigues, dejará de recibir lo nuevo de {origen actual}; conserva lo que ya recibió.»);
- (b) sin aviso, como hoy.

Con (a), el plan dice:
- de dónde sale el origen actual. La lista de vínculos cargada lo tiene; con más de 100 y la página sin pedir, no, y el plan dice qué hace entonces;
- sus textos;
- su foco;
- su prueba con mutación.

### Problemas que no bloquean (para la misma vuelta)
- **N-01 — R-50 debe ser una DH, no un «además apruebas».**
  - La regla del control segmentado de §7.3 («regla para todo control segmentado o de pestañas… el indicador… se desliza») es una decisión del humano.
  - El control sin deslizamiento se aparta de ella. El plan lo dice en R-50 y lo mete entre los textos a aprobar.
  - Que sea una DH con sus dos opciones:
    - (a) sin deslizamiento, con el patrón nuevo de `DESIGN.md` (1);
    - (b) con deslizamiento, permitiendo en `features/envivo` los valores entre corchetes del indicador (un cambio de VIVO-1F27 (c), con su C-n) o midiéndolo como las secciones de la clase.
- **N-02 — Las opciones de «Vincular» van en el orden del servidor, y ese orden es por fecha de creación** (`ordenDeEstado`: `creadoEn desc`; `adapters/db/clases.ts:434`).
  - Con hasta 100 clases en un `NativeSelect`, buscar una por nombre en ese orden es difícil, y la tabla de al lado sí va alfabética (DH-50).
  - Que el plan las ordene igual (por nombre, sin distinguir acentos), con el mismo costo de R-47 al «Cargar más clases», o que diga por qué no.
- **N-03 — Las cifras de la selección:** «36; 100; 10; unión: 142» hoy (el plan dice 100 y «unos 105» con las nuevas). Con los dos módulos, 216 de 422. Vale la del comando.
- **N-04 — Lo que se le dice al humano sobre las marcas de `["envivo"]`:** nada que cambiar en el plan. En llano, editar, archivar, restaurar o borrar una clase hace que las pantallas de en vivo se vuelvan a pedir al abrirse. No hay ningún costo visible.

### Para el humano
**Nada todavía.** Con M-01 corregido, se le llevan:
- DH-50 a DH-52, la DH nueva de M-01 y la de N-01;
- los textos EI-01 a EI-33;
- los cuatro cambios de `docs/DESIGN.md` y los tres de `CLAUDE.md`.

## Verificación de la corrección — enmienda de arranque de 01i (2026-12-02)
Veredicto: **APROBADO PARA EL HUMANO.**
- M-01 y N-01 a N-04 están cerrados.
- Quedan tres precisiones de texto que no bloquean (P-01 a P-03). El orquestador las puede llevar con las decisiones, o el arquitecto las aplica en una línea cada una.
- No corrí suites ni Vitest.

**El plan:** 6162 líneas, SHA-256 `3c6bc181a9ef7e2f5d5e8d4fbf7f13710d36a7e014b7d3ce4b149f8b56af3d95`.
- Frente a la copia previa (`e9f275b8…71ca`, 6108 líneas) hay **81 inserciones y 27 eliminaciones**.
- Todos los hunks están en la línea 2 (Estado) o entre las líneas 29 y 560, dentro de §E-01i, con §E-01i.R en las líneas 545 a 560.
- Desde §E-01g2c hasta el final, el texto es idéntico: las líneas 507 de la copia y 561 del plan en adelante dan el mismo SHA-256, `00362c90…2427`.

### 1. DH-53 (a), la confirmación al cambiar de origen (M-01)
**`desconocido` es honesto y poco molesto.**
- Pregunta sin nombrar el origen cuando la clase no está en lo cargado y quedan páginas, o cuando la lista de vínculos carga o falló.
- Con la lista en error o cargando, pregunta también para una clase que no recibe de nadie. Es un clic de más en un caso raro, y EI-35 dice la verdad («No pudimos revisar si…»).
- No pedir las páginas que faltan está bien: no hay una ruta del vínculo de una sola clase, y recorrer páginas en un clic sería una consulta en un ciclo.

**No hay otro camino para mandar la petición:**
- la confirmación ocupa el lugar de «Vincular», así que no se puede pulsar otra vez;
- Enter con la confirmación abierta no envía;
- `handleConfirmarCambio` comprueba y toma la misma `enviandoRef`, y VIVO-1I22 lo vigila con su mutación;
- con la petición en vuelo, «No cambiar» no responde;
- cambiar un campo la cierra;
- cambiar de opción en el control de tres desmonta el formulario, y con él la confirmación.

**El foco, en los cuatro resultados:**
- al aparecer, a «No cambiar» o a «No vincular»;
- al cancelar, a «Vincular»;
- con éxito, como «Vincular»: el botón que tenía el foco desaparece y el foco va a «Vincular»;
- con error, al campo del error o a «Vincular».

**Si la lista de vínculos se recarga con la confirmación abierta,** el origen que nombra puede quedar viejo. No importa: el `PUT` es un `upsert`, hace lo que la persona pidió (el origen elegido), y la tabla muestra el resultado. No vale una regla más.

**Es en línea (§7.14), no un diálogo.** «Sí, cambiar de origen» es `primary` y ocupa el lugar de «Vincular», así que sigue habiendo una sola acción principal.

**C-50 en 119 cuadra con mi cuenta:** 112 + 1 (lista de grabaciones) + 1 (diálogo) + 3 (formulario: «Vincular», «Cargar más clases» y el botón de la confirmación, uno solo) + 1 (lista de vínculos) + 1 (fila de vínculo) = **119**. "Se toca" sigue en 29: todo cabe en archivos que ya estaban.

### 2. DH-54, el control sin deslizamiento (N-01)
**Las dos opciones y sus costos son correctos contra el código:**
- VIVO-1F27 (c) (`features/envivo/estatico-01f.test.ts`) prohíbe valores entre corchetes en `features/envivo`;
- `translate-x-[200%]` salió del código en CLASES-03c1 (`components/layout/estatico-r1.ataque.test.ts:152`: «salen translate-x-[200%], [300%] y [400%]»), y esa prueba fija la lista exacta de valores entre corchetes, así que (b1) necesita su C-52;
- el control de dos opciones de hoy (`clases-admin-view.tsx:172`) se desliza con `translate-x-full`, sin corchetes;
- las secciones de una clase miden su indicador con variables CSS (`secciones-de-clase.tsx:51-52`), que es (b3).

**La recomendada no esconde una desviación mayor:** solo quita el movimiento. El grupo en `Card`, el fondo `--accent-soft` del contexto opaco, `aria-current` y el color del texto siguen la regla de §7.3.

### 3. N-02, las opciones por nombre
`ordenarClasesPorNombre` usa la comparación de la tabla, y lo elegido se conserva al «Cargar más clases» porque el campo guarda el `id`. R-51 dice el costo. VIVO-1I09 y 1I18 lo fijan.

### 4. Textos y lista para el humano
- **EI-34 a EI-37** siguen el tono de §9 y no son ambiguos con el ejemplo de DH-53: «Biología B recibe hoy de Biología A. Si la vinculas a Biología C, …».
- **La lista para el humano está completa:**
  - DH-50 a DH-54;
  - EI-01 a EI-37 (EI-34 a EI-37 solo con DH-53 (a));
  - los cuatro cambios de `docs/DESIGN.md` y los tres de `CLAUDE.md`.
  - No falta ninguna decisión.

### Precisiones (no bloquean)
- **P-01:** el texto (4) de `DESIGN.md` (§7.35) lleva la oración de la confirmación de cambiar de origen. Debe decir que, con DH-53 (b), esa oración sale.
- **P-02:** con DH-54 (b), el texto (1) de §7.3 no está escrito literal («la viñeta dice en su lugar que…»). Si el humano elige (b), el arquitecto escribe el literal antes de transcribirlo.
- **P-03:** en EI-35, «de su clase de origen de hoy» se lee mejor como «de su clase de origen actual». Opcional.

### Para el humano: cada decisión, en una frase
- **DH-50:** «¿La tabla de clases vinculadas se ordena por el nombre de la clase que recibe (recomendado), tal como llega del servidor, o pedimos al servidor que la ordene, lo que requiere una migración?»
- **DH-51:** «En el aviso de borrar una clase, ¿la línea de las grabaciones aparece siempre, aunque diga 0 y 0 (recomendado), o solo cuando alguna cifra pasa de 0?»
- **DH-52:** «¿Los documentos de arquitectura y el PRD se actualizan con lo de grabaciones al cierre de todo ENVIVO, en un solo paso (recomendado), o ya en esta subentrega?»
- **DH-53:** «Si vinculas una clase que ya recibe de otra, ¿la pantalla te pregunta antes de cambiarle el origen, diciéndote de cuál dejará de recibir lo nuevo (recomendado), o lo cambia sin preguntar?»
- **DH-54:** «En el control "Salas · Grabaciones · Clases vinculadas", ¿la opción activa solo cambia de fondo, sin moverse (recomendado, y hay que registrarlo como excepción a tu regla de §7.3), o la marca se desliza como en los demás controles, lo que pide permitir un valor que hoy las reglas del código prohíben?»
- **Además:** aprobar los textos EI-01 a EI-37 y los cambios de `docs/DESIGN.md` y `CLAUDE.md`.

## Verificación del resumen — ENVIVO-01i (2026-12-02)
Veredicto: **APROBADO para la ronda 0 bis y la ronda 1 del tester.**
- Cada cifra del resumen coincide con la mía, y el único rojo es el esperado (V-06 y V-07).
- El código hace lo que dicen §E-01i, la matriz y las claves.
- Hay dos huecos de prueba que paso al tester como sus primeros puntos de ataque: M6, cuya redundancia está mal declarada, y las recargas dobles de «Clases vinculadas».
- Hay una desviación de proceso que queda registrada: el código se escribió antes que las pruebas.

**Corridas:** solo frontend, sin Docker, una cosa a la vez, el 2026-12-02 desde las 11:32. Ningún navegador, ningún `.env*` y ninguna mutación.

### 1. El cotejo pendiente del plan
- **El plan:** 6165 líneas, `beb6b4c8…ee30`.
- **Frente a la copia previa** (`3c6bc181…3d95`) hay **17 inserciones y 14 eliminaciones**, todas entre las líneas 2 y 546 (la línea de Estado y §E-01i):
  - las cinco DH marcadas como decididas en (a);
  - EI-35 con P-03 («de su clase de origen actual»);
  - el orden de los pasos: ronda 0 sin C-n; ronda 0 bis con C-50 y C-51 después del programador; el resumen declara el rojo esperado.
- Nada más cambia.
- P-01 y P-02 de mi verificación anterior ya no aplican: el humano eligió (a) en DH-53 y DH-54.

### 2. Cifras
| Qué | Resumen | Mía |
|---|---|---|
| `npm run lint` | salida 0, `> tsc -b` | salida 0, `> tsc -b` |
| Selección literal de §E-01i.4 | «37; 105; 10; unión: 147»; `Test Files  1 failed \| 220 passed (221)` · `Tests  2 failed \| 5163 passed (5165)` | igual (355.07 s); los dos fallos son V-06 y V-07 de `styles/clases-r1.ataque.test.ts` y ningún otro |
| `npm run build` | salida 0, `✓ built in 865ms` | salida 0, `✓ built in 875ms` |
| `npx vitest list` de las cinco nuevas | 161: 45, 60, 23, 15 y 18 | 161: 45, 60, 23, 15 y 18; existe al menos un caso de cada id, de VIVO-1I01 a 1I22 |

- **El 37** se explica porque `lib-01i.test.ts` usa `import.meta.glob("/src/**…")`.
- **La selección frente a la suite completa:** 221 de 422 archivos. Es menos de dos tercios, así que se corre la selección.

### 3. Las cifras de C-50 y C-51, contadas por mí (para el tester)
- **C-50 (V-06):** `rg -o "enEspera=" -g '!*.test.*'` da **119** en producción, 7 más que los 112 de hoy.
  - Los archivos nuevos con espera: `lista-de-grabaciones-admin.tsx` **1**, `dialogo-borrar-grabacion.tsx` **1**, `formulario-vinculo.tsx` **3**, `lista-de-vinculos.tsx` **1** y `fila-de-vinculo.tsx` **1**.
  - En **0**: `fila-de-grabacion-admin.tsx`, `en-vivo-admin-layout.tsx`, `grabaciones-admin-view.tsx`, `vinculos-view.tsx` y `salas-view.tsx`.
  - Los de 01f y 01h no cambian: `fila-de-sala` 1, `fila-de-sesion` 1, `formulario-sala` 2, `formulario-sesion` 2, `lista-de-salas` 1, `lista-de-sesiones` 1 y `selector-de-invitados` 2.
- **C-51 (V-07, la lista exacta de `data-material|data-densidad`):** los archivos de producción son siete, más `styles/tokens.css`. El nuevo va después de `dialogo-borrar-clase.tsx`:
  1. `components/layout/contenedor-rol.tsx`
  2. `features/admin/components/dialogo-dar-de-baja.tsx`
  3. `features/admin/components/dialogo-estado-pago-lote.tsx`
  4. `features/admin/components/dialogo-restringir-acceso.tsx`
  5. `features/calificaciones/gradebook-view.tsx`
  6. `features/clases/components/dialogo-borrar-clase.tsx`
  7. **`features/envivo/components/dialogo-borrar-grabacion.tsx`**

### 4. El árbol
- **"Se toca": 26 de 29.**
  - 11 de producción modificados: `router.tsx`, `envivoService.ts`, 5 de `features/envivo` y 4 de `features/clases`;
  - 9 nuevos en `features/envivo`;
  - 5 pruebas nuevas;
  - `estatico-01f.test.ts`.
  - Faltan los dos documentos y la `*.ataque` de C-50 y C-51, como corresponde.
- **"No se toca" sigue intacto frente a `f67daa8`:**
  - `shared/`, `backend/`, `infra/`, `.claude/`, `AGENTS.md`, `CLAUDE.md` y los documentos de `docs/`;
  - y, en el frontend, `components/`, `lib/`, `styles/`, `features/admin`, `tareas`, `calificaciones` y `auth`, y `app/providers.tsx`.
- **`*.ataque`:** 352 versionadas, sin cambio.
- **El diff de `estatico-01f.test.ts`** solo suma las 9 rutas nuevas a `ESPERADOS`, en orden, y cambia el título («veintinueve… 01i»).
- **Las pruebas de 01h y de `/admin/clases` siguen en verde sin tocarlas,** dentro de la selección.

### 5. El código
- **La ruta de diseño:** `EnVivoAdminLayout` envuelve el índice, `grabaciones` y `vinculos`; `salas/nueva` y `salas/:salaId` quedan fuera. M12 vigila que no se monte de nuevo.
- **Las claves (inventario (4)):**
  - `CLAVE_PREFIJO_DE_GRABACIONES_ADMIN` y `claveGrabacionesAdmin(antiguedad)` cuelgan de `["envivo", "grabaciones"]` con el segmento fijo `"admin"`;
  - `CLAVE_VINCULOS` y `CLAVE_CLASES_PARA_VINCULAR` son segmentos distintos;
  - las tres de mutación llevan el id del servidor después de su segmento fijo.
- **Las marcas (inventario (3)):**
  - `marcarViejoEnVivo` marca `["envivo"]` con `void` y `cancelRefetch: false`, en `renovarTrasGestionar` y en `useEditarClase`, fuera del `Promise.all`;
  - la tabla de marcas del resumen coincide con §E-01i.2;
  - M10, M11 y M20 vigilan tres de ellas.
- **Ninguna lista escribe en la caché la respuesta de una mutación:** todas se marcan viejas y se vuelven a pedir.
- **El foco cuando una fila desaparece:** lo hacen `useFocoDeLaLista` de 01f y `useFocoAlCerrarElDialogo` (con `{ alAbrir, alCerrar }`). M13, M14 y M19 lo vigilan.
- **El formulario «Vincular»** (`formulario-vinculo.tsx:135-205`):
  - `handleVincular`, `handleConfirmarCambio` y `handleNoCambiar` comprueban `enviandoRef` al empezar, y `handleEnviar` la toma y la suelta en el `finally` de `mutateAsync`. CH4-01 a 04 y ATQ-CH4-30 a 34 pasan.
  - El error vive en el estado del formulario, y la validación local lo reemplaza: un solo mensaje por envío.
  - Con un código que redirige, nada.
  - Con la vista desmontada, un aviso.
  - `autoComplete` no aplica a un `select`.
- **Los textos:** EI-01 a EI-37 son literales y viven solo en `data.ts` (EI-33 en `features/clases/data.ts`); VIVO-1F27 (b) pasa. Revisé EI-01, EI-06, EI-16, EI-33, EI-34, EI-35 y EI-36.
- **DH-50 a DH-54 están en el código:**
  - DH-50: `ordenarVinculos`;
  - DH-51: la frase sale siempre (VIVO-1I19);
  - DH-52: no se toca ningún documento de arquitectura;
  - DH-53: la confirmación, con M7;
  - DH-54: sin `translate-x-[` ni `in-data-[` (VIVO-1I21).
- **Tokens y módulos:** sin valores entre corchetes en `features/envivo` (VIVO-1F27 (c)). `features/clases` solo importa claves de `services/envivoService.ts` (regla 9, VIVO-1G15 (a)).

### 6. Arbitrajes
- **(1) El código antes que las pruebas: es una desviación de proceso; se registra y no se devuelve.**
  - El paso 3 del plan pide «las pruebas en rojo primero».
  - Las 18 mutaciones cubren cada guarda y cada mutación que el plan nombra:
    - la ruta de diseño, M12;
    - las cuatro guardas de doble envío, M1, M3, M4 y M8;
    - los «No…» y «Cancelar» con la petición en vuelo, M2, M5 y M9;
    - la confirmación de DH-53, M7;
    - las marcas de `renovarTrasGestionar` y `useEditarClase`, M10 y M11;
    - el foco, M13, M14 y M19;
    - la frase de las grabaciones, M16.
  - Pero cuatro de ellas sobrevivieron al principio (M9, M14, M15 y M20) y hubo que reforzar sus casos. Ese es justo el riesgo de escribir el código primero, y queda en la medición.
  - **No tienen mutación propia** las marcas de «Vincular» con éxito (`CLAVE_VINCULOS` y `CLAVE_PREFIJO_DE_GRABACIONES`) y de «Quitar vínculo». Sus casos (VIVO-1I10 (b) y 1I14 (b)) las afirman. Punto de ataque 3.
- **(2) Las cinco desviaciones se aceptan:**
  - **VIVO-1I17 en `features/clases`:** la regla 9 de ESLint impide importar `@/features/clases/hooks` desde `features/envivo`.
  - **`origenActualDe` con el `origenId`:** el resultado `mismo` lo necesita.
  - **`useFocoAlCerrarElDialogo`:** conserva su firma y devuelve `{ alAbrir, alCerrar }`.
  - **`TEXTO_SIN_PERMISO`:** extrae el texto sin cambiar valores ni claves de `TRADUCCION_DE_ERRORES_EN_VIVO` (VIVO-1G11 (h) pasa).
  - **Un solo gancho de aviso para «Clases vinculadas»,** con un id de `sonner`: es lo que pide §E-01i.3 («un solo aviso de recarga por vista aunque fallen las dos lecturas»). Así no salen dos avisos.
- **(3) «Historia A e Historia B» es correcto:** en español, «y» pasa a «e» ante una palabra que empieza con el sonido «i». EI-16 se aprobó con `{clases}` armadas por `Intl.ListFormat("es")`, que es lo que hace.
- **(4) `VINCULO_EN_CADENA` con el mensaje vacío está bien resuelto.**
  - El cuerpo no pasa el `errorApiSchema` de `apiClient`: el servidor nunca manda ese código vacío, así que es fuera de contrato.
  - La persona lee un solo mensaje legible (EI-25), lo elegido se conserva y el botón sale de la espera. Es lo que pide §E-01i.3 para un `VALIDACION` fuera de contrato, y VIVO-1I11 lo fija («un mensaje vacío da EI-25»).
  - Que la tabla no se vuelva a pedir en ese caso no cambia nada: el siguiente «Vincular» trae el error de verdad.
- **(5) M6 (`if (confirmacion !== null) return`): la guarda se queda, pero la redundancia está mal declarada.**
  - No es como F7: sí hay un camino. Si la confirmación se abrió con `desconocido` (la lista de vínculos cargando o en error) y la lista llega después sin vínculo para esa clase, sin la guarda un Enter volvería a calcular `ninguno` y mandaría el `PUT` sin la confirmación que la persona tiene a la vista.
  - Lo mismo pasa con `otro` que pasa a `mismo` tras una recarga.
  - El caso de hoy no cambia la lista entre abrir y pulsar Enter, por eso la mutación sobrevive.
  - No devuelvo el resumen: la conducta es la correcta y el hueco es solo de prueba. Es el **punto de ataque 1**, y si su caso cae sin la guarda, la vigila.
- **(6) Los dos avisos sin caso propio son huecos de prueba, y los toma el tester.**
  - `AGENTS.md` pide, en una vista que recarga dos lecturas a la vez, las cuatro combinaciones de fallo. VIVO-1I09 (f) las tiene para la primera carga, no para la recarga con datos.
  - La guarda de antigüedad del aviso de grabaciones tampoco tiene caso.
  - Son el **punto de ataque 2**. Es un hueco que también se me pasó en la revisión del plan: queda en la medición.

### Puntos de ataque para el tester (ronda 0 bis y ronda 1)
**Ronda 0 bis:** C-50 con **119** y los `fijos` de la sección 3; C-51 con las **7 rutas** de la sección 3.

**Ronda 1:**
1. **M6:**
   - la confirmación abierta con `desconocido` (vínculos en vuelo o en error), y después la lista llega sin vínculo para esa clase, o con el mismo origen: un Enter no manda ningún `PUT`;
   - lo mismo con `otro`, tras una recarga que deja `mismo`.
2. **Las recargas de «Clases vinculadas» con las dos lecturas conservadas:**
   - las cuatro combinaciones de fallo (vínculos, clases, las dos, ninguna), con **un solo** aviso y su texto;
   - el aviso de grabaciones al cambiar de filtro con un fallo ya visto.
3. **Las marcas sin mutación propia:** «Vincular» con éxito, que debe invalidar `CLAVE_VINCULOS` y todas las grabaciones, y «Quitar vínculo», que solo debe invalidar `CLAVE_VINCULOS`. Una mutación de cada una.
4. **El foco** en cada forma en que un control desaparece: la lápida de otra pestaña con el foco en «Borrar», el `404` con el diálogo abierto, la confirmación de quitar con la tabla recargándose, y la opción elegida que sale de la lista renovada.
5. **Los dobles envíos:** el diálogo montado de nuevo; Enter repetido; «Sí, cambiar de origen» con la lista recargándose.
6. **El orden y las páginas:** nombres con acentos o que solo difieren en mayúsculas; más de 100 vínculos y más de 100 clases (R-47 y R-51); la opción elegida que se reacomoda.
7. **Los textos fuera de contrato** en cada código, y `VINCULO_EN_CADENA` con una ruta en el mensaje.
8. **Lo estático en los archivos nuevos:** valores entre corchetes, `disabled`, `pathname`, textos sueltos y tipos fuera de `types.ts`.

## Verificación del resumen — ENVIVO-01i — corrección de T-49 (2026-12-02)
Veredicto: **APROBADO para la ronda 2 del tester.**
- El remedio cumple §E-01i.3 en los dos órdenes y en los estados vecinos.
- Cada cifra del resumen coincide con la mía.
- C-50 y C-51 están aplicados como los conté.

**Corridas:** solo frontend, sin Docker, una cosa a la vez, el 2026-12-02 de las 12:11 a las 12:19. Ningún navegador, ningún `.env*` y ninguna mutación.

| Qué | Resumen | Mía |
|---|---|---|
| `npm run lint` | salida 0, `> tsc -b` | salida 0 |
| Selección literal de §E-01i.4 (`tr '\134' '/'`) | «37; 106; 10; unión: 148»; `Test Files  222 passed (222)` · `Tests  5185 passed (5185)` | igual (362.52 s), ATQ-1I-03 en verde |
| `npm run build` | salida 0, `✓ built in 905ms` | salida 0, `✓ built in 903ms` |
| Los nueve casos nuevos | VIVO-1I09 (g) en cinco variantes y (h), VIVO-1I22 (f) en dos y VIVO-1I04 (f) | existen con esos títulos; 5185 = 5176 del tester + 9 |

### El árbol
- **"Se toca":**
  - los 26 del programador, con `hooks.ts` (`0c79f30b…2753`), `vinculos-01i.test.tsx` y `grabaciones-admin-01i.test.tsx`;
  - las dos `*.ataque` del tester: `admin-01i-r1.ataque.test.tsx` (`2e0cfc53…b68e`, sin cambio desde la ronda 1) y `styles/clases-r1.ataque.test.ts` (`4c93b7dc…29f1`).
- **"No se toca" sigue intacto frente a `f67daa8`.**
- **De las `*.ataque` versionadas solo cambia `clases-r1`,** que es C-50 y C-51.
- **C-50 y C-51**, el diff contra `f67daa8`:
  - en V-06, el título y la cifra pasan de 112 a **119**, con las nueve filas de `fijos` de mi conteo (1, 1, 3, 1, 1 y cuatro en 0) y su comentario;
  - en V-07, **una** ruta nueva, `dialogo-borrar-grabacion.tsx`, con su comentario.
  - Nada más cambia.

### El remedio (`useAvisoDeRecargaFallidaDeVinculos`, `features/envivo/hooks.ts`)
- **Cómo decide:**
  - un fallo nuevo es un `errorUpdateCount` distinto del visto, en una lectura que se conserva con datos y con un error de red o del servidor;
  - con un fallo nuevo de cualquiera de las dos lecturas, **un** `toast.error` con el id `envivo-vinculos-recarga`;
  - el texto sale del estado de las dos en ese momento: EI-29 mientras la tabla siga en su fallo conservado; si no, S-19.
- **Los dos órdenes:** «primero la tabla» da [EI-29, EI-29], y «primero las clases» da [S-19, EI-29]. Al final, a la vista, siempre EI-29: cumple §E-01i.3.
- **Los estados vecinos, contra el código:**
  - **la primera carga sin datos** no avisa, porque la lista se reemplaza (VIVO-1I09 (f));
  - **fallo y después recuperación:** con la tabla bien, un fallo posterior de las clases dice S-19 (VIVO-1I09 (h), N4);
  - **fallos seguidos:** un aviso por fallo con el mismo id;
  - **«Ver más clases vinculadas» y «Cargar más clases»** pasan por los mismos `errorUpdateCount`;
  - **la vista montada de nuevo con la recarga en vuelo:** la `ref` empieza con el `errorUpdateCount` de ese momento, así que un fallo ya ocurrido no avisa (VIVO-1I16).
- **`StrictMode` no necesita un caso propio:**
  - el doble efecto de desarrollo solo ocurre al montar, y la `ref` se inicializa con los contadores de ese render: la primera pasada no ve nada nuevo y la segunda tampoco;
  - en las actualizaciones no hay doble efecto;
  - y el efecto escribe la `ref` antes de decidir, así que no se puede avisar dos veces por el mismo contador.
- **¿Un solo aviso a la vista?** Sí.
  - `toast.error(…, { id })` con un id que ya está a la vista lo **actualiza en su lugar**: no abre un segundo aviso.
  - Si el texto es el mismo ([EI-29, EI-29]), el contenido no cambia, y un lector de pantalla no tiene nada nuevo que anunciar. Si cambia (S-19 → EI-29), se anuncia el texto nuevo, que es lo que debe saber la persona.
  - Es el mismo mecanismo que ya usan EI-12 de las grabaciones y los avisos de recarga de las salas de 01h: un aviso por fallo, con un id por vista.
  - Evitar la segunda llamada escondería el segundo fallo, y el plan pide «un aviso por fallo». **Es aceptable.**
- **La tabla de hermanos coincide con el código:**
  - el aviso de grabaciones tiene una lectura y un texto, y su guarda de antigüedad ahora tiene caso (VIVO-1I04 (f), N3);
  - el de las salas de 01h usa el mismo texto en las dos listas;
  - S-19 de las invitables es de 01h y tiene su propio id;
  - los avisos de las mutaciones no comparten id.
- **Las mutaciones vigilan lo que dicen los casos:**
  - **N1** (el texto del fallo nuevo, la conducta de antes) tumba justo «las dos, primero la tabla», el caso de T-49;
  - **N4** (el texto según «la tabla falló alguna vez») tumba (h);
  - **N2** (sin la guarda de M6) tumba los dos caminos reales de VIVO-1I22 (f), así que la declaración de M6 queda corregida;
  - **N3** (sin la guarda de antigüedad) tumba VIVO-1I04 (f).

### Puntos de ataque para la ronda 2
1. **El aviso compartido en secuencias largas:**
   - tabla falla → clases fallan → tabla se recupera → clases fallan otra vez (debe decir S-19);
   - y «Ver más clases vinculadas» fallido con las clases ya en su fallo.
2. **La vista desmontada y montada de nuevo** entre dos fallos de lecturas distintas: ningún aviso por el fallo viejo, y uno por el nuevo.
3. **Lo que quedó de la ronda 1,** si el tester lo ve útil: el foco en cada forma en que desaparece un control (punto 4 de mi verificación anterior) y el orden con más de 100 vínculos o clases (punto 6).

## Revisión final — ENVIVO-01i (2026-12-02)
Veredicto: **APROBADO.** Nada bloquea el commit de 01i.
- Antes del commit, el orquestador aplica un reemplazo de una línea en `docs/DESIGN.md`: la marca de la viñeta nueva de §7.3 pasa a «propuesta aprobada», punto 2.
- Después siguen las comprobaciones humanas de 01g2c y de 01i.

**Las corridas:**
- Solo frontend, sin Docker, una cosa a la vez, el 2026-12-02 de las 14:26 a las 14:45.
- Ningún navegador, ningún `.env*` y ninguna mutación.

### 1. Cifras
| Qué | Salida | Última línea |
|---|---|---|
| `frontend/`: `npm run lint` | 0 | `> tsc -b` |
| `frontend/`: `npm run build` | 0 | `✓ built in 948ms` |
| `frontend/`: `npm run test` (suite completa) | 0 | `Test Files  429 passed (429)` · `Tests  10070 passed (10070)` · `Duration  641.69s` |
| `frontend/`: `npx vitest list` (contado con `grep -a`) | 0 | 429 archivos y 10070 casos |

**Frente al cierre de 01g2c** (422 archivos y 9882 casos): **+7 archivos y +188 casos.** Por `npx vitest list`, las cinco pruebas del programador suman 170: `grabaciones-admin-01i` 46, `vinculos-01i` 68 (con los de T-49), `caminos-01i` 23, `lib-01i` 15 y `borrar-clase-01i` 18. Las dos del tester suman 18: `admin-01i-r1.ataque` 11 y `admin-01i-r2.ataque` 7. En total, 170 + 18 = 188. C-50 y C-51 cambian una prueba que ya existía, sin sumar casos.

**El backend no cambió** (`git diff --quiet f67daa8 -- backend shared` da 0) y no lo corrí. Contrasté sus tres pruebas que recorren `frontend/src` con los **29** archivos nuevos o cambiados del frontend (`router.tsx`, `envivoService.ts`, los nueve nuevos de `features/envivo`, los demás de producción y las pruebas):
- `envivo-sin-livekit` busca el nombre del servidor retirado, en la ruta y en el texto de todo archivo;
- `muro-c-r1.ataque` busca `Default_Ignorable_Code_Point`, U+2800, U+1D159, `contarCaracteresVisibles =` y `CARACTER_VISIBLE`;
- `muro-c-r2.ataque` busca `normalizarTextoLargo =` y `\r\n|\r` en los de producción.
- El script está en el directorio temporal, `contraste-backend.py`, con los patrones literales. Da **0 hallazgos**.

### 2. El árbol y los documentos
- **"Se toca" (29) más las dos `*.ataque` nuevas del tester:**
  - los 26 del programador (`hooks.ts` en `0c79f30b…2753`);
  - `docs/DESIGN.md` (`15462bdc…04e9`) y `CLAUDE.md` (`16599580…b1fc`);
  - `styles/clases-r1.ataque.test.ts` con C-50 y C-51 (`4c93b7dc…29f1`);
  - `admin-01i-r1.ataque.test.tsx` (`2e0cfc53…b68e`) y `admin-01i-r2.ataque.test.tsx` (`23e2439e…043b`).
  - `git status` muestra 31 entradas fuera de `docs/trabajo/`, que son estas.
- **"No se toca" sigue intacto frente a `f67daa8`:** `shared/`, `backend/`, `infra/`, `.claude/`, `AGENTS.md` (`0f4948a7…5422`), los documentos de arquitectura, PRD y `ESTADO.md`, `components/`, `lib/`, `features/admin`, `tareas`, `calificaciones` y `auth`, y `app/providers.tsx`.
- **De las `*.ataque` versionadas solo cambia `clases-r1`,** en V-06 y V-07, como lo verifiqué en la corrección de T-49. Con las dos nuevas son **354** en el árbol.
- **`docs/DESIGN.md` y `CLAUDE.md`, cotejados de forma mecánica contra §E-01i.6 (líneas 505 a 517):** apliqué los textos literales a las versiones de `f67daa8` con un script.
  - **En `DESIGN.md`:**
    - (1) es una línea nueva al final de §7.3, después de «Control segmentado de dos botones en contexto opaco»;
    - (2) agrega el texto al final de la viñeta de ADMIN-01c, después de un espacio;
    - (3) es una subviñeta nueva después de «Dar de baja y restringir el acceso (ADMIN-01f)»;
    - (4) es una línea nueva al final de §7.35.
    - Los 4 cambios están ahí, y no hay nada más (4 líneas que entran y 1 que cambia).
  - **`CLAUDE.md`** sale igual byte a byte, con los 3 cambios. Hay una sola diferencia con el literal: un espacio antes de «(su aviso suma…)», que la oración necesita.
  - Describen lo construido: el control sin deslizamiento, el diálogo de borrar una grabación, «Grabaciones» y «Clases vinculadas» con la confirmación de cambiar de origen, y la frase del borrado de una clase. **Todo patrón visual nuevo de 01i quedó en `DESIGN.md`.**
- **Arbitraje (a), la sangría de «Borrar una grabación»: es correcta.**
  - El plan la pide «después de «Dar de baja y restringir el acceso»», que en §7.11 es una subviñeta (dos espacios) de «Diálogos del administrador», junto a sus hermanas «Borrar una clase archivada, con conteo».
  - Sin sangría saldría de ese grupo. El texto del plan cita la viñeta sin su sangría porque la cita en un bloque `>`.
- **Arbitraje (b), la marca «propuesta»: debe cambiar.**
  - `DESIGN.md` §11 dice: «Al aprobarlo el humano, la marca pasa a "propuesta aprobada (fecha)"; no se borra».
  - El humano aprobó DH-54 (a) y el texto el 2026-12-02.
  - De los cuatro textos, solo (1) lleva la marca; (2), (3) y (4) no la llevan.
  - El encabezado «### 7.35 Clases en vivo (propuesta (ENVIVO-01))» es anterior y no es de este encargo: no se toca.
  - **El reemplazo exacto** (el ancla aparece una sola vez en `docs/DESIGN.md`, línea 420):
    - el ancla «**Control segmentado entre vistas con su propia ruta (ENVIVO-01i, propuesta):**» pasa a:
> **Control segmentado entre vistas con su propia ruta (ENVIVO-01i, propuesta aprobada (2026-12-02)):**

### 3. Definición de terminado de 01i
- **El requisito:**
  - **RF-75:** «Salas» sigue igual, en el índice.
  - **RF-76:** vincular y quitar desde la pantalla, la confirmación al cambiar de origen y la vinculada que recibe las grabaciones.
  - **RF-77:** todas las grabaciones, con dónde se ven, el filtro de más de un año y «Borrar» solo para el administrador, que deja la grabación guardada en el proveedor (DH-28).
  - **RN-12:** el aviso de borrar una clase dice las grabaciones que se borran y las que se conservan.
  - **Lo diferido al MP4:** el tamaño, el estado de la copia, «Reintentar copia» y el espacio (§D-5 corregido).
- **Lo aprobado:**
  - DH-50 a DH-54, todas (a), en el código (lo comprobé en la verificación del resumen);
  - EI-01 a EI-37, literales y solo en `data.ts`, con P-03 en EI-35.
- **Las reglas de `CLAUDE.md` y `DESIGN.md`:**
  - tokens sin corchetes ni colores sueltos, con el control sin deslizamiento registrado en §7.3;
  - componentes de `components/ui/`;
  - guardas con ref en manejadores con nombre;
  - `enEspera` (119, C-50);
  - errores traducidos por `lib/errores-de-api.ts`, con un solo mensaje por envío;
  - regla 9;
  - el diálogo solo para el borrado destructivo, y en línea quitar un vínculo y cambiar de origen.
- **`lint`, `build` y `test` en verde.** Sin endpoints, sin migración, sin `infra/` ni configuración.

### 4. Arbitraje de lo pendiente
| Pendiente | Arbitraje y destino |
|---|---|
| El código antes que las pruebas (desviación del programador) | Registrada en la medición y como lección en §3. No cambia el resultado: cuatro mutaciones que sobrevivían se reforzaron, y el tester cubrió lo demás |
| M6, la redundancia mal declarada | Corregida en T-49: dos casos y la mutación N2. Queda como lección |
| Las recargas dobles sin caso en el plan | Cubiertas por VIVO-1I09 (g) y (h) y ATQ-1I-03. Queda como lección para el inventario del arquitecto (y la mía, en la revisión del plan) |
| El reemplazo de la marca de §7.3 | Antes del commit (punto 2) |
| Las dos llamadas a `sonner` con el mismo id | Aceptadas en la corrección de T-49: un solo aviso a la vista |

### 5. Para el cierre: textos listos para copiar
Cada ancla la comprobé contra el `docs/ESTADO.md` de hoy y aparece una sola vez. Un texto por cita.

#### (a) `docs/ESTADO.md`
**Línea «Última actualización»** (dos reemplazos):
- El ancla «(5611 líneas, SHA-256 `4f21775b…`, con las Enmiendas 1 a 9 y las enmiendas de arranque de 01d, de 01g2, de 01e, de 01e2, de 01g2b y de 01g2c)» pasa a:
> (6165 líneas, SHA-256 `beb6b4c8…`, con las Enmiendas 1 a 9 y las enmiendas de arranque de 01d, de 01g2, de 01e, de 01e2, de 01g2b, de 01g2c y de 01i)
- El ancla «01g2c («Ir a Recursos» sostiene «Grabaciones» a la vista) cerrada el 2026-12-02 con la revisión final del manager, APROBADO; siguen su comprobación humana y la enmienda de arranque de 01i**» pasa a:
> 01g2c cerrada, commit `f67daa8`; 01i («Grabaciones» y «Clases vinculadas» del administrador) cerrada el 2026-12-02 con la revisión final del manager, APROBADO; siguen las comprobaciones humanas de 01g2c y de 01i y la enmienda de arranque de 01d2**

**Sección 2, párrafo de ENVIVO** (un reemplazo):
- El ancla «**La comprobación humana de 01g2c (7 puntos) queda pendiente del humano** (`revision.md`, "Revisión final — ENVIVO-01g2c", 5 (c)). **Orden vigente:** 01g2c → 01i → 01d2 → Enmienda 10 (clases recurrentes) → adaptador del MP4 → cierre y PR final. **Sigue:** con el commit de 01g2c, su comprobación humana y la enmienda de arranque de 01i.» pasa a:
> 01g2c tiene commit: `f67daa8` (14 archivos). **La comprobación humana de 01g2c (7 puntos) sigue pendiente del humano** (`revision.md`, "Revisión final — ENVIVO-01g2c", 5 (c)). **Enmienda de arranque de 01i, aprobada por el humano el 2026-12-02** (sección `§E-01i`; el manager pidió una vuelta de corrección: M-01, vincular una clase que ya recibe de otra le cambiaba el origen sin aviso, y N-01, el control sin deslizamiento; DH-50 a DH-54, todas (a); textos EI-01 a EI-37, con P-03 en EI-35). **01i cerrada el 2026-12-02 con la revisión final del manager, APROBADO** (solo frontend, 29 archivos, sin backend ni migración): «En vivo» del administrador lleva arriba el control «Salas · Grabaciones · Clases vinculadas»; «Grabaciones» lista todas las grabaciones de la plataforma con dónde se ven, el filtro de más de un año y «Borrar» (sale de la plataforma y sigue en el proveedor); «Clases vinculadas» permite vincular una clase a su origen, con una confirmación si ya recibía de otra, y quitar el vínculo; el aviso de borrar definitivamente una clase suma las grabaciones que se borran y las que se conservan. Recorrido: ronda 0 sin C-n, ronda 0 bis (C-50 y C-51), r1 ROTO (T-49, baja: con las dos listas de «Clases vinculadas» fallando en la misma recarga, el aviso de las clases tapaba el de la tabla) y r2 RESISTE. Suite completa del manager: frontend 429 archivos y 10070 casos, `lint` y `build` en verde; el backend no cambió; 354 `*.ataque`. Con autorización del humano: `docs/DESIGN.md` (§7.3, §7.11 y §7.35) y `CLAUDE.md`. **La comprobación humana de 01i (7 puntos) queda pendiente del humano** (`revision.md`, "Revisión final — ENVIVO-01i", 5 (c)). **Orden vigente:** 01i → 01d2 → Enmienda 10 (clases recurrentes) → adaptador del MP4 → cierre y PR final. **Sigue:** con el commit de 01i, las comprobaciones humanas de 01g2c y de 01i y la enmienda de arranque de 01d2.

**§3, destinos que cambian** (solo la celda de "Destino"; cada fila por su inicio):
- Fila «| ENVIVO-01g2 (para la enmienda de 01i)»:
> **Hecho en 01i (2026-12-02), commit de 01i:** `claveGrabacionesAdmin(antiguedad)` cuelga de `CLAVE_PREFIJO_DE_GRABACIONES` con el segmento fijo `"admin"`; la lápida invalida de una vez la lista del administrador y las de cada clase
- Fila «| ENVIVO-01e (para la enmienda de 01i)»:
> **Hecho en 01i (2026-12-02), commit de 01i:** (1) la tabla se ordena por nombre en la pantalla (DH-50 a), con `limite=100`; (2) las «sin sesión» se ven y se borran desde «Grabaciones» (punto 2 de la comprobación de 01i); (3) el aviso de borrar una clase suma las dos cifras (EI-33, DH-51 a); (4) vincular, quitar y el borrado marcan viejas las claves de grabaciones y de vínculos (§E-01i.2)
- Fila «| ENVIVO-01e2 (para la enmienda de 01i)»:
> **Planeada en 01i:** es el punto 4 de la comprobación humana de 01i (`revision.md`, "Revisión final — ENVIVO-01i", 5 (c))
- Fila «| ENVIVO-01d: documentos que se actualizan al cierre del tramo de grabaciones (01i)»:
> **Por DH-52 (a) (2026-12-02), el cierre de ENVIVO**, con los textos que deja escritos `plan.md` §E-01i.4. `docs/DESIGN.md` y `CLAUDE.md` ya se actualizaron en 01i

**§3, filas nuevas** (al final de la tabla, una por línea):
> | ENVIVO-01i: su comprobación humana (7 puntos, `revision.md`, "Revisión final — ENVIVO-01i", 5 (c)), con la API, el worker y Vite, después del commit. Sin borrar la única grabación real del humano | El humano | `plan.md`, §E-01i.5 |
> | ENVIVO-01i (R-46): dos clases activas con el mismo nombre se ven iguales en «Vincular» | El encargo de UX, si el uso lo pide | `plan.md`, §E-01i.5 |
> | ENVIVO-01i (R-47, R-51, R-52 y DH-50): con más de 100 vínculos o de 100 clases activas, la pantalla reacomoda las filas y las opciones al pedir más, y la confirmación de cambiar de origen puede no saber el origen actual (dice EI-35); un orden del servidor por nombre pediría un índice (migración, con PARADA) | Sin destino mientras no haya tantos | `plan.md`, §E-01i.5 y §E-01i.7 |
> | ENVIVO-01i (§D-5 corregido): el tamaño, el estado de la copia, «Reintentar copia» y las cifras de espacio de «Grabaciones» del administrador | La subentrega del adaptador del MP4 | `plan.md`, §E-01i.1 |
> | Guardas que una mutación no tumba (lección de ENVIVO-01i, M6): antes de declarar redundante una guarda, el programador busca el estado vecino que la alcanza (aquí, la lista que cambia con la confirmación abierta); si existe, escribe el caso. F7 de 01g2c era inalcanzable; M6 no lo era | El programador, en las próximas subentregas | `revision.md`, "Verificación del resumen — ENVIVO-01i" y su corrección de T-49 |
> | Las pruebas en rojo primero (lección de ENVIVO-01i): el programador escribió el código antes que las pruebas; cuatro mutaciones sobrevivían y hubo que reforzar sus casos | El programador, en las próximas subentregas | `revision.md`, "Verificación del resumen — ENVIVO-01i" |
> | Inventario de la matriz (lección de ENVIVO-01i, T-49): en una vista que recarga dos lecturas a la vez, el plan pide las cuatro combinaciones de fallo también en la **recarga con datos** y en los dos órdenes de llegada, no solo en la primera carga | Las próximas enmiendas (el arquitecto); la revisión del plan (el manager) | `reporte-tester.md`, "ENVIVO-01i · Ronda 1" |

**§4, decisiones** (sub-viñeta nueva, después de la que empieza con «  - **Enmienda de arranque de 01g2c y 01g2c»):
>   - **Enmienda de arranque de 01i y 01i (2026-12-02), por escrito:** la enmienda, aprobada tras su corrección (M-01 y N-01 a N-04 del manager); DH-50 (a), la tabla de vínculos por nombre en la pantalla; DH-51 (a), la frase de las grabaciones siempre, también con 0 y 0; DH-52 (a), ESSENTIALS, ARCHITECTURE y PRD al cierre de ENVIVO; DH-53 (a), confirmar antes de cambiar el origen de una clase vinculada; DH-54 (a), el control sin deslizamiento, como excepción registrada a §7.3; los textos EI-01 a EI-37, con P-03 en EI-35; los cuatro cambios de `docs/DESIGN.md` y los tres de `CLAUDE.md`, transcritos al cierre; y Docker y red del 2026-12-02, «docker encedido y red de casa», que 01i no usó (solo frontend).

**§6, medición** (bloque nuevo, antes de la línea que empieza con «**Medición en ENVIVO-01g2c** (»):
> **Medición en ENVIVO-01i** (datos del manager en `docs/trabajo/ENVIVO-01-clases-en-vivo/revision.md`, "Revisión final — ENVIVO-01i (2026-12-02)"). `programador` en `opus`, esfuerzo `medium` (el agente de frontend de 01g2 a 01g2c).
>
> | Concepto | Valor |
> |---|---|
> | Rondas del tester | r0 (sin C-n), r0 bis (C-50 y C-51), r1 **ROTO** (T-49, baja) y r2 **RESISTE**. Son 2 rondas de ataque |
> | Rondas extra por hermanos o estados vecinos | **0.** T-49 salió en la primera ronda, en el punto de ataque 2 que el manager dejó por el hueco de las recargas dobles; la corrección revisó sus hermanos y estados vecinos, y la r2 no encontró nada |
> | Resúmenes devueltos | 0 de 2 (la implementación y la corrección de T-49) |
> | PARADAS | 0 |
> | Correcciones del plan | La enmienda de arranque, **1 vuelta** (M-01: S-I2 era una decisión del humano; N-01: el control sin deslizamiento debía ser una DH; N-02 a N-04), y después P-03 y el orden de los pasos (ronda 0 sin C-n y ronda 0 bis después del programador; una contradicción que encontró el arquitecto). El plan pasó de 5611 a 6108, 6162 y 6165 líneas |
> | Decisiones llevadas al humano | DH-50 a DH-54, todas las recomendadas; EI-01 a EI-37; los cuatro cambios de `DESIGN.md` y los tres de `CLAUDE.md`. Docker y red del día, sin usar |
> | Reglas nuevas | ninguna. Tres filas de lección en §3: las guardas que una mutación no tumba (M6), las pruebas en rojo primero y las cuatro combinaciones en la recarga |
> | Interrupciones | **2 hoy por el límite de uso:** el manager, en la verificación del resumen de 01g2c (ya contada en su medición) y en esta revisión final; las dos se reanudaron sin nada a medias |
> | Desviaciones de proceso | **Mías (1):** en la revisión del plan no vi que la matriz pedía las cuatro combinaciones de fallo solo en la primera carga, y no en la recarga con datos; lo vi en la verificación del resumen y el tester lo rompió (T-49). **Del programador (2):** escribió el código antes que las pruebas, contra el paso 3 del plan; y declaró redundante la guarda M6, que no lo era (corregido en T-49). **Del arquitecto (1):** el orden de los pasos contradecía «ronda 0 sin C-n»; lo corrigió él mismo antes de programar. **Del orquestador:** ninguna; en las transcripciones agregó el espacio que la oración pedía y la sangría de sus hermanas |
> | Incidentes | ninguno |

#### (b) Otros documentos
- **`docs/DESIGN.md`:** el reemplazo de la marca del punto 2.
- **Nada más.** ESSENTIALS, ARCHITECTURE y PRD esperan al cierre de ENVIVO (DH-52 (a)), con los textos de §E-01i.4.

#### (c) La comprobación humana de 01i
Son 7 puntos y máximo 10 minutos, después del commit. La hace el humano en su navegador, en desarrollo y como administrador; ningún agente abre un navegador.

**La única grabación real (la del 26 de noviembre) no se borra.** El punto 2 abre el diálogo y lo cancela. Si en «Grabaciones» aparece una con «Ninguna clase: su clase se borró» (las de `campus_dev` del tramo entre 01d y 01e), esa sí se puede borrar de verdad.

**Antes, y fuera de los 10 minutos:**
- **Las clases:**
  - **A**, la clase de prueba con la grabación del 26 de noviembre;
  - **B** y **C**, otras dos clases activas, de prueba, sin vínculo;
  - un alumno inscrito en B.
- **Los servidores.** Los levanta el humano, en una sola copia de trabajo:
  - los servicios de `infra/` (`docker compose up -d`, desde `infra/`; PostgreSQL y MinIO);
  - la API (`npm run dev` en `backend/`);
  - **el worker** (`npm run dev:worker` en `backend/`, para copiar el adjunto del punto 4);
  - el frontend (`npm run dev` en `frontend/`, `http://127.0.0.1:5173`).

**Los 7 puntos:**
1. **«En vivo» del administrador:**
   - arriba, «Salas · Grabaciones · Clases vinculadas». Con Tab y Enter, pasa por las tres: el foco se queda en la opción pulsada;
   - a 360 px (el modo de dispositivo del navegador), el control se desplaza dentro de sí y la página no se desplaza en horizontal.
2. **«Grabaciones»:**
   - la del 26 de noviembre aparece con su fecha, su duración y «Se ve en: A»;
   - «Mostrar: Las de más de un año» dice que no hay;
   - «Borrar» de la grabación real: el aviso dice «Dejará de verse en A.» y «No se puede deshacer. En el proveedor de clases en vivo sigue guardada.». Pulsa **«Cancelar»**: el foco vuelve a su «Borrar».
   - Si hay una «sin sesión», bórrala con «Sí, borrar grabación»: sale de la lista.
3. **«Clases vinculadas»: «Clase que recibe» B, «Clase de origen» A, «Vincular».**
   - Sale «Clase vinculada.», y la tabla muestra B ← A.
   - En «Recursos» › «Grabaciones» de B (como admin o como el alumno de B) aparece la grabación de A.
   - En «Grabaciones» del administrador dice «Se ve en: A y B».
4. **(El punto de 01e2.)** En «Recursos» de A, como admin, publica un recurso de aprendizaje con un adjunto.
   - En «Recursos» de B aparece la copia, firmada «Administración».
   - Unos minutos después, descarga su adjunto desde B.
5. **Cambiar de origen:** elige otra vez B y, como origen, C, y pulsa «Vincular».
   - Sale, en el mismo formulario: «B recibe hoy de A. Si la vinculas a C, dejará de recibir lo nuevo de A y conservará lo que ya recibió.», con el foco en «No cambiar».
   - Con el foco en un campo, pulsa Enter: no pasa nada.
   - Pulsa «No cambiar»: el foco vuelve a «Vincular» y la tabla sigue con B ← A.
6. **«Quitar vínculo» de B, y «Sí, quitar vínculo»:** la fila sale, y en «Recursos» de B la grabación y la copia del recurso siguen.
7. **Archiva B y ábrela en «Borrar definitivamente»:**
   - debajo de la consecuencia de siempre, un párrafo aparte: «Se borrarán de la plataforma 0 grabaciones que solo muestra esta clase y se conservará 1 grabación que también muestra otra clase.»;
   - pulsa «Cancelar» y restaura B (o bórrala, si es solo de prueba).

**Si un punto falla:**
- **1:** si el foco cae fuera de la opción o la página se desplaza en horizontal, se anota con el ancho. Va al arquitecto.
- **2:** si el diálogo no dice dónde se ve o qué pasa en el proveedor, es un defecto de texto. Si el foco no vuelve, va al arquitecto. **Nunca se confirma el borrado de la grabación real.**
- **3 y 6:** si la tabla no cambia o la grabación no aparece o desaparece en B, se anota la hora y va al arquitecto antes del PR.
- **4:**
  - si la copia no aparece en B, es de 01e2;
  - si el adjunto no se descarga a los 10 minutos con el worker encendido, se anota y el orquestador revisa el log del worker (`COPIAR_OBJETOS`) antes del PR.
- **5:** si Enter manda la petición o la confirmación no aparece, es un defecto: va al arquitecto.
- **7:** si las cifras no son 0 y 1 con B vinculada antes a A, se anotan las del aviso y va al arquitecto.

**Lo demás queda «no verificado por decisión del humano, cubierto por pruebas automáticas»:**
- los errores y las frases de recuperación;
- los cursores y «Ver más»;
- más de 100 vínculos o clases;
- el foco en cada forma en que desaparece un control;
- las marcas de otros módulos;
- los textos fuera de contrato.

#### (d) Mensaje de commit propuesto
Van las 29 de "Se toca" (con `docs/DESIGN.md`, ya con el reemplazo de la marca, y `CLAUDE.md`), las dos `*.ataque` nuevas del tester, la de C-50 y C-51, y los archivos del encargo en `docs/trabajo/ENVIVO-01-clases-en-vivo/`, más `docs/ESTADO.md`. `docs/trabajo/DEPLOY-investigacion-vps.md` sigue fuera.
```
feat(envivo): ENVIVO-01i, «Grabaciones» y «Clases vinculadas» del administrador

«En vivo» del administrador suma el control «Salas · Grabaciones · Clases vinculadas» en una ruta de
diseño (sin deslizamiento, DH-54 a). «Grabaciones» lista todas las grabaciones con dónde se ven,
el filtro de más de un año en la URL y «Borrar» con su diálogo (sale de la plataforma y sigue en el
proveedor, DH-28). «Clases vinculadas» vincula una clase a su origen, con las opciones y la tabla
por nombre (DH-50 a) y una confirmación en línea si ya recibía de otra (DH-53 a), y quita el
vínculo. El aviso de borrar definitivamente una clase suma las grabaciones que se borran y las que
se conservan (DH-51 a). Editar, archivar, restaurar o borrar una clase marcan viejo ["envivo"].
Solo frontend, sin servidor ni migración. DESIGN.md §7.3, §7.11 y §7.35; CLAUDE.md. C-50 y C-51.
Tester: r1 ROTO (T-49), r2 RESISTE.
```

#### (e) Resumen para el humano (máximo 15 líneas)
> **ENVIVO-01i, cerrada (manager: APROBADO).**
> 1. «En vivo» tiene arriba tres opciones: «Salas», «Grabaciones» y «Clases vinculadas».
> 2. En «Grabaciones» ves todas las grabaciones, dónde se ven y las de más de un año; «Borrar» las quita de la plataforma y siguen en el proveedor.
> 3. En «Clases vinculadas» vinculas una clase a su clase de origen, con las listas por nombre, y quitas el vínculo; si la clase ya recibía de otra, primero te pregunta (DH-53).
> 4. El aviso de borrar definitivamente una clase dice cuántas grabaciones se borran y cuántas se conservan.
> 5. El tester encontró un detalle de avisos: si fallaban a la vez las dos listas de «Clases vinculadas», el aviso equivocado quedaba arriba. Se corrigió, y la segunda ronda no encontró nada.
> 6. Pruebas completas de la pantalla, en verde: 429 archivos y 10070 casos. El servidor no cambió.
> 7. Quedan dos comprobaciones tuyas: la de 01g2c (7 puntos) y la de 01i (7 puntos, con la API, el worker y Vite; punto 5 (c)). En la de 01i no se borra tu única grabación real: solo se abre el aviso y se cancela.
> 8. Sigue la enmienda de arranque de 01d2.

### Lo que no pude verificar
- **Todo lo que exige un navegador:**
  - el control a 360 px y con el teclado real;
  - el borrado y la vinculación contra la base de desarrollo;
  - la copia del adjunto por el worker y su descarga;
  - el aviso de borrar una clase con datos reales.
  - Va a la comprobación humana (5 (c)).
- **Las tres pruebas del backend que recorren `frontend/src`:** sin Docker, solo comprobé sus patrones.
- **`origin/main`:** no hice `git fetch`.
