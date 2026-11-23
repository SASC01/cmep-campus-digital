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
