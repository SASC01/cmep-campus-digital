# Resumen del programador — ENVIVO-01a (retiro de LiveKit, configuración, puerto, adaptador, doble y script)

Fecha: 2026-11-17. Rama `feat/envivo-01-clases-en-vivo`, base `21de3c3`. Plan: `plan.md` (1345 líneas, SHA-256 `0e4b55d0…`), con §E2 > §E1 > resto, y F-01 de `revision.md` (410–421).

```
Plan: docs/trabajo/ENVIVO-01-clases-en-vivo/plan.md (subentrega 01a; paso 2 de "Pasos de implementación")
Pasos completados: 8 de 8 del paso 2 (config → core → adapters/live → doble → script → retiro de LiveKit y .env.example → adapters/README → envivo-sin-livekit)
Archivos creados / modificados: 23 (11 modificados, 2 borrados, 10 nuevos), todos en "Se toca"; lista abajo
Verificación: lint backend y frontend, test de los módulos tocados y las vigiladas, build backend y frontend: en verde (comandos y últimas líneas abajo); prisma validate n/a
Hallazgos atendidos: n/a (primera entrega)
Desviaciones del plan: ninguna de alcance; decisiones y dudas en "Desviaciones, decisiones y dudas"
```

## 1. Verificación (comando exacto y última línea)

| Qué | Comando (carpeta) | Última línea de la salida |
|---|---|---|
| lint backend | `npm run lint` (`backend/`), salida 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| test backend (módulos tocados + vigiladas) | `npx vitest run src/config src/adapters/live src/scripts test/envivo-sin-livekit.test.ts test/api-real.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/guarda-clase-r1.ataque.test.ts test/guarda-clase-r2.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/temas-01a-r3.ataque.test.ts` (`backend/`), salida 0 | `Test Files  17 passed (17)` · `Tests  196 passed (196)` |
| build backend | `npm run build` (`backend/`), salida 0 | `> tsc -p tsconfig.json` |
| lint frontend | `npm run lint` (`frontend/`), salida 0 | `> tsc -b` |
| build frontend | `npm run build` (`frontend/`), salida 0 | `✓ built in 1.43s` |
| test frontend | `npx vitest run src/services` (`frontend/`), salida 0 | `Test Files  7 passed (7)` · `Tests  59 passed (59)` |
| prisma validate | n/a (no se tocó el esquema) | — |

- `src/core/envivo` no tiene pruebas: `proveedor.ts` solo declara tipos (el puerto).
- Las ocho vigiladas de 01a están dentro de la corrida de arriba: `config/env.ataque.test.ts` y `config/correo.test.ts` (en `src/config`), `api-real.ataque`, `arquitectura-cuentas-r1.ataque`, `guarda-clase-r1.ataque`, `guarda-clase-r2.ataque`, `higiene-de-pruebas.integracion` y `temas-01a-r3.ataque`. Ninguna se puso roja.
- No corrí las suites completas (las corre el manager al cerrar, también la del frontend por N-17). Ninguna suite corrió a la vez que otra.
- No corrí `npm run envivo:comprobar` ni nada que llame al proveedor. Solo comprobé el arranque del script **sin** `--env-file` (no lee `backend/.env`) y sin red: `npx tsx src/scripts/comprobar-bbb.ts version` con `DATABASE_URL` y `JWT_SECRET` ficticias y sin `BBB_*` imprime «Faltan BBB_URL y BBB_SECRET en backend/.env…» (salida 1); con `BBB_*` ficticias (`https://aula.invalid/…`) y sin subcomando imprime el uso (salida 1), sin ninguna petición.

## 2. Conteos

- Comando: `npx vitest list src/config/env.test.ts src/config/envivo.test.ts src/adapters/live/bbb.test.ts src/scripts/comprobar-bbb.test.ts test/envivo-sin-livekit.test.ts` (`backend/`) → **97** casos; con `grep -ac "VIVO-1A"` sobre esa salida → **75** casos nuevos (los otros 22 son los de siempre de `env.test.ts`).
- Por archivo (de la misma lista): `env.test.ts` 34 (22 de antes + **12** nuevos al final), `envivo.test.ts` **3**, `bbb.test.ts` **37**, `comprobar-bbb.test.ts` **18**, `envivo-sin-livekit.test.ts` **5**.
- Por id (`grep -a "VIVO-1A<nn>" | wc -l` sobre esa salida): 1A01 12 · 1A02 3 · 1A03 4 · 1A04 2 · 1A05 3 · 1A06 1 · 1A07 2 · 1A08 12 · 1A09 8 · 1A11 2 · 1A12 3 · 1A13 3 · 1A14 11 · 1A15 2 · 1A16 7. Total 75.

## 3. Pruebas requeridas de 01a → archivo y título exacto

Títulos copiados de `npx vitest list` (sin el `describe`). `B` = `backend/src/adapters/live/bbb.test.ts`; `C` = `backend/src/config/env.test.ts`; `E` = `backend/src/config/envivo.test.ts`; `S` = `backend/src/scripts/comprobar-bbb.test.ts`; `L` = `backend/test/envivo-sin-livekit.test.ts`.

**VIVO-1A01** (`C`, describe «validarEnv: clases en vivo (VIVO-1A01)»):
- «VIVO-1A01: BBB_URL sin BBB_SECRET falla con un mensaje para BBB_SECRET, sin valores»
- «VIVO-1A01: BBB_SECRET sin BBB_URL falla con un mensaje para BBB_URL, sin valores»
- «VIVO-1A01: las dos juntas pasan, también en production con https»
- «VIVO-1A01: ninguna de las dos pasa en development y en production (DH-18 a)»
- «VIVO-1A01: BBB_URL= y BBB_SECRET= vacías (o de solo espacios) cuentan como ausentes (N-14)» (la validación pasa: con eso la API arranca; `app.ts` no se toca en 01a)
- «VIVO-1A01: http:// pasa fuera de production y falla en production, sin repetir la URL»
- «VIVO-1A01: BBB_URL que no es http(s) falla sin repetir su valor»
- «VIVO-1A01: un secreto de 15 caracteres falla y uno de 16 pasa, sin repetir el valor»
- «VIVO-1A01: BBB_CHECKSUM fuera del enum falla; sha1, sha256, sha384 y sha512 pasan»
- «VIVO-1A01: ENVIVO_CUPO_POR_SALA 1 y 301 fallan; 2 y 300 pasan»
- «VIVO-1A01: GRABACION_TAMANO_MAXIMO_MB 0 y 20481 fallan; 1 y 20480 pasan»
- «VIVO-1A01: sin variables de clases en vivo, el esquema no les pone valor por omisión»
- El centinela (`centinela-de-envivo-9f3a`) va en los valores de cada caso de rechazo y se afirma que ningún mensaje lo contiene.

**VIVO-1A02** (`E`):
- «VIVO-1A02: sin BBB_URL ni BBB_SECRET devuelve null, aunque vengan las demás variables»
- «VIVO-1A02: con la cuenta y sin las demás, pone los valores por omisión (sha256, 50, 4096)»
- «VIVO-1A02: con la cuenta y las demás, usa los valores dados»

**VIVO-1A03** (`B`; vectores calculados aparte con `node:crypto` y cotejados con `sha256sum` sobre el texto literal, escritos como hex en la prueba):
- «VIVO-1A03: el checksum de create coincide con el vector en sha1»
- «VIVO-1A03: el checksum de join coincide con el vector en sha1»
- «VIVO-1A03: el checksum de create coincide con el vector en sha256»
- «VIVO-1A03: el checksum de join coincide con el vector en sha256»

**VIVO-1A04** (`B`):
- «VIVO-1A04: BBB_URL con o sin /api y con o sin barra final dan la misma URL»
- «VIVO-1A04: espacios, acentos, &, = y ' se codifican igual en la consulta y en el checksum»

**VIVO-1A05** (`B`):
- «VIVO-1A05: manda meetingID, name, grabación automática sin control, micrófono apagado, cámaras solo al moderador y maxParticipants = cupo + 3»
- «VIVO-1A05: es idempotente: un duplicateWarning es éxito y devuelve el createTime del aula abierta»
- «VIVO-1A05: un create sin createTime es una respuesta que no se entiende: 503»

**VIVO-1A06** (`B`): «VIVO-1A06: firma en local: role MODERATOR o VIEWER, fullName, userID, meetingID y createTime, sin llamar a fetch»

**VIVO-1A07** (`B`):
- «VIVO-1A07: lee running, participantCount, moderatorCount y createTime»
- «VIVO-1A07: notFound es una sala cerrada con cero participantes»

**VIVO-1A08** (`B`, describe «adapters/live/bbb: fallas del proveedor (VIVO-1A08)»):
- «VIVO-1A08: red caída ⇒ 503 ENVIVO_NO_DISPONIBLE sin URL, secreto ni checksum»
- «VIVO-1A08: HTTP 500 ⇒ 503 ENVIVO_NO_DISPONIBLE sin URL, secreto ni checksum»
- «VIVO-1A08: XML ilegible ⇒ 503 ENVIVO_NO_DISPONIBLE sin URL, secreto ni checksum»
- «VIVO-1A08: texto que no es XML ⇒ 503 ENVIVO_NO_DISPONIBLE sin URL, secreto ni checksum»
- «VIVO-1A08: XML sin returncode ⇒ 503 ENVIVO_NO_DISPONIBLE sin URL, secreto ni checksum»
- «VIVO-1A08: returncode=FAILED ⇒ 503 ENVIVO_NO_DISPONIBLE sin URL, secreto ni checksum»
- «VIVO-1A08: una bomba de entidades en el XML (no se expande y el createTime no es un número) ⇒ 503 ENVIVO_NO_DISPONIBLE sin URL, secreto ni checksum»
- «VIVO-1A08: getMeetingInfo con FAILED distinto de notFound ⇒ 503»
- «VIVO-1A08: tiempo agotado: cada llamada pide una señal de 5 s y, si vence, responde 503»
- «VIVO-1A08: sin limiteDeTiempo inyectado, la llamada lleva una señal (AbortSignal.timeout)»
- «VIVO-1A08: la causa registrable dice solo la llamada y el messageKey»
- «VIVO-1A08: un messageKey que no es un identificador no pasa a la causa»

**VIVO-1A09** (`B`, describe «adapters/live/bbb: grabaciones, función interna del script (VIVO-1A09)»). **Cubierta sobre la función interna `crearComprobacionesBbb(…).listarGrabaciones`, no sobre el puerto** (ver §6, D-1):
- «VIVO-1A09: varias grabaciones, con sus fechas, estado y formatos»
- «VIVO-1A09: una sola grabación con un solo formato (sin arreglo en el XML)»
- «VIVO-1A09: ninguna (noRecordings) da una lista vacía»
- «VIVO-1A09: las entidades &amp; de las URL se decodifican»
- «VIVO-1A09: miles de &amp; en una respuesta se decodifican sin pasar el límite de entidades»
- «VIVO-1A09: manda offset y limit»
- «VIVO-1A09: más de 50 meetingID o recordID en una llamada es un error de programación, sin red»
- «VIVO-1A09: un id con coma no se manda (la coma separa la lista del proveedor)»

**VIVO-1A10:** retirada por la Enmienda 1 (N-32; `verificarAvisoDeGrabacion` va entero a DEPLOY). **Sin caso ni código**; `adapters/live/aviso.ts` no existe.

**VIVO-1A11** (`B`, describe «adapters/live/index: sin configuración (VIVO-1A11)»):
- «VIVO-1A11: crearProveedorDeAula(null): toda operación lanza 503 ENVIVO_NO_DISPONIBLE»
- «VIVO-1A11: con configuración, crearProveedorDeAula usa BigBlueButton con el fetch dado»

**VIVO-1A12** (`B`, describe «test/proveedor-de-aula-en-memoria: el doble cumple el contrato del puerto (VIVO-1A12)»):
- «VIVO-1A12: abrir, consultar y entrar; registra cada llamada; abrir dos veces es idempotente»
- «VIVO-1A12: el estado de una sala se configura y cada operación puede fallar con 503»
- «VIVO-1A12: antesDeAbrirSala retiene la apertura hasta que la prueba la suelta»
- «Grabaciones configurables» del texto de VIVO-1A12: **no cubierta en 01a**, porque el puerto de 01a no tiene grabaciones (N-13); el doble las suma con `grabacionesPublicadas` en 01d (§6, D-2).

**VIVO-1A13** (`L`; lee por ruta explícita `infra/docker-compose.yml`, `infra/.env.example` y `eslint.config.mjs`, recorre solo `backend/src` y `frontend/src` sin `.env*` ni el cliente generado, y usa `existsSync` por ruta, sin listar `infra/`):
- «VIVO-1A13: no aparece en infra/docker-compose.yml, infra/.env.example ni eslint.config.mjs»
- «VIVO-1A13: no aparece en ningún archivo de backend/src ni de frontend/src»
- «VIVO-1A13: infra/livekit/ y su configuración ya no existen; services/liveService.ts tampoco»

**VIVO-1A14** (`S`, describe «scripts/comprobar-bbb (VIVO-1A14)»; centinelas de §E1.7: el host `centinela-host.prueba` es el de `BBB_URL` y está en todas las URL de las respuestas falsas, la consulta `?centinela=1` y el secreto `secreto-centinela-del-script-01`):
- «VIVO-1A14: version pide la raíz de la API sin firmar e imprime la versión, sin URL»
- «VIVO-1A14: firma llama a getMeetings firmado e imprime el resultado y el algoritmo, sin URL»
- «VIVO-1A14: crear abre una sala campus-prueba- e imprime un solo enlace, de moderador, y ningún otro checksum»
- «VIVO-1A14: grabaciones imprime recordID, estado, fechas y la forma de cada ruta, sin host ni consulta»
- «VIVO-1A14: video hace un GET con Range: bytes=0-1023, sin cookies ni redirección automática, e imprime el resultado sin URL»
- «VIVO-1A14: video rechaza un formato de un host distinto del de BBB_URL sin pedirlo»
- «VIVO-1A14: video sigue una redirección al mismo host y lo informa»
- «VIVO-1A14: video no sigue una redirección a otro host y lo informa»
- «VIVO-1A14: video se detiene en el tercer salto»
- «VIVO-1A14: ningún subcomando imprime el secreto, ni cuando el proveedor falla»
- «VIVO-1A14: sin subcomando o con uno desconocido imprime el uso y no llama al proveedor»

**VIVO-1A15** (`L`, describe «test/setup.ts no deja la cuenta de BigBlueButton en las pruebas (VIVO-1A15)»):
- «VIVO-1A15: en este proceso de prueba no existen BBB_URL ni BBB_SECRET»
- «VIVO-1A15: con BBB_URL y BBB_SECRET puestas antes de cargar test/setup.ts, después no existen»

**VIVO-1A16** (`S`, describe «scripts/comprobar-bbb: borrar (VIVO-1A16)»; con F-01):
- «VIVO-1A16: borrar firma deleteRecordings con el recordID de una grabación de prueba e informa el returncode, sin URL ni checksum»
- «VIVO-1A16: borrar informa «borrada: no» y el returncode cuando el proveedor no la borra»
- «VIVO-1A16 (F-01): borrar se niega con NODE_ENV=production, sin llamar al proveedor» (F-01, condición 1)
- «VIVO-1A16 (F-01): una grabación cuya reunión no empieza con campus-prueba- no se borra» (F-01, condiciones 2 y 3: no llama a `deleteRecordings` e imprime «borrada: no (no es una grabación de prueba)»)
- «VIVO-1A16 (F-01): un recordID que el proveedor no conoce no se borra»
- «VIVO-1A16 (F-01): si getRecordings devuelve otro recordID (prefijo), no se borra»
- «VIVO-1A16: un recordID con coma u otro separador no llega al proveedor»

## 4. Archivos tocados contra "Se toca"

`git status --short --untracked-files=all`, filtrado a lo mío: **23 archivos** (11 modificados, 2 borrados, 10 nuevos). La lista vigente de 01a (plan 1007–1034 con §E1.7: 24 − `aviso.ts` − `aviso.test.ts` + `test/setup.ts`) tiene 23 entradas: coinciden una a una.

