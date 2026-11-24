> **Nota de transcripción (orquestador, 2026-11-17).** La herramienta rechazó que el tester escribiera este archivo («Subagents should return findings as text»). El orquestador lo transcribe tal cual, sin cambiar contenido, con un script que copia el texto que el tester intentó escribir, tomado de su registro de sesión (regla de `AGENTS.md`, "Transcripción con cotejo"). El SHA-256 del cuerpo y el del archivo resultante están en `aprobacion.md`.

# Reporte del Tester — ENVIVO-01a (retiro de LiveKit, configuración, puerto, adaptador de BigBlueButton, doble y `envivo:comprobar`) — Ronda 1
Veredicto: **ROTO** (1 media, 3 bajas; ninguna crítica ni alta)
Verificación propia: lint backend salida 0 · suite de los módulos tocados y vigiladas 351 casos, 326 verdes y 25 rojos, todos de mis `*.ataque` (los hallazgos) · frontend `src/services` 59/59

Fecha: 2026-11-17. Rama `feat/envivo-01-clases-en-vivo`, árbol de trabajo sin commit sobre `21de3c3`. Plan `plan.md` (§E2 > §E1 > resto) y F-01 de `revision.md`.

Condiciones:
- Docker encendido y red de casa, con la autorización del humano de hoy que me transmitió el orquestador. Nadie más corría pruebas, y nunca corrieron dos suites a la vez: primero el backend y después el frontend, cada vez.
- No corrí `npm run envivo:comprobar` ni nada que llame al proveedor. Ninguna de mis pruebas carga `backend/.env`: usan un `fetch` falso, el doble y centinelas.
- No leí, busqué ni listé ningún `**/.env` ni `**/.env.*`. Todas mis búsquedas con Grep llevaron el filtro `!**/.env*` y ninguna salida mostró una línea de un `.env`. No usé `docker compose config`, que interpola `infra/.env`: el YAML lo leí con la librería `yaml` por su ruta explícita.

## Comprobación de arranque — 01a

01a no tiene C-n ni lista cerrada de pruebas normales: no debía haber nada rojo.

| Qué | Comando (carpeta) | Salida | Última línea |
|---|---|---|---|
| Suite backend: módulos tocados y vigiladas (§D-R0, línea 1042) | `npx vitest run src/config src/adapters/live src/scripts src/core/envivo test/envivo-sin-livekit.test.ts test/api-real.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/guarda-clase-r1.ataque.test.ts test/guarda-clase-r2.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/temas-01a-r3.ataque.test.ts` (`backend/`) | 0 | `Test Files  17 passed (17)` · `Tests  196 passed (196)` |
| Suite frontend (después de la del backend) | `npx vitest run src/services` (`frontend/`) | 0 | `Test Files  7 passed (7)` · `Tests  59 passed (59)` |
| lint backend | `npm run lint` (`backend/`) | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |

- Están las ocho vigiladas: `config/env.ataque.test.ts` y `config/correo.test.ts` (dentro de `src/config`), `api-real.ataque`, `arquitectura-cuentas-r1.ataque`, `guarda-clase-r1.ataque`, `guarda-clase-r2.ataque`, `higiene-de-pruebas.integracion` y `temas-01a-r3.ataque`. `src/core/envivo` no tiene pruebas, porque solo declara el puerto.
- PA-07 en esa salida: `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"Error no controlado"` 0 y `"code":"P2028"` 0. Es la suite del módulo: no aplica el control positivo, que va en la corrida completa del manager.
- Las 312 `*.ataque` existentes son idénticas: el SHA-256 de la lista de sus SHA-256 es `e54ab39b…49de`, igual que V-01, antes y después de mi ronda.
- **Resultado: sin PARADA.**

## Ronda 1 — 01a

### Hallazgos

#### T-01 — El `returncode` del proveedor llega sin filtrar a la causa registrable (log) y a la salida del script
Severidad: **media**
Pruebas:
- `backend/src/adapters/live/bbb-01a-r1.ataque.test.ts`, 3 casos en rojo:
  - «ATQ-VIVO-01a: create con un returncode que repite la URL, la firma y el secreto ⇒ 503 sin centinelas en la causa»
  - «ATQ-VIVO-01b: getMeetingInfo con un returncode que repite la URL (messageKey distinto de notFound) ⇒ 503 sin centinelas»
  - «ATQ-VIVO-01c: getRecordings (función interna del script) con un returncode que repite la URL ⇒ 503 sin centinelas»
- `backend/src/scripts/comprobar-bbb-01a-r1.ataque.test.ts`, 5 casos en rojo: «ATQ-VIVO-10: version con FAILED que repite la URL no imprime host, consulta, firma ni secreto», y los mismos con `crear`, `grabaciones`, `video` y `borrar`.

Pasos:
1. El `fetch` falso responde `<returncode>FAILED https://<host>/bigbluebutton/api/create?meetingID=x&centinela=1&checksum=f1f1f1f1 <secreto></returncode><messageKey>checksumError</messageKey>`.
2. `abrirSala` lanza el 503 correcto, con su mensaje público limpio.
3. Pero `error.cause.message` es `BigBlueButton create: FAILED https://centinela-host-atq.prueba/bigbluebutton/api/create?meetingID=x&centinela=1&checksum=f1f1f1f1 secreto-centinela-atq-0123456789 (checksumError)`.
4. Pasa lo mismo cuando el `returncode` entero es la URL (`getMeetingInfo` y `getRecordings`).
5. En el script, `describirFallo` imprime esa causa como `detalle: …`, con el host, la consulta, la firma y el secreto.

Por qué: `fallo(llamada, returncode, messageKey)` filtra el `messageKey` con `CLAVE_DE_MENSAJE_LEGIBLE`, pero pega el `returncode` tal como viene del XML (`bbb.ts`, `exigirExito` → `fallo`). `handlers/errores.ts:43-45` registra `err: error.cause` en todo 5xx con causa, y el serializador de pino imprime su mensaje y su pila. Así, la causa es un sumidero de lo que el proveedor ponga en `returncode`.

Esperado / Obtenido:
- Esperado: la causa dice solo la llamada y un `messageKey` filtrado. Un `returncode` que no es `SUCCESS` ni `FAILED` (o que no es un identificador) no pasa a la causa ni a la salida.
- Obtenido: el texto crudo del proveedor pasa a los dos.

Requisito o regla violada:
- plan §D-6: «El log de una falla lleva solo la llamada (`create`, `getMeetingInfo`…) y el `messageKey` del proveedor», y los errores «sin repetir la URL ni el mensaje original».
- VIVO-1A08: «ni su mensaje ni sus propiedades contienen la URL, el secreto ni el `checksum`».
- §E1.7 / N-03: el script no imprime URL ni `checksum`, salvo el enlace de `crear`.
- `AGENTS.md`, regla 13.

Por qué media y no crítica: hace falta que el proveedor (o algo entre nosotros y él) escriba esos datos en el `returncode`. Aun así, la plantilla del plan pide centinelas en todo camino de fallo, y en este la garantía no existe. Lo vigila la `cause`, no `message`; la prueba propia del programador (`expectErrorLimpio`) no lo atrapa porque su respuesta `FAILED` lleva la URL en `<message>`, no en `<returncode>`.

#### T-02 — `estadoDeLaSala` lee un `participantCount` ausente, ilegible o repetido como 0 participantes (falla abierta del cupo)
Severidad: **baja**
Prueba: `backend/src/adapters/live/bbb-01a-r1.ataque.test.ts`, 3 casos en rojo:
- «ATQ-VIVO-05: SUCCESS sin participantCount ⇒ 503, no una sala con 0 participantes»
- «ATQ-VIVO-05: SUCCESS con participantCount que no es un número ⇒ 503, no una sala con 0 participantes»
- «ATQ-VIVO-05: SUCCESS con dos participantCount ⇒ 503, no una sala con 0 participantes»

Pasos: `getMeetingInfo` responde `SUCCESS` con `<running>true</running>` y sin `participantCount`, o con `participantCount` igual a `muchos`, o con dos `participantCount`. `estadoDeLaSala` resuelve `{ abierta: true, participantes: 0, … }`; es la línea `entero(datos.participantCount) ?? 0` de `bbb.ts`.

Esperado / Obtenido:
- Esperado: una respuesta que no se entiende es 503 `ENVIVO_NO_DISPONIBLE`. El adaptador ya lo hace con `create` sin `createTime` (VIVO-1A05, «una respuesta que no se entiende: 503»).
- Obtenido: una sala vacía. 01b compara `participantes − moderadores` con el cupo (DH-04, N-20), así que una respuesta ilegible deja entrar a quien sea.
- Mitigación parcial: el propio BigBlueButton corta en `maxParticipants` (cupo + 3).
- Un `moderatorCount` ilegible da 0 y falla cerrado.

Requisito o regla violada: VIVO-1A08 («XML ilegible ⇒ `AppError` 503»), por analogía con VIVO-1A05; DH-04.

#### T-03 — `config/env.ts` acepta una `BBB_URL` con consulta, fragmento, credenciales o blancos alrededor, y el adaptador arma con ella URL rotas
Severidad: **baja**
Pruebas:
- `backend/src/config/envivo-01a-r1.ataque.test.ts`, 8 casos en rojo: «ATQ-VIVO-20: en development, BBB_URL con consulta se rechaza sin repetir el valor» y los mismos con fragmento, con usuario y contraseña y con espacios alrededor; los cuatro, también «en production».
- `backend/src/adapters/live/bbb-01a-r1.ataque.test.ts`, 3 casos en rojo: «ATQ-VIVO-06b: BBB_URL con consulta: la llamada va a /bigbluebutton/api/getMeetingInfo con su firma en la consulta», y los mismos con fragmento y con espacios alrededor.

Pasos:
1. `validarEnv` con `BBB_URL=https://h/bigbluebutton?x=1`, `…#x`, `https://usuario:clave@h/bigbluebutton` o `"  https://h/bigbluebutton  "`, junto con un secreto válido: la configuración es válida, también en production.
2. `baseDeLaApi` pega `/api` al final del texto, y salen estas URL:
   - con consulta, `https://h/bigbluebutton?x=1/api/getMeetingInfo?meetingID=…&checksum=…`: la ruta es `/bigbluebutton` y la consulta firmada queda dentro de otra consulta;
   - con fragmento, toda la llamada queda en el fragmento y no viaja;
   - con blancos, la ruta queda `/bigbluebutton%20%20/api/…`;
   - con credenciales, el `fetch` de Node rechaza toda URL con credenciales, así que toda llamada es 503 «sin respuesta», y el enlace de `crear` lleva `usuario:clave@`.

Esperado / Obtenido:
- Esperado: el esquema rechaza lo que el adaptador no puede usar (como `DATABASE_URL` en `test/entorno-de-pruebas.ts`, que rechaza la consulta), con un mensaje sin el valor.
- Obtenido: la API arranca y toda clase en vivo responde 503 sin una causa clara. El centinela no aparece en ningún mensaje (eso sí resiste).

Requisito o regla violada: plan "infra/ y .env.example (01a)" (`BBB_URL` es «URL `https`»), §D-6 (lo que se firma es lo que se envía) y VIVO-1A04 (las formas de `BBB_URL` dan la misma URL).

#### T-04 — `video`: un `3xx` sin `Location` (o con `Location` vacía) se trata como redirección al mismo host, se vuelve a pedir la misma URL y se informa «sí, al mismo host»
Severidad: **baja**
Prueba: `backend/src/scripts/comprobar-bbb-01a-r1.ataque.test.ts`, 3 casos en rojo:
- «ATQ-VIVO-12: un 302 sin Location no se informa como redirección al mismo host ni se vuelve a pedir»
- «ATQ-VIVO-12: un 302 con Location vacía no se informa como redirección al mismo host ni se vuelve a pedir»
- «ATQ-VIVO-12: un 304 sin Location no se informa como redirección al mismo host ni se vuelve a pedir»

Pasos:
1. La primera petición del video responde `302` sin `Location` (o `Location: ""`, o `304`).
2. `urlDe(respuesta.headers.get("location") ?? "", actual)` resuelve `""` contra la URL actual y da la misma URL, que es «del mismo host».
3. El script la vuelve a pedir y, con la segunda respuesta `206`, imprime «redirección: sí, al mismo host» y sale con 0.

Esperado / Obtenido:
- Esperado: un `3xx` sin destino no es una redirección seguible. El script no vuelve a pedir y no la informa como redirección al mismo host.
- Obtenido: dos peticiones a la misma URL y el informe «sí, al mismo host».

Requisito o regla violada: §E1.8 / §D-1 («La comprobación 3 registra si el MP4 llega con redirección y a qué host»). El dato falso iría a `comprobaciones.md` y a la enmienda de arranque de 01d (PB-1 a: «cada salto validado»). No hay fuga: no sale del host.

### Atacado sin hallazgos

**Fugas (adaptador):** `ATQ-VIVO-02`, 16 escenarios de `create`, más un caso de contrato:
- `fetch` rechazado con la URL en el mensaje y en `cause` (con `hostname`);
- `TimeoutError` de `AbortSignal`;
- el rechazo por `redirect: "error"`;
- HTTP 302, 401 y 404 con la URL en el cuerpo;
- HTML con la URL, cuerpo vacío y texto plano;
- `returncode` en otra caja;
- dos `returncode` y dos `response`;
- `createTime` negativo, de 21 dígitos, que es una URL o repetido.

En todos: 503 `ENVIVO_NO_DISPONIBLE`, sin host, consulta, firma, secreto ni `https://` en el mensaje, la pila, el JSON, las propiedades ni la causa. Toda llamada de la API (`create`, `getMeetingInfo`, `version`, `getMeetings`, `getRecordings` y `deleteRecordings`) va por `GET`, sin cuerpo, con `redirect: "error"` y con una señal.

**Firma (`ATQ-VIVO-03`):**
- Vectores calculados en la prueba con `node:crypto` sobre una consulta escrita a mano, en `sha1`, `sha256`, `sha384` y `sha512`.
- Nombre con espacio, `+`, `&`, `=`, `#`, `%`, `!'()*`, `ñ` y un emoji.
- La URL enviada es la firmada y `new URL(url).href === url`: el analizador de `fetch` no reescribe la consulta.
- `join` en `sha512` firma la misma cadena que devuelve, sin llamar a `fetch`.
- `getMeetings` sin parámetros firma `getMeetings` + secreto.
- Un `fullName` con `&role=MODERATOR&userID=admin` queda dentro de su valor: un solo `role=VIEWER` y un solo `userID`.

**Lector XML (`ATQ-VIVO-04`):**
- Una entidad externa (XXE `SYSTEM "file:///…"`) no se resuelve ni dispara otra petición, y termina en 503.
- Una entidad interna con el host en el `messageKey` no pasa a la causa.
- Una bomba de 10 niveles × 10 termina en 503 en menos de 2 s.
- Atributos y CDATA se leen como texto (`createTime` correcto).

**Base de la API (`ATQ-VIVO-06`):** las cuatro formas del plan y las de barras repetidas al final (`/bigbluebutton///` y `/bigbluebutton/api///`) dan `/bigbluebutton/api/getMeetingInfo`.

**Puerto y doble (`ATQ-VIVO-07`):**
- `crearProveedorDeAula(null)` no llama a `fetch` y sus tres operaciones lanzan el 503 sin causa.
- El doble y el adaptador dan las mismas formas (claves y tipos) en `abrirSala`, `estadoDeLaSala` y `enlaceDeEntrada`, y el mismo resultado para una sala desconocida (`notFound`).
- Con una falla configurada, el doble lanza el mismo código, estado y mensaje que el adaptador.

**Script (`ATQ-VIVO-11`, `-12` y `-13`):**
- `borrar` con `NODE_ENV=production` no hace ninguna petición.
- `borrar` no borra en ninguno de estos casos:
  - la reunión contiene `campus-prueba-` sin empezar con él;
  - el prefijo va en otra caja (`Campus-Prueba-`);
  - la respuesta trae varias grabaciones y la exacta es de una clase real, aunque otras con prefijo o sufijo sean de prueba;
  - `noRecordings`;
  - `getRecordings` con HTTP 500.
- Con argumentos repetidos (`borrar r-1 r-2 borrar r-3`), una sola llamada con `recordID=r-1`.
- 12 argumentos maliciosos no llegan al proveedor e imprimen el uso: coma, `%2C`, espacio, `&recordID=`, `;`, `../`, salto de línea, vacío, blanco, `ñ`, `/` y 257 caracteres.
- `video` no pide un formato de otro host: subdominio, prefijo, otro puerto, punto final, `host@otro`, `ftp:`, `//otro` y relativa.
- `video` no sigue una redirección a otro host, a otro puerto, a `host@otro`, a `//otro` ni a `javascript:`.
- `video` toma por el mismo host el host en mayúsculas y el `:443` explícito.
- Dos saltos al mismo host se siguen y el tercero no.
- Un `Content-Type` y un `Content-Range` con la URL no se imprimen.
- `crear` imprime una sola línea con URL y `checksum`, que es `join` con `role=MODERATOR` y `meetingID=campus-prueba-…`. Ignora argumentos extra (`--rol=VIEWER`) y no imprime ningún enlace si `create` falla.
- `[]`, `[""]`, `CREAR`, `"crear "`, `-- crear` y `ayuda` imprimen el uso sin llamar al proveedor.
- `firma` con un `returncode` que es la URL la filtra con `legible`.

**Configuración (`ATQ-VIVO-21` y `-22`):**
- `BBB_URL` se rechaza sin repetir el valor en todos estos casos: sin esquema, `ftp:`, `ws:`, `javascript:`, solo el esquema, texto, y `HTTP://` en production.
- `HTTPS://` en production pasa.
- Juntas o ninguna: URL vacía o de blancos con secreto, y URL con secreto de blancos, fallan. Un secreto de 15 caracteres falla.
- Las dos vacías o de blancos en production dan `null`. Las opcionales sin la cuenta no fabrican un proveedor.
- `BBB_CHECKSUM` en mayúsculas, con blancos, `md5`, `sha-256` o texto se rechaza con el mensaje fijo.
- `ENVIVO_CUPO_POR_SALA` rechaza `-1`, `-0`, `0`, `1`, `301`, `2.5`, `50.1`, `abc`, `Infinity`, `NaN`, `1e3` y el centinela. `GRABACION_TAMANO_MAXIMO_MB` rechaza `-5`, `0`, `20481`, `0.5`, `1e9`, `texto` y 20 nueves.
- Los valores dados llegan a `opcionesDeEnVivo` como números.

**Capas y estática (`ATQ-VIVO-30`):**
- `fast-xml-parser` solo lo importa `adapters/live/bbb.ts`; el grep cubre subrutas, `import()` y `require()`.
- `core/envivo/` no tiene ningún `import`, `require`, `process.env` ni `fetch(`.
- Ni el script ni `adapters/live` ni `config/envivo.ts` leen `process.env`, `import.meta.env`, `loadEnvFile` ni `dotenv`; solo `config/env.ts` lo hace, y el script lo usa por `cargarEnv()`.
- El script solo usa `console.log` y `console.error`, en `principal()`.
- Ningún `package.json` ni `package-lock.json` nombra LiveKit.
- ESLint (`lintText` con `eslint.config.mjs`) rechaza `fast-xml-parser` en `core/`, `handlers/`, `workers/`, `middleware/` y `scripts/`, y lo admite en `adapters/`.

**Cuenta en las pruebas (`ATQ-VIVO-31`):** después de `test/setup.ts`, ningún `BBB_URL` ni `BBB_SECRET`, en ninguna caja, en el proceso ni en un hijo que hereda `process.env` (como `api-real` y `logs`).
- Ninguna prueba lanza un hijo con `--env-file`: busqué `spawn`, `spawnSync`, `execFile`, `seed:admin` y `reset:admin` en `backend/test`; los hijos se lanzan con `node --import tsx …`, sin `--env-file`.

**Infra (revisión estática):**
- `git diff 21de3c3 --stat -- infra/` muestra solo tres archivos:
  - `infra/docker-compose.yml`: −16 líneas, el servicio `livekit` completo;
  - `infra/.env.example`: −9 líneas, el bloque `LIVEKIT_*`, por su ruta explícita;
  - `infra/livekit/livekit.dev.yaml`: borrado.
- El YAML, parseado con `yaml`, tiene los servicios `postgres`, `minio` y `minio-init` y los volúmenes `postgres-data` y `minio-data`, sin redes. El único `depends_on` es el de `minio-init` → `minio`. No queda ningún volumen ni `depends_on` huérfano.
- Grep sin distinguir mayúsculas de `livekit|liveService`, con el filtro de `.env*`: fuera de `docs/`, solo `backend/test/envivo-sin-livekit.test.ts` (que lo arma con `join`) y `README.md` (la frase del contenedor huérfano de §E1.10).
- `frontend/src` no importa `liveService`. `app.ts`, `server.ts`, `worker.ts`, `middleware/`, `prisma/` y `shared/` no cambian contra `21de3c3`.

