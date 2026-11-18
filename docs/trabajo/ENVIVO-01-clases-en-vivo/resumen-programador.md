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