| # | Archivo | Estado |
|---|---|---|
| 1 | `infra/docker-compose.yml` | M (sale el servicio `livekit`) |
| 2 | `infra/livekit/livekit.dev.yaml` | D (`git rm`; la carpeta `infra/livekit/` ya no existe) |
| 3 | `infra/.env.example` | M (sale el bloque `LIVEKIT_*`, sus 9 líneas) |
| 4 | `eslint.config.mjs` | M (`livekit-server-sdk` → `fast-xml-parser` en `libreriasDeInfraestructura`) |
| 5 | `README.md` | M (guía sin LiveKit; frase del contenedor huérfano de §E1.10; `BBB_URL`/`BBB_SECRET` solo en `backend/.env`; `npm run envivo:comprobar`) |
| 6 | `backend/.env.example` | M (bloque de clases en vivo, literal de plan 912–925) |
| 7 | `backend/package.json` | M (script `envivo:comprobar`; `fast-xml-parser` `^5.11.2`) |
| 8 | `package-lock.json` | M (1 línea) |
| 9 | `backend/src/config/env.ts` | M |
| 10 | `backend/src/config/env.test.ts` | M (solo 12 casos nuevos al final; ningún caso existente cambia) |
| 11 | `backend/src/config/envivo.ts` | nuevo |
| 12 | `backend/src/config/envivo.test.ts` | nuevo |
| 13 | `backend/src/core/envivo/proveedor.ts` | nuevo (solo `abrirSala`, `enlaceDeEntrada`, `estadoDeLaSala`, con las formas de N-22) |
| 14 | `backend/src/adapters/live/bbb.ts` | nuevo |
| 15 | `backend/src/adapters/live/index.ts` | nuevo |
| 16 | `backend/src/adapters/live/bbb.test.ts` | nuevo |
| 17 | `backend/src/adapters/README.md` | M (lista de librerías y sección `live`) |
| 18 | `backend/src/scripts/comprobar-bbb.ts` | nuevo |
| 19 | `backend/src/scripts/comprobar-bbb.test.ts` | nuevo |
| 20 | `backend/test/proveedor-de-aula-en-memoria.ts` | nuevo |
| 21 | `backend/test/envivo-sin-livekit.test.ts` | nuevo |
| 22 | `backend/test/setup.ts` | M (borra `BBB_URL` y `BBB_SECRET`, con su comentario) |
| 23 | `frontend/src/services/liveService.ts` | D (`git rm`) |

- Antes de borrar los dos archivos los leí y busqué referencias fuera de `docs/` (Grep con exclusión de `**/.env*`): `livekit.dev.yaml` solo lo montaba `infra/docker-compose.yml` (que deja de hacerlo); `liveService.ts` no lo importaba nadie (solo se nombraba a sí mismo).
- `git rm` dejó los dos borrados en el índice; no hay commit.
- **No toqué** `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE-ESSENTIALS.md`, `docs/ARCHITECTURE.md`, `.claude/agents/tester.md` ni `docs/ESTADO.md`. Aparecen modificados en `git status` desde mi primera instalación de la dependencia (al empezar, solo estaba `docs/ESTADO.md`): los está transcribiendo el orquestador. Tampoco toqué nada de "No se toca" (`app.ts`, `server.ts`, `worker.ts`, `middleware/`, `adapters/auth`, `adapters/db`, `schema.prisma`, `shared/`, ninguna `*.ataque`, `config/env.ataque.test.ts`, el resto de `infra/`, `.claude/`).
- Las pruebas normales existentes: ninguna cambió (lista cerrada del plan: ninguna).

## 5. Mutaciones (copia previa, un solo cambio en un ancla única, restauración y comparación byte a byte)

Todas en archivos de "Se toca"; ninguna en "No se toca". El guion (`scratchpad/envivo01/mutar.py`) copia el archivo, cuenta que el ancla aparezca **una** vez, aplica el cambio, corre la prueba, restaura desde la copia y compara con `filecmp.cmp(..., shallow=False)`. Las 15 quedaron «restaurado idéntico: True».

| Id | Archivo y ancla → cambio | Lo que cayó |
|---|---|---|
| M1 | `config/env.ts`: `if (env[url] !== undefined && env[secreto] === undefined) {` → `if (false) {` (juntas o ninguna, lado del secreto) | «VIVO-1A01: BBB_URL sin BBB_SECRET falla…» y «…vacías (o de solo espacios) cuentan como ausentes (N-14)» |
| M2 | `config/env.ts`: `if (env[secreto] !== undefined && env[url] === undefined) {` → `if (false) {` (lado de la URL) | «VIVO-1A01: BBB_SECRET sin BBB_URL falla…» |
| M3 | `config/env.ts`: `if (new URL(env.BBB_URL).protocol === "https:") return` → `return` (`http://` en production) | «VIVO-1A01: http:// pasa fuera de production y falla en production…» |
| M4 | `adapters/live/bbb.ts`: `.update(llamada + consulta + opciones.secreto)` → `.update(consulta + opciones.secreto)` (checksum) | los 4 de VIVO-1A03 y «VIVO-1A04: espacios, acentos…» |
| M5 | `bbb.ts`: `throw fallo(llamada, "sin respuesta")` → `throw envivoNoDisponible(String((error as Error).message))` (el 503 llevaría el mensaje original, con host y secreto) | «VIVO-1A08: red caída ⇒ 503…» |
| M6 | `bbb.ts`: `messageKey && CLAVE_DE_MENSAJE_LEGIBLE.test(messageKey)` → `messageKey` (un `messageKey` con URL pasaría a la causa) | «VIVO-1A08: un messageKey que no es un identificador no pasa a la causa» |
| M7 | `bbb.ts`: `if (ids.length > MAXIMO_IDS_POR_LLAMADA) {` → `if (false) {` | «VIVO-1A09: más de 50 meetingID o recordID…» |
| M8 | `scripts/comprobar-bbb.ts`: `if (inicial === null \|\| !esDelMismoHost(inicial)) {` → `if (inicial === null) {` (`video` con otro host) | «VIVO-1A14: video rechaza un formato de un host distinto…» |
| M9 | `comprobar-bbb.ts`: `if (destino === null \|\| !esDelMismoHost(destino)) {` → `if (destino === null) {` (redirección a otro host) | «VIVO-1A14: video no sigue una redirección a otro host…» |
| M10 | `comprobar-bbb.ts`: `    if (entorno.produccion) {` → `    if (false) {` (F-01, condición 1) | «VIVO-1A16 (F-01): borrar se niega con NODE_ENV=production…» |
| M11 | `comprobar-bbb.ts`: `if (grabacion === undefined \|\| !grabacion.meetingId.startsWith(PREFIJO_DE_PRUEBA)) {` → `if (grabacion === undefined) {` (F-01, condición 2) | «VIVO-1A16 (F-01): una grabación cuya reunión no empieza con campus-prueba- no se borra» |
| M12 | `comprobar-bbb.ts`: quitar el `return 1` después de «borrada: no (no es una grabación de prueba)» (F-01, condición 3: terminar sin borrar) | «…no empieza con campus-prueba- no se borra», «…un recordID que el proveedor no conoce no se borra» y «…si getRecordings devuelve otro recordID (prefijo), no se borra» |
| M13 | `test/setup.ts`: quitar las dos líneas `delete process.env.BBB_URL` y `delete process.env.BBB_SECRET` | «VIVO-1A15: con BBB_URL y BBB_SECRET puestas antes de cargar test/setup.ts, después no existen» |
| M14 | `comprobar-bbb.ts` (el filtro de `borrar`, ancla con las 3 líneas que lo hacen único): `candidata.recordId === argumento` → `candidata.recordId !== ""` | «VIVO-1A16 (F-01): si getRecordings devuelve otro recordID (prefijo), no se borra» |
| M15 | `comprobar-bbb.ts`: `const ID_VALIDO = /^[A-Za-z0-9_.:-]{1,256}$/u` → `/^.*$/u` | **Nada cayó**: redundancia declarada. El mismo filtro vive en `exigirIds` de `bbb.ts` (que M7 y «VIVO-1A09: un id con coma no se manda» vigilan), que lanza antes de cualquier `fetch`; así «VIVO-1A16: un recordID con coma u otro separador no llega al proveedor» sigue en verde sin la guarda del script. La del script queda para dar el uso en lugar de un error genérico. |

## 6. Desviaciones, decisiones y dudas

Ninguna desviación de alcance. Decisiones que el plan no fijaba y dudas para el arquitecto o el manager:

- **D-1, VIVO-1A09 (dueño).** El plan pasa `grabacionesPublicadas` del **puerto** a 01d (N-13) pero deja VIVO-1A09 en las pruebas de 01a, y §E2.5 pide que el script use `getRecordings` y `deleteRecordings` como funciones internas del adaptador. Hice eso: `crearComprobacionesBbb(opciones, deps)` en `bbb.ts` (`version`, `firma`, `listarGrabaciones`, `borrarGrabacion`), que solo usa el script, y escribí los casos de VIVO-1A09 sobre `listarGrabaciones`. **El puerto no cambió.** En 01d, `grabacionesPublicadas` puede reutilizar la misma lectura del XML; la enmienda de arranque de 01d decide si los casos se mueven al método del puerto.
- **D-2, VIVO-1A12 «grabaciones configurables».** No están en el doble: el puerto de 01a no tiene grabaciones. Se suman en 01d con el método del puerto.
- **D-3, `cupo` y `maxParticipants`.** El puerto dice `abrirSala({ meetingId, nombre, cupo })` y DH-04 pide `maxParticipants = cupo + 3`. Lo suma el adaptador con una constante privada (`MODERADORES_POR_ENCIMA_DEL_CUPO = 3`). El plan prevé `maxParticipantes(cupo)` en `core/envivo/entrada.ts` (01b): si 01b la crea, habría dos definiciones del "+ 3". **Duda para la enmienda o el plan de 01b:** o el handler pasa el cupo y el adaptador suma (como hoy), o `core/` calcula y el puerto recibe `maxParticipantes`.
- **D-4, redirecciones en las llamadas a la API.** `bbb.ts` llama con `redirect: "error"`: una redirección es un 503. El plan no lo fija para la API (solo para la copia del video, §E1.8). Si el proveedor redirige la raíz de la API, la comprobación 1 lo mostrará como «detalle: BigBlueButton version: sin respuesta».
- **D-5, endurecimientos que el plan no pedía, por la sonda del lector XML.** (a) Límites de entidades de `fast-xml-parser`: `maxEntityCount` 10, `maxEntitySize` 1000, `maxTotalExpansions` 10 000, `maxExpandedLength` 1 000 000; con 1000 expansiones (lo que pensé al principio) una respuesta con 3000 `&amp;` fallaba, por eso el caso de «miles de &amp;». Con la bomba de entidades, la versión 5.11.2 no la expande ni lanza: deja el texto sin expandir. (b) Por eso `createTime` solo se acepta como número de 1 a 20 dígitos (va en el enlace de entrada): la bomba termina en 503. (c) Los valores de la consulta se codifican también con `!'()*`: `fetch` y el navegador vuelven a codificar `'` en la consulta y el checksum dejaría de coincidir con un nombre como «O'Neil».
- **D-6, causa registrable del 503.** El `AppError` lleva como `cause` un `Error` con solo «BigBlueButton <llamada>: <motivo> (<messageKey>)», y el `messageKey` solo si es un identificador (`[A-Za-z0-9_-]{1,64}`). En mi propia prueba (`expectErrorLimpio` de `bbb.test.ts`) la búsqueda prohibida es `checksum=`, no `checksum`, porque `checksumError` es un `messageKey` legítimo del proveedor. No es una prueba del tester.
- **D-7, ubicación de casos.** VIVO-1A11 y VIVO-1A12 viven en `bbb.test.ts` y VIVO-1A15 en `envivo-sin-livekit.test.ts`, porque "Se toca" no trae archivos de prueba propios para ellos.
- **D-8, texto de "Comandos".** La línea de §E1.10 para `AGENTS.md` dice `<version|firma|crear|grabaciones|video>`, sin `borrar` (que llegó con §E2.5). En `README.md` puse esa línea y, debajo, qué hace `borrar` y sus límites (F-01). El orquestador decide si la línea de `AGENTS.md` suma `borrar`.
- **D-9, `.env.example` del backend.** El bloque es el literal del plan. Ninguna prueba lee `backend/.env.example` (Grep con exclusión de `**/.env*`).

**Incidentes del proceso (los reporto aunque no cambiaron nada):**
- Una vez usé `grep -rln --include=*.ts --include=*.tsx … frontend/src` para ver si alguna prueba recorre `services/`. La regla de §E1.4 prohíbe `grep -r`. Solo listó dos rutas de pruebas `.ts`; no mostró ninguna línea de un `.env`. Después usé solo Grep con la exclusión.
- Un `cat >` mal armado quedó esperando entrada en segundo plano; terminé esos dos procesos de `bash` (PID 6524 y su hijo), que había arrancado yo. Ningún otro proceso.
- Ninguna salida mostró una línea de un `.env`. No leí, busqué ni listé `backend/.env` ni `infra/.env`.

## 7. La dependencia `fast-xml-parser`

- Instalada con `npm install fast-xml-parser@5.11.2 -w backend` desde la raíz. Versión **5.11.2**, licencia **MIT**; queda `"fast-xml-parser": "^5.11.2"` en `backend/package.json`.
- Transitivas (todas MIT y ya presentes en el lock por `minio`): `@nodable/entities` 3.1.0, `fast-xml-builder` 1.3.1 (con `path-expression-matcher` y `xml-naming`), `is-unsafe` 2.0.2, `path-expression-matcher` 1.6.2, `strnum` 2.4.2 (con `anynum` 1.0.1), `xml-naming` 0.3.0. `npm ls fast-xml-parser`: la de `backend` y la de `minio` son la misma, `deduped`.
- **Diff de `package-lock.json` en una frase:** una sola línea nueva, `"fast-xml-parser": "^5.11.2"`, en las dependencias del workspace `backend`; ningún paquete nuevo ni cambio de versión. `npm install` no cambió nada más que `backend/package.json` y `package-lock.json`.
- Único importador: `backend/src/adapters/live/bbb.ts`. ESLint lo prohíbe fuera de `adapters/` (está en `libreriasDeInfraestructura`).

## 8. Lo que queda

**Para el orquestador (documentos de transición de 01a, plan 1313–1319 y §E1.10):** `AGENTS.md` (regla 1, "Comandos" con `envivo:comprobar`, "Estructura"), `CLAUDE.md`, `docs/ARCHITECTURE-ESSENTIALS.md`, `docs/ARCHITECTURE.md`, `.claude/agents/tester.md:84` y `docs/ESTADO.md` (§5 y la fila de §3). Ya veo cambios en esos archivos; no los revisé. Ver D-8 sobre `borrar` en "Comandos".

**Para el manager al cerrar 01a:** las suites completas del backend y del frontend (N-17).

**Después del commit de 01a (comprobación 1, §E1.8):** el programador corre `npm run envivo:comprobar -- version` y `-- firma` y escribe `comprobaciones.md` (sin secreto, sin URL firmadas, sin el host). Si falla, PARADA antes de 01b. `crear` lo corre solo el humano. Después de la comprobación 3, `borrar <recordID>` con el `recordID` de la comprobación 2.

**Para 01b y 01d (fuera de alcance, anotado):** D-1, D-2 y D-3. `ENVIVO_NO_DISPONIBLE` ya existe con su mensaje literal de §D-3 (`envivoNoDisponible` en `adapters/live`, reexportado por `index.ts`); la traducción en `shared/` o en el frontend llega con 01b y 01f.

## Corrección de la ronda 1 — 01a

Fecha: 2026-11-17. Atiende `reporte-tester.md` (ronda 1, ROTO: T-01 media; T-02, T-03 y T-04 bajas) y M-01 de `revision.md`. No modifiqué, desactivé ni borré ninguna `*.ataque`; las cuatro del tester están en verde sin cambios. No corrí nada contra el proveedor ni leí, busqué ni listé ningún `.env`. Toda búsqueda fue con Grep y la exclusión de `**/.env*`, sin `grep -r`.

### 1. Hallazgos

**T-01 (corregido).**
- **Causa:** `fallo(llamada, returncode, messageKey)` filtraba el `messageKey` pero pegaba el `returncode` crudo del XML. Ese texto llegaba a `error.cause.message` (que `handlers/errores.ts` registra en el log de todo 5xx) y, por `describirFallo`, a la salida del script (`detalle: …`).
- **Remedio por lista blanca:**
  - **Adaptador (`backend/src/adapters/live/bbb.ts`):**
    - La causa solo lleva un motivo fijo nuestro, del tipo `MotivoDeFallo`: `FAILED`, `returncode no reconocido`, `respuesta no reconocida`, `sin respuesta`, `sin createTime`, `XML ilegible`, `XML sin returncode`, `parámetro no codificable` o `HTTP <n>`.
    - `exigirExito` traduce todo `returncode` que no es `SUCCESS` ni `FAILED` a «returncode no reconocido».
    - El `messageKey` pasa a la causa solo si tiene forma de identificador camelCase (`/^[A-Za-z][A-Za-z0-9]{0,39}$/`, sin guiones, puntos ni barras) y no repite el secreto ni el host de la cuenta: `claveRegistrable` y `repiteUnDatoDeLaCuenta`. Esa comprobación también atrapa un fragmento del secreto o del host de 6 o más caracteres.
    - Como la causa solo tiene textos fijos, la línea `detalle:` del script queda limpia por construcción.
  - **Script (`backend/src/scripts/comprobar-bbb.ts`):** `crearFiltros(opciones)` da `legible`, `tipoLegible`, `rutaLegible` y `claveLegible`. Todo texto del proveedor se imprime solo con una forma permitida y si no repite el secreto ni el host; si no, se imprime «(sin dato legible)».