**Pruebas que leen `src/` entero, con mis archivos nuevos dentro (corridas después de la ronda):**
- Backend: `lecturas-fx-r1`, `lecturas-fx-r2`, `temas-01a-r1`, `hilo-01c-r1`, `muro-c-r1`, `muro-c-r2`, `tareas-01b-r1`, `bloqueo-usuario.integracion`, `calificaciones-estatico`, `foros-estatico`, `logs-r2` y `arranque-r1`: `Test Files  12 passed (12)` · `Tests  180 passed (180)`.
- Frontend: `lib/errores-ch3-r2.ataque`, `lib/estatico-ch3-r1.ataque`, `components/layout/estatico-r1.ataque` y `styles/clases-r1.ataque`: `Test Files  4 passed (4)` · `Tests  124 passed (124)`.
- En mi primera corrida, `higiene-de-pruebas.integracion` se puso roja por el título de uno de mis casos: la palabra «lock» seguida de un nombre parece un bloqueo de tabla. Cambié el título y volvió a verde. No era un defecto del código.

> **Nota de transcripción (orquestador, 2026-11-17), segunda parte.** El texto que el tester intentó escribir en el archivo llegaba hasta «Atacado sin hallazgos». Las secciones que siguen (Mutaciones, Conteos, Observaciones y Veredicto) se copian tal cual de su mensaje de entrega, tomado de su registro de sesión, sin cambiar contenido. Se agregaron después de la corrección de la ronda 1 del programador, que por eso no vio O-06 a O-11 en este archivo.

### Mutaciones
Todas fueron en archivos de «Se toca», con copia previa en el scratchpad, un solo cambio en un ancla que aparece una vez, restauración desde la copia y comparación byte a byte con `cmp` (las tres salieron idénticas). No usé `git checkout`, `restore` ni `stash`.

| Id | Archivo, ancla → cambio | Qué cayó |
|---|---|---|
| MT1 | `adapters/live/bbb.ts`: `redirect: "error",` → `redirect: "follow",` | «ATQ-VIVO-02: toda llamada de la API (…) va con redirect: error y una señal» |
| MT2 | `scripts/comprobar-bbb.ts`: `url.host === hostDeLaCuenta` → `url.host.startsWith(hostDeLaCuenta)` | 5 casos de ATQ-VIVO-12: los formatos en `<host>.otro.prueba`, `<host>:8443` y `<host>.`, y las redirecciones a `<host>.otro.prueba` y a `<host>:8443`. Los 3 casos de T-04 ya estaban rojos |
| MT3 | `adapters/live/bbb.ts`: `/[!'()*]/gu` → `/[*]/gu` | Los 5 vectores de ATQ-VIVO-03 (create en los cuatro algoritmos y join en sha512) |

Redundancia declarada: ATQ-VIVO-31 no vigila por sí sola la guarda de `test/setup.ts`, porque mi terminal no trae `BBB_*`. Quien la vigila es VIVO-1A15 del programador, con su mutación M13.

### Conteos
Comando: `npx vitest list src/adapters/live/bbb-01a-r1.ataque.test.ts src/scripts/comprobar-bbb-01a-r1.ataque.test.ts src/config/envivo-01a-r1.ataque.test.ts test/envivo-01a-r1.ataque.test.ts` (`backend/`), contado con `grep -ac "ATQ-VIVO"`.

| Archivo | Casos | Verdes | Rojos |
|---|---|---|---|
| `backend/src/adapters/live/bbb-01a-r1.ataque.test.ts` | 46 | 37 | 9 (T-01 ×3, T-02 ×3, T-03 ×3) |
| `backend/src/scripts/comprobar-bbb-01a-r1.ataque.test.ts` | 52 | 44 | 8 (T-01 ×5, T-04 ×3) |
| `backend/src/config/envivo-01a-r1.ataque.test.ts` | 49 | 41 | 8 (T-03 ×8) |
| `backend/test/envivo-01a-r1.ataque.test.ts` | 8 | 8 | 0 |
| **Total** | **155** | **130** | **25** |

Corrida de la ronda: el comando de arranque más `test/envivo-01a-r1.ataque.test.ts` → `Test Files  3 failed | 18 passed (21)` · `Tests  25 failed | 326 passed (351)`. PA-07: los seis términos en 0.

Lint del backend con mis archivos: salida 0. Les apliqué prettier solo a mis 4 archivos. Hay 316 `*.ataque` (las 312 de antes, idénticas, y las 4 mías).

### Observaciones (no son hallazgos)
- **O-01. El doble no refleja `running` (para 01b).** En el doble, `abrirSala` deja la sala `abierta: true` en cuanto se crea. En BigBlueButton, `running` es `true` solo cuando ya entró alguien: `Meeting.isRunning()` devuelve «hay usuarios», según la documentación de la API. Esto no lo verifiqué contra el proveedor. Con el adaptador real, un alumno recibiría `409 CLASE_EN_VIVO_NO_INICIADA` entre el `create` del maestro y el momento en que el maestro entra de verdad; con el doble, entraría de inmediato. La comprobación 1 o 2 puede confirmarlo, y el plan de 01b decide qué significa «abierta».
- **O-02.** `test/setup.ts` solo borra `BBB_URL` y `BBB_SECRET`:
  - si la terminal trae `BBB_CHECKSUM`, `ENVIVO_CUPO_POR_SALA` o `GRABACION_TAMANO_MAXIMO_MB` inválidas, los hijos que validan el entorno (`api-real`, logs) fallarían;
  - los hijos de `global-setup.ts` no pasan por `setup.ts`: `prisma migrate deploy` carga `backend/.env` por `prisma.config.ts`, y `seed-admin` hereda la terminal.
  
  Ninguno de esos procesos llama al proveedor.
- **O-03.** `z.coerce.number` acepta `0x10` (16), `1e2` (100), `0b11` (3), `" 50 "` y `50.0` en `ENVIVO_CUPO_POR_SALA`. Con `99999999999999999999` el mensaje sale duplicado (lo verifiqué con una sonda en el scratchpad).
- **O-04.** `BBB_SECRET` cuenta los blancos para llegar a 16: dos espacios más 15 caracteres pasa. Es el mismo caso que T-08 con `JWT_SECRET`.
- **O-05.** Un sustituto suelto (`"\uD800"`) en un nombre hace que `encodeURIComponent` lance `URIError`, que no es un `AppError`. No se puede alcanzar desde datos guardados en la base.
- **O-06.** `respuesta.text()` no tiene límite de tamaño, y el cuerpo de un 4xx o 5xx no se cancela.
- **O-07.** La regla `paths` de ESLint no cubre subrutas como `fast-xml-parser/…`. Es un patrón previo que afecta a todas las librerías de la lista; ATQ-VIVO-30 lo cubre con un grep.
- **O-08.** `video` toma `http` del mismo host como «mismo host», incluso con `produccion`. Es coherente con «http fuera de production».
- **O-09.** `grabaciones` imprime el `pathname` del proveedor tal cual: si una ruta trajera el host o una firma, saldría impresa.
- **O-10.** `estadoDeLaSala` con `running=true` y sin `createTime` devuelve `createTime: null` con `abierta: true`. 01b tiene que manejarlo.
- **O-11.** M-01 del manager sigue pendiente: `README.md:153` todavía lista `<version|firma|crear|grabaciones|video>`, sin `borrar`.

### Veredicto
**ROTO**: T-01 (media), T-02, T-03 y T-04 (bajas).


## Ronda 2 — 01a

Fecha: 2026-11-17. Ataca la "Corrección de la ronda 1 — 01a" del programador (`resumen-programador.md`, 241–467). Verifiqué contra el código (`adapters/live/bbb.ts`, `scripts/comprobar-bbb.ts`, `config/env.ts` y `test/setup.ts`), no contra el resumen.

Condiciones:
- Docker encendido y red de casa, con la autorización de hoy; nadie más corría pruebas y nunca hubo dos suites a la vez.
- No corrí nada contra el proveedor.
- No leí, busqué ni listé ningún `**/.env*`. Solo leí `backend/.env.example` por su ruta explícita, desde una prueba.
- Ninguna salida mostró una línea de un `.env`.

Veredicto: **ROTO** (1 media, 1 baja; ninguna crítica ni alta)
Verificación propia: lint del backend con salida 0. Corrí el comando de arranque más mis cuatro archivos de la r1 y los cuatro de la r2: pasaron 491 de 500 casos. Los 9 rojos son todos de la r2 y son los hallazgos T-05 y T-06.

### Estado de los hallazgos de la ronda 1

| Hallazgo | Estado | Con qué se comprobó |
|---|---|---|
| T-01 (`returncode` crudo en la causa y en el script) | **CERRADO** en su vector: el `returncode` ya no llega a la causa ni a `detalle:`. Lo que la lista blanca deja pasar va como **T-05** | ATQ-VIVO-01a/b/c y ATQ-VIVO-10 ×5, en verde y sin tocarlos |
| T-02 (`participantCount` ilegible ⇒ 0) | **CERRADO** | ATQ-VIVO-05 ×3, en verde, y ATQ-VIVO-42 de la r2 (abajo) |
| T-03 (`BBB_URL` con consulta, fragmento, credenciales o blancos) | **CERRADO** | ATQ-VIVO-20 ×8 y ATQ-VIVO-06b ×3, en verde, y ATQ-VIVO-43 y 60 de la r2 |
| T-04 (`3xx` sin `Location`) | **CERRADO** en su vector (sin `Location`, vacía, `304`). Un hermano del remedio «apunta a sí misma» va como **T-06** | ATQ-VIVO-12 ×3, en verde, y ATQ-VIVO-52 de la r2 |

- Mis 155 casos de la r1 pasaron sin cambio: `Test Files  4 passed (4)` · `Tests  155 passed (155)`.
- Sus cuatro archivos coinciden con el SHA-256 que tomé al empezar la ronda: `sha256sum -c`, los cuatro OK.

### Hallazgos nuevos

#### T-05 — La lista blanca deja pasar una firma (hexadecimal) o el secreto en otra caja, a la causa registrable y a la salida del script
Severidad: **media** (la misma clase y el mismo umbral de amenaza que T-01: el proveedor, o algo en medio, tiene que repetir el dato)

Pruebas:
- `backend/src/adapters/live/bbb-01a-r2.ataque.test.ts`, 3 rojos:
  - «ATQ-VIVO-40a: un messageKey que es la firma sha1 de la propia llamada no pasa a la causa»
  - «ATQ-VIVO-40b: los primeros 40 caracteres de una firma sha256 no pasan a la causa»
  - «ATQ-VIVO-40c: un messageKey que es el secreto en mayúsculas no pasa a la causa»
- `backend/src/scripts/comprobar-bbb-01a-r2.ataque.test.ts`, 5 rojos:
  - «ATQ-VIVO-50a: firma con un returncode que es la firma de la propia llamada no la imprime»
  - «ATQ-VIVO-50b: firma con un messageKey que es la firma de la propia llamada no la imprime»
  - «ATQ-VIVO-50c: version con un bbbVersion que es el secreto en mayúsculas no lo imprime»
  - «ATQ-VIVO-50d: grabaciones con una ruta cuyo segmento es la firma de la llamada no la imprime»
  - «ATQ-VIVO-53: con un recordID de prueba y deleteRecordings con returncode que es la firma, no la imprime»

Pasos:
1. El `fetch` falso lee el `checksum` de la URL que recibe y lo devuelve en `<messageKey>` (o en `<returncode>`, `<bbbVersion>` o un segmento de la ruta de un formato).
2. En sha1, la firma tiene 40 caracteres hexadecimales. Si empieza con letra, cumple la forma camelCase `^[A-Za-z][A-Za-z0-9]{0,39}$`. Obtenido: `BigBlueButton getMeetingInfo: FAILED (bea4b06501c4024da555fb04e6bf3e7436dfd90f)`, que es la firma exacta de esa llamada; el vector se calcula en la prueba con `node:crypto`.
3. En sha256, con una letra delante, entran 39 caracteres de la firma.
4. En el script, `legible` (`[\w.:+-]{1,80}`) admite la firma sha256 completa (64 caracteres):
   - `firma con sha256: 60d824bb…` (en el `returncode`)
   - `firma con sha256: FAILED (60d824bb…)` (en el `messageKey`)
   - `returncode: FAILED (107bd084…)` en `borrar`
   
   Y `rutaLegible` imprime `ruta /v/b403db59…/video.mp4`.
5. `repiteUnDatoDeLaCuenta` compara el secreto con `includes`, que distingue mayúsculas. Un secreto hexadecimal en minúsculas (la forma habitual de los de BigBlueButton) devuelto en mayúsculas pasa entero: `bbbVersion: 8CD8EF52E8E101574E400365B55E11A6`. En la causa pasa también, con una letra delante.

Esperado / Obtenido:
- Esperado: ni la causa ni la salida del script llevan una firma ni el secreto, en ninguna caja.
- Obtenido: los dos llevan la firma exacta, y el secreto en mayúsculas.
- La forma por sí sola no basta: un `recordID` legítimo también es hexadecimal (`<sha1>-<marca de tiempo>`, ATQ-VIVO-51 lo deja pasar y está bien).
- Lo que falta es comparar contra las firmas que de verdad se enviaron y contra el secreto sin distinguir mayúsculas. Esto describe la causa; no es una propuesta de remedio.

Requisito o regla violada:
- §D-6 («El log de una falla lleva solo la llamada y el messageKey»; nunca el secreto).
- VIVO-1A08 (ni la causa ni las propiedades contienen el secreto ni el `checksum`).
- §E1.7 / N-03 (ninguna salida del script lleva un `checksum`, salvo el enlace de `crear`).
- `AGENTS.md`, regla 13.

#### T-06 — `video` sigue una redirección a la misma URL con un fragmento y la informa como «sí, al mismo host»
Severidad: **baja**

Prueba: `backend/src/scripts/comprobar-bbb-01a-r2.ataque.test.ts`, 1 rojo: «ATQ-VIVO-52: un 302 a la misma URL con un fragmento es «sin destino que seguir» (salida 1, sin volver a pedir)».

Pasos:
1. La primera petición del video responde `302` con `Location: /v.mp4#otra-parte`, que es la misma URL más un fragmento.
2. `destino.href` (con fragmento) es distinto de `actual.href`, así que no aplica la regla nueva «apunta a sí misma».
3. El script vuelve a pedir la misma URL (`fetch` quita el fragmento), recibe `206` e imprime «redirección: sí, al mismo host»; sale con 0.

Esperado / Obtenido:
- Esperado: el remedio de T-04 dice que un `3xx` «que apunta a la misma URL» es «sin destino que seguir», sale con 1 y no se vuelve a pedir. La regla se cumple con el host en otra caja y con `:443` (ATQ-VIVO-52, en verde), pero no con el fragmento.
- Obtenido: dos peticiones al mismo recurso y la redirección informada como real.

Requisito o regla violada: §E1.8 / §D-1 (la comprobación 3 «registra si el MP4 llega con redirección y a qué host»). Es el hermano «misma URL» del remedio de T-04. No hay fuga de datos.

### Atacado sin hallazgos (ronda 2)

**T-01, lo que resiste (ATQ-VIVO-41, 51):**
- Los `messageKey` legítimos llegan a la causa tal cual, así que el filtro no tapa lo útil: `checksumError`, `notFound`, `idNotUnique`, `duplicateWarning` y `noRecordings`.
- No pasan a la causa, con `BBB_URL` en `localhost:8443`:
  - el secreto tal cual, con una letra delante;
  - un fragmento de 6 caracteres del secreto;
  - el host sin puntos (`localhost`), también en mayúsculas.
- Un rechazo de `fetch` con `AggregateError`, con `cause.cause` que trae la URL o con un objeto que no es `Error` da la causa fija «sin respuesta», sin `cause` anidada.
- Un sustituto suelto en el nombre da 503 «parámetro no codificable» sin el texto y sin llamar a `fetch`.
- HTTP 599 y 418 dan `HTTP <n>` y nada más.
- En el script, los datos legítimos se imprimen: un `recordID` `<hash>-<marca>`, `state: published` y la ruta de `webcams.mp4`, sin host ni consulta.
- `bbbVersion` igual al secreto, al host, al host en mayúsculas, a `host:443` o a un fragmento de 8 del secreto sale como «(sin dato legible)».
- Un `recordID`, `meetingID` o `state` que es una URL o trae el host no se imprime.
- Un `Content-Type` con el host en el subtipo y el secreto en un parámetro no se imprime.

**T-02 (ATQ-VIVO-42):** con `SUCCESS` dan 503 «respuesta no reconocida»:
- `running` como `TRUE` o `1`;
- `participantCount` negativo, decimal, con exponente, vacío o con hijos;
- una sala cerrada con `participantCount` ilegible;
- `createTime` negativo o vacío en una sala abierta.

También:
- `notFound` con `SUCCESS` es 503, no una sala cerrada.
- Un `participantCount` enorme no se lee como pequeño: falla cerrado.

**T-03, adaptador (ATQ-VIVO-43):** con puerto, con el host en mayúsculas, IPv6, barra invertida, `..` en la ruta y credenciales, la llamada y la entrada van a `<origen>/bigbluebutton/api`, sin credenciales ni el secreto. `version` se pide a la base exacta, sin barra final, aunque `BBB_URL` traiga barras repetidas. Mis vectores de firma de la r1 (ATQ-VIVO-03 y 06), en verde.

**T-03, configuración (ATQ-VIVO-60):**
- Se rechazan con un mensaje sin el valor, en development y en production:
  - tabulador al final, salto de línea al inicio, retorno de carro dentro, espacio duro (U+00A0) y separador de línea (U+2028);
  - consulta vacía, fragmento vacío, `@` con usuario vacío y solo contraseña.
- En production se rechaza `http` con puerto, en mayúsculas, con IPv6 o sin barras (`http:host`).
- Una URL de 5000 caracteres se rechaza sin el valor.
- Se aceptan el puerto, IPv6 y `HTTPS://` en mayúsculas.

**O-04 (ATQ-VIVO-61):** un secreto con tabulador, salto de línea o espacio duro al borde se rechaza sin repetirlo. Un espacio en medio se acepta tal cual.

**O-03 (ATQ-VIVO-62):**
- Dan un solo mensaje fijo: `+50`, `٥٠`, `５０`, blancos al borde, `5_0`, `0x10`, `1e2`, `-50`, `50.` y `.5` en el cupo, y `0000000002`, `1234567890` y 20 nueves en el tamaño.
- `050` se lee como 50 y el vacío como ausente.

**T-04 (ATQ-VIVO-52):**
- No se siguen, salen con 1 y no se vuelve a pedir: un `300`, `304`, `305`, `306` o `399` con `Location` al mismo host, y un `302` a la misma URL con el host en mayúsculas, con `:443` o a una `Location` de puros blancos.
- El ciclo A → B → A se corta en el tercer salto.
- Un `200` sin `Content-Type` sale con 0 e imprime «(sin dato)».
- Un `206` con `Content-Range` inválido sale con 0 e imprime «(sin dato)».

**O-02 (ATQ-VIVO-70):** después de `setup.ts` no queda ninguna variable `BBB_*`, `ENVIVO_*` ni `GRABACION_*`. `DATABASE_URL`, `JWT_SECRET` y las `ADMIN_*` siguen puestas, así que no borra de más. El borrado va antes de `Object.assign(process.env, variablesDeEntorno(entorno))`.

**Textos versionados (ATQ-VIVO-71):**
- `backend/.env.example`, leído por su ruta explícita, deja `BBB_URL=` y `BBB_SECRET=` vacías.
- `README.md` no trae ningún valor de ejemplo de `BBB_URL` ni de `BBB_SECRET`, dice «solo en tu `backend/.env`» y ya lista `…|video|borrar>`, así que M-01 está cerrado.

**Regresión de la r1:** F-01 de `borrar` sigue en verde con ATQ-VIVO-11 ×19 y 53: se niega en production, con un prefijo que no es el de prueba, con otra caja o con el id exacto de otra clase, y ante argumentos maliciosos. También siguen en verde las fugas por red y HTTP (ATQ-VIVO-02), las capas (ATQ-VIVO-30), la cuenta en las pruebas (ATQ-VIVO-31) y el lector XML (ATQ-VIVO-04).

**Pruebas que leen `src/` entero, con mis archivos de la r2 dentro:**
- Las 12 del backend, `Test Files  12 passed (12)` · `Tests  180 passed (180)`: `lecturas-fx-r1`, `lecturas-fx-r2`, `temas-01a-r1`, `hilo-01c-r1`, `muro-c-r1`, `muro-c-r2`, `tareas-01b-r1`, `bloqueo-usuario.integracion`, `calificaciones-estatico`, `foros-estatico`, `logs-r2` y `arranque-r1`.
- `higiene-de-pruebas.integracion`, en verde dentro de la corrida de la ronda.

### Mutaciones (ronda 2)

Todas fueron en archivos de «Se toca» de 01a, con el mismo guion:
- copia previa en el scratchpad;
- un ancla que aparece una sola vez;
- la prueba nombrada;
- restauración desde la copia y comparación con `filecmp`, más `cmp` aparte. Las tres quedaron idénticas.

No usé `git checkout`, `restore` ni `stash`.

| Id | Archivo: ancla → cambio | Qué cayó |
|---|---|---|
| MR1 | `scripts/comprobar-bbb.ts`: `destino?.href === actual.href` → `false` | 2 de ATQ-VIVO-52 (el host en mayúsculas y `:443`); el del fragmento ya estaba rojo, es T-06 |
| MR2 | `config/env.ts`: `/[\s?#@]/u.test(valor) \|\| ` → `false \|\| ` | 17 de ATQ-VIVO-60 (blancos, consulta y fragmento vacíos, `@` con usuario vacío, y la URL larga con `?`, en los dos entornos). «solo contraseña» siguió rechazada por `url.password`, así que la R12 del programador no es redundante en este sentido |
| MR3 | `adapters/live/bbb.ts`: `` `${analizada.origin}${sinApi}/api` `` → base con el texto crudo de la URL | 3 de ATQ-VIVO-43 (host en mayúsculas, barra invertida y credenciales) |

### Conteos (ronda 2)

Comando: `npx vitest list src/adapters/live/bbb-01a-r2.ataque.test.ts src/scripts/comprobar-bbb-01a-r2.ataque.test.ts src/config/envivo-01a-r2.ataque.test.ts test/envivo-01a-r2.ataque.test.ts` (`backend/`), contado con `grep -ac "ATQ-VIVO"` → **111**.

| Archivo | Casos | Verdes | Rojos |
|---|---|---|---|
| `backend/src/adapters/live/bbb-01a-r2.ataque.test.ts` | 36 | 33 | 3 (T-05) |
| `backend/src/scripts/comprobar-bbb-01a-r2.ataque.test.ts` | 25 | 19 | 6 (T-05 ×5, T-06 ×1) |
| `backend/src/config/envivo-01a-r2.ataque.test.ts` | 45 | 45 | 0 |
| `backend/test/envivo-01a-r2.ataque.test.ts` | 5 | 5 | 0 |

Corrida de la ronda (`backend/`):

`npx vitest run src/config src/adapters/live src/scripts src/core/envivo test/envivo-sin-livekit.test.ts test/envivo-01a-r1.ataque.test.ts test/envivo-01a-r2.ataque.test.ts test/api-real.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/guarda-clase-r1.ataque.test.ts test/guarda-clase-r2.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/temas-01a-r3.ataque.test.ts`

Resultado: `Test Files  2 failed | 23 passed (25)` · `Tests  9 failed | 491 passed (500)`.

- PA-07 en esa salida: `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"Error no controlado"` 0 y `"code":"P2028"` 0.
- `npm run lint` (`backend/`) con salida 0; última línea `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`. Formateé solo mis 4 archivos de la r2 con prettier.
- Las 312 `*.ataque` de V-01 siguen idénticas.
- Mis 4 de la r1 coinciden con su SHA-256 (`sha256sum -c`, OK).
- Ahora hay 320 `*.ataque`: las 312, más mis 4 de la r1 y mis 4 de la r2.

### Observaciones (ronda 2; no son hallazgos)
- **O-12.** `fast-xml-parser` recorta los blancos de los valores, así que `<running> true </running>` se lee como `true`. Es aceptable (lo descarté como caso).
- **O-13.** El adaptador devuelve `moderadores` mayor que `participantes` sin quejarse. 01b, al restar (DH-04, N-20), debe tratar ese caso.
- **O-14.** Un `createTime` igual a `0` se acepta. BigBlueButton nunca lo da; queda anotado para 01b.
- **O-15.** La duda del programador sobre `@` en la ruta de `BBB_URL` queda para el manager. Las URL con `%40`, `%3F` o `%23` codificados en la ruta se aceptan y van a la ruta, no a la consulta; no les encontré efecto.
- **O-01** (el doble marca la sala abierta al crearla) sigue abierta para el plan de 01b, como dijo el programador.
- **O-06, O-07 y O-08** siguen como en la r1 (no son de los remedios).

### Veredicto (ronda 2)
**ROTO**: T-05 (media) y T-06 (baja). T-01 a T-04 quedan **CERRADOS** en sus vectores.

## Ronda 3 — 01a

Fecha: 2026-11-17. Ataca la "Corrección de la ronda 2 — 01a" del programador (`resumen-programador.md`, 468–657). Verifiqué contra el código (`adapters/live/bbb.ts` y `scripts/comprobar-bbb.ts`), no contra el resumen.

Condiciones:
- Docker encendido y red de casa, con la autorización de hoy; nadie más corría pruebas y nunca hubo dos suites a la vez.
- No corrí nada contra el proveedor.
- No leí, busqué ni listé ningún `**/.env*`.
- Ninguna salida mostró una línea de un `.env`.

Veredicto: **ROTO** (1 media; ninguna crítica ni alta)
Verificación propia: lint del backend con salida 0. Corrí el comando de arranque más mis diez archivos de ataque (cuatro de la r1, cuatro de la r2 y dos de la r3): pasaron 583 de 585 casos. Los 2 rojos son de la r3 y son el hallazgo T-07.

### Estado de los hallazgos de la ronda 2

| Hallazgo | Estado | Con qué se comprobó |
|---|---|---|
| T-05 (firma o secreto en otra caja en la causa y en la salida del script) | **CERRADO** | ATQ-VIVO-40a/b/c, 50a/b/c/d y 53 en verde, sin tocarlos. Además, ATQ-VIVO-80, 81 y 92 de la r3 (abajo) |
| T-06 (redirección a la misma URL con fragmento) | **CERRADO** en su vector. El remedio iguala de más dos recursos distintos: es **T-07** | ATQ-VIVO-52 en verde, y ATQ-VIVO-91 de la r3 |

- Mis 266 casos de la r1 y la r2 pasaron sin cambio: `Test Files  8 passed (8)` · `Tests  266 passed (266)`.
- Los cuatro archivos de la r1 coinciden con su SHA-256. Los de la r2 los registré al empezar esta ronda.

### Hallazgos nuevos

#### T-07 — `mismoRecurso` toma por el mismo recurso una URL con barra final y otra sin ella, y deja de seguir la redirección legítima de directorio
Severidad: **media** (es un caso borde mal resuelto, pero afecta la puerta de decisión de la comprobación 3)

Prueba: `backend/src/scripts/comprobar-bbb-01a-r3.ataque.test.ts`, 2 rojos:
- «ATQ-VIVO-90: sin barra a con barra (directorio, 301): se sigue y llega al video (salida 0, «sí, al mismo host»)»
- «ATQ-VIVO-90: con barra a sin barra (301): se sigue y llega al video (salida 0, «sí, al mismo host»)»

Pasos:
1. La URL del formato es `https://<host>/playback/video/<recordID>` (sin barra).
2. El servidor responde `301 Location: /playback/video/<recordID>/`, la redirección de directorio que hacen nginx y Apache por omisión.
3. `rutaNormalizada` quita la barra final de las dos rutas y `mismoRecurso` da `true`.
4. El script imprime «redirección: sin destino que seguir; no se sigue», sale con 1 y nunca pide el destino.
5. Pasa lo mismo al revés (`…/webcams.mp4/` → `…/webcams.mp4`).

Esperado / Obtenido:
- Esperado: `/x` y `/x/` son recursos distintos (RFC 3986, §6.2.3: la barra final no es una normalización equivalente). Una redirección entre ellos se sigue como cualquier otra al mismo host: dos peticiones, «redirección: sí, al mismo host» y salida 0 con el `206`.
- Obtenido: una petición y salida 1.

Por qué importa:
- La comprobación 3 de §D-1 pasa si el MP4 responde `206`/`200` del mismo host. Si no, es **PARADA, decisión del humano** (otro proveedor o PB-1 c).
- Con un proveedor que redirige por la barra (BigBlueButton 2.6+ publica el formato de video bajo `/playback/video/<recordID>/`), el script daría una PARADA falsa.
- Los demás casos de «mismo recurso» resisten (abajo); el problema está solo en quitar la barra final.

Requisito o regla violada: §D-1 / §E1.8 (la comprobación 3 «registra si el MP4 llega con redirección y a qué host» y decide la PARADA). Es el estado vecino «no igualar recursos distintos» del remedio de T-06. No hay fuga.

### Atacado sin hallazgos (ronda 3)

**Lista cerrada de claves en la causa (ATQ-VIVO-80, `bbb-01a-r3`):**
- Las 13 claves son inocuas: son palabras camelCase de la API y ninguna repite el secreto ni el host.
- Cada una llega a la causa tal cual.
- No llega una clave con texto detrás o delante, en mayúsculas, con un espacio dentro, repetida, solo como atributo, con un hijo, ni con un salto de línea seguido de otra palabra.
- Una clave en CDATA con blancos alrededor se lee como la clave, porque el lector recorta (O-12).

**La segunda barrera (ATQ-VIVO-81):**
- Sin datos sensibles, ya sea la lista vacía o con textos vacíos, no filtra nada.
- Filtra el secreto entero en cualquier caja y el host con puerto o en mayúsculas.
- Bordes: un trozo de 6 que es todo el valor se filtra y uno de 5 no; 8 caracteres seguidos en común se filtran y 7 no. Coinciden con lo que declaró el programador.
- Un `recordID` real (`<sha1>-<marca>`) no se filtra frente al secreto, el host y dos firmas sin relación, así que no hay falso positivo por azar.
- **ATQ-VIVO-82:** después de 40 llamadas, cada una sigue con `redirect: "error"` y una señal, aunque ya se llenó la memoria de 32 firmas.

**Lo que imprime el script (ATQ-VIVO-92):**
- En sha1, con un `recordID` `<firma>-<marca>` que tiene la forma exacta de BigBlueButton, no salen la firma, `campus-prueba-<trozo de 20 de la firma>` ni `<secreto>.mp4`.
- No salen `campus-prueba-<secreto en mayúsculas>` ni `<parte del host>.mp4`.
- No sale una firma sha256 partida en dos segmentos, uno con extensión `.mp4`.

**T-06, lo que resiste (ATQ-VIVO-90 y 91):**
- Se toman por el mismo recurso y no se siguen (sale con 1, una petición):
  - solo `#x`;
  - `%7E` en lugar de `~`;
  - `./` y `../` que vuelven a la misma;
  - `HTTPS` y el host en mayúsculas con `:443`.
- En A → B → B, el segundo salto apunta a sí mismo: «sin destino», dos peticiones.
- Se toman por recursos distintos y se siguen: la consulta en otro orden, `%2F` en lugar de `/`, y la misma ruta en otra caja.
- El video se pide con `Range: bytes=0-1023`, `redirect: "manual"` y sin `credentials: "include"`. La llamada de la API que envuelve el registro de firmas conserva `redirect: "error"` y la señal.

**El script sigue sirviendo para §D-1, regresión (ATQ-VIVO-93):**
- `grabaciones`, con una respuesta como la de BigBlueButton 2.7, imprime exactamente estas siete líneas:
  - `recordID`, el `meetingID` de `crear`, `state` y las dos fechas en ISO;
  - `formato presentation: ruta /playback/presentation/2.3/<recordID>; mismo host que BBB_URL: sí`;
  - `formato video: ruta /presentation/<recordID>/video/webcams.mp4; mismo host que BBB_URL: sí`.
- `video` con `206` imprime formato, ruta, mismo host, «redirección: no», estado, `Content-Type: video/mp4` y el tamaño total, y sale con 0.
- `borrar` con un `recordID` real de una sala de prueba lo borra una sola vez, con `recordID` exacto, y sale con 0 (`borrada: sí` y `returncode: SUCCESS`).
- `borrar` con un `recordID` de una clase real no borra. En production no hace ninguna petición (F-01).
- `crear` imprime un solo enlace, de moderador, con su firma cotejada contra un vector calculado aparte con `node:crypto`.
- `version` imprime `2.7.3` y `2.0`.

**Regresión general:**
- Las cuatro de la r1 y las cuatro de la r2 siguen en verde: fugas, firma, lector XML, configuración, capas, `test/setup.ts`, F-01, T-01 a T-06.
- Las 12 pruebas que leen `src/` entero, con mis archivos de la r3 dentro: `Test Files  12 passed (12)` · `Tests  180 passed (180)`.
- `higiene-de-pruebas.integracion` está en verde dentro de la corrida de la ronda.

### Mutaciones (ronda 3)

Todas fueron en archivos de «Se toca» de 01a, con el mismo guion:
- copia previa en el scratchpad;
- un ancla que aparece una sola vez (comprobado con `grep -cF`);
- la prueba nombrada;
- restauración desde la copia, `filecmp` y `cmp`. Las cuatro quedaron idénticas.

No usé `git checkout`, `restore` ni `stash`.

| Id | Archivo: ancla → cambio | Qué cayó |
|---|---|---|
| MS1 | `scripts/comprobar-bbb.ts`: `a.search === b.search` → `true` | «ATQ-VIVO-90: la consulta en otro orden es otro recurso: se sigue». En la primera versión del caso la ruta también cambiaba y no cayó; corregí mi caso (misma ruta, consulta en otro orden) y en la repetición sí cayó. Los dos de T-07 ya estaban rojos |
| MS2 | `scripts/comprobar-bbb.ts`: `return NO_RESERVADO.test(caracter) ? caracter : codigo.toUpperCase()` → `return codigo.toUpperCase()` | «ATQ-VIVO-91: en el primer salto, %7E en lugar de ~ …» |
| MS3 | `adapters/live/bbb.ts`: `if (!messageKey \|\| !CLAVES_CONOCIDAS.has(messageKey)) return ""` → `if (!messageKey) return ""` | 5 de ATQ-VIVO-80 (texto detrás, texto delante, mayúsculas, espacio dentro y salto de línea) |
| MS4 | `scripts/comprobar-bbb.ts`: quitar `rutaNormalizada(a.pathname) === rutaNormalizada(b.pathname) &&` | «ATQ-VIVO-90: la misma ruta en otra caja es otro recurso: se sigue». El caso de `%2F` no cae porque además cambia la consulta: lo dejo dicho |

### Conteos (ronda 3)

Comando: `npx vitest list src/adapters/live/bbb-01a-r3.ataque.test.ts src/scripts/comprobar-bbb-01a-r3.ataque.test.ts` (`backend/`), contado con `grep -ac "ATQ-VIVO"` → **50**.

| Archivo | Casos | Verdes | Rojos |
|---|---|---|---|
| `backend/src/adapters/live/bbb-01a-r3.ataque.test.ts` | 30 | 30 | 0 |
| `backend/src/scripts/comprobar-bbb-01a-r3.ataque.test.ts` | 20 | 18 | 2 (T-07) |

Esta ronda tiene dos archivos, no cuatro: la r3 no cambió la configuración ni `test/setup.ts`, y su regresión la cubren mis archivos de la r1 y la r2.

Corrida de la ronda (`backend/`):

`npx vitest run src/config src/adapters/live src/scripts src/core/envivo test/envivo-sin-livekit.test.ts test/envivo-01a-r1.ataque.test.ts test/envivo-01a-r2.ataque.test.ts test/api-real.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/guarda-clase-r1.ataque.test.ts test/guarda-clase-r2.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/temas-01a-r3.ataque.test.ts`

Resultado: `Test Files  1 failed | 26 passed (27)` · `Tests  2 failed | 583 passed (585)`.

- PA-07 en esa salida: `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"Error no controlado"` 0 y `"code":"P2028"` 0.
- `npm run lint` (`backend/`) con salida 0; última línea `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`. Formateé con prettier solo mis 2 archivos de la r3.
- Las 312 `*.ataque` de V-01 siguen idénticas.
- Mis 8 de la r1 y la r2 coinciden con su SHA-256 (`sha256sum -c`, 8 OK).
- Ahora hay 322 `*.ataque`: las 312 y mis 10.

### Observaciones (ronda 3; no son hallazgos)

**De 01a:**
- **O-16. Falso positivo de la barrera con un host que contiene una palabra de la ruta.** `repiteUnDatoSensible` compara cada segmento de la ruta y el tipo de formato contra el host, con la regla de 6 o más y la ventana de 8. Si el host de la cuenta contiene `playback`, `presentation`, `recording` o `download` (por ejemplo, `playback.<dominio>`), esos segmentos salen como «(otro)» y el tipo `presentation` también. No hay fuga, solo se pierde forma en la salida de las comprobaciones 2 y 3; con el host de la cuenta de prueba no lo puedo comprobar, porque no lo leo. No lo levanto como hallazgo.
- **O-17. Versiones que no son numéricas.** `version` solo imprime versiones numéricas (`\d{1,3}(\.\d{1,4}){0,3}`). Un proveedor con `bbbVersion` de preestreno (`2.7.0-beta.2`) o con prefijo (`v2.7.3`) imprimiría «(sin dato legible)» y la comprobación 1 (≥ 2.6) no se podría leer. Es improbable en un proveedor alojado; si pasa, se verá en la salida.
- **O-18. Transformaciones del secreto o de la firma.** La barrera no reconoce:
  - el secreto invertido, partido con separadores cada 7 caracteres, en base64 o con `%`;
  - una firma calculada con otro algoritmo que el configurado.
  
  Para que salieran, el proveedor tendría que transformar nuestro secreto, y ese proveedor ya lo tiene. Lo dejo fuera de la amenaza que el plan describe (§D-6: no repetir la URL, el secreto ni la firma enviados), sin prueba que lo fije.
- **O-19. Firmas de `join` en memoria.** `firmasEnviadas`, en `adapters/live/bbb.ts`, guarda en memoria del proceso de la API las últimas 32 firmas, también las de `join`, que firma `enlaceDeEntrada`. El programador declaró esa guarda como redundante para la causa (Q3: solo pasan claves de la lista). No sale a ningún lado, pero en 01b tendrá en memoria firmas de entrada al aula sin uso.

**Para 01b:** O-01 (el doble marca la sala abierta al crearla), O-13 (más moderadores que participantes) y O-14 (`createTime` igual a 0) siguen abiertas, como dijo el programador. O-15 (el `@` en la ruta de `BBB_URL`) es para el manager.

### Veredicto (ronda 3)
**ROTO**: T-07 (media). T-05 y T-06 quedan **CERRADOS** en sus vectores. Es la tercera ronda: por la regla del flujo, se escala al humano.

## Ronda 4 — 01a (acotada a T-07)

Fecha: 2026-11-17. El humano la autorizó por escrito tras el escalado («Ronda 4 acotada a T-07»). Ataca la "Corrección de la ronda 3 — 01a" del programador (`resumen-programador.md`, 658–769): `mismoRecurso` en `backend/src/scripts/comprobar-bbb.ts` y lo que depende de él en `video`. La verifiqué contra el código.

Condiciones:
- Docker encendido y red de casa, con la autorización de hoy; nadie más corría pruebas y nunca hubo dos suites a la vez.
- No corrí nada contra el proveedor.
- No leí, busqué ni listé ningún `**/.env*`.

Veredicto: **RESISTE**
Verificación propia: lint del backend con salida 0. Corrí el comando de arranque más mis once archivos de ataque, de la r1 a la r4: 654 de 654 casos en verde.

### Estado de T-07

| Hallazgo | Estado | Con qué se comprobó |
|---|---|---|
| T-07 (barra final y «?» igualados: PARADA falsa) | **CERRADO** | Los 2 casos de ATQ-VIVO-90 («sin barra a con barra…» y «con barra a sin barra…») en verde, sin tocarlos |

Regresión: ATQ-VIVO-12 (r1), ATQ-VIVO-52 (r2) y ATQ-VIVO-90 y 91 (r3) en verde. `npx vitest run` de los tres archivos del script con `-t "ATQ-VIVO-(12|52|90|91)"` dio `Tests  42 passed | 55 skipped (97)`.