- **Archivos:** `bbb.ts` (las constantes y el tipo `MotivoDeFallo` al inicio; `claveRegistrable` y `fallo` en `crearCliente`; `exigirExito`) y `comprobar-bbb.ts` (`crearFiltros` y sus usos en `version`, `firma`, `grabaciones`, `video` y `borrar`).
- **Lo vigilan:** ATQ-VIVO-01a/b/c y ATQ-VIVO-10 ×5, más mis casos de §4.

**T-02 (corregido).**
- **Causa:** `estadoDeLaSala` leía con un valor por omisión (`entero(…) ?? 0`, `running === "true"`).
- **Remedio (`bbb.ts`, `estadoDeLaSala`):**
  - Exige `running` igual a `true` o `false`, y `participantCount` y `moderatorCount` como un solo entero. Un campo repetido se lee como arreglo y no pasa.
  - Exige `createTime` numérico si la sala está abierta. Un `createTime` presente pero ilegible también falla (O-10).
  - Si falta cualquiera, responde 503 con el motivo «respuesta no reconocida».
  - `notFound` solo cierra la sala con `returncode` igual a `FAILED`; antes bastaba con que no fuera `SUCCESS`.
- **Lo vigilan:** ATQ-VIVO-05 ×3 y mis casos VIVO-1A07 (T-02).

**T-03 (corregido, en dos capas).**
- **Configuración (`backend/src/config/env.ts`, `problemaDeUrlBbb` y el campo `BBB_URL`):**
  - Rechaza una `BBB_URL` con espacios (al borde o dentro), `?`, `#` o `@`, o con usuario o contraseña.
  - El mensaje es fijo y sin el valor: «BBB_URL: debe ser la dirección de la API, sin consulta, fragmento, usuario ni espacios».
  - Rechaza, no corrige, como esperan las pruebas del tester. Lo que no es `http(s)` conserva el mensaje de antes.
- **Adaptador (`bbb.ts`, `baseDeLaApi`):** arma la base con la URL analizada: `origin` (sin credenciales) más la ruta, con las barras repetidas juntas, sin consulta, fragmento ni blancos. Así lo exige ATQ-VIVO-06b, que llama al adaptador sin pasar por la configuración.
- **Lo vigilan:** ATQ-VIVO-20 ×8 y ATQ-VIVO-06b ×3, más mis casos de §4.

**T-04 (corregido).**
- **Causa:** `urlDe("" , actual)` resolvía una `Location` ausente o vacía a la misma URL, «del mismo host».
- **Remedio (`comprobar-bbb.ts`, el bucle de `video`):** solo se sigue un `301`, `302`, `303`, `307` o `308` con una `Location` no vacía que apunta a otra URL. Cualquier otro `3xx` (`300`, `304`, `305`), uno sin `Location`, uno con una `Location` vacía o de blancos, o uno que apunta a sí mismo imprime `estado HTTP: <n>` y «redirección: sin destino que seguir; no se sigue», y sale con 1 sin volver a pedir.
- **Lo vigilan:** ATQ-VIVO-12 ×3 y mis casos VIVO-1A14 (T-04).

**M-01 (corregido).** `README.md`, el bloque de código de `envivo:comprobar`: `<version|firma|crear|grabaciones|video|borrar>`. No toqué `AGENTS.md`.

Además, `backend/src/adapters/README.md` suma una viñeta con la corrección: la causa con textos fijos, `getMeetingInfo` estricto y la base de la API.

### 2. Hermanos y estados vecinos

**De T-01: todo texto del proveedor que llega a una causa, a un log o a la salida del script.**

| Texto o camino | Dónde llega | ¿Aplica? | ¿Aplicado? | Cómo |
|---|---|---|---|---|
| `returncode` | causa (6 llamadas) | sí | sí | motivo fijo (`FAILED` o «returncode no reconocido») |
| `returncode` de `firma` y `borrar` | salida del script | sí | sí | `legible`: forma `[\w.:+-]{1,80}` y no repite el secreto ni el host |
| `messageKey` | causa | sí | sí | camelCase de hasta 40 caracteres y no repite el secreto ni el host |
| `messageKey` de `firma` y `borrar` | salida del script | sí | sí | `claveLegible` (la misma forma y exclusión) |
| `message` del XML | — | no | — | nunca se lee |
| `pathname` de `grabaciones` y `video` (O-09) | salida | sí | sí | `rutaLegible`: segmentos `[A-Za-z0-9._~-]` sin `//`, `%`, `:`, `?` ni `#`, y sin el secreto ni el host |
| `Content-Type` | salida | sí | sí | solo `tipo/subtipo`, sin parámetros, y sin el secreto ni el host |
| `Content-Range` | salida | sí | ya estaba | solo los dígitos finales |
| `state`, `recordID`, `meetingID`, `formato` | salida | sí | sí | `legible` |
| `version` y `bbbVersion` | salida | sí | sí | `legible` |
| Rechazo de `fetch` (red, tiempo, `redirect: "error"`) en las 6 llamadas | causa | sí | ya estaba | motivo fijo «sin respuesta»; el error original no se conserva |
| `URIError` de `encodeURIComponent` (O-05) al firmar las 6 llamadas y `join` | causa y excepción no `AppError` | sí | sí | `firmar` lo traduce a 503 «parámetro no codificable» (también en `enlaceDeEntrada`, síncrona) |
| Error de `new URL` | — | no aplica | — | `baseDeLaApi` solo recibe una `BBB_URL` validada; en el script, `urlDe` atrapa el error y nunca lo imprime |
| `fetch` del video, `body.cancel()` y cualquier error que no es `AppError` en un subcomando | salida | sí | ya estaba | `describirFallo` imprime el texto fijo «La comprobación falló por un error inesperado.» |
| Cada subcomando (`version`, `firma`, `crear`, `grabaciones`, `video`, `borrar`) | salida | sí | sí | ATQ-VIVO-10 cubre 5 y la `firma`; mis casos cubren `version`, `firma`, `grabaciones`, `video` y `borrar` con secreto u host |

**De T-02: cada campo que el adaptador lee con un valor por omisión.**

| Campo | Ahora | Por qué |
|---|---|---|
| `participantCount` | **cerrado** (503 si falta, no es un entero o está repetido) | el cupo se decide con él (DH-04); leerlo como 0 deja entrar a cualquiera |
| `moderatorCount` | **cerrado** (503) | un 0 por omisión ya fallaba cerrado (cuenta más alumnos), pero una respuesta que no se entiende no es dato |
| `running` | **cerrado** (503 si no es `true` ni `false`) | decide si el alumno puede entrar |
| `createTime` en `getMeetingInfo` (O-10) | **cerrado** si la sala está abierta o si viene ilegible; `null` solo si falta en una sala cerrada | va en el enlace de entrada (N-22); en una sala cerrada no se usa |
| `createTime` en `create` | cerrado desde la entrega | — |
| `notFound` con un `returncode` raro | **cerrado** (503) | antes cerraba la sala con cualquier `returncode` distinto de `SUCCESS` |
| `getRecordings`: `startTime` y `endTime` | **abierto** (se muestra «(sin dato)») | solo los usa la salida del script; el puerto de 01d decide su política |
| `getRecordings`: `recordID` o `meetingID` ausentes | la grabación se omite | en `borrar` es «no es una grabación de prueba» (cerrado); en `grabaciones` no se imprime |
| `getRecordings`: `state` ausente | **abierto** (texto vacío, que `legible` imprime como «(sin dato legible)») | solo es informativo |
| Tamaños en `getRecordings` | no aplica en 01a | 01a no los lee; llegan en 01d |

**De T-03: las demás formas y variables.**

| Caso | Decisión | ¿Aplicado? |
|---|---|---|
| Consulta o fragmento vacíos (`…?`, `…#`), `usuario@` sin contraseña, tabulador o salto de línea | se rechazan con el mismo mensaje | sí (mi caso) |
| Puerto (`:8443`) | se acepta | sí (mi caso lo afirma) |
| Ruta que no es la de la API (`https://h/`) | se acepta: cada proveedor puede tener la suya | sí (mi caso lo afirma) |
| Doble barra en la ruta | el adaptador junta las barras | sí (mi caso) |
| Mayúsculas en el esquema (`HTTPS://`, `HTTP://` en production) | ya resistía (ATQ-VIVO-21) | — |
| Mayúsculas en la ruta (`/BigBlueButton/API`) | se usa tal cual (el servidor distingue mayúsculas); no se corrige | no |
| `@` dentro de la ruta | se rechaza (efecto lateral del filtro de credenciales); no conozco un proveedor que lo use | — |
| `BBB_SECRET` con blancos al borde (O-04) | se rechaza: «no puede empezar ni terminar con espacios» | sí |
| `ENVIVO_CUPO_POR_SALA` y `GRABACION_TAMANO_MAXIMO_MB` con `0x10`, `1e2`, blancos, `+50` o `5_0` (O-03) | se rechazan: solo dígitos, de 1 a 9 | sí |
| El mensaje duplicado (`0.5` daba dos mensajes iguales) | un solo mensaje por variable | sí |
| Variables que no son de 01a con `z.coerce` (`PORT`, `INVITACIONES_LIMITE_DIARIO`) | aceptan `0x10`, `1e2` y blancos; solo lo reporto, no las toqué | no (fuera de 01a) |

**De T-04: cada rama de estado y cada salto de `video`.**

| Respuesta | Primer salto | Segundo salto | Tercer salto |
|---|---|---|---|
| 1xx | `fetch` no las entrega | — | — |
| 200, 206 | se informa, salida 0 | ídem | ídem |
| 2xx que no es 200 ni 206 (204) | se informa una vez, salida 1 | ídem | ídem |
| 301/302/303/307/308 con `Location` al mismo host | se sigue | se sigue | «más de 2 saltos; no se sigue» |
| ídem a otro host | «sí, a otro host», no se sigue | ídem | ídem |
| ídem sin `Location`, vacía o de blancos | «sin destino que seguir», salida 1 | ídem (mi caso del segundo salto) | ídem |
| ídem apuntando a sí misma | «sin destino que seguir» | ídem | ídem |
| 300, 304, 305 (con o sin `Location`) | «sin destino que seguir» | ídem | ídem |
| 4xx, 5xx | se informa una vez, salida 1 | ídem | ídem |

**Las observaciones del reporte:**
- **O-02** (`test/setup.ts` borraba solo `BBB_URL` y `BBB_SECRET`): la corregí como vecina de N-15, porque el archivo es de "Se toca". Ahora borra también `BBB_CHECKSUM`, `ENVIVO_CUPO_POR_SALA` y `GRABACION_TAMANO_MAXIMO_MB`: una heredada e inválida tumbaría a los hijos que validan el entorno. Mi caso VIVO-1A15 (O-02) lo vigila.
- **O-03, O-04, O-05, O-09 y O-10:** corregidas dentro de los remedios de arriba.
- **O-01** (el doble marca la sala abierta al crearla): no la corrijo; va al plan de 01b.
- **O-06, O-07, O-08 y O-11:** el `reporte-tester.md` transcrito no trae su texto (termina en «Atacado sin hallazgos», sin una sección de observaciones), y en `aprobacion.md` solo se nombra O-01. No las corrijo; si alguna cae en un remedio de arriba, el tester lo verá en la ronda 2.

### 3. Casos nuevos (38), con su archivo y título exacto

Comando: `npx vitest list src/config/env.test.ts src/config/envivo.test.ts src/adapters/live/bbb.test.ts src/scripts/comprobar-bbb.test.ts test/envivo-sin-livekit.test.ts` (`backend/`).
- Da 135 casos, 113 con `VIVO-1A` (`grep -ac "VIVO-1A"`); antes eran 97 y 75.
- Por archivo: `env.test.ts` 39 (+5), `envivo.test.ts` 3, `bbb.test.ts` 51 (+14), `comprobar-bbb.test.ts` 36 (+18), `envivo-sin-livekit.test.ts` 6 (+1).
- Las cifras salen de `grep -ac "<archivo>.ts >"` sobre esa salida. Para `bbb.test.ts` le resté a esa cifra las 36 de `comprobar-bbb.test.ts`, porque el patrón también las cuenta.

`backend/src/adapters/live/bbb.test.ts` (14):
- «VIVO-1A08 (T-01): un messageKey que repite el secreto (o parte de él) no pasa a la causa»
- «VIVO-1A08 (T-01): solo pasa a la causa un messageKey con forma de identificador camelCase»
- «VIVO-1A08 (T-01): un returncode que no es SUCCESS ni FAILED se informa con un texto fijo»
- «VIVO-1A08 (T-01): la causa de cada una de las seis llamadas solo lleva textos fijos»
- «VIVO-1A08 (O-05): un valor que encodeURIComponent no puede codificar da 503, también al firmar la entrada»
- «VIVO-1A07 (T-02): notFound solo cierra la sala con returncode FAILED; con otro returncode es 503»
- «VIVO-1A07 (T-02): SUCCESS sin running ⇒ 503»
- «VIVO-1A07 (T-02): SUCCESS con running que no es true ni false ⇒ 503»
- «VIVO-1A07 (T-02): SUCCESS sin moderatorCount ⇒ 503»
- «VIVO-1A07 (T-02): SUCCESS con moderatorCount que no es un número ⇒ 503»
- «VIVO-1A07 (T-02): SUCCESS abierta sin createTime ⇒ 503»
- «VIVO-1A07 (T-02): SUCCESS con un createTime que no es un número (O-10) ⇒ 503»
- «VIVO-1A07 (T-02): una sala cerrada sin createTime sigue siendo una respuesta válida»
- «VIVO-1A04 (T-03): barras repetidas dentro de la ruta se juntan; sin credenciales en la llamada ni en la entrada»

`backend/src/config/env.test.ts` (5):
- «VIVO-1A01 (T-03): BBB_URL con consulta vacía, fragmento vacío, credenciales o un tabulador se rechaza con un solo mensaje fijo»
- «VIVO-1A01 (T-03): BBB_URL con puerto y sin la ruta /bigbluebutton se acepta tal cual»
- «VIVO-1A01 (O-04): un BBB_SECRET con espacios al inicio o al final se rechaza sin repetirlo»
- «VIVO-1A01 (O-03): ENVIVO_CUPO_POR_SALA en hexadecimal, exponente o con espacios se rechaza con un solo mensaje»
- «VIVO-1A01 (O-03): GRABACION_TAMANO_MAXIMO_MB fraccionario, hexadecimal o con espacios da un solo mensaje»

`backend/src/scripts/comprobar-bbb.test.ts` (18):
- «VIVO-1A14 (T-01): version no imprime un bbbVersion o apiVersion que repite el secreto o el host»
- «VIVO-1A14 (T-01): firma no imprime un returncode o un messageKey que repite el secreto»
- «VIVO-1A14 (O-09): grabaciones no imprime una ruta ni un meetingID que repiten el host o el secreto»
- «VIVO-1A14 (T-01): video no imprime un Content-Type que repite el host»
- «VIVO-1A16 (T-01): borrar no imprime un messageKey que repite el secreto»
- «VIVO-1A14 (T-04): en el primer salto, un 300 sin Location no se sigue ni se informa como redirección al mismo host», y los mismos con «305 sin Location», «307 sin Location», «308 con Location de espacios» y «301 con Location que apunta a sí misma»
- «VIVO-1A14 (T-04): un 300 con Location al mismo host no es una redirección que se siga», y los mismos con 304 y 305
- «VIVO-1A14 (T-04): en el segundo salto, un 302 sin Location no se sigue y lo dice»
- «VIVO-1A14 (T-04): una respuesta 200 se informa una vez, sin volver a pedir», y los mismos con 204, 404 y 500

`backend/test/envivo-sin-livekit.test.ts` (1):
- «VIVO-1A15 (O-02): BBB_CHECKSUM, ENVIVO_CUPO_POR_SALA y GRABACION_TAMANO_MAXIMO_MB heredadas, aun inválidas, tampoco quedan»