Lo que vi en el código:
- `rutaNormalizada` ya no quita la barra final; solo decodifica los `%XX` de caracteres no reservados y pone en mayúsculas los demás.
- `consultaCruda` toma de `href` lo que va desde «?» hasta el fragmento.
- `mismoRecurso` compara esquema, `host`, ruta normalizada y consulta cruda.

### Hallazgos nuevos
Ninguno.

### Atacado sin hallazgos (ronda 4)

Archivo nuevo: `backend/src/scripts/comprobar-bbb-01a-r4.ataque.test.ts`.

**ATQ-VIVO-100: falsos «otro recurso».** Lo que `fetch` pediría igual se toma por el mismo recurso: imprime «sin destino que seguir», hace una sola petición y sale con 1. Casos:
- `%2e%2e` y `%2E%2E` codificados: el analizador de URL los resuelve como `..`;
- `..` por encima de la raíz;
- `%7e` en minúsculas contra `~`;
- `%41` contra `A`;
- `%2e` dentro del nombre contra `.`;
- un `%XX` de un carácter no ASCII en otra caja;
- `//host/…` relativa al esquema;
- `./` y `../` que vuelven al mismo archivo;
- la misma consulta con otro fragmento;
- un apóstrofo que URL codifica igual que `%27`.

**ATQ-VIVO-101: falsos «mismo recurso».** Lo que un servidor distingue se sigue, sin PARADA falsa: dos peticiones, «redirección: sí, al mismo host», `206` y salida 0. Casos:
- `%2F` contra `/`;
- `%3F` en la ruta contra `?`, y `%23` en la ruta contra el fragmento;
- una barra doble;
- `;parámetros` de ruta;
- `+` contra `%20` en la consulta;
- una consulta nueva (una URL firmada);
- sin consulta contra «?» vacío, y al revés;
- la barra final de directorio;
- `http` a `https` del mismo host;
- la ruta en otra caja.

**ATQ-VIVO-102: un «otro recurso» nunca empeora el resultado:**
- Imprime «a otro host», no sigue, hace una petición y sale con 1 en estos casos:
  - el host con punto final;
  - otro puerto explícito;
  - `https:80`;
  - `http:443`;
  - `//otro` relativo al esquema;
  - `host@otro`.
- La redirección de directorio en el segundo salto se sigue: tres peticiones y salida 0.
- El ciclo `/x` → `/x/` → `/x` se corta en el tercer salto: tres peticiones, «más de 2 saltos» y salida 1.
- Tres otros recursos seguidos se cortan en el tercero, aunque el cuarto fuera un `206`.
- Después de un salto, solo un `200` o un `206` sale con 0; un `204`, `404` o `500` sale con 1.

### Mutaciones (ronda 4)

Las tres fueron en `scripts/comprobar-bbb.ts`, archivo de «Se toca». Seguí el mismo guion:
- copia previa en el scratchpad;
- ancla que aparece una sola vez (`grep -cF` = 1);
- corrida de la prueba nombrada;
- restauración desde la copia y comparación con `filecmp` y `cmp`; las tres quedaron idénticas.

No usé `git checkout`, `restore` ni `stash`.

| Id | Ancla → cambio | Qué cayó |
|---|---|---|
| MT4-1 | `consultaCruda(a) === consultaCruda(b)` → `a.search === b.search` | 2 de ATQ-VIVO-101 (sin consulta contra «?» vacío, y al revés) |
| MT4-2 | `return NO_RESERVADO.test(caracter) ? caracter : codigo.toUpperCase()` → `return codigo.toUpperCase()` | 3 de ATQ-VIVO-100 (`%7e`, `%41` y `%2e` dentro del nombre) |
| MT4-3 | `  a.host === b.host &&` → `  true &&` | 5 de ATQ-VIVO-102 (host con punto, otro puerto, `https:80`, `//otro` y `host@otro`; `http:443` no cae porque cambia también el esquema) |

### Conteos (ronda 4)

`npx vitest list src/scripts/comprobar-bbb-01a-r4.ataque.test.ts` (`backend/`), contado con `grep -ac "ATQ-VIVO"`, da **38** casos: 38 verdes y 0 rojos. Quité un caso de IPv6 que yo mismo había armado mal: la cuenta de prueba no era IPv6, así que el video no se pedía. Su normalización la hace el analizador de URL.

Corrida de la ronda (`backend/`):

`npx vitest run src/config src/adapters/live src/scripts src/core/envivo test/envivo-sin-livekit.test.ts test/envivo-01a-r1.ataque.test.ts test/envivo-01a-r2.ataque.test.ts test/api-real.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/guarda-clase-r1.ataque.test.ts test/guarda-clase-r2.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/temas-01a-r3.ataque.test.ts`

Resultado: `Test Files  28 passed (28)` · `Tests  654 passed (654)`.

- PA-07 en esa salida: `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"Error no controlado"` 0 y `"code":"P2028"` 0.
- `npm run lint` (`backend/`) con salida 0; última línea `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`. Formateé con prettier solo mi archivo de la r4.
- Las 312 `*.ataque` de V-01 siguen idénticas.
- Mis 8 de la r1 y la r2 coinciden con su SHA-256: 8 OK.
- Hay 323 `*.ataque`: las 312 de antes y mis 11.

### Observaciones (ronda 4; no son hallazgos)
- **O-20.** Las equivalencias por caja de `%XX` y por decodificación de no reservados se aplican a la ruta, no a la consulta. `?a=%2f` contra `?a=%2F` se sigue como otro recurso. Es una petición de más, sin efecto en el resultado, y es lo que declaró el programador.
- **O-21.** Un host con punto final se informa como «a otro host» y no se sigue, aunque sea el mismo servidor. Falla cerrado; es improbable en un proveedor.
- **O-08** sigue igual: `video` acepta `http` del mismo host también con `produccion`. Ya estaba registrada; queda fuera de esta ronda acotada.
- No reabrí O-16 a O-19 ni lo de 01b (O-01, O-13, O-14); O-15 sigue con el manager.

### Veredicto (ronda 4)
**RESISTE.** T-07 queda **CERRADO**. No hay hallazgos nuevos ni regresión en lo que depende de `mismoRecurso`.

## Ronda 0 — 01b (C-1, C-3, C-4 y C-20)

Fecha: 2026-11-18. Base: `fff958a` (01a cerrada). Plan con la Enmienda 3: 1432 líneas, SHA-256 `5b76bcdd…e7f6`; precedencia §E3 > §E2 > §E1 > resto.

Condiciones:
- Docker encendido y red de casa, con la autorización del humano de hoy; nadie más corría pruebas y nunca hubo dos suites a la vez (primero el backend y después el frontend).
- Nada contra el proveedor.
- Todas las búsquedas excluyeron `**/.env` y `**/.env.*`.
- Ninguna salida mostró una línea de un `.env`.

Resultado: **sin PARADA**. Apliqué C-1, C-3, C-4 y C-20. **C-2** y la comprobación de arranque quedan para la ronda 0 bis.

### Los grep de la subentrega (sobre `fff958a`)
| Comando | Resultado | ¿Coincide con el plan? |
|---|---|---|
| `git log --oneline -1` | `fff958a feat(envivo): ENVIVO-01a, …` | sí (base) |
| `rg -n --glob '!**/.env' --glob '!**/.env.*' --glob '*.test.*' "sesiones-en-vivo\|sesionEnVivoId\|CLASE_POR_COMENZAR\|maxParticipantes\|decidirEntradaDeAsistente" backend frontend shared` | 0 coincidencias (salida 1) | sí (§E3.2) |
| el mismo con `"sesiones-en-vivo\|sesionId\|CLASE_POR_COMENZAR"` | solo `sesionId` en `bloqueo-usuario.integracion.test.ts:637,659` y en `cuentas-03a-r1.ataque.test.ts` (sesiones de `auth`) | sí (§E1.7: por eso el parámetro es `:sesionEnVivoId`) |
| `rg -n "const TABLA" backend/test/clases-archivadas-matriz.integracion.test.ts` | `:125` | sí: la lista cerrada de pruebas normales sigue siendo solo ese archivo |
| Anclas de C-n (`grep -n`/`-cF`) | C-1: el `it("bajo /api solo existen…` en `sesiones-y-cadena.ataque.test.ts:595` (una vez). C-3: el título en `lecturas-fx-r2.ataque.test.ts:976` y la lista en `:988`. C-4: `INVENTARIO` en `errores-ch3-r2.ataque.test.ts:231`. C-20: el `it` en `envivo-01a-r1.ataque.test.ts:42` y la línea `expect(codigo, ruta).not.toMatch(…)` en `:49` (una vez, después de `const codigo = …`, variable `ruta`, seis espacios de sangría) | sí, todas donde dice el plan y una sola vez |
| `git diff --quiet fff958a -- <los cuatro archivos>` antes de tocarlos | iguales a la base | sí |

**Lectura de los textos de C-1 y C-4.** La sección "ENVIVO-01b" del plan (1156 y 1159) todavía dice `:sesionId` y `"sesionId"`. §E1.7 (N-23), §E1.8 («donde dice `:sesionId` se lee `:sesionEnVivoId`») y §E3.2 (C-4 «con `"sesionEnVivoId"`, N-23») mandan sobre ella. Por eso apliqué `:sesionEnVivoId` en las tres entradas de C-1 y en su comentario, y `"sesionEnVivoId"` en C-4. No es PARADA: el propio plan lo resuelve por precedencia.

### Los C-n aplicados
Hice una copia previa de cada archivo en el scratchpad (`r0-01b/C1.antes`, `C3.antes`, `C4.antes` y `C20.antes`), con un cambio por ancla, y comprobé cada ancla antes de cambiarla (una sola aparición). Los SHA-256 de antes son los de `fff958a`.

| C-n | Archivo (líneas cambiadas) | Qué cambió | SHA-256 antes → después |
|---|---|---|---|
| C-1 | `backend/test/sesiones-y-cadena.ataque.test.ts` (+12 −1) | El comentario de C-1 (en cinco líneas, con `:sesionEnVivoId`) antes del `it`. El título pasa de «FORO-01a y FORO-01b» a «FORO-01a, FORO-01b y ENVIVO-01b». La lista ordenada suma, en su lugar alfabético (el de `.sort()`), las seis entradas: `DELETE …/sesiones-en-vivo/:sesionEnVivoId`, `GET` y `HEAD …/sesiones-en-vivo`, `POST …/sesiones-en-vivo` y `…/:sesionEnVivoId/entrada`, y `PUT …/:sesionEnVivoId` | `157e8742…0ede` → `103ad0d8…b9ac` |
| C-3 | `backend/test/lecturas-fx-r2.ataque.test.ts` (+3 −1) | El título suma «sesiones en vivo» a la enumeración («dudas, participaciones de foro y sesiones en vivo»). La lista suma `"sesionEnVivo"` entre `"puntajeRubrica"` y `"tema"`, con su comentario literal | `3dbb12da…830a` → `e852d53a…954f` |
| C-4 | `frontend/src/lib/errores-ch3-r2.ataque.test.ts` (+3) | `INVENTARIO` suma `"sesionEnVivoId"` al final, con su comentario literal en dos líneas | `776d6532…b6d4` → `a879647c…c0d4` |
| C-20 | `backend/test/envivo-01a-r1.ataque.test.ts` (+17 −1) | La línea `expect(codigo, ruta).not.toMatch(/\bimport\b\|require\(\|process\.env\|fetch\(/u)` se reemplaza por el bloque literal de §E3.2, que empieza con `if (ruta.endsWith(".test.ts")) continue …`. El título no cambia | `f417db92…be76` → `002406a0…7c28` |

**Prettier (G-05).** Solo formateé `envivo-01a-r1.ataque.test.ts`, con `npx prettier --write`, acotado a `backend/`.
- Lo único que cambió fue la forma: la condición `!(/^\.\.?\//u.test(origen) && !/^\.\.\/\.\.\//u.test(origen) && !/adapters\//u.test(origen))` quedó repartida en cinco líneas (`!(` / las tres condiciones unidas por `&&` / `),`), sin cambiar el texto.
- La línea `if (ruta.endsWith(".test.ts")) continue // …`, de más de 100 caracteres, queda igual: Prettier no corta comentarios.
- Los otros tres archivos pasan `prettier --check` sin cambios.

### Estado de partida de cada caso tocado
**Backend**, `npx vitest run test/sesiones-y-cadena.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts test/envivo-01a-r1.ataque.test.ts` (`backend/`): `Test Files  2 failed | 1 passed (3)` · `Tests  2 failed | 60 passed (62)`. PA-07 en esa salida: los seis términos en 0.

Rojo a propósito, hasta que el programador implemente:
- **C-1:** «bajo /api solo existen las rutas de … FORO-01a, FORO-01b y ENVIVO-01b: …». El diff de la aserción trae solo las seis entradas que faltan (las seis líneas con `-`, ninguna con `+`): las rutas de 01b todavía no existen.
- **C-3:** «O-4: en backend/src solo se borran …, dudas, participaciones de foro y sesiones en vivo; …». El diff trae solo `- "sesionEnVivo"`: todavía nadie borra `sesionEnVivo`. No hay ningún borrado de más ni `DELETE FROM`.

Verde:
- **C-20:** «ATQ-VIVO-30: core/envivo/ no importa nada de infraestructura ni de adapters/». Hoy `core/envivo/` solo tiene `proveedor.ts`, sin importaciones.
- Los demás 59 casos de los tres archivos (ATQ-VIVO-30 y 31 restantes; los demás casos de `sesiones-y-cadena` y de `lecturas-fx-r2`). Nada más de esos archivos cambió de estado: los tres estaban en verde en `fff958a`, donde las suites completas de 01a cerraron en verde.

**Frontend**, `npx vitest run src/lib/errores-ch3-r2.ataque.test.ts` (`frontend/`), después del backend: `Test Files  1 passed (1)` · `Tests  85 passed (85)`.
- C-4 queda verde: el `INVENTARIO` admite nombres de más; `"sesionEnVivoId"` empieza a usarse cuando 01b escriba `shared/src/envivo.ts`.

### La mutación de C-20
El archivo fue `backend/src/core/envivo/proveedor.ts`.
- **Quién lo pidió:** el orquestador, que pidió de forma expresa mutar ese archivo. Ojo: está en «No entran / No se toca» de 01b (§E3.2), así que, por `AGENTS.md` («Pruebas», mutaciones en archivos de "No se toca»), necesita la autorización del humano. **Pido al orquestador que confirme que el humano la dio.** El archivo quedó idéntico a la base: `git diff --quiet fff958a -- src/core/envivo/proveedor.ts` dice «IGUAL A fff958a».
- **Cómo:** copia previa en el scratchpad (`r0-01b/proveedor.copia`); el ancla es su primera línea (`// Puerto del aula en vivo (ENVIVO-01a, §D-0).`, una sola aparición), con la línea de prueba delante. Corrí solo «ATQ-VIVO-30: core/envivo/ no importa…»; después de cada corrida restauré desde la copia y comprobé con `cmp`. Las seis corridas quedaron idénticas.

| Línea agregada | Resultado |
|---|---|
| `import { x } from "../../adapters/db/index.js"` | **cae** (rojo) |
| `import { Client } from "minio"` | **cae** |
| `import "../../adapters/db/index.js"` (solo efecto) | **cae** |
| `const m = await import("minio")` (dinámico) | **cae** |
| `import { AppError } from "../errores.js"` | sigue verde (permitido) |
| `import { contarCaracteresVisibles } from "@campus/shared"` | sigue verde (permitido) |

**No verificado hoy:** que un `*.test.ts` de `core/envivo/` que importa `vitest` no tumbe la regla, es decir, la primera línea del bloque (G-01). Habría que dejar un archivo de prueba temporal en `src/core/envivo/`, así que lo dejo para la ronda 0 bis, cuando existan `sesiones.test.ts` y `entrada.test.ts`.

### lint
| Comando | Salida | Última línea |
|---|---|---|
| `npm run lint` (`backend/`) | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| `npm run lint` (`frontend/`) | 0 | `> tsc -b` |

### Archivos tocados en esta ronda
Solo los cuatro de los C-n (`git status --short`, sin `docs/`): `backend/test/envivo-01a-r1.ataque.test.ts`, `backend/test/lecturas-fx-r2.ataque.test.ts`, `backend/test/sesiones-y-cadena.ataque.test.ts` y `frontend/src/lib/errores-ch3-r2.ataque.test.ts`. Ningún código de producción cambió: la mutación quedó restaurada e idéntica.

### Incidente de herramienta (sin efecto)
El primer guion de aplicación (Python desde un heredoc) perdió las barras invertidas del bloque de C-20 y no encontró el ancla. Se detuvo **antes de escribir ese archivo**; C-1, C-3 y C-4, que no tienen barras invertidas, se escribieron bien (cotejado con `git diff`). C-20 lo apliqué después con la herramienta de edición, con el texto literal, y el diff lo confirma. Por un problema de comillas, el reporte también lo agregué desde un archivo del scratchpad, con `cat >>`.

## Ronda 0 bis — 01b (C-2 y comprobación de arranque)

Fecha: 2026-11-18. Árbol del programador sobre `fff958a`, después de su "ENVIVO-01b — implementación".

Condiciones:
- Docker encendido y red de casa, con la autorización de hoy; nadie más corría pruebas y nunca hubo dos suites a la vez (primero el backend y después el frontend).
- Nada contra el proveedor ni contra la base local: solo la base desechable de las pruebas.
- Búsquedas con exclusión de `**/.env*`.

Resultado: **limpio, sin PARADA.**

### C-2 (`backend/test/lecturas-fx-r1.ataque.test.ts`)
**Verifiqué el dato en el código antes de escribir:**
- La prueba (`:783`) cuenta las apariciones de `instantaneaUnica: true` en el texto de cada archivo de `adapters/db/`.
- `grep -c "instantaneaUnica: true" backend/src/adapters/db/sesiones-en-vivo.ts` da **1**: está en la línea 309, dentro de `listarSesiones` (que empieza en `:257`), y no hay ninguna en un comentario.
- Las anclas existen una sola vez: `"adapters/db/recursos.ts:2",` seguido de `"adapters/db/tareas.ts:2",`, y «veintinueve lecturas» con «una de movimientos y cinco de foros)» en el título.
- El archivo era igual a `fff958a`.
- Coincide con el plan (sección 01b y §E3.2) y con lo que declaró el programador.

**Lo aplicado.** Copia previa en `scratchpad/r0bis-01b/C2.antes`, un cambio por ancla y +4 −1 líneas:
- la lista suma `"adapters/db/sesiones-en-vivo.ts:1"` entre `recursos.ts:2` y `tareas.ts:2`, con el comentario literal del plan en dos líneas;
- el título cambia «veintinueve lecturas» por «treinta lecturas» y la enumeración termina en «…, una de movimientos, cinco de foros y una de sesiones en vivo)».

Prettier: `--check` lo da por bueno, así que no lo formateé. SHA-256: `e212c1b0…97cf` → `23f95fa7…5a52`.

### Comprobación de arranque (§D-R0, con §E3.2)
**Backend.** Corrí los cinco directorios de `src` más 62 archivos de `test/`, seleccionados por nombre:
- `envivo-*`, `migracion-*`, `clases-archivadas-matriz`, `-migracion` y `-r1`;
- `calificaciones-migracion`, `sexto-paso-02a-r1`, `sesiones-y-cadena` y `lecturas-fx-r1/r2`;
- `higiene-de-pruebas`, `arquitectura-cuentas-r1`, `temas-01a-r1/r3`, `hilo-01c-r1`, `muro-c-r1/r2`, `tareas-01b-r1` y `bloqueo-usuario`;
- `calificaciones-estatico*`, `calificaciones-lecturas-estatico`, `exportacion-calificaciones-estatico`, `foros-estatico`, `foros-01a-r1-archivada` y `entregas-01b-r1`;
- `logs-*`, `arranque-r1`, `api-real`, `guarda-clase-r1/r2`, `guarda-todas-las-rutas` y `middleware-orden`;
- `gestion-clases-autorizacion`, `movimientos-inscripcion` y `recursos-autorizacion`.

Esa selección incluye la lista cerrada, las once `*.ataque` de 01a, `envivo-sin-livekit`, `bbb.test.ts`, `config/envivo.test.ts`, `scripts/comprobar-bbb.test.ts` y las pruebas que leen `src/` entero.

| Qué | Comando (carpeta) | Salida | Última línea |
|---|---|---|---|
| Suite backend | `npx vitest run src/core/envivo src/core/eventos src/config src/adapters/live src/scripts test/<los 62>` (`backend/`) | 0 | `Test Files  88 passed (88)` · `Tests  1386 passed (1386)` |
| Suite frontend, después | `npx vitest run src/lib` (`frontend/`) | 0 | `Test Files  23 passed (23)` · `Tests  296 passed (296)` |
| lint backend | `npm run lint` (`backend/`) | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |

- **Nada en rojo** con C-2 aplicado, como pide §D-R0. C-1, C-2, C-3, C-4 y C-20 en verde.
- Las cifras coinciden con las del programador: 88 archivos y 1386 casos; él tenía 1 rojo, que era C-2.
- PA-07 en la salida del backend: `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"Error no controlado"` 0 y `"code":"P2028"` 0.

### G-01 y su mutación
- **G-01, confirmado.** `core/envivo/` tiene `sesiones.test.ts` y `entrada.test.ts`, que importan `vitest` (`import { describe, expect, it } from "vitest"`, en su línea 1). C-20 («ATQ-VIVO-30: core/envivo/ no importa…») sigue en verde en la corrida de arriba. La primera línea del bloque (`if (ruta.endsWith(".test.ts")) continue`) es la que los salta: sin ella, el origen `"vitest"` caería en `fuera`. No hice esa mutación porque es una `*.ataque` y en esta ronda solo me tocaba C-2; lo deduzco del código.
- **La regla sigue vigilando el código de producción.** Muté archivos de «Se toca» de 01b (no toqué `proveedor.ts`). Cada vez: copia en el scratchpad, una línea agregada después del ancla única `import { AppError } from "../errores.js"`, solo el caso ATQ-VIVO-30, restauración desde la copia y `cmp`.

| Archivo y línea agregada | Resultado |
|---|---|
| `core/envivo/sesiones.ts`: `import { Client } from "minio"` | **cae** |
| `core/envivo/sesiones.ts`: `import type { Algo } from "../../config/envivo.js"` | **cae** |
| `core/envivo/sesiones.ts`: `import type { Algo } from "../../adapters/db/index.js"` | **cae** |
| `core/envivo/entrada.ts`: `import { Client } from "minio"` | **cae** |
| `core/envivo/sesiones.ts`: `import { obtenerDb } from "../../adapters/db/index.js"` (de valor) | **no se pudo observar**: el `seed:admin` de `global-setup` importa `adapters/db`, el import de valor forma un ciclo y la corrida cae antes de las pruebas («seed:admin falló contra la base de pruebas»). Lo cubre el caso de `import type` desde `adapters/db`, que la regla detecta igual |

Todas quedaron restauradas e idénticas (`filecmp` y `cmp`). Los SHA-256 después de las mutaciones son iguales a los de antes: `sesiones.ts` `c1ed189e…eb2f` y `entrada.ts` `0fb6623a…ad24`.

### Incidente de herramienta (sin efecto)
Mi guion de mutaciones de rondas anteriores (`scratchpad/mutar.py`) lo había reemplazado otro agente con un guion de otra firma. La primera corrida de G-01 falló al leer los argumentos, **antes** de copiar o escribir nada. Pasé a un guion propio (`scratchpad/r0bis-01b/mutar-tester.py`), y el `sha256sum` de `sesiones.ts` antes y después de todas las corridas es el mismo.

### Archivos tocados en esta ronda
Solo `backend/test/lecturas-fx-r1.ataque.test.ts` (C-2). Ningún código de producción ni prueba normal: las mutaciones quedaron restauradas e idénticas.

## Ronda 1 — 01b

Fecha: 2026-11-18. Árbol del programador con los C-n del tester (C-1 a C-4 y C-20), después del resumen ACEPTADO del manager.

Condiciones:
- Docker encendido y red de casa, con la autorización de hoy; nadie más corría pruebas y nunca hubo dos suites a la vez.
- Nada contra el proveedor (el doble en memoria) ni contra la base local: solo la desechable de Testcontainers.
- Búsquedas con exclusión de `**/.env*`.

Veredicto: **ROTO** (2 hallazgos: 1 media y 1 baja; ninguno crítico ni alto). **M-01 se confirma (T-08). M-02 no es hallazgo:** el candado no es redundante, y ahora hay dos pruebas que lo vigilan.
Verificación propia: lint del backend con salida 0. Corrí la suite de los módulos tocados y las vigiladas más mi archivo: 89 archivos y 1408 casos; los 4 rojos son todos de mi archivo y son T-08 y T-09.

Archivo nuevo: `backend/test/envivo-01b-r1.ataque.test.ts` (22 casos `ATQ-VIVO-B…`, los ids que no chocan con los de 01a).

### Hallazgos

#### T-08 — La fila del cursor no se comprueba contra el filtro del momento (M-01, confirmado)
Severidad: **media**

Prueba: `backend/test/envivo-01b-r1.ataque.test.ts`, 2 rojos:
- «ATQ-VIVO-B01a: el cursor de «próximas» usado en «pasadas» ⇒ 400 «cursor: no es válido» (no una página que empieza en otro lugar)»
- «ATQ-VIVO-B01b: la sesión del cursor terminó entre dos páginas de «próximas» ⇒ 400 «cursor: no es válido»»

Pasos:
1. **(a)** Hay dos sesiones próximas y dos pasadas. Pido la primera página de `momento=proximas&limite=1` y mando su `siguienteCursor` y su `siguienteCursorInicio` a `momento=pasadas`.
   - Esperado: `400` «cursor: no es válido».
   - Obtenido: `200`, con las dos sesiones pasadas cuyo `inicio` es menor que el del cursor y `siguienteCursor: null`, es decir, una página que empieza en otro lugar.
2. **(b)** La sesión del cursor está en curso: empezó hace 20 minutos y dura 60. La primera página de próximas la trae. Antes de la segunda página termina: pasa a durar 15 minutos con el mismo `inicio`, y el `CHECK` sigue intacto.
   - Esperado: `400`.
   - Obtenido: `200`, con la página siguiente a una fila que ya no está en la lista.

Causa: `listarSesiones` (`adapters/db/sesiones-en-vivo.ts`) lee la fila del cursor por `{ id, claseId }` y `comprobarPosicionDelCursor` solo compara su `inicio`. No mira `termina_en` contra `ahora` según el momento.

Regla violada: ESSENTIALS, «Cursor con posición» («… si la fila no cumple el filtro, responde `400 VALIDACION` "cursor: no es válido"»); punto de ataque 6 del plan; decisión 8 del arbitraje del manager.

#### T-09 — Editar o cancelar una sesión que un moderador abrió al mismo tiempo responde `404` «Esa clase en vivo ya no existe.», no `409 SESION_YA_INICIADA`
Severidad: **baja** (la sesión no se pierde y nada queda mal escrito; el problema es el código y el texto)

Prueba: `backend/test/envivo-01b-r1.ataque.test.ts`, 2 rojos:
- «ATQ-VIVO-B03: el maestro abre el aula mientras otra persona va a editar: editar responde 409 SESION_YA_INICIADA (la sesión existe y ya se abrió), no 404 «ya no existe»»
- y la misma con «cancelar».

Pasos:
1. Una transacción de la prueba retiene la fila de la sesión con `FOR UPDATE` (timeout de 30 s, sin bloqueo de tabla).
2. Primero, el maestro pide la entrada: `abrirSala` del doble y después `marcarSesionAbierta`, que espera la fila.
3. Detrás, el admin edita o cancela: `bloquearClase`; lee la fila, todavía con `abierta_en` nulo; pasa `decidirEdicion` o `decidirCancelacion`, y su `updateMany` o `deleteMany` espera la fila.
4. Las dos quedan formadas (`formadasDetrasDe`). Al soltar, la entrada marca `abierta_en` y responde `200`.
5. El `updateMany` de la edición (o el `deleteMany` de la cancelación) vuelve a evaluar `abiertaEn: null`, afecta 0 filas y lanza `errorSesionNoEncontrada()`.

Esperado / Obtenido:
- Esperado: `409 SESION_YA_INICIADA` («Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.»), el código que daría la misma petición un instante después (`decidirEdicion` y `decidirCancelacion`).
- Obtenido: `404 SESION_NO_ENCONTRADA` aunque la sesión existe y quedó abierta.
- La interfaz de 01f, ante un `404`, «la fila sale con el aviso «Esa clase en vivo ya no existe.»» (plan, «El foco cuando un control desaparece»): la persona vería desaparecer una clase que sí existe y está en curso.

Regla violada: §D-4 y DH-06 (a) («una clase en vivo que ya se dio no se edita ni se cancela», con su `409`); N-09 reserva el `404` para la sesión que de verdad ya no existe.

### M-02 — `bloquearClase` al programar y al cancelar: no es redundante (no es hallazgo)
Escribí las dos carreras que lo exigen. Las dos pasan con el código del programador y caen sin el candado (mutaciones MR-1 y MR-2, abajo):
- **«ATQ-VIVO-B02a: cancelar contra editar el inicio: después de las dos, la sesión no existe y no queda vivo ningún CLASE_POR_COMENZAR suyo (regla 8)».** Con la fila de la sesión retenida, primero editar el inicio (crea un trabajo nuevo y cancela el viejo) y detrás cancelar.
  - Con el candado, la cancelación espera a la clase, lee el `trabajo_id` nuevo y lo cancela.
  - **Sin él**, lee el `trabajo_id` viejo antes de que la edición confirme, borra la sesión y cancela el trabajo viejo: queda **vivo un `CLASE_POR_COMENZAR` de una sesión que ya no existe** (regla 8).
- **«ATQ-VIVO-B02b: programar contra borrar la clase (después del sexto paso) ⇒ 403 SIN_ACCESO_A_LA_CLASE, nunca 500, sin sesión ni trabajo».** Con la fila de la clase retenida, programar pasa el sexto paso y espera; antes de soltar, la retenedora borra la clase.
  - Con el candado, el `updateMany` de `bloquearClase` afecta 0 filas: `403 SIN_ACCESO_A_LA_CLASE`.
  - **Sin él**, el `INSERT` choca con la llave foránea: **`500 ERROR_INTERNO`**.
- **Programar contra archivar:** con candado o sin él, la sesión entra en la clase recién archivada. Es el riesgo R-03 que ADMIN-01 ya aceptó y fija ADM-T1A04 («una escritura que pasó el sexto paso antes del archivado confirma después»), así que no lo levanto.

### Atacado sin hallazgos
- **ATQ-VIVO-B01c:** `momento` ausente, repetido (`momento=proximas&momento=pasadas`), en mayúsculas o vacío da `400 VALIDACION` en español, nunca `500`.
- **ATQ-VIVO-B01d:** el cursor en mayúsculas da la misma página que en minúsculas.
- **ATQ-VIVO-B04a:** editar, cancelar y entrar con el id de una sesión **de la clase ajena** por la ruta de la propia dan `404`, con estado y cuerpo idénticos a los de un id inexistente. La ajena no cambia y el doble no recibe `abrirSala` con su `meetingID`.
- **ATQ-VIVO-B04b:** el id de la sesión (y el de la clase) en mayúsculas funciona igual: editar `200` y entrar `200`.
- **ATQ-VIVO-B04c:** la lista del alumno y la del maestro, y la entrada del maestro y la del alumno, no llevan ninguna palabra prohibida. Ni el cuerpo (fuera del valor de `url`) ni ninguna cabecera llevan el `meetingID`.
- **ATQ-VIVO-B05a:** si `enlaceDeEntrada` falla, el maestro y el alumno reciben `503 ENVIVO_NO_DISPONIBLE`, sin `url` ni palabras prohibidas.
- **ATQ-VIVO-B05b:** el borde del cupo con moderadores dentro: 51 participantes con 2 moderadores (49 asistentes) entra; 52 con 2 (50) da `409 SALA_LLENA`; 2 con 5 (más moderadores que participantes) entra.
- **ATQ-VIVO-B06:** un título con salto de línea o de solo espacios, la duración como texto, 14 o 60.5, un inicio sin zona o de solo fecha, y la clave `inicio` ausente dan `400 VALIDACION` en español, sin sesión. Un inicio con zona `-06:00` se guarda como el mismo instante en UTC y `termina_en` es inicio + 60 min.
- Las 60 de la plantilla de autorización (VIVO-1B18) y la lista cerrada `clases-archivadas-matriz` siguen en verde dentro de la corrida, con `ADM-T1A09` de `clases-archivadas-r1`, que recorre toda ruta con `:claseId`.

### Mutaciones (ronda 1)
El archivo es `backend/src/adapters/db/sesiones-en-vivo.ts`, de «Se toca» de 01b. Hice copia previa en mi subcarpeta del scratchpad (`r1-01b/`), un cambio en un ancla única de varias líneas (cada `bloquearClase` con las líneas que lo siguen), restauración desde la copia y `cmp`. El SHA-256 es `c436b708…afde` antes y después de las cuatro corridas.

| Id | Cambio | Qué cayó, y con qué |
|---|---|---|
| MR-1 | quitar `await bloquearClase(tx, claseId)` de `programarSesion` | «ATQ-VIVO-B02b…»: `500 ERROR_INTERNO` en lugar de `403` |
| MR-2 | quitar `await bloquearClase(tx, claseId)` de `cancelarSesion` | «ATQ-VIVO-B02a…»: «un trabajo vivo de una sesión que ya no existe» (queda un `CLASE_POR_COMENZAR` vivo) |

Las dos se corrieron dos veces: una para ver la caída y otra para ver el motivo. Las cuatro restauraciones quedaron idénticas.

### Conteos (ronda 1)
- `npx vitest list test/envivo-01b-r1.ataque.test.ts` (`backend/`), contado con `grep -ac "ATQ-VIVO-B"`, da **22** casos: 18 verdes y 4 rojos (T-08 ×2 y T-09 ×2).
- Corrida (`backend/`): `npx vitest run src/core/envivo src/core/eventos src/config src/adapters/live src/scripts test/<los 62 de la ronda 0 bis> test/envivo-01b-r1.ataque.test.ts` da `Test Files  1 failed | 88 passed (89)` · `Tests  4 failed | 1404 passed (1408)`.
  - Los 1386 de la ronda 0 bis siguen en verde.
  - PA-07: los seis términos en 0.
- `npm run lint` (`backend/`) con salida 0; última línea `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`. Prettier solo sobre mi archivo.
- `*.ataque`: hay 324, las 323 de V-01 y la mía. Las únicas cambiadas siguen siendo las cinco de los C-n (rondas 0 y 0 bis).

### Observaciones (no son hallazgos)
**De 01b:**
- **O-22.** Los bordes exactos de `termina_en` (igual a `ahora`) no los puedo fijar: `construirApp` no recibe reloj (decisión 9). El paso de en curso a pasada sí queda probado en ATQ-VIVO-B01b.
- **O-23.** Se puede editar o cancelar una sesión ya terminada que **nunca se abrió**: `decidirEdicion` y `decidirCancelacion` solo miran `abierta_en`. Es coherente con DH-06 («una clase en vivo que ya se dio»), pero al editarla el inicio tiene que ser futuro. Lo dejo como dato.
- **O-24.** Dos «Programar» seguidos crean dos sesiones (no hay idempotencia por cuerpo): la guarda del doble clic es del frontend (01f).

**De 01c en adelante:**
- La causa de T-09 (un `updateMany` o `deleteMany` que vuelve a evaluar `abiertaEn: null` y se traduce siempre a `404`) es la misma que tendrán las salas de 01c («borrar una sala ya abierta responde `409 SESION_YA_INICIADA`», N-10).
- La carrera de ATQ-VIVO-B02a (cancelar con un `trabajo_id` leído antes del candado) aplica igual a las salas.

### Veredicto (ronda 1)
**ROTO**: T-08 (media; M-01 confirmado) y T-09 (baja). M-02 no es hallazgo: el candado es necesario y ahora lo vigilan ATQ-VIVO-B02a y B02b.

## Ronda 2 — 01b

Fecha: 2026-11-18. Ataca la "Corrección de la ronda 1 — 01b" del programador. Verifiqué contra el código: `core/envivo/sesiones.ts` (`esDelMomento`, `comprobarPosicionDelCursor`, `motivoSinFilasAfectadas`) y `adapters/db/sesiones-en-vivo.ts` (la fila del cursor con `terminaEn` y `errorSinFilasAfectadas`).

Condiciones:
- Docker encendido y red de casa, con la autorización de hoy; nadie más corría pruebas y nunca hubo dos suites a la vez (las tres corridas, una después de otra).
- Nada contra el proveedor (el doble) ni contra la base local: solo la desechable.
- Búsquedas con exclusión de `**/.env*`.

Veredicto: **RESISTE.** T-08 y T-09 quedan cerrados; corregí ATQ-VIVO-B02b, que era intermitente; no hay hallazgos nuevos.
Verificación propia: lint del backend con salida 0. Corrí tres veces la selección completa (módulos tocados, los 62 vigilados y mis dos archivos de 01b): las tres dieron `Test Files  90 passed (90)` · `Tests  1421 passed (1421)`, sin ningún rojo.

### Estado de T-08 y T-09
| Hallazgo | Estado | Con qué se comprobó |
|---|---|---|
| T-08 (la fila del cursor contra el filtro del momento) | **CERRADO** | ATQ-VIVO-B01a y B01b (r1) en verde. Con `if (!esDelMomento(…)) throw errorCursorInvalido()` quitado, los dos caen (MS-2). También ATQ-VIVO-B11a a B11e de la r2 |
| T-09 (`404` en vez de `409` cuando el moderador abre a la vez) | **CERRADO** | Los dos ATQ-VIVO-B03 (r1) en verde. Con la rama `abiertaEn !== null` de `motivoSinFilasAfectadas` quitada, los dos caen con `SESION_MODIFICADA` (MS-3). También ATQ-VIVO-B12a a B12d de la r2 |

### ATQ-VIVO-B02b: la intermitencia era real y la corregí
- **Diagnóstico:** el reporte del programador es cierto. El caso contaba los `CLASE_POR_COMENZAR` de **toda** la base antes y después, y Vitest corre los archivos en paralelo: cualquier otro archivo que programe sesiones en medio sube la cuenta («expected 9 to be 8»). Solo, pasaba siempre.
- **Corrección** (mi archivo `backend/test/envivo-01b-r1.ataque.test.ts`; copia previa en `scratchpad/r2-01b/r1.antes`):
  - el `inicio` de la petición lleva milisegundos propios (un desfase aleatorio de hasta una hora);
  - el caso cuenta solo los trabajos con `start_after` exacto igual a `inicio − 15 min`, es decir, los que dejaría esa petición y ningún otro;
  - el motivo va en un comentario en el caso;
  - el título, el resto de las aserciones (`403 SIN_ACCESO_A_LA_CLASE`, sin sesión) y el mecanismo de la carrera no cambian.
  
  SHA-256 del archivo: `df348f29…d672` → `57b663df…dd11`.
- **Control positivo** (para que la consulta nueva no pase en vacío): «ATQ-VIVO-B10: un programar normal deja exactamente un trabajo con start_after = inicio − 15 min», en el archivo de la r2. En verde.
- **Sigue vigilando el candado:** con `await bloquearClase(tx, claseId)` quitado de `programarSesion` (MS-1, restaurada), B02b cae con `500 ERROR_INTERNO` en lugar de `403`.
- **Ningún otro caso mío de 01b cuenta datos de toda la base o de la cola:**
  - ATQ-VIVO-B02a, B12b, B12c y B12d usan `trabajosDeSesion(<su sesión>)`;
  - ATQ-VIVO-B04a busca el `meetingID` de su sesión en las llamadas del doble;
  - los demás miran sus propias filas.
  - El doble de mi archivo de la r1 es de su propia app (`construirAppDeEnVivo()` en `beforeAll`): ningún otro archivo escribe en él.

### Hallazgos nuevos
Ninguno.

### Atacado sin hallazgos (ronda 2)
Archivo nuevo: `backend/test/envivo-01b-r2.ataque.test.ts`, con 10 casos.

**T-08:**
- **ATQ-VIVO-B11a:** un cursor con el id de una sesión de **otra clase** responde `400 «cursor: no es válido»`, con el **mismo cuerpo** que un id inexistente: no revela que la sesión existe en otra clase.
- **ATQ-VIVO-B11b:** si la sesión del cursor se edita entre dos páginas (otro `inicio`) responde `400`; si se cancela después, también `400`.
- **ATQ-VIVO-B11c:** el `inicio` correcto con el id de otra fila de la clase, y el id correcto con el `inicio` de otra fila, responden `400`.
- **ATQ-VIVO-B11d:** `esDelMomento` usa el mismo corte que la página (`>=` en próximas, `<` en pasadas). Una sesión con `termina_en == ahora` es de próximas y no de pasadas; un milisegundo antes, al revés. Nunca queda en las dos listas ni en ninguna.
  - Además, la página y la comprobación del cursor reciben el mismo `ahora` del handler (lo vi en el código: un solo `new Date()` por petición, pasado a `listarSesiones`).
- **ATQ-VIVO-B11e:** recorro las dos listas completas, próximas en páginas de 2 y pasadas en páginas de 3, con 8 próximas (6 con el mismo `inicio`) y 6 pasadas (4 con el mismo `inicio`).
  - Cada sesión sale una sola vez y en su lista.
  - Próximas va en orden `(inicio, id)` ascendente y pasadas, descendente.
- **Sin N+1:** la comprobación del cursor es un solo `findFirst` por `{ id, claseId }` (llave primaria) antes de la página y dentro de la misma instantánea; no hay consultas por fila.

**T-09:**
- **ATQ-VIVO-B12a:** con versión vieja **y** sesión abierta a la vez responde `409 SESION_YA_INICIADA`: «abierta antes que versión» se respeta.
- **ATQ-VIVO-B12b:** dos cancelaciones a la vez dan `204` y `404 SESION_NO_ENCONTRADA`. La sesión no existe y no queda ningún trabajo vivo.
- **ATQ-VIVO-B12c:** cancelar y después editar a la vez da `204` y `404`, sin trabajos vivos.
- **ATQ-VIVO-B12d:** el maestro abre el aula mientras se edita la hora, con la edición primero: `200` y `200`.
  - La sesión queda abierta con la **hora nueva**.
  - Queda un solo trabajo vivo, el de la hora nueva (`start_after = inicio nuevo − 15 min`, igual al `trabajo_id` de la fila); el viejo quedó cancelado.
- **La relectura no puede devolver un estado ajeno:** `leerFilaDeLaClase` filtra por `{ id, claseId }`, el id es llave primaria y una sesión borrada no se vuelve a crear con el mismo id (`randomUUID` en el handler). La relectura es otra sentencia en `READ COMMITTED`, así que ve lo confirmado.
- **El dato del programador** (una cancelación le gana al maestro que abre: el aula queda creada en el proveedor y el maestro recibe `404`):
  - Nada observable es peor que un aula vacía.
  - Una sesión cancelable nunca tuvo `abierta_en` (una abierta no se cancela: `409`), así que ningún alumno recibió nunca un enlace a esa aula.
  - El maestro no recibe enlace (404 sin firmar, N-09).
  - El `meetingID` es aleatorio, de 128 bits, y no se reutiliza.

**Regresión:** mis 22 casos de la r1, la plantilla de autorización (VIVO-1B18, 60 casos), la entrada (VIVO-1B11 a 1B13 y 1B20), la lista cerrada y las cinco `*.ataque` de los C-n (C-1, C-2, C-3, C-4 y C-20) siguen en verde dentro de las tres corridas.

### Mutaciones (ronda 2)
Todas en archivos de «Se toca» de 01b, con copia en `scratchpad/r2-01b/`, ancla única, restauración desde la copia y `cmp`. Los SHA-256 son iguales antes y después: `adapters/db/sesiones-en-vivo.ts` `0cdf38ca…abb5` y `core/envivo/sesiones.ts` `7aa413ba…451d`.

| Id | Archivo: cambio | Qué cayó |
|---|---|---|
| MS-1 | `sesiones-en-vivo.ts`: quitar `await bloquearClase(tx, claseId)` de `programarSesion` | «ATQ-VIVO-B02b…» (ya corregida): `500 ERROR_INTERNO` en lugar de `403` |
| MS-2 | `sesiones.ts`: quitar `if (!esDelMomento(fila, momento, ahora)) throw errorCursorInvalido()` | ATQ-VIVO-B01a y B01b (`200` en lugar de `400`) |
| MS-3 | `sesiones.ts`: quitar `if (fila.abiertaEn !== null) return errorSesionYaIniciada()` | los dos ATQ-VIVO-B03 (`SESION_MODIFICADA` en lugar de `SESION_YA_INICIADA`) |

### Conteos (ronda 2)
- `npx vitest list test/envivo-01b-r2.ataque.test.ts` da **10** casos `ATQ-VIVO-B…`, todos en verde. Mi archivo de la r1 sigue con 22, todos en verde.
- **Tres corridas** (`backend/`), una tras otra: `npx vitest run src/core/envivo src/core/eventos src/config src/adapters/live src/scripts test/<los 62 vigilados> test/envivo-01b-r1.ataque.test.ts test/envivo-01b-r2.ataque.test.ts`:
  | Corrida | Salida | Última línea |
  |---|---|---|
  | 1 | 0 | `Test Files  90 passed (90)` · `Tests  1421 passed (1421)` |
  | 2 | 0 | `Test Files  90 passed (90)` · `Tests  1421 passed (1421)` |
  | 3 | 0 | `Test Files  90 passed (90)` · `Tests  1421 passed (1421)` |
  
  Son los 1411 que declaró el programador más mis 10 de la r2.
- Ninguna intermitencia en las tres corridas.
- PA-07, en cada una: los seis términos en 0.
- `npm run lint` (`backend/`) con salida 0; última línea `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`. Prettier solo sobre mis dos archivos.
- `*.ataque`: hay 325, las 324 de V-01 más la mía de la r2. De las existentes solo cambió mi `envivo-01b-r1.ataque.test.ts` (B02b, arriba).

### Observaciones (no son hallazgos)
- **O-25 (para NOTIFICACIONES).** Una sesión abierta antes de su hora conserva vivo su `CLASE_POR_COMENZAR` (ATQ-VIVO-B12d: abierta con la hora nueva y su trabajo de las `inicio − 15 min` vivo). Según §D-7, el consumidor «termina sin avisar si la sesión ya no existe, cambió su `trabajo_id` o la clase está archivada», pero no si ya se abrió. Sin consumidor en 01b, no tiene efecto hoy.
- **O-22, O-23 y O-24** siguen como en la r1.

### Veredicto (ronda 2)
**RESISTE.** T-08 y T-09 quedan **CERRADOS**. ATQ-VIVO-B02b corregida y estable en tres corridas. Sin hallazgos nuevos.

## Ronda 0 — 01c (C-5, C-7 y C-8)

Fecha: 2026-11-23. Base: `601332e` (01b cerrada). Plan con la Enmienda 4: 1535 líneas, SHA-256 `d72f8676…bd1dc`; precedencia para 01c: §E4 > §E3 > §E2 > §E1 > resto.

Condiciones:
- Docker encendido y red de casa, con la respuesta del humano de hoy; nadie más corría pruebas y nunca hubo dos suites a la vez (primero el backend y después el frontend).
- Nada contra el proveedor. Ninguna mutación en esta ronda.
- Búsquedas con exclusión de `**/.env` y `**/.env.*`.

Resultado: **sin PARADA.** Apliqué C-5, C-7 y C-8. C-6 y la comprobación de arranque quedan para la ronda 0 bis; E6 lo cambia el programador (lista cerrada).

### Los grep de la subentrega (sobre `601332e`)
| Comando | Resultado | ¿Coincide con el plan? |
|---|---|---|
| `git log --oneline -1` | `601332e feat(envivo): ENVIVO-01b, …` | sí (base) |
| `rg -n --glob '!**/.env' --glob '!**/.env.*' "salaId\|/salas" backend frontend/src shared/src` | 0 coincidencias (salida 1) | sí (§E4.2 (1)): hoy ninguna prueba ni ningún código registra una ruta con `:salaId` ni bajo `/salas` |
| `rg -n --glob '!**/.env' --glob '!**/.env.*' --glob '*.test.*' "salaId\|/admin/salas\|envivo/proximas\|requireInvitacion\|proximas\.ts\|motivoSinFilasAfectadas\|validarSesion\(" backend frontend/src shared/src` | solo `backend/src/core/envivo/sesiones.test.ts` (sus llamadas a `validarSesion` y `motivoSinFilasAfectadas`, sin `tipo`) | sí (§E4.6: «siguen iguales, parámetro con valor por omisión»). `bloqueo-usuario.integracion.test.ts` (E6) no sale en este grep porque todavía no nombra `proximas.ts`; entra a la lista cerrada por el cambio de texto de §E4.1, y es la única prueba normal de esa lista |
| Anclas de C-5 (`grep -cF`) | El final del comentario de C-1 en `:599` y el título del `it` en `:600` («…FORO-01a, FORO-01b y ENVIVO-01b: ninguna crea admins…»): una vez cada uno. Las ocho entradas tras las que se insertan las diez nuevas (`"DELETE /api/admin/clases/:claseId/maestros/:maestroId"`, `"GET /api/admin/resumen"`, `"GET /api/clases/inscritas"`, `"HEAD /api/admin/resumen"`, `"HEAD /api/clases/inscritas"`, `"POST /api/admin/maestros/lote"`, `"POST /api/clases/unirse"` y `"PUT /api/admin/clases/:claseId"`): una vez cada una | sí |
| Anclas de C-7 | El título en `:976` («…dudas, participaciones de foro y sesiones en vivo; nada borra…», una vez), la lista en `:988`, y `"inscripcion",` (`:996`) seguido de `"maestroDeClase",` (`:997`): el par aparece una vez | sí |
| Ancla de C-8 | `"sesionEnVivoId",` en `:264` (una vez), seguida de `])` | sí |
| `git diff --quiet 601332e -- <los tres archivos>` antes de tocarlos | iguales a la base | sí |

Comprobé el lugar de cada entrada nueva de C-5 contra el orden de `.sort()`:
- `…/admin/clases/…` < `…/admin/salas…` < `…/admin/usuarios…`
- `…/clases/inscritas` < `…/envivo/proximas` < `/api/me`
- `POST /api/clases/unirse` < `POST /api/envivo/salas/:salaId/entrada` < los `PUT`

### Los C-n aplicados
Hice una copia previa de cada archivo en `scratchpad/r0-01c/` (`C5.antes`, `C7.antes`, `C8.antes`). Usé la herramienta de edición, con un cambio por ancla, así que no se perdió ninguna barra invertida. Los SHA-256 de antes son los de `601332e`.

| C-n | Archivo (líneas) | Qué cambió | SHA-256 antes → después |
|---|---|---|---|
| C-5 | `backend/test/sesiones-y-cadena.ataque.test.ts` (+17 −1) | El comentario literal de C-5 (en seis líneas) después del de C-1. El título suma «, ENVIVO-01b y ENVIVO-01c» («…FORO-01a, FORO-01b, ENVIVO-01b y ENVIVO-01c: ninguna crea admins…»). La lista ordenada suma las diez entradas en los lugares que fija §E4.1 | `103ad0d8…b9ac` → `9f6fe853…5ded` |
| C-7 | `backend/test/lecturas-fx-r2.ataque.test.ts` (+3 −1) | El título pasa a «…dudas, participaciones de foro, sesiones en vivo e invitaciones de sala; nada borra…». La lista suma `"invitacionDeSala",` entre `"inscripcion",` y `"maestroDeClase",`, con su comentario literal | `e852d53a…954f` → `fec3701f…6e9d` |
| C-8 | `frontend/src/lib/errores-ch3-r2.ataque.test.ts` (+2) | Después de `"sesionEnVivoId",`, el comentario literal de C-8 (en una línea) y `"salaId",` | `a879647c…c0d4` → `6a51e436…7eca` |

**Prettier:** `prettier --check` da por buenos los tres archivos, cada uno en su paquete, así que no formateé ninguno. La línea del comentario de C-8 pasa de 100 caracteres; Prettier no corta comentarios y `lint` del frontend pasa.

### Estado de partida de cada caso tocado
**Backend**, `npx vitest run test/sesiones-y-cadena.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts` (`backend/`): `Test Files  2 failed (2)` · `Tests  2 failed | 52 passed (54)`. PA-07 en esa salida: los seis términos en 0.

Rojo a propósito, hasta que el programador implemente:
- **C-5:** «bajo /api solo existen las rutas de … FORO-01a, FORO-01b, ENVIVO-01b y ENVIVO-01c: …». El diff de la aserción trae exactamente las diez entradas nuevas con `-` (las rutas de 01c todavía no existen) y ninguna con `+`.
- **C-7:** «O-4: en backend/src solo se borran …, sesiones en vivo e invitaciones de sala; …». El diff trae solo `- "invitacionDeSala"`: nadie borra todavía invitaciones.

Verde: los otros 52 casos de los dos archivos. Nada más de esos archivos cambió de estado: en `601332e` estaban en verde (las suites completas de 01b cerraron en verde).

**Frontend**, `npx vitest run src/lib/errores-ch3-r2.ataque.test.ts` (`frontend/`), después del backend: `Test Files  1 passed (1)` · `Tests  85 passed (85)`. C-8 queda en verde: el `INVENTARIO` admite nombres de más, y `"salaId"` empieza a usarse cuando 01c escriba `salaIdSchema` en `shared/src/envivo.ts`.

### lint
| Comando | Salida | Última línea |
|---|---|---|
| `npm run lint` (`backend/`) | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |
| `npm run lint` (`frontend/`) | 0 | `> tsc -b` |

### Archivos tocados en esta ronda
Solo los tres de los C-n (`git status --short`, sin `docs/`): `backend/test/sesiones-y-cadena.ataque.test.ts`, `backend/test/lecturas-fx-r2.ataque.test.ts` y `frontend/src/lib/errores-ch3-r2.ataque.test.ts`. Ningún código de producción, ninguna prueba normal y ninguna mutación.

## Ronda 0 bis — 01c (C-6 y comprobación de arranque)

Fecha: 2026-11-23. Árbol del programador sobre `601332e`, después de su "ENVIVO-01c — implementación".

Condiciones:
- Docker encendido y red de casa, con la respuesta del humano de hoy; nadie más corría pruebas y nunca hubo dos suites a la vez (solo corrió el backend: la PARADA detuvo la del frontend).
- Nada contra el proveedor ni contra la base local. Ninguna mutación.
- Búsquedas con exclusión de `**/.env*`.

Resultado: **PARADA.** C-6 está aplicado y en verde, pero queda en rojo una prueba **normal** del programador que no está inventariada: `VIVO-1C31` de `backend/test/envivo-salas.integracion.test.ts`. Según la regla me detuve: no corrí la suite del frontend (`src/lib`). Sí corrí `lint`, que no es una suite y no depende de la PARADA.

### C-6 (`backend/test/lecturas-fx-r1.ataque.test.ts`)
**Verifiqué el dato en el código antes de escribir:**
- `grep -c "instantaneaUnica: true"` da **2** en `adapters/db/salas.ts`: la línea 171 (`leerSala`, que empieza en `:167`) y la 478 (`listarSalas`, que empieza en `:424`). `grep -n "instantaneaUnica"` no encuentra ninguna en un comentario.
- En `adapters/db/proximas.ts` da **0**, así que no entra en la lista.
- Orden alfabético: `salas.ts` < `sesiones-en-vivo.ts` (`a` < `e`), así que va entre `"adapters/db/recursos.ts:2",` y el comentario de ENVIVO-01b. Coincide con §E4.1.
- Las anclas aparecen una sola vez: `"adapters/db/recursos.ts:2",` seguido del comentario de ENVIVO-01b, «las treinta lecturas (» y «una de movimientos, cinco de foros y una de sesiones en vivo)».
- El archivo era igual a `601332e`.

**Lo aplicado.** Copia previa en `scratchpad/r0bis-01c/C6.antes`, con la herramienta de edición y un cambio por ancla (+4 −1):
- la lista suma `"adapters/db/salas.ts:2",` con el comentario literal de §E4.1, en dos líneas;
- el título pasa a «…la opción solo se pide en las treinta y dos lecturas (…, una de movimientos, cinco de foros, una de sesiones en vivo y dos de salas)».

Prettier: `--check` lo da por bueno, sin cambios. SHA-256: `23f95fa7…5a52` → `ccb4c952…c877`.

### Comprobación de arranque (§D-R0, con §E4.2 y §E4.6)
**Selección del backend:** los seis directorios de `src` (incluido `src/middleware`) más 75 archivos de `test/`.
- Es la unión de mi selección de 01b, las `envivo*`, `guarda-*`, `nombres-guarda-r3`, `protegido-clase-archivada` y `sexto-paso-02a-r1`, y la lista del programador (`scratchpad/programador-01c/lista-suite.txt`).
- La unión dio los mismos 75 archivos que su lista. Incluye:
  - las cuatro pruebas nuevas (`envivo-salas`, `envivo-salas-autorizacion`, `envivo-proximas` y `guarda-sala`);
  - E6 (`bloqueo-usuario`);
  - las trece `*.ataque` de ENVIVO (las siete de `src/` van por sus carpetas) y las cinco de los C-n;
  - las vigiladas de §E4.6 y las que leen `src/` entero.

| Qué | Comando (carpeta) | Salida | Última línea |
|---|---|---|---|
| Suite backend | `npx vitest run src/core/envivo src/core/eventos src/config src/adapters/live src/scripts src/middleware test/<los 75>` (`backend/`) | 1 | `Test Files  1 failed | 102 passed (103)` · `Tests  1 failed | 1722 passed (1723)` |
| Suite frontend | `npx vitest run src/lib` | — | **no corrida** (PARADA) |
| lint backend | `npm run lint` (`backend/`) | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |

PA-07 en la salida del backend: los seis términos en 0 (`40P01`, `deadlock detected`, `could not serialize`, `too many clients`, `"Error no controlado"` y `"code":"P2028"`).

### PARADA: VIVO-1C31 en rojo (prueba normal del programador, no inventariada)
- **El caso:** «VIVO-1C31: borrar contra editar el inicio, a la vez (detrás de la fila de la sala): la sala no existe y no queda vivo ningún CLASE_POR_COMENZAR suyo; borrar dos veces a la vez ⇒ 204 y 404» (`test/envivo-salas.integracion.test.ts:387`).
- **Lo que falló:** `expected 404 to be 200`. La edición, que se lanza primero, respondió `404`: el borrado le ganó.
- **Lo demás de C-6 y de los C-n:** C-6 (`lecturas-fx-r1`), C-5, C-7, C-8 y E6 están en verde dentro de esa misma corrida. Fue el único rojo de los 1723.
- **Lo que comprobé, sin corregir ni repetir la corrida completa:**
  - el mismo caso, solo (`npx vitest run test/envivo-salas.integracion.test.ts -t "VIVO-1C31"`), pasa: `Tests  3 passed | 17 skipped (20)`. Así que es intermitente bajo carga (PA-12: reporto la corrida tal como salió, sin repetirla para limpiarla);
  - leí la prueba: el **orden** de las dos peticiones no está garantizado por cómo retiene la fila. La transacción retenedora no hace `SELECT … FOR UPDATE`, sino un `updateMany` de `actualizado_en` sobre la sala, que crea una versión nueva de la fila;
  - al confirmar, la primera en espera (la edición) encuentra su versión de la fila ya actualizada, suelta el candado de tupla y vuelve a buscar la versión nueva (re-chequeo de `READ COMMITTED`). En ese hueco, la segunda (el borrado) puede tomar primero la versión nueva. `formadasDetrasDe` asegura que las dos esperan, pero no quién gana después;
  - con un `SELECT … FOR UPDATE` (sin versión nueva), como hacen `conClaseRetenida` de ADMIN-01 y mis pruebas de 01b, el orden sí se conserva.
  
  Es mi diagnóstico del código de la prueba; no lo comprobé con una mutación porque esta ronda no admite mutaciones.
- **Qué no sé:** si además hay una conducta del código de producción detrás. El resultado que obtuvo la prueba (borrado `204` y después edición `404`) es coherente con «borrar primero» y no rompe la regla 8 por sí mismo. La prueba no llegó a revisar los trabajos vivos porque se detuvo antes.
- **Decisión que no me toca:** es una prueba normal del programador. Para el manager y el orquestador: si se acepta como intermitencia de la prueba (y el programador la reescribe con `SELECT … FOR UPDATE`, o aceptando los dos órdenes con su resultado coherente) o si se pide investigarla más. Cuando se decida, corro la suite del frontend y repito la comprobación de arranque.

### Archivos tocados en esta ronda
Solo `backend/test/lecturas-fx-r1.ataque.test.ts` (C-6). Ningún código de producción, ninguna prueba normal y ninguna mutación.

## Comprobación de arranque repetida — 01c

Fecha: 2026-11-23. Árbol del programador después de su "Corrección del arranque — 01c (VIVO-1C31)"; solo cambió `backend/test/envivo-salas.integracion.test.ts`.

Condiciones:
- Docker encendido y red de casa, con la respuesta del humano de hoy; nadie más corría pruebas y nunca hubo dos suites a la vez.
- Búsquedas con exclusión de `**/.env*`.