**Orden casos → código:** 34 de los 38 los escribí y vi en rojo antes del código. Los otros 4 (desviación declarada) los escribí **después** del código, porque una mutación mostró que nada vigilaba esa guarda (R3, R7 y R15):
- «…solo pasa a la causa un messageKey con forma de identificador camelCase»
- «…notFound solo cierra la sala con returncode FAILED…»
- «…un 300/304/305 con Location al mismo host…», que cuenta como 3

Además, 4 de los 38 pasaban sin cambio de código (los de 200, 204, 404 y 500): solo fijan la conducta de esas ramas.

### 4. Verificación

| Qué | Comando (`backend/`) | Última línea |
|---|---|---|
| lint | `npm run lint`, salida 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| test | `npx vitest run src/config src/adapters/live src/scripts src/core/envivo test/envivo-sin-livekit.test.ts test/envivo-01a-r1.ataque.test.ts test/api-real.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/guarda-clase-r1.ataque.test.ts test/guarda-clase-r2.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/temas-01a-r3.ataque.test.ts`, salida 0 | `Test Files  21 passed (21)` · `Tests  389 passed (389)` |
| build | `npm run build`, salida 0 | `> tsc -p tsconfig.json` |

- Es el comando de la comprobación de arranque del reporte más `test/envivo-01a-r1.ataque.test.ts`.
- **0 rojos:** las cuatro `*.ataque` del tester (155 casos) y las ocho vigiladas, en verde.
- Formateé con `npx prettier --write` solo mis tres archivos de prueba, dentro de `backend/`.
- No corrí el frontend: no lo toqué en esta ronda.

### 5. Mutaciones

El mismo guion, `scratchpad/envivo01/mutar.py`: copia previa, ancla que aparece una sola vez, la prueba nombrada, restauración desde la copia y `filecmp` byte a byte. Las 22 corridas quedaron «restaurado idéntico: True»; la R9 se corrió dos veces porque la primera no encontró el ancla y no mutó nada (abajo). Todas fueron en archivos de "Se toca".

| Id | Archivo: ancla → cambio | Lo que cayó |
|---|---|---|
| R1 | `bbb.ts`: `throw fallo(llamada, "returncode no reconocido")` → `throw fallo(llamada, respuesta.returncode as "FAILED")` | ATQ-VIVO-01a/b/c y 2 de mis VIVO-1A08 (T-01) |
| R2 | `bbb.ts`: `return repiteUnDatoDeLaCuenta(messageKey) ? "" : ` → `return false ? "" : ` | «…messageKey que repite el secreto…» |
| R3 | `bbb.ts`: la forma del `messageKey` volvió a `/^[A-Za-z0-9_-]{1,64}$/u` | **nada** en la primera corrida; agregué el caso de forma camelCase y en la R3b cayó «…solo pasa a la causa un messageKey con forma de identificador camelCase» |
| R4 | `bbb.ts`: `participantes === null \|\|` → `false \|\|` | ATQ-VIVO-05 ×3 |
| R5 | `bbb.ts`: `createTimeIlegible \|\|` → `false \|\|` | «…createTime que no es un número (O-10)…» |
| R6 | `bbb.ts`: `(running === "true" && createTime === null)` → `false` | «…abierta sin createTime…» |
| R7 | `bbb.ts`: `returncode === "FAILED" && messageKey === "notFound"` → solo `messageKey === "notFound"` | «…notFound solo cierra la sala con returncode FAILED…» |
| R8 | `bbb.ts`: `` return `${analizada.origin}${sinApi}/api` `` → base por texto (la de antes) | ATQ-VIVO-06b ×3 y «VIVO-1A04 (T-03)…» |
| R9 | `bbb.ts`: quitar `.replace(/\/{2,}/gu, "/")` | «VIVO-1A04 (T-03): barras repetidas…» (la primera corrida no encontró el ancla porque MSYS reescribió el argumento y no mutó nada; se repitió con `MSYS_NO_PATHCONV=1`) |
| R10 | `bbb.ts`: `throw fallo(llamada, "parámetro no codificable")` → `throw new URIError("URI malformed")` | «VIVO-1A08 (O-05)…» |
| R11 | `env.ts`: `if (/[\s?#@]/u.test(valor) \|\| ` → `if (false \|\| ` | ATQ-VIVO-20 ×6 (consulta, fragmento y espacios, en los dos entornos) y «VIVO-1A01 (T-03)…» |
| R12 | `env.ts`: `url.username !== "" \|\| url.password !== ""` → `false` | **nada:** es redundante con el `@` del patrón, porque toda URL con credenciales lleva `@`. Lo dejo como defensa y declaro la redundancia |
| R13 | `env.ts`: `.refine((valor) => valor === valor.trim(), ` → `valor === valor` | «VIVO-1A01 (O-04)…» |
| R14 | `env.ts`: quitar `/^\d{1,9}$/u.test(valor) && ` | ATQ-VIVO-22 ×2, VIVO-1A01 del cupo y mis dos (O-03) |
| R15 | `comprobar-bbb.ts`: `!REDIRECCIONES_SEGUIBLES.has(respuesta.status) \|\|` → `false \|\|` | **nada** en la primera corrida; agregué el caso del 300/304/305 con `Location` y en la R15b cayeron los 3 |
| R16 | `comprobar-bbb.ts`: `ubicacion === "" \|\|` → `false \|\|` | 3 de mis VIVO-1A14 (T-04) |
| R17 | `comprobar-bbb.ts`: `destino?.href === actual.href` → `false` | «…301 con Location que apunta a sí misma…» |
| R18 | `comprobar-bbb.ts`: quitar ` && !repiteUnDatoDeLaCuenta(valor)` | mis 5 casos del script (T-01 y O-09) |
| R19 | `comprobar-bbb.ts`: `conForma(url.pathname, RUTA_LEGIBLE)` → `conForma(url.pathname, /^.*$/u)` | «VIVO-1A14 (O-09)…» |
| R20 | `test/setup.ts`: quitar `  "BBB_CHECKSUM",` | «VIVO-1A15 (O-02)…» |

### 6. `git status --short` contra "Se toca"

- Los mismos 23 archivos de la entrega, más las 4 `*.ataque` del tester, que no toqué.
- En esta ronda cambié 10 archivos, todos de "Se toca":
  - `backend/src/config/env.ts` y `env.test.ts`;
  - `backend/src/adapters/live/bbb.ts` y `bbb.test.ts`;
  - `backend/src/scripts/comprobar-bbb.ts` y `comprobar-bbb.test.ts`;
  - `backend/test/setup.ts` y `envivo-sin-livekit.test.ts`;
  - `README.md` y `backend/src/adapters/README.md`.
- No toqué `handlers/errores.ts` ni nada de "No se toca": ningún remedio lo necesitó, así que no hubo PARADA.

### 7. Desviaciones y dudas

- **Orden de los casos:** los 4 escritos después del código (§3), por mutaciones que no tumbaron nada.
- **Redundancia declarada (R12):** el filtro de usuario y contraseña de `BBB_URL` lo cubre ya el `@` del patrón.
- **Depuración:** para ver la salida de un caso creé un archivo de prueba temporal en `src/scripts/` (`depurar-temporal.test.ts`) y lo borré enseguida. Su `console.log` no se mostró en la salida filtrada, así que no sirvió. Después cambié por un momento una aserción de `comprobar-bbb.test.ts` (mi archivo) para ver la salida, con copia previa en `/tmp` (no en el scratchpad, por descuido), y lo restauré con `cmp` idéntico. Así encontré el doble paréntesis de «((sin dato legible))» y lo corregí con `claveLegible`.
- **Duda para el manager:** `@` dentro de la ruta de `BBB_URL` queda rechazado por el filtro de credenciales. No conozco un proveedor que lo use. Si se quiere permitir, el filtro pasaría a mirar solo la autoridad.
- **Fuera de 01a (solo lo reporto):** `PORT` e `INVITACIONES_LIMITE_DIARIO` aceptan `0x10`, `1e2` y blancos por `z.coerce`.

## Corrección de la ronda 2 — 01a

Fecha: 2026-11-17. Atiende «## Ronda 2 — 01a» de `reporte-tester.md` (líneas 254–445; ROTO: T-05 media, T-06 baja) y la recomendación de diseño del orquestador. No toqué ninguna `*.ataque`: las ocho del tester (r1 y r2) están en verde sin cambios. No corrí nada contra el proveedor ni leí, busqué ni listé ningún `.env`. Las copias de respaldo y los guiones están en el scratchpad de la sesión (`envivo01/`), no en `/tmp`, y no creé ningún archivo temporal en `src/`.

### 1. Hallazgos

**T-05 (corregido, cerrando el mecanismo).** La lista blanca por forma dejaba pasar una firma hexadecimal o el secreto en otra caja. Adopté la recomendación del orquestador sin apartarme: **ningún texto libre del proveedor llega a la causa ni a la salida**. Primera barrera, conjuntos cerrados o formas exactas; segunda barrera, la comparación contra los datos sensibles.

- **Adaptador** (`backend/src/adapters/live/bbb.ts`):
  - `CLAVES_CONOCIDAS` (exportada) es la lista cerrada de las claves de la API que el código conoce: `checksumError`, `notFound`, `duplicateWarning`, `idNotUnique`, `noRecordings`, `maxParticipantsReached`, `invalidMeetingIdentifier`, `missingParamMeetingID`, `missingParamFullName`, `missingParamRecordID`, `mismatchCreateTimeParam`, `meetingForciblyEnded` y `sendRequestError`.
  - `claveRegistrable` deja pasar a la causa solo una clave de esa lista, y solo si `repiteUnDatoSensible` no la rechaza. Esa función es pura y exportada; compara sin distinguir mayúsculas contra el secreto, el host y las últimas 32 firmas que mandó el cliente. Rechaza el valor si contiene alguno de esos datos, si es un trozo de 6 o más caracteres de uno, o si contiene 8 caracteres seguidos de uno.
  - Todo lo demás de la causa ya eran motivos fijos (ronda 1).
- **Script** (`backend/src/scripts/comprobar-bbb.ts`): `crearFiltros(opciones, firmasVistas)`. Las firmas vistas las registra un envoltorio del `fetch` (`fetchConRegistro`) desde la consulta de cada llamada. Cada dato que se imprime pasa por lo siguiente:
  - `returncode`: debe ser `SUCCESS` o `FAILED`.
  - `messageKey`: debe estar en `CLAVES_CONOCIDAS`.
  - `state`: debe estar en {published, unpublished, processing, processed, deleted}.
  - Tipo de formato: debe estar en {presentation, video, podcast, notes, screenshare, capture, statistics}; si no, se imprime «(otro)».
  - `Content-Type`: debe estar en una lista cerrada; se compara en minúsculas, sin parámetros.
  - `bbbVersion`/`apiVersion`: solo con forma de versión numérica (`\d{1,3}(\.\d{1,4}){0,3}`).
  - `recordID`: solo con la forma de BigBlueButton (`[0-9a-f]{40}-\d{13}`).
  - `meetingID`: solo con la forma de `crear` (`campus-prueba-` más base64url).
  - **Ruta, por su forma (§E1.7):** cada segmento se imprime si es un segmento fijo conocido, una versión (`2.3`), un `recordID` o un archivo con extensión conocida (`[a-z0-9_-]{1,32}.mp4|m4v|…`); si no, se imprime «(otro)».
  - Todo pasa además por `repiteUnDatoSensible` contra el secreto, el host y las firmas vistas. Lo que no cumple sale como «(sin dato legible)» (o «(otro)»).
- **Lo vigilan:** ATQ-VIVO-40a/b/c, 50a/b/c/d y 53 (en verde) y mis 20 casos (T-05) de §3.

**T-06 (corregido).** `video` comparaba `destino.href === actual.href`, y un fragmento cambiaba el `href`. Ahora `mismoRecurso(destino, actual)` compara cuatro cosas:
- el esquema;
- el `host`: `URL` lo normaliza a minúsculas y quita el puerto por omisión;
- la ruta normalizada: decodifica los `%XX` de caracteres no reservados, pone en mayúsculas los demás y quita la barra final;
- la `search`: la consulta vacía «?» da `""`.

Ignora el fragmento. Si es el mismo recurso, imprime «redirección: sin destino que seguir; no se sigue» y sale con 1 sin volver a pedir. Lo vigilan ATQ-VIVO-52 (el caso del fragmento, en verde) y mis 15 casos (T-06) de §3.

`backend/src/adapters/README.md` suma una viñeta con la lista cerrada y la segunda barrera.

### 2. Hermanos y estados vecinos

**De T-05, campo por campo y camino por camino.** «Cerrado» quiere decir lista cerrada o forma exacta; «barrera», la comparación contra el secreto, el host y las firmas, sin distinguir mayúsculas.

| Campo o texto | Llamadas / subcomandos | Adónde podía llegar | Remedio | ¿Aplicado? |
|---|---|---|---|---|
| `returncode` | las 6 llamadas; `firma`, `borrar` | causa / salida | causa: motivo fijo (r1); salida: {SUCCESS, FAILED} + barrera | sí |
| `messageKey` | las 6; `firma`, `borrar` | causa / salida | `CLAVES_CONOCIDAS` + barrera, en los dos | sí |
| `message` | las 6 | — | nunca se lee | no aplica |
| `version`, `apiVersion`, `bbbVersion` | `version` | salida | versión numérica + barrera | sí |
| `meetingID` | `grabaciones` | salida | forma de `crear` + barrera | sí |
| `internalMeetingID`, `name` | `create`, `getRecordings` | — | nunca se leen | no aplica |
| `recordID` | `grabaciones` | salida | forma de BigBlueButton + barrera | sí |
| `state` | `grabaciones` | salida | lista cerrada + barrera | sí |
| tipo de formato | `grabaciones`, `video` | salida | lista cerrada, si no «(otro)» | sí |
| ruta del formato o del video | `grabaciones`, `video` | salida | forma por segmento + barrera por segmento | sí |
| `Content-Type` | `video` | salida | lista cerrada + barrera | sí |
| `Content-Range` | `video` | salida | solo los dígitos del total (un número) | ya estaba |
| `Location` | `video` | — | nunca se imprime; solo «sí, al mismo host / a otro host / sin destino» | ya estaba |
| estado HTTP | `video`, causa `HTTP <n>` | salida / causa | número | ya estaba |
| `createTime`, `participantCount`, `moderatorCount`, `running` | `create`, `getMeetingInfo` | — | se leen como números o como booleano y no se imprimen ni van a la causa | no aplica |
| errores de `fetch`, `URL`, `URIError` y del lector XML | las 6 y cada subcomando | causa / salida | motivo fijo (r1); el script imprime el `AppError` y su causa fija, o «La comprobación falló por un error inesperado.» | ya estaba |
| el enlace de `crear` | `crear` | salida | es el único texto con URL y firma, a propósito (N-03) | no aplica |

**Variantes del dato sensible, en cada camino:**

| Variante | Cómo queda cubierta | Caso |
|---|---|---|
| firma en sha1, sha256, sha384 y sha512 | no está en ninguna lista ni forma (el `recordID` exige `-<13 dígitos>`); barrera con las firmas vistas o enviadas | causa: «…la firma de la propia llamada en {sha1…sha512}…» ×4; salida: «firma en {sha1…sha512}…» ×4 |
| firma en minúsculas, mayúsculas o mezclada | barrera sin distinguir mayúsculas | los mismos 8, más «borrar … sha512 y mayúsculas» |
| firma como `recordID` (`<firma sha1>-<marca>`), `meetingID`, tipo o segmento | barrera con las firmas vistas | «grabaciones no imprime la firma de la llamada como recordID, meetingID, tipo o segmento…» |
| secreto en otra caja | barrera sin distinguir mayúsculas | ATQ-VIVO-40c, 50c; «el secreto en otra caja o un trozo…»; «version solo imprime…» |
| trozo del secreto (6–7, 8 o más) | barrera: trozo de 6 o más y ventana de 8 | «un valor de 6 o 7 caracteres…», «…trozo del secreto (segunda barrera)» ×2, «la ruta se imprime por su forma…» |
| secreto codificado con `%` | ninguna lista ni forma admite `%` | «grabaciones no imprime la firma … segmento» (`%…`); la ruta lo da como «(otro)» |
| host con y sin puerto, en otra caja | la barrera compara `hostname` sin distinguir mayúsculas; con puerto, contiene el `hostname` | ATQ-VIVO-51 ×4; «la ruta … ${HOST} en mayúsculas» |
| la URL completa | ninguna lista ni forma admite `:`, `/` ni `?` dentro de un valor; la ruta se imprime por segmentos | ATQ-VIVO-10, 51 |

**De T-06: cada forma de «a sí misma», en cada salto.** Todas salen con 1. «Sin destino» es «redirección: sin destino que seguir; no se sigue».

| `Location` | Primer salto | Segundo salto | Tercer salto |
|---|---|---|---|
| la misma con otro fragmento | sin destino, 1 petición | sin destino, 2 peticiones | sin destino, 3 peticiones |
| solo un fragmento (`#x`) | sin destino | ídem (mismo mecanismo) | ídem |
| consulta vacía (`?`) cuando la actual no tiene consulta | sin destino (segundo salto, caso) | sin destino | ídem |
| `?` cuando la actual sí tiene consulta | **se sigue**: es otro recurso | ídem | ídem |
| barra final (`/`, `/#x`) | sin destino | sin destino | ídem |
| esquema y host en mayúsculas | sin destino | ídem | ídem |
| puerto por omisión (`:443`) | sin destino | ídem | ídem |
| `./archivo` (y `.` en una ruta de carpeta) | sin destino | ídem | ídem |
| codificación equivalente (`%77` por `w`, `%2D` por `-`, `%7E` por `~`) | sin destino | ídem | ídem |
| otro host con la misma ruta | «sí, a otro host», no se sigue | ídem | ídem |
| ciclo A → B → A | se sigue A → B y B → A (cada salto va a otro recurso) | — | en el tercero: «más de 2 saltos; no se sigue» (ATQ-VIVO-52 lo fija así: 3 peticiones). Se compara con la URL actual, no con todas las visitadas |

**Las observaciones:**
- **O-13** (más moderadores que participantes): no la cubre el remedio de T-02, que solo exige números legibles. Queda para 01b, que es quien resta (DH-04, N-20) y decide qué hacer.
- **O-14** (`createTime` igual a 0): no la cubre (`^\d{1,20}$` admite 0). Queda para 01b, que decide con el resultado de la comprobación 1. BigBlueButton nunca lo da.
- **O-15** (el `@` en la ruta): no la cambié; la arbitra el manager.
- **O-12** (los blancos recortados por el lector): aceptada. Por eso quité de mi caso de `version` la variante «2.7.3 » (§7).

### 3. Casos nuevos (35)

Comando: `npx vitest list src/config/env.test.ts src/config/envivo.test.ts src/adapters/live/bbb.test.ts src/scripts/comprobar-bbb.test.ts test/envivo-sin-livekit.test.ts` (`backend/`).
- Da **170** casos (antes 135), **148** con `VIVO-1A` (`grep -ac "VIVO-1A"`) y **35** con `(T-05)` o `(T-06)` (`grep -ac "(T-05)\|(T-06)"`).
- Por archivo: `bbb.test.ts` 58 (+7; `grep -ac "^ *src/adapters/live/bbb.test.ts >"`), `comprobar-bbb.test.ts` 64 (+28), y sin cambio `env.test.ts` 39, `envivo.test.ts` 3 y `envivo-sin-livekit.test.ts` 6.

`backend/src/adapters/live/bbb.test.ts` (7):
- «VIVO-1A08 (T-05): un messageKey camelCase que no está en la lista cerrada no pasa a la causa»
- «VIVO-1A08 (T-05): la firma de la propia llamada en sha1, en minúsculas, mayúsculas o mezclada, no pasa a la causa», y los mismos en sha256, sha384 y sha512 (4 en total)
- «VIVO-1A08 (T-05): una clave conocida que es un trozo del secreto no pasa a la causa (segunda barrera)»
- «VIVO-1A08 (T-05): el secreto en otra caja o un trozo de él no pasa a la causa»

`backend/src/scripts/comprobar-bbb.test.ts` (28):
- «VIVO-1A14 (T-05): firma en sha1 no imprime la firma de la llamada como returncode ni como messageKey, en ninguna caja», y los mismos en sha256, sha384 y sha512 (4)
- «VIVO-1A14 (T-05): firma solo imprime SUCCESS, FAILED y claves de la lista cerrada»
- «VIVO-1A14 (T-05): version solo imprime una versión numérica; el secreto en cualquier caja o un trozo no»
- «VIVO-1A14 (T-05): grabaciones imprime el recordID con la forma de BigBlueButton y el meetingID de prueba, nada más»
- «VIVO-1A14 (T-05): grabaciones no imprime la firma de la llamada como recordID, meetingID, tipo o segmento de ruta, en sha1 y en otra caja»
- «VIVO-1A14 (T-05): la ruta se imprime por su forma: segmentos conocidos, recordID, archivo con extensión conocida u «(otro)»»
- «VIVO-1A14 (T-05): un valor de una lista cerrada que es un trozo del secreto no se imprime (segunda barrera)»
- «VIVO-1A14 (T-05): un valor de 6 o 7 caracteres que es un trozo del secreto no se imprime»
- «VIVO-1A14 (T-05): video imprime solo un Content-Type de la lista cerrada»
- «VIVO-1A16 (T-05): borrar no imprime la firma de deleteRecordings en sha512 y mayúsculas»
- «VIVO-1A14 (T-06): en el primer salto, un 302 a la misma URL con otro fragmento es «sin destino que seguir» (salida 1, una petición)», y los mismos con «solo un fragmento», «con el esquema y el host en mayúsculas», «con el puerto por omisión», «con ./ delante del archivo», «con un segmento codificado (%77 por w)», «con %2D por un guion del id» y «con una barra final» (8)
- «VIVO-1A14 (T-06): otro host con la misma ruta y consulta no es la misma URL: es «a otro host»»
- «VIVO-1A14 (T-06): una consulta vacía (?) no es la misma URL que una con consulta: se sigue»
- «VIVO-1A14 (T-06): en el segundo salto, un 302 a la misma URL con «#x» es «sin destino que seguir» (dos peticiones)», y los mismos con «?», «/» y «/#x» (4)
- «VIVO-1A14 (T-06): en el tercer salto, un 302 a la misma URL con fragmento es «sin destino que seguir» (tres peticiones)»

**Orden casos → código:**
- 31 de los 35 los escribí y los vi en rojo o en verde antes del código; en rojo estaban los que el código viejo rompía.
- **4 llegaron después del código**, porque una mutación mostró una guarda sin vigilar (Q2, Q6 y Q21; §5):
  - «una clave conocida que es un trozo del secreto…»;
  - «un valor de una lista cerrada que es un trozo del secreto…»;
  - «un valor de 6 o 7 caracteres…»;
  - «otro host con la misma ruta y consulta…».
- Lo digo como pediste.

**Pruebas mías anteriores que cambié** (no son del tester; cambian porque el remedio cambió la salida a propósito), en `comprobar-bbb.test.ts`:
- «VIVO-1A14: grabaciones imprime recordID…»: `recordID: r-1` → `recordID: (sin dato legible)`, `…/presentation/r-1/…` → `…/presentation/(otro)/…` y `…/2.3/r-1` → `…/2.3/(otro)`. «r-1» no tiene la forma de un `recordID` de BigBlueButton.
- «VIVO-1A14: video hace un GET con Range…»: `ruta: /presentation/(otro)/video/webcams.mp4`.
- «VIVO-1A14 (O-09)…»: en lugar de «ruta (sin dato legible)», la línea de la ruta tiene «(otro)» en el segmento sensible.

### 4. Verificación

| Qué | Comando (`backend/`) | Última línea |
|---|---|---|
| lint | `npm run lint`, salida 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| test | `npx vitest run src/config src/adapters/live src/scripts src/core/envivo test/envivo-sin-livekit.test.ts test/envivo-01a-r1.ataque.test.ts test/envivo-01a-r2.ataque.test.ts test/api-real.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/guarda-clase-r1.ataque.test.ts test/guarda-clase-r2.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/temas-01a-r3.ataque.test.ts`, salida 0 | `Test Files  25 passed (25)` · `Tests  535 passed (535)` |
| build | `npm run build`, salida 0 | `> tsc -p tsconfig.json` |

- Son los 500 casos de la corrida del tester más mis 35 nuevos: **cero rojos**.
- Formateé con `prettier --write` solo mis archivos (`bbb.ts`, `bbb.test.ts`, `comprobar-bbb.ts`, `comprobar-bbb.test.ts`, `adapters/README.md`), dentro de `backend/`.

### 5. Mutaciones

Guion `scratchpad/envivo01/mutaciones_r2.py`, que llama a `mutar.py`: copia previa en el scratchpad, ancla única (comprobada antes con `grep -cF`), las pruebas nombradas (las mías y las `*.ataque` r1 y r2 del archivo), restauración desde la copia y `filecmp` byte a byte. Las 24 corridas quedaron «restaurado idéntico: True»; todas en archivos de "Se toca".

| Id | Archivo: ancla → cambio | Resultado |
|---|---|---|
| Q1 | `bbb.ts`: `if (!messageKey \|\| !CLAVES_CONOCIDAS.has(messageKey)) return ""` → sin la lista | 2 rojos (la clave desconocida y la mezcla de cajas) |
| Q2 | `bbb.ts`: `return repiteUnDatoSensible(messageKey, sensibles) ? "" : ` → `return false ? "" : ` | primero **nada**. Agregué «una clave conocida que es un trozo del secreto…» y en la repetición cayó |
| Q3 | `bbb.ts`: `firmasEnviadas.push(checksum)` → `void checksum` | **nada: redundancia declarada.** En la causa solo pasan claves de la lista, todas con letras fuera de `a-f`, y una firma es hexadecimal: ninguna firma puede contener una clave de la lista ni ser un trozo de ella. Lo dejo como defensa |
| Q4 | `bbb.ts`: `const texto = valor.toLowerCase()` → `const texto = valor` | 1 rojo («grabaciones no imprime la firma … en otra caja»: el `meetingID` con la firma en mayúsculas) |
| Q5 | `bbb.ts`: la ventana de 8 → `if (false) return true` | 2 rojos («la ruta se imprime por su forma…» y «grabaciones no imprime la firma…») |
| Q6 | `bbb.ts`: `dato.includes(texto)` → `false` | primero **nada** (la ventana de 8 cubre los trozos de 8 o más). Agregué «un valor de 6 o 7 caracteres…» (`deleted` dentro del secreto) y en la repetición cayó |
| Q7 | `comprobar-bbb.ts`: `conForma(valor, RECORD_ID_DE_BBB)` → la forma genérica de antes | 2 rojos |
| Q8 | `deLista(valor, RETURNCODES)` → forma genérica | 1 rojo («firma solo imprime SUCCESS, FAILED…») |
| Q9 | `if (firma) firmasVistas.push(firma)` → `if (firma) void firma` | 1 rojo («grabaciones no imprime la firma…») |
| Q10 | `return conocido && !repite(segmento) ? …` → sin `conocido` | 4 rojos |
| Q11 | el `Content-Type` por lista → por forma | 1 rojo |
| Q12 | `deLista(messageKey, CLAVES_CONOCIDAS)` → forma genérica | 1 rojo |
| Q13 | el `state` por lista → forma genérica | 1 rojo |
| Q14 | el tipo de formato por lista → forma genérica | 1 rojo |
| Q15 | `conForma(valor, VERSION_NUMERICA)` → forma genérica | 1 rojo |
| Q16 | `conForma(valor, MEETING_ID_DE_PRUEBA)` → forma genérica | 1 rojo |
| Q17 | `a.search === b.search` → `true` | 1 rojo («una consulta vacía (?) … se sigue») |
| Q18 | decodificar los no reservados → `return codigo` | 2 rojos (`%77` y `%2D`) |
| Q19 | quitar la barra final → `decodificada` | 3 rojos |
| Q20 | `mismoRecurso(destino, actual)` → `destino.href === actual.href` (lo de la r1) | 11 rojos (ATQ-VIVO-52 del fragmento y 10 míos) |
| Q21 | `a.host === b.host` → `true` | primero **nada**. Agregué «otro host con la misma ruta y consulta…» y en la repetición cayó |

### 6. `git status --short` contra "Se toca"

- Los mismos 23 archivos de la entrega, más las 8 `*.ataque` del tester (r1 y r2) que no toqué: 31 rutas de código (`git status --short --untracked-files=all`, sin `docs/`, `AGENTS.md`, `CLAUDE.md` ni `tester.md`).
- En esta ronda cambié 5, todos de "Se toca": `backend/src/adapters/live/bbb.ts` y `bbb.test.ts`, `backend/src/scripts/comprobar-bbb.ts` y `comprobar-bbb.test.ts`, y `backend/src/adapters/README.md`.
- No hubo PARADA: ningún remedio pidió otro archivo.

### 7. Desviaciones y dudas

- **Casos después del código:** 4, por mutaciones que no tumbaron nada (§3). Q3 queda como redundancia declarada, con su mecanismo.
- **Mis pruebas anteriores con la salida vieja:** cambié 5 aserciones mías (§3), porque el remedio cambió a propósito lo que se imprime.
- **Un caso mío mal planteado:** en «version solo imprime una versión numérica…» había puesto «2.7.3 » (con un espacio) como inválido. El lector recorta los blancos (O-12), así que es «2.7.3» legítimo; lo quité de la lista antes de cerrar.
- **Duda (01b/01d):** el sondeo de 01d (`grabacionesPublicadas`) leerá `recordID` y `meetingID` sin imprimirlos. No llevan esta lista, porque no son salida. Si alguno llega a un log, aplica la misma regla (`repiteUnDatoSensible` está exportada para eso).
- **Para la comprobación 3:** un `Content-Type` fuera de la lista cerrada se imprime como «(sin dato legible)». Si el proveedor da el MP4 con un tipo raro, el script no dirá cuál es (solo el estado HTTP y el tamaño). Me pareció mejor que imprimir texto libre.

## Corrección de la ronda 3 — 01a

Fecha: 2026-11-17. Ronda 4, acotada a T-07, autorizada por el humano. Atiende «## Ronda 3 — 01a» de `reporte-tester.md` (líneas 446–598). Solo cambié `mismoRecurso` y lo que depende de él; no toqué la lista cerrada ni la barrera.

- Ninguna `*.ataque` tocada: las diez del tester, de r1 a r3, en verde sin cambios.
- Nada contra el proveedor y ningún `.env` leído, buscado ni listado.
- Copias de respaldo en el scratchpad (`envivo01/`); ningún archivo temporal en `src/`.

### 1. T-07 (corregido)

**Causa.** Mi remedio de T-06 normalizaba de más:
- `rutaNormalizada` quitaba la barra final, así que `/x` y `/x/` eran el mismo recurso;
- `mismoRecurso` comparaba `URL.search`, que da `""` tanto para «?» vacío como para ninguna consulta.

Un servidor distingue los dos casos (RFC 3986, §6.2.3). Una redirección de directorio legítima (`301` de `…/<recordID>` a `…/<recordID>/`) quedaba como «sin destino» y habría dado una PARADA falsa en la comprobación 3.

**Remedio** (`backend/src/scripts/comprobar-bbb.ts`, el bloque «T-06 y T-07» antes de `fechaLegible`). «El mismo recurso» es solo lo que un servidor no puede distinguir:
- el fragmento;
- la caja del esquema y del host, y el puerto por omisión (los normaliza `URL`);
- «.» y «..» (los resuelve `URL`, igual que `fetch` al pedir);
- la caja de los dígitos de un `%XX` y la codificación de un carácter no reservado (`%7E` por `~`). Las dos son normalizaciones equivalentes de RFC 3986, §6.2.2.1 y §6.2.2.2.

En concreto:
- `rutaNormalizada` ya no quita la barra final.
- La consulta se compara cruda (`consultaCruda`): lo que va desde «?» hasta el fragmento, así que «?» vacío ≠ sin consulta, y el orden cuenta.
- `%2F` contra `/` y las barras dobles siguen siendo distintos.
- Todo lo que es otra URL se sigue, dentro del máximo de 2 saltos, que ya corta los ciclos.

### 2. Estados vecinos: qué decide `mismoRecurso`, qué informa `video` y con qué código sale

En el **primer salto**, una URL distinta se sigue: dos peticiones, «redirección: sí, al mismo host» y salida 0 con el `206`. En el **segundo**, se sigue igual: tres peticiones y salida 0. En el **tercero**, la URL distinta da «redirección: más de 2 saltos; no se sigue», tres peticiones y salida 1. El mismo recurso da, en cualquier salto, «redirección: sin destino que seguir; no se sigue», salida 1 y sin volver a pedir.