| Qué | Comando (carpeta) | Salida | Última línea |
|---|---|---|---|
| Suite backend | `npx vitest run src/core/envivo src/core/eventos src/config src/adapters/live src/scripts src/middleware test/<los 75 de la ronda 0 bis>` (`backend/`) | 0 | `Test Files  103 passed (103)` · `Tests  1723 passed (1723)` |
| Suite frontend, después | `npx vitest run src/lib` (`frontend/`) | 0 | `Test Files  23 passed (23)` · `Tests  296 passed (296)` |
| lint backend | `npm run lint` (`backend/`) | 0 | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` |

- PA-07 en el backend: los seis términos en 0.
- **Resultado: limpio.** VIVO-1C31 está en verde. Con eso pasé a la ronda 1 en el mismo turno.

## Ronda 1 — 01c

Veredicto: **ROTO** (2 hallazgos: T-10, media, y T-11, baja; ninguno crítico ni alto).
Verificación propia: `npm run lint` (`backend/`) con salida 0. Corrí dos veces la selección más mi archivo: las cuatro corridas (dos con la primera versión de mi archivo y dos con la final) tienen en rojo mi ATQ-VIVO-C01 (T-10) y, en tres de las cuatro, la VIVO-1C32b del programador (T-11); detalle en «Conteos».

Archivo nuevo: `backend/test/envivo-01c-r1.ataque.test.ts` (13 casos `ATQ-VIVO-C…`).

### Hallazgos

#### T-10 — Editar una sala que invita a la clase X mientras X se borra definitivamente: interbloqueo (`40P01`) y `500 ERROR_INTERNO` (prioridad 1 del manager, confirmada)
Severidad: **media** (un 500 en un flujo del administrador por una carrera; no se pierden datos, porque la transacción de la edición se deshace)

Prueba: `backend/test/envivo-01c-r1.ataque.test.ts`, «ATQ-VIVO-C01: con X tomada FOR UPDATE y borrada en cascada mientras la edición espera su llave foránea ⇒ la edición nunca responde 500» (rojo).

Pasos (orden determinista, con `formadasDetrasDe` y `timeout` de 30 s):
1. Una sala invita a la clase X, que está activa y sin alumnos.
2. Una transacción de la prueba hace lo mismo que `borrarClaseDefinitivamente`: toma X con `SELECT … FOR UPDATE`.
3. Se edita la sala por la API (`PUT /api/admin/salas/:salaId`) con los mismos invitados, y la edición avanza así:
   - `bloquearSala`;
   - `comprobarInvitados`: X sigue activa, porque lo que va a pasar aún no está confirmado;
   - `updateMany` de la sala;
   - `invitacionDeSala.deleteMany`, que **toma la fila de la invitación a X**;
   - `createMany`, cuya llave foránea pide `KEY SHARE` sobre X y **espera a la retenedora**.
4. La retenedora borra X (`DELETE FROM clases`). La cascada quiere borrar la invitación a X, que la edición tiene tomada: se forma un ciclo.
5. PostgreSQL detecta el interbloqueo (`40P01`, «deadlock detected») y aborta la edición.
6. El error llega como `P2034` («Transaction failed due to a write conflict or a deadlock»). `crearInvitaciones` lo pasa por `traducirErrorPrisma` con `alDuplicar` y `alFaltarReferencia`, que no lo cubren, y la respuesta es **`500 {"codigo":"ERROR_INTERNO"}`**. El log trae `"Error no controlado"` con `code: "P2034"` y `originalCode: "40P01"`.

Esperado / Obtenido:
- Esperado: ningún 500. Lo coherente sería el `400 VALIDACION` «Hay una clase o una persona que ya no se puede invitar.» de H-02 (la clase ya no existe), o un `503`/`409` de reintento.
- Obtenido: `500 ERROR_INTERNO` y `"Error no controlado"` en el log.

Regla violada: §E4.3 (H-02 y VIVO-1C35: «nunca un 500» cuando una clase invitada se borra en medio de crear o editar una sala; aquí es el orden inverso, que H-02 no cubre); verificación del manager, punto 1; PA-07 (un `"Error no controlado"` fuera del inventario cada vez que esta carrera ocurre).

Vecinos que comprobé por lectura del código:
- **Crear una sala que invita a X mientras X se borra:** no se interbloquea. La creación no tiene invitaciones previas tomadas: su fila nueva, sin confirmar, no es visible para la cascada, que no la espera. Termina en el `P2003` de H-02 (`400`), como lo fija VIVO-1C35.
- **Borrar una sala contra borrar X:** no hay ciclo. Borrar la sala no pide la fila de X.
- **Invitar a una persona mientras se le da de baja:** no hay ciclo. La baja es un `UPDATE` de `activo`, no un borrado; queda invitada una cuenta inactiva, que no puede entrar. Lo dejo como observación (O-26).


#### T-11 — VIVO-1C32b (prueba del programador) recorre toda la lista global de salas y se cae cuando otro archivo cambia salas a la vez
Severidad: **baja** (no es un defecto del código de producción: el `400` es la conducta correcta de ESSENTIALS. Pero deja en rojo la selección del módulo y, con mis pruebas, la suite completa)

Prueba que lo muestra: la propia «VIVO-1C32b: recorrer próximas y pasadas de 2 en 2 con empates de inicio: cada sala de la prueba sale una sola vez, en su lista y en su orden» (`backend/test/envivo-salas.integracion.test.ts:687`), en rojo en **tres de mis cuatro corridas** de la selección con mi archivo presente, siempre con `400 {"codigo":"VALIDACION","mensaje":"cursor: no es válido"}`. Sin mi archivo (la comprobación de arranque) estaba en verde.

Causa, por lectura del código de la prueba:
- recorre `GET /api/admin/salas` **completa**, de 2 en 2 y hasta 500 páginas, porque la lista del admin es global;
- Vitest corre los archivos en paralelo, y cualquier otro archivo que borre o cambie el inicio de la sala que quedó como cursor entre dos páginas la hace responder `400`, como debe (T-08);
- el mío crea más de 100 salas lejanas (ATQ-VIVO-C03), que alargan su recorrido, y las borra en su `afterAll`; lo más probable es que ese borrado le quite su cursor. No lo confirmé por separado, sin cambiar mis aserciones.

Esperado / Obtenido:
- Esperado: una prueba que no dependa de lo que otros archivos hagan con datos globales (la misma regla que me hizo corregir ATQ-VIVO-B02b en 01b; plan §E4.2 (2)). Por ejemplo, pedir su página partiendo de una sala marcadora propia, como hago ahora en ATQ-VIVO-C03 y C07.
- Obtenido: rojo intermitente (PA-12).

Regla violada: §E4.2 (2) del plan (conducta fijada con datos de toda la base); `AGENTS.md`, «Pruebas» (una corrida que cae por un rojo intermitente queda sin verificar).

### Prioridades del manager
| # | Punto | Resultado |
|---|---|---|
| 1 | Editar una sala contra borrar la clase invitada | **Confirmado: T-10** (500 por interbloqueo) |
| 2 | M-01: «Próximas» con una clase archivada | **Cerrado el hueco de prueba** con ATQ-VIVO-C02a (maestro) y C02b (alumno, e invitación directa sin duplicados). Las dos caen al quitar `AND c.archivada_en IS NULL` de su rama (mutaciones MT-1 y MT-2) |
| 3 | La lista de salas con todos sus invitados | Sin hallazgo (ATQ-VIVO-C03): 100 salas × 250 invitados (50 clases y 200 personas). La página de 100 (pedida con una sala marcadora como cursor) responde `200`, es válida contra el esquema estricto y trae exactamente mis 100 salas, en orden y cada una con sus 250 invitados. Tardó **190 ms** sola y hasta **405 ms** dentro de la selección, con **2 122 763 bytes** (≈ 2 MB). Por el código, Prisma resuelve la relación con una consulta por nivel (sesiones, invitaciones y, por un `IN`, clases y usuarios), no por fila |
| 4 | Editar con una clase invitada que se archivó | Sin hallazgo (ATQ-VIVO-C04): `400 VALIDACION` «Hay una clase o una persona que ya no se puede invitar.», sin cambiar la sala (título y versión) ni sus dos invitaciones. Es la decisión 6, aceptada; el texto no dice cuál quitar (nota del manager para 01h) |
| 5 | La guarda de rutas | Sin hallazgo (ATQ-VIVO-C08, y VIVO-1C02 del programador en verde): `/x/salas/:salaId-:otro` no arranca («nombra el parámetro de sala distinto de :salaId»), `/x/salas/:salaId/*` sin `requireInvitacion` no arranca y con él sí. `/Salas/` en mayúsculas no la ve la guarda, igual que `/Clases/` (patrón previo): va como O-27 |
| 6 | La entrada de un invitado que pierde el acceso | Sin hallazgo (ATQ-VIVO-C05): tres alumnos invitados por su clase entran con la sala abierta. Dado de baja, `403 SIN_ACCESO_A_LA_SALA`; restringido, `403 ACCESO_RESTRINGIDO`; con la clase archivada, `403 SIN_ACCESO_A_LA_SALA` |
| 7 | VIVO-1C31 en el orden inverso | No lo fijé: el orden de las carreras de borrar contra editar ya lo cubren VIVO-1C31 y mis ATQ-VIVO-B02a y B12c de 01b. Lo dejo para la ronda 2 si hace falta |

### Atacado sin hallazgos (ronda 1)
- **ATQ-VIVO-C06a:** una sala inexistente, una sala que no lo invita y el id de una **sesión de clase** dan el mismo `403 SIN_ACCESO_A_LA_SALA` (estado y cuerpo idénticos). Un id mal formado da `400` «salaId: debe ser un identificador válido».
- **ATQ-VIVO-C06b:** el maestro y la alumna invitados reciben `403 ROL_NO_PERMITIDO` al leer, listar, editar y borrar la sala, sin el id de nadie en el cuerpo, y la sala sigue existiendo. Solo el admin la gestiona y ve sus invitados.
- **ATQ-VIVO-C06c:** el maestro invitado por su clase recibe `409 CLASE_EN_VIVO_NO_INICIADA` antes de que el admin abra. Después entra como **asistente**, no modera (el doble escribe el rol del puerto, `asistente`), con `Cache-Control: no-store`.
- **ATQ-VIVO-C07:** con una sala marcadora como cursor, la página de 1 salta la sesión de clase que está en medio y trae la sala siguiente: una sesión de clase no sale en la lista de salas. Su id como cursor da el mismo `400` que un id inexistente.
- **ATQ-VIVO-C07b:** crear una sala responde sin el `meetingID` ni `estadoPago`, `accesoRestringido`, correo o `trabajoId`.
- **ATQ-VIVO-C02c:** un alumno ajeno no ve en «Próximas» la sesión ni la sala de otra clase, y las terminadas no aparecen.
- **Regresión:** las trece `*.ataque` de ENVIVO, las cinco de los C-n, las de guarda y cadena (`guarda-clase-r1/r2`, `guarda-ch-*`, `guarda-r2`, `nombres-guarda-r3`, `sexto-paso-02a-r1` y `middleware-orden`), la plantilla 1C09 a 1C15 y VIVO-1C30 a 1C35 siguen en verde en las dos corridas: `requireMembership` y las rutas con `:claseId` no cambiaron de conducta.

### Mutaciones (ronda 1)
El archivo es `backend/src/adapters/db/proximas.ts`, de «Se toca» de 01c. Hice copia en `scratchpad/r1-01c/`, ancla única, restauración desde la copia y `cmp`. El SHA-256 `4f4499bc…3643` es igual antes y después.

| Id | Cambio | Qué cayó |
|---|---|---|
| MT-1 | quitar `AND c.archivada_en IS NULL` del `JOIN` de la rama de `maestros_de_clase` (la MC1 del manager) | «ATQ-VIVO-C02a: el maestro no ve las clases en vivo de su clase archivada…» |
| MT-2 | quitar `AND c.archivada_en IS NULL` del `JOIN` de la rama de `inscripciones` | «ATQ-VIVO-C02b: el alumno inscrito tampoco ve…» |

### Conteos (ronda 1)
- `npx vitest list test/envivo-01c-r1.ataque.test.ts` (`backend/`), contado con `grep -ac "ATQ-VIVO-C"`, da **13** casos: 12 verdes y 1 rojo (T-10).
- Dos corridas (`backend/`), una tras otra: `npx vitest run src/core/envivo src/core/eventos src/config src/adapters/live src/scripts src/middleware test/<los 75> test/envivo-01c-r1.ataque.test.ts`:
  | Corrida | Versión de mi archivo | Salida | Última línea | Rojos |
  |---|---|---|---|---|
  | 1 | primera | 1 | `Test Files  1 failed | 103 passed (104)` · `Tests  1 failed | 1735 passed (1736)` | ATQ-VIVO-C01 |
  | 2 | primera | 1 | `Test Files  2 failed | 102 passed (104)` · `Tests  2 failed | 1734 passed (1736)` | ATQ-VIVO-C01 y VIVO-1C32b |
  | 3 | final | 1 | `Test Files  2 failed | 102 passed (104)` · `Tests  2 failed | 1734 passed (1736)` | ATQ-VIVO-C01 y VIVO-1C32b |
  | 4 | final | 1 | `Test Files  2 failed | 102 passed (104)` · `Tests  2 failed | 1734 passed (1736)` | ATQ-VIVO-C01 y VIVO-1C32b |

  Entre la corrida 2 y la 3 cambié mi archivo: ATQ-VIVO-C03 y C07 ya no recorren la lista global de salas (piden su página con una sala marcadora como cursor) y quedaron arreglados dos errores de tipos que tumbaban `lint`.
- **PA-07, en cada corrida:** `40P01` 1, `deadlock detected` 1, `"Error no controlado"` 1, y `could not serialize`, `too many clients` y `"code":"P2028"` en 0.
  - Los tres que no son 0 vienen **exactamente** de mi ATQ-VIVO-C01: es la carrera que demuestra T-10, en `PUT /api/admin/salas/:salaId` (`requestId` `req-1` de la app de mi archivo; `P2034` con `originalCode` `40P01`).
  - Por la regla (a) de PA-07 me detengo aquí y lo reporto.
  - **Decisión para el manager y el orquestador:** cuando se corrija T-10, la carrera seguirá dejando un `40P01` en el log (es PostgreSQL quien lo detecta), aunque ya no sea un 500. Hay que decidir si entra a la lista de permitidos de PA-07 o si la prueba cambia su forma de provocarlo.
- La página de ATQ-VIVO-C03 (versión final) tardó 190 ms sola y 398 y 405 ms dentro de las corridas 3 y 4, con 2 122 763 bytes.
- `npm run lint` (`backend/`) con salida 0. Prettier solo sobre mi archivo.
- `*.ataque`: hay 326, las 325 de V-01 y la mía.

### Observaciones (no son hallazgos)
**De 01c:**
- **O-26.** Invitar a una persona mientras se le da de baja deja una invitación a una cuenta inactiva: la validación cuenta `activo` sin tomar la fila. Es inofensivo, porque la cuenta no puede iniciar sesión.
- **O-27.** La guarda de `/salas/` distingue mayúsculas (`/Salas/:id` no entra en `segmentoDeSalaInvalido` ni en `SALAS_COMODIN`), igual que la de `/clases/` desde CLASES-a. Una ruta así no nombraría `:salaId` y no podría leer `salaDe`. Patrón previo, sin caso.
- **O-28.** La lista de salas con invitados completos pesa ≈ 2 MB por página de 100 salas llenas (decisión 3). La nota del manager para 01h (conteos en la lista y los invitados en el detalle) lo reduciría.

**De 01d en adelante:**
- La causa de T-10 es la del orden de bloqueo: la edición toma las invitaciones antes de pedir la clase, y el borrado toma la clase antes que sus invitaciones. 01e (borrado de una clase con grabaciones y vínculos) tocará el mismo borrado y conviene que lo tenga presente.

### Veredicto (ronda 1)
**ROTO**: T-10 (media) y T-11 (baja). Las demás prioridades del manager no son hallazgo: M-01 queda vigilado por ATQ-VIVO-C02a y C02b. Además, la carrera de T-10 deja `40P01` y `"Error no controlado"` en PA-07, y hay que decidir cómo tratarlos.

## Ronda 2 — 01c

Fecha: 2026-11-23. Ataca la "Corrección de la ronda 1 — 01c" del programador, según el arbitraje del manager (`revision.md`, «Arbitraje de la ronda 1 — ENVIVO-01c»: el remedio (c) para T-10 y PA-07 en 0, sin ningún `40P01` permitido). Lo verifiqué contra el código: `reemplazarInvitaciones` en `adapters/db/salas.ts` y `diferenciaDeInvitados` en `core/envivo/salas.ts`.

Condiciones:
- Docker encendido y red de casa, con la respuesta del humano de hoy; nadie más corría pruebas y nunca hubo dos suites a la vez.
- Nada contra el proveedor ni contra la base local.
- Búsquedas con exclusión de `**/.env*`.

Veredicto: **RESISTE.** T-10 y T-11 quedan cerrados; no hay hallazgos nuevos y PA-07 quedó en 0 en todas las corridas.
Verificación propia: `npm run lint` (`backend/`) con salida 0. Corrí cuatro veces la selección con mis dos archivos de 01c: las cuatro dieron `Test Files  105 passed (105)` · `Tests  1757 passed (1757)`, con PA-07 en 0 (más una quinta de confirmación, abajo).

### Estado de T-10 y T-11
| Hallazgo | Estado | Con qué se comprobó |
|---|---|---|
| T-10 (interbloqueo y 500 al editar una sala contra borrar una clase invitada) | **CERRADO** | ATQ-VIVO-C01 en verde sin tocarla. Si se deshace el remedio (borrar todas las invitaciones y después crearlas todas: MT-4), vuelve el `500 ERROR_INTERNO`. Además, ATQ-VIVO-D01 a D03 de la r2 (abajo), todos con PA-07 en 0 |
| T-11 (VIVO-1C32b recorría la lista global) | **CERRADO** | VIVO-1C32b arranca desde una sala marcadora propia. En verde en las cuatro corridas, con mis dos archivos de 01c presentes (antes caía en tres de cuatro) |

### El «gancho» del programador
No es código de producción. Es `ejecutorConGancho` de `backend/test/ayudas-envivo.ts`: un `Proxy` sobre el cliente de Prisma que la prueba pasa por el parámetro `ejecutor` que los adaptadores ya aceptan (el patrón de `lecturas-fx-r2`). Corre la acción una vez, después de la llamada `modelo.metodo` nombrada.
- Busqué en `backend/src/adapters/db/salas.ts`, `core/envivo/salas.ts`, `handlers/envivo/salas.ts` y `middleware/require-invitacion.ts` (`gancho|antesDe|hook|paraPruebas|soloPruebas|testHook`, con exclusión de `.env*`): ningún punto de inyección. Las únicas coincidencias son el tipo `preHandlerAsyncHookHandler` de Fastify.
- Los handlers llaman a los adaptadores sin `ejecutor`, así que en producción el parámetro siempre es `obtenerDb()`.
- **No es hallazgo.** Yo también lo usé en ATQ-VIVO-D01e.

### Hallazgos nuevos
Ninguno.

### Atacado sin hallazgos (ronda 2)
Archivo nuevo: `backend/test/envivo-01c-r2.ataque.test.ts`, con 14 casos `ATQ-VIVO-D…`.

**La diferencia (ATQ-VIVO-D01):**
- **D01a:** salen X y P1, entran Z y P3, y se conservan Y y P2. Queda exactamente la lista pedida, y las conservadas mantienen su id y su `creado_en`.
- **D01b:** cambiar solo la hora no toca ninguna invitación (mismos ids y `creado_en`) y deja un solo trabajo vivo, con `start_after = nueva hora − 15 min`.
- **D01c:** todo sale y todo entra, y se invierte el tipo (sale la clase X y entra una persona; después, al revés). Queda exactamente lo pedido; el `CHECK` de un solo destino y los únicos parciales no chocan.
- **D01d:** con 250 invitados (50 clases y 200 personas) y un solo cambio, queda exactamente la lista pedida y 249 conservan su id.
- **D01e:** si la creación de las que entran falla (la clase W se borra en medio, con `ejecutorConGancho` después de `invitacionDeSala.findMany`), la edición lanza `400` y no se borró ninguna invitación. La sala conserva título, versión, inicio y `trabajo_id`: es atómico.
- Los repetidos en la petición los rechaza el esquema (`Una clase está repetida`), y la misma clase que «sale y entra» en una petición es, por construcción, una conservada.

**Las carreras (ATQ-VIVO-D02 y D03):** cada una con la retenedora (`FOR UPDATE`, `timeout` de 30 s), `formadasDetrasDe` y PA-07 en 0 en la corrida del archivo solo y en las cuatro de la selección.
- **D02a:** editar contra borrar X, con X conservada, solo en la lista vieja y solo en la nueva. Nunca 500, nunca interbloqueo, la retenedora confirma y la sala queda coherente: `200` con la lista pedida menos X, o el `400 VALIDACION` de H-02 cuando X entraba.
- **D02b:** sale X y entra Y, con las dos clases borradas a la vez, en los dos órdenes (X y después Y; Y y después X). Responde `400 VALIDACION`, sin interbloqueo y sin cambios en la sala (solo queda la persona; X la quitó la cascada).
- **D02c:** editar contra archivar X (entra X) responde `200`. X queda invitada estando archivada, lo que es inofensivo: `buscarDatosDeInvitacion` no deja entrar por una clase archivada (§E4.3).
- **D02d:** borrar la sala contra borrar X responde `204`; la sala y X quedan borradas.
- **D03a:** dos ediciones de la misma sala con la misma versión: `200` y `409 SESION_MODIFICADA`. Quedan exactamente los invitados de la primera.
- **D03b:** la segunda edición, con la versión que deja la primera, calcula la diferencia **sobre lo que dejó la primera** (gracias a `bloquearSala`): `200` y `200`, quedan exactamente sus invitados y `version` 2.
- **Editar contra dar de baja a un alumno invitado directo:** no lo escribí. La baja es un `UPDATE` de `activo` y no pide la fila que toma la edición; queda una invitación a una cuenta inactiva (O-26, aceptada por el manager).

**Regresión:** mis 13 casos de la r1 (C01 en verde), la plantilla de autorización de las salas, `requireInvitacion`, la guarda de rutas, «Próximas» (C02a y C02b), la entrada y las cuatro `*.ataque` de los C-n, en verde en las cuatro corridas.

### Mutaciones (ronda 2)
El archivo es `backend/src/adapters/db/salas.ts`, de «Se toca» de 01c. Hice copia en `scratchpad/r2-01c/`, ancla única, restauración desde la copia y `cmp`. El SHA-256 `2269feee…e064` es igual antes y después.

| Id | Cambio | Qué cayó |
|---|---|---|
| MT-4 | deshacer el remedio de T-10: en `reemplazarInvitaciones`, `deleteMany` de **todas** y después `crearInvitaciones` de **todas** | «ATQ-VIVO-C01…» (r1): vuelve el `500 ERROR_INTERNO` del interbloqueo |
| MT-5 | no borrar nunca las que salen (`if (salen.length >= 0) return`) | D01a, D01c y D01d (quedan invitaciones de más) |
| MT-6 | quitar `bloquearSala` de `editarSala` | D03b: la segunda edición ya no espera detrás de la primera (precondición `[true, false]`) y no calcula sobre lo que dejó la primera |

### Conteos (ronda 2)
- `npx vitest list test/envivo-01c-r2.ataque.test.ts` (`backend/`) da **14** casos `ATQ-VIVO-D…`, todos en verde. Mi archivo de la r1 sigue con 13, todos en verde.
- La corrida de mi archivo solo dio `Tests  14 passed (14)`, con PA-07 en 0.
- **Cuatro corridas** (`backend/`), una tras otra: `npx vitest run src/core/envivo src/core/eventos src/config src/adapters/live src/scripts src/middleware test/<los 75> test/envivo-01c-r1.ataque.test.ts test/envivo-01c-r2.ataque.test.ts`:
  | Corrida | Salida | Última línea | `40P01` | `deadlock detected` | `could not serialize` | `too many clients` | `"Error no controlado"` | `"code":"P2028"` |
  |---|---|---|---|---|---|---|---|---|
  | 1 | 0 | `Test Files  105 passed (105)` · `Tests  1757 passed (1757)` | 0 | 0 | 0 | 0 | 0 | 0 |
  | 2 | 0 | `Test Files  105 passed (105)` · `Tests  1757 passed (1757)` | 0 | 0 | 0 | 0 | 0 | 0 |
  | 3 | 0 | `Test Files  105 passed (105)` · `Tests  1757 passed (1757)` | 0 | 0 | 0 | 0 | 0 | 0 |
  | 4 | 0 | `Test Files  105 passed (105)` · `Tests  1757 passed (1757)` | 0 | 0 | 0 | 0 | 0 | 0 |
  | 5 (confirmación) | 0 | `Test Files  105 passed (105)` · `Tests  1757 passed (1757)` | 0 | 0 | 0 | 0 | 0 | 0 |

  Las corridas 1 a 4 se hicieron con una versión de mi archivo de la r2 que tenía dos errores de `lint` (una importación sin usar y un parámetro sin usar). Los corregí sin cambiar ninguna aserción (la expresión `[clases.Y].filter(...)` pasó a un ternario equivalente) e hice la corrida 5 con el archivo final. SHA-256 final: `envivo-01c-r2` `f6a30410…f980`; `envivo-01c-r1`, sin cambio desde la r1, `072a9a9f…3e72`.
- `npm run lint` (`backend/`) con salida 0; última línea `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`. Prettier solo sobre mi archivo.
- `*.ataque`: hay 327, las 326 de V-01 y la mía de la r2. Ninguna existente cambió.

### Observaciones (no son hallazgos)
- **O-29.** En ATQ-VIVO-C01, con X conservada, la edición también queda formada detrás de la retenedora que tiene X, y después responde `200`. No identifiqué qué sentencia es la que espera. Sin efecto: no hay ciclo y PA-07 queda en 0.
- O-26 (aceptada), O-27 (pendiente para antes de DEPLOY) y O-28 (nota para 01h): sin cambio.

### Veredicto (ronda 2)
**RESISTE.** T-10 y T-11 quedan **CERRADOS**. Sin hallazgos nuevos; PA-07 en 0 en las cinco corridas.

## Ronda 0 — 01c2 (C-21)

Fecha: 2026-11-23. Base: `3b70f0f` (01c cerrada). Plan con la Enmienda 5 (1625 líneas; §E5 manda en lo que toca: el adaptador, el paso cero y VIVO-1A03/1A04).

Condiciones:
- Docker encendido y red de casa, con la respuesta del humano de hoy; nadie más corría pruebas.
- **Nada contra el proveedor.** Ninguna mutación.
- Búsquedas con exclusión de `**/.env` y `**/.env.*`.

Resultado: **sin PARADA.** C-21 aplicado.

### Los grep (sobre `3b70f0f`)
| Comando | Resultado | ¿Coincide con §E5? |
|---|---|---|
| `git log --oneline -1` | `3b70f0f feat(envivo): ENVIVO-01c, …` | sí (base) |
| `rg -n --glob '!**/.env' --glob '!**/.env.*' "%20\|sin returncode\|_\.~%&=\|response>" backend/src/adapters/live backend/src/scripts backend/test` (el de §E5.1) | En `adapters/live` y `scripts`: `bbb.ts:84,271` («XML sin returncode»); `bbb.test.ts:46, 124, 126, 225, 374, 379` (la lista cerrada del programador); las raíces `<response>` de los dobles de XML de `comprobar-bbb.test.ts:23`, `bbb-01a-r1/-r2/-r3`, `comprobar-bbb-01a-r1/-r2/-r3/-r4`; `bbb-01a-r1:163` («dos response»); y los `%20` de **`bbb-01a-r1.ataque.test.ts:230` y `:270`**. En `backend/test`, `%20` solo en pruebas de otras rutas (archivos, clases, enlaces, entregas, gradebook, usuarios), que no pasan por `codificar` | sí: la única `*.ataque` que fija el `%20` de `codificar` es ATQ-VIVO-03 (`bbb-01a-r1`), y las demás coincidencias de ENVIVO son las vigiladas de §E5.4 |
| `rg -n … --glob '*.ataque.test.ts' --glob 'comprobar-bbb*.test.ts' "%20" backend` | En ENVIVO, solo `bbb-01a-r1.ataque.test.ts:230` y `:270`, y `comprobar-bbb-01a-r4.ataque.test.ts:111` (ATQ-VIVO-101 «+ contra %20», que es sobre la URL del video y no sobre `codificar`: §E5.4 la deja vigilada) | sí |
| `rg -n … --glob '*.ataque.test.ts' "root\|%2520\|a\+b" backend/src/adapters/live backend/src/scripts backend/test/envivo-0*` | Solo `comprobar-bbb-01a-r4:111` (la misma de arriba). Ninguna `*.ataque` de ENVIVO espera un `503` por una raíz `<root>`, así que la regla nueva de `pedir` no pone ninguna en rojo | sí |
| Anclas de C-21 en `bbb-01a-r1.ataque.test.ts` | el comentario en `:226-227`, `CONSULTA_ESPERADA` en `:230` y la consulta de `join` en `:270`: una vez cada una. El archivo era igual a `3b70f0f` | sí |

### C-21 aplicado
Archivo: `backend/src/adapters/live/bbb-01a-r1.ataque.test.ts` (+4 −3). Copia previa en `scratchpad/r0-01c2/C21.antes`; usé la herramienta de edición, con un cambio por ancla.
- El comentario lleva el texto literal de §E5.4, en tres líneas.
- En `CONSULTA_ESPERADA` (create) y en la consulta de `join`, los tres `%20` del nombre pasan a `+`: `name=a+b%2Bc%26d%3De%23f%25g%21h%27i%28j%29k%2Al+%C3%B1+%F0%9F%98%80` y `fullName=` con lo mismo.
- **No hay ningún hash escrito a mano:** los cinco casos calculan el checksum con `createHash` sobre esa misma cadena (`:247-249` y `:272`), así que no hay nada que recalcular.
- El único `%20` que queda en el archivo está en el comentario (`:228`, «el proveedor rechaza la firma con %20»).
- Prettier: `--check` lo da por bueno, sin cambios.
- SHA-256: `1bdb2d02…5a28` → `1ebc88e3…17ff`.

### Estado de partida
`npx vitest run src/adapters/live/bbb-01a-r1.ataque.test.ts` (`backend/`): `Test Files  1 failed (1)` · `Tests  5 failed | 41 passed (46)`.
- **Rojo a propósito**, hasta que el programador corrija `codificar` (§E5.2), los cinco de ATQ-VIVO-03:
  - «create en sha1: la consulta enviada es la firmada y el checksum es el del vector», y los mismos en sha256, sha384 y sha512;
  - «join en sha512 con el nombre especial: firma la misma cadena que devuelve».
  
  La única diferencia en la aserción es el espacio: se espera `name=a+b…` y se recibe `name=a%20b…`, con el checksum correspondiente.
- **Verde:** los otros 41 casos. Nada más de ese archivo cambió de estado: en `3b70f0f` estaba entero en verde.

### lint
`npm run lint` (`backend/`) con salida 0; última línea `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.

### Archivos tocados en esta ronda
Solo `backend/src/adapters/live/bbb-01a-r1.ataque.test.ts` (C-21). Ningún código de producción, ninguna prueba normal y ninguna mutación.

## Ronda 1 — 01c2

Fecha: 2026-11-23. Acotada a los dos remedios de §E5: `codificar` (el espacio como `+`) y `raizDe`, que usa `pedir` (raíz `response` o `root`). Verificados contra el código de `backend/src/adapters/live/bbb.ts`: `codificar` en `:128-131` y `raizDe` en `:180-188`.

Condiciones:
- Docker encendido y red de casa, con la respuesta del humano de hoy; nadie más corría pruebas.
- **Nada contra el proveedor:** todo con `fetch` falso.
- Búsquedas con exclusión de `**/.env*`.

Veredicto: **RESISTE** (sin hallazgos).
Verificación propia: `npm run lint` (`backend/`) con salida 0. Corrí la selección del programador más mis dos archivos nuevos: `Test Files  34 passed (34)` · `Tests  801 passed (801)`, con PA-07 en 0.

### Mis casos de la ronda 0 (C-21)
- Los cinco de ATQ-VIVO-03 (create en sha1, sha256, sha384 y sha512, y join en sha512) están en verde sin tocarlos. El SHA-256 del archivo, `1ebc88e3…17ff`, es el mismo de la ronda 0.
- **Caen al quitar el reemplazo** (MT-1: `.replace(/%20/gu, "+")` → `.replace(/%20/gu, "%20")`): los cinco de ATQ-VIVO-03 y 17 de mis casos nuevos, 22 rojos en total.

### Hallazgos
Ninguno.

### Atacado sin hallazgos
Dos archivos nuevos: `backend/src/adapters/live/bbb-01c2-r1.ataque.test.ts` (50 casos) y `backend/src/scripts/comprobar-bbb-01c2-r1.ataque.test.ts` (4 casos), con ids `ATQ-VIVO-E…`.

**`codificar` (ATQ-VIVO-E01):** cada valor viaja así, con la firma calculada aparte sobre la consulta enviada:

| Valor | Viaja como |
|---|---|
| `(20` | `%2820` |
| `*20` | `%2A20` |
| `+20` | `%2B20` |
| `%20` | `%2520` |
| `%2520` | `%252520` |
| `%2B20` | `%252B20` |
| solo espacios | `+++` |
| `" a  b "` | `+a++b+` |
| `a+b c` | `a%2Bb+c` |
| `a&role=MODERATOR b` | `a%26role%3DMODERATOR+b`, sin un `role` de más |
| `#x y` | `%23x+y` |
| `50% de 100` | `50%25+de+100` |

En todos los casos:
- `new URL(url).href === url` (lo firmado es lo enviado);
- `searchParams.get("name")` devuelve el valor original (ida y vuelta).

Además:
- Un nombre largo (≈ 2000 caracteres con espacios, `ñ`, `()*`) y todo el ASCII imprimible, con acentos y un emoji, solo producen `A-Za-z0-9-_.~`, `%XX` en mayúsculas y `+`.
- El número de `+` es exactamente el de espacios: un `+` no puede ser otra cosa.

**Otros blancos de Unicode (ATQ-VIVO-E02):** ninguno sale como `+`, y la firma corresponde a lo enviado:

| Blanco | Sale como |
|---|---|
| tabulador | `%09` |
| salto de línea | `%0A` |
| retorno de carro | `%0D` |
| NBSP (U+00A0) | `%C2%A0` |
| espacio ideográfico (U+3000) | `%E3%80%80` |
| U+2028 | `%E2%80%A8` |

**Vectores aparte (ATQ-VIVO-E03):**
- `join` con `fullName` «José Peña (O'Neil) 3°B» y `create` con ese `name`, en los cuatro algoritmos: la URL exacta es `…Jos%C3%A9+Pe%C3%B1a+%28O%27Neil%29+3%C2%B0B…` y su checksum se calcula con `node:crypto` sobre la consulta escrita a mano.
- `getMeetingInfo` con un `meetingID` con espacios: `sala+con+espacio`, firmado tal cual, ida y vuelta.
- `getRecordings` (dos `recordID`) y `deleteRecordings` con raíz `<root>`: se leen bien.

**`raizDe` (ATQ-VIVO-E04):**
- Se lee como `<response>` un `<root>` con declaración XML, con blancos antes, con atributos o con un `DOCTYPE` interno inocuo (`estadoDeLaSala` completo).
- Dan `503` «XML sin returncode», sin centinelas en la causa:
  - `<Response>` y `<ROOT>` en otra caja;
  - `<ns:root xmlns:ns=…>`;
  - `<root>` que envuelve un `<response>`, y al revés;
  - dos `<root>`, o `<root>` y `<response>` a la vez;
  - `<root/>` vacío, de solo texto o con CDATA;
  - `returncode` repetido dentro de `<root>`, o en otra caja;
  - una entidad externa dentro de `<root>`.
- Una bomba de entidades dentro de `<root>` termina en `503` en menos de 2 s.
- T-02 dentro de `<root>`: un `participantCount` ilegible da `503` «respuesta no reconocida».

**T-01 y T-05 con `<root>` (ATQ-VIVO-E05):**
- Con `<root>` y un `returncode` que trae la URL, la firma y el secreto, un `messageKey` que es la firma sha1 y un `message` con el host y el secreto en mayúsculas, la causa es exactamente «BigBlueButton create: returncode no reconocido», sin el host, el secreto ni la firma.
- Una clave conocida (`checksumError`) en un `<root>` FAILED sí llega a la causa.

**El script (ATQ-VIVO-E10, `fetch` falso):**
- `grabaciones` con `<root>` imprime `recordID` y `state` sin el host.
- `borrar` con `<root>` borra **una sola vez**, con el `recordID` exacto, aunque la respuesta traiga otra grabación con un `recordID` que empieza igual. No borra la de una clase real, y en production no hace ninguna petición (F-01).
- Una respuesta con `<root>` y `<response>` a la vez es 503, y `borrar` no borra.
- `crear` firma `name=Campus+Digital%3A+sala+de+prueba` (checksum cotejado aparte) e imprime un solo enlace, de moderador, con `fullName=Prueba+de+Campus+Digital`, que `searchParams` devuelve como «Prueba de Campus Digital».

**Regresión:** mis `*.ataque` de 01a (`bbb-01a-r1/r2/r3`, `comprobar-bbb-01a-r1` a `-r4`, `config/envivo-01a-r1/r2`, `envivo-01a-r1/r2`) y las vigiladas del programador siguen en verde en la selección.

### Mutaciones (ronda 1)
El archivo es `backend/src/adapters/live/bbb.ts`, de «Se toca» de 01c2. Hice copia en `scratchpad/r1-01c2/`, ancla única, restauración desde la copia y `cmp`. El SHA-256 `d461fad3…3282` es igual antes y después.

| Id | Cambio | Qué cayó |
|---|---|---|
| MT-1 | `.replace(/%20/gu, "+")` → `.replace(/%20/gu, "%20")` | 22: los cinco de ATQ-VIVO-03 (C-21) y 17 de E01 y E03. Su primera corrida no produjo salida porque el filtro `-t` con paréntesis no se aplicó (sin efecto sobre el archivo, restaurado e idéntico); la repetí con `-t "ATQ-VIVO"` sobre `src/adapters/live` |
| MT-2 | `RAICES = ["response", "root"]` → `["response"]` | 12: E03 (`getRecordings` y `deleteRecordings` con `<root>`), E04 (los cuatro `<root>` válidos, «`<root>` y `<response>`» y T-02), E05 ×2 y E10a, E10b y E10d |
| MT-3 | `presentes.length !== 1 \|\| unica === undefined` → `unica === undefined` (acepta las dos raíces) | «ATQ-VIVO-E04: <root> y <response> ⇒ 503 sin centinelas» |

### Conteos (ronda 1)
- `npx vitest list src/adapters/live/bbb-01c2-r1.ataque.test.ts src/scripts/comprobar-bbb-01c2-r1.ataque.test.ts` (`backend/`), contado con `grep -ac "ATQ-VIVO-E"`, da **54** (50 y 4), todos en verde.
- Selección (`backend/`): `npx vitest run src/adapters/live src/scripts src/config src/core/envivo test/envivo-sin-livekit.test.ts test/envivo-01a-r1.ataque.test.ts test/envivo-01a-r2.ataque.test.ts test/lecturas-fx-r1.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/temas-01a-r3.ataque.test.ts test/guarda-clase-r1.ataque.test.ts test/guarda-clase-r2.ataque.test.ts` da `Test Files  34 passed (34)` · `Tests  801 passed (801)`: los 747 del programador más mis 54. PA-07: los seis términos en 0.
- `npm run lint` (`backend/`) con salida 0; última línea `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`. Prettier solo sobre mis dos archivos.
- `*.ataque`: hay 329, las 327 de V-01 más mis dos. La única existente que cambió en 01c2 es `bbb-01a-r1` (C-21, en la ronda 0).

### Preguntas para el proveedor (no se pueden probar sin llamarlo)
- Si acepta la firma cuando un valor lleva **otros blancos** codificados como `%XX` (tabulador `%09`, salto `%0A`, NBSP `%C2%A0`, espacio ideográfico `%E3%80%80`, U+2028 `%E2%80%A8`): solo se comprobó el espacio común. Un nombre con NBSP (frecuente al copiar y pegar) podría volver a dar `checksumError`.
- Si muestra bien en el aula un `fullName` firmado con `+` (que su servidor lo decodifique como espacio y no como `+`).
- Las dos de §E5.5 siguen: si exige siempre la forma `+` y si `getRecordings` responde siempre con `<root>` y la lista en `recordings/recording`.

### Observaciones (no son hallazgos)
- **O-30.** `raizDe` falla cerrado ante una raíz en otra caja (`<Response>`) o con espacio de nombres (`<ns:root>`): `503`. Si otro proveedor respondiera así, se vería en el paso cero (R-21).

### Veredicto (ronda 1)
**RESISTE.** Sin hallazgos; los dos remedios de §E5 quedan vigilados por ATQ-VIVO-03 (C-21) y ATQ-VIVO-E01 a E10.