| Estado | `mismoRecurso` | Qué informa `video` y con qué sale | ¿Cambia respecto de mi remedio de T-06? |
|---|---|---|---|
| barra final agregada | distinto | se sigue (1.º y 2.º: salida 0; 3.º: «más de 2 saltos», 1) | **sí** (antes: «sin destino») |
| barra final quitada | distinto | ídem | **sí** |
| «?» vacío contra sin consulta, y al revés | distinto | ídem | **sí** |
| consulta en otro orden | distinto | ídem | no (ya era distinto) |
| `%7E` / `~` | **mismo** | «sin destino», 1 | no |
| `%2F` / `/` | distinto | se sigue | no |
| `%2f` contra `%2F` | **mismo** (caja de los dígitos hexadecimales, RFC 3986 §6.2.2.1) | «sin destino», 1 | no (ya se ponían en mayúsculas) |
| barra doble (`/a//v.mp4`) | distinto | se sigue | no |
| `.` y `..` que vuelven a la misma | **mismo** | «sin destino», 1 | no |
| punto final en el host (`host.`) | otro host | «sí, a otro host», no se sigue, 1 | no |
| `http` contra `https` del mismo host | distinto (otro esquema; `video` lo acepta como mismo host, O-08) | se sigue, «sí, al mismo host» | no |
| solo fragmento (`#x`, `#`) | **mismo** | «sin destino», 1 | no |
| fragmento distinto | **mismo** | «sin destino», 1 | no |
| caja del esquema o del host | **mismo** | «sin destino», 1 | no |
| `:443` en https, `:80` en http | **mismo** | «sin destino», 1 | no |
| la ruta en otra caja | distinto | se sigue | no |
| A → B → A | cada salto va a otro recurso | se sigue A→B y B→A; en el tercero, «más de 2 saltos», 3 peticiones, 1 | no |
| A → B → B (o `B#y`) | el segundo salto es el mismo | «sin destino» en el segundo, 2 peticiones, 1 | no |

- Cambian respecto de T-06 solo la barra final (agregada o quitada) y «?» vacío contra sin consulta.
- Los casos de T-04 y T-06 del tester siguen verdes: ATQ-VIVO-12 (r1), ATQ-VIVO-52 (r2) y ATQ-VIVO-91 (r3). También ATQ-VIVO-90 «es otro recurso: se sigue» y los dos de T-07.

### 3. Casos

Comando: `npx vitest list src/scripts/comprobar-bbb.test.ts` (`backend/`). Da **95** casos (antes 64): **34** con `(T-07)` (`grep -ac "(T-07)"`) y 12 con `(T-06)`.

**Casos nuevos (34)**, todos en `backend/src/scripts/comprobar-bbb.test.ts`, describe «scripts/comprobar-bbb: video sigue una redirección a otro recurso del mismo host (VIVO-1A14, T-07)»:
- **Por cada uno de los 9 otros recursos, 3 casos (27).** Los 9 son: «barra final agregada (directorio)», «barra final quitada», ««?» vacío contra sin consulta», «sin consulta contra «?» vacío», «la consulta en otro orden», «%2F contra /», «una barra doble», «http contra https del mismo host» y «la ruta en otra caja». Los tres títulos son:
  - «VIVO-1A14 (T-07): en el primer salto, <nombre> es otro recurso: se sigue (dos peticiones, salida 0)»
  - «VIVO-1A14 (T-07): en el segundo salto, <nombre> es otro recurso: se sigue (tres peticiones, salida 0)»
  - «VIVO-1A14 (T-07): en el tercer salto, <nombre> es otro recurso: «más de 2 saltos» (tres peticiones, salida 1)»
- **«VIVO-1A14 (T-07): en el primer salto, <nombre> es el mismo recurso: «sin destino» (una petición, salida 1)» (5)**, con «%2f contra %2F», «%7E contra ~», ««.» y «..» que vuelven a la misma», «el puerto :80 por omisión en http» y «un fragmento distinto».
- «VIVO-1A14 (T-07): un punto final en el host es otro host: «a otro host», no se sigue»
- «VIVO-1A14 (T-07): A → B → A se sigue hasta el tercer salto y se corta por «más de 2 saltos»»

**Orden casos → código:** todos los escribí antes del código. Los vi en rojo los 12 que el código viejo rompía: barra final y «?» vacío, en los tres saltos. Los otros 22 ya pasaban: fijan estados que el remedio no debía cambiar.

**Casos míos de la ronda 2 que quité** (fijaban la equivalencia equivocada; no son del tester), 4 en total:
- de la lista del primer salto, «con una barra final»;
- del segundo salto, «?», «/» y «/#x» (el bucle `for (const sufijo of …)` pasó de `["#x", "?", "/", "/#x"]` a `["#x", "#"]`, que suma el caso del «#» solo).

Las tres primeras variantes ahora las cubren los casos de T-07, con la conducta correcta. Saldo: 64 − 4 + 1 + 34 = 95.

### 4. Verificación

| Qué | Comando (`backend/`) | Última línea |
|---|---|---|
| lint | `npm run lint`, salida 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| test | `npx vitest run src/config src/adapters/live src/scripts src/core/envivo test/envivo-sin-livekit.test.ts test/envivo-01a-r1.ataque.test.ts test/envivo-01a-r2.ataque.test.ts test/api-real.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/guarda-clase-r1.ataque.test.ts test/guarda-clase-r2.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/temas-01a-r3.ataque.test.ts`, salida 0 | `Test Files  27 passed (27)` · `Tests  616 passed (616)` |
| build | `npm run build`, salida 0 | `> tsc -p tsconfig.json` |

- Es el comando de la ronda del tester; las diez `*.ataque` (r1, r2 y r3) están dentro de las carpetas que corre.
- 616 = los 585 de la ronda más 31 (34 nuevos, menos 4 quitados, más 1 del «#»). **Cero rojos.**

### 5. Mutaciones

Guion `scratchpad/envivo01/mutaciones_r3.py` (con `mutar.py`): copia previa, ancla única, mis pruebas y las `*.ataque` de `scripts/` (r1, r2 y r3), restauración y `filecmp` byte a byte. Las 5 quedaron «restaurado idéntico: True».

| Id | Ancla → cambio en `comprobar-bbb.ts` | Qué cayó |
|---|---|---|
| P1 | `consultaCruda(a) === consultaCruda(b)` → `a.search === b.search` | los 6 de «?» vacío contra sin consulta, y al revés |
| P2 | volver a quitar la barra final en la comparación de rutas | ATQ-VIVO-90 ×2 y los 6 míos de la barra final |
| P3 | `codigo.toUpperCase()` → `codigo` | «…%2f contra %2F es el mismo recurso…» |
| P4 | `url.href.split("#")[0] ?? ""` → `url.href` | 2 de T-06 (fragmento distinto con consulta, y solo fragmento) |
| P5 | `a.protocol === b.protocol &&` → `true &&` | los 3 de «http contra https del mismo host» |

### 6. `git status --short` contra "Se toca"

- 33 rutas de código (`git status --short --untracked-files=all`, sin `docs/`, `AGENTS.md`, `CLAUDE.md` ni `tester.md`): mis 23 de "Se toca" y las 10 `*.ataque` del tester (r1, r2 y r3), que no toqué.
- En esta ronda cambié 2 archivos, los dos de "Se toca": `backend/src/scripts/comprobar-bbb.ts` y `backend/src/scripts/comprobar-bbb.test.ts`.
- Sin PARADA.

### 7. Desviaciones

- Quité 4 casos míos de la ronda 2, que fijaban la equivalencia de la barra final y de «?» (§3). Las variantes las cubren ahora casos de T-07, con la conducta correcta.
- Igualo `%2f` con `%2F`: es una equivalencia explícita de RFC 3986, §6.2.2.1, no una duda.
- No traté O-16 a O-19: fuera del alcance acotado de esta ronda.

## ENVIVO-01b — implementación

Programador nuevo (01a la implementó otro). Base: `fff958a`. Plan: `plan.md`, SHA-256 `5b76bcdd…7f6`.

### Fase 1 (hasta la PARADA de la migración), 2026-11-18
- `shared/src/envivo.ts` (nuevo) y `shared/src/index.ts`: esquemas de las rutas 1 a 5, con `sesionEnVivoIdSchema` (N-23) como único prefijo «palabra:», y `CODIGOS_ENVIVO`.
- `core/envivo/sesiones.ts` y `entrada.ts` y `core/eventos/envivo.ts`, con sus pruebas (VIVO-1B02 a 1B05, la parte pura de VIVO-1B10 y los datos de `CLASE_POR_COMENZAR`). `core/envivo/` solo importa `@campus/shared` y rutas relativas de `core/` (C-20 en verde).
- `schema.prisma`: el enum y los cinco modelos de §E1.5, con sus comentarios de lo escrito a mano.
- Migración `backend/prisma/migrations/20261118190710_envivo_01_clases_en_vivo/migration.sql`, creada con `--create-only` y **sin aplicar** (`prisma migrate status`: «Following migration have not yet been applied»). SHA-256 `e73dd7cd7eaadb907d67d386fe28e55590b0ef5efab302f4f5a9287058467eef`, 173 líneas.
- La fase 2 esperó la confirmación escrita del humano (2026-11-18): «Confirmo la migración envivo_01_clases_en_vivo: aplícala en campus_dev con prisma migrate dev y reanuda al programador con la segunda fase.»

### Fase 2, 2026-11-18

Plan: `docs/trabajo/ENVIVO-01-clases-en-vivo/plan.md` (SHA-256 `5b76bcdd…7f6`), subentrega 01b. Hecho el paso 4 del plan completo (shared → core → migración → adapters, cola, handler, `app.ts`, pruebas, lista cerrada y README). C-2 queda para el tester (ronda 0 bis).

**Migración** (antes de aplicarla comprobé el SHA-256 `e73dd7cd…7eef`: igual al confirmado):
- `npx prisma migrate dev` (desde `backend/`, solo la base local; sin drift, sin reinicio ni migración nueva) → «Your database is now in sync with your schema.» (aplicó solo `20261118190710_envivo_01_clases_en_vivo`).
- `npx prisma migrate status` → «Database schema is up to date!»
- `npx prisma generate` → «✔ Generated Prisma Client (7.10.0) to .\src\adapters\db\generated in 188ms»
- Las salidas se filtraron sin copiar la línea del datasource.

**Archivos (`git status --short`, sin `docs/trabajo/`): 29 entradas, 29 archivos** de los 30 de "Se toca" (§E3.2). Falta `backend/test/lecturas-fx-r1.ataque.test.ts` (C-2, ronda 0 bis del tester). De los 29, cuatro `*.ataque` las cambió el tester en su ronda 0 (C-1, C-3, C-4 y C-20); yo no las abrí para escribir.
- Creados (15): `shared/src/envivo.ts`; `backend/src/core/envivo/sesiones.ts` y `.test.ts`; `backend/src/core/envivo/entrada.ts` y `.test.ts`; `backend/src/core/eventos/envivo.ts` y `.test.ts`; `backend/prisma/migrations/20261118190710_envivo_01_clases_en_vivo/migration.sql`; `backend/src/adapters/db/sesiones-en-vivo.ts`; `backend/src/handlers/envivo/sesiones.ts`; `backend/test/ayudas-envivo.ts`; `backend/test/migracion-envivo-01.integracion.test.ts`; `backend/test/envivo-sesiones.integracion.test.ts`; `backend/test/envivo-sesiones-autorizacion.integracion.test.ts`; `backend/test/envivo-entrada.integracion.test.ts`.
- Modificados por mí (10): `shared/src/index.ts`; `backend/prisma/schema.prisma`; `backend/src/adapters/db/index.ts`; `backend/src/adapters/queue/colas.ts`; `backend/src/app.ts` (la línea de `forosHandler` intacta; el registro nuevo va después); `backend/src/config/envivo.ts` (solo `export`); `backend/test/proveedor-de-aula-en-memoria.ts`; `backend/test/clases-archivadas-matriz.integracion.test.ts` (lista cerrada: solo `POLITICAS`); `backend/src/handlers/README.md`; `backend/src/adapters/README.md`.
- "No se toca": `git diff --quiet fff958a -- backend/src/core/envivo/proveedor.ts backend/src/adapters/live backend/src/scripts backend/test/setup.ts backend/src/middleware backend/src/adapters/auth backend/src/adapters/db/borrado-de-clase.ts infra` → sin cambios. En `frontend/` solo cambió la línea de C-4 del tester.

**Verificación (comando y última línea):**
- `shared`: `npm run build` → `> tsc -p tsconfig.json` (código 0); `npm run lint` → «All matched files use Prettier code style!».
- backend: `npm run lint` → `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` (código 0); `npm run build` → `> tsc -p tsconfig.json` (código 0).
- backend, suite de los módulos tocados y las vigiladas: `npx vitest run src/core/envivo src/core/eventos src/config src/adapters/live src/scripts` más 63 archivos de `test/`:
  - los `envivo-*`, `migracion-envivo-01`, `clases-archivadas-matriz` y `clases-archivadas-r1`, `sesiones-y-cadena` y `lecturas-fx-r1/r2`;
  - las migraciones anteriores, `higiene-de-pruebas`, `arquitectura-cuentas-r1`, `temas-01a-r1/r3`, `hilo-01c-r1`, `muro-c-r1/r2`, `tareas-01b-r1` y `bloqueo-usuario`;
  - `calificaciones-estatico*`, `calificaciones-lecturas-estatico`, `exportacion-calificaciones-estatico`, `foros-estatico`, `foros-01a-r1-archivada` y `entregas-01b-r1`;
  - los `logs-*`, `arranque-r1`, `api-real`, `guarda-clase-r1/r2`, `guarda-todas-las-rutas` y `middleware-orden`;
  - `gestion-clases-autorizacion`, `movimientos-inscripcion` y `recursos-autorizacion`.
  - Resultado: `Test Files  1 failed | 87 passed (88)` y `Tests  1 failed | 1385 passed (1386)`. **El único rojo es C-2** (`lecturas-fx-r1.ataque.test.ts`, «…veintinueve lecturas…»): la única diferencia es `+ "adapters/db/sesiones-en-vivo.ts:1"`. C-1, C-3, C-4 y C-20, en verde.
- frontend: `npm run lint` → `> tsc -b` (código 0); `npm run build` → «✓ built in 1.28s»; `npx vitest run src/lib` → `Tests  296 passed (296)` (23 archivos).
- `npx prisma validate` → «The schema at prisma\schema.prisma is valid 🚀».

**El dato para C-2 (lo escribe el tester en la ronda 0 bis):** la prueba cuenta cuántas veces aparece el texto `instantaneaUnica: true` en el archivo; no es un número de línea. El valor es **`"adapters/db/sesiones-en-vivo.ts:1"`**: una sola aparición, en la línea 309, dentro de `listarSesiones`, y ninguna en un comentario.
- La entrada va en su lugar alfabético, entre `"adapters/db/recursos.ts:2",` y `"adapters/db/tareas.ts:2",`, con el comentario del plan: «// ENVIVO-01b, C-2 (§"Acceso a datos"): listarSesiones corre en la instantánea única (lee la fila del cursor). El conteo es del texto del archivo; el número lo declara el programador.».
- El título del `it` cambia «veintinueve lecturas» por «treinta lecturas» y suma «, una de sesiones en vivo» a la enumeración.

**Pruebas requeridas de 01b → archivo y título exacto.** Conteo: `npx vitest list src/core/envivo src/core/eventos/envivo.test.ts test/migracion-envivo-01.integracion.test.ts test/envivo-sesiones.integracion.test.ts test/envivo-entrada.integracion.test.ts test/envivo-sesiones-autorizacion.integracion.test.ts | grep -ac "VIVO-1B"` → **135**. Por archivo: `sesiones.test.ts` 19, `entrada.test.ts` 10, `eventos/envivo.test.ts` 2, `migracion-envivo-01` 8, `envivo-sesiones` 22, `envivo-entrada` 14 y `envivo-sesiones-autorizacion` 60.
- VIVO-1B01 → `test/migracion-envivo-01.integracion.test.ts`:
  - «VIVO-1B01a: los datos de FORO-01 no cambian, y las cinco tablas y el tipo quedan en el esquema»
  - «VIVO-1B01b: la duración 14 y 301 falla por el CHECK; 15 y 300 pasan»
  - «VIVO-1B01c: un termina_en distinto de inicio + duración falla por el CHECK»
  - «VIVO-1B01d: una invitación con clase y persona, o con ninguna, falla por el CHECK»
  - «VIVO-1B01e: una grabación 'lista' sin tamaño falla por el CHECK; con tamaño pasa»
  - «VIVO-1B01f: una clase vinculada a sí misma falla por el CHECK; a otra pasa»
  - «VIVO-1B01g: los índices parciales, el de INCLUDE y los de termina_en existen (pg_indexes)»
  - «VIVO-1B01h: borrar una clase borra sus sesiones y sus referencias; borrar una sesión deja la grabación con sesion_id nulo»
- VIVO-1B02 → `src/core/envivo/sesiones.test.ts`, «VIVO-1B02a» a «VIVO-1B02g»:
  - título vacío, invisibles y 121: «VIVO-1B02b: título vacío, de solo invisibles o de 121 caracteres ⇒ 400 VALIDACION»
  - inicio pasado: «VIVO-1B02c: inicio pasado ⇒ 400 «La fecha y hora deben ser futuras.»; justo ahora pasa»
  - `null`: «VIVO-1B02d: inicio null es «ahora» (Iniciar ahora)»
  - 367 días: «VIVO-1B02e: hasta 366 días adelante; a 367 días ⇒ 400»
  - duraciones: «VIVO-1B02f: duración 14 y 301 ⇒ 400; 15 y 300 pasan; un decimal ⇒ 400»
  - por la API, en `test/envivo-sesiones.integracion.test.ts`: «VIVO-1B02 por la API: un inicio en el pasado responde 400 «La fecha y hora deben ser futuras.» sin escribir»
- VIVO-1B03 → `sesiones.test.ts`: «VIVO-1B03a: a 2 horas, inicio − 15 min»; «VIVO-1B03b: a 10 minutos (o ya empezada), ahora; nunca antes de ahora».
- VIVO-1B04:
  - `sesiones.test.ts`: «VIVO-1B04a: versión distinta ⇒ 409 SESION_MODIFICADA»; «VIVO-1B04b: abierta ⇒ 409 SESION_YA_INICIADA (también con la versión distinta)»; «VIVO-1B04c: sin abrir y con la misma versión, no lanza»; «VIVO-1B04d: cancelar una abierta ⇒ 409 SESION_YA_INICIADA; sin abrir, no lanza».
  - `envivo-sesiones.integracion.test.ts`: «VIVO-1B04 por la API: otra versión ⇒ 409 SESION_MODIFICADA; una abierta ⇒ 409 SESION_YA_INICIADA; sin escribir».
- VIVO-1B05 (§E3.1, casos (a) a (g)) → `src/core/envivo/entrada.test.ts`:
  - «VIVO-1B05 rol: maestro de la clase y admin moderan; el alumno asiste»
  - «VIVO-1B05 nombre: el admin entra como «Administración»; los demás, con su nombre»
  - «VIVO-1B05 (a): abiertaEn nulo ⇒ 409 no iniciada, también con el aula existente»
  - «VIVO-1B05 (b): createTime nulo (el proveedor no conoce el aula) ⇒ 409 no iniciada»
  - «VIVO-1B05 (c): aula creada sin nadie dentro ⇒ entra con ese createTime»
  - «VIVO-1B05 (d): 51 participantes con 1 moderador y cupo 50 ⇒ 409 SALA_LLENA»
  - «VIVO-1B05 (e): 50 participantes con 1 moderador ⇒ entra»
  - «VIVO-1B05 (f): 2 participantes con 5 moderadores cuenta cero asistentes ⇒ entra»
  - «VIVO-1B05 (g): con tipo «sala», los textos de la sala en (a), (b) y la sala llena»
  - «VIVO-1B05 (h): exigirSesionAbierta, el paso 1 aparte, con el texto de la clase o de la sala»
- VIVO-1B06:
  - `envivo-sesiones.integracion.test.ts`:
    - «VIVO-1B06: 201; la fila con termina_en y un meetingID de 128 bits; un CLASE_POR_COMENZAR con start_after = inicio − 15 min y su id en trabajo_id»
    - «VIVO-1B06: dos sesiones nunca comparten meetingID»
    - «VIVO-1B06: si la transacción falla después de encolar, no queda sesión ni trabajo (misma transacción)»
    - «VIVO-1B06: con el INSERT forzado a fallar (autor inexistente, FK), no queda sesión ni trabajo»
    - «VIVO-1B06: cada encolar y cancelar de handlers/envivo/sesiones.ts lleva el sql de la transacción»
  - `src/core/eventos/envivo.test.ts`: «VIVO-1B06e: la cola se llama CLASE_POR_COMENZAR»; «VIVO-1B06f: los datos llevan solo el id de la sesión; nada de texto, correos ni llaves de más».
- VIVO-1B07 → `envivo-sesiones.integracion.test.ts`: «VIVO-1B07: «Iniciar ahora» (inicio null): el inicio es la hora del servidor y el trabajo es inmediato».
- VIVO-1B08 → `envivo-sesiones.integracion.test.ts`: «VIVO-1B08: editar el inicio cancela el trabajo viejo y crea otro con id nuevo; la versión sube»; «VIVO-1B08: editar solo el título no toca el trabajo; la versión sube».
- VIVO-1B09 → `envivo-sesiones.integracion.test.ts`: «VIVO-1B09: borra la fila y cancela su trabajo»; «VIVO-1B09: una abierta ⇒ 409 SESION_YA_INICIADA sin borrar ni cancelar».
- VIVO-1B10:
  - `envivo-sesiones.integracion.test.ts`:
    - «VIVO-1B10: próximas ascendentes y pasadas descendentes, de 20 en 20, con cursor y cursorInicio»
    - «VIVO-1B10: cursor sin posición, posición distinta, otro formato ISO o cursor de otra clase ⇒ 400 «cursor: no es válido»»
    - «VIVO-1B10: el alumno no recibe la versión y sus permisos son falsos; el maestro y el admin sí»
  - la parte pura, en `sesiones.test.ts`: «VIVO-1B10a» a «VIVO-1B10f».
- VIVO-1B11 → `test/envivo-entrada.integracion.test.ts`:
  - «VIVO-1B11: el maestro abre el aula con el meetingID de la fila y el cupo 50, marca abierta_en y entra como moderador con su nombre y el createTime de abrirSala; no-store»
  - «VIVO-1B11: el admin entra como moderador «Administración»»
  - «VIVO-1B11: el nombre y el rol no los cambia el cuerpo ni la consulta»
- VIVO-1B12 → `envivo-entrada.integracion.test.ts`:
  - «VIVO-1B12: sin abierta_en ⇒ 409 CLASE_EN_VIVO_NO_INICIADA sin llamar al proveedor»
  - «VIVO-1B12: con abierta_en y el aula desconocida para el proveedor ⇒ 409, sin abrirla»
  - «VIVO-1B12: con el doble «creada, sin nadie dentro», después de que el maestro la abrió, el alumno entra como asistente»
  - «VIVO-1B12: llena ⇒ 409 SALA_LLENA; con lugar ⇒ 200 asistente con el createTime de estadoDeLaSala; nunca llama a abrirSala»
  - «VIVO-1B12: con la sala llena, el moderador entra igual»
- VIVO-1B13 → `envivo-entrada.integracion.test.ts`: «VIVO-1B13: abrirSala falla ⇒ 503 ENVIVO_NO_DISPONIBLE sin marcar abierta_en; estadoDeLaSala falla ⇒ 503 al alumno»; «VIVO-1B13: sin la cuenta del proveedor (la app de la configuración, sin BBB_*), 503 sin marcar abierta_en».
- VIVO-1B14:
  - `envivo-sesiones.integracion.test.ts`: «VIVO-1B14: editar, cancelar y entrar responden 404 SESION_NO_ENCONTRADA, sin escribir ni encolar».
  - N-09, en `envivo-entrada.integracion.test.ts`: «VIVO-1B14: con abrirSala retenido, cancelar la sesión ⇒ la entrada responde 404 SESION_NO_ENCONTRADA sin firmar».
- VIVO-1B15 → `envivo-sesiones.integracion.test.ts` (el segundo, con `formadasDetrasDe` y `timeout` de 30 s):
  - «VIVO-1B15: dos ediciones a la vez con la misma versión: una 200 y la otra 409 SESION_MODIFICADA»
  - «VIVO-1B15: con la fila de la clase retenida por otra transacción que cambia la sesión, la edición espera a la clase y responde 409 SESION_MODIFICADA (no 404 ni 200)»
- VIVO-1B16 → `envivo-entrada.integracion.test.ts`: «VIVO-1B16: ninguna línea de programar, editar o entrar contiene el secreto, checksum= ni la URL de entrada».
- VIVO-1B17 → `envivo-sesiones.integracion.test.ts`: «VIVO-1B17: cuerpo ausente, tipos equivocados y consultas mal formadas responden 400 en español, sin escribir»; «VIVO-1B17: los campos de más se ignoran (ni el meetingID ni abierta_en se pueden escribir desde el cuerpo)».
- VIVO-1B18 (plantilla de autorización, rutas 1 a 5, con el HEAD de la 1) → `test/envivo-sesiones-autorizacion.integracion.test.ts`. Son 60 casos «VIVO-1B18 ruta <n> (<nombre>): …», uno por ruta y actor:
  - «sin token, 401 NO_AUTENTICADO»
  - «maestro de la clase con el cambio de contraseña pendiente, 403 CAMBIO_DE_CONTRASENA_REQUERIDO»
  - «alumno inscrito con acceso restringido, 403 ACCESO_RESTRINGIDO»
  - «el alumno inscrito, rol no admitido, 403 ROL_NO_PERMITIDO» (rutas 2 a 4)
  - «clase ajena e inexistente, 403 SIN_ACCESO_A_LA_CLASE con el mismo cuerpo»
  - «clase archivada, estudiante|maestro|admin»: en la ruta 1, maestro y admin 200 y alumno 409; en las rutas 2 a 5, 409 `CLASE_ARCHIVADA` (o `ROL_NO_PERMITIDO` al alumno en las rutas 2 a 4)
  - «<actor> con acceso responde con éxito y sin campos prohibidos»
  - Cada caso afirma además que el cuerpo no lleva `estadoPago`, `accesoRestringido`, `meetingId`, `recordId`, `clave`, `checksum`, `BBB_SECRET`, `trabajoId` ni `terminaEn`. La única excepción es el valor de `url` de una entrada, que es el enlace firmado.
- VIVO-1B19 → `envivo-sesiones.integracion.test.ts`: «VIVO-1B19: editar solo la duración recalcula termina_en y no toca el trabajo; editar el inicio lo recalcula y recrea el trabajo»; «VIVO-1B19: una sesión en curso (empezó hace 10 min, dura 60) sale en próximas; una que terminó hace un minuto, en pasadas».
- VIVO-1B20 → `envivo-entrada.integracion.test.ts`: «VIVO-1B20: abrirSala deja el aula sin nadie dentro y con createTime; la segunda devuelve el mismo; estadoDeLaSala lo informa»; «VIVO-1B20: en el modo por omisión, abrirSala deja el aula abierta como en 01a». VIVO-1A12 y los ATQ-VIVO-07 siguen verdes en la corrida de arriba.
- Lista cerrada → `clases-archivadas-matriz.integracion.test.ts`: ADM-1A09 (a) suma las 6 entradas y queda en verde.

**Mutaciones.** Método: copia en el scratchpad, un solo cambio en un ancla única, restauración desde la copia y `cmp`. Los archivos mutados quedaron idénticos. Nunca muté `schema.prisma`, la migración ni el cliente generado.

| Id | Guarda | Archivo | Rojo con la mutación |
|---|---|---|---|
| M01 | paso 1, sin `abierta_en` | `core/envivo/entrada.ts` | VIVO-1B05 (a), (g) y (h); VIVO-1B12 «sin abierta_en…» |
| M02 | paso 2, `createTime` nulo | `entrada.ts` | VIVO-1B05 (b) y (g); VIVO-1B12 «aula desconocida…» |
| M03 | cupo (`>=` → `>`) | `entrada.ts` | VIVO-1B05 (d) y (g); VIVO-1B12 «llena…» |
| M04 | asistentes sin restar moderadores | `entrada.ts` | VIVO-1B05 (e) y (f); VIVO-1B12 «llena…» |
| M05 | `bloquearClase` al editar | `adapters/db/sesiones-en-vivo.ts` | VIVO-1B15 «con la fila de la clase retenida…». En la primera pasada sobrevivió: la carrera de las dos ediciones no la vigilaba, y por eso sumé ese caso |
| M06 | la versión al editar | `core/envivo/sesiones.ts` | VIVO-1B04a; VIVO-1B04 por la API; VIVO-1B15 |
| M07 | abierta antes que versión | `sesiones.ts` | VIVO-1B04b |
| M08 | editar el inicio reprograma el trabajo | `sesiones-en-vivo.ts` | VIVO-1B08 (inicio); VIVO-1B19 |
| M09 | editar cancela el trabajo viejo | `sesiones-en-vivo.ts` | VIVO-1B08 (inicio); VIVO-1B19 |
| M10 | cancelar cancela el trabajo | `handlers/envivo/sesiones.ts` | VIVO-1B09; VIVO-1B14 (N-09); VIVO-1B06 (la estática) |
| M11 | el evento con el `sql` de la transacción | `handlers/envivo/sesiones.ts` | VIVO-1B06 «cada encolar y cancelar … lleva el sql» |
| M12 | la lista con `accesoRestringido` y sin el esquema | `handlers/envivo/sesiones.ts` | VIVO-1B18 ruta 1, 5 casos |
| M13 | la entrada con `meetingId` y sin el esquema | `handlers/envivo/sesiones.ts` | 10 casos rojos de 74: VIVO-1B11 (3), VIVO-1B12 (3) y los de la ruta 5 de VIVO-1B18 |
| M14 | `Cache-Control: no-store` | `handlers/envivo/sesiones.ts` | VIVO-1B11 (maestro); VIVO-1B12 «llena…» |
| M15 | `404` sin firmar si la sesión ya no existe | `handlers/envivo/sesiones.ts` | VIVO-1B14 (N-09) |
| M16 | sin `abierta_en`, no preguntar al proveedor | `handlers/envivo/sesiones.ts` | VIVO-1B12 «sin abierta_en…» |
| M17 | el alumno sin versión ni permisos | `sesiones.ts` | VIVO-1B10f; VIVO-1B10 por la API |

- **No mutado (lo declaro):** el `bloquearClase` de programar y el de cancelar.
  - Al cancelar, el `deleteMany` exige `abiertaEn: null` y la sesión se lee dentro de la clase. Sin el candado, el resultado visible solo cambia en una carrera con la apertura del aula.
  - Esa apertura no toma el candado de la clase (§D-4, «fuera de transacción»).
  - Queda como punto de ataque para el tester.

**Matriz de avisos y recargas:** no aplica (01b no tiene interfaz).

**Decisiones que el plan no fijaba:**
1. Los datos de `CLASE_POR_COMENZAR` son `{ sesionEnVivoId }`: apliqué N-23 también al evento, donde «Cambios por capa» decía `{ sesionId }`.
2. El título es de una sola línea (`textoDeUnaLineaSchema(120)`) y `core/` lo recorta.
3. `momento` es obligatorio en la consulta; el cursor pasa a minúsculas en `shared/`, como los ids de ruta.
4. `sesionEnVivoRespuestaSchema` (`{ sesion }`) para programar (201) y editar (200). Cancelar responde 204 sin cuerpo.
5. `puedeIniciar` es verdadero para el moderador aunque la sesión ya se haya abierto; `puedeGestionar`, solo si no se ha abierto. Ninguno de los dos mira si la clase está archivada: en una archivada las escrituras ya dan 409 y el frontend pinta su solo lectura.
6. La entrada del moderador escribe `abierta_en` en cada apertura (queda la hora de la última), como dice §D-4 («SET abierta_en = now()»). Así el sondeo de 01d (sesiones abiertas en los últimos 30 días) cuenta la última apertura.
7. `exigirSesionAbierta` es una función nueva de `core/envivo/entrada.ts`: el paso 1 de §E3.1 aparte, para que el handler responda 409 sin llamar al proveedor (VIVO-1B12). `decidirEntradaDeAsistente` la sigue aplicando.
8. `comprobarPosicionDelCursor` devuelve la fila comprobada, para no repetir la comprobación con un `??`.
9. VIVO-1B07 comprueba «≈ ahora» con las horas de antes y de después de la petición, no con un reloj fijo: `construirApp` no recibe reloj y el plan solo le suma `envivo`.
10. VIVO-1B06 suma una prueba que lee el código (`handlers/envivo/sesiones.ts`, por su ruta explícita). Es la única forma de vigilar que el handler pasa `sql` (M11). Entra en el inventario (1) de las subentregas siguientes.
11. Las palabras prohibidas se buscan en todo el cuerpo salvo en el valor de `url` de la entrada, que por fuerza lleva el `meetingID` y la firma del proveedor (§D-6).

**Dudas y avisos:**
- La cola nueva entra en `OPCIONES_DE_COLAS` (`colas.ts`) y no puso en rojo ninguna prueba fuera del inventario.
- `migracion-envivo-01` deja en la base desechable dos grabaciones de prueba sin clase, en estado `borrada`. La base es de cada corrida.
- No hubo ningún incidente con archivos de entorno ni con el proveedor.

## Corrección de la ronda 1 — 01b

Fecha: 2026-11-18. Base: el árbol de la ronda 1 del tester (`reporte-tester.md`, «## Ronda 1 — 01b») y la verificación del manager (`revision.md`, M-01, M-02 y la nota de la decisión 8). No toqué ninguna `*.ataque`, ni `schema.prisma`, ni la migración. Contra la base local no corrí nada, y solo usé archivos de "Se toca" de 01b. Las copias de las mutaciones viven en `scratchpad\programador-01b\`.

### T-08 — corregido
- **Causa:** `listarSesiones` leía la fila del cursor por `{ id, claseId }`, y `comprobarPosicionDelCursor` solo comparaba su `inicio`. Nunca miraba si la fila seguía en la lista que se pide (`termina_en` contra `ahora`).
- **Remedio:** la comprobación de la posición revisa también el filtro del momento (la nota del manager sobre la decisión 8).
  - `backend/src/core/envivo/sesiones.ts`:
    - `esDelMomento` (línea 154) es el mismo corte que el filtro de la página: en próximas, `termina_en >= ahora`; en pasadas, `termina_en < ahora`.
    - `comprobarPosicionDelCursor(fila, { cursorInicio, momento, ahora })` (línea 168) responde 400 «cursor: no es válido» en tres casos: la fila no existe en la clase, no es del momento o su `inicio` es otro.
  - `backend/src/adapters/db/sesiones-en-vivo.ts` (líneas 289-301): la fila del cursor se lee con `terminaEn`, y a la comprobación se le pasan `momento` y `ahora`. El `ahora` es el mismo que filtra la página, dentro de la misma instantánea.
- Con esto, ATQ-VIVO-B01a y B01b pasan a verde.

### T-09 — corregido
- **Causa:** al editar, el `updateMany` lleva `version` y `abiertaEn: null`; al cancelar, el `deleteMany` lleva `abiertaEn: null`. Si otra transacción cambió la fila entre la lectura y la escritura, afectan 0 filas, y ese caso siempre se traducía a `404`. La entrada del moderador marca `abierta_en` sin tomar la clase (§D-4).
- **Remedio:** cuando la escritura no toca ninguna fila, se relee la sesión. Es otra sentencia de la misma transacción en READ COMMITTED, así que ve lo confirmado. Después `core/` dice por qué no se escribió.
  - `backend/src/core/envivo/sesiones.ts`, `motivoSinFilasAfectadas` (línea 129), en el mismo orden que `decidirEdicion`:
    - la fila no existe: 404 `SESION_NO_ENCONTRADA`;
    - está abierta: 409 `SESION_YA_INICIADA`;
    - sigue sin abrir: 409 `SESION_MODIFICADA`, porque otra persona la cambió en medio.
  - `backend/src/adapters/db/sesiones-en-vivo.ts`: `errorSinFilasAfectadas` (línea 132), que usan editar (línea 188) y cancelar (línea 223).
- Con esto, los dos ATQ-VIVO-B03 pasan a verde.

### M-02 — sin cambio
El candado de programar y el de cancelar se quedan. Los vigilan ATQ-VIVO-B02a (cancelar contra editar el inicio) y ATQ-VIVO-B02b (programar contra borrar la clase), las dos pruebas del tester, con sus mutaciones MR-1 y MR-2.

### Hermanos de T-08: lo que la fila del cursor debe cumplir para pertenecer a la lista
| Hermano o estado vecino | Qué responde | ¿Aplica el remedio? | Prueba |
|---|---|---|---|
| Cursor de otra clase (el id de una sesión ajena) | 400 «cursor: no es válido»: la fila se lee con `claseId` de la ruta y no se encuentra | Ya cubierto antes | VIVO-1B10 («…cursor de otra clase…») |
| Cursor de próximas usado en pasadas | 400, el mismo mensaje | Sí, aplicado (`esDelMomento`) | VIVO-1B10g, VIVO-1B10h, ATQ-VIVO-B01a |
| Cursor de pasadas usado en próximas | 400 | Sí, aplicado | VIVO-1B10g, VIVO-1B10h |
| La fila del cursor terminó entre dos páginas de próximas | 400 (en pasadas sí sirve: 200) | Sí, aplicado | VIVO-1B10h, ATQ-VIVO-B01b |
| `termina_en` exactamente igual a `ahora` | Es de próximas; en pasadas, 400 | Sí; el corte es el mismo que el de la página | VIVO-1B10g (borde, con reloj fijo en `core/`) |
| La fila del cursor se canceló (se borró) entre dos páginas | 400 (no se encuentra) | Ya cubierto; ahora con caso | VIVO-1B10h («cancelada entre páginas») |
| La fila del cursor se editó entre dos páginas (cambió su `inicio`) | 400 (la posición no coincide como texto) | Ya cubierto | VIVO-1B10 («posición distinta») y VIVO-1B10c |
| `inicio` correcto con otro `id` | Si ese id es otra sesión de la clase, del momento y con ese mismo `inicio`, es una posición válida de la lista y responde 200 desde ella; en cualquier otro caso, 400 | Ya cubierto: la fila del cursor se busca por su id, y el `inicio` se compara con el de esa fila | VIVO-1B10 («posición distinta») |
| Un id de otra lista o tabla del sistema (una clase, una tarea) | 400 (no es una sesión de la clase) | Ya cubierto; ahora con caso | VIVO-1B10h («un id de otra tabla») |
| Posición en otro formato ISO (`+00:00`) | 400 | Ya cubierto | VIVO-1B10 y VIVO-1B10c |
| Cursor sin posición, o posición sin cursor | 400 | Ya cubierto (`cursorDeSesiones`) | VIVO-1B10, VIVO-1B10b |
| El orden de cada lista | Próximas va ascendente por `(inicio, id)` y pasadas descendente: el keyset de una no sirve en la otra. Con el filtro del momento, el cursor de una lista nunca entra a la otra | Sí, por el filtro del momento | VIVO-1B10 (orden), VIVO-1B10h |
| Las salas del admin (01c) | Se listan igual, por momento | No aplica en 01b; queda escrito para 01c | — |

### Hermanos de T-09: cada escritura que traduce «0 filas» a un código y cada causa
| Escritura | Causa de 0 filas | Código | ¿Aplica el remedio? |
|---|---|---|---|
| Editar (`updateMany` con `version` y `abiertaEn: null`) | No existe, o es de otra clase (no se encuentra al leerla, antes de escribir) | 404 `SESION_NO_ENCONTRADA` | Ya era así: 404 en la primera lectura (VIVO-1B14) |
| Editar | Ya estaba abierta al leerla | 409 `SESION_YA_INICIADA` | Ya era así, por `decidirEdicion` (VIVO-1B04 por la API) |
| Editar | Otra `version` al leerla | 409 `SESION_MODIFICADA` | Ya era así (VIVO-1B04, VIVO-1B15) |
| Editar | El moderador la abrió entre la lectura y el `updateMany` | 409 `SESION_YA_INICIADA` | **Sí, aplicado** (relectura; ATQ-VIVO-B03 editar, VIVO-1B04e) |
| Editar | La borraron en medio | 404 | Sí, por la relectura; en la práctica no ocurre: cancelar toma la clase y edita en serie (VIVO-1B04e lo fija en `core/`) |
| Editar | Otra edición cambió la `version` en medio | 409 `SESION_MODIFICADA` | Sí, por la relectura; tampoco ocurre en la práctica, por el candado de la clase (VIVO-1B15 con la clase retenida) |
| Orden entre causas | Abierta antes que versión | — | Igual en `decidirEdicion` y en `motivoSinFilasAfectadas` (VIVO-1B04b, VIVO-1B04e) |
| Cancelar (`deleteMany` con `abiertaEn: null`) | No existe u otra clase | 404 | Ya era así (VIVO-1B14) |
| Cancelar | Ya estaba abierta al leerla | 409 `SESION_YA_INICIADA` | Ya era así (VIVO-1B09) |
| Cancelar | El moderador la abrió entre la lectura y el `deleteMany` | 409 `SESION_YA_INICIADA` | **Sí, aplicado** (ATQ-VIVO-B03 cancelar, VIVO-1B04e) |
| Cancelar | La borraron o la cambiaron en medio | 404, o 409 `SESION_MODIFICADA` si sigue sin abrir | Sí, por la relectura (VIVO-1B04e) |
| Marcar `abierta_en` (`updateMany` sin otra condición que `id` y `claseId`) | La única causa de 0 filas es que ya no existe | 404 sin firmar (N-09) | No necesita relectura: no hay otra causa (VIVO-1B14 con `abrirSala` retenido) |
| Carrera inversa: el maestro abre el aula de una sesión que se está cancelando | Si la cancelación confirma antes del `updateMany`, el maestro recibe 404 sin firmar; si el `updateMany` gana, la cancelación recibe 409 | 404 / 409 | Se aplica en los dos sentidos (VIVO-1B14 N-09 y ATQ-VIVO-B03) |
| Carrera inversa: el maestro abre el aula de una sesión que se está editando | La marca espera la fila editada y después pone `abierta_en`: el maestro recibe 200 con la sesión ya editada. Si la marca gana, la edición recibe 409 | 200 / 409 | Sí (ATQ-VIVO-B03 editar) |

En la carrera inversa con cancelar queda un aula creada en el proveedor para una sesión que ya no existe, porque `abrirSala` corrió antes del 404.
- Nadie entra: no se firmó ninguna entrada.
- El proveedor la cierra sola cuando sigue vacía (en BigBlueButton, unos minutos sin nadie dentro: el estado límite 2 de §E3.1).
- Al no tener sesión, el sondeo de 01d nunca la registra.
- Lo dejo como dato para el manager. No lo cambio: el plan (§D-4) pone `abrirSala` fuera de la transacción.

### O-22, O-23 y O-24
- **O-22:** no lo cambio. `construirApp` no recibe reloj (decisión 9 aceptada). El borde exacto de `termina_en` queda fijado en `core/` con reloj fijo (VIVO-1B10g).
- **O-23:** el plan lo fija. DH-06 (a) y §D-4 solo prohíben editar o cancelar una sesión ya abierta (`abierta_en`). Una sesión que terminó sin abrirse se puede cancelar, y también editar si el inicio nuevo es futuro. Lo dejo como observación para el manager.
- **O-24:** el plan no pide idempotencia al programar. La guarda del doble clic es del frontend (01f, `CLAUDE.md` › Componentes). Queda como observación.

### Lo que queda (para 01c)
- La causa de T-09 aplica igual a las salas de 01c: borrar o editar una sala que se abre al mismo tiempo debe dar 409 `SESION_YA_INICIADA` (N-10), no 404. `motivoSinFilasAfectadas` sirve tal cual; solo cambia el texto de la sala.
- La carrera de ATQ-VIVO-B02a (cancelar con un `trabajo_id` leído antes del candado) también aplica a las salas: el borrado de una sala debe tomar el mismo candado antes de leer el trabajo.
- El filtro del momento en el cursor (T-08) aplica igual a `GET /admin/salas?momento=`.

### Casos nuevos (primero en rojo, después el código)
- `backend/src/core/envivo/sesiones.test.ts`:
  - «VIVO-1B10g: la fila del cursor debe cumplir el filtro del momento (T-08): una próxima no sirve en pasadas ni una pasada en próximas; termina_en igual a ahora es próxima»
  - «VIVO-1B04e: una escritura que no tocó filas se explica con la fila releída: no existe ⇒ 404; abierta ⇒ 409 SESION_YA_INICIADA (antes que la versión); sin abrir ⇒ 409 SESION_MODIFICADA»
- `backend/test/envivo-sesiones.integracion.test.ts`: «VIVO-1B10h: la fila del cursor debe seguir en la lista que se pide (T-08): cursor de pasadas en próximas, de próximas en pasadas, cancelada, terminada entre páginas o un id de otra tabla ⇒ 400 «cursor: no es válido»».
- Caso cambiado, normal y mío (la firma de `comprobarPosicionDelCursor` cambió): «VIVO-1B10c: fila ajena (null), posición distinta u otro formato ISO ⇒ 400; la misma pasa». Mismo título y mismas afirmaciones; ahora pasa también `momento` y `ahora`, y comprueba que devuelve la fila.
- Las vi en rojo antes del código: `npx vitest run src/core/envivo/sesiones.test.ts test/envivo-sesiones.integracion.test.ts -t "VIVO-1B10g|VIVO-1B10h|VIVO-1B04e|VIVO-1B10c"` dio 4 rojos («de pasadas en próximas: expected 200 to be 400» en VIVO-1B10h).

### Conteos
- `npx vitest list src/core/envivo src/core/eventos/envivo.test.ts test/migracion-envivo-01.integracion.test.ts test/envivo-sesiones.integracion.test.ts test/envivo-entrada.integracion.test.ts test/envivo-sesiones-autorizacion.integracion.test.ts | grep -ac "VIVO-1B"` da **138** (antes 135, más los 3 nuevos).
- `npx vitest list test/envivo-01b-r1.ataque.test.ts | grep -ac "ATQ-VIVO-B"` da **22**.

### Verificación (comando y última línea)
- Backend:
  - `npm run lint` → `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` (código 0).
  - `npm run build` → `> tsc -p tsconfig.json` (código 0).
- Backend, la selección de la ronda: `npx vitest run src/core/envivo src/core/eventos src/config src/adapters/live src/scripts <los 63 archivos de test/ de la ronda> test/envivo-01b-r1.ataque.test.ts` da `Test Files  89 passed (89)` y `Tests  1411 passed (1411)`. Son los 1408 de antes más los 3 nuevos, cero rojos.
- No cambié `shared/` en esta corrección, así que no corrí `build` de `shared/` ni el frontend.

### Mutaciones (copia en `scratchpad\programador-01b\`, un ancla única, restauración y `cmp`: todas idénticas)
| Id | Guarda | Archivo | Rojo con la mutación |
|---|---|---|---|
| N1 | sin el filtro del momento en el cursor | `core/envivo/sesiones.ts` | VIVO-1B10g, VIVO-1B10h, ATQ-VIVO-B01a, ATQ-VIVO-B01b (y ATQ-VIVO-B02b; ver «Dudas») |
| N2 | el borde (`>=` → `>`) | `sesiones.ts` | VIVO-1B10g |
| N3 | editar sin releer (404 directo) | `adapters/db/sesiones-en-vivo.ts` | ATQ-VIVO-B03 editar |
| N4 | cancelar sin releer | `sesiones-en-vivo.ts` | ATQ-VIVO-B03 cancelar |
| N5 | el motivo sin «abierta» | `sesiones.ts` | VIVO-1B04e, ATQ-VIVO-B03 editar y cancelar |
| N6 | el motivo sin el 404 | `sesiones.ts` | VIVO-1B04e |

### `git status --short` contra "Se toca"
- Salen 31 entradas, sin contar `docs/trabajo/`: los 30 archivos de "Se toca" de 01b más `backend/test/envivo-01b-r1.ataque.test.ts`, que es nuevo y del tester.
- Esta corrección cambió solo tres archivos de la lista: `backend/src/core/envivo/sesiones.ts`, `sesiones.test.ts` y `backend/src/adapters/db/sesiones-en-vivo.ts`. Además sumé un caso en `backend/test/envivo-sesiones.integracion.test.ts`.
- C-2 sigue en `1`: el único `instantaneaUnica: true` de `sesiones-en-vivo.ts` se movió a la línea 324, y la cuenta no cambia.

### Desviaciones y dudas
- **Desviaciones:** ninguna.
- **Duda para el manager: ATQ-VIVO-B02b es intermitente cuando corre en paralelo con otros archivos.** No es un rojo de mi código.
  - Compara el total global de `pgboss.job` con `name = 'CLASE_POR_COMENZAR'` antes y después de su carrera.
  - Si otro archivo programa una sesión en ese momento (por ejemplo, `envivo-sesiones.integracion.test.ts`), el total sube y la prueba falla con «expected 9 to be 8» (`envivo-01b-r1.ataque.test.ts:304`).
  - Me pasó dos veces seguidas al correr juntos `sesiones.test.ts`, `envivo-sesiones` y `envivo-01b-r1`. También en la mutación N1, por la misma razón y no por la mutación.
  - Corrido solo, salió verde tres veces, y en la selección completa salió verde.
  - Propuesta (decide el manager; no toco la `*.ataque`): que la cuente solo por los trabajos de la clase de la prueba (`data ->> 'sesionEnVivoId'` de las sesiones de esa clase) o por la sesión que habría creado.
